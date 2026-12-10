// The Jeep as geometry and motion only. Supports both full 360° free-roam off-road driving across
// the procedural terrain (4-wheel slope conformation) and seamless road/bridge/tunnel driving.
//
// Vehicle local frame: origin at ground level at the middle of the Jeep's wheelbase,
// +Z forward (direction of travel), +Y up, +X to the left when facing forward.
import * as THREE from 'three/webgpu';
import { clamp } from '../core/math.js';
import { ballastHeightAt } from '../structures/trackway.js';
import { terrainSampler } from '../vegetation/ground.js';
import { CHUNK_LEN, CORRIDOR_HALF_W, WILD_TILE_W, LAYOUT_BEGIN_Z } from '../world/config.js';

export const GAP = 0;
/** Default lateral offset (m) from the road centreline: -X is the right-hand driving lane (+X is left). */
export const LANE_OFFSET = -2.05;
/** Maximum off-road exploration distance (m) on either side of the highway (expanded open valley). */
export const MAX_OFFROAD = 650;
/** Legacy road half-width clearance kept for compatibility. */
export const MAX_LANE = 3.10;

export const WHEEL_RADIUS = 0.43;
export const WHEELBASE = 2.92;
export const TRACK_HALF_W = 0.83;

const JEEP_SPEC = { length: 4.65, pivotFront: 0.865, pivotRear: 3.785 };
export const VEHICLE_SPECS = {
  jeep: JEEP_SPEC,
  loco: JEEP_SPEC, // alias for shared references
};
export const CONSIST = ['jeep'];
/** Vehicle index carrying the interior camera (the Jeep itself). */
export const CAMERA_COACH = 0;

// Key anchor points in the Jeep's local frame (z runs -2.32..+2.33, y = 0 at tire contact patch).
export const JEEP_ANCHORS = {
  headlampLeft: [0.56, 0.96, 2.27],
  headlampRight: [-0.56, 0.96, 2.27],
  tailLeft: [0.82, 0.90, -2.23],
  tailRight: [-0.82, 0.90, -2.23],
  exhaust: [-0.56, 0.36, -2.20],
  engine: [0, 0.85, 1.55],
  cabin: [0, 1.32, -0.05],
  horn: [0, 0.92, 2.05],
  steeringPivot: [0.40, 1.15, 0.44],
};

// Compatibility anchors read by shared modules (structures tunnel lighting, audio, effects).
export const LOCO_ANCHORS = {
  chimney: JEEP_ANCHORS.exhaust,
  safetyValves: JEEP_ANCHORS.engine,
  whistle: JEEP_ANCHORS.horn,
  cylinderCocks: [[-0.83, 0.14, -1.46], [0.83, 0.14, -1.46]],
  headlamp: [0, 0.96, 2.28],
  cabGlow: JEEP_ANCHORS.cabin,
};

// Wheel radii (compatibility constants kept so audio/effects imports resolve cleanly).
export const DRIVER_RADIUS = WHEEL_RADIUS;
export const BOGIE_WHEEL_RADIUS = WHEEL_RADIUS;
export const TENDER_WHEEL_RADIUS = WHEEL_RADIUS;
export const COACH_WHEEL_RADIUS = WHEEL_RADIUS;
export const RAIL_JOINT = 18.3;

// Jeep interior geometry constants shared with interior cameras and dust motes.
export const COACH = {
  halfWidth: 0.84,
  innerHalf: 0.74,
  floorY: 0.48,
  sillY: 1.16,
  headY: 1.72,
  cantrailY: 1.78,
  roofY: 1.88,
  saloonHalfLength: 1.45,
  bodyHalfLength: 2.28,
  windowWidth: 0.78,
  windowCentres: [-1.18, -0.35, 0.35],
  tableHalfDepth: 0.2,
  seatOffsetZ: 0.35,
  seatCentreX: 0.40,
};

export const TRAIN_LENGTH = JEEP_SPEC.length;

export function createConsist(track, terrain = null) {
  const vehicles = CONSIST.map((type, index) => {
    const spec = VEHICLE_SPECS[type];
    return {
      index,
      type,
      front: 0,
      ...spec,
      centre: spec.length / 2,
      position: new THREE.Vector3(),      // true world coordinates (no floating-origin shift)
      quaternion: new THREE.Quaternion(),
      forward: new THREE.Vector3(0, 0, 1),
      right: new THREE.Vector3(1, 0, 0),
      curvature: 0,
      steerAngle: 0,
      heading: 0,
      laneOffset: LANE_OFFSET,
      offroad: false,
      onBridge: false,
      inTunnel: false,
    };
  });

  const a = {}, b = {};
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const rollAxis = new THREE.Vector3(0, 0, 1);
  const pitchAxis = new THREE.Vector3(1, 0, 0);

  const chunkSamplers = new Map(); // chunkIndex -> { z0, sample(d, zl) }
  const wildSamplers = new Map();  // "w:gx,gz" -> { d0, z0, spanD, spanZ, nd, nz, heightsY }

  function addChunk(data) {
    if (!data?.terrain?.position) return;
    chunkSamplers.set(data.index, { z0: data.z0, sample: terrainSampler(data) });
  }
  function removeChunk(index) {
    chunkSamplers.delete(index);
  }
  function addWildTile(data) {
    if (!data?.heightsY) return;
    wildSamplers.set(data.key, {
      d0: data.d0, z0: data.z0, spanD: data.spanD, spanZ: data.spanZ,
      nd: data.nd, nz: data.nz, heightsY: data.heightsY,
    });
  }
  function removeWildTile(key) {
    wildSamplers.delete(key);
  }

  /**
   * Exact Y of the rendered terrain mesh triangle at world (wx, wz) when the corridor chunk or 2D wild tile
   * is resident; falls back to analytic terrain.height() outside loaded tiles.
   */
  function renderedTerrainY(wx, wz) {
    const dRaw = wx - track.X(wz);
    const iz = Math.floor(wz / CHUNK_LEN);
    if (Math.abs(dRaw) <= CORRIDOR_HALF_W && wz >= LAYOUT_BEGIN_Z - 400) {
      const entry = chunkSamplers.get(iz);
      if (entry) {
        const zl = clamp(wz - entry.z0, 0, CHUNK_LEN);
        return entry.sample(dRaw, zl);
      }
    } else {
      const gx = Math.floor(dRaw / WILD_TILE_W);
      const tile = wildSamplers.get(`w:${gx},${iz}`);
      if (tile) {
        const nc = tile.nd + 1;
        const fx = clamp(((dRaw - tile.d0) / tile.spanD) * tile.nd, 0, tile.nd - 1e-4);
        const fz = clamp(((wz - tile.z0) / tile.spanZ) * tile.nz, 0, tile.nz - 1e-4);
        const i = Math.floor(fx), j = Math.floor(fz);
        const u = fx - i, v = fz - j;
        const h = tile.heightsY;
        const at = (r, c) => h[r * nc + c];
        if (u + v <= 1) {
          const a = at(j, i);
          return a + (at(j, i + 1) - a) * u + (at(j + 1, i) - a) * v;
        }
        const q = at(j + 1, i + 1);
        return q + (at(j + 1, i) - q) * (1 - u) + (at(j, i + 1) - q) * (1 - v);
      }
    }
    return terrain.height(wx, wz, true);
  }

  /** Signed perpendicular distance (m) from road centreline (+ left, - right). */
  function roadOffsetAt(wx, wz) {
    const sx = track.slopeX(wz);
    return (wx - track.X(wz)) / Math.hypot(1, sx);
  }

  /**
   * Unified ground elevation at world (wx, wz):
   * - On road/embankment (|d| < 4.95 m, open country): seamlessly blends crowned asphalt and gravel shoulder into terrain.
   * - Off-road: reads the exact drawn terrain mesh triangles (`renderedTerrainY`) so the Jeep NEVER sinks into
   *   or floats above coarser far-valley triangles at ±150..650 m!
   * - At tunnels & bridges: uses refY elevation so front wheels never snap to the mountaintop or valley floor.
   */
  function groundHeightAt(wx, wz, onStructure = false, refY = null) {
    const d = roadOffsetAt(wx, wz);
    const ad = Math.abs(d);
    if (!terrain) return track.Y(wz) + (ad < 4.95 ? ballastHeightAt(d) : 0);
    const line = terrain.lineStateAt(wz);
    // Include a ±3.2 m portal seam buffer so wheels and cliff look-aheads crossing the duplicate
    // terrain-mesh portal row (exact z = span[0] / span[1]) never interpolate the hilltop height (+11 m).
    const nearTunnel = line.tunnel
      || terrain.lineStateAt(wz - 3.2).tunnel
      || terrain.lineStateAt(wz + 3.2).tunnel;
    if (nearTunnel) {
      const roadY = track.Y(wz) + ballastHeightAt(clamp(d, -4.10, 4.10));
      if (onStructure || (ad < 5.4 && (refY === null || refY < track.Y(wz) + 5.5))) return roadY;
      return renderedTerrainY(wx, wz);
    }
    const nearBridge = line.bridge
      || terrain.lineStateAt(wz - 2.6).bridge
      || terrain.lineStateAt(wz + 2.6).bridge;
    if (nearBridge) {
      const roadY = track.Y(wz) + ballastHeightAt(clamp(d, -4.10, 4.10));
      if (onStructure || (ad < 5.0 && (refY === null || Math.abs(refY - track.Y(wz)) < 3.5))) return roadY;
      return renderedTerrainY(wx, wz);
    }
    // On the paved carriageway (|d| < 4.25 m) in open country, the crowned asphalt surface is always
    // the true drivable deck — never allow coarse terrain triangle seams to spike above it.
    if (ad < 4.25 && (refY === null || refY < track.Y(wz) + 4.5)) {
      return track.Y(wz) + ballastHeightAt(d);
    }
    const terrY = renderedTerrainY(wx, wz);
    if (ad < 4.95) {
      const roadY = track.Y(wz) + ballastHeightAt(d);
      return Math.max(terrY, roadY);
    }
    return terrY;
  }

  let smoothPitch = 0;
  let smoothRoll = 0;
  let smoothAccel = 0;
  let smoothPrimed = false;

  /**
   * Place the Jeep.
   * - When `drive` includes world `{ x, z, yaw }`, uses full 360° 4-wheel terrain-conforming placement.
   * - Otherwise falls back to road-following placement at arc length `sFront` (for presets/teleports).
   */
  function update(sFront, time, speed, drive = null) {
    const absSpeed = Math.abs(speed);
    const life = Math.min(1, absSpeed / 14);
    const v = vehicles[0];

    if (drive && drive.x !== undefined && drive.z !== undefined) {
      const wx = drive.x;
      const wz = drive.z;
      const yaw = drive.yaw ?? 0;
      const steer = drive.steer ?? 0;
      const accel = drive.accel ?? 0;
      const dt = drive.dt ?? 0;
      const onStructure = !!(drive.onBridge || drive.inTunnel);

      const fx = Math.sin(yaw), fz = Math.cos(yaw);   // horizontal forward (+Z at yaw=0)
      const lx = Math.cos(yaw), lz = -Math.sin(yaw);  // horizontal left (+X at yaw=0)

      // Sample exact ground height under all four tires using reference height so tunnel portals & bridge abutments stay seamless
      const refY = drive.snap ? null : v.position.y;
      const halfL = WHEELBASE * 0.5;
      const halfW = TRACK_HALF_W;
      const yFL = groundHeightAt(wx + lx * halfW + fx * halfL, wz + lz * halfW + fz * halfL, onStructure, refY);
      const yFR = groundHeightAt(wx - lx * halfW + fx * halfL, wz - lz * halfW + fz * halfL, onStructure, refY);
      const yRL = groundHeightAt(wx + lx * halfW - fx * halfL, wz + lz * halfW - fz * halfL, onStructure, refY);
      const yRR = groundHeightAt(wx - lx * halfW - fx * halfL, wz - lz * halfW - fz * halfL, onStructure, refY);

      const yCenter = (yFL + yFR + yRL + yRR) * 0.25;
      const yFront = (yFL + yFR) * 0.5;
      const yRear = (yRL + yRR) * 0.5;
      const yLeft = (yFL + yRL) * 0.5;
      const yRight = (yFR + yRR) * 0.5;

      // Exact slope angles (clamped gently so extreme micro-bumps stay smooth)
      const targetPitch = drive.floating
        ? (-clamp(speed * 0.0032, -0.025, 0.036) + 0.012 * Math.sin(time * 2.1 + wx * 0.15))
        : Math.atan2(yRear - yFront, WHEELBASE);  // +pitch tilts nose down in local X rotation
      const targetRoll = drive.floating
        ? (-clamp(steer * Math.min(absSpeed, 12) * 0.012, -0.08, 0.08) + 0.020 * Math.sin(time * 1.7 + wz * 0.18))
        : Math.atan2(yLeft - yRight, halfW * 2);   // +roll lifts left side in local Z rotation
      if (!smoothPrimed || dt <= 0 || drive.snap) {
        smoothPitch = targetPitch;
        smoothRoll = targetRoll;
        smoothAccel = 0;
        smoothPrimed = true;
      } else {
        const k = 1 - Math.exp(-dt * (drive.floating ? 6.5 : 14));
        smoothPitch += (targetPitch - smoothPitch) * k;
        smoothRoll += (targetRoll - smoothRoll) * k;
        smoothAccel += (clamp(accel, -14, 12) - smoothAccel) * (1 - Math.exp(-dt * 7));
      }

      // Build horizontal yaw basis, then apply smoothed 4-wheel terrain slope + coil-spring suspension
      z.set(fx, 0, fz);
      x.set(lx, 0, lz);
      y.set(0, 1, 0);
      m.makeBasis(x, y, z);
      v.quaternion.setFromRotationMatrix(m);

      const dRoad = roadOffsetAt(wx, wz);
      v.laneOffset = dRoad;
      v.offroad = !onStructure && Math.abs(dRoad) > 4.25;
      v.onBridge = !!drive.onBridge;
      v.inTunnel = !!drive.inTunnel;
      v.floating = !!drive.floating;
      v.heading = yaw;
      v.steerAngle = clamp(steer, -0.54, 0.54);
      v.curvature = absSpeed > 0.2 ? Math.tan(v.steerAngle) / WHEELBASE : 0;

      // Suspension bounce, cornering body roll, and subtle damped squat/dive (never drops rear tires into the road)
      const rough = v.floating ? 0 : (v.offroad ? 2.2 : 1.0);
      const bounce = v.floating
        ? (0.045 * Math.sin(time * 2.3 + wx * 0.12) + 0.024 * Math.sin(time * 3.7 + wz * 0.14))
        : (life * rough * (0.0045 * Math.sin(time * 7.8) + 0.0026 * Math.sin(time * 14.5)));
      const dynRoll = life * rough * (0.0035 * Math.sin(time * 2.4) + 0.0015 * Math.sin(time * 8.1))
        - (v.floating ? 0 : v.steerAngle * Math.min(absSpeed, 26) * 0.0036);
      const dynPitch = life * rough * (0.0016 * Math.sin(time * 3.7 + 1.1) + 0.001 * Math.sin(time * 11.3))
        - (v.floating ? 0 : smoothAccel * 0.0005);

      q.setFromAxisAngle(pitchAxis, smoothPitch + dynPitch);
      v.quaternion.multiply(q);
      q.setFromAxisAngle(rollAxis, smoothRoll + dynRoll);
      v.quaternion.multiply(q);

      // Compensate center Y for dynamic pitch AND concave hillside/trough clearance under belly & front/rear bumpers
      const yMid = groundHeightAt(wx, wz, onStructure, refY);
      const bumperHalfL = 2.28;
      const yFrontBump = groundHeightAt(wx + fx * bumperHalfL, wz + fz * bumperHalfL, onStructure, refY);
      const yRearBump = groundHeightAt(wx - fx * bumperHalfL, wz - fz * bumperHalfL, onStructure, refY);
      const liftBonus = v.liftY || 0;
      const bumperClear = 0.34 + liftBonus;
      const sinP = Math.sin(smoothPitch + dynPitch);
      // In local frame: +pitch tilts +Z (front) DOWN and -Z (rear) UP, so front world Y = y - sinP*L, rear world Y = y + sinP*L
      const minForFront = yFrontBump - bumperClear + sinP * bumperHalfL;
      const minForRear = yRearBump - bumperClear - sinP * bumperHalfL;
      const minForBelly = yMid - (0.14 + liftBonus * 0.5);
      const pitchLift = Math.abs(dynPitch) * halfL * 0.6;
      let finalY = Math.max(yCenter + pitchLift, minForBelly, minForFront, minForRear);
      if (drive.floating && drive.waterLevel !== null && drive.waterLevel !== undefined) {
        // 6×6 Sherp-style high-flotation tire buoyancy: all 6 oversized tires float half-submerged while keeping the body tub & bed cleanly above the waterline
        const floatY = drive.waterLevel - (v.isMonster ? 0.76 : 0.44) - liftBonus * 0.25;
        finalY = Math.max(finalY, floatY);
      }
      v.position.set(wx, finalY + bounce, wz);
      v.forward.set(0, 0, 1).applyQuaternion(v.quaternion).normalize();
      v.right.set(1, 0, 0).applyQuaternion(v.quaternion).normalize();
      return;
    }

    // Fallback road-following mode (used by capture presets / teleports)
    track.frameAt(sFront - v.front - v.pivotFront, a);
    track.frameAt(sFront - v.front - v.pivotRear, b);
    const t = (v.length / 2 - v.pivotFront) / (v.pivotRear - v.pivotFront);
    const cx = a.x + (b.x - a.x) * t;
    const cy = a.y + (b.y - a.y) * t;
    const cz = a.z + (b.z - a.z) * t;
    z.set(a.x - b.x, a.y - b.y, a.z - b.z).normalize();
    x.crossVectors(up, z).normalize();
    y.crossVectors(z, x);
    v.laneOffset = LANE_OFFSET;
    v.offroad = false;
    v.onBridge = false;
    v.inTunnel = false;
    v.position.set(cx + x.x * LANE_OFFSET, cy, cz + x.z * LANE_OFFSET);
    m.makeBasis(x, y, z);
    v.quaternion.setFromRotationMatrix(m);
    v.forward.copy(z);
    v.right.copy(x);
    v.curvature = (a.curvature + b.curvature) / 2;
    v.steerAngle = clamp(v.curvature * WHEELBASE * 1.45, -0.34, 0.34);
    smoothPrimed = false;
  }

  /** World position of a point given in a vehicle's local frame. */
  function localToWorld(index, lx, ly, lz, out = new THREE.Vector3()) {
    const v = vehicles[index];
    return out.set(lx, ly, lz).applyQuaternion(v.quaternion).add(v.position);
  }

  const f = {};
  /** World position `back` metres behind the front bumper, offset sideways (+x is left / sun side) and up from the road. */
  function pointAlong(sFront, back, lateral, height, out = new THREE.Vector3()) {
    track.frameAt(sFront - back, f);
    return out.set(f.x + f.sx * lateral, f.y + height, f.z + f.sz * lateral);
  }

  return { vehicles, update, addChunk, removeChunk, addWildTile, removeWildTile, localToWorld, pointAlong, groundHeightAt, roadOffsetAt, length: TRAIN_LENGTH, laneOffset: LANE_OFFSET };
}
