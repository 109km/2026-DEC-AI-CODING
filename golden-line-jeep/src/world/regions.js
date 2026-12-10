// Infinite 2D open-world regions beyond the Golden Line corridor:
// Deterministic macro-biome cells (1400 m × 1400 m) with named regions, alpine peaks,
// 2D lakes, meandering valley streams, and an interconnected 2D off-road trail & pass network.
// Pure JS: runs bit-identically on the main thread and inside chunk workers.
import { lerp, smoothstep, saturate } from '../core/math.js';
import { hashFloat, hash32 } from '../core/rng.js';
import { LAYOUT_BEGIN_Z } from './config.js';

export const REGION_SIZE = 1400;

export const WILD_BIOMES = {
  meadow:  { id: 'meadow',  label: 'Golden Meadowlands', color: '#8f9b4c', mapFill: 'rgba(138, 152, 74, 0.14)' },
  pine:    { id: 'pine',    label: 'Highland Pinewoods', color: '#3f6a46', mapFill: 'rgba(58, 102, 66, 0.18)' },
  alpine:  { id: 'alpine',  label: 'Alpine Peaks',       color: '#9c968b', mapFill: 'rgba(156, 148, 136, 0.20)' },
  lake:    { id: 'lake',    label: 'Tarn Lake Basin',    color: '#4e84a8', mapFill: 'rgba(72, 128, 168, 0.14)' },
  wetland: { id: 'wetland', label: 'River Valley',       color: '#6b7e54', mapFill: 'rgba(92, 118, 76, 0.17)' },
  moor:    { id: 'moor',    label: 'Amber Moorland',     color: '#a3844e', mapFill: 'rgba(166, 128, 72, 0.16)' },
};

const NAME_A = [
  'Alder', 'Amber', 'Ash', 'Birch', 'Black', 'Briar', 'Cedar', 'Cloud', 'Copper', 'Crag',
  'Crow', 'Deer', 'Dun', 'Eagle', 'Elder', 'Falcon', 'Fern', 'Flint', 'Frost', 'Gale',
  'Gold', 'Grey', 'Harrow', 'Hart', 'Hawk', 'Heather', 'High', 'Hollow', 'Iron', 'Kestrel',
  'Lark', 'Linden', 'Mist', 'Moss', 'Oak', 'Otter', 'Pine', 'Raven', 'Red', 'Rowan',
  'Silver', 'Slate', 'Stag', 'Stone', 'Sun', 'Thorn', 'Timber', 'Wild', 'Willow', 'Wren',
];

const NAME_B_BY_BIOME = {
  meadow:  ['Meadows', 'Downs', 'Fields', 'Pastures', 'Lea', 'Vale', 'Hollow', 'Flats'],
  pine:    ['Woods', 'Timber', 'Forest', 'Holt', 'Grove', 'Pines', 'Thicket', 'Weald'],
  alpine:  ['Peaks', 'Crag', 'Summit', 'Ridge', 'Heights', 'Tor', 'Pass', 'Spire'],
  lake:    ['Tarn', 'Mere', 'Basin', 'Loch', 'Waters', 'Reach', 'Cove', 'Shores'],
  wetland: ['Brook', 'Fen', 'Crossing', 'Wash', 'Ford', 'Marsh', 'Bottoms', 'Run'],
  moor:    ['Moor', 'Heath', 'Fells', 'Uplands', 'Barrens', 'Wolds', 'Bluff', 'Steppe'],
};

function segBounds(pts) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const px = pts[i][0], pz = pts[i][1];
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (pz < minZ) minZ = pz;
    if (pz > maxZ) maxZ = pz;
  }
  return { minX, maxX, minZ, maxZ };
}

function smoothPolyline(rawPoints, iterations = 2) {
  let pts = rawPoints;
  for (let iter = 0; iter < iterations; iter++) {
    const next = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts;
}

export function createRegions(seed, track, noise) {
  const cellCache = new Map();
  const edgeCache = new Map();

  function pickBiome(rx, rz, cx, cz) {
    // Macro climate & elevation noise so biomes form organic multi-region landscapes with high variety.
    const elev = noise.fbm(cx / 2800 + 4.3, cz / 2800 - 2.1, 3);
    const moist = noise.fbm(cx / 2400 - 7.7, cz / 2400 + 5.5, 3);
    const r = hashFloat(rx, rz, seed ^ 0x51a7);
    if (elev > 0.24 || (elev > 0.14 && r < 0.45)) return 'alpine';
    if (moist > 0.22 && r < 0.62) return 'lake';
    if (moist > 0.10 && elev < 0.04 && r < 0.58) return 'wetland';
    if (elev > 0.06 && r < 0.65) return 'pine';
    if (moist < -0.14 || r > 0.80) return 'moor';
    if (r < 0.36) return 'pine';
    if (r < 0.54) return 'lake';
    if (r < 0.68) return 'wetland';
    return 'meadow';
  }

  /** Returns deterministic descriptor for macro-region cell `(rx, rz)`. */
  function getCell(rx, rz) {
    const key = `${rx},${rz}`;
    let cell = cellCache.get(key);
    if (cell) return cell;

    const jx = 0.22 + 0.56 * hashFloat(rx, rz, seed ^ 101);
    const jz = 0.22 + 0.56 * hashFloat(rx, rz, seed ^ 202);
    const cx = (rx + jx) * REGION_SIZE;
    const cz = (rz + jz) * REGION_SIZE;
    const biome = pickBiome(rx, rz, cx, cz);

    const hName = hash32(rx, rz, seed ^ 0x7731);
    const a = NAME_A[hName % NAME_A.length];
    const bList = NAME_B_BY_BIOME[biome] || NAME_B_BY_BIOME.meadow;
    const b = bList[((hName >>> 8) + Math.abs(rx * 7 + rz * 13)) % bList.length];
    const name = `${a} ${b}`;

    // Check clearance from the Golden Line corridor highway so 2D lakes/streams never overlap corridor set pieces.
    const inHighwayZ = cz > LAYOUT_BEGIN_Z - 180;
    const distToRoad = inHighwayZ ? Math.abs(cx - track.X(cz)) : 9999;
    const clearOfCorridor = distToRoad > 740;

    const baseTrackY = track.Y(cz);
    let lake = null;
    let stream = null;
    let peak = null;

    if (biome === 'lake' && clearOfCorridor) {
      const r1 = hashFloat(rx, rz, seed ^ 311);
      const r2 = hashFloat(rx, rz, seed ^ 313);
      const r3 = hashFloat(rx, rz, seed ^ 317);
      const lrx = 125 + r1 * 95;
      const lrz = 125 + r2 * 95;
      const lcx = cx + (r3 - 0.5) * 160;
      const lcz = cz + (hashFloat(rx, rz, seed ^ 319) - 0.5) * 160;
      const okCorridor = !inHighwayZ || Math.abs(lcx - track.X(lcz)) > lrx + 580;
      if (okCorridor) {
        const level = baseTrackY - 2.2 + (hashFloat(rx, rz, seed ^ 323) - 0.5) * 8.0;
        lake = {
          id: `wlake:${rx},${rz}`,
          rxKey: rx, rzKey: rz,
          cx: lcx, cz: lcz, rx: lrx, rz: lrz,
          level,
          hasIsland: hashFloat(rx, rz, seed ^ 329) < 0.42,
          angle: hashFloat(rx, rz, seed ^ 331) * Math.PI,
        };
      }
    } else if (biome === 'wetland' && clearOfCorridor) {
      const r1 = hashFloat(rx, rz, seed ^ 401);
      const r2 = hashFloat(rx, rz, seed ^ 409);
      const r3 = hashFloat(rx, rz, seed ^ 419);
      const angle = (r1 - 0.5) * Math.PI * 0.9;
      const halfLen = 460 + r2 * 180;
      const width = 11 + r3 * 7;
      const level = baseTrackY - 3.6 + (hashFloat(rx, rz, seed ^ 421) - 0.5) * 4.0;
      stream = {
        id: `wstream:${rx},${rz}`,
        rxKey: rx, rzKey: rz,
        cx, cz,
        dirX: Math.cos(angle),
        dirZ: Math.sin(angle),
        halfLen,
        width,
        amp: 42 + hashFloat(rx, rz, seed ^ 431) * 52,
        freq: 0.0065 + hashFloat(rx, rz, seed ^ 433) * 0.0035,
        phase: hashFloat(rx, rz, seed ^ 439) * Math.PI * 2,
        level,
      };
    } else if (biome === 'alpine' && distToRoad > 580) {
      peak = {
        cx, cz,
        radius: 390 + hashFloat(rx, rz, seed ^ 503) * 190,
        height: 76 + hashFloat(rx, rz, seed ^ 509) * 68,
        ridgeAngle: hashFloat(rx, rz, seed ^ 521) * Math.PI,
      };
    }

    cell = {
      key, rx, rz, cx, cz, biome, name,
      clearOfCorridor, distToRoad,
      lake, stream, peak,
      seed: hash32(rx, rz, seed ^ 991),
    };
    cellCache.set(key, cell);
    return cell;
  }

  /** Returns the nearest macro-region cell owning world `(x, z)` (Voronoi distance). */
  function regionAt(x, z) {
    const grx = Math.floor(x / REGION_SIZE);
    const grz = Math.floor(z / REGION_SIZE);
    let best = null;
    let bestD2 = Infinity;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const c = getCell(grx + dx, grz + dz);
        const d2 = (x - c.cx) ** 2 + (z - c.cz) ** 2;
        if (d2 < bestD2) { bestD2 = d2; best = c; }
      }
    }
    return best;
  }

  /**
   * Smooth blended 2D biome weights at `(x, z)` using inverse-distance Voronoi weighting across the 3×3 neighborhood.
   * Returns `{ meadow, pine, alpine, lake, wetland, moor, primary }`.
   */
  function weightsAt(x, z) {
    const grx = Math.floor(x / REGION_SIZE);
    const grz = Math.floor(z / REGION_SIZE);
    const out = { meadow: 0, pine: 0, alpine: 0, lake: 0, wetland: 0, moor: 0, primary: null };
    let sum = 0;
    let bestW = -1;
    const invR = 1 / (REGION_SIZE * 0.62);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const c = getCell(grx + dx, grz + dz);
        const d = Math.hypot(x - c.cx, z - c.cz) * invR;
        const w = Math.exp(-d * d * 2.15);
        out[c.biome] += w;
        sum += w;
        if (w > bestW) { bestW = w; out.primary = c; }
      }
    }
    if (sum > 1e-6) {
      const inv = 1 / sum;
      out.meadow *= inv; out.pine *= inv; out.alpine *= inv;
      out.lake *= inv; out.wetland *= inv; out.moor *= inv;
    }
    return out;
  }

  /** Normalized distance metric for a 2D wilderness lake (q < 1 is inside water). */
  function wildLakeQ(lake, x, z) {
    const dx = x - lake.cx;
    const dz = z - lake.cz;
    const c = Math.cos(lake.angle), s = Math.sin(lake.angle);
    const lx = dx * c + dz * s;
    const lz = -dx * s + dz * c;
    const qx = lx / lake.rx;
    const qz = lz / lake.rz;
    return Math.sqrt(qx * qx + qz * qz)
      + 0.16 * noise.noise2(x / 88, z / 88)
      + 0.06 * noise.noise2(x / 28, z / 28);
  }

  /** Distance & longitudinal coordinate along a 2D wilderness meandering stream. */
  function wildStreamMetrics(st, x, z) {
    const dx = x - st.cx;
    const dz = z - st.cz;
    const along = dx * st.dirX + dz * st.dirZ;
    const across = -dx * st.dirZ + dz * st.dirX;
    const bend = st.amp * Math.sin(along * st.freq + st.phase)
      + 18 * noise.noise1(along / 120, st.rxKey * 31 + st.rzKey);
    return { along, dist: Math.abs(across - bend), endT: Math.abs(along) / st.halfLen };
  }

  /** All 2D region cells intersecting world AABB `[minX, maxX] × [minZ, maxZ]` (with margin). */
  function cellsInBounds(minX, maxX, minZ, maxZ, pad = 350) {
    const rx0 = Math.floor((minX - pad) / REGION_SIZE);
    const rx1 = Math.floor((maxX + pad) / REGION_SIZE);
    const rz0 = Math.floor((minZ - pad) / REGION_SIZE);
    const rz1 = Math.floor((maxZ + pad) / REGION_SIZE);
    const out = [];
    for (let rx = rx0; rx <= rx1; rx++) {
      for (let rz = rz0; rz <= rz1; rz++) out.push(getCell(rx, rz));
    }
    return out;
  }

  /**
   * Wilderness water level at `(x, z)`, or `null` if dry.
   * Only checks 2D lakes/streams outside the corridor.
   */
  function waterLevelAt(x, z) {
    const grx = Math.floor(x / REGION_SIZE);
    const grz = Math.floor(z / REGION_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const c = getCell(grx + dx, grz + dz);
        if (c.lake) {
          const l = c.lake;
          if (Math.abs(x - l.cx) < l.rx * 1.42 && Math.abs(z - l.cz) < l.rz * 1.42 && wildLakeQ(l, x, z) < 1.18) {
            return l.level;
          }
        }
        if (c.stream) {
          const st = c.stream;
          if (Math.abs(x - st.cx) < st.halfLen + 160 && Math.abs(z - st.cz) < st.halfLen + 160) {
            const m = wildStreamMetrics(st, x, z);
            if (m.endT < 1.0 && m.dist < st.width + 7) return st.level;
          }
        }
      }
    }
    return null;
  }

  /**
   * Computes 2D wilderness terrain height contribution and carves 2D lakes, streams & alpine peaks.
   * Smoothly blended by `wildFactor = smoothstep(460, 680, |d|)` (or 1.0 south of `LAYOUT_BEGIN_Z`).
   */
  function applyWildernessHeight(x, z, baseH, trackY, detail) {
    const inHighwayZ = z > LAYOUT_BEGIN_Z - 80;
    const ad = inHighwayZ ? Math.abs(x - track.X(z)) : 9999;
    const southBlend = smoothstep(LAYOUT_BEGIN_Z + 120, LAYOUT_BEGIN_Z - 140, z);
    const wildBlend = Math.max(southBlend, smoothstep(450, 680, ad));
    if (wildBlend <= 1e-4) return baseH;

    const bw = weightsAt(x, z);
    const nLarge = noise.fbm(x / 400 + 2.7, z / 400 - 4.1, 3, 0.40);
    const nMed = noise.fbm(x / 165 - 6.3, z / 165 + 3.9, 2, 0.40);
    const nRidge = noise.ridged(x / 680 + 1.4, z / 680 - 3.2, 2);
    const nFine = detail ? (0.18 * noise.noise2(x / 12, z / 12) + 0.05 * noise.noise2(x / 3.5, z / 3.5)) : 0;

    // Biome-specific base undulation (all drivable, varied, scenic!)
    let h = trackY - 0.8 + nFine;
    const meadowH  = nLarge * 19 + nMed * 4.2 + 2.0;
    const pineH    = nLarge * 34 + nMed * 7.8 + 14.0 + nRidge * 18;
    const moorH    = nLarge * 28 + nMed * 6.0 + 11.0 + nRidge * 26;
    const alpineH  = nLarge * 42 + nMed * 10.0 + 26.0 + nRidge * 78;
    const lakeH    = nLarge * 15 + nMed * 3.5 + 1.0;
    const wetlandH = nLarge * 11 + nMed * 2.5 - 2.2;

    h += bw.meadow * meadowH
      + bw.pine * pineH
      + bw.moor * moorH
      + bw.alpine * alpineH
      + bw.lake * lakeH
      + bw.wetland * wetlandH;

    // Sculpt per-cell landmarks (alpine peaks, 2D lakes, 2D streams)
    const grx = Math.floor(x / REGION_SIZE);
    const grz = Math.floor(z / REGION_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const c = getCell(grx + dx, grz + dz);
        if (c.peak) {
          const p = c.peak;
          const dist = Math.hypot(x - p.cx, z - p.cz);
          if (dist < p.radius) {
            const t = 1 - dist / p.radius;
            const bell = t * t * (3 - 2 * t);
            // Smooth broad alpine summit shoulder (no pyramid needles on coarser wilderness mesh!)
            const dome = bell * bell * (1.22 - 0.22 * bell);
            const crag = 0.78 + 0.26 * noise.ridged(x / 460 + p.ridgeAngle, z / 460 - p.ridgeAngle, 2);
            h += p.height * dome * crag;
          }
        }
        if (c.lake) {
          const l = c.lake;
          if (Math.abs(x - l.cx) < l.rx * 2.0 && Math.abs(z - l.cz) < l.rz * 2.0) {
            const q = wildLakeQ(l, x, z);
            if (q < 1.9) {
              const target = Math.max(l.level - 5.8, l.level + (q - 1) * 18);
              h = lerp(h, Math.min(h, target), smoothstep(1.9, 1.24, q));
              const carve = smoothstep(1.16, 1.02, q);
              if (carve > 0) {
                const bedCap = Math.max(l.level - 5.8, l.level + (q - 1) * 13);
                h = lerp(h, Math.min(h, bedCap), carve);
              }
              const shoreFloor = q < 1.0
                ? l.level - 5.8 * Math.pow(Math.min(1, (1.0 - q) / 0.4), 1.35)
                : l.level + 1.8 * smoothstep(1.0, 1.22, q);
              const rimBlend = smoothstep(1.86, 1.44, q);
              const minH = lerp(h, shoreFloor, rimBlend);
              if (h < minH) h = minH;

              if (l.hasIsland) {
                const iDist = Math.hypot(x - (l.cx + l.rx * 0.16), z - (l.cz - l.rz * 0.12));
                if (iDist < 34) {
                  const mound = l.level - 1.2 + 4.4 * smoothstep(32, 8, iDist);
                  if (h < mound) h = mound;
                }
              }
            }
          }
        }
        if (c.stream) {
          const st = c.stream;
          if (Math.abs(x - st.cx) < st.halfLen + 200 && Math.abs(z - st.cz) < st.halfLen + 200) {
            const m = wildStreamMetrics(st, x, z);
            if (m.endT < 1.15 && m.dist < 140) {
              const fadeEnd = smoothstep(1.15, 0.85, m.endT);
              const bankTop = st.level + 1.2 + Math.max(0, m.dist - st.width) * 0.085 + 0.45 * noise.noise2(x / 26, z / 26);
              h = lerp(h, Math.min(h, bankTop), smoothstep(140, 62, m.dist) * fadeEnd);
              if (m.dist < st.width + 6) {
                // Shallow fordable stream bed (depth ~0.75..1.45 m in middle, gently rising to banks)
                const bed = st.level - 1.25 + 2.15 * smoothstep(st.width * 0.4, st.width + 4.5, m.dist);
                h = lerp(h, Math.min(h, bed), fadeEnd);
              }
            }
          }
        }
      }
    }

    return lerp(baseH, h, wildBlend);
  }

  // ---- Infinite 2D Branching Dirt Trails & Mountain Passes ----
  function routeEdge(a, b, edgeSeed) {
    const dx = b.cx - a.cx, dz = b.cz - a.cz;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len, nz = dx / len;
    const isAlpine = a.biome === 'alpine' || b.biome === 'alpine';
    const isWet = a.biome === 'wetland' || b.biome === 'wetland';
    const kind = isAlpine ? 'rock' : isWet ? 'mud' : 'dirt';
    const width = isAlpine ? 3.2 : isWet ? 3.5 : 3.4;

    // Build control points with gentle organic meandering (or alpine switchbacks!)
    const segs = isAlpine ? 6 : 4;
    const raw = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      let px = lerp(a.cx, b.cx, t);
      let pz = lerp(a.cz, b.cz, t);
      if (i > 0 && i < segs) {
        const env = Math.sin(t * Math.PI);
        const wobble = isAlpine
          ? ((i % 2 === 0 ? 1 : -1) * (95 + hashFloat(edgeSeed, i, 701) * 70))
          : ((hashFloat(edgeSeed, i, 709) - 0.5) * 260);
        px += nx * wobble * env;
        pz += nz * wobble * env;
      }
      // Route neatly around lake centers so trails hug the shoreline instead of sinking deep underwater
      for (const owner of [a, b]) {
        if (owner.lake) {
          const l = owner.lake;
          const ox = px - l.cx, oz = pz - l.cz;
          const q = Math.hypot(ox / (l.rx * 1.26), oz / (l.rz * 1.26));
          if (q < 1.0) {
            const ang = Math.atan2(oz, ox || 1e-4);
            px = l.cx + Math.cos(ang) * l.rx * 1.28;
            pz = l.cz + Math.sin(ang) * l.rz * 1.28;
          }
        }
      }
      raw.push([px, pz]);
    }
    const pts = smoothPolyline(raw, 2);
    return {
      name: isAlpine ? `${a.name.split(' ')[0]} Pass` : isWet ? `${a.name.split(' ')[0]} Ford` : `${a.name.split(' ')[0]} Trail`,
      kind, width, points: pts, ...segBounds(pts),
    };
  }

  /** Deterministic 2D trail edges owned by cell `(rx, rz)` (East, North, optional Diagonal, plus Highway Spur). */
  function trailsForCell(rx, rz) {
    const key = `${rx},${rz}`;
    let list = edgeCache.get(key);
    if (list) return list;
    list = [];
    const c = getCell(rx, rz);

    // Connect to East neighbor (rx+1, rz)
    const east = getCell(rx + 1, rz);
    if (hashFloat(rx, rz, seed ^ 801) < 0.82 && (c.clearOfCorridor || east.clearOfCorridor)) {
      list.push(routeEdge(c, east, hash32(rx, rz, seed ^ 809)));
    }
    // Connect to North neighbor (rx, rz+1)
    const north = getCell(rx, rz + 1);
    if (hashFloat(rx, rz, seed ^ 811) < 0.82 && (c.clearOfCorridor || north.clearOfCorridor)) {
      list.push(routeEdge(c, north, hash32(rx, rz, seed ^ 821)));
    }
    // Occasional diagonal ridge/valley shortcut
    if (hashFloat(rx, rz, seed ^ 823) < 0.24 && c.clearOfCorridor) {
      const ne = getCell(rx + 1, rz + 1);
      if (ne.clearOfCorridor) list.push(routeEdge(c, ne, hash32(rx, rz, seed ^ 827)));
    }

    // Gateway Spur linking wilderness regions near the corridor directly onto the Golden Line Highway!
    if (c.clearOfCorridor && c.cz > LAYOUT_BEGIN_Z + 220 && c.distToRoad < 1650) {
      const side = c.cx >= track.X(c.cz) ? 1 : -1;
      const roadZ = c.cz + (hashFloat(rx, rz, seed ^ 853) - 0.5) * 180;
      const roadX = track.X(roadZ) + side * 4.5;
      const midX = lerp(roadX, c.cx, 0.52);
      const midZ = lerp(roadZ, c.cz, 0.48) + (hashFloat(rx, rz, seed ^ 857) - 0.5) * 180;
      const pts = smoothPolyline([[roadX, roadZ], [lerp(roadX, midX, 0.5), lerp(roadZ, midZ, 0.5)], [midX, midZ], [c.cx, c.cz]], 2);
      list.push({
        name: `${c.name} Spur`,
        kind: c.biome === 'alpine' ? 'rock' : c.biome === 'wetland' ? 'mud' : 'dirt',
        width: 3.5,
        points: pts,
        ...segBounds(pts),
      });
    }

    edgeCache.set(key, list);
    return list;
  }

  /** All 2D wilderness trails whose bounding box intersects `[minX, maxX] × [minZ, maxZ]`. */
  function trailsInBounds(minX, maxX, minZ, maxZ) {
    const rx0 = Math.floor((minX - REGION_SIZE) / REGION_SIZE);
    const rx1 = Math.floor((maxX + 250) / REGION_SIZE);
    const rz0 = Math.floor((minZ - REGION_SIZE) / REGION_SIZE);
    const rz1 = Math.floor((maxZ + 250) / REGION_SIZE);
    const out = [];
    for (let rx = rx0; rx <= rx1; rx++) {
      for (let rz = rz0; rz <= rz1; rz++) {
        const list = trailsForCell(rx, rz);
        for (let i = 0; i < list.length; i++) {
          const tr = list[i];
          if (tr.maxX < minX - 20 || tr.minX > maxX + 20 || tr.maxZ < minZ - 20 || tr.minZ > maxZ + 20) continue;
          out.push(tr);
        }
      }
    }
    return out;
  }

  /** Nearest 2D wilderness trail distance/weight at world `(x, z)`. */
  function trailAt(x, z) {
    let bestDist = 1e9;
    let bestWidth = 3.4;
    let bestKind = 'dirt';
    const grx = Math.floor(x / REGION_SIZE);
    const grz = Math.floor(z / REGION_SIZE);
    for (let rx = grx - 1; rx <= grx + 1; rx++) {
      for (let rz = grz - 1; rz <= grz + 1; rz++) {
        const list = trailsForCell(rx, rz);
        for (let t = 0; t < list.length; t++) {
          const tr = list[t];
          const pad = tr.width + 5;
          if (x < tr.minX - pad || x > tr.maxX + pad || z < tr.minZ - pad || z > tr.maxZ + pad) continue;
          const pts = tr.points;
          for (let i = 0; i < pts.length - 1; i++) {
            const ax = pts[i][0], az = pts[i][1];
            const bx = pts[i + 1][0], bz = pts[i + 1][1];
            const vx = bx - ax, vz = bz - az;
            const len2 = vx * vx + vz * vz;
            const u = len2 > 1e-6 ? saturate(((x - ax) * vx + (z - az) * vz) / len2) : 0;
            const dist = Math.hypot(x - (ax + vx * u), z - (az + vz * u));
            if (dist < bestDist) { bestDist = dist; bestWidth = tr.width; bestKind = tr.kind; }
          }
        }
      }
    }
    const trail = bestDist < bestWidth + 2.2 ? smoothstep(bestWidth + 1.8, bestWidth * 0.52, bestDist) : 0;
    return { trail, kind: bestKind, dist: bestDist };
  }

  /** Display descriptor for the HUD/map at any world `(x, z)`. */
  function describeAt(x, z) {
    const inHighwayZ = z > LAYOUT_BEGIN_Z + 120;
    const ad = inHighwayZ ? Math.abs(x - track.X(z)) : 9999;
    if (ad < 490) {
      return {
        id: 'corridor',
        name: 'Golden Line Valley',
        biome: 'corridor',
        biomeLabel: 'Main Highway Valley',
        inWilderness: false,
      };
    }
    const cell = regionAt(x, z);
    const meta = WILD_BIOMES[cell.biome] || WILD_BIOMES.meadow;
    return {
      id: cell.key,
      name: cell.name,
      biome: cell.biome,
      biomeLabel: meta.label,
      inWilderness: true,
      cell,
    };
  }

  return {
    REGION_SIZE,
    getCell,
    regionAt,
    weightsAt,
    cellsInBounds,
    wildLakeQ,
    wildStreamMetrics,
    waterLevelAt,
    applyWildernessHeight,
    trailsForCell,
    trailsInBounds,
    trailAt,
    describeAt,
  };
}
