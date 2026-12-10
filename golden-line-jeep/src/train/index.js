// The Jeep Wrangler JL Rubicon: builds the sculpted 3D off-roader, animated driver, spinning &
// steering wheels, steering wheel, reflective automotive glass, headlights, tail lights, and contact shadow.
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { JEEP_ANCHORS, WHEEL_RADIUS, LANE_OFFSET } from './consist.js';
import { GROUND_COLS, GROUND_CENTER_COL, GROUND_ROWS } from '../world/config.js';
import { createTrainTextures } from './textures.js';
import { createJeepTextures } from './jeep-textures.js';
import { createMaterials } from './materials.js';
import { buildJeep } from './jeep.js';
import { buildDriver, DRIVER_HEAD_PIVOT, DRIVER_TORSO_PIVOT } from './driver.js';
import { createContactShadow } from './ground.js';
import { smoothstep, clamp } from '../core/math.js';

export async function create(ctx) {
  const { scene, consist, world } = ctx;
  const { terrain, track } = world;
  const jeepTextures = createJeepTextures();
  const textures = { ...createTrainTextures(), ...jeepTextures };
  const materials = createMaterials(ctx, textures);

  const state = { lamps: 0, skyOpen: 1, horizon: -1, seed: 0, nameRow: 0 };
  const tailState = { lamps: 0.45, skyOpen: 1, horizon: -1 };

  const root = new THREE.Group();
  root.name = 'jeep-root';
  scene.add(root);

  // Body / cabin / accessories mount group that rises cleanly with Suspension Lift & larger tires!
  const bodyLift = new THREE.Group();
  bodyLift.name = 'jeep-body-lift';
  root.add(bodyLift);

  const jeep = buildJeep(jeepTextures);
  const { wheelRadius, trackHalfW, frontAxleZ, rearAxleZ, sparePos, steeringPivot } = jeep.constants;

  function addMesh(parent, geometry, material, { cast = true, receive = true, name = '', order = -3, userData = state } = {}) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    mesh.renderOrder = order;
    mesh.userData = userData;
    parent.add(mesh);
    return mesh;
  }

  // Sculpted Jeep body, interior, bumpers, axles & hardtop (with clean automotive clearcoat & decals)
  addMesh(bodyLift, jeep.body, materials.jeepPaint, { name: 'jeep-body' });

  // Headlight, fog & amber DRL lenses
  addMesh(bodyLift, jeep.headLenses, materials.lens, { name: 'jeep-head-lenses', cast: false, receive: false });

  // Red LED tail lamps & 3rd brake light (always softly lit)
  addMesh(bodyLift, jeep.tailLenses, materials.lens, { name: 'jeep-tail-lenses', cast: false, receive: false, userData: tailState });

  // Reflective tinted automotive windows
  addMesh(bodyLift, jeep.glass, materials.jeepGlass, { name: 'jeep-glass', cast: false, receive: false, order: 2 });

  // Rear tailgate full-size spare tire (beadlock face pointing toward -Z)
  const spare = addMesh(bodyLift, jeep.wheel, materials.jeepPaint, { name: 'jeep-spare-wheel' });
  spare.position.set(...sparePos);
  spare.rotation.y = Math.PI / 2;

  // 4 animated wheels: front 2 sit inside steering pivot groups so they turn smoothly into road bends
  const spinningWheels = [];
  const wheelRecords = [];
  const frontSteerPivots = [];
  for (const [isFront, z] of [[true, frontAxleZ], [false, rearAxleZ]]) {
    for (const side of [1, -1]) {
      const pivot = new THREE.Group();
      pivot.position.set(side * trackHalfW, wheelRadius, z);
      root.add(pivot);
      if (isFront) frontSteerPivots.push(pivot);

      const spinGroup = new THREE.Group();
      const wheelMesh = addMesh(spinGroup, jeep.wheel, materials.jeepPaint, {
        name: `jeep-wheel-${isFront ? 'front' : 'rear'}-${side > 0 ? 'left' : 'right'}`,
      });
      if (side < 0) wheelMesh.rotation.y = Math.PI;
      pivot.add(spinGroup);
      spinningWheels.push(spinGroup);
      wheelRecords.push({ pivot, spinGroup, wheelMesh, monsterWheel: null, side, z });
    }
  }

  // ---- Live 3D Expedition Upgrade Hardware (all 5 Garage tracks: Tires, Coilovers, Powertrain, Snorkel, Lightbar & Scanner) ----
  const rbox = (w, h, d, r = 0.012, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w * 0.42, h * 0.42, d * 0.42));
  const bump = jeepTextures.grainNormal;
  const matTrimBlack = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.66, metalness: 0.22, normalMap: bump, normalScale: new THREE.Vector2(0.28, 0.28) });
  const matBodyOlive = new THREE.MeshPhysicalMaterial({ color: 0x2d4a35, roughness: 0.36, metalness: 0.22, clearcoat: 0.45, clearcoatRoughness: 0.16, normalMap: bump, normalScale: new THREE.Vector2(0.06, 0.06) });
  const matSteel = new THREE.MeshStandardMaterial({ color: 0xa4acb4, roughness: 0.30, metalness: 0.88, normalMap: bump, normalScale: new THREE.Vector2(0.08, 0.08) });
  const matDarkSteel = new THREE.MeshStandardMaterial({ color: 0x363a40, roughness: 0.46, metalness: 0.72, normalMap: bump, normalScale: new THREE.Vector2(0.18, 0.18) });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xcca052, roughness: 0.26, metalness: 0.86, normalMap: bump, normalScale: new THREE.Vector2(0.08, 0.08) });
  const matTitanium = new THREE.MeshStandardMaterial({ color: 0xb89668, roughness: 0.22, metalness: 0.92 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.14, metalness: 0.94 });
  const matCoilRed = new THREE.MeshStandardMaterial({ color: 0xb62b22, roughness: 0.30, metalness: 0.36 });
  const matCoilGold = new THREE.MeshStandardMaterial({ color: 0xd9aa4e, roughness: 0.26, metalness: 0.80 });
  const matCycloneGlass = new THREE.MeshPhysicalMaterial({ color: 0xd8eaf4, roughness: 0.10, metalness: 0.05, clearcoat: 0.9, transparent: true, opacity: 0.46 });
  const matVaneOrange = new THREE.MeshStandardMaterial({ color: 0xd95a22, roughness: 0.40, metalness: 0.18 });
  const matLedOff = new THREE.MeshStandardMaterial({ color: 0xd8e0e6, roughness: 0.18, metalness: 0.44 });
  const matLedOn = new THREE.MeshStandardMaterial({ color: 0xfff8e6, emissive: 0xffe4aa, emissiveIntensity: 3.0, roughness: 0.12 });
  const matAmberOff = new THREE.MeshStandardMaterial({ color: 0xb87624, roughness: 0.22, metalness: 0.24 });
  const matAmberOn = new THREE.MeshStandardMaterial({ color: 0xffb84a, emissive: 0xff9822, emissiveIntensity: 2.2, roughness: 0.14 });
  const matClearLens = new THREE.MeshPhysicalMaterial({ color: 0xeaf2f8, roughness: 0.06, metalness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.30 });

  function prepShadows(grp) {
    grp.traverse((o) => {
      if (o.isMesh && !o.material?.transparent) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return grp;
  }

  // 0. Tire Upgrade Beadlock Armor & Billet Hub Kits (mounted directly onto all 4 rolling wheels + rear spare!)
  const wheelUpgradeRings = [];
  const wheelUpgradeHubs = [];
  const wheelArmorGeo = new THREE.TorusGeometry(0.234, 0.017, 8, 28);
  const wheelBoltGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6);
  const wheelHubGeo = new THREE.CylinderGeometry(0.044, 0.048, 0.036, 16);
  function attachWheelKit(parentWheel) {
    const kit = new THREE.Group();
    const ring = new THREE.Mesh(wheelArmorGeo, matDarkSteel);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(0.120, 0, 0);
    kit.add(ring);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const b = new THREE.Mesh(wheelBoltGeo, matChrome);
      b.rotation.z = Math.PI / 2;
      b.position.set(0.132, Math.cos(a) * 0.234, Math.sin(a) * 0.234);
      kit.add(b);
    }
    const hub = new THREE.Mesh(wheelHubGeo, matCoilRed);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(0.095, 0, 0);
    hub.visible = false;
    kit.add(hub);
    kit.visible = false;
    parentWheel.add(kit);
    wheelUpgradeRings.push({ kit, ring });
    wheelUpgradeHubs.push(hub);
  }
  for (const r of wheelRecords) attachWheelKit(r.wheelMesh);
  attachWheelKit(spare);

  // 1. Fox / King-style Threaded Expedition Coilovers, Piggyback Bypass Reservoirs, Long-Arms & Portal Gearboxes (Lift Lv 1..3)
  const liftCoils = new THREE.Group();
  liftCoils.name = 'jeep-lift-coils';
  liftCoils.visible = false;
  const helixPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * 6.5 * Math.PI * 2;
    helixPts.push(new THREE.Vector3(Math.cos(a) * 0.062, (t - 0.5) * 0.34, Math.sin(a) * 0.062));
  }
  const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 60, 0.0115, 8, false);
  const perchGeo = new THREE.CylinderGeometry(0.072, 0.066, 0.022, 16);
  const collarGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.024, 14);
  const shockBodyGeo = new THREE.CylinderGeometry(0.027, 0.027, 0.22, 14);
  const shockRodGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.24, 10);
  const resGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.175, 12);
  const resFinGeo = new THREE.TorusGeometry(0.024, 0.003, 6, 14);
  const armGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.68, 10);
  const portalGeo = rbox(0.075, 0.16, 0.14, 0.018, 2);
  const coilWraps = [];
  const coilSpringMeshes = [];
  const coilResGroups = [];
  const coilLongArms = [];
  const coilPortalBoxes = [];
  for (const z of [frontAxleZ, rearAxleZ]) {
    for (const side of [1, -1]) {
      const grp = new THREE.Group();
      grp.position.set(side * (trackHalfW - 0.19), wheelRadius + 0.20, z);
      const spring = new THREE.Mesh(coilGeo, matCoilRed);
      const topPerch = new THREE.Mesh(perchGeo, matDarkSteel);
      topPerch.position.y = 0.175;
      const botPerch = new THREE.Mesh(perchGeo, matDarkSteel);
      botPerch.position.y = -0.175;
      const sz = side > 0 ? -0.105 : 0.105;
      const shock = new THREE.Mesh(shockBodyGeo, matSteel);
      shock.position.set(0, 0.065, sz);
      const collar = new THREE.Mesh(collarGeo, matBrass);
      collar.position.set(0, 0.015, sz);
      const rod = new THREE.Mesh(shockRodGeo, matChrome);
      rod.position.set(0, -0.075, sz);
      // Finned piggyback external bypass reservoir + braided steel hose (Lv 2..3)
      const resGrp = new THREE.Group();
      const resBody = new THREE.Mesh(resGeo, matCoilGold);
      resBody.position.set(side * 0.060, 0.085, sz);
      resGrp.add(resBody);
      for (let f = -2; f <= 2; f++) {
        const fin = new THREE.Mesh(resFinGeo, matDarkSteel);
        fin.rotation.x = Math.PI / 2;
        fin.position.set(side * 0.060, 0.085 + f * 0.026, sz);
        resGrp.add(fin);
      }
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.145, sz),
        new THREE.Vector3(side * 0.032, 0.182, sz),
        new THREE.Vector3(side * 0.060, 0.162, sz),
      ]);
      resGrp.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 12, 0.006, 6, false), matSteel));
      resGrp.visible = false;
      // Heavy tubular long-arm control arm tying axle back to frame (Lv 2..3)
      const longArm = new THREE.Mesh(armGeo, matCoilRed);
      longArm.rotation.x = Math.PI / 2 + (z > 0 ? 0.16 : -0.16);
      longArm.position.set(-side * 0.06, -0.19, z > 0 ? -0.34 : 0.34);
      longArm.visible = false;
      // Portal axle drop gearbox housing behind wheel hub (Lv 3)
      const portalBox = new THREE.Mesh(portalGeo, matDarkSteel);
      portalBox.position.set(side * 0.11, -0.16, 0);
      portalBox.visible = false;

      grp.add(spring, topPerch, botPerch, shock, collar, rod, resGrp, longArm, portalBox);
      liftCoils.add(grp);
      coilWraps.push(grp);
      coilSpringMeshes.push(spring);
      coilResGroups.push(resGrp);
      coilLongArms.push(longArm);
      coilPortalBoxes.push(portalBox);
    }
  }
  root.add(prepShadows(liftCoils));

  // 2. Sculpted Contoured Passenger-Side A-Pillar Snorkel (Lv 1: louvered aero ram-air scoop, Lv 2: clear-bowl 8-vane cyclone!)
  const snorkelGroup = new THREE.Group();
  snorkelGroup.name = 'jeep-snorkel';
  snorkelGroup.visible = false;
  const snCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.79, 1.04, 1.12),
    new THREE.Vector3(-0.88, 1.07, 0.96),
    new THREE.Vector3(-0.88, 1.24, 0.80),
    new THREE.Vector3(-0.84, 1.56, 0.64),
    new THREE.Vector3(-0.82, 1.88, 0.50),
  ]);
  const snTube = new THREE.Mesh(new THREE.TubeGeometry(snCurve, 32, 0.047, 14, false), matTrimBlack);
  const snFlange = new THREE.Mesh(rbox(0.058, 0.145, 0.24, 0.016, 2), matTrimBlack);
  snFlange.position.set(-0.825, 1.05, 1.05);
  snorkelGroup.add(snTube, snFlange);
  // 6 stainless hex bolts fastening the intake boot into the fender cheek
  for (const dy of [-0.048, 0.048]) {
    for (const dz of [-0.08, 0, 0.08]) {
      const bolt = new THREE.Mesh(wheelBoltGeo, matChrome);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(-0.856, 1.05 + dy, 1.05 + dz);
      snorkelGroup.add(bolt);
    }
  }
  // Machined brass A-pillar strap clamps with standoff tabs & bolts
  for (const [cy, cz] of [[1.48, 0.68], [1.75, 0.56]]) {
    const clampRing = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.034, 14), matBrass);
    clampRing.position.set(-0.848 + (cy - 1.48) * 0.075, cy, cz);
    clampRing.rotation.x = -0.44;
    const tab = new THREE.Mesh(rbox(0.075, 0.026, 0.026, 0.005, 1), matDarkSteel);
    tab.position.set(-0.795, cy, cz);
    snorkelGroup.add(clampRing, tab);
  }
  // Lv 1: Beveled aero forward-facing ram-air intake scoop with 5 angled rain-deflector louvers + hose clamp
  const snRamHead = new THREE.Group();
  const ramCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.032, 14), matSteel);
  ramCollar.position.set(-0.82, 1.875, 0.50);
  const ramBox = new THREE.Mesh(rbox(0.145, 0.145, 0.21, 0.026, 3), matTrimBlack);
  ramBox.position.set(-0.82, 1.93, 0.53);
  const ramMouth = new THREE.Mesh(rbox(0.118, 0.112, 0.024, 0.010, 2), matDarkSteel);
  ramMouth.position.set(-0.82, 1.93, 0.625);
  snRamHead.add(ramCollar, ramBox, ramMouth);
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(rbox(0.106, 0.011, 0.022, 0.003, 1), matSteel);
    slat.position.set(-0.82, 1.93 + i * 0.021, 0.634);
    slat.rotation.x = 0.28;
    snRamHead.add(slat);
  }
  // Lv 2: Clear polycarbonate centrifugal cyclone pre-cleaner bowl with 8 angled orange vortex swirl vanes!
  const snCyclone = new THREE.Group();
  const cycCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.052, 16), matBrass);
  cycCollar.position.set(-0.82, 1.91, 0.50);
  const cycBowlPts = [
    new THREE.Vector2(0.054, -0.065), new THREE.Vector2(0.095, -0.045),
    new THREE.Vector2(0.118, 0.010), new THREE.Vector2(0.122, 0.062),
  ];
  const cycBowl = new THREE.Mesh(new THREE.LatheGeometry(cycBowlPts, 24), matCycloneGlass);
  cycBowl.position.set(-0.82, 1.995, 0.50);
  const cycCore = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.092, 12), matVaneOrange);
  cycCore.position.set(-0.82, 1.995, 0.50);
  for (let v = 0; v < 8; v++) {
    const a = (v / 8) * Math.PI * 2;
    const vane = new THREE.Mesh(rbox(0.046, 0.062, 0.009, 0.002, 1), matVaneOrange);
    vane.position.set(-0.82 + Math.cos(a) * 0.064, 1.995, 0.50 + Math.sin(a) * 0.064);
    vane.rotation.y = -a + 0.52;
    vane.rotation.x = 0.22;
    snCyclone.add(vane);
  }
  const cycCap = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.126, 0.034, 24), matTrimBlack);
  cycCap.position.set(-0.82, 2.072, 0.50);
  const cycRing = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.007, 6, 24), matBrass);
  cycRing.rotation.x = Math.PI / 2;
  cycRing.position.set(-0.82, 2.056, 0.50);
  const cycNut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.026, 6), matBrass);
  cycNut.position.set(-0.82, 2.098, 0.50);
  snCyclone.add(cycCollar, cycBowl, cycCore, cycCap, cycRing, cycNut);
  snCyclone.visible = false;
  snorkelGroup.add(snRamHead, snCyclone);
  bodyLift.add(prepShadows(snorkelGroup));

  // 3. Aerodynamic Beveled Roof LED Lightbar, Ditch Pods, Rear Chase Work Pods & Expedition Terrain Scanner (Lightbar Lv 1..2)
  const lightbarGroup = new THREE.Group();
  lightbarGroup.name = 'jeep-lightbar';
  lightbarGroup.visible = false;
  const lbHousing = new THREE.Group();
  const lbShell = new THREE.Mesh(rbox(1.36, 0.088, 0.112, 0.018, 3), matTrimBlack);
  lbShell.position.set(0, 1.94, 0.53);
  lbHousing.add(lbShell);
  // 5 deep horizontal rear extruded-aluminum cooling fins
  for (let f = -2; f <= 2; f++) {
    const fin = new THREE.Mesh(rbox(1.30, 0.008, 0.034, 0.002, 1), matDarkSteel);
    fin.position.set(0, 1.94 + f * 0.015, 0.464);
    lbHousing.add(fin);
  }
  // Machined brass end-cap trims on both ends of the lightbar
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(rbox(0.018, 0.082, 0.104, 0.006, 2), matBrass);
    cap.position.set(side * 0.684, 1.94, 0.53);
    lbHousing.add(cap);
  }
  // 14 parabolic chrome reflector cups + individual glowing LED emitter cells + clear polycarbonate cover lens
  const lbLens = new THREE.Group();
  const lbCellMeshes = [];
  const lbCupGeo = new THREE.CylinderGeometry(0.028, 0.018, 0.020, 12, 1, true);
  const lbCellGeo = rbox(0.056, 0.038, 0.014, 0.005, 1);
  for (let i = 0; i < 14; i++) {
    const cx = ((i + 0.5) / 14 - 0.5) * 1.24;
    const cup = new THREE.Mesh(lbCupGeo, matChrome);
    cup.rotation.x = Math.PI / 2;
    cup.position.set(cx, 1.94, 0.578);
    const cell = new THREE.Mesh(lbCellGeo, matLedOff);
    cell.position.set(cx, 1.94, 0.583);
    lbLens.add(cup, cell);
    lbCellMeshes.push(cell);
  }
  const lbGlass = new THREE.Mesh(rbox(1.28, 0.062, 0.010, 0.004, 1), matClearLens);
  lbGlass.position.set(0, 1.94, 0.591);
  lbLens.add(lbGlass);
  // Gusseted A-pillar mounting brackets with stainless Torx bolts
  for (const side of [-1, 1]) {
    const br = new THREE.Mesh(rbox(0.034, 0.14, 0.098, 0.007, 2), matBrass);
    br.position.set(side * 0.70, 1.89, 0.52);
    const bolt = new THREE.Mesh(wheelBoltGeo, matChrome);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(side * 0.718, 1.94, 0.53);
    lightbarGroup.add(br, bolt);
  }
  // Lv 2: Beveled A-pillar ditch pods, twin rear-facing amber chase/work pods on roof rack, & milled Expedition Terrain Scanner!
  const ditchPods = new THREE.Group();
  const ditchLenses = [];
  const chaseLenses = [];
  for (const side of [1, -1]) {
    // Front A-pillar cowl ditch light pod on angled L-bracket
    const podGrp = new THREE.Group();
    podGrp.position.set(side * 0.84, 1.245, 0.83);
    podGrp.rotation.y = side * 0.24;
    const mount = new THREE.Mesh(rbox(0.06, 0.045, 0.05, 0.005, 1), matDarkSteel);
    mount.position.set(0, -0.055, 0);
    const pod = new THREE.Mesh(rbox(0.118, 0.094, 0.086, 0.016, 2), matTrimBlack);
    const bezel = new THREE.Mesh(rbox(0.120, 0.096, 0.016, 0.008, 2), matBrass);
    bezel.position.z = 0.038;
    const lens = new THREE.Mesh(rbox(0.088, 0.064, 0.014, 0.005, 1), matLedOff);
    lens.position.z = 0.044;
    podGrp.add(mount, pod, bezel, lens);
    ditchPods.add(podGrp);
    ditchLenses.push(lens);

    // Rear-facing amber expedition chase / work light pods mounted under the rear safari rack rail!
    const rearPod = new THREE.Group();
    rearPod.position.set(side * 0.44, 1.985, -1.945);
    const rShell = new THREE.Mesh(rbox(0.115, 0.068, 0.068, 0.012, 2), matTrimBlack);
    const rBezel = new THREE.Mesh(rbox(0.118, 0.070, 0.012, 0.006, 1), matBrass);
    rBezel.position.z = -0.030;
    const rLens = new THREE.Mesh(rbox(0.088, 0.044, 0.012, 0.004, 1), matAmberOff);
    rLens.position.z = -0.035;
    rearPod.add(rShell, rBezel, rLens);
    ditchPods.add(rearPod);
    chaseLenses.push(rLens);
  }
  // Milled Expedition Terrain Scanner Dome on roof header
  const scanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.086, 0.026, 18), matDarkSteel);
  scanBase.position.set(0, 1.995, 0.52);
  const scanMast = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 0.048, 14), matBrass);
  scanMast.position.set(0, 2.025, 0.52);
  const scanDome = new THREE.Mesh(new THREE.SphereGeometry(0.102, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), matTrimBlack);
  scanDome.position.set(0, 2.042, 0.52);
  const scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.009, 8, 24), matBrass);
  scanRing.rotation.x = Math.PI / 2;
  scanRing.position.set(0, 2.046, 0.52);
  const scanLed = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.010, 0.012), matAmberOn);
  scanLed.position.set(0, 2.055, 0.418);
  ditchPods.add(scanBase, scanMast, scanDome, scanRing, scanLed);
  ditchPods.visible = false;
  lightbarGroup.add(lbHousing, lbLens, ditchPods);
  bodyLift.add(prepShadows(lightbarGroup));

  // 4. Live Powertrain & 4L Expedition Hardware (Lv 1: dual stainless exhaust, Lv 2: hood scoop + intercooler, Lv 3: quad titanium 392!)
  const powerGroup = new THREE.Group();
  powerGroup.name = 'jeep-powertrain';
  // Lv 1+: Symmetrical right-side (+X) brushed-stainless performance exhaust pipe & rolled tip (pairs with left exhaust!)
  const dualExhaust = new THREE.Group();
  const rPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.52, 14), matChrome);
  rPipe.rotation.x = Math.PI / 2;
  rPipe.position.set(0.56, 0.37, -2.01);
  const rLip = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.007, 6, 16), matChrome);
  rLip.position.set(0.56, 0.37, -2.275);
  dualExhaust.add(rPipe, rLip);
  dualExhaust.visible = false;
  // Lv 3: Quad bronze-titanium outboard exhaust tips (2x2 Hemi 392 quad-exit!)
  const quadExhaust = new THREE.Group();
  for (const side of [-1, 1]) {
    const tPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.44, 14), matTitanium);
    tPipe.rotation.x = Math.PI / 2;
    tPipe.position.set(side * 0.67, 0.37, -2.06);
    const tLip = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.007, 6, 16), matTitanium);
    tLip.position.set(side * 0.67, 0.37, -2.285);
    quadExhaust.add(tPipe, tLip);
  }
  quadExhaust.visible = false;
  // Lv 2+: Sculpted Rubicon cowl-induction hood scoop + lower front aluminum intercooler core!
  const hoodScoop = new THREE.Group();
  const scoopShell = new THREE.Mesh(rbox(0.54, 0.068, 0.72, 0.022, 3), matBodyOlive);
  scoopShell.position.set(0, 1.30, 1.48);
  scoopShell.rotation.x = 0.036;
  const scoopMouth = new THREE.Mesh(rbox(0.46, 0.048, 0.036, 0.008, 2), matTrimBlack);
  scoopMouth.position.set(0, 1.292, 1.835);
  const scoopTrim = new THREE.Mesh(rbox(0.48, 0.054, 0.018, 0.006, 1), matBrass);
  scoopTrim.position.set(0, 1.292, 1.845);
  scoopTrim.visible = false; // bronze trim unlocks at Lv 3 (Hemi 392)
  // Front aluminum finned intercooler core tucked behind lower bumper skid slot
  const intercooler = new THREE.Mesh(rbox(0.76, 0.12, 0.06, 0.008, 1), matSteel);
  intercooler.position.set(0, 0.54, 2.21);
  hoodScoop.add(scoopShell, scoopMouth, scoopTrim, intercooler);
  // Lv 3: Raised brass/bronze 392 cowl side plaques
  const badges392 = new THREE.Group();
  for (const side of [-1, 1]) {
    const b = new THREE.Mesh(rbox(0.016, 0.042, 0.145, 0.004, 1), matBrass);
    b.position.set(side * 0.765, 1.20, 1.10);
    badges392.add(b);
  }
  badges392.visible = false;
  hoodScoop.visible = false;
  powerGroup.add(dualExhaust, quadExhaust, hoodScoop, badges392);
  bodyLift.add(prepShadows(powerGroup));

  // ---- 5 Dramatic Apex Evolution 3D Kits (Unlocked with Apex Cores from Hard-to-Reach Apex Vaults) ----
  const matTurboGlow = new THREE.MeshStandardMaterial({ color: 0xff9238, emissive: 0xff5a0c, emissiveIntensity: 0.75, roughness: 0.24 });
  const matHydroCyan = new THREE.MeshStandardMaterial({ color: 0x62e6ff, emissive: 0x1eb8e8, emissiveIntensity: 1.4, roughness: 0.16 });
  const matLegendGlow = new THREE.MeshStandardMaterial({ color: 0xffe094, emissive: 0xffb838, emissiveIntensity: 2.0, roughness: 0.16 });
  const matCarbon = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.44, metalness: 0.42, normalMap: bump, normalScale: new THREE.Vector2(0.22, 0.22) });
  const matCastIron = new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.62, metalness: 0.68, normalMap: bump, normalScale: new THREE.Vector2(0.32, 0.32) });
  const matChassisBlack = new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.56, metalness: 0.58, normalMap: bump, normalScale: new THREE.Vector2(0.24, 0.24) });
  const matAnodRed = new THREE.MeshStandardMaterial({ color: 0x86221d, roughness: 0.36, metalness: 0.52 });
  const matMonsterRubber = new THREE.MeshStandardMaterial({ color: 0x3c3e43, roughness: 0.76, metalness: 0.05, normalMap: bump, normalScale: new THREE.Vector2(0.42, 0.42) });
  const matMonsterLug = new THREE.MeshStandardMaterial({ color: 0x4b4c4f, roughness: 0.80, metalness: 0.04, normalMap: bump, normalScale: new THREE.Vector2(0.28, 0.28) });
  const matMonsterSideRib = new THREE.MeshStandardMaterial({ color: 0x494b50, roughness: 0.72, metalness: 0.06 });
  const matMonsterRim = new THREE.MeshStandardMaterial({ color: 0x7e8792, roughness: 0.28, metalness: 0.82 });
  const matMonsterBarrel = new THREE.MeshStandardMaterial({ color: 0x444952, roughness: 0.36, metalness: 0.76, side: THREE.DoubleSide });

  function makeTubeBetween(p0, p1, radius, mat, seg = 10) {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, seg), mat);
    mesh.position.copy(p0).add(p1).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }

  function makeHelixBetween(p0, p1, coilRadius, wireRadius, turns, mat) {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const pts = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * coilRadius, (t - 0.5) * len, Math.sin(a) * coilRadius));
    }
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps, wireRadius, 6, false), mat);
    mesh.position.copy(p0).add(p1).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }

  // Dedicated 66" BKT Chevron Monster Truck Tires + Deep-Dish Matte-Gunmetal Rockwell Planetary Wheels
  const monsterTireProfile = [
    new THREE.Vector2(0.32, -0.24),
    new THREE.Vector2(0.44, -0.29),
    new THREE.Vector2(0.58, -0.295),
    new THREE.Vector2(0.665, -0.255),
    new THREE.Vector2(0.675, -0.16),
    new THREE.Vector2(0.675, 0.16),
    new THREE.Vector2(0.665, 0.255),
    new THREE.Vector2(0.58, 0.295),
    new THREE.Vector2(0.44, 0.29),
    new THREE.Vector2(0.32, 0.24),
  ];
  const monsterTireGeo = new THREE.LatheGeometry(monsterTireProfile, 32);
  monsterTireGeo.rotateZ(Math.PI / 2); // align spin axis with local X
  // Open-ended hollow deep-dish barrel so the sculpted 6-spoke wheel face, lugs & planetary hub are cleanly visible inside!
  const monsterRimBarrelGeo = new THREE.CylinderGeometry(0.335, 0.335, 0.44, 24, 1, true);
  monsterRimBarrelGeo.rotateZ(Math.PI / 2);
  const monsterRimFaceGeo = new THREE.CylinderGeometry(0.325, 0.305, 0.05, 24);
  monsterRimFaceGeo.rotateZ(Math.PI / 2);
  const monsterBeadlockGeo = new THREE.TorusGeometry(0.328, 0.024, 8, 28);
  monsterBeadlockGeo.rotateY(Math.PI / 2);
  const monsterSideRingGeo = new THREE.TorusGeometry(0.495, 0.014, 6, 32);
  monsterSideRingGeo.rotateY(Math.PI / 2);
  const monsterPlanetaryGeo = new THREE.CylinderGeometry(0.118, 0.132, 0.15, 16);
  monsterPlanetaryGeo.rotateZ(Math.PI / 2);
  const monsterHubCapGeo = new THREE.CylinderGeometry(0.088, 0.095, 0.04, 12);
  monsterHubCapGeo.rotateZ(Math.PI / 2);
  const monsterLugGeo = rbox(0.24, 0.048, 0.064, 0.010, 1);
  const monsterBoltGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.032, 6);
  monsterBoltGeo.rotateZ(Math.PI / 2);

  function buildMonsterWheel(side) {
    const grp = new THREE.Group();
    grp.visible = false;
    const carcass = new THREE.Mesh(monsterTireGeo, matMonsterRubber);
    grp.add(carcass);
    // Molded sidewall scuff-rib rings so the tall balloon sidewalls catch crisp daylight highlights
    for (const s of [-1, 1]) {
      const sideRib = new THREE.Mesh(monsterSideRingGeo, matMonsterSideRib);
      sideRib.position.x = s * 0.288;
      grp.add(sideRib);
    }
    // 22 staggered pairs of angled 45° V-chevron monster mud lugs around the crown & shoulders
    const LUG_COUNT = 22;
    for (let i = 0; i < LUG_COUNT; i++) {
      for (const s of [-1, 1]) {
        const a = ((i + (s > 0 ? 0.5 : 0)) / LUG_COUNT) * Math.PI * 2;
        const lugWrap = new THREE.Group();
        lugWrap.rotation.x = a;
        const lug = new THREE.Mesh(monsterLugGeo, matMonsterLug);
        lug.position.set(s * 0.125, 0.678, 0);
        lug.rotation.y = s * 0.48; // real angled tractor chevron bite!
        lugWrap.add(lug);
        grp.add(lugWrap);
      }
    }
    // Hollow deep-dish machined steel barrel + 6 sculpted wheel spokes + bright steel beadlock ring
    const barrel = new THREE.Mesh(monsterRimBarrelGeo, matMonsterBarrel);
    const face = new THREE.Mesh(monsterRimFaceGeo, matCastIron);
    face.position.x = side * 0.05;
    const spokeGeo = rbox(0.055, 0.25, 0.084, 0.014, 1);
    for (let sp = 0; sp < 6; sp++) {
      const a = (sp / 6) * Math.PI * 2;
      const spoke = new THREE.Mesh(spokeGeo, matMonsterRim);
      spoke.position.set(side * 0.13, Math.cos(a) * 0.20, Math.sin(a) * 0.20);
      spoke.rotation.x = a;
      grp.add(spoke);
    }
    const bead = new THREE.Mesh(monsterBeadlockGeo, matSteel);
    bead.position.x = side * 0.215;
    const beadIn = new THREE.Mesh(monsterBeadlockGeo, matMonsterBarrel);
    beadIn.position.x = -side * 0.215;
    // Heavy machined Rockwell planetary wheel-end hub + stainless cap + anodized crimson center lock
    const planetary = new THREE.Mesh(monsterPlanetaryGeo, matMonsterRim);
    planetary.position.x = side * 0.135;
    const hubCap = new THREE.Mesh(monsterHubCapGeo, matChrome);
    hubCap.position.x = side * 0.205;
    const hubLock = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.030, 6), matAnodRed);
    hubLock.rotation.z = Math.PI / 2;
    hubLock.position.set(side * 0.230, 0, 0);
    grp.add(barrel, face, bead, beadIn, planetary, hubCap, hubLock);
    for (let b = 0; b < 16; b++) {
      const a = (b / 16) * Math.PI * 2;
      const bolt = new THREE.Mesh(monsterBoltGeo, matChrome);
      bolt.position.set(side * 0.232, Math.cos(a) * 0.325, Math.sin(a) * 0.325);
      grp.add(bolt);
    }
    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * Math.PI * 2;
      const lugNut = new THREE.Mesh(monsterBoltGeo, matChrome);
      lugNut.position.set(side * 0.175, Math.cos(a) * 0.155, Math.sin(a) * 0.155);
      grp.add(lugNut);
    }
    return prepShadows(grp);
  }
  for (const r of wheelRecords) {
    r.monsterWheel = buildMonsterWheel(r.side);
    r.spinGroup.add(r.monsterWheel);
  }

  // APEX 1: Realistic Monster Truck Chassis (Rockwell 2.5-ton cast-iron planetary axles, overhead welded axle trusses,
  // full-length welded tube drop-frame & belly skid pan, 4-link heim-joint bars, REAL helical coilover shocks,
  // hydraulic steering ram, heavy tubular rocker drop-steps & dual angled stainless side-exit headers!)
  const monsterSubframe = new THREE.Group();
  monsterSubframe.name = 'jeep-apex-monster-subframe';
  monsterSubframe.visible = false;
  const mAxleY = wheelRadius * 1.62; // ~0.697 m exact center of 66" monster tires
  const mTrackW = 2.08;              // connects cleanly into the inner planetary hubs (wheel centers at ±1.18 m)

  // Full-length welded box-section monster drop-frame rails + crossmembers + brushed-steel belly skid pan
  for (const side of [1, -1]) {
    const mainRail = new THREE.Mesh(rbox(0.11, 0.15, 3.85, 0.014, 1), matChassisBlack);
    mainRail.position.set(side * 0.44, 1.08, 0);
    monsterSubframe.add(mainRail);
    // Welded lower 4-link drop-cradle brackets
    const dropBrk = new THREE.Mesh(rbox(0.08, 0.24, 0.62, 0.012, 1), matCastIron);
    dropBrk.position.set(side * 0.42, 0.90, 0);
    monsterSubframe.add(dropBrk);
    // Welded shock-tower hoops rising into lifted wheel arches
    for (const az of [frontAxleZ, rearAxleZ]) {
      const tower = makeTubeBetween(
        new THREE.Vector3(side * 0.46, 1.12, az + (az > 0 ? -0.22 : 0.22)),
        new THREE.Vector3(side * 0.56, 1.44, az),
        0.026, matChassisBlack, 8,
      );
      const towerB = makeTubeBetween(
        new THREE.Vector3(side * 0.46, 1.12, az + (az > 0 ? 0.22 : -0.22)),
        new THREE.Vector3(side * 0.56, 1.44, az),
        0.026, matChassisBlack, 8,
      );
      monsterSubframe.add(tower, towerB);
    }
  }
  // Crossmembers + solid heavy transfer-case belly skid pan (eliminates empty see-through gap!)
  for (const cz of [-1.62, -0.58, 0.58, 1.62]) {
    const xm = new THREE.Mesh(rbox(0.92, 0.11, 0.10, 0.012, 1), matChassisBlack);
    xm.position.set(0, 1.08, cz);
    monsterSubframe.add(xm);
  }
  const bellySkid = new THREE.Mesh(rbox(0.88, 0.10, 1.24, 0.018, 2), matCastIron);
  bellySkid.position.set(0, 0.88, 0);
  const bellyPlate = new THREE.Mesh(rbox(0.76, 0.035, 1.04, 0.008, 1), matSteel);
  bellyPlate.position.set(0, 0.825, 0);
  const tCaseHousing = new THREE.Mesh(rbox(0.46, 0.26, 0.62, 0.03, 2), matDarkSteel);
  tCaseHousing.position.set(0, 1.02, 0);
  monsterSubframe.add(bellySkid, bellyPlate, tCaseHousing);

  // Heavy cast-iron Rockwell 2.5-ton solid axles, overhead welded trusses, bolted diff covers, 4-link bars & REAL helical coilovers
  for (const az of [frontAxleZ, rearAxleZ]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, mTrackW, 14), matCastIron);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(0, mAxleY, az);
    // Faceted cast-iron differential pumpkin (NOT a bright red ball!) + bolted octagonal anodized cover plate
    const diffChunk = new THREE.Mesh(rbox(0.32, 0.33, 0.34, 0.065, 2), matCastIron);
    diffChunk.position.set(0, mAxleY, az);
    const diffCover = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.148, 0.045, 8), matAnodRed);
    diffCover.rotation.x = Math.PI / 2;
    diffCover.position.set(0, mAxleY, az + (az > 0 ? 0.175 : -0.175));
    const diffRim = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.012, 6, 12), matSteel);
    diffRim.position.set(0, mAxleY, az + (az > 0 ? 0.195 : -0.195));
    // Tapered overhead welded axle truss bridge spanning across the top of the axle housing
    const trussTop = new THREE.Mesh(rbox(1.48, 0.068, 0.095, 0.010, 1), matChassisBlack);
    trussTop.position.set(0, mAxleY + 0.11, az);
    const trussL = makeTubeBetween(new THREE.Vector3(-0.74, mAxleY + 0.12, az), new THREE.Vector3(-0.96, mAxleY + 0.04, az), 0.034, matChassisBlack, 8);
    const trussR = makeTubeBetween(new THREE.Vector3(0.74, mAxleY + 0.12, az), new THREE.Vector3(0.96, mAxleY + 0.04, az), 0.034, matChassisBlack, 8);
    // Heavy cast-iron inner knuckle / planetary housing drums at both ends of axle
    for (const side of [1, -1]) {
      const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.18, 12), matCastIron);
      knuckle.rotation.z = Math.PI / 2;
      knuckle.position.set(side * 0.92, mAxleY, az);
      monsterSubframe.add(knuckle);
    }
    monsterSubframe.add(tube, diffChunk, diffCover, diffRim, trussTop, trussL, trussR);

    // Front hydraulic double-ended ram steering cylinder + heavy steel tie-rod
    if (az > 0) {
      const ramBody = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.68, 12), matChassisBlack);
      ramBody.rotation.z = Math.PI / 2;
      ramBody.position.set(0, mAxleY - 0.01, az + 0.19);
      const ramRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.76, 10), matChrome);
      ramRod.rotation.z = Math.PI / 2;
      ramRod.position.set(0, mAxleY - 0.01, az + 0.19);
      monsterSubframe.add(ramBody, ramRod);
    }

    // Triangulated satin-black steel 4-link bars + REAL helical coiled shocks & finned bypass reservoirs
    for (const side of [1, -1]) {
      const lowerBar = makeTubeBetween(
        new THREE.Vector3(side * 0.40, 0.84, az > 0 ? 0.28 : -0.28),
        new THREE.Vector3(side * 0.66, mAxleY - 0.05, az),
        0.028, matChassisBlack, 8,
      );
      const upperBar = makeTubeBetween(
        new THREE.Vector3(side * 0.24, 1.04, az > 0 ? 0.32 : -0.32),
        new THREE.Vector3(side * 0.44, mAxleY + 0.13, az),
        0.022, matDarkSteel, 8,
      );
      // Real dual-rate coilover shock: brushed-stainless body + chrome shaft + REAL helical coiled spring!
      const shockBot = new THREE.Vector3(side * 0.72, mAxleY + 0.09, az);
      const shockTop = new THREE.Vector3(side * 0.56, 1.42, az);
      const shockMid = new THREE.Vector3().lerpVectors(shockBot, shockTop, 0.52);
      const shockRod = makeTubeBetween(shockBot, shockMid, 0.016, matChrome, 10);
      const shockBody = makeTubeBetween(shockMid, shockTop, 0.032, matSteel, 12);
      const shockCoil = makeHelixBetween(
        new THREE.Vector3().lerpVectors(shockBot, shockTop, 0.14),
        new THREE.Vector3().lerpVectors(shockBot, shockTop, 0.88),
        0.056, 0.011, 7.5, matAnodRed,
      );
      // Parallel machined aluminum nitrogen bypass tube
      const bypass = makeTubeBetween(
        new THREE.Vector3(side * 0.78, mAxleY + 0.14, az + (az > 0 ? -0.10 : 0.10)),
        new THREE.Vector3(side * 0.63, 1.38, az + (az > 0 ? -0.10 : 0.10)),
        0.024, matSteel, 10,
      );
      const bypassCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 10), matAnodRed);
      bypassCap.position.set(side * 0.63, 1.38, az + (az > 0 ? -0.10 : 0.10));
      monsterSubframe.add(lowerBar, upperBar, shockRod, shockBody, shockCoil, bypass, bypassCap);
    }

    // Angled heavy steel driveshaft from transfer case to axle pinion
    const shaft = makeTubeBetween(
      new THREE.Vector3(0, 0.98, az > 0 ? 0.24 : -0.24),
      new THREE.Vector3(0, mAxleY + 0.04, az + (az > 0 ? -0.16 : 0.16)),
      0.038, matDarkSteel, 10,
    );
    monsterSubframe.add(shaft);
  }
  root.add(prepShadows(monsterSubframe));

  // Heavy welded tubular steel rocker drop-steps + twin angled stainless side-exit monster headers (replaces roof smokestacks!)
  const monsterStacks = new THREE.Group();
  monsterStacks.name = 'jeep-apex-monster-bodykit';
  monsterStacks.visible = false;
  for (const side of [1, -1]) {
    // Tubular steel rock-slider bar + drop boarding stirrup steps along both doors
    const sliderBar = makeTubeBetween(
      new THREE.Vector3(side * 0.90, 0.44, -0.96),
      new THREE.Vector3(side * 0.90, 0.44, 0.92),
      0.032, matChassisBlack, 10,
    );
    monsterStacks.add(sliderBar);
    for (const sz of [-0.52, 0.42]) {
      const stepLoop = new THREE.Mesh(rbox(0.14, 0.032, 0.38, 0.008, 1), matDarkSteel);
      stepLoop.position.set(side * 0.96, 0.28, sz);
      const strutF = makeTubeBetween(new THREE.Vector3(side * 0.90, 0.44, sz + 0.16), new THREE.Vector3(side * 0.96, 0.28, sz + 0.16), 0.018, matChassisBlack, 6);
      const strutR = makeTubeBetween(new THREE.Vector3(side * 0.90, 0.44, sz - 0.16), new THREE.Vector3(side * 0.96, 0.28, sz - 0.16), 0.018, matChassisBlack, 6);
      monsterStacks.add(stepLoop, strutF, strutR);
    }
    // Dual fat angled satin-stainless side-dump monster exhaust pipes behind rear doors
    for (const ez of [-0.88, -0.72]) {
      const pipe = makeTubeBetween(
        new THREE.Vector3(side * 0.62, 0.46, ez),
        new THREE.Vector3(side * 1.02, 0.38, ez - 0.14),
        0.044, matSteel, 12,
      );
      const tip = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 6, 14), matTitanium);
      tip.position.set(side * 1.02, 0.38, ez - 0.14);
      tip.rotation.y = side * 1.25;
      monsterStacks.add(pipe, tip);
    }
    // Sculpted 3-piece trapezoidal Poison-Spyder-style high-clearance steel fender flares over all 4 wheel arches
    for (const fz of [frontAxleZ, rearAxleZ]) {
      const flareCrown = new THREE.Mesh(rbox(0.18, 0.036, 0.86, 0.010, 1), matChassisBlack);
      flareCrown.position.set(side * 0.92, 1.07, fz);
      const flareFront = new THREE.Mesh(rbox(0.17, 0.036, 0.34, 0.008, 1), matChassisBlack);
      flareFront.position.set(side * 0.91, 0.96, fz + 0.52);
      flareFront.rotation.x = 0.68;
      const flareRear = new THREE.Mesh(rbox(0.17, 0.036, 0.34, 0.008, 1), matChassisBlack);
      flareRear.position.set(side * 0.91, 0.96, fz - 0.52);
      flareRear.rotation.x = -0.68;
      monsterStacks.add(flareCrown, flareFront, flareRear);
    }
  }
  bodyLift.add(prepShadows(monsterStacks));

  // APEX 2: 6×6 Expedition Leviathan (3rd driven solid tandem axle + 2 extra spinning wheels + extended armored
  // overland pickup bed + Baja tubular chase rack + bed-mounted angled spare + jerry cans + Sherp tire buoyancy!)
  const tandemAxleZ = rearAxleZ - 1.48; // -2.94 m (clean clearance even with 66" Monster Tires!)
  const sixBySixAxle = new THREE.Group();
  sixBySixAxle.name = 'jeep-apex-6x6-axle';
  sixBySixAxle.visible = false;
  // Extended rear box-section frame rails + solid 3rd axle housing + overhead truss + tandem driveshaft + helical coilovers
  for (const side of [1, -1]) {
    const extRail = new THREE.Mesh(rbox(0.11, 0.14, 1.85, 0.014, 1), matChassisBlack);
    extRail.position.set(side * 0.44, 0.88, -2.52);
    sixBySixAxle.add(extRail);
  }
  const axle3Wrap = new THREE.Group();
  const axle3Tube = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 2.02, 14), matCastIron);
  axle3Tube.rotation.z = Math.PI / 2;
  axle3Tube.position.set(0, 0, tandemAxleZ);
  const axle3Diff = new THREE.Mesh(rbox(0.30, 0.31, 0.32, 0.06, 2), matCastIron);
  axle3Diff.position.set(0, 0, tandemAxleZ);
  const axle3Cover = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.138, 0.042, 8), matAnodRed);
  axle3Cover.rotation.x = Math.PI / 2;
  axle3Cover.position.set(0, 0, tandemAxleZ - 0.165);
  const axle3Truss = new THREE.Mesh(rbox(1.38, 0.062, 0.09, 0.010, 1), matChassisBlack);
  axle3Truss.position.set(0, 0.10, tandemAxleZ);
  // Tandem pass-through driveshaft connecting Axle 2 diff -> Axle 3 diff!
  const tandemShaft = makeTubeBetween(
    new THREE.Vector3(0, 0.04, rearAxleZ - 0.16),
    new THREE.Vector3(0, 0.04, tandemAxleZ + 0.16),
    0.036, matSteel, 10,
  );
  axle3Wrap.add(axle3Tube, axle3Diff, axle3Cover, axle3Truss, tandemShaft);
  for (const side of [1, -1]) {
    const tArm = makeTubeBetween(
      new THREE.Vector3(side * 0.44, 0.18, rearAxleZ - 0.35),
      new THREE.Vector3(side * 0.64, -0.04, tandemAxleZ),
      0.026, matChassisBlack, 8,
    );
    const tCoil = makeHelixBetween(
      new THREE.Vector3(side * 0.64, 0.06, tandemAxleZ),
      new THREE.Vector3(side * 0.56, 0.56, tandemAxleZ),
      0.052, 0.010, 6.0, matAnodRed,
    );
    const tShock = makeTubeBetween(
      new THREE.Vector3(side * 0.64, 0.05, tandemAxleZ),
      new THREE.Vector3(side * 0.56, 0.58, tandemAxleZ),
      0.020, matSteel, 10,
    );
    axle3Wrap.add(tArm, tCoil, tShock);
  }
  axle3Wrap.position.y = wheelRadius;
  sixBySixAxle.add(axle3Wrap);
  root.add(prepShadows(sixBySixAxle));

  // 2 extra spinning rear-tandem wheels (automatically scale & swap to 66" Monster Tires for 6×6 MONSTER TRUCK!)
  for (const side of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * trackHalfW, wheelRadius, tandemAxleZ);
    pivot.visible = false;
    root.add(pivot);
    const spinGroup = new THREE.Group();
    const wheelMesh = addMesh(spinGroup, jeep.wheel, materials.jeepPaint, {
      name: `jeep-wheel-tandem-${side > 0 ? 'left' : 'right'}`,
    });
    if (side < 0) wheelMesh.rotation.y = Math.PI;
    attachWheelKit(wheelMesh);
    const monsterWheel = buildMonsterWheel(side);
    spinGroup.add(monsterWheel);
    pivot.add(spinGroup);
    spinningWheels.push(spinGroup);
    wheelRecords.push({ pivot, spinGroup, wheelMesh, monsterWheel, side, z: tandemAxleZ, isTandem: true });
  }

  // Extended Armored 6×6 Overland Pickup Bed + Baja Tubular Chase Rack + Jerry Cans + Rear Bumper
  const sixBySixBody = new THREE.Group();
  sixBySixBody.name = 'jeep-apex-6x6-body';
  sixBySixBody.visible = false;
  // Diamond-plate steel utility bed floor & rear tailgate bulkhead
  const bedFloor = new THREE.Mesh(rbox(1.66, 0.14, 1.62, 0.016, 1), matChassisBlack);
  bedFloor.position.set(0, 0.62, -2.90);
  const bedTail = new THREE.Mesh(rbox(1.66, 0.52, 0.09, 0.018, 2), matBodyOlive);
  bedTail.position.set(0, 0.92, -3.68);
  const bedTailCap = new THREE.Mesh(rbox(1.68, 0.052, 0.11, 0.010, 1), matCarbon);
  bedTailCap.position.set(0, 1.19, -3.68);
  // Heavy steel rear 6×6 bumper + twin crimson forged shackles + glowing red LED tail lamps
  const bedBumper = new THREE.Mesh(rbox(1.78, 0.20, 0.22, 0.024, 2), matChassisBlack);
  bedBumper.position.set(0, 0.58, -3.77);
  const matTailRed = new THREE.MeshStandardMaterial({ color: 0xff2818, emissive: 0xe61808, emissiveIntensity: 2.2, roughness: 0.18 });
  sixBySixBody.add(bedFloor, bedTail, bedTailCap, bedBumper);
  for (const side of [1, -1]) {
    // Sculpted body-colored armored pickup bed side walls + black bed-rail caps
    const bedSide = new THREE.Mesh(rbox(0.11, 0.56, 1.60, 0.022, 2), matBodyOlive);
    bedSide.position.set(side * 0.80, 0.92, -2.90);
    const bedCap = new THREE.Mesh(rbox(0.13, 0.054, 1.64, 0.010, 1), matCarbon);
    bedCap.position.set(side * 0.80, 1.21, -2.90);
    // High-clearance trapezoidal fender flares over the 3rd tandem axle
    const tFlareTop = new THREE.Mesh(rbox(0.20, 0.040, 0.86, 0.010, 1), matChassisBlack);
    tFlareTop.position.set(side * 0.93, 1.07, tandemAxleZ);
    const tFlareF = new THREE.Mesh(rbox(0.18, 0.036, 0.34, 0.008, 1), matChassisBlack);
    tFlareF.position.set(side * 0.92, 0.96, tandemAxleZ + 0.51);
    tFlareF.rotation.x = 0.68;
    const tFlareR = new THREE.Mesh(rbox(0.18, 0.036, 0.34, 0.008, 1), matChassisBlack);
    tFlareR.position.set(side * 0.92, 0.96, tandemAxleZ - 0.51);
    tFlareR.rotation.x = -0.68;
    // Baja tubular chase-rack roll hoop sweeping back from hardtop roofline into bed corners!
    const rackUp = makeTubeBetween(
      new THREE.Vector3(side * 0.78, 1.22, -2.20),
      new THREE.Vector3(side * 0.74, 1.92, -2.20),
      0.032, matChassisBlack, 10,
    );
    const rackBack = makeTubeBetween(
      new THREE.Vector3(side * 0.74, 1.92, -2.20),
      new THREE.Vector3(side * 0.78, 1.22, -3.56),
      0.032, matChassisBlack, 10,
    );
    const rackMid = makeTubeBetween(
      new THREE.Vector3(side * 0.76, 1.56, -2.20),
      new THREE.Vector3(side * 0.77, 1.54, -2.92),
      0.024, matDarkSteel, 8,
    );
    // Rear LED taillight + crimson recovery shackle on extended 6×6 bumper
    const tLamp = new THREE.Mesh(rbox(0.11, 0.24, 0.05, 0.010, 1), matTailRed);
    tLamp.position.set(side * 0.78, 0.92, -3.74);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.016, 8, 14), matAnodRed);
    shackle.position.set(side * 0.52, 0.56, -3.88);
    // Strapped expedition steel jerry can tucked inside each bed side
    const jerry = new THREE.Mesh(rbox(0.16, 0.42, 0.32, 0.022, 2), side > 0 ? matAnodRed : matBrass);
    jerry.position.set(side * 0.62, 0.92, -3.35);
    sixBySixBody.add(bedSide, bedCap, tFlareTop, tFlareF, tFlareR, rackUp, rackBack, rackMid, tLamp, shackle, jerry);
  }
  // Chase-rack upper crossbar + twin rear amber Baja dust pods
  sixBySixBody.add(makeTubeBetween(
    new THREE.Vector3(-0.74, 1.92, -2.20),
    new THREE.Vector3(0.74, 1.92, -2.20),
    0.032, matChassisBlack, 10,
  ));
  for (const px of [-0.36, 0.36]) {
    const pod = new THREE.Mesh(rbox(0.14, 0.08, 0.08, 0.012, 1), matCarbon);
    pod.position.set(px, 1.98, -2.22);
    const lens = new THREE.Mesh(rbox(0.11, 0.05, 0.015, 0.004, 1), matAmberOn);
    lens.position.set(px, 1.98, -2.265);
    sixBySixBody.add(pod, lens);
  }
  // Angled full-size expedition spare tire strapped neatly inside the 6×6 bed!
  const bedSpare = addMesh(sixBySixBody, jeep.wheel, materials.jeepPaint, { name: 'jeep-6x6-bed-spare' });
  bedSpare.position.set(0, 1.06, -2.86);
  bedSpare.rotation.set(0, Math.PI / 2, -0.52);
  bedSpare.scale.set(1.22, 1.18, 1.18);
  bodyLift.add(prepShadows(sixBySixBody));

  // APEX 3: Exo-Cage & Twin-Turbo (360° tubular exterior roll-cage + twin glowing hood turbo scoops + rear roof aero wing!)
  const exocageGroup = new THREE.Group();
  exocageGroup.name = 'jeep-apex-exocage';
  exocageGroup.visible = false;
  const exoR = 0.030;
  for (const side of [1, -1]) {
    // A-pillar exterior downbar + windshield corner rail
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.85, 1.24, 0.86),
      new THREE.Vector3(side * 0.80, 1.97, 0.50),
      exoR, matCarbon, 10,
    ));
    // Roof side longitudinal exo-rail
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.80, 1.97, 0.50),
      new THREE.Vector3(side * 0.80, 1.97, -2.02),
      exoR, matCarbon, 10,
    ));
    // Front fender exo-bar sweeping forward to bumper corner
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.85, 1.24, 0.86),
      new THREE.Vector3(side * 0.86, 1.10, 2.18),
      exoR * 0.92, matCarbon, 10,
    ));
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.86, 1.10, 2.18),
      new THREE.Vector3(side * 0.84, 0.62, 2.34),
      exoR * 0.92, matCarbon, 10,
    ));
    // B-pillar & rear D-pillar exterior drop hoops
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.80, 1.97, -0.35),
      new THREE.Vector3(side * 0.88, 0.62, -0.35),
      exoR * 0.92, matCarbon, 10,
    ));
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.80, 1.97, -2.02),
      new THREE.Vector3(side * 0.88, 0.62, -2.06),
      exoR * 0.92, matCarbon, 10,
    ));
    // Lower side rock-slider rail linking exo pillars
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.88, 0.62, -2.06),
      new THREE.Vector3(side * 0.88, 0.62, 0.88),
      exoR, matCarbon, 10,
    ));
    // Gold billet junction clamps at roof corners
    for (const cz of [0.50, -0.35, -2.02]) {
      const clampNode = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), matBrass);
      clampNode.position.set(side * 0.80, 1.97, cz);
      exocageGroup.add(clampNode);
    }
  }
  // Roof crossbars + X-brace
  for (const cz of [0.50, -0.35, -1.20, -2.02]) {
    exocageGroup.add(makeTubeBetween(
      new THREE.Vector3(-0.80, 1.97, cz),
      new THREE.Vector3(0.80, 1.97, cz),
      exoR * 0.9, matCarbon, 10,
    ));
  }
  exocageGroup.add(makeTubeBetween(
    new THREE.Vector3(-0.78, 1.97, -0.35),
    new THREE.Vector3(0.78, 1.97, -1.98),
    exoR * 0.72, matBrass, 8,
  ));
  exocageGroup.add(makeTubeBetween(
    new THREE.Vector3(0.78, 1.97, -0.35),
    new THREE.Vector3(-0.78, 1.97, -1.98),
    exoR * 0.72, matBrass, 8,
  ));
  // Sleek low-profile sculpted twin hood turbo scoops + recessed compressor intakes & subtle rear heat louvers!
  for (const side of [1, -1]) {
    const tHousing = new THREE.Mesh(rbox(0.24, 0.082, 0.62, 0.024, 2), matCarbon);
    tHousing.position.set(side * 0.32, 1.31, 1.46);
    tHousing.rotation.x = 0.045;
    const tLip = new THREE.Mesh(rbox(0.21, 0.056, 0.04, 0.012, 1), matDarkSteel);
    tLip.position.set(side * 0.32, 1.315, 1.76);
    const tMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.05, 14), matSteel);
    tMouth.rotation.x = Math.PI / 2;
    tMouth.position.set(side * 0.32, 1.315, 1.765);
    const tVent = new THREE.Mesh(rbox(0.16, 0.014, 0.24, 0.004, 1), matTurboGlow);
    tVent.position.set(side * 0.32, 1.352, 1.32);
    exocageGroup.add(tHousing, tLip, tMouth, tVent);
  }
  // Authentic Baja Trophy-Truck rear chase dust-light bar (replaces street spoiler!)
  const dustBar = new THREE.Mesh(rbox(1.42, 0.058, 0.088, 0.014, 2), matCarbon);
  dustBar.position.set(0, 2.04, -2.04);
  exocageGroup.add(dustBar);
  for (const dx of [-0.48, -0.16, 0.16, 0.48]) {
    const dLens = new THREE.Mesh(rbox(0.22, 0.036, 0.016, 0.004, 1), Math.abs(dx) < 0.25 ? matTurboGlow : matAmberOn);
    dLens.position.set(dx, 2.04, -2.09);
    exocageGroup.add(dLens);
  }
  bodyLift.add(prepShadows(exocageGroup));

  // APEX 4: Stinger Armor & 68m Grapple (low-slung Poison-Spyder stubby stinger bullbar keeping headlights &
  // 7-slot grille 100% unobstructed + outboard bumper-level amber LED pods + 68m brass grapple winch + steel flares!)
  const stingerGroup = new THREE.Group();
  stingerGroup.name = 'jeep-apex-stinger';
  stingerGroup.visible = false;
  // Heavy faceted stubby crawler bumper wings + brushed-steel approach bash skid plate
  const stgDeck = new THREE.Mesh(rbox(1.74, 0.16, 0.24, 0.022, 2), matChassisBlack);
  stgDeck.position.set(0, 0.58, 2.45);
  const stgSkid = new THREE.Mesh(rbox(1.16, 0.048, 0.68, 0.012, 1), matSteel);
  stgSkid.position.set(0, 0.42, 2.47);
  stgSkid.rotation.x = -0.58;
  // Narrow center-tapered forward-raked rock-crawler stinger hoop (stays strictly inboard of both headlights!)
  const stgCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, 0.64, 2.44),
    new THREE.Vector3(-0.20, 0.94, 2.74),
    new THREE.Vector3(0, 1.03, 2.86),
    new THREE.Vector3(0.20, 0.94, 2.74),
    new THREE.Vector3(0.36, 0.64, 2.44),
  ]);
  const stgHoop = new THREE.Mesh(new THREE.TubeGeometry(stgCurve, 28, 0.038, 12, false), matCarbon);
  // Oversized 68m machined-brass Grapple Winch drum + billet hawse fairlead tucked low on the bumper deck
  const winchDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.34, 16), matBrass);
  winchDrum.rotation.z = Math.PI / 2;
  winchDrum.position.set(0, 0.68, 2.43);
  const winchFairlead = new THREE.Mesh(rbox(0.32, 0.072, 0.045, 0.012, 1), matSteel);
  winchFairlead.position.set(0, 0.58, 2.57);
  // Slim low-profile auxiliary amber LED rally bar nestled beneath the stinger nose (zero grille/headlight block!)
  const auxBar = new THREE.Mesh(rbox(0.42, 0.056, 0.072, 0.012, 2), matCarbon);
  auxBar.position.set(0, 0.77, 2.60);
  const auxLens = new THREE.Mesh(rbox(0.36, 0.032, 0.014, 0.004, 1), matAmberOn);
  auxLens.position.set(0, 0.77, 2.638);
  stingerGroup.add(stgDeck, stgSkid, stgHoop, winchDrum, winchFairlead, auxBar, auxLens);

  for (const side of [1, -1]) {
    // Low angled diagonal stinger gusset struts bracing down to the bumper deck (clear of headlights!)
    stingerGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.48, 0.64, 2.44),
      new THREE.Vector3(side * 0.21, 0.91, 2.72),
      0.024, matDarkSteel, 10,
    ));
    // Outboard stubby bumper corner guard bar + recessed bumper-level circular amber LED rally pod (BELOW headlight!)
    stingerGroup.add(makeTubeBetween(
      new THREE.Vector3(side * 0.48, 0.66, 2.44),
      new THREE.Vector3(side * 0.84, 0.66, 2.44),
      0.026, matCarbon, 10,
    ));
    const podBack = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.062, 0.08, 16), matCarbon);
    podBack.rotation.x = Math.PI / 2;
    podBack.position.set(side * 0.68, 0.66, 2.51);
    const podBezel = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 8, 16), matBrass);
    podBezel.position.set(side * 0.68, 0.66, 2.55);
    const podLens = new THREE.Mesh(new THREE.CircleGeometry(0.070, 16), matAmberOn);
    podLens.position.set(side * 0.68, 0.66, 2.554);
    stingerGroup.add(podBack, podBezel, podLens);

    // Heavy crimson forged recovery D-ring shackles
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.017, 8, 16), matAnodRed);
    shackle.position.set(side * 0.46, 0.56, 2.57);
    stingerGroup.add(shackle);

    // Sculpted trapezoidal armored tube fender flares crowning front & rear wheel arches
    for (const fz of [frontAxleZ, rearAxleZ]) {
      const flareTop = new THREE.Mesh(rbox(0.18, 0.042, 0.84, 0.012, 2), matCarbon);
      flareTop.position.set(side * 0.93, 1.075, fz);
      const flareTrim = new THREE.Mesh(rbox(0.020, 0.032, 0.80, 0.006, 1), matBrass);
      flareTrim.position.set(side * 1.02, 1.075, fz);
      const flareF = new THREE.Mesh(rbox(0.17, 0.036, 0.34, 0.008, 1), matCarbon);
      flareF.position.set(side * 0.92, 0.96, fz + 0.51);
      flareF.rotation.x = 0.68;
      const flareR = new THREE.Mesh(rbox(0.17, 0.036, 0.34, 0.008, 1), matCarbon);
      flareR.position.set(side * 0.92, 0.96, fz - 0.51);
      flareR.rotation.x = -0.68;
      stingerGroup.add(flareTop, flareTrim, flareF, flareR);
    }
  }
  bodyLift.add(prepShadows(stingerGroup));

  // APEX 5: Golden Line 1927 Legend (Bespoke Collector's Coachwork: 24k gold pinstripes, twin vertical brass/gold
  // exhaust stacks, obsidian & 24k gold rear spare medallion / 6x6 tailgate crest, winged "1927" hood ornament,
  // brushed-gold forged wheels, gold roof crown rails, illuminated 7-slot gold grille & golden underglow aura!)
  const matLegendGold = new THREE.MeshStandardMaterial({
    color: 0xe8bc52, roughness: 0.20, metalness: 0.94, normalMap: bump, normalScale: new THREE.Vector2(0.05, 0.05),
  });
  const matLegendObsidian = new THREE.MeshPhysicalMaterial({
    color: 0x101216, roughness: 0.14, metalness: 0.45, clearcoat: 1.0, clearcoatRoughness: 0.05,
  });
  const matLegendStackGlow = new THREE.MeshStandardMaterial({
    color: 0xffd27a, emissive: 0xff9e2c, emissiveIntensity: 1.4, roughness: 0.18,
  });

  const legendGroup = new THREE.Group();
  legendGroup.name = 'jeep-apex-legend';
  legendGroup.visible = false;

  // 1) Illuminated brushed-24k-gold 7-slot grille + perimeter crown bar + twin gold headlight bezel rings
  for (let i = -3; i <= 3; i++) {
    const gx = i * 0.132;
    const slotFrame = new THREE.Mesh(rbox(0.094, 0.42, 0.024, 0.012, 2), matLegendGold);
    slotFrame.position.set(gx, 0.94, 2.272);
    const slotGlow = new THREE.Mesh(rbox(0.056, 0.36, 0.014, 0.008, 1), matLegendGlow);
    slotGlow.position.set(gx, 0.94, 2.281);
    legendGroup.add(slotFrame, slotGlow);
  }
  const grilleTopBar = new THREE.Mesh(rbox(1.12, 0.040, 0.036, 0.010, 1), matLegendGold);
  grilleTopBar.position.set(0, 1.185, 2.276);
  const grilleBotBar = new THREE.Mesh(rbox(1.08, 0.032, 0.032, 0.008, 1), matLegendGold);
  grilleBotBar.position.set(0, 0.705, 2.276);
  legendGroup.add(grilleTopBar, grilleBotBar);
  for (const side of [1, -1]) {
    const hlRing = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.016, 10, 24), matLegendGold);
    hlRing.position.set(side * 0.56, 0.96, 2.282);
    legendGroup.add(hlRing);
  }

  // 2) Hardcore Off-Road Hood Hardware: Steel Limb-Riser Cables w/ Gold Turnbuckles, Billet Hood Pins & Bolted Rock Deflector
  // Matte-carbon & gold-bolted front hood rock deflector lip (tough Dakar/overland nose protection)
  const hoodDeflector = new THREE.Mesh(rbox(1.12, 0.030, 0.13, 0.008, 2), matCarbon);
  hoodDeflector.position.set(0, 1.248, 2.145);
  hoodDeflector.rotation.x = 0.16;
  legendGroup.add(hoodDeflector);
  for (let i = -2; i <= 2; i++) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 6), matLegendGold);
    bolt.position.set(i * 0.22, 1.264, 2.135);
    legendGroup.add(bolt);
  }
  // Billet gold-anodized quick-release hood latches & limb-riser cables stretching from hood corners to roof rack!
  for (const side of [1, -1]) {
    // Heavy billet hood hold-down pin & latch plate
    const latchPlate = new THREE.Mesh(rbox(0.068, 0.016, 0.11, 0.004, 1), matLegendGold);
    latchPlate.position.set(side * 0.60, 1.245, 2.02);
    const latchPin = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.032, 8), matChrome);
    latchPin.position.set(side * 0.60, 1.262, 2.02);
    // Steel limb-riser cable deflecting branches over the windshield (anchor bracket + taut steel wire + brass turnbuckle)
    const pHood = new THREE.Vector3(side * 0.74, 1.225, 2.04);
    const pRoof = new THREE.Vector3(side * 0.74, 1.985, 0.50);
    const pMid = pHood.clone().lerp(pRoof, 0.26);
    const pMidEnd = pHood.clone().lerp(pRoof, 0.40);
    const hoodEye = new THREE.Mesh(rbox(0.044, 0.034, 0.064, 0.006, 1), matLegendGold);
    hoodEye.position.copy(pHood);
    const roofEye = new THREE.Mesh(rbox(0.044, 0.034, 0.064, 0.006, 1), matLegendGold);
    roofEye.position.copy(pRoof);
    const riserCable = makeTubeBetween(pHood, pRoof, 0.0075, matSteel, 8);
    const turnbuckle = makeTubeBetween(pMid, pMidEnd, 0.0155, matLegendGold, 8);
    legendGroup.add(latchPlate, latchPin, hoodEye, roofEye, riserCable, turnbuckle);
  }

  // 3) Twin Vertical Heritage 24k Gold & Chrome Exhaust Stacks (dramatic silhouette from rear chase & side!)
  const legendStackCores = [];
  for (const side of [1, -1]) {
    const sx = side * 0.865;
    const sz = -1.86;
    // Lower elbow emerging cleanly from the rear quarter flank
    const elbow = makeTubeBetween(
      new THREE.Vector3(side * 0.74, 0.88, sz),
      new THREE.Vector3(sx, 0.96, sz),
      0.042, matDarkSteel, 10,
    );
    // Main tall vertical chrome-steel exhaust riser
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.044, 1.24, 14), matChrome);
    pipe.position.set(sx, 1.56, sz);
    // Perforated brushed-24k-gold heat-shield sleeve + 3 billet clamp bands
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.86, 16), matLegendGold);
    shield.position.set(sx, 1.48, sz);
    for (const cy of [1.08, 1.48, 1.88]) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.009, 8, 16), matLegendObsidian);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(sx, cy, sz);
      legendGroup.add(collar);
    }
    // Swept miter-cut gilded exhaust tip angled slightly aft & outward
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.042, 0.20, 14), matLegendGold);
    tip.position.set(sx + side * 0.025, 2.22, sz - 0.035);
    tip.rotation.set(-0.34, 0, -side * 0.24);
    const tipRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 16), matChrome);
    tipRim.position.set(sx + side * 0.048, 2.30, sz - 0.068);
    tipRim.rotation.set(Math.PI / 2 - 0.34, 0, -side * 0.24);
    const tipCore = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), matLegendStackGlow);
    tipCore.position.set(sx + side * 0.046, 2.295, sz - 0.065);
    tipCore.rotation.set(-Math.PI / 2 - 0.34, 0, -side * 0.24);
    legendStackCores.push(tipCore);
    // Upper cab-corner billet stabilizer bracket
    const brk = makeTubeBetween(
      new THREE.Vector3(side * 0.77, 1.84, sz),
      new THREE.Vector3(sx, 1.84, sz),
      0.016, matLegendGold, 8,
    );
    legendGroup.add(elbow, pipe, shield, tip, tipRim, tipCore, brk);
  }

  // 4) Rugged Dakar Bolted Spare-Wheel Lock Ring, Crossed Steel Tie-Downs & Quick-Release Spinner (standard 4x4 rear!)
  const legendSpareCover = new THREE.Group();
  const scRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.034, 10, 28), matCarbon);
  scRing.position.set(0, 0, -0.134);
  const scGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.016, 8, 28), matLegendGold);
  scGoldRim.position.set(0, 0, -0.132);
  // 8 heavy bronze hex lug bolts around the outer beadlock armor ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 6), matLegendGold);
    lug.rotation.x = Math.PI / 2;
    lug.position.set(Math.cos(a) * 0.32, Math.sin(a) * 0.32, -0.156);
    legendSpareCover.add(lug);
  }
  // Heavy crossed tubular X-straps & billet gold 3-spoke Dakar quick-release spinner hub
  for (const ang of [Math.PI / 4, -Math.PI / 4]) {
    const strap = new THREE.Mesh(rbox(0.64, 0.048, 0.026, 0.006, 1), matDarkSteel);
    strap.rotation.z = ang;
    strap.position.set(0, 0, -0.146);
    legendSpareCover.add(strap);
  }
  const scHub = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.046, 12), matLegendGold);
  scHub.rotation.x = Math.PI / 2;
  scHub.position.set(0, 0, -0.155);
  const scSpinner = new THREE.Mesh(rbox(0.24, 0.036, 0.032, 0.008, 1), matLegendGold);
  scSpinner.position.set(0, 0, -0.175);
  // Compact amber Baja dust-light bar mounted along upper spare carrier
  const scDustBar = new THREE.Mesh(rbox(0.28, 0.044, 0.042, 0.008, 1), matCarbon);
  scDustBar.position.set(0, 0.36, -0.11);
  const scDustLens = new THREE.Mesh(rbox(0.24, 0.026, 0.016, 0.004, 1), matLegendGlow);
  scDustLens.position.set(0, 0.36, -0.134);
  legendSpareCover.add(scRing, scGoldRim, scHub, scSpinner, scDustBar, scDustLens);
  legendSpareCover.position.set(sparePos[0], sparePos[1], sparePos[2] - 0.04);
  legendGroup.add(legendSpareCover);

  // 4b) Rugged Bolted 6x6 Tailgate Armor Plate, 5-Cell Amber Baja Chase Bar & Heavy Bed-Rail Armor
  const legendBedTrim = new THREE.Group();
  legendBedTrim.visible = false;
  const tgArmor = new THREE.Mesh(rbox(1.32, 0.22, 0.034, 0.008, 2), matCarbon);
  tgArmor.position.set(0, 0.94, -3.735);
  const tgFrameTop = new THREE.Mesh(rbox(1.36, 0.026, 0.042, 0.006, 1), matLegendGold);
  tgFrameTop.position.set(0, 1.055, -3.735);
  const tgFrameBot = new THREE.Mesh(rbox(1.36, 0.026, 0.042, 0.006, 1), matLegendGold);
  tgFrameBot.position.set(0, 0.825, -3.735);
  // 5-cell recessed amber Baja rally chase LED bar across the armored tailgate
  for (let i = -2; i <= 2; i++) {
    const cellBox = new THREE.Mesh(rbox(0.18, 0.072, 0.024, 0.006, 1), matChassisBlack);
    cellBox.position.set(i * 0.22, 0.94, -3.752);
    const cellLed = new THREE.Mesh(rbox(0.145, 0.046, 0.016, 0.004, 1), matLegendGlow);
    cellLed.position.set(i * 0.22, 0.94, -3.760);
    legendBedTrim.add(cellBox, cellLed);
  }
  // 4 heavy gold hex anchor bolts on the tailgate armor corners
  for (const bx of [-0.60, 0.60]) {
    for (const by of [0.87, 1.01]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.022, 6), matLegendGold);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(bx, by, -3.754);
      legendBedTrim.add(bolt);
    }
  }
  const tgLipGold = new THREE.Mesh(rbox(1.70, 0.032, 0.12, 0.008, 1), matLegendGold);
  tgLipGold.position.set(0, 1.22, -3.68);
  legendBedTrim.add(tgArmor, tgFrameTop, tgFrameBot, tgLipGold);
  for (const side of [1, -1]) {
    const bedRailGold = new THREE.Mesh(rbox(0.14, 0.032, 1.66, 0.008, 1), matLegendGold);
    bedRailGold.position.set(side * 0.80, 1.24, -2.90);
    const sideGoldLine = new THREE.Mesh(rbox(0.022, 0.038, 1.54, 0.006, 1), matLegendGold);
    sideGoldLine.position.set(side * 0.86, 1.07, -2.90);
    const bedTailRing = new THREE.Mesh(rbox(0.145, 0.28, 0.032, 0.010, 1), matLegendGold);
    bedTailRing.position.set(side * 0.78, 0.92, -3.735);
    legendBedTrim.add(bedRailGold, sideGoldLine, bedTailRing);
  }
  legendGroup.add(legendBedTrim);

  // 5) Brushed-24k-Gold Roof Crown Rails, Rear Tail-Lamp Gold Bezels, Fender Louver Badges & Illuminated Side Sill Blades
  for (const side of [1, -1]) {
    // Roof crown accent rail running along both sides of the expedition rack
    const crownRail = new THREE.Mesh(rbox(0.038, 0.038, 2.38, 0.010, 1), matLegendGold);
    crownRail.position.set(side * 0.75, 2.025, -0.76);
    // Gold rear taillight bezel frames (standard rear)
    const tlFrame = new THREE.Mesh(rbox(0.15, 0.26, 0.032, 0.010, 1), matLegendGold);
    tlFrame.position.set(side * 0.735, 0.95, -2.065);
    // Sculpted 24k gold side fender louver plaques + mirror accent caps
    const fenderBadge = new THREE.Mesh(rbox(0.026, 0.082, 0.34, 0.008, 1), matLegendGold);
    fenderBadge.position.set(side * 0.815, 1.08, 1.38);
    const badgeGlow = new THREE.Mesh(rbox(0.014, 0.024, 0.24, 0.004, 1), matLegendGlow);
    badgeGlow.position.set(side * 0.830, 1.08, 1.38);
    // Full-length brushed-gold side sill running blade + warm glowing ambient strip underneath
    const sillBlade = new THREE.Mesh(rbox(0.10, 0.048, 2.12, 0.012, 2), matLegendGold);
    sillBlade.position.set(side * 0.875, 0.49, -0.02);
    const sillGlow = new THREE.Mesh(rbox(0.055, 0.024, 1.96, 0.006, 1), matLegendGlow);
    sillGlow.position.set(side * 0.875, 0.455, -0.02);
    legendGroup.add(crownRail, tlFrame, fenderBadge, badgeGlow, sillBlade, sillGlow);
  }
  const crownRearBar = new THREE.Mesh(rbox(1.54, 0.040, 0.044, 0.010, 1), matLegendGold);
  crownRearBar.position.set(0, 2.025, -1.94);
  legendGroup.add(crownRearBar);

  // 6) Sleek Matte-Carbon & 24k Gold Expedition Flat-Panel Satcom + Twin Heritage Brass Roof Rally Spotlights
  const satMount = new THREE.Mesh(rbox(0.56, 0.042, 0.42, 0.012, 2), matLegendObsidian);
  satMount.position.set(0, 1.98, -1.16);
  const satPanel = new THREE.Mesh(rbox(0.48, 0.024, 0.34, 0.008, 1), matLegendObsidian);
  satPanel.position.set(0, 2.012, -1.16);
  const satTrim = new THREE.Mesh(rbox(0.55, 0.022, 0.41, 0.008, 1), matLegendGold);
  satTrim.position.set(0, 1.998, -1.16);
  const legendDish = new THREE.Group();
  legendDish.position.set(0, 2.025, -1.16);
  const satBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.028, 0.062, 12), matLegendGlow);
  satBeacon.position.set(0, 0.030, 0);
  legendDish.add(satBeacon);
  legendGroup.add(satMount, satPanel, satTrim, legendDish);
  for (const side of [1, -1]) {
    const rCan = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.076, 0.11, 16), matLegendObsidian);
    rCan.rotation.x = Math.PI / 2;
    rCan.position.set(side * 0.54, 2.045, 0.48);
    const rRim = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.018, 10, 20), matLegendGold);
    rRim.position.set(side * 0.54, 2.045, 0.538);
    const rLens = new THREE.Mesh(new THREE.CircleGeometry(0.088, 16), matLegendGlow);
    rLens.position.set(side * 0.54, 2.045, 0.542);
    legendGroup.add(rCan, rRim, rLens);
  }

  // 7) 4-Wheel Golden Rock-Crawler Underglow Pods + PointLight + Soft Radial Ground Aura Pool
  for (const fz of [frontAxleZ, rearAxleZ]) {
    for (const side of [1, -1]) {
      const rockPod = new THREE.Mesh(rbox(0.09, 0.028, 0.16, 0.006, 1), matLegendGlow);
      rockPod.position.set(side * 0.72, 0.52, fz);
      legendGroup.add(rockPod);
    }
  }
  const legendUnderglow = new THREE.PointLight(0xffcb5c, 0, 15.0, 1.55);
  legendUnderglow.position.set(0, 0.42, -0.2);
  bodyLift.add(legendUnderglow);
  bodyLift.add(prepShadows(legendGroup));

  // Soft additive radial golden ground-reflection pool beneath the rig (mounted on root so it hugs ground cleanly!)
  const auraCanvas = document.createElement('canvas');
  auraCanvas.width = 128; auraCanvas.height = 128;
  const actx = auraCanvas.getContext('2d');
  const ag = actx.createRadialGradient(64, 64, 6, 64, 64, 62);
  ag.addColorStop(0.0, 'rgba(255, 210, 96, 0.72)');
  ag.addColorStop(0.45, 'rgba(246, 182, 58, 0.36)');
  ag.addColorStop(0.80, 'rgba(220, 146, 36, 0.10)');
  ag.addColorStop(1.0, 'rgba(220, 146, 36, 0.0)');
  actx.fillStyle = ag;
  actx.fillRect(0, 0, 128, 128);
  const auraTex = new THREE.CanvasTexture(auraCanvas);
  const matLegendAura = new THREE.MeshBasicMaterial({
    map: auraTex,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const legendGroundAura = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.0), matLegendAura);
  legendGroundAura.rotation.x = -Math.PI / 2;
  legendGroundAura.position.set(0, 0.045, -0.15);
  legendGroundAura.visible = false;
  legendGroundAura.renderOrder = 1;
  root.add(legendGroundAura);

  // 4. Animated Dual Windshield Wipers (mounted parallel to the tilted Wrangler windshield glass!)
  // Windshield plane runs from y=1.20, z=0.785 up to y=1.79, z=0.505 -> tilt back ~0.44 rad around X
  const wiperArms = [];
  const wiperArmGeo = new THREE.BoxGeometry(0.24, 0.014, 0.012);
  const wiperBladeGeo = new THREE.BoxGeometry(0.42, 0.012, 0.016);
  for (const wx of [0.24, -0.32]) {
    const tiltFrame = new THREE.Group();
    tiltFrame.position.set(wx, 1.235, 0.792);
    tiltFrame.rotation.x = -0.44;
    const pivot = new THREE.Group();
    pivot.rotation.z = 0.22; // parked resting angle across lower windshield
    const arm = new THREE.Mesh(wiperArmGeo, matTrimBlack);
    arm.position.set(0.12, 0, 0.006);
    const blade = new THREE.Mesh(wiperBladeGeo, matTrimBlack);
    blade.position.set(0.25, 0.012, 0.002);
    pivot.add(arm, blade);
    tiltFrame.add(pivot);
    bodyLift.add(tiltFrame);
    wiperArms.push(pivot);
  }
  let wiperPhase = 0;

  // Animated 3-spoke Jeep steering wheel mounted on tilted steering column
  const steeringMount = new THREE.Group();
  steeringMount.position.set(...steeringPivot);
  steeringMount.rotation.x = 0.36;
  bodyLift.add(steeringMount);
  const steeringWheel = addMesh(steeringMount, jeep.steeringWheel, materials.jeepPaint, { name: 'jeep-steering-wheel' });

  // Sculpted animated driver (legs, torso/arms, head with aviator sunglasses)
  const driver = buildDriver();
  const driverRoot = new THREE.Group();
  driverRoot.name = 'jeep-driver';
  bodyLift.add(driverRoot);
  addMesh(driverRoot, driver.legs, materials.driverMat, { name: 'jeep-driver-legs' });

  const driverTorso = new THREE.Group();
  driverTorso.position.set(...DRIVER_TORSO_PIVOT);
  driverRoot.add(driverTorso);
  addMesh(driverTorso, driver.torso, materials.driverMat, { name: 'jeep-driver-torso' });

  const driverHead = new THREE.Group();
  driverHead.position.set(
    DRIVER_HEAD_PIVOT[0] - DRIVER_TORSO_PIVOT[0],
    DRIVER_HEAD_PIVOT[1] - DRIVER_TORSO_PIVOT[1],
    DRIVER_HEAD_PIVOT[2] - DRIVER_TORSO_PIVOT[2],
  );
  driverTorso.add(driverHead);
  addMesh(driverHead, driver.head, materials.driverMat, { name: 'jeep-driver-head' });

  // Road contact shadow directly beneath the Jeep
  const contact = createContactShadow(ctx);
  scene.add(contact.mesh);

  // ---------------------------------------------------------------- lamps: halos & dual headlight beams
  const halos = [];
  const haloMaterial = materials.haloMaterial();
  const addHalo = (position, size, colour, strength, facing) => {
    const sprite = new THREE.Sprite(haloMaterial);
    sprite.position.set(...position);
    sprite.scale.setScalar(size);
    sprite.renderOrder = 4;
    sprite.userData = { halo: 0, haloColour: new THREE.Color(...colour) };
    bodyLift.add(sprite);
    halos.push({ sprite, strength, facing });
  };
  addHalo([JEEP_ANCHORS.headlampLeft[0], 0.94, JEEP_ANCHORS.headlampLeft[2] + 0.05], 1.15, [1.0, 0.86, 0.62], 1.85, 1);
  addHalo([JEEP_ANCHORS.headlampRight[0], 0.94, JEEP_ANCHORS.headlampRight[2] + 0.05], 1.15, [1.0, 0.86, 0.62], 1.85, 1);
  addHalo([0.53, 0.545, 2.48], 0.52, [1.0, 0.64, 0.22], 0.9, 1);
  addHalo([-0.53, 0.545, 2.48], 0.52, [1.0, 0.64, 0.22], 0.9, 1);
  addHalo([JEEP_ANCHORS.tailLeft[0], JEEP_ANCHORS.tailLeft[1], JEEP_ANCHORS.tailLeft[2] - 0.06], 0.62, [1.0, 0.07, 0.04], 1.15, -1);
  addHalo([JEEP_ANCHORS.tailRight[0], JEEP_ANCHORS.tailRight[1], JEEP_ANCHORS.tailRight[2] - 0.06], 0.62, [1.0, 0.07, 0.04], 1.15, -1);
  addHalo([0, 1.555, -2.33], 0.34, [1.0, 0.07, 0.04], 0.65, -1);

  // Automotive low-beam headlight illuminating the road ahead at dusk & in tunnels
  const headlight = new THREE.SpotLight(0xffe5b8, 0, 95, 0.56, 0.92, 1.65);
  headlight.name = 'jeep-headlight';
  scene.add(headlight, headlight.target);

  // Dedicated long-range Distance Light (High Beam): focused throw down roads/trails, hill-occluded so it never flashes through ridges
  const highBeamLight = new THREE.SpotLight(0xfff4df, 0, 190, 0.42, 0.84, 1.42);
  highBeamLight.name = 'jeep-high-beam';
  scene.add(highBeamLight, highBeamLight.target);

  // High-output roof LED expedition lightbar beam (enabled when Lightbar >= 1 and in HIGH + LED mode)
  const lightbarSpot = new THREE.SpotLight(0xfff7e6, 0, 175, 0.66, 0.88, 1.50);
  lightbarSpot.name = 'jeep-lightbar-spot';
  scene.add(lightbarSpot, lightbarSpot.target);

  // Subtle warm interior dashboard glow at dusk/night
  const cabinLight = new THREE.PointLight(0xffbe7a, 0, 3.5, 2.0);
  cabinLight.position.set(0.15, 1.25, 0.28);
  bodyLift.add(cabinLight);

  let activeUpgrades = {
    tireLevel: 0, liftLevel: 0, powertrainLevel: 0,
    tireScale: 1, tireWidthScale: 1, trackExtra: 0, liftHeight: 0, snorkelLevel: 0, lightbarLevel: 0, highBeam: false, lightbarOn: false,
    isMonster: false, isSixBySix: false, isAmphibious: false, hasExocage: false, hasStinger: false, isLegend: false,
  };

  /** Apply live 3D visual upgrades directly onto the Jeep (5 Garage tracks + 5 dramatic Apex Evolutions!). */
  function applyUpgrades(cap) {
    if (!cap) return;
    activeUpgrades = { ...activeUpgrades, ...cap };
    const ts = activeUpgrades.tireScale || 1;
    const tw = activeUpgrades.tireWidthScale || 1;
    const trackExtra = activeUpgrades.trackExtra || 0;
    const lift = activeUpgrades.liftHeight || 0;
    const isMonster = !!activeUpgrades.isMonster;
    const isSixBySix = !!activeUpgrades.isSixBySix;
    const tireLv = activeUpgrades.tireLevel ?? (ts >= 1.22 ? 3 : ts >= 1.14 ? 2 : ts >= 1.06 ? 1 : 0);
    const liftLv = activeUpgrades.liftLevel ?? (lift >= 0.25 ? 3 : lift >= 0.16 ? 2 : lift > 0.02 ? 1 : 0);
    const powLv = activeUpgrades.powertrainLevel ?? 0;
    const tireLift = (ts - 1) * wheelRadius;
    const totalLift = lift + tireLift;

    // Lift body, interior, driver, lamps, spare & accessories cleanly above axles
    bodyLift.position.y = totalLift;
    consist.vehicles[0].liftY = totalLift;
    consist.vehicles[0].isMonster = isMonster;
    consist.vehicles[0].isSixBySix = isSixBySix;
    consist.vehicles[0].hasStinger = !!activeUpgrades.hasStinger;

    // Scale all 4 (or 6 for 6×6!) rolling wheels — swaps ALL 6 to 66" BKT chevron wheels for 6×6 MONSTER TRUCK!
    for (const r of wheelRecords) {
      r.pivot.visible = !r.isTandem || isSixBySix;
      const halfTrack = isMonster ? (trackHalfW + 0.35) : (trackHalfW + (tw - 1) * 0.14 + trackExtra);
      r.pivot.position.set(r.side * halfTrack, wheelRadius * ts, r.z);
      r.wheelMesh.visible = !isMonster;
      r.wheelMesh.scale.set(tw, ts, ts);
      if (r.monsterWheel) r.monsterWheel.visible = isMonster;
    }
    // Hide tailgate spare when 6×6 armored pickup bed is mounted (bed carries its own angled overland spare!)
    const isLegend = !!activeUpgrades.isLegend;
    spare.visible = !isSixBySix;
    const spareTs = isMonster ? Math.min(ts, 1.24) : ts;
    const spareTw = isMonster ? Math.min(tw, 1.28) : tw;
    spare.scale.set(spareTw, spareTs, spareTs);
    spare.position.set(sparePos[0], sparePos[1] + (spareTs - 1) * wheelRadius * 0.4, sparePos[2] - (spareTw - 1) * 0.08);
    const ringMat = isLegend ? matLegendGold : (tireLv >= 3 ? matCoilGold : tireLv >= 2 ? matBrass : matDarkSteel);
    for (let i = 0; i < wheelUpgradeRings.length; i++) {
      wheelUpgradeRings[i].kit.visible = !isMonster && (tireLv >= 1 || isLegend);
      wheelUpgradeRings[i].ring.material = ringMat;
      wheelUpgradeHubs[i].visible = !isMonster && (tireLv >= 3 || isLegend);
      wheelUpgradeHubs[i].material = isLegend ? matLegendGold : matCoilRed;
    }

    // 1927 Legend: transform 66" Monster rims & Rockwell hubs to 24k brushed gold, upgrade body clearcoat & shader pinstripes!
    if (materials.jeepUniforms) materials.jeepUniforms.uLegend.value = isLegend ? 1 : 0;
    matBodyOlive.roughness = isLegend ? 0.22 : 0.36;
    matBodyOlive.metalness = isLegend ? 0.56 : 0.22;
    matBodyOlive.clearcoat = isLegend ? 0.92 : 0.45;
    matMonsterRim.color.setHex(isLegend ? 0xe6b84c : 0x7e8792);
    matMonsterRim.roughness = isLegend ? 0.20 : 0.28;
    matMonsterRim.metalness = isLegend ? 0.92 : 0.82;

    // Show & stretch Fox/King coilovers for regular lift; replace with full Monster Truck subframe when Monster is active!
    monsterSubframe.visible = isMonster;
    monsterStacks.visible = isMonster;
    liftCoils.visible = !isMonster && (liftLv >= 1 || lift > 0.02);
    if (liftCoils.visible) {
      const sy = 1 + lift * 2.5;
      const coilMat = (liftLv >= 3 || isLegend) ? matCoilGold : matCoilRed;
      const showLongArm = liftLv >= 2;
      const showPortal = liftLv >= 3;
      for (let i = 0; i < coilWraps.length; i++) {
        coilWraps[i].position.y = wheelRadius * ts + 0.14 + lift * 0.42;
        coilWraps[i].scale.set(1, sy, 1);
        coilSpringMeshes[i].material = coilMat;
        coilResGroups[i].visible = showLongArm;
        coilLongArms[i].visible = showLongArm;
        coilLongArms[i].material = coilMat;
        coilPortalBoxes[i].visible = showPortal;
      }
    }

    // Toggle remaining 4 dramatic Apex Evolution 3D kits!
    sixBySixAxle.visible = isSixBySix;
    sixBySixBody.visible = isSixBySix;
    axle3Wrap.position.y = wheelRadius * ts;
    exocageGroup.visible = !!activeUpgrades.hasExocage;
    stingerGroup.visible = !!activeUpgrades.hasStinger;
    legendGroup.visible = isLegend;
    legendSpareCover.visible = isLegend && !isSixBySix;
    legendSpareCover.position.set(spare.position.x, spare.position.y, spare.position.z - 0.03 * spareTw);
    legendSpareCover.scale.set(spareTs, spareTs, spareTw);
    legendBedTrim.visible = isLegend && isSixBySix;
    legendGroundAura.visible = isLegend;
    legendGroundAura.scale.set(isMonster ? 1.28 : 1.0, isSixBySix ? 1.34 : 1.0, 1);
    legendGroundAura.position.z = isSixBySix ? -0.68 : -0.15;

    // Show Powertrain & 4L hardware (hide regular hood scoop if twin-turbo exo-scoops are active so they never overlap)
    dualExhaust.visible = powLv >= 1;
    quadExhaust.visible = powLv >= 3;
    hoodScoop.visible = powLv >= 2 && !activeUpgrades.hasExocage;
    scoopTrim.visible = powLv >= 3;
    badges392.visible = powLv >= 3;
    scoopShell.scale.set(powLv >= 3 ? 1.12 : 1.0, powLv >= 3 ? 1.25 : 1.0, powLv >= 3 ? 1.08 : 1.0);

    // Show A-pillar raised snorkel (Lv 1 louvered ram-head, Lv 2 clear-bowl 8-vane cyclone head)
    snorkelGroup.visible = activeUpgrades.snorkelLevel >= 1;
    snRamHead.visible = activeUpgrades.snorkelLevel === 1;
    snCyclone.visible = activeUpgrades.snorkelLevel >= 2;

    // Show roof LED lightbar (Lv 1 beveled 14-LED bar, Lv 2 wide bar + A-pillar ditch pods + rear chase pods + terrain scanner)
    lightbarGroup.visible = activeUpgrades.lightbarLevel >= 1;
    const wide = activeUpgrades.lightbarLevel >= 2 ? 1.08 : 1.0;
    lbHousing.scale.set(wide, 1, 1);
    lbLens.scale.set(wide, 1, 1);
    ditchPods.visible = activeUpgrades.lightbarLevel >= 2;
    const ledMat = activeUpgrades.lightbarOn ? matLedOn : matLedOff;
    const chaseMat = (activeUpgrades.lightbarOn || activeUpgrades.highBeam) ? matAmberOn : matAmberOff;
    for (const c of lbCellMeshes) c.material = ledMat;
    for (const l of ditchLenses) l.material = ledMat;
    for (const r of chaseLenses) r.material = chaseMat;
  }

  // ---------------------------------------------------------------- baked hill shadows along the road
  const horizons = new Map();
  function horizonAt(z) {
    for (const c of horizons.values()) {
      const row = (z - c.z0) / 2;
      if (row >= 0 && row <= c.values.length - 1) {
        const i = Math.min(c.values.length - 2, Math.floor(row));
        return c.values[i] + (c.values[i + 1] - c.values[i]) * (row - i);
      }
    }
    return null;
  }

  const point = new THREE.Vector3(), toCamera = new THREE.Vector3();
  const wheelWorld = new THREE.Vector3();
  let snap = true;
  let wheelAngle = 0;
  let mudLevel = 0;
  let bodyPitch = 0;
  let bodyRoll = 0;
  const wheelTravel = [0, 0, 0, 0, 0, 0];

  function setStyle({ paintHex = null, roofHex = null, plate = null } = {}) {
    const ju = materials.jeepUniforms;
    if (ju) {
      if (paintHex !== null) {
        ju.uBodyColor.value.set(paintHex);
        ju.uBodyTintOn.value = 1;
        matBodyOlive.color.set(paintHex);
      }
      if (roofHex !== null) {
        ju.uRoofColor.value.set(roofHex);
        ju.uRoofTintOn.value = 1;
      }
    }
    if (plate !== null) jeepTextures.setPlateText(plate);
  }

  function washMud() {
    mudLevel = 0;
    if (materials.jeepUniforms) materials.jeepUniforms.uMud.value = 0;
  }

  function placeVehicle(frame) {
    const v = consist.vehicles[0];
    root.position.set(v.position.x - (frame.originX || 0), v.position.y, v.position.z - frame.originZ);
    root.quaternion.copy(v.quaternion);

    const base = frame.params.lamps;
    const line = terrain.lineStateAt(v.position.z);
    let depth = 0;
    if (line.tunnel) depth = smoothstep(-4, 16, Math.min(v.position.z - line.span[0], line.span[1] - v.position.z));
    const highBeam = !!activeUpgrades.highBeam;
    state.onBridge = !!line.bridge;
    state.lamps = Math.max(base, depth * 0.95, highBeam ? 1.0 : 0);
    state.skyOpen = 1 - 0.92 * depth;
    let h = line.bridge ? -1 : horizonAt(v.position.z);
    if (h === null) h = -1;
    state.horizon = snap ? h : state.horizon + (h - state.horizon) * (1 - Math.exp(-frame.dt * 6));
    const brakeBoost = frame.braking ? 1.0 : 0.38;
    tailState.lamps = Math.max(brakeBoost, state.lamps);
    tailState.skyOpen = state.skyOpen;
    tailState.horizon = state.horizon;
  }

  function animate(frame) {
    const v = consist.vehicles[0];
    const t = frame.time;
    const dt = frame.dt || 0;
    const absSpd = Math.abs(frame.speed || 0);
    const tireScale = activeUpgrades.tireScale ?? 1.0;
    const liftH = activeUpgrades.liftHeight ?? 0;
    const baseWheelY = wheelRadius * tireScale;
    const baseBodyY = liftH + (tireScale - 1.0) * wheelRadius;

    wheelAngle = (wheelAngle + (frame.speed * dt) / (WHEEL_RADIUS * tireScale)) % (Math.PI * 2);
    for (const w of spinningWheels) w.rotation.x = wheelAngle;
    for (const p of frontSteerPivots) p.rotation.y = v.steerAngle;
    steeringWheel.rotation.z = -v.steerAngle * 3.8;

    // Independent 4-wheel (or 6-wheel 6×6!) suspension articulation against rendered terrain + dynamic chassis pitch/roll!
    const suspBlend = snap ? 1 : (1 - Math.exp(-dt * 16));
    let avgTravel = 0;
    let activeWheels = 0;
    const isFloating = !!v.floating;
    for (let i = 0; i < wheelRecords.length; i++) {
      const wr = wheelRecords[i];
      if (!wr.pivot.visible) continue;
      let targetTravel = 0;
      if (!isFloating) {
        consist.localToWorld(0, wr.side * (trackHalfW + (activeUpgrades.trackExtra || 0)), 0, wr.z, wheelWorld);
        const gh = consist.groundHeightAt(wheelWorld.x, wheelWorld.z, v.onBridge || v.inTunnel, v.position.y);
        targetTravel = clamp(gh - wheelWorld.y, -0.14, 0.14);
      }
      wheelTravel[i] += (targetTravel - wheelTravel[i]) * suspBlend;
      wr.pivot.position.y = baseWheelY + wheelTravel[i];
      avgTravel += wheelTravel[i];
      activeWheels++;
    }
    avgTravel /= Math.max(1, activeWheels);

    // Apex live animations: molten twin-turbo vent glow & subtle Legend beacon pulse
    if (exocageGroup.visible) {
      const boost = frame.turboActive ?? 0;
      matTurboGlow.emissiveIntensity = 0.75 + boost * 3.8 + (absSpd / 45) * 0.6;
    }
    if (legendGroup.visible) {
      legendDish.rotation.y = Math.sin(t * 0.55) * 0.45;
      const pulse = 0.88 + 0.12 * Math.sin(t * 2.4);
      const boost = frame.turboActive ?? 0;
      matLegendGlow.emissiveIntensity = 1.95 * pulse;
      matLegendStackGlow.emissiveIntensity = 1.15 + boost * 3.4 + (absSpd / 35) * 1.1;
    }

    // Subtle squat under acceleration, nose-dive under braking, and body lean through corners
    const targetPitch = clamp(-(frame.accel || 0) * 0.0042 + (frame.braking ? 0.022 : 0), -0.048, 0.048);
    const targetRoll = clamp(-(v.steerAngle || 0) * Math.min(1, absSpd / 16) * 0.095, -0.065, 0.065);
    const bodyBlend = snap ? 1 : (1 - Math.exp(-dt * 8.5));
    bodyPitch += (targetPitch - bodyPitch) * bodyBlend;
    bodyRoll += (targetRoll - bodyRoll) * bodyBlend;
    bodyLift.position.y = baseBodyY + avgTravel * 0.35;
    bodyLift.rotation.x = bodyPitch;
    bodyLift.rotation.z = bodyRoll;

    // Dynamic mud splatter accumulation in mud/dirt + natural wash-off when fording water or driving in rain!
    const surfId = frame.surface?.id ?? 'asphalt';
    const rainNow = (frame.rain ?? 0) * (1 - clamp((frame.tunnelFactor ?? 0) * 1.8, 0, 1));
    if (dt > 0) {
      if (surfId === 'mud' && absSpd > 0.4) {
        mudLevel = Math.min(1, mudLevel + dt * (0.08 + Math.min(0.16, absSpd * 0.018)));
      } else if (surfId === 'dirt' && absSpd > 1.5) {
        mudLevel = Math.min(0.72, mudLevel + dt * Math.min(0.055, absSpd * 0.004));
      } else if (surfId === 'water') {
        mudLevel = Math.max(0, mudLevel - dt * (0.28 + Math.min(0.35, absSpd * 0.05)));
      } else if (rainNow > 0.15) {
        mudLevel = Math.max(0, mudLevel - dt * rainNow * 0.075);
      }
    }
    if (materials.jeepUniforms) {
      materials.jeepUniforms.uMud.value = mudLevel;
      materials.jeepUniforms.uWetCoat.value = clamp(Math.max(frame.wetness ?? 0, surfId === 'water' ? 0.95 : 0), 0, 1);
    }

    // Animated dual windshield wipers: sweep cleanly across the glass during rain, park smoothly when dry!
    if (rainNow > 0.06) {
      const rate = 2.6 + rainNow * 3.2; // gentle sweep in light rain, brisk continuous sweep in heavy storm
      wiperPhase = (wiperPhase + frame.dt * rate) % (Math.PI * 2);
      const sweep = 0.22 + (0.5 - 0.5 * Math.cos(wiperPhase)) * 1.56;
      for (const w of wiperArms) w.rotation.z = sweep;
    } else if (wiperPhase > 0.01) {
      // Return smoothly to parked position along the bottom of the windshield
      const k = 1 - Math.exp(-frame.dt * 6);
      for (const w of wiperArms) w.rotation.z += (0.22 - w.rotation.z) * k;
      if (Math.abs(wiperArms[0].rotation.z - 0.22) < 0.005) {
        wiperPhase = 0;
        for (const w of wiperArms) w.rotation.z = 0.22;
      }
    }

    // Driver animation: hide in first-person Driver's Seat (cab) so camera never clips head;
    // visible in all exterior shots & Passenger Seat (4)!
    driverRoot.visible = frame.shotId !== 'cab';
    if (driverRoot.visible) {
      const pace = Math.min(1, Math.abs(frame.speed) / 18);
      // Gentle breathing & natural cornering lean in torso
      driverTorso.rotation.x = 0.012 * Math.sin(t * 1.45) + 0.008 * pace * Math.sin(t * 5.2);
      driverTorso.rotation.z = -v.steerAngle * 0.24;
      // Head turns toward steering direction & glances subtly across the golden scenery
      driverHead.rotation.y = v.steerAngle * 1.15 + 0.06 * Math.sin(t * 0.42) * Math.sin(t * 0.19 + 0.8);
      driverHead.rotation.x = 0.022 * Math.sin(t * 0.77 + 1.2) - 0.02;
      driverHead.rotation.z = v.steerAngle * 0.16;
    }

    contact.update(frame, v);
  }

  const beamOrigin = new THREE.Vector3(), beamRay = new THREE.Vector3();
  let smoothBeamDist = 190;

  /**
   * Cheap 6-sample terrain occlusion probe along a headlight ray so unshadowed long-range spotlights
   * stop at hill crests and never punch through terrain to flash lightspots on distant hillsides.
   */
  function terrainBeamLimit(ox, oy, oz, dx, dy, dz, maxDist) {
    for (let d = 18; d <= maxDist; d += 22) {
      const sx = ox + dx * d;
      const sy = oy + dy * d;
      const sz = oz + dz * d;
      // Inside a tunnel bore, terrain.height() is the mountaintop overhead — never choke the beam!
      if (terrain.lineStateAt(sz).tunnel && Math.abs(sx - track.X(sz)) < 6.0) continue;
      const gh = terrain.height(sx, sz, true);
      if (gh > sy + 1.4) return Math.min(maxDist, d + 12);
    }
    return maxDist;
  }

  function lights(frame) {
    const v = consist.vehicles[0];
    const highBeam = !!activeUpgrades.highBeam;
    const lit = smoothstep(0.06, 0.72, state.lamps);
    const liftY = v.liftY || 0;

    const ox = frame.originX || 0;
    // Dipped low beam (near-field wide road coverage)
    consist.localToWorld(0, 0, 0.94 + liftY, 2.38, beamOrigin);
    headlight.position.set(beamOrigin.x - ox, beamOrigin.y, beamOrigin.z - frame.originZ);
    consist.localToWorld(0, 0, 0.35 + liftY, 24.0, point);
    headlight.target.position.set(point.x - ox, point.y, point.z - frame.originZ);
    headlight.target.updateMatrixWorld();
    headlight.intensity = highBeam ? 185 : 140 * lit;
    cabinLight.intensity = 0.55 * lit;
    legendUnderglow.intensity = activeUpgrades.isLegend ? (4.8 + 9.2 * lit) : 0;
    matLegendAura.opacity = activeUpgrades.isLegend ? (0.34 + 0.44 * lit) : 0;

    // Long-range Distance Light (High Beam) & Roof LED: terrain-occluded throw down roads, trails, and tunnels
    if (highBeam) {
      consist.localToWorld(0, 0, 0.98 + liftY, 2.40, beamOrigin);
      consist.localToWorld(0, 0, 0.15 + liftY, 64.0, point);
      beamRay.copy(point).sub(beamOrigin).normalize();
      const targetMax = terrainBeamLimit(beamOrigin.x, beamOrigin.y, beamOrigin.z, beamRay.x, beamRay.y, beamRay.z, 190);
      smoothBeamDist += (targetMax - smoothBeamDist) * (1 - Math.exp(-(frame.dt || 0.016) * 10));

      highBeamLight.position.set(beamOrigin.x - ox, beamOrigin.y, beamOrigin.z - frame.originZ);
      highBeamLight.target.position.set(point.x - ox, point.y, point.z - frame.originZ);
      highBeamLight.target.updateMatrixWorld();
      highBeamLight.distance = Math.max(36, smoothBeamDist);
      highBeamLight.intensity = 340;
    } else {
      highBeamLight.intensity = 0;
    }

    // Roof LED Expedition Lightbar SpotLight (positioned just ahead of roof header so it throws down trails without hotspotting the hood scoop)
    if (activeUpgrades.lightbarOn && activeUpgrades.lightbarLevel > 0) {
      consist.localToWorld(0, 0, 2.04 + liftY, 0.92, point);
      lightbarSpot.position.set(point.x - ox, point.y, point.z - frame.originZ);
      consist.localToWorld(0, 0, 0.05 + liftY, 46.0, point);
      lightbarSpot.target.position.set(point.x - ox, point.y, point.z - frame.originZ);
      lightbarSpot.target.updateMatrixWorld();
      lightbarSpot.distance = Math.min(175, Math.max(34, smoothBeamDist));
      lightbarSpot.intensity = activeUpgrades.lightbarLevel >= 2 ? 300 : 220;
    } else {
      lightbarSpot.intensity = 0;
    }

    for (const h of halos) {
      h.sprite.getWorldPosition(point);
      toCamera.copy(frame.camera.position).sub(point).normalize();
      const facing = smoothstep(-0.1, 0.78, toCamera.dot(v.forward) * h.facing);
      const level = h.facing < 0
        ? Math.max(frame.braking ? 0.85 : 0.18, state.lamps)
        : Math.max(highBeam ? 1.55 : 0.035, smoothstep(0.08, 0.82, state.lamps));
      h.sprite.userData.halo = h.strength * level * facing;
    }
  }

  function update(frame) {
    if (frame.jumped) snap = true;
    placeVehicle(frame);
    animate(frame);
    lights(frame);
    snap = false;
  }

  return {
    update,
    applyUpgrades,
    setStyle,
    washMud,
    get mud() { return mudLevel; },
    onJump(frame) { snap = true; update(frame); },
    onCut() { snap = true; },
    addChunk(data) {
      const { ground, z0, index } = data;
      if (!ground?.albedo) return;
      const values = new Float32Array(GROUND_ROWS);
      for (let j = 0; j < GROUND_ROWS; j++) values[j] = clamp(ground.albedo[(j * GROUND_COLS + GROUND_CENTER_COL) * 4 + 3], -1, 4);
      horizons.set(index, { z0, values });
    },
    removeChunk(index) { horizons.delete(index); },
  };
}
