// Route 66 Neon Twilight Diner world assembly (desert road, palms, mesas, twilight sky)
import * as THREE from 'three';
import { makeMat, makeEmissiveMat, addFloatingMotes } from './worldHelpers.js';
import {
  getTwilightDomeTexture,
  getMojaveGroundTexture,
  getRoute66RoadTexture,
  getSoftShadowTexture,
  getSunHaloTexture,
  getRoute66ShieldTexture,
  getMesaStrataTexture,
  makeRoundedRectShape,
  getParkingBayTexture,
} from './route66Textures.js';
import {
  buildSculpted1957Convertible,
  buildSculptedCatDiner,
  buildSculptedPalmTree,
} from './route66Landmarks.js';

// ==================== 4. TRUE 3D SCULPTED SAGUARO CACTI + "US ROUTE 66" SHIELD CLUSTER ====================
function makeRibbedCactusColumn(radius, height, ribs = 10) {
  const geo = new THREE.CylinderGeometry(radius * 0.94, radius, height, ribs * 2, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const r = Math.hypot(vx, vz);
    const flute = 1.0 + Math.cos(ang * ribs) * 0.11;
    // Slight organic bulge in upper-middle
    const t = (vy + height / 2) / height;
    const bulge = 1.0 + Math.sin(t * Math.PI) * 0.08;
    const nr = r * flute * bulge;
    pos.setX(i, Math.cos(ang) * nr);
    pos.setZ(i, Math.sin(ang) * nr);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedRoadsideCluster() {
  const cluster = new THREE.Group();

  const sandMoundMat = makeMat(0xb67b60, { roughness: 0.9 });
  const rockMatA = makeMat(0xb86d52, { roughness: 0.88 });
  const rockMatB = makeMat(0x965445, { roughness: 0.9 });
  const cactusMat = makeMat(0x55844c, { roughness: 0.72 });
  const cactusBrightMat = makeMat(0x689756, { roughness: 0.7 });
  const grassMat = makeMat(0xc89b55, { roughness: 0.78 });
  const woodMat = makeMat(0x6e4736, { roughness: 0.88 });
  const metalMat = makeMat(0x4a404c, { roughness: 0.45, metalness: 0.45 });
  const lanternGlow = makeEmissiveMat(0xfff4cf, 0xffbe54, 1.85, 0.15);

  // Soft desert contact shadow underneath
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 4.2),
    new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, depthWrite: false, opacity: 0.72 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  cluster.add(shadow);

  // Gently domed Mojave desert sand drift blending seamlessly into the desert floor (no flat stand disc!)
  const mound = new THREE.Mesh(new THREE.SphereGeometry(2.35, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), sandMoundMat);
  mound.scale.set(1.18, 0.18, 0.92);
  mound.position.y = -0.04;
  mound.receiveShadow = true;
  cluster.add(mound);

  // Faceted sandstone boulders anchoring the cluster
  [
    [-0.95, 0.44, 0.78, 0.52, 0.38, 0.44, rockMatA, 0.4],
    [0.65, 0.5, -0.35, 0.62, 0.48, 0.52, rockMatB, -0.5],
    [-0.25, 0.32, 0.95, 0.28, 0.2, 0.24, rockMatA, 0.9],
    [1.35, 0.36, 0.45, 0.34, 0.24, 0.28, rockMatB, 0.2],
  ].forEach(([rx, ry, rz, sx, sy, sz, mat, rot]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
    rock.scale.set(sx, sy, sz);
    rock.position.set(rx, ry, rz);
    rock.rotation.set(0.2, rot, 0.15);
    rock.castShadow = true;
    cluster.add(rock);
  });

  // Hero Tall Sculpted Ribbed Saguaro Cactus + 2 Curved Arms!
  const tallCactus = new THREE.Group();
  tallCactus.position.set(-0.62, 0.3, -0.05);
  const trunk = new THREE.Mesh(makeRibbedCactusColumn(0.36, 3.65, 10), cactusMat);
  trunk.position.y = 1.82;
  trunk.castShadow = true;
  tallCactus.add(trunk);
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), cactusMat);
  topCap.position.y = 3.64;
  tallCactus.add(topCap);
  // Delicate creamy saguaro crown blossoms on cactus tips!
  const bloomMat = makeMat(0xfff1c4, { roughness: 0.62 });
  const centerMat = makeMat(0xf5b841, { roughness: 0.55 });
  for (let b = 0; b < 5; b++) {
    const ba = (b / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), bloomMat);
    petal.position.set(Math.cos(ba) * 0.14, 3.98, Math.sin(ba) * 0.14);
    tallCactus.add(petal);
  }
  const bCore = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), centerMat);
  bCore.position.y = 4.02;
  tallCactus.add(bCore);

  // Left & Right graceful saguaro arms (TubeGeometry + rounded caps)
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 1.45, 0),
    new THREE.Vector3(-0.88, 1.56, 0.05),
    new THREE.Vector3(-1.05, 2.02, 0.06),
    new THREE.Vector3(-1.04, 2.86, 0.05),
  ]);
  tallCactus.add(new THREE.Mesh(new THREE.TubeGeometry(leftArmCurve, 18, 0.24, 12, false), cactusBrightMat));
  const leftCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), cactusBrightMat);
  leftCap.position.set(-1.04, 2.86, 0.05);
  tallCactus.add(leftCap);

  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 1.82, 0),
    new THREE.Vector3(0.82, 1.94, -0.04),
    new THREE.Vector3(0.95, 2.38, -0.04),
    new THREE.Vector3(0.94, 3.06, -0.04),
  ]);
  tallCactus.add(new THREE.Mesh(new THREE.TubeGeometry(rightArmCurve, 18, 0.22, 12, false), cactusMat));
  const rightCap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), cactusMat);
  rightCap.position.set(0.94, 3.06, -0.04);
  tallCactus.add(rightCap);
  cluster.add(tallCactus);

  // Cute Shorter Companion Saguaro Cactus!
  const shortCactus = new THREE.Group();
  shortCactus.position.set(-0.08, 0.3, 0.56);
  const sTrunk = new THREE.Mesh(makeRibbedCactusColumn(0.25, 1.48, 8), cactusBrightMat);
  sTrunk.position.y = 0.74;
  sTrunk.castShadow = true;
  shortCactus.add(sTrunk);
  const sCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), cactusBrightMat);
  sCap.position.y = 1.48;
  shortCactus.add(sCap);
  cluster.add(shortCactus);

  // Golden desert grass tufts
  for (const [gx, gz] of [[-1.35, 0.45], [-0.4, 0.85], [0.68, 0.58], [1.42, 0.02]]) {
    for (let b = 0; b < 5; b++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.48, 5), grassMat);
      blade.position.set(gx, 0.46, gz);
      blade.rotation.z = (b - 2) * 0.24;
      blade.rotation.x = ((b % 3) - 1) * 0.18;
      cluster.add(blade);
    }
  }

  // Rustic Wooden Highway Post + Sculpted Shield-Shaped "US ROUTE 66" Sign + Glowing Amber Lantern!
  const postGrp = new THREE.Group();
  postGrp.position.set(1.12, 0.28, 0.16);
  postGrp.rotation.y = 0.18;

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.05, 0.24), woodMat);
  post.position.y = 1.52;
  post.castShadow = true;
  postGrp.add(post);

  // Authentic highway shield backing + crisp Route 66 face!
  const shieldBack = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(1.42, 1.46, 0.28), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    }),
    metalMat
  );
  shieldBack.geometry.center();
  shieldBack.position.set(0, 2.08, 0.16);
  shieldBack.castShadow = true;
  postGrp.add(shieldBack);

  const shieldFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 1.36),
    new THREE.MeshStandardMaterial({ map: getRoute66ShieldTexture(), roughness: 0.46, metalness: 0.2 })
  );
  shieldFace.position.set(0, 2.08, 0.24);
  postGrp.add(shieldFace);

  // Vintage Glass-Caged Roadside Lantern perched atop the wooden post!
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.1, 10), metalMat);
  lanternBase.position.y = 3.09;
  postGrp.add(lanternBase);
  const lanternBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.34, 12), lanternGlow);
  lanternBulb.position.y = 3.3;
  postGrp.add(lanternBulb);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 12), metalMat);
  lanternCap.position.y = 3.55;
  postGrp.add(lanternCap);

  const lanternLight = new THREE.PointLight(0xffbe66, 1.35, 8, 1.8);
  lanternLight.position.set(0, 3.35, 0.25);
  postGrp.add(lanternLight);

  cluster.add(postGrp);
  return cluster;
}

// ==================== 5. TOWERING MULTI-TIERED 3D MONUMENT VALLEY CATHEDRAL MESAS & CANYON RANGES ====================
function buildMonumentValleyMesa({
  width = 15,
  height = 13.5,
  depth = 10,
  hasSpire = false,
  spireSide = 1,
  hasButtress = true,
  tintColor = 0xffffff,
  hazeOpacity = 1.0,
  seed = 1,
} = {}) {
  const mesa = new THREE.Group();
  const mesaMat = new THREE.MeshStandardMaterial({
    map: getMesaStrataTexture(),
    color: tintColor,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
    transparent: hazeOpacity < 1.0,
    opacity: hazeOpacity,
  });

  let st = (seed * 1997 + 313) | 0;
  const rand = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);

  // Sculpted angular fluted canyon rock column with realistic erosion gullies & terraced ledges
  const makeCanyonMass = (rTop, rBot, h, segs, fluteAmp, cragAmp, phaseA, phaseB) => {
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs, 6);
    const pos = geo.attributes.position;
    const lobeNoise = [];
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const macro =
        1.0 +
        Math.sin(a * 3 + phaseA) * 0.16 +
        Math.cos(a * 5 + phaseB) * 0.11 +
        Math.sin(a * 9 + phaseA * 1.7) * fluteAmp;
      lobeNoise.push(macro * (0.92 + rand() * 0.16));
    }
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = (y + h / 2) / h; // 0 bottom -> 1 top
      const a = Math.atan2(z, x);
      const idx = Math.floor((((a + Math.PI) / (Math.PI * 2)) * segs)) % segs;
      const baseN = lobeNoise[(idx + segs) % segs];
      // Horizontal sedimentary step-ledges carved along the cliff height
      const ledge = 1.0 + Math.sin(t * Math.PI * 5) * 0.035;
      // Flared alluvial erosion gullies near the bottom skirt
      const skirtGully = 1.0 + (1.0 - t) * Math.cos(a * 11 + phaseB) * 0.09;
      const n = baseN * ledge * skirtGully;
      pos.setX(i, x * n);
      pos.setZ(i, z * n);
      if (t > 0.92) {
        pos.setY(i, y + (baseN - 1.0) * cragAmp);
      }
    }
    geo.computeVertexNormals();
    return geo;
  };

  const zRatio = depth / width;

  // Tier 1: Broad sweeping eroded desert talus alluvial apron
  const apron = new THREE.Mesh(
    makeCanyonMass(width * 0.38, width * 0.72, height * 0.34, 22, 0.08, 0.25, seed * 0.7, seed * 1.3),
    mesaMat
  );
  apron.scale.set(1, 1, zRatio);
  apron.position.y = height * 0.17;
  mesa.add(apron);

  // Tier 2: Mid-height stepped sandstone pedestal bench
  const midBench = new THREE.Mesh(
    makeCanyonMass(width * 0.31, width * 0.42, height * 0.34, 20, 0.09, 0.32, seed * 1.1, seed * 0.5),
    mesaMat
  );
  midBench.scale.set(1, 1, zRatio * 0.94);
  midBench.position.set(width * 0.03, height * 0.45, 0);
  mesa.add(midBench);

  // Tier 3: Towering vertical Monument Valley monolith cathedral cliff!
  const monolith = new THREE.Mesh(
    makeCanyonMass(width * 0.25, width * 0.3, height * 0.44, 18, 0.11, 0.45, seed * 1.9, seed * 2.3),
    mesaMat
  );
  monolith.scale.set(1, 1, zRatio * 0.86);
  monolith.position.set(-width * 0.03, height * 0.74, 0.15);
  mesa.add(monolith);

  // Tier 4: Weathered flat-topped sandstone caprock crown slightly overhanging the cliff!
  const caprock = new THREE.Mesh(
    makeCanyonMass(width * 0.265, width * 0.245, height * 0.11, 18, 0.07, 0.28, seed * 1.9, seed * 2.3),
    mesaMat
  );
  caprock.scale.set(1, 1, zRatio * 0.88);
  caprock.position.set(-width * 0.03, height * 0.96, 0.15);
  mesa.add(caprock);

  // Asymmetric flanking sandstone shoulder ridge stepping down the opposite flank (organic silhouette!)
  if (hasButtress) {
    const ridge = new THREE.Mesh(
      makeCanyonMass(width * 0.18, width * 0.36, height * 0.56, 14, 0.1, 0.35, seed * 2.7, seed * 0.9),
      mesaMat
    );
    ridge.scale.set(1, 1, zRatio * 0.78);
    ridge.position.set(-spireSide * width * 0.34, height * 0.28, -depth * 0.1);
    mesa.add(ridge);

    const spur = new THREE.Mesh(
      makeCanyonMass(width * 0.12, width * 0.22, height * 0.72, 12, 0.1, 0.3, seed * 3.1, seed * 1.4),
      mesaMat
    );
    spur.position.set(-spireSide * width * 0.26, height * 0.36, depth * 0.18);
    mesa.add(spur);
  }

  // Iconic Monument Valley slender "Mitten Thumb" Needle Spire + companion rock pinnacle!
  if (hasSpire) {
    const spire = new THREE.Mesh(
      makeCanyonMass(width * 0.055, width * 0.115, height * 0.78, 12, 0.08, 0.28, seed * 3.7, seed * 1.1),
      mesaMat
    );
    spire.position.set(spireSide * width * 0.34, height * 0.44, 0.55);
    mesa.add(spire);

    const pinnacle = new THREE.Mesh(
      makeCanyonMass(width * 0.038, width * 0.078, height * 0.52, 10, 0.08, 0.2, seed * 4.3, seed * 2.1),
      mesaMat
    );
    pinnacle.position.set(spireSide * width * 0.46, height * 0.26, -0.4);
    mesa.add(pinnacle);
  }

  return mesa;
}

// Sweeping misty distant canyon rim horizon plateau spanning across the far twilight desert!
function buildDistantCanyonRim() {
  const rimGrp = new THREE.Group();
  const hazeMat = new THREE.MeshBasicMaterial({
    color: 0x874e63,
    transparent: true,
    opacity: 0.72,
    fog: false,
  });

  [
    // Wide flat-topped distant twilight tablelands bridging left, center & right horizons
    [-34, -36, 22, 5.2, 6, 0.42],
    [-16, -39, 18, 4.4, 5, 0.16],
    [4, -40, 24, 3.1, 5, -0.05],
    [22, -38, 20, 4.8, 5, -0.22],
    [36, -34, 22, 5.6, 6, -0.45],
  ].forEach(([x, z, w, h, d, ry], idx) => {
    const geo = new THREE.CylinderGeometry(w * 0.36, w * 0.56, h, 14, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const n = 0.88 + Math.sin(Math.atan2(pz, px) * 5 + idx * 1.7) * 0.14;
      pos.setX(i, px * n);
      pos.setZ(i, pz * (d / w) * n);
      if (py > 0) pos.setY(i, py + Math.sin(px * 0.4 + idx) * 0.32);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, hazeMat);
    m.position.set(x, -1.75 + h * 0.5, z);
    m.rotation.y = ry;
    rimGrp.add(m);
  });

  return rimGrp;
}

// ==================== 6. RETRO STRIPED SUNSET SUN + STYLIZED 3D TWILIGHT CLOUDS ====================
function buildStripedSunsetSun() {
  const sunGrp = new THREE.Group();

  // Crisp glowing sunset disc with painted retro peach-to-gold gradient & twilight horizontal bands!
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.save();
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.clip();

  const sg = ctx.createLinearGradient(0, 10, 0, 246);
  sg.addColorStop(0.0, '#fff7bd');
  sg.addColorStop(0.45, '#ffd485');
  sg.addColorStop(0.75, '#ff9c80');
  sg.addColorStop(1.0, '#f27894');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, 256, 256);

  // Iconic crisp horizontal sunset cut-bands across the lower half!
  ctx.globalCompositeOperation = 'destination-out';
  [
    [136, 7],
    [154, 9],
    [174, 11],
    [196, 13],
    [220, 15],
  ].forEach(([sy, sh]) => {
    ctx.fillRect(0, sy, 256, sh);
  });
  ctx.restore();

  const sunTex = new THREE.CanvasTexture(c);
  sunTex.colorSpace = THREE.SRGBColorSpace;

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(16.5, 16.5),
    new THREE.MeshBasicMaterial({
      map: getSunHaloTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  halo.position.z = -0.15;
  sunGrp.add(halo);

  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 8.8),
    new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false })
  );
  sunGrp.add(disc);

  return sunGrp;
}

function buildTwilightCloud(scale = 1.0) {
  const cg = new THREE.Group();
  const topMat = new THREE.MeshBasicMaterial({ color: 0xb66e92, fog: false });
  const rimMat = new THREE.MeshBasicMaterial({ color: 0xf4a088, fog: false });
  [
    [0, 0.16, 0, 1.35, 0.42, 0.55, topMat],
    [-1.1, 0.04, 0.08, 0.95, 0.34, 0.48, topMat],
    [1.15, 0.08, -0.05, 1.05, 0.36, 0.5, topMat],
    [0.08, -0.06, 0.14, 1.48, 0.24, 0.42, rimMat],
  ].forEach(([x, y, z, sx, sy, sz, mat]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat);
    puff.scale.set(sx, sy, sz);
    puff.position.set(x, y, z);
    cg.add(puff);
  });
  cg.scale.setScalar(scale);
  return cg;
}

// ==================== PURE 3D ROUTE 66 NEON DINER WORLD ====================
export function buildRoute66DinerWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Full 360° Seamless Twilight Mojave Sky Dome (zero seams at ANY drag angle!)
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(52, 32, 22),
    new THREE.MeshBasicMaterial({
      map: getTwilightDomeTexture(),
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  skyDome.position.set(0, 2.0, 0);
  group.add(skyDome);

  // 2. Mojave Desert Floor, Cat Diner Drive-In Parking Bay (car parked OFF the road!) & Open Foreground Route 66 Highway!
  const desertFloor = new THREE.Mesh(
    new THREE.CircleGeometry(51, 48),
    new THREE.MeshStandardMaterial({
      map: getMojaveGroundTexture(),
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  desertFloor.rotation.x = -Math.PI / 2;
  desertFloor.position.y = -1.75;
  desertFloor.receiveShadow = true;
  group.add(desertFloor);

  // Paved Cat Diner Drive-In Parking Apron with painted white parking stall framing the entire 11.4-unit car cleanly!
  const parkingBay = new THREE.Mesh(
    new THREE.PlaneGeometry(18.6, 11.2),
    new THREE.MeshStandardMaterial({
      map: getParkingBayTexture(),
      transparent: true,
      roughness: 0.86,
      metalness: 0.04,
    })
  );
  parkingBay.rotation.x = -Math.PI / 2;
  parkingBay.rotation.z = 0.09;
  parkingBay.position.set(0.18, -1.735, -0.35);
  parkingBay.receiveShadow = true;
  group.add(parkingBay);

  // Concrete parking bumper curb tucked neatly behind the parked convertible stall!
  const curbMat = makeMat(0xcbb7ac, { roughness: 0.88 });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.2, 0.34), curbMat);
  curb.position.set(0.0, -1.65, -3.05);
  curb.rotation.y = -0.09;
  curb.castShadow = true;
  group.add(curb);

  // Open 2-Lane Route 66 Asphalt Highway sweeping cleanly IN FRONT of the Diner Parking Bay (car is 100% OFF the road!)
  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(88, 5.4),
    new THREE.MeshStandardMaterial({
      map: getRoute66RoadTexture(),
      transparent: true,
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, -1.73, 5.25);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  // 3. HERO LANDMARK: True 3D Sculpted 1950s Stainless-Steel "ROUTE 66 CAT DINER" framed cleanly inside twilight sky!
  const { diner, neonPink, neonCyan } = buildSculptedCatDiner();
  diner.scale.setScalar(0.84);
  diner.position.set(2.35, -1.75, -11.4);
  diner.rotation.y = -0.09;
  group.add(diner);

  // 4. LEFT ROADSIDE: True 3D Sculpted Ribbed Saguaro Cacti + Weathered "US ROUTE 66" Shield + Glowing Lantern!
  const roadside = buildSculptedRoadsideCluster();
  roadside.position.set(-7.6, -1.75, -8.2);
  roadside.rotation.y = 0.22;
  group.add(roadside);

  // Sculpted mini saguaro cactus clusters with curved arms + rocks flanking the outer Mojave desert!
  const distCactusMat = makeMat(0x4b6e49, { roughness: 0.78 });
  const distRockMat = makeMat(0x9a5547, { roughness: 0.9 });
  [
    [-14.6, -13.0, 0.88, 0.4],
    [-19.5, -8.5, 0.74, -0.5],
    [15.4, -13.6, 0.85, -0.35],
    [20.2, -8.4, 0.72, 0.6],
  ].forEach(([cx, cz, sc, rotY]) => {
    const mg = new THREE.Group();
    mg.position.set(cx, -1.75, cz);
    mg.rotation.y = rotY;
    mg.scale.setScalar(sc);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), distRockMat);
    rock.scale.set(1.25, 0.45, 0.95);
    rock.position.y = 0.25;
    mg.add(rock);
    const trunk = new THREE.Mesh(makeRibbedCactusColumn(0.32, 3.2, 8), distCactusMat);
    trunk.position.y = 1.6;
    mg.add(trunk);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 10, 8), distCactusMat);
    cap.position.y = 3.2;
    mg.add(cap);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 1.35, 0),
      new THREE.Vector3(-0.78, 1.46, 0),
      new THREE.Vector3(-0.9, 2.35, 0),
    ]);
    mg.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.2, 8, false), distCactusMat));
    const armCap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), distCactusMat);
    armCap.position.set(-0.9, 2.35, 0);
    mg.add(armCap);
    group.add(mg);
  });

  // 5. TOWERING 3D MONUMENT VALLEY CATHEDRAL MESAS, MISTY CANYON RIM, RETRO STRIPED SUN & CLOUDS!
  const sun = buildStripedSunsetSun();
  sun.position.set(-8.6, 3.10, -35.5);
  sun.scale.setScalar(0.76);
  sun.rotation.y = 0.22;
  group.add(sun);

  // Far misty twilight canyon rim bridging the entire desert horizon
  group.add(buildDistantCanyonRim());

  [
    // Hero Left Towering "West Mitten" Sandstone Cathedral (soaring proudly behind the saguaro cacti!)
    { x: -20.8, z: -26.5, width: 16.5, height: 13.8, depth: 11.5, hasSpire: true, spireSide: 1, hasButtress: true, tintColor: 0xffdfd4, seed: 3, rotY: 0.24 },
    // Outer Far-Left Soaring Canyon Range (frames wide leftward camera drags!)
    { x: -33.5, z: -19.5, width: 17.5, height: 12.2, depth: 12.0, hasSpire: true, spireSide: -1, hasButtress: true, tintColor: 0xeec4be, seed: 7, rotY: 0.55 },
    // Mid-Left Distant "Sentinel & Merrick" Silhouettes glowing misty rose-terracotta beside the sunset sun!
    { x: -11.4, z: -33.5, width: 11.5, height: 8.2, depth: 7.5, hasSpire: true, spireSide: 1, hasButtress: true, tintColor: 0xdca0a6, hazeOpacity: 0.88, seed: 11, rotY: 0.12 },
    // Hero Right Towering "Castle Butte" Cathedral soaring behind the Cat Diner's right palm!
    { x: 19.6, z: -26.0, width: 16.2, height: 14.2, depth: 11.0, hasSpire: true, spireSide: -1, hasButtress: true, tintColor: 0xf4cfc8, seed: 15, rotY: -0.22 },
    // Outer Far-Right Towering Canyon Cathedral (frames wide rightward camera drags!)
    { x: 32.5, z: -18.5, width: 17.0, height: 12.6, depth: 11.5, hasSpire: true, spireSide: 1, hasButtress: true, tintColor: 0xe4b8ba, seed: 19, rotY: -0.52 },
  ].forEach((cfg) => {
    const mesa = buildMonumentValleyMesa(cfg);
    mesa.position.set(cfg.x, -1.75, cfg.z);
    mesa.rotation.y = cfg.rotY;
    group.add(mesa);
  });

  const clouds = [];
  [
    [-19.5, 11.2, -31.0, 2.2],
    [15.8, 11.0, -30.5, 2.2],
    [-29.5, 9.8, -22.5, 1.9],
    [28.5, 10.0, -21.5, 1.9],
  ].forEach(([cx, cy, cz, sc], idx) => {
    const cl = buildTwilightCloud(sc);
    cl.position.set(cx, cy, cz);
    cl.userData = { baseX: cx, phase: idx * 1.4 };
    group.add(cl);
    clouds.push(cl);
  });

  // 6. HERO PERCH: Sculpted Toy-Clay 1957 Cherry-Red Convertible Classic Car!
  const car = buildSculpted1957Convertible();
  group.add(car);

  // 7. Live Colored Twilight & Neon Lighting connecting Diner, Sunset & Convertible!
  const pinkNeonLight = new THREE.PointLight(0xff5c9c, 2.25, 22, 1.45);
  pinkNeonLight.position.set(4.6, 3.2, -1.6);
  group.add(pinkNeonLight);

  const cyanNeonLight = new THREE.PointLight(0x4ef0e8, 1.85, 22, 1.45);
  cyanNeonLight.position.set(-4.0, 2.9, -1.2);
  group.add(cyanNeonLight);

  const sunsetRimLight = new THREE.PointLight(0xffb574, 1.75, 24, 1.45);
  sunsetRimLight.position.set(-6.5, 4.4, -6.0);
  group.add(sunsetRimLight);

  // 8. Gentle Drifting Sunset Dust Motes + Living Neon Hum & Drifting Clouds
  const motes = addFloatingMotes(group, {
    count: 24,
    color: 0xffd1e0,
    size: 0.048,
    spreadX: 7.4,
    minY: 0.15,
    maxY: 4.4,
    zCenter: -1.8,
    zSpread: 6.5,
  });

  animItems.push((t) => {
    const neonPulse = Math.sin(t * 2.2) * 0.18;
    pinkNeonLight.intensity = 2.2 + neonPulse;
    cyanNeonLight.intensity = 1.85 + Math.cos(t * 1.7 + 0.8) * 0.16;
    neonPink.emissiveIntensity = 1.82 + neonPulse * 0.6;
    neonCyan.emissiveIntensity = 1.82 - neonPulse * 0.5;

    for (const cl of clouds) {
      cl.position.x = cl.userData.baseX + Math.sin(t * 0.12 + cl.userData.phase) * 0.9;
    }
    for (const m of motes) {
      const { bx, by, phase, speed } = m.userData;
      m.position.x = bx + Math.sin(t * speed + phase) * 0.45;
      m.position.y = by + Math.cos(t * speed * 0.8 + phase) * 0.26;
      m.rotation.y = t * speed;
    }
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
