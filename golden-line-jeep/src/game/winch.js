// Front-bumper steel expedition winch (E): latches onto the nearest tree trunk, pole, or rock ahead
// (or plants a pull-out ground anchor stake on open steep ridges / bogs), renders a 3D braided steel
// cable with tension catenary & anchor strap ring, and reels the Wrangler through mud & climbs!
import * as THREE from 'three/webgpu';
import { clamp } from '../core/math.js';

const CABLE_SEGS = 14;
const MIN_RELEASE_LEN = 3.5;

export function createWinch({ scene, consist, world, colliders, progression, onNotify, onSound }) {
  let active = false;
  let reeling = false;
  let anchor = null; // { x, y, z, tag, isStake }
  let tension = 0;

  const getWinchRange = () => progression?.capabilities?.winchRange ?? 29;
  const getWinchSpeed = () => progression?.capabilities?.winchSpeed ?? 5.4;

  // Dynamic 3D steel cable line (rendered as a sleek cylindrical tube ribbon via BufferGeometry)
  const positions = new Float32Array((CABLE_SEGS + 1) * 2 * 3);
  const indices = [];
  for (let i = 0; i < CABLE_SEGS; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, b, c, c, b, d);
  }
  const cableGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  cableGeo.setAttribute('position', posAttr);
  cableGeo.setIndex(indices);

  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xd4dbe2,
    roughness: 0.32,
    metalness: 0.88,
    side: THREE.DoubleSide,
  });
  const cableMesh = new THREE.Mesh(cableGeo, cableMat);
  cableMesh.name = 'jeep-winch-cable';
  cableMesh.frustumCulled = false;
  cableMesh.visible = false;
  scene.add(cableMesh);

  // High-visibility expedition tree-saver strap ring + ground anchor stake
  const anchorGroup = new THREE.Group();
  anchorGroup.name = 'jeep-winch-anchor';
  anchorGroup.visible = false;

  const strapMat = new THREE.MeshStandardMaterial({
    color: 0xe68422,
    emissive: 0x6b3204,
    emissiveIntensity: 0.45,
    roughness: 0.55,
    metalness: 0.12,
  });
  const hookMat = new THREE.MeshStandardMaterial({ color: 0xc93b2b, roughness: 0.32, metalness: 0.65 });
  const strapRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 8, 24), strapMat);
  strapRing.rotation.x = Math.PI / 2;
  anchorGroup.add(strapRing);

  const stakeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 1.05, 8), hookMat);
  stakeMesh.position.y = 0.25;
  stakeMesh.rotation.z = 0.24;
  anchorGroup.add(stakeMesh);
  scene.add(anchorGroup);

  const fairleadW = new THREE.Vector3();
  const camSide = new THREE.Vector3();
  const segDir = new THREE.Vector3();
  const toCam = new THREE.Vector3();

  function detach(silent = false) {
    if (!active) return;
    active = false;
    reeling = false;
    anchor = null;
    tension = 0;
    cableMesh.visible = false;
    anchorGroup.visible = false;
    if (!silent) {
      onSound?.(false);
      onNotify?.('Winch released', 1.8);
    }
  }

  function toggle(state) {
    if (active) {
      detach(false);
      return false;
    }
    if (state.onBridge || state.inTunnel) {
      onNotify?.('Winch unavailable on bridges or inside tunnels', 2.2);
      return false;
    }
    const maxRange = getWinchRange();
    const isGrapple = maxRange >= 50;
    const found = colliders.findNearestAnchor(state.x, state.z, state.yaw, 4.5, maxRange);
    if (found) {
      const ay = consist.groundHeightAt(found.x, found.z, false, state.y ?? 0);
      anchor = { x: found.x, y: ay + 0.85, z: found.z, r: Math.max(0.28, found.r || 0.35), tag: found.tag, isStake: false };
      strapRing.scale.setScalar(clamp(anchor.r / 0.42, 0.75, 2.2));
      stakeMesh.visible = false;
      strapRing.visible = true;
      active = true;
      tension = 0.3;
      onSound?.(true);
      onNotify?.(`${isGrapple ? '68m Grapple' : 'Winch'} anchored (${Math.round(found.dist)} m) · Hold W to reel in · E to release`, 3.2);
      return true;
    }
    // Fallback: plant a heavy steel pull-out ground anchor stake ahead on dry/mud/rock ground
    const stakeDist = isGrapple ? 30 : 16.5;
    const fx = Math.sin(state.yaw), fz = Math.cos(state.yaw);
    const sx = state.x + fx * stakeDist;
    const sz = state.z + fz * stakeDist;
    const sy = consist.groundHeightAt(sx, sz, false, state.y ?? 0);
    const wl = world.terrain.waterLevelAt(sx, sz, sy);
    if (wl !== null && wl - sy > 0.65) {
      onNotify?.('No winch anchor ahead (deep water)', 2.2);
      return false;
    }
    anchor = { x: sx, y: sy + 0.42, z: sz, r: 0.22, tag: 'ground-anchor', isStake: true };
    strapRing.scale.setScalar(0.55);
    strapRing.visible = true;
    stakeMesh.visible = true;
    active = true;
    tension = 0.3;
    onSound?.(true);
    onNotify?.(`${isGrapple ? 'Grapple stake' : 'Ground anchor'} planted (${Math.round(stakeDist)} m) · Hold W to reel in · E to release`, 3.2);
    return true;
  }

  /**
   * Apply winch pulling assistance during manual physics step.
   * Returns { pulling, dx, dz, dist } so main.js can assist speed & alignment cleanly.
   */
  function applyPull(state, throttle, dt) {
    if (!active || !anchor) { reeling = false; return { pulling: false, dist: 0 }; }
    const dx = anchor.x - state.x;
    const dz = anchor.z - state.z;
    const dist = Math.hypot(dx, dz);
    const maxCableLen = getWinchRange() + 6;
    if (dist > maxCableLen) {
      detach(true);
      onNotify?.('Winch cable limit reached · Detached', 2.2);
      return { pulling: false, dist: 0 };
    }
    if (dist < MIN_RELEASE_LEN) {
      detach(false);
      return { pulling: false, dist: 0 };
    }
    reeling = throttle > 0.05;
    const targetTension = reeling ? 1.0 : 0.25;
    tension += (targetTension - tension) * (1 - Math.exp(-dt * 10));

    if (reeling) {
      // Gently align nose toward the anchor and apply steady high-torque winch pull (5.4 m/s standard, 10.6 m/s Grapple!)
      const targetYaw = Math.atan2(dx, dz);
      let dYaw = targetYaw - state.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      state.yaw += clamp(dYaw, -1.9 * dt, 1.9 * dt);
      const pullTarget = getWinchSpeed();
      if (state.speed < pullTarget) {
        state.speed = Math.min(pullTarget, state.speed + (pullTarget * 1.9) * dt);
      }
    }
    return { pulling: reeling, dist };
  }

  function updateVisual(frame) {
    if (!active || !anchor) {
      cableMesh.visible = false;
      anchorGroup.visible = false;
      return;
    }
    const v = consist.vehicles[0];
    const originX = frame.originX || 0;
    const originZ = frame.originZ || 0;
    consist.localToWorld(0, 0, 0.72 + (v.liftY || 0), 2.34, fairleadW);
    const ax = anchor.x - originX, ay = anchor.y, az = anchor.z - originZ;
    const fx = fairleadW.x - originX, fy = fairleadW.y, fz = fairleadW.z - originZ;

    anchorGroup.position.set(ax, ay, az);
    anchorGroup.visible = true;

    const span = Math.hypot(ax - fx, ay - fy, az - fz);
    const sag = (1 - tension) * Math.min(1.15, span * 0.055);
    const halfW = 0.022;
    const camPos = frame.camera.position;

    segDir.set(ax - fx, ay - fy, az - fz).normalize();
    for (let i = 0; i <= CABLE_SEGS; i++) {
      const t = i / CABLE_SEGS;
      const px = fx + (ax - fx) * t;
      const py = fy + (ay - fy) * t - 4 * t * (1 - t) * sag;
      const pz = fz + (az - fz) * t;
      toCam.set(camPos.x - px, camPos.y - py, camPos.z - pz).normalize();
      camSide.crossVectors(segDir, toCam).normalize().multiplyScalar(halfW);
      const o = i * 6;
      positions[o]     = px - camSide.x;
      positions[o + 1] = py - camSide.y;
      positions[o + 2] = pz - camSide.z;
      positions[o + 3] = px + camSide.x;
      positions[o + 4] = py + camSide.y;
      positions[o + 5] = pz + camSide.z;
    }
    posAttr.needsUpdate = true;
    cableMesh.visible = true;
  }

  return {
    toggle,
    detach,
    applyPull,
    updateVisual,
    get active() { return active; },
    get reeling() { return reeling; },
    get anchor() { return anchor; },
  };
}
