import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getVersaillesParquetTexture,
  getVersaillesMirrorTexture,
  getPianoKeyboardTexture,
  buildGroundDisk,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  getVersaillesBoiserieTexture,
  getVersaillesCeilingFrescoTexture,
  buildSculptedVelvetCurtain,
  buildDetailedChandelier,
} from './worldDetailBuilders.js';

// ==================== CACHED PROCEDURAL PBR TEXTURES (ZERO EXTERNAL BINARIES!) ====================

let brocadeTexCache = null;
function getRoyalBrocadeRunnerTexture() {
  if (brocadeTexCache) return brocadeTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Deep sumptuous royal crimson-burgundy velvet base
  const g = ctx.createRadialGradient(256, 192, 30, 256, 192, 290);
  g.addColorStop(0.0, '#8e1b30');
  g.addColorStop(0.65, '#6e1124');
  g.addColorStop(1.0, '#4f0a19');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 384);

  // Subtle woven damask fleur-de-lis pattern across the crimson velvet field
  ctx.fillStyle = 'rgba(232, 188, 92, 0.14)';
  for (let y = 56; y <= 328; y += 54) {
    for (let x = 56; x <= 456; x += 58) {
      const ox = ((y / 54) % 2) * 29;
      const cx = x + ox;
      if (cx > 456) continue;
      ctx.beginPath();
      ctx.moveTo(cx, y - 14);
      ctx.quadraticCurveTo(cx + 9, y - 4, cx, y + 12);
      ctx.quadraticCurveTo(cx - 9, y - 4, cx, y - 14);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - 7, y + 2, 4.5, 0, Math.PI * 2);
      ctx.arc(cx + 7, y + 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Opulent double-band gold-thread royal embroidery border
  ctx.strokeStyle = '#e8c160';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 348);
  ctx.strokeStyle = '#f8df96';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 448, 320);

  // Ornate Baroque corner gold medallions
  for (const [cx, cy] of [[42, 42], [470, 42], [42, 342], [470, 342]]) {
    ctx.fillStyle = '#e8c160';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e1124';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  brocadeTexCache = tex;
  return tex;
}

let sheetMusicTexCache = null;
function getBaroqueSheetMusicTexture() {
  if (sheetMusicTexCache) return sheetMusicTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fbf2de';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#c8aa78';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 304);

  ctx.fillStyle = '#3b281c';
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 20px Georgia, serif';
  ctx.fillText('Nocturne Royal', 128, 38);

  // Crisp engraved music staves & eighth-note silhouettes
  ctx.strokeStyle = 'rgba(58, 40, 28, 0.62)';
  ctx.lineWidth = 1.4;
  for (let s = 0; s < 5; s++) {
    const sy = 68 + s * 48;
    for (let l = 0; l < 5; l++) {
      ctx.beginPath();
      ctx.moveTo(26, sy + l * 6);
      ctx.lineTo(230, sy + l * 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#2d1e16';
    for (let n = 0; n < 7; n++) {
      const nx = 40 + n * 28;
      const ny = sy + ((n * 7 + s * 3) % 5) * 6;
      ctx.beginPath();
      ctx.ellipse(nx, ny, 4.5, 3.2, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(nx + 3.5, ny - 18, 1.5, 18);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  sheetMusicTexCache = tex;
  return tex;
}

let clockFaceTexCache = null;
function getRoyalClockFaceTexture() {
  if (clockFaceTexCache) return clockFaceTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Warm illuminated ivory enamel clock dial with gilded filigree ring
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  g.addColorStop(0.0, '#fffdf4');
  g.addColorStop(0.82, '#f5e6c4');
  g.addColorStop(1.0, '#cfa652');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#b88830';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#3b2618';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();

  // Roman numerals around the dial
  const nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#241812';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(nums[i], 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
  }

  // Ornate black Breguet clock hands (10:10 royal display angle!)
  ctx.strokeStyle = '#1c1410';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(84, 96);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(176, 86);
  ctx.stroke();
  ctx.fillStyle = '#d4a644';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  clockFaceTexCache = tex;
  return tex;
}

let hearthFlameTexCache = null;
function getSoftPalaceFlameTexture() {
  if (hearthFlameTexCache) return hearthFlameTexCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 192);

  const g = ctx.createRadialGradient(64, 130, 8, 64, 118, 58);
  g.addColorStop(0.0, 'rgba(255, 250, 212, 0.96)');
  g.addColorStop(0.35, 'rgba(255, 194, 72, 0.86)');
  g.addColorStop(0.72, 'rgba(238, 96, 26, 0.50)');
  g.addColorStop(1.0, 'rgba(210, 48, 12, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(64, 22);
  ctx.bezierCurveTo(110, 92, 108, 176, 64, 182);
  ctx.bezierCurveTo(20, 176, 18, 92, 64, 22);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  hearthFlameTexCache = tex;
  return tex;
}

// ==================== HIGH-CRAFT VERSAILLES PROPS & ARCHITECTURE ====================

/** Ornate Gilded 3-Arm Baroque Candelabrum with flickering painterly teardrop flames! */
function buildGildedCandelabrum(goldMat, flameMat) {
  const grp = new THREE.Group();
  const waxMat = makeMat(0xfff5df, { roughness: 0.65 });
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.14, 0.06),
    new THREE.Vector2(0.055, 0.16),
    new THREE.Vector2(0.08, 0.30),
    new THREE.Vector2(0.04, 0.44),
    new THREE.Vector2(0.07, 0.50),
  ];
  grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 14), goldMat));

  const flames = [];
  const candlePos = [[0, 0.56, 0], [-0.20, 0.50, 0], [0.20, 0.50, 0]];
  // Curved S-arms for left & right candles
  for (const side of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.36, 0),
      new THREE.Vector3(side * 0.12, 0.32, 0),
      new THREE.Vector3(side * 0.20, 0.48, 0),
    ]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.016, 6, false), goldMat));
  }
  candlePos.forEach(([cx, cy, cz], idx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.032, 0.045, 10), goldMat);
    cup.position.set(cx, cy - 0.02, cz);
    grp.add(cup);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.22, 8), waxMat);
    stick.position.set(cx, cy + 0.11, cz);
    grp.add(stick);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.17), flameMat);
    fl.position.set(cx, cy + 0.28, cz);
    fl.userData = { phase: idx * 2.1 };
    grp.add(fl);
    flames.push(fl);
  });
  grp.userData.flames = flames;
  return grp;
}

/** Open Leather-Bound Antique Parchment Tome + Golden Feather Quill & Inkwell! */
function buildAntiqueTomeAndQuill(goldMat) {
  const grp = new THREE.Group();
  const leatherMat = makeMat(0x521d24, { roughness: 0.72 });
  const pageMat = makeMat(0xf8edd2, { roughness: 0.86 });
  const featherMat = makeMat(0xfff5e2, { roughness: 0.65 });

  // Open hardbound cover & curved twin parchment pages
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.032, 0.48), leatherMat);
  cover.position.y = 0.016;
  grp.add(cover);
  for (const side of [-1, 1]) {
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.044, 0.42), pageMat);
    pg.position.set(side * 0.16, 0.042, 0);
    pg.rotation.z = -side * 0.06;
    grp.add(pg);
  }
  const bookmark = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.008, 0.34), makeMat(0xc4283c));
  bookmark.position.set(0.04, 0.066, 0.12);
  bookmark.rotation.y = 0.22;
  grp.add(bookmark);

  // Brass inkwell + graceful white-gold feather quill!
  const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.08, 12), goldMat);
  ink.position.set(0.44, 0.04, -0.10);
  grp.add(ink);
  const quill = new THREE.Group();
  quill.position.set(0.44, 0.08, -0.10);
  quill.rotation.set(0.24, 0.4, -0.36);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.010, 0.42, 6), goldMat);
  shaft.position.y = 0.21;
  quill.add(shaft);
  const plume = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), featherMat);
  plume.scale.set(0.55, 2.4, 0.18);
  plume.position.y = 0.34;
  quill.add(plume);
  grp.add(quill);

  return grp;
}

/** Carved White Carrara Marble Versailles Fireplace with Glowing Logs, Painterly Flames & Gilded Mantle Clock! */
function buildVersaillesMarbleFireplace(marbleMat, goldMat, flameMat) {
  const grp = new THREE.Group();
  const darkFireback = makeMat(0x1c1518, { roughness: 0.90 });
  const logMat = makeMat(0x3f2419, { roughness: 0.92 });
  const emberMat = makeEmissiveMat(0xff8424, 0xff420a, 1.35, 0.72);

  // Raised marble hearth slab
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.18, 1.25), marbleMat);
  hearth.position.set(0, 0.09, 0.32);
  grp.add(hearth);

  // Fluted side marble pilasters & carved mantel surround
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.54, 2.35, 0.78), marbleMat);
    jamb.position.set(side * 1.18, 1.35, 0.15);
    grp.add(jamb);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.15, 0.82), goldMat);
    trim.position.set(side * 0.90, 1.35, 0.15);
    grp.add(trim);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.44, 0.86), marbleMat);
  lintel.position.set(0, 2.58, 0.16);
  grp.add(lintel);
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.18, 1.08), marbleMat);
  mantel.position.set(0, 2.86, 0.22);
  grp.add(mantel);
  const mantelGold = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.08, 0.98), goldMat);
  mantelGold.position.set(0, 2.75, 0.22);
  grp.add(mantelGold);

  // Dark arched firebox + elevated cast-iron hearth grate + glowing embers, logs & bright dancing flames clearly visible above piano!
  const fireback = new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.24, 0.42), darkFireback);
  fireback.position.set(0, 1.26, -0.05);
  grp.add(fireback);
  // Warm amber bounce light panel inside the lower firebox
  const hearthGlowPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 1.85),
    new THREE.MeshBasicMaterial({ color: 0xff7b24, transparent: true, opacity: 0.24, depthWrite: false })
  );
  hearthGlowPanel.position.set(0, 1.38, 0.17);
  grp.add(hearthGlowPanel);
  const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.16, 14), emberMat);
  coals.position.set(0, 1.06, 0.24);
  grp.add(coals);
  for (const [lx, lz, rz] of [[-0.24, 0.26, 0.26], [0.24, 0.24, -0.24], [0, 0.30, 0.05]]) {
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 1.02, 8), logMat);
    lg.rotation.z = Math.PI / 2 + rz;
    lg.position.set(lx, 1.20, lz);
    grp.add(lg);
  }
  const flames = [];
  [
    [0, 1.68, 0.30, 1.08, 1.34, 0],
    [-0.32, 1.54, 0.34, 0.68, 0.96, 0.22],
    [0.32, 1.56, 0.32, 0.70, 0.98, -0.22],
  ].forEach(([fx, fy, fz, w, h, ry], idx) => {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMat);
    fl.position.set(fx, fy, fz);
    fl.rotation.y = ry;
    fl.userData = { phase: idx * 1.9 };
    grp.add(fl);
    flames.push(fl);
  });

  // Gilded Versailles Sunburst Mantle Clock perched cleanly atop the marble mantel!
  const mClock = new THREE.Group();
  mClock.position.set(0, 3.40, 0.28);
  const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.36), goldMat);
  cBase.position.y = -0.34;
  mClock.add(cBase);
  const cRim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 20), goldMat);
  cRim.rotation.x = Math.PI / 2;
  mClock.add(cRim);
  const cFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 20),
    new THREE.MeshBasicMaterial({ map: getRoyalClockFaceTexture() })
  );
  cFace.position.z = 0.13;
  mClock.add(cFace);
  grp.add(mClock);

  const fireLight = new THREE.PointLight(0xff8e36, 2.2, 14, 1.5);
  fireLight.position.set(0, 1.15, 0.95);
  grp.add(fireLight);

  grp.userData = { flames, fireLight };
  return grp;
}

/** Towering Antique Mahogany & Gold Versailles Grandfather Pendulum Clock with LIVE Swinging Brass Pendulum! */
function buildRoyalGrandfatherClock(goldMat) {
  const grp = new THREE.Group();
  const mahogMat = makeMat(0x4a201b, { roughness: 0.42, metalness: 0.10 });
  const darkRecess = makeMat(0x1a0c0e, { roughness: 0.85 });

  // Stepped pedestal base
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.95, 0.82), mahogMat);
  base.position.y = 0.475;
  grp.add(base);
  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.10, 0.88), goldMat);
  baseTrim.position.y = 0.98;
  grp.add(baseTrim);

  // Tall waist trunk + recessed dark glass pendulum case + gilded frame
  const waistBack = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.45, 0.56), mahogMat);
  waistBack.position.set(0, 2.22, -0.06);
  grp.add(waistBack);
  const recess = new THREE.Mesh(new THREE.BoxGeometry(0.64, 2.05, 0.14), darkRecess);
  recess.position.set(0, 2.22, 0.20);
  grp.add(recess);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.16), goldMat);
  frameL.position.set(-0.36, 2.22, 0.24);
  grp.add(frameL);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.16), goldMat);
  frameR.position.set(0.36, 2.22, 0.24);
  grp.add(frameR);

  // LIVE swinging gleaming brass pendulum inside the grandfather clock waist!
  const pendPivot = new THREE.Group();
  pendPivot.position.set(0, 3.15, 0.28);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.48, 6), goldMat);
  rod.position.y = -0.74;
  pendPivot.add(rod);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), goldMat);
  bob.rotation.x = Math.PI / 2;
  bob.position.y = -1.52;
  pendPivot.add(bob);
  grp.add(pendPivot);

  // Ornate bonnet hood + illuminated Roman-numeral clock face + Baroque crown finials!
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.28, 0.72), mahogMat);
  hood.position.set(0, 4.08, 0);
  grp.add(hood);
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 8, 24), goldMat);
  dialRing.position.set(0, 4.08, 0.37);
  grp.add(dialRing);
  const dialFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.43, 24),
    new THREE.MeshBasicMaterial({ map: getRoyalClockFaceTexture() })
  );
  dialFace.position.set(0, 4.08, 0.38);
  grp.add(dialFace);

  const archCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.72, 16, 1, false, 0, Math.PI), mahogMat);
  archCrown.rotation.z = Math.PI / 2;
  archCrown.rotation.y = Math.PI / 2;
  archCrown.position.set(0, 4.72, 0);
  grp.add(archCrown);
  for (const [fx, fy] of [[0, 5.42], [-0.52, 4.86], [0.52, 4.86]]) {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat);
    fin.scale.set(0.85, 1.45, 0.85);
    fin.position.set(fx, fy, 0.05);
    grp.add(fin);
  }

  grp.userData = { pendPivot };
  return grp;
}

// ==================== MAIN HIGH-CRAFT ROYAL VELVET SALON BUILDER ====================
export function buildDetailedRoyalPalaceSalonWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Gleaming Versailles Inlaid Chevron Oak Parquet Ballroom Floor below (y = -2.25)
  const parquetMat = new THREE.MeshStandardMaterial({
    map: getVersaillesParquetTexture(),
    roughness: 0.38,
    metalness: 0.08,
  });
  group.add(buildGroundDisk(parquetMat, { radius: 48, y: -2.25 }));

  const velvetMat = makeMat(0x7c172c, { roughness: 0.84 });
  const goldMat = makeMat(0xf0c756, { roughness: 0.24, metalness: 0.84 });
  const marbleMat = makeMat(0xf7f0e4, { roughness: 0.36, metalness: 0.06 });
  const boiserieMat = new THREE.MeshStandardMaterial({
    map: getVersaillesBoiserieTexture(),
    roughness: 0.46,
    metalness: 0.12,
  });
  const mirrorMat = new THREE.MeshStandardMaterial({
    map: getVersaillesMirrorTexture(),
    emissive: new THREE.Color(0xffe5a8),
    emissiveIntensity: 0.26,
    roughness: 0.16,
    metalness: 0.38,
  });
  const crystalMat = makeEmissiveMat(0xfff8d6, 0xffd266, 1.05, 0.2);
  const flameMat = new THREE.MeshBasicMaterial({
    map: getSoftPalaceFlameTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  // 2. HERO PERCH: GLOSSY EBONY-AND-GOLD BAROQUE CONCERT GRAND PIANO (flush performance deck at y = 0!)
  const piano = new THREE.Group();
  const ebonyMat = new THREE.MeshPhysicalMaterial({
    color: 0x16161c,
    roughness: 0.14,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const pShape = new THREE.Shape();
  pShape.moveTo(-4.1, -2.35);
  pShape.lineTo(1.5, -2.35);
  pShape.bezierCurveTo(3.7, -2.35, 4.5, -1.05, 4.15, 0.35);
  pShape.bezierCurveTo(3.8, 1.5, 3.4, 1.95, 2.05, 1.95);
  pShape.lineTo(-4.1, 1.95);
  pShape.closePath();

  const pBodyGeo = new THREE.ExtrudeGeometry(pShape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  pBodyGeo.rotateX(Math.PI / 2);
  const pBody = new THREE.Mesh(pBodyGeo, ebonyMat);
  pBody.position.set(0, -0.075, -0.05);
  pBody.castShadow = true;
  pBody.receiveShadow = true;
  piano.add(pBody);

  // Twin gleaming gold-leaf baroque moldings hugging the EXACT ebony grand piano perimeter (getSpacedPoints -> zero overshoot over keys!)
  const spacedRim = pShape.getSpacedPoints(96);
  const pRimPts = spacedRim.map((p) => new THREE.Vector3(p.x, -0.06, p.y - 0.05));
  piano.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pRimPts, true, 'centripetal'), 96, 0.044, 8, true), goldMat));
  const pRimBotPts = spacedRim.map((p) => new THREE.Vector3(p.x, -0.76, p.y - 0.05));
  piano.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pRimBotPts, true, 'centripetal'), 96, 0.052, 8, true), goldMat));

  // Unmistakable Full 88-Key Ivory & Ebony Piano Keyboard cleanly proud of the ebony case lip (ZERO rim overlap!)
  const keyBed = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.20, 0.78), ebonyMat);
  keyBed.position.set(-0.55, -0.34, 2.32);
  piano.add(keyBed);
  const keyMat = new THREE.MeshStandardMaterial({ map: getPianoKeyboardTexture(), roughness: 0.28 });
  const keys = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.08, 0.64), keyMat);
  keys.position.set(-0.55, -0.22, 2.36);
  piano.add(keys);
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.82), ebonyMat);
    cheek.position.set(-0.55 + side * 3.08, -0.24, 2.32);
    piano.add(cheek);
  }

  // Tall turned ebony-and-gold piano legs + brass pedal lyre & 3 pedals
  [[-3.4, 1.55], [2.4, 1.55], [-0.4, -1.85]].forEach(([lx, lz]) => {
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
  for (const sx of [-0.36, 0.36]) {
    const lyreBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.32, 8), goldMat);
    lyreBar.position.set(-0.55 + sx, -1.42, 1.75);
    piano.add(lyreBar);
  }
  const pedalBox = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.32), ebonyMat);
  pedalBox.position.set(-0.55, -2.02, 1.75);
  piano.add(pedalBox);
  for (const px of [-0.25, 0, 0.25]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.44), goldMat);
    ped.position.set(-0.55 + px, -2.02, 2.02);
    piano.add(ped);
  }

  // Closed glossy ebony piano lid seam trim (keeps 100% of the Versailles Hall of Mirrors, Fireplace & Grandfather Clock open!)
  const closedHingeTrim = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.035, 0.07), goldMat);
  closedHingeTrim.position.set(-1.3, 0.004, -2.32);
  piano.add(closedHingeTrim);

  // Opulent Royal Crimson & Gold Fleur-de-Lis Brocade Runner flush on the piano deck (y = 0.002!)
  const brocadeRunner = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.026, 3.45),
    new THREE.MeshStandardMaterial({ map: getRoyalBrocadeRunnerTexture(), roughness: 0.78 })
  );
  brocadeRunner.position.set(-0.15, -0.002, -0.06);
  brocadeRunner.receiveShadow = true;
  piano.add(brocadeRunner);

  // Braided gold tassels lining both sides of the crimson brocade runner!
  for (const side of [-1, 1]) {
    for (let k = -5; k <= 5; k++) {
      const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.14, 6), goldMat);
      tas.rotation.z = Math.PI / 2;
      tas.position.set(-0.15 + side * 2.86, 0.006, -0.06 + k * 0.31);
      piano.add(tas);
    }
  }

  // Ornate Gilded Brass Music Desk holding Engraved Baroque Sheet Music ("Nocturne Royal")!
  const musicDesk = new THREE.Group();
  musicDesk.position.set(-2.35, 0.01, -1.92);
  musicDesk.rotation.set(-0.22, 0.22, 0);
  const deskFrame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.70, 0.05), goldMat);
  deskFrame.position.y = 0.36;
  musicDesk.add(deskFrame);
  const sheetMat = new THREE.MeshStandardMaterial({ map: getBaroqueSheetMusicTexture(), roughness: 0.82 });
  for (const sx of [-0.26, 0.26]) {
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), sheetMat);
    sh.position.set(sx, 0.37, 0.04);
    musicDesk.add(sh);
  }
  piano.add(musicDesk);

  // Glowing 3-Arm Baroque Gilded Candelabrum on back-right of the Grand Piano!
  const candelabrum = buildGildedCandelabrum(goldMat, flameMat);
  candelabrum.position.set(2.55, 0.0, -1.72);
  candelabrum.rotation.y = -0.35;
  piano.add(candelabrum);

  // Foreground Antique Leather Tome + Golden Feather Quill (front-left) & Crystal Chalice (front-right)!
  const tome = buildAntiqueTomeAndQuill(goldMat);
  tome.position.set(-3.26, 0.0, 1.05);
  tome.rotation.y = 0.32;
  piano.add(tome);

  const chalice = new THREE.Group();
  chalice.position.set(3.12, 0.0, 0.88);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.09, 0.24, 12), goldMat);
  cStem.position.y = 0.12;
  chalice.add(cStem);
  const cBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.055, 0.20, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xfff4e0, transparent: true, opacity: 0.65, roughness: 0.08, clearcoat: 1.0 })
  );
  cBowl.position.y = 0.32;
  chalice.add(cBowl);
  const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.052, 0.09, 12), makeMat(0x7c1428, { roughness: 0.2 }));
  wine.position.y = 0.29;
  chalice.add(wine);
  piano.add(chalice);

  group.add(piano);

  // 3. VERSAILLES HALL OF MIRRORS (GALERIE DES GLACES) + MARBLE FIREPLACE + GRANDFATHER PENDULUM CLOCK!
  const gallery = new THREE.Group();
  gallery.position.set(0, -2.25, -7.85);

  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(20.6, 10.2, 0.55), boiserieMat);
  wallBack.position.set(0, 5.1, -0.35);
  gallery.add(wallBack);
  const corniceTop = new THREE.Mesh(new THREE.BoxGeometry(21.2, 0.56, 1.02), goldMat);
  corniceTop.position.set(0, 9.88, -0.15);
  gallery.add(corniceTop);

  // Painted Baroque Versailles Vaulted Ceiling Fresco overhead
  const ceilingFresco = new THREE.Mesh(
    new THREE.PlaneGeometry(21.0, 18.0),
    new THREE.MeshStandardMaterial({ map: getVersaillesCeilingFrescoTexture(), roughness: 0.72 })
  );
  ceilingFresco.rotation.x = Math.PI / 2;
  ceilingFresco.position.set(0, 9.95, 7.8);
  gallery.add(ceilingFresco);

  // Tall Arched Versailles Mirrors + Gold Arch Frames + Corinthian Marble Columns
  for (let i = -2; i <= 2; i++) {
    const bx = i * 3.15;
    const mirrorRect = new THREE.Mesh(new THREE.BoxGeometry(1.76, 4.45, 0.14), mirrorMat);
    mirrorRect.position.set(bx, 3.25, 0.0);
    gallery.add(mirrorRect);
    const mirrorArch = new THREE.Mesh(new THREE.CircleGeometry(0.88, 24, 0, Math.PI), mirrorMat);
    mirrorArch.position.set(bx, 5.46, 0.072);
    gallery.add(mirrorArch);

    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.095, 10, 24, Math.PI), goldMat);
    archTrim.position.set(bx, 5.46, 0.06);
    gallery.add(archTrim);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), goldMat);
    crest.scale.set(1.3, 0.95, 0.45);
    crest.position.set(bx, 6.62, 0.08);
    gallery.add(crest);

    if (Math.abs(i) === 1) {
      const dx = bx - Math.sign(i) * 1.12;
      const curtain = buildSculptedVelvetCurtain({ height: 7.6, width: 1.12, velvetMat, goldMat });
      curtain.position.set(dx, 0.0, 0.36);
      gallery.add(curtain);
    }
  }

  for (let c = 0; c < 6; c++) {
    const cx = -7.88 + c * 3.15;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.98, 0.76), marbleMat);
    ped.position.set(cx, 0.49, 0.26);
    gallery.add(ped);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 5.9, 16), marbleMat);
    shaft.position.set(cx, 3.92, 0.26);
    gallery.add(shaft);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.28, 0.42, 14), goldMat);
    cap.position.set(cx, 7.05, 0.26);
    gallery.add(cap);
  }

  // Carved White Marble Fireplace with Glowing Hearth & Mantle Clock (prominently framed left-back!)
  const fireplace = buildVersaillesMarbleFireplace(marbleMat, goldMat, flameMat);
  fireplace.position.set(-3.95, 0.52, 1.05);
  fireplace.rotation.y = 0.22;
  gallery.add(fireplace);
  // Royal marble hearth dais lifting the glowing firebox clearly above the piano rim!
  const hearthDais = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.54, 1.55), marbleMat);
  hearthDais.position.set(-3.95, 0.27, 1.18);
  hearthDais.rotation.y = 0.22;
  gallery.add(hearthDais);

  // Towering Antique Mahogany & Gold Grandfather Pendulum Clock with LIVE swinging pendulum (right-back!)
  const gClock = buildRoyalGrandfatherClock(goldMat);
  gClock.position.set(4.15, 0.25, 1.05);
  gClock.rotation.y = -0.24;
  gallery.add(gClock);

  group.add(gallery);

  // Enclosing Left & Right Gilded Versailles Boiserie Walls + Sculpted Crimson Velvet Drapes!
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 10.2, 17.5), boiserieMat);
    sideWall.position.set(side * 9.8, 2.85, 0.2);
    group.add(sideWall);
    const sideCornice = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 17.8), goldMat);
    sideCornice.position.set(side * 9.66, 7.58, 0.2);
    group.add(sideCornice);
    const sideCurtain = buildSculptedVelvetCurtain({ height: 7.6, width: 2.3, velvetMat, goldMat });
    sideCurtain.rotation.y = -side * (Math.PI / 2);
    sideCurtain.position.set(side * 9.30, -2.25, -1.8);
    group.add(sideCurtain);
  }

  // 4. THREE SPARKLING MULTI-ARM VERSAILLES CRYSTAL CHANDELIERS (framed cleanly below top edge & clear of UI pills!)
  const chandies = [];
  [-3.25, 0.0, 3.25].forEach((cx, idx) => {
    const cg = buildDetailedChandelier(goldMat, crystalMat);
    const baseY = idx === 1 ? 2.95 : 3.28;
    cg.position.set(cx, baseY, idx === 1 ? -4.5 : -4.9);
    cg.scale.setScalar(idx === 1 ? 0.72 : 0.64);
    cg.userData = { baseY, phase: idx * 1.4 };
    group.add(cg);
    chandies.push(cg);
  });

  const palaceLight = new THREE.PointLight(0xffdc8a, 2.55, 22, 1.4);
  palaceLight.position.set(0, 4.2, -0.5);
  group.add(palaceLight);

  const sparkles = addFloatingMotes(group, {
    count: 32,
    color: 0xffe89c,
    size: 0.052,
    spreadX: 8.2,
    minY: 0.6,
    maxY: 5.2,
    zCenter: -2.2,
    zSpread: 5.0,
  });

  const allFlames = [...(candelabrum.userData.flames || []), ...(fireplace.userData.flames || [])];
  const pendPivot = gClock.userData.pendPivot;
  const fireLight = fireplace.userData.fireLight;

  animItems.push((t) => {
    // Stately grandfather clock pendulum swing (~0.5 Hz, 2 seconds per full cycle = classic tallcase clock!)
    if (pendPivot) {
      pendPivot.rotation.z = Math.sin(t * Math.PI) * 0.14;
    }
    allFlames.forEach((fl) => {
      const p = fl.userData.phase || 0;
      const sy = 0.88 + Math.sin(t * 7.6 + p) * 0.15 + Math.cos(t * 11.4 + p) * 0.06;
      fl.scale.set(0.92 + Math.cos(t * 6.2 + p) * 0.07, sy, 1);
      fl.rotation.z = Math.sin(t * 4.8 + p) * 0.07;
    });
    if (fireLight) {
      fireLight.intensity = 2.15 + Math.sin(t * 8.2) * 0.28 + Math.cos(t * 13.5) * 0.12;
    }
    chandies.forEach((c) => {
      c.position.y = c.userData.baseY + Math.sin(t * 0.95 + c.userData.phase) * 0.05;
      c.rotation.y = t * 0.12;
    });
    sparkles.forEach((s) => {
      const d = s.userData;
      s.position.y = d.by + Math.sin(t * 1.1 + d.phase) * 0.2;
      s.scale.setScalar(0.65 + Math.sin(t * 2.8 + d.phase) * 0.35);
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
