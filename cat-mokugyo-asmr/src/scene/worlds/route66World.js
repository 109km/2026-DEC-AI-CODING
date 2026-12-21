import * as THREE from 'three';
import { makeMat, makeEmissiveMat, addFloatingMotes } from './worldHelpers.js';

// ==================== CACHED PROCEDURAL PBR TEXTURES (0 KB BINARY ASSETS!) ====================

let twilightDomeTexCache = null;
function getTwilightDomeTexture() {
  if (twilightDomeTexCache) return twilightDomeTexCache;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#4f4378');
  g.addColorStop(0.22, '#725d94');
  g.addColorStop(0.37, '#b56f92');
  g.addColorStop(0.46, '#ea927c');
  g.addColorStop(0.51, '#ffbe82');
  g.addColorStop(0.56, '#c46c6d');
  g.addColorStop(0.64, '#6d4153');
  g.addColorStop(0.76, '#4b3140');
  g.addColorStop(1.0, '#362130');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);

  // Subtle upper twilight stars
  for (let i = 0; i < 65; i++) {
    const sx = (i * 37 + 7) % 64;
    const sy = 14 + ((i * 71) % 160);
    const a = 0.25 + ((i * 23) % 60) / 100;
    ctx.fillStyle = `rgba(255, 246, 234, ${a.toFixed(2)})`;
    ctx.fillRect(sx, sy, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  twilightDomeTexCache = tex;
  return tex;
}

let desertGroundTexCache = null;
function getMojaveGroundTexture() {
  if (desertGroundTexCache) return desertGroundTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const rg = ctx.createRadialGradient(256, 256, 24, 256, 256, 256);
  rg.addColorStop(0.0, '#784e58');
  rg.addColorStop(0.34, '#664350');
  rg.addColorStop(0.68, '#533745');
  rg.addColorStop(1.0, '#4b3140');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 512);

  // Soft wind-blown Mojave sand dunes & warm dusty grit
  for (let i = 0; i < 180; i++) {
    const x = ((i * 97) % 480) + 16;
    const y = ((i * 61) % 480) + 16;
    const w = 26 + (i % 64);
    const h = 4 + (i % 8);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(205, 134, 108, 0.11)' : 'rgba(38, 18, 34, 0.12)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, (i % 5 - 2) * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  desertGroundTexCache = tex;
  return tex;
}

let r66RoadTexCache = null;
function getRoute66RoadTexture() {
  if (r66RoadTexCache) return r66RoadTexCache;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 256);

  const shoulder = ctx.createLinearGradient(0, 0, 0, 256);
  shoulder.addColorStop(0.0, 'rgba(104, 68, 80, 0.0)');
  shoulder.addColorStop(0.09, 'rgba(110, 72, 82, 0.72)');
  shoulder.addColorStop(0.16, 'rgba(46, 39, 56, 0.97)');
  shoulder.addColorStop(0.50, 'rgba(38, 33, 50, 0.99)');
  shoulder.addColorStop(0.84, 'rgba(46, 39, 56, 0.97)');
  shoulder.addColorStop(0.91, 'rgba(110, 72, 82, 0.72)');
  shoulder.addColorStop(1.0, 'rgba(104, 68, 80, 0.0)');
  ctx.fillStyle = shoulder;
  ctx.fillRect(0, 0, 1024, 256);

  for (let i = 0; i < 2400; i++) {
    const gx = (i * 197 + 13) % 1024;
    const gy = 34 + ((i * 89 + 7) % 188);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 200, 0.045)' : 'rgba(16, 12, 24, 0.09)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  ctx.fillStyle = 'rgba(244, 232, 220, 0.58)';
  ctx.fillRect(0, 46, 1024, 4);
  ctx.fillRect(0, 206, 1024, 4);

  ctx.fillStyle = 'rgba(248, 200, 86, 0.90)';
  for (let x = 18; x < 1024; x += 96) {
    ctx.beginPath();
    ctx.roundRect(x, 124, 52, 8, 3);
    ctx.fill();
  }

  // Subtle pink & cyan diner neon reflection pool on the twilight road!
  const neonGlow = ctx.createRadialGradient(600, 68, 12, 600, 96, 240);
  neonGlow.addColorStop(0, 'rgba(255, 118, 168, 0.24)');
  neonGlow.addColorStop(0.5, 'rgba(104, 236, 232, 0.11)');
  neonGlow.addColorStop(1, 'rgba(255, 118, 168, 0)');
  ctx.fillStyle = neonGlow;
  ctx.fillRect(280, 36, 660, 180);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  r66RoadTexCache = tex;
  return tex;
}

let softShadowTexCache = null;
function getSoftShadowTexture() {
  if (softShadowTexCache) return softShadowTexCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(24, 12, 24, 0.62)');
  g.addColorStop(0.55, 'rgba(28, 14, 28, 0.30)');
  g.addColorStop(1.0, 'rgba(28, 14, 28, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  softShadowTexCache = tex;
  return tex;
}

let sunHaloTexCache = null;
function getSunHaloTexture() {
  if (sunHaloTexCache) return sunHaloTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 126);
  g.addColorStop(0.0, 'rgba(255, 228, 162, 0.65)');
  g.addColorStop(0.38, 'rgba(255, 166, 122, 0.34)');
  g.addColorStop(0.72, 'rgba(255, 116, 152, 0.12)');
  g.addColorStop(1.0, 'rgba(255, 116, 152, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  sunHaloTexCache = tex;
  return tex;
}

// High-craft glowing neon "ROUTE 66 / CAT DINER" marquee sign face texture
let dinerMarqueeTexCache = null;
function getDinerMarqueeTexture() {
  if (dinerMarqueeTexCache) return dinerMarqueeTexCache;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 448;
  const ctx = c.getContext('2d');

  // Deep retro twilight-plum metal backing with subtle vertical metallic sheen
  const bg = ctx.createLinearGradient(0, 0, 0, 448);
  bg.addColorStop(0, '#3a234a');
  bg.addColorStop(0.5, '#2b193c');
  bg.addColorStop(1, '#201230');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 448);

  // Inner soft pink-cyan neon bounce glow
  const glow = ctx.createRadialGradient(512, 235, 30, 512, 235, 440);
  glow.addColorStop(0, 'rgba(255, 92, 148, 0.32)');
  glow.addColorStop(0.65, 'rgba(84, 240, 234, 0.12)');
  glow.addColorStop(1, 'rgba(32, 18, 48, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 448);

  // Glowing cyan double inner trim line
  ctx.strokeStyle = '#7bfcf6';
  ctx.lineWidth = 10;
  ctx.shadowColor = '#2ee8e0';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.roundRect(26, 26, 972, 396, 48);
  ctx.stroke();

  // Top line: "ROUTE 66" in coral-pink neon
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 108px "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif';
  ctx.shadowColor = '#ff3678';
  ctx.shadowBlur = 34;
  ctx.fillStyle = '#ff8bb0';
  ctx.fillText('ROUTE 66', 512, 134);
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#fff0f5';
  ctx.fillText('ROUTE 66', 512, 134);

  // Cute neon divider stars
  ctx.font = '700 44px sans-serif';
  ctx.shadowColor = '#32f0e8';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#a8fffb';
  ctx.fillText('★', 132, 132);
  ctx.fillText('★', 892, 132);

  // Main hero title: "CAT DINER" in luminous pink-white neon
  ctx.font = '900 156px "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif';
  ctx.shadowColor = '#ff2e74';
  ctx.shadowBlur = 42;
  ctx.fillStyle = '#ff6b9d';
  ctx.fillText('CAT DINER', 512, 304);
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#fff5f8';
  ctx.fillText('CAT DINER', 512, 304);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  dinerMarqueeTexCache = tex;
  return tex;
}

// Brushed stainless-steel ribbed siding texture with cherry-red Art-Deco pinstripes
let chromeRibTexCache = null;
function getBrushedChromeRibTexture() {
  if (chromeRibTexCache) return chromeRibTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#dce3ee');
  g.addColorStop(0.25, '#a8b2c6');
  g.addColorStop(0.55, '#d2d8e4');
  g.addColorStop(0.85, '#8e97ad');
  g.addColorStop(1.0, '#72798f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Horizontal ribbed fluting + twin Art-Deco crimson accent stripes
  for (let y = 16; y < 248; y += 22) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = 'rgba(42, 36, 58, 0.28)';
    ctx.fillRect(0, y + 6, 512, 4);
  }
  ctx.fillStyle = '#c8344b';
  ctx.fillRect(0, 120, 512, 16);
  ctx.fillRect(0, 164, 512, 16);
  ctx.fillRect(0, 208, 512, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  chromeRibTexCache = tex;
  return tex;
}

// Concrete sidewalk slab texture with clean expansion joints & subtle warm twilight bounce
let sidewalkTexCache = null;
function getSidewalkTexture() {
  if (sidewalkTexCache) return sidewalkTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c6aba2';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle dusty sandstone speckles
  for (let i = 0; i < 800; i++) {
    const x = (i * 131) % 512;
    const y = (i * 83) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 232, 214, 0.14)' : 'rgba(66, 42, 54, 0.12)';
    ctx.fillRect(x, y, 3, 3);
  }
  // Expansion joint grid lines
  ctx.strokeStyle = 'rgba(84, 58, 68, 0.45)';
  ctx.lineWidth = 3;
  for (let x = 64; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  sidewalkTexCache = tex;
  return tex;
}

// Checkered diner floor & entrance step texture
let checkerTexCache = null;
function getCheckerTexture() {
  if (checkerTexCache) return checkerTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const s = 32;
  for (let y = 0; y < 256; y += s) {
    for (let x = 0; x < 256; x += s) {
      ctx.fillStyle = ((x / s + y / s) % 2 === 0) ? '#f6efe4' : '#2c2834';
      ctx.fillRect(x, y, s, s);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  checkerTexCache = tex;
  return tex;
}

// Weathered vintage metal "US ROUTE 66" shield texture mapped cleanly onto a sculpted shield!
let r66ShieldTexCache = null;
function getRoute66ShieldTexture() {
  if (r66ShieldTexCache) return r66ShieldTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Weathered dark charcoal enamel with subtle warm rust edge tint
  const bg = ctx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#362e2d');
  bg.addColorStop(0.55, '#252126');
  bg.addColorStop(1, '#3b2c2a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Cream border & horizontal bar
  ctx.strokeStyle = '#f2e6cf';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 220, 220);
  ctx.fillStyle = '#f2e6cf';
  ctx.fillRect(22, 82, 212, 8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f7ecd6';
  ctx.font = '900 42px "Arial Black", sans-serif';
  ctx.fillText('US', 128, 52);
  ctx.font = '800 30px "Arial Black", sans-serif';
  ctx.fillText('ROUTE', 128, 114);
  ctx.font = '900 104px "Arial Black", sans-serif';
  ctx.fillText('66', 128, 184);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  r66ShieldTexCache = tex;
  return tex;
}

// Warm cozy 1950s Diner Interior Wall CanvasTexture (wood wainscot, turquoise backsplash, retro posters & golden booth glow!)
let dinerInteriorTexCache = null;
function getDinerInteriorTexture() {
  if (dinerInteriorTexCache) return dinerInteriorTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Warm honey-amber ceiling & upper wall glow
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#c87c4a');
  g.addColorStop(0.22, '#f5c27b');
  g.addColorStop(0.65, '#ffe0a6');
  g.addColorStop(1.0, '#d88e5a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Retro mint-turquoise ceramic tile backsplash band across mid-wall
  ctx.fillStyle = '#4eb0ad';
  ctx.fillRect(0, 128, 512, 56);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 128);
    ctx.lineTo(x, 184);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 156);
  ctx.lineTo(512, 156);
  ctx.stroke();

  // Warm chrome trim strip & cherry-red vinyl wainscot below
  ctx.fillStyle = '#e8edf5';
  ctx.fillRect(0, 122, 512, 6);
  ctx.fillStyle = '#a83448';
  ctx.fillRect(0, 184, 512, 72);

  // Cute framed retro diner menu boards & neon cat-milkshake signs along the upper wall
  [
    [54, 42, 78, 62, '#2d1c3d', '#ff7ba8'],
    [186, 40, 108, 64, '#243a44', '#72f2ea'],
    [348, 42, 92, 62, '#3a2234', '#ffd06b'],
  ].forEach(([x, y, w, h, bg, accent]) => {
    ctx.fillStyle = '#f2e8dc';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(x + 12, y + 14, w - 24, 10);
    ctx.fillStyle = '#fff3e6';
    ctx.fillRect(x + 16, y + 32, w - 32, 6);
    ctx.fillRect(x + 22, y + 44, w - 44, 6);
  });

  // Soft warm sconce pools along the upper wall
  for (const sx of [100, 256, 412]) {
    const sg = ctx.createRadialGradient(sx, 74, 8, sx, 84, 82);
    sg.addColorStop(0, 'rgba(255, 245, 200, 0.45)');
    sg.addColorStop(1, 'rgba(255, 245, 200, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx - 82, 0, 164, 170);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  dinerInteriorTexCache = tex;
  return tex;
}

// Stratified Monument Valley terracotta canyon rock texture (rich layered sedimentary bands & vertical cliff shading!)
let mesaStrataTexCache = null;
function getMesaStrataTexture() {
  if (mesaStrataTexCache) return mesaStrataTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#d98569');
  g.addColorStop(0.22, '#be685b');
  g.addColorStop(0.46, '#9c4f53');
  g.addColorStop(0.74, '#763e4d');
  g.addColorStop(1.0, '#4f3041');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Organic painterly sedimentary strata bands
  [
    [14, 12, 'rgba(255, 198, 152, 0.20)'],
    [40, 18, 'rgba(54, 22, 36, 0.16)'],
    [76, 14, 'rgba(246, 162, 120, 0.18)'],
    [110, 20, 'rgba(46, 20, 34, 0.16)'],
    [152, 16, 'rgba(232, 138, 108, 0.14)'],
    [186, 18, 'rgba(42, 18, 32, 0.15)'],
  ].forEach(([y, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, y, 512, h);
  });
  // Soft vertical canyon erosion flutes
  for (let x = 10; x < 512; x += 26) {
    const gr = ctx.createLinearGradient(x, 0, x + 14, 0);
    gr.addColorStop(0, 'rgba(40, 16, 30, 0.0)');
    gr.addColorStop(0.5, 'rgba(40, 16, 30, 0.14)');
    gr.addColorStop(1, 'rgba(40, 16, 30, 0.0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, 0, 14, 140 + (x % 60));
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  mesaStrataTexCache = tex;
  return tex;
}

// Retro 1957 Convertible Ribbed Burgundy Carpet + Quilted Cream-Leather Center Mat Texture
let cabinMatTexCache = null;
function getConvertibleCabinMatTexture() {
  if (cabinMatTexCache) return cabinMatTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich cherry-burgundy velour base
  const bg = ctx.createRadialGradient(256, 256, 30, 256, 256, 320);
  bg.addColorStop(0, '#9a283c');
  bg.addColorStop(0.65, '#7e1e30');
  bg.addColorStop(1, '#5e1423');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Fine horizontal automotive carpet ribbing
  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,220,210,0.06)' : 'rgba(20,5,12,0.12)';
    ctx.fillRect(0, y, 512, 3);
  }

  // Bespoke 1950s Cream-and-Gold Diamond-Quilted Center Lounge Mat under the cat & instruments!
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(86, 108, 340, 296, 38);
  ctx.fillStyle = '#f6e7cc';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d42238';
  ctx.stroke();
  ctx.clip();

  // Soft diamond stitching pattern
  ctx.strokeStyle = 'rgba(182, 134, 96, 0.34)';
  ctx.lineWidth = 2;
  for (let i = -320; i < 640; i += 34) {
    ctx.beginPath();
    ctx.moveTo(i, 90);
    ctx.lineTo(i + 320, 420);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + 320, 90);
    ctx.lineTo(i, 420);
    ctx.stroke();
  }
  ctx.restore();

  // Inner cream piping line
  ctx.strokeStyle = 'rgba(255, 245, 224, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(100, 122, 312, 268, 28);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cabinMatTexCache = tex;
  return tex;
}

// Retro 1957 Pleated Cream & Crimson Leather Bench Seat Texture
let leatherPleatTexCache = null;
function getPleatedLeatherTexture() {
  if (leatherPleatTexCache) return leatherPleatTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f7ebd4';
  ctx.fillRect(0, 0, 512, 256);

  // Soft vertical vintage tuck-and-roll leather pleats
  for (let x = 0; x < 512; x += 32) {
    const pg = ctx.createLinearGradient(x, 0, x + 32, 0);
    pg.addColorStop(0.0, '#d8c29e');
    pg.addColorStop(0.18, '#fbf2e0');
    pg.addColorStop(0.50, '#fff9ec');
    pg.addColorStop(0.84, '#ead7b7');
    pg.addColorStop(1.0, '#cbb28c');
    ctx.fillStyle = pg;
    ctx.fillRect(x, 0, 32, 256);
  }
  // Classic cherry-red horizontal shoulder accent stripe with chrome piping
  ctx.fillStyle = '#c4243a';
  ctx.fillRect(0, 26, 512, 28);
  ctx.fillStyle = '#f8f4ee';
  ctx.fillRect(0, 22, 512, 4);
  ctx.fillRect(0, 54, 512, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  leatherPleatTexCache = tex;
  return tex;
}

// Retro 1950s Gas Pump Analog Price & Gallons Meter Dial Texture
let gasDialTexCache = null;
function getGasPumpDialTexture() {
  if (gasDialTexCache) return gasDialTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f9eed5';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#332830';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b92638';
  ctx.font = '800 22px Arial, sans-serif';
  ctx.fillText('THIS SALE', 128, 48);

  // Black mechanical roller windows
  ctx.fillStyle = '#1e1b22';
  ctx.fillRect(36, 62, 184, 46);
  ctx.fillStyle = '#fff5dc';
  ctx.font = '900 34px "Courier New", monospace';
  ctx.fillText('$ 1 . 4 5', 128, 96);

  ctx.fillStyle = '#332830';
  ctx.font = '800 20px Arial, sans-serif';
  ctx.fillText('GALLONS', 128, 140);
  ctx.fillStyle = '#1e1b22';
  ctx.fillRect(46, 152, 164, 42);
  ctx.fillStyle = '#ffe59c';
  ctx.font = '900 32px "Courier New", monospace';
  ctx.fillText('0 5 . 0', 128, 183);

  ctx.fillStyle = '#b92638';
  ctx.font = '800 18px Arial, sans-serif';
  ctx.fillText('29¢ PER GALLON', 128, 226);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  gasDialTexCache = tex;
  return tex;
}

// Glowing Vintage Milk-Glass "66 GAS" Pump Globe Emblem Texture
let gasGlobeTexCache = null;
function getGasGlobeTexture() {
  if (gasGlobeTexCache) return gasGlobeTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 124);
  g.addColorStop(0, '#fffdf0');
  g.addColorStop(0.76, '#ffe9b2');
  g.addColorStop(1, '#f4bc68');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#c82538';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c82538';
  ctx.font = '900 32px Arial, sans-serif';
  ctx.fillText('ROUTE', 128, 86);
  ctx.fillStyle = '#231c28';
  ctx.font = '900 84px "Arial Black", sans-serif';
  ctx.fillText('66', 128, 152);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  gasGlobeTexCache = tex;
  return tex;
}

// Warm Illuminated 1950s Chrome-Framed Glass Diner Door Texture (with specular streaks & "OPEN" sign!)
let dinerDoorTexCache = null;
function getDinerDoorGlassTexture() {
  if (dinerDoorTexCache) return dinerDoorTexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#f4b56a');
  g.addColorStop(0.55, '#ffd894');
  g.addColorStop(1, '#c97c46');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle interior checkered floor hint + warm booth silhouette behind glass
  ctx.fillStyle = 'rgba(130, 56, 62, 0.25)';
  ctx.fillRect(0, 210, 256, 174);

  // Diagonal glossy glass specular reflections
  ctx.fillStyle = 'rgba(255, 252, 240, 0.26)';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(90, 0);
  ctx.lineTo(0, 180);
  ctx.lineTo(0, 110);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(140, 0);
  ctx.lineTo(175, 0);
  ctx.lineTo(20, 310);
  ctx.lineTo(0, 310);
  ctx.closePath();
  ctx.fill();

  // Glowing pink-and-cyan "OPEN" neon window sign positioned cleanly on the RIGHT door glass pane (clear of center stile!)
  ctx.fillStyle = '#2b183a';
  ctx.beginPath();
  ctx.roundRect(142, 82, 102, 52, 11);
  ctx.fill();
  ctx.strokeStyle = '#6cf8f2';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 28px "Arial Rounded MT Bold", Arial, sans-serif';
  ctx.shadowColor = '#ff3678';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ff98be';
  ctx.fillText('OPEN', 193, 109);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3f8';
  ctx.fillText('OPEN', 193, 109);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  dinerDoorTexCache = tex;
  return tex;
}

// 1957 Convertible Chrome Dashboard Instrument Cluster Texture
let dashGaugeTexCache = null;
function getDashGaugeTexture() {
  if (dashGaugeTexCache) return dashGaugeTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4dce8';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#26202e';
  ctx.fillRect(10, 14, 492, 100);

  // Three circular retro chrome gauges
  for (const [gx, rad] of [[118, 36], [202, 26], [42, 24]]) {
    ctx.fillStyle = '#f8eed4';
    ctx.beginPath();
    ctx.arc(gx, 64, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cfd9e8';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#d42238';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, 64);
    ctx.lineTo(gx + rad * 0.55, 64 - rad * 0.45);
    ctx.stroke();
  }
  // Vintage chrome radio speaker grille in center
  ctx.fillStyle = '#c8d2e2';
  for (let y = 32; y <= 92; y += 12) {
    ctx.fillRect(264, y, 118, 5);
  }
  // Chrome glovebox handle on right
  ctx.fillStyle = '#e8eef8';
  ctx.fillRect(420, 54, 52, 16);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  dashGaugeTexCache = tex;
  return tex;
}

// ==================== SHAPE & GEOMETRY HELPERS ====================

function makeRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rr = Math.min(r, hw, hh);
  s.moveTo(-hw + rr, -hh);
  s.lineTo(hw - rr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  s.lineTo(hw, hh - rr);
  s.quadraticCurveTo(hw, hh, hw - rr, hh);
  s.lineTo(-hw + rr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  s.lineTo(-hw, -hh + rr);
  s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  return s;
}

function makeRoundedPerimeterCurve(w, h, r, y) {
  const hw = w / 2;
  const hh = h / 2;
  const rr = Math.min(r, hw, hh);
  const pts = [];
  const corners = [
    { cx: hw - rr, cz: hh - rr, a0: 0, a1: Math.PI / 2 },
    { cx: -hw + rr, cz: hh - rr, a0: Math.PI / 2, a1: Math.PI },
    { cx: -hw + rr, cz: -hh + rr, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: hw - rr, cz: -hh + rr, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];
  for (const cn of corners) {
    for (let i = 0; i <= 6; i++) {
      const a = cn.a0 + (cn.a1 - cn.a0) * (i / 6);
      pts.push(new THREE.Vector3(cn.cx + Math.cos(a) * rr, y, cn.cz + Math.sin(a) * rr));
    }
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

// Painted weathered concrete/asphalt Diner Drive-In Parking Bay texture (cleanly off the highway!)
let parkingBayTexCache = null;
function getParkingBayTexture() {
  if (parkingBayTexCache) return parkingBayTexCache;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // Softly feathered worn twilight drive-in lot apron
  const rg = ctx.createRadialGradient(256, 256, 70, 256, 256, 254);
  rg.addColorStop(0.0, 'rgba(78, 60, 74, 0.94)');
  rg.addColorStop(0.68, 'rgba(72, 54, 68, 0.88)');
  rg.addColorStop(0.88, 'rgba(84, 58, 70, 0.45)');
  rg.addColorStop(1.0, 'rgba(84, 58, 70, 0.0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle paved lot speckles
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 1200; i++) {
    const gx = (i * 173 + 9) % 512;
    const gy = (i * 97 + 17) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 200, 0.05)' : 'rgba(24, 14, 28, 0.08)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Crisp weathered white painted diner parking stall stripes framing the parked convertible!
  ctx.strokeStyle = 'rgba(248, 236, 222, 0.65)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.strokeRect(58, 134, 396, 244);

  // Subtle pink/cyan diner neon reflection pool on the lot behind the car
  const glow = ctx.createRadialGradient(310, 96, 12, 310, 120, 180);
  glow.addColorStop(0, 'rgba(255, 118, 168, 0.22)');
  glow.addColorStop(0.55, 'rgba(104, 236, 232, 0.10)');
  glow.addColorStop(1, 'rgba(255, 118, 168, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(60, 0, 420, 260);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  parkingBayTexCache = tex;
  return tex;
}

// ==================== 1. INTACT FULL-LENGTH SCULPTED 1957 CHERRY-RED BEL AIR CONVERTIBLE ====================
// Oriented in classic full side-profile (facing +X right, slightly angled toward camera) so the ENTIRE intact car
// — front bumper/grille/headlights, long hood, wrap-around chrome windshield & dashboard/steering wheel, open cabin
// with side doors & two-tone cream coves, rear trunk deck, sweeping twin tailfins, rear bumper & 4 whitewall wheels —
// is 100% visible, while both Solo Cat and all 7 Band Cats ride comfortably inside the open convertible cabin!
function buildSculpted1957Convertible() {
  const car = new THREE.Group();
  car.rotation.y = -0.09; // Gentle 3/4 parking angle showing both full side profile & iconic front grille/headlights!

  const cherryRed = new THREE.MeshPhysicalMaterial({
    color: 0xd42238,
    roughness: 0.16,
    metalness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const deepCherry = new THREE.MeshPhysicalMaterial({
    color: 0x991628,
    roughness: 0.26,
    metalness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
  const creamCove = new THREE.MeshPhysicalMaterial({
    color: 0xfbf2df,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.7,
    clearcoatRoughness: 0.14,
  });
  const creamLeather = makeMat(0xf7ebd4, { roughness: 0.68 });
  const leatherStitch = makeMat(0xe5cfa8, { roughness: 0.76 });
  const cabinCarpet = makeMat(0x8a2434, { roughness: 0.86 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    emissive: 0x5c6b7e,
    emissiveIntensity: 0.36,
    roughness: 0.16,
    metalness: 0.64,
  });
  const goldBadgeMat = new THREE.MeshStandardMaterial({
    color: 0xffd25a,
    emissive: 0x8a5b14,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    metalness: 0.78,
  });
  const darkGrilleMat = makeMat(0x1e1a26, { roughness: 0.72, metalness: 0.2 });
  const tireMat = makeMat(0x211e27, { roughness: 0.86 });
  const whitewallMat = makeMat(0xfaf5eb, { roughness: 0.52 });
  const headlightMat = makeEmissiveMat(0xfff9dd, 0xffe08a, 1.45, 0.15);
  const taillightMat = makeEmissiveMat(0xff4a5c, 0xff162e, 1.35, 0.18);
  const windshieldMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbefff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  });

  // A. MAIN FULL-LENGTH LOWER CHASSIS HULL (11.2 long x 4.25 wide -> spacious open cabin for ALL 7 Band Cats!)
  // Top flat cabin deck sits cleanly at y = -0.02 so Solo Cat and all 7 Band Cats stand flush at y = 0.00!
  const lowerHullGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(11.15, 4.1, 0.82), {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.18,
    bevelSegments: 5,
    curveSegments: 16,
  });
  lowerHullGeo.rotateX(Math.PI / 2);
  const lowerHull = new THREE.Mesh(lowerHullGeo, cherryRed);
  lowerHull.position.set(0.1, -0.18, 0);
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  car.add(lowerHull);

  // Dark-cherry lower rocker underbody skirt
  const skirtGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.8, 3.85, 0.74), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 12,
  });
  skirtGeo.rotateX(Math.PI / 2);
  const skirt = new THREE.Mesh(skirtGeo, deepCherry);
  skirt.position.set(0.1, -1.04, 0);
  car.add(skirt);

  // B. OPEN CONVERTIBLE CABIN FLOOR, SIDE DOOR SILLS, TUFTED SEAT BACKREST & DASHBOARD! (x in [-3.20..+3.15])
  const cabinFloorMat = new THREE.MeshStandardMaterial({
    map: getConvertibleCabinMatTexture(),
    roughness: 0.78,
  });
  const cabinFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.25, 3.62), cabinFloorMat);
  cabinFloor.rotation.x = -Math.PI / 2;
  cabinFloor.position.set(-0.02, -0.002, 0);
  cabinFloor.receiveShadow = true;
  car.add(cabinFloor);
  // Subtle brushed chrome interior door sill threshold trim plates
  for (const side of [-1, 1]) {
    const sillPlate = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.015, 0.14), chromeMat);
    sillPlate.position.set(-0.02, 0.004, side * 1.76);
    car.add(sillPlate);
  }

  // Sculpted side door upper rails (front +Z sill slightly lower so cat paws & wooden fish stay 100% clear!)
  for (const side of [-1, 1]) {
    const sillH = side > 0 ? 0.22 : 0.34;
    const doorSill = new THREE.Mesh(new THREE.BoxGeometry(6.3, sillH, 0.24), cherryRed);
    doorSill.position.set(-0.02, sillH / 2 - 0.04, side * 1.96);
    doorSill.castShadow = true;
    car.add(doorSill);

    // Chrome top beltline strip along each door + full side flank!
    const beltCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.35, 0.22, side * 2.02),
      new THREE.Vector3(-3.1, 0.22, side * 2.05),
      new THREE.Vector3(0.0, side > 0 ? 0.16 : 0.24, side * 2.07),
      new THREE.Vector3(3.15, 0.26, side * 2.04),
      new THREE.Vector3(5.38, 0.18, side * 1.98),
    ]);
    car.add(new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 32, 0.048, 8, false), chromeMat));

    // Iconic 1957 Two-Tone Cream Side Cove Panel framed by a sweeping chrome spear along BOTH flanks!
    const coveShape = new THREE.Shape();
    coveShape.moveTo(-4.95, -0.18);
    coveShape.quadraticCurveTo(-1.0, -0.26, 2.75, -0.08);
    coveShape.quadraticCurveTo(3.15, 0.02, 2.75, 0.14);
    coveShape.quadraticCurveTo(-1.2, 0.28, -4.95, 0.22);
    coveShape.quadraticCurveTo(-5.2, 0.02, -4.95, -0.18);
    const coveGeo = new THREE.ExtrudeGeometry(coveShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    const cove = new THREE.Mesh(coveGeo, creamCove);
    cove.position.set(0.0, -0.56, side > 0 ? 2.18 : -2.23);
    car.add(cove);

    // Lower gleaming chrome rocker molding strip along both full sides
    const rockerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.05, -0.96, side * 2.18),
      new THREE.Vector3(0.1, -0.96, side * 2.22),
      new THREE.Vector3(5.18, -0.96, side * 2.18),
    ]);
    car.add(new THREE.Mesh(new THREE.TubeGeometry(rockerCurve, 18, 0.055, 8, false), chromeMat));

    // Sculpted chrome exterior door handle & retro wing mirror on front door!
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.36, 5, 8), chromeMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0.45, -0.18, side * 2.26);
    car.add(handle);

    const mStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.26, 8), chromeMat);
    mStalk.rotation.x = side * 0.3;
    mStalk.position.set(3.05, 0.26, side * 2.08);
    car.add(mStalk);
    const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), chromeMat);
    mHead.scale.set(0.7, 0.85, 1.25);
    mHead.position.set(3.05, 0.4, side * 2.16);
    car.add(mHead);
  }

  // Plush cohesive sculpted 1957 tuck-and-roll pleated leather bench backrest tucked cleanly on the rear (-X)!
  const rearSeatGrp = new THREE.Group();
  rearSeatGrp.position.set(-3.08, 0.24, 0);
  const pleatedMat = new THREE.MeshStandardMaterial({
    map: getPleatedLeatherTexture(),
    roughness: 0.62,
  });
  const benchGeo = new THREE.BoxGeometry(0.38, 0.66, 3.48, 4, 4, 16);
  const benchMesh = new THREE.Mesh(benchGeo, pleatedMat);
  benchMesh.rotation.z = 0.22;
  benchMesh.castShadow = true;
  rearSeatGrp.add(benchMesh);
  // Smooth rounded cream top roll & chrome shoulder trim bar across the rear seat
  const topRoll = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 3.16, 8, 14), creamLeather);
  topRoll.rotation.x = Math.PI / 2;
  topRoll.position.set(-0.08, 0.34, 0);
  topRoll.castShadow = true;
  rearSeatGrp.add(topRoll);
  const seatChromeBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 3.24, 6, 10), chromeMat);
  seatChromeBar.rotation.x = Math.PI / 2;
  seatChromeBar.position.set(0.12, 0.42, 0);
  rearSeatGrp.add(seatChromeBar);
  car.add(rearSeatGrp);

  // Sleek folded cream convertible soft-top boot cover perched right behind the rear seat (-X)!
  const bootGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.62, 3.55, 0.24), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  bootGeo.rotateX(Math.PI / 2);
  const bootCover = new THREE.Mesh(bootGeo, creamLeather);
  bootCover.position.set(-3.56, 0.56, 0);
  bootCover.castShadow = true;
  car.add(bootCover);

  // C. SCULPTED FRONT HOOD (+X = +3.25..+5.70), EXACT-FIT PANORAMIC WINDSHIELD, DASHBOARD & STEERING WHEEL!
  const hoodGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(2.5, 3.88, 0.65), {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.14,
    bevelSegments: 5,
    curveSegments: 14,
  });
  hoodGeo.rotateX(Math.PI / 2);
  const hood = new THREE.Mesh(hoodGeo, cherryRed);
  hood.position.set(4.42, 0.34, 0);
  hood.castShadow = true;
  hood.receiveShadow = true;
  car.add(hood);

  // Twin chrome 1957 Bel Air hood wind-split rockets & center chrome hood spear!
  for (const hz of [-1.42, 1.42]) {
    const rocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 1.4, 6, 10), chromeMat);
    rocket.rotation.z = Math.PI / 2;
    rocket.position.set(4.56, 0.49, hz);
    car.add(rocket);
  }
  const centerSpear = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 1.7, 6, 10), chromeMat);
  centerSpear.rotation.z = Math.PI / 2;
  centerSpear.position.set(4.46, 0.49, 0);
  car.add(centerSpear);

  // Curved Cherry-Red & Chrome Dashboard Cowl + Gauge Cluster + Properly Mounted Steering Wheel!
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 3.58), cherryRed);
  dash.position.set(3.22, 0.24, 0);
  car.add(dash);
  const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 3.38), chromeMat);
  dashTrim.position.set(2.97, 0.27, 0);
  car.add(dashTrim);
  const dashGaugeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.26, 0.24),
    new THREE.MeshBasicMaterial({ map: getDashGaugeTexture() })
  );
  dashGaugeFace.rotation.y = -Math.PI / 2;
  dashGaugeFace.position.set(2.925, 0.27, 0);
  car.add(dashGaugeFace);

  // Vintage 1957 Two-Tone Steering Wheel mounted solidly INTO the dashboard cowl (+X)!
  const wheelGrp = new THREE.Group();
  wheelGrp.position.set(2.74, 0.44, -0.78);
  wheelGrp.rotation.y = Math.PI / 2;
  wheelGrp.rotation.x = -0.32;
  wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 10, 22), creamCove));
  wheelGrp.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 18), chromeMat));
  wheelGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), cherryRed));
  // Spoke bar across steering wheel
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.03), chromeMat);
  wheelGrp.add(spoke);
  // Column goes forward (+Z in local wheel space = +X in car space) right into the dashboard!
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.44, 8), chromeMat);
  steerCol.rotation.x = Math.PI / 2;
  steerCol.position.z = 0.22;
  wheelGrp.add(steerCol);
  car.add(wheelGrp);

  // Iconic 1950s Wrap-Around Panoramic Windshield: Glass & Chrome Frame generated from the EXACT SAME curve points!
  // Sits cleanly at x = +3.15..+3.55 -> ZERO overlap with Band cats AND 100% flush glass-to-frame fit!
  const wsGrp = new THREE.Group();
  const wsSegs = 20;
  const wsBotPts = [];
  const wsTopPts = [];
  for (let i = 0; i <= wsSegs; i++) {
    const u = i / wsSegs; // 0..1 across z from -1.96 to +1.96
    const s = u * 2 - 1; // -1..+1
    const zBot = s * 1.96;
    const zTop = s * 1.88;
    // Gentle authentic Bel Air panoramic wrap forward at center (+0.34), sweeping smoothly back toward cabin at top (-0.36)
    const bow = Math.cos(s * Math.PI * 0.5);
    const xBot = 3.16 + bow * 0.36;
    const xTop = 2.86 + bow * 0.32;
    const yBot = 0.42;
    const yTop = 1.24 + bow * 0.06;
    wsBotPts.push(new THREE.Vector3(xBot, yBot, zBot));
    wsTopPts.push(new THREE.Vector3(xTop, yTop, zTop));
  }

  // Exact-fit quad-strip glass geometry sharing the exact top & bottom frame vertices!
  const wsPositions = [];
  const wsIndices = [];
  for (let i = 0; i <= wsSegs; i++) {
    wsPositions.push(wsBotPts[i].x, wsBotPts[i].y, wsBotPts[i].z);
    wsPositions.push(wsTopPts[i].x, wsTopPts[i].y, wsTopPts[i].z);
    if (i < wsSegs) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      wsIndices.push(a, b, c, b, d, c);
    }
  }
  const wsGlassGeo = new THREE.BufferGeometry();
  wsGlassGeo.setAttribute('position', new THREE.Float32BufferAttribute(wsPositions, 3));
  wsGlassGeo.setIndex(wsIndices);
  wsGlassGeo.computeVertexNormals();
  wsGrp.add(new THREE.Mesh(wsGlassGeo, windshieldMat));

  // Chrome top & bottom wrap-around rails + left & right swept A-pillars (100% flush with glass edges!)
  wsGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wsTopPts), 24, 0.052, 8, false), chromeMat));
  wsGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wsBotPts), 24, 0.052, 8, false), chromeMat));
  for (const idx of [0, wsSegs]) {
    wsGrp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([wsBotPts[idx], wsTopPts[idx]]), 6, 0.055, 8, false), chromeMat));
  }
  // Cute tiny chrome interior rearview mirror hanging at top center of windshield!
  const rvMirror = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.42), chromeMat);
  rvMirror.position.set(3.12, 1.16, 0);
  wsGrp.add(rvMirror);
  car.add(wsGrp);

  // D. SCULPTED REAR TRUNK DECK & SWEEPING 1957 CHROME-CRESTED TWIN TAILFINS (-X = -5.55..-3.35)!
  const trunkGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(2.05, 3.72, 0.58), {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.12,
    bevelSegments: 4,
    curveSegments: 14,
  });
  trunkGeo.rotateX(Math.PI / 2);
  const trunk = new THREE.Mesh(trunkGeo, cherryRed);
  trunk.position.set(-4.52, 0.3, 0);
  trunk.castShadow = true;
  car.add(trunk);

  // Sweeping aerodynamic Bel Air tailfins along both rear quarters!
  const finShape = new THREE.Shape();
  finShape.moveTo(0.0, 0.0);
  finShape.lineTo(2.45, 0.0);
  finShape.quadraticCurveTo(2.65, 0.5, 2.3, 0.92);
  finShape.quadraticCurveTo(1.35, 0.56, 0.0, 0.14);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  finGeo.center();

  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(finGeo, cherryRed);
    fin.rotation.y = Math.PI;
    fin.position.set(-4.42, 0.46, side * 1.88);
    fin.castShadow = true;
    car.add(fin);

    const finCrestCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.22, 0.24, side * 1.88),
      new THREE.Vector3(-4.39, 0.56, side * 1.88),
      new THREE.Vector3(-5.6, 0.88, side * 1.88),
    ]);
    car.add(new THREE.Mesh(new THREE.TubeGeometry(finCrestCurve, 16, 0.055, 8, false), chromeMat));

    const tailBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.26, 14), chromeMat);
    tailBezel.rotation.z = Math.PI / 2;
    tailBezel.position.set(-5.62, 0.52, side * 1.88);
    car.add(tailBezel);
    const tailLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), taillightMat);
    tailLamp.scale.set(1.35, 1, 1);
    tailLamp.position.set(-5.74, 0.52, side * 1.88);
    car.add(tailLamp);

    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.45, 10), chromeMat);
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(-5.66, -1.04, side * 1.15);
    car.add(exhaust);
  }

  // Wrap-Around Rear Chrome Bumper (-X)!
  const rearBumperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.96, -0.92, -2.18),
    new THREE.Vector3(-5.56, -0.92, -1.96),
    new THREE.Vector3(-5.82, -0.92, -0.95),
    new THREE.Vector3(-5.88, -0.92, 0.0),
    new THREE.Vector3(-5.82, -0.92, 0.95),
    new THREE.Vector3(-5.56, -0.92, 1.96),
    new THREE.Vector3(-4.96, -0.92, 2.18),
  ]);
  car.add(new THREE.Mesh(new THREE.TubeGeometry(rearBumperCurve, 28, 0.17, 10, false), chromeMat));

  // E. ICONIC 1957 FRONT CHROME BUMPER, DAGMAR BULLETS, SMILING GRILLE & HOODED HEADLIGHTS (+X NOSE!)
  const frontBumperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.16, -0.92, -2.18),
    new THREE.Vector3(5.74, -0.92, -1.94),
    new THREE.Vector3(6.02, -0.92, -0.95),
    new THREE.Vector3(6.1, -0.92, 0.0),
    new THREE.Vector3(6.02, -0.92, 0.95),
    new THREE.Vector3(5.74, -0.92, 1.94),
    new THREE.Vector3(5.16, -0.92, 2.18),
  ]);
  const frontBumper = new THREE.Mesh(new THREE.TubeGeometry(frontBumperCurve, 30, 0.18, 12, false), chromeMat);
  frontBumper.castShadow = true;
  car.add(frontBumper);

  const bulletGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.22, 0.2),
      new THREE.Vector2(0.17, 0.38),
      new THREE.Vector2(0.09, 0.48),
      new THREE.Vector2(0.0, 0.52),
    ],
    16
  );
  bulletGeo.rotateZ(-Math.PI / 2);
  for (const bz of [-1.18, 1.18]) {
    const bullet = new THREE.Mesh(bulletGeo, chromeMat);
    bullet.position.set(5.82, -0.88, bz);
    car.add(bullet);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), tireMat);
    tip.position.set(6.3, -0.88, bz);
    car.add(tip);
  }

  const grilleBacking = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 2.65), darkGrilleMat);
  grilleBacking.position.set(5.78, -0.56, 0);
  car.add(grilleBacking);
  const grilleBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 2.55, 6, 10), chromeMat);
  grilleBar.rotation.x = Math.PI / 2;
  grilleBar.position.set(5.92, -0.56, 0);
  car.add(grilleBar);
  for (let g = -4; g <= 4; g++) {
    const tooth = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 5, 8), chromeMat);
    tooth.position.set(5.9, -0.56, g * 0.29);
    car.add(tooth);
  }

  const badge = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), goldBadgeMat);
  badge.scale.set(0.65, 0.9, 1.6);
  badge.position.set(5.82, -0.14, 0);
  car.add(badge);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.78), makeMat(0xffd359, { roughness: 0.42 }));
  plate.position.set(6.12, -1.1, 0);
  car.add(plate);

  const podGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.04),
      new THREE.Vector2(0.4, 0.25),
      new THREE.Vector2(0.36, 0.44),
      new THREE.Vector2(0.31, 0.5),
    ],
    18
  );
  podGeo.rotateZ(-Math.PI / 2);

  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(podGeo, cherryRed);
    pod.position.set(5.3, -0.18, side * 1.56);
    car.add(pod);

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.058, 12, 22), chromeMat);
    bezel.rotation.y = Math.PI / 2;
    bezel.position.set(5.78, -0.18, side * 1.56);
    car.add(bezel);

    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), headlightMat);
    lens.scale.set(0.42, 1, 1);
    lens.position.set(5.77, -0.18, side * 1.56);
    car.add(lens);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a8,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.6, 16, 1, true), beamMat);
    beam.rotation.z = Math.PI / 2 - 0.16;
    beam.position.set(7.5, -0.58, side * 1.56);
    car.add(beam);
  }

  // F. FOUR INTACT CHUBBY TOY-CLAY WHITEWALL WHEELS (Front & Rear, visible in full side profile!)
  const tireGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.34, -0.24),
      new THREE.Vector2(0.58, -0.24),
      new THREE.Vector2(0.65, -0.16),
      new THREE.Vector2(0.67, 0.0),
      new THREE.Vector2(0.65, 0.16),
      new THREE.Vector2(0.58, 0.24),
      new THREE.Vector2(0.34, 0.24),
    ],
    24
  );
  tireGeo.rotateX(Math.PI / 2);

  for (const wx of [-3.92, 4.18]) {
    for (const wz of [-2.08, 2.08]) {
      const sign = Math.sign(wz);
      const wheel = new THREE.Group();
      wheel.position.set(wx, -1.08, wz);

      const well = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.18, 20), darkGrilleMat);
      well.rotation.x = Math.PI / 2;
      well.position.z = -sign * 0.14;
      wheel.add(well);

      const rubber = new THREE.Mesh(tireGeo, tireMat);
      rubber.castShadow = true;
      wheel.add(rubber);

      const ww = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.47, 22), whitewallMat);
      ww.rotation.x = Math.PI / 2;
      wheel.add(ww);

      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), chromeMat);
      hub.scale.set(1, 1, 0.42);
      hub.position.z = sign * 0.21;
      wheel.add(hub);

      const spinner = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldBadgeMat);
      spinner.position.z = sign * 0.31;
      wheel.add(spinner);

      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.052, 8, 20, Math.PI), chromeMat);
      arch.position.set(0, 0.08, sign * 0.12);
      wheel.add(arch);

      car.add(wheel);
    }
  }

  // Grounded soft contact shadow anchored cleanly under the intact full-length chassis
  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(14.0, 6.2),
    new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, depthWrite: false, opacity: 0.9 })
  );
  carShadow.rotation.x = -Math.PI / 2;
  carShadow.position.set(0.1, -1.72, 0);
  car.add(carShadow);

  return car;
}

// ==================== 2. PURE 3D SCULPTED 1950s "ROUTE 66 CAT DINER" + INTERIOR BOOTHS! ====================
function buildSculptedCatDiner() {
  const diner = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd9e0ec,
    roughness: 0.28,
    metalness: 0.58,
  });
  const ribbedSteelMat = new THREE.MeshStandardMaterial({
    map: getBrushedChromeRibTexture(),
    roughness: 0.3,
    metalness: 0.52,
  });
  const brightChrome = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    emissive: 0x56647a,
    emissiveIntensity: 0.32,
    roughness: 0.16,
    metalness: 0.7,
  });
  const darkPlumMetal = makeMat(0x2d1f3a, { roughness: 0.42, metalness: 0.35 });
  const boothRed = makeMat(0xc93549, { roughness: 0.55 });
  const creamFormica = makeMat(0xf7ebd6, { roughness: 0.38 });
  const warmWallMat = makeEmissiveMat(0xffd394, 0xffa64a, 0.72, 0.65);
  const warmPendantMat = makeEmissiveMat(0xfff6d4, 0xffd570, 1.8, 0.15);
  const neonPink = makeEmissiveMat(0xff92b8, 0xff3b80, 1.85, 0.15);
  const neonCyan = makeEmissiveMat(0x9afff9, 0x26ece4, 1.85, 0.15);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffe4bd,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
  });

  // A. Sculpted Rounded Concrete Sidewalk Pad (15.6 x 6.4) with real beveled curb!
  const padGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(15.2, 6.2, 0.75), {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 14,
  });
  padGeo.rotateX(Math.PI / 2);
  const padMesh = new THREE.Mesh(
    padGeo,
    new THREE.MeshStandardMaterial({ map: getSidewalkTexture(), roughness: 0.88 })
  );
  padMesh.position.set(0, 0.29, 0.15);
  padMesh.receiveShadow = true;
  diner.add(padMesh);

  // Soft desert contact shadow under the sidewalk
  const padShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(17.2, 8.0),
    new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, depthWrite: false, opacity: 0.72 })
  );
  padShadow.rotation.x = -Math.PI / 2;
  padShadow.position.set(0, 0.01, 0.15);
  diner.add(padShadow);

  const floorY = 0.3;

  // B. Lower Streamlined Brushed-Steel Base (with real Art-Deco horizontal ribs & red pinstripes)
  const lowerGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.6, 4.1, 0.95), {
    depth: 1.15,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 16,
  });
  lowerGeo.rotateX(Math.PI / 2);
  const lowerMesh = new THREE.Mesh(lowerGeo, ribbedSteelMat);
  lowerMesh.position.set(0.35, floorY + 1.21, -0.2);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  diner.add(lowerMesh);

  // Real 3D wrap-around crimson & chrome Art-Deco base molding bands (clean outer clearance -> zero clipping!)
  for (const [ry, rMat, rad] of [
    [floorY + 0.28, brightChrome, 0.055],
    [floorY + 0.52, boothRed, 0.048],
    [floorY + 0.78, boothRed, 0.048],
    [floorY + 1.04, boothRed, 0.048],
    [floorY + 1.24, brightChrome, 0.065],
  ]) {
    const band = new THREE.Mesh(
      new THREE.TubeGeometry(makeRoundedPerimeterCurve(10.84, 4.34, 1.05, ry), 52, rad, 8, true),
      rMat
    );
    band.position.set(0.35, 0, -0.2);
    diner.add(band);
  }

  // C. Cozy Glowing 3D Diner Interior (Visible right through the panoramic glass windows!)
  const interior = new THREE.Group();
  interior.position.set(0.35, floorY + 1.22, -0.2);

  // Warm backlit textured 1950s diner interior back wall (turquoise tile backsplash, vintage menu signs & wood paneling!)
  const interiorWallMat = new THREE.MeshBasicMaterial({ map: getDinerInteriorTexture() });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.95, 2.2), [
    warmWallMat,
    warmWallMat,
    warmWallMat,
    warmWallMat,
    interiorWallMat,
    warmWallMat,
  ]);
  backWall.position.set(0, 0.98, -0.7);
  interior.add(backWall);

  // Checkered interior diner floor
  const intFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.9, 3.6),
    new THREE.MeshStandardMaterial({ map: getCheckerTexture(), roughness: 0.45 })
  );
  intFloor.rotation.x = -Math.PI / 2;
  intFloor.position.set(0, 0.02, 0.05);
  interior.add(intFloor);

  // Gleaming cream Formica counter + red padded chrome stools along right interior!
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.75, 0.72), creamFormica);
  counter.position.set(2.1, 0.38, -0.05);
  interior.add(counter);
  for (let s = 0; s < 5; s++) {
    const sx = 0.4 + s * 0.85;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.48, 8), brightChrome);
    leg.position.set(sx, 0.24, 0.56);
    interior.add(leg);
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.14, 12), boothRed);
    cushion.position.set(sx, 0.52, 0.56);
    interior.add(cushion);
  }

  // Cozy 3D red vinyl diner booths + cream tables + tiny milkshake cups by the panoramic front windows!
  for (const bx of [-3.65, -2.1, 1.55, 3.45]) {
    const boothBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.85, 0.95), boothRed);
    boothBack.position.set(bx - 0.42, 0.44, 1.12);
    interior.add(boothBack);
    const boothBack2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.85, 0.95), boothRed);
    boothBack2.position.set(bx + 0.42, 0.44, 1.12);
    interior.add(boothBack2);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.85), creamFormica);
    tableTop.position.set(bx, 0.56, 1.12);
    interior.add(tableTop);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.16, 8), neonPink);
    cup.position.set(bx, 0.68, 1.12);
    interior.add(cup);
  }

  // Warm hanging vintage milk-glass pendant lamps lowered clearly into the panoramic window view!
  for (let p = -3.7; p <= 3.8; p += 1.5) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 6), darkPlumMetal);
    cord.position.set(p, 1.48, 1.05);
    interior.add(cord);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), warmPendantMat);
    shade.position.set(p, 1.08, 1.05);
    interior.add(shade);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), brightChrome);
    cap.position.set(p, 1.24, 1.05);
    interior.add(cap);
  }
  diner.add(interior);

  // D. Panoramic Window Pillars & Transparent Wrap Glass
  const winGlass = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(10.35, 3.9, 0.88), {
      depth: 1.75,
      bevelEnabled: false,
      curveSegments: 16,
    }),
    glassMat
  );
  winGlass.geometry.rotateX(Math.PI / 2);
  winGlass.position.set(0.35, floorY + 2.98, -0.2);
  diner.add(winGlass);

  // Crisp vertical brushed-chrome window mullions framing the panoramic booths
  for (const mx of [-4.45, -2.9, -1.35, 1.35, 2.9, 4.45]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.82, 0.18), steelMat);
    mullion.position.set(0.35 + mx, floorY + 2.12, 1.76);
    diner.add(mullion);
  }
  for (const side of [-1, 1]) {
    for (const mz of [-0.95, 0.55]) {
      const sideMullion = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.82, 0.22), steelMat);
      sideMullion.position.set(0.35 + side * 5.2, floorY + 2.12, -0.2 + mz);
      diner.add(sideMullion);
    }
  }

  // E. Rounded Art-Deco Domed Stainless-Steel Roof + Glowing Double Coral-Pink & Cyan Neon Strips!
  const fasciaGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.95, 4.45, 1.05), {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 4,
    curveSegments: 18,
  });
  fasciaGeo.rotateX(Math.PI / 2);
  const fasciaMesh = new THREE.Mesh(fasciaGeo, steelMat);
  fasciaMesh.position.set(0.35, floorY + 3.68, -0.2);
  fasciaMesh.castShadow = true;
  diner.add(fasciaMesh);

  // Softly domed stainless-steel roof crown
  const domeRoofGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(10.2, 3.8, 0.92), {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.34,
    bevelSize: 0.36,
    bevelSegments: 6,
    curveSegments: 18,
  });
  domeRoofGeo.rotateX(Math.PI / 2);
  const domeRoof = new THREE.Mesh(domeRoofGeo, steelMat);
  domeRoof.position.set(0.35, floorY + 4.18, -0.2);
  diner.add(domeRoof);

  // Real 3D Glowing TubeGeometry Double Neon Roofline Strips (Pink + Turquoise-Cyan!)
  for (const [ny, nMat, r] of [
    [floorY + 3.68, neonPink, 0.082],
    [floorY + 3.44, neonPink, 0.068],
    [floorY + 3.22, neonCyan, 0.072],
  ]) {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(makeRoundedPerimeterCurve(11.24, 4.74, 1.16, ny), 60, r, 10, true),
      nMat
    );
    tube.position.set(0.35, 0, -0.2);
    diner.add(tube);
  }

  // F. Projecting Art-Deco Vestibule Entrance + Double Chrome Doors + 3D Checkered Steps!
  const vest = new THREE.Group();
  vest.position.set(-0.25, floorY, 1.88);

  const vestFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.95, 0.95), steelMat);
  vestFrame.position.set(0, 1.48, 0.12);
  vest.add(vestFrame);

  // Glowing illuminated glass double diner doors with diagonal specular sheen & glowing "OPEN" neon sign!
  const doorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 2.38),
    new THREE.MeshBasicMaterial({ map: getDinerDoorGlassTexture() })
  );
  doorGlow.position.set(0, 1.24, 0.61);
  vest.add(doorGlow);

  for (const dx of [-0.46, 0.46]) {
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.36, 0.08), brightChrome);
    frameL.position.set(dx - 0.38, 1.22, 0.64);
    vest.add(frameL);
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.36, 0.08), brightChrome);
    frameR.position.set(dx + 0.38, 1.22, 0.64);
    vest.add(frameR);
    const kick = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 0.09), steelMat);
    kick.position.set(dx, 0.38, 0.64);
    vest.add(kick);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.36, 5, 8), brightChrome);
    handle.position.set(dx > 0 ? dx - 0.24 : dx + 0.24, 1.25, 0.72);
    vest.add(handle);
  }

  // Curved Art-Deco entrance canopy with glowing pink & cyan neon wraps
  const canopyGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(2.75, 1.35, 0.32), {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  canopyGeo.rotateX(Math.PI / 2);
  const canopy = new THREE.Mesh(canopyGeo, steelMat);
  canopy.position.set(0, 3.16, 0.28);
  vest.add(canopy);
  for (const [cy, cMat] of [
    [3.12, neonPink],
    [2.9, neonCyan],
  ]) {
    const cTube = new THREE.Mesh(
      new THREE.TubeGeometry(makeRoundedPerimeterCurve(2.94, 1.54, 0.36, cy), 34, 0.055, 8, true),
      cMat
    );
    cTube.position.set(0, 0, 0.28);
    vest.add(cTube);
  }

  // 3D Terrazzo Diner Entrance Steps with Chrome Nosing Strips + Burgundy Welcome Mat (ZERO moiré!)
  const stepMat = new THREE.MeshStandardMaterial({ map: getSidewalkTexture(), roughness: 0.68 });
  const stepSpecs = [
    { w: 2.18, h: 0.42, d: 0.34, z: 0.79 },
    { w: 2.30, h: 0.28, d: 0.34, z: 1.14 },
    { w: 2.42, h: 0.14, d: 0.34, z: 1.49 },
  ];
  for (const sp of stepSpecs) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(sp.w, sp.h, sp.d), stepMat);
    step.position.set(0, sp.h / 2 + 0.005, sp.z);
    vest.add(step);
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(sp.w + 0.02, 0.035, 0.04), brightChrome);
    nosing.position.set(0, sp.h - 0.01, sp.z + sp.d / 2);
    vest.add(nosing);
  }
  const welcomeMat = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.024, 0.56), boothRed);
  welcomeMat.position.set(0, 0.018, 1.98);
  vest.add(welcomeMat);
  const welcomeTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.028, 0.42), creamFormica);
  welcomeTrim.position.set(0, 0.020, 1.98);
  vest.add(welcomeTrim);
  diner.add(vest);

  // G. HERO 3D ROOFTOP "ROUTE 66 / CAT DINER" NEON MARQUEE SIGN (100% clear above roof dome + full sky headroom!)
  const signGrp = new THREE.Group();
  signGrp.position.set(0.35, floorY + 5.42, 0.55);
  signGrp.scale.setScalar(0.90);

  // Sculpted beveled dark-plum marquee cabinet
  const signCabinetGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(6.2, 2.55, 0.46), {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  signCabinetGeo.center();
  const signCabinet = new THREE.Mesh(signCabinetGeo, darkPlumMetal);
  signCabinet.castShadow = true;
  signGrp.add(signCabinet);

  // Crisp glowing backlit neon marquee face on front (+Z)
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.96, 2.38),
    new THREE.MeshBasicMaterial({ map: getDinerMarqueeTexture() })
  );
  signFace.position.z = 0.33;
  signGrp.add(signFace);

  // Real 3D glowing turquoise-cyan neon outline tube wrapping the front perimeter of the marquee!
  const signRingCurve = makeRoundedPerimeterCurve(6.3, 2.65, 0.5, 0);
  const signRingGeo = new THREE.TubeGeometry(signRingCurve, 44, 0.068, 8, true);
  signRingGeo.rotateX(Math.PI / 2);
  const signRing = new THREE.Mesh(signRingGeo, neonCyan);
  signRing.position.z = 0.31;
  signGrp.add(signRing);

  // Twin sweeping coral-pink glowing arched neon legs supporting the marquee onto the diner roof!
  for (const side of [-1, 1]) {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 3.05, 0.12, 0),
      new THREE.Vector3(side * 4.08, 0.06, 0),
      new THREE.Vector3(side * 4.28, -0.58, 0),
      new THREE.Vector3(side * 4.28, -1.35, 0),
    ]);
    signGrp.add(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 20, 0.18, 10, false), steelMat));

    const neonLegCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 3.12, 0.12, 0.18),
      new THREE.Vector3(side * 4.06, 0.04, 0.18),
      new THREE.Vector3(side * 4.24, -0.56, 0.18),
      new THREE.Vector3(side * 4.24, -1.3, 0.18),
    ]);
    signGrp.add(new THREE.Mesh(new THREE.TubeGeometry(neonLegCurve, 20, 0.065, 8, false), neonPink));
  }
  diner.add(signGrp);

  // H. Vintage 1950s Cherry-Red Gas Pump on the left sidewalk pad!
  const gasPump = new THREE.Group();
  gasPump.position.set(-5.75, floorY, 1.35);
  gasPump.rotation.y = 0.16;

  const pumpBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.2, 0.88), darkPlumMetal);
  pumpBase.position.y = 0.1;
  gasPump.add(pumpBase);

  const pumpBodyGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.96, 2.15, 0.24), {
    depth: 0.64,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  pumpBodyGeo.center();
  const pumpBody = new THREE.Mesh(pumpBodyGeo, boothRed);
  pumpBody.position.y = 1.24;
  pumpBody.castShadow = true;
  gasPump.add(pumpBody);

  // Chrome trim band & authentic retro mechanical price/gallons fuel dial (generous outer clearance -> ZERO Z-fighting!)
  // Note: pumpBody beveled footprint is 1.08 wide x 0.78 deep (z in [-0.39..+0.39]).
  const pumpTrim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.11, 0.86), brightChrome);
  pumpTrim.position.y = 1.18;
  gasPump.add(pumpTrim);
  const pumpDialBezel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.68, 0.08), brightChrome);
  pumpDialBezel.position.set(0, 1.72, 0.40);
  gasPump.add(pumpDialBezel);
  const pumpDialFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.58),
    new THREE.MeshBasicMaterial({ map: getGasPumpDialTexture() })
  );
  pumpDialFace.position.set(0, 1.72, 0.452);
  gasPump.add(pumpDialFace);

  // Glowing vintage milk-glass "ROUTE 66 GAS" circular emblem globe on top!
  const globeNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 12), brightChrome);
  globeNeck.position.y = 2.45;
  gasPump.add(globeNeck);
  const globeRim = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 20), boothRed);
  globeRim.rotation.x = Math.PI / 2;
  globeRim.position.y = 2.80;
  gasPump.add(globeRim);
  const globeFaceMat = new THREE.MeshBasicMaterial({ map: getGasGlobeTexture() });
  const globeFront = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), globeFaceMat);
  globeFront.position.set(0, 2.80, 0.105);
  gasPump.add(globeFront);
  const globeBack = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), globeFaceMat);
  globeBack.rotation.y = Math.PI;
  globeBack.position.set(0, 2.80, -0.105);
  gasPump.add(globeBack);

  // Curved black rubber fuel hose hanging on the left side!
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.52, 1.65, 0.05),
    new THREE.Vector3(-0.78, 1.15, 0.18),
    new THREE.Vector3(-0.76, 0.45, 0.08),
    new THREE.Vector3(-0.52, 0.68, -0.04),
    new THREE.Vector3(-0.52, 1.32, -0.02),
  ]);
  gasPump.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 20, 0.045, 8, false), darkPlumMetal));
  diner.add(gasPump);

  // I. Flanking Sculpted 3D Desert Palm Trees on Left & Right Sidewalk Corners!
  const palmLeft = buildSculptedPalmTree({ height: 5.5, leanX: -0.45, leanZ: 0.15, crownScale: 1.0 });
  palmLeft.position.set(-5.95, floorY, -0.85);
  diner.add(palmLeft);

  const palmRight = buildSculptedPalmTree({ height: 6.1, leanX: 0.52, leanZ: 0.2, crownScale: 1.12 });
  palmRight.position.set(6.55, floorY, 0.1);
  diner.add(palmRight);

  return { diner, neonPink, neonCyan };
}

// ==================== 3. TRUE 3D SCULPTED DESERT PALM TREE ====================
function buildSculptedPalmTree({ height = 5.6, leanX = 0.4, leanZ = 0.15, crownScale = 1.0 } = {}) {
  const palm = new THREE.Group();
  const trunkMat = makeMat(0x7d584b, { roughness: 0.88 });
  const frondMat = makeMat(0x476841, { roughness: 0.72, side: THREE.DoubleSide });
  const frondHighlightMat = makeMat(0x6c874a, { roughness: 0.68, side: THREE.DoubleSide });

  // Curved tapered trunk built from stacked organic palm-bark segments
  const segs = 12;
  let topPos = new THREE.Vector3(0, 0, 0);
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    const nextT = (i + 1) / segs;
    const x = Math.sin(t * Math.PI * 0.65) * leanX;
    const z = Math.sin(t * Math.PI * 0.65) * leanZ;
    const y = t * height;
    const rBot = THREE.MathUtils.lerp(0.24, 0.11, t);
    const rTop = THREE.MathUtils.lerp(0.21, 0.1, nextT);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, height / segs + 0.08, 10), trunkMat);
    ring.position.set(x, y + (height / segs) * 0.45, z);
    ring.rotation.z = -leanX * 0.12 * (1 - t * 0.3);
    ring.castShadow = true;
    palm.add(ring);
    if (i === segs - 1) topPos.set(x, y + 0.35, z);
  }

  // Lush 11-frond drooping arched palm canopy (sculpted curved leaflet blades!)
  const crown = new THREE.Group();
  crown.position.copy(topPos);
  crown.scale.setScalar(crownScale);

  const coconutMat = makeMat(0x5c3e2e, { roughness: 0.8 });
  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), coconutMat);
    nut.position.set(Math.cos(ca) * 0.15, -0.06, Math.sin(ca) * 0.15);
    crown.add(nut);
  }

  // Build an arched palm frond shape
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.85, 0.34, 1.95, 0.06);
  frondShape.quadraticCurveTo(0.85, -0.34, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 10);
  // Arch the frond gracefully downward along its length (+X)
  const pos = frondGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const droop = -0.34 * px * px + 0.42 * px;
    pos.setXYZ(i, px, droop - Math.abs(py) * 0.25, py);
  }
  frondGeo.computeVertexNormals();

  // Lush 2-tier 16-frond drooping arched palm canopy!
  const frondCount = 10;
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.12;
    const frond = new THREE.Mesh(frondGeo, i % 3 === 0 ? frondHighlightMat : frondMat);
    frond.rotation.y = a;
    frond.rotation.z = -0.18 + (i % 2) * 0.14;
    frond.scale.setScalar(0.95 + (i % 3) * 0.08);
    crown.add(frond);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const upper = new THREE.Mesh(frondGeo, frondHighlightMat);
    upper.rotation.y = a;
    upper.rotation.z = 0.24;
    upper.position.y = 0.08;
    upper.scale.setScalar(0.76);
    crown.add(upper);
  }
  palm.add(crown);
  return palm;
}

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
