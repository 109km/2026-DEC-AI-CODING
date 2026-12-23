// Hero landmarks for the Route 66 world: 1957 pink convertible & neon chrome cat diner
import * as THREE from 'three';
import { makeMat, makeEmissiveMat } from './worldHelpers.js';
import {
  getSoftShadowTexture,
  getDinerMarqueeTexture,
  getBrushedChromeRibTexture,
  getSidewalkTexture,
  getCheckerTexture,
  getDinerInteriorTexture,
  getConvertibleCabinMatTexture,
  getPleatedLeatherTexture,
  getGasPumpDialTexture,
  getGasGlobeTexture,
  getDinerDoorGlassTexture,
  getDashGaugeTexture,
  makeRoundedRectShape,
  makeRoundedPerimeterCurve,
} from './route66Textures.js';

export function buildSculpted1957Convertible() {
  const car = new THREE.Group();
  car.rotation.y = -0.09; // Gentle 3/4 parking angle showing both full side profile & iconic front grille/headlights!

  const cherryRed = new THREE.MeshPhysicalMaterial({
    color: 0xd42238,
    roughness: 0.16,
    metalness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const deepCherry = new THREE.MeshPhysicalMaterial({
    color: 0x991628,
    roughness: 0.26,
    metalness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  const creamCove = new THREE.MeshPhysicalMaterial({
    color: 0xfbf2df,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.7,
    clearcoatRoughness: 0.14,
  });
  const creamLeather = makeMat(0xf7ebd4, { roughness: 0.68 });
  const leatherStitch = makeMat(0xe5cfa8, { roughness: 0.76 });
  const cabinCarpet = makeMat(0x8a2434, { roughness: 0.86 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    emissive: 0x5c6b7e,
    emissiveIntensity: 0.36,
    roughness: 0.16,
    metalness: 0.64,
  });
  const goldBadgeMat = new THREE.MeshStandardMaterial({
    color: 0xffd25a,
    emissive: 0x8a5b14,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    metalness: 0.78,
  });
  const darkGrilleMat = makeMat(0x1e1a26, { roughness: 0.72, metalness: 0.2 });
  const tireMat = makeMat(0x211e27, { roughness: 0.86 });
  const whitewallMat = makeMat(0xfaf5eb, { roughness: 0.52 });
  const headlightMat = makeEmissiveMat(0xfff9dd, 0xffe08a, 1.45, 0.15);
  const taillightMat = makeEmissiveMat(0xff4a5c, 0xff162e, 1.35, 0.18);
  const windshieldMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbefff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });

  // A. MAIN FULL-LENGTH LOWER CHASSIS HULL (11.2 long x 4.25 wide -> spacious open cabin for ALL 7 Band Cats!)
  // Top flat cabin deck sits cleanly at y = -0.02 so Solo Cat and all 7 Band Cats stand flush at y = 0.00!
  const lowerHullGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(11.15, 4.1, 0.82), {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.18,
    bevelSegments: 5,
    curveSegments: 16,
  });
  lowerHullGeo.rotateX(Math.PI / 2);
  const lowerHull = new THREE.Mesh(lowerHullGeo, cherryRed);
  lowerHull.position.set(0.1, -0.18, 0);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  car.add(lowerHull);

  // Dark-cherry lower rocker underbody skirt
  const skirtGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.8, 3.85, 0.74), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 12,
  });
  skirtGeo.rotateX(Math.PI / 2);
  const skirt = new THREE.Mesh(skirtGeo, deepCherry);
  skirt.position.set(0.1, -1.04, 0);
  car.add(skirt);

  // B. OPEN CONVERTIBLE CABIN FLOOR, SIDE DOOR SILLS, TUFTED SEAT BACKREST & DASHBOARD! (x in [-3.20..+3.15])
  const cabinFloorMat = new THREE.MeshStandardMaterial({
    map: getConvertibleCabinMatTexture(),
    roughness: 0.78,
  });
  const cabinFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.25, 3.62), cabinFloorMat);
  cabinFloor.rotation.x = -Math.PI / 2;
  cabinFloor.position.set(-0.02, -0.002, 0);
  cabinFloor.receiveShadow = true;
  car.add(cabinFloor);
  // Subtle brushed chrome interior door sill threshold trim plates
  for (const side of [-1, 1]) {
    const sillPlate = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.015, 0.14), chromeMat);
    sillPlate.position.set(-0.02, 0.004, side * 1.76);
    car.add(sillPlate);
  }

  // Sculpted side door upper rails (front +Z sill slightly lower so cat paws & wooden fish stay 100% clear!)
  for (const side of [-1, 1]) {
    const sillH = side > 0 ? 0.22 : 0.34;
    const doorSill = new THREE.Mesh(new THREE.BoxGeometry(6.3, sillH, 0.24), cherryRed);
    doorSill.position.set(-0.02, sillH / 2 - 0.04, side * 1.96);
    doorSill.castShadow = true;
    car.add(doorSill);

    // Chrome top beltline strip along each door + full side flank!
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.35, 0.22, side * 2.02),
      new THREE.Vector3(-3.1, 0.22, side * 2.05),
      new THREE.Vector3(0.0, side > 0 ? 0.16 : 0.24, side * 2.07),
      new THREE.Vector3(3.15, 0.26, side * 2.04),
      new THREE.Vector3(5.38, 0.18, side * 1.98),
    ]);
    car.add(new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 32, 0.048, 8, false), chromeMat));

    // Iconic 1957 Two-Tone Cream Side Cove Panel framed by a sweeping chrome spear along BOTH flanks!
    const coveShape = new THREE.Shape();
    coveShape.moveTo(-4.95, -0.18);
    coveShape.quadraticCurveTo(-1.0, -0.26, 2.75, -0.08);
    coveShape.quadraticCurveTo(3.15, 0.02, 2.75, 0.14);
    coveShape.quadraticCurveTo(-1.2, 0.28, -4.95, 0.22);
    coveShape.quadraticCurveTo(-5.2, 0.02, -4.95, -0.18);
    const coveGeo = new THREE.ExtrudeGeometry(coveShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    const cove = new THREE.Mesh(coveGeo, creamCove);
    cove.position.set(0.0, -0.56, side > 0 ? 2.18 : -2.23);
    car.add(cove);

    // Lower gleaming chrome rocker molding strip along both full sides
    const rockerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.05, -0.96, side * 2.18),
      new THREE.Vector3(0.1, -0.96, side * 2.22),
      new THREE.Vector3(5.18, -0.96, side * 2.18),
    ]);
    car.add(new THREE.Mesh(new THREE.TubeGeometry(rockerCurve, 18, 0.055, 8, false), chromeMat));

    // Sculpted chrome exterior door handle & retro wing mirror on front door!
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.36, 5, 8), chromeMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0.45, -0.18, side * 2.26);
    car.add(handle);

    const mStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.26, 8), chromeMat);
    mStalk.rotation.x = side * 0.3;
    mStalk.position.set(3.05, 0.26, side * 2.08);
    car.add(mStalk);
    const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), chromeMat);
    mHead.scale.set(0.7, 0.85, 1.25);
    mHead.position.set(3.05, 0.4, side * 2.16);
    car.add(mHead);
  }

  // Plush cohesive sculpted 1957 tuck-and-roll pleated leather bench backrest tucked cleanly on the rear (-X)!
  const rearSeatGrp = new THREE.Group();
  rearSeatGrp.position.set(-3.08, 0.24, 0);
  const pleatedMat = new THREE.MeshStandardMaterial({
    map: getPleatedLeatherTexture(),
    roughness: 0.62,
  });
  const benchGeo = new THREE.BoxGeometry(0.38, 0.66, 3.48, 4, 4, 16);
  const benchMesh = new THREE.Mesh(benchGeo, pleatedMat);
  benchMesh.rotation.z = 0.22;
  benchMesh.castShadow = true;
  rearSeatGrp.add(benchMesh);
  // Smooth rounded cream top roll & chrome shoulder trim bar across the rear seat
  const topRoll = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 3.16, 8, 14), creamLeather);
  topRoll.rotation.x = Math.PI / 2;
  topRoll.position.set(-0.08, 0.34, 0);
  topRoll.castShadow = true;
  rearSeatGrp.add(topRoll);
  const seatChromeBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 3.24, 6, 10), chromeMat);
  seatChromeBar.rotation.x = Math.PI / 2;
  seatChromeBar.position.set(0.12, 0.42, 0);
  rearSeatGrp.add(seatChromeBar);
  car.add(rearSeatGrp);

  // Sleek folded cream convertible soft-top boot cover perched right behind the rear seat (-X)!
  const bootGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.62, 3.55, 0.24), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  bootGeo.rotateX(Math.PI / 2);
  const bootCover = new THREE.Mesh(bootGeo, creamLeather);
  bootCover.position.set(-3.56, 0.56, 0);
  bootCover.castShadow = true;
  car.add(bootCover);

  // C. SCULPTED FRONT HOOD (+X = +3.25..+5.70), EXACT-FIT PANORAMIC WINDSHIELD, DASHBOARD & STEERING WHEEL!
  const hoodGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(2.5, 3.88, 0.65), {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.14,
    bevelSegments: 5,
    curveSegments: 14,
  });
  hoodGeo.rotateX(Math.PI / 2);
  const hood = new THREE.Mesh(hoodGeo, cherryRed);
  hood.position.set(4.42, 0.34, 0);
  hood.castShadow = true;
  hood.receiveShadow = true;
  car.add(hood);

  // Twin chrome 1957 Bel Air hood wind-split rockets & center chrome hood spear!
  for (const hz of [-1.42, 1.42]) {
    const rocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 1.4, 6, 10), chromeMat);
    rocket.rotation.z = Math.PI / 2;
    rocket.position.set(4.56, 0.49, hz);
    car.add(rocket);
  }
  const centerSpear = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 1.7, 6, 10), chromeMat);
  centerSpear.rotation.z = Math.PI / 2;
  centerSpear.position.set(4.46, 0.49, 0);
  car.add(centerSpear);

  // Curved Cherry-Red & Chrome Dashboard Cowl + Gauge Cluster + Properly Mounted Steering Wheel!
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 3.58), cherryRed);
  dash.position.set(3.22, 0.24, 0);
  car.add(dash);
  const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 3.38), chromeMat);
  dashTrim.position.set(2.97, 0.27, 0);
  car.add(dashTrim);
  const dashGaugeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.26, 0.24),
    new THREE.MeshBasicMaterial({ map: getDashGaugeTexture() })
  );
  dashGaugeFace.rotation.y = -Math.PI / 2;
  dashGaugeFace.position.set(2.925, 0.27, 0);
  car.add(dashGaugeFace);

  // Vintage 1957 Two-Tone Steering Wheel mounted solidly INTO the dashboard cowl (+X)!
  const wheelGrp = new THREE.Group();
  wheelGrp.position.set(2.74, 0.44, -0.78);
  wheelGrp.rotation.y = Math.PI / 2;
  wheelGrp.rotation.x = -0.32;
  wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 10, 22), creamCove));
  wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 18), chromeMat));
  wheelGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), cherryRed));
  // Spoke bar across steering wheel
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.03), chromeMat);
  wheelGrp.add(spoke);
  // Column goes forward (+Z in local wheel space = +X in car space) right into the dashboard!
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.44, 8), chromeMat);
  steerCol.rotation.x = Math.PI / 2;
  steerCol.position.z = 0.22;
  wheelGrp.add(steerCol);
  car.add(wheelGrp);

  // Iconic 1950s Wrap-Around Panoramic Windshield: Glass & Chrome Frame generated from the EXACT SAME curve points!
  // Sits cleanly at x = +3.15..+3.55 -> ZERO overlap with Band cats AND 100% flush glass-to-frame fit!
  const wsGrp = new THREE.Group();
  const wsSegs = 20;
  const wsBotPts = [];
  const wsTopPts = [];
  for (let i = 0; i <= wsSegs; i++) {
    const u = i / wsSegs; // 0..1 across z from -1.96 to +1.96
    const s = u * 2 - 1; // -1..+1
    const zBot = s * 1.96;
    const zTop = s * 1.88;
    // Gentle authentic Bel Air panoramic wrap forward at center (+0.34), sweeping smoothly back toward cabin at top (-0.36)
    const bow = Math.cos(s * Math.PI * 0.5);
    const xBot = 3.16 + bow * 0.36;
    const xTop = 2.86 + bow * 0.32;
    const yBot = 0.42;
    const yTop = 1.24 + bow * 0.06;
    wsBotPts.push(new THREE.Vector3(xBot, yBot, zBot));
    wsTopPts.push(new THREE.Vector3(xTop, yTop, zTop));
  }

  // Exact-fit quad-strip glass geometry sharing the exact top & bottom frame vertices!
  const wsPositions = [];
  const wsIndices = [];
  for (let i = 0; i <= wsSegs; i++) {
    wsPositions.push(wsBotPts[i].x, wsBotPts[i].y, wsBotPts[i].z);
    wsPositions.push(wsTopPts[i].x, wsTopPts[i].y, wsTopPts[i].z);
    if (i < wsSegs) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      wsIndices.push(a, b, c, b, d, c);
    }
  }
  const wsGlassGeo = new THREE.BufferGeometry();
  wsGlassGeo.setAttribute('position', new THREE.Float32BufferAttribute(wsPositions, 3));
  wsGlassGeo.setIndex(wsIndices);
  wsGlassGeo.computeVertexNormals();
  wsGrp.add(new THREE.Mesh(wsGlassGeo, windshieldMat));

  // Chrome top & bottom wrap-around rails + left & right swept A-pillars (100% flush with glass edges!)
  wsGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wsTopPts), 24, 0.052, 8, false), chromeMat));
  wsGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wsBotPts), 24, 0.052, 8, false), chromeMat));
  for (const idx of [0, wsSegs]) {
    wsGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([wsBotPts[idx], wsTopPts[idx]]), 6, 0.055, 8, false), chromeMat));
  }
  // Cute tiny chrome interior rearview mirror hanging at top center of windshield!
  const rvMirror = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.42), chromeMat);
  rvMirror.position.set(3.12, 1.16, 0);
  wsGrp.add(rvMirror);
  car.add(wsGrp);

  // D. SCULPTED REAR TRUNK DECK & SWEEPING 1957 CHROME-CRESTED TWIN TAILFINS (-X = -5.55..-3.35)!
  const trunkGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(2.05, 3.72, 0.58), {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.12,
    bevelSegments: 4,
    curveSegments: 14,
  });
  trunkGeo.rotateX(Math.PI / 2);
  const trunk = new THREE.Mesh(trunkGeo, cherryRed);
  trunk.position.set(-4.52, 0.3, 0);
  trunk.castShadow = true;
  car.add(trunk);

  // Sweeping aerodynamic Bel Air tailfins along both rear quarters!
  const finShape = new THREE.Shape();
  finShape.moveTo(0.0, 0.0);
  finShape.lineTo(2.45, 0.0);
  finShape.quadraticCurveTo(2.65, 0.5, 2.3, 0.92);
  finShape.quadraticCurveTo(1.35, 0.56, 0.0, 0.14);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  finGeo.center();

  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(finGeo, cherryRed);
    fin.rotation.y = Math.PI;
    fin.position.set(-4.42, 0.46, side * 1.88);
    fin.castShadow = true;
    car.add(fin);

    const finCrestCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.22, 0.24, side * 1.88),
      new THREE.Vector3(-4.39, 0.56, side * 1.88),
      new THREE.Vector3(-5.6, 0.88, side * 1.88),
    ]);
    car.add(new THREE.Mesh(new THREE.TubeGeometry(finCrestCurve, 16, 0.055, 8, false), chromeMat));

    const tailBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.26, 14), chromeMat);
    tailBezel.rotation.z = Math.PI / 2;
    tailBezel.position.set(-5.62, 0.52, side * 1.88);
    car.add(tailBezel);
    const tailLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), taillightMat);
    tailLamp.scale.set(1.35, 1, 1);
    tailLamp.position.set(-5.74, 0.52, side * 1.88);
    car.add(tailLamp);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.45, 10), chromeMat);
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(-5.66, -1.04, side * 1.15);
    car.add(exhaust);
  }

  // Wrap-Around Rear Chrome Bumper (-X)!
  const rearBumperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.96, -0.92, -2.18),
    new THREE.Vector3(-5.56, -0.92, -1.96),
    new THREE.Vector3(-5.82, -0.92, -0.95),
    new THREE.Vector3(-5.88, -0.92, 0.0),
    new THREE.Vector3(-5.82, -0.92, 0.95),
    new THREE.Vector3(-5.56, -0.92, 1.96),
    new THREE.Vector3(-4.96, -0.92, 2.18),
  ]);
  car.add(new THREE.Mesh(new THREE.TubeGeometry(rearBumperCurve, 28, 0.17, 10, false), chromeMat));

  // E. ICONIC 1957 FRONT CHROME BUMPER, DAGMAR BULLETS, SMILING GRILLE & HOODED HEADLIGHTS (+X NOSE!)
  const frontBumperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.16, -0.92, -2.18),
    new THREE.Vector3(5.74, -0.92, -1.94),
    new THREE.Vector3(6.02, -0.92, -0.95),
    new THREE.Vector3(6.1, -0.92, 0.0),
    new THREE.Vector3(6.02, -0.92, 0.95),
    new THREE.Vector3(5.74, -0.92, 1.94),
    new THREE.Vector3(5.16, -0.92, 2.18),
  ]);
  const frontBumper = new THREE.Mesh(new THREE.TubeGeometry(frontBumperCurve, 30, 0.18, 12, false), chromeMat);
  frontBumper.castShadow = true;
  car.add(frontBumper);

  const bulletGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.22, 0.2),
      new THREE.Vector2(0.17, 0.38),
      new THREE.Vector2(0.09, 0.48),
      new THREE.Vector2(0.0, 0.52),
    ],
    16
  );
  bulletGeo.rotateZ(-Math.PI / 2);
  for (const bz of [-1.18, 1.18]) {
    const bullet = new THREE.Mesh(bulletGeo, chromeMat);
    bullet.position.set(5.82, -0.88, bz);
    car.add(bullet);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), tireMat);
    tip.position.set(6.3, -0.88, bz);
    car.add(tip);
  }

  const grilleBacking = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 2.65), darkGrilleMat);
  grilleBacking.position.set(5.78, -0.56, 0);
  car.add(grilleBacking);
  const grilleBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 2.55, 6, 10), chromeMat);
  grilleBar.rotation.x = Math.PI / 2;
  grilleBar.position.set(5.92, -0.56, 0);
  car.add(grilleBar);
  for (let g = -4; g <= 4; g++) {
    const tooth = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 5, 8), chromeMat);
    tooth.position.set(5.9, -0.56, g * 0.29);
    car.add(tooth);
  }

  const badge = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), goldBadgeMat);
  badge.scale.set(0.65, 0.9, 1.6);
  badge.position.set(5.82, -0.14, 0);
  car.add(badge);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.78), makeMat(0xffd359, { roughness: 0.42 }));
  plate.position.set(6.12, -1.1, 0);
  car.add(plate);

  const podGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.04),
      new THREE.Vector2(0.4, 0.25),
      new THREE.Vector2(0.36, 0.44),
      new THREE.Vector2(0.31, 0.5),
    ],
    18
  );
  podGeo.rotateZ(-Math.PI / 2);

  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(podGeo, cherryRed);
    pod.position.set(5.3, -0.18, side * 1.56);
    car.add(pod);

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.058, 12, 22), chromeMat);
    bezel.rotation.y = Math.PI / 2;
    bezel.position.set(5.78, -0.18, side * 1.56);
    car.add(bezel);

    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), headlightMat);
    lens.scale.set(0.42, 1, 1);
    lens.position.set(5.77, -0.18, side * 1.56);
    car.add(lens);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a8,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.6, 16, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2 - 0.16;
    beam.position.set(7.5, -0.58, side * 1.56);
    car.add(beam);
  }

  // F. FOUR INTACT CHUBBY TOY-CLAY WHITEWALL WHEELS (Front & Rear, visible in full side profile!)
  const tireGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.34, -0.24),
      new THREE.Vector2(0.58, -0.24),
      new THREE.Vector2(0.65, -0.16),
      new THREE.Vector2(0.67, 0.0),
      new THREE.Vector2(0.65, 0.16),
      new THREE.Vector2(0.58, 0.24),
      new THREE.Vector2(0.34, 0.24),
    ],
    24
  );
  tireGeo.rotateX(Math.PI / 2);

  for (const wx of [-3.92, 4.18]) {
    for (const wz of [-2.08, 2.08]) {
      const sign = Math.sign(wz);
      const wheel = new THREE.Group();
      wheel.position.set(wx, -1.08, wz);

      const well = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.18, 20), darkGrilleMat);
      well.rotation.x = Math.PI / 2;
      well.position.z = -sign * 0.14;
      wheel.add(well);

      const rubber = new THREE.Mesh(tireGeo, tireMat);
      rubber.castShadow = true;
      wheel.add(rubber);

      const ww = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.47, 22), whitewallMat);
      ww.rotation.x = Math.PI / 2;
      wheel.add(ww);

      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), chromeMat);
      hub.scale.set(1, 1, 0.42);
      hub.position.z = sign * 0.21;
      wheel.add(hub);

      const spinner = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldBadgeMat);
      spinner.position.z = sign * 0.31;
      wheel.add(spinner);

      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.052, 8, 20, Math.PI), chromeMat);
      arch.position.set(0, 0.08, sign * 0.12);
      wheel.add(arch);

      car.add(wheel);
    }
  }

  // Grounded soft contact shadow anchored cleanly under the intact full-length chassis
  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(14.0, 6.2),
    new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, depthWrite: false, opacity: 0.9 })
  );
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.set(0.1, -1.72, 0);
  car.add(carShadow);

  return car;
}

// ==================== 2. PURE 3D SCULPTED 1950s "ROUTE 66 CAT DINER" + INTERIOR BOOTHS! ====================
export function buildSculptedCatDiner() {
  const diner = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd9e0ec,
    roughness: 0.28,
    metalness: 0.58,
  });
  const ribbedSteelMat = new THREE.MeshStandardMaterial({
    map: getBrushedChromeRibTexture(),
    roughness: 0.3,
    metalness: 0.52,
  });
  const brightChrome = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    emissive: 0x56647a,
    emissiveIntensity: 0.32,
    roughness: 0.16,
    metalness: 0.7,
  });
  const darkPlumMetal = makeMat(0x2d1f3a, { roughness: 0.42, metalness: 0.35 });
  const boothRed = makeMat(0xc93549, { roughness: 0.55 });
  const creamFormica = makeMat(0xf7ebd6, { roughness: 0.38 });
  const warmWallMat = makeEmissiveMat(0xffd394, 0xffa64a, 0.72, 0.65);
  const warmPendantMat = makeEmissiveMat(0xfff6d4, 0xffd570, 1.8, 0.15);
  const neonPink = makeEmissiveMat(0xff92b8, 0xff3b80, 1.85, 0.15);
  const neonCyan = makeEmissiveMat(0x9afff9, 0x26ece4, 1.85, 0.15);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe4bd,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
  });

  // A. Sculpted Rounded Concrete Sidewalk Pad (15.6 x 6.4) with real beveled curb!
  const padGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(15.2, 6.2, 0.75), {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 14,
  });
  padGeo.rotateX(Math.PI / 2);
  const padMesh = new THREE.Mesh(
    padGeo,
    new THREE.MeshStandardMaterial({ map: getSidewalkTexture(), roughness: 0.88 })
  );
  padMesh.position.set(0, 0.29, 0.15);
  padMesh.receiveShadow = true;
  diner.add(padMesh);

  // Soft desert contact shadow under the sidewalk
  const padShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(17.2, 8.0),
    new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, depthWrite: false, opacity: 0.72 })
  );
  padShadow.rotation.x = -Math.PI / 2;
  padShadow.position.set(0, 0.01, 0.15);
  diner.add(padShadow);

  const floorY = 0.3;

  // B. Lower Streamlined Brushed-Steel Base (with real Art-Deco horizontal ribs & red pinstripes)
  const lowerGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.6, 4.1, 0.95), {
    depth: 1.15,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 16,
  });
  lowerGeo.rotateX(Math.PI / 2);
  const lowerMesh = new THREE.Mesh(lowerGeo, ribbedSteelMat);
  lowerMesh.position.set(0.35, floorY + 1.21, -0.2);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  diner.add(lowerMesh);

  // Real 3D wrap-around crimson & chrome Art-Deco base molding bands (clean outer clearance -> zero clipping!)
  for (const [ry, rMat, rad] of [
    [floorY + 0.28, brightChrome, 0.055],
    [floorY + 0.52, boothRed, 0.048],
    [floorY + 0.78, boothRed, 0.048],
    [floorY + 1.04, boothRed, 0.048],
    [floorY + 1.24, brightChrome, 0.065],
  ]) {
    const band = new THREE.Mesh(
      new THREE.TubeGeometry(makeRoundedPerimeterCurve(10.84, 4.34, 1.05, ry), 52, rad, 8, true),
      rMat
    );
    band.position.set(0.35, 0, -0.2);
    diner.add(band);
  }

  // C. Cozy Glowing 3D Diner Interior (Visible right through the panoramic glass windows!)
  const interior = new THREE.Group();
  interior.position.set(0.35, floorY + 1.22, -0.2);

  // Warm backlit textured 1950s diner interior back wall (turquoise tile backsplash, vintage menu signs & wood paneling!)
  const interiorWallMat = new THREE.MeshBasicMaterial({ map: getDinerInteriorTexture() });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.95, 2.2), [
    warmWallMat,
    warmWallMat,
    warmWallMat,
    warmWallMat,
    interiorWallMat,
    warmWallMat,
  ]);
  backWall.position.set(0, 0.98, -0.7);
  interior.add(backWall);

  // Checkered interior diner floor
  const intFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.9, 3.6),
    new THREE.MeshStandardMaterial({ map: getCheckerTexture(), roughness: 0.45 })
  );
  intFloor.rotation.x = -Math.PI / 2;
  intFloor.position.set(0, 0.02, 0.05);
  interior.add(intFloor);

  // Gleaming cream Formica counter + red padded chrome stools along right interior!
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.75, 0.72), creamFormica);
  counter.position.set(2.1, 0.38, -0.05);
  interior.add(counter);
  for (let s = 0; s < 5; s++) {
    const sx = 0.4 + s * 0.85;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.48, 8), brightChrome);
    leg.position.set(sx, 0.24, 0.56);
    interior.add(leg);
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.14, 12), boothRed);
    cushion.position.set(sx, 0.52, 0.56);
    interior.add(cushion);
  }

  // Cozy 3D red vinyl diner booths + cream tables + tiny milkshake cups by the panoramic front windows!
  for (const bx of [-3.65, -2.1, 1.55, 3.45]) {
    const boothBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.85, 0.95), boothRed);
    boothBack.position.set(bx - 0.42, 0.44, 1.12);
    interior.add(boothBack);
    const boothBack2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.85, 0.95), boothRed);
    boothBack2.position.set(bx + 0.42, 0.44, 1.12);
    interior.add(boothBack2);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.85), creamFormica);
    tableTop.position.set(bx, 0.56, 1.12);
    interior.add(tableTop);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.16, 8), neonPink);
    cup.position.set(bx, 0.68, 1.12);
    interior.add(cup);
  }

  // Warm hanging vintage milk-glass pendant lamps lowered clearly into the panoramic window view!
  for (let p = -3.7; p <= 3.8; p += 1.5) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 6), darkPlumMetal);
    cord.position.set(p, 1.48, 1.05);
    interior.add(cord);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), warmPendantMat);
    shade.position.set(p, 1.08, 1.05);
    interior.add(shade);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), brightChrome);
    cap.position.set(p, 1.24, 1.05);
    interior.add(cap);
  }
  diner.add(interior);

  // D. Panoramic Window Pillars & Transparent Wrap Glass
  const winGlass = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(10.35, 3.9, 0.88), {
      depth: 1.75,
      bevelEnabled: false,
      curveSegments: 16,
    }),
    glassMat
  );
  winGlass.geometry.rotateX(Math.PI / 2);
  winGlass.position.set(0.35, floorY + 2.98, -0.2);
  diner.add(winGlass);

  // Crisp vertical brushed-chrome window mullions framing the panoramic booths
  for (const mx of [-4.45, -2.9, -1.35, 1.35, 2.9, 4.45]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.82, 0.18), steelMat);
    mullion.position.set(0.35 + mx, floorY + 2.12, 1.76);
    diner.add(mullion);
  }
  for (const side of [-1, 1]) {
    for (const mz of [-0.95, 0.55]) {
      const sideMullion = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.82, 0.22), steelMat);
      sideMullion.position.set(0.35 + side * 5.2, floorY + 2.12, -0.2 + mz);
      diner.add(sideMullion);
    }
  }

  // E. Rounded Art-Deco Domed Stainless-Steel Roof + Glowing Double Coral-Pink & Cyan Neon Strips!
  const fasciaGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.95, 4.45, 1.05), {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 4,
    curveSegments: 18,
  });
  fasciaGeo.rotateX(Math.PI / 2);
  const fasciaMesh = new THREE.Mesh(fasciaGeo, steelMat);
  fasciaMesh.position.set(0.35, floorY + 3.68, -0.2);
  fasciaMesh.castShadow = true;
  diner.add(fasciaMesh);

  // Softly domed stainless-steel roof crown
  const domeRoofGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.2, 3.8, 0.92), {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.34,
    bevelSize: 0.36,
    bevelSegments: 6,
    curveSegments: 18,
  });
  domeRoofGeo.rotateX(Math.PI / 2);
  const domeRoof = new THREE.Mesh(domeRoofGeo, steelMat);
  domeRoof.position.set(0.35, floorY + 4.18, -0.2);
  diner.add(domeRoof);

  // Real 3D Glowing TubeGeometry Double Neon Roofline Strips (Pink + Turquoise-Cyan!)
  for (const [ny, nMat, r] of [
    [floorY + 3.68, neonPink, 0.082],
    [floorY + 3.44, neonPink, 0.068],
    [floorY + 3.22, neonCyan, 0.072],
  ]) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(makeRoundedPerimeterCurve(11.24, 4.74, 1.16, ny), 60, r, 10, true),
      nMat
    );
    tube.position.set(0.35, 0, -0.2);
    diner.add(tube);
  }

  // F. Projecting Art-Deco Vestibule Entrance + Double Chrome Doors + 3D Checkered Steps!
  const vest = new THREE.Group();
  vest.position.set(-0.25, floorY, 1.88);

  const vestFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.95, 0.95), steelMat);
  vestFrame.position.set(0, 1.48, 0.12);
  vest.add(vestFrame);

  // Glowing illuminated glass double diner doors with diagonal specular sheen & glowing "OPEN" neon sign!
  const doorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 2.38),
    new THREE.MeshBasicMaterial({ map: getDinerDoorGlassTexture() })
  );
  doorGlow.position.set(0, 1.24, 0.61);
  vest.add(doorGlow);

  for (const dx of [-0.46, 0.46]) {
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.36, 0.08), brightChrome);
    frameL.position.set(dx - 0.38, 1.22, 0.64);
    vest.add(frameL);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.36, 0.08), brightChrome);
    frameR.position.set(dx + 0.38, 1.22, 0.64);
    vest.add(frameR);
    const kick = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 0.09), steelMat);
    kick.position.set(dx, 0.38, 0.64);
    vest.add(kick);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.36, 5, 8), brightChrome);
    handle.position.set(dx > 0 ? dx - 0.24 : dx + 0.24, 1.25, 0.72);
    vest.add(handle);
  }

  // Curved Art-Deco entrance canopy with glowing pink & cyan neon wraps
  const canopyGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(2.75, 1.35, 0.32), {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  canopyGeo.rotateX(Math.PI / 2);
  const canopy = new THREE.Mesh(canopyGeo, steelMat);
  canopy.position.set(0, 3.16, 0.28);
  vest.add(canopy);
  for (const [cy, cMat] of [
    [3.12, neonPink],
    [2.9, neonCyan],
  ]) {
    const cTube = new THREE.Mesh(
      new THREE.TubeGeometry(makeRoundedPerimeterCurve(2.94, 1.54, 0.36, cy), 34, 0.055, 8, true),
      cMat
    );
    cTube.position.set(0, 0, 0.28);
    vest.add(cTube);
  }

  // 3D Terrazzo Diner Entrance Steps with Chrome Nosing Strips + Burgundy Welcome Mat (ZERO moiré!)
  const stepMat = new THREE.MeshStandardMaterial({ map: getSidewalkTexture(), roughness: 0.68 });
  const stepSpecs = [
    { w: 2.18, h: 0.42, d: 0.34, z: 0.79 },
    { w: 2.30, h: 0.28, d: 0.34, z: 1.14 },
    { w: 2.42, h: 0.14, d: 0.34, z: 1.49 },
  ];
  for (const sp of stepSpecs) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, sp.d), stepMat);
    step.position.set(0, sp.h / 2 + 0.005, sp.z);
    vest.add(step);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(sp.w + 0.02, 0.035, 0.04), brightChrome);
    nosing.position.set(0, sp.h - 0.01, sp.z + sp.d / 2);
    vest.add(nosing);
  }
  const welcomeMat = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.024, 0.56), boothRed);
  welcomeMat.position.set(0, 0.018, 1.98);
  vest.add(welcomeMat);
  const welcomeTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.028, 0.42), creamFormica);
  welcomeTrim.position.set(0, 0.020, 1.98);
  vest.add(welcomeTrim);
  diner.add(vest);

  // G. HERO 3D ROOFTOP "ROUTE 66 / CAT DINER" NEON MARQUEE SIGN (100% clear above roof dome + full sky headroom!)
  const signGrp = new THREE.Group();
  signGrp.position.set(0.35, floorY + 5.42, 0.55);
  signGrp.scale.setScalar(0.90);

  // Sculpted beveled dark-plum marquee cabinet
  const signCabinetGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(6.2, 2.55, 0.46), {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  signCabinetGeo.center();
  const signCabinet = new THREE.Mesh(signCabinetGeo, darkPlumMetal);
  signCabinet.castShadow = true;
  signGrp.add(signCabinet);

  // Crisp glowing backlit neon marquee face on front (+Z)
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.96, 2.38),
    new THREE.MeshBasicMaterial({ map: getDinerMarqueeTexture() })
  );
  signFace.position.z = 0.33;
  signGrp.add(signFace);

  // Real 3D glowing turquoise-cyan neon outline tube wrapping the front perimeter of the marquee!
  const signRingCurve = makeRoundedPerimeterCurve(6.3, 2.65, 0.5, 0);
  const signRingGeo = new THREE.TubeGeometry(signRingCurve, 44, 0.068, 8, true);
  signRingGeo.rotateX(Math.PI / 2);
  const signRing = new THREE.Mesh(signRingGeo, neonCyan);
  signRing.position.z = 0.31;
  signGrp.add(signRing);

  // Twin sweeping coral-pink glowing arched neon legs supporting the marquee onto the diner roof!
  for (const side of [-1, 1]) {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 3.05, 0.12, 0),
      new THREE.Vector3(side * 4.08, 0.06, 0),
      new THREE.Vector3(side * 4.28, -0.58, 0),
      new THREE.Vector3(side * 4.28, -1.35, 0),
    ]);
    signGrp.add(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 20, 0.18, 10, false), steelMat));

    const neonLegCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 3.12, 0.12, 0.18),
      new THREE.Vector3(side * 4.06, 0.04, 0.18),
      new THREE.Vector3(side * 4.24, -0.56, 0.18),
      new THREE.Vector3(side * 4.24, -1.3, 0.18),
    ]);
    signGrp.add(new THREE.Mesh(new THREE.TubeGeometry(neonLegCurve, 20, 0.065, 8, false), neonPink));
  }
  diner.add(signGrp);

  // H. Vintage 1950s Cherry-Red Gas Pump on the left sidewalk pad!
  const gasPump = new THREE.Group();
  gasPump.position.set(-5.75, floorY, 1.35);
  gasPump.rotation.y = 0.16;

  const pumpBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.2, 0.88), darkPlumMetal);
  pumpBase.position.y = 0.1;
  gasPump.add(pumpBase);

  const pumpBodyGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.96, 2.15, 0.24), {
    depth: 0.64,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  pumpBodyGeo.center();
  const pumpBody = new THREE.Mesh(pumpBodyGeo, boothRed);
  pumpBody.position.y = 1.24;
  pumpBody.castShadow = true;
  gasPump.add(pumpBody);

  // Chrome trim band & authentic retro mechanical price/gallons fuel dial (generous outer clearance -> ZERO Z-fighting!)
  // Note: pumpBody beveled footprint is 1.08 wide x 0.78 deep (z in [-0.39..+0.39]).
  const pumpTrim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.11, 0.86), brightChrome);
  pumpTrim.position.y = 1.18;
  gasPump.add(pumpTrim);
  const pumpDialBezel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.68, 0.08), brightChrome);
  pumpDialBezel.position.set(0, 1.72, 0.40);
  gasPump.add(pumpDialBezel);
  const pumpDialFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.58),
    new THREE.MeshBasicMaterial({ map: getGasPumpDialTexture() })
  );
  pumpDialFace.position.set(0, 1.72, 0.452);
  gasPump.add(pumpDialFace);

  // Glowing vintage milk-glass "ROUTE 66 GAS" circular emblem globe on top!
  const globeNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 12), brightChrome);
  globeNeck.position.y = 2.45;
  gasPump.add(globeNeck);
  const globeRim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 20), boothRed);
  globeRim.rotation.x = Math.PI / 2;
  globeRim.position.y = 2.80;
  gasPump.add(globeRim);
  const globeFaceMat = new THREE.MeshBasicMaterial({ map: getGasGlobeTexture() });
  const globeFront = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), globeFaceMat);
  globeFront.position.set(0, 2.80, 0.105);
  gasPump.add(globeFront);
  const globeBack = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), globeFaceMat);
  globeBack.rotation.y = Math.PI;
  globeBack.position.set(0, 2.80, -0.105);
  gasPump.add(globeBack);

  // Curved black rubber fuel hose hanging on the left side!
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.52, 1.65, 0.05),
    new THREE.Vector3(-0.78, 1.15, 0.18),
    new THREE.Vector3(-0.76, 0.45, 0.08),
    new THREE.Vector3(-0.52, 0.68, -0.04),
    new THREE.Vector3(-0.52, 1.32, -0.02),
  ]);
  gasPump.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 20, 0.045, 8, false), darkPlumMetal));
  diner.add(gasPump);

  // I. Flanking Sculpted 3D Desert Palm Trees on Left & Right Sidewalk Corners!
  const palmLeft = buildSculptedPalmTree({ height: 5.5, leanX: -0.45, leanZ: 0.15, crownScale: 1.0 });
  palmLeft.position.set(-5.95, floorY, -0.85);
  diner.add(palmLeft);

  const palmRight = buildSculptedPalmTree({ height: 6.1, leanX: 0.52, leanZ: 0.2, crownScale: 1.12 });
  palmRight.position.set(6.55, floorY, 0.1);
  diner.add(palmRight);

  return { diner, neonPink, neonCyan };
}

// ==================== 3. TRUE 3D SCULPTED DESERT PALM TREE ====================
export function buildSculptedPalmTree({ height = 5.6, leanX = 0.4, leanZ = 0.15, crownScale = 1.0 } = {}) {
  const palm = new THREE.Group();
  const trunkMat = makeMat(0x7d584b, { roughness: 0.88 });
  const frondMat = makeMat(0x476841, { roughness: 0.72, side: THREE.DoubleSide });
  const frondHighlightMat = makeMat(0x6c874a, { roughness: 0.68, side: THREE.DoubleSide });

  // Curved tapered trunk built from stacked organic palm-bark segments
  const segs = 12;
  let topPos = new THREE.Vector3(0, 0, 0);
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const nextT = (i + 1) / segs;
    const x = Math.sin(t * Math.PI * 0.65) * leanX;
    const z = Math.sin(t * Math.PI * 0.65) * leanZ;
    const y = t * height;
    const rBot = THREE.MathUtils.lerp(0.24, 0.11, t);
    const rTop = THREE.MathUtils.lerp(0.21, 0.1, nextT);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, height / segs + 0.08, 10), trunkMat);
    ring.position.set(x, y + (height / segs) * 0.45, z);
    ring.rotation.z = -leanX * 0.12 * (1 - t * 0.3);
    ring.castShadow = true;
    palm.add(ring);
    if (i === segs - 1) topPos.set(x, y + 0.35, z);
  }

  // Lush 11-frond drooping arched palm canopy (sculpted curved leaflet blades!)
  const crown = new THREE.Group();
  crown.position.copy(topPos);
  crown.scale.setScalar(crownScale);

  const coconutMat = makeMat(0x5c3e2e, { roughness: 0.8 });
  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), coconutMat);
    nut.position.set(Math.cos(ca) * 0.15, -0.06, Math.sin(ca) * 0.15);
    crown.add(nut);
  }

  // Build an arched palm frond shape
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.85, 0.34, 1.95, 0.06);
  frondShape.quadraticCurveTo(0.85, -0.34, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 10);
  // Arch the frond gracefully downward along its length (+X)
  const pos = frondGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const droop = -0.34 * px * px + 0.42 * px;
    pos.setXYZ(i, px, droop - Math.abs(py) * 0.25, py);
  }
  frondGeo.computeVertexNormals();

  // Lush 2-tier 16-frond drooping arched palm canopy!
  const frondCount = 10;
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.12;
    const frond = new THREE.Mesh(frondGeo, i % 3 === 0 ? frondHighlightMat : frondMat);
    frond.rotation.y = a;
    frond.rotation.z = -0.18 + (i % 2) * 0.14;
    frond.scale.setScalar(0.95 + (i % 3) * 0.08);
    crown.add(frond);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const upper = new THREE.Mesh(frondGeo, frondHighlightMat);
    upper.rotation.y = a;
    upper.rotation.z = 0.24;
    upper.position.y = 0.08;
    upper.scale.setScalar(0.76);
    crown.add(upper);
  }
  palm.add(crown);
  return palm;
}
