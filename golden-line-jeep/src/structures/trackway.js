// The scenic country road, streamed per 200 m chunk: a crowned two-lane asphalt carriageway with
// weathered gravel verges that blend into the embankment, plus a window of loose roadside gravel
// chips along the shoulders whenever a camera gets down close to the road.
import * as THREE from 'three/webgpu';
import { Writer } from './writer.js';
import { instancedPrefab } from './instances.js';
import { KIND, rgb } from './materials.js';
import { CHUNK_LEN } from '../world/config.js';
import { hashFloat } from '../core/rng.js';

const ROAD_STEP = 1.25;

// Cross-section [d (m from centreline), y (m relative to road plane), kind (0 = gravel verge, 1 = asphalt)].
// Paved carriageway spans -4.10..+4.10 m (8.2 m — wide enough for two 6x6 trucks or Monster Trucks side-by-side);
// shoulders drop to -0.87 m at +/-4.95 m to fit inside viaduct/bridge parapets (+/-4.84..5.0 m) and blend cleanly into terrain (-0.78 m).
const SECTION = [
  [-4.95, -0.87, 0],
  [-4.65, -0.46, 0],
  [-4.35, -0.14, 0],
  [-4.14, -0.028, 0],
  [-4.10, -0.020, 1],
  [-3.10, -0.006, 1],
  [-2.05, 0.000, 1],
  [0.00, 0.018, 1],
  [2.05, 0.000, 1],
  [3.10, -0.006, 1],
  [4.10, -0.020, 1],
  [4.14, -0.028, 0],
  [4.35, -0.14, 0],
  [4.65, -0.46, 0],
  [4.95, -0.87, 0],
];
const JITTER_D = [0.38, 0.22, 0.09, 0.015, 0, 0, 0, 0, 0, 0, 0, 0.015, 0.09, 0.22, 0.38];
const JITTER_Y = [0.02, 0.055, 0.032, 0.006, 0, 0, 0, 0, 0, 0, 0, 0.006, 0.032, 0.055, 0.02];

export function ballastHeightAt(d) {
  for (let i = 0; i < SECTION.length - 1; i++) {
    const [a, ya] = SECTION[i], [b, yb] = SECTION[i + 1];
    if (d >= a && d <= b) return ya + ((yb - ya) * (d - a)) / (b - a);
  }
  return -0.87;
}

export function createTrackway({ ctx, helpers, materials }) {
  const { scene, origin } = ctx;
  const { track } = helpers;
  const chunks = new Map();

  /** Append one vertex of the road ribbon without allocating (thousands per chunk). */
  function push(w, x, y, z, nx, ny, nz, u, v, kind, horizon, tunnel, d) {
    w.p.push3(x, y, z);
    w.n.push3(nx, ny, nz);
    w.u.push2(u, v);
    w.x.aTrack.push4(kind, horizon, tunnel, d);
    w.x.aSide.push2(0, 0);
    w.count++;
  }

  function* buildRibbon(data) {
    const z0 = data.z0;
    const sample = helpers.groundSampler(data);
    const rows = Math.round(CHUNK_LEN / ROAD_STEP) + 1;
    const s0 = track.sOfZ(z0);
    const sBase = Math.floor(s0 / 75) * 75; // multiple of 7.5 m dash cycle so road markings stay continuous

    // Baked skyline at road level; on high bridges the ground strip below does not apply.
    const horizonKeys = [];
    for (let k = 0; k <= 10; k++) {
      const z = z0 + (k / 10) * CHUNK_LEN;
      const state = helpers.terrain.lineStateAt(z);
      horizonKeys.push(state.bridge ? helpers.horizonTan(track.X(z), track.Y(z), z) : sample.horizon(0, z));
    }
    const horizonAt = (z) => {
      const f = Math.min(9.999, Math.max(0, ((z - z0) / CHUNK_LEN) * 10));
      const k = Math.floor(f);
      return horizonKeys[k] + (horizonKeys[k + 1] - horizonKeys[k]) * (f - k);
    };

    const w = new Writer({ aTrack: 4, aSide: 2 });
    const cols = SECTION.length;
    const firstIndex = w.size;
    const ring = Array.from({ length: cols }, () => [0, 0]);
    for (let j = 0; j < rows; j++) {
      const z = z0 + j * ROAD_STEP;
      const f = helpers.lineAt(z, {});
      const s = track.sOfZ(z);
      const absRow = Math.round(z / ROAD_STEP);
      const horizon = horizonAt(z);
      const tunnel = helpers.tunnelDepth(z);
      for (let i = 0; i < cols; i++) {
        const d = SECTION[i][0] + (hashFloat(absRow, i, 71) - 0.5) * JITTER_D[i];
        const y = SECTION[i][1] + (hashFloat(absRow, i, 72) - 0.5) * JITTER_Y[i];
        ring[i][0] = d;
        ring[i][1] = y;
      }
      let vArc = 0;
      for (let i = 0; i < cols; i++) {
        if (i > 0) vArc += Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]);
        const a = ring[Math.max(0, i - 1)], b = ring[Math.min(cols - 1, i + 1)];
        const dd = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dd, dy) || 1;
        let nd = -dy / l, ny = dd / l;
        // Keep paved asphalt normals smooth and clean.
        if (SECTION[i][2] === 1 && Math.abs(SECTION[i][0]) < 4.05) {
          nd = -Math.sign(SECTION[i][0]) * 0.012;
          ny = 0.9999;
        }
        const d = ring[i][0], y = ring[i][1];
        push(w, f.x + f.sx * d, f.y + y, z - z0 + f.sz * d, f.sx * nd, ny, f.sz * nd, s - sBase, vArc, SECTION[i][2], horizon, tunnel, d);
      }
      if (j === Math.floor(rows / 2)) yield;
    }
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = firstIndex + j * cols + i, b = a + cols, c = a + 1, e = b + 1;
        w.idx.push3(a, b, c);
        w.idx.push3(c, b, e);
      }
    }
    yield;
    return w.geometry();
  }

  function* build(data) {
    const record = chunks.get(data.index);
    const geometry = yield* buildRibbon(record.data);
    yield;
    const mesh = new THREE.Mesh(geometry, materials.track);
    mesh.name = 'roadway';
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.matrixAutoUpdate = false;
    origin.anchor(mesh, data.z0);
    scene.add(mesh);
    record.mesh = mesh;
    record.data = null;
  }

  // ------------------------------------------------------------------ loose gravel chips on the road verges
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
  const _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
  const _f = {};

  const CELL = 2;                 // metres of road per cell
  const CELLS = 34;
  const PER_CELL = 72;
  function stoneGeometry() {
    const w = new Writer({ aColor: 3, aInfo: 4 });
    w.set('aColor', ...rgb(0x82776a)).set('aInfo', KIND.STONE, 0, 0, 0);
    const v = [[1.05, 0.05, 0.1], [-0.9, -0.05, -0.12], [0.12, 0.66, -0.08], [-0.05, -0.6, 0.05], [0.1, 0.08, 0.86], [-0.14, -0.02, -0.98]];
    const faces = [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]];
    for (const [a, b, c] of faces) {
      const e1 = new THREE.Vector3().fromArray(v[b]).sub(new THREE.Vector3().fromArray(v[a]));
      const e2 = new THREE.Vector3().fromArray(v[c]).sub(new THREE.Vector3().fromArray(v[a]));
      const n = e1.cross(e2).normalize();
      const centre = [0, 1, 2].map((i) => v[a][i] + v[b][i] + v[c][i]);
      if (n.x * centre[0] + n.y * centre[1] + n.z * centre[2] < 0) n.negate();
      w.poly([v[a], v[b], v[c]], [n.x, n.y, n.z], [[v[a][0] * 0.05, v[a][2] * 0.05], [v[b][0] * 0.05, v[b][2] * 0.05], [v[c][0] * 0.05, v[c][1] * 0.05]]);
    }
    return w.geometry();
  }
  const stones = instancedPrefab(stoneGeometry(), materials.builtInst, CELLS * PER_CELL, { name: 'verge-gravel' });
  const stoneData = stones.userData.data;
  stones.frustumCulled = false;
  stones.visible = false;
  scene.add(stones);
  const cellOwner = new Int32Array(CELLS).fill(-2147483648);
  let stoneAnchor = null;

  function fillCell(slotIndex, cell, anchorZ) {
    const arr = stones.instanceMatrix.array;
    const base = slotIndex * PER_CELL;
    const sStart = cell * CELL;
    const z = track.zOfS(sStart + CELL * 0.5);
    const tunnel = helpers.tunnelDepth(z);
    const state = helpers.terrain.lineStateAt(z);
    const f0 = helpers.lineAt(track.zOfS(sStart), {}), f1 = helpers.lineAt(track.zOfS(sStart + CELL), {});
    const horizon = helpers.horizonTan(f0.x, f0.y, f0.z);
    for (let k = 0; k < PER_CELL; k++) {
      const h = (c) => hashFloat(cell, k, c);
      const t = h(1);
      const s = sStart + t * CELL;
      const wing = h(4) < 0.5 ? -1 : 1;
      // Only scatter along the gravel verges outside the asphalt edge (+/-4.14 m).
      const d = wing * (4.18 + Math.pow(h(3), 1.1) * (state.bridge ? 0.56 : 0.72));
      const u = (s - sStart) / CELL;
      const x = f0.x + (f1.x - f0.x) * u, y = f0.y + (f1.y - f0.y) * u, zz = f0.z + (f1.z - f0.z) * u;
      const radius = 0.014 + h(5) * h(5) * 0.026;
      const ground = ballastHeightAt(d);
      const yy = Math.max(ground, Math.abs(d) > 4.6 ? -0.79 : -9) + radius * 0.25;
      _e.set((h(6) - 0.5) * 1.1, h(7) * Math.PI * 2, (h(8) - 0.5) * 1.1);
      _q.setFromEuler(_e);
      _p.set(x + f0.sx * d, y + yy, zz + f0.sz * d - anchorZ);
      _s.set(radius * (0.8 + h(9) * 0.5), radius * (0.58 + h(10) * 0.45), radius * (0.8 + h(11) * 0.5));
      _m.compose(_p, _q, _s);
      _m.toArray(arr, (base + k) * 16);
      stoneData.array[(base + k) * 4] = h(12);
      stoneData.array[(base + k) * 4 + 1] = horizon;
      stoneData.array[(base + k) * 4 + 2] = tunnel;
      stoneData.array[(base + k) * 4 + 3] = h(13);
    }
    _s.set(1, 1, 1);
  }

  function updateStones(frame) {
    const cam = frame.cameraTrue;
    const f = helpers.lineAt(cam.z, _f);
    const lateral = Math.abs(cam.x - f.x), above = cam.y - f.y;
    if (lateral > 24 || above > 12 || above < -4 || frame.interior) {
      stones.visible = false;
      return;
    }
    stones.visible = true;
    const forward = frame.camera.matrixWorld.elements[10] < 0 ? 1 : -1;
    const centre = Math.floor((track.sOfZ(cam.z) + forward * 16) / CELL);
    const first = centre - (CELLS >> 1);
    const anchorZ = Math.round(cam.z / 256) * 256;
    if (stoneAnchor !== anchorZ) {
      stoneAnchor = anchorZ;
      cellOwner.fill(-2147483648);
      origin.anchor(stones, anchorZ);
    }
    let written = 0;
    for (let c = first; c < first + CELLS && written < (frame.jumped || frame.dt === 0 ? CELLS : 5); c++) {
      const slot = ((c % CELLS) + CELLS) % CELLS;
      if (cellOwner[slot] === c) continue;
      cellOwner[slot] = c;
      fillCell(slot, c, anchorZ);
      stones.instanceMatrix.addUpdateRange(slot * PER_CELL * 16, PER_CELL * 16);
      stoneData.addUpdateRange(slot * PER_CELL * 4, PER_CELL * 4);
      written++;
    }
    if (written) {
      stones.instanceMatrix.needsUpdate = true;
      stoneData.needsUpdate = true;
    }
    stones.count = CELLS * PER_CELL;
  }

  return {
    add(data) {
      chunks.set(data.index, { data: { index: data.index, z0: data.z0, ground: data.ground }, mesh: null, z0: data.z0 });
      return build(data);
    },
    remove(index) {
      const record = chunks.get(index);
      if (!record) return;
      if (record.mesh) {
        origin.release(record.mesh);
        scene.remove(record.mesh);
        record.mesh.geometry.dispose();
        record.mesh.dispose?.();
      }
      chunks.delete(index);
    },
    update(frame) {
      const cam = frame.cameraTrue;
      for (const record of chunks.values()) {
        const dz = Math.max(record.z0 - cam.z, cam.z - record.z0 - CHUNK_LEN, 0);
        const dx = Math.abs(cam.x - track.X(record.z0 + 100));
        const dist = Math.hypot(dz, Math.max(0, dx - 12));
        if (record.mesh) {
          record.mesh.castShadow = dist < 170;
          record.mesh.visible = dist < 2300;
        }
      }
      updateStones(frame);
    },
    warmup(on) {
      if (!stones) return;
      if (on) { stones.userData.warmCount = stones.count; stones.count = Math.max(1, stones.count); }
      else stones.count = stones.userData.warmCount ?? 0;
    },
  };
}
