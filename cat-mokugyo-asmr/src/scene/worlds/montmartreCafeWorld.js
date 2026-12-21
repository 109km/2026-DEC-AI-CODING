import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getParisCobbleTexture,
  getHaussmannFacadeTexture,
  buildGroundDisk,
  addSoftClouds,
  addFloatingMotes,
} from './worldHelpers.js';
import { buildVolumetricSunbeams } from './worldDetailBuilders.js';

// ==================== CACHED PROCEDURAL PBR TEXTURES (ZERO EXTERNAL BINARIES!) ====================

let terraceTileTexCache = null;
function getParisTerraceTileTexture() {
  if (terraceTileTexCache) return terraceTileTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm cream Parisian travertine limestone base
  ctx.fillStyle = '#e7dbc6';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle large diamond limestone paving with soft slate inlays (large scale -> ZERO moiré!)
  const tile = 64;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? '#ece1ce' : '#dfd1b8';
      ctx.fillRect(x, y, tile, tile);
      ctx.strokeStyle = 'rgba(128, 112, 96, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);

      // Tiny classic Parisian dark-slate corner cabochon diamond
      ctx.fillStyle = '#4e525c';
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 6, y);
      ctx.lineTo(x, y + 6);
      ctx.lineTo(x - 6, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Subtle warm stone speckles
  for (let i = 0; i < 900; i++) {
    const gx = (i * 157) % 512;
    const gy = (i * 97) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.16)' : 'rgba(108,92,78,0.10)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.3);
  tex.anisotropy = 4;
  terraceTileTexCache = tex;
  return tex;
}

let bistroMatTexCache = null;
function getParisianBistroMatTexture() {
  if (bistroMatTexCache) return bistroMatTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Woven warm linen-cream Parisian café runner rug with burgundy & antique-gold Art Nouveau border
  ctx.fillStyle = '#f5ead6';
  ctx.fillRect(0, 0, 512, 384);

  for (let y = 0; y < 384; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(182, 154, 122, 0.12)' : 'rgba(255, 252, 244, 0.14)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Deep burgundy double frame
  ctx.strokeStyle = '#8e2335';
  ctx.lineWidth = 18;
  ctx.strokeRect(18, 18, 476, 348);

  // Antique gold inner filigree line + corner flourishes
  ctx.strokeStyle = '#c89b44';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 440, 312);

  for (const [cx, cy] of [[52, 52], [460, 52], [52, 332], [460, 332]]) {
    ctx.fillStyle = '#8e2335';
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5be68';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle central medallion wreath
  ctx.strokeStyle = 'rgba(142, 35, 53, 0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(256, 192, 132, 92, 0, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  bistroMatTexCache = tex;
  return tex;
}

let cafeSignTexCache = null;
function getCafeSignTexture() {
  if (cafeSignTexCache) return cafeSignTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');

  // Deep Parisian bistro burgundy enamel plaque with gilded Art Nouveau border
  ctx.fillStyle = '#6c1b29';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#e6c068';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 168);
  ctx.strokeStyle = '#f5dea0';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 464, 144);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 40px Georgia, "Times New Roman", serif';
  ctx.fillText('CAFÉ DES CHATS', 256, 82);
  ctx.fillStyle = '#f0ca72';
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillText('— Montmartre · Paris —', 256, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cafeSignTexCache = tex;
  return tex;
}

let eiffelLatticeTexCache = null;
function getEiffelLatticeTexture() {
  if (eiffelLatticeTexCache) return eiffelLatticeTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  // Authentic wrought-iron bronze Eiffel Tower cross-lattice X-truss grid (alpha cutout!)
  ctx.strokeStyle = '#685549';
  ctx.lineWidth = 16;
  ctx.strokeRect(10, 6, 236, 500);

  ctx.lineWidth = 10;
  const rows = 8;
  const rh = 500 / rows;
  for (let r = 0; r < rows; r++) {
    const y0 = 6 + r * rh;
    const y1 = y0 + rh;
    ctx.beginPath();
    ctx.moveTo(10, y0);
    ctx.lineTo(246, y0);
    ctx.moveTo(10, y0);
    ctx.lineTo(246, y1);
    ctx.moveTo(246, y0);
    ctx.lineTo(10, y1);
    ctx.stroke();
  }
  // Subtle golden highlight glint along iron girders
  ctx.strokeStyle = 'rgba(240, 200, 145, 0.35)';
  ctx.lineWidth = 3;
  for (let r = 0; r < rows; r++) {
    const y0 = 6 + r * rh;
    ctx.beginPath();
    ctx.moveTo(14, y0 + 2);
    ctx.lineTo(242, y0 + 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  eiffelLatticeTexCache = tex;
  return tex;
}

let geraniumTexCache = null;
function getGeraniumPlanterTexture() {
  if (geraniumTexCache) return geraniumTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 192);

  // Lush painterly deep-green scalloped geranium foliage clusters (zero solid spheres!)
  const greens = ['#2e5b38', '#3c7042', '#4c824c', '#264a2e'];
  for (let i = 0; i < 65; i++) {
    const x = 36 + ((i * 53) % 184);
    const y = 66 + ((i * 37) % 106);
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 10), 12 + (i % 8), (i % 5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bright Parisian crimson, coral & blush geranium flower umbels!
  const bloomCols = ['#d92c44', '#ee4a5c', '#ff7b89', '#ffd4d8'];
  [
    [66, 78], [108, 62], [154, 68], [194, 84],
    [88, 108], [134, 96], [176, 112],
  ].forEach(([bx, by], idx) => {
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2 + idx;
      const r = 6 + (p % 3) * 5;
      ctx.fillStyle = bloomCols[(p + idx) % bloomCols.length];
      ctx.beginPath();
      ctx.arc(bx + Math.cos(a) * r, by + Math.sin(a) * r, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  geraniumTexCache = tex;
  return tex;
}

let parisSkylineTexCache = null;
function getParisSkylineHorizonTexture() {
  if (parisSkylineTexCache) return parisSkylineTexCache;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 256);

  // Soft golden-rose atmospheric Paris haze band near the lower horizon (transparent top -> seamless sky blend!)
  const mist = ctx.createLinearGradient(0, 48, 0, 256);
  mist.addColorStop(0.0, 'rgba(232, 212, 206, 0.0)');
  mist.addColorStop(0.45, 'rgba(220, 202, 204, 0.42)');
  mist.addColorStop(1.0, 'rgba(182, 174, 192, 0.88)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 48, 1024, 208);

  // Far distant slate-lavender Haussmann rooftop silhouettes with gentle mansard slopes & chimney clusters
  ctx.fillStyle = 'rgba(128, 136, 162, 0.72)';
  let x = 0;
  let idx = 0;
  while (x < 1024) {
    const w = 34 + ((idx * 29) % 44);
    const h = 44 + ((idx * 37) % 52);
    const topY = 256 - h;
    // Building block + slightly tapered zinc mansard cap
    ctx.fillRect(x, topY + 14, w, h);
    ctx.beginPath();
    ctx.moveTo(x, topY + 14);
    ctx.lineTo(x + 5, topY);
    ctx.lineTo(x + w - 5, topY);
    ctx.lineTo(x + w, topY + 14);
    ctx.closePath();
    ctx.fill();
    // Little Parisian chimney stacks
    if (idx % 2 === 0) {
      ctx.fillRect(x + 8, topY - 10, 6, 11);
      ctx.fillRect(x + w - 15, topY - 8, 5, 9);
    }
    // Occasional distant dome silhouette
    if (idx % 7 === 3) {
      ctx.beginPath();
      ctx.arc(x + w * 0.5, topY + 2, 16, Math.PI, 0);
      ctx.fill();
    }
    x += w + 3;
    idx++;
  }

  // Closer warm slate-blue & dusty-sandstone mid-distance Paris rooftops + tree-lined avenue silhouettes
  ctx.fillStyle = 'rgba(102, 112, 138, 0.84)';
  x = 0;
  idx = 0;
  while (x < 1024) {
    const w = 42 + ((idx * 41) % 54);
    const h = 28 + ((idx * 23) % 34);
    const topY = 256 - h;
    ctx.fillRect(x, topY + 10, w, h);
    ctx.beginPath();
    ctx.moveTo(x, topY + 10);
    ctx.lineTo(x + 6, topY);
    ctx.lineTo(x + w - 6, topY);
    ctx.lineTo(x + w, topY + 10);
    ctx.closePath();
    ctx.fill();
    x += w + 5;
    idx++;
  }

  // Soft bottom ground mist transition
  const bot = ctx.createLinearGradient(0, 210, 0, 256);
  bot.addColorStop(0.0, 'rgba(190, 178, 174, 0.0)');
  bot.addColorStop(1.0, 'rgba(196, 182, 172, 0.65)');
  ctx.fillStyle = bot;
  ctx.fillRect(0, 210, 1024, 46);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  parisSkylineTexCache = tex;
  return tex;
}

let sunHaloTexCache = null;
function getParisSunHaloTexture() {
  if (sunHaloTexCache) return sunHaloTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(255, 240, 198, 0.52)');
  g.addColorStop(0.42, 'rgba(255, 206, 152, 0.22)');
  g.addColorStop(1.0, 'rgba(255, 190, 150, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  sunHaloTexCache = tex;
  return tex;
}

// ==================== HIGH-CRAFT PARISIAN ARCHITECTURE & CAFÉ PROPS ====================

/** Ornate Black Parisian Wrought-Iron Balcony Railing with Scrollwork Rings & Brass Finials! */
function buildOrnateParisRailing(len, ironMat, brassMat, isZ = false) {
  const rg = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.075 : len, 0.055, isZ ? len : 0.075), ironMat);
  top.position.y = 0.78;
  rg.add(top);
  const mid = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.045 : len, 0.032, isZ ? len : 0.045), ironMat);
  mid.position.y = 0.64;
  rg.add(mid);
  const bot = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.065 : len, 0.05, isZ ? len : 0.065), ironMat);
  bot.position.y = 0.14;
  rg.add(bot);

  const count = Math.max(5, Math.floor(len / 0.44));
  for (let i = 0; i <= count; i++) {
    const p = -len / 2 + (i / count) * len;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 6), ironMat);
    bar.position.set(isZ ? 0 : p, 0.46, isZ ? p : 0);
    rg.add(bar);

    // Classic Parisian wrought-iron filigree O-ring scrolls along the upper frieze & center!
    if (i < count) {
      const midP = p + (len / count) * 0.5;
      const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 6, 14), ironMat);
      if (isZ) ringTop.rotation.y = Math.PI / 2;
      ringTop.position.set(isZ ? 0 : midP, 0.71, isZ ? midP : 0);
      rg.add(ringTop);

      if (i % 2 === 0) {
        const med = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 6, 16), ironMat);
        if (isZ) med.rotation.y = Math.PI / 2;
        med.position.set(isZ ? 0 : midP, 0.39, isZ ? midP : 0);
        rg.add(med);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), brassMat);
        dot.position.set(isZ ? 0 : midP, 0.39, isZ ? midP : 0);
        rg.add(dot);
      }
    }
  }
  // End brass finials
  for (const endP of [-len / 2, len / 2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.84, 8), ironMat);
    post.position.set(isZ ? 0 : endP, 0.42, isZ ? endP : 0);
    rg.add(post);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), brassMat);
    fin.position.set(isZ ? 0 : endP, 0.88, isZ ? endP : 0);
    rg.add(fin);
  }
  return rg;
}

/** Sculpted Terracotta Parisian Window-Box Planter overflowing with painterly red & pink Geraniums! */
function buildGeraniumPlanterBox() {
  const grp = new THREE.Group();
  const potMat = makeMat(0xb55d42, { roughness: 0.78 });
  const rimMat = makeMat(0xc46b4e, { roughness: 0.74 });
  const flowerMat = new THREE.MeshStandardMaterial({
    map: getGeraniumPlanterTexture(),
    transparent: true,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.76,
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.36, 0.38), potMat);
  box.position.y = 0.18;
  box.castShadow = true;
  grp.add(box);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.44), rimMat);
  rim.position.y = 0.38;
  grp.add(rim);

  // Layered crossed painterly geranium bloom sprays (lush & airy — zero solid green spheres!)
  [
    [0, 0.62, 0.05, 0],
    [0, 0.60, -0.05, 0.25],
    [-0.18, 0.56, 0.0, -0.35],
    [0.18, 0.56, 0.0, 0.35],
  ].forEach(([fx, fy, fz, ry]) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.74), flowerMat);
    card.position.set(fx, fy, fz);
    card.rotation.y = ry;
    grp.add(card);
  });
  return grp;
}

/** Detailed Parisian Marble Bistro Table + Bentwood Chair + Croissant / Espresso / Sketchbook & Fountain Pen! */
function buildParisBistroCorner({ side = -1 } = {}) {
  const grp = new THREE.Group();
  const ironMat = makeMat(0x232830, { roughness: 0.40, metalness: 0.74 });
  const brassMat = makeMat(0xdfb254, { roughness: 0.28, metalness: 0.78 });
  const marbleMat = makeMat(0xf8f4ec, { roughness: 0.22, metalness: 0.06 });
  const porcelainMat = makeMat(0xffffff, { roughness: 0.18 });
  const coffeeMat = makeMat(0x3a2016, { roughness: 0.35 });
  const croissantMat = makeMat(0xd99242, { roughness: 0.66 });
  const rattanMat = makeMat(0xc89a64, { roughness: 0.74 });
  const burgundyMat = makeMat(0x8c2335, { roughness: 0.64 });

  // 1. Classic cast-iron pedestal bistro table with gleaming marble top & brass gallery rim!
  const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 0.12, 12), ironMat);
  baseFoot.position.y = 0.06;
  grp.add(baseFoot);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.78, 10), ironMat);
  stem.position.y = 0.45;
  grp.add(stem);
  const marbleTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 24), marbleMat);
  marbleTop.position.y = 0.86;
  marbleTop.castShadow = true;
  marbleTop.receiveShadow = true;
  grp.add(marbleTop);
  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.022, 8, 28), brassMat);
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.865;
  grp.add(brassRim);

  if (side < 0) {
    // LEFT TABLE: Flaky Golden Croissant on Saucer + Steaming Espresso Cup + Open Sketchbook & Fountain Pen!
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.022, 16), porcelainMat);
    plate.position.set(0.16, 0.90, 0.12);
    grp.add(plate);
    // Crescent flaky croissant
    const cr = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.042, 8, 14, Math.PI * 1.15), croissantMat);
    cr.rotation.x = Math.PI / 2;
    cr.rotation.z = 0.4;
    cr.position.set(0.16, 0.94, 0.12);
    grp.add(cr);

    // Espresso saucer & cup
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.018, 14), porcelainMat);
    saucer.position.set(-0.20, 0.895, 0.16);
    grp.add(saucer);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.095, 14), porcelainMat);
    cup.position.set(-0.20, 0.945, 0.16);
    grp.add(cup);
    const espresso = new THREE.Mesh(new THREE.CircleGeometry(0.056, 12), coffeeMat);
    espresso.rotation.x = -Math.PI / 2;
    espresso.position.set(-0.20, 0.994, 0.16);
    grp.add(espresso);

    // Open cream Parisian sketchbook + dark fountain pen resting across page!
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.018, 0.24), burgundyMat);
    cover.position.set(-0.06, 0.895, -0.18);
    cover.rotation.y = 0.22;
    grp.add(cover);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.022, 0.21), makeMat(0xfff9ec, { roughness: 0.85 }));
    pages.position.set(-0.06, 0.904, -0.18);
    pages.rotation.y = 0.22;
    grp.add(pages);
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.24, 6), ironMat);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = -0.5;
    pen.position.set(-0.04, 0.922, -0.16);
    grp.add(pen);
  } else {
    // RIGHT TABLE: Crystal Bud Vase with Parisian Red Rose + Brass Café Table Lamp + Macaron Stand!
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.20, 12), makeMat(0xe8f3f8, { roughness: 0.14 }));
    vase.position.set(-0.14, 0.98, -0.06);
    grp.add(vase);
    const stemR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), makeMat(0x2f6b3a));
    stemR.position.set(-0.14, 1.12, -0.06);
    grp.add(stemR);
    const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.058, 1), makeMat(0xd4223a, { roughness: 0.55 }));
    rose.position.set(-0.14, 1.24, -0.06);
    grp.add(rose);

    // Warm miniature brass café table lamp
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.05, 12), brassMat);
    lBase.position.set(0.18, 0.91, -0.10);
    grp.add(lBase);
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.26, 8), brassMat);
    lPost.position.set(0.18, 1.05, -0.10);
    grp.add(lPost);
    const lShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.16, 0.16, 14),
      makeEmissiveMat(0xfff4d4, 0xffc864, 0.72, 0.45)
    );
    lShade.position.set(0.18, 1.22, -0.10);
    grp.add(lShade);

    // Pastel Parisian macarons on tiny porcelain stand
    const mStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.03, 14), porcelainMat);
    mStand.position.set(0.04, 0.90, 0.18);
    grp.add(mStand);
    [[0.0, 0.935, 0.18, 0xf5a8b8], [0.09, 0.935, 0.20, 0xa8d8b0], [0.04, 0.975, 0.19, 0xf8dc88]].forEach(([mx, my, mz, col]) => {
      const mac = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.034, 12), makeMat(col, { roughness: 0.55 }));
      mac.position.set(mx, my, mz);
      grp.add(mac);
    });
  }

  // 2. Classic Parisian Bentwood Rattan Bistro Chair angled cleanly into the hero terrace frame!
  const chair = new THREE.Group();
  chair.position.set(side * 0.36, 0, -0.58);
  chair.rotation.y = side * -0.42;
  for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.52, 6), ironMat);
    leg.position.set(lx, 0.26, lz);
    chair.add(leg);
  }
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 16), rattanMat);
  seat.position.y = 0.52;
  chair.add(seat);
  const backLoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 20, Math.PI), ironMat);
  backLoop.position.set(0, 0.86, -0.22);
  chair.add(backLoop);
  for (const sx of [-0.24, 0.24]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), ironMat);
    strut.position.set(sx, 0.68, -0.22);
    chair.add(strut);
  }
  grp.add(chair);

  return grp;
}

/** Classic Parisian Wrought-Iron Wall Sconce Streetlamp ("Lanterne de Paris") */
function buildParisStreetLamp(ironMat, brassMat) {
  const grp = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.095, 2.75, 10), ironMat);
  post.position.y = 1.38;
  grp.add(post);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 10), ironMat);
  collar.position.y = 0.26;
  grp.add(collar);
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 0.16, 6), ironMat);
  lanternBase.position.y = 2.82;
  grp.add(lanternBase);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.42, 6),
    makeEmissiveMat(0xfff6d4, 0xffca64, 1.15, 0.25)
  );
  glass.position.y = 3.08;
  grp.add(glass);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 6), ironMat);
  cap.position.y = 3.40;
  grp.add(cap);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), brassMat);
  tip.position.y = 3.56;
  grp.add(tip);
  return grp;
}

/** True Architectural 3D Open-Lattice EIFFEL TOWER (authentic sweeping exponential curve, 3D X-truss bays, lacework base arches & 3 galleries!) */
function buildDetailedEiffelTower() {
  const eiffel = new THREE.Group();
  const bronzeMat = makeMat(0x5e4a3d, { roughness: 0.38, metalness: 0.62 });
  const darkBronze = makeMat(0x433329, { roughness: 0.44, metalness: 0.66 });
  const goldTrimMat = makeMat(0x9c7c56, { roughness: 0.36, metalness: 0.68 });
  const galleryGlow = makeEmissiveMat(0xffe6a8, 0xffb84d, 0.85, 0.35);

  // Authentic Eiffel Tower exponential profile half-width w(y) for y in [0..10.6]
  // Wide sweeping base (±2.55) -> 1st floor (±1.38 at y=2.55) -> 2nd floor (±0.78 at y=5.15) -> slender summit (±0.19 at y=10.6)
  const halfW = (y) => {
    const t = Math.max(0, Math.min(1, y / 10.6));
    return 0.19 + 2.36 * Math.pow(1 - t, 2.35);
  };

  // Helper: straight 3D iron beam strut between any two 3D points
  const beamGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
  const upAxis = new THREE.Vector3(0, 1, 0);
  const addStrut = (pA, pB, radius, mat = bronzeMat) => {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    if (len < 0.001) return;
    const m = new THREE.Mesh(beamGeo, mat);
    m.position.copy(pA).addScaledVector(dir, 0.5);
    m.scale.set(radius, len, radius);
    m.quaternion.setFromUnitVectors(upAxis, dir.normalize());
    eiffel.add(m);
  };

  // 1. Four Sweeping Parabolic Corner Pier Girders (double-chord sculpted ironwork legs!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const outerPts = [];
      const innerPts = [];
      for (let i = 0; i <= 18; i++) {
        const y = (i / 18) * 10.6;
        const w = halfW(y);
        outerPts.push(new THREE.Vector3(sx * w, y, sz * w));
        // Inner parallel leg chord visible along the dramatic lower legs (0..5.15)
        if (y <= 5.25) {
          const inset = 0.24 + (1 - y / 5.25) * 0.36;
          innerPts.push(new THREE.Vector3(sx * Math.max(0.16, w - inset), y, sz * Math.max(0.16, w - inset)));
        }
      }
      eiffel.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerPts), 32, 0.088, 7, false), bronzeMat));
      eiffel.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerPts), 16, 0.052, 6, false), darkBronze));

      // Diagonal iron truss lacing binding outer & inner chords on each of the 4 sweeping legs!
      for (let k = 0; k < innerPts.length - 1; k++) {
        addStrut(outerPts[k], innerPts[k], 0.030, darkBronze);
        addStrut(outerPts[k], innerPts[k + 1], 0.026, darkBronze);
        addStrut(innerPts[k], outerPts[k + 1], 0.026, darkBronze);
      }

      // Carved limestone masonry pier footing at the base of each leg
      const footing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.95), makeMat(0xcbbca4, { roughness: 0.85 }));
      footing.position.set(sx * 2.42, 0.16, sz * 2.42);
      eiffel.add(footing);
    }
  }

  // 2. Iconic Semicircular Decorative Lacework Base Arches on ALL 4 Faces (y = 0.0..2.20)!
  for (let side = 0; side < 4; side++) {
    const aGrp = new THREE.Group();
    aGrp.rotation.y = (side * Math.PI) / 2;
    const archR = 1.62;
    const archY = 0.56;
    const archZ = 1.72;
    // Outer & inner bronze arch rings
    const outerArch = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.082, 8, 28, Math.PI), bronzeMat);
    outerArch.position.set(0, archY, archZ);
    aGrp.add(outerArch);
    const innerArch = new THREE.Mesh(new THREE.TorusGeometry(archR - 0.18, 0.042, 6, 24, Math.PI), darkBronze);
    innerArch.position.set(0, archY, archZ);
    aGrp.add(innerArch);

    // Delicate radial filigree struts connecting the arch crest to the underside of the 1st observation floor!
    const deckUnderY = 2.42;
    for (let s = 1; s <= 9; s++) {
      const a = (s / 10) * Math.PI;
      const ax = Math.cos(a) * archR;
      const ay = archY + Math.sin(a) * archR;
      const topZ = 1.44;
      const dir = new THREE.Vector3(0, deckUnderY - ay, topZ - archZ);
      const len = dir.length();
      if (len > 0.08) {
        const sp = new THREE.Mesh(beamGeo, darkBronze);
        sp.position.set(ax, (ay + deckUnderY) * 0.5, (archZ + topZ) * 0.5);
        sp.scale.set(0.024, len, 0.024);
        sp.quaternion.setFromUnitVectors(upAxis, dir.normalize());
        aGrp.add(sp);
      }
    }
    eiffel.add(aGrp);
  }

  // 3. True Open 3D X-Truss Cross-Bracing Bays on ALL 4 Faces (Tier 2: 1st->2nd deck; Tier 3: 2nd->Summit!)
  const addOpenLatticeBays = (yStart, yEnd, bayCount, strutR) => {
    for (let b = 0; b < bayCount; b++) {
      const y0 = THREE.MathUtils.lerp(yStart, yEnd, b / bayCount);
      const y1 = THREE.MathUtils.lerp(yStart, yEnd, (b + 1) / bayCount);
      const w0 = halfW(y0);
      const w1 = halfW(y1);
      const r = strutR * (1 - (b / bayCount) * 0.35);

      const corners0 = [
        new THREE.Vector3(-w0, y0, w0),
        new THREE.Vector3(w0, y0, w0),
        new THREE.Vector3(w0, y0, -w0),
        new THREE.Vector3(-w0, y0, -w0),
      ];
      const corners1 = [
        new THREE.Vector3(-w1, y1, w1),
        new THREE.Vector3(w1, y1, w1),
        new THREE.Vector3(w1, y1, -w1),
        new THREE.Vector3(-w1, y1, -w1),
      ];
      for (let f = 0; f < 4; f++) {
        const fn = (f + 1) % 4;
        // Horizontal girder ring + crisp diagonal X-braces!
        addStrut(corners1[f], corners1[fn], r * 1.15, bronzeMat);
        addStrut(corners0[f], corners1[fn], r, darkBronze);
        addStrut(corners0[fn], corners1[f], r, darkBronze);
      }
    }
  };
  addOpenLatticeBays(2.75, 5.02, 4, 0.040);
  addOpenLatticeBays(5.38, 10.55, 11, 0.032);

  // 4. First Observation Floor (y = 2.55) — Wide Overhanging Gallery + Arcade Frieze + Warm Lights!
  const d1W = halfW(2.55) * 2 + 0.56;
  const deck1Base = new THREE.Mesh(new THREE.BoxGeometry(d1W, 0.24, d1W), bronzeMat);
  deck1Base.position.y = 2.52;
  eiffel.add(deck1Base);
  const deck1Frieze = new THREE.Mesh(new THREE.BoxGeometry(d1W + 0.16, 0.16, d1W + 0.16), darkBronze);
  deck1Frieze.position.y = 2.68;
  eiffel.add(deck1Frieze);
  const deck1Rail = new THREE.Mesh(new THREE.BoxGeometry(d1W + 0.22, 0.09, d1W + 0.22), goldTrimMat);
  deck1Rail.position.y = 2.82;
  eiffel.add(deck1Rail);
  // Subtle warm golden restaurant window arcade band on 1st floor
  const d1Glow = new THREE.Mesh(new THREE.BoxGeometry(d1W - 0.18, 0.14, d1W - 0.18), galleryGlow);
  d1Glow.position.y = 2.66;
  eiffel.add(d1Glow);

  // 5. Second Observation Floor (y = 5.18) — Double-Tiered Iron Gallery!
  const d2W = halfW(5.18) * 2 + 0.42;
  const deck2Base = new THREE.Mesh(new THREE.BoxGeometry(d2W, 0.20, d2W), bronzeMat);
  deck2Base.position.y = 5.14;
  eiffel.add(deck2Base);
  const deck2Upper = new THREE.Mesh(new THREE.BoxGeometry(d2W + 0.14, 0.12, d2W + 0.14), darkBronze);
  deck2Upper.position.y = 5.30;
  eiffel.add(deck2Upper);
  const d2Glow = new THREE.Mesh(new THREE.BoxGeometry(d2W - 0.12, 0.11, d2W - 0.12), galleryGlow);
  d2Glow.position.y = 5.26;
  eiffel.add(d2Glow);

  // 6. Third Summit Observation Gallery (y = 10.65), Graceful Cupola Dome, Broadcast Spire & Glowing Beacon!
  const deck3Base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.20, 0.68), bronzeMat);
  deck3Base.position.y = 10.62;
  eiffel.add(deck3Base);
  const deck3Glass = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.54), galleryGlow);
  deck3Glass.position.y = 10.82;
  eiffel.add(deck3Glass);
  const deck3Cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.72), darkBronze);
  deck3Cap.position.y = 10.96;
  eiffel.add(deck3Cap);
  const cupola = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), bronzeMat);
  cupola.scale.set(1, 1.35, 1);
  cupola.position.y = 11.0;
  eiffel.add(cupola);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.048, 1.15, 8), darkBronze);
  antenna.position.y = 11.78;
  eiffel.add(antenna);
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    makeEmissiveMat(0xfff6c4, 0xffd25a, 1.35, 0.18)
  );
  beacon.position.y = 12.38;
  eiffel.add(beacon);

  return { eiffel, beacon };
}

/** Distant Pearlescent Montmartre Sacré-Cœur Basilica atop its lush green hilltop (crisp contrast against sky!) */
function buildDistantSacreCoeur() {
  const grp = new THREE.Group();
  const hillMat = makeMat(0x527456, { roughness: 0.90 });
  const stoneMat = makeMat(0xdfd3be, { roughness: 0.78 });
  const domeMat = makeMat(0xede5d7, { roughness: 0.72 });
  const trimMat = makeMat(0x9a9186, { roughness: 0.76 });

  // Lush Montmartre green cypress hillside cradling the Basilica!
  const hill = new THREE.Mesh(new THREE.SphereGeometry(5.6, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hillMat);
  hill.scale.set(1.4, 0.45, 0.85);
  hill.position.y = -1.6;
  grp.add(hill);

  const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 3.0), stoneMat);
  base.position.y = 1.6;
  grp.add(base);
  // Subtle recessed dark-arch colonnade across the basilica facade
  const archMat = makeMat(0x6d6870, { roughness: 0.8 });
  for (const ax of [-1.4, 0, 1.4]) {
    const ar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.35, 0.12), archMat);
    ar.position.set(ax, 1.45, 1.52);
    grp.add(ar);
  }
  // Central tall ovoid Romano-Byzantine dome + stone collar ring
  const mainDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 1.4, 14), stoneMat);
  mainDrum.position.y = 3.8;
  grp.add(mainDrum);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.18, 14), trimMat);
  ring.position.y = 4.46;
  grp.add(ring);
  const mainDome = new THREE.Mesh(new THREE.SphereGeometry(1.08, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), domeMat);
  mainDome.scale.set(1, 1.45, 1);
  mainDome.position.y = 4.50;
  grp.add(mainDome);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.65, 10), domeMat);
  lantern.position.y = 6.20;
  grp.add(lantern);
  // Twin smaller flanking domes
  for (const sx of [-1.75, 1.75]) {
    const sDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.9, 12), stoneMat);
    sDrum.position.set(sx, 3.55, 0.2);
    grp.add(sDrum);
    const sDome = new THREE.Mesh(new THREE.SphereGeometry(0.64, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), domeMat);
    sDome.scale.set(1, 1.35, 1);
    sDome.position.set(sx, 3.98, 0.2);
    grp.add(sDome);
  }
  return grp;
}

/** Detailed Parisian Haussmann Apartment Building with Zinc Mansard Roof, Dormer Windows & Terracotta Chimneys! */
function buildHaussmannBlock(w, h, d, wallMat, awningColor, limestoneMat, zincRoofMat, creamMat) {
  const grp = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  b.position.y = h / 2;
  grp.add(b);

  // Carved stone horizontal cornice ledge under mansard
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.28, d + 0.36), limestoneMat);
  cornice.position.y = h + 0.08;
  grp.add(cornice);

  // Steep Parisian Blue-Grey Zinc Mansard Roof
  const geo = new THREE.BoxGeometry(w + 0.22, 1.65, d + 0.22, 1, 2, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) {
      pos.setX(i, pos.getX(i) * 0.84);
      pos.setZ(i, pos.getZ(i) * 0.78);
    }
  }
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, zincRoofMat);
  roof.position.y = h + 0.96;
  grp.add(roof);

  // Cute Parisian Mansard Dormer Windows ("lucarnes") projecting cleanly from the front zinc slope!
  const winGlow = makeEmissiveMat(0xfff0c8, 0xffbe66, 0.45, 0.55);
  for (const dx of [-w * 0.27, 0, w * 0.27]) {
    const dorm = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.92, 0.64), limestoneMat);
    dorm.position.set(dx, h + 0.72, d * 0.49);
    grp.add(dorm);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.64), winGlow);
    pane.position.set(dx, h + 0.70, d * 0.49 + 0.33);
    grp.add(pane);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.68, 12, 1, false, 0, Math.PI), zincRoofMat);
    cap.rotation.z = Math.PI / 2;
    cap.rotation.y = Math.PI / 2;
    cap.position.set(dx, h + 1.18, d * 0.49);
    grp.add(cap);
  }

  // Iconic clusters of orange terracotta Parisian chimney pots!
  const chimMat = makeMat(0xc46b4b, { roughness: 0.82 });
  for (const cx of [-w * 0.30, w * 0.28]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.52), limestoneMat);
    ch.position.set(cx, h + 1.98, -0.1);
    grp.add(ch);
    for (const px of [-0.16, 0.16]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.38, 8), chimMat);
      pot.position.set(cx + px, h + 2.42, -0.1);
      grp.add(pot);
    }
  }

  // Striped ground-floor Parisian café awning
  const awMat = makeMat(awningColor, { roughness: 0.7 });
  for (let s = 0; s < 8; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry((w * 0.92) / 8, 0.12, 1.3), s % 2 === 0 ? awMat : creamMat);
    st.position.set(-w * 0.41 + s * ((w * 0.92) / 8), h * 0.38, d / 2 + 0.58);
    st.rotation.x = 0.34;
    grp.add(st);
  }
  return grp;
}

// ==================== MAIN HIGH-CRAFT MONTMARTRE CAFÉ TERRACE BUILDER ====================
export function buildDetailedParisCafeWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Distant sunlit Parisian boulevard cobblestone floor below (y = -6.2)
  const cobbleMat = new THREE.MeshStandardMaterial({ map: getParisCobbleTexture(), roughness: 0.86 });
  group.add(buildGroundDisk(cobbleMat, { radius: 74, y: -6.2 }));

  const limestoneMat = makeMat(0xf4ead6, { roughness: 0.78 });
  const zincRoofMat = makeMat(0x4b5c6e, { roughness: 0.46, metalness: 0.40 });
  const ironMat = makeMat(0x232930, { roughness: 0.40, metalness: 0.74 });
  const brassMat = makeMat(0xdfb254, { roughness: 0.28, metalness: 0.78 });
  const burgundyMat = makeMat(0x962537, { roughness: 0.68 });
  const creamMat = makeMat(0xfff6e8, { roughness: 0.80 });
  const haussmannMatA = new THREE.MeshStandardMaterial({
    map: getHaussmannFacadeTexture('#f2e6cf', '#d6c4a3', [2, 2]),
    roughness: 0.78,
  });
  const haussmannMatB = new THREE.MeshStandardMaterial({
    map: getHaussmannFacadeTexture('#ebdcc2', '#ccb896', [2, 2]),
    roughness: 0.80,
  });

  // 2. HERO PERCH: PARISIAN HAUSSMANN PENTHOUSE LIMESTONE CAFÉ TERRACE (flush at y = 0!)
  const terraceMat = new THREE.MeshStandardMaterial({
    map: getParisTerraceTileTexture(),
    roughness: 0.72,
  });
  const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.42, 5.4), [
    limestoneMat, limestoneMat, terraceMat, limestoneMat, limestoneMat, limestoneMat,
  ]);
  balconyFloor.position.set(0, -0.21, 0.08);
  balconyFloor.receiveShadow = true;
  group.add(balconyFloor);

  // Woven Parisian Cream-and-Burgundy Art Nouveau Bistro Runner Rug flush at y = 0.003!
  const bistroMat = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.026, 3.35),
    new THREE.MeshStandardMaterial({ map: getParisianBistroMatTexture(), roughness: 0.88 })
  );
  bistroMat.position.set(0, -0.002, 0.14);
  bistroMat.receiveShadow = true;
  group.add(bistroMat);

  // Carved stone cornice & Haussmann facade plunging gracefully beneath the penthouse terrace
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.34, 5.8), limestoneMat);
  cornice.position.set(0, -0.52, 0.08);
  group.add(cornice);
  const subBuilding = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.6, 5.2), haussmannMatA);
  subBuilding.position.set(0, -3.5, 0.08);
  group.add(subBuilding);

  // Ornate Parisian Wrought-Iron Balcony Railings with Scrollwork & Brass Finials
  const backRail = buildOrnateParisRailing(9.0, ironMat, brassMat, false);
  backRail.position.set(0, 0, -2.56);
  group.add(backRail);
  for (const side of [-1, 1]) {
    const sRail = buildOrnateParisRailing(5.2, ironMat, brassMat, true);
    sRail.position.set(side * 4.52, 0, 0.08);
    group.add(sRail);

    // Lush Painterly Parisian Geranium Window-Box Planters flanking the back railing!
    const planter = buildGeraniumPlanterBox();
    planter.position.set(side * 3.35, 0.0, -2.28);
    group.add(planter);

    // Detailed Parisian Marble Bistro Table + Croissant/Espresso/Sketchbook (left) & Rose/Lamp/Macarons (right)!
    const bistroCorner = buildParisBistroCorner({ side });
    bistroCorner.position.set(side * 3.24, 0, 1.08);
    group.add(bistroCorner);
  }

  // Left-side Glowing Parisian Streetlamp (cleanly outward) & Gilded "CAFÉ DES CHATS" Enamel Sign (zero overlap!)
  const lampL = buildParisStreetLamp(ironMat, brassMat);
  lampL.position.set(-4.48, 0.0, -2.42);
  group.add(lampL);

  const cafeSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.66, 0.06),
    [brassMat, brassMat, brassMat, brassMat, new THREE.MeshBasicMaterial({ map: getCafeSignTexture() }), burgundyMat]
  );
  cafeSign.position.set(-2.92, 1.62, -2.46);
  cafeSign.rotation.y = 0.16;
  group.add(cafeSign);
  for (const sx of [-0.62, 0.62]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.62, 6), ironMat);
    post.position.set(-2.92 + sx * 0.98, 0.81, -2.46 - sx * 0.16);
    group.add(post);
  }

  // Soft warm Parisian streetlamp glow + golden-hour volumetric sunbeams streaming across the Eiffel Tower!
  const lampLight = new THREE.PointLight(0xffcf7a, 1.45, 12, 1.5);
  lampLight.position.set(-4.2, 3.1, -2.1);
  group.add(lampLight);
  group.add(buildVolumetricSunbeams({ color: 0xffe4b4, opacity: 0.08, count: 4 }));

  // 3. PANORAMIC PARISIAN HAUSSMANN APARTMENT BLOCKS WITH ZINC MANSARDS, DORMERS & CHIMNEYS!
  const leftParis = buildHaussmannBlock(8.6, 7.6, 4.4, haussmannMatA, 0x9c2839, limestoneMat, zincRoofMat, creamMat);
  leftParis.position.set(-9.4, -6.2, -10.2);
  leftParis.rotation.y = 0.26;
  group.add(leftParis);

  const rightParis = buildHaussmannBlock(8.6, 7.2, 4.4, haussmannMatB, 0x2f6b56, limestoneMat, zincRoofMat, creamMat);
  rightParis.position.set(9.8, -6.2, -10.0);
  rightParis.rotation.y = -0.26;
  group.add(rightParis);

  // Outer flanking Haussmann blocks for lush continuous Paris cityscape on side orbits!
  const outerL = buildHaussmannBlock(8.4, 6.8, 4.2, haussmannMatB, 0x365b80, limestoneMat, zincRoofMat, creamMat);
  outerL.position.set(-17.8, -6.2, -7.4);
  outerL.rotation.y = 0.56;
  group.add(outerL);

  const outerR = buildHaussmannBlock(8.4, 7.0, 4.2, haussmannMatA, 0x9c2839, limestoneMat, zincRoofMat, creamMat);
  outerR.position.set(18.0, -6.2, -7.2);
  outerR.rotation.y = -0.56;
  group.add(outerR);

  // 4. HERO ICONIC LANDMARKS: TRUE 3D ARCHITECTURAL EIFFEL TOWER (FULL ARCH, LATTICE & BEACON WITH SKY HEADROOM!) + SACRÉ-CŒUR!
  const { eiffel, beacon } = buildDetailedEiffelTower();
  eiffel.position.set(3.25, -4.55, -20.2);
  eiffel.scale.setScalar(0.76);
  group.add(eiffel);

  // Lush Champ-de-Mars manicured green park trees framing the base of the Eiffel Tower!
  const parkGreenA = makeMat(0x4f7c54, { roughness: 0.86 });
  const parkGreenB = makeMat(0x3f6b47, { roughness: 0.88 });
  const parkLawn = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.85, 9.5), parkGreenA);
  parkLawn.position.set(3.25, -5.35, -19.8);
  group.add(parkLawn);
  [[-1.6, -18.2, 0.92], [8.1, -18.4, 0.88], [0.2, -16.8, 0.72], [6.4, -16.9, 0.76]].forEach(([tx, tz, sc], idx) => {
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 * sc, 1), idx % 2 === 0 ? parkGreenA : parkGreenB);
    canopy.scale.set(1.25, 0.72, 1.1);
    canopy.position.set(tx, -4.05, tz);
    group.add(canopy);
  });

  const sacre = buildDistantSacreCoeur();
  sacre.position.set(-8.2, -3.2, -28.5);
  sacre.scale.setScalar(0.88);
  group.add(sacre);

  // 360° Seamless Painterly Atmospheric Parisian Rooftop Skyline Cylinder (soft feathered haze -> ZERO stark white wall!)
  const parisHorizon = new THREE.Mesh(
    new THREE.CylinderGeometry(44, 44, 10.5, 64, 1, true),
    new THREE.MeshBasicMaterial({
      map: getParisSkylineHorizonTexture(),
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  parisHorizon.position.set(0, -1.6, 0);
  group.add(parisHorizon);

  // Soft golden-hour Paris sunset halo glowing warmly behind the Eiffel Tower!
  const parisGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({
      map: getParisSunHaloTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  parisGlow.position.set(3.2, 2.2, -25.0);
  group.add(parisGlow);

  const clouds = addSoftClouds(group, 0xfff8f2, 0.86, 6.4, 6);
  const pollen = addFloatingMotes(group, {
    count: 24,
    color: 0xffe8b0,
    size: 0.044,
    spreadX: 8.4,
    minY: 0.3,
    maxY: 4.5,
    zCenter: -1.6,
    zSpread: 5.2,
  });

  animItems.push((t) => {
    beacon.scale.setScalar(0.92 + Math.sin(t * 2.6) * 0.16);
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.12 + c.userData.phase) * 0.65));
    pollen.forEach((p) => {
      const d = p.userData;
      p.position.x = d.bx + Math.sin(t * d.speed + d.phase) * 0.42;
      p.position.y = d.by + Math.cos(t * d.speed * 0.8 + d.phase) * 0.24;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
