// The market town round the station: houses on their streets (instanced prefabs), the church and its
// churchyard, garden walls and fences, gas street lamps and the warm pools they throw after dark.
import { KIND } from './materials.js';
import { Writer } from './writer.js';
import { builtWriter, paint, setHorizon, wallFrame } from './buildkit.js';
import {
  createHousePrefabs, writeChurch, writeAlpineChapel, writeAdobeMission, writeFrontierChapel, clockFace, HOUSE_COUNT,
} from './houses.js';
import { buildStation, writeLamp } from './station.js';
import { instancedPrefab, fillInstances } from './instances.js';
import { hashFloat } from '../core/rng.js';

const PER_VARIANT = 48;
// small things that cannot be seen from far off
const FINE_DETAIL = new Set(['station-furniture', 'station-signs', 'gardens', 'street-lamps', 'churchyard']);

export function createTownBuilder(shared) {
  const { ctx, materials } = shared;
  const { scene, origin } = ctx;
  const prefabs = createHousePrefabs();
  const freeSets = [];
  let signCursor = 0;

  function makeSet() {
    return prefabs.map((p, v) => {
      const mesh = instancedPrefab(p, materials.builtInst, PER_VARIANT, { name: `houses-${v}` });
      scene.add(mesh);
      return mesh;
    });
  }
  // one set exists from the start so its pipeline is compiled behind the loading screen
  freeSets.push(makeSet());

  function* build(parts, seg, emit, record) {
    const { helpers } = parts;
    const { track, terrain } = helpers;
    const plan = terrain.features(seg).plan;
    const zRef = Math.round(plan.zc);
    const pools = [];
    const signSlot = signCursor++ % materials.signMaterials.length;
    record.focus = { z: plan.zc, x: track.X(plan.zc) };

    yield* buildStation(parts, plan, zRef, emit, pools, signSlot);
    yield;

    // ---- houses ----
    const set = freeSets.pop() ?? makeSet();
    record.houseSet = set;
    const lists = Array.from({ length: HOUSE_COUNT }, () => []);
    plan.houses.forEach((h, i) => {
      const x = track.X(h.z) + h.d;
      const y = terrain.height(x, h.z) - 0.04;
      lists[h.variant].push({
        x, y, z: h.z - zRef, yaw: h.yaw, sx: h.scale, sy: h.scale * (0.96 + hashFloat(i, 5) * 0.1), sz: h.scale,
        d0: hashFloat(seg.seed, i, 1), d1: helpers.horizonTan(x, y + 4, h.z), d2: 0, d3: h.tint,
      });
    });
    lists.forEach((items, v) => {
      fillInstances(set[v], items);
      set[v].visible = items.length > 0;
      origin.anchor(set[v], zRef);
    });
    record.disposers.push(() => {
      for (const mesh of set) { mesh.count = 0; mesh.visible = false; origin.release(mesh); }
      freeSets.push(set);
    });
    yield;

    // ---- church / chapel / mission (matched to town style!) ----
    let w = builtWriter();
    const ch = plan.church;
    const cx = track.X(ch.z) + ch.d;
    const cy = terrain.height(cx, ch.z) - 0.02;
    const churchHorizon = helpers.horizonTan(cx, cy + 9, ch.z);
    setHorizon(w, churchHorizon);
    const churchYaw = ch.yaw + (ch.d < 0 ? Math.PI : 0);
    w.at(cx, cy, ch.z - zRef, churchYaw);
    if (plan.style === 'alpine') yield* writeAlpineChapel(w);
    else if (plan.style === 'adobe') yield* writeAdobeMission(w);
    else if (plan.style === 'frontier') yield* writeFrontierChapel(w);
    else yield* writeChurch(w);
    w.pop();
    yield;
    emit(w.geometry(), materials.built, zRef, { cast: true, name: 'church' });
    w = builtWriter();
    setHorizon(w, churchHorizon);
    yield;
    // churchyard / mission courtyard wall (gravestones only for English market/manor/alpine; terracotta wall for adobe; picket for frontier)
    const cos = Math.cos(churchYaw), sin = Math.sin(churchYaw);
    const yard = (lx, lz) => {
      const x = cx + lx * cos + lz * sin, z = ch.z - lx * sin + lz * cos;
      return [x, terrain.height(x, z), z];
    };
    if (plan.style !== 'adobe') {
      const stoneCount = plan.style === 'frontier' ? 20 : 38;
      for (let i = 0; i < stoneCount; i++) {
        const lx = -13 + hashFloat(i, 11) * 29, lz = (hashFloat(i, 12) < 0.7 ? 1 : -1) * (7.6 + Math.floor(hashFloat(i, 13) * 3) * 1.7);
        if (lx > -5.6 && lx < -0.9 && lz > 0 && lz < 11) continue;
        const [x, y, z] = yard(lx, lz);
        paint(w, KIND.COPING, hashFloat(i, 14) < 0.3 ? 0x77756c : 0x9c968a);
        w.at(x, y, z - zRef, churchYaw + Math.PI / 2 + (hashFloat(i, 15) - 0.5) * 0.25);
        const h = 0.55 + hashFloat(i, 16) * 0.5, wide = 0.45 + hashFloat(i, 17) * 0.22;
        if (hashFloat(i, 18) < 0.14) {
          w.box(-0.07, -0.2, -0.06, 0.07, h + 0.45, 0.06);
          w.box(-0.3, h + 0.05, -0.06, 0.3, h + 0.2, 0.06);
        } else {
          w.box(-wide / 2, -0.2, -0.065, wide / 2, h, 0.065);
          w.frustum(0, h, 0, wide, 0.13, wide * 0.45, 0.13, 0.14);
        }
        w.pop();
      }
    }
    const yardWallType = plan.style === 'adobe' ? 'adobe' : plan.style === 'frontier' ? 'picket' : 'stone';
    const ring = [[-15.5, 12.5], [18.5, 12.5], [18.5, -12.5], [-15.5, -12.5]];
    for (let k = 0; k < 4; k++) {
      const a = ring[k], b = ring[(k + 1) % 4];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.ceil(len / 2.4);
      for (let i = 0; i < n; i++) {
        if (k === 0 && Math.abs(a[0] + ((b[0] - a[0]) * (i + 0.5)) / n + 3.25) < 1.8) continue;   // the lych gate
        const p = yard(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n);
        const q = yard(a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n);
        wallRun(w, p, q, zRef, yardWallType, yardWallType === 'adobe' ? 1.25 : 1.05);
      }
    }
    yield;
    emit(w.geometry(), materials.built, zRef, { cast: true, name: 'churchyard' });

    // ---- style-specific town hero landmark & highway welcome arches! ----
    if (plan.landmark) {
      w = builtWriter();
      const lm = plan.landmark;
      const lx = track.X(lm.z) + lm.d;
      const ly = terrain.height(lx, lm.z);
      setHorizon(w, helpers.horizonTan(lx, ly + 8, lm.z));
      writeTownLandmark(w, lm, lx, ly, lm.z - zRef, track, terrain, zRef, pools);
      yield;
      emit(w.geometry(), materials.built, zRef, { cast: true, name: 'town-landmark' });
    }

    // ---- gardens ----
    w = builtWriter();
    setHorizon(w, helpers.horizonTan(track.X(plan.zc) + plan.side * 40, track.Y(plan.zc) + 2, plan.zc));
    const onLane = (d, z) => plan.lanes.some((l) => Math.abs(z - l.z) < l.width / 2 + 0.9 && d > Math.min(l.d0, l.d1) - 1 && d < Math.max(l.d0, l.d1) + 1);
    const point = (d, z) => { const x = track.X(z) + d; return [x, terrain.height(x, z), z]; };
    let done = 0;
    for (let i = 0; i < plan.houses.length; i++) {
      const h = plan.houses[i];
      const street = plan.streets.find((s) => Math.abs(h.d - s.d) < s.width / 2 + 9.5 && h.z > s.z0 - 4 && h.z < s.z1 + 4);
      if (!street) continue;
      const face = Math.sign(h.d - street.d);
      const front = street.d + face * (street.width / 2 + 1.25);
      const roll = hashFloat(seg.seed, i, 21);
      const type = plan.style === 'adobe'
        ? 'adobe'
        : plan.style === 'frontier'
          ? 'paling'
          : plan.style === 'alpine'
            ? (roll < 0.45 ? 'stone' : 'paling')
            : plan.style === 'manor'
              ? (roll < 0.55 ? 'picket' : 'stone')
              : (roll < 0.4 ? 'stone' : roll < 0.62 ? 'brick' : roll < 0.84 ? 'picket' : 'paling');
      const height = type === 'adobe' ? 1.15 : type === 'picket' ? 0.92 : type === 'paling' ? 1.12 : 0.88;
      const span = 4.4;
      for (let z = h.z - span; z < h.z + span - 0.2; z += 1.85) {
        const zb = Math.min(h.z + span, z + 1.85);
        if (Math.abs((z + zb) / 2 - h.z) < 0.95 || onLane(front, (z + zb) / 2)) continue;
        wallRun(w, point(front, z), point(front, zb), zRef, type, height);
      }
      // a flagged path from the gate to the door
      const door = h.d - face * 3.0;
      paint(w, KIND.PAVING, 0x8d8474);
      const a = point(front, h.z - 0.55), b = point(front, h.z + 0.55), c = point(door, h.z + 0.55), e = point(door, h.z - 0.55);
      w.quad(...[a, b, c, e].map(([x, y, z]) => [x, y + 0.045, z - zRef]), [0, 1, 0]);
      // side boundaries running back past the house
      if (roll > 0.3) {
        const back = h.d + face * 4.6;
        for (let k = 0; k < 5; k++) {
          const da = front + ((back - front) * k) / 5, db = front + ((back - front) * (k + 1)) / 5;
          if (!onLane((da + db) / 2, h.z + span)) wallRun(w, point(da, h.z + span), point(db, h.z + span), zRef, roll > 0.65 ? 'paling' : 'stone', 0.95);
        }
      }
      if (++done % 7 === 0) yield;
    }
    yield;
    emit(w.geometry(), materials.built, zRef, { cast: true, name: 'gardens' });

    // ---- street lamps ----
    w = builtWriter();
    setHorizon(w, helpers.horizonTan(track.X(plan.zc), track.Y(plan.zc) + 4, plan.zc));
    for (const lamp of plan.lamps) {
      if (lamp.kind !== 'street' || onLane(lamp.d, lamp.z)) continue;
      const [x, y, z] = point(lamp.d, lamp.z);
      writeLamp(w, x, y, z - zRef, 3.45);
      pools.push({ x, y, z: z - zRef, r: 4.6 });
    }
    yield;
    emit(w.geometry(), materials.built, zRef, { cast: true, name: 'street-lamps' });

    // ---- pools of lamp light ----
    const glow = new Writer({});
    for (let k = 0; k < pools.length; k++) {
      const pool = pools[k];
      const N = pool.flat ? 1 : 2;
      const grid = [];
      for (let b = 0; b <= N; b++) {
        for (let a = 0; a <= N; a++) {
          const u = a / N, v = b / N;
          const x = pool.x + (u - 0.5) * 2 * pool.r, z = pool.z + (v - 0.5) * 2 * pool.r;
          const y = pool.flat ? pool.y : terrain.height(x, z + zRef, false) + 0.1;
          grid.push({ p: [x, y, z], uv: [u, v] });
        }
      }
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const at = j * (N + 1) + i;
          const c = [grid[at], grid[at + 1], grid[at + N + 2], grid[at + N + 1]];
          glow.quad(c[0].p, c[1].p, c[2].p, c[3].p, [0, 1, 0], c.map((q) => q.uv));
        }
      }
      if (k % 10 === 9) yield;
    }
    if (glow.size) {
      const mesh = emit(glow.geometry(), materials.glow, zRef, { cast: false, receive: false, name: 'lamp-pools', renderOrder: 6 });
      if (mesh) record.nightMeshes.push(mesh);
    }
  }

  return {
    build,
    update(record, frame) {
      if (!record.houseSet || !record.focus) return;
      const cam = frame.cameraTrue;
      const dist = Math.hypot(cam.x - record.focus.x, cam.z - record.focus.z);
      const near = dist < 420;
      for (const mesh of record.houseSet) mesh.castShadow = near;
      for (const mesh of record.meshes) {
        if (mesh.name === 'lamp-pools') continue;
        mesh.castShadow = near && mesh.userData.cast;
        if (FINE_DETAIL.has(mesh.name)) mesh.visible = dist < 950;
      }
    },
    warmup(on) {
      const set = freeSets[freeSets.length - 1];
      if (!set) return;
      for (const mesh of set) {
        if (on) { mesh.userData.warmCount = mesh.count; mesh.count = Math.max(1, mesh.count); }
        else mesh.count = mesh.userData.warmCount ?? 0;
      }
    },
    prefabs,
  };
}

/** A short run of garden wall or fence between two ground points [x, y, zTrue]. */
export function wallRun(w, a, b, zRef, type, height) {
  const dx = b[0] - a[0], dz = b[2] - a[2];
  const len = Math.hypot(dx, dz);
  if (len < 0.1) return;
  const tx = dx / len, tz = dz / len, nx = -tz, nz = tx;
  const at = (t, side, y) => [a[0] + dx * t + nx * side, a[1] + (b[1] - a[1]) * t + y, a[2] + dz * t - zRef + nz * side];
  const prism = (half, y0, y1, t0 = 0, t1 = 1) => w.hexa(
    [at(t0, -half, y0), at(t1, -half, y0), at(t1, half, y0), at(t0, half, y0)],
    [at(t0, -half, y1), at(t1, -half, y1), at(t1, half, y1), at(t0, half, y1)],
  );
  if (type === 'stone' || type === 'brick' || type === 'adobe') {
    const k = type === 'adobe' ? KIND.PLASTER : type === 'stone' ? KIND.ASHLAR : KIND.BRICK;
    const col = type === 'adobe' ? 0xc9764c : type === 'stone' ? 0x948a77 : 0x8a4a36;
    paint(w, k, col);
    prism(type === 'adobe' ? 0.22 : 0.15, -0.35, height);
    paint(w, type === 'adobe' ? KIND.PLASTER : KIND.COPING, type === 'adobe' ? 0xd9a87c : 0xa49b88);
    prism(type === 'adobe' ? 0.25 : 0.2, height, height + 0.1);
  } else {
    const picket = type === 'picket';
    paint(w, picket ? KIND.WHITE : KIND.TIMBER, picket ? 0xdcd5c0 : 0x6a563e);
    const pitch = picket ? 0.17 : 0.24;
    const half = picket ? 0.035 : 0.075;
    for (let s = pitch / 2; s < len; s += pitch) {
      const t = s / len;
      const lean = hashFloat(Math.round(a[2] * 10), Math.round(s * 100)) * 0.07;
      w.beam(at(t, 0, -0.1), at(t, lean * 0.3, height - lean), half * 1.6, 0.025);
    }
    for (const h of [height * 0.28, height * 0.76]) w.beam(at(0, 0.03, h), at(1, 0.03, h), 0.03, 0.065);
    w.beam(at(0, 0.05, -0.2), at(0, 0.05, height + 0.1), 0.09);
  }
}

/** Authentic hexagonal dark-iron caged glass lantern (hanging or pier-mounted — zero flat beige LEGO cubes!). */
function writeCagedLantern(w, x, y, z, { scale = 1, hanging = false, chainTop = y + 0.6 } = {}) {
  const s = scale;
  paint(w, KIND.IRON, 0x1c2024);
  if (hanging) {
    w.beam([x, y + 0.42 * s, z], [x, chainTop, z], 0.04 * s);
    w.cylinder(x, y - 0.16 * s, z, 0.04 * s, 0.12 * s, 0.16 * s, 6);
  } else {
    w.cylinder(x, y - 0.22 * s, z, 0.26 * s, 0.16 * s, 0.22 * s, 6, { smooth: false });
  }
  w.cylinder(x, y, z, 0.24 * s, 0.26 * s, 0.07 * s, 6, { smooth: false });
  // Reflective glass glazing pane drum with slender vertical iron corner ribs
  paint(w, KIND.GLASS, 0x3b4850);
  w.cylinder(x, y + 0.06 * s, z, 0.19 * s, 0.24 * s, 0.40 * s, 6, { smooth: false });
  paint(w, KIND.IRON, 0x1c2024);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    w.beam([x + Math.cos(a) * 0.21 * s, y + 0.05 * s, z + Math.sin(a) * 0.21 * s],
      [x + Math.cos(a) * 0.26 * s, y + 0.48 * s, z + Math.sin(a) * 0.26 * s], 0.032 * s);
  }
  // Stepped pagoda iron hood + finial
  w.cylinder(x, y + 0.46 * s, z, 0.34 * s, 0.16 * s, 0.16 * s, 6, { smooth: false });
  w.cylinder(x, y + 0.62 * s, z, 0.16 * s, 0.03 * s, 0.18 * s, 6, { smooth: false });
}

/** Style-specific central landmark + highway gateway arches for each of the 5 town archetypes. */
function writeTownLandmark(w, lm, lx, ly, lz, track, terrain, zRef, pools) {
  // 1. Overhead highway welcome arches (wide ±6.6 m clearance & 7.8 m headroom so Monster Truck & 6×6 pass freely!)
  if (lm.archZ) {
    for (const az of lm.archZ) {
      const ax = track.X(az);
      const ay = track.Y(az);
      const yaw = Math.atan2(track.slopeX(az), 1);
      w.at(ax, ay, az - zRef, yaw);
      if (lm.kind === 'alpine_square') {
        // Tapered stone plinth piers + carved timber posts, diagonal knee braces, pitched slate gable roof & hanging iron lantern!
        for (const s of [-1, 1]) {
          paint(w, KIND.ASHLAR, 0x918878);
          w.frustum(s * 6.6, -1.5, 0, 1.75, 1.75, 1.42, 1.42, 4.3);
          paint(w, KIND.COPING, 0xb8b09e);
          w.box(s * 6.6 - 0.82, 2.75, -0.82, s * 6.6 + 0.82, 3.05, 0.82);
          paint(w, KIND.TIMBER, 0x6b4222);
          w.box(s * 6.6 - 0.38, 3.05, -0.38, s * 6.6 + 0.38, 7.9, 0.38);
          w.beam([s * 6.3, 5.9, 0], [s * 4.3, 7.8, 0], 0.30, 0.30);
          w.beam([s * 6.6, 6.4, -0.35], [s * 6.6, 8.2, -1.15], 0.18, 0.18);
          w.beam([s * 6.6, 6.4, 0.35], [s * 6.6, 8.2, 1.15], 0.18, 0.18);
        }
        paint(w, KIND.TIMBER, 0x7c4f2b);
        w.box(-7.5, 7.75, -0.46, 7.5, 8.62, 0.46);
        paint(w, KIND.TIMBER, 0x4f3018);
        for (let rx = -7.2; rx <= 7.25; rx += 1.45) w.beam([rx, 8.58, -1.35], [rx, 8.58, 1.35], 0.16, 0.16);
        paint(w, KIND.SLATE, 0x3b3f47);
        w.hexa([[-8.3, 8.58, -1.55], [8.3, 8.58, -1.55], [8.3, 8.58, 1.55], [-8.3, 8.58, 1.55]],
          [[-7.8, 10.25, -0.14], [7.8, 10.25, -0.14], [7.8, 10.25, 0.14], [-7.8, 10.25, 0.14]]);
        writeCagedLantern(w, 0, 6.82, 0, { scale: 1.25, hanging: true, chainTop: 7.78 });
      } else if (lm.kind === 'adobe_plaza') {
        // Battered Spanish Colonial adobe gateway arch with curved haunches, sculpted bell-gable & hanging bronze mission bell!
        for (const s of [-1, 1]) {
          paint(w, KIND.PLASTER, 0x9f5132);
          w.frustum(s * 6.6, -1.5, 0, 2.25, 2.25, 2.02, 2.02, 2.4);
          paint(w, KIND.PLASTER, 0xd9a678);
          w.frustum(s * 6.6, 0.9, 0, 1.98, 1.98, 1.65, 1.65, 7.1);
          paint(w, KIND.PLASTER, 0xc46840);
          w.box(s * 6.6 - 0.96, 7.95, -0.96, s * 6.6 + 0.96, 8.48, 0.96);
          // Curved arched inner adobe spandrels bridging pier to lintel
          paint(w, KIND.PLASTER, 0xd9a678);
          w.hexa(
            [[s * 5.8, 6.45, -0.78], [s * 4.2, 7.75, -0.78], [s * 4.2, 7.75, 0.78], [s * 5.8, 6.45, 0.78]],
            [[s * 5.8, 8.05, -0.78], [s * 4.2, 8.05, -0.78], [s * 4.2, 8.05, 0.78], [s * 5.8, 8.05, 0.78]],
          );
        }
        paint(w, KIND.PLASTER, 0xd9a678);
        w.box(-7.35, 7.75, -0.78, 7.35, 9.05, 0.78);
        // Sculpted sloped Mission bell-gable crest with open center arch & hanging bronze bell!
        for (const s of [-1, 1]) {
          w.hexa(
            [[s * 0.85, 9.02, -0.76], [s * 3.1, 9.02, -0.76], [s * 3.1, 9.02, 0.76], [s * 0.85, 9.02, 0.76]],
            [[s * 0.85, 10.85, -0.72], [s * 1.65, 10.65, -0.72], [s * 1.65, 10.65, 0.72], [s * 0.85, 10.85, 0.72]],
          );
        }
        paint(w, KIND.PLASTER, 0xc46840);
        w.hexa(
          [[-1.65, 10.82, -0.74], [1.65, 10.82, -0.74], [1.65, 10.82, 0.74], [-1.65, 10.82, 0.74]],
          [[-0.85, 11.55, -0.70], [0.85, 11.55, -0.70], [0.85, 11.55, 0.70], [-0.85, 11.55, 0.70]],
        );
        paint(w, KIND.TIMBER, 0x4b311e);
        w.beam([-0.9, 10.65, 0], [0.9, 10.65, 0], 0.14);
        for (let vx = -6.6; vx <= 6.7; vx += 1.32) w.beam([vx, 8.55, -1.32], [vx, 8.55, 1.32], 0.18, 0.18);
        paint(w, KIND.IRON, 0x423325);
        w.cylinder(0, 9.65, 0, 0.48, 0.22, 0.86, 10);
        w.beam([0, 11.5, 0], [0, 12.75, 0], 0.08);
        w.beam([-0.42, 12.28, 0], [0.42, 12.28, 0], 0.065);
      } else if (lm.kind === 'windmill') {
        // Authentic Old-West cross-braced heavy-timber highway ranch gantry with hanging iron lanterns (zero flat red stickers!)
        paint(w, KIND.TIMBER, 0x6f4d30);
        for (const s of [-1, 1]) {
          for (const dz of [-0.55, 0.55]) w.cylinder(s * 6.6, -1.5, dz, 0.30, 0.22, 10.2, 8);
          w.beam([s * 6.6, 5.8, -0.55], [s * 6.6, 7.6, 0.55], 0.14, 0.14);
          w.beam([s * 6.6, 5.8, 0.55], [s * 6.6, 7.6, -0.55], 0.14, 0.14);
          w.beam([s * 6.6, 6.0, 0], [s * 4.5, 7.8, 0], 0.24, 0.24);
        }
        // Double heavy timber top & bottom truss chords with open X-bracing & weathered center signboard plank
        w.beam([-7.4, 7.85, 0], [7.4, 7.85, 0], 0.34, 0.42);
        w.beam([-7.4, 9.05, 0], [7.4, 9.05, 0], 0.30, 0.38);
        for (const sx of [-5.8, -4.2, 4.2, 5.8]) {
          w.beam([sx, 7.85, 0], [sx, 9.05, 0], 0.16, 0.16);
        }
        for (const [xa, xb] of [[-5.8, -4.2], [4.2, 5.8]]) {
          w.beam([xa, 7.9, 0], [xb, 9.0, 0], 0.13, 0.13);
          w.beam([xb, 7.9, 0], [xa, 9.0, 0], 0.13, 0.13);
        }
        paint(w, KIND.TIMBER, 0x52341c);
        w.box(-4.2, 7.92, -0.26, 4.2, 8.98, 0.26);
        paint(w, KIND.TIMBER, 0x3b2414);
        w.box(-4.35, 8.92, -0.34, 4.35, 9.14, 0.34);
        w.box(-4.35, 7.78, -0.34, 4.35, 7.98, 0.34);
        for (const lxG of [-4.2, 4.2]) writeCagedLantern(w, lxG, 6.95, 0, { scale: 1.15, hanging: true, chainTop: 7.85 });
      }
      w.pop();
      pools.push({ x: ax, y: ay + 0.08, z: az - zRef, r: 5.5, flat: true });
    }
  }

  // Tall Classical Georgian Bath-Stone entrance gate piers with wrought-iron carriage lanterns!
  if (lm.gateZ) {
    for (const gz of lm.gateZ) {
      const gx = track.X(gz), gy = track.Y(gz);
      const yaw = Math.atan2(track.slopeX(gz), 1);
      w.at(gx, gy, gz - zRef, yaw);
      for (const s of [-1, 1]) {
        paint(w, KIND.ASHLAR, 0xcac0ab);
        w.box(s * 7.2 - 1.02, -1.4, -1.02, s * 7.2 + 1.02, 0.85, 1.02, { bottom: true });
        paint(w, KIND.ASHLAR, 0xe4dcc9);
        w.frustum(s * 7.2, 0.85, 0, 1.72, 1.72, 1.56, 1.56, 3.45);
        paint(w, KIND.COPING, 0xf2ecdd);
        w.box(s * 7.2 - 0.98, 4.30, -0.98, s * 7.2 + 0.98, 4.68, 0.98);
        w.frustum(s * 7.2, 4.68, 0, 1.58, 1.58, 0.88, 0.88, 0.42);
        // Wrought-iron scroll pedestal + classic hexagonal glazed carriage lantern!
        paint(w, KIND.IRON, 0x1c2024);
        for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
          w.beam([s * 7.2 + Math.cos(a) * 0.36, 5.08, Math.sin(a) * 0.36],
            [s * 7.2 + Math.cos(a) * 0.14, 5.55, Math.sin(a) * 0.14], 0.045);
        }
        writeCagedLantern(w, s * 7.2, 5.65, 0, { scale: 1.25, hanging: false });
      }
      w.pop();
      pools.push({ x: gx, y: gy + 0.08, z: gz - zRef, r: 5.2, flat: true });
    }
  }

  // 2. Central Town Hero Landmark!
  w.at(lx, ly, lz, 0);
  if (lm.kind === 'clocktower') {
    // 19 m Heritage Red-Brick & Limestone Octagonal Market Clock Tower + timber-framed market stalls!
    paint(w, KIND.ASHLAR, 0x9b917d);
    w.frustum(0, -0.8, 0, 5.0, 5.0, 4.5, 4.5, 2.2);
    paint(w, KIND.BRICK, 0x9b4c36);
    w.frustum(0, 1.4, 0, 3.85, 3.85, 3.55, 3.55, 10.0);
    paint(w, KIND.COPING, 0xdfd4bc);
    w.box(-2.05, 7.6, -2.05, 2.05, 8.0, 2.05);
    w.box(-2.08, 11.3, -2.08, 2.08, 11.82, 2.08);
    for (const [dx, dz, ang] of [[0, 1.82, 0], [0, -1.82, Math.PI], [1.82, 0, Math.PI / 2], [-1.82, 0, -Math.PI / 2]]) {
      clockFace(w, wallFrame(dx, 0, dz, ang), 0, 9.65, 0.92);
    }
    // Open octagonal iron belfry lantern beneath the verdigris copper spire
    paint(w, KIND.IRON, 0x22262a);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      w.beam([Math.cos(a) * 1.48, 11.8, Math.sin(a) * 1.48], [Math.cos(a) * 1.48, 13.4, Math.sin(a) * 1.48], 0.09);
    }
    paint(w, KIND.IRON, 0x453526);
    w.cylinder(0, 12.1, 0, 0.52, 0.24, 0.78, 8);
    paint(w, KIND.IRON, 0x3b6c5c);
    w.cylinder(0, 13.35, 0, 1.85, 0.08, 5.8, 8, { smooth: false });
    paint(w, KIND.RUST, 0xd4a438);
    w.beam([0, 19.0, 0], [0, 20.6, 0], 0.06);
    // 3 timber-framed canvas market stalls with slatted counters & wooden crates!
    const stallCols = [0x9e3226, 0x24593e, 0xc48b2c];
    for (let i = 0; i < 3; i++) {
      const sz = -6.0 + i * 6.0;
      const sx = 4.6;
      paint(w, KIND.TIMBER, 0x6b4b30);
      w.box(sx - 1.15, 0, sz - 1.75, sx + 1.15, 0.92, sz + 1.75, { bottom: true });
      paint(w, KIND.TIMBER, 0x4d331d);
      w.box(sx - 1.24, 0.90, sz - 1.82, sx + 1.24, 1.02, sz + 1.82);
      for (const dz of [-1.7, 1.7]) for (const dx of [-1.1, 1.1]) w.box(sx + dx - 0.07, 0, sz + dz - 0.07, sx + dx + 0.07, 2.65, sz + dz + 0.07);
      // Striped pitched canvas canopy (main color + cream awning stripe)
      paint(w, KIND.PAINT, stallCols[i]);
      w.hexa([[sx - 1.42, 2.52, sz - 1.98], [sx + 1.42, 2.52, sz - 1.98], [sx + 1.42, 2.52, sz + 1.98], [sx - 1.42, 2.52, sz + 1.98]],
        [[sx - 0.14, 3.35, sz - 1.98], [sx + 0.14, 3.35, sz - 1.98], [sx + 0.14, 3.35, sz + 1.98], [sx - 0.14, 3.35, sz + 1.98]]);
      paint(w, KIND.WHITE, 0xeee6d2);
      w.hexa([[sx - 1.44, 2.54, sz - 0.65], [sx + 1.44, 2.54, sz - 0.65], [sx + 1.44, 2.54, sz + 0.65], [sx - 1.44, 2.54, sz + 0.65]],
        [[sx - 0.15, 3.37, sz - 0.65], [sx + 0.15, 3.37, sz - 0.65], [sx + 0.15, 3.37, sz + 0.65], [sx - 0.15, 3.37, sz + 0.65]]);
    }
  } else if (lm.kind === 'alpine_square') {
    // Carved Alpine Stone Village Fountain with timber canopy, diagonal knee braces, brass water spouts & caged lantern!
    paint(w, KIND.PAVING, 0x8d8576);
    w.cylinder(0, -0.4, 0, 6.2, 6.0, 0.55, 8, { smooth: false });
    paint(w, KIND.ASHLAR, 0x9b9282);
    w.cylinder(0, 0.15, 0, 2.85, 2.75, 1.12, 8, { smooth: false });
    paint(w, KIND.COPING, 0xbdb3a0);
    w.cylinder(0, 1.24, 0, 2.94, 2.94, 0.16, 8, { smooth: false });
    paint(w, KIND.GLASS, 0x3b7288);
    w.cylinder(0, 1.08, 0, 2.48, 2.48, 0.18, 8, { smooth: false });
    paint(w, KIND.ASHLAR, 0xaca290);
    w.cylinder(0, 0.15, 0, 0.68, 0.44, 2.85, 8);
    paint(w, KIND.IRON, 0x3b352a);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      w.beam([Math.cos(a) * 0.44, 2.05, Math.sin(a) * 0.44], [Math.cos(a) * 0.92, 1.95, Math.sin(a) * 0.92], 0.06);
    }
    paint(w, KIND.TIMBER, 0x6b4322);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      w.beam([Math.cos(a) * 2.5, 1.2, Math.sin(a) * 2.5], [Math.cos(a) * 2.5, 4.15, Math.sin(a) * 2.5], 0.18);
      w.beam([Math.cos(a) * 2.45, 3.25, Math.sin(a) * 2.45], [Math.cos(a) * 1.75, 4.08, Math.sin(a) * 1.75], 0.12);
    }
    paint(w, KIND.SLATE, 0x3b3f47);
    w.cylinder(0, 4.05, 0, 3.45, 0.12, 2.45, 8, { smooth: false });
    writeCagedLantern(w, 0, 3.15, 0, { scale: 1.05, hanging: true, chainTop: 4.15 });
  } else if (lm.kind === 'adobe_plaza') {
    // Tiered Carved Terracotta Southwestern Adobe Plaza Fountain with ceramic rim & wrought-iron finial!
    paint(w, KIND.PLASTER, 0xd29c6e);
    w.cylinder(0, -0.4, 0, 7.2, 7.0, 0.52, 8, { smooth: false });
    paint(w, KIND.PLASTER, 0xc2653f);
    w.cylinder(0, 0.12, 0, 3.25, 3.12, 1.02, 8, { smooth: false });
    paint(w, KIND.COPING, 0xd9a87c);
    w.cylinder(0, 1.12, 0, 3.36, 3.36, 0.16, 8, { smooth: false });
    paint(w, KIND.GLASS, 0x307a8a);
    w.cylinder(0, 1.02, 0, 2.82, 2.82, 0.14, 8, { smooth: false });
    paint(w, KIND.PLASTER, 0xdec096);
    w.cylinder(0, 0.15, 0, 0.72, 0.52, 2.25, 10);
    w.cylinder(0, 2.38, 0, 0.62, 1.48, 0.46, 10);
    paint(w, KIND.GLASS, 0x38889a);
    w.cylinder(0, 2.74, 0, 1.25, 1.25, 0.12, 10);
    paint(w, KIND.PLASTER, 0xdec096);
    w.cylinder(0, 2.80, 0, 0.42, 0.24, 0.85, 10);
    paint(w, KIND.IRON, 0x3a2e22);
    w.cylinder(0, 3.62, 0, 0.26, 0.06, 0.45, 8);
  } else if (lm.kind === 'windmill') {
    // 17 m Tall Old-West Wooden Lattice Windmill Tower + 10-blade Turbine Wheel & Elevated Water Cistern!
    paint(w, KIND.TIMBER, 0x6b4b30);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        w.beam([sx * 2.6, -0.8, sz * 2.6], [sx * 0.72, 13.8, sz * 0.72], 0.24, 0.24);
      }
    }
    // Horizontal girts & diagonal X-braces on the lattice tower
    const fracs = [0.22, 0.46, 0.72, 0.96];
    for (let i = 0; i < fracs.length; i++) {
      const y = fracs[i] * 13.8;
      const r = 2.6 + (0.72 - 2.6) * fracs[i];
      w.beam([-r, y, -r], [r, y, -r], 0.16); w.beam([r, y, -r], [r, y, r], 0.16);
      w.beam([r, y, r], [-r, y, r], 0.16); w.beam([-r, y, r], [-r, y, -r], 0.16);
      if (i > 0) {
        const py = fracs[i - 1] * 13.8;
        const pr = 2.6 + (0.72 - 2.6) * fracs[i - 1];
        w.beam([-pr, py, pr], [r, y, r], 0.10);
        w.beam([pr, py, pr], [-r, y, r], 0.10);
        w.beam([-pr, py, -pr], [r, y, -r], 0.10);
        w.beam([pr, py, -pr], [-r, y, -r], 0.10);
      }
    }
    // Wooden stave water cistern tank perched halfway up
    paint(w, KIND.TIMBER, 0x825b39);
    w.cylinder(0, 6.6, 0, 2.15, 2.15, 3.1, 12);
    paint(w, KIND.IRON, 0x26282a);
    for (const hy of [7.1, 8.1, 9.1]) w.cylinder(0, hy, 0, 2.22, 2.22, 0.12, 12);
    paint(w, KIND.RUST, 0x734a38);
    w.cylinder(0, 9.7, 0, 2.35, 0.12, 1.35, 12);
    // 10-blade Wooden Windmill Rotor Wheel & Tapered Tail Vane at y = 14.4 m!
    paint(w, KIND.IRON, 0x282b2e);
    w.cylinder(0, 13.8, 0, 0.55, 0.45, 1.0, 8);
    w.beam([-1.4, 14.4, 0], [3.6, 14.4, 0], 0.18, 0.18);
    paint(w, KIND.RUST, 0x863b2b);
    w.hexa(
      [[1.9, 13.95, -0.06], [3.85, 13.55, -0.06], [3.85, 15.25, -0.06], [1.9, 14.85, -0.06]],
      [[1.9, 13.95, 0.06], [3.85, 13.55, 0.06], [3.85, 15.25, 0.06], [1.9, 14.85, 0.06]],
    );
    paint(w, KIND.TIMBER, 0xb89668);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const dy = Math.sin(a) * 3.25, dz = Math.cos(a) * 3.25;
      w.beam([-1.35, 14.4, 0], [-1.35, 14.4 + dy, dz], 0.34, 0.09);
    }
  } else if (lm.kind === 'bandstand') {
    // Classical Octagonal Bath-Limestone Georgian Rotunda Bandstand with iron balustrades, copper dome & hanging chandelier!
    paint(w, KIND.COPING, 0xe8e0cd);
    w.cylinder(0, -0.5, 0, 5.45, 5.15, 1.25, 8, { smooth: false });
    paint(w, KIND.COPING, 0xf2ecdd);
    w.cylinder(0, 0.72, 0, 5.22, 5.22, 0.14, 8, { smooth: false });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const aN = ((k + 1) / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * 4.2, z = Math.sin(a) * 4.2;
      const xn = Math.cos(aN) * 4.2, zn = Math.sin(aN) * 4.2;
      paint(w, KIND.WHITE, 0xf5f0e3);
      w.cylinder(x, 0.85, z, 0.30, 0.28, 0.24, 8);
      w.cylinder(x, 1.09, z, 0.22, 0.19, 3.12, 10);
      w.cylinder(x, 4.21, z, 0.24, 0.30, 0.22, 8);
      // Wrought-iron balustrade railing between columns (leaving bay 0 open as entrance steps!)
      if (k !== 0) {
        paint(w, KIND.IRON, 0x1d2226);
        w.beam([x, 1.72, z], [xn, 1.72, zn], 0.06);
        w.beam([x, 1.05, z], [xn, 1.05, zn], 0.05);
        for (let b = 1; b <= 4; b++) {
          const t = b / 5;
          w.beam([x + (xn - x) * t, 0.85, z + (zn - z) * t], [x + (xn - x) * t, 1.72, z + (zn - z) * t], 0.035);
        }
      }
    }
    paint(w, KIND.COPING, 0xf2ecdd);
    w.cylinder(0, 4.42, 0, 4.68, 4.78, 0.54, 8, { smooth: false });
    paint(w, KIND.IRON, 0x3b6f5e);
    w.cylinder(0, 4.96, 0, 4.45, 2.85, 1.15, 8, { smooth: false });
    w.cylinder(0, 6.11, 0, 2.85, 1.25, 1.15, 8, { smooth: false });
    w.cylinder(0, 7.26, 0, 1.25, 0.12, 1.10, 8, { smooth: false });
    paint(w, KIND.RUST, 0xd4a438);
    w.beam([0, 8.3, 0], [0, 9.6, 0], 0.06);
    writeCagedLantern(w, 0, 3.45, 0, { scale: 1.2, hanging: true, chainTop: 4.45 });
  }
  w.pop();
  pools.push({ x: lx, y: ly + 0.1, z: lz, r: 6.5, flat: true });
}
