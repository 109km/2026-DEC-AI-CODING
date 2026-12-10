// Town Expedition Contracts (Supply Runs, Stranded Camp Recoveries, Highland Ridge Surveys).
// Grounded 3D timber-and-lantern survey beacons harmonize with the countryside world.
import * as THREE from 'three/webgpu';
import { hashFloat } from '../core/rng.js';

const CONTRACT_HIT_R = 11.5;

function createBeaconGroup(colorHex = 0xf2c15a) {
  const g = new THREE.Group();
  const palletMat = new THREE.MeshStandardMaterial({ color: 0x7d6042, roughness: 0.86, metalness: 0.04 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc2651e, roughness: 0.48, metalness: 0.38 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.78, metalness: 0.06 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0xf4be4a, roughness: 0.55, metalness: 0.20 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.46, metalness: 0.76 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 2.6,
    roughness: 0.20,
  });

  // Unified Tactical Supply Drop Crate + radio beacon antenna + pulsing ground ring
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 1.42), palletMat);
  pallet.position.y = 0.06;
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.82, 1.12), bodyMat);
  crate.position.y = 0.53;
  const tarp = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 1.18), tarpMat);
  tarp.position.y = 1.02;
  const strapX = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 1.16), strapMat);
  strapX.position.y = 0.54;
  const strapZ = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.86, 0.08), strapMat);
  strapZ.position.y = 0.54;
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 1.65, 8), ironMat);
  antenna.position.set(0.32, 1.86, 0);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.14, 12), glowMat);
  lantern.position.set(0, 1.16, 0);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), glowMat);
  tip.position.set(0.32, 2.70, 0);
  g.add(pallet, crate, tarp, strapX, strapZ, antenna, lantern, tip);

  const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.85, 32), new THREE.MeshBasicMaterial({
    color: colorHex, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false,
  }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.09;
  g.add(ring);

  g.userData.lantern = lantern;
  g.userData.ring = ring;
  return g;
}

export function createMissions({ scene, world, consist, progression, onNotify, onChime }) {
  const { terrain, track, layout } = world;

  let activeContract = null;
  let availableContracts = [];
  let lastContractGenZ = -1e9;
  let contractCounter = 1;

  // 3D destination beacon for active contract
  const beacon = createBeaconGroup(0xf2c15a);
  beacon.visible = false;
  scene.add(beacon);

  function safeGround(x, z) {
    return consist?.groundHeightAt ? consist.groundHeightAt(x, z, false, null) : terrain.height(x, z, true);
  }

  function findDryPoint(baseX, baseZ, radius = 30) {
    for (let k = 0; k < 12; k++) {
      const ang = k * 1.15;
      const r = k === 0 ? 0 : (radius * (k / 12));
      const x = baseX + Math.cos(ang) * r;
      const z = baseZ + Math.sin(ang) * r;
      const y = terrain.height(x, z, true);
      const wl = terrain.waterLevelAt(x, z, y);
      if (wl === null || wl - y < 0.25) return { x, y, z };
    }
    return { x: baseX, y: terrain.height(baseX, baseZ, true), z: baseZ };
  }

  /** Build 3 diverse contracts anchored around the player's current region z. */
  function refreshContracts(curZ) {
    layout.ensure(curZ + 2800);
    const nextTownSeg = layout.nextOfType('town', curZ + 220);
    const townPlan = nextTownSeg ? terrain.features(nextTownSeg).plan : null;
    const list = [];

    if (townPlan) {
      const tx = track.X(townPlan.station.zc) + (nextTownSeg.side || 1) * 16;
      const tz = townPlan.station.zc;
      const pt = findDryPoint(tx, tz, 18);
      const distM = Math.max(450, Math.abs(tz - curZ));
      const timeLimit = Math.round(Math.max(75, distM / 13.5 + 35));
      list.push({
        id: `c-del-${nextTownSeg.index}-${contractCounter}`,
        kind: 'delivery',
        title: `Supply Run · ${townPlan.name}`,
        desc: `Deliver medical & camp supplies to ${townPlan.name} before the timer expires.`,
        targetX: pt.x, targetY: pt.y, targetZ: pt.z,
        timeLimit,
        reward: { scrap: 3, ore: 2 },
        badge: 'DELIVERY',
      });
    }

    {
      const mudZ = curZ < 2400 ? 1805 : curZ + 420;
      const mudD = curZ < 2400 ? 82 : (hashFloat(Math.floor(curZ / 400), 17) < 0.5 ? -95 : 95);
      const pt = findDryPoint(track.X(mudZ) + mudD, mudZ, 26);
      list.push({
        id: `c-rec-${Math.floor(mudZ)}-${contractCounter}`,
        kind: 'recovery',
        title: 'Stranded Camp Recovery',
        desc: 'Reach the bogged expedition crate off-road (4L Crawl & Winch E recommended).',
        targetX: pt.x, targetY: pt.y, targetZ: pt.z,
        timeLimit: 130,
        reward: { ore: 3, scrap: 2 },
        badge: 'RECOVERY',
      });
    }

    {
      const ridgeZ = curZ + 620;
      const side = hashFloat(Math.floor(curZ / 350), 29) < 0.5 ? -1 : 1;
      const pt = findDryPoint(track.X(ridgeZ) + side * 145, ridgeZ, 35);
      list.push({
        id: `c-sur-${Math.floor(ridgeZ)}-${contractCounter}`,
        kind: 'survey',
        title: 'Highland Ridge Survey',
        desc: 'Climb the scenic backcountry ridge and log the survey beacon.',
        targetX: pt.x, targetY: pt.y, targetZ: pt.z,
        timeLimit: 150,
        reward: { relic: 2, scrap: 2 },
        badge: 'SURVEY',
      });
    }

    availableContracts = list;
    lastContractGenZ = curZ;
    return list;
  }

  function acceptContract(id) {
    const found = availableContracts.find((c) => c.id === id) ?? availableContracts[0];
    if (!found) return null;
    activeContract = { ...found, remaining: found.timeLimit, started: true };
    contractCounter++;
    onChime?.('contract');
    onNotify?.(`Contract accepted: ${activeContract.title}`, 3.2);
    return activeContract;
  }

  function abandonContract() {
    if (!activeContract) return;
    activeContract = null;
    beacon.visible = false;
    onNotify?.('Contract abandoned', 2.0);
  }

  function update(frame) {
    const dt = frame.dt || 0;
    const v = consist.vehicles[0];
    if (!v) return;
    const vx = v.position.x, vz = v.position.z;
    const originX = frame.originX || 0;
    const originZ = frame.originZ || 0;

    if (Math.abs(vz - lastContractGenZ) > 950 || availableContracts.length === 0) {
      refreshContracts(vz);
    }

    if (activeContract) {
      activeContract.remaining = Math.max(0, activeContract.remaining - dt);
      const bx = activeContract.targetX, bz = activeContract.targetZ;
      const by = safeGround(bx, bz);
      beacon.position.set(bx - originX, by, bz - originZ);
      beacon.visible = Math.hypot(bx - vx, bz - vz) < 850;
      if (beacon.visible) {
        const pulse = 1 + 0.14 * Math.sin((frame.time || 0) * 3.8);
        beacon.userData.ring.scale.setScalar(pulse);
      }
      const dist = Math.hypot(bx - vx, bz - vz);
      if (dist <= CONTRACT_HIT_R) {
        const rew = activeContract.reward;
        const title = activeContract.title;
        progression.recordContractDone(rew);
        const rewText = Object.entries(rew).map(([k, n]) => `+${n} ${k}`).join(' · ');
        activeContract = null;
        beacon.visible = false;
        onChime?.('win');
        onNotify?.(`Contract complete: ${title} (${rewText})`, 4.2);
        refreshContracts(vz);
      } else if (activeContract.remaining <= 0) {
        const title = activeContract.title;
        activeContract = null;
        beacon.visible = false;
        onNotify?.(`Contract expired: ${title} · Open Journal (J) for new contracts`, 3.6);
      }
    } else {
      beacon.visible = false;
    }
  }

  /** Return active contract objective { x, z, title, sub, kind } for HUD & minimap. */
  function getObjective(curX, curZ) {
    if (!activeContract) return null;
    const dist = Math.hypot(activeContract.targetX - curX, activeContract.targetZ - curZ);
    const mins = Math.floor(activeContract.remaining / 60);
    const secs = String(Math.floor(activeContract.remaining % 60)).padStart(2, '0');
    const dTxt = dist < 1000 ? `${Math.round(dist)} m` : `${(dist / 1000).toFixed(1)} km`;
    return {
      kind: 'contract',
      x: activeContract.targetX, z: activeContract.targetZ,
      title: activeContract.title,
      sub: `${dTxt} · ${mins}:${secs} left`,
    };
  }

  return {
    update,
    refreshContracts,
    acceptContract,
    abandonContract,
    getObjective,
    get activeContract() { return activeContract; },
    get availableContracts() { return availableContracts; },
  };
}
