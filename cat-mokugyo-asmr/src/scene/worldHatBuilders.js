import * as THREE from 'three';

const worldHatTexCache = new Map();

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.68,
    metalness: opts.metalness ?? 0.04,
    ...opts,
  });
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// ==================== PROCEDURAL HAT TEXTURES ====================

function getPlushFabricBump() {
  if (worldHatTexCache.has('plush_bump')) return worldHatTexCache.get('plush_bump');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const rand = makeRng(4242);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 4200; i++) {
    const v = 104 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * S, rand() * S, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  worldHatTexCache.set('plush_bump', tex);
  return tex;
}

function getTigerCapEmblemTexture() {
  if (worldHatTexCache.has('tiger_emblem')) return worldHatTexCache.get('tiger_emblem');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Rich auspicious crimson silk brocade background
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d82e34');
  g.addColorStop(0.6, '#be2028');
  g.addColorStop(1, '#98151d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle gold brocade cloud pattern across fabric
  ctx.strokeStyle = 'rgba(248, 206, 102, 0.22)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 12; i++) {
    const cx = (i + 0.5) * (W / 12);
    ctx.beginPath();
    ctx.arc(cx, H * 0.28, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 12, H * 0.72, 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Front face centered at u = 0.5 (Three.js SphereGeometry with rotation.y = -Math.PI/2 puts u=0.5 at +Z)
  const fx = W * 0.5;
  const fy = H * 0.54;

  // Golden stitched 王 (King) emblem on forehead!
  ctx.strokeStyle = '#3b150e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const drawWang = (col, lw) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(fx - 26, fy - 56);
    ctx.lineTo(fx + 26, fy - 56);
    ctx.moveTo(fx - 20, fy - 38);
    ctx.lineTo(fx + 20, fy - 38);
    ctx.moveTo(fx - 28, fy - 20);
    ctx.lineTo(fx + 28, fy - 20);
    ctx.moveTo(fx, fy - 56);
    ctx.lineTo(fx, fy - 20);
    ctx.stroke();
  };
  drawWang('#59160e', 11);
  drawWang('#ffd85c', 6.5);

  // Gold-outlined scalloped cheek swirls & happy tiger whiskers
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(side, 1);

    // Embroidered white-and-gold eyebrow flame
    ctx.fillStyle = '#fff5dc';
    ctx.beginPath();
    ctx.ellipse(38, -14, 22, 8, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5c249';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cheerful embroidered tiger eye
    ctx.fillStyle = '#fffbf2';
    ctx.beginPath();
    ctx.ellipse(40, 12, 22, 16, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1712';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#241410';
    ctx.beginPath();
    ctx.arc(38, 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(34, 8, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Gold cheek whiskers
    ctx.strokeStyle = '#ffd55e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(58, 28);
    ctx.lineTo(94, 22);
    ctx.moveTo(60, 38);
    ctx.lineTo(96, 40);
    ctx.stroke();

    ctx.restore();
  }

  // Cute embroidered orange-gold muzzle & red nose
  ctx.fillStyle = '#ffe5a8';
  ctx.beginPath();
  ctx.ellipse(fx - 14, fy + 34, 16, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + 14, fy + 34, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f25c54';
  ctx.beginPath();
  ctx.moveTo(fx - 12, fy + 22);
  ctx.lineTo(fx + 12, fy + 22);
  ctx.lineTo(fx, fy + 34);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldHatTexCache.set('tiger_emblem', tex);
  return tex;
}

function getNemesStripeTexture() {
  if (worldHatTexCache.has('nemes_stripe')) return worldHatTexCache.get('nemes_stripe');
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Alternating regal Lapis-Blue and Burnished-Gold Nemes stripes
  const stripes = 14;
  const sh = H / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1b478e' : '#eab949';
    ctx.fillRect(0, i * sh, W, sh + 1);
    // Fine metallic sheen edge
    ctx.fillStyle = i % 2 === 0 ? 'rgba(14, 30, 68, 0.35)' : 'rgba(255, 240, 178, 0.35)';
    ctx.fillRect(0, i * sh, W, 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  worldHatTexCache.set('nemes_stripe', tex);
  return tex;
}

function getStrawWeaveTextures() {
  if (worldHatTexCache.has('straw_weave')) return worldHatTexCache.get('straw_weave');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = S;
  bc.height = S;
  const bctx = bc.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, S, S);

  ctx.fillStyle = '#e7c572';
  ctx.fillRect(0, 0, S, S);

  // Diagonal braided palm straw weave
  for (let y = 0; y < S; y += 8) {
    for (let x = 0; x < S; x += 16) {
      const off = ((y / 8) % 2) * 8;
      ctx.fillStyle = (x + y) % 16 === 0 ? '#f4d98d' : '#cfa652';
      ctx.fillRect((x + off) % S, y, 12, 6);
      bctx.fillStyle = (x + y) % 16 === 0 ? '#b4b4b4' : '#585858';
      bctx.fillRect((x + off) % S, y, 12, 6);
    }
  }

  // Festive Mexican zigzag embroidery band along lower quarter
  const bandY = S * 0.72;
  ctx.fillStyle = '#cc2936';
  ctx.fillRect(0, bandY - 14, S, 36);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= S; x += 16) {
    const yy = bandY + (x % 32 === 0 ? -8 : 10);
    if (x === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();

  ctx.fillStyle = '#1fb5a6';
  for (let x = 8; x < S; x += 32) {
    ctx.beginPath();
    ctx.arc(x, bandY + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  const pair = { map, bumpMap };
  worldHatTexCache.set('straw_weave', pair);
  return pair;
}

// ==================== 1. CHINESE — EMBROIDERED LUCKY TIGER CAP (虎头帽) ====================

export function createTigerCapMesh() {
  const group = new THREE.Group();
  const plushBump = getPlushFabricBump();

  const capMat = new THREE.MeshStandardMaterial({
    map: getTigerCapEmblemTexture(),
    bumpMap: plushBump,
    bumpScale: 0.008,
    roughness: 0.78,
    metalness: 0.05,
  });
  const crimsonMat = makeMat(0xc4222a, { bumpMap: plushBump, bumpScale: 0.008, roughness: 0.78 });
  const creamFurMat = makeMat(0xfdf5e6, { bumpMap: plushBump, bumpScale: 0.015, roughness: 0.92 });
  const goldMat = makeMat(0xf4c74c, { roughness: 0.28, metalness: 0.72 });
  const pinkMat = makeMat(0xf59ea8, { roughness: 0.82 });

  // Quilted crimson silk tiger bonnet dome (rotated so face texture u=0.5 faces +Z!)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
    capMat
  );
  dome.scale.set(1.06, 0.92, 1.04);
  dome.position.set(0, 0.06, 0);
  dome.rotation.y = -Math.PI / 2;
  dome.castShadow = true;
  dome.receiveShadow = true;
  group.add(dome);

  // Soft cream-plush fur brim wrapping the base cleanly
  const furBrim = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.052, 14, 36), creamFurMat);
  furBrim.rotation.x = Math.PI / 2;
  furBrim.scale.set(1.05, 1.02, 0.88);
  furBrim.position.y = 0.052;
  furBrim.castShadow = true;
  group.add(furBrim);

  // Tiny gold piping ring right above the fur brim
  const goldPipe = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.012, 8, 36), goldMat);
  goldPipe.rotation.x = Math.PI / 2;
  goldPipe.scale.set(1.05, 1.02, 1.0);
  goldPipe.position.y = 0.095;
  group.add(goldPipe);

  // Twin plush crimson-and-gold tiger ears atop the bonnet!
  [-1, 1].forEach((side) => {
    const earGrp = new THREE.Group();
    earGrp.position.set(side * 0.21, 0.29, 0.02);
    earGrp.rotation.z = -side * 0.36;
    group.add(earGrp);

    const earOut = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), crimsonMat);
    earOut.scale.set(1.0, 1.05, 0.52);
    earOut.castShadow = true;
    earGrp.add(earOut);

    const earRim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 8, 20), goldMat);
    earRim.scale.set(1.0, 1.05, 0.55);
    earGrp.add(earRim);

    const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), pinkMat);
    earIn.scale.set(0.95, 0.95, 0.4);
    earIn.position.set(0, -0.005, 0.032);
    earGrp.add(earIn);
  });

  // Top lucky gold-and-red silk pom-pom finial
  const topPom = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), goldMat);
  topPom.position.set(0, 0.365, -0.02);
  topPom.castShadow = true;
  group.add(topPom);

  // Twin dangling crimson silk tassels on left & right!
  const tassels = [];
  [-1, 1].forEach((side) => {
    const tPivot = new THREE.Group();
    tPivot.position.set(side * 0.34, 0.085, 0.04);
    group.add(tPivot);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), goldMat);
    tPivot.add(knot);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), goldMat);
    cord.position.y = -0.04;
    tPivot.add(cord);

    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.11, 12), crimsonMat);
    skirt.position.y = -0.12;
    skirt.castShadow = true;
    tPivot.add(skirt);

    tassels.push({ pivot: tPivot, side });
  });

  const update = (t) => {
    for (const ts of tassels) {
      ts.pivot.rotation.z = ts.side * 0.14 + Math.sin(t * 2.6 + ts.side) * 0.09;
    }
  };

  return { group, update };
}

// ==================== 2. ANCIENT EGYPTIAN — PHARAOH NEMES HEADDRESS & GOLDEN COBRA ====================

export function createPharaohNemesMesh() {
  const group = new THREE.Group();

  const stripeTex = getNemesStripeTexture();
  const nemesMat = new THREE.MeshStandardMaterial({
    map: stripeTex,
    roughness: 0.44,
    metalness: 0.24,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c74e,
    emissive: new THREE.Color(0x7c5008),
    emissiveIntensity: 0.14,
    roughness: 0.18,
    metalness: 0.88,
  });
  const lapisMat = makeMat(0x1b458c, { roughness: 0.30, metalness: 0.20 });
  const turquoiseMat = new THREE.MeshPhysicalMaterial({ color: 0x26b8b2, roughness: 0.16, clearcoat: 0.9 });
  const rubyMat = new THREE.MeshPhysicalMaterial({ color: 0xd92638, roughness: 0.12, clearcoat: 0.95 });

  // Sculpted striped royal Nemes headcloth dome
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.58),
    nemesMat
  );
  crown.scale.set(1.12, 0.96, 1.04);
  crown.position.set(0, 0.08, -0.01);
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  // Characteristic flared Pharaoh wing folds sweeping outward on left & right!
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), nemesMat);
    wing.scale.set(0.88, 1.15, 0.46);
    wing.position.set(side * 0.28, 0.16, -0.05);
    wing.rotation.z = -side * 0.34;
    wing.rotation.y = side * 0.24;
    wing.castShadow = true;
    group.add(wing);

    // Front striped Nemes lappet curving down to frame the cheeks
    const lapGeo = new THREE.CylinderGeometry(0.068, 0.088, 0.22, 16);
    lapGeo.scale(1.15, 1, 0.48);
    const lap = new THREE.Mesh(lapGeo, nemesMat);
    lap.position.set(side * 0.30, 0.04, 0.10);
    lap.rotation.z = -side * 0.16;
    lap.rotation.y = -side * 0.32;
    lap.castShadow = true;
    group.add(lap);

    // Gold cuff band at bottom of each lappet
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.085), goldMat);
    cuff.position.set(side * 0.32, -0.062, 0.105);
    cuff.rotation.z = -side * 0.16;
    cuff.rotation.y = -side * 0.32;
    group.add(cuff);
  });

  // Burnished gold forehead headband with turquoise inlay center
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.026, 12, 36), goldMat);
  band.rotation.x = Math.PI / 2;
  band.scale.set(1.08, 1.0, 1.0);
  band.position.set(0, 0.115, 0.005);
  band.castShadow = true;
  group.add(band);

  // ---- SCULPTED GOLDEN URAEUS COBRA CREST ----
  const cobraGrp = new THREE.Group();
  cobraGrp.position.set(0, 0.14, 0.325);
  group.add(cobraGrp);

  const cobraCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.01, -0.03),
    new THREE.Vector3(0, 0.04, 0.035),
    new THREE.Vector3(0, 0.13, 0.02),
    new THREE.Vector3(0, 0.19, 0.055),
  ]);
  const cobraBody = new THREE.Mesh(new THREE.TubeGeometry(cobraCurve, 14, 0.022, 10, false), goldMat);
  cobraBody.castShadow = true;
  cobraGrp.add(cobraBody);

  // Flared cobra hood with turquoise enamel stripe!
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 12), goldMat);
  hood.scale.set(1.18, 1.28, 0.36);
  hood.position.set(0, 0.145, 0.022);
  hood.castShadow = true;
  cobraGrp.add(hood);

  const hoodInlay = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), turquoiseMat);
  hoodInlay.scale.set(0.95, 1.15, 0.25);
  hoodInlay.position.set(0, 0.145, 0.036);
  cobraGrp.add(hoodInlay);

  // Cobra head & gleaming ruby eyes
  const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), goldMat);
  cHead.scale.set(0.95, 0.78, 1.25);
  cHead.position.set(0, 0.198, 0.062);
  cobraGrp.add(cHead);

  [-0.018, 0.018].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), rubyMat);
    eye.position.set(ex, 0.202, 0.088);
    cobraGrp.add(eye);
  });

  // Tiny solar disc crowning the cobra
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), lapisMat);
  sunDisc.position.set(0, 0.242, 0.035);
  cobraGrp.add(sunDisc);

  const update = (t) => {
    goldMat.emissiveIntensity = 0.12 + (0.5 + 0.5 * Math.sin(t * 2.5)) * 0.16;
  };

  return { group, update };
}

// ==================== 3. AMERICAN — WESTERN COWBOY HAT & BRASS SHERIFF STAR ====================

export function createCowboyHatMesh() {
  const group = new THREE.Group();
  const suedeBump = getPlushFabricBump();

  const suedeMat = new THREE.MeshStandardMaterial({
    color: 0x9b5d34,
    bumpMap: suedeBump,
    bumpScale: 0.012,
    roughness: 0.84,
    metalness: 0.03,
  });
  const leatherMat = makeMat(0x4a2614, { roughness: 0.52 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf0c754,
    roughness: 0.22,
    metalness: 0.88,
  });
  const turqMat = new THREE.MeshPhysicalMaterial({ color: 0x2ec4b6, roughness: 0.16, clearcoat: 0.92 });

  // ---- AUTHENTIC CURVED WESTERN BRIM ----
  // Wide oval brim sweeping UP on left/right sides & gently dipping front/back!
  const brimGeo = new THREE.CylinderGeometry(0.49, 0.49, 0.034, 48, 4);
  const bPos = brimGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    // Elongate slightly front-to-back like a true Stetson
    const sx = x * 0.94;
    const sz = z * 1.10;
    const rNorm = Math.min(1, Math.hypot(x, z) / 0.49);
    const ang = Math.atan2(z, x); // 0 & PI are left/right sides; +-PI/2 are front/back
    // Classic cowboy roll: curl strongly up at sides (cos^2), dip gently at front/back
    const sideLift = Math.pow(Math.cos(ang), 2) * 0.16 * Math.pow(rNorm, 1.65);
    const frontDip = -Math.pow(Math.sin(ang), 2) * 0.038 * Math.pow(rNorm, 1.5);
    bPos.setXYZ(i, sx, y + sideLift + frontDip + 0.055, sz);
  }
  brimGeo.computeVertexNormals();
  const brim = new THREE.Mesh(brimGeo, suedeMat);
  brim.castShadow = true;
  brim.receiveShadow = true;
  group.add(brim);

  // ---- PINCHED CATTLEMAN CROWN ----
  const crownGeo = new THREE.SphereGeometry(0.26, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const cPos = crownGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    let x = cPos.getX(i);
    let y = cPos.getY(i);
    let z = cPos.getZ(i);
    // Stretch vertically & slightly oval front-to-back
    y *= 1.24;
    z *= 1.14;
    x *= 0.94;
    // Authentic center cattleman crease along top ridge
    if (y > 0.16) {
      const topT = Math.min(1, (y - 0.16) / 0.16);
      const centerDip = Math.exp(-(x * x) / 0.008) * 0.068 * topT;
      y -= centerDip;
    }
    // Front side finger-pinches
    if (z > 0.04 && y > 0.08) {
      const pinch = Math.exp(-Math.pow(Math.abs(x) - 0.15, 2) / 0.008) * Math.min(1, (z - 0.04) / 0.18);
      x *= 1 - 0.18 * pinch;
    }
    cPos.setXYZ(i, x, y + 0.05, z);
  }
  crownGeo.computeVertexNormals();
  const crown = new THREE.Mesh(crownGeo, suedeMat);
  crown.castShadow = true;
  crown.receiveShadow = true;
  group.add(crown);

  // Braided dark leather hatband + turquoise stud conchos
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.025, 10, 36), leatherMat);
  band.rotation.x = Math.PI / 2;
  band.scale.set(0.95, 1.14, 1.0);
  band.position.y = 0.095;
  group.add(band);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    if (Math.abs(Math.sin(a) - 1) < 0.15) continue; // leave front space for sheriff star!
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), i % 2 === 0 ? turqMat : brassMat);
    stud.position.set(Math.cos(a) * 0.248, 0.098, Math.sin(a) * 0.292);
    group.add(stud);
  }

  // ---- GLEAMING BRASS 5-POINT SHERIFF STAR BADGE ----
  const starShape = new THREE.Shape();
  const outerR = 0.072;
  const innerR = 0.032;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(px, py);
    else starShape.lineTo(px, py);
  }
  starShape.closePath();

  const starGrp = new THREE.Group();
  starGrp.position.set(0, 0.165, 0.275);
  starGrp.rotation.x = -0.22;
  group.add(starGrp);

  const starMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2 }),
    brassMat
  );
  starMesh.castShadow = true;
  starGrp.add(starMesh);

  // Tiny brass ball tips on each of the 5 sheriff star points!
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), brassMat);
    tip.position.set(Math.cos(a) * outerR, Math.sin(a) * outerR, 0.008);
    starGrp.add(tip);
  }

  const update = (t) => {
    group.rotation.z = Math.sin(t * 1.4) * 0.025;
  };

  return { group, update };
}

// ==================== 4. MEXICAN — FESTIVE EMBROIDERED MINI SOMBRERO ====================

export function createFiestaSombreroMesh() {
  const group = new THREE.Group();
  const { map: strawMap, bumpMap: strawBump } = getStrawWeaveTextures();
  const plushBump = getPlushFabricBump();

  const strawMat = new THREE.MeshStandardMaterial({
    map: strawMap,
    bumpMap: strawBump,
    bumpScale: 0.012,
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const crimsonBandMat = makeMat(0xcf2938, { roughness: 0.72 });
  const tealBandMat = makeMat(0x1da89c, { roughness: 0.68 });
  const goldMat = makeMat(0xf5c84c, { roughness: 0.34, metalness: 0.52 });

  // Wide rolled-up woven straw brim + tall tapered fiesta crown via single smooth LatheGeometry!
  const somPts = [
    new THREE.Vector2(0.0, 0.44),
    new THREE.Vector2(0.09, 0.425),
    new THREE.Vector2(0.17, 0.32),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.26, 0.065),
    new THREE.Vector2(0.39, 0.045),
    new THREE.Vector2(0.48, 0.088),
    new THREE.Vector2(0.51, 0.155),
    new THREE.Vector2(0.485, 0.175),
    new THREE.Vector2(0.45, 0.13),
    new THREE.Vector2(0.37, 0.078),
    new THREE.Vector2(0.24, 0.085),
  ];
  const sombrero = new THREE.Mesh(new THREE.LatheGeometry(somPts, 44), strawMat);
  sombrero.castShadow = true;
  sombrero.receiveShadow = true;
  group.add(sombrero);

  // Festive crimson & teal braided hatbands around the base of the crown
  const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.024, 10, 36), crimsonBandMat);
  band1.rotation.x = Math.PI / 2;
  band1.position.y = 0.118;
  group.add(band1);

  const band2 = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.016, 10, 36), tealBandMat);
  band2.rotation.x = Math.PI / 2;
  band2.position.y = 0.16;
  group.add(band2);

  // Gold embroidered chevron dots around the crimson band
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const dot = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), goldMat);
    dot.position.set(Math.cos(a) * 0.252, 0.118, Math.sin(a) * 0.252);
    group.add(dot);
  }

  // Crimson rim piping along the upturned brim lip
  const rimPipe = new THREE.Mesh(new THREE.TorusGeometry(0.498, 0.015, 10, 44), crimsonBandMat);
  rimPipe.rotation.x = Math.PI / 2;
  rimPipe.position.y = 0.165;
  group.add(rimPipe);

  // 12 cheerful hanging fiesta yarn pom-poms around the outer brim!
  const pomColors = [0xff4d6d, 0xffbe0b, 0x2ec4b6, 0xff7b29, 0x8ac926, 0xe056fd];
  const poms = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pPivot = new THREE.Group();
    pPivot.position.set(Math.cos(a) * 0.495, 0.145, Math.sin(a) * 0.495);
    group.add(pPivot);

    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.055, 6), goldMat);
    thread.position.y = -0.028;
    pPivot.add(thread);

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 10),
      makeMat(pomColors[i % pomColors.length], { bumpMap: plushBump, bumpScale: 0.018, roughness: 0.92 })
    );
    ball.position.y = -0.068;
    ball.castShadow = true;
    pPivot.add(ball);

    poms.push({ pivot: pPivot, ang: a, phase: i * 0.65 });
  }

  const update = (t) => {
    for (const pm of poms) {
      const sw = Math.sin(t * 3.0 + pm.phase) * 0.12;
      pm.pivot.rotation.z = Math.cos(pm.ang) * sw;
      pm.pivot.rotation.x = Math.sin(pm.ang) * sw;
    }
  };

  return { group, update };
}

// ==================== 5. EUROPEAN — ROYAL VELVET & JEWEL CROWN ====================

export function createRoyalCrownMesh() {
  const group = new THREE.Group();
  const velvetBump = getPlushFabricBump();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c752,
    emissive: new THREE.Color(0x704908),
    emissiveIntensity: 0.14,
    roughness: 0.20,
    metalness: 0.88,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x9b182c,
    bumpMap: velvetBump,
    bumpScale: 0.014,
    roughness: 0.90,
    metalness: 0.04,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8f0,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 0.95,
  });
  const rubyMat = new THREE.MeshPhysicalMaterial({ color: 0xe01e37, roughness: 0.08, clearcoat: 1.0, metalness: 0.1 });
  const sapphireMat = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.08, clearcoat: 1.0, metalness: 0.1 });
  const emeraldMat = new THREE.MeshPhysicalMaterial({ color: 0x10b981, roughness: 0.08, clearcoat: 1.0, metalness: 0.1 });

  // Flared antique-gold circlet base resting cleanly on y = 0
  const circlet = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.252, 0.135, 36, 1, true), goldMat);
  circlet.position.y = 0.072;
  circlet.castShadow = true;
  group.add(circlet);

  // Solid inner gold liner & sculpted top/bottom molding rings
  const innerLiner = new THREE.Mesh(new THREE.CylinderGeometry(0.274, 0.242, 0.132, 32), goldMat);
  innerLiner.position.y = 0.072;
  group.add(innerLiner);

  const botTrim = new THREE.Mesh(new THREE.TorusGeometry(0.256, 0.019, 10, 36), goldMat);
  botTrim.rotation.x = Math.PI / 2;
  botTrim.position.y = 0.018;
  group.add(botTrim);

  const topTrim = new THREE.Mesh(new THREE.TorusGeometry(0.286, 0.018, 10, 36), goldMat);
  topTrim.rotation.x = Math.PI / 2;
  topTrim.position.y = 0.138;
  group.add(topTrim);

  // Plump ruby-velvet cushion dome tucked inside the gold circlet
  const cushion = new THREE.Mesh(new THREE.SphereGeometry(0.268, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), velvetMat);
  cushion.scale.set(1.0, 0.88, 1.0);
  cushion.position.y = 0.125;
  cushion.castShadow = true;
  group.add(cushion);

  // 8 alternating tall fleur-de-lis spires & mid points around the crown!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const spireH = isMajor ? 0.135 : 0.088;
    const sGrp = new THREE.Group();
    sGrp.position.set(Math.cos(a) * 0.282, 0.145, Math.sin(a) * 0.282);
    sGrp.rotation.y = -a + Math.PI / 2;
    group.add(sGrp);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(isMajor ? 0.048 : 0.036, spireH, 6), goldMat);
    spire.position.y = spireH * 0.5;
    spire.rotation.x = 0.14; // slight royal outward flare
    spire.castShadow = true;
    sGrp.add(spire);

    const tipPearl = new THREE.Mesh(new THREE.SphereGeometry(isMajor ? 0.025 : 0.018, 12, 10), pearlMat);
    tipPearl.position.set(0, spireH + 0.01, 0.018);
    sGrp.add(tipPearl);
  }

  // 4 imperial arched gold straps curving over the velvet cushion to the apex orb!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.275, 0.14, Math.sin(a) * 0.275),
      new THREE.Vector3(Math.cos(a) * 0.245, 0.31, Math.sin(a) * 0.245),
      new THREE.Vector3(Math.cos(a) * 0.11, 0.39, Math.sin(a) * 0.11),
      new THREE.Vector3(0, 0.395, 0),
    ]);
    const strap = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 16, 0.015, 8, false), goldMat);
    strap.castShadow = true;
    group.add(strap);

    // 3 tiny pearls studded along each royal arch
    for (const u of [0.35, 0.62, 0.84]) {
      const pt = archCurve.getPointAt(u);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), pearlMat);
      p.position.copy(pt).add(new THREE.Vector3(0, 0.012, 0));
      group.add(p);
    }
  }

  // Imperial Golden Orb (Monde) & Mini Royal Cross Finial at the apex!
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 14), goldMat);
  orb.position.y = 0.425;
  orb.castShadow = true;
  group.add(orb);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.088, 0.018), goldMat);
  crossV.position.y = 0.505;
  group.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.018, 0.018), goldMat);
  crossH.position.y = 0.515;
  group.add(crossH);

  // Alternating Ruby, Sapphire & Emerald jewels set in gold bezels around the band!
  const gemMats = [rubyMat, sapphireMat, emeraldMat];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const gx = Math.cos(a) * 0.278;
    const gz = Math.sin(a) * 0.278;
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 16), goldMat);
    bezel.position.set(gx, 0.075, gz);
    bezel.lookAt(gx * 2, 0.075, gz * 2);
    group.add(bezel);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 1), gemMats[i % gemMats.length]);
    gem.scale.set(1.0, 1.15, 0.62);
    gem.position.set(Math.cos(a) * 0.284, 0.075, Math.sin(a) * 0.284);
    gem.lookAt(gx * 2, 0.075, gz * 2);
    group.add(gem);
  }

  // Pearl rim ring along bottom edge
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), pearlMat);
    pearl.position.set(Math.cos(a) * 0.268, 0.022, Math.sin(a) * 0.268);
    group.add(pearl);
  }

  const update = (t) => {
    goldMat.emissiveIntensity = 0.12 + (0.5 + 0.5 * Math.sin(t * 2.2)) * 0.16;
  };

  return { group, update };
}

// ==================== 6. MEXICAN — MARIGOLD FIESTA FLOWER CROWN (万寿菊花环) ====================

export function createMarigoldCrownMesh() {
  const group = new THREE.Group();
  const vineMat = makeMat(0x4b7f48, { roughness: 0.72 });
  const leafMat = makeMat(0x5fa154, { roughness: 0.68 });
  const marGoldA = makeMat(0xff961a, { roughness: 0.54 });
  const marGoldB = makeMat(0xffc02e, { roughness: 0.52 });
  const magentaMat = makeMat(0xe83b72, { roughness: 0.58 });
  const tealMat = makeMat(0x28b8ae, { roughness: 0.58 });

  // Braided emerald vine halo seating snugly on the cat's crown
  const vine = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.028, 12, 32), vineMat);
  vine.rotation.x = Math.PI / 2;
  vine.position.y = 0.05;
  vine.castShadow = true;
  group.add(vine);

  // 9 ruffled multi-petal sculpted Marigold blooms + sage leaves circling the wreath!
  const bloomCount = 9;
  for (let i = 0; i < bloomCount; i++) {
    const a = (i / bloomCount) * Math.PI * 2;
    const isFront = Math.sin(a) > 0.3;
    const r = isFront ? 0.072 : 0.058;
    const bx = Math.cos(a) * 0.315;
    const bz = Math.sin(a) * 0.315;

    const bloom = new THREE.Group();
    bloom.position.set(bx, 0.085 + (isFront ? 0.015 : 0), bz);
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.72, 10, 8), i % 3 === 0 ? marGoldB : marGoldA);
    core.castShadow = true;
    bloom.add(core);
    for (let p = 0; p < 6; p++) {
      const pa = (p / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 8, 6), p % 2 === 0 ? marGoldB : marGoldA);
      pet.position.set(Math.cos(pa) * r * 0.58, 0.008, Math.sin(pa) * r * 0.58);
      bloom.add(pet);
    }
    group.add(bloom);

    // Little green accent leaf tucked between blossoms
    const la = a + Math.PI / bloomCount;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), leafMat);
    leaf.scale.set(1.5, 0.25, 0.75);
    leaf.position.set(Math.cos(la) * 0.32, 0.055, Math.sin(la) * 0.32);
    leaf.rotation.y = -la;
    group.add(leaf);
  }

  // Festive fluttering magenta & turquoise fiesta silk ribbons at back-right
  const ribbons = [];
  for (const [idx, col] of [
    [0, magentaMat],
    [1, tealMat],
  ]) {
    const rPivot = new THREE.Group();
    rPivot.position.set(0.24 + idx * 0.04, 0.05, -0.22);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.18, 0.012), col);
    strip.position.y = -0.09;
    rPivot.add(strip);
    group.add(rPivot);
    ribbons.push({ pivot: rPivot, idx });
  }

  const update = (t) => {
    ribbons.forEach((r) => {
      r.pivot.rotation.z = 0.22 + Math.sin(t * 2.8 + r.idx * 1.4) * 0.14;
    });
  };
  return { group, update };
}

// ==================== 7. AMERICAN CANYON — STARLIGHT STARGAZER CAP (星夜探险帽) ====================

export function createStargazerCapMesh() {
  const group = new THREE.Group();
  const plushBump = getPlushFabricBump();
  const nightVelvet = makeMat(0x28305a, { bumpMap: plushBump, bumpScale: 0.008, roughness: 0.76 });
  const indigoBrim = makeMat(0x1f2547, { roughness: 0.68 });
  const terracottaBand = makeMat(0xc85a3a, { roughness: 0.66 });
  const starGold = new THREE.MeshStandardMaterial({
    color: 0xffe478,
    emissive: new THREE.Color(0xffb830),
    emissiveIntensity: 0.55,
    roughness: 0.2,
    metalness: 0.76,
  });

  // Cozy midnight-velvet explorer cap crown with slightly tilted wizard/stargazer peak
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.30, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
    nightVelvet
  );
  crown.scale.set(1.06, 1.02, 1.04);
  crown.position.y = 0.04;
  crown.castShadow = true;
  group.add(crown);

  // Curved soft brim + canyon terracotta hatband
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.04, 28), indigoBrim);
  brim.position.y = 0.045;
  brim.castShadow = true;
  group.add(brim);

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.032, 10, 32), terracottaBand);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.085;
  group.add(band);

  // Glowing golden crescent moon pin on the front crown!
  const moon = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 10, 20, Math.PI * 1.35), starGold);
  moon.position.set(0, 0.19, 0.27);
  moon.rotation.z = 0.55;
  group.add(moon);

  // Orbiting miniature golden stars hovering gently around the stargazer cap!
  const stars = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), starGold);
    st.userData = { a, r: 0.36 + (i % 2) * 0.05, y: 0.22 + (i % 2) * 0.08 };
    group.add(st);
    stars.push(st);
  }

  const update = (t) => {
    stars.forEach((st, idx) => {
      const ang = st.userData.a + t * 0.85;
      st.position.set(
        Math.cos(ang) * st.userData.r,
        st.userData.y + Math.sin(t * 2.6 + idx) * 0.025,
        Math.sin(ang) * st.userData.r
      );
      st.rotation.y = t * 2.4;
    });
  };
  return { group, update };
}
