// Procedural 2D canvas textures & rounded-rect path helpers for the Route 66 Diner world
import * as THREE from 'three';

// ==================== CACHED PROCEDURAL PBR TEXTURES (0 KB BINARY ASSETS!) ====================

let twilightDomeTexCache = null;
export function getTwilightDomeTexture() {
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
export function getMojaveGroundTexture() {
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
export function getRoute66RoadTexture() {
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
export function getSoftShadowTexture() {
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
export function getSunHaloTexture() {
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
export function getDinerMarqueeTexture() {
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
export function getBrushedChromeRibTexture() {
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
export function getSidewalkTexture() {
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
export function getCheckerTexture() {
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
export function getRoute66ShieldTexture() {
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
export function getDinerInteriorTexture() {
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
export function getMesaStrataTexture() {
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
export function getConvertibleCabinMatTexture() {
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
export function getPleatedLeatherTexture() {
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
export function getGasPumpDialTexture() {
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
export function getGasGlobeTexture() {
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
export function getDinerDoorGlassTexture() {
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
export function getDashGaugeTexture() {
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

export function makeRoundedRectShape(w, h, r) {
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

export function makeRoundedPerimeterCurve(w, h, r, y) {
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
export function getParkingBayTexture() {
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
