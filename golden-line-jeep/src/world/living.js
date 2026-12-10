// Living Countryside World:
// 1) Ambient oncoming vintage countryside traffic on the opposing lane (with headlights at dusk/night & polite yielding)
// 2) Grazing meadow deer near forest edges that bound gracefully away when approached or honked at (K)
// 3) Discoverable lakeside expedition campsites with A-frame tents, stone fire rings & flickering warm campfires
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ballastHeightAt } from '../structures/trackway.js';
import { hashFloat } from '../core/rng.js';
import { clamp } from '../core/math.js';
import { CAR_CATALOG, buildTrafficVehicle } from './traffic-cars.js';

const TRAFFIC_COUNT = CAR_CATALOG.length; // 12 distinct vehicle archetypes in circulation
const DEER_COUNT = 6;

const rbox = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w * 0.4, h * 0.4, d * 0.4));

/** Graceful low-poly meadow deer with animated legs & head. */
function buildDeer(hasAntlers = true) {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x8a613c, roughness: 0.86, metalness: 0.02 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xcab698, roughness: 0.90 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xd8cdb4, roughness: 0.72 });

  const body = new THREE.Mesh(rbox(0.42, 0.44, 1.08, 0.14), coatMat);
  body.position.set(0, 0.92, 0);
  body.castShadow = true;
  g.add(body);

  const tail = new THREE.Mesh(rbox(0.12, 0.16, 0.14, 0.05), bellyMat);
  tail.position.set(0, 1.02, -0.56);
  g.add(tail);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 1.04, 0.44);
  const neck = new THREE.Mesh(rbox(0.18, 0.52, 0.22, 0.06), coatMat);
  neck.position.set(0, 0.22, 0.08);
  neck.rotation.x = 0.28;
  neckPivot.add(neck);

  const head = new THREE.Mesh(rbox(0.18, 0.18, 0.34, 0.06), coatMat);
  head.position.set(0, 0.48, 0.22);
  neckPivot.add(head);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(rbox(0.06, 0.14, 0.06, 0.02), coatMat);
    ear.position.set(s * 0.10, 0.58, 0.10);
    ear.rotation.z = -s * 0.45;
    neckPivot.add(ear);
    if (hasAntlers) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.36, 5), antlerMat);
      ant.position.set(s * 0.09, 0.72, 0.12);
      ant.rotation.z = -s * 0.38;
      neckPivot.add(ant);
    }
  }
  g.add(neckPivot);

  const legs = [];
  const legGeo = new THREE.CylinderGeometry(0.045, 0.032, 0.76, 6);
  legGeo.translate(0, -0.38, 0);
  for (const [lx, lz] of [[-0.14, 0.36], [0.14, 0.36], [-0.14, -0.36], [0.14, -0.36]]) {
    const leg = new THREE.Mesh(legGeo, coatMat);
    leg.position.set(lx, 0.76, lz);
    g.add(leg);
    legs.push(leg);
  }

  g.userData = { neckPivot, legs };
  return g;
}

/** Cozy lakeside expedition campsite with canvas A-frame tent, timber logs & flickering campfire. */
function buildCampsite() {
  const g = new THREE.Group();
  const canvasMat = new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: 0.90, side: THREE.DoubleSide });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5d422a, roughness: 0.88 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6f6a62, roughness: 0.92 });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff9a34, emissive: 0xff6d14, emissiveIntensity: 3.4, roughness: 0.25,
  });

  // A-frame canvas tent
  const tentGeo = new THREE.ConeGeometry(1.75, 1.95, 4);
  tentGeo.rotateY(Math.PI / 4);
  const tent = new THREE.Mesh(tentGeo, canvasMat);
  tent.scale.set(1.0, 1.0, 1.35);
  tent.position.set(-2.4, 0.96, -0.6);
  tent.castShadow = true;
  g.add(tent);

  // Stone fire ring + crossed firewood logs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
    st.position.set(Math.cos(a) * 0.56, 0.10, Math.sin(a) * 0.56);
    g.add(st);
  }
  for (const rot of [0.3, 1.4, 2.5]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 6), woodMat);
    log.rotation.set(Math.PI / 2 - 0.15, rot, 0);
    log.position.set(0, 0.14, 0);
    g.add(log);
  }
  // Log bench
  const bench = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 1.9, 8), woodMat);
  bench.rotation.z = Math.PI / 2;
  bench.position.set(0.2, 0.20, 1.65);
  g.add(bench);

  // Flickering flame core (warm local light is driven by the permanent pooled campfireLight so WebGPU never recompiles shaders!)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 6), flameMat);
  flame.position.set(0, 0.42, 0);
  g.add(flame);

  g.userData = { flame };
  return g;
}

export function createLivingWorld({ scene, world, consist, campfireLight = null, onNotify }) {
  const { track, terrain, layout } = world;

  // ---- 1. Oncoming Diverse Countryside Traffic (12 distinct vehicle archetypes & curated paint palettes) ----
  const traffic = [];
  for (let i = 0; i < TRAFFIC_COUNT; i++) {
    const colorIdx = 0;
    const mesh = buildTrafficVehicle(i, colorIdx);
    mesh.rotation.order = 'YXZ';
    scene.add(mesh);
    const spec = mesh.userData.spec;
    const [spMin, spMax] = spec.speedRange;
    const baseSpeed = spMin + hashFloat(i + 17, 41) * (spMax - spMin);
    traffic.push({
      mesh,
      typeIdx: i,
      colorIdx,
      z: 1850 + i * 135,
      baseSpeed, // m/s oncoming (-Z)
      speed: baseSpeed,
      laneOffset: 2.05, // opposing lane (+X side of wide highway; player drives on -2.05)
      wheelRot: 0,
      wheelRadius: spec.wheelRadius,
      halfW: spec.halfW,
      halfL: spec.halfL,
    });
  }

  /** Rotate a recycled car's paint color in-place (zero allocation / zero GPU recompile). */
  function cycleCarPaint(car) {
    const spec = CAR_CATALOG[car.typeIdx];
    car.colorIdx = (car.colorIdx + 1) % spec.palettes.length;
    const nextHex = spec.palettes[car.colorIdx];
    if (car.mesh.userData.bodyMat) car.mesh.userData.bodyMat.color.setHex(nextHex);
    car.mesh.userData.colorHex = nextHex;
  }

  // ---- 2. Meadow Deer ----
  const deerList = [];
  for (let i = 0; i < DEER_COUNT; i++) {
    const mesh = buildDeer(i % 2 === 0);
    scene.add(mesh);
    deerList.push({
      mesh,
      x: 0, y: 0, z: -1e6,
      yaw: 0,
      fleeing: false,
      fleeTimer: 0,
      fleeDirX: 1, fleeDirZ: 0,
      phase: i * 1.37,
    });
  }

  function respawnDeer(d, idx, aroundX, aroundZ) {
    const seed = idx + Math.floor(aroundX / 160) * 31 + Math.floor(aroundZ / 160) * 13;
    const ang = hashFloat(seed, 7) * Math.PI * 2;
    const dist = 48 + hashFloat(seed, 19) * 145;
    const x = aroundX + Math.cos(ang) * dist;
    const z = aroundZ + Math.sin(ang) * dist;
    if (Math.abs(x - track.X(z)) < 14) return;
    const y = terrain.height(x, z, true);
    const wl = terrain.waterLevelAt(x, z, y);
    if (wl !== null && wl - y > 0.15) return; // keep deer on dry ground!
    d.x = x; d.y = y; d.z = z;
    d.yaw = hashFloat(idx, 31) * Math.PI * 2;
    d.fleeing = false;
    d.fleeTimer = 0;
  }

  // ---- 3. Lakeside Campsites (one per nearby lake segment!) ----
  const camps = new Map(); // segIndex -> { mesh, x, y, z, discovered }

  function syncCampsites(curX, curZ, originX, originZ, time, lamps) {
    for (const seg of layout.inRange(curZ - 650, curZ + 750)) {
      if (seg.type !== 'lake') continue;
      if (camps.has(seg.index)) continue;
      const f = terrain.features(seg);
      // Place campsite on the scenic road-facing dry shore of the lake (q ≈ 1.12)
      const campZ = f.cz - f.rz * 0.25;
      const dirToRoad = f.side > 0 ? -1 : 1;
      const campX = f.cx + dirToRoad * f.rx * 1.16;
      const campY = terrain.height(campX, campZ, true);
      const mesh = buildCampsite();
      mesh.rotation.y = dirToRoad > 0 ? -Math.PI * 0.35 : Math.PI * 0.35;
      scene.add(mesh);
      camps.set(seg.index, { mesh, x: campX, y: campY, z: campZ, discovered: false });
    }

    let bestCampDist = 180;
    let bestCampLight = null;
    for (const [segIdx, c] of camps.entries()) {
      if (Math.abs(c.z - curZ) > 950) {
        scene.remove(c.mesh);
        camps.delete(segIdx);
        continue;
      }
      const gy = consist?.groundHeightAt ? consist.groundHeightAt(c.x, c.z, false, c.y) : c.y;
      c.mesh.position.set(c.x - originX, gy, c.z - originZ);
      const flick = 0.82 + 0.18 * Math.sin(time * 11.4 + segIdx) + 0.10 * Math.cos(time * 19.3);
      c.mesh.userData.flame.scale.set(0.9 + 0.12 * flick, 0.85 + 0.32 * flick, 0.9 + 0.12 * flick);

      const dCamp = Math.hypot(c.x - curX, c.z - curZ);
      if (dCamp < bestCampDist) {
        bestCampDist = dCamp;
        bestCampLight = { x: c.x - originX, y: gy + 0.9, z: c.z - originZ, intensity: (0.35 + lamps * 1.65) * 14 * flick };
      }

      if (!c.discovered && dCamp < 14) {
        c.discovered = true;
        onNotify?.('Lakeside Campfire discovered · Warm rest along the shore', 3.4);
      }
    }
    if (campfireLight) {
      if (bestCampLight) {
        campfireLight.position.set(bestCampLight.x, bestCampLight.y, bestCampLight.z);
        campfireLight.intensity = bestCampLight.intensity;
      } else {
        campfireLight.intensity = 0;
      }
    }
  }

  /** Honk the Jeep horn: startles any nearby grazing deer into bounding away! */
  function onHorn(jx, jz) {
    let startled = 0;
    for (const d of deerList) {
      const dx = d.x - jx, dz = d.z - jz;
      const dist = Math.hypot(dx, dz);
      if (dist < 68 && dist > 1) {
        d.fleeing = true;
        d.fleeTimer = 5.5;
        d.fleeDirX = dx / dist;
        d.fleeDirZ = dz / dist;
        startled++;
      }
    }
    return startled;
  }

  function update(frame) {
    const dt = frame.dt || 0;
    const t = frame.time || 0;
    const v = consist.vehicles[0];
    if (!v) return;
    const jx = v.position.x, jz = v.position.z;
    const originX = frame.originX || 0;
    const originZ = frame.originZ || 0;
    const lamps = frame.params?.lamps ?? 0;

    // 1. Update oncoming highway traffic (only active near the Golden Line highway!)
    const nearHighway = Math.abs(jx - track.X(jz)) < 780 && jz > -1800;
    for (let i = 0; i < traffic.length; i++) {
      const car = traffic[i];
      car.mesh.visible = nearHighway;
      if (!nearHighway) continue;
      // Recycle smoothly ahead of the furthest active car (never clamping/stacking at z=140!)
      if (car.z <= 165 || car.z < jz - 360 || car.z > jz + 1850) {
        let maxOtherZ = jz + 260;
        for (let j = 0; j < traffic.length; j++) {
          if (j !== i && traffic[j].z > maxOtherZ) maxOtherZ = traffic[j].z;
        }
        car.z = maxOtherZ + 110 + Math.random() * 55;
        car.speed = car.baseSpeed;
        cycleCarPaint(car);
      }

      // Polite yielding to player Wrangler / 6x6 / Monster Truck ONLY when actually encroaching into the opposing lane.
      // Compare in road-relative perpendicular coordinates (curve-safe!) and check elevation (bridge/tunnel-safe!).
      const aheadZ = car.z - jz;
      const playerLane = consist.roadOffsetAt(jx, jz);
      const roadYaw = Math.atan2(track.slopeX(jz), 1);
      const relYaw = (v.heading ?? 0) - roadYaw;
      const bodyHalfW = v.isMonster ? 1.50 : 1.02;
      const playerLatHalf = Math.abs(Math.cos(relYaw)) * bodyHalfW + Math.abs(Math.sin(relYaw)) * 2.25;
      const laneGap = Math.abs(car.laneOffset - playerLane);
      const sameLevel = Math.abs((car.wy ?? track.Y(car.z)) - v.position.y) < 3.5;
      const blockedByPlayer = sameLevel
        && aheadZ > (car.halfL + 1.8) && aheadZ < (car.halfL + 24)
        && laneGap < (car.halfW + playerLatHalf + 0.28);

      // Convoy spacing: detect nearest traffic car ahead (-Z) so vehicles never overlap or Z-fight
      let targetSpd = blockedByPlayer ? 0 : car.baseSpeed;
      let braking = blockedByPlayer;
      let hardMinZ = 150;
      for (let j = 0; j < traffic.length; j++) {
        if (j === i) continue;
        const other = traffic[j];
        if (other.z >= car.z) continue;
        const gap = (car.z - car.halfL) - (other.z + other.halfL);
        if (gap < 28) {
          const safeFollow = other.z + other.halfL + car.halfL + 3.2;
          if (safeFollow > hardMinZ) hardMinZ = safeFollow;
          if (gap < 6.0) {
            targetSpd = 0;
            braking = true;
          } else {
            const blend = clamp((gap - 6.0) / 22.0, 0, 1);
            const followSpd = Math.min(car.baseSpeed, other.speed * (0.4 + 0.6 * blend));
            if (followSpd < targetSpd) {
              targetSpd = followSpd;
              if (followSpd < car.speed - 1.5) braking = true;
            }
          }
        }
      }

      car.speed += (targetSpd - car.speed) * (1 - Math.exp(-dt * (braking ? 7.5 : 2.6)));
      if (car.speed < 0.05 && targetSpd === 0) car.speed = 0;
      car.z = Math.max(hardMinZ, car.z - car.speed * dt);

      const nRoadX = track.X(car.z);
      const nSx = track.slopeX(car.z);
      const wx = nRoadX + car.laneOffset * Math.hypot(1, nSx);
      const wy = track.Y(car.z) + ballastHeightAt(car.laneOffset);
      const sy = (track.Y(car.z - 2.5) - track.Y(car.z + 2.5)) / 5.0; // slope facing -Z
      car.wx = wx;
      car.wy = wy;
      car.yaw = Math.atan2(-nSx, -1);

      car.mesh.position.set(wx - originX, wy, car.z - originZ);
      car.mesh.rotation.set(-Math.atan(sy), car.yaw, 0);
      // Only render detailed traffic cars within 420 m of the player (saves ~350+ distant meshes per frame!)
      const visibleDist = Math.abs(car.z - jz) < 420;
      car.mesh.visible = visibleDist;
      if (visibleDist) {
        car.wheelRot = (car.wheelRot + (car.speed * dt) / (car.wheelRadius || 0.35)) % (Math.PI * 2);
        for (const w of car.mesh.userData.wheels) w.rotation.x = car.wheelRot;
        car.mesh.userData.headMat.emissiveIntensity = 0.28 + lamps * 3.0;
        car.mesh.userData.tailMat.emissiveIntensity = (braking ? 2.6 : 0.45) + lamps * 1.5;
      }
    }

    // 2. Update meadow & wilderness deer (follows the Jeep anywhere in 2D!)
    for (let i = 0; i < deerList.length; i++) {
      const d = deerList[i];
      if (Math.hypot(d.x - jx, d.z - jz) > 290) {
        respawnDeer(d, i, jx, jz);
      }
      const dx = d.x - jx, dz = d.z - jz;
      const dist = Math.hypot(dx, dz);
      if (!d.fleeing && dist < 24 && dist > 0.5) {
        d.fleeing = true;
        d.fleeTimer = 4.5;
        d.fleeDirX = dx / dist;
        d.fleeDirZ = dz / dist;
      }
      if (d.fleeing) {
        d.fleeTimer -= dt;
        const runSpd = 7.2;
        const nx = d.x + d.fleeDirX * runSpd * dt;
        const nz = d.z + d.fleeDirZ * runSpd * dt;
        const ny = terrain.height(nx, nz, true);
        const wl = terrain.waterLevelAt(nx, nz, ny);
        if (wl === null || wl - ny < 0.25) {
          d.x = nx; d.z = nz; d.y = ny;
        }
        d.yaw = Math.atan2(d.fleeDirX, d.fleeDirZ);
        const gallop = Math.sin(t * 14 + d.phase);
        const legs = d.mesh.userData.legs;
        legs[0].rotation.x = gallop * 0.65;
        legs[1].rotation.x = gallop * 0.58;
        legs[2].rotation.x = -gallop * 0.65;
        legs[3].rotation.x = -gallop * 0.58;
        d.mesh.userData.neckPivot.rotation.x = -0.18;
        d.mesh.position.set(d.x - originX, d.y + Math.abs(gallop) * 0.22, d.z - originZ);
        if (d.fleeTimer <= 0) d.fleeing = false;
      } else {
        // Peaceful grazing bob
        const graze = Math.sin(t * 1.1 + d.phase);
        d.mesh.userData.neckPivot.rotation.x = clamp(0.65 + graze * 0.28, 0.2, 0.95);
        for (const leg of d.mesh.userData.legs) leg.rotation.x *= 0.85;
        d.mesh.position.set(d.x - originX, d.y, d.z - originZ);
      }
      d.mesh.rotation.y = d.yaw;
    }

    // 3. Update lakeside campsites & flickering campfires
    syncCampsites(jx, jz, originX, originZ, t, lamps);
  }

  /** Resolve player Wrangler / Monster Truck footprint against oncoming highway traffic cars. */
  function resolveTraffic(x, z, yaw, fp = { halfW: 0.96, halfLFront: 2.34, halfLRear: 2.36 }) {
    let px = x, pz = z, hit = false, totalNx = 0, totalNz = 0;
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const lxAxis = Math.cos(yaw), lzAxis = -Math.sin(yaw);
    const rCenter = fp.halfW;
    const fZ = Math.max(0.5, fp.halfLFront - rCenter * 0.75);
    const rZ = Math.max(0.5, fp.halfLRear - rCenter * 0.75);
    const probes = [
      [0, fZ, rCenter * 0.88],
      [0, 0, rCenter],
      [0, -rZ, rCenter * 0.88],
    ];
    for (const car of traffic) {
      if (car.wx === undefined) continue;
      if (Math.abs(car.z - pz) > 12 || Math.abs(car.wx - px) > 12) continue;
      const cos = Math.cos(car.yaw || 0), sin = Math.sin(car.yaw || 0);
      const hx = car.halfW || 0.94, hz = car.halfL || 2.25;
      for (const [plx, plz, pr] of probes) {
        const sx = px + fx * plz + lxAxis * plx;
        const sz = pz + fz * plz + lzAxis * plx;
        const dx = sx - car.wx, dz = sz - car.z;
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        const clx = Math.max(-hx, Math.min(hx, lx));
        const clz = Math.max(-hz, Math.min(hz, lz));
        const dlx = lx - clx, dlz = lz - clz;
        const d2 = dlx * dlx + dlz * dlz;
        if (d2 >= pr * pr) continue;
        let nlx, nlz, pen;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          nlx = dlx / d; nlz = dlz / d;
          pen = pr - d;
        } else {
          const ox = hx - Math.abs(lx), oz = hz - Math.abs(lz);
          if (ox < oz) { nlx = lx >= 0 ? 1 : -1; nlz = 0; pen = ox + pr; }
          else { nlx = 0; nlz = lz >= 0 ? 1 : -1; pen = oz + pr; }
        }
        const nx = nlx * cos + nlz * sin;
        const nz = -nlx * sin + nlz * cos;
        px += nx * pen;
        pz += nz * pen;
        totalNx += nx; totalNz += nz;
        hit = true;
        car.speed = 0;
      }
    }
    if (hit) {
      const l = Math.hypot(totalNx, totalNz) || 1;
      totalNx /= l; totalNz /= l;
    }
    return { x: px, z: pz, hit, nx: totalNx, nz: totalNz };
  }

  return {
    update,
    onHorn,
    resolveTraffic,
    traffic,
  };
}
