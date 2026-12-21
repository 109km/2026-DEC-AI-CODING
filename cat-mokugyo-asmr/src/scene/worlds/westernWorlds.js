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
import { buildDetailedStarlightCanyonWorld } from './starlightCanyonWorld.js';
import { buildDetailedParisCafeWorld } from './montmartreCafeWorld.js';
import { buildDetailedRoyalPalaceSalonWorld } from './royalPalaceWorld.js';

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
  return buildDetailedStarlightCanyonWorld();
}

// ==================== 11. MONTMARTRE CAFÉ TERRACE — PARISIAN HAUSSMANN PENTHOUSE ROOFTOP BALCONY FACING EIFFEL TOWER!! ====================
export function buildParisCafeWorld() {
  return buildDetailedParisCafeWorld();
}

// ==================== 12. ROYAL VELVET SALON — GILDED VERSAILLES ROYAL BALCONY IN THE HALL OF MIRRORS!! ====================
export function buildRoyalPalaceSalonWorld() {
  return buildDetailedRoyalPalaceSalonWorld();
}
