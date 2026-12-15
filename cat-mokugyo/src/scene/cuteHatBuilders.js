import * as THREE from 'three';

const hatTexCache = new Map();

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

// ==================== PROCEDURAL CRAFT TEXTURES ====================

function getPlushNoiseBump() {
  if (hatTexCache.has('plush_bump')) return hatTexCache.get('plush_bump');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const rand = makeRng(909);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 4500; i++) {
    const v = 104 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * S, rand() * S, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  hatTexCache.set('plush_bump', tex);
  return tex;
}

function getKitsuneMaskTexture() {
  if (hatTexCache.has('kitsune_mask')) return hatTexCache.get('kitsune_mask');
  const W = 512;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Creamy glossy white ceramic base
  const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.5, W * 0.55);
  g.addColorStop(0.0, '#ffffff');
  g.addColorStop(0.75, '#faf5ee');
  g.addColorStop(1.0, '#ede3d6');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Soft vermilion blush airbrush on lower cheeks
  for (const cx of [W * 0.25, W * 0.75]) {
    const bg = ctx.createRadialGradient(cx, H * 0.64, 6, cx, H * 0.64, 64);
    bg.addColorStop(0, 'rgba(222, 76, 56, 0.24)');
    bg.addColorStop(1, 'rgba(222, 76, 56, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - 70, H * 0.64 - 70, 140, 140);
  }

  // Painted vermilion crescent moon on forehead (centered at u = 0.5, y ~ 0.25)
  ctx.save();
  const mc = document.createElement('canvas');
  mc.width = 96;
  mc.height = 96;
  const mctx = mc.getContext('2d');
  mctx.fillStyle = '#cf402c';
  mctx.beginPath();
  mctx.arc(48, 48, 30, 0, Math.PI * 2);
  mctx.fill();
  mctx.globalCompositeOperation = 'destination-out';
  mctx.beginPath();
  mctx.arc(48, 35, 25, 0, Math.PI * 2);
  mctx.fill();
  ctx.drawImage(mc, W * 0.5 - 48, H * 0.21 - 48);
  ctx.restore();

  // Expressive vermilion festival eyebrows & cheerful curved fox eyes!
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(side, 1);

    // Delicate twin eyebrow flame strokes
    ctx.fillStyle = '#cf402c';
    ctx.beginPath();
    ctx.ellipse(54, -68, 16, 6.5, -0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(80, -52, 11, 5, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Vermilion winged eyeliner framing cheerful curved fox eyes
    ctx.strokeStyle = '#cf402c';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(42, -6);
    ctx.quadraticCurveTo(96, -34, 154, -6);
    ctx.stroke();

    // Dark recessed curved fox eye slit
    ctx.strokeStyle = '#241715';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(48, 0);
    ctx.quadraticCurveTo(96, -24, 144, 0);
    ctx.stroke();

    // Swirling vermilion cheek whisker brush strokes
    ctx.strokeStyle = '#cf402c';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(76, 54);
    ctx.bezierCurveTo(116, 42, 152, 54, 166, 38);
    ctx.stroke();

    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(70, 74);
    ctx.bezierCurveTo(106, 78, 134, 96, 156, 84);
    ctx.stroke();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  hatTexCache.set('kitsune_mask', tex);
  return tex;
}

function getStrawberryTexture() {
  if (hatTexCache.has('strawberry_skin')) return hatTexCache.get('strawberry_skin');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Glossy ripe ruby-crimson gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#f24b3a');
  g.addColorStop(0.35, '#df2924');
  g.addColorStop(0.82, '#c0181d');
  g.addColorStop(1.0, '#961218');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Staggered rows of dimpled golden strawberry seeds!
  for (let row = 1; row < 10; row++) {
    const y = (row / 10) * H;
    const cols = 16;
    for (let col = 0; col < cols; col++) {
      const x = ((col + (row % 2) * 0.5) / cols) * W;
      // Tiny dimple shadow
      ctx.fillStyle = 'rgba(108, 10, 14, 0.55)';
      ctx.beginPath();
      ctx.ellipse(x, y + 1.5, 4.4, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Golden seed kernel
      ctx.fillStyle = '#f8d268';
      ctx.beginPath();
      ctx.ellipse(x, y, 2.8, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  hatTexCache.set('strawberry_skin', tex);
  return tex;
}

// ==================== 1. MINI KITSUNE FOX MASK ====================

export function createKitsuneMaskMesh() {
  const group = new THREE.Group();
  const maskTex = getKitsuneMaskTexture();
  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
  });
  const faceMat = new THREE.MeshPhysicalMaterial({
    map: maskTex,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
  });
  const vermilionMat = new THREE.MeshPhysicalMaterial({
    color: 0xcf402c,
    roughness: 0.22,
    clearcoat: 0.85,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xebc258,
    roughness: 0.24,
    metalness: 0.82,
    clearcoat: 0.45,
  });
  const cordMat = makeMat(0xb6282a, { roughness: 0.68 });

  // Curved glazed porcelain half-mask shell (front hemisphere mapped directly with Kitsune face!)
  const shellGeo = new THREE.SphereGeometry(0.32, 32, 24, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.18, Math.PI * 0.62);
  // Rotate so phi center faces +Z!
  shellGeo.rotateY(Math.PI / 2);
  const pos = shellGeo.attributes.position;
  const uvs = shellGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Widen cheeks slightly & taper cute fox snout forward at bottom center!
    const cheek = 1.0 + 0.14 * Math.exp(-Math.pow((y + 0.02) / 0.14, 2));
    const snout = Math.exp(-Math.pow(x / 0.13, 2)) * Math.exp(-Math.pow((y + 0.12) / 0.11, 2)) * 0.095;
    x *= cheek * 1.06;
    z = z * 0.72 + snout;
    // Gently arch bottom rim upward in center like a half-mask
    const bottomArch = Math.max(0, -y - 0.10) * Math.exp(-Math.pow(x / 0.16, 2)) * 0.35;
    y += bottomArch;
    pos.setXYZ(i, x, y, z);

    // Clean planar front UV projection so crescent, eyes, and whiskers sit squarely on front face!
    uvs.setXY(i, THREE.MathUtils.clamp(0.5 + x / 0.64, 0.02, 0.98), THREE.MathUtils.clamp(0.54 + y / 0.58, 0.02, 0.98));
  }
  shellGeo.computeVertexNormals();

  const maskPivot = new THREE.Group();
  maskPivot.position.set(0, 0.24, -0.02);
  group.add(maskPivot);

  const shell = new THREE.Mesh(shellGeo, faceMat);
  shell.castShadow = true;
  maskPivot.add(shell);

  // Cute sculpted plump fox nose muzzle & glossy vermilion nose button!
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), vermilionMat);
  nose.scale.set(1.22, 0.85, 0.88);
  nose.position.set(0, -0.105, 0.305);
  maskPivot.add(nose);

  // Twin Sculpted Pointed Porcelain Fox Ears with Vermilion Ear Tips & Inner Red!
  for (const side of [-1, 1]) {
    const earGrp = new THREE.Group();
    earGrp.position.set(side * 0.175, 0.205, 0.105);
    earGrp.rotation.set(0.14, side * 0.18, -side * 0.26);

    const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.24, 14), ceramicMat);
    earOuter.scale.set(1.0, 1.0, 0.56);
    earOuter.position.y = 0.09;
    earOuter.castShadow = true;
    earGrp.add(earOuter);

    const earTip = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.115, 12), vermilionMat);
    earTip.scale.set(1.02, 1.0, 0.60);
    earTip.position.y = 0.155;
    earGrp.add(earTip);

    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.155, 12), vermilionMat);
    earInner.scale.set(1.0, 1.0, 0.36);
    earInner.position.set(0, 0.075, 0.028);
    earGrp.add(earInner);
    maskPivot.add(earGrp);
  }

  // Side Knotted Crimson-and-Gold Silk Cord + Miniature Brass Bell + Dangling Tassel!
  const charmPivot = new THREE.Group();
  charmPivot.position.set(0.32, -0.02, 0.08);
  maskPivot.add(charmPivot);

  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 16), cordMat);
    loop.scale.set(1.3, 0.72, 0.8);
    loop.position.set(s * 0.045, 0.01, 0.02);
    loop.rotation.z = -s * 0.35;
    charmPivot.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), cordMat);
  knot.position.set(0, 0.005, 0.025);
  charmPivot.add(knot);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 14), goldMat);
  bell.position.set(0.045, -0.072, 0.035);
  bell.castShadow = true;
  const bellBelt = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.007, 6, 16), goldMat);
  bellBelt.rotation.x = Math.PI / 2;
  bellBelt.position.copy(bell.position);
  charmPivot.add(bell, bellBelt);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.125, 12), cordMat);
  tassel.position.set(-0.02, -0.145, 0.032);
  tassel.rotation.z = -0.16;
  tassel.castShadow = true;
  charmPivot.add(tassel);

  const update = (t) => {
    charmPivot.rotation.z = Math.sin(t * 2.4) * 0.09;
    charmPivot.rotation.x = Math.cos(t * 1.9) * 0.05;
  };

  return { group, update };
}

// ==================== 2. PLUSH FROG BERET HAT ====================

export function createFrogBeretMesh() {
  const group = new THREE.Group();
  const bump = getPlushNoiseBump();

  const frogGreenMat = makeMat(0x83ae57, { bumpMap: bump, bumpScale: 0.014, roughness: 0.90 });
  const cuffGreenMat = makeMat(0x6e9846, { bumpMap: bump, bumpScale: 0.012, roughness: 0.92 });
  const whiteFeltMat = makeMat(0xfcf8f0, { bumpMap: bump, bumpScale: 0.010, roughness: 0.90 });
  const blushFeltMat = makeMat(0xf29ca8, { bumpMap: bump, bumpScale: 0.008, roughness: 0.88 });
  const darkInkMat = makeMat(0x3a2a1e, { roughness: 0.65 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x161414, roughness: 0.08, clearcoat: 1.0 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Soft puffy fuzzy matcha-green beret dome + ribbed cuff sitting cleanly on y = 0!
  const beretPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.29, 0.0),
    new THREE.Vector2(0.32, 0.045),
    new THREE.Vector2(0.39, 0.115),
    new THREE.Vector2(0.41, 0.185),
    new THREE.Vector2(0.36, 0.255),
    new THREE.Vector2(0.24, 0.298),
    new THREE.Vector2(0.0, 0.312),
  ];
  const beretGeo = new THREE.LatheGeometry(beretPts, 34);
  const bPos = beretGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    const ang = Math.atan2(z, x);
    // Subtle stitched soft plush beret pleats!
    const pleat = 1 + Math.sin(ang * 8) * 0.018 * Math.min(1, y / 0.18);
    bPos.setXYZ(i, x * pleat * 1.04, y, z * pleat * 0.96);
  }
  beretGeo.computeVertexNormals();
  const beret = new THREE.Mesh(beretGeo, frogGreenMat);
  beret.castShadow = true;
  beret.receiveShadow = true;
  group.add(beret);

  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.036, 10, 32), cuffGreenMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.scale.set(1.04, 0.96, 1.0);
  cuff.position.y = 0.032;
  group.add(cuff);

  // Two Big Goofy Bulging Plush Frog Eyes perched on top!
  for (const side of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(side * 0.175, 0.325, 0.085);
    eyeGrp.rotation.y = side * 0.14;
    eyeGrp.rotation.z = -side * 0.08;

    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 16), frogGreenMat);
    hood.scale.set(1.02, 1.05, 0.96);
    hood.castShadow = true;
    eyeGrp.add(hood);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.102, 18, 14), whiteFeltMat);
    sclera.scale.set(0.98, 1.02, 0.72);
    sclera.position.set(0, 0.005, 0.052);
    eyeGrp.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), pupilMat);
    pupil.scale.set(1.0, 1.0, 0.65);
    pupil.position.set(side * 0.008, 0.005, 0.112);
    eyeGrp.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), glintMat);
    glint.position.set(side * 0.008 - 0.014, 0.022, 0.136);
    eyeGrp.add(glint);
    group.add(eyeGrp);
  }

  // Rosy oval felt cheek blushes & tiny stitched smiling frog mouth on front cuff!
  for (const side of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), blushFeltMat);
    blush.scale.set(1.22, 0.72, 0.25);
    blush.position.set(side * 0.205, 0.095, 0.325);
    blush.rotation.y = side * 0.45;
    group.add(blush);
  }

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 8, 18, Math.PI * 0.72), darkInkMat);
  smile.position.set(0, 0.135, 0.365);
  smile.rotation.z = Math.PI + 0.44;
  group.add(smile);

  // Cute Translucent Glassy Raindrop Bead Charm dangling off the right rim!
  const dropPivot = new THREE.Group();
  dropPivot.position.set(0.325, 0.155, 0.22);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), makeMat(0xdcdde2, { roughness: 0.22, metalness: 0.85 }));
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6fbff,
    roughness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82,
  });
  const dropTop = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.056, 12), dropMat);
  dropTop.position.y = -0.052;
  const dropBot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), dropMat);
  dropBot.position.y = -0.076;
  dropPivot.add(pin, dropTop, dropBot);
  group.add(dropPivot);

  const update = (t) => {
    dropPivot.rotation.z = Math.sin(t * 2.8) * 0.14;
    dropPivot.rotation.x = Math.cos(t * 2.1) * 0.08;
  };

  return { group, update };
}

// ==================== 3. STRAWBERRY DAIFUKU MOCHI ====================

export function createStrawberryDaifukuMesh() {
  const group = new THREE.Group();
  const bump = getPlushNoiseBump();

  const mochiMat = makeMat(0xfaf5ec, { bumpMap: bump, bumpScale: 0.008, roughness: 0.90 });
  const creamMat = makeMat(0xfffcf6, { roughness: 0.62 });
  const ankoMat = new THREE.MeshPhysicalMaterial({ color: 0x4b1822, roughness: 0.20, clearcoat: 0.88 });
  const berryMat = new THREE.MeshPhysicalMaterial({
    map: getStrawberryTexture(),
    roughness: 0.16,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
  });
  const leafMat = new THREE.MeshPhysicalMaterial({ color: 0x4f993e, roughness: 0.36, clearcoat: 0.42 });

  // Pillowy powdered snowy-white mochi rice cake sculpted with a cute V-cleft opening on top-front!
  const mochiGeo = new THREE.SphereGeometry(0.36, 36, 26);
  const mPos = mochiGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    let x = mPos.getX(i);
    let y = mPos.getY(i);
    let z = mPos.getZ(i);

    // Squish gently into a plump flat-bottomed mochi bun
    x *= 1.12;
    z *= 1.04;
    y = y < 0 ? y * 0.64 : y * 0.92;

    // Carve an inviting V-shaped cleft across the upper-front center so the strawberry & cream nestle inside!
    const cleftWidth = Math.exp(-Math.pow(x / 0.18, 2));
    const frontMask = Math.max(0, (z + 0.14) / 0.50);
    if (y > -0.02) {
      const dip = cleftWidth * frontMask * 0.22;
      y -= dip;
      z -= dip * 0.28;
    }
    mPos.setXYZ(i, x, y + 0.225, z);
  }
  mochiGeo.computeVertexNormals();
  const mochi = new THREE.Mesh(mochiGeo, mochiMat);
  mochi.castShadow = true;
  mochi.receiveShadow = true;
  group.add(mochi);

  // Glimpse of glossy dark-burgundy Anko red bean paste nestled deep in the front cleft!
  for (let i = 0; i < 6; i++) {
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), ankoMat);
    bean.position.set(-0.075 + i * 0.03, 0.25 + (i % 2) * 0.025, 0.225 - Math.abs(i - 2.5) * 0.015);
    group.add(bean);
  }

  // Fluffy piped whipped cream dollops peeking around the base of the strawberry!
  for (let i = 0; i < 5; i++) {
    const a = -0.75 + (i / 4) * 1.5;
    const dollop = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), creamMat);
    dollop.scale.set(1.15, 0.78, 1.05);
    dollop.position.set(Math.sin(a) * 0.14, 0.34, Math.cos(a) * 0.16 + 0.06);
    group.add(dollop);
  }

  // Juicy Glossy Red Ripe Strawberry peeking proudly out of the top cleft!
  const berryPivot = new THREE.Group();
  berryPivot.position.set(0, 0.36, 0.02);
  berryPivot.rotation.set(0.16, 0, -0.14);
  group.add(berryPivot);

  // Strictly bottom-to-top LatheGeometry for plump tapered strawberry silhouette!
  const berryPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.185, 0.09),
    new THREE.Vector2(0.175, 0.17),
    new THREE.Vector2(0.135, 0.24),
    new THREE.Vector2(0.072, 0.29),
    new THREE.Vector2(0.0, 0.305),
  ];
  const berry = new THREE.Mesh(new THREE.LatheGeometry(berryPts, 28), berryMat);
  berry.castShadow = true;
  berryPivot.add(berry);

  // Perky 6-leaf fresh emerald strawberry calyx crown & tiny stem!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), leafMat);
    leaf.scale.set(1.65, 0.20, 0.62);
    leaf.position.set(Math.cos(a) * 0.068, 0.295, Math.sin(a) * 0.068);
    leaf.rotation.y = -a;
    leaf.rotation.z = 0.38;
    leaf.castShadow = true;
    berryPivot.add(leaf);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.075, 8), leafMat);
  stem.position.set(0, 0.335, 0);
  stem.rotation.z = -0.18;
  berryPivot.add(stem);

  const update = (t) => {
    const s = 1 + Math.sin(t * 2.2) * 0.022;
    group.scale.set(s, 1 / s, s);
  };

  return { group, update };
}

// ==================== 4. ONSEN BABY DUCKLING PAL ====================

export function createOnsenDucklingMesh() {
  const group = new THREE.Group();
  const bump = getPlushNoiseBump();

  const towelMat = makeMat(0xf7f2e8, { bumpMap: bump, bumpScale: 0.018, roughness: 0.94 });
  const towelFoldMat = makeMat(0xeae2d2, { bumpMap: bump, bumpScale: 0.016, roughness: 0.94 });
  const duckYellowMat = makeMat(0xfbe076, { bumpMap: bump, bumpScale: 0.012, roughness: 0.88 });
  const billMat = makeMat(0xf0862e, { roughness: 0.42 });
  const blushMat = makeMat(0xf59ba4, { roughness: 0.86, transparent: true, opacity: 0.72 });
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x181414, roughness: 0.08, clearcoat: 1.0 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // 1. Neatly Folded Fluffy Cream-White Japanese Onsen Bath Towel Pad resting on y = 0!
  const towelGrp = new THREE.Group();
  const makeFoldLayer = (y, w, h, d, mat) => {
    const geo = new THREE.BoxGeometry(w, h, d, 10, 4, 10);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const py = p.getY(i);
      const z = p.getZ(i);
      const edge = Math.min(1, Math.max(Math.abs(x) / (w * 0.5), Math.abs(z) / (d * 0.5)));
      const soft = 1 - Math.pow(edge, 3) * 0.25;
      p.setXYZ(i, x * (1 - Math.pow(Math.abs(py) / (h * 0.5), 2) * 0.06), py * soft, z * (1 - Math.pow(Math.abs(py) / (h * 0.5), 2) * 0.06));
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  towelGrp.add(makeFoldLayer(0.036, 0.56, 0.062, 0.48, towelFoldMat));
  towelGrp.add(makeFoldLayer(0.086, 0.54, 0.056, 0.46, towelMat));
  // Soft rounded towel fold spine on left side
  const foldSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.45, 14), towelMat);
  foldSpine.rotation.x = Math.PI / 2;
  foldSpine.position.set(-0.265, 0.062, 0);
  towelGrp.add(foldSpine);
  group.add(towelGrp);

  // 2. Irresistibly Chubby Butter-Yellow Plush Baby Duckling sitting cozily on the towel!
  const duckPivot = new THREE.Group();
  duckPivot.position.set(0, 0.115, 0);
  group.add(duckPivot);

  const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 18), duckYellowMat);
  dBody.scale.set(1.06, 0.84, 1.12);
  dBody.position.set(0, 0.155, -0.01);
  dBody.castShadow = true;
  duckPivot.add(dBody);

  // Cute perky upturned tail nub
  const dTail = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.13, 12), duckYellowMat);
  dTail.position.set(0, 0.20, -0.22);
  dTail.rotation.x = -0.82;
  duckPivot.add(dTail);

  // Stubby fluffy side wings
  const wingPivots = [];
  for (const side of [-1, 1]) {
    const wp = new THREE.Group();
    wp.position.set(side * 0.195, 0.185, 0.0);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), duckYellowMat);
    wing.scale.set(1.22, 0.58, 0.82);
    wing.position.set(side * 0.048, -0.01, 0);
    wing.rotation.z = -side * 0.36;
    wing.castShadow = true;
    wp.add(wing);
    duckPivot.add(wp);
    wingPivots.push(wp);
  }

  // Chubby round duckling head + double curled feather tuft + glossy button eyes + tangerine bill!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.39, 0.025);
  duckPivot.add(headPivot);

  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.185, 24, 18), duckYellowMat);
  dHead.scale.set(1.06, 0.96, 1.0);
  dHead.castShadow = true;
  headPivot.add(dHead);

  // Cute double curled yellow feather tuft on crown
  const tuft1 = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.095, 10), duckYellowMat);
  tuft1.position.set(-0.01, 0.205, -0.01);
  tuft1.rotation.z = 0.28;
  const tuft2 = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.072, 10), duckYellowMat);
  tuft2.position.set(0.028, 0.192, -0.005);
  tuft2.rotation.z = -0.35;
  headPivot.add(tuft1, tuft2);

  // Glossy black button eyes with white catchlights + rosy pink cheek blushes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), eyeMat);
    eye.position.set(side * 0.082, 0.018, 0.162);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), glintMat);
    glint.position.set(side * 0.082 - 0.009, 0.029, 0.184);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), blushMat);
    blush.scale.set(1.2, 0.72, 0.28);
    blush.position.set(side * 0.125, -0.022, 0.132);
    blush.rotation.y = side * 0.55;
    headPivot.add(eye, glint, blush);
  }

  // Plump two-lip tangerine-orange duck bill!
  const upperBill = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), billMat);
  upperBill.scale.set(1.32, 0.52, 0.96);
  upperBill.position.set(0, -0.008, 0.185);
  const lowerBill = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 10), billMat);
  lowerBill.scale.set(1.22, 0.42, 0.88);
  lowerBill.position.set(0, -0.036, 0.175);
  headPivot.add(upperBill, lowerBill);

  const update = (t) => {
    headPivot.rotation.z = Math.sin(t * 2.2) * 0.075;
    headPivot.rotation.x = Math.sin(t * 3.4) * 0.04;
    wingPivots[0].rotation.z = Math.sin(t * 4.5) * 0.10;
    wingPivots[1].rotation.z = -Math.sin(t * 4.5) * 0.10;
  };

  return { group, update };
}

// ==================== 5. SHRINE TORII GATE CROWN HEADBAND ====================

export function createToriiCrownMesh() {
  const group = new THREE.Group();
  const bump = getPlushNoiseBump();

  const velvetRedMat = makeMat(0x8e1e26, { bumpMap: bump, bumpScale: 0.010, roughness: 0.86 });
  const vermilionMat = new THREE.MeshPhysicalMaterial({ color: 0xd63c28, roughness: 0.34, clearcoat: 0.48 });
  const blackLacquerMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1718, roughness: 0.18, clearcoat: 0.88 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xebc258, roughness: 0.26, metalness: 0.82, clearcoat: 0.40 });
  const ropeMat = makeMat(0xdfc794, { bumpMap: bump, bumpScale: 0.018, roughness: 0.88 });
  const shideMat = makeMat(0xfdfaf4, { roughness: 0.72, side: THREE.DoubleSide });

  // 1. Velvet Crimson-and-Gold Arch Headband resting cleanly on y = 0!
  const bandRadius = 0.295;
  const band = new THREE.Mesh(new THREE.TorusGeometry(bandRadius, 0.032, 12, 30, Math.PI), velvetRedMat);
  band.scale.set(1.0, 0.92, 1.55);
  band.position.y = 0.02;
  band.castShadow = true;
  group.add(band);

  // Gold piping trim along front & back edges of the velvet headband
  for (const zOff of [-0.044, 0.044]) {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(bandRadius, 0.009, 8, 28, Math.PI), goldMat);
    trim.scale.set(1.0, 0.92, 1.0);
    trim.position.set(0, 0.02, zOff);
    group.add(trim);
  }

  // 2. Chubby Miniature Kyoto Vermilion Torii Shrine Gate perched atop the headband!
  const gateGrp = new THREE.Group();
  gateGrp.position.y = 0.255;
  group.add(gateGrp);

  // Twin slightly inward-leaning vermilion pillars with glossy black lacquer boots (nemaki)
  for (const side of [-1, 1]) {
    const pillarGrp = new THREE.Group();
    pillarGrp.position.set(side * 0.205, 0, 0);
    pillarGrp.rotation.z = side * 0.07;

    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.085, 14), blackLacquerMat);
    boot.position.y = 0.025;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.27, 14), vermilionMat);
    shaft.position.y = 0.19;
    shaft.castShadow = true;
    const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.040, 0.028, 14), vermilionMat);
    capRing.position.y = 0.31;
    pillarGrp.add(boot, shaft, capRing);
    gateGrp.add(pillarGrp);
  }

  // Lower crossbeam (nuki)
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.044, 0.048), vermilionMat);
  nuki.position.y = 0.225;
  nuki.castShadow = true;
  gateGrp.add(nuki);

  // Gently upturned curved upper lintel (shimaki + glossy black-lacquered kasagi cap!)
  const makeCurvedBeam = (w, h, d, lift, mat, yPos) => {
    const geo = new THREE.BoxGeometry(w, h, d, 18, 2, 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const u = Math.abs(x) / (w * 0.5);
      p.setY(i, p.getY(i) + Math.pow(u, 2.2) * lift);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.y = yPos;
    m.castShadow = true;
    return m;
  };
  gateGrp.add(makeCurvedBeam(0.64, 0.052, 0.068, 0.048, vermilionMat, 0.345));
  gateGrp.add(makeCurvedBeam(0.69, 0.044, 0.086, 0.062, blackLacquerMat, 0.388));

  // Brushed-gold miniature shrine center plaque (gakuzuka)
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.125, 0.032), goldMat);
  plaqueFrame.position.set(0, 0.292, 0.022);
  gateGrp.add(plaqueFrame);

  // 3. Braided Cream-Gold Shimenawa Sacred Rope + 3 White Zig-Zag Shide Paper Charms + Center Brass Bell!
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.255, 0.032),
    new THREE.Vector3(-0.11, 0.175, 0.048),
    new THREE.Vector3(0.0, 0.145, 0.054),
    new THREE.Vector3(0.11, 0.175, 0.048),
    new THREE.Vector3(0.22, 0.255, 0.032),
  ]);
  const ropeGeo = new THREE.TubeGeometry(ropeCurve, 26, 0.024, 10, false);
  // Taper rope ends gently & swell center like a real sacred shimenawa!
  const rPos = ropeGeo.attributes.position;
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const center = ropeCurve.getPointAt(t);
    const thick = 0.55 + Math.sin(t * Math.PI) * 0.72;
    for (let j = 0; j <= 10; j++) {
      const idx = i * 11 + j;
      rPos.setXYZ(
        idx,
        center.x + (rPos.getX(idx) - center.x) * thick,
        center.y + (rPos.getY(idx) - center.y) * thick,
        center.z + (rPos.getZ(idx) - center.z) * thick
      );
    }
  }
  ropeGeo.computeVertexNormals();
  const rope = new THREE.Mesh(ropeGeo, ropeMat);
  rope.castShadow = true;
  gateGrp.add(rope);

  // 3 Crisp White Folded Zig-Zag Shide Paper Lightning Charms!
  const shidePivots = [];
  [-0.12, 0.0, 0.12].forEach((sx, idx) => {
    const sp = new THREE.Group();
    sp.position.set(sx, idx === 1 ? 0.13 : 0.175, 0.056);
    for (let k = 0; k < 3; k++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.052, 0.006), shideMat);
      seg.position.set((k % 2 === 0 ? -1 : 1) * 0.012, -0.028 - k * 0.042, k * 0.004);
      seg.rotation.z = (k % 2 === 0 ? 1 : -1) * 0.36;
      sp.add(seg);
    }
    gateGrp.add(sp);
    shidePivots.push(sp);
  });

  // Gleaming Miniature Brass Temple Bell hanging right in the center arch!
  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, 0.135, 0.068);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 14), goldMat);
  bell.position.y = -0.042;
  bell.castShadow = true;
  const bellRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.007, 6, 16), goldMat);
  bellRing.rotation.x = Math.PI / 2;
  bellRing.position.y = -0.042;
  bellPivot.add(bell, bellRing);
  gateGrp.add(bellPivot);

  const update = (t) => {
    bellPivot.rotation.z = Math.sin(t * 2.5) * 0.12;
    shidePivots.forEach((sp, i) => {
      sp.rotation.z = Math.sin(t * 2.1 + i * 0.9) * 0.09;
      sp.rotation.x = Math.cos(t * 1.7 + i) * 0.06;
    });
  };

  return { group, update };
}
