// Builds the raw arrays for one streamed chunk. Runs in a worker; no three.js here.
import { smoothstep, lerp, saturate } from '../core/math.js';
import { hashFloat } from '../core/rng.js';
import {
  CHUNK_LEN, SUN_DIR_XZ, PORTAL_HALF_W, CORRIDOR_HALF_W, TERRAIN_HALF_W, WILD_TILE_W, WILD_FAR_W,
  GROUND_COLS, GROUND_COL_STEP, GROUND_ROWS, GROUND_ROW_STEP, GROUND_HALF_D, PATCH_COLS,
  TREE, TREE_TYPES, TREE_STRIDE, TREE_CELL, OPENING_STRETCH,
} from './config.js';

const ROW_STEP = 2.5;
const NEAR_STRIP = 140;
const HALF_COLUMNS = [
  0, 1.6, 2.8, 3.8, 4.85, 5.6, 6.6, 7.8, 9.0, PORTAL_HALF_W, 12, 13.8, 15.8, 18, 20.4, 23, 26, 29, 32.5, 36, 40, 44,
  48.5, 53, 58, 63.5, 69, 75, 81, 87.5, 94, 101, 108, 115.5, 123, 131, 139, 147.5, 156, 165, 174, 184, 194, 204.5,
  215, 226, 237.5, 249, 261, 273.5, 286, 299, 313, 328, 344, 360, 376, 393, 410, 428, 446, 464, 482, 500, 518, 536,
  554, 572, 586, CORRIDOR_HALF_W,
];
export const COLUMNS = [...HALF_COLUMNS.slice(1).reverse().map((v) => -v), ...HALF_COLUMNS];

const HORIZON_STEPS = [7, 14, 24, 36, 52, 72, 98, 130, 170, 220, 285, 365, 465, 590, 740];

// The planting of the opening shot, placed by hand: [z, metres from the line, kind, scale]. A broken line of
// poplars along the lane on the sun side, in ones, twos and threes so that no two shadows are alike, and a
// few standard trees in the far hedge. With the sun eight degrees up each throws a stripe sixty to a
// hundred metres long, back and across the crop toward the camera. All stand beyond the train, so none can
// ever come between the lens and the engine.
const P = 'poplar', O = 'oak';
const OPENING_TREES = [
  // along the lane: clumps of poplars, a spreading oak here and there, and open gaps between. The tall
  // ones are spaced so that their shadows cross the near wheat while the opening plays.
  [1649, 25.8, P, 0.5], [1652.5, 27.4, P, 0.38], [1681, 25.0, O, 0.62], [1706, 24.4, P, 0.7], [1709.5, 26.8, P, 0.46],
  [1724, 15.5, P, 0.42], [1731, 24.6, P, 0.97], [1736, 26.4, P, 0.56], [1740, 23.6, P, 0.55], [1749, 24.4, P, 0.9],
  [1759, 25.8, P, 0.5], [1774, 24.6, P, 0.9], [1789, 24.6, P, 0.62], [1798, 26.0, P, 0.9], [1815, 24.2, P, 0.95],
  [1837, 26.4, O, 0.55], [1850, 24.4, P, 0.86], [1856, 26.2, P, 0.58], [1866, 24.6, P, 0.94],
  [1886, 25.6, O, 0.66], [1907, 24.5, P, 0.88], [1924, 26.3, P, 0.52], [1928, 24.7, P, 0.72], [1957, 26.8, O, 0.72],
  [1975, 24.4, P, 0.78], [1979, 26.1, P, 0.56], [2006, 25.0, P, 0.64], [2031, 26.5, O, 0.6],
  [2050, 24.6, P, 0.74], [2054, 25.9, P, 0.5],
  // standard trees in the far hedge
  [1668, 61.5, O, 0.6], [1717, 62.0, O, 0.5], [1760, 60.9, O, 0.72], [1842, 62.4, O, 0.52],
  [1926, 61.2, O, 0.66], [2014, 61.8, O, 0.58],
];

function rowsFor(world, z0, z1) {
  const rows = [];
  for (let z = z0; z <= z1 + 1e-6; z += ROW_STEP) rows.push({ z, cut: 0 });
  // A tunnel face gets two coincident rows: carved ground in front, the hill behind it.
  for (const seg of world.layout.inRange(z0 - 400, z1 + 400)) {
    if (seg.type !== 'tunnel') continue;
    const [a, b] = world.terrain.tunnelSpan(seg);
    for (const [pz, entering] of [[a, true], [b, false]]) {
      if (pz <= z0 || pz > z1) continue;
      rows.push({ z: pz - 0.02, cut: entering ? 1 : 2, sample: pz - 0.3 });
      rows.push({ z: pz + 0.02, cut: entering ? 2 : 1, sample: pz + 0.3, portalPair: true });
    }
  }
  rows.sort((p, q) => p.z - q.z);
  // Drop regular rows that sit almost on top of a portal row.
  return rows.filter((r) => r.cut || !rows.some((o) => o.cut && Math.abs(o.z - r.z) < 0.4));
}

function buildTerrain(world, z0, z1) {
  const { terrain, track } = world;
  const rows = rowsFor(world, z0, z1);
  const nc = COLUMNS.length;
  const nr = rows.length;
  // One ghost row on each side keeps normals continuous across chunk borders.
  const all = [{ z: z0 - ROW_STEP, cut: 0 }, ...rows, { z: z1 + ROW_STEP, cut: 0 }];
  const pts = new Float64Array(all.length * nc * 3);
  for (let j = 0; j < all.length; j++) {
    const row = all[j];
    const z = row.z;
    const zs = row.sample ?? z;
    const cx = track.X(z);
    for (let i = 0; i < nc; i++) {
      const x = cx + COLUMNS[i];
      const k = (j * nc + i) * 3;
      pts[k] = x; pts[k + 1] = terrain.height(x, zs); pts[k + 2] = z;
    }
  }

  const count = nr * nc;
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const weights = new Float32Array(count * 4);
  const extra = new Float32Array(count * 4);
  const furrows = new Float32Array(count * 2);
  const biomeRows = rows.map((r) => terrain.biomeAt(r.z));
  const out = { color: [0, 0, 0], w: [0, 0, 0, 0], e: [0, 0, 0, 0], f: [0, 0] };
  let minY = 1e9, maxY = -1e9;

  for (let j = 0; j < nr; j++) {
    const g = j + 1;
    // Never difference across a tunnel face.
    let jm = g - 1, jp = g + 1;
    if (all[g].cut) {
      if (all[g].portalPair) jm = g; else jp = g;
    }
    for (let i = 0; i < nc; i++) {
      const v = j * nc + i;
      const k = (g * nc + i) * 3;
      const x = pts[k], y = pts[k + 1], z = pts[k + 2];
      position[v * 3] = x; position[v * 3 + 1] = y; position[v * 3 + 2] = z - z0;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const il = (g * nc + Math.max(0, i - 1)) * 3, ir = (g * nc + Math.min(nc - 1, i + 1)) * 3;
      const rm = (jm * nc + i) * 3, rp = (jp * nc + i) * 3;
      const ax = pts[rp] - pts[rm], ay = pts[rp + 1] - pts[rm + 1], az = pts[rp + 2] - pts[rm + 2];
      const bx = pts[ir] - pts[il], by = pts[ir + 1] - pts[il + 1], bz = pts[ir + 2] - pts[il + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      normal[v * 3] = nx; normal[v * 3 + 1] = ny; normal[v * 3 + 2] = nz;

      terrain.materialAt(x, z, y, Math.max(0.05, ny), COLUMNS[i], biomeRows[j], out);
      color.set(out.color, v * 3);
      weights.set(out.w, v * 4);
      extra[v * 4] = out.e[0]; extra[v * 4 + 1] = out.e[1]; extra[v * 4 + 2] = out.e[2];
      furrows[v * 2] = out.f[0]; furrows[v * 2 + 1] = out.f[1];
    }
  }

  // Horizon toward the sun: the tangent of the highest skyline angle. The shader compares it with the
  // sun's elevation, which gives kilometre-long hill shadows that lengthen as the sun sets.
  const LAT = 2;
  const latRows = [];
  for (let j = 0; j < nr; j += LAT) latRows.push(j);
  if (latRows[latRows.length - 1] !== nr - 1) latRows.push(nr - 1);
  const horizon = latRows.map((j) => {
    const line = new Float32Array(nc);
    for (let i = 0; i < nc; i++) {
      const v = j * nc + i;
      const x = position[v * 3], y = position[v * 3 + 1], z = position[v * 3 + 2] + z0;
      let best = -0.2;
      for (const t of HORIZON_STEPS) {
        const h = terrain.naturalRaw(x + SUN_DIR_XZ[0] * t, z + SUN_DIR_XZ[1] * t, false);
        const slope = (h - y - 2.2) / t;
        if (slope > best) best = slope;
      }
      line[i] = best;
    }
    return line;
  });
  for (let a = 0; a < latRows.length - 1; a++) {
    const j0 = latRows[a], j1 = latRows[a + 1];
    for (let j = j0; j <= j1; j++) {
      const t = (j - j0) / (j1 - j0 || 1);
      for (let i = 0; i < nc; i++) extra[(j * nc + i) * 4 + 3] = lerp(horizon[a][i], horizon[a + 1][i], t);
    }
  }

  // Three index ranges: far left wing, the near strip (which casts shadows), far right wing.
  const nearA = COLUMNS.findIndex((d) => d >= -NEAR_STRIP);
  let nearB = nc - 1;
  while (COLUMNS[nearB] > NEAR_STRIP) nearB--;
  const parts = [[0, nearA], [nearA, nearB], [nearB, nc - 1]].map(([from, to]) => {
    const indices = new Uint32Array((nr - 1) * (to - from) * 6);
    const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    let n = 0;
    for (let j = 0; j < nr - 1; j++) {
      const isFace = rows[j + 1].portalPair;
      for (let i = from; i < to; i++) {
        if (isFace && COLUMNS[i] >= -PORTAL_HALF_W - 0.01 && COLUMNS[i + 1] <= PORTAL_HALF_W + 0.01) continue;
        const a = j * nc + i, b = a + nc, c = a + 1, d = b + 1;
        indices[n++] = a; indices[n++] = b; indices[n++] = c;
        indices[n++] = c; indices[n++] = b; indices[n++] = d;
      }
    }
    for (let j = 0; j < nr; j++) {
      for (let i = from; i <= to; i++) {
        const k = (j * nc + i) * 3;
        for (let axis = 0; axis < 3; axis++) {
          box[axis] = Math.min(box[axis], position[k + axis]);
          box[axis + 3] = Math.max(box[axis + 3], position[k + axis]);
        }
      }
    }
    return { indices: indices.slice(0, n), box };
  });
  /** Baked skyline tangent at any (d, z) in the chunk, for things that grow on the ground. */
  const rowZ = rows.map((r) => r.z);
  function horizonAt(d, z) {
    let j = Math.min(nr - 2, Math.max(0, Math.floor((z - z0) / ROW_STEP)));
    while (j > 0 && rowZ[j] > z) j--;
    while (j < nr - 2 && rowZ[j + 1] < z) j++;
    let lo = 0, hi = nc - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (COLUMNS[m] <= d) lo = m; else hi = m; }
    const tx = Math.min(1, Math.max(0, (d - COLUMNS[lo]) / (COLUMNS[hi] - COLUMNS[lo] || 1)));
    const tz = Math.min(1, Math.max(0, (z - rowZ[j]) / (rowZ[j + 1] - rowZ[j] || 1)));
    const at = (r, c) => extra[(r * nc + c) * 4 + 3];
    return lerp(lerp(at(j, lo), at(j, hi), tx), lerp(at(j + 1, lo), at(j + 1, hi), tx), tz);
  }
  return { mesh: { position, normal, color, weights, extra, furrows, parts, minY, maxY }, horizonAt };
}

/** Height, crop masks and colour on a regular strip along the line, read by the grass and wheat shaders. */
function buildGround(world, z0, horizonAt) {
  const { terrain, track } = world;
  const data = new Float32Array(GROUND_COLS * GROUND_ROWS * 4);   // height, wheat, grass, fieldKind + tint
  const albedo = new Float32Array(GROUND_COLS * GROUND_ROWS * 4); // ground rgb (linear), baked horizon tangent
  const out = { color: [0, 0, 0], w: [0, 0, 0, 0], e: [0, 0, 0, 0] };
  const step = (2 * GROUND_HALF_D) / (GROUND_COLS - 1);
  // Heights first, with one ghost row each side, so every sample gets its true slope.
  const heights = new Float64Array(GROUND_COLS * (GROUND_ROWS + 2));
  for (let j = -1; j <= GROUND_ROWS; j++) {
    const z = z0 + j * GROUND_ROW_STEP;
    const cx = track.X(z);
    for (let i = 0; i < GROUND_COLS; i++) heights[(j + 1) * GROUND_COLS + i] = terrain.height(cx - GROUND_HALF_D + i * step, z);
  }
  for (let j = 0; j < GROUND_ROWS; j++) {
    const z = z0 + j * GROUND_ROW_STEP;
    const cx = track.X(z);
    const drift = track.slopeX(z);
    const biome = terrain.biomeAt(z);
    const state = terrain.lineStateAt(z);
    for (let i = 0; i < GROUND_COLS; i++) {
      const d = -GROUND_HALF_D + i * step;
      const x = cx + d;
      const row = (j + 1) * GROUND_COLS;
      const h = heights[row + i];
      const il = Math.max(0, i - 1), ir = Math.min(GROUND_COLS - 1, i + 1);
      const gx = (heights[row + ir] - heights[row + il]) / ((ir - il) * step);
      // Rows follow the curving line, so take the sideways drift back out of the along-line difference.
      const gz = (heights[row + GROUND_COLS + i] - heights[row - GROUND_COLS + i]) / (2 * GROUND_ROW_STEP) - gx * drift;
      const forest = terrain.materialAt(x, z, h, 1 / Math.sqrt(1 + gx * gx + gz * gz), d, biome, out);
      let wheat = out.w[1];
      let grass = out.w[0];
      const level = terrain.waterLevelAt(x, z);
      if (level !== null && h < level + 0.3) { wheat = 0; grass = 0; }
      if (Math.abs(d) < 5.05 && !state.tunnel && !state.bridge) { wheat = 0; grass = 0; }
      // Thin ground cover survives under trees; tall crops do not.
      grass = Math.max(grass, forest * 0.22) * (1 - out.e[2]);
      wheat *= (1 - out.e[2]) * (1 - smoothstep(0.1, 0.45, forest));
      const o = (j * GROUND_COLS + i) * 4;
      const fld = terrain.fieldAt(x, z);
      data[o] = h; data[o + 1] = wheat; data[o + 2] = grass; data[o + 3] = fld.kind + Math.min(0.99, fld.tint);
      albedo[o] = out.color[0]; albedo[o + 1] = out.color[1]; albedo[o + 2] = out.color[2];
      albedo[o + 3] = horizonAt(d, z);
    }
  }
  return { data, albedo };
}

function buildTrees(world, z0, z1) {
  const { terrain, track, noise } = world;
  const list = [];
  const chunkIndex = Math.round(z0 / CHUNK_LEN);
  const biomeCache = new Map();
  const biomeAt = (z) => {
    const key = Math.floor(z / 20);
    let b = biomeCache.get(key);
    if (!b) { b = terrain.biomeAt(key * 20 + 10); biomeCache.set(key, b); }
    return b;
  };
  const bridges = [];
  const lakes = [];
  for (const s of world.layout.inRange(z0 - 500, z1 + 500)) {
    if (s.type === 'viaduct' || s.type === 'river' || s.type === 'dam' || s.type === 'marsh') bridges.push(terrain.bridgeSpan(s));
    else if (s.type === 'lake') lakes.push(terrain.features(s));
  }
  /** The composed parcels of the opening: nothing grows there by chance. */
  const inOpeningField = (z, d) => z > OPENING_STRETCH.z0 && z < OPENING_STRETCH.z1 && d > OPENING_STRETCH.near && d < OPENING_STRETCH.far;

  /** Between the carriage and the water only low growth, so the lake is seen from the line. */
  const lakeView = (z, d) => lakes.some((f) => {
    const sd = f.side * d;
    return sd > 9 && sd < f.offset - 0.6 * f.rx && Math.abs(z - f.cz) < 0.9 * f.rz;
  });

  function blocked(x, z, h, d) {
    const ad = Math.abs(terrain.perpendicularD(x, z));
    if (ad < 10.2) {
      // Under a high bridge deck low trees may grow beneath the line, and the hill over a tunnel is just hill.
      const under = bridges.some(([a, b]) => z > a + 4 && z < b - 4);
      const buried = !under && terrain.lineStateAt(z).tunnel;
      if (!buried && (!under || track.Y(z) - h < 15 || ad < 7.6)) return true;
    }
    const level = terrain.waterLevelAt(x, z);
    if (level !== null && h < level + 0.25) return true;
    // Keep branching dirt/rock/mud off-road trails clear of trees and bushes
    if (terrain.trailAt(x, z).trail > 0.12) return true;
    const town = terrain.townInfluence(x, z);
    if (town) {
      const p = town.plan;
      if (Math.abs(z - p.zc) < 64 && Math.abs(d) < 18) return true;
      for (const s of p.streets) if (z > s.z0 - 2 && z < s.z1 + 2 && Math.abs(d - s.d) < s.width / 2 + 1.8) return true;
      for (const l of p.lanes) if (Math.abs(z - l.z) < l.width / 2 + 1.8 && d > Math.min(l.d0, l.d1) && d < Math.max(l.d0, l.d1)) return true;
      for (const house of p.houses) if (Math.hypot(d - house.d, z - house.z) < house.radius + 1) return true;
      if (Math.hypot(d - p.church.d, z - p.church.z) < 17) return true;
    }
    return false;
  }

  function add(x, h, z, d, type, scale, key) {
    // The lineside fence runs about ten metres out: no bush grows through it.
    if (type === TREE.BUSH && Math.abs(d) < 14.6) return;
    if (type !== TREE.BUSH && lakeView(z, d)) {
      if (hashFloat(key, 4) > 0.2) return;
      type = TREE.BUSH;
      scale *= 0.8;
    }
    list.push({
      x, y: h - 0.12, z, d, type, scale,
      yaw: hashFloat(key, 1) * Math.PI * 2, tint: hashFloat(key, 2), seed: hashFloat(key, 3),
    });
  }

  // Woodland and scattered trees inside the ±CORRIDOR_HALF_W corridor (outer 2D tiles plant their own forests!).
  const bands = [
    { min: 0, max: 330, step: 6.4, boost: 1 },
    { min: 330, max: CORRIDOR_HALF_W - 2, step: 10.5, boost: 1.18 },
  ];
  bands.forEach((band, bi) => {
    for (const sign of [-1, 1]) {
      const nz = Math.ceil(CHUNK_LEN / band.step);
      const nd = Math.ceil((band.max - band.min) / band.step);
      for (let iz = 0; iz < nz; iz++) {
        for (let id = 0; id < nd; id++) {
          const key = ((chunkIndex * 100003) ^ (bi * 7919) ^ (sign * 104729) ^ (iz * 1201 + id)) | 0;
          const z = z0 + (iz + 0.1 + 0.8 * hashFloat(key, 5)) * (CHUNK_LEN / nz);
          const d = sign * (band.min + (id + 0.1 + 0.8 * hashFloat(key, 6)) * band.step);
          const x = track.X(z) + d;
          const h = terrain.height(x, z, false);
          const e = band.step * 0.5;
          const slope = Math.hypot(terrain.height(x + e, z, false) - h, terrain.height(x, z + e, false) - h) / e;
          const biome = biomeAt(z);
          const forest = terrain.forestAt(x, z, h, slope, d, biome);
          const roll = hashFloat(key, 7);
          const lone = bi === 0 && roll > 0.9945;
          if (roll > forest * 0.96 && !lone) continue;
          if (blocked(x, z, h, d) || inOpeningField(z, d)) continue;
          const species = noise.noise2(x / 170 + 7, z / 170 - 3) + (hashFloat(key, 8) - 0.5) * 0.55;
          const conifer = Math.max(biome.pine, biome.tunnel * 0.6, (biome.mountain || 0) * 0.72, smoothstep(450, 800, Math.abs(d)) * 0.75) * (1 - (biome.forest || 0) * 0.72);
          let type;
          if (hashFloat(key, 9) < conifer * 0.9) type = species > -0.05 ? TREE.SPRUCE : TREE.PINE;
          else if ((biome.forest || 0) > 0.35 && species < -0.15) type = TREE.POPLAR;
          else if (species > 0.34) type = TREE.SPRUCE;
          else if (species < -0.44) type = TREE.POPLAR;
          else type = TREE.OAK;
          if (bi === 0 && forest < 0.55 && hashFloat(key, 10) < 0.2) type = TREE.BUSH;
          if (lone) type = hashFloat(key, 11) < 0.7 ? TREE.OAK : TREE.POPLAR;
          let scale = lerp(0.68, 1.25, hashFloat(key, 12)) * band.boost;
          if (forest > 0.75 && (biome.pine > 0.5 || (biome.forest || 0) > 0.5)) scale *= 1.12;
          add(x, h, z, d, type, scale, key);
          // Understorey along forest edges closes the gap between trunks and ground.
          if (bi === 0 && forest > 0.35 && Math.abs(d) < 120 && hashFloat(key, 13) < 0.22) {
            const bx = x + (hashFloat(key, 14) - 0.5) * 5, bz = z + (hashFloat(key, 15) - 0.5) * 5;
            const bh = terrain.height(bx, bz, false);
            if (bz >= z0 && bz < z1 && !blocked(bx, bz, bh, bx - track.X(bz))) add(bx, bh, bz, bx - track.X(bz), TREE.BUSH, lerp(0.6, 1.1, hashFloat(key, 16)), key ^ 55);
          }
        }
      }
    }
  });

  // Scrub on the open sides of the viaduct valley and the fells: gorse, hawthorn and bracken in clumps,
  // thick in some folds of the ground and missing from the next.
  const SCRUB = 12;
  for (let z = z0 + SCRUB * 0.5; z < z1; z += SCRUB) {
    const biome = biomeAt(z);
    if (Math.max(biome.viaduct, biome.tunnel * 0.5, (biome.mountain || 0) * 0.7) < 0.35) continue;
    for (let off = -520; off <= 520 && list.length < 5300; off += SCRUB) {
      const key = (Math.round(z * 1.9) * 6151 + Math.round(off * 1.3) * 389) | 0;
      const cz = z + (hashFloat(key, 51) - 0.5) * SCRUB;
      const d = off + (hashFloat(key, 52) - 0.5) * SCRUB;
      if (Math.abs(d) < 22) continue;
      const cx = track.X(cz) + d;
      if (noise.noise2(cx / 57 - 11, cz / 57 + 3) < 0.03 || hashFloat(key, 53) > 0.7) continue;
      const size = 2 + Math.floor(hashFloat(key, 54) * 5);
      for (let i = 0; i < size; i++) {
        const x = cx + (hashFloat(key, 60 + i) - 0.5) * 8, at = cz + (hashFloat(key, 70 + i) - 0.5) * 8;
        if (at < z0 || at >= z1) continue;
        const h = terrain.height(x, at, false);
        const dd = x - track.X(at);
        if (blocked(x, at, h, dd)) continue;
        add(x, h, at, dd, TREE.BUSH, lerp(0.55, 1.45, hashFloat(key, 80 + i) * hashFloat(key, 90 + i) + 0.2), key ^ (i * 977));
      }
    }
  }

  // Hedgerows follow field boundaries, with the odd standard tree.
  const HS = 2.7;
  for (let z = z0 + HS * 0.5; z < z1; z += HS) {
    const biome = biomeAt(z);
    if (biome.pine > 0.5 || biome.tunnel > 0.5 || (biome.grassland || 0) > 0.4 || (biome.forest || 0) > 0.4 || (biome.mountain || 0) > 0.4) continue;
    const cx = track.X(z);
    for (let d = -300; d <= 300; d += HS) {
      if (Math.abs(d) < 12) continue;
      const key = (Math.round(z * 3.7) * 7717 + Math.round(d * 2.3)) | 0;
      const jx = cx + d + (hashFloat(key, 21) - 0.5) * 1.5;
      const jz = z + (hashFloat(key, 22) - 0.5) * 1.5;
      if (jz < z0 || jz >= z1) continue;
      const f = terrain.fieldAt(jx, jz);
      if (!f.hedge || f.track || f.edge > 1.7) continue;
      if (hashFloat(key, 23) > 0.86) continue;
      const h = terrain.height(jx, jz, false);
      const dd = jx - track.X(jz);
      if (blocked(jx, jz, h, dd) || terrain.townInfluence(jx, jz)) continue;
      const slope = Math.abs(terrain.height(jx + 3, jz, false) - h) / 3;
      if (slope > 0.4) continue;
      const roll = hashFloat(key, 24);
      if (roll < 0.045) add(jx, h, jz, dd, TREE.OAK, lerp(0.62, 1.05, hashFloat(key, 25)), key);
      else add(jx, h, jz, dd, TREE.BUSH, lerp(0.74, 1.3, hashFloat(key, 25)), key);
    }
  }

  // The composed opening (see OPENING_TREES). Placed straight into the list: these are meant to stand
  // between the line and the lake. The seed picks the prototype within the species (see SPECIES_PROTOS).
  for (let i = 0; i < OPENING_TREES.length; i++) {
    const [z, d, kind, scale] = OPENING_TREES[i];
    if (z < z0 || z >= z1) continue;
    const x = track.X(z) + d;
    if (terrain.trailAt(x, z).trail > 0.12) continue;
    const key = 90001 + i;
    list.push({
      x, y: terrain.height(x, z, false) - 0.12, z, d, type: kind === O ? TREE.OAK : TREE.POPLAR, scale,
      yaw: hashFloat(key, 1) * Math.PI * 2, tint: 0.25 + 0.6 * hashFloat(key, 2), seed: kind === O ? 0.0075 : 0.0101,
    });
  }

  // Along the near side of the line, where a ruled fence used to run: ragged clumps of thorn, bracken and
  // bramble, bunched in places and missing for long stretches, so they slide past each other as the camera
  // moves. Not by the opening shot, by towns, nor at the mouths of tunnels and bridges.
  for (let z = z0 + 1.6; z < z1; z += 3.2) {
    if (z > OPENING_STRETCH.z0 - 20 && z < OPENING_STRETCH.z1 + 20) continue;
    const biome = biomeAt(z);
    if (biome.town > 0.1 || biome.tunnel > 0.15 || biome.viaduct > 0.4) continue;
    if (noise.noise2(z / 31 + 4.7, 0.37) + 0.35 * noise.noise2(z / 11, 8.1) < 0.2) continue;
    const key = (Math.round(z * 7.3) * 4099) | 0;
    const count = 1 + Math.floor(hashFloat(key, 91) * 3);
    for (let i = 0; i < count; i++) {
      const d = -(10.4 + hashFloat(key, 92 + i) * hashFloat(key, 96 + i) * 11);
      const at = z + (hashFloat(key, 100 + i) - 0.5) * 3.4;
      if (at < z0 || at >= z1) continue;
      const x = track.X(at) + d;
      const h = terrain.height(x, at, false);
      const level = terrain.waterLevelAt(x, at);
      if ((level !== null && h < level + 0.3) || terrain.lineStateAt(at).tunnel || terrain.lineStateAt(at).bridge) continue;
      if (h - track.Y(at) > 1.6) continue;
      list.push({
        x, y: h - 0.12, z: at, d, type: TREE.BUSH, scale: 0.2 + 0.3 * hashFloat(key, 104 + i),
        yaw: hashFloat(key, 108 + i) * 6.283, tint: hashFloat(key, 112 + i), seed: hashFloat(key, 116 + i),
      });
    }
  }

  // Under the viaduct the river banks are thick with alder and willow scrub.
  for (const seg of world.layout.inRange(z0 - 700, z1 + 700)) {
    if (seg.type !== 'viaduct') continue;
    const f = terrain.features(seg);
    for (let i = 0; i < 1500; i++) {
      const key = (seg.index * 49979687 + i) | 0;
      const x = f.xv + (hashFloat(key, 36) - 0.5) * 880;
      const bank = hashFloat(key, 37) < 0.5 ? -1 : 1;
      const z = terrain.valleyRiverZ(seg, f, x) + bank * (9 + hashFloat(key, 38) * hashFloat(key, 39) * 20);
      if (z < z0 || z >= z1 || list.length >= 5600) continue;
      if (noise.noise2(x / 41 - 7, z / 41 + 5) < -0.05) continue;
      const h = terrain.height(x, z, false);
      const d = x - track.X(z);
      if (blocked(x, z, h, d)) continue;
      add(x, h, z, d, TREE.BUSH, lerp(0.55, 1.35, hashFloat(key, 40)), key);
    }
  }

  // Waterside growth: willowy clumps and poplar stands along banks.
  for (const seg of world.layout.inRange(z0 - 500, z1 + 500)) {
    if (seg.type !== 'river' && seg.type !== 'lake') continue;
    const f = terrain.features(seg);
    for (let i = 0; i < 900; i++) {
      const key = (seg.index * 15485863 + i) | 0;
      let x, z;
      if (seg.type === 'river') {
        x = f.xr + (hashFloat(key, 31) - 0.5) * 760;
        const side = hashFloat(key, 32) < 0.5 ? -1 : 1;
        z = terrain.riverZ(seg, f, x) + side * (terrain.riverWidth(seg, f, x) + 3 + hashFloat(key, 33) * 12);
      } else {
        const a = hashFloat(key, 31) * Math.PI * 2;
        const q = 1.1 + hashFloat(key, 32) * 0.32;
        x = f.cx + Math.cos(a) * f.rx * q; z = f.cz + Math.sin(a) * f.rz * q;
      }
      if (z < z0 || z >= z1) continue;
      if (noise.noise2(x / 55 + 19, z / 55) < 0.08) continue;
      const h = terrain.height(x, z, false);
      const d = x - track.X(z);
      if (Math.abs(d) < 22 || blocked(x, z, h, d)) continue;
      const roll = hashFloat(key, 34);
      const type = roll < 0.38 ? TREE.BUSH : roll < 0.66 ? TREE.OAK : roll < 0.82 ? TREE.POPLAR : TREE.SPRUCE;
      add(x, h, z, d, type, lerp(0.6, 1.1, hashFloat(key, 35)), key);
    }
  }

  // Gardens and churchyard trees in the towns.
  for (const seg of world.layout.inRange(z0 - 300, z1 + 300)) {
    if (seg.type !== 'town') continue;
    const plan = terrain.features(seg).plan;
    for (let i = 0; i < 260; i++) {
      const key = (seg.index * 32452843 + i) | 0;
      const d = (hashFloat(key, 41) - 0.5) * 340;
      const z = plan.zc + (hashFloat(key, 42) - 0.5) * 430;
      if (z < z0 || z >= z1) continue;
      const x = track.X(z) + d;
      const h = terrain.height(x, z, false);
      if (blocked(x, z, h, d)) continue;
      const roll = hashFloat(key, 43);
      add(x, h, z, d, roll < 0.45 ? TREE.OAK : roll < 0.62 ? TREE.POPLAR : TREE.BUSH, lerp(0.5, 0.95, hashFloat(key, 44)), key);
    }
  }

  /** Skyline toward the sun as seen from the crown, so woods in a hill's shadow go dark together. */
  function crownHorizon(t) {
    const y = t.y + 6.5 * t.scale;
    let best = -0.2;
    for (let i = 1; i < HORIZON_STEPS.length; i++) {
      const dist = HORIZON_STEPS[i];
      const h = terrain.naturalRaw(t.x + SUN_DIR_XZ[0] * dist, t.z + SUN_DIR_XZ[1] * dist, false);
      best = Math.max(best, (h - y) / dist);
    }
    return best;
  }

  // Group by cell and species so the renderer can cull and copy whole runs at once.
  const cells = new Map();
  for (const t of list) {
    const key = `${Math.floor((t.d + TERRAIN_HALF_W) / TREE_CELL)}_${Math.floor((t.z - z0) / TREE_CELL)}`;
    let c = cells.get(key);
    if (!c) { c = { items: Array.from({ length: TREE_TYPES }, () => []) }; cells.set(key, c); }
    c.items[t.type].push(t);
  }
  const data = new Float32Array(list.length * TREE_STRIDE);
  const out = [];
  let w = 0;
  for (const c of cells.values()) {
    const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    const ranges = [];
    for (let type = 0; type < TREE_TYPES; type++) {
      ranges.push(w, c.items[type].length);
      for (const t of c.items[type]) {
        data.set([t.x, t.y, t.z - z0, t.scale, t.yaw, t.tint, t.seed, crownHorizon(t)], w * TREE_STRIDE);
        w++;
        box[0] = Math.min(box[0], t.x); box[1] = Math.min(box[1], t.y); box[2] = Math.min(box[2], t.z - z0);
        box[3] = Math.max(box[3], t.x); box[4] = Math.max(box[4], t.y); box[5] = Math.max(box[5], t.z - z0);
      }
    }
    out.push({ box, ranges });
  }
  return { cells: out, data };
}

export function buildChunk(world, index) {
  const z0 = index * CHUNK_LEN;
  const z1 = z0 + CHUNK_LEN;
  world.layout.ensure(z1 + 900);
  const { mesh: terrain, horizonAt } = buildTerrain(world, z0, z1);
  const ground = buildGround(world, z0, horizonAt);
  const trees = buildTrees(world, z0, z1);
  return { index, z0, terrain, ground, trees };
}

/** Water surface mesh for a lake, river or valley segment. Vertices are relative to the segment centre in z. */
export function buildWater(world, segIndex) {
  const { terrain, layout } = world;
  while (layout.segments.length <= segIndex) layout.ensure(layout.segments[layout.segments.length - 1]?.z1 + 1 || 0);
  const seg = layout.segments[segIndex];
  const f = terrain.features(seg);
  const zRef = seg.zc;
  const verts = [], depth = [], flow = [];
  const indices = [];

  function grid(nu, nv, at, accept) {
    const base = verts.length / 3;
    const dd = [];
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const [x, z, fx, fz] = at(i, j);
        const h = terrain.height(x, z);
        verts.push(x, f.level, z - zRef);
        depth.push(f.level - h);
        dd.push(f.level - h);
        flow.push(fx, fz);
      }
    }
    const row = nu + 1;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * row + i, b = a + row, c = a + 1, d = b + 1;
        if (Math.max(dd[a], dd[b], dd[c], dd[d]) < -0.45) continue;
        if (accept && !accept(verts[(base + a) * 3], verts[(base + a) * 3 + 2] + zRef)) continue;
        indices.push(base + a, base + b, base + c, base + c, base + b, base + d);
      }
    }
  }

  if (seg.type === 'lake') {
    const x0 = f.cx - f.rx * 1.45, x1 = f.cx + f.rx * 1.45;
    const z0 = f.cz - f.rz * 1.45, z1 = f.cz + f.rz * 1.45;
    const nu = Math.ceil((x1 - x0) / 4), nv = Math.ceil((z1 - z0) / 4);
    grid(nu, nv, (i, j) => [x0 + ((x1 - x0) * i) / nu, z0 + ((z1 - z0) * j) / nv, 0.25, 0.1], (x, z) => terrain.lakeQ(f, x, z) < 1.14);
  } else if (seg.type === 'river') {
    const reach = 1080;
    const nu = Math.ceil((reach * 2) / 5);
    grid(nu, 12, (i, j) => {
      const x = f.xr - reach + (reach * 2 * i) / nu;
      const half = terrain.riverWidth(seg, f, x) + 8;
      const sl = terrain.riverSlope(seg, f, x);
      const z = terrain.riverZ(seg, f, x) + ((j / 12) * 2 - 1) * half * Math.sqrt(1 + sl * sl);
      const l = Math.hypot(1, sl);
      return [x, z, 1 / l, sl / l];
    });
  } else if (seg.type === 'viaduct') {
    const reach = 1150;
    const nu = Math.ceil((reach * 2) / 6);
    grid(nu, 8, (i, j) => {
      const x = f.xv - reach + (reach * 2 * i) / nu;
      const z = terrain.valleyRiverZ(seg, f, x) + ((j / 8) * 2 - 1) * 17;
      const sl = (terrain.valleyRiverZ(seg, f, x + 3) - terrain.valleyRiverZ(seg, f, x - 3)) / 6;
      const l = Math.hypot(1, sl);
      return [x, z, 1 / l, sl / l];
    });
  } else if (seg.type === 'dam') {
    // Dual-level water: (1) High canyon reservoir held behind the concrete dam wall, (2) Deep downstream tailrace river!
    const buildSub = (level, type, fn) => {
      const sv = [], sdArr = [], sf = [], si = [];
      const subGrid = (nu, nv, at) => {
        const base = sv.length / 3;
        const dd = [];
        for (let j = 0; j <= nv; j++) {
          for (let i = 0; i <= nu; i++) {
            const [x, z, fx, fz] = at(i, j);
            const h = terrain.height(x, z);
            sv.push(x, level, z - zRef);
            sdArr.push(level - h);
            dd.push(level - h);
            sf.push(fx, fz);
          }
        }
        const row = nu + 1;
        for (let j = 0; j < nv; j++) {
          for (let i = 0; i < nu; i++) {
            const a = j * row + i, b = a + row, c = a + 1, d = b + 1;
            if (Math.max(dd[a], dd[b], dd[c], dd[d]) < -0.45) continue;
            si.push(base + a, base + b, base + c, base + c, base + b, base + d);
          }
        }
      };
      fn(subGrid);
      return {
        segIndex, zRef, level, type,
        position: new Float32Array(sv), depth: new Float32Array(sdArr), flow: new Float32Array(sf),
        indices: new Uint32Array(si),
      };
    };

    // 1) High Reservoir Lake (sd in [2.0, 760], ordered left-to-right in X for consistent +Y winding)
    const z0 = f.zd - f.half * 1.42, z1 = f.zd + f.half * 1.42;
    const resNu = 115, resNv = Math.ceil((z1 - z0) / 6);
    const res = buildSub(f.level, 'damRes', (g) => {
      g(resNu, resNv, (i, j) => {
        const z = z0 + ((z1 - z0) * j) / resNv;
        const t = i / resNu;
        const sd = f.resSide > 0 ? (2.0 + 758 * t) : (760 - 758 * t);
        const x = world.track.X(z) + f.resSide * sd;
        return [x, z, -f.resSide * 0.14, 0.04];
      });
    });

    // 2) Downstream Tailrace River (sd in [-16, -980], ordered left-to-right in X)
    const tailNu = 155;
    const tail = buildSub(f.tailLevel, 'damTail', (g) => {
      g(tailNu, 8, (i, j) => {
        const t = i / tailNu;
        const sd = f.resSide > 0 ? (-980 + 964 * t) : (16 + 964 * t);
        const x = f.xd + sd;
        const rz = terrain.damTailRiverZ(seg, f, x);
        const sl = (terrain.damTailRiverZ(seg, f, x + 3) - terrain.damTailRiverZ(seg, f, x - 3)) / 6;
        const l = Math.hypot(1, sl);
        const dir = -f.resSide;
        return [x, rz + ((j / 8) * 2 - 1) * 18, dir / l, (dir * sl) / l];
      });
    });

    return { segIndex, zRef, level: f.level, type: 'dam', bodies: [res, tail] };
  } else if (seg.type === 'coast') {
    // Open sparkling ocean bay along seaSide (ordered left-to-right in X for consistent +Y winding)
    const z0 = f.zc - f.half * 1.02, z1 = f.zc + f.half * 1.02;
    const nu = 105, nv = Math.ceil((z1 - z0) / 8);
    grid(nu, nv, (i, j) => {
      const z = z0 + ((z1 - z0) * j) / nv;
      const t = i / nu;
      const sd = f.seaSide > 0 ? (14 + 840 * t) : (854 - 840 * t);
      const x = world.track.X(z) + f.seaSide * sd;
      return [x, z, -f.seaSide * 0.22, 0.14];
    });
    return {
      segIndex, zRef, level: f.level, type: 'coastSea',
      position: new Float32Array(verts), depth: new Float32Array(depth), flow: new Float32Array(flow),
      indices: new Uint32Array(indices),
    };
  } else if (seg.type === 'marsh') {
    // Shallow mirror-like flooded cypress/pine marsh basin beneath the low timber trestle causeway
    const z0 = f.zc - f.half * 0.92, z1 = f.zc + f.half * 0.92;
    const nu = 110, nv = Math.ceil((z1 - z0) / 7);
    grid(nu, nv, (i, j) => {
      const z = z0 + ((z1 - z0) * j) / nv;
      const d = -520 + (1040 * i) / nu;
      return [world.track.X(z) + d, z, 0.06, 0.08];
    });
    return {
      segIndex, zRef, level: f.level, type: 'marshWater',
      position: new Float32Array(verts), depth: new Float32Array(depth), flow: new Float32Array(flow),
      indices: new Uint32Array(indices),
    };
  } else {
    return null;
  }
  return {
    segIndex, zRef, level: f.level, type: seg.type,
    position: new Float32Array(verts), depth: new Float32Array(depth), flow: new Float32Array(flow),
    indices: new Uint32Array(indices),
  };
}

// ============================================================================================================
// INFINITE 2D WILDERNESS TILES (LOD 0 near drivable 200×200 m + LOD 1 far 400×400 m + 2D Lakes/Streams)
// ============================================================================================================

/** Helper: builds a curved-band 2D terrain mesh + perimeter skirt over d ∈ [d0, d0+spanD], z ∈ [z0, z0+spanZ]. */
function buildWildTerrainGrid(world, d0, spanD, z0, spanZ, nd, nz, skirtDepth, detail) {
  const { terrain, track } = world;
  const stepD = spanD / nd;
  const stepZ = spanZ / nz;
  const nc = nd + 1;
  const nr = nz + 1;
  const xRef = Math.round(track.X(z0 + spanZ * 0.5) + d0 + spanD * 0.5);

  // Evaluate heights with 1 ghost ring around all 4 sides so normals are 100% seamless across tile borders!
  const gCols = nc + 2;
  const gRows = nr + 2;
  const pts = new Float64Array(gRows * gCols * 3);
  for (let gj = 0; gj < gRows; gj++) {
    const z = z0 + (gj - 1) * stepZ;
    const cx = track.X(z);
    for (let gi = 0; gi < gCols; gi++) {
      const d = d0 + (gi - 1) * stepD;
      const x = cx + d;
      const k = (gj * gCols + gi) * 3;
      pts[k] = x;
      pts[k + 1] = terrain.height(x, z, detail);
      pts[k + 2] = z;
    }
  }

  const gridCount = nr * nc;
  // Add perimeter skirt vertices (4 edges) so LOD 0 ↔ LOD 1 and corridor seams NEVER show a 1-pixel crack.
  const perimCount = 2 * nc + 2 * nr;
  const totalVerts = gridCount + perimCount;
  const position = new Float32Array(totalVerts * 3);
  const normal = new Float32Array(totalVerts * 3);
  const color = new Float32Array(totalVerts * 3);
  const weights = new Float32Array(totalVerts * 4);
  const extra = new Float32Array(totalVerts * 4);
  const furrows = new Float32Array(totalVerts * 2);
  const heightsY = new Float32Array(gridCount);

  const biomeRows = new Array(nr);
  for (let j = 0; j < nr; j++) biomeRows[j] = terrain.biomeAt(z0 + j * stepZ);
  const out = { color: [0, 0, 0], w: [0, 0, 0, 0], e: [0, 0, 0, 0], f: [0, 0] };
  const box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];

  for (let j = 0; j < nr; j++) {
    const gj = j + 1;
    for (let i = 0; i < nc; i++) {
      const gi = i + 1;
      const v = j * nc + i;
      const k = (gj * gCols + gi) * 3;
      const x = pts[k], y = pts[k + 1], z = pts[k + 2];
      const lx = x - xRef, lz = z - z0;
      position[v * 3] = lx;
      position[v * 3 + 1] = y;
      position[v * 3 + 2] = lz;
      heightsY[v] = y;
      if (lx < box[0]) box[0] = lx; if (lx > box[3]) box[3] = lx;
      if (y < box[1]) box[1] = y; if (y > box[4]) box[4] = y;
      if (lz < box[2]) box[2] = lz; if (lz > box[5]) box[5] = lz;

      const il = (gj * gCols + (gi - 1)) * 3;
      const ir = (gj * gCols + (gi + 1)) * 3;
      const rm = ((gj - 1) * gCols + gi) * 3;
      const rp = ((gj + 1) * gCols + gi) * 3;
      const ax = pts[rp] - pts[rm], ay = pts[rp + 1] - pts[rm + 1], az = pts[rp + 2] - pts[rm + 2];
      const bx = pts[ir] - pts[il], by = pts[ir + 1] - pts[il + 1], bz = pts[ir + 2] - pts[il + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      normal[v * 3] = nx; normal[v * 3 + 1] = ny; normal[v * 3 + 2] = nz;

      const d = d0 + i * stepD;
      terrain.materialAt(x, z, y, Math.max(0.05, ny), d, biomeRows[j], out);
      color.set(out.color, v * 3);
      weights.set(out.w, v * 4);
      extra[v * 4] = out.e[0]; extra[v * 4 + 1] = out.e[1]; extra[v * 4 + 2] = out.e[2];
      furrows[v * 2] = out.f[0]; furrows[v * 2 + 1] = out.f[1];
    }
  }

  // Baked long-range skyline horizon toward the sun (sampled on coarse stride and interpolated)
  const hStride = detail ? 4 : 2;
  const hSteps = detail ? HORIZON_STEPS : [18, 48, 110, 220, 380, 620];
  const hGrid = new Float32Array(gridCount);
  const sampleJ = [];
  for (let j = 0; j < nr; j += hStride) sampleJ.push(j);
  if (sampleJ[sampleJ.length - 1] !== nr - 1) sampleJ.push(nr - 1);
  const sampleI = [];
  for (let i = 0; i < nc; i += hStride) sampleI.push(i);
  if (sampleI[sampleI.length - 1] !== nc - 1) sampleI.push(nc - 1);

  for (const j of sampleJ) {
    for (const i of sampleI) {
      const v = j * nc + i;
      const x = position[v * 3] + xRef, y = position[v * 3 + 1], z = position[v * 3 + 2] + z0;
      let best = -0.2;
      for (let s = 0; s < hSteps.length; s++) {
        const t = hSteps[s];
        const h = terrain.naturalRaw(x + SUN_DIR_XZ[0] * t, z + SUN_DIR_XZ[1] * t, false);
        const slope = (h - y - 2.2) / t;
        if (slope > best) best = slope;
      }
      hGrid[v] = best;
    }
  }
  for (let aj = 0; aj < sampleJ.length - 1; aj++) {
    const j0 = sampleJ[aj], j1 = sampleJ[aj + 1];
    for (let ai = 0; ai < sampleI.length - 1; ai++) {
      const i0 = sampleI[ai], i1 = sampleI[ai + 1];
      const h00 = hGrid[j0 * nc + i0], h10 = hGrid[j0 * nc + i1];
      const h01 = hGrid[j1 * nc + i0], h11 = hGrid[j1 * nc + i1];
      for (let j = j0; j <= j1; j++) {
        const tz = (j - j0) / (j1 - j0 || 1);
        for (let i = i0; i <= i1; i++) {
          const tx = (i - i0) / (i1 - i0 || 1);
          const hv = lerp(lerp(h00, h10, tx), lerp(h01, h11, tx), tz);
          extra[(j * nc + i) * 4 + 3] = hv;
        }
      }
    }
  }

  // Copy perimeter vertices downward by skirtDepth
  let sv = gridCount;
  const copySkirt = (src) => {
    const dst = sv++;
    position[dst * 3] = position[src * 3];
    position[dst * 3 + 1] = position[src * 3 + 1] - skirtDepth;
    position[dst * 3 + 2] = position[src * 3 + 2];
    normal[dst * 3] = normal[src * 3]; normal[dst * 3 + 1] = normal[src * 3 + 1]; normal[dst * 3 + 2] = normal[src * 3 + 2];
    color[dst * 3] = color[src * 3]; color[dst * 3 + 1] = color[src * 3 + 1]; color[dst * 3 + 2] = color[src * 3 + 2];
    weights[dst * 4] = weights[src * 4]; weights[dst * 4 + 1] = weights[src * 4 + 1];
    weights[dst * 4 + 2] = weights[src * 4 + 2]; weights[dst * 4 + 3] = weights[src * 4 + 3];
    extra[dst * 4] = extra[src * 4]; extra[dst * 4 + 1] = extra[src * 4 + 1];
    extra[dst * 4 + 2] = extra[src * 4 + 2]; extra[dst * 4 + 3] = extra[src * 4 + 3];
    furrows[dst * 2] = furrows[src * 2]; furrows[dst * 2 + 1] = furrows[src * 2 + 1];
    return dst;
  };
  const sBot = new Uint32Array(nc), sTop = new Uint32Array(nc), sLeft = new Uint32Array(nr), sRight = new Uint32Array(nr);
  for (let i = 0; i < nc; i++) sBot[i] = copySkirt(i);
  for (let i = 0; i < nc; i++) sTop[i] = copySkirt((nr - 1) * nc + i);
  for (let j = 0; j < nr; j++) sLeft[j] = copySkirt(j * nc);
  for (let j = 0; j < nr; j++) sRight[j] = copySkirt(j * nc + (nc - 1));
  box[1] -= skirtDepth;

  const gridTris = nd * nz * 6;
  const skirtTris = (nd * 2 + nz * 2) * 6;
  const indices = new Uint32Array(gridTris + skirtTris);
  let n = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nd; i++) {
      const a = j * nc + i, b = a + nc, c = a + 1, d = b + 1;
      indices[n++] = a; indices[n++] = b; indices[n++] = c;
      indices[n++] = c; indices[n++] = b; indices[n++] = d;
    }
  }
  // Stitch skirts facing outward
  for (let i = 0; i < nd; i++) {
    const a = i, c = i + 1, sa = sBot[i], sc = sBot[i + 1];
    indices[n++] = a; indices[n++] = c; indices[n++] = sa;
    indices[n++] = c; indices[n++] = sc; indices[n++] = sa;
  }
  for (let i = 0; i < nd; i++) {
    const a = (nr - 1) * nc + i, c = a + 1, sa = sTop[i], sc = sTop[i + 1];
    indices[n++] = a; indices[n++] = sa; indices[n++] = c;
    indices[n++] = c; indices[n++] = sa; indices[n++] = sc;
  }
  for (let j = 0; j < nz; j++) {
    const a = j * nc, b = (j + 1) * nc, sa = sLeft[j], sb = sLeft[j + 1];
    indices[n++] = a; indices[n++] = sa; indices[n++] = b;
    indices[n++] = b; indices[n++] = sa; indices[n++] = sb;
  }
  for (let j = 0; j < nz; j++) {
    const a = j * nc + nd, b = (j + 1) * nc + nd, sa = sRight[j], sb = sRight[j + 1];
    indices[n++] = a; indices[n++] = b; indices[n++] = sa;
    indices[n++] = b; indices[n++] = sb; indices[n++] = sa;
  }

  function horizonAt(d, z) {
    const u = Math.min(nd - 1e-4, Math.max(0, (d - d0) / stepD));
    const v = Math.min(nz - 1e-4, Math.max(0, (z - z0) / stepZ));
    const i = Math.floor(u), j = Math.floor(v), tx = u - i, tz = v - j;
    const at = (r, c) => extra[(r * nc + c) * 4 + 3];
    return lerp(lerp(at(j, i), at(j, i + 1), tx), lerp(at(j + 1, i), at(j + 1, i + 1), tx), tz);
  }

  return {
    xRef, z0, d0, spanD, spanZ, nd, nz, heightsY,
    mesh: { position, normal, color, weights, extra, furrows, parts: [{ indices, box }] },
    horizonAt,
  };
}

/** Builds one 200 m × 200 m 2D grass ground patch `(gx, gz)` (81 × 101 texels). */
function buildWildGroundPatch(world, d0, z0, horizonAt) {
  const { terrain, track } = world;
  const cols = PATCH_COLS;
  const rows = GROUND_ROWS;
  const data = new Float32Array(cols * rows * 4);
  const albedo = new Float32Array(cols * rows * 4);
  const out = { color: [0, 0, 0], w: [0, 0, 0, 0], e: [0, 0, 0, 0] };
  const step = GROUND_COL_STEP;
  const heights = new Float64Array(cols * (rows + 2));
  for (let j = -1; j <= rows; j++) {
    const z = z0 + j * GROUND_ROW_STEP;
    const cx = track.X(z);
    for (let i = 0; i < cols; i++) heights[(j + 1) * cols + i] = terrain.height(cx + d0 + i * step, z);
  }
  for (let j = 0; j < rows; j++) {
    const z = z0 + j * GROUND_ROW_STEP;
    const cx = track.X(z);
    const drift = track.slopeX(z);
    const biome = terrain.biomeAt(z);
    for (let i = 0; i < cols; i++) {
      const d = d0 + i * step;
      const x = cx + d;
      const row = (j + 1) * cols;
      const h = heights[row + i];
      const il = Math.max(0, i - 1), ir = Math.min(cols - 1, i + 1);
      const gx = (heights[row + ir] - heights[row + il]) / ((ir - il) * step);
      const gz = (heights[row + cols + i] - heights[row - cols + i]) / (2 * GROUND_ROW_STEP) - gx * drift;
      const forest = terrain.materialAt(x, z, h, 1 / Math.sqrt(1 + gx * gx + gz * gz), d, biome, out);
      let wheat = out.w[1];
      let grass = out.w[0];
      const level = terrain.waterLevelAt(x, z);
      if (level !== null && h < level + 0.3) { wheat = 0; grass = 0; }
      grass = Math.max(grass, forest * 0.22) * (1 - out.e[2]);
      wheat *= (1 - out.e[2]) * (1 - smoothstep(0.1, 0.45, forest));
      const o = (j * cols + i) * 4;
      const fld = terrain.fieldAt(x, z);
      data[o] = h; data[o + 1] = wheat; data[o + 2] = grass; data[o + 3] = fld.kind + Math.min(0.99, fld.tint);
      albedo[o] = out.color[0]; albedo[o + 1] = out.color[1]; albedo[o + 2] = out.color[2];
      albedo[o + 3] = horizonAt(d, z);
    }
  }
  return { data, albedo };
}

/** Builds procedural 2D wilderness trees inside d ∈ [d0, d0+spanD], z ∈ [z0, z0+spanZ]. */
function buildWildTrees(world, d0, spanD, z0, spanZ, xRef, step, boost, seedTag) {
  const { terrain, track, noise, regions } = world;
  const list = [];
  const nd = Math.ceil(spanD / step);
  const nz = Math.ceil(spanZ / step);
  const biomeEmpty = { pine: 0, tunnel: 0, viaduct: 0, town: 0, lake: 0 };

  for (let iz = 0; iz < nz; iz++) {
    for (let id = 0; id < nd; id++) {
      const key = ((seedTag * 100003) ^ (iz * 1201 + id * 37)) | 0;
      const z = z0 + (iz + 0.1 + 0.8 * hashFloat(key, 5)) * (spanZ / nz);
      const d = d0 + (id + 0.1 + 0.8 * hashFloat(key, 6)) * (spanD / nd);
      const x = track.X(z) + d;
      const h = terrain.height(x, z, false);
      const e = step * 0.5;
      const slope = Math.hypot(terrain.height(x + e, z, false) - h, terrain.height(x, z + e, false) - h) / e;
      const forest = terrain.forestAt(x, z, h, slope, d, biomeEmpty);
      const roll = hashFloat(key, 7);
      const lone = step < 12 && roll > 0.994;
      if (roll > forest * 0.95 && !lone) continue;
      const wl = terrain.waterLevelAt(x, z);
      if (wl !== null && h < wl + 0.35) continue;
      if (step < 14 && terrain.trailAt(x, z).trail > 0.12) continue;

      const bw = regions ? regions.weightsAt(x, z) : null;
      const species = noise.noise2(x / 170 + 7, z / 170 - 3) + (hashFloat(key, 8) - 0.5) * 0.55;
      const conifer = bw ? saturate(bw.pine * 0.92 + bw.alpine * 0.85 + bw.moor * 0.45 + 0.18) : 0.65;
      let type;
      if (hashFloat(key, 9) < conifer) type = species > -0.05 ? TREE.SPRUCE : TREE.PINE;
      else if (species > 0.32) type = TREE.SPRUCE;
      else if (species < -0.40) type = TREE.POPLAR;
      else type = TREE.OAK;
      if (step < 12 && forest < 0.52 && hashFloat(key, 10) < 0.22) type = TREE.BUSH;
      if (lone) type = hashFloat(key, 11) < 0.65 ? TREE.OAK : TREE.POPLAR;
      let scale = lerp(0.68, 1.28, hashFloat(key, 12)) * boost;
      if (bw && bw.pine > 0.55 && forest > 0.7) scale *= 1.1;
      list.push({
        x, y: h - 0.12, z, d, type, scale,
        yaw: hashFloat(key, 1) * Math.PI * 2, tint: hashFloat(key, 2), seed: hashFloat(key, 3),
      });
    }
  }

  const data = new Float32Array(list.length * TREE_STRIDE);
  const ranges = [];
  const byType = Array.from({ length: TREE_TYPES }, () => []);
  for (const t of list) byType[t.type].push(t);
  let w = 0;
  for (let type = 0; type < TREE_TYPES; type++) {
    ranges.push(w, byType[type].length);
    for (const t of byType[type]) {
      // Lightweight crown horizon check for wilderness trees
      const yTop = t.y + 6.5 * t.scale;
      let best = -0.2;
      for (const dist of [36, 110, 260, 520]) {
        const hh = terrain.naturalRaw(t.x + SUN_DIR_XZ[0] * dist, t.z + SUN_DIR_XZ[1] * dist, false);
        best = Math.max(best, (hh - yTop) / dist);
      }
      data.set([t.x - xRef, t.y, t.z - z0, t.scale, t.yaw, t.tint, t.seed, best], w * TREE_STRIDE);
      w++;
    }
  }
  return { cells: [{ box: [0, 0, 0, 0, 0, 0], ranges }], data, xLocal: true };
}

/** Near high-res 200×200 m drivable 2D wilderness tile `(gx, gz)`. */
export function buildWildTile(world, gx, gz) {
  const d0 = gx * WILD_TILE_W;
  const z0 = gz * CHUNK_LEN;
  const built = buildWildTerrainGrid(world, d0, WILD_TILE_W, z0, CHUNK_LEN, 40, 40, 3.5, true);
  const groundPatch = buildWildGroundPatch(world, d0, z0, built.horizonAt);
  const trees = buildWildTrees(world, d0, WILD_TILE_W, z0, CHUNK_LEN, built.xRef, 8.6, 1.0, (gx * 73856093) ^ (gz * 19349663));
  return {
    kind: 'wild',
    key: `w:${gx},${gz}`,
    gx, gz,
    d0, z0,
    xRef: built.xRef,
    spanD: WILD_TILE_W,
    spanZ: CHUNK_LEN,
    nd: built.nd,
    nz: built.nz,
    heightsY: built.heightsY,
    terrain: built.mesh,
    groundPatch,
    trees,
  };
}

/** Far horizon 400×400 m LOD 1 super-tile `(fx, fz)` (d0 = fx*400 + 200 aligns exactly with ±600 corridor!). */
export function buildFarTile(world, fx, fz) {
  const d0 = fx * WILD_FAR_W + 200;
  const z0 = fz * WILD_FAR_W;
  const built = buildWildTerrainGrid(world, d0, WILD_FAR_W, z0, WILD_FAR_W, 16, 16, 14.0, false);
  const trees = buildWildTrees(world, d0, WILD_FAR_W, z0, WILD_FAR_W, built.xRef, 26.0, 1.55, (fx * 83492791) ^ (fz * 2971215073));
  return {
    kind: 'far',
    key: `f:${fx},${fz}`,
    fx, fz,
    d0, z0,
    xRef: built.xRef,
    spanD: WILD_FAR_W,
    spanZ: WILD_FAR_W,
    nd: built.nd,
    nz: built.nz,
    terrain: built.mesh,
    trees,
  };
}

/** Ready-to-render water geometry for a 2D wilderness lake or meandering stream in region cell `(rx, rz)`. */
export function buildWildWater(world, rx, rz) {
  const { terrain, regions } = world;
  if (!regions) return null;
  const cell = regions.getCell(rx, rz);
  if (!cell.lake && !cell.stream) return null;

  const isLake = !!cell.lake;
  const feat = isLake ? cell.lake : cell.stream;
  const xRef = Math.round(feat.cx);
  const zRef = Math.round(feat.cz);
  const level = feat.level;
  const verts = [];
  const waterAttr = [];
  const fadeAttr = [];
  const indices = [];
  const samples = [];
  const box = [1e9, 1e9, -1e9, -1e9];

  const horizonAt = (wx, wz) => {
    let best = -0.2;
    for (const dist of [28, 85, 190, 380, 620]) {
      const h = terrain.naturalRaw(wx + SUN_DIR_XZ[0] * dist, wz + SUN_DIR_XZ[1] * dist, false);
      best = Math.max(best, (h - level - 2.2) / dist);
    }
    return best;
  };

  function emitGrid(nu, nv, at, accept) {
    const base = verts.length / 3;
    const dd = new Float32Array((nu + 1) * (nv + 1));
    const wxArr = new Float64Array((nu + 1) * (nv + 1));
    const wzArr = new Float64Array((nu + 1) * (nv + 1));
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const idx = j * (nu + 1) + i;
        const [wx, wz, fx, fz] = at(i, j);
        wxArr[idx] = wx; wzArr[idx] = wz;
        const h = terrain.height(wx, wz, true);
        const dep = level - h;
        dd[idx] = dep;
        const lx = wx - xRef, lz = wz - zRef;
        verts.push(lx, level, lz);
        waterAttr.push(Math.max(0, dep), fx, fz, horizonAt(wx, wz));
        fadeAttr.push(smoothstep(-0.35, 0.25, dep));
        if (dep > 0.05) {
          if (wx < box[0]) box[0] = wx; if (wx > box[2]) box[2] = wx;
          if (wz < box[1]) box[1] = wz; if (wz > box[3]) box[3] = wz;
          if (i % 3 === 0 && j % 3 === 0) samples.push(lx, lz);
        }
      }
    }
    const row = nu + 1;
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = j * row + i, b = a + row, c = a + 1, d = b + 1;
        if (Math.max(dd[a], dd[b], dd[c], dd[d]) < -0.35) continue;
        if (accept && !accept(wxArr[a], wzArr[a])) continue;
        indices.push(base + a, base + b, base + c, base + c, base + b, base + d);
      }
    }
  }

  if (isLake) {
    const l = cell.lake;
    const pad = Math.max(l.rx, l.rz) * 1.48;
    const x0 = l.cx - pad, x1 = l.cx + pad;
    const z0 = l.cz - pad, z1 = l.cz + pad;
    const nu = Math.min(96, Math.max(24, Math.ceil((x1 - x0) / 5.5)));
    const nv = Math.min(96, Math.max(24, Math.ceil((z1 - z0) / 5.5)));
    emitGrid(nu, nv, (i, j) => [x0 + ((x1 - x0) * i) / nu, z0 + ((z1 - z0) * j) / nv, 0.22, 0.12],
      (wx, wz) => regions.wildLakeQ(l, wx, wz) < 1.18);
  } else {
    const st = cell.stream;
    const nu = Math.min(140, Math.max(36, Math.ceil((st.halfLen * 2) / 8)));
    const nv = 10;
    const px = -st.dirZ, pz = st.dirX;
    emitGrid(nu, nv, (i, j) => {
      const along = -st.halfLen + (st.halfLen * 2 * i) / nu;
      const bend = st.amp * Math.sin(along * st.freq + st.phase)
        + 18 * world.noise.noise1(along / 120, st.rxKey * 31 + st.rzKey);
      const lat = ((j / nv) * 2 - 1) * (st.width + 7);
      const wx = st.cx + st.dirX * along + px * (bend + lat);
      const wz = st.cz + st.dirZ * along + pz * (bend + lat);
      return [wx, wz, st.dirX, st.dirZ];
    });
  }

  if (!indices.length) return null;
  return {
    id: feat.id,
    type: isLake ? 'wild-lake' : 'wild-stream',
    ready: true,
    level, xRef, zRef,
    position: new Float32Array(verts),
    water: new Float32Array(waterAttr),
    fade: new Float32Array(fadeAttr),
    indices: new Uint32Array(indices),
    samples: new Float32Array(samples),
    sampleArea: isLake ? 260 : 120,
    box,
  };
}
