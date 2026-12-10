// Spatial-hashed 2D solid-obstacle collision system for the Jeep Wrangler.
// Tracks exact world-space colliders for every solid object streamed into the world:
//   - All 6 cottage/house/farmhouse/barn prefabs (exact multi-box OBB footprints in towns & outlying farms)
//   - Parish church, railway station platforms, station houses, water towers, signal boxes, street lamps
//   - Dry-stone walls, wooden post-and-rail fences, telegraph poles, mileposts, heavy round hay bales
//   - Massive masonry viaduct piers (so you can drive through the arches underneath, never through piers)
//   - All non-bush tree trunks (spruce, pine, oak, poplar) synced after farmyard/glade clearings
import { TREE, TREE_STRIDE, TREE_TYPES } from './config.js';
import { MAX_OFFROAD } from '../train/consist.js';

const CELL = 16; // 16 m × 16 m spatial hash cells

// Exact local OBB footprints [cx, cz, hx, hz] for all 13 building prefabs in structures/houses.js
const HOUSE_BOXES = [
  [[0, 0, 4.1, 2.9]],                                       // 0: brickCottage
  [[0, 0, 3.7, 2.8]],                                       // 1: renderCottage
  [[0, 0.25, 3.9, 3.25]],                                   // 2: stoneCottage + front porch
  [[0, -0.9, 4.2, 2.6], [-2.15, 2.45, 2.0, 1.3]],           // 3: wingHouse (L-shaped)
  [[-0.8, 0, 4.9, 3.2], [5.45, -0.35, 1.55, 2.65]],         // 4: farmhouse + lean-to dairy
  [[0, 0, 5.8, 3.2], [-7.0, 0, 1.4, 3.1]],                  // 5: barn + cart shed
  [[0, 0.3, 4.3, 3.4]],                                     // 6: alpineChalet + balcony
  [[0, 0.3, 5.3, 3.8]],                                     // 7: alpineLodge
  [[0, 0, 4.3, 3.1]],                                       // 8: adobePueblo
  [[0, 0.4, 5.3, 3.7]],                                     // 9: adobeHacienda + arcade
  [[0, 0.4, 4.3, 3.8]],                                     // 10: westernStorefront + porch
  [[0, 0.3, 3.9, 3.3]],                                     // 11: logCabin + veranda
  [[0, 0.2, 4.8, 3.5]],                                     // 12: georgianTownhouse + portico
];

// Church nave + chancel + bell tower local OBBs (structures/houses.js writeChurch)
const CHURCH_BOXES = [
  [2.2, 0, 7.8, 4.5],
  [12.4, 0, 2.8, 3.3],
  [-7.5, 0, 2.9, 2.9],
];

// Trunk collision radius factor by tree species (bushes are passable soft foliage)
const TRUNK_RADIUS = [
  [0.24, 0.18, 0.55], // SPRUCE
  [0.26, 0.20, 0.60], // PINE
  [0.40, 0.28, 0.85], // OAK
  [0.24, 0.18, 0.50], // POPLAR
];

// Default stock Jeep footprint (overridden dynamically when Monster Truck, Amphibious pontoons, or Stinger bullbar are equipped!)
const DEFAULT_FOOTPRINT = { halfW: 0.96, halfLFront: 2.34, halfLRear: 2.36 };

export function createColliders(world) {
  const { track, terrain } = world;
  const grid = new Map();     // "cx,cz" -> Set<collider>
  const owners = new Map();   // ownerKey -> Array<{ collider, keys }>
  let nextId = 1;

  const cellKey = (cx, cz) => `${cx},${cz}`;

  function insert(ownerList, c, minX, maxX, minZ, maxZ) {
    c.id = nextId++;
    const x0 = Math.floor(minX / CELL), x1 = Math.floor(maxX / CELL);
    const z0 = Math.floor(minZ / CELL), z1 = Math.floor(maxZ / CELL);
    const keys = [];
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const k = cellKey(cx, cz);
        let bucket = grid.get(k);
        if (!bucket) { bucket = new Set(); grid.set(k, bucket); }
        bucket.add(c);
        keys.push(k);
      }
    }
    ownerList.push({ c, keys });
  }

  function isAboveTunnel(x, z) {
    const ad = Math.abs(x - track.X(z));
    if (ad > 12.0) return false;
    if (terrain.lineStateAt(z).tunnel) return true;
    return ad < 6.5 && (terrain.lineStateAt(z - 3.5).tunnel || terrain.lineStateAt(z + 3.5).tunnel);
  }

  function addCircle(ownerList, x, z, r, tag, belowBridgeOnly = false) {
    const aboveTunnel = !belowBridgeOnly && isAboveTunnel(x, z);
    insert(ownerList, { kind: 'circle', x, z, r, tag, belowBridgeOnly, aboveTunnel }, x - r, x + r, z - r, z + r);
  }

  function addOBB(ownerList, x, z, hx, hz, yaw, tag, belowBridgeOnly = false) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const ex = Math.abs(cos) * hx + Math.abs(sin) * hz;
    const ez = Math.abs(sin) * hx + Math.abs(cos) * hz;
    const aboveTunnel = !belowBridgeOnly && isAboveTunnel(x, z);
    insert(ownerList, { kind: 'obb', x, z, hx, hz, cos, sin, tag, belowBridgeOnly, aboveTunnel }, x - ex, x + ex, z - ez, z + ez);
  }

  function addPrefabBoxes(ownerList, boxes, x, z, yaw, scale, tag) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    for (const [cx, cz, hx, hz] of boxes) {
      const lx = cx * scale, lz = cz * scale;
      const wx = x + lx * cos + lz * sin;
      const wz = z - lx * sin + lz * cos;
      addOBB(ownerList, wx, wz, hx * scale, hz * scale, yaw, tag);
    }
  }

  function removeOwner(key) {
    const list = owners.get(key);
    if (!list) return;
    for (const { c, keys } of list) {
      for (const k of keys) {
        const b = grid.get(k);
        if (!b) continue;
        b.delete(c);
        if (!b.size) grid.delete(k);
      }
    }
    owners.delete(key);
  }

  function beginOwner(key) {
    removeOwner(key);
    const list = [];
    owners.set(key, list);
    return list;
  }

  /** Register all solid tree trunks (excluding soft bushes, cleared stumps, and any unrendered trees) for a streamed corridor chunk. */
  function addChunkTrees(data) {
    const list = beginOwner(`trees:${data.index}`);
    const trees = data.trees?.data, cells = data.trees?.cells;
    const maxUploaded = data.trees?.uploaded ?? Infinity;
    if (!trees || !cells || maxUploaded <= 0) return;
    const z0 = data.z0;
    let uploadedSeen = 0;
    for (const cell of cells) {
      if (uploadedSeen >= maxUploaded) break;
      for (let type = 0; type < TREE_TYPES; type++) {
        if (uploadedSeen >= maxUploaded) break;
        const start = cell.ranges[type * 2], count = cell.ranges[type * 2 + 1];
        for (let i = start * TREE_STRIDE; i < (start + count) * TREE_STRIDE; i += TREE_STRIDE) {
          const scale = trees[i + 3];
          if (scale < 0.08) continue; // cleared by clearSites or clearExitGlade
          if (uploadedSeen >= maxUploaded) break;
          uploadedSeen++;
          if (type === TREE.BUSH) continue;
          const [factor, rMin, rMax] = TRUNK_RADIUS[type];
          const x = trees[i];
          const z = trees[i + 2] + z0;
          const r = Math.min(rMax, Math.max(rMin, scale * factor));
          addCircle(list, x, z, r, 'tree');
        }
      }
    }
  }

  /** Register all solid tree trunks for a streamed near 2D wilderness tile (strictly matching GPU-uploaded trees). */
  function addWildTrees(data) {
    const list = beginOwner(`wt:${data.key}`);
    const trees = data.trees?.data, cells = data.trees?.cells;
    const maxUploaded = data.trees?.uploaded ?? Infinity;
    if (!trees || !cells || maxUploaded <= 0) return;
    const xRef = data.xRef || 0;
    const z0 = data.z0;
    let uploadedSeen = 0;
    for (const cell of cells) {
      if (uploadedSeen >= maxUploaded) break;
      for (let type = 0; type < TREE_TYPES; type++) {
        if (uploadedSeen >= maxUploaded) break;
        const start = cell.ranges[type * 2], count = cell.ranges[type * 2 + 1];
        for (let i = start * TREE_STRIDE; i < (start + count) * TREE_STRIDE; i += TREE_STRIDE) {
          const scale = trees[i + 3];
          if (scale < 0.08) continue;
          if (uploadedSeen >= maxUploaded) break;
          uploadedSeen++;
          if (type === TREE.BUSH) continue;
          const [factor, rMin, rMax] = TRUNK_RADIUS[type];
          const x = trees[i] + xRef;
          const z = trees[i + 2] + z0;
          const r = Math.min(rMax, Math.max(rMin, scale * factor));
          addCircle(list, x, z, r, 'tree');
        }
      }
    }
  }
  function removeWildTrees(key) { removeOwner(`wt:${key}`); }

  /** Register all solid lineside structures (outlying farms/barns, dry-stone walls, fences, poles, bales, mileposts). */
  function addChunkLineside(index, record) {
    const list = beginOwner(`lines:${index}`);
    const it = record.items;
    if (!it) return;

    // Outlying farmhouses & barns (variants 0..5)
    for (let v = 0; v < 6; v++) {
      const arr = it[`farm${v}`];
      if (!arr) continue;
      for (const f of arr) {
        addPrefabBoxes(list, HOUSE_BOXES[v], f.x, f.z, f.yaw || 0, f.sx ?? 1, v === 5 ? 'barn' : 'house');
      }
    }

    // Dry-stone walls (2 m masonry segments)
    for (const w of it.walls) {
      addOBB(list, w.x, w.z, 0.38 * (w.sx ?? 1), 1.04 * (w.sz ?? 1), w.yaw || 0, 'wall');
    }

    // Wooden post-and-rail fences (every even rail represents one 2.7 m solid fence bay)
    for (let i = 0; i < it.rails.length; i += 2) {
      const r = it.rails[i];
      const len = r.sz ?? 2.7;
      const yaw = r.yaw || 0;
      const mx = r.x + Math.sin(yaw) * (len * 0.5);
      const mz = r.z + Math.cos(yaw) * (len * 0.5);
      addOBB(list, mx, mz, 0.18, len * 0.52, yaw, 'fence');
    }

    // Telegraph poles & quarter-mile stone posts
    for (const p of it.poles) addCircle(list, p.x, p.z, 0.24, 'pole');
    for (const m of it.miles) addCircle(list, m.x, m.z, 0.20, 'milepost');

    // Heavy round hay bales
    for (const b of it.bales) addCircle(list, b.x, b.z, 0.72 * (b.sx ?? 1), 'bale');
    for (const b of it.oldBales) addCircle(list, b.x, b.z, 0.68 * (b.sx ?? 1), 'bale');
  }

  /** Register segment-owned solid structures: town houses, church, station platform/buildings, viaduct piers. */
  function addSegment(seg) {
    const list = beginOwner(`seg:${seg.index}`);
    if (seg.type === 'town') {
      const plan = terrain.features(seg).plan;
      const st = plan.station;
      // Town houses
      for (const h of plan.houses) {
        const hx = track.X(h.z) + h.d;
        const boxes = HOUSE_BOXES[h.variant] || HOUSE_BOXES[0];
        addPrefabBoxes(list, boxes, hx, h.z, h.yaw, h.scale, 'house');
      }
      // Parish church / chapel / adobe mission
      const ch = plan.church;
      addPrefabBoxes(list, CHURCH_BOXES, track.X(ch.z) + ch.d, ch.z, ch.yaw, 1, 'church');
      // Style-specific roadside building (and platform/tower/signalBox only for classic market railway station!)
      const sb = st.building;
      addOBB(list, track.X(sb.z) + sb.d, sb.z, sb.depth * 0.56, sb.length * 0.52, Math.atan2(track.slopeX(sb.z), 1), 'station');
      if ((st.mode || 'station') === 'station') {
        const pMidD = st.side * (st.platformInner + st.platformOuter) * 0.5;
        const pHalfW = (st.platformOuter - st.platformInner) * 0.5;
        const pYaw = Math.atan2(track.slopeX(st.zc), 1);
        addOBB(list, track.X(st.zc) + pMidD, st.zc, pHalfW, st.platformLen * 0.5, pYaw, 'station');
        addCircle(list, track.X(st.waterTower.z) + st.waterTower.d, st.waterTower.z, 2.7, 'station');
        if (st.extraTower) addCircle(list, track.X(st.extraTower.z) + st.extraTower.d, st.extraTower.z, 2.7, 'station');
        addOBB(list, track.X(st.signalBox.z) + st.signalBox.d, st.signalBox.z, 2.5, 4.3, Math.atan2(track.slopeX(st.signalBox.z), 1), 'station');
      }
      // Town hero landmark & highway welcome arch side piers (never blocking the road!)
      if (plan.landmark) {
        const lm = plan.landmark;
        const lmx = track.X(lm.z) + lm.d;
        addCircle(list, lmx, lm.z, lm.kind === 'bandstand' ? 4.8 : 3.2, 'station');
        if (lm.archZ) {
          for (const az of lm.archZ) {
            const ax = track.X(az);
            for (const s of [-1, 1]) addCircle(list, ax + s * 6.6, az, 0.95, 'station');
          }
        }
        if (lm.gateZ) {
          for (const gz of lm.gateZ) {
            const gx = track.X(gz);
            for (const s of [-1, 1]) addCircle(list, gx + s * 7.2, gz, 0.95, 'station');
          }
        }
      }
      // Gas lamps
      for (const l of plan.lamps) addCircle(list, track.X(l.z) + l.d, l.z, 0.22, 'lamp');
    } else if (seg.type === 'viaduct') {
      // Masonry piers underneath the viaduct arches (only active when driving below on the valley floor!)
      const [a, b] = terrain.bridgeSpan(seg);
      const sA = track.sOfZ(a), sB = track.sOfZ(b);
      const bayTarget = seg.viaductStyle === 'truss' ? 31.0 : seg.viaductStyle === 'brick' ? 16.5 : 21.4;
      const bays = Math.max(3, Math.round((sB - sA) / bayTarget));
      const bay = (sB - sA) / bays;
      const f = {};
      for (let i = 0; i <= bays; i++) {
        track.frameAt(sA + i * bay, f);
        const king = i % 5 === 2;
        const yaw = Math.atan2(f.tx, f.tz);
        addOBB(list, f.x, f.z, king ? 6.8 : 5.8, king ? 2.8 : 2.25, yaw, 'pier', true);
      }
    } else if (seg.type === 'river' && seg.river?.grand) {
      // Twin massive river caisson piers underneath grand suspension bridges (active when floating/driving below deck)
      const [a, b] = terrain.bridgeSpan(seg);
      const sA = track.sOfZ(a) - 0.6, sB = track.sOfZ(b) + 0.6;
      const len = sB - sA;
      const f = {};
      for (const frac of [0.27, 0.73]) {
        track.frameAt(sA + len * frac, f);
        const yaw = Math.atan2(f.tx, f.tz);
        addOBB(list, f.x, f.z, 6.8, 2.6, yaw, 'pier', true);
      }
    } else if (seg.type === 'dam') {
      // Monumental hydroelectric dam wall, downstream powerhouse, upstream intake towers & crest gateway pylons
      const [a, b] = terrain.bridgeSpan(seg);
      const df = terrain.features(seg);
      const rs = df.resSide;
      const sA = track.sOfZ(a) - 1.5, sB = track.sOfZ(b) + 1.5;
      const sMid = (sA + sB) * 0.5;
      const len = Math.max(80, sB - sA);
      const f = {};
      // Dam wall & powerhouse body below the crest road (never blocks crest highway driving!)
      track.frameAt(sMid, f);
      const yawMid = Math.atan2(f.tx, f.tz);
      // Battered dam wall + powerhouse footprint shifted slightly toward downstream side
      const wallShift = -rs * 7.5;
      addOBB(list, f.x + f.sx * wallShift, f.z + f.sz * wallShift, 15.5, len * 0.5 + 14, yawMid, 'dam', true);
      const phHalfS = Math.min(34, len * 0.28);
      const phShift = -rs * 27.5;
      addOBB(list, f.x + f.sx * phShift, f.z + f.sz * phShift, 8.2, phHalfS, yawMid, 'dam', true);
      // Twin upstream intake towers in the reservoir water
      for (const frac of [0.27, 0.73]) {
        track.frameAt(sA + len * frac, f);
        const yaw = Math.atan2(f.tx, f.tz);
        addOBB(list, f.x + f.sx * (rs * 16.5), f.z + f.sz * (rs * 16.5), 4.5, 4.5, yaw, 'dam', true);
      }
      // Four crest gateway pylons (outside highway lane at d = ±6.55)
      for (const sEnd of [sA - 3.5, sB + 3.5]) {
        track.frameAt(sEnd, f);
        const yaw = Math.atan2(f.tx, f.tz);
        for (const sideSign of [-1, 1]) {
          addOBB(list, f.x + f.sx * (sideSign * 6.55), f.z + f.sz * (sideSign * 6.55), 1.5, 2.15, yaw, 'dam', false);
        }
      }
    } else if (seg.type === 'coast') {
      // Coastal Lighthouse tower & Keeper's Cottage on the rocky headland
      const cf = terrain.features(seg);
      addCircle(list, cf.headlandX, cf.headlandZ, 4.4, 'station');
      const offX = cf.seaSide > 0 ? -8.6 : 8.6;
      addOBB(list, cf.headlandX + offX, cf.headlandZ, 2.8, 3.9, 0, 'house');
    } else if (seg.type === 'marsh') {
      // Timber trestle pile bents under the low marsh causeway (only active when driving/wading off-bridge!)
      const [a, b] = terrain.bridgeSpan(seg);
      const sA = track.sOfZ(a), sB = track.sOfZ(b);
      const bents = Math.max(8, Math.round((sB - sA) / 8.5));
      const step = (sB - sA) / bents;
      const f = {};
      for (let i = 0; i <= bents; i++) {
        track.frameAt(sA + i * step, f);
        addOBB(list, f.x, f.z, 5.5, 0.45, Math.atan2(f.tx, f.tz), 'pier', true);
      }
    }
  }

  function removeChunk(index) {
    removeOwner(`trees:${index}`);
    removeOwner(`lines:${index}`);
  }

  function removeSegment(seg) {
    removeOwner(`seg:${seg.index}`);
  }

  const seen = new Set();
  const candidates = [];

  /**
   * Resolve dynamic multi-sphere Jeep / Monster Truck hull against all nearby solid colliders.
   * Uses 4 exact outer wheel/corner spheres + front bumper + rear spare + center body spheres so
   * giant 66" Monster Truck tires, side pontoons, and stinger bullbar NEVER clip through houses,
   * trees, walls, fences, poles, or piers!
   * Returns `{ x, z, hit, nx, nz, tag }` with smooth depenetration and averaged surface normal.
   */
  const hullSpheres = Array.from({ length: 7 }, () => ({ lx: 0, lz: 0, r: 0.7 }));

  function resolveVehicle(x, z, yaw, onBridge = false, inTunnel = false, belowHilltop = false, footprint = DEFAULT_FOOTPRINT) {
    // Inside an enclosed tunnel bore there are no surface trees, fences, or buildings — bore walls
    // are enforced directly by the oriented tunnel corridor clamp so hilltop forest never blocks the road.
    if (inTunnel) return { x, z, hit: false, nx: 0, nz: 0, tag: null };

    const halfW = footprint?.halfW ?? DEFAULT_FOOTPRINT.halfW;
    const halfLF = footprint?.halfLFront ?? DEFAULT_FOOTPRINT.halfLFront;
    const halfLR = footprint?.halfLRear ?? DEFAULT_FOOTPRINT.halfLRear;

    // Build exact 7-sphere hull matching current vehicle width, 66" monster tires, pontoons & stinger bullbar
    const cornerR = Math.min(0.64, halfW * 0.56);
    const cornerX = Math.max(0, halfW - cornerR);
    const tireFrontZ = Math.max(0.6, Math.min(halfLF - cornerR, 1.56));
    const tireRearZ = Math.max(0.6, Math.min(halfLR - cornerR, 1.56));
    const endR = Math.min(0.76, halfW * 0.74);

    // 4 outer wheel / corner spheres
    hullSpheres[0].lx = cornerX;  hullSpheres[0].lz = tireFrontZ;  hullSpheres[0].r = cornerR;
    hullSpheres[1].lx = -cornerX; hullSpheres[1].lz = tireFrontZ;  hullSpheres[1].r = cornerR;
    hullSpheres[2].lx = cornerX;  hullSpheres[2].lz = -tireRearZ;  hullSpheres[2].r = cornerR;
    hullSpheres[3].lx = -cornerX; hullSpheres[3].lz = -tireRearZ;  hullSpheres[3].r = cornerR;
    // Front nose/stinger, rear bumper/spare, and center body/pontoons
    hullSpheres[4].lx = 0; hullSpheres[4].lz = Math.max(0, halfLF - endR);  hullSpheres[4].r = endR;
    hullSpheres[5].lx = 0; hullSpheres[5].lz = -Math.max(0, halfLR - endR); hullSpheres[5].r = endR;
    hullSpheres[6].lx = 0; hullSpheres[6].lz = 0;                           hullSpheres[6].r = halfW;

    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const lxAxis = Math.cos(yaw), lzAxis = -Math.sin(yaw);
    const pad = Math.hypot(halfW, Math.max(halfLF, halfLR)) + 1.2;
    const x0 = Math.floor((x - pad) / CELL), x1 = Math.floor((x + pad) / CELL);
    const z0 = Math.floor((z - pad) / CELL), z1 = Math.floor((z + pad) / CELL);

    seen.clear();
    candidates.length = 0;
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const bucket = grid.get(cellKey(cx, cz));
        if (!bucket) continue;
        for (const c of bucket) {
          if (onBridge && c.belowBridgeOnly) continue;
          if (belowHilltop && c.aboveTunnel) continue;
          if (!seen.has(c.id)) { seen.add(c.id); candidates.push(c); }
        }
      }
    }
    if (!candidates.length) return { x, z, hit: false, nx: 0, nz: 0, tag: null };

    let px = x, pz = z;
    let totalNx = 0, totalNz = 0;
    let hit = false;
    let hitTag = null;

    // 5 fast relaxation passes guarantee zero tire/corner penetration against walls, houses & trees
    for (let iter = 0; iter < 5; iter++) {
      let moved = false;
      for (let h = 0; h < hullSpheres.length; h++) {
        const hs = hullSpheres[h];
        const sx = px + fx * hs.lz + lxAxis * hs.lx;
        const sz = pz + fz * hs.lz + lzAxis * hs.lx;
        const hR = hs.r;
        for (let i = 0; i < candidates.length; i++) {
          const c = candidates[i];
          if (c.kind === 'circle') {
            const dx = sx - c.x, dz = sz - c.z;
            const minD = hR + c.r;
            const d2 = dx * dx + dz * dz;
            if (d2 >= minD * minD) continue;
            const d = Math.sqrt(d2);
            const nx = d > 1e-5 ? dx / d : 1;
            const nz = d > 1e-5 ? dz / d : 0;
            const pen = minD - d;
            px += nx * pen;
            pz += nz * pen;
            totalNx += nx; totalNz += nz;
            hit = true; hitTag = c.tag; moved = true;
          } else {
            // Oriented Bounding Box vs Sphere
            const dx = sx - c.x, dz = sz - c.z;
            const lx = dx * c.cos - dz * c.sin;
            const lz = dx * c.sin + dz * c.cos;
            const clx = lx < -c.hx ? -c.hx : lx > c.hx ? c.hx : lx;
            const clz = lz < -c.hz ? -c.hz : lz > c.hz ? c.hz : lz;
            const dlx = lx - clx, dlz = lz - clz;
            const d2 = dlx * dlx + dlz * dlz;
            if (d2 >= hR * hR) continue;
            let nlx, nlz, pen;
            if (d2 > 1e-8) {
              const d = Math.sqrt(d2);
              nlx = dlx / d; nlz = dlz / d;
              pen = hR - d;
            } else {
              // Sphere center inside OBB: push out through nearest face
              const ox = c.hx - Math.abs(lx);
              const oz = c.hz - Math.abs(lz);
              if (ox < oz) { nlx = lx >= 0 ? 1 : -1; nlz = 0; pen = ox + hR; }
              else { nlx = 0; nlz = lz >= 0 ? 1 : -1; pen = oz + hR; }
            }
            const nx = nlx * c.cos + nlz * c.sin;
            const nz = -nlx * c.sin + nlz * c.cos;
            px += nx * pen;
            pz += nz * pen;
            totalNx += nx; totalNz += nz;
            hit = true; hitTag = c.tag; moved = true;
          }
        }
      }
      if (!moved) break;
    }

    if (hit) {
      const nl = Math.hypot(totalNx, totalNz) || 1;
      totalNx /= nl; totalNz /= nl;
    }
    return { x: px, z: pz, hit, nx: totalNx, nz: totalNz, tag: hitTag };
  }

  /** Helper for tests & debugging: find nearest collider of a given tag to (x, z). */
  function findNearest(x, z, tag = null, maxDist = 200) {
    const rCells = Math.ceil(maxDist / CELL);
    const cx0 = Math.floor(x / CELL), cz0 = Math.floor(z / CELL);
    let best = null, bestD2 = maxDist * maxDist;
    for (let cx = cx0 - rCells; cx <= cx0 + rCells; cx++) {
      for (let cz = cz0 - rCells; cz <= cz0 + rCells; cz++) {
        const b = grid.get(cellKey(cx, cz));
        if (!b) continue;
        for (const c of b) {
          if (tag && c.tag !== tag) continue;
          const d2 = (c.x - x) ** 2 + (c.z - z) ** 2;
          if (d2 < bestD2) { bestD2 = d2; best = c; }
        }
      }
    }
    return best ? { ...best, dist: Math.sqrt(bestD2) } : null;
  }

  /** Find best forward winch anchor (tree, pole, wall, pier) within [minDist..maxDist]. */
  function findNearestAnchor(x, z, yaw, minDist = 4.5, maxDist = 30) {
    const rCells = Math.ceil(maxDist / CELL);
    const cx0 = Math.floor(x / CELL), cz0 = Math.floor(z / CELL);
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    let bestFwd = null, bestFwdScore = Infinity;
    let bestAny = null, bestAnyD = maxDist;
    const minD2 = minDist * minDist, maxD2 = maxDist * maxDist;
    const seen = new Set();
    for (let cx = cx0 - rCells; cx <= cx0 + rCells; cx++) {
      for (let cz = cz0 - rCells; cz <= cz0 + rCells; cz++) {
        const b = grid.get(cellKey(cx, cz));
        if (!b) continue;
        for (const c of b) {
          if (seen.has(c.id)) continue;
          seen.add(c.id);
          if (c.aboveTunnel) continue;
          const dx = c.x - x, dz = c.z - z;
          const d2 = dx * dx + dz * dz;
          if (d2 < minD2 || d2 > maxD2) continue;
          const d = Math.sqrt(d2);
          const dotFwd = (dx * fx + dz * fz) / d;
          if (dotFwd > 0.28) {
            // Prefer anchors well aligned ahead of the bumper at medium distance (~10..24 m)
            const score = d * (1.35 - dotFwd * 0.55);
            if (score < bestFwdScore) { bestFwdScore = score; bestFwd = { x: c.x, z: c.z, r: c.r || 0.35, tag: c.tag, dist: d }; }
          } else if (d < bestAnyD) {
            bestAnyD = d;
            bestAny = { x: c.x, z: c.z, r: c.r || 0.35, tag: c.tag, dist: d };
          }
        }
      }
    }
    return bestFwd || bestAny;
  }

  return {
    addChunkTrees,
    addWildTrees,
    removeWildTrees,
    addChunkLineside,
    addSegment,
    removeChunk,
    removeSegment,
    resolveVehicle,
    findNearest,
    findNearestAnchor,
    stats: () => ({ cells: grid.size, owners: owners.size }),
  };
}
