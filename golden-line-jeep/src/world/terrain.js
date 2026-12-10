// Terrain: rolling base country, then the set-piece landforms (ridge, valley, rivers, lakes, town sites),
// then the railway earthworks. Also answers "what grows here" for colouring and planting.
// Pure JS: runs identically on the main thread and in the chunk workers.
import { lerp, smoothstep, saturate, lin, mix3 } from '../core/math.js';
import { hashFloat } from '../core/rng.js';
import { FORMATION, TUNNEL_COVER, PORTAL_HALF_W, OPENING_STRETCH, LAYOUT_BEGIN_Z } from './config.js';
import { planTown } from './town.js';

const SEGMENT_REACH = 720;

export function createTerrain(layout, track, noise, regions = null) {
  const featureCache = new Map();
  const nearCache = new Map();
  const trailCache = new Map();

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

  function makeTrail(name, kind, width, rawPoints) {
    // Subdivide gently with Chaikin smoothing so trails look organic both in 3D and on the map.
    let pts = rawPoints;
    for (let iter = 0; iter < 2; iter++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
        next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      next.push(pts[pts.length - 1]);
      pts = next;
    }
    return { name, kind, width, points: pts, ...segBounds(pts) };
  }

  /** Deterministic off-road dirt/rock/mud trails owned by one layout segment. */
  function trailsFor(seg) {
    let list = trailCache.get(seg.index);
    if (list) return list;
    list = [];
    const r = (k) => hashFloat(seg.index, k, 9137);
    const pt = (z, d) => [track.X(z) + d, z];

    // Special handcrafted opening trails right around START_Z = 1675 so players immediately see branching tracks!
    if (seg.z0 <= 1675 && seg.z1 >= 2100) {
      list.push(makeTrail('Meadow Loop', 'dirt', 3.4, [
        pt(1718, 5.2), pt(1748, 42), pt(1805, 96), pt(1875, 138), pt(1955, 110), pt(2015, 48), pt(2055, 5.2),
      ]));
      list.push(makeTrail('West Ridge Track', 'dirt', 3.3, [
        pt(1785, -5.2), pt(1835, -62), pt(1910, -165), pt(2005, -245), pt(2110, -190), pt(2185, -82), pt(2225, -5.2),
      ]));
      list.push(makeTrail('Highland Spur', 'rock', 3.1, [
        pt(1910, -165), pt(1965, -320), pt(2045, -460), pt(2135, -520),
      ]));
    } else if (seg.type === 'fields') {
      const s = seg.side;
      const zA = seg.z0 + 55, zB = seg.z1 - 55, zm = (zA + zB) * 0.5;
      const reach = 135 + r(1) * 240;
      list.push(makeTrail('Countryside Loop', 'dirt', 3.4, [
        pt(zA, s * 5.2), pt(lerp(zA, zm, 0.45), s * (reach * 0.55)), pt(zm, s * reach),
        pt(lerp(zm, zB, 0.55), s * (reach * 0.72)), pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'grassland') {
      const s = seg.side;
      const zA = seg.z0 + 60, zB = seg.z1 - 60, zm = (zA + zB) * 0.5;
      const reach = 190 + r(1) * 220;
      list.push(makeTrail('Prairie Ridge Trail', 'dirt', 3.6, [
        pt(zA, s * 5.2), pt(lerp(zA, zm, 0.4), s * (reach * 0.6)), pt(zm, s * reach),
        pt(lerp(zm, zB, 0.6), s * (reach * 0.78)), pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'forest') {
      const s = seg.side;
      const zA = seg.z0 + 55, zB = seg.z1 - 55;
      const reach = 165 + r(2) * 210;
      list.push(makeTrail('Deepwood Hollow Track', 'mud', 3.4, [
        pt(zA, s * 5.2), pt(lerp(zA, zB, 0.28), s * (reach * 0.55)),
        pt(lerp(zA, zB, 0.52), s * reach), pt(lerp(zA, zB, 0.76), s * (reach * 0.62)),
        pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'mountain' || seg.type === 'snowpass') {
      const s = seg.mountain?.cliffSide ?? seg.side;
      const zA = seg.z0 + 95, zB = seg.z1 - 95, zm = seg.mountain?.z ?? seg.zc;
      const reach = 115 + r(3) * 110;
      list.push(makeTrail(seg.type === 'snowpass' ? 'Glacier Ridge Track' : 'Summit Crag Spur', 'rock', 3.3, [
        pt(zA, s * 5.2), pt(lerp(zA, zm, 0.5), s * (reach * 0.65)), pt(zm, s * reach),
        pt(lerp(zm, zB, 0.5), s * (reach * 0.72)), pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'badlands') {
      const s = seg.side;
      const zA = seg.z0 + 75, zB = seg.z1 - 75, zc = seg.badlands?.z ?? seg.zc;
      list.push(makeTrail('Monument Butte Loop', 'rock', 3.4, [
        pt(zA, s * 5.2), pt(lerp(zA, zc, 0.45), s * 110), pt(zc, s * 205),
        pt(lerp(zc, zB, 0.55), s * 115), pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'coast') {
      const f = features(seg);
      const ss = f.seaSide;
      // Scenic dirt headland road driving straight out onto the rocky promontory to the Coastal Lighthouse!
      list.push(makeTrail('Lighthouse Headland Road', 'dirt', 3.5, [
        pt(f.headlandZ - 145, ss * 5.2), pt(f.headlandZ - 65, ss * 34),
        pt(f.headlandZ, ss * 76), pt(f.headlandZ + 65, ss * 34), pt(f.headlandZ + 145, ss * 5.2),
      ]));
      // Breezy coastal bluff trail on the landward downs
      list.push(makeTrail('Sea-Cliff Downs Track', 'dirt', 3.3, [
        pt(seg.z0 + 80, -ss * 5.2), pt(f.zc, -ss * 135), pt(seg.z1 - 80, -ss * 5.2),
      ]));
    } else if (seg.type === 'marsh') {
      const f = features(seg);
      const s = seg.side;
      // Muddy amphibious/off-road swamp loop weaving between mossy marsh hummock islands!
      list.push(makeTrail('Cypress Mire Trail', 'mud', 3.5, [
        pt(seg.z0 + 80, s * 5.2), pt(f.zc - 95, s * 78), pt(f.zc, s * 132),
        pt(f.zc + 95, s * 82), pt(seg.z1 - 80, s * 5.2),
      ]));
    } else if (seg.type === 'canyon') {
      const f = features(seg);
      const s = seg.side;
      const zA = seg.z0 + 75, zB = seg.z1 - 75, zc = f.zc;
      // Stepped red-rock sandstone bench trail climbing onto the canyon mid-mesa!
      list.push(makeTrail('Redrock Mesa Trail', 'rock', 3.4, [
        pt(zA, s * 5.2), pt(lerp(zA, zc, 0.45), s * (f.floorHalfW + 38)),
        pt(zc, s * (f.floorHalfW + 84)), pt(lerp(zc, zB, 0.55), s * (f.floorHalfW + 42)),
        pt(zB, s * 5.2),
      ]));
      // Dry sandy arroyo wash track winding along the opposite canyon floor
      list.push(makeTrail('Arroyo Wash Track', 'dirt', 3.3, [
        pt(zA + 40, -s * 5.2), pt(lerp(zA, zc, 0.5), -s * (f.floorHalfW * 0.82)),
        pt(lerp(zc, zB, 0.5), -s * (f.floorHalfW * 0.78)), pt(zB - 40, -s * 5.2),
      ]));
    } else if (seg.type === 'dam') {
      const f = features(seg);
      const [a, b] = bridgeSpan(seg);
      const rs = f.resSide;
      // Dramatic switchback service track descending into the downstream gorge to the foot of the 42 m dam & powerhouse!
      list.push(makeTrail('Powerhouse Access Road', 'rock', 3.5, [
        pt(a - 110, -rs * 5.2), pt(a - 45, -rs * 78), pt(lerp(a, f.zd, 0.55), -rs * 135),
        pt(f.zd, -rs * 82), pt(lerp(f.zd, b, 0.55), -rs * 138),
        pt(b + 45, -rs * 78), pt(b + 110, -rs * 5.2),
      ]));
      // Scenic rocky rim track hugging the high red-rock cliffs above the reservoir shoreline
      list.push(makeTrail('Reservoir Rim Track', 'rock', 3.3, [
        pt(a - 105, rs * 5.2), pt(a - 40, rs * 96), pt(f.zd - f.half * 1.15, rs * 190),
        pt(f.zd - f.half * 1.38, rs * 360), pt(f.zd + f.half * 1.38, rs * 360),
        pt(f.zd + f.half * 1.15, rs * 190), pt(b + 40, rs * 96), pt(b + 105, rs * 5.2),
      ]));
    } else if (seg.type === 'lake') {
      const f = features(seg);
      const s = f.side;
      const zA = Math.max(seg.z0 + 40, f.cz - f.rz * 1.28);
      const zB = Math.min(seg.z1 - 40, f.cz + f.rz * 1.28);
      const outer = Math.min(540, f.offset + f.rx * 1.18);
      list.push(makeTrail('Lakeshore Rim', 'dirt', 3.3, [
        pt(zA, s * 5.2), pt(f.cz - f.rz * 0.92, s * (f.offset * 0.82)),
        pt(f.cz - f.rz * 0.35, s * outer), pt(f.cz + f.rz * 0.35, s * outer),
        pt(f.cz + f.rz * 0.92, s * (f.offset * 0.82)), pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'pine') {
      const s = seg.side;
      const zA = seg.z0 + 45, zB = seg.z1 - 45;
      const reach = 210 + r(2) * 260;
      list.push(makeTrail('Timber Trail', 'dirt', 3.5, [
        pt(zA, s * 5.2), pt(lerp(zA, zB, 0.25), s * (reach * 0.52)),
        pt(lerp(zA, zB, 0.50), s * reach), pt(lerp(zA, zB, 0.75), s * (reach * 0.65)),
        pt(zB, s * 5.2),
      ]));
    } else if (seg.type === 'tunnel') {
      const [a, b] = tunnelSpan(seg);
      const s = seg.side;
      const ridgeReach = 120 + r(3) * 140;
      // Mountain pass climbing over the ridge above the tunnel!
      list.push(makeTrail('Ridge Switchback', 'rock', 3.2, [
        pt(a - 95, s * 5.2), pt(a - 35, s * 68), pt(lerp(a, b, 0.25), s * ridgeReach),
        pt(lerp(a, b, 0.5), s * (ridgeReach * 0.45)), pt(lerp(a, b, 0.75), s * (ridgeReach * 0.95)),
        pt(b + 35, s * 64), pt(b + 95, s * 5.2),
      ]));
    } else if (seg.type === 'viaduct') {
      const [a, b] = bridgeSpan(seg);
      const s = seg.side;
      // Valley floor trail descending underneath the viaduct arches and climbing back out!
      list.push(makeTrail('Viaduct Valley Ford', 'mud', 3.6, [
        pt(a - 95, s * 5.2), pt(a - 25, s * 88), pt(lerp(a, b, 0.32), s * 135),
        pt(lerp(a, b, 0.52), 0), pt(lerp(a, b, 0.72), -s * 120),
        pt(b + 25, -s * 76), pt(b + 95, -s * 5.2),
      ]));
    } else if (seg.type === 'river') {
      const f = features(seg);
      const s = seg.side;
      const reach = 110 + r(4) * 160;
      list.push(makeTrail('Riverbank Ford', 'mud', 3.4, [
        pt(f.zr - 140, s * 5.2), pt(f.zr - 55, s * reach), pt(f.zr + 55, s * reach * 0.9), pt(f.zr + 140, s * 5.2),
      ]));
    } else if (seg.type === 'town') {
      const s = -seg.side;
      const zA = seg.z0 + 60, zB = seg.z1 - 60, zc = seg.town.z;
      list.push(makeTrail('Outpost Hill Track', 'dirt', 3.3, [
        pt(zA, s * 5.2), pt(lerp(zA, zc, 0.55), s * 115), pt(zc, s * 225),
        pt(lerp(zc, zB, 0.55), s * 115), pt(zB, s * 5.2),
      ]));
    }
    trailCache.set(seg.index, list);
    return list;
  }

  function trailsInRange(z0, z1) {
    const out = [];
    for (const seg of layout.inRange(z0 - 300, z1 + 300)) {
      const list = trailsFor(seg);
      for (let i = 0; i < list.length; i++) out.push(list[i]);
    }
    return out;
  }

  function trailsInBounds(minX, maxX, minZ, maxZ) {
    const out = trailsInRange(minZ, maxZ).filter(
      (tr) => tr.maxX >= minX - 20 && tr.minX <= maxX + 20 && tr.maxZ >= minZ - 20 && tr.minZ <= maxZ + 20,
    );
    if (regions) {
      const wild = regions.trailsInBounds(minX, maxX, minZ, maxZ);
      for (let i = 0; i < wild.length; i++) out.push(wild[i]);
    }
    return out;
  }

  /** Returns { trail: 0..1, kind, dist } for the nearest branching off-road dirt/rock/mud trail. */
  function trailAt(x, z) {
    let bestDist = 1e9;
    let bestWidth = 3.4;
    let bestKind = 'dirt';
    const segs = layout.inRange(z - 420, z + 420);
    for (let s = 0; s < segs.length; s++) {
      const list = trailsFor(segs[s]);
      for (let t = 0; t < list.length; t++) {
        const tr = list[t];
        const pad = tr.width + 4;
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
    let trail = bestDist < bestWidth + 2.2 ? smoothstep(bestWidth + 1.8, bestWidth * 0.52, bestDist) : 0;
    if (regions) {
      const wt = regions.trailAt(x, z);
      if (wt.dist < bestDist) {
        bestDist = wt.dist;
        bestKind = wt.kind;
        trail = Math.max(trail, wt.trail);
      }
    }
    return { trail, kind: bestKind, dist: bestDist };
  }

  /**
   * Soft-gating mud intensity 0..1:
   * - Opening showcase mud basin around (z ≈ 1805, d ≈ +96) along the Meadow Loop & low valley marshes
   * - Viaduct valley floors, damp river/lake margins, and lowland forest/meadow mud pockets
   * - Always 0 on the main paved highway.
   */
  function mudAt(x, z, h, slope, d, biome) {
    const ad = Math.abs(d);
    if (ad < 9.2 && !lineStateAt(z).bridge) return 0;
    if (slope > 0.48) return 0;
    const flat = smoothstep(0.48, 0.16, slope);
    let mud = 0;
    // Showcase mud basin along the opening Meadow Loop so players can feel mud physics early
    const dOpen = Math.hypot((d - 82) / 36, (z - 1805) / 50);
    if (dOpen < 1.35) mud = Math.max(mud, smoothstep(1.3, 0.42, dOpen) * 0.94);

    // Damp marshy flats & soft shorelines near rivers and lakes
    const level = waterLevelAt(x, z);
    if (level !== null) {
      const bank = smoothstep(level + 2.0, level + 0.15, h) * smoothstep(level - 0.95, level - 0.05, h);
      const patch = smoothstep(-0.22, 0.28, noise.noise2(x / 46 + 11, z / 46 - 7));
      mud = Math.max(mud, bank * (0.45 + 0.55 * patch) * 0.95);
    }

    // Viaduct valley bottoms are often soft wet mud
    if (biome.viaduct > 0.25 && ad < 280) {
      const belowDeck = smoothstep(12, 26, track.Y(z) - h);
      const patch = smoothstep(0.05, 0.42, noise.fbm(x / 85, z / 85, 2));
      mud = Math.max(mud, biome.viaduct * belowDeck * patch * 0.9);
    }

    // Scattered natural lowland mud basins across fields, pine woods & 2D wetlands
    if (ad > 22) {
      const n = noise.fbm(x / 108 + 19.3, z / 108 - 12.7, 2);
      const pocket = smoothstep(0.37, 0.56, n) * smoothstep(18, 4, h - track.Y(z));
      mud = Math.max(mud, pocket * 0.88);
      if (regions && (ad > 460 || z < LAYOUT_BEGIN_Z)) {
        const bw = regions.weightsAt(x, z);
        if (bw.wetland > 0.15) {
          const wetN = noise.fbm(x / 84 - 5.1, z / 84 + 9.4, 2);
          mud = Math.max(mud, bw.wetland * smoothstep(0.12, 0.44, wetN) * 0.92);
        }
      }
    }

    // Extreme tidal silt & abyssal mire aprons around Sunken Island & Viaduct Mire Apex Vaults (demands MAX Tires Lv 3!)
    for (const seg of near(z)) {
      if (seg.type === 'lake') {
        const f = features(seg);
        const ix = f.cx - f.side * f.rx * 0.42;
        const iDist = Math.hypot(x - ix, z - f.cz);
        if (iDist > 6 && iDist < 28) {
          mud = Math.max(mud, smoothstep(28, 12, iDist) * 0.96);
        }
      } else if (seg.type === 'viaduct') {
        const f = features(seg);
        const mx = f.xv + (seg.side || 1) * 58;
        const mz = valleyRiverZ(seg, f, mx) + (seg.side || 1) * 20;
        const mDist = Math.hypot(x - mx, z - mz);
        if (mDist < 34) {
          mud = Math.max(mud, smoothstep(34, 10, mDist) * 0.98);
        }
      }
    }
    return saturate(mud * flat);
  }

  function near(z) {
    const bin = Math.floor(z / 100);
    let list = nearCache.get(bin);
    if (!list) {
      list = layout.inRange(bin * 100 - SEGMENT_REACH, bin * 100 + 100 + SEGMENT_REACH)
        .filter((s) => s.type !== 'fields' && s.type !== 'pine' && s.type !== 'grassland' && s.type !== 'forest');
      // Application order matters: ridges/mountains/canyons/badlands rise first, then gorges/dams/coast/marsh/water cuts, then towns level the ground.
      const order = { tunnel: 0, mountain: 0, snowpass: 0, canyon: 0, badlands: 0, viaduct: 1, dam: 1, coast: 1, marsh: 1, river: 2, lake: 3, town: 4 };
      list.sort((a, b) => order[a.type] - order[b.type] || a.index - b.index);
      nearCache.set(bin, list);
    }
    return list;
  }

  function features(seg) {
    let f = featureCache.get(seg.index);
    if (f) return f;
    if (seg.type === 'lake') {
      const { z, offset, rx, rz } = seg.lake;
      f = { cz: z, cx: track.X(z) + seg.side * offset, rx, rz, offset, side: seg.side, level: track.Y(z) - 3.4 };
    } else if (seg.type === 'viaduct') {
      const v = seg.valley;
      const deckY = track.Y(v.z);
      f = { zv: v.z, xv: track.X(v.z), half: v.half, depth: v.depth, phase: v.phase, amp: v.amp, deckY, floorY: deckY - v.depth };
      f.level = f.floorY - 0.5;
    } else if (seg.type === 'tunnel') {
      const t = seg.ridge;
      f = { zt: t.z, half: t.half, height: t.height, phase: t.phase };
    } else if (seg.type === 'mountain' || seg.type === 'snowpass') {
      const m = seg.mountain;
      f = { zm: m.z, half: m.half, climb: m.climb, cliffSide: m.cliffSide, snowy: !!m.snowy };
    } else if (seg.type === 'badlands') {
      const b = seg.badlands;
      f = { zc: b.z, half: b.half, mesaH: b.mesaH };
    } else if (seg.type === 'coast') {
      const c = seg.coast;
      const deckY = track.Y(c.z);
      f = {
        zc: c.z, half: c.half, seaSide: c.seaSide, cliffDrop: c.cliffDrop,
        headlandZ: c.headlandZ, headlandX: track.X(c.headlandZ) + c.seaSide * 56,
        deckY, level: deckY - c.cliffDrop,
      };
    } else if (seg.type === 'marsh') {
      const m = seg.marsh;
      const deckY = track.Y(m.z);
      f = {
        zc: m.z, half: m.half, spanHalf: m.spanHalf, phase: m.phase,
        deckY, level: deckY - 2.35,
      };
    } else if (seg.type === 'canyon') {
      const c = seg.canyon;
      f = { zc: c.z, half: c.half, wallH: c.wallH, floorHalfW: c.floorHalfW };
    } else if (seg.type === 'dam') {
      const dm = seg.dam;
      const deckY = track.Y(dm.z);
      const xd = track.X(dm.z);
      const floorY = deckY - dm.depth;
      f = {
        zd: dm.z, xd, half: dm.half, depth: dm.depth, resSide: dm.resSide,
        phase: dm.phase, amp: dm.amp, deckY, floorY,
        level: deckY - 3.6,          // high reservoir water surface held near the dam crest
        tailLevel: floorY + 0.65,    // downstream canyon tailrace river surface
      };
    } else if (seg.type === 'river') {
      const r = seg.river;
      const drop = r.grand ? 8.2 : 4.0;
      f = { zr: r.z, xr: track.X(r.z), width: r.width, phase: r.phase, amp: r.amp, skew: r.skew, grand: !!r.grand, level: track.Y(r.z) - drop };
    } else if (seg.type === 'town') {
      f = { zc: seg.town.z, side: seg.side, inValley: !!seg.town.inValley, y: track.Y(seg.town.z), plan: planTown(seg) };
    } else {
      f = {};
    }
    featureCache.set(seg.index, f);
    return f;
  }

  // ---- centre lines of the two meandering water courses ----
  function valleyCentre(seg, f, x) {
    return f.zv + f.amp * (Math.sin((x - f.xv) * 0.0042 + f.phase) - Math.sin(f.phase))
      + 38 * (noise.noise1(x / 430, seg.index) - noise.noise1(f.xv / 430, seg.index));
  }
  function valleyRiverZ(seg, f, x) {
    return valleyCentre(seg, f, x) + 34 * Math.sin(x / 97 + f.phase * 2) + 14 * noise.noise1(x / 61, seg.index + 3);
  }
  function damGorgeCenterZ(seg, f, x) {
    return f.zd + f.amp * (Math.sin((x - f.xd) * 0.0038 + f.phase) - Math.sin(f.phase))
      + 22 * (noise.noise1(x / 360, seg.index + 17) - noise.noise1(f.xd / 360, seg.index + 17));
  }
  function damTailRiverZ(seg, f, x) {
    return damGorgeCenterZ(seg, f, x) + 18 * Math.sin((x - f.xd) / 86 + f.phase) + 8 * noise.noise1(x / 58, seg.index + 23);
  }
  function riverZ(seg, f, x) {
    return f.zr + f.skew * (x - f.xr) + f.amp * (Math.sin((x - f.xr) * 0.0085 + f.phase) - Math.sin(f.phase))
      + 16 * (noise.noise1(x / 96, seg.index) - noise.noise1(f.xr / 96, seg.index));
  }
  function riverSlope(seg, f, x) { return (riverZ(seg, f, x + 2) - riverZ(seg, f, x - 2)) / 4; }
  function riverWidth(seg, f, x) { return f.width * (1 + 0.22 * noise.noise1(x / 130, seg.index + 9)); }

  function lakeQ(f, x, z) {
    const qx = (x - f.cx) / f.rx;
    const qz = (z - f.cz) / f.rz;
    return Math.sqrt(qx * qx + qz * qz) + 0.17 * noise.noise2(x / 96, z / 96) + 0.07 * noise.noise2(x / 29, z / 29);
  }

  // ---- landforms ----
  function base(x, z, d, trackY, detail) {
    const ad = Math.abs(d);
    let h = trackY - 1.1;
    // Broad, smooth rolling hills & mountain flanks: damped fractal rolloff prevents spiky cones on outer columns.
    h += lerp(2.4, 31, smoothstep(30, 520, ad)) * noise.fbm(x / 290, z / 290, 3, 0.40) * 1.5;
    h += lerp(0.7, 4.4, smoothstep(14, 280, ad)) * noise.fbm(x / 115 + 5.1, z / 115 - 2.7, 2, 0.40) * 1.3;
    if (detail) h += 0.16 * noise.noise2(x / 11, z / 11) + 0.05 * noise.noise2(x / 3.3, z / 3.3);
    if (regions) {
      return regions.applyWildernessHeight(x, z, h, trackY, detail);
    }
    const far = smoothstep(560, 1900, ad);
    if (far > 0) {
      // Broken ranges: gates in the mountains leave long open vistas.
      const gate = smoothstep(-0.4, 0.4, noise.noise2(x / 1900 + 11, z / 1900 - 4));
      // Ease off the sharpest crests: a lone spike on the coarse far mesh reads as a pyramid.
      const crest = noise.ridged(x / 840, z / 840, detail ? 4 : 3);
      h += far * (18 + 235 * (crest > 0.46 ? 0.46 + (crest - 0.46) * 0.45 : crest) * gate);
    }
    return h;
  }

  /** Landforms only: no tunnel cover clamp, no railway earthworks. */
  function naturalRaw(x, z, detail = true) {
    const trackY = track.Y(z);
    const d = x - track.X(z);
    let h = base(x, z, d, trackY, detail);
    const list = near(z);
    for (let k = 0; k < list.length; k++) {
      const seg = list[k];
      const f = features(seg);
      if (seg.type === 'tunnel') {
        const zc = f.zt + 34 * (Math.sin(d * 0.0058 + f.phase) - Math.sin(f.phase));
        const t = Math.abs(z - zc) / f.half;
        if (t >= 1) continue;
        const shape = (1 - t * t) * (1 - t * t);
        const lateral = 0.86 + 0.34 * noise.fbm(x / 230, z / 230, 3) + 0.3 * smoothstep(60, 520, Math.abs(d));
        h += f.height * shape * lateral + 6 * shape * noise.ridged(x / 220, z / 220, 2) * smoothstep(8, 60, Math.abs(d));
        // Steep rocky Alpine Summit crag perched beside the tunnel crest (broad plateau crown, requires MAX Lift + MAX Powertrain!)
        const rx = track.X(f.zt) + (seg.side || 1) * 42;
        const cDist = Math.hypot(x - rx, z - f.zt);
        if (cDist < 44) {
          h += 12.0 * smoothstep(44, 11, cDist);
        }
      } else if (seg.type === 'viaduct') {
        if (Math.abs(z - f.zv) > 640) continue;
        const vReach = smoothstep(1060, 780, Math.abs(d));
        if (vReach <= 0) continue;
        const zc = valleyCentre(seg, f, x);
        const widen = 1 + 0.55 * smoothstep(130, 950, Math.abs(x - f.xv));
        let t = Math.abs(z - zc) / (f.half * widen);
        if (t < 1.4) {
          t += 0.1 * noise.noise2(x / 135, z / 135) * smoothstep(0.12, 0.6, t);
          const p = (1 - smoothstep(0.24, 1.06, t)) * vReach;
          if (p > 0) {
            const floor = f.floorY + 1.4 + 2.0 * noise.fbm(x / 150, z / 150, 3) + 2.2 * smoothstep(0, 0.3, t) + Math.abs(x - f.xv) * 0.004;
            h = lerp(h, Math.min(h, Math.max(floor, f.level + 0.45)), p);
          }
          // Well away from the viaduct the ground mesh is coarse, so there the banks are made broad and
          // rounded: a sharp little channel would show as straight-edged facets from the viewpoint.
          const coarse = smoothstep(120, 240, Math.abs(d));
          const dist = Math.abs(z - valleyRiverZ(seg, f, x)) / (1 + 0.4 * coarse);
          if (dist < 16 + 10 * coarse) {
            const bed = f.level - 1.7 + 2.9 * smoothstep(4, 14, dist) + Math.max(0, dist - 14) * 0.9 * coarse;
            const k = 2.4 * coarse;
            const over = k > 0.01 ? Math.max(0, k - Math.abs(h - bed)) : 0;
            const carved = Math.min(h, bed) - (over * over) / (4 * Math.max(k, 0.01));
            h = lerp(h, carved, vReach);
          }
          // Flooded Viaduct Mire Vault moat (0.94 m bog ring around mud hummock -> demands MAX Snorkel + MAX Tires!)
          const mx = f.xv + (seg.side || 1) * 58;
          const mz = valleyRiverZ(seg, f, mx) + (seg.side || 1) * 20;
          const mDist = Math.hypot(x - mx, z - mz);
          if (mDist < 30) {
            const moat = f.level - 0.94 + 1.65 * smoothstep(14, 6.5, mDist);
            const blend = smoothstep(30, 18, mDist);
            h = lerp(h, moat, blend);
          }
        }
      } else if (seg.type === 'mountain' || seg.type === 'snowpass') {
        // Dramatic alpine pass shelf: broad, natural rocky/snowy mountain massifs on cliffSide, deep scenic gorge vista on opposite side!
        const t = Math.abs(z - f.zm) / (f.half * 1.12);
        if (t < 1) {
          const env = (1 - t * t) * (1 - t * t);
          const sd = d * f.cliffSide;
          const crag = noise.ridged(x / 380, z / 380, 2);
          if (sd > 12) {
            const wall = smoothstep(12, 195, sd) * smoothstep(740, 440, Math.abs(d));
            h += env * wall * (42 + 46 * crag);
          } else if (sd < -12) {
            const drop = smoothstep(12, 165, -sd) * smoothstep(680, 380, Math.abs(d));
            h -= env * drop * (24 + 14 * (1 - crag));
          }
        }
      } else if (seg.type === 'badlands') {
        // Wide Monument-Valley Red-Rock Badlands: sweeping desert floor punctuated by flat-topped layered sandstone mesas & buttes!
        const t = Math.abs(z - f.zc) / (f.half * 1.10);
        if (t < 1) {
          const env = (1 - t * t) * (1 - t * t);
          const ad = Math.abs(d);
          // Smooth flat desert basin floor
          const plain = trackY - 1.0 + 3.2 * noise.fbm(x / 260, z / 260, 2, 0.40);
          h = lerp(h, plain, env * smoothstep(680, 360, ad) * 0.85);
          // Isolated broad flat-topped mesas & sandstone buttes clear of the highway (|d| > 42 m!)
          if (ad > 38 && ad < 680) {
            const butteN = noise.fbm(x / 230 + 7.2, z / 230 - 3.9, 2, 0.40);
            // Smooth double-stepped flat-topped mesa cap (0 -> steep cliff -> broad flat cap!)
            const mesa = smoothstep(0.14, 0.36, butteN) * 0.55 + smoothstep(0.32, 0.50, butteN) * 0.45;
            const clear = smoothstep(38, 105, ad) * smoothstep(680, 440, ad);
            h += env * clear * f.mesaH * mesa;
          }
        }
      } else if (seg.type === 'coast') {
        // Coastal Sea-Cliffs & Wide Open Ocean Bay + Rocky Lighthouse Headland!
        const t = Math.abs(z - f.zc) / (f.half * 1.12);
        if (t < 1) {
          const env = smoothstep(1.0, 0.72, t);
          const sd = d * f.seaSide;
          // 1. Open ocean bay on seaSide (sd > 10): crisp sea-cliff drops immediately beside the highway to the sparkling ocean!
          if (sd > 9) {
            const cliffNoise = 10 * noise.noise2(x / 145 + 1.3, z / 145 - 2.8);
            const dropMask = smoothstep(10 + cliffNoise * 0.25, 44 + cliffNoise, sd) * smoothstep(980, 740, sd) * env;
            const seaBed = f.level - 5.5 - 3.5 * smoothstep(75, 420, sd);
            h = lerp(h, Math.min(h, seaBed), dropMask);
            // Rocky coastal headland promontory jutting out into the sea for the 24 m Red-and-White Lighthouse!
            const hdx = (sd - 42) / 38;
            const hdz = (z - f.headlandZ) / 56;
            const hDist = Math.hypot(hdx, hdz);
            if (hDist < 1.35) {
              const prom = smoothstep(1.35, 0.42, hDist);
              const capY = f.deckY + 0.6 + 0.8 * noise.noise2(x / 40, z / 40);
              h = lerp(h, Math.max(h, capY), prom * env);
            }
          } else if (sd < -16) {
            // Landward breezy coastal bluffs rising softly above the highway
            const bluff = smoothstep(16, 175, -sd) * smoothstep(640, 380, -sd) * env;
            h += bluff * (14 + 12 * noise.fbm(x / 240, z / 240, 2, 0.40));
          }
        }
      } else if (seg.type === 'marsh') {
        // Flooded Cypress/Pine Marshland with mossy mud hummock islands & low timber causeway channel!
        const t = Math.abs(z - f.zc) / (f.half * 1.08);
        if (t < 1) {
          const env = smoothstep(1.0, 0.65, t);
          const ad = Math.abs(d);
          const reach = smoothstep(720, 420, ad) * env;
          if (reach > 0) {
            // Shallow dark marsh basin with organic mud hummock islands away from the highway causeway
            const islNoise = noise.fbm(x / 92 + 4.4, z / 92 - 6.1, 2, 0.40);
            const island = smoothstep(0.18, 0.46, islNoise) * smoothstep(12, 34, ad);
            // Keep the causeway span itself clearly submerged under shallow marsh water!
            const inSpan = smoothstep(f.spanHalf + 18, f.spanHalf - 16, Math.abs(z - f.zc));
            const waterBed = f.level - 1.85 + island * 3.1 + 0.45 * noise.noise2(x / 35, z / 35);
            const target = lerp(Math.min(h, f.level + 0.8), waterBed, Math.max(inSpan, smoothstep(14, 48, ad)));
            h = lerp(h, Math.min(h, target), reach);
          }
        }
      } else if (seg.type === 'canyon') {
        // Red-Rock Sandstone Gorge: flat sandy canyon floor framed on BOTH sides by broad stepped sedimentary mesas!
        const t = Math.abs(z - f.zc) / (f.half * 1.12);
        if (t < 1) {
          const env = (1 - t * t) * (1 - t * t);
          const ad = Math.abs(d);
          const wNoise = noise.noise2(x / 180 + 3.1, z / 180 - 2.4) * 14;
          const adW = ad + wNoise;
          // Level the narrow canyon arroyo floor around the winding highway
          const floorMask = smoothstep(f.floorHalfW + 18, f.floorHalfW - 4, adW) * env;
          if (floorMask > 0) {
            const arroyo = trackY - 0.85 + 0.55 * noise.noise2(x / 46, z / 46);
            h = lerp(h, arroyo, floorMask * 0.88);
          }
          // Two stepped sandstone mesa tiers (lower cliff -> wide drivable mid-bench -> upper mesa plateau)
          if (adW > f.floorHalfW - 4 && ad < 700) {
            const tier1 = smoothstep(f.floorHalfW, f.floorHalfW + 48, adW);
            const tier2 = smoothstep(f.floorHalfW + 96, f.floorHalfW + 168, adW);
            const outer = smoothstep(700, 440, ad);
            const mesaVar = 0.84 + 0.20 * noise.fbm(x / 320, z / 320, 2, 0.40);
            h += env * outer * f.wallH * (0.48 * tier1 + 0.52 * tier2) * mesaVar;
          }
        }
      } else if (seg.type === 'dam') {
        // Hydroelectric Canyon Dam: deep red-rock gorge with a high flooded reservoir on resSide and a 42 m drop downstream!
        if (Math.abs(z - f.zd) > 580) continue;
        const ad = Math.abs(d);
        const sd = d * f.resSide; // > 0 upstream reservoir, < 0 downstream tailrace gorge
        const reach = sd > 0 ? smoothstep(820, 560, sd) : smoothstep(1040, 740, -sd);
        if (reach <= 0) continue;
        const zc = damGorgeCenterZ(seg, f, x);
        const dz = Math.abs(z - zc);
        // Gorge widens gently into the upstream reservoir basin and downstream canyon
        const widen = sd > 0
          ? 1 + 0.68 * smoothstep(25, 420, sd)
          : 1 + 0.42 * smoothstep(35, 520, -sd);
        const gorgeHalf = f.half * 0.56 * widen;
        const zNoise = 10 * noise.noise2(x / 130 + 2.1, z / 130 - 3.7);
        const dzN = dz + zNoise * smoothstep(22, 95, dz);

        // 1. Red-rock canyon abutment cliffs flanking BOTH sides of the dam gorge (keeps reservoir 100% enclosed!)
        const zWallFade = smoothstep(560, 320, dz);
        const cliffRise = smoothstep(gorgeHalf * 0.72, gorgeHalf * 1.28, dzN) * zWallFade * reach;
        if (cliffRise > 0) {
          // Ease near the highway approaches so the road cuts cleanly through the red-rock abutments
          const roadClear = smoothstep(8, 34, ad);
          const strataVar = 0.86 + 0.18 * noise.fbm(x / 280, z / 280, 2, 0.40);
          const targetRim = f.deckY + (28 + 18 * smoothstep(90, 260, dz)) * strataVar;
          h = lerp(h, Math.max(h, targetRim), cliffRise * lerp(0.35, 1.0, roadClear));
        }

        // 2. Carve the deep canyon gorge floor & reservoir basin
        const t = dzN / gorgeHalf;
        if (t < 1.38) {
          const carve = (1 - smoothstep(0.42, 1.12, t)) * reach;
          if (carve > 0) {
            // Smooth deep canyon floor (slightly higher submerged bed far upstream, deep plunge pool downstream)
            const resBed = f.level - 13.5 + 3.2 * smoothstep(0.0, 0.85, t) + 1.8 * noise.fbm(x / 140, z / 140, 2, 0.4);
            const dnFloor = f.floorY + 1.2 + 2.2 * smoothstep(0.0, 0.55, t) + 1.6 * noise.fbm(x / 140, z / 140, 2, 0.4);
            const sideMix = smoothstep(-6, 18, sd);
            const baseFloor = lerp(dnFloor, Math.min(dnFloor + 20, resBed), sideMix);
            // Smoothly rise back up at the far upstream end of the reservoir (sd = 560..760) to form a natural red-rock cove
            const coveEnd = sd > 480 ? smoothstep(520, 740, sd) * 24 : 0;
            h = lerp(h, Math.min(h, baseFloor + coveEnd), carve);
          }

          // 3. Downstream tailrace river channel winding out from the hydroelectric powerhouse
          if (sd < -8) {
            const coarse = smoothstep(140, 280, -sd);
            const rDist = Math.abs(z - damTailRiverZ(seg, f, x)) / (1 + 0.35 * coarse);
            const dnMask = smoothstep(-8, -22, sd) * reach;
            if (rDist < 22 + 10 * coarse && dnMask > 0) {
              const bed = f.tailLevel - 2.1 + 3.1 * smoothstep(6, 18, rDist) + Math.max(0, rDist - 18) * 0.8 * coarse;
              h = lerp(h, Math.min(h, bed), dnMask);
            }
          }
        }
      } else if (seg.type === 'river') {
        if (Math.abs(z - f.zr) > 680) continue;
        const reach = smoothstep(1150, 780, Math.abs(d));
        if (reach <= 0) continue;
        const sl = riverSlope(seg, f, x);
        const dist = Math.abs(z - riverZ(seg, f, x)) / Math.sqrt(1 + sl * sl);
        const w = riverWidth(seg, f, x);
        const bankReach = f.grand ? w + 160 : 170;
        if (dist >= bankReach) continue;
        const top = f.level + (f.grand ? 1.8 : 1.0) + Math.max(0, dist - w) * (f.grand ? 0.085 : 0.075) + 0.5 * noise.noise2(x / 24, z / 24);
        h = lerp(h, Math.min(h, top), smoothstep(bankReach, w + 55, dist) * reach);
        if (dist < w + 6) {
          const bedDepth = f.grand ? 5.6 : 2.4;
          const bed = f.level - bedDepth + (bedDepth + 1.0) * smoothstep(w * 0.45, w + 5, dist);
          h = lerp(h, Math.min(h, bed), reach);
        }
      } else if (seg.type === 'lake') {
        const dz = Math.abs(z - f.cz);
        if (dz > f.rz * 2.1) continue;
        // Open the view: keep the ground low between the line and the water.
        const sd = f.side * d;
        if (sd > 5 && sd < f.offset + 20) {
          const open = smoothstep(5, 34, sd) * smoothstep(f.rz * 1.3, f.rz * 0.8, dz);
          if (open > 0) h = lerp(h, Math.min(h, f.level + 2.0 + 0.9 * noise.noise2(x / 45, z / 45)), open);
        }
        if (Math.abs(x - f.cx) > f.rx * 2.1) continue;
        const q = lakeQ(f, x, z);
        if (q >= 1.9) continue;
        // Gently ease surrounding slopes toward the shore so banks stay organic and drivable.
        const target = Math.max(f.level - 6.2, f.level + (q - 1) * 20);
        h = lerp(h, Math.min(h, target), smoothstep(1.9, 1.24, q));
        // Carve the lake basin smoothly inside q <= 1.02, releasing smoothly by q = 1.16.
        const carve = smoothstep(1.16, 1.02, q);
        if (carve > 0) {
          const bedCap = Math.max(f.level - 6.2, f.level + (q - 1) * 14);
          h = lerp(h, Math.min(h, bedCap), carve);
        }
        // Continuous shoreline floor: smoothly raises low natural valleys to water level at q = 1.0
        // and maintains a dry +2.0 m rim through q = 1.22..1.48 before fading out by q = 1.88.
        // Eliminates vertical shore cliffs, sawtooth terrain edges, and unguarded underwater bands.
        const shoreFloor = q < 1.0
          ? f.level - 6.2 * Math.pow(Math.min(1, (1.0 - q) / 0.38), 1.35)
          : f.level + 2.0 * smoothstep(1.0, 1.22, q);
        const rimBlend = smoothstep(1.88, 1.48, q);
        const minH = lerp(h, shoreFloor, rimBlend);
        if (h < minH) h = minH;

        // Sunken Apex Island + 0.94 m submerged sandbar causeway + steep tidal-mud island crown
        // Physically gated behind MAX Snorkel Lv 2 (1.05 m) + MAX Tires Lv 3 (40" Boggers)!
        const ix = f.cx - f.side * f.rx * 0.42;
        const iz = f.cz;
        const iDist = Math.hypot(x - ix, z - iz);
        if (iDist < 28) {
          const mound = f.level - 1.35 + 3.50 * smoothstep(26, 7.5, iDist);
          if (h < mound) h = mound;
        }
        // Submerged sandbar ridge linking the near highway-facing shore to the island at ~0.94 m water depth
        const shoreX = f.cx - f.side * f.rx * 1.02;
        const tBar = (x - shoreX) / (ix - shoreX || 1);
        if (tBar > -0.05 && tBar < 1.05) {
          const latBar = Math.abs(z - iz);
          if (latBar < 16) {
            const barMask = smoothstep(16, 4.5, latBar) * smoothstep(-0.05, 0.12, tBar) * smoothstep(1.05, 0.88, tBar);
            const barH = f.level - 0.94;
            const raised = lerp(h, Math.max(h, barH), barMask);
            if (raised > h) h = raised;
          }
        }
      } else if (seg.type === 'town') {
        const dz = Math.abs(z - f.zc);
        const ad = Math.abs(d);
        const m = smoothstep(310, 185, dz) * smoothstep(255, 150, ad);
        if (m > 0) {
          const flat = f.y - 0.62 + 0.22 * noise.noise2(x / 42, z / 42) + 3.5 * smoothstep(75, 245, ad) * noise.fbm(x / 120, z / 120, 2);
          h = lerp(h, flat, m);
        }
        // Sheltered mountain amphitheater ringing Valley Towns (broad, naturally rounded ridges!)
        if (f.inValley && dz < 460 && ad > 145 && ad < 640) {
          const zEnv = smoothstep(460, 210, dz);
          const rim = smoothstep(145, 295, ad) * smoothstep(640, 440, ad);
          const ridge = 0.58 + 0.42 * noise.ridged(x / 380, z / 380, 2);
          h += zEnv * rim * 64 * ridge;
        }
      }
    }
    return h;
  }

  // ---- spans where the line leaves the ground ----
  function scanSpan(zc, test, maxReach) {
    let a = zc, b = zc;
    while (a > zc - maxReach && test(a - 1)) a -= 1;
    while (b < zc + maxReach && test(b + 1)) b += 1;
    return [a, b];
  }

  /** Tunnel portal positions [zIn, zOut]. */
  function tunnelSpan(seg) {
    const f = features(seg);
    if (!f.span) {
      const covered = (z) => naturalRaw(track.X(z), z, true) - track.Y(z) > TUNNEL_COVER;
      f.span = scanSpan(Math.round(f.zt), covered, f.half);
    }
    return f.span;
  }

  /** Bridge deck extent [z0, z1] for viaducts, river bridges, dams, and marsh timber causeways. */
  function bridgeSpan(seg) {
    const f = features(seg);
    if (!f.span) {
      const isGrand = seg.type === 'river' && !!seg.river?.grand;
      const isDam = seg.type === 'dam';
      const isMarsh = seg.type === 'marsh';
      if (isMarsh) {
        f.span = [Math.round(f.zc - f.spanHalf), Math.round(f.zc + f.spanHalf)];
        return f.span;
      }
      const gap = seg.type === 'viaduct' ? 6.0 : isDam ? 5.5 : isGrand ? 4.4 : 2.7;
      const hanging = (z) => track.Y(z) - naturalRaw(track.X(z), z, true) > gap;
      let centre = Math.round(seg.type === 'viaduct' ? f.zv : isDam ? f.zd : f.zr);
      for (let o = 0; o < 90 && !hanging(centre); o++) {
        if (hanging(centre + o)) centre += o;
        else if (hanging(centre - o)) centre -= o;
      }
      f.span = scanSpan(centre, hanging, seg.type === 'viaduct' ? 340 : isDam ? 220 : isGrand ? 210 : 70);
    }
    return f.span;
  }

  /** Returns { tunnel, bridge, segment } describing what the line is doing at z. */
  function lineStateAt(z) {
    const list = near(z);
    for (const seg of list) {
      if (seg.type === 'tunnel') {
        const [a, b] = tunnelSpan(seg);
        if (z > a && z < b) return { tunnel: true, bridge: false, segment: seg, span: [a, b] };
      } else if (seg.type === 'viaduct' || seg.type === 'river' || seg.type === 'dam' || seg.type === 'marsh') {
        const [a, b] = bridgeSpan(seg);
        if (z > a && z < b) return { tunnel: false, bridge: true, segment: seg, span: [a, b] };
      }
    }
    return { tunnel: false, bridge: false, segment: null, span: null };
  }

  /** Landforms plus the soil cover that keeps tunnel portals buried. */
  function natural(x, z, detail = true) {
    let h = naturalRaw(x, z, detail);
    const list = near(z);
    for (let k = 0; k < list.length; k++) {
      const seg = list[k];
      if (seg.type !== 'tunnel') continue;
      const [a, b] = tunnelSpan(seg);
      if (z < a || z > b) continue;
      const trackY = track.Y(z);
      const ad = Math.abs(x - track.X(z));
      if (ad < 18) {
        const floor = trackY + TUNNEL_COVER + 0.2 - 4 * smoothstep(PORTAL_HALF_W + 1, 18, ad);
        h = Math.max(h, floor);
        // At the faces the ground meets the top of the stone facade.
        const face = Math.max(smoothstep(14, 0, z - a), smoothstep(14, 0, b - z)) * smoothstep(15, PORTAL_HALF_W, ad);
        if (face > 0) h = lerp(h, Math.min(h, trackY + TUNNEL_COVER + 1.2), face);
      }
    }
    return h;
  }

  function perpendicularD(x, z) {
    const s = track.slopeX(z);
    return (x - track.X(z)) / Math.sqrt(1 + s * s);
  }

  function nearPortal(z) {
    for (const seg of near(z)) {
      if (seg.type !== 'tunnel') continue;
      const [a, b] = tunnelSpan(seg);
      const gap = z <= a ? a - z : z >= b ? z - b : 0;
      if (gap < 110) return smoothstep(110, 40, gap);
    }
    return 0;
  }

  /** Final ground height including cuttings and embankments. */
  function height(x, z, detail = true) {
    const h = natural(x, z, detail);
    if (z < LAYOUT_BEGIN_Z + 40) return h;
    const rough = Math.abs(x - track.X(z));
    if (rough > 130) return h;
    const state = lineStateAt(z);
    if (state.tunnel || state.bridge) return h;
    const ad = Math.abs(perpendicularD(x, z));
    const formation = track.Y(z) + FORMATION;
    if (ad <= 4.85) return formation;
    const diff = h - formation;
    const rock = nearPortal(z);
    let width = Math.max(4.5, diff > 0 ? diff * lerp(1.35, 0.55, rock) : -diff * 1.55);
    // On the near side of the opening (open lakeside country, no structures) the bank is eased into a
    // long ramp, so the standing crop runs right up toward the line and the train's shadow lies flat on it.
    if (diff < 0 && x < track.X(z)) {
      const o = OPENING_STRETCH;
      const ease = smoothstep(o.z0, o.z0 + 50, z) * smoothstep(o.z1, o.z1 - 50, z);
      if (ease > 0) width = lerp(width, Math.max(width, -diff * 6.5, 10), ease);
    }
    const lin01 = saturate((ad - 4.85) / width);
    const t = lerp(lin01, lin01 * lin01 * (3 - 2 * lin01), 0.55);
    return lerp(formation, h, t);
  }

  // ---- water ----
  /** Water surface level covering (x, z), or null. Optional actualY uses rendered mesh height for widened river bays. */
  function waterLevelAt(x, z, actualY = null) {
    for (const seg of near(z)) {
      const f = features(seg);
      if (seg.type === 'lake') {
        if (Math.abs(x - f.cx) < f.rx * 1.42 && Math.abs(z - f.cz) < f.rz * 1.42 && lakeQ(f, x, z) < 1.20) return f.level;
      } else if (seg.type === 'river') {
        if (Math.abs(x - track.X(z)) < 1040) {
          const dist = Math.abs(z - riverZ(seg, f, x));
          const sl = riverSlope(seg, f, x);
          const half = (riverWidth(seg, f, x) + 8) * Math.hypot(1, sl);
          if (dist < half) return f.level;
          // River ribbons spread into adjacent lowlands up to ~112 m (riverLattice MAX_SPREAD).
          if (dist < half + 115) {
            const hCheck = actualY !== null ? Math.min(actualY, height(x, z, false)) : height(x, z, false);
            if (hCheck < f.level + 0.5) return f.level;
          }
        }
      } else if (seg.type === 'viaduct') {
        if (Math.abs(z - f.zv) < 640 && Math.abs(x - track.X(z)) < 1040) {
          const dist = Math.abs(z - valleyRiverZ(seg, f, x));
          if (dist < 18) return f.level;
          if (dist < 132) {
            const hCheck = actualY !== null ? Math.min(actualY, height(x, z, false)) : height(x, z, false);
            if (hCheck < f.level + 0.5) return f.level;
          }
        }
      } else if (seg.type === 'dam') {
        if (Math.abs(z - f.zd) < 560) {
          const sd = (x - track.X(z)) * f.resSide;
          const zc = damGorgeCenterZ(seg, f, x);
          // High canyon reservoir on upstream side (clipped cleanly behind concrete dam wall at sd >= 3.5)
          if (sd >= 3.5 && sd < 780) {
            const dz = Math.abs(z - zc);
            const resHalf = f.half * 0.56 * (1 + 0.68 * smoothstep(25, 420, sd));
            if (dz < resHalf * 1.22) {
              const hCheck = actualY !== null ? Math.min(actualY, height(x, z, false)) : height(x, z, false);
              if (hCheck < f.level + 0.5) return f.level;
            }
          }
          // Low downstream tailrace river flowing away from the powerhouse (sd <= -15)
          if (sd <= -15 && sd > -980) {
            const rDist = Math.abs(z - damTailRiverZ(seg, f, x));
            if (rDist < 20) return f.tailLevel;
            if (rDist < 120) {
              const hCheck = actualY !== null ? Math.min(actualY, height(x, z, false)) : height(x, z, false);
              if (hCheck < f.tailLevel + 0.5) return f.tailLevel;
            }
          }
        }
      } else if (seg.type === 'coast') {
        if (Math.abs(z - f.zc) < f.half * 1.06) {
          const sd = (x - track.X(z)) * f.seaSide;
          if (sd > 14 && sd < 880) {
            const hCheck = actualY !== null ? Math.min(actualY, height(x, z, false)) : height(x, z, false);
            if (hCheck < f.level + 0.5) return f.level;
          }
        }
      } else if (seg.type === 'marsh') {
        if (Math.abs(z - f.zc) < f.half * 0.96 && Math.abs(x - track.X(z)) < 680) {
          const hCheck = actualY !== null ? Math.min(actualY, height(x, z, false)) : height(x, z, false);
          if (hCheck < f.level + 0.5) return f.level;
        }
      }
    }
    if (regions) {
      const wl = regions.waterLevelAt(x, z);
      if (wl !== null) return wl;
    }
    return null;
  }

  // ---- farmland patchwork ----
  // Field kinds: 0 standing wheat, 1 pasture, 2 stubble, 3 plough, 4 hay meadow, 5 green crop.
  const FC = Math.cos(0.23), FS = Math.sin(0.23);
  const field = { id: 0, kind: 0, edge: 0, tint: 0, hedge: false, track: false, row: 0 };

  /** The composed parcels of the opening (see OPENING_STRETCH). Fills `field` and returns true inside it. */
  function openingField(x, z) {
    const o = OPENING_STRETCH;
    if (z <= o.z0 || z >= o.z1) return false;
    const d = x - track.X(z);
    if (d <= o.near || d >= o.far) return false;
    const ends = Math.min(z - o.z0, o.z1 - z);
    const sunSide = d >= 0;
    const green = d >= o.green;
    const toLane = Math.abs(d - o.lane), toGreen = Math.abs(d - o.green), toHedge = Math.abs(d - o.hedge);
    field.id = green ? -3 : sunSide ? -2 : -1;
    field.kind = green ? 5 : 0;
    field.tint = green ? 0.45 : sunSide ? 0.28 : 0.8;
    field.row = sunSide ? 0 : 1;
    field.edge = Math.min(ends, d - o.near, o.far - d, sunSide ? Math.min(toLane + 0.9, toGreen + 1.9, toHedge) : 99);
    field.hedge = toHedge < Math.min(toLane, toGreen) && ends > 4;
    field.track = sunSide && toLane <= Math.min(toHedge, toGreen);
    return true;
  }

  function fieldAt(x, z) {
    if (openingField(x, z)) return field;
    const u = x * FC - z * FS;
    const v = x * FS + z * FC;
    const cw = 74, ch = 106;
    const iu = Math.floor(u / cw), iv = Math.floor(v / ch);
    let best = 1e9, second = 1e9, bi = 0, bj = 0, si = 0, sj = 0;
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        const i = iu + di, j = iv + dj;
        const pu = (i + 0.24 + 0.52 * hashFloat(i, j, 11)) * cw;
        const pv = (j + 0.24 + 0.52 * hashFloat(i, j, 12)) * ch;
        // Chebyshev metric gives rectangular, hand-ploughed looking parcels.
        const dist = Math.max(Math.abs(u - pu) / cw, Math.abs(v - pv) / ch);
        if (dist < best) { second = best; si = bi; sj = bj; best = dist; bi = i; bj = j; }
        else if (dist < second) { second = dist; si = i; sj = j; }
      }
    }
    // Neighbouring parcels always carry different crops (2i + j differs between all of them), so the
    // country reads as a patchwork and never as one tan sheet. Now and then one is turned over to a
    // green crop or back to wheat.
    const turn = ((2 * bi + bj) % 5 + 5) % 5;
    const swap = hashFloat(bi, bj, 13);
    field.id = (bi * 7349 + bj) | 0;
    field.kind = swap < 0.09 ? 5 : swap > 0.9 ? 0 : [0, 1, 2, 3, 4][turn];
    field.edge = (second - best) * 44;
    field.tint = hashFloat(bi, bj, 14);
    const pair = hashFloat(Math.min(bi, si) * 31 + Math.max(bi, si), Math.min(bj, sj) * 31 + Math.max(bj, sj), 15);
    field.hedge = pair < 0.56;
    field.track = pair > 0.87;
    field.row = hashFloat(bi, bj, 16) < 0.5 ? 0 : 1;
    return field;
  }

  // ---- biome weights along the line ----
  function segmentWeight(type, z, fade = 90) {
    let w = 0;
    for (const s of layout.inRange(z - fade, z + fade)) {
      if (s.type !== type) continue;
      w = Math.max(w, smoothstep(s.z0 - fade, s.z0 + fade * 0.5, z) * smoothstep(s.z1 + fade, s.z1 - fade * 0.5, z));
    }
    return w;
  }

  function townInfluence(x, z) {
    for (const seg of near(z)) {
      if (seg.type !== 'town') continue;
      const f = features(seg);
      const m = smoothstep(260, 190, Math.abs(z - f.zc)) * smoothstep(190, 135, Math.abs(x - track.X(z)));
      if (m > 0) return { m, plan: f.plan };
    }
    return null;
  }

  /** Tree cover 0..1 at a point. `slope` is rise/run. */
  function forestAt(x, z, h, slope, d, biome) {
    const ad = Math.abs(d);
    const patch = noise.fbm(x / 250 + 3.1, z / 250 - 8.2, 3);
    let f = smoothstep(0.13, 0.34, patch) * 0.62;
    if (biome.pine > 0) {
      const clearing = smoothstep(0.28, 0.55, noise.noise2(x / 74 - 4, z / 74 + 9));
      f = lerp(f, 0.97 - clearing * 0.85, biome.pine);
    }
    if (biome.forest > 0) {
      const glade = smoothstep(0.32, 0.62, noise.noise2(x / 88 + 6, z / 88 - 5));
      f = lerp(f, 0.95 - glade * 0.68, biome.forest);
    }
    if (biome.grassland > 0) {
      // Wide-open sweeping grassland: sparse picturesque copses, 90% open sky & rolling meadow!
      const copse = smoothstep(0.42, 0.68, patch) * 0.36;
      f = lerp(f, copse, biome.grassland);
    }
    if (biome.mountain > 0 || biome.snowpass > 0) {
      // Alpine mountain pass & snowpass: wooded mid-slopes thinning out into rocky/snowy upper ridges
      const mW = saturate(biome.mountain + biome.snowpass);
      const alpineTree = smoothstep(0.10, 0.45, slope) * smoothstep(0.75, 0.42, slope) * (0.72 + 0.25 * patch);
      f = lerp(f, alpineTree * (1 - biome.snowpass * 0.35), mW);
    }
    if (biome.coast > 0) {
      // Breezy windswept coastal downs: sparse wind-bent copses on landward bluffs, bare sea cliffs!
      const coastTree = smoothstep(0.28, 0.56, patch) * 0.26 * smoothstep(0.35, 0.14, slope);
      f = lerp(f, coastTree, biome.coast);
    }
    if (biome.marsh > 0) {
      // Atmospheric mossy cypress/pine groves growing on marsh hummock islands!
      const marshTree = smoothstep(-0.08, 0.28, patch) * 0.72;
      f = lerp(f, marshTree, biome.marsh);
    }
    const redrock = saturate((biome.canyon || 0) + (biome.badlands || 0) + (biome.dam || 0) * 0.92);
    if (redrock > 0) {
      // Arid red-rock canyon, badlands mesas & dam gorge: sparse desert scrub in sandy pockets, bare sandstone cliffs!
      const desertScrub = smoothstep(0.32, 0.10, slope) * smoothstep(0.28, 0.58, patch) * 0.14;
      f = lerp(f, desertScrub, redrock);
    }
    if (biome.tunnel > 0) f = lerp(f, 0.85 - 0.45 * smoothstep(0.1, 0.4, noise.noise2(x / 90, z / 90)), biome.tunnel);
    if (biome.viaduct > 0) {
      const wooded = smoothstep(0.1, 0.24, slope) * (0.55 + 0.45 * smoothstep(-0.25, 0.15, patch));
      f = lerp(f, Math.max(wooded, f * 0.5), biome.viaduct);
    }
    // Foothill forests & 2D wilderness biome canopies, thinning above the tree line.
    const southW = smoothstep(LAYOUT_BEGIN_Z + 120, LAYOUT_BEGIN_Z - 120, z);
    const wildW = Math.max(southW, smoothstep(450, 680, ad));
    if (regions && wildW > 1e-3) {
      const bw = regions.weightsAt(x, z);
      const glade = smoothstep(0.24, 0.52, noise.noise2(x / 84 - 4, z / 84 + 9));
      const wildF = bw.pine * (0.94 - glade * 0.72)
        + bw.meadow * (smoothstep(0.22, 0.48, patch) * 0.34)
        + bw.moor * (smoothstep(0.26, 0.52, patch) * 0.28)
        + bw.alpine * (0.72 - glade * 0.45)
        + bw.lake * (0.48 * smoothstep(-0.08, 0.28, patch))
        + bw.wetland * (0.52 * smoothstep(-0.04, 0.32, patch));
      f = lerp(f, wildF, wildW);
    } else {
      const hills = smoothstep(430, 760, ad) * smoothstep(-0.18, 0.2, noise.fbm(x / 420, z / 420, 2));
      f = Math.max(f, hills * 0.92);
    }
    const above = h - track.Y(z);
    f *= smoothstep(145, 88, above + 32 * noise.noise2(x / 160, z / 160));
    f *= smoothstep(1.25, 0.8, slope);
    // The foreground along the line stays open outside the woods so the country can be seen.
    // Ancient forests & pinewoods crowd closely toward the highway for an immersive canopy drive!
    const open = lerp(lerp(0.12, 1, smoothstep(25, 120, ad)), 1, Math.max(biome.pine, biome.forest, biome.tunnel * 0.8, biome.mountain * 0.65));
    if (open < 0.999 && !lineStateAt(z).tunnel) f *= open;
    return saturate(f);
  }

  function biomeAt(z) {
    return {
      pine: segmentWeight('pine', z), forest: segmentWeight('forest', z),
      grassland: segmentWeight('grassland', z), mountain: segmentWeight('mountain', z, 80),
      snowpass: segmentWeight('snowpass', z, 85),
      canyon: segmentWeight('canyon', z, 95), badlands: segmentWeight('badlands', z, 95),
      dam: segmentWeight('dam', z, 85), coast: segmentWeight('coast', z, 90),
      marsh: segmentWeight('marsh', z, 85),
      tunnel: segmentWeight('tunnel', z, 60), viaduct: segmentWeight('viaduct', z, 70),
      town: segmentWeight('town', z), lake: segmentWeight('lake', z),
    };
  }

  // ---- ground colour ----
  const COL = {
    wheatA: lin(0xc49a44), wheatB: lin(0xd9b862), wheatC: lin(0xab8234),
    pasture: lin(0x566a26), pastureB: lin(0x758032),
    stubble: lin(0xc2a268), plough: lin(0x5a4532), meadow: lin(0x817f36),
    beet: lin(0x45581f), beetB: lin(0x5d6a24),
    verge: lin(0x77743a), dry: lin(0xa88f52), soil: lin(0x6f5a43),
    forest: lin(0x363018), forestMoss: lin(0x45431d), farForest: lin(0x27321d),
    rock: lin(0x7b7065), rockWarm: lin(0x93806a), scree: lin(0x8c8272),
    snow: lin(0xe8eff4), snowShadow: lin(0xb7c6d4),
    coastTurf: lin(0x4e6c38), coastSand: lin(0xc9b486), marshMoss: lin(0x3c4b28),
    redSand: lin(0xb56d42), redRockA: lin(0xa44727), redRockB: lin(0xc97340),
    redRockC: lin(0xd6a66c), redRockDark: lin(0x6d2f1d), desertScrub: lin(0x7d7647),
    sand: lin(0x8f7b58), mud: lin(0x4f4330), sedge: lin(0x55501f), reedBed: lin(0x6e5a2a), road: lin(0x93805f),
    garden: lin(0x6c7436), yard: lin(0x8a775a), track: lin(0xa08a66),
    cinder: lin(0x716452), heath: lin(0x6e5f3c),
  };
  const tmp = [0, 0, 0];

  /**
   * Fills out.color (linear RGB), out.w = [grass, wheat, forestFloor, rock], out.e = [ballast, shore, road] and,
   * when out.f is there, out.f = [how clearly the field's drill rows show, row direction 0 or 1].
   * `ny` is the up component of the surface normal.
   */
  function materialAt(x, z, h, ny, d, biome, out) {
    const c = out.color, w = out.w, e = out.e;
    const ad = Math.abs(d);
    const slope = Math.sqrt(Math.max(0, 1 - ny * ny)) / Math.max(0.05, ny);
    const n1 = noise.noise2(x / 37, z / 37);
    const n2 = noise.noise2(x / 9.5 + 40, z / 9.5);
    const fld = fieldAt(x, z);
    // Nobody ploughs the floor of the viaduct valley: out there it is all grazing and hay.
    const kind = biome.viaduct > 0.35 && (fld.kind === 3 || fld.kind === 2) ? (fld.kind === 3 ? 4 : 1) : fld.kind;
    const southW = smoothstep(LAYOUT_BEGIN_Z + 120, LAYOUT_BEGIN_Z - 120, z);
    const wildW = Math.max(southW, smoothstep(460, 680, ad));
    const bw = (regions && wildW > 1e-3) ? regions.weightsAt(x, z) : null;
    // In 2D meadowlands, farmland patchwork stays active indefinitely! In moor/pine/alpine, it shifts to wild turf/heath.
    const farOpen = bw ? lerp(smoothstep(700, 480, ad), bw.meadow * 0.92 + bw.lake * 0.28, wildW) : smoothstep(900, 600, ad);
    w[0] = 0; w[1] = 0; w[2] = 0; w[3] = 0; e[0] = 0; e[1] = 0; e[2] = 0;
    // Stubble shows its rows plainly, plough furrows nearly as much, standing wheat only faintly.
    let rows = kind === 2 ? 1 : kind === 3 ? 0.9 : kind === 0 ? 0.3 : kind === 5 ? 0.55 : 0;

    if (kind === 0) { mix3(c, COL.wheatA, fld.tint > 0.5 ? COL.wheatB : COL.wheatC, Math.abs(fld.tint - 0.5) * 1.6); w[1] = 1; }
    else if (kind === 1) { mix3(c, COL.pasture, COL.pastureB, fld.tint); w[0] = 1; }
    else if (kind === 2) { mix3(c, COL.stubble, COL.dry, fld.tint * 0.6); w[1] = 0.25; w[0] = 0.25; }
    else if (kind === 3) { mix3(c, COL.plough, COL.soil, fld.tint * 0.7); }
    else if (kind === 5) { mix3(c, COL.beet, COL.beetB, fld.tint); w[0] = 1; }
    else { mix3(c, COL.meadow, COL.dry, fld.tint); w[0] = 0.9; }

    // Field margins and cart tracks.
    const margin = smoothstep(3.4, 1.4, fld.edge) * farOpen;
    if (margin > 0) {
      rows *= 1 - margin;
      const edgeCol = fld.track ? COL.track : COL.verge;
      mix3(c, c, edgeCol, margin);
      w[1] *= 1 - margin; w[0] = lerp(w[0], fld.track ? 0 : 1, margin);
      if (fld.track) e[2] = margin * 0.8;
    }

    // Outside the farmed belt (or in open Grassland / Forest / Mountain / Snowpass / Badlands / Canyon / Dam / Coast / Marsh) replace rectangular crops!
    const redrock = saturate((biome.canyon || 0) + (biome.badlands || 0) + (biome.dam || 0) * 0.92);
    const wild = Math.max(1 - farOpen, smoothstep(0.16, 0.3, slope), biome.tunnel, biome.mountain, biome.snowpass, redrock, biome.coast, biome.marsh, biome.forest * 0.85, biome.grassland * 0.96, biome.viaduct * smoothstep(0.1, 0.2, slope));
    if (wild > 0) {
      if (redrock > 0.05) {
        mix3(tmp, COL.redSand, COL.desertScrub, saturate(0.28 + 0.42 * n1));
        mix3(tmp, tmp, COL.redRockC, saturate(0.22 + 0.32 * noise.noise2(x / 95, z / 95)));
      } else if (biome.coast > 0.25) {
        mix3(tmp, COL.coastTurf, COL.heath, saturate(0.35 + 0.5 * n1));
      } else if (biome.marsh > 0.25) {
        mix3(tmp, COL.marshMoss, COL.sedge, saturate(0.42 + 0.48 * n1));
      } else if (biome.grassland > 0.25) {
        mix3(tmp, COL.pasture, COL.pastureB, saturate(0.45 + 0.55 * n1));
        mix3(tmp, tmp, COL.meadow, saturate(0.25 + 0.35 * noise.noise2(x / 110, z / 110)));
      } else {
        mix3(tmp, COL.meadow, COL.heath, saturate(0.5 + n1 + (bw ? bw.moor * 0.45 - bw.wetland * 0.35 : 0)));
        if (bw && bw.wetland > 0.15) mix3(tmp, tmp, COL.sedge, bw.wetland * 0.55);
      }
      mix3(c, c, tmp, wild);
      w[1] *= 1 - wild;
      w[0] = lerp(w[0], redrock > 0.25 ? 0.14 : biome.grassland > 0.25 ? 1.0 : biome.coast > 0.25 ? 0.85 : 0.78, wild);
      rows *= 1 - wild;
    }

    // Over a tunnel or under a bridge (or south of the highway) there is no railway on the ground.
    let lineD = z < LAYOUT_BEGIN_Z + 40 ? 100 : ad;
    if (lineD < 20) {
      const state = lineStateAt(z);
      if (state.tunnel || state.bridge) lineD = 100;
    }

    // Verge along the line: tall dry grass and flowers. In the opening the crop is drilled almost to the
    // cinders on the near side, and the verge is narrow on both.
    const opening = z > OPENING_STRETCH.z0 && z < OPENING_STRETCH.z1;
    const verge = opening
      ? (d < 0 ? smoothstep(5.5 + n1 * 0.7, 4.5, lineD) : smoothstep(11 + n1 * 2, 8, lineD))
      : smoothstep(10 + n1 * 3.5, 6, lineD);
    if (verge > 0) {
      mix3(tmp, COL.verge, COL.dry, saturate(0.55 + n2 * 0.8));
      mix3(c, c, tmp, verge);
      w[1] *= 1 - verge; w[0] = lerp(w[0], 1, verge); e[2] *= 1 - verge;
      rows *= 1 - verge;
    }

    const forest = forestAt(x, z, h, slope, d, biome);
    if (forest > 0.05) {
      const k = smoothstep(0.15, 0.6, forest) * smoothstep(7, 11, lineD);
      mix3(tmp, COL.forest, COL.forestMoss, saturate(0.5 + n2));
      // Distant woodland is painted as canopy, because the individual trees thin out.
      mix3(tmp, tmp, COL.farForest, smoothstep(350, 800, ad));
      mix3(c, c, tmp, k);
      w[2] = k; w[1] *= 1 - k; w[0] *= 1 - k * 0.65;
      rows *= 1 - k;
    }

    const rocky = Math.max(
      smoothstep(0.56, 0.88, slope + 0.1 * n1),
      (biome.mountain + biome.snowpass) * smoothstep(0.32, 0.62, slope + 0.08 * n1),
      biome.coast * smoothstep(0.30, 0.58, slope + 0.06 * n1),
      redrock * Math.max(smoothstep(0.20, 0.46, slope + 0.06 * n1), smoothstep(4, 20, Math.abs(h - track.Y(z))) * 0.88),
      smoothstep(96, 148, h - track.Y(z) + 26 * n1) * (bw ? (0.65 + 0.35 * bw.alpine) : 0.88),
    );
    if (rocky > 0) {
      mix3(tmp, COL.rock, COL.rockWarm, saturate(0.5 + noise.noise2(x / 21, h / 6)));
      // High alpine crests pale toward sunlit limestone/scree above +115 m
      const highScree = smoothstep(105, 165, h - track.Y(z) + 18 * n1);
      if (highScree > 0) mix3(tmp, tmp, COL.scree, highScree * 0.65);
      // Red-Rock Canyon, Badlands & Dam Gorge horizontal sedimentary sandstone strata!
      if (redrock > 0.01) {
        const strata = Math.sin((h + 2.6 * n1) * 0.38) * 0.5 + 0.5;
        const fineBand = Math.sin((h + 0.9 * n2) * 1.35) * 0.5 + 0.5;
        const rr = [0, 0, 0];
        mix3(rr, COL.redRockDark, COL.redRockA, smoothstep(0.08, 0.48, strata));
        mix3(rr, rr, COL.redRockB, smoothstep(0.42, 0.78, strata));
        mix3(rr, rr, COL.redRockC, smoothstep(0.76, 0.96, strata) * 0.85 + smoothstep(0.78, 0.96, fineBand) * 0.35);
        mix3(tmp, tmp, rr, redrock);
      }
      mix3(c, c, tmp, rocky);
      w[3] = rocky; w[0] *= 1 - rocky; w[1] *= 1 - rocky; w[2] *= 1 - rocky * 0.7;
      rows *= 1 - rocky;
    }

    // Snow-dusted High Alpine Snowpass: crisp frost & snowfields blanketing upper ledges & ridges!
    if (biome.snowpass > 0.02) {
      const elevSnow = smoothstep(6, 30, h - 14 + 14 * n1);
      const slopeHold = smoothstep(0.82, 0.32, slope + 0.12 * n2);
      const snowK = saturate(biome.snowpass * elevSnow * slopeHold * 1.15);
      if (snowK > 0.01) {
        mix3(tmp, COL.snowShadow, COL.snow, saturate(0.55 + 0.45 * ny + 0.25 * n2));
        mix3(c, c, tmp, snowK);
        w[0] *= 1 - snowK * 0.95; w[1] *= 1 - snowK; w[2] *= 1 - snowK * 0.85; w[3] *= 1 - snowK * 0.7;
      }
    }

    const town = townInfluence(x, z);
    if (town) {
      const k = town.m;
      const tStyle = town.plan.style || 'market';
      if (tStyle === 'adobe') {
        mix3(tmp, COL.redSand, COL.redRockC, smoothstep(-0.2, 0.4, noise.noise2(x / 18, z / 18)));
      } else if (tStyle === 'frontier') {
        mix3(tmp, COL.yard, COL.dry, smoothstep(-0.15, 0.35, noise.noise2(x / 16, z / 16)));
      } else if (tStyle === 'manor') {
        mix3(tmp, COL.pasture, COL.garden, smoothstep(-0.15, 0.35, noise.noise2(x / 16, z / 16)));
      } else {
        mix3(tmp, COL.garden, COL.yard, smoothstep(-0.15, 0.35, noise.noise2(x / 14, z / 14)));
      }
      mix3(c, c, tmp, k);
      w[1] *= 1 - k; w[2] *= 1 - k;
      w[0] = lerp(w[0], tStyle === 'adobe' ? 0.08 : tStyle === 'frontier' ? 0.22 : tStyle === 'manor' ? 0.92 : 0.7, k);
      rows *= 1 - k;
      let road = 0;
      for (const s of town.plan.streets) if (z > s.z0 && z < s.z1) road = Math.max(road, smoothstep(s.width / 2 + 0.9, s.width / 2 - 0.3, Math.abs(d - s.d)));
      for (const l of town.plan.lanes) {
        if (d > Math.min(l.d0, l.d1) && d < Math.max(l.d0, l.d1)) road = Math.max(road, smoothstep(l.width / 2 + 0.9, l.width / 2 - 0.3, Math.abs(z - l.z)));
      }
      const roadCol = tStyle === 'adobe' ? COL.redRockB : tStyle === 'frontier' ? COL.track : COL.road;
      if (road > 0) { mix3(c, c, roadCol, road); e[2] = Math.max(e[2], road); w[0] *= 1 - road; }
    }

    const level = waterLevelAt(x, z);
    if (level !== null) {
      const wet = smoothstep(level + 1.9, level + 0.35, h);
      if (wet > 0) {
        // sedge and reed litter above the water line, in clumps; bare silt below it
        mix3(tmp, COL.sedge, COL.reedBed, saturate(0.5 + n2 * 1.4));
        mix3(tmp, tmp, COL.sand, smoothstep(0.35, 0.7, noise.noise2(x / 53 + 7, z / 53)) * 0.5);
        mix3(tmp, tmp, COL.mud, smoothstep(level + 0.12, level - 1.6, h));
        mix3(c, c, tmp, wet);
        e[1] = wet; w[0] *= 1 - wet; w[1] *= 1 - wet; w[2] *= 1 - wet;
        rows *= 1 - wet;
      }
    }

    // Branching dirt/rock/mud off-road trails: paint compacted earth and clear crops/grass
    const tr = trailAt(x, z);
    if (tr.trail > 0.01 && lineD > 4.95) {
      const tk = tr.trail;
      const trailCol = tr.kind === 'rock' ? COL.scree : tr.kind === 'mud' ? COL.soil : COL.track;
      mix3(c, c, trailCol, tk * 0.88);
      e[2] = Math.max(e[2], tk);
      w[0] *= 1 - tk * 0.92; w[1] *= 1 - tk; w[2] *= 1 - tk * 0.75;
      rows *= 1 - tk;
    }

    // Soft-gating mud basins: dark glossy damp earth so bogs are clearly readable ahead
    const mud = mudAt(x, z, h, slope, d, biome);
    if (mud > 0.04) {
      const mk = smoothstep(0.04, 0.5, mud);
      mix3(tmp, COL.soil, COL.mud, saturate(0.35 + mud * 0.65));
      mix3(c, c, tmp, mk * 0.9);
      e[1] = Math.max(e[1], mk * 0.85);
      w[0] *= 1 - mk * 0.82; w[1] *= 1 - mk; w[2] *= 1 - mk * 0.5;
      rows *= 1 - mk;
    }

    // Cinders and spilled ballast right beside the track.
    const cinder = smoothstep(6.4, 4.95, lineD + n2 * 0.75);
    if (cinder > 0) {
      mix3(c, c, COL.cinder, cinder);
      e[0] = cinder; w[0] *= 1 - cinder; w[1] *= 1 - cinder;
      rows *= 1 - cinder;
    }
    // The headland: round the edge of a field the drill has turned and run the other way.
    if (out.f) { out.f[0] = rows; out.f[1] = fld.id > 0 || fld.id < -3 ? (fld.edge < 10 ? 1 - fld.row : fld.row) : fld.row; }

    // Patchy sun-bleached and damp areas keep big surfaces from reading as one flat tone.
    const shade = 1 + 0.13 * n1 + 0.07 * n2 + 0.08 * noise.noise2(x / 170, z / 170);
    c[0] *= shade; c[1] *= shade; c[2] *= shade;
    return forest;
  }

  /**
   * Unified surface classifier for driving physics & HUD telemetry.
   * Returns { id, label, mud, waterDepth, rock, trail, grip, drag, topFactor, climbBonus }.
   */
  function surfaceAt(x, z, y, slope = 0, { onRoad = false, onBridge = false, inTunnel = false } = {}) {
    if (onBridge || inTunnel || onRoad) {
      return { id: 'asphalt', label: 'Asphalt', mud: 0, waterDepth: 0, rock: 0, trail: 0, grip: 1.0, drag: 1.0, topFactor: 1.0 };
    }
    const d = x - track.X(z);
    const biome = biomeAt(z);
    const wl = waterLevelAt(x, z, y);
    const waterDepth = wl !== null ? Math.max(0, wl - y) : 0;
    const mud = mudAt(x, z, y, slope, d, biome);
    const tr = trailAt(x, z);
    const rock = Math.max(smoothstep(0.34, 0.58, slope), smoothstep(115, 165, y - track.Y(z)) * 0.85);

    if (waterDepth > 0.08) {
      return {
        id: 'water', label: `Water ${waterDepth.toFixed(1)}m`,
        mud, waterDepth, rock, trail: tr.trail,
        grip: 0.58, drag: 2.2 + waterDepth * 3.8, topFactor: Math.max(0.28, 0.68 - waterDepth * 0.45),
      };
    }
    if (mud > 0.34) {
      return {
        id: 'mud', label: 'Deep Mud',
        mud, waterDepth: 0, rock, trail: tr.trail,
        grip: lerp(0.62, 0.44, smoothstep(0.34, 0.85, mud)),
        drag: lerp(2.4, 4.4, smoothstep(0.34, 0.85, mud)),
        topFactor: lerp(0.46, 0.24, smoothstep(0.34, 0.85, mud)),
      };
    }
    if (rock > 0.42 || (tr.trail > 0.3 && tr.kind === 'rock')) {
      return {
        id: 'rock', label: 'Rocky Slope',
        mud, waterDepth: 0, rock: Math.max(rock, tr.kind === 'rock' ? 0.55 : 0), trail: tr.trail,
        grip: 0.68, drag: 1.65, topFactor: 0.62,
      };
    }
    if (tr.trail > 0.25) {
      return {
        id: 'dirt', label: 'Dirt Trail',
        mud, waterDepth: 0, rock, trail: tr.trail,
        grip: 0.88, drag: 1.25, topFactor: 0.78,
      };
    }
    const town = townInfluence(x, z);
    if (town) {
      for (const s of town.plan.streets) {
        if (z > s.z0 && z < s.z1 && Math.abs(d - s.d) < s.width * 0.55) {
          return { id: 'asphalt', label: 'Town Street', mud: 0, waterDepth: 0, rock: 0, trail: 0, grip: 0.96, drag: 1.05, topFactor: 0.92 };
        }
      }
    }
    const redrock = saturate((biome.canyon || 0) + (biome.badlands || 0) + (biome.dam || 0) * 0.92);
    if (redrock > 0.38) {
      return {
        id: 'dirt', label: 'Redrock Sand',
        mud, waterDepth: 0, rock: Math.max(rock, 0.35), trail: 0,
        grip: 0.76, drag: 1.48, topFactor: 0.68,
      };
    }
    if ((biome.snowpass || 0) > 0.42 && y > 22) {
      return {
        id: 'rock', label: 'Alpine Snow',
        mud: 0, waterDepth: 0, rock: 0.45, trail: 0,
        grip: 0.60, drag: 1.50, topFactor: 0.60,
      };
    }
    return {
      id: 'grass', label: 'Grassland',
      mud, waterDepth: 0, rock, trail: 0,
      grip: 0.78, drag: 1.55, topFactor: 0.66,
    };
  }

  return {
    features, near, height, natural, naturalRaw, perpendicularD,
    tunnelSpan, bridgeSpan, lineStateAt, waterLevelAt, fieldAt, forestAt, biomeAt, materialAt, townInfluence,
    trailsFor, trailsInRange, trailsInBounds, trailAt, mudAt, surfaceAt,
    valleyCentre, valleyRiverZ, damGorgeCenterZ, damTailRiverZ, riverZ, riverSlope, riverWidth, lakeQ,
  };
}
