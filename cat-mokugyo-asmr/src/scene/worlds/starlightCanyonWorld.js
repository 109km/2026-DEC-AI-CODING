import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  buildGroundDisk,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import { buildMilkyWayBand } from './worldDetailBuilders.js';

// ==================== CACHED PROCEDURAL PBR TEXTURES (ZERO EXTERNAL BINARIES!) ====================

let canyonTopTexCache = null;
function getCanyonStoneTopTexture() {
  if (canyonTopTexCache) return canyonTopTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 300);
  g.addColorStop(0.0, '#9e5238');
  g.addColorStop(0.55, '#86422c');
  g.addColorStop(0.88, '#683123');
  g.addColorStop(1.0, '#4e241c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wind-swept Navajo sandstone grain & warm grit
  for (let i = 0; i < 2400; i++) {
    const x = (i * 197 + 11) % 512;
    const y = (i * 131 + 23) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(244, 178, 128, 0.11)' : 'rgba(34, 14, 12, 0.12)';
    ctx.fillRect(x, y, 2 + (i % 3), 2);
  }
  // Organic sandstone flagstone cracks & weathered swirl bands
  ctx.strokeStyle = 'rgba(42, 18, 14, 0.28)';
  ctx.lineWidth = 2.2;
  for (let r = 0; r < 14; r++) {
    const x0 = (r * 73) % 440 + 20;
    const y0 = (r * 97) % 440 + 20;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + 38, y0 + 18, x0 + 78, y0 - 12);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  canyonTopTexCache = tex;
  return tex;
}

let canyonCliffTexCache = null;
function getCanyonCliffStrataTexture() {
  if (canyonCliffTexCache) return canyonCliffTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#a85239');
  g.addColorStop(0.24, '#883e32');
  g.addColorStop(0.52, '#692f2d');
  g.addColorStop(0.78, '#4e2428');
  g.addColorStop(1.0, '#361a24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Horizontal red-rock geological strata bands
  [
    [16, 14, 'rgba(232, 138, 92, 0.22)'],
    [48, 22, 'rgba(32, 12, 18, 0.22)'],
    [88, 16, 'rgba(210, 114, 78, 0.18)'],
    [126, 20, 'rgba(28, 10, 18, 0.20)'],
    [168, 18, 'rgba(184, 92, 72, 0.16)'],
    [206, 22, 'rgba(26, 10, 16, 0.22)'],
  ].forEach(([y, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, y, 512, h);
  });

  // Soft vertical desert erosion flutes & crevices
  for (let x = 8; x < 512; x += 22) {
    const vg = ctx.createLinearGradient(x, 0, x + 12, 0);
    vg.addColorStop(0, 'rgba(26, 10, 16, 0)');
    vg.addColorStop(0.5, 'rgba(26, 10, 16, 0.18)');
    vg.addColorStop(1, 'rgba(26, 10, 16, 0)');
    ctx.fillStyle = vg;
    ctx.fillRect(x, 0, 12, 160 + (x % 64));
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  canyonCliffTexCache = tex;
  return tex;
}

let artisanRugTexCache = null;
function getArtisanNavajoRugTexture() {
  if (artisanRugTexCache) return artisanRugTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Rich warm terracotta-crimson wool base
  ctx.fillStyle = '#9c362c';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle woven wool warp & weft texture
  for (let y = 0; y < 384; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,232,200,0.06)' : 'rgba(20,8,8,0.08)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Deep indigo & warm cream outer framing bands
  ctx.fillStyle = '#232c48';
  ctx.fillRect(0, 18, 512, 26);
  ctx.fillRect(0, 340, 512, 26);
  ctx.fillStyle = '#f2dfc0';
  ctx.fillRect(0, 48, 512, 10);
  ctx.fillRect(0, 326, 512, 10);
  ctx.fillStyle = '#389799';
  ctx.fillRect(0, 62, 512, 16);
  ctx.fillRect(0, 306, 512, 16);

  // Geometric stepped golden-amber & cream zig-zag borders
  ctx.fillStyle = '#e5a943';
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 78);
    ctx.lineTo(x + 16, 98);
    ctx.lineTo(x + 32, 78);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, 306);
    ctx.lineTo(x + 16, 286);
    ctx.lineTo(x + 32, 306);
    ctx.closePath();
    ctx.fill();
  }

  // Center Navajo triple stepped-diamond medallion motif (turquoise, indigo, cream & gold)
  const drawSteppedDiamond = (cx, cy, rx, ry, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fill();
  };
  for (const [dx, sc] of [[112, 0.72], [256, 1.0], [400, 0.72]]) {
    drawSteppedDiamond(dx, 192, 74 * sc, 64 * sc, '#f4e3c5');
    drawSteppedDiamond(dx, 192, 56 * sc, 48 * sc, '#232c48');
    drawSteppedDiamond(dx, 192, 38 * sc, 32 * sc, '#3da1a3');
    drawSteppedDiamond(dx, 192, 20 * sc, 16 * sc, '#f0b84a');
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  artisanRugTexCache = tex;
  return tex;
}

let tentCanvasTexCache = null;
function getCanvasTentTexture() {
  if (tentCanvasTexCache) return tentCanvasTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Warm cream canvas glowing softly from interior campfire lantern light!
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#e8cda5');
  g.addColorStop(0.45, '#f7dfb8');
  g.addColorStop(0.85, '#ffcf86');
  g.addColorStop(1.0, '#e0a058');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle woven canvas ribs + dark terracotta trim stripes around lower skirt
  for (let x = 0; x < 512; x += 64) {
    ctx.strokeStyle = 'rgba(130, 82, 46, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  ctx.fillStyle = '#9c3c2e';
  ctx.fillRect(0, 214, 512, 16);
  ctx.fillStyle = '#389194';
  ctx.fillRect(0, 232, 512, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tentCanvasTexCache = tex;
  return tex;
}

let softFlameTexCache = null;
function getSoftCampfireFlameTexture() {
  if (softFlameTexCache) return softFlameTexCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 192);

  // Outer warm tangerine flame teardrop
  const g1 = ctx.createRadialGradient(64, 128, 8, 64, 114, 62);
  g1.addColorStop(0.0, 'rgba(255, 248, 200, 0.96)');
  g1.addColorStop(0.32, 'rgba(255, 192, 68, 0.88)');
  g1.addColorStop(0.68, 'rgba(246, 102, 24, 0.56)');
  g1.addColorStop(1.0, 'rgba(220, 52, 12, 0.0)');
  ctx.fillStyle = g1;
  ctx.beginPath();
  ctx.moveTo(64, 16);
  ctx.bezierCurveTo(116, 86, 112, 178, 64, 184);
  ctx.bezierCurveTo(16, 178, 12, 86, 64, 16);
  ctx.closePath();
  ctx.fill();

  // Bright creamy-white inner core
  const g2 = ctx.createRadialGradient(64, 146, 4, 64, 138, 28);
  g2.addColorStop(0.0, 'rgba(255, 255, 242, 0.98)');
  g2.addColorStop(0.55, 'rgba(255, 224, 132, 0.72)');
  g2.addColorStop(1.0, 'rgba(255, 168, 48, 0.0)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.ellipse(64, 142, 24, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  softFlameTexCache = tex;
  return tex;
}

let pineBoughTexCache = null;
function getDesertPineBoughTexture() {
  if (pineBoughTexCache) return pineBoughTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Feathery painterly dark-teal & moonlit-sage desert juniper/pine needles (zero solid green balls!)
  const clusters = [
    [128, 138, 72, 46, '#1f363d'],
    [82, 152, 54, 34, '#243e44'],
    [174, 150, 56, 36, '#1c3138'],
    [128, 102, 58, 36, '#2a484c'],
    [104, 124, 46, 30, '#325357'],
    [152, 122, 46, 30, '#274348'],
  ];
  clusters.forEach(([cx, cy, rx, ry, col]) => {
    ctx.fillStyle = col;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + (i % 3) * 0.14;
      const r = 0.52 + ((i * 37) % 100) / 180;
      const px = cx + Math.cos(a) * rx * r;
      const py = cy + Math.sin(a) * ry * r;
      ctx.beginPath();
      ctx.ellipse(px, py, 14, 5.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // Soft moonlit sage highlight tips on upper boughs
  ctx.fillStyle = 'rgba(138, 178, 172, 0.34)';
  for (let i = 0; i < 28; i++) {
    const a = -Math.PI * 0.92 + (i / 27) * Math.PI * 0.84;
    const px = 128 + Math.cos(a) * (46 + (i % 4) * 12);
    const py = 108 + Math.sin(a) * (28 + (i % 3) * 8);
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 4, a, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  pineBoughTexCache = tex;
  return tex;
}

let creekTexCache = null;
function getMoonlitCreekTexture() {
  if (creekTexCache) return creekTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0.0, 'rgba(32, 30, 56, 0.0)');
  g.addColorStop(0.16, 'rgba(42, 56, 98, 0.85)');
  g.addColorStop(0.50, 'rgba(66, 94, 148, 0.96)');
  g.addColorStop(0.84, 'rgba(42, 56, 98, 0.85)');
  g.addColorStop(1.0, 'rgba(32, 30, 56, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Shimmering silver-gold starlight ripples along the winding canyon creek
  for (let i = 0; i < 160; i++) {
    const x = 110 + ((i * 113) % 292);
    const y = (i * 47) % 512;
    const w = 16 + (i % 34);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 240, 198, 0.36)' : 'rgba(170, 212, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  creekTexCache = tex;
  return tex;
}

let emberBedTexCache = null;
function getEmberBedTexture() {
  if (emberBedTexCache) return emberBedTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0.0, '#ff6e1a');
  g.addColorStop(0.38, '#b82e0e');
  g.addColorStop(0.72, '#421914');
  g.addColorStop(1.0, '#241414');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Charred dark coal chunks & glowing orange-amber ember cracks
  for (let i = 0; i < 65; i++) {
    const a = (i * 2.39996);
    const r = Math.sqrt(i / 65) * 104;
    const cx = 128 + Math.cos(a) * r;
    const cy = 128 + Math.sin(a) * r;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 160, 48, 0.72)' : 'rgba(28, 14, 14, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8 + (i % 9), 5 + (i % 6), a, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  emberBedTexCache = tex;
  return tex;
}

let moonGlowTexCache = null;
function getSoftHaloTexture(rgb = '255, 232, 170') {
  if (moonGlowTexCache && rgb === '255, 232, 170') return moonGlowTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  g.addColorStop(0.0, `rgba(${rgb}, 0.52)`);
  g.addColorStop(0.42, `rgba(${rgb}, 0.18)`);
  g.addColorStop(1.0, `rgba(${rgb}, 0.0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (rgb === '255, 232, 170') moonGlowTexCache = tex;
  return tex;
}

// ==================== HIGH-CRAFT SCULPTED CAMP PROPS & LANDSCAPE BUILDERS ====================

/** Smoothly sculpted Monument Valley Cathedral Butte (West Mitten / East Mitten / Merrick) */
function buildStarlightMittenButte({
  width = 12,
  height = 12.2,
  depth = 8.5,
  thumbSide = 1,
  hasThumb = true,
  tintColor = 0xffffff,
  seed = 1,
} = {}) {
  const grp = new THREE.Group();
  const strataMat = new THREE.MeshStandardMaterial({
    map: getCanyonCliffStrataTexture(),
    color: tintColor,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: false,
  });

  let st = (seed * 2053 + 179) | 0;
  const rand = () => ((st = (st * 1664525 + 1013904223) >>> 0) / 4294967296);

  const makeMass = (rTop, rBot, h, segs, fluteAmp, phaseA, phaseB) => {
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs, 6);
    const pos = geo.attributes.position;
    const lobes = [];
    for (let k = 0; k < segs; k++) {
      const a = (k / segs) * Math.PI * 2;
      const m =
        1.0 +
        Math.sin(a * 3 + phaseA) * 0.14 +
        Math.cos(a * 5 + phaseB) * 0.09 +
        Math.sin(a * 8 + phaseA * 1.6) * fluteAmp;
      lobes.push(m * (0.94 + rand() * 0.12));
    }
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = Math.max(0, Math.min(1, (y + h / 2) / h));
      const a = Math.atan2(z, x);
      const idx = Math.floor((((a + Math.PI) / (Math.PI * 2)) * segs)) % segs;
      const baseN = lobes[(idx + segs) % segs];
      const ledge = 1.0 + Math.sin(t * Math.PI * 5) * 0.032;
      const skirt = 1.0 + (1.0 - t) * Math.cos(a * 9 + phaseB) * 0.07;
      const n = baseN * ledge * skirt;
      pos.setX(i, x * n);
      pos.setZ(i, z * n);
      if (t > 0.94) pos.setY(i, y + (baseN - 1.0) * 0.25);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const zRatio = depth / width;
  // Tier 1: Wide flared talus apron
  const apron = new THREE.Mesh(makeMass(width * 0.34, width * 0.68, height * 0.38, 28, 0.06, seed, seed * 1.4), strataMat);
  apron.scale.set(1, 1, zRatio);
  apron.position.y = height * 0.19;
  grp.add(apron);

  // Tier 2: Mid sandstone pedestal terrace
  const mid = new THREE.Mesh(makeMass(width * 0.25, width * 0.36, height * 0.26, 26, 0.07, seed * 1.3, seed * 0.8), strataMat);
  mid.scale.set(1, 1, zRatio * 0.92);
  mid.position.y = height * 0.44;
  grp.add(mid);

  // Tier 3: Towering vertical sandstone monolith wall
  const wall = new THREE.Mesh(makeMass(width * 0.20, width * 0.24, height * 0.44, 24, 0.08, seed * 1.9, seed * 2.1), strataMat);
  wall.scale.set(1, 1, zRatio * 0.86);
  wall.position.y = height * 0.72;
  grp.add(wall);

  // Tier 4: Flat weathered sandstone caprock overhang
  const cap = new THREE.Mesh(makeMass(width * 0.215, width * 0.198, height * 0.09, 24, 0.05, seed * 1.9, seed * 2.1), strataMat);
  cap.scale.set(1, 1, zRatio * 0.88);
  cap.position.y = height * 0.95;
  grp.add(cap);

  // Iconic slender Mitten Thumb needle spire!
  if (hasThumb) {
    const thumb = new THREE.Mesh(makeMass(width * 0.048, width * 0.098, height * 0.68, 16, 0.06, seed * 3.1, seed * 1.7), strataMat);
    thumb.position.set(thumbSide * width * 0.30, height * 0.44, 0.35);
    grp.add(thumb);
  }

  return grp;
}

/** Cozy Warm-Lit Octagonal Canvas Bell Glamping Tent with rolled-back entry flaps & glowing interior! */
function buildGlowingBellTent() {
  const grp = new THREE.Group();
  const canvasMat = new THREE.MeshStandardMaterial({
    map: getCanvasTentTexture(),
    emissive: new THREE.Color(0xff9b3d),
    emissiveMap: getCanvasTentTexture(),
    emissiveIntensity: 0.46,
    roughness: 0.86,
  });
  const woodMat = makeMat(0x5c3724, { roughness: 0.82 });
  const ropeMat = makeMat(0xd6be96, { roughness: 0.9 });
  const warmGlowMat = makeEmissiveMat(0xfff1bf, 0xffaa38, 1.35, 0.35);

  // Octagonal lower vertical canvas skirt wall (authentic glamping bell tent silhouette!)
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.46, 0.56, 8), canvasMat);
  wall.position.y = 0.28;
  wall.rotation.y = Math.PI / 8;
  wall.castShadow = true;
  grp.add(wall);

  // Octagonal pitched canvas roof cone
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.46, 1.65, 8), canvasMat);
  roof.position.y = 0.56 + 0.825;
  roof.rotation.y = Math.PI / 8;
  roof.castShadow = true;
  grp.add(roof);

  // Wooden center finial pole peeking proudly from the tent apex
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.38, 8), woodMat);
  pole.position.y = 2.28;
  grp.add(pole);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), makeMat(0xe5b856, { roughness: 0.35, metalness: 0.6 }));
  finial.position.y = 2.46;
  grp.add(finial);

  // Projecting A-frame wooden entrance porch + warm glowing interior doorway + tied-back canvas flaps!
  const doorGlow = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.32, 3), warmGlowMat);
  doorGlow.scale.set(1.0, 1.0, 0.12);
  doorGlow.position.set(0, 0.66, 1.24);
  grp.add(doorGlow);

  // Twin A-frame entrance timber posts & rolled canvas side flaps
  for (const side of [-1, 1]) {
    const aPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.46, 8), woodMat);
    aPole.position.set(side * 0.32, 0.68, 1.32);
    aPole.rotation.z = side * 0.38;
    grp.add(aPole);

    const flap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.10, 1.24, 8), makeMat(0xebd1a7, { roughness: 0.88 }));
    flap.position.set(side * 0.44, 0.62, 1.26);
    flap.rotation.z = side * 0.34;
    grp.add(flap);

    // Taut canvas guy-lines anchored to wooden tent stakes
    const ropePts = [
      new THREE.Vector3(side * 1.38, 0.58, 0.45),
      new THREE.Vector3(side * 1.92, 0.04, 0.68),
    ];
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ropePts), 6, 0.012, 5, false), ropeMat));
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.22, 6), woodMat);
    stake.position.set(side * 1.92, 0.08, 0.68);
    stake.rotation.z = -side * 0.28;
    grp.add(stake);
  }

  return grp;
}

/** Artisan Stone-Ringed Campfire + Painterly Teardrop Flames + Forged-Iron Tripod Kettle! */
function buildArtisanCampfireAndKettle() {
  const grp = new THREE.Group();
  const stoneA = makeMat(0x6b534b, { roughness: 0.92 });
  const stoneB = makeMat(0x523e39, { roughness: 0.94 });
  const logMat = makeMat(0x47281c, { roughness: 0.92 });
  const ironMat = makeMat(0x262228, { roughness: 0.48, metalness: 0.68 });
  const emberMat = makeEmissiveMat(0xff8e2c, 0xff420a, 1.45, 0.72);
  const flameMat = new THREE.MeshBasicMaterial({
    map: getSoftCampfireFlameTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  // Ring of 12 sculpted river cobbles
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 0.86 + (i % 2) * 0.05;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21 + (i % 3) * 0.03, 1), i % 2 === 0 ? stoneA : stoneB);
    rock.scale.set(1.15, 0.62, 0.95);
    rock.position.set(Math.cos(a) * r, 0.11, Math.sin(a) * r);
    rock.rotation.set(i * 0.5, a, i * 0.3);
    rock.castShadow = true;
    grp.add(rock);
  }

  // Glowing cracked charcoal & molten orange-crimson ember bed (NOT a flat yellow disc!)
  const emberBedMat = new THREE.MeshStandardMaterial({
    map: getEmberBedTexture(),
    emissive: new THREE.Color(0xff5212),
    emissiveMap: getEmberBedTexture(),
    emissiveIntensity: 0.95,
    roughness: 0.92,
  });
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.78, 0.12, 18), emberBedMat);
  embers.position.y = 0.06;
  grp.add(embers);

  // Teepee-stacked split cedar firewood logs
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 1.05, 8), logMat);
    log.position.set(Math.cos(a) * 0.24, 0.24, Math.sin(a) * 0.24);
    log.rotation.z = Math.cos(a) * 0.62;
    log.rotation.x = Math.sin(a) * 0.62;
    grp.add(log);
  }

  // Multi-layered soft painterly crossed teardrop flames (ZERO sharp faceted cones!)
  const flames = [];
  const flameSpecs = [
    [0, 0.58, 0, 0.76, 1.08, 0],
    [0, 0.58, 0, 0.72, 1.02, Math.PI / 2],
    [-0.18, 0.46, 0.12, 0.52, 0.78, 0.4],
    [0.18, 0.48, -0.10, 0.54, 0.80, -0.5],
  ];
  flameSpecs.forEach(([fx, fy, fz, w, h, ry], idx) => {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), flameMat);
    fl.position.set(fx, fy, fz);
    fl.rotation.y = ry;
    fl.userData = { baseY: fy, phase: idx * 1.7 };
    grp.add(fl);
    flames.push(fl);
  });

  // Forged-iron 3-leg camp cooking tripod suspending a cast-iron camp kettle over the embers!
  const apex = new THREE.Vector3(0, 1.68, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.45;
    const foot = new THREE.Vector3(Math.cos(a) * 1.04, 0.02, Math.sin(a) * 1.04);
    const legCurve = new THREE.CatmullRomCurve3([foot, apex]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 6, 0.024, 6, false), ironMat));
  }
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.58, 6), ironMat);
  chain.position.set(0, 1.38, 0);
  grp.add(chain);
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), ironMat);
  kettle.scale.set(1.08, 0.82, 1.08);
  kettle.position.set(0, 0.96, 0);
  grp.add(kettle);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), ironMat);
  lid.scale.set(1.0, 0.42, 1.0);
  lid.position.set(0, 1.14, 0);
  grp.add(lid);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.044, 0.24, 8), ironMat);
  spout.position.set(0.22, 1.00, 0);
  spout.rotation.z = -0.78;
  grp.add(spout);

  // Soft rising steam wisps from the camp kettle spout
  const steams = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xfff0dc, transparent: true, opacity: 0.42, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), steamMat);
    p.position.set(0.28, 1.18 + i * 0.18, 0);
    grp.add(p);
    steams.push({ mesh: p, phase: i * 0.25 });
  }

  return {
    root: grp,
    update(t) {
      flames.forEach((fl) => {
        const p = fl.userData.phase;
        const sy = 0.88 + Math.sin(t * 7.8 + p) * 0.16 + Math.cos(t * 12.2 + p) * 0.07;
        const sx = 0.92 + Math.cos(t * 6.4 + p) * 0.08;
        fl.scale.set(sx, sy, 1);
        fl.rotation.z = Math.sin(t * 4.8 + p) * 0.08;
      });
      steams.forEach((s) => {
        const c = (t * 0.32 + s.phase) % 1;
        s.mesh.position.y = 1.10 + c * 0.62;
        s.mesh.position.x = 0.28 + Math.sin(t * 1.8 + s.phase * 6) * 0.04;
        s.mesh.scale.setScalar(0.55 + Math.sin(c * Math.PI) * 1.15);
      });
    },
  };
}

/** Vintage Brass Hurricane Camp Lantern (front-left) */
function buildBrassHurricaneLantern() {
  const grp = new THREE.Group();
  const brassMat = makeMat(0xc48b36, { roughness: 0.32, metalness: 0.76 });
  const glassMat = makeEmissiveMat(0xfff4cc, 0xffaa30, 1.4, 0.25);

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.16, 14), brassMat);
  tank.position.y = 0.08;
  grp.add(tank);
  const globe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.28, 14), glassMat);
  globe.position.y = 0.30;
  grp.add(globe);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.14, 14), brassMat);
  cap.position.y = 0.50;
  grp.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), brassMat);
  ring.position.y = 0.60;
  grp.add(ring);
  // Twin brass side bail tubes
  for (const side of [-1, 1]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 6), brassMat);
    tube.position.set(side * 0.16, 0.30, 0);
    grp.add(tube);
  }
  return grp;
}

/** Weathered Cedar Camp Log Bench + Acoustic Camp Guitar + Speckled Turquoise Enamel Coffee Pot! */
function buildCampLogAndAcousticProps() {
  const grp = new THREE.Group();
  const barkMat = makeMat(0x5a3826, { roughness: 0.90 });
  const endGrainMat = makeMat(0xb8895c, { roughness: 0.85 });
  const guitarBodyMat = makeMat(0xc67c3b, { roughness: 0.45 });
  const darkWood = makeMat(0x3a2216, { roughness: 0.72 });
  const enamelMat = makeMat(0x2f8c92, { roughness: 0.28, metalness: 0.35 });
  const rimMat = makeMat(0xeef4f5, { roughness: 0.35 });

  // Rustic cedar sitting log
  const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.55, 12), [barkMat, endGrainMat, endGrainMat]);
  log.rotation.z = Math.PI / 2;
  log.position.set(0, 0.22, 0);
  log.castShadow = true;
  grp.add(log);

  // Speckled turquoise enamel camp mug resting on the log
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.14, 12), enamelMat);
  mug.position.set(-0.42, 0.50, 0.02);
  grp.add(mug);
  const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 6, 12), rimMat);
  mugRim.rotation.x = Math.PI / 2;
  mugRim.position.set(-0.42, 0.57, 0.02);
  grp.add(mugRim);

  // Charming sculpted wooden acoustic camp guitar leaning gently against the log!
  const gtr = new THREE.Group();
  gtr.position.set(0.42, 0.44, 0.26);
  gtr.rotation.set(-0.28, -0.42, -0.18);
  const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16), guitarBodyMat);
  lowerBout.rotation.x = Math.PI / 2;
  lowerBout.position.y = -0.14;
  gtr.add(lowerBout);
  const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 14), guitarBodyMat);
  upperBout.rotation.x = Math.PI / 2;
  upperBout.position.y = 0.14;
  gtr.add(upperBout);
  const soundHole = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), darkWood);
  soundHole.position.set(0, 0.06, 0.065);
  gtr.add(soundHole);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.56, 0.04), darkWood);
  neck.position.set(0, 0.52, 0.02);
  gtr.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.045), darkWood);
  head.position.set(0, 0.84, 0.02);
  gtr.add(head);
  grp.add(gtr);

  return grp;
}

/** Sculpted Desert Juniper / Canyon Pine Silhouette (tapered trunk + painterly alpha-cutout bough sprays!) */
function buildDesertPineTree(scale = 1.0) {
  const tree = new THREE.Group();
  const trunkMat = makeMat(0x4a2f24, { roughness: 0.92 });
  const boughMat = new THREE.MeshStandardMaterial({
    map: getDesertPineBoughTexture(),
    transparent: true,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
    roughness: 0.86,
  });

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 1.1, 0.04),
    new THREE.Vector3(-0.05, 2.4, -0.04),
    new THREE.Vector3(0.02, 3.6, 0),
  ]);
  tree.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.11, 7, false), trunkMat));

  // Layered crossed painterly pine bough tiers stepping softly toward the crown
  [
    [0, 1.45, 0, 2.3, 1.6],
    [0, 2.15, 0, 1.9, 1.4],
    [0, 2.85, 0, 1.5, 1.2],
    [0, 3.45, 0, 1.05, 0.95],
  ].forEach(([bx, by, bz, w, h], idx) => {
    for (let k = 0; k < 2; k++) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), boughMat);
      card.position.set(bx, by, bz);
      card.rotation.y = (idx * 0.7) + k * (Math.PI / 2);
      tree.add(card);
    }
  });
  tree.scale.setScalar(scale);
  return tree;
}

// ==================== MAIN HIGH-CRAFT STARLIGHT CANYON CAMP BUILDER ====================
export function buildDetailedStarlightCanyonWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Deep Starry Canyon Valley Floor below (y = -5.6) + Shimmering Moonlit Starlight Creek clearly visible between buttes!
  const valleyY = -5.6;
  group.add(buildGroundDisk(makeMat(0x3a1c22, { roughness: 0.95 }), { radius: 74, y: valleyY }));

  const creekTex = getMoonlitCreekTexture();
  const creekCurvePts = [
    new THREE.Vector3(-19.5, valleyY + 0.08, -28),
    new THREE.Vector3(-6.2, valleyY + 0.08, -19.5),
    new THREE.Vector3(3.4, valleyY + 0.08, -13.2),
    new THREE.Vector3(-3.8, valleyY + 0.08, -8.8),
    new THREE.Vector3(7.2, valleyY + 0.08, -4.5),
  ];
  const creekCurve = new THREE.CatmullRomCurve3(creekCurvePts);
  const creekRibbonPts = creekCurve.getPoints(40);
  const creekPos = [];
  const creekUv = [];
  const creekIdx = [];
  const halfW = 3.1;
  for (let i = 0; i < creekRibbonPts.length; i++) {
    const p = creekRibbonPts[i];
    const next = creekRibbonPts[Math.min(creekRibbonPts.length - 1, i + 1)];
    const prev = creekRibbonPts[Math.max(0, i - 1)];
    const tan = new THREE.Vector3().subVectors(next, prev).normalize();
    const perp = new THREE.Vector3(-tan.z, 0, tan.x);
    creekPos.push(p.x - perp.x * halfW, p.y, p.z - perp.z * halfW);
    creekPos.push(p.x + perp.x * halfW, p.y, p.z + perp.z * halfW);
    const v = i / (creekRibbonPts.length - 1);
    creekUv.push(0, v, 1, v);
    if (i < creekRibbonPts.length - 1) {
      const a = i * 2;
      creekIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const creekGeo = new THREE.BufferGeometry();
  creekGeo.setAttribute('position', new THREE.Float32BufferAttribute(creekPos, 3));
  creekGeo.setAttribute('uv', new THREE.Float32BufferAttribute(creekUv, 2));
  creekGeo.setIndex(creekIdx);
  creekGeo.computeVertexNormals();
  const creekMesh = new THREE.Mesh(
    creekGeo,
    new THREE.MeshBasicMaterial({ map: creekTex, transparent: true, opacity: 0.85, depthWrite: false })
  );
  group.add(creekMesh);

  // 2. HERO PERCH: SCULPTED STRATIFIED RED NAVAJO SANDSTONE OVERLOOK CLIFF LEDGE (flush at y = 0!)
  const stoneTopMat = new THREE.MeshStandardMaterial({ map: getCanyonStoneTopTexture(), roughness: 0.90 });
  const strataMat = new THREE.MeshStandardMaterial({ map: getCanyonCliffStrataTexture(), roughness: 0.92 });

  const topGeo = new THREE.CylinderGeometry(5.65, 5.25, 0.52, 24);
  const tPos = topGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const a = Math.atan2(z, x);
    const n = 1.0 + Math.sin(a * 3 + 0.5) * 0.055 + Math.cos(a * 5 + 1.2) * 0.035;
    tPos.setX(i, x * n);
    tPos.setZ(i, z * n);
  }
  topGeo.computeVertexNormals();
  const cliffTop = new THREE.Mesh(topGeo, [strataMat, stoneTopMat, strataMat]);
  cliffTop.scale.set(1.26, 1.0, 0.78);
  cliffTop.position.set(0, -0.26, 0.12);
  cliffTop.receiveShadow = true;
  group.add(cliffTop);

  // Tiered sandstone overlook cliff walls dropping smoothly into the canyon floor
  for (let i = 0; i < 4; i++) {
    const rTop = 5.25 - i * 0.16;
    const rBot = 5.65 + i * 0.42;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 2.28, 22), strataMat);
    seg.scale.set(1.26, 1.0, 0.80);
    seg.position.set(0, -1.58 - i * 2.1, 0.12);
    seg.rotation.y = i * 0.24;
    group.add(seg);
  }

  // Artisan hand-woven Navajo wool camp blanket + cream woven tassels flush at y = 0.004!
  const campRug = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 0.036, 4.1),
    new THREE.MeshStandardMaterial({ map: getArtisanNavajoRugTexture(), roughness: 0.90 })
  );
  campRug.position.set(0, -0.002, 0.08);
  campRug.receiveShadow = true;
  group.add(campRug);

  const tasselMat = makeMat(0xf0dfc2, { roughness: 0.92 });
  for (const side of [-1, 1]) {
    for (let k = -6; k <= 6; k++) {
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.045), tasselMat);
      fr.position.set(side * 3.34, 0.005, 0.08 + k * 0.30);
      group.add(fr);
    }
  }

  // Faceted weathered sandstone rim boulders hugging the cliff edge (matching the canyon rock style!)
  [
    [-5.65, 0.14, 1.45, 0.56, 0.34, 0.48, 0.4],
    [5.65, 0.14, 1.35, 0.52, 0.34, 0.46, -0.6],
    [-2.75, 0.12, -3.55, 0.62, 0.30, 0.44, 0.2],
    [2.65, 0.12, -3.45, 0.58, 0.28, 0.46, -0.3],
  ].forEach(([rx, ry, rz, sx, sy, sz, rot]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), strataMat);
    b.scale.set(sx, sy, sz);
    b.position.set(rx, ry, rz);
    b.rotation.set(0.18, rot, 0.12);
    group.add(b);
  });

  // 3. COZY CAMPSITE STORYTELLING PROPS (LEFT: GLOWING BELL TENT & FAIRY LIGHTS; RIGHT: CAMPFIRE, TRIPOD KETTLE & GUITAR!)
  const tent = buildGlowingBellTent();
  tent.scale.setScalar(0.92);
  tent.position.set(-4.18, 0, -1.78);
  tent.rotation.y = 0.54;
  group.add(tent);

  // Delicate warm string of camp fairy-lights draped from the tent apex to a slender wooden camp pole!
  const woodPoleMat = makeMat(0x5c3724, { roughness: 0.85 });
  const lightPost = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 1.85, 8), woodPoleMat);
  lightPost.position.set(-2.15, 0.92, -2.92);
  group.add(lightPost);
  const fairyPts = [];
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    const fx = THREE.MathUtils.lerp(-4.18, -2.15, t);
    const fz = THREE.MathUtils.lerp(-1.78, -2.92, t);
    const fy = THREE.MathUtils.lerp(2.08, 1.76, t) - Math.sin(t * Math.PI) * 0.32;
    fairyPts.push(new THREE.Vector3(fx, fy, fz));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fairyPts), 16, 0.010, 5, false), makeMat(0x2a1d1c)));
  const bulbMat = makeEmissiveMat(0xfff4c6, 0xffb845, 1.5, 0.2);
  for (let b = 1; b < fairyPts.length - 1; b += 2) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bulbMat);
    bulb.position.copy(fairyPts[b]);
    bulb.position.y -= 0.04;
    group.add(bulb);
  }

  // Front-left glowing vintage brass hurricane camp lantern
  const lantern = buildBrassHurricaneLantern();
  lantern.position.set(-3.45, 0.0, 1.25);
  group.add(lantern);

  // Right-side stone-ringed campfire + painterly flames + cast-iron tripod kettle!
  const campfire = buildArtisanCampfireAndKettle();
  campfire.root.position.set(3.82, 0, -1.52);
  group.add(campfire.root);

  // Weathered cedar log bench + acoustic guitar + speckled enamel mug framed clearly in the hero view!
  const logProps = buildCampLogAndAcousticProps();
  logProps.scale.setScalar(0.92);
  logProps.position.set(3.96, 0, 0.56);
  logProps.rotation.y = -0.92;
  group.add(logProps);

  // Stacked camp firewood bundle tucked neatly beside the campfire (clear of Navajo rug tassels!)
  const splitWoodMat = makeMat(0x523120, { roughness: 0.90 });
  for (const [wx, wy, wz] of [[2.68, 0.08, -1.35], [2.86, 0.08, -1.35], [2.77, 0.21, -1.35]]) {
    const fw = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.58, 8), splitWoodMat);
    fw.rotation.x = Math.PI / 2;
    fw.rotation.z = 0.25;
    fw.position.set(wx, wy, wz);
    group.add(fw);
  }

  // Flanking sculpted desert juniper/pine silhouettes visibly framing the left & right canyon overlook!
  const pineL = buildDesertPineTree(1.05);
  pineL.position.set(-5.95, -1.35, -5.6);
  group.add(pineL);

  const pineR = buildDesertPineTree(0.98);
  pineR.position.set(6.15, -1.45, -5.8);
  group.add(pineR);

  // 4. MAJESTIC SMOOTHLY-SCULPTED MONUMENT VALLEY CATHEDRAL BUTTES + 360° SEAMLESS CANYON RIM HORIZON!
  [
    // Hero Left West Mitten Butte
    { x: -12.6, z: -21.5, width: 13.8, height: 11.4, depth: 9.2, thumbSide: 1, hasThumb: true, tintColor: 0xffdfd4, seed: 3, rotY: 0.24 },
    // Distant Central Merrick Butte rising cleanly behind the cat & starlit canyon creek!
    { x: 0.4, z: -27.2, width: 12.4, height: 10.2, depth: 8.6, thumbSide: -1, hasThumb: true, tintColor: 0xe6b8b8, seed: 9, rotY: -0.08 },
    // Hero Right East Mitten Butte
    { x: 13.2, z: -20.8, width: 13.6, height: 11.2, depth: 9.0, thumbSide: -1, hasThumb: true, tintColor: 0xf6cfc8, seed: 15, rotY: -0.22 },
    // Wide outer flanking canyon mesas so orbiting left/right reveals endless Monument Valley!
    { x: -26.5, z: -17.5, width: 15.5, height: 10.6, depth: 10.5, thumbSide: -1, hasThumb: false, tintColor: 0xd4a2aa, seed: 21, rotY: 0.48 },
    { x: 26.8, z: -17.0, width: 15.5, height: 10.8, depth: 10.5, thumbSide: 1, hasThumb: false, tintColor: 0xd4a2aa, seed: 27, rotY: -0.46 },
  ].forEach((cfg) => {
    const butte = buildStarlightMittenButte(cfg);
    butte.position.set(cfg.x, valleyY, cfg.z);
    butte.rotation.y = cfg.rotY;
    group.add(butte);
  });

  // 360° Continuous Cylindrical Midnight Canyon Rim Horizon (ZERO vertical cutoff edges at ANY orbit angle!)
  const rimCylGeo = new THREE.CylinderGeometry(46, 46, 11.0, 72, 2, true);
  const rPos = rimCylGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const rx = rPos.getX(i);
    const ry = rPos.getY(i);
    const rz = rPos.getZ(i);
    if (ry > 0) {
      const ang = Math.atan2(rz, rx);
      rPos.setY(i, 3.6 + Math.sin(ang * 5) * 1.15 + Math.cos(ang * 11 + 0.7) * 0.65);
    }
  }
  rimCylGeo.computeVertexNormals();
  const canyonRim = new THREE.Mesh(rimCylGeo, makeMat(0x281526, { roughness: 0.96, side: THREE.BackSide }));
  canyonRim.position.set(0, valleyY + 1.2, 0);
  group.add(canyonRim);

  // 5. HIGH-ALTITUDE MILKY WAY, RADIANT CRESCENT MOON, SHOOTING STAR & WARM EMBER LIGHT!
  group.add(buildMilkyWayBand({ y: 9.8, z: -34.0, tiltZ: 0.12, opacity: 0.48 }));

  const moonGrp = new THREE.Group();
  moonGrp.position.set(6.8, 5.2, -23.5);
  const cMoonShape = new THREE.Shape();
  cMoonShape.absarc(0, 0, 1.05, 0.35, Math.PI * 1.65, false);
  cMoonShape.absarc(0.46, 0.10, 0.86, Math.PI * 1.52, 0.48, true);
  moonGrp.add(new THREE.Mesh(
    new THREE.ShapeGeometry(cMoonShape, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff3c8, side: THREE.DoubleSide })
  ));
  const moonHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({
      map: getSoftHaloTexture('255, 232, 170'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  moonHalo.position.z = -0.15;
  moonGrp.add(moonHalo);
  group.add(moonGrp);

  // Subtle occasional shooting star gliding cleanly across the upper starry canyon sky!
  const shootStar = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  shootStar.position.set(-4, 7.6, -26);
  shootStar.rotation.z = -0.34;
  group.add(shootStar);

  const campLight = new THREE.PointLight(0xff9436, 3.1, 20, 1.45);
  campLight.position.set(3.4, 2.0, -0.8);
  group.add(campLight);

  const tentLight = new THREE.PointLight(0xffb454, 1.8, 14, 1.5);
  tentLight.position.set(-3.4, 1.6, -0.5);
  group.add(tentLight);

  const stars = addStarfield(group, 136, 0xfff4d4, 3.6);
  const embers = addFloatingMotes(group, {
    count: 38,
    color: 0xffad3c,
    size: 0.056,
    spreadX: 8.6,
    minY: 0.2,
    maxY: 5.2,
    zCenter: -1.4,
    zSpread: 5.5,
  });

  animItems.push((t) => {
    campfire.update(t);
    creekTex.offset.y = -(t * 0.08) % 1;
    campLight.intensity = 2.95 + Math.sin(t * 8.4) * 0.36 + Math.cos(t * 13.1) * 0.14;
    tentLight.intensity = 1.72 + Math.sin(t * 2.4) * 0.12;

    // Gentle shooting star every 9.5 seconds across upper sky
    const cycle = t % 9.5;
    if (cycle < 1.1) {
      const u = cycle / 1.1;
      shootStar.position.set(-7.5 + u * 11.5, 7.8 - u * 3.8, -26);
      shootStar.material.opacity = Math.sin(u * Math.PI) * 0.85;
    } else {
      shootStar.material.opacity = 0;
    }

    embers.forEach((e) => {
      const d = e.userData;
      e.position.y = ((d.by + t * 0.46) % 5.0) + 0.25;
      e.position.x = d.bx + Math.sin(t * 1.2 + d.phase) * 0.42;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.68 + Math.sin(t * 2.8 + st.userData.phase) * 0.32)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
