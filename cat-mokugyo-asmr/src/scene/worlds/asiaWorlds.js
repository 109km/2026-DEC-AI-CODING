import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getStoneFlagstoneTexture,
  getWoodDeckPlankTexture,
  getShojiGridTexture,
  getImperialPlaqueTexture,
  getTatamiBoatTexture,
  getGoldenTileSlopeTexture,
  normalizeShapeUVs,
  buildGroundDisk,
  buildSculptedMountain,
  buildCurvedAsianRoof,
  buildLushSakuraTree,
  buildGlowingLantern,
  buildSunGlowHalo,
  addSoftClouds,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  buildDetailedPineTree,
  buildWeepingWillowTree,
  buildVolumetricSunbeams,
  buildMilkyWayBand,
  buildCozyTeaTrayProp,
} from './worldDetailBuilders.js';

function buildFiveTierPagoda(scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const redMat = makeMat(0xb8352a, { roughness: 0.58 });
  const creamMat = makeMat(0xf5ebd6, { roughness: 0.82 });
  const goldMat = makeMat(0xebc154, { roughness: 0.34, metalness: 0.68 });
  const stoneMat = makeMat(0x8a8780, { roughness: 0.9 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 2.6), stoneMat);
  plinth.position.y = 0.375;
  grp.add(plinth);

  let y = 0.75;
  for (let tier = 0; tier < 5; tier++) {
    const s = 1 - tier * 0.13;
    const w = 1.95 * s;
    const h = 0.88 * (1 - tier * 0.05);

    const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), tier === 0 ? redMat : creamMat);
    core.position.y = y + h / 2;
    grp.add(core);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * s, 0.065 * s, h, 8), redMat);
        col.position.set(sx * (w * 0.5 + 0.02), y + h / 2, sz * (w * 0.5 + 0.02));
        grp.add(col);
      }
    }

    const roof = buildCurvedAsianRoof({
      width: w * 1.56,
      depth: w * 1.56,
      height: 0.44 * s + 0.12,
      roofColor: 0x333945,
      ridgeColor: 0x20252e,
      goldTrim: 0xebc154,
    });
    roof.position.y = y + h - 0.04;
    grp.add(roof);
    y += h + 0.24 * s;
  }

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.55, 10), goldMat);
  spire.position.y = y + 0.88;
  grp.add(spire);
  for (let r = 0; r < 5; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 - r * 0.012, 0.02, 6, 14), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 0.42 + r * 0.16;
    grp.add(ring);
  }
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
  jewel.position.y = y + 1.66;
  grp.add(jewel);
  return grp;
}

/**
 * Helper: Sculpted pointed-bow wooden boat hull (ExtrudeGeometry) so boats read unmistakably as boats!
 */
function buildPointedBoatHull({ length = 10.6, width = 5.4, depth = 1.25, hullMat, gunwaleMat, deckMat } = {}) {
  const grp = new THREE.Group();
  const halfL = length / 2;
  const halfW = width / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-halfL, 0);
  shape.quadraticCurveTo(-halfL * 0.72, halfW, -halfL * 0.32, halfW);
  shape.lineTo(halfL * 0.32, halfW);
  shape.quadraticCurveTo(halfL * 0.72, halfW, halfL, 0);
  shape.quadraticCurveTo(halfL * 0.72, -halfW, halfL * 0.32, -halfW);
  shape.lineTo(-halfL * 0.32, -halfW);
  shape.quadraticCurveTo(-halfL * 0.72, -halfW, -halfL, 0);

  // Main wooden boat hull positioned cleanly below y = 0 so its top bevel never covers the tatami deck!
  const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
  hullGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = -0.16;
  hull.castShadow = true;
  hull.receiveShadow = true;
  grp.add(hull);

  // Lower narrower keel layer underneath for sleek water-cutting boat profile
  const keelGeo = new THREE.ExtrudeGeometry(shape, { depth: depth * 0.55, bevelEnabled: false });
  keelGeo.rotateX(Math.PI / 2);
  keelGeo.scale(0.86, 1.0, 0.76);
  const keel = new THREE.Mesh(keelGeo, hullMat);
  keel.position.y = -depth * 0.78;
  grp.add(keel);

  // Raised sculpted wooden gunwale rim lip around the boat perimeter
  const rimPts = shape.getPoints(36).map((p) => new THREE.Vector3(p.x, 0.16, p.y));
  rimPts.push(rimPts[0].clone());
  const rim = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 56, 0.16, 8, true),
    gunwaleMat
  );
  grp.add(rim);

  // Flat usable deck surface flush at y = 0.0 inside the boat with normalized 0..1 UVs for crisp tatami/planks!
  const deckGeo = new THREE.ShapeGeometry(shape, 24);
  deckGeo.rotateX(-Math.PI / 2);
  deckGeo.scale(0.94, 1.0, 0.92);
  normalizeShapeUVs(deckGeo);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.y = 0.005;
  deck.receiveShadow = true;
  grp.add(deck);

  return grp;
}

// ==================== 1. KYOTO ZEN SHRINE — KIYOMIZU-DERA WOODEN CLIFF STAGE ====================
export function buildKyotoZenShrineWorld() {
  const group = new THREE.Group();
  const animItems = [];

  const cypressTex = getWoodDeckPlankTexture('#a47349', '#5e3c22', [5, 3]);
  const cypressMat = new THREE.MeshStandardMaterial({ map: cypressTex, roughness: 0.76 });
  const timberMat = makeMat(0x633b22, { roughness: 0.78 });
  const darkTimberMat = makeMat(0x452716, { roughness: 0.80 });
  const goldMat = makeMat(0xebc154, { roughness: 0.34, metalness: 0.68 });

  // 1. HERO PERCH: CANTILEVERED KIYOMIZU-DERA WOODEN CLIFF STAGE (flush at y = 0!)
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.32, 5.2), cypressMat);
  stageDeck.position.set(0, -0.16, 0.05);
  stageDeck.receiveShadow = true;
  group.add(stageDeck);

  const buildRailSegment = (len, isZ = false) => {
    const rg = new THREE.Group();
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.14 : len, 0.12, isZ ? len : 0.14), timberMat);
    topBar.position.y = 0.72;
    rg.add(topBar);
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.10 : len, 0.08, isZ ? len : 0.10), darkTimberMat);
    midBar.position.y = 0.38;
    rg.add(midBar);
    const lowBar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.10 : len, 0.08, isZ ? len : 0.10), darkTimberMat);
    lowBar.position.y = 0.12;
    rg.add(lowBar);
    // Individual carved vertical cedar balusters!
    const count = Math.max(4, Math.floor(len / 0.52));
    for (let i = 1; i < count; i++) {
      const p = -len / 2 + (i / count) * len;
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.62, 0.055), darkTimberMat);
      bal.position.set(isZ ? 0 : p, 0.42, isZ ? p : 0);
      rg.add(bal);
    }
    return rg;
  };
  for (const side of [-1, 1]) {
    const rSide = buildRailSegment(5.1, true);
    rSide.position.set(side * 3.72, 0, 0.05);
    group.add(rSide);
    for (const pz of [-2.45, 0.05, 2.55]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 10), timberMat);
      post.position.set(side * 3.72, 0.42, pz);
      group.add(post);
      const giboshi = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 10), goldMat);
      giboshi.position.set(side * 3.72, 0.94, pz);
      group.add(giboshi);
    }
  }
  const backRail = buildRailSegment(7.5, false);
  backRail.position.set(0, 0, -2.45);
  group.add(backRail);

  // Towering Interlocking Cedar Stilt Scaffold plunging down into the sakura valley below!
  for (const sx of [-3.3, -1.65, 0, 1.65, 3.3]) {
    for (const sz of [-2.15, 0.05, 2.25]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 8.2, 8), darkTimberMat);
      pillar.position.set(sx, -4.25, sz);
      group.add(pillar);
    }
  }
  for (let row = 1; row <= 4; row++) {
    const by = -row * 1.65;
    for (const sz of [-2.15, 2.25]) {
      const beamX = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 0.18), timberMat);
      beamX.position.set(0, by, sz);
      group.add(beamX);
    }
    for (const sx of [-3.3, 3.3]) {
      const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 4.8), timberMat);
      beamZ.position.set(sx, by, 0.05);
      group.add(beamZ);
    }
  }

  // 2. Lush Valley of Pink Cherry Blossom Clouds below (y = -7.8)
  group.add(buildGroundDisk(makeMat(0x5c7f54, { roughness: 0.94 }), { radius: 68, y: -7.8 }));

  [
    [-6.8, -5.8, -1.8, 1.85, 3],
    [-4.8, -6.2, -5.2, 1.65, 5],
    [6.6, -5.6, -2.0, 1.92, 7],
    [4.6, -6.4, -5.4, 1.62, 11],
    [-7.8, -5.5, 2.2, 1.55, 13],
    [7.8, -5.4, 2.0, 1.58, 17],
    [0.0, -6.6, -6.2, 1.75, 19],
  ].forEach(([tx, ty, tz, sc, seed]) => {
    const tree = buildLushSakuraTree({ scale: sc, seed });
    tree.position.set(tx, ty, tz);
    group.add(tree);
  });

  // 3. 5-Tier Vermilion Yasaka Pagoda (left) + Shoji Temple Hall + Majestic Snow-Capped Mt. Fuji (right)!
  const pagoda = buildFiveTierPagoda(1.65);
  pagoda.position.set(-7.6, -5.4, -12.8);
  pagoda.rotation.y = 0.24;
  group.add(pagoda);

  const midTemple = new THREE.Group();
  midTemple.position.set(-3.6, -4.6, -13.4);
  const shojiMat = new THREE.MeshStandardMaterial({
    map: getShojiGridTexture(),
    emissive: new THREE.Color(0xffc978),
    emissiveIntensity: 0.25,
    roughness: 0.78,
  });
  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 2.4), shojiMat);
  hall.position.y = 1.2;
  midTemple.add(hall);
  const hallRoof = buildCurvedAsianRoof({
    width: 7.4,
    depth: 4.2,
    height: 1.55,
    roofColor: 0x2d333f,
    ridgeColor: 0x1a1e26,
    goldTrim: 0xebc154,
  });
  hallRoof.position.y = 2.35;
  midTemple.add(hallRoof);
  group.add(midTemple);

  const fuji = buildSculptedMountain({
    width: 26,
    height: 16.5,
    depth: 16,
    color: 0x6a89a8,
    snowColor: 0xf8fbff,
    snowLine: 0.60,
    seed: 19,
  });
  fuji.position.set(6.8, -7.8, -28.0);
  group.add(fuji);

  [
    [-16.5, -7.8, -24.5, 18, 9.5, 10, 0x6e8f88, 5],
    [-4.2, -7.8, -22.0, 16, 7.6, 9, 0x7fa090, 13],
    [16.8, -7.8, -22.5, 17, 8.8, 10, 0x6b8c85, 29],
  ].forEach(([x, y, z, w, h, d, col, seed]) => {
    const hill = buildSculptedMountain({ width: w, height: h, depth: d, color: col, seed });
    hill.position.set(x, y, z);
    group.add(hill);
  });

  for (const side of [-1, 1]) {
    const lan = buildGlowingLantern({ color: 0xffd27a, scale: 0.65 });
    lan.position.set(side * 3.72, 1.38, -2.45);
    group.add(lan);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8), darkTimberMat);
    pole.position.set(side * 3.72, 1.25, -2.45);
    group.add(pole);
  }

  // Cozy ceramic tea tray prop on the right veranda deck + right-side Kiyomizu Main Hall veranda eave corner!
  const kyotoTea = buildCozyTeaTrayProp({ porcelainBlue: false });
  kyotoTea.position.set(3.05, 0.0, 1.55);
  kyotoTea.rotation.y = -0.35;
  group.add(kyotoTea);

  const hallCorner = new THREE.Group();
  hallCorner.position.set(5.45, 0, -1.65);
  // Grounded cedar veranda deck + wooden foundation stilts beneath the right Kiyomizu hall corner!
  const cDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 4.0), cypressMat);
  cDeck.position.set(0.25, -0.17, -0.15);
  hallCorner.add(cDeck);
  for (const [px, pz] of [[-1.1, 1.4], [-1.1, -1.4], [1.4, 1.4]]) {
    const cStilt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 7.8, 8), darkTimberMat);
    cStilt.position.set(px, -4.1, pz);
    hallCorner.add(cStilt);
    const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.4, 10), timberMat);
    cPillar.position.set(px, 2.2, pz);
    hallCorner.add(cPillar);
  }
  const cWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.8, 2.8),
    new THREE.MeshStandardMaterial({ map: getShojiGridTexture(), emissive: new THREE.Color(0xffc978), emissiveIntensity: 0.25, roughness: 0.78 })
  );
  cWall.position.set(0.55, 1.9, -0.3);
  hallCorner.add(cWall);
  const cRoof = buildCurvedAsianRoof({ width: 5.2, depth: 5.4, height: 1.45, roofColor: 0x2d333f, ridgeColor: 0x1a1e26, goldTrim: 0xebc154 });
  cRoof.position.set(0.35, 4.15, -0.1);
  hallCorner.add(cRoof);
  group.add(hallCorner);

  // Lush Japanese Pine Trees mixed among the pink cherry blossoms + golden morning sunbeams!
  [[-9.5, -5.8, -6.2, 1.75], [-3.2, -6.4, -8.5, 1.55], [8.8, -5.8, -7.2, 1.8]].forEach(([px, py, pz, sc]) => {
    const pine = buildDetailedPineTree({ scale: sc });
    pine.position.set(px, py, pz);
    group.add(pine);
  });
  group.add(buildVolumetricSunbeams({ color: 0xffe8b5, opacity: 0.09, count: 4 }));

  const clouds = addSoftClouds(group, 0xfff8fa, 0.82, 5.8, 6);
  const petals = addFloatingMotes(group, {
    count: 42,
    color: 0xffbfd4,
    size: 0.072,
    spreadX: 11.0,
    minY: -2.0,
    maxY: 5.2,
    zCenter: -1.8,
    zSpread: 8.0,
  });

  animItems.push((t) => {
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.12 + c.userData.phase) * 0.75));
    petals.forEach((p) => {
      const d = p.userData;
      p.position.x = d.bx + Math.sin(t * d.speed + d.phase) * 0.75;
      p.position.y = ((d.by - t * 0.36 + 2.0) % 7.2 + 7.2) % 7.2 - 2.0;
      p.rotation.z = t * 1.4 + d.phase;
      p.rotation.x = t * 1.1;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 2. SAKURA LANTERN MATSURI — JAPANESE YAKATABUNE FESTIVAL RIVERBOAT!! ====================
export function buildSakuraMatsuriWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Shimmering Animated Rippling Twilight Indigo Festival River (y = -0.95)!
  const riverWater = createAnimatedWaterMaterial(0x1e2c57, { emissiveHex: 0x121938, emissiveIntensity: 0.48, roughness: 0.14 });
  group.add(buildGroundDisk(riverWater.material, { radius: 64, y: -0.95 }));
  animItems.push((t) => riverWater.update(t));

  // 2. HERO PERCH: TRADITIONAL JAPANESE YAKATABUNE LANTERN RIVERBOAT (pointed wooden hull + tatami deck at y = 0!)
  const boat = new THREE.Group();
  const hullMat = makeMat(0x784a2d, { roughness: 0.72 });
  const gunwaleMat = makeMat(0x52301b, { roughness: 0.68 });
  const tatamiMat = new THREE.MeshStandardMaterial({ map: getTatamiBoatTexture(), roughness: 0.88 });
  const vermMat = makeMat(0xcc3326, { roughness: 0.48 });
  const darkMat = makeMat(0x231d26, { roughness: 0.65 });
  const goldMat = makeMat(0xf4ca5a, { roughness: 0.30, metalness: 0.74 });

  const hull = buildPointedBoatHull({
    length: 11.4,
    width: 5.5,
    depth: 1.05,
    hullMat,
    gunwaleMat,
    deckMat: tatamiMat,
  });
  hull.position.set(0, 0, 0.05);
  boat.add(hull);

  // Open timber canopy posts at the 4 corners supporting a classic sloping Yakatabune wooden awning HIGH overhead (y = 4.45)!
  const canopyLanterns = [];
  const lanCols = [0xff5442, 0xffcc52, 0xff6e52, 0xffd266, 0xff5442];
  for (const sx of [-3.55, 3.55]) {
    for (const sz of [-2.05, 2.15]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 4.35, 10), gunwaleMat);
      post.position.set(sx, 2.18, sz);
      boat.add(post);
    }
  }
  // Open-air pitched bamboo-shingle Yakatabune canopy roof with exposed wooden tie beams & rafters cleanly above the cats!
  const canopyRoof = buildCurvedAsianRoof({
    width: 8.4,
    depth: 5.2,
    height: 0.92,
    roofColor: 0x423026,
    ridgeColor: 0x261a14,
    goldTrim: 0xe6bc55,
  });
  canopyRoof.position.set(0, 4.25, 0.05);
  boat.add(canopyRoof);
  for (let r = -3; r <= 3; r++) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 4.45), gunwaleMat);
    rafter.position.set(r * 1.15, 4.22, 0.05);
    boat.add(rafter);
  }
  // Cozy festival tea tray & carved wooden steering oar inside the Yakatabune riverboat!
  const boatTea = buildCozyTeaTrayProp({ porcelainBlue: false });
  boatTea.position.set(3.2, 0.01, 1.25);
  boatTea.rotation.y = -0.45;
  boat.add(boatTea);
  const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.8, 8), gunwaleMat);
  oar.rotation.z = Math.PI / 2 - 0.14;
  oar.position.set(-4.35, 0.25, -1.85);
  boat.add(oar);

  // Row of glowing red & gold paper Chōchin lanterns hanging under the front & back canopy eaves!
  for (let i = 0; i < 7; i++) {
    const lx = -3.0 + i * 1.0;
    const lanF = buildGlowingLantern({ color: lanCols[i % lanCols.length], scale: 0.68, tassel: true });
    lanF.position.set(lx, 3.78, 2.38);
    lanF.userData = { baseY: 3.78, phase: i * 0.7 };
    boat.add(lanF);
    canopyLanterns.push(lanF);

    if (i % 2 === 0) {
      const lanB = buildGlowingLantern({ color: lanCols[(i + 1) % lanCols.length], scale: 0.64, tassel: false });
      lanB.position.set(lx, 3.78, -2.28);
      lanB.userData = { baseY: 3.78, phase: i * 0.7 + 1.2 };
      boat.add(lanB);
      canopyLanterns.push(lanB);
    }
  }
  group.add(boat);

  // Warm amber lantern light glowing across the tatami boat & cats!
  const boatLight = new THREE.PointLight(0xffaa56, 2.7, 19, 1.5);
  boatLight.position.set(0, 3.4, 0.4);
  group.add(boatLight);

  // 3. 26 Glowing Square Tōrō Nagashi Floating Paper Water Lanterns drifting gently across the indigo river!
  const waterLanterns = [];
  const waterLanMat = makeEmissiveMat(0xffeaa6, 0xff9436, 1.0, 0.36);
  let ws = 41;
  const wrand = () => ((ws = (ws * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 26; i++) {
    const lg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), darkMat);
    lg.add(base);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.38, 0.30), waterLanMat);
    lamp.position.y = 0.22;
    lg.add(lamp);
    let bx = (wrand() - 0.5) * 24;
    let bz = -3.8 - wrand() * 9.5;
    if (i < 6) {
      // Foreground flanking water lanterns on left & right of the boat!
      bx = (i % 2 === 0 ? -1 : 1) * (6.2 + wrand() * 4.5);
      bz = -1.8 + wrand() * 4.6;
    }
    lg.position.set(bx, -0.90, bz);
    lg.userData = { bx, bz, phase: wrand() * Math.PI * 2, speed: 0.18 + wrand() * 0.16 };
    // Soft warm lantern shimmer reflection on the dark twilight river beneath each floating lantern!
    const refl = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 10),
      new THREE.MeshBasicMaterial({ color: 0xffa84c, transparent: true, opacity: 0.18, depthWrite: false })
    );
    refl.rotation.x = -Math.PI / 2;
    refl.position.y = -0.02;
    lg.add(refl);
    group.add(lg);
    waterLanterns.push(lg);
  }

  // 4. Misty Sakura-Lined Hillside with Receding Vermilion Fushimi Inari Torii Gates across the river!
  const buildTorii = (scale = 1.0) => {
    const tg = new THREE.Group();
    tg.scale.setScalar(scale);
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.65, 12), vermMat);
      pillar.position.set(side * 1.95, 1.85, 0);
      tg.add(pillar);
    }
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.22, 0.22), vermMat);
    nuki.position.set(0, 3.05, 0);
    tg.add(nuki);
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.26, 0.34), vermMat);
    kasagi.position.set(0, 3.68, 0);
    tg.add(kasagi);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.16, 0.42), darkMat);
    cap.position.set(0, 3.88, 0);
    tg.add(cap);
    const plaqueGold = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.14), goldMat);
    plaqueGold.position.set(0, 3.36, 0.06);
    tg.add(plaqueGold);
    return tg;
  };

  const bankHillL = buildSculptedMountain({ width: 18, height: 6.5, depth: 10, color: 0x2a2446, seed: 7 });
  bankHillL.position.set(-8.8, -1.0, -15.5);
  group.add(bankHillL);
  const bankHillR = buildSculptedMountain({ width: 16, height: 5.5, depth: 10, color: 0x262040, seed: 13 });
  bankHillR.position.set(9.8, -1.0, -15.0);
  group.add(bankHillR);

  for (let i = 0; i < 4; i++) {
    const gate = buildTorii(1.05 - i * 0.08);
    gate.position.set(-5.8 - i * 1.4, -0.5 + i * 0.85, -10.2 - i * 1.9);
    gate.rotation.y = 0.42;
    group.add(gate);
  }
  [[-10.5, -0.8, -10.8, 1.45, 3], [8.8, -0.8, -11.5, 1.5, 9]].forEach(([x, y, z, s, seed]) => {
    const tree = buildLushSakuraTree({ scale: s, seed });
    tree.position.set(x, y, z);
    group.add(tree);
  });
  // Dark silhouetted Kyoto pines & Milky Way band deepening the festival night skyline!
  [[-13.5, -0.9, -12.5, 1.9], [-2.5, -0.9, -13.2, 1.65], [12.5, -0.9, -12.0, 2.0]].forEach(([px, py, pz, sc]) => {
    const pine = buildDetailedPineTree({ scale: sc, dark: true });
    pine.position.set(px, py, pz);
    group.add(pine);
  });
  group.add(buildMilkyWayBand({ y: 7.4, z: -26.0, tiltZ: -0.25, opacity: 0.45 }));

  // 5. Three Blooming Multi-Ring Hanabi Fireworks in the starry night sky!
  const fireworks = [];
  [
    [-4.8, 6.2, -16.5, 0xff8eb8, 0xffe49c, 0],
    [5.4, 6.5, -17.0, 0xffd166, 0xff7597, 2.1],
    [0.4, 7.6, -19.0, 0x7ef2ff, 0xffe88c, 4.0],
  ].forEach(([x, y, z, colA, colB, phase]) => {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    const matA = new THREE.MeshBasicMaterial({ color: colA });
    const matB = new THREE.MeshBasicMaterial({ color: colB });
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.012, 1.65, 5), matA);
      ray.position.set(Math.cos(ang) * 1.15, Math.sin(ang) * 1.15, 0);
      ray.rotation.z = ang - Math.PI / 2;
      fg.add(ray);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 6), matB);
      tip.position.set(Math.cos(ang) * 2.0, Math.sin(ang) * 2.0, 0);
      fg.add(tip);
    }
    fg.userData = { phase };
    group.add(fg);
    fireworks.push(fg);
  });

  const stars = addStarfield(group, 86, 0xffe8c2, 2.4);
  animItems.push((t) => {
    // Gentle tranquil water sway on the lanterns & floating water lamps
    canopyLanterns.forEach((l) => {
      l.rotation.z = Math.sin(t * 1.5 + l.userData.phase) * 0.08;
    });
    waterLanterns.forEach((wl) => {
      const d = wl.userData;
      wl.position.x = ((d.bx + t * d.speed + 12) % 24) - 12;
      wl.position.y = -0.90 + Math.sin(t * 1.8 + d.phase) * 0.03;
    });
    fireworks.forEach((fg) => {
      const cycle = ((t * 0.45 + fg.userData.phase) % 1);
      const bloom = Math.sin(Math.min(cycle * 1.35, 1) * Math.PI);
      fg.scale.setScalar(0.35 + bloom * 0.95);
      fg.rotation.z = t * 0.14;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.8 + st.userData.phase) * 0.3)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 3. JIANGNAN TEA PAVILION — LASHED BAMBOO GUILIN RAFT & WUPENG CANOPY!! ====================
export function buildJiangnanTeaPavilionWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Shimmering Animated Rippling Celadon Jade Guilin Lake (y = -0.52)!
  const jadeWater = createAnimatedWaterMaterial(0x589b96, { roughness: 0.14 });
  group.add(buildGroundDisk(jadeWater.material, { radius: 64, y: -0.52 }));
  animItems.push((t) => jadeWater.update(t));

  // 2. HERO PERCH: LASHED-BAMBOO GUILIN TEA RAFT WITH ARCHED BLACK WUPENG CANOPY (flush at y = 0!)
  const raft = new THREE.Group();
  const bamLogMat = makeMat(0xb8a468, { roughness: 0.68 });
  const bamNodeMat = makeMat(0x826f3c, { roughness: 0.78 });
  const ropeMat = makeMat(0x5c4228, { roughness: 0.92 });
  const wupengMat = makeMat(0x282d33, { roughness: 0.85, side: THREE.DoubleSide });
  const brassMat = makeMat(0xdea942, { roughness: 0.32, metalness: 0.72 });

  // 13 Thick lashed honey-bamboo raft poles running along X with classic curved upturned front bow tips!
  const poleCount = 13;
  const raftW = 9.4;
  const raftD = 5.4;
  for (let i = 0; i < poleCount; i++) {
    const pz = -raftD / 2 + (i / (poleCount - 1)) * raftD + 0.05;
    const poleR = 0.21;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(poleR, poleR, raftW, 12), bamLogMat);
    log.rotation.z = Math.PI / 2;
    log.position.set(0, -poleR, pz);
    log.receiveShadow = true;
    raft.add(log);

    // Upturned curved bamboo front/back bow tips!
    for (const side of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(poleR * 0.85, poleR, 0.95, 10), bamLogMat);
      tip.rotation.z = side * 1.18;
      tip.position.set(side * (raftW / 2 + 0.35), -poleR + 0.18, pz);
      raft.add(tip);
    }

    // Bamboo node rings along each log
    for (const nx of [-2.8, 0, 2.8]) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(poleR + 0.015, 0.025, 6, 12), bamNodeMat);
      node.rotation.y = Math.PI / 2;
      node.position.set(nx, -poleR, pz);
      raft.add(node);
    }
  }
  // Cross-lashed transverse bamboo deck beams + dark hemp lashing ropes
  for (const bx of [-3.4, 3.4]) {
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, raftD + 0.3, 10), ropeMat);
    cross.rotation.x = Math.PI / 2;
    cross.position.set(bx, -0.02, 0.05);
    raft.add(cross);
  }
  // Subtle woven bamboo floor mat resting smoothly at y = 0 so cats & wooden fish stand flush!
  const raftMatFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.04, 4.4),
    makeMat(0xd4c28e, { roughness: 0.88 })
  );
  raftMatFloor.position.set(0, -0.01, 0.05);
  raftMatFloor.receiveShadow = true;
  raft.add(raftMatFloor);

  // Authentic Arched Black Woven Wupeng Boat Canopy sheltering the back-left side of the raft (lush & clear of Band cats!)
  const wupengGrp = new THREE.Group();
  wupengGrp.position.set(-3.35, 0, -1.65);
  const archShell = new THREE.Mesh(
    new THREE.CylinderGeometry(1.92, 1.92, 2.85, 20, 1, true, 0, Math.PI),
    wupengMat
  );
  archShell.rotation.z = Math.PI / 2;
  archShell.rotation.y = Math.PI / 2;
  archShell.position.y = 0.02;
  wupengGrp.add(archShell);
  for (const ribZ of [-1.4, -0.45, 0.45, 1.4]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.06, 8, 22, Math.PI), bamNodeMat);
    rib.position.set(0, 0.02, ribZ);
    wupengGrp.add(rib);
  }
  raft.add(wupengGrp);

  // Warm glowing antique brass Chinese oil lantern resting on the raft beside the canopy!
  const oilLantern = new THREE.Group();
  oilLantern.position.set(-3.2, 0, 1.65);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 12), brassMat);
  lBase.position.y = 0.08;
  oilLantern.add(lBase);
  const lGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 12), makeEmissiveMat(0xfff0b5, 0xffa638, 1.0, 0.3));
  lGlass.position.y = 0.36;
  oilLantern.add(lGlass);
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.20, 12), brassMat);
  lCap.position.y = 0.65;
  oilLantern.add(lCap);
  raft.add(oilLantern);
  // Blue-and-white Qinghua porcelain tea tray & long bamboo punting pole resting on the Guilin raft!
  const raftTea = buildCozyTeaTrayProp({ porcelainBlue: true });
  raftTea.position.set(3.2, 0.02, 1.45);
  raftTea.rotation.y = -0.35;
  raft.add(raftTea);
  const puntPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 7.6, 8), bamLogMat);
  puntPole.rotation.z = Math.PI / 2;
  puntPole.rotation.y = 0.08;
  puntPole.position.set(0.6, 0.06, 2.38);
  raft.add(puntPole);
  group.add(raft);

  // 3. Blooming Pink Lotus Flowers, Emerald Lily Pads & Swimming Koi around the raft!
  const padMat = makeMat(0x4b8f5c, { roughness: 0.72 });
  const lotusMat = makeMat(0xffa6be, { roughness: 0.55 });
  [
    [-6.6, -1.2, 0.72], [-7.2, 2.2, 0.62], [6.4, -1.4, 0.76], [7.0, 2.0, 0.64],
    [-4.2, -4.8, 0.66], [4.4, -4.6, 0.64], [-8.8, -4.0, 0.78], [8.6, -3.6, 0.68],
  ].forEach(([lx, lz, lr], idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(lr, lr, 0.04, 14), padMat);
    pad.position.set(lx, -0.49, lz);
    group.add(pad);
    if (idx % 2 === 0) {
      const bloomGrp = new THREE.Group();
      bloomGrp.position.set(lx, -0.44, lz);
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lotusMat);
        pet.scale.set(1.4, 0.45, 0.72);
        pet.position.set(Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14);
        pet.rotation.y = -a;
        pet.rotation.z = 0.35;
        bloomGrp.add(pet);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), makeMat(0xffd95c));
      center.position.y = 0.08;
      bloomGrp.add(center);
      group.add(bloomGrp);
    }
  });

  const koiList = [];
  [[-6.4, 0.8, 1.35, 0xff6b35, 0], [6.6, 0.6, 1.25, 0xfff5e6, 2.2]].forEach(([cx, cz, rad, col, phase]) => {
    const koi = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 4, 8), makeMat(col, { roughness: 0.4 }));
    koi.rotation.x = Math.PI / 2;
    koi.position.set(cx + rad, -0.47, cz);
    koi.userData = { cx, cz, rad, phase };
    group.add(koi);
    koiList.push(koi);
  });

  // 4. Suzhou White-Wall Moon Gate Pavilion (right) + Hexagonal Lakeside Pavilion (left) + Ink-Wash Guilin Karst Peaks!
  const slateMat = new THREE.MeshStandardMaterial({ map: getStoneFlagstoneTexture('#8d9793', '#5c6662', [5, 4]), roughness: 0.82 });
  const marbleMat = makeMat(0xf4f0e6, { roughness: 0.78 });
  const tileMat = makeMat(0x2c363e, { roughness: 0.62 });
  const darkWoodMat = makeMat(0x5e3b28, { roughness: 0.72 });

  const wallIsland = new THREE.Group();
  wallIsland.position.set(5.4, -0.52, -9.8);
  wallIsland.rotation.y = -0.24;
  const wBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.85, 2.4), slateMat);
  wBase.position.y = 0.42;
  wallIsland.add(wBase);
  for (const side of [-1, 1]) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 0.36), marbleMat);
    seg.position.set(side * 2.35, 2.25, 0);
    wallIsland.add(seg);
    const cope = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.54), tileMat);
    cope.position.set(side * 2.35, 3.7, 0);
    wallIsland.add(cope);
  }
  const moonRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.20, 12, 30), marbleMat);
  moonRing.position.set(0, 2.3, 0);
  wallIsland.add(moonRing);
  const gateRoof = buildCurvedAsianRoof({ width: 4.1, depth: 1.5, height: 0.92, roofColor: 0x2b343b, ridgeColor: 0x1a2024, goldTrim: 0x9cb3ad });
  gateRoof.position.set(0, 3.65, 0);
  wallIsland.add(gateRoof);
  group.add(wallIsland);

  const pav = new THREE.Group();
  pav.position.set(-7.6, -0.52, -10.2);
  const pBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.9, 6), slateMat);
  pBase.position.y = 0.45;
  pav.add(pBase);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.45, 8), darkWoodMat);
    col.position.set(Math.cos(a) * 1.65, 2.1, Math.sin(a) * 1.65);
    pav.add(col);
  }
  const pavRoof = buildCurvedAsianRoof({ width: 4.1, height: 1.65, roofColor: 0x2c363e, ridgeColor: 0x1c2329, goldTrim: 0xe6c365, isHex: true });
  pavRoof.position.y = 3.35;
  pav.add(pavRoof);
  group.add(pav);

  // Graceful Weeping Willow Trees grounded on mossy riverside rock banks!
  const bankMossMat = makeMat(0x557d52, { roughness: 0.92 });
  const willows = [];
  [[-10.8, -0.52, -8.2, 1.75], [10.4, -0.52, -8.6, 1.85], [1.4, -0.52, -11.5, 1.4]].forEach(([wx, wy, wz, sc]) => {
    const bank = new THREE.Mesh(new THREE.SphereGeometry(2.2 * sc * 0.65, 14, 10), bankMossMat);
    bank.scale.set(1.35, 0.28, 1.1);
    bank.position.set(wx, wy + 0.04, wz);
    group.add(bank);
    const wTree = buildWeepingWillowTree({ scale: sc });
    wTree.position.set(wx, wy + 0.12, wz);
    group.add(wTree);
    willows.push(wTree);
  });
  animItems.push((t) => {
    willows.forEach((wt) => {
      (wt.userData.strands || []).forEach((st) => {
        st.rotation.z = Math.sin(t * 1.4 + st.userData.phase) * 0.08;
      });
    });
  });

  // Towering Ink-Wash Guilin Karst Limestone Peaks rising through golden-jade mist!
  [
    [-13.5, -0.52, -20.5, 8.2, 12.2, 6.5, 0x5e838a, 3],
    [-6.0, -0.52, -23.5, 9.0, 14.5, 7.2, 0x72989e, 7],
    [0.8, -0.52, -26.5, 9.8, 15.8, 7.6, 0x82a9ae, 11],
    [7.8, -0.52, -22.5, 8.8, 13.6, 7.0, 0x698f96, 17],
    [14.2, -0.52, -19.5, 7.8, 11.4, 6.2, 0x5a7f86, 23],
  ].forEach(([x, y, z, w, h, d, col, seed]) => {
    const peak = buildSculptedMountain({ width: w, height: h, depth: d, color: col, seed });
    peak.position.set(x, y, z);
    group.add(peak);
  });

  const clouds = addSoftClouds(group, 0xf2faf8, 0.72, 6.4, 6);
  animItems.push((t) => {
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.1 + c.userData.phase) * 0.6));
    koiList.forEach((k) => {
      const d = k.userData;
      const a = t * 0.55 + d.phase;
      k.position.x = d.cx + Math.cos(a) * d.rad;
      k.position.z = d.cz + Math.sin(a) * d.rad * 0.72;
      k.rotation.y = -a;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 4. CRIMSON LANTERN STREET — IMPERIAL CURVED GOLDEN-TILE PALACE ROOF RIDGE!! ====================
export function buildCrimsonLanternStreetWorld() {
  const group = new THREE.Group();
  const animItems = [];

  const stoneTex = getStoneFlagstoneTexture('#5c3838', '#331b1c', [7, 7]);
  group.add(buildGroundDisk(new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.62 }), { radius: 64, y: -6.8 }));

  const vermMat = makeMat(0xb82924, { roughness: 0.48 });
  const goldMat = makeMat(0xf0c24b, { roughness: 0.28, metalness: 0.74 });
  const goldTileMat = new THREE.MeshStandardMaterial({
    map: getGoldenTileSlopeTexture(),
    roughness: 0.34,
    metalness: 0.32,
  });
  const tealMat = makeMat(0x287872, { roughness: 0.58 });
  const marbleMat = makeMat(0xf2ebe0, { roughness: 0.74 });
  const warmWinMat = makeEmissiveMat(0xffe7b3, 0xff9b3d, 0.92, 0.45);

  // 1. HERO PERCH: SWEEPING IMPERIAL FORBIDDEN CITY GOLDEN-GLAZED-TILE PALACE ROOF RIDGE (flush crest at y = 0!)
  const roofCrest = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.38, 4.9), goldTileMat);
  roofCrest.position.set(0, -0.19, 0.05);
  roofCrest.receiveShadow = true;
  group.add(roofCrest);

  // Steep sloping glazed golden-tile roof skirts sweeping downward off front, back, left & right!
  const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.34, 3.6), goldTileMat);
  frontSlope.position.set(0, -1.05, 3.75);
  frontSlope.rotation.x = 0.52;
  group.add(frontSlope);
  const backSlope = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.34, 3.6), goldTileMat);
  backSlope.position.set(0, -1.05, -3.65);
  backSlope.rotation.x = -0.52;
  group.add(backSlope);
  for (const side of [-1, 1]) {
    const sideSlope = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.34, 9.8), goldTileMat);
    sideSlope.position.set(side * 4.95, -0.92, 0.05);
    sideSlope.rotation.z = -side * 0.48;
    group.add(sideSlope);

    // Ornate carved golden ridge ribs & sweeping upturned corner flying eaves (飞檐)!
    const eaveHorn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 6), goldMat);
    eaveHorn.position.set(side * 5.85, -1.15, 4.75);
    eaveHorn.rotation.z = -side * 0.65;
    eaveHorn.rotation.x = 0.42;
    group.add(eaveHorn);

    // Procession of 4 adorable miniature golden Imperial Roof-Ridge Guardians (脊兽) marching along the roof ribs!
    for (let g = 0; g < 4; g++) {
      const gx = side * (3.75 + g * 0.46);
      const gz = 2.0 + g * 0.62;
      const gy = 0.14 - g * 0.28;
      const beast = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), goldMat);
      beast.position.set(gx, gy, gz);
      group.add(beast);
      const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), goldMat);
      bHead.position.set(gx, gy + 0.20, gz + 0.06);
      group.add(bHead);
    }

    // Glowing Crimson Silk Palace Lanterns hanging visibly from the upturned golden roof eaves!
    for (const lz of [-2.45, 2.45]) {
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), goldMat);
      hook.position.set(side * 4.55, -0.58, lz);
      group.add(hook);
      const lan = buildGlowingLantern({ color: 0xff3b2c, scale: 0.88, tassel: true });
      lan.position.set(side * 4.55, -0.96, lz);
      group.add(lan);
    }
  }

  // Painted Teal & Gold Dougong bracket frieze with individual carved red wooden bracket rafters & drip-tile medallions (瓦当)!
  const dougong = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.68, 7.6), tealMat);
  dougong.position.set(0, -2.05, 0.05);
  group.add(dougong);
  for (let i = -4; i <= 4; i++) {
    const wadao = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 12), goldMat);
    wadao.rotation.x = Math.PI / 2;
    wadao.position.set(i * 1.05, -1.86, 5.22);
    group.add(wadao);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.42), vermMat);
    bracket.position.set(i * 1.05, -2.18, 3.92);
    group.add(bracket);
  }
  const palaceBody = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.6, 7.0), vermMat);
  palaceBody.position.set(0, -4.65, 0.05);
  group.add(palaceBody);

  // Warm crimson-gold rooftop lighting illuminating the cats & golden tiles!
  const streetGlow = new THREE.PointLight(0xffa44c, 2.7, 20, 1.5);
  streetGlow.position.set(0, 3.8, -0.2);
  group.add(streetGlow);

  // 2. Sprawling Illuminated Tang / Forbidden City Rooftops & Grand `"猫禅古坊"` Imperial Drum Tower below!
  [
    [-10.2, -6.8, -7.2, 5.8, 4.2, 5.4],
    [10.2, -6.8, -7.2, 5.8, 4.2, 5.4],
    [-11.5, -6.8, -14.5, 6.8, 4.8, 5.4],
    [11.5, -6.8, -14.5, 6.8, 4.8, 5.4],
  ].forEach(([sx, sy, sz, w, h, d]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, sy, sz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), vermMat);
    body.position.y = h / 2;
    sg.add(body);
    const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, h * 0.45, d + 0.12), warmWinMat);
    win.position.y = h * 0.45;
    sg.add(win);
    const rf = buildCurvedAsianRoof({ width: w + 1.2, depth: d + 1.2, height: 1.35, roofColor: 0xd99b2e, ridgeColor: 0xa66d18, goldTrim: 0xffe27a });
    rf.position.y = h - 0.05;
    sg.add(rf);
    group.add(sg);
  });

  const tower = new THREE.Group();
  tower.position.set(0, -6.8, -15.8);
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.0, 5.8), marbleMat);
  tBase.position.y = 1.5;
  tower.add(tBase);
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.4, 4.4), vermMat);
  floor1.position.y = 4.7;
  tower.add(floor1);
  for (let w = -3; w <= 3; w++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.8, 0.14), warmWinMat);
    win.position.set(w * 1.22, 4.65, 2.22);
    tower.add(win);
  }
  const roof1 = buildCurvedAsianRoof({ width: 12.2, depth: 6.4, height: 1.75, roofColor: 0xd99b2e, ridgeColor: 0xa66d18, goldTrim: 0xffe27a });
  roof1.position.y = 6.35;
  tower.add(roof1);
  const floor2 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.6, 3.4), vermMat);
  floor2.position.y = 8.95;
  tower.add(floor2);
  const plaqueTex = getImperialPlaqueTexture('猫禅古坊');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 1.15, 0.2),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: plaqueTex }), vermMat]
  );
  plaque.position.set(0, 9.05, 1.76);
  tower.add(plaque);
  const roof2 = buildCurvedAsianRoof({ width: 9.0, depth: 5.0, height: 1.65, roofColor: 0xd99b2e, ridgeColor: 0xa66d18, goldTrim: 0xffe27a });
  roof2.position.y = 10.2;
  tower.add(roof2);
  group.add(tower);

  const moonHalo = buildSunGlowHalo(2.6, 0xffaa52, 0.16);
  moonHalo.position.set(6.8, 4.8, -22.5);
  group.add(moonHalo);

  // 36 Glowing Golden Kongming Sky Lanterns floating upward past the golden palace roof!
  const skyLanterns = [];
  const skyLanMat = makeEmissiveMat(0xffc966, 0xff7b29, 1.0, 0.35);
  let seed = 73;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 36; i++) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.44, 8), skyLanMat);
    const bx = (rand() - 0.5) * 24;
    const by = -2.5 + rand() * 10.5;
    const bz = -4.5 - rand() * 14.5;
    l.position.set(bx, by, bz);
    l.userData = { bx, by, bz, phase: rand() * Math.PI * 2, speed: 0.24 + rand() * 0.24 };
    group.add(l);
    skyLanterns.push(l);
  }

  const stars = addStarfield(group, 76, 0xffe4a8, 2.8);
  animItems.push((t) => {
    skyLanterns.forEach((l) => {
      const d = l.userData;
      l.position.y = ((d.by + t * d.speed + 2.5) % 11.2) - 2.5;
      l.position.x = d.bx + Math.sin(t * 0.6 + d.phase) * 0.5;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.5 + st.userData.phase) * 0.3)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
