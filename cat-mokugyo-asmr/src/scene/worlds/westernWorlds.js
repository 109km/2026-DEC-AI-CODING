import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getDinerCheckerTexture,
  getParisCobbleTexture,
  getVersaillesParquetTexture,
  getVersaillesMirrorTexture,
  getHaussmannFacadeTexture,
  getCanyonStrataTexture,
  getNeonSignTexture,
  getNavajoRugTexture,
  getPianoKeyboardTexture,
  buildGroundDisk,
  buildSculptedMountain,
  buildLushPalmTree,
  buildSunGlowHalo,
  addSoftClouds,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  getVersaillesBoiserieTexture,
  getVersaillesCeilingFrescoTexture,
  getRoute66ShieldTexture,
  buildVolumetricSunbeams,
  buildMilkyWayBand,
  buildSculptedVelvetCurtain,
  buildDetailedChandelier,
  buildParisianBistroSet,
  buildDetailedCampfire,
} from './worldDetailBuilders.js';

// ==================== 9. ROUTE 66 NEON DINER — 1950s CHERRY-RED CHROME-FINNED CONVERTIBLE CAR!! ====================
export function buildRoute66DinerWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Twilight Mojave Desert Floor & Iconic Blacktop Route 66 Highway (y = -1.75)!
  group.add(buildGroundDisk(makeMat(0x52394f, { roughness: 0.92 }), { radius: 68, y: -1.75 }));

  const roadMat = makeMat(0x272533, { roughness: 0.84 });
  const road = new THREE.Mesh(new THREE.BoxGeometry(72, 0.08, 7.6), roadMat);
  road.position.set(0, -1.71, 0.3);
  road.receiveShadow = true;
  group.add(road);
  const yellowMat = makeMat(0xf5c842, { roughness: 0.52 });
  for (let i = -9; i <= 9; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 0.16), yellowMat);
    dash.position.set(i * 3.4, -1.70, 2.55);
    group.add(dash);
  }

  // 2. HERO PERCH: 1950s CHERRY-RED & CHROME FINNED CONVERTIBLE CLASSIC CAR (facing forward toward camera!)
  const car = new THREE.Group();
  const cherryRed = new THREE.MeshPhysicalMaterial({
    color: 0xc92232,
    roughness: 0.18,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const creamLeather = makeMat(0xf7ecd6, { roughness: 0.72 });
  // Bright mirror-silver chrome that gleams cleanly without needing an HDRI cubemap!
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf0f6fa,
    emissive: 0x566475,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.48,
  });
  const tireMat = makeMat(0x1f1e24, { roughness: 0.88 });
  const whitewallMat = makeMat(0xf7f4eb, { roughness: 0.65 });
  const headlightMat = makeEmissiveMat(0xfff7d4, 0xffdf85, 1.35, 0.2);
  const taillightMat = makeEmissiveMat(0xff4252, 0xff1c30, 1.15, 0.25);

  // Main glossy candy-apple red 1950s car body (facing +Z so chrome grille & twin glowing headlights greet the player!)
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.18, 5.2), cherryRed);
  carBody.position.set(0, -0.59, 0.05);
  carBody.castShadow = true;
  carBody.receiveShadow = true;
  car.add(carBody);

  // Rounded front fender shoulders & classic central chrome hood spear on the cherry-red hood!
  for (const side of [-1, 1]) {
    const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 5.3, 14), cherryRed);
    fender.rotation.x = Math.PI / 2;
    fender.position.set(side * 3.72, -0.22, 0.05);
    car.add(fender);
    const sideSpear = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 5.2), chromeMat);
    sideSpear.position.set(side * 4.12, -0.45, 0.05);
    car.add(sideSpear);
  }

  // Iconic 1957 Front Chrome Grille, Sculpted Chrome Bumper with Bullet Guards & Twin Glowing Round Headlights (+Z front!)
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 0.56), chromeMat);
  frontBumper.position.set(0, -0.94, 2.86);
  car.add(frontBumper);
  for (const bx of [-2.4, 2.4]) {
    const bullet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), chromeMat);
    bullet.scale.set(0.85, 1.0, 1.45);
    bullet.position.set(bx, -0.90, 3.16);
    car.add(bullet);
  }
  const grille = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.44, 0.26), makeMat(0x1f1e24, { roughness: 0.7 }));
  grille.position.set(0, -0.58, 2.74);
  car.add(grille);
  // Classic 1957 vertical toothed chrome grille bars!
  for (let g = -6; g <= 6; g++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.14), chromeMat);
    tooth.position.set(g * 0.42, -0.58, 2.86);
    car.add(tooth);
  }
  const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.09, 0.16), chromeMat);
  grilleBar.position.set(0, -0.58, 2.88);
  car.add(grilleBar);
  // Dual chrome side-view wing mirrors on front fenders
  for (const side of [-1, 1]) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.32, 6), chromeMat);
    stalk.position.set(side * 3.85, 0.16, 1.35);
    car.add(stalk);
    const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), chromeMat);
    mirror.scale.set(1.2, 0.85, 0.65);
    mirror.position.set(side * 3.92, 0.34, 1.35);
    car.add(mirror);
  }
  // Classic golden V-badge emblem on the nose!
  const emblem = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.28, 3), makeMat(0xf5cb54, { roughness: 0.25, metalness: 0.72 }));
  emblem.rotation.x = Math.PI / 2;
  emblem.rotation.z = Math.PI;
  emblem.position.set(0, -0.22, 2.78);
  car.add(emblem);
  for (const side of [-1, 1]) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.32, 18), chromeMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(side * 3.35, -0.24, 2.72);
    car.add(bezel);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 10), headlightMat);
    lamp.scale.set(1, 1, 0.45);
    lamp.position.set(side * 3.35, -0.24, 2.86);
    car.add(lamp);
  }

  // Swept Chrome-Tipped 1950s Tailfins rising cleanly on the back-left & back-right shoulders (-Z rear!)
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.76, 2.2), cherryRed);
    fin.position.set(side * 3.72, 0.24, -1.65);
    fin.rotation.x = -0.18;
    car.add(fin);
    const finChrome = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.10, 2.25), chromeMat);
    finChrome.position.set(side * 3.72, 0.62, -1.65);
    finChrome.rotation.x = -0.18;
    car.add(finChrome);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), taillightMat);
    tail.position.set(side * 3.72, 0.14, -2.74);
    car.add(tail);
  }

  // Cream leather rear convertible bench backrest tucked behind the back edge (cleanly behind Band cats!)
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.56, 0.45), creamLeather);
  seatBack.position.set(0, 0.24, -2.42);
  car.add(seatBack);

  // Four Classic Whitewall Tires with Gleaming Chrome Hubcaps visibly framing the cherry-red fenders!
  for (const wx of [-4.08, 4.08]) {
    for (const wz of [-1.45, 1.85]) {
      const tireGrp = new THREE.Group();
      tireGrp.position.set(wx, -1.16, wz);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.44, 20), tireMat);
      tire.rotation.z = Math.PI / 2;
      tireGrp.add(tire);
      const ww = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.47, 20), whitewallMat);
      ww.rotation.z = Math.PI / 2;
      tireGrp.add(ww);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.50, 16), chromeMat);
      hub.rotation.z = Math.PI / 2;
      tireGrp.add(hub);
      car.add(tireGrp);
    }
  }
  group.add(car);

  // 3. Glowing 1950s Stainless-Steel Chrome Streamliner "ROUTE 66 CAT DINER" across the highway behind!
  const diner = new THREE.Group();
  diner.position.set(2.4, -1.75, -9.8);
  diner.rotation.y = -0.14;
  const tealMat = makeMat(0x3ba8a6, { roughness: 0.42, metalness: 0.25 });
  const crimsonMat = makeMat(0xd93b54, { roughness: 0.45 });
  const neonPink = makeEmissiveMat(0xff78a8, 0xff3b80, 1.2, 0.25);
  const neonCyan = makeEmissiveMat(0x78fff8, 0x2de8de, 1.2, 0.25);
  const warmWinMat = makeEmissiveMat(0xffe7b8, 0xffae52, 0.95, 0.35);

  const dBody = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.8, 4.2), chromeMat);
  dBody.position.y = 1.9;
  diner.add(dBody);
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 3.8, 18), chromeMat);
    cap.position.set(side * 5.4, 1.9, 0);
    diner.add(cap);
  }
  const dLower = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.95, 4.35), tealMat);
  dLower.position.y = 0.48;
  diner.add(dLower);
  for (let w = -2; w <= 2; w++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 0.14), warmWinMat);
    win.position.set(w * 2.02, 2.15, 2.12);
    diner.add(win);
  }
  const dRoof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.48, 4.8), crimsonMat);
  dRoof.position.y = 3.95;
  diner.add(dRoof);
  const nCyan = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.13, 0.13), neonCyan);
  nCyan.position.set(0, 4.22, 2.46);
  diner.add(nCyan);
  const nPink = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.13, 0.13), neonPink);
  nPink.position.set(0, 3.72, 2.46);
  diner.add(nPink);

  const signTex = getNeonSignTexture('ROUTE 66', '★ CAT DINER ★', '#201336', '#ff4d88');
  const signFace = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 2.55, 0.32),
    [chromeMat, chromeMat, chromeMat, chromeMat, new THREE.MeshBasicMaterial({ map: signTex }), chromeMat]
  );
  signFace.position.set(0, 5.65, 1.1);
  diner.add(signFace);
  group.add(diner);

  // Dual synthwave neon rim lights illuminating the glossy cherry-red convertible & cats!
  const pinkLight = new THREE.PointLight(0xff5c99, 2.1, 19, 1.5);
  pinkLight.position.set(4.5, 3.2, -0.5);
  group.add(pinkLight);
  const cyanLight = new THREE.PointLight(0x4ef0e8, 1.9, 19, 1.5);
  cyanLight.position.set(-4.5, 3.2, -0.5);
  group.add(cyanLight);

  // Vintage Historic "US ROUTE 66" highway shield sign & classic 1950s red gas pump flanking the roadside!
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), chromeMat);
  signPost.position.set(-6.8, 0.05, -5.2);
  group.add(signPost);
  const shieldMat = new THREE.MeshStandardMaterial({ map: getRoute66ShieldTexture(), roughness: 0.4 });
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 0.10), [chromeMat, chromeMat, chromeMat, chromeMat, shieldMat, chromeMat]);
  shield.position.set(-6.8, 1.85, -5.12);
  shield.rotation.y = 0.22;
  group.add(shield);

  const gasPump = new THREE.Group();
  gasPump.position.set(-5.2, -1.75, -7.8);
  const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.25, 0.72), crimsonMat);
  pumpBody.position.y = 1.12;
  gasPump.add(pumpBody);
  const pumpDial = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.12), warmWinMat);
  pumpDial.position.set(0, 1.55, 0.36);
  gasPump.add(pumpDial);
  const pumpGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), makeEmissiveMat(0xfff5d4, 0xffd266, 0.95, 0.3));
  pumpGlobe.position.y = 2.55;
  gasPump.add(pumpGlobe);
  group.add(gasPump);

  // Desert Palms & Giant Striped Synthwave Sunset Sun on the left horizon!
  const neonRings = [];
  [[-9.2, -9.2, 1.65, -0.22], [11.2, -10.0, 1.72, 0.22]].forEach(([px, pz, sc, lean]) => {
    const palm = buildLushPalmTree({ scale: sc, lean, darkSilhouette: true });
    palm.position.set(px, -1.75, pz);
    group.add(palm);
  });

  const sunGrp = new THREE.Group();
  sunGrp.position.set(-6.8, 3.8, -25.5);
  sunGrp.add(new THREE.Mesh(new THREE.CircleGeometry(4.6, 36), new THREE.MeshBasicMaterial({ color: 0xff8d7a })));
  const sunCore = new THREE.Mesh(new THREE.CircleGeometry(3.9, 36), new THREE.MeshBasicMaterial({ color: 0xffc478 }));
  sunCore.position.set(0, 0.3, 0.06);
  sunGrp.add(sunCore);
  sunGrp.add(buildSunGlowHalo(4.6, 0xff7aa8, 0.16));
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0x3b244a });
  for (let s = 0; s < 5; s++) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 0.20 + s * 0.05), stripeMat);
    band.position.set(0, -0.65 - s * 0.76, 0.10);
    sunGrp.add(band);
  }
  group.add(sunGrp);

  [
    [-16.5, -1.75, -22.5, 16, 6.2, 8, 0x4a2944, 4],
    [16.8, -1.75, -22.0, 17, 6.6, 8, 0x3e2240, 9],
  ].forEach(([x, y, z, w, h, d, col, seed]) => {
    const mesa = buildSculptedMountain({ width: w, height: h, depth: d, color: col, seed });
    mesa.position.set(x, y, z);
    group.add(mesa);
  });

  const stars = addStarfield(group, 82, 0xffe4f0, 2.8);
  animItems.push((t) => {
    neonRings.forEach((r) => (r.rotation.y = Math.sin(t * 0.9 + r.userData.phase) * 0.35));
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.5 + st.userData.phase) * 0.3)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 10. STARLIGHT CANYON CAMP — JUTTING MONUMENT VALLEY OVERLOOK CLIFF LEDGE!! ====================
export function buildStarlightCanyonWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // Deep starry purple-red canyon valley floor far below (y = -8.6)!
  group.add(buildGroundDisk(makeMat(0x4a2324, { roughness: 0.94 }), { radius: 68, y: -8.6 }));

  const strataMat = new THREE.MeshStandardMaterial({
    map: getCanyonStrataTexture(),
    roughness: 0.92,
  });
  const topSandstoneMat = makeMat(0x8c422c, { roughness: 0.94 });

  // 1. HERO PERCH: JUTTING STRATIFIED RED NAVAJO SANDSTONE CLIFF OVERLOOK LEDGE (plunges sheerly 8.6 units into the canyon!)
  const cliffTop = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.7, 0.55, 10), topSandstoneMat);
  cliffTop.scale.set(1.22, 1.0, 0.78);
  cliffTop.position.set(0, -0.275, 0.25);
  cliffTop.receiveShadow = true;
  group.add(cliffTop);

  // Sheer stratified canyon rock pillar dropping 8.5 units straight into the chasm below!
  for (let i = 0; i < 4; i++) {
    const rTop = 4.8 - i * 0.25;
    const rBot = 5.4 + i * 0.45;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 2.25, 9), strataMat);
    seg.scale.set(1.22, 1.0, 0.80);
    seg.position.set(0, -1.6 - i * 2.1, 0.25);
    seg.rotation.y = i * 0.18;
    group.add(seg);
  }

  // Cozy hand-woven Navajo geometric camp blanket grounded on the cliff ledge!
  const campRug = new THREE.Mesh(
    new THREE.BoxGeometry(6.7, 0.04, 4.2),
    new THREE.MeshStandardMaterial({ map: getNavajoRugTexture(), roughness: 0.92 })
  );
  campRug.position.set(0, 0.015, 0.05);
  campRug.receiveShadow = true;
  group.add(campRug);

  // Cozy glowing Canvas Glamping Pyramid Tent sitting 100% level & flat on the left sandstone ledge!
  const tent = new THREE.Group();
  tent.position.set(-4.1, 0, -1.25);
  tent.rotation.y = 0.42;
  const tentBody = new THREE.Mesh(
    new THREE.ConeGeometry(1.32, 1.85, 4),
    makeEmissiveMat(0xf7e4c2, 0xffaa4d, 0.48, 0.88)
  );
  tentBody.rotation.y = Math.PI / 4;
  tentBody.position.y = 0.925;
  tent.add(tentBody);
  const tentDoor = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.18, 3),
    makeEmissiveMat(0xffe6a3, 0xff9b38, 0.95, 0.5)
  );
  tentDoor.scale.set(1.0, 1.0, 0.14);
  tentDoor.position.set(0, 0.59, 0.82);
  tent.add(tentDoor);
  group.add(tent);

  // Stone-ringed Roaring Multi-Tongue Campfire + Warm Brass Camp Lantern + Weathered Log Bench!
  const campfire = buildDetailedCampfire();
  campfire.root.position.set(4.15, 0, -1.15);
  group.add(campfire.root);

  // Cozy brass camp lantern glowing beside the canvas glamping tent!
  const campLantern = new THREE.Group();
  campLantern.position.set(-3.15, 0, -0.35);
  campLantern.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.12, 10), makeMat(0xb88635, { metalness: 0.65 })));
  const cGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.26, 10), makeEmissiveMat(0xfff3c4, 0xffae38, 1.2, 0.25));
  cGlow.position.y = 0.18;
  campLantern.add(cGlow);
  const cCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 10), makeMat(0xb88635, { metalness: 0.65 }));
  cCap.position.y = 0.36;
  campLantern.add(cCap);
  group.add(campLantern);

  const campLight = new THREE.PointLight(0xff9638, 3.0, 18, 1.5);
  campLight.position.set(3.4, 1.8, -0.8);
  group.add(campLight);

  // Luminous Diagonal Milky Way Galaxy Ribbon arcing dramatically across the starry canyon night sky!
  group.add(buildMilkyWayBand({ y: 7.4, z: -26.5, tiltZ: 0.34, opacity: 0.72 }));

  // 2. Monumental Stratified Monument Valley West Mitten, East Mitten & Merrick Buttes rising from the chasm floor!
  const buildMittenButte = (scale = 1.0, thumbSide = 1) => {
    const bg = new THREE.Group();
    bg.scale.setScalar(scale);
    const talus = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 5.2, 3.6, 8), makeMat(0x6b2c20, { roughness: 0.94, flatShading: true }));
    talus.position.y = 1.8;
    bg.add(talus);
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.35, 5.8, 8), strataMat);
    cliff.position.y = 6.2;
    bg.add(cliff);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 1.98, 0.65, 8), makeMat(0xb55738, { roughness: 0.9, flatShading: true }));
    cap.position.y = 9.35;
    bg.add(cap);
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.82, 4.2, 7), strataMat);
    thumb.position.set(thumbSide * 2.45, 5.4, 0.25);
    bg.add(thumb);
    return bg;
  };

  const westMitten = buildMittenButte(1.38, 1);
  westMitten.position.set(-10.2, -8.6, -18.5);
  group.add(westMitten);

  const merrick = buildMittenButte(1.22, -1);
  merrick.position.set(0.6, -8.6, -23.0);
  group.add(merrick);

  const eastMitten = buildMittenButte(1.34, -1);
  eastMitten.position.set(11.4, -8.6, -17.8);
  group.add(eastMitten);

  // Radiant Crescent Moon + Milky Way Starfield + Rising Glowing Campfire Embers!
  const cMoonShape = new THREE.Shape();
  cMoonShape.absarc(0, 0, 1.15, 0.35, Math.PI * 1.65, false);
  cMoonShape.absarc(0.50, 0.1, 0.95, Math.PI * 1.52, 0.48, true);
  const moon = new THREE.Mesh(
    new THREE.ShapeGeometry(cMoonShape, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff2c6, side: THREE.DoubleSide })
  );
  moon.position.set(7.8, 6.0, -21.5);
  group.add(moon);
  const moonHalo = buildSunGlowHalo(1.2, 0xffe4a0, 0.14);
  moonHalo.position.set(7.8, 6.0, -21.8);
  group.add(moonHalo);

  const stars = addStarfield(group, 130, 0xfff4cf, 1.8);
  const embers = addFloatingMotes(group, {
    count: 34,
    color: 0xffa638,
    size: 0.058,
    spreadX: 7.5,
    minY: 0.2,
    maxY: 5.5,
    zCenter: -1.8,
    zSpread: 5.5,
  });

  animItems.push((t) => {
    campfire.update(t);
    campLight.intensity = 2.75 + Math.sin(t * 9.5) * 0.42;
    embers.forEach((e) => {
      const d = e.userData;
      e.position.y = ((d.by + t * 0.6) % 5.5) + 0.3;
      e.position.x = d.bx + Math.sin(t * 1.4 + d.phase) * 0.38;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.65 + Math.sin(t * 3.0 + st.userData.phase) * 0.35)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 11. MONTMARTRE CAFÉ TERRACE — PARISIAN HAUSSMANN PENTHOUSE ROOFTOP BALCONY FACING EIFFEL TOWER!! ====================
export function buildParisCafeWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // Distant sunlit Parisian boulevard floor far below (y = -6.2)
  const cobbleMat = new THREE.MeshStandardMaterial({ map: getParisCobbleTexture(), roughness: 0.86 });
  group.add(buildGroundDisk(cobbleMat, { radius: 68, y: -6.2 }));

  const limestoneMat = makeMat(0xf4ead6, { roughness: 0.80 });
  const zincRoofMat = makeMat(0x4b5b6b, { roughness: 0.48, metalness: 0.38 });
  const ironMat = makeMat(0x232930, { roughness: 0.42, metalness: 0.74 });
  const burgundyMat = makeMat(0x9c2839, { roughness: 0.70 });
  const creamMat = makeMat(0xfff6e8, { roughness: 0.80 });
  const boxwoodMat = makeMat(0x4a7d4c, { roughness: 0.82 });
  const haussmannMatA = new THREE.MeshStandardMaterial({
    map: getHaussmannFacadeTexture('#f2e6cf', '#d6c4a3', [2, 2]),
    roughness: 0.78,
  });
  const haussmannMatB = new THREE.MeshStandardMaterial({
    map: getHaussmannFacadeTexture('#ebdcc2', '#ccb896', [2, 2]),
    roughness: 0.80,
  });

  // 1. HERO PERCH: PARISIAN HAUSSMANN PENTHOUSE STONE BALCONY TERRACE (flush at y = 0, perched 6.2 units above Paris streets!)
  const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.42, 5.2), cobbleMat);
  balconyFloor.position.set(0, -0.21, 0.05);
  balconyFloor.receiveShadow = true;
  group.add(balconyFloor);

  // Carved stone cornice corbel & textured Haussmann building wall plunging down beneath the penthouse terrace!
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.34, 5.6), limestoneMat);
  cornice.position.set(0, -0.52, 0.05);
  group.add(cornice);
  const subBuilding = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.6, 5.0), haussmannMatA);
  subBuilding.position.set(0, -3.5, 0.05);
  group.add(subBuilding);

  // Ornate black Parisian Wrought-Iron Balcony Railings around left, right & back edge of the penthouse terrace!
  const buildIronRailing = (len, isZ = false) => {
    const rg = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.08 : len, 0.06, isZ ? len : 0.08), ironMat);
    top.position.y = 0.76;
    rg.add(top);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.08 : len, 0.06, isZ ? len : 0.08), ironMat);
    bot.position.y = 0.14;
    rg.add(bot);
    const count = Math.max(4, Math.floor(len / 0.42));
    for (let i = 0; i <= count; i++) {
      const p = -len / 2 + (i / count) * len;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 6), ironMat);
      bar.position.set(isZ ? 0 : p, 0.44, isZ ? p : 0);
      rg.add(bar);
    }
    return rg;
  };
  const backRail = buildIronRailing(7.6, false);
  backRail.position.set(0, 0, -2.52);
  group.add(backRail);
  for (const side of [-1, 1]) {
    const sRail = buildIronRailing(5.0, true);
    sRail.position.set(side * 3.85, 0, 0.05);
    group.add(sRail);
    // Detailed Parisian Bistro Table with Croissant, Espresso Cup & Woven Bistro Chair flanking the balcony!
    const bistroSet = buildParisianBistroSet({ side });
    bistroSet.position.set(side * 3.15, 0, 1.48);
    group.add(bistroSet);

    const pot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.44, 0.45), makeMat(0x524b45));
    pot.position.set(side * 3.25, 0.22, -2.15);
    group.add(pot);
    const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), boxwoodMat);
    shrub.scale.set(1.25, 0.9, 0.85);
    shrub.position.set(side * 3.25, 0.56, -2.15);
    group.add(shrub);
  }
  // Golden-hour volumetric Parisian sunbeams streaming across the Eiffel Tower!
  group.add(buildVolumetricSunbeams({ color: 0xffe2ad, opacity: 0.09, count: 4 }));

  // 2. Panoramic Paris Haussmann Mansard Rooftops & Detailed Textured Buildings flanking the boulevard below!
  const buildParisBlock = (w, h, d, wallMat, awningColor) => {
    const grp = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    b.position.y = h / 2;
    grp.add(b);
    // Tapered blue-grey Zinc Mansard Roof with terracotta Parisian chimney pots!
    const geo = new THREE.BoxGeometry(w + 0.2, 1.55, d + 0.2, 1, 2, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > 0) {
        pos.setX(i, pos.getX(i) * 0.84);
        pos.setZ(i, pos.getZ(i) * 0.78);
      }
    }
    geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, zincRoofMat);
    roof.position.y = h + 0.77;
    grp.add(roof);
    const chimMat = makeMat(0xc46b4b, { roughness: 0.82 });
    for (const cx of [-w * 0.28, w * 0.26]) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.46), limestoneMat);
      ch.position.set(cx, h + 1.72, -0.1);
      grp.add(ch);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.34, 8), chimMat);
      pot.position.set(cx, h + 2.12, -0.1);
      grp.add(pot);
    }
    // Striped ground café awning
    const awMat = makeMat(awningColor, { roughness: 0.7 });
    for (let s = 0; s < 8; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry((w * 0.92) / 8, 0.12, 1.25), s % 2 === 0 ? awMat : creamMat);
      st.position.set(-w * 0.41 + s * ((w * 0.92) / 8), h * 0.38, d / 2 + 0.55);
      st.rotation.x = 0.34;
      grp.add(st);
    }
    return grp;
  };

  const leftParis = buildParisBlock(8.2, 7.6, 4.4, haussmannMatA, 0x9c2839);
  leftParis.position.set(-8.6, -6.2, -9.8);
  leftParis.rotation.y = 0.28;
  group.add(leftParis);

  const rightParis = buildParisBlock(8.2, 7.2, 4.4, haussmannMatB, 0x3b6e58);
  rightParis.position.set(8.8, -6.2, -9.6);
  rightParis.rotation.y = -0.28;
  group.add(rightParis);

  // 3. Detailed Multi-Tiered Iron Lattice EIFFEL TOWER framed cleanly in the open gap right of the cat & beacon below top pills!!
  const eiffel = new THREE.Group();
  eiffel.position.set(3.25, -6.2, -16.8);
  eiffel.scale.setScalar(0.98);
  const towerMat = makeMat(0x635248, { roughness: 0.44, metalness: 0.62 });

  // 4 sweeping splayed arched legs + ornate base arches on all sides!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.3, 0.48), towerMat);
      leg.position.set(sx * 1.38, 1.48, sz * 1.38);
      leg.rotation.z = sx * 0.28;
      leg.rotation.x = -sz * 0.28;
      eiffel.add(leg);
    }
  }
  const baseArch = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.14, 8, 22, Math.PI), towerMat);
  baseArch.position.set(0, 1.15, 1.15);
  eiffel.add(baseArch);

  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.36, 2.75), towerMat);
  deck1.position.y = 2.98;
  eiffel.add(deck1);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const midLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.65, 0.28), towerMat);
      midLeg.position.set(sx * 0.68, 4.3, sz * 0.68);
      midLeg.rotation.z = sx * 0.18;
      midLeg.rotation.x = -sz * 0.18;
      eiffel.add(midLeg);
    }
  }
  // Iron X-lattice cross bracing
  for (const rot of [-0.52, 0.52]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.45, 0.11), towerMat);
    brace.position.set(0, 4.3, 0.65);
    brace.rotation.z = rot;
    eiffel.add(brace);
  }
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.28, 1.62), towerMat);
  deck2.position.y = 5.62;
  eiffel.add(deck2);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.58, 3.85, 4), towerMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.y = 7.62;
  eiffel.add(spire);
  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.62), towerMat);
  topDeck.position.y = 9.42;
  eiffel.add(topDeck);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.92, 8), towerMat);
  antenna.position.y = 9.98;
  eiffel.add(antenna);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), makeEmissiveMat(0xfff1a8, 0xffcc4d, 1.0, 0.2));
  beacon.position.y = 10.48;
  eiffel.add(beacon);
  group.add(eiffel);

  // Soft distant Parisian Haussmann rooftop skyline silhouette behind the Eiffel Tower (fills horizon seamlessly!)
  const horizonCityMat = makeMat(0xc8bfba, { roughness: 0.92 });
  [
    [-12, -6.2, -26, 9, 4.2, 3],
    [-3.5, -6.2, -27, 8, 3.8, 3],
    [5.5, -6.2, -26.5, 9, 4.4, 3],
    [14, -6.2, -25.5, 8, 4.0, 3],
  ].forEach(([hx, hy, hz, w, h, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), horizonCityMat);
    b.position.set(hx, hy + h / 2, hz);
    group.add(b);
  });

  // Soft golden-hour Paris sunset glow behind the Eiffel Tower!
  const parisGlow = buildSunGlowHalo(4.2, 0xffd79e, 0.18);
  parisGlow.position.set(3.2, 2.5, -24.0);
  group.add(parisGlow);

  const clouds = addSoftClouds(group, 0xfff8f0, 0.84, 6.2, 6);
  animItems.push((t) => {
    beacon.scale.setScalar(0.92 + Math.sin(t * 2.8) * 0.16);
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.12 + c.userData.phase) * 0.6));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 12. ROYAL VELVET SALON — GILDED VERSAILLES ROYAL BALCONY IN THE HALL OF MIRRORS!! ====================
export function buildRoyalPalaceSalonWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Gleaming Versailles Inlaid Chevron Oak Parquet Ballroom Floor below (y = -2.25 so tall sculpted piano legs & brass pedals shine!)
  const parquetMat = new THREE.MeshStandardMaterial({
    map: getVersaillesParquetTexture(),
    roughness: 0.40,
    metalness: 0.08,
  });
  group.add(buildGroundDisk(parquetMat, { radius: 48, y: -2.25 }));

  const velvetMat = makeMat(0x7c172c, { roughness: 0.84 });
  const goldMat = makeMat(0xf0c756, { roughness: 0.24, metalness: 0.84 });
  const marbleMat = makeMat(0xf7f0e4, { roughness: 0.38, metalness: 0.06 });
  const boiserieMat = new THREE.MeshStandardMaterial({
    map: getVersaillesBoiserieTexture(),
    roughness: 0.46,
    metalness: 0.12,
  });
  const mirrorMat = new THREE.MeshStandardMaterial({
    map: getVersaillesMirrorTexture(),
    emissive: new THREE.Color(0xffe5a8),
    emissiveIntensity: 0.28,
    roughness: 0.16,
    metalness: 0.38,
  });
  const crystalMat = makeEmissiveMat(0xfff8d6, 0xffd266, 1.0, 0.2);

  // 2. HERO PERCH: GIANT GLOSSY EBONY-AND-GOLD CURVED BAROQUE GRAND PIANO (flush performance deck at y = 0!)
  const piano = new THREE.Group();
  const ebonyMat = new THREE.MeshPhysicalMaterial({
    color: 0x16161c,
    roughness: 0.14,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // Sculpted S-Curved Grand Piano Case Shape (classic curved treble tail on right, straight bass side on left!)
  const pShape = new THREE.Shape();
  pShape.moveTo(-4.1, -2.5);
  pShape.lineTo(1.6, -2.5);
  pShape.bezierCurveTo(3.8, -2.5, 4.7, -1.2, 4.3, 0.4);
  pShape.bezierCurveTo(3.9, 1.8, 3.6, 2.4, 2.2, 2.5);
  pShape.lineTo(-4.1, 2.5);
  pShape.closePath();

  const pBodyGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.74, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 });
  pBodyGeo.rotateX(Math.PI / 2);
  const pBody = new THREE.Mesh(pBodyGeo, ebonyMat);
  // Top face of bevelled ebony case sits cleanly at y = -0.02 so the crimson velvet runner at y = 0.01 has ZERO z-fighting!
  pBody.position.set(0, -0.08, 0.05);
  pBody.castShadow = true;
  pBody.receiveShadow = true;
  piano.add(pBody);

  // Gleaming Gold-Leaf Baroque Molding hugging the curved Grand Piano rim tightly!
  const pRimPts = pShape.getPoints(48).map((p) => new THREE.Vector3(p.x, -0.14, p.y + 0.05));
  pRimPts.push(pRimPts[0].clone());
  piano.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pRimPts), 64, 0.06, 8, true), goldMat));
  const pRimBotPts = pShape.getPoints(48).map((p) => new THREE.Vector3(p.x, -0.78, p.y + 0.05));
  pRimBotPts.push(pRimBotPts[0].clone());
  piano.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pRimBotPts), 64, 0.065, 8, true), goldMat));

  // Unmistakable Full 88-Key Ivory & Ebony Piano Keyboard extending along the front lip below the cat!
  const keyBed = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 0.92), ebonyMat);
  keyBed.position.set(-0.6, -0.58, 2.82);
  piano.add(keyBed);
  const keyMat = new THREE.MeshStandardMaterial({ map: getPianoKeyboardTexture(), roughness: 0.32 });
  const keys = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.08, 0.76), keyMat);
  keys.position.set(-0.6, -0.44, 2.86);
  piano.add(keys);
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.96), ebonyMat);
    cheek.position.set(-0.6 + side * 3.25, -0.46, 2.82);
    piano.add(cheek);
  }

  // Three Tall Carved Gilded Piano Legs + Golden Pedal Lyre reaching cleanly down to the Versailles parquet (y = -2.25)!
  [[-3.4, 2.0], [2.4, 2.0], [-0.4, -1.9]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 1.48, 12), ebonyMat);
    leg.position.set(lx, -1.48, lz);
    piano.add(leg);
    const goldCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), goldMat);
    goldCollar.rotation.x = Math.PI / 2;
    goldCollar.position.set(lx, -0.92, lz);
    piano.add(goldCollar);
    const caster = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), goldMat);
    caster.position.set(lx, -2.14, lz);
    piano.add(caster);
  });
  // Gilded Pedal Lyre & 3 Brass Pedals prominently visible beneath the keyboard!
  for (const sx of [-0.36, 0.36]) {
    const lyreBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.32, 8), goldMat);
    lyreBar.position.set(-0.6 + sx, -1.42, 2.15);
    piano.add(lyreBar);
  }
  const pedalBox = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.32), ebonyMat);
  pedalBox.position.set(-0.6, -2.02, 2.15);
  piano.add(pedalBox);
  for (const px of [-0.25, 0, 0.25]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.44), goldMat);
    ped.position.set(-0.6 + px, -2.02, 2.42);
    piano.add(ped);
  }

  // Open Glossy Ebony-and-Gold Grand Piano Lid hinging BACKWARD/UPWARD behind z = -2.42 (ZERO clipping with Solo or Band cats!!)
  const lidGrp = new THREE.Group();
  lidGrp.position.set(0, -0.02, -2.44);
  // Tilts BACKWARD into -Z & UPWARD into +Y so it frames all 7 cats from behind like a royal concert acoustic shell!
  lidGrp.rotation.x = 0.72;
  const lidGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.12, bevelEnabled: false });
  lidGeo.rotateX(Math.PI / 2);
  const lid = new THREE.Mesh(lidGeo, ebonyMat);
  lid.position.set(0, 0, -2.5);
  lidGrp.add(lid);
  const lidGoldRim = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.09, 0.10), goldMat);
  lidGoldRim.position.set(-0.4, -0.05, -4.95);
  lidGrp.add(lidGoldRim);
  piano.add(lidGrp);

  // Ornate Gilded Brass Piano Music Desk with Open Sheet Music on the back-left rim of the Grand Piano!
  const musicDesk = new THREE.Group();
  musicDesk.position.set(-2.95, 0.02, -2.15);
  musicDesk.rotation.x = -0.22;
  const deskFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.05), goldMat);
  deskFrame.position.y = 0.38;
  musicDesk.add(deskFrame);
  const sheetL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.07), makeMat(0xfffaf0, { roughness: 0.85 }));
  sheetL.position.set(-0.26, 0.39, 0.02);
  musicDesk.add(sheetL);
  const sheetR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.07), makeMat(0xfffaf0, { roughness: 0.85 }));
  sheetR.position.set(0.26, 0.39, 0.02);
  musicDesk.add(sheetR);
  piano.add(musicDesk);

  // Plush crimson velvet piano top runner sitting cleanly above the ebony deck (zero z-fighting!)
  const runnerRed = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.03, 3.9), velvetMat);
  runnerRed.position.set(-0.2, 0.008, 0.05);
  runnerRed.receiveShadow = true;
  piano.add(runnerRed);
  group.add(piano);

  // 3. Palace of Versailles Hall of Mirrors (Galerie des Glaces) with Gilded Boiserie Paneling & Painted Ceiling Fresco!
  const gallery = new THREE.Group();
  gallery.position.set(0, -2.25, -7.85);

  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(19.6, 10.0, 0.55), boiserieMat);
  wallBack.position.set(0, 5.0, -0.35);
  gallery.add(wallBack);
  const corniceTop = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.56, 1.02), goldMat);
  corniceTop.position.set(0, 9.88, -0.15);
  gallery.add(corniceTop);
  // Painted Baroque Versailles Vaulted Ceiling Fresco overhead!
  const ceilingFresco = new THREE.Mesh(
    new THREE.PlaneGeometry(20.0, 17.5),
    new THREE.MeshStandardMaterial({ map: getVersaillesCeilingFrescoTexture(), roughness: 0.72 })
  );
  ceilingFresco.rotation.x = Math.PI / 2;
  ceilingFresco.position.set(0, 9.95, 7.8);
  gallery.add(ceilingFresco);

  const palaceLight = new THREE.PointLight(0xffdc8a, 2.5, 22, 1.4);
  palaceLight.position.set(0, 4.4, -0.5);
  group.add(palaceLight);

  for (let i = -2; i <= 2; i++) {
    const bx = i * 2.95;
    const mirrorRect = new THREE.Mesh(new THREE.BoxGeometry(1.68, 4.35, 0.14), mirrorMat);
    mirrorRect.position.set(bx, 3.15, 0.0);
    gallery.add(mirrorRect);
    const mirrorArch = new THREE.Mesh(new THREE.CircleGeometry(0.84, 24, 0, Math.PI), mirrorMat);
    mirrorArch.position.set(bx, 5.32, 0.072);
    gallery.add(mirrorArch);

    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.09, 10, 22, Math.PI), goldMat);
    archTrim.position.set(bx, 5.32, 0.06);
    gallery.add(archTrim);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), goldMat);
    crest.scale.set(1.25, 0.95, 0.45);
    crest.position.set(bx, 6.45, 0.08);
    gallery.add(crest);

    if (Math.abs(i) === 1) {
      const dx = bx - Math.sign(i) * 1.06;
      const curtain = buildSculptedVelvetCurtain({ height: 7.4, width: 1.05, velvetMat, goldMat });
      curtain.position.set(dx, 0.0, 0.34);
      gallery.add(curtain);
    }
  }

  for (let c = 0; c < 6; c++) {
    const cx = -7.38 + c * 2.95;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.95, 0.74), marbleMat);
    ped.position.set(cx, 0.475, 0.25);
    gallery.add(ped);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 5.8, 14), marbleMat);
    shaft.position.set(cx, 3.85, 0.25);
    gallery.add(shaft);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.27, 0.40, 14), goldMat);
    cap.position.set(cx, 6.92, 0.25);
    gallery.add(cap);
  }
  group.add(gallery);

  // Enclosing Left & Right Gilded Boiserie & Sculpted Velvet Curtain Salon Side Walls (cornice cleanly proud of outer wall — zero z-fighting!)
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 10.0, 16.5), boiserieMat);
    sideWall.position.set(side * 9.4, 2.75, 0.2);
    group.add(sideWall);
    const sideCornice = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 16.8), goldMat);
    sideCornice.position.set(side * 9.26, 7.58, 0.2);
    group.add(sideCornice);
    const sideCurtain = buildSculptedVelvetCurtain({ height: 7.5, width: 2.2, velvetMat, goldMat });
    sideCurtain.rotation.y = -side * (Math.PI / 2);
    sideCurtain.position.set(side * 8.92, -2.25, -1.8);
    group.add(sideCurtain);
  }

  // 4. Three Ornate Multi-Arm Versailles Crystal & Gold Chandeliers with Flickering Candles!
  const chandies = [];
  [-4.0, 0.0, 4.0].forEach((cx, idx) => {
    const cg = buildDetailedChandelier(goldMat, crystalMat);
    const baseY = idx === 1 ? 3.85 : 4.35;
    cg.position.set(cx, baseY, idx === 1 ? -3.2 : -3.8);
    cg.userData = { baseY, phase: idx * 1.4 };
    group.add(cg);
    chandies.push(cg);
  });

  const sparkles = addFloatingMotes(group, {
    count: 28,
    color: 0xffe89c,
    size: 0.052,
    spreadX: 7.8,
    minY: 0.8,
    maxY: 5.4,
    zCenter: -2.4,
    zSpread: 4.8,
  });

  animItems.push((t) => {
    chandies.forEach((c) => {
      c.position.y = c.userData.baseY + Math.sin(t * 1.0 + c.userData.phase) * 0.06;
      c.rotation.y = t * 0.14;
    });
    sparkles.forEach((s) => {
      const d = s.userData;
      s.position.y = d.by + Math.sin(t * 1.2 + d.phase) * 0.2;
      s.scale.setScalar(0.65 + Math.sin(t * 3.0 + d.phase) * 0.35);
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
