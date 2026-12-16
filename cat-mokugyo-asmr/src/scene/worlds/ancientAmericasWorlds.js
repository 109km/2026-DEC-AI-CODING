import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getSandRippleTexture,
  getStoneFlagstoneTexture,
  getTalaveraPlazaTexture,
  getPyramidMasonryTexture,
  getHieroglyphWallTexture,
  getPapelPicadoTexture,
  getWoodDeckPlankTexture,
  getMarigoldCarpetTexture,
  getGatoSignTexture,
  normalizeShapeUVs,
  buildGroundDisk,
  buildLushPalmTree,
  buildSunGlowHalo,
  addSoftClouds,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  getTrajineraFolkPanelTexture,
  buildVolumetricSunbeams,
  buildMilkyWayBand,
} from './worldDetailBuilders.js';

function buildEgyptianColumn(height = 3.4) {
  const grp = new THREE.Group();
  const sandMat = makeMat(0xdeb778, { roughness: 0.84 });
  const lapisMat = makeMat(0x285b96, { roughness: 0.58 });
  const goldMat = makeMat(0xf0c24b, { roughness: 0.34, metalness: 0.68 });
  const tealMat = makeMat(0x2e8c84, { roughness: 0.62 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.32, 14), sandMat);
  base.position.y = 0.16;
  grp.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, height - 0.8, 14), sandMat);
  shaft.position.y = 0.32 + (height - 0.8) / 2;
  shaft.castShadow = true;
  grp.add(shaft);

  [0.28, 0.54, 0.78].forEach((f, idx) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.30, 0.15, 14),
      idx === 0 ? lapisMat : idx === 1 ? goldMat : tealMat
    );
    band.position.y = height * f;
    grp.add(band);
  });

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.25, 0.42, 14), sandMat);
  cap.position.y = height - 0.32;
  grp.add(cap);

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.72), sandMat);
  abacus.position.y = height - 0.05;
  grp.add(abacus);
  return grp;
}

// ==================== 5. GOLDEN SUN TEMPLE — SITTING ON TOP OF THE GREAT PYRAMID OF GIZA!! ====================
export function buildGoldenSunTempleWorld() {
  const group = new THREE.Group();
  const animItems = [];

  const pyrBlockMat = new THREE.MeshStandardMaterial({
    map: getPyramidMasonryTexture(),
    roughness: 0.84,
  });
  const warmStoneMat = makeMat(0xe2b66c, { roughness: 0.84 });
  const sunStoneMat = makeMat(0xcf9b4c, { roughness: 0.88 });
  const hieroMat = new THREE.MeshStandardMaterial({
    map: getHieroglyphWallTexture(),
    roughness: 0.82,
  });
  const goldMat = makeMat(0xf5ca52, { roughness: 0.26, metalness: 0.80 });
  const lapisMat = makeMat(0x225694, { roughness: 0.52 });

  // 1. HERO PERCH: THE STEPPED SUMMIT OF THE GREAT PYRAMID OF KHUFU (slopes steeply away on all 4 sides from y=0 to y=-11!)
  const summitGroup = new THREE.Group();
  // Flat stepped summit platform at y = 0 (spacious for both Solo Cat and 2-Row 7-Cat Band!)
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.46, 5.2), pyrBlockMat);
  topSlab.position.set(0, -0.23, 0.05);
  topSlab.receiveShadow = true;
  summitGroup.add(topSlab);

  // Gleaming golden & lapis inlaid sun-temple border around the summit platform edge!
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.12, 5.45), goldMat);
  goldTrim.position.set(0, -0.05, 0.05);
  goldTrim.receiveShadow = true;
  summitGroup.add(goldTrim);
  const innerStone = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.14, 4.95), warmStoneMat);
  innerStone.position.set(0, -0.05, 0.05);
  innerStone.receiveShadow = true;
  summitGroup.add(innerStone);

  // Carved corner golden pyramidion cap-stones & tiny hieroglyphic corner bollards
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.48), hieroMat);
      pillar.position.set(sx * 3.15, 0.24, 0.05 + sz * 2.35);
      pillar.castShadow = true;
      summitGroup.add(pillar);
      const miniPyr = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.38, 4), goldMat);
      miniPyr.rotation.y = Math.PI / 4;
      miniPyr.position.set(sx * 3.15, 0.70, 0.05 + sz * 2.35);
      summitGroup.add(miniPyr);
    }
  }

  // 13 Monumental Stepped Limestone Courses sloping steeply outward down to the Sahara desert far below (unmistakable PYRAMID!)
  for (let tier = 1; tier <= 13; tier++) {
    const h = 0.82;
    const w = 6.8 + tier * 1.48;
    const d = 5.2 + tier * 1.42;
    const y = -0.46 - (tier - 0.5) * h;
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      tier % 2 === 0 ? pyrBlockMat : warmStoneMat
    );
    block.position.set(0, y, 0.05);
    block.receiveShadow = true;
    summitGroup.add(block);
    // Subtle recessed shadow ledge stripe on each course for crisp stepped pyramid silhouettes!
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.08, d + 0.06), sunStoneMat);
    ledge.position.set(0, y + h * 0.46, 0.05);
    summitGroup.add(ledge);
  }
  group.add(summitGroup);

  // 2. Vast Wind-Rippled Sahara Desert Valley far below (y = -10.8) + Shimmering Blue Nile Ribbon!
  const sandMat = new THREE.MeshStandardMaterial({
    map: getSandRippleTexture(),
    roughness: 0.94,
  });
  group.add(buildGroundDisk(sandMat, { radius: 68, y: -10.8 }));

  // Winding turquoise Nile River ribbon curving cleanly from horizon to valley on the far left (no abrupt cutoff!)
  const nileRibbon = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 110),
    new THREE.MeshPhysicalMaterial({ color: 0x2c8ca3, roughness: 0.18, clearcoat: 0.85 })
  );
  nileRibbon.rotation.x = -Math.PI / 2;
  nileRibbon.rotation.z = 0.24;
  nileRibbon.position.set(-18.5, -10.72, -16);
  group.add(nileRibbon);

  // Rolling golden Sahara sand dunes across the vast desert valley
  const duneMat = makeMat(0xe6ba6e, { roughness: 0.94 });
  [
    [-14, -11.1, -18, 12, 2.8, 6],
    [15, -11.1, -16, 13, 3.2, 6.5],
    [0, -11.2, -24, 18, 2.6, 7],
  ].forEach(([x, y, z, sx, sy, sz]) => {
    const dune = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), duneMat);
    dune.scale.set(sx, sy, sz);
    dune.position.set(x, y, z);
    group.add(dune);
  });

  // 3. Sister Great Pyramids of Giza (Khafre with gleaming white limestone capstone & Menkaure) rising majestically across the valley!
  const buildSisterPyramid = (baseR, h, withWhiteCap = false) => {
    const pg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(baseR, h, 4), pyrBlockMat);
    body.rotation.y = Math.PI / 4;
    body.position.y = h / 2;
    pg.add(body);
    if (withWhiteCap) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(baseR * 0.27, h * 0.27, 4), makeMat(0xfaf0da, { roughness: 0.68 }));
      cap.rotation.y = Math.PI / 4;
      cap.position.y = h * 0.865 + 0.04;
      pg.add(cap);
    }
    return pg;
  };

  // Khafre (tall, iconic gleaming white limestone cap!) towering on the left horizon!
  const khafre = buildSisterPyramid(10.8, 13.8, true);
  khafre.position.set(-10.8, -10.8, -22.5);
  group.add(khafre);

  // Menkaure on the right horizon!
  const menkaure = buildSisterPyramid(7.4, 9.6, false);
  menkaure.position.set(11.6, -10.8, -21.0);
  group.add(menkaure);

  // Great Sphinx reclining proudly on the sunlit ridge below right!
  const sphinx = new THREE.Group();
  sphinx.position.set(8.6, -10.7, -11.2);
  sphinx.rotation.y = -0.68;
  sphinx.scale.setScalar(1.85);
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 1.15), warmStoneMat);
  sBody.position.set(0, 0.52, 0);
  sphinx.add(sBody);
  for (const sz of [-0.36, 0.36]) {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.36, 0.32), warmStoneMat);
    paw.position.set(-1.55, 0.18, sz);
    sphinx.add(paw);
  }
  const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.54, 12, 10), warmStoneMat);
  sHead.position.set(-1.05, 1.38, 0);
  sphinx.add(sHead);
  const nemes = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.08, 4), lapisMat);
  nemes.rotation.y = Math.PI / 4;
  nemes.position.set(-0.92, 1.32, 0);
  sphinx.add(nemes);
  const cobra = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldMat);
  cobra.position.set(-1.46, 1.72, 0);
  sphinx.add(cobra);
  group.add(sphinx);

  // Tiny lush desert palms & mudbrick Nile oasis village hugging the distant Nile bank!
  [
    [-14.2, -10.7, -14.5, 1.35],
    [-12.8, -10.7, -16.8, 1.15],
    [-15.8, -10.7, -11.8, 1.25],
    [13.4, -10.7, -15.2, 1.1],
  ].forEach(([px, py, pz, sc]) => {
    const p = buildLushPalmTree({ scale: sc, lean: 0.22 });
    p.position.set(px, py, pz);
    group.add(p);
  });
  for (const [vx, vz, vw, vh] of [[-13.5, -18.5, 2.2, 1.4], [-11.4, -19.2, 1.8, 1.1], [-15.2, -17.2, 1.6, 1.2]]) {
    const hut = new THREE.Mesh(new THREE.BoxGeometry(vw, vh, vw * 0.85), warmStoneMat);
    hut.position.set(vx, -10.8 + vh / 2, vz);
    group.add(hut);
  }
  // Volumetric golden sunbeams streaming across the Giza sky!
  group.add(buildVolumetricSunbeams({ color: 0xffe28c, opacity: 0.11, count: 5 }));

  // 4. Colossal Blazing Golden Egyptian Sun Disc + Volumetric Halo & Shimmering Golden Sand Motes!
  const sunGrp = new THREE.Group();
  sunGrp.position.set(0.8, 3.8, -28.0);
  sunGrp.add(new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 20), new THREE.MeshBasicMaterial({ color: 0xffeba8 })));
  const halo = buildSunGlowHalo(3.4, 0xffd26e, 0.22);
  sunGrp.add(halo);
  group.add(sunGrp);

  const sunLight = new THREE.PointLight(0xffcf70, 1.6, 20, 1.5);
  sunLight.position.set(0, 3.8, -2.0);
  group.add(sunLight);

  const goldMotes = addFloatingMotes(group, {
    count: 30,
    color: 0xffe48c,
    size: 0.06,
    spreadX: 10,
    minY: -1.5,
    maxY: 4.5,
    zCenter: -1.5,
    zSpread: 6.5,
  });

  animItems.push((t) => {
    halo.scale.setScalar(1 + Math.sin(t * 1.4) * 0.06);
    goldMotes.forEach((m) => {
      const d = m.userData;
      m.position.x = d.bx + Math.sin(t * 0.45 + d.phase) * 0.7;
      m.position.y = d.by + Math.cos(t * 0.65 + d.phase) * 0.25;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 6. STARRY NILE OASIS — SITTING ABOARD A ROYAL GOLDEN PHARAOH SOLAR BARGE!! ====================
export function buildStarryNileOasisWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Shimmering Animated Rippling Moonlit Turquoise Nile River below (y = -1.25)!
  const nileWater = createAnimatedWaterMaterial(0x175a75, { emissiveHex: 0x0c2e42, emissiveIntensity: 0.42, roughness: 0.14 });
  group.add(buildGroundDisk(nileWater.material, { radius: 64, y: -1.25 }));
  animItems.push((t) => nileWater.update(t));

  // 2. HERO PERCH: SCULPTED CURVED ROYAL GOLDEN PHARAOH PAPYRUS SOLAR BARGE (flush deck at y = 0!)
  const barge = new THREE.Group();
  const deckTex = getWoodDeckPlankTexture('#b58450', '#694422', [4, 3]);
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.74 });
  const hullMat = makeMat(0x8c562c, { roughness: 0.66 });
  const goldMat = makeMat(0xf5cb54, { roughness: 0.25, metalness: 0.84 });
  const lapisMat = makeMat(0x215794, { roughness: 0.52 });
  const flameMat = makeEmissiveMat(0xfff0a8, 0xff9433, 1.0, 0.32);

  // Sculpted pointed-bow curved Egyptian boat hull (ExtrudeGeometry) so it reads unmistakably as a royal boat!
  const bShape = new THREE.Shape();
  bShape.moveTo(-5.6, 0);
  bShape.quadraticCurveTo(-4.1, 2.7, -1.8, 2.7);
  bShape.lineTo(1.8, 2.7);
  bShape.quadraticCurveTo(4.1, 2.7, 5.6, 0);
  bShape.quadraticCurveTo(4.1, -2.7, 1.8, -2.7);
  bShape.lineTo(-1.8, -2.7);
  bShape.quadraticCurveTo(-4.1, -2.7, -5.6, 0);

  const bHullGeo = new THREE.ExtrudeGeometry(bShape, { depth: 1.12, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
  bHullGeo.rotateX(Math.PI / 2);
  const bHull = new THREE.Mesh(bHullGeo, hullMat);
  bHull.position.set(0, -0.16, 0.05);
  barge.add(bHull);

  const bDeckGeo = new THREE.ShapeGeometry(bShape, 24);
  bDeckGeo.rotateX(-Math.PI / 2);
  bDeckGeo.scale(0.95, 1.0, 0.92);
  normalizeShapeUVs(bDeckGeo);
  const mainDeck = new THREE.Mesh(bDeckGeo, deckMat);
  mainDeck.position.set(0, 0.005, 0.05);
  mainDeck.receiveShadow = true;
  barge.add(mainDeck);

  // Gleaming Gold & Lapis gunwale trim curving smoothly around the pointed boat rim!
  const rimPts = bShape.getPoints(40).map((p) => new THREE.Vector3(p.x, 0.14, p.y + 0.05));
  rimPts.push(rimPts[0].clone());
  barge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 60, 0.16, 8, true), goldMat));
  const lapisPts = bShape.getPoints(40).map((p) => new THREE.Vector3(p.x * 1.01, -0.26, p.y * 1.01 + 0.05));
  lapisPts.push(lapisPts[0].clone());
  barge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lapisPts), 60, 0.12, 8, true), lapisMat));

  // Iconic soaring curved Golden Papyrus-Lotus Prow & Stern sweeping seamlessly out of the pointed boat tips!
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 4.8, -0.35, 0.05),
      new THREE.Vector3(side * 5.8, 0.35, 0.05),
      new THREE.Vector3(side * 6.25, 1.65, 0.05),
      new THREE.Vector3(side * 5.75, 2.85, 0.05),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.26, 12, false), goldMat);
    stem.castShadow = true;
    barge.add(stem);

    const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.82, 8), goldMat);
    lotus.position.set(side * 5.65, 3.08, 0.05);
    lotus.rotation.z = side * 0.48;
    barge.add(lotus);
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), lapisMat);
    jewel.position.set(side * 5.65, 3.02, 0.05);
    barge.add(jewel);
  }

  // Four flickering bronze Egyptian braziers at the 4 corners of the Royal Barge!
  const flames = [];
  [
    [-3.4, -2.0], [3.4, -2.0], [-3.4, 2.1], [3.4, 2.1],
  ].forEach(([bx, bz], idx) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.68, 10), goldMat);
    stand.position.set(bx, 0.34, bz);
    barge.add(stand);
    const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 1), flameMat);
    fl.scale.set(0.85, 1.5, 0.85);
    fl.position.set(bx, 0.82, bz);
    fl.userData = { phase: idx * 1.4 };
    barge.add(fl);
    flames.push(fl);
  });

  // Subtle shimmering water wake glow around the barge hull
  const waterRing = new THREE.Mesh(
    new THREE.RingGeometry(4.8, 5.45, 36),
    new THREE.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.10, side: THREE.DoubleSide, depthWrite: false })
  );
  waterRing.rotation.x = -Math.PI / 2;
  waterRing.scale.set(1.28, 0.84, 1);
  waterRing.position.set(0, -1.21, 0.05);
  barge.add(waterRing);
  // Wooden ceremonial Nile steering oar resting on the stern + Milky Way galaxy band overhead!
  const steerOar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 4.2, 8), hullMat);
  steerOar.rotation.z = 0.65;
  steerOar.position.set(-4.35, -0.15, -1.65);
  barge.add(steerOar);
  group.add(barge);
  group.add(buildMilkyWayBand({ y: 7.4, z: -26.5, tiltZ: 0.28, opacity: 0.52 }));

  // Warm golden brazier torchlight casting magic reflections onto the cats!
  const oasisLight = new THREE.PointLight(0xffb45c, 2.5, 18, 1.5);
  oasisLight.position.set(0, 3.2, -0.2);
  group.add(oasisLight);

  // 3. Illuminated Philae Island Temple Colonnade rising across the moonlit Nile!
  const kiosk = new THREE.Group();
  kiosk.position.set(-1.4, -1.25, -9.2);
  const sandMat = makeMat(0xc9ae82, { roughness: 0.82 });
  const kBase = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.25, 4.0), sandMat);
  kBase.position.y = 0.62;
  kiosk.add(kBase);
  [-3.1, -1.1, 1.1, 3.1].forEach((cx) => {
    for (const cz of [1.45, -1.45]) {
      const col = buildEgyptianColumn(3.4);
      col.position.set(cx, 1.25, cz);
      kiosk.add(col);
    }
  });
  const beamF = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.44, 0.55), sandMat);
  beamF.position.set(0, 4.78, 1.45);
  kiosk.add(beamF);
  const innerGlow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), flameMat);
  innerGlow.position.set(0, 2.15, 0);
  kiosk.add(innerGlow);
  group.add(kiosk);

  // Contoured Date Palm Oasis Islands flanking the Nile
  [
    [-8.2, -5.8, 1.45, -0.22],
    [8.4, -5.4, 1.48, 0.24],
    [9.8, -10.5, 1.38, 0.16],
  ].forEach(([px, pz, sc, lean]) => {
    const island = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 10), makeMat(0x9a805a, { roughness: 0.94 }));
    island.scale.set(1.25, 0.26, 0.95);
    island.position.set(px, -1.28, pz);
    group.add(island);
    const palm = buildLushPalmTree({ scale: sc, lean, darkSilhouette: true });
    palm.position.set(px, -0.95, pz);
    group.add(palm);
  });

  // White-sailed Felucca gliding unobstructed in open right Nile waters!
  const felucca = new THREE.Group();
  const fHull = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.22, 2.8, 10), hullMat);
  fHull.rotation.z = Math.PI / 2;
  fHull.scale.set(0.55, 1, 0.85);
  felucca.add(fHull);
  const fMast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 3.25, 8), makeMat(0x8c623d));
  fMast.position.set(0, 1.55, 0);
  fMast.rotation.z = -0.14;
  felucca.add(fMast);
  const sail = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.85, 3), makeMat(0xf7efe0, { roughness: 0.78 }));
  sail.scale.set(1.0, 1.0, 0.08);
  sail.position.set(0.32, 1.75, 0);
  sail.rotation.z = 0.22;
  felucca.add(sail);
  felucca.position.set(5.4, -1.08, -10.8);
  felucca.rotation.y = -0.35;
  group.add(felucca);

  // Radiant Crescent Moon + Shimmering Moonlight Water Path + Milky Way Starfield!
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 1.35, 0.35, Math.PI * 1.65, false);
  moonShape.absarc(0.58, 0.12, 1.12, Math.PI * 1.52, 0.48, true);
  const moon = new THREE.Mesh(
    new THREE.ShapeGeometry(moonShape, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff2ba, side: THREE.DoubleSide })
  );
  moon.position.set(-7.6, 5.6, -19.5);
  group.add(moon);
  const moonHalo = buildSunGlowHalo(1.35, 0xffe49c, 0.16);
  moonHalo.position.set(-7.6, 5.6, -19.8);
  group.add(moonHalo);

  const moonRefl = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 12.0),
    new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.16, depthWrite: false })
  );
  moonRefl.rotation.x = -Math.PI / 2;
  moonRefl.position.set(-5.6, -1.22, -12.8);
  group.add(moonRefl);

  const stars = addStarfield(group, 95, 0xfff5cc, 2.2);
  animItems.push((t) => {
    flames.forEach((f) => {
      const s = 0.92 + Math.sin(t * 7.5 + f.userData.phase) * 0.14;
      f.scale.set(0.85 * s, 1.5 * s, 0.85 * s);
    });
    felucca.position.x = 5.4 + Math.sin(t * 0.25) * 0.95;
    waterRing.scale.set(1.25 + Math.sin(t * 1.6) * 0.04, 0.82 + Math.sin(t * 1.6) * 0.03, 1);
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.65 + Math.sin(t * 2.8 + st.userData.phase) * 0.35)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 7. TALAVERA SUN PLAZA — XOCHIMILCO "GATO" PAINTED FLOWER BOAT (TRAJINERA)!! ====================
export function buildTalaveraSunPlazaWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Sunlit Shimmering Animated Rippling Turquoise Xochimilco Canal (y = -0.85)!
  const canalWater = createAnimatedWaterMaterial(0x3596a3, { roughness: 0.15 });
  group.add(buildGroundDisk(canalWater.material, { radius: 64, y: -0.85 }));
  animItems.push((t) => canalWater.update(t));

  const talaveraMat = new THREE.MeshStandardMaterial({ map: getTalaveraPlazaTexture(), roughness: 0.68 });
  const deckWoodMat = new THREE.MeshStandardMaterial({ map: getWoodDeckPlankTexture('#e8b85c', '#a67428', [4, 3]), roughness: 0.72 });
  const crimsonMat = makeMat(0xd63646, { roughness: 0.56 });
  const cobaltMat = makeMat(0x215ca6, { roughness: 0.54 });
  const tealMat = makeMat(0x269c96, { roughness: 0.58 });
  const ochreMat = makeMat(0xf4b63c, { roughness: 0.72 });
  const coralMat = makeMat(0xe8735b, { roughness: 0.78 });
  const terracottaMat = makeMat(0xc95a38, { roughness: 0.78 });
  const goldMat = makeMat(0xf4c84c, { roughness: 0.30, metalness: 0.72 });
  const marigoldMat = makeMat(0xff9f1c, { roughness: 0.65 });
  const bougMat = makeMat(0xe83b7c, { roughness: 0.62 });

  // 2. HERO PERCH: BRIGHTLY PAINTED MEXICAN XOCHIMILCO TRAJINERA FLOWER BOAT (with hand-painted folk-art floral hull panels!)
  const boat = new THREE.Group();
  const folkPanelMat = new THREE.MeshStandardMaterial({ map: getTrajineraFolkPanelTexture(), roughness: 0.56 });
  const hullBot = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.78, 5.2), folkPanelMat);
  hullBot.position.set(0, -0.52, 0.05);
  boat.add(hullBot);
  const hullStripeA = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 5.5), crimsonMat);
  hullStripeA.position.set(0, -0.16, 0.05);
  boat.add(hullStripeA);
  const hullStripeB = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.14, 5.62), ochreMat);
  hullStripeB.position.set(0, 0.02, 0.05);
  boat.add(hullStripeB);
  // Carved wooden side safety railings along the Trajinera boat edges
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 4.6), tealMat);
    rail.position.set(side * 4.18, 0.58, 0.05);
    boat.add(rail);
    for (const pz of [-1.8, 0.05, 1.9]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.60, 8), ochreMat);
      p.position.set(side * 4.18, 0.30, pz);
      boat.add(p);
    }
  }

  // Sloped flat-bottom Trajinera front & back bow aprons extending out over the canal water!
  for (const side of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 4.9), tealMat);
    bow.position.set(side * 4.95, -0.22, 0.05);
    bow.rotation.z = side * 0.28;
    boat.add(bow);
  }

  // Sunlit painted deck surface flush at y = 0 (cleanly fits Solo Cat & 7-Cat Band!)
  const boatDeck = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.10, 4.9), deckWoodMat);
  boatDeck.position.set(0, -0.04, 0.05);
  boatDeck.receiveShadow = true;
  boat.add(boatDeck);

  // Iconic Overhead Xochimilco Floral Arch & Hand-Painted "GATO" Signboard rising behind at z = -2.25!
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.25, 10), tealMat);
    post.position.set(side * 3.45, 1.62, -2.25);
    boat.add(post);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.28, 10), ochreMat);
    band.position.set(side * 3.45, 2.4, -2.25);
    boat.add(band);
  }
  // Curved Floral Arch bursting with vibrant marigolds & magenta bougainvillea blossoms!
  const floralArch = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.24, 12, 32, Math.PI), crimsonMat);
  floralArch.scale.set(1.0, 0.42, 1.0);
  floralArch.position.set(0, 3.15, -2.25);
  boat.add(floralArch);
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    const fx = Math.cos(a) * 3.45;
    const fy = 3.15 + Math.sin(a) * 3.45 * 0.42;
    const flower = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + (i % 2) * 0.07, 0),
      i % 3 === 0 ? marigoldMat : i % 3 === 1 ? bougMat : ochreMat
    );
    flower.position.set(fx, fy + 0.12, -2.18);
    boat.add(flower);
  }
  // Hand-painted "GATO" Trajinera nameplate centered high under the floral arch (clear of cats & Band!)
  const gatoTex = getGatoSignTexture();
  const gatoBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 1.05, 0.14),
    [ochreMat, ochreMat, ochreMat, ochreMat, new THREE.MeshBasicMaterial({ map: gatoTex }), crimsonMat]
  );
  gatoBoard.position.set(0, 3.68, -2.12);
  boat.add(gatoBoard);

  // Subtle decorative painted wooden canal benches on far outer corners of the boat
  for (const side of [-1, 1]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.44, 12), terracottaMat);
    pot.position.set(side * 3.85, 0.22, 1.85);
    boat.add(pot);
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), bougMat);
    fl.position.set(side * 3.85, 0.56, 1.85);
    boat.add(fl);
  }
  group.add(boat);

  // 3. Sunny Cobblestone Canal Banks lined with Colorful Colonial Mexican Houses, Cobalt-Domed Church & Giant Saguaros!
  for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.4, 34), talaveraMat);
    bank.position.set(side * 12.2, -0.65, -8.0);
    group.add(bank);

    // Colorful colonial houses stepping back along both canal banks!
    const bankPalette = side < 0 ? [coralMat, ochreMat, tealMat] : [tealMat, coralMat, ochreMat];
    for (let h = 0; h < 3; h++) {
      const hz = -3.8 - h * 5.8;
      const hh = 4.6 + (h % 2) * 1.1;
      const house = new THREE.Mesh(new THREE.BoxGeometry(5.2, hh, 4.8), bankPalette[h]);
      house.position.set(side * 10.6, hh / 2 + 0.05, hz);
      group.add(house);
      const eave = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.26, 5.1), terracottaMat);
      eave.position.set(side * 10.6, hh + 0.16, hz);
      group.add(eave);
      // Warm colonial doors, wrought-iron Juliet balconies & flower boxes facing the canal!
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.35, 1.15), makeMat(0xfff1d6));
      win.position.set(side * 7.95, hh - 1.5, hz);
      group.add(win);
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 1.35), makeMat(0x28262e, { roughness: 0.5, metalness: 0.6 }));
      bal.position.set(side * 7.82, hh - 1.95, hz);
      group.add(bal);
      const fBox = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), bougMat);
      fBox.scale.set(0.6, 0.7, 2.0);
      fBox.position.set(side * 7.72, hh - 1.65, hz);
      group.add(fBox);
      // Wooden canal mooring pilings standing in the turquoise water along the stone bank
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.35, 8), makeMat(0x6b4528, { roughness: 0.85 }));
      piling.position.set(side * 6.55, -0.35, hz + 1.4);
      group.add(piling);
    }
  }

  // Iconic Cobalt-Domed Colonial Church & Stone Canal Bridge crossing the background!
  const bgBridge = new THREE.Mesh(new THREE.BoxGeometry(18, 1.2, 2.4), makeMat(0xd9b98c, { roughness: 0.85 }));
  bgBridge.position.set(0, 0.35, -15.5);
  group.add(bgBridge);
  const churchBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 3.6), ochreMat);
  churchBase.position.set(-4.6, 2.4, -19.5);
  group.add(churchBase);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), cobaltMat);
  dome.position.set(-4.6, 5.0, -19.5);
  group.add(dome);
  const spire = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), goldMat);
  spire.position.set(-4.6, 7.15, -19.5);
  group.add(spire);

  // Giant Saguaro Cacti standing along the sunlit left & right canal embankments!
  const cacMat = makeMat(0x478c52, { roughness: 0.74 });
  [[-7.8, 0.05, -0.8, 1.25], [7.9, 0.05, -1.2, 1.3]].forEach(([cx, cy, cz, s]) => {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    cg.scale.setScalar(s);
    const main = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 2.0, 8, 12), cacMat);
    main.position.y = 1.2;
    cg.add(main);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.8, 6, 10), cacMat);
    armL.position.set(-0.44, 1.35, 0);
    armL.rotation.z = 0.55;
    cg.add(armL);
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.75, 6, 10), cacMat);
    armR.position.set(0.44, 1.58, 0);
    armR.rotation.z = -0.55;
    cg.add(armR);
    group.add(cg);
  });

  // Festive Lace-Cut Papel Picado strand anchored into wooden brackets on both left & right colonial houses!
  const cordMat = makeMat(0x4c362e, { roughness: 0.65 });
  for (const side of [-1, 1]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.18), cordMat);
    bracket.position.set(side * 8.15, 5.25, -5.8);
    group.add(bracket);
  }
  const cordPts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    cordPts.push(new THREE.Vector3(-8.2 + t * 16.4, 5.25 - Math.sin(t * Math.PI) * 0.78, -5.8));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 24, 0.025, 6, false), cordMat));
  const flagColors = ['#ff4d79', '#38b6ff', '#ffc436', '#45c486', '#a35bff', '#ff7b38'];
  const flags = [];
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const x = -7.6 + t * 15.2;
    const sag = Math.sin(t * Math.PI) * 0.78;
    const fl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.62),
      new THREE.MeshBasicMaterial({
        map: getPapelPicadoTexture(flagColors[i % flagColors.length]),
        transparent: true,
        side: THREE.DoubleSide,
        alphaTest: 0.3,
      })
    );
    fl.position.set(x, 4.92 - sag, -5.8);
    fl.userData = { phase: i * 0.55 };
    group.add(fl);
    flags.push(fl);
  }

  const clouds = addSoftClouds(group, 0xffffff, 0.88, 6.4, 6);
  animItems.push((t) => {
    flags.forEach((fl) => (fl.rotation.x = Math.sin(t * 2.4 + fl.userData.phase) * 0.22));
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.14 + c.userData.phase) * 0.65));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}

// ==================== 8. MARIGOLD NIGHT COURTYARD — SITTING ON THE GLOWING MARIGOLD PETAL ARCH BRIDGE!! ====================
export function buildMarigoldNightWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // Deep starry fiesta canyon far below (y = -7.4)!
  group.add(buildGroundDisk(makeMat(0x28132b, { roughness: 0.9 }), { radius: 64, y: -7.4 }));

  const stoneMat = makeMat(0x633545, { roughness: 0.84 });
  const marigoldMat = makeEmissiveMat(0xffa624, 0xff6e14, 0.68, 0.64);
  const brightMarigold = makeEmissiveMat(0xffc942, 0xff8c1a, 0.88, 0.56);
  const candleWax = makeMat(0xfff1d6, { roughness: 0.72 });
  const flameMat = makeEmissiveMat(0xfff4b8, 0xff9b26, 1.0, 0.3);

  // 1. HERO PERCH: THE GLOWING MARIGOLD PETAL STONE BRIDGE spanning across the amethyst canyon (flush at y = 0!)
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.52, 16.5), stoneMat);
  bridgeDeck.position.set(0, -0.26, -3.5);
  bridgeDeck.receiveShadow = true;
  group.add(bridgeDeck);

  // Rich textured glowing golden Cempasúchil (Marigold) petal mosaic carpeting the entire bridge roadway!
  const marigoldCarpetMat = new THREE.MeshStandardMaterial({
    map: getMarigoldCarpetTexture(),
    emissive: new THREE.Color(0xff8c1a),
    emissiveIntensity: 0.42,
    roughness: 0.78,
  });
  const petalRoad = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.06, 16.2), marigoldCarpetMat);
  petalRoad.position.set(0, 0.01, -3.5);
  petalRoad.receiveShadow = true;
  group.add(petalRoad);

  // Monumental stone bridge arch piers plunging down into the candlelit chasm below!
  for (const bz of [-8.2, -2.6, 2.8]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(7.0, 7.2, 1.45), stoneMat);
    pier.position.set(0, -3.9, bz);
    group.add(pier);
  }
  for (const side of [-1, 1]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.65, 16.4), stoneMat);
    parapet.position.set(side * 3.45, 0.32, -3.5);
    group.add(parapet);
  }

  // Flickering altar candles lining both stone bridge parapets!
  const flames = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const cz = 2.0 - i * 1.75;
      const ch = 0.28 + (i % 3) * 0.12;
      const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, ch, 10), candleWax);
      wax.position.set(side * 3.45, 0.65 + ch / 2, cz);
      group.add(wax);
      const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), flameMat);
      fl.scale.set(0.7, 1.55, 0.7);
      fl.position.set(side * 3.45, 0.65 + ch + 0.10, cz);
      fl.userData = { phase: i * 0.9 + side };
      group.add(fl);
      flames.push(fl);
    }
  }

  // 2. Towering Marigold-Wrapped Grand Portal Arch & Shimmering Distant Fiesta City across the bridge!
  const portal = new THREE.Group();
  portal.position.set(0, 0, -8.8);
  const archFrame = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.42, 14, 32, Math.PI), marigoldMat);
  archFrame.position.set(0, 2.4, 0);
  portal.add(archFrame);
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), i % 2 === 0 ? marigoldMat : brightMarigold);
    puff.position.set(Math.cos(a) * 3.18, 2.4 + Math.sin(a) * 3.18, 0.15);
    portal.add(puff);
  }
  for (const side of [-1, 1]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.46, 2.5, 10), marigoldMat);
    pil.position.set(side * 3.15, 1.25, 0);
    portal.add(pil);
  }
  group.add(portal);

  // Glittering distant hillside city of golden fiesta lights & Baroque Cathedral towers!
  const cityMat = makeMat(0x4c2142, { roughness: 0.85 });
  const winGlow = makeEmissiveMat(0xffe7a8, 0xff9b26, 1.0, 0.35);
  [
    [-9.5, -7.4, -18, 4.2, 9.5, 3.6],
    [-4.8, -7.4, -20, 4.6, 11.2, 3.8],
    [0.0, -7.4, -22, 5.2, 13.5, 4.2],
    [5.0, -7.4, -20, 4.4, 10.8, 3.8],
    [9.6, -7.4, -18, 4.2, 9.2, 3.6],
  ].forEach(([cx, cy, cz, w, h, d], bi) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cityMat);
    tower.position.set(cx, cy + h / 2, cz);
    group.add(tower);
    // Baroque colonial cathedral domes crowning the silhouetted fiesta skyline!
    const dome = new THREE.Mesh(new THREE.SphereGeometry(w * 0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cityMat);
    dome.position.set(cx, cy + h, cz);
    group.add(dome);
    for (let r = 0; r < 4; r++) {
      for (let c = -1; c <= 1; c++) {
        if ((r + c + bi) % 2 === 0) {
          const wDot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.65, 0.12), winGlow);
          wDot.position.set(cx + c * 1.15, cy + 3.2 + r * 1.85, cz + d / 2 + 0.05);
          group.add(wDot);
        }
      }
    }
  });

  // Anchored overhead lace-cut Papel Picado strands strung directly between tall iron bridge posts!
  const cordMat = makeMat(0x3a2028, { roughness: 0.7 });
  const fiestaCols = ['#ff4d7d', '#ffb627', '#3ae0d8', '#c45cff', '#ff6b35', '#4be08a'];
  const banners = [];
  for (let row = 0; row < 2; row++) {
    const z = row === 0 ? -2.6 : -5.6;
    const postH = row === 0 ? 4.45 : 4.95;
    for (const side of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, postH, 8), cordMat);
      p.position.set(side * 3.55, postH / 2, z);
      group.add(p);
    }
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const t = k / 14;
      pts.push(new THREE.Vector3(-3.55 + t * 7.1, postH - 0.15 - Math.sin(t * Math.PI) * 0.58, z));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.024, 6, false), cordMat));
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = -3.3 + t * 6.6;
      const sag = Math.sin(t * Math.PI) * 0.58;
      const b = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, 0.54),
        new THREE.MeshBasicMaterial({
          map: getPapelPicadoTexture(fiestaCols[(i + row * 2) % fiestaCols.length]),
          transparent: true,
          side: THREE.DoubleSide,
          alphaTest: 0.3,
        })
      );
      b.position.set(x, postH - 0.45 - sag, z);
      b.userData = { phase: i * 0.6 + row };
      group.add(b);
      banners.push(b);
    }
  }

  // Cascading glowing marigold flower clusters overflowing along both bridge parapets + Milky Way sky!
  for (const side of [-1, 1]) {
    for (let m = 0; m < 7; m++) {
      const clump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (m % 2) * 0.08, 0), m % 2 === 0 ? marigoldMat : brightMarigold);
      clump.scale.set(1.1, 0.75, 1.4);
      clump.position.set(side * 3.18, 0.14, 2.2 - m * 1.55);
      group.add(clump);
    }
    // Rocky terraced purple canyon cliffs rising dramatically on left & right of the bridge chasm!
    const cliff = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8, 1), makeMat(0x3a1c38, { roughness: 0.94, flatShading: true }));
    cliff.scale.set(1.2, 1.45, 1.6);
    cliff.position.set(side * 9.8, -3.4, -7.2);
    group.add(cliff);
  }
  group.add(buildMilkyWayBand({ y: 7.2, z: -26.0, tiltZ: -0.28, opacity: 0.56 }));

  const fiestaLight = new THREE.PointLight(0xffa43b, 2.6, 18, 1.5);
  fiestaLight.position.set(0, 3.1, -0.6);
  group.add(fiestaLight);

  const stars = addStarfield(group, 80, 0xffe49c, 2.8);
  const petals = addFloatingMotes(group, {
    count: 42,
    color: 0xffb32b,
    size: 0.072,
    spreadX: 9.5,
    minY: -2.0,
    maxY: 5.8,
    zCenter: -2.5,
    zSpread: 8.5,
  });

  animItems.push((t) => {
    flames.forEach((f) => {
      const flick = 0.88 + Math.sin(t * 9.0 + f.userData.phase) * 0.18;
      f.scale.set(0.7 * flick, 1.55 * flick, 0.7 * flick);
    });
    banners.forEach((b) => (b.rotation.x = Math.sin(t * 2.1 + b.userData.phase) * 0.2));
    petals.forEach((p) => {
      const d = p.userData;
      p.position.y = ((d.by + t * 0.42 + 2.0) % 7.5) - 2.0;
      p.position.x = d.bx + Math.sin(t * d.speed + d.phase) * 0.55;
      p.rotation.y = t * 1.6 + d.phase;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.6 + st.userData.phase) * 0.3)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
