import * as THREE from 'three';
import { disposeObject3D } from './disposeUtils.js';
import {
  createKitsuneMaskMesh,
  createFrogBeretMesh,
  createStrawberryDaifukuMesh,
  createOnsenDucklingMesh,
  createToriiCrownMesh,
} from './cuteHatBuilders.js';
import {
  createTigerCapMesh,
  createPharaohNemesMesh,
  createCowboyHatMesh,
  createFiestaSombreroMesh,
  createRoyalCrownMesh,
  createMarigoldCrownMesh,
  createStargazerCapMesh,
} from './worldHatBuilders.js';

let sharedFlockBump = null;

function getFlockBumpTexture() {
  if (sharedFlockBump) return sharedFlockBump;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4800; i++) {
    const v = 114 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.userData = { shared: true };
  sharedFlockBump = tex;
  return tex;
}

function makePlushMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.02,
    ...opts,
  });
}

function computeSmoothSeamFreeNormals(geometry) {
  geometry.computeVertexNormals();
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  const buckets = new Map();
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1000)},${Math.round(pos.getY(i) * 1000)},${Math.round(pos.getZ(i) * 1000)}`;
    let acc = buckets.get(key);
    if (!acc) {
      acc = [0, 0, 0, []];
      buckets.set(key, acc);
    }
    acc[0] += norm.getX(i);
    acc[1] += norm.getY(i);
    acc[2] += norm.getZ(i);
    acc[3].push(i);
  }
  for (const [nx, ny, nz, indices] of buckets.values()) {
    const len = Math.hypot(nx, ny, nz) || 1;
    const ux = nx / len;
    const uy = ny / len;
    const uz = nz / len;
    for (const idx of indices) norm.setXYZ(idx, ux, uy, uz);
  }
  norm.needsUpdate = true;
}

// ==================== ORGANIC HAND-PAINTED COAT HELPERS ====================

function drawOrganicBrushStripe(ctx, x0, y0, cx, cy, x1, y1, maxHalfWidth, color, alpha = 0.72) {
  const steps = 18;
  const upper = [];
  const lower = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;

    const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
    const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;

    const env = Math.pow(Math.sin(t * Math.PI), 0.72);
    const wobble = 1 + 0.14 * Math.sin(t * Math.PI * 3.2 + x0 * 0.03);
    const hw = maxHalfWidth * env * wobble;

    upper.push([x + nx * hw, y + ny * hw]);
    lower.push([x - nx * hw, y - ny * hw]);
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha * 0.38;
  ctx.filter = 'blur(5px)';
  ctx.beginPath();
  ctx.moveTo(upper[0][0], upper[0][1]);
  for (let i = 1; i < upper.length; i++) ctx.lineTo(upper[i][0], upper[i][1]);
  for (let i = lower.length - 1; i >= 0; i--) ctx.lineTo(lower[i][0], lower[i][1]);
  ctx.closePath();
  ctx.fill();

  ctx.filter = 'blur(1.6px)';
  ctx.globalAlpha = alpha;
  ctx.fill();
  ctx.restore();
}

function drawWrappedOrganicStripe(ctx, W, x0, y0, cx, cy, x1, y1, hw, color, alpha) {
  for (const off of [-W, 0, W]) {
    drawOrganicBrushStripe(ctx, x0 + off, y0, cx + off, cy, x1 + off, y1, hw, color, alpha);
  }
}

function paintSoftPlushMottling(ctx, W, H, seed = 17) {
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  for (let i = 0; i < 18; i++) {
    const mx = rand() * W;
    const my = rand() * H;
    const mr = 55 + rand() * 95;
    const light = i % 2 === 0;
    const g = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
    g.addColorStop(0, light ? 'rgba(255, 226, 174, 0.14)' : 'rgba(186, 92, 28, 0.11)');
    g.addColorStop(1, 'rgba(255, 226, 174, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 1200; i++) {
    const fx = rand() * W;
    const fy = rand() * H;
    const flen = 4 + rand() * 7;
    const ang = (rand() - 0.5) * 0.45 + Math.PI * 0.5;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(255, 240, 210, 0.09)' : 'rgba(145, 66, 18, 0.08)';
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(ang) * flen, fy + Math.sin(ang) * flen);
    ctx.stroke();
  }
}

function drawSoftCalicoPatch(ctx, cx, cy, rx, ry, rot, color, alpha = 0.88) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;

  ctx.globalAlpha = alpha * 0.42;
  ctx.filter = 'blur(9px)';
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 1.08, ry * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.filter = 'blur(2.4px)';
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWrappedCalicoPatch(ctx, W, cx, cy, rx, ry, rot, color, alpha = 0.88) {
  for (const off of [-W, 0, W]) {
    drawSoftCalicoPatch(ctx, cx + off, cy, rx, ry, rot, color, alpha);
  }
}

function createMikanHeadTexture() {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#ea8c32');
  grad.addColorStop(0.38, '#f09b42');
  grad.addColorStop(0.76, '#f4b062');
  grad.addColorStop(1.0, '#e59445');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  paintSoftPlushMottling(ctx, W, H, 42);

  const paintSoftGlow = (cx, cy, r, a0) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0.0, `rgba(255, 240, 212, ${a0})`);
    g.addColorStop(0.55, `rgba(255, 224, 178, ${a0 * 0.42})`);
    g.addColorStop(1.0, 'rgba(255, 224, 178, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  paintSoftGlow(W * 0.435, H * 0.50, 76, 0.34);
  paintSoftGlow(W * 0.565, H * 0.50, 76, 0.34);
  paintSoftGlow(W * 0.50, H * 0.68, 138, 0.42);

  const stripeWarm = '#c45b16';
  const stripeDeep = '#a9480f';
  const stripeSoft = '#d46f24';

  // Real ginger tabby cat forehead "M" flowing up over the crown into back-of-head dorsal stripes
  drawOrganicBrushStripe(ctx, W * 0.50, H * 0.435, W * 0.502, H * 0.275, W * 0.498, H * 0.08, 7.5, stripeDeep, 0.72);
  drawOrganicBrushStripe(ctx, W * 0.464, H * 0.44, W * 0.476, H * 0.31, W * 0.454, H * 0.11, 8.8, stripeWarm, 0.72);
  drawOrganicBrushStripe(ctx, W * 0.536, H * 0.44, W * 0.524, H * 0.31, W * 0.546, H * 0.11, 8.8, stripeWarm, 0.72);
  drawOrganicBrushStripe(ctx, W * 0.444, H * 0.425, W * 0.402, H * 0.315, W * 0.335, H * 0.275, 9.2, stripeDeep, 0.70);
  drawOrganicBrushStripe(ctx, W * 0.556, H * 0.425, W * 0.598, H * 0.315, W * 0.665, H * 0.275, 9.2, stripeDeep, 0.70);
  drawOrganicBrushStripe(ctx, W * 0.415, H * 0.24, W * 0.365, H * 0.195, W * 0.305, H * 0.205, 8.0, stripeSoft, 0.58);
  drawOrganicBrushStripe(ctx, W * 0.585, H * 0.24, W * 0.635, H * 0.195, W * 0.695, H * 0.205, 8.0, stripeSoft, 0.58);

  // Classic ginger tabby twin cheek "mascara" lines sweeping back from the outer eye corners
  for (const side of [-1, 1]) {
    drawOrganicBrushStripe(ctx, W * (0.5 + side * 0.148), H * 0.515, W * (0.5 + side * 0.235), H * 0.472, W * (0.5 + side * 0.348), H * 0.492, 9.2, stripeDeep, 0.70);
    drawOrganicBrushStripe(ctx, W * (0.5 + side * 0.162), H * 0.592, W * (0.5 + side * 0.248), H * 0.602, W * (0.5 + side * 0.345), H * 0.572, 8.8, stripeWarm, 0.64);
    drawOrganicBrushStripe(ctx, W * (0.5 + side * 0.215), H * 0.672, W * (0.5 + side * 0.285), H * 0.682, W * (0.5 + side * 0.348), H * 0.655, 7.2, stripeSoft, 0.50);
  }

  // Back of head dorsal nape stripes + organic mackerel curves
  drawWrappedOrganicStripe(ctx, W, 0, H * 0.08, 4, H * 0.42, -2, H * 0.84, 18, stripeDeep, 0.56);
  drawWrappedOrganicStripe(ctx, W, -58, H * 0.12, -68, H * 0.42, -52, H * 0.78, 12, stripeWarm, 0.54);
  drawWrappedOrganicStripe(ctx, W, 58, H * 0.12, 68, H * 0.42, 52, H * 0.78, 12, stripeWarm, 0.54);
  drawWrappedOrganicStripe(ctx, W, -175, H * 0.34, -105, H * 0.31, -42, H * 0.36, 11.5, stripeDeep, 0.62);
  drawWrappedOrganicStripe(ctx, W, 42, H * 0.36, 108, H * 0.31, 175, H * 0.35, 11.5, stripeDeep, 0.62);
  drawWrappedOrganicStripe(ctx, W, -165, H * 0.52, -98, H * 0.50, -35, H * 0.55, 11, stripeWarm, 0.60);
  drawWrappedOrganicStripe(ctx, W, 35, H * 0.55, 102, H * 0.50, 168, H * 0.53, 11, stripeWarm, 0.60);
  drawWrappedOrganicStripe(ctx, W, -135, H * 0.69, -78, H * 0.71, -24, H * 0.68, 9.5, stripeDeep, 0.54);
  drawWrappedOrganicStripe(ctx, W, 24, H * 0.68, 82, H * 0.71, 138, H * 0.69, 9.5, stripeDeep, 0.54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createMikanBodyTexture() {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const baseGrad = ctx.createLinearGradient(0, 0, S, 0);
  baseGrad.addColorStop(0.0, '#f6bb70');
  baseGrad.addColorStop(0.24, '#f09e46');
  baseGrad.addColorStop(0.50, '#e5862e');
  baseGrad.addColorStop(0.76, '#f09e46');
  baseGrad.addColorStop(1.0, '#f6bb70');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, S, S);

  paintSoftPlushMottling(ctx, S, S, 108);

  const stripeWarm = '#c25b16';
  const stripeDeep = '#a9480f';
  const stripeSoft = '#d06d24';

  drawOrganicBrushStripe(ctx, 256, 36, 252, 248, 258, 468, 20, stripeDeep, 0.52);

  const flankRows = [
    { ySpine: 96, yTip: 132, reach: 176, hw: 12.5, col: stripeWarm, a: 0.64 },
    { ySpine: 168, yTip: 210, reach: 196, hw: 14.0, col: stripeDeep, a: 0.68 },
    { ySpine: 244, yTip: 286, reach: 188, hw: 13.5, col: stripeWarm, a: 0.66 },
    { ySpine: 318, yTip: 358, reach: 172, hw: 13.0, col: stripeDeep, a: 0.64 },
    { ySpine: 390, yTip: 424, reach: 148, hw: 11.0, col: stripeWarm, a: 0.56 },
  ];
  for (const row of flankRows) {
    drawOrganicBrushStripe(ctx, 250, row.ySpine, 256 - row.reach * 0.52, row.ySpine + (row.yTip - row.ySpine) * 0.42 - 10, 256 - row.reach, row.yTip, row.hw, row.col, row.a);
    drawOrganicBrushStripe(ctx, 262, row.ySpine + 6, 256 + row.reach * 0.54, row.ySpine + (row.yTip - row.ySpine) * 0.45 - 8, 256 + row.reach * 0.98, row.yTip + 4, row.hw, row.col, row.a);
  }

  drawOrganicBrushStripe(ctx, 118, 152, 154, 158, 186, 148, 7.5, stripeSoft, 0.48);
  drawOrganicBrushStripe(ctx, 326, 224, 364, 232, 398, 220, 8.0, stripeSoft, 0.48);
  drawOrganicBrushStripe(ctx, 108, 304, 146, 312, 182, 300, 7.5, stripeSoft, 0.46);
  drawOrganicBrushStripe(ctx, 328, 372, 362, 378, 394, 368, 7.2, stripeSoft, 0.44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createMikanTailBaseTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, S, 0);
  grad.addColorStop(0, '#e88e3a');
  grad.addColorStop(0.5, '#f09c48');
  grad.addColorStop(1, '#f3a754');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  paintSoftPlushMottling(ctx, S, S, 77);

  drawOrganicBrushStripe(ctx, S * 0.22, -16, S * 0.25, S * 0.5, S * 0.21, S + 16, 15, '#b85719', 0.72);
  drawOrganicBrushStripe(ctx, S * 0.55, -16, S * 0.51, S * 0.5, S * 0.56, S + 16, 16, '#c4601c', 0.68);
  drawOrganicBrushStripe(ctx, S * 0.86, -16, S * 0.89, S * 0.5, S * 0.85, S + 16, 14, '#b85719', 0.66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createMikanTailTexture() {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, S, 0);
  grad.addColorStop(0, '#f3a754');
  grad.addColorStop(0.66, '#f6b86c');
  grad.addColorStop(1, '#fff3df');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  paintSoftPlushMottling(ctx, S, S, 91);

  drawOrganicBrushStripe(ctx, S * 0.19, -16, S * 0.22, S * 0.5, S * 0.18, S + 16, 14, '#b85719', 0.70);
  drawOrganicBrushStripe(ctx, S * 0.48, -16, S * 0.45, S * 0.5, S * 0.49, S + 16, 13, '#c4601c', 0.64);

  const tipGrad = ctx.createLinearGradient(S * 0.58, 0, S * 0.82, 0);
  tipGrad.addColorStop(0, 'rgba(255, 244, 226, 0)');
  tipGrad.addColorStop(1, '#fff4e2');
  ctx.fillStyle = tipGrad;
  ctx.fillRect(S * 0.58, 0, S * 0.42, S);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createFlushPawGeometry(radius = 0.172) {
  const geo = new THREE.SphereGeometry(radius, 28, 22);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;
    const angle = Math.acos(THREE.MathUtils.clamp(-ny, -1, 1));
    const rad = (angle / Math.PI) * 0.48;
    const horiz = Math.hypot(nx, nz);
    const dx = horiz > 1e-6 ? nx / horiz : 0;
    const dz = horiz > 1e-6 ? nz / horiz : 0;
    uv.setXY(i, 0.5 + dx * rad, 0.5 + dz * rad);
  }
  uv.needsUpdate = true;
  return geo;
}

function createFlushPawPadTexture(baseHex = '#fff4e2', padHex = '#f59eb3', shadeHex = '#e6849d') {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, S, S);

  const drawSoftPad = (cx, cy, rx, ry, rot = 0) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    ctx.filter = 'blur(4px)';
    ctx.fillStyle = padHex;
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.08, ry * 1.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.filter = 'blur(1.4px)';
    ctx.globalAlpha = 0.94;
    const g = ctx.createRadialGradient(-rx * 0.12, -ry * 0.14, rx * 0.08, 0, 0, Math.max(rx, ry) * 1.05);
    g.addColorStop(0.0, '#ffc2d0');
    g.addColorStop(0.58, padHex);
    g.addColorStop(1.0, shadeHex);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const mid = S * 0.5;
  ctx.save();
  ctx.translate(mid, mid + 34);
  ctx.filter = 'blur(3.5px)';
  ctx.fillStyle = padHex;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.bezierCurveTo(22, -24, 42, -6, 39, 14);
  ctx.bezierCurveTo(36, 28, 17, 29, 0, 23);
  ctx.bezierCurveTo(-17, 29, -36, 28, -39, 14);
  ctx.bezierCurveTo(-42, -6, -22, -24, 0, -24);
  ctx.closePath();
  ctx.fill();

  ctx.filter = 'blur(1.4px)';
  ctx.globalAlpha = 0.94;
  const mg = ctx.createRadialGradient(-4, -5, 4, 0, 2, 42);
  mg.addColorStop(0.0, '#ffc2d0');
  mg.addColorStop(0.6, padHex);
  mg.addColorStop(1.0, shadeHex);
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.restore();

  drawSoftPad(mid - 42, mid - 14, 15.5, 19.5, -0.34);
  drawSoftPad(mid, mid - 30, 17.5, 22.0, 0.0);
  drawSoftPad(mid + 42, mid - 14, 15.5, 19.5, 0.34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCoatTextures(catId) {
  if (catId === 'mikan') {
    return {
      headTex: createMikanHeadTexture(),
      bodyTex: createMikanBodyTexture(),
      earTex: createMikanBodyTexture(),
      tailBaseTex: createMikanTailBaseTexture(),
      tailTipTex: createMikanTailTexture(),
      tailJointCol: 0xf09c48,
      tailTipCapCol: 0xfff4e2,
    };
  }

  const toTex = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = 4;
    return t;
  };

  if (catId === 'mochi') {
    const mkBase = (W, H, seed) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, '#fffaf2');
      g.addColorStop(0.6, '#fcf2e3');
      g.addColorStop(1.0, '#f2e2cd');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      paintSoftPlushMottling(ctx, W, H, seed);
      return { c, ctx };
    };

    const head = mkBase(1024, 512, 201);
    drawSoftCalicoPatch(head.ctx, 1024 * 0.36, 512 * 0.28, 128, 92, -0.25, '#e88d3e', 0.90);
    drawSoftCalicoPatch(head.ctx, 1024 * 0.66, 512 * 0.25, 118, 86, 0.28, '#463d42', 0.86);
    drawSoftCalicoPatch(head.ctx, 1024 * 0.72, 512 * 0.56, 76, 54, 0.15, '#e88d3e', 0.84);
    drawWrappedCalicoPatch(head.ctx, 1024, 30, 512 * 0.44, 155, 108, -0.18, '#e88d3e', 0.88);
    drawWrappedCalicoPatch(head.ctx, 1024, -125, 512 * 0.62, 118, 86, 0.24, '#463d42', 0.84);

    const body = mkBase(512, 512, 202);
    drawWrappedCalicoPatch(body.ctx, 512, 130, 165, 104, 82, 0.22, '#e88d3e', 0.88);
    drawWrappedCalicoPatch(body.ctx, 512, 375, 290, 108, 86, -0.28, '#463d42', 0.84);
    drawWrappedCalicoPatch(body.ctx, 512, 245, 395, 84, 62, 0.16, '#e88d3e', 0.80);

    const tailBase = mkBase(256, 256, 203);
    drawSoftCalicoPatch(tailBase.ctx, 88, 128, 62, 145, 0.1, '#e88d3e', 0.88);
    drawSoftCalicoPatch(tailBase.ctx, 198, 128, 56, 145, -0.08, '#463d42', 0.85);

    const tailTip = mkBase(256, 256, 204);
    drawSoftCalicoPatch(tailTip.ctx, 64, 128, 56, 145, 0.06, '#e88d3e', 0.86);
    const tg = tailTip.ctx.createLinearGradient(140, 0, 215, 0);
    tg.addColorStop(0, 'rgba(255,250,242,0)');
    tg.addColorStop(1, '#fffaf2');
    tailTip.ctx.fillStyle = tg;
    tailTip.ctx.fillRect(140, 0, 116, 256);

    return {
      headTex: toTex(head.c),
      bodyTex: toTex(body.c),
      earTex: toTex(body.c),
      tailBaseTex: toTex(tailBase.c),
      tailTipTex: toTex(tailTip.c),
      tailJointCol: 0xe89c58,
      tailTipCapCol: 0xfffaf2,
    };
  }

  if (catId === 'kuro') {
    const mkDark = (W, H, seed) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, '#444057');
      g.addColorStop(0.45, '#332f42');
      g.addColorStop(1.0, '#23202e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      let s = seed;
      const rand = () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
      for (let i = 0; i < 16; i++) {
        const mx = rand() * W;
        const my = rand() * H;
        const mr = 50 + rand() * 85;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        mg.addColorStop(0, i % 2 === 0 ? 'rgba(116, 108, 152, 0.14)' : 'rgba(20, 18, 28, 0.16)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(0, 0, W, H);
      }
      return { c, ctx };
    };

    const head = mkDark(1024, 512, 301);
    head.ctx.save();
    const cx = 512;
    const cy = 512 * 0.265;
    const moonGlow = head.ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
    moonGlow.addColorStop(0, 'rgba(255, 226, 118, 0.45)');
    moonGlow.addColorStop(1, 'rgba(255, 226, 118, 0)');
    head.ctx.fillStyle = moonGlow;
    head.ctx.fillRect(cx - 60, cy - 60, 120, 120);

    const mc = document.createElement('canvas');
    mc.width = 96;
    mc.height = 96;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = '#ffe173';
    mctx.beginPath();
    mctx.arc(48, 48, 28, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(57, 42, 23, 0, Math.PI * 2);
    mctx.fill();
    head.ctx.drawImage(mc, cx - 48, cy - 48);
    head.ctx.restore();

    const body = mkDark(512, 512, 302);
    const tailBase = mkDark(256, 256, 303);
    const tailTip = mkDark(256, 256, 304);
    const tg = tailTip.ctx.createLinearGradient(150, 0, 225, 0);
    tg.addColorStop(0, 'rgba(92, 86, 116, 0)');
    tg.addColorStop(1, '#5d5775');
    tailTip.ctx.fillStyle = tg;
    tailTip.ctx.fillRect(150, 0, 106, 256);

    return {
      headTex: toTex(head.c),
      bodyTex: toTex(body.c),
      earTex: toTex(body.c),
      tailBaseTex: toTex(tailBase.c),
      tailTipTex: toTex(tailTip.c),
      tailJointCol: 0x332f42,
      tailTipCapCol: 0x5d5775,
    };
  }

  if (catId === 'yuki') {
    const mkIvory = (W, H, seed) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, '#ffffff');
      g.addColorStop(0.6, '#f8f5f0');
      g.addColorStop(1.0, '#ede7e1');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      paintSoftPlushMottling(ctx, W, H, seed);
      return { c, ctx };
    };

    const head = mkIvory(1024, 512, 401);
    drawSoftCalicoPatch(head.ctx, 1024 * 0.365, 512 * 0.48, 128, 86, -0.14, '#a29ab2', 0.62);
    drawSoftCalicoPatch(head.ctx, 1024 * 0.635, 512 * 0.48, 128, 86, 0.14, '#a29ab2', 0.62);
    drawSoftCalicoPatch(head.ctx, 1024 * 0.50, 512 * 0.56, 72, 92, 0, '#ffffff', 0.78);
    drawWrappedCalicoPatch(head.ctx, 1024, 0, 512 * 0.34, 175, 95, 0, '#b5aec4', 0.42);

    const body = mkIvory(512, 512, 402);
    drawWrappedCalicoPatch(body.ctx, 512, 256, 175, 190, 95, 0, '#beb7cc', 0.36);

    const ear = mkIvory(256, 256, 405);
    const eg = ear.ctx.createLinearGradient(0, 0, 0, 256);
    eg.addColorStop(0.0, '#857d96');
    eg.addColorStop(0.55, '#aba3bb');
    eg.addColorStop(1.0, '#f4eff5');
    ear.ctx.fillStyle = eg;
    ear.ctx.fillRect(0, 0, 256, 256);

    const tailBase = mkIvory(256, 256, 403);
    const bg = tailBase.ctx.createLinearGradient(0, 0, 256, 0);
    bg.addColorStop(0, '#f4f0eb');
    bg.addColorStop(1, '#c5bed2');
    tailBase.ctx.fillStyle = bg;
    tailBase.ctx.fillRect(0, 0, 256, 256);

    const tailTip = mkIvory(256, 256, 404);
    const tg = tailTip.ctx.createLinearGradient(0, 0, 256, 0);
    tg.addColorStop(0, '#c5bed2');
    tg.addColorStop(0.7, '#948ba6');
    tg.addColorStop(1, '#847b96');
    tailTip.ctx.fillStyle = tg;
    tailTip.ctx.fillRect(0, 0, 256, 256);

    return {
      headTex: toTex(head.c),
      bodyTex: toTex(body.c),
      earTex: toTex(ear.c),
      tailBaseTex: toTex(tailBase.c),
      tailTipTex: toTex(tailTip.c),
      tailJointCol: 0xd9d3e0,
      tailTipCapCol: 0x847b96,
    };
  }

  if (catId === 'persian') {
    // Pure White Longhaired Show Persian ("Odd-Eyed White Fluff")
    const mkPureWhite = (W, H, seed) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0.0, '#ffffff');
      g.addColorStop(0.55, '#fdfcfe');
      g.addColorStop(1.0, '#f4f1f8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      let s = seed;
      const rand = () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
      for (let i = 0; i < 16; i++) {
        const mx = rand() * W;
        const my = rand() * H;
        const mr = 40 + rand() * 75;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, mr);
        mg.addColorStop(0, i % 2 === 0 ? 'rgba(255, 255, 255, 0.40)' : 'rgba(222, 218, 234, 0.14)');
        mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = mg;
        ctx.fillRect(0, 0, W, H);
      }
      return c;
    };

    const headC = mkPureWhite(1024, 512, 621);
    const bodyC = mkPureWhite(512, 512, 622);
    const earC = mkPureWhite(256, 256, 623);
    const tailC = mkPureWhite(256, 256, 624);

    const toTailTex = (c) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    };
    return {
      headTex: toTex(headC),
      bodyTex: toTex(bodyC),
      earTex: toTex(earC),
      tailBaseTex: toTailTex(tailC),
      tailTipTex: toTailTex(tailC),
      tailJointCol: 0xfdfcfe,
      tailTipCapCol: 0xffffff,
    };
  }

  if (catId === 'mainecoon') {
    // Black Smoke Little-Lion Maine Coon (adapted from user's real Black Smoke Maine Coon photo!)
    const W = 1024;
    const H = 512;
    const headC = document.createElement('canvas');
    headC.width = W;
    headC.height = H;
    const hctx = headC.getContext('2d');

    const hGrad = hctx.createLinearGradient(0, 0, 0, H);
    hGrad.addColorStop(0.0, '#1e1d22');
    hGrad.addColorStop(0.38, '#2b2930');
    hGrad.addColorStop(0.74, '#3a3840');
    hGrad.addColorStop(1.0, '#4a4852');
    hctx.fillStyle = hGrad;
    hctx.fillRect(0, 0, W, H);

    let ms = 711;
    const mrand = () => {
      ms = (ms * 1664525 + 1013904223) % 4294967296;
      return ms / 4294967296;
    };
    for (let i = 0; i < 18; i++) {
      const mx = mrand() * W;
      const my = mrand() * H;
      const mr = 48 + mrand() * 84;
      const g = hctx.createRadialGradient(mx, my, 4, mx, my, mr);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(185, 192, 204, 0.14)' : 'rgba(12, 11, 16, 0.24)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      hctx.fillStyle = g;
      hctx.fillRect(0, 0, W, H);
    }

    const smokeSilver = '#a4aab6';
    const inkBlack = '#141318';

    drawWrappedCalicoPatch(hctx, W, 0, H * 0.62, 230, 110, 0, '#44434c', 0.42);
    drawSoftCalicoPatch(hctx, W * 0.26, H * 0.60, 115, 86, -0.18, smokeSilver, 0.30);
    drawSoftCalicoPatch(hctx, W * 0.74, H * 0.60, 115, 86, 0.18, smokeSilver, 0.30);

    drawSoftCalicoPatch(hctx, W * 0.50, H * 0.54, 175, 145, 0, '#222026', 0.76);
    drawSoftCalicoPatch(hctx, W * 0.50, H * 0.74, 145, 90, 0, '#2c2930', 0.78);

    drawOrganicBrushStripe(hctx, W * 0.468, H * 0.39, W * 0.462, H * 0.26, W * 0.445, H * 0.16, 7.0, smokeSilver, 0.34);
    drawOrganicBrushStripe(hctx, W * 0.532, H * 0.39, W * 0.538, H * 0.26, W * 0.555, H * 0.16, 7.0, smokeSilver, 0.34);
    drawOrganicBrushStripe(hctx, W * 0.50, H * 0.39, W * 0.50, H * 0.26, W * 0.50, H * 0.14, 7.5, inkBlack, 0.72);
    for (const side of [-1, 1]) {
      drawOrganicBrushStripe(
        hctx,
        W * (0.5 + side * 0.16), H * 0.52,
        W * (0.5 + side * 0.24), H * 0.49,
        W * (0.5 + side * 0.33), H * 0.52,
        8.5, inkBlack, 0.62
      );
    }

    const S = 512;
    const bodyC = document.createElement('canvas');
    bodyC.width = S;
    bodyC.height = S;
    const bctx = bodyC.getContext('2d');
    const bGrad = bctx.createLinearGradient(0, 0, S, 0);
    bGrad.addColorStop(0.0, '#4e4f58');
    bGrad.addColorStop(0.24, '#323138');
    bGrad.addColorStop(0.50, '#201f24');
    bGrad.addColorStop(0.76, '#323138');
    bGrad.addColorStop(1.0, '#4e4f58');
    bctx.fillStyle = bGrad;
    bctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 16; i++) {
      const mx = mrand() * S;
      const my = mrand() * S;
      const mr = 46 + mrand() * 78;
      const g = bctx.createRadialGradient(mx, my, 4, mx, my, mr);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(195, 200, 212, 0.18)' : 'rgba(12, 12, 16, 0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      bctx.fillStyle = g;
      bctx.fillRect(0, 0, S, S);
    }
    drawSoftCalicoPatch(bctx, 256, 230, 120, 165, 0, '#19181d', 0.42);
    for (const side of [-1, 1]) {
      drawSoftCalicoPatch(bctx, 256 + side * 145, 255, 65, 130, 0, '#626672', 0.18);
    }

    const earC = document.createElement('canvas');
    earC.width = 256;
    earC.height = 256;
    const ectx = earC.getContext('2d');
    const eg = ectx.createLinearGradient(0, 0, 0, 256);
    eg.addColorStop(0.0, '#101014');
    eg.addColorStop(0.45, '#242329');
    eg.addColorStop(1.0, '#3e3d45');
    ectx.fillStyle = eg;
    ectx.fillRect(0, 0, 256, 256);

    const tailBaseC = document.createElement('canvas');
    tailBaseC.width = 256;
    tailBaseC.height = 256;
    const tbctx = tailBaseC.getContext('2d');
    const tbg = tbctx.createLinearGradient(0, 0, 256, 0);
    tbg.addColorStop(0, '#2c2b32');
    tbg.addColorStop(1, '#393840');
    tbctx.fillStyle = tbg;
    tbctx.fillRect(0, 0, 256, 256);
    drawOrganicBrushStripe(tbctx, 68, -18, 72, 128, 66, 274, 22, '#9fa5b2', 0.36);
    drawOrganicBrushStripe(tbctx, 168, -18, 162, 128, 172, 274, 22, '#9fa5b2', 0.34);

    const tailTipC = document.createElement('canvas');
    tailTipC.width = 256;
    tailTipC.height = 256;
    const ttctx = tailTipC.getContext('2d');
    ttctx.fillStyle = '#383740';
    ttctx.fillRect(0, 0, 256, 256);
    drawOrganicBrushStripe(ttctx, 56, -18, 60, 128, 54, 274, 20, '#9fa5b2', 0.34);
    const tg = ttctx.createLinearGradient(112, 0, 212, 0);
    tg.addColorStop(0, 'rgba(18, 17, 22, 0)');
    tg.addColorStop(0.55, '#1e1d23');
    tg.addColorStop(1, '#121116');
    ttctx.fillStyle = tg;
    ttctx.fillRect(112, 0, 144, 256);

    const maneC = document.createElement('canvas');
    maneC.width = 256;
    maneC.height = 256;
    const mctx = maneC.getContext('2d');
    const mg = mctx.createLinearGradient(0, 0, 0, 256);
    mg.addColorStop(0.0, '#eff2f6');
    mg.addColorStop(0.32, '#e4e8ee');
    mg.addColorStop(0.50, '#ccd1da');
    mg.addColorStop(0.68, '#e4e8ee');
    mg.addColorStop(1.0, '#eff2f6');
    mctx.fillStyle = mg;
    mctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) {
      const mx = mrand() * 256;
      const my = mrand() * 256;
      const mr = 24 + mrand() * 44;
      const g = mctx.createRadialGradient(mx, my, 2, mx, my, mr);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(255, 255, 255, 0.24)' : 'rgba(130, 138, 152, 0.14)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      mctx.fillStyle = g;
      mctx.fillRect(0, 0, 256, 256);
    }

    const toTailTex = (c) => {
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    };
    return {
      headTex: toTex(headC),
      bodyTex: toTex(bodyC),
      earTex: toTex(earC),
      maneTex: toTex(maneC),
      tailBaseTex: toTailTex(tailBaseC),
      tailTipTex: toTailTex(tailTipC),
      tailJointCol: 0x35343c,
      tailTipCapCol: 0x121116,
    };
  }

  // Maneki (#5): Satin lucky gold figurine
  const mkGold = (W, H, seed) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#ffe484');
    g.addColorStop(0.5, '#f6c84d');
    g.addColorStop(1.0, '#dea328');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    paintSoftPlushMottling(ctx, W, H, seed);
    return { c, ctx };
  };

  const head = mkGold(1024, 512, 501);
  drawOrganicBrushStripe(head.ctx, 1024 * 0.45, 512 * 0.33, 1024 * 0.48, 512 * 0.22, 1024 * 0.495, 512 * 0.12, 10, '#c88014', 0.52);
  drawOrganicBrushStripe(head.ctx, 1024 * 0.55, 512 * 0.33, 1024 * 0.52, 512 * 0.22, 1024 * 0.505, 512 * 0.12, 10, '#c88014', 0.52);
  drawOrganicBrushStripe(head.ctx, 1024 * 0.50, 512 * 0.31, 1024 * 0.50, 512 * 0.20, 1024 * 0.50, 512 * 0.10, 9, '#b56e0e', 0.50);
  for (const side of [-1, 1]) {
    drawOrganicBrushStripe(head.ctx, 1024 * (0.5 + side * 0.18), 512 * 0.54, 1024 * (0.5 + side * 0.25), 512 * 0.51, 1024 * (0.5 + side * 0.32), 512 * 0.53, 10, '#c88014', 0.48);
  }
  drawWrappedOrganicStripe(head.ctx, 1024, -160, 512 * 0.36, 10, 512 * 0.34, 165, 512 * 0.37, 14, '#c88014', 0.44);
  drawWrappedOrganicStripe(head.ctx, 1024, -145, 512 * 0.56, -12, 512 * 0.54, 150, 512 * 0.57, 13, '#c88014', 0.42);

  const body = mkGold(512, 512, 502);
  drawWrappedOrganicStripe(body.ctx, 512, 35, 160, 260, 148, 480, 170, 14, '#c88014', 0.40);
  drawWrappedOrganicStripe(body.ctx, 512, -20, 290, 220, 302, 445, 282, 14, '#c88014', 0.38);

  const tailBase = mkGold(256, 256, 503);
  drawOrganicBrushStripe(tailBase.ctx, 64, -16, 70, 128, 60, 272, 13, '#c88014', 0.44);
  drawOrganicBrushStripe(tailBase.ctx, 168, -16, 160, 128, 172, 272, 13, '#c88014', 0.44);

  const tailTip = mkGold(256, 256, 504);
  const tg = tailTip.ctx.createLinearGradient(145, 0, 215, 0);
  tg.addColorStop(0, 'rgba(255,244,200,0)');
  tg.addColorStop(1, '#fff3c4');
  tailTip.ctx.fillStyle = tg;
  tailTip.ctx.fillRect(145, 0, 111, 256);

  return {
    headTex: toTex(head.c),
    bodyTex: toTex(body.c),
    earTex: toTex(body.c),
    tailBaseTex: toTex(tailBase.c),
    tailTipTex: toTex(tailTip.c),
    tailJointCol: 0xf4c348,
    tailTipCapCol: 0xfff3c4,
  };
}

// ==================== 5 DISTINCT COZY HEAD SHAPES & PALETTES ====================

const COZY_CAT_SPECS = {
  mikan: {
    name: 'Mikan',
    sizeScale: 1.0,
    headShape: { rx: 0.61, ryTop: 0.55, ryBot: 0.515, rz: 0.565, cheekBulge: 0.045, cheekV: 0.38, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.345, posY: 0.375, posZ: 0.01, tiltZ: 0.34, height: 0.46, width: 0.23, softCatTip: false },
    colors: { cream: 0xfff4e2, pawHex: '#fff4e2', padHex: '#f59eb3', padShadeHex: '#e4829c', earInner: 0xf7b6b2, nose: 0xe88284, blush: 0xf8969e, collar: 0xd44639, bell: 0xf6ca54, whisker: 0x7c4b2c, eyeIris: null, metallic: false },
  },
  mochi: {
    name: 'Mochi',
    sizeScale: 0.94,
    headShape: { rx: 0.655, ryTop: 0.535, ryBot: 0.51, rz: 0.585, cheekBulge: 0.06, cheekV: 0.36, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.38, posY: 0.355, posZ: 0.01, tiltZ: 0.39, height: 0.405, width: 0.235, softCatTip: true },
    colors: { cream: 0xfffaf2, pawHex: '#fffaf2', padHex: '#f7a4b8', padShadeHex: '#e688a0', earInner: 0xf7b8be, nose: 0xe88b92, blush: 0xf99ba4, collar: 0x4ca988, bell: 0xf7d060, whisker: 0x7b5642, eyeIris: null, metallic: false },
  },
  kuro: {
    name: 'Kuro',
    sizeScale: 0.91,
    headShape: { rx: 0.625, ryTop: 0.575, ryBot: 0.525, rz: 0.58, cheekBulge: 0.045, cheekV: 0.38, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.345, posY: 0.40, posZ: 0.01, tiltZ: 0.27, height: 0.54, width: 0.225, softCatTip: false },
    colors: { cream: 0x464256, pawHex: '#464256', padHex: '#c48ea0', padShadeHex: '#a36e82', earInner: 0x7a6278, nose: 0x6c576b, blush: 0xb67698, collar: 0x7b5cd6, bell: 0xffe07d, whisker: 0x6f6b82, eyeIris: 0xf6b93b, metallic: false },
  },
  yuki: {
    name: 'Yuki',
    sizeScale: 1.12,
    headShape: { rx: 0.635, ryTop: 0.565, ryBot: 0.535, rz: 0.59, cheekBulge: 0.05, cheekV: 0.36, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.365, posY: 0.38, posZ: 0.01, tiltZ: 0.36, height: 0.435, width: 0.245, softCatTip: true },
    colors: { cream: 0xffffff, pawHex: '#f6f3f5', padHex: '#f3aec0', padShadeHex: '#df92a8', earInner: 0xeec4cc, nose: 0xd999a8, blush: 0xf5a2b4, collar: 0x7ba7d9, bell: 0xf6df8b, whisker: 0x9992a6, eyeIris: 0x5ba3f0, metallic: false },
  },
  persian: {
    name: 'Persian',
    sizeScale: 0.96,
    headShape: { rx: 0.665, ryTop: 0.535, ryBot: 0.505, rz: 0.555, cheekBulge: 0.088, cheekV: 0.34, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.43, posY: 0.315, posZ: 0.02, tiltZ: 0.52, height: 0.30, width: 0.215, softCatTip: true },
    colors: { cream: 0xffffff, pawHex: '#ffffff', padHex: '#f9b2c4', padShadeHex: '#e694aa', earInner: 0xfbc6d4, nose: 0xf39eb2, blush: 0xfba8b8, collar: 0xe87b9a, bell: 0xfff8f2, whisker: 0xf2eef5, eyeIris: 0xf0a62e, rightEyeIris: 0x4ea0f5, metallic: false },
  },
  mainecoon: {
    name: 'Maine Coon',
    sizeScale: 1.28,
    headShape: { rx: 0.64, ryTop: 0.56, ryBot: 0.525, rz: 0.59, cheekBulge: 0.08, cheekV: 0.35, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.34, posY: 0.385, posZ: 0.03, tiltZ: 0.28, height: 0.64, width: 0.235, softCatTip: false, lynxTuft: true },
    colors: { cream: 0xe8ebef, muzzlePaw: 0x323037, pawHex: '#2e2c33', padHex: '#6c626a', padShadeHex: '#4c444b', earInner: 0x7e767d, nose: 0x2b2328, blush: 0x785662, collar: 0x245c46, bell: 0xf2ca58, whisker: 0x201e24, eyeIris: 0xd4db54, metallic: false },
  },
  maneki: {
    name: 'Maneki',
    sizeScale: 1.06,
    headShape: { rx: 0.645, ryTop: 0.545, ryBot: 0.515, rz: 0.59, cheekBulge: 0.055, cheekV: 0.37, crownTaper: 0.0, chinTaper: 0.0, muzzleSoft: 0.0 },
    earCfg: { posX: 0.365, posY: 0.37, posZ: 0.01, tiltZ: 0.28, height: 0.46, width: 0.245, softCatTip: false },
    colors: { cream: 0xfff3c6, pawHex: '#fff3c6', padHex: '#f28a8c', padShadeHex: '#dc6a70', earInner: 0xe66456, nose: 0xd94b4b, blush: 0xf57e78, collar: 0xd63636, bell: 0xffe875, whisker: 0x9e6e22, eyeIris: null, metallic: true },
  },
};

function buildSculptedCozyHeadGeometry(shape) {
  const segU = 36;
  const segV = 24;
  const positions = [];
  const uvs = [];

  const sample = (u, v) => {
    const theta = (u - 0.5) * Math.PI * 2;
    const phi = Math.PI * (1 - v);
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    const cheekFullness = 1.0 + shape.cheekBulge * Math.exp(-Math.pow((v - shape.cheekV) / 0.23, 2));
    const crownFactor = 1.0 - shape.crownTaper * Math.pow(Math.max(0, cosP), 1.7);
    const chinFactor = 1.0 - (shape.chinTaper || 0) * Math.pow(Math.max(0, -cosP), 1.5);
    const rx = shape.rx * cheekFullness * crownFactor * chinFactor;
    const ry = cosP < 0 ? shape.ryBot : shape.ryTop;
    const muzzleSoft = 1.0 + (shape.muzzleSoft ?? 0.055) * Math.max(0, cosT) * Math.exp(-Math.pow((v - 0.36) / 0.26, 2));
    const rz = shape.rz * muzzleSoft * chinFactor;

    return new THREE.Vector3(sinP * sinT * rx, cosP * ry, sinP * cosT * rz);
  };

  for (let iv = 0; iv < segV; iv++) {
    const v0 = iv / segV;
    const v1 = (iv + 1) / segV;
    for (let iu = 0; iu < segU; iu++) {
      const u0 = iu / segU;
      const u1 = (iu + 1) / segU;
      const p00 = sample(u0, v0);
      const p10 = sample(u1, v0);
      const p11 = sample(u1, v1);
      const p01 = sample(u0, v1);

      if (iv === 0) {
        positions.push(p00.x, p00.y, p00.z, p11.x, p11.y, p11.z, p01.x, p01.y, p01.z);
        uvs.push((u0 + u1) * 0.5, v0, u1, v1, u0, v1);
      } else if (iv === segV - 1) {
        positions.push(p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p01.x, p01.y, p01.z);
        uvs.push(u0, v0, u1, v0, (u0 + u1) * 0.5, v1);
      } else {
        positions.push(p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p11.x, p11.y, p11.z);
        uvs.push(u0, v0, u1, v0, u1, v1);
        positions.push(p00.x, p00.y, p00.z, p11.x, p11.y, p11.z, p01.x, p01.y, p01.z);
        uvs.push(u0, v0, u1, v1, u0, v1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  computeSmoothSeamFreeNormals(geo);
  return geo;
}

function createCozyGlossyEye(x, side, zPos = 0.505, irisColor = null) {
  const grp = new THREE.Group();
  grp.position.set(x, 0.025, zPos);
  grp.rotation.y = side * 0.15;

  if (irisColor !== null) {
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.108, 22, 18),
      new THREE.MeshPhysicalMaterial({ color: irisColor, roughness: 0.08, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.04 })
    );
    iris.scale.set(0.94, 1.14, 0.54);
    grp.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0x161010, roughness: 0.05, clearcoat: 1.0 })
    );
    pupil.scale.set(0.90, 1.10, 0.52);
    pupil.position.set(0, 0.004, 0.022);
    grp.add(pupil);
  } else {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.106, 22, 18),
      new THREE.MeshPhysicalMaterial({ color: 0x1a1310, roughness: 0.06, metalness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.04 })
    );
    eye.scale.set(0.92, 1.12, 0.56);
    grp.add(eye);
  }

  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), shineMat);
  shine1.scale.set(1.0, 1.04, 0.55);
  shine1.position.set(0.032, 0.038, 0.058);
  grp.add(shine1);

  const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), shineMat);
  shine2.position.set(-0.028, -0.042, 0.056);
  grp.add(shine2);

  return grp;
}

function createPlushCozyEar(outerMat, innerMat, side, cfg, tuftMat = null) {
  const earPivot = new THREE.Group();
  earPivot.position.set(side * cfg.posX, cfg.posY, cfg.posZ ?? 0.01);
  earPivot.rotation.set(0.08, side * 0.14, -side * cfg.tiltZ);
  earPivot.userData.baseTiltZ = -side * cfg.tiltZ;

  const hs = (cfg.height ?? 0.465) / 0.465;
  const ws = (cfg.width ?? 0.23) / 0.23;

  const pts = cfg.lynxTuft
    ? [
        new THREE.Vector2(0.0, -0.20),
        new THREE.Vector2(0.18 * ws, -0.16),
        new THREE.Vector2(0.232 * ws, -0.05),
        new THREE.Vector2(0.236 * ws, 0.05 * hs),
        new THREE.Vector2(0.188 * ws, 0.20 * hs),
        new THREE.Vector2(0.118 * ws, 0.34 * hs),
        new THREE.Vector2(0.052 * ws, 0.43 * hs),
        new THREE.Vector2(0.024 * ws, 0.485 * hs),
        new THREE.Vector2(0.0, 0.525 * hs),
      ]
    : cfg.softCatTip
    ? [
        new THREE.Vector2(0.0, -0.20),
        new THREE.Vector2(0.18 * ws, -0.16),
        new THREE.Vector2(0.228 * ws, -0.06),
        new THREE.Vector2(0.232 * ws, 0.04 * hs),
        new THREE.Vector2(0.188 * ws, 0.20 * hs),
        new THREE.Vector2(0.125 * ws, 0.34 * hs),
        new THREE.Vector2(0.062 * ws, 0.43 * hs),
        new THREE.Vector2(0.0, 0.465 * hs),
      ]
    : [
        new THREE.Vector2(0.0, -0.20),
        new THREE.Vector2(0.175 * ws, -0.16),
        new THREE.Vector2(0.225 * ws, -0.06),
        new THREE.Vector2(0.23 * ws, 0.04 * hs),
        new THREE.Vector2(0.182 * ws, 0.19 * hs),
        new THREE.Vector2(0.112 * ws, 0.34 * hs),
        new THREE.Vector2(0.044 * ws, 0.44 * hs),
        new THREE.Vector2(0.0, 0.465 * hs),
      ];

  const outer = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), outerMat);
  outer.scale.set(1.02, 1.0, 0.62);
  outer.castShadow = true;
  earPivot.add(outer);

  const innerPts = cfg.softCatTip
    ? [
        new THREE.Vector2(0.0, -0.02),
        new THREE.Vector2(0.125 * ws, -0.02),
        new THREE.Vector2(0.15 * ws, 0.06 * hs),
        new THREE.Vector2(0.108 * ws, 0.21 * hs),
        new THREE.Vector2(0.054 * ws, 0.33 * hs),
        new THREE.Vector2(0.0, 0.358 * hs),
      ]
    : [
        new THREE.Vector2(0.0, -0.02),
        new THREE.Vector2(0.125 * ws, -0.02),
        new THREE.Vector2(0.148 * ws, 0.06 * hs),
        new THREE.Vector2(0.102 * ws, 0.21 * hs),
        new THREE.Vector2(0.042 * ws, 0.33 * hs),
        new THREE.Vector2(0.0, 0.355 * hs),
      ];
  const inner = new THREE.Mesh(new THREE.LatheGeometry(innerPts, 18), innerMat);
  inner.scale.set(1.0, 1.0, 0.36);
  inner.position.set(0, 0.02, 0.088 * ws);
  earPivot.add(inner);

  return earPivot;
}

function buildPlushLionManeGeometry(shape) {
  const segU = 72;
  const segV = 18;
  const petals = 12;
  const positions = [];
  const uvs = [];

  const ringRx = shape.rx * 0.96;
  const ringRyTop = shape.ryTop * 0.72;
  const ringRyBot = shape.ryBot * 0.90;

  const sample = (u, v) => {
    const theta = u * Math.PI * 2;
    const phi = v * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const topF = Math.max(0, cosT);
    const botF = Math.max(0, -cosT);
    const sideF = Math.abs(sinT);
    const cheekJawF = THREE.MathUtils.clamp(1.0 - Math.pow(topF, 1.35) * 0.88, 0.12, 1.0);

    const cx = sinT * ringRx * (0.94 + cheekJawF * 0.10);
    const cy = cosT >= 0 ? cosT * ringRyTop : cosT * ringRyBot;
    const cz = -0.02 - topF * 0.24 + botF * 0.25 + sideF * 0.03;

    const scallop = 0.5 + 0.5 * Math.cos(theta * petals);
    const baseThick = 0.075 + cheekJawF * 0.105 + botF * 0.038 + sideF * 0.032;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);

    const outwardWave = cosP > 0 ? 1.0 + (0.40 * cheekJawF) * Math.pow(scallop, 0.76) * cosP : 0.84;
    const rOut = baseThick * outwardWave * 1.15;
    const rZ = baseThick * (0.82 + 0.14 * scallop);

    return new THREE.Vector3(cx + sinT * (rOut * cosP), cy + cosT * (rOut * cosP), cz - rZ * sinP);
  };

  for (let iu = 0; iu < segU; iu++) {
    const u0 = iu / segU;
    const u1 = (iu + 1) / segU;
    for (let iv = 0; iv < segV; iv++) {
      const v0 = iv / segV;
      const v1 = (iv + 1) / segV;
      const p00 = sample(u0, v0);
      const p10 = sample(u1, v0);
      const p11 = sample(u1, v1);
      const p01 = sample(u0, v1);
      positions.push(
        p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p11.x, p11.y, p11.z,
        p00.x, p00.y, p00.z, p11.x, p11.y, p11.z, p01.x, p01.y, p01.z
      );
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  computeSmoothSeamFreeNormals(geo);
  return geo;
}

// ==================== UPGRADED WEARABLE HATS & GEAR (ADAPTED TO EACH HEAD SHAPE) ====================

let yuzuTexCache = null;
function getYuzuTex() {
  if (yuzuTexCache) return yuzuTexCache;
  const yc = document.createElement('canvas');
  yc.width = 256;
  yc.height = 256;
  const yctx = yc.getContext('2d');
  const yg = yctx.createLinearGradient(0, 0, 0, 256);
  yg.addColorStop(0.0, '#ffd44c');
  yg.addColorStop(0.55, '#f6b828');
  yg.addColorStop(1.0, '#de9318');
  yctx.fillStyle = yg;
  yctx.fillRect(0, 0, 256, 256);
  let s = 55;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 650; i++) {
    yctx.fillStyle = rand() > 0.5 ? 'rgba(255,244,180,0.22)' : 'rgba(182,110,12,0.18)';
    yctx.beginPath();
    yctx.arc(rand() * 256, rand() * 256, 1.5 + rand() * 2.2, 0, Math.PI * 2);
    yctx.fill();
  }
  const tex = new THREE.CanvasTexture(yc);
  tex.colorSpace = THREE.SRGBColorSpace;
  yuzuTexCache = tex;
  return tex;
}

let lotusLeafTexCache = null;
function getLotusLeafTex() {
  if (lotusLeafTexCache) return lotusLeafTexCache;
  const lc = document.createElement('canvas');
  lc.width = 256;
  lc.height = 256;
  const lctx = lc.getContext('2d');
  const lg = lctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  lg.addColorStop(0.0, '#78c96b');
  lg.addColorStop(0.65, '#4da055');
  lg.addColorStop(1.0, '#367c42');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 256, 256);
  lctx.strokeStyle = 'rgba(204, 245, 174, 0.38)';
  lctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    lctx.beginPath();
    lctx.moveTo(128, 128);
    lctx.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124);
    lctx.stroke();
  }
  const tex = new THREE.CanvasTexture(lc);
  tex.colorSpace = THREE.SRGBColorSpace;
  lotusLeafTexCache = tex;
  return tex;
}

function buildCozyHatMesh(hatId, shape) {
  const group = new THREE.Group();
  if (!hatId || hatId === 'none') return group;

  const zOff = shape.rz - 0.565;
  const eyeX = 0.235 + (shape.rx - 0.61) * 0.26;
  const crownTop = shape.ryTop;

  if (hatId === 'yuzu') {
    const fruit = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 24, 18),
      new THREE.MeshPhysicalMaterial({ map: getYuzuTex(), roughness: 0.34, clearcoat: 0.45 })
    );
    fruit.scale.set(1.08, 0.88, 1.08);
    fruit.position.set(0, 0.14, 0.02);
    fruit.castShadow = true;
    group.add(fruit);

    const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.034, 10), makePlushMat(0x527d36, { roughness: 0.6 }));
    calyx.position.set(0, 0.30, 0.02);
    group.add(calyx);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.075, 8), makePlushMat(0x5c4228));
    stem.position.set(0.008, 0.335, 0.02);
    stem.rotation.z = -0.15;
    group.add(stem);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 14, 10),
      new THREE.MeshPhysicalMaterial({ color: 0x4ca24c, roughness: 0.36, clearcoat: 0.4 })
    );
    leaf.scale.set(1.55, 0.24, 0.72);
    leaf.position.set(0.105, 0.335, 0.04);
    leaf.rotation.set(0.12, -0.22, 0.34);
    leaf.castShadow = true;
    group.add(leaf);
  } else if (hatId === 'lotus') {
    const leafGeo = new THREE.ConeGeometry(0.45, 0.19, 34, 6, true);
    const pos = leafGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const ang = Math.atan2(z, x);
      pos.setY(i, y + Math.sin(ang * 7) * 0.026 * Math.pow(r / 0.45, 1.8));
    }
    leafGeo.computeVertexNormals();

    const cap = new THREE.Mesh(
      leafGeo,
      makePlushMat(0xffffff, { map: getLotusLeafTex(), roughness: 0.52, side: THREE.DoubleSide })
    );
    cap.position.set(0, 0.08, 0.01);
    cap.rotation.z = -0.06;
    cap.castShadow = true;
    group.add(cap);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.12, 10), makePlushMat(0x3f7b40));
    stem.position.set(0.02, 0.21, 0.01);
    stem.rotation.z = -0.28;
    group.add(stem);

    const dewMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6fbff,
      roughness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });
    [
      [0.18, 0.11, 0.12, 0.036],
      [-0.14, 0.12, 0.10, 0.028],
    ].forEach(([x, y, z, r]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), dewMat);
      d.scale.set(1.15, 0.72, 1.15);
      d.position.set(x, y, z);
      group.add(d);
    });
  } else if (hatId === 'glasses') {
    const goldMat = makePlushMat(0xefd074, { roughness: 0.22, metalness: 0.86 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcf4ff,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    });
    const eyeYLocal = 0.025 - crownTop;
    const zFace = 0.565 + zOff;

    [-eyeX, eyeX].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 12, 30), goldMat);
      rim.position.set(x, eyeYLocal, zFace);
      group.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.145, 24), lensMat);
      lens.position.set(x, eyeYLocal, zFace - 0.004);
      group.add(lens);
    });

    const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 10, 16, Math.PI), goldMat);
    bridge.position.set(0, eyeYLocal + 0.015, zFace);
    group.add(bridge);
  } else if (hatId === 'mala') {
    // 18-bead sandalwood prayer necklace draped around the Pocket Chibi collar!
    const beadMat = new THREE.MeshPhysicalMaterial({ color: 0x8a4826, roughness: 0.28, clearcoat: 0.65 });
    const guruMat = new THREE.MeshPhysicalMaterial({ color: 0xdca74c, roughness: 0.24, metalness: 0.42, clearcoat: 0.72 });
    const neckY = -shape.ryBot - crownTop + 0.04;
    const count = 16;
    const ringR = 0.39;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const isGuru = i === 0;
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(isGuru ? 0.068 : 0.052, 14, 12),
        isGuru ? guruMat : beadMat
      );
      bead.position.set(Math.sin(a) * ringR, neckY - Math.cos(a) * 0.055, Math.cos(a) * ringR + 0.03);
      bead.castShadow = true;
      group.add(bead);
    }
  } else if (hatId === 'halo') {
    const haloGrp = new THREE.Group();
    haloGrp.userData.isHalo = true;
    haloGrp.position.set(0, 0.34, -0.02);

    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xffe478,
      emissive: new THREE.Color(0xffb830),
      emissiveIntensity: 0.78,
      roughness: 0.20,
      metalness: 0.78,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.036, 16, 44), haloMat);
    ring.rotation.x = Math.PI / 2;
    haloGrp.add(ring);

    const starMat = new THREE.MeshBasicMaterial({ color: 0xfff6c2 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), starMat);
      star.position.set(Math.cos(a) * 0.45, 0.02, Math.sin(a) * 0.45);
      haloGrp.add(star);
    }
    group.add(haloGrp);
  } else if (hatId === 'kitsune') {
    // Worn jauntily tilted on the upper-left side of the crown so the cat's own face & ears shine!
    const { group: mGrp, update } = createKitsuneMaskMesh();
    mGrp.scale.setScalar(0.72);
    mGrp.position.set(-0.22, -0.06, 0.20);
    mGrp.rotation.set(-0.26, -0.44, 0.34);
    group.add(mGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'frog') {
    const { group: fGrp, update } = createFrogBeretMesh();
    fGrp.scale.setScalar(0.84);
    fGrp.position.set(0, -0.04, 0.03);
    group.add(fGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'daifuku') {
    const { group: dGrp, update } = createStrawberryDaifukuMesh();
    dGrp.scale.setScalar(0.68);
    dGrp.position.set(0, -0.02, 0.03);
    group.add(dGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'duck') {
    const { group: duckGrp, update } = createOnsenDucklingMesh();
    duckGrp.scale.setScalar(0.76);
    duckGrp.position.set(0, -0.02, 0.03);
    group.add(duckGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'torii') {
    const { group: tGrp, update } = createToriiCrownMesh();
    tGrp.scale.setScalar(0.92);
    tGrp.position.set(0, -0.14, 0.02);
    group.add(tGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'tiger') {
    const { group: tgGrp, update } = createTigerCapMesh();
    tgGrp.scale.setScalar(0.82);
    tgGrp.position.set(0, -0.05, 0.03);
    group.add(tgGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'pharaoh') {
    const { group: phGrp, update } = createPharaohNemesMesh();
    phGrp.scale.setScalar(0.96);
    phGrp.position.set(0, -0.14, 0.01);
    group.add(phGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'cowboy') {
    const { group: cwGrp, update } = createCowboyHatMesh();
    cwGrp.scale.setScalar(0.84);
    cwGrp.position.set(0, -0.04, 0.02);
    cwGrp.rotation.set(-0.08, 0.05, -0.06);
    group.add(cwGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'sombrero') {
    const { group: smGrp, update } = createFiestaSombreroMesh();
    smGrp.scale.setScalar(0.82);
    smGrp.position.set(0, -0.03, 0.02);
    smGrp.rotation.set(-0.08, 0, -0.10);
    group.add(smGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'marigold_crown') {
    const { group: mcGrp, update } = createMarigoldCrownMesh();
    mcGrp.scale.setScalar(0.92);
    mcGrp.position.set(0, -0.05, 0.01);
    group.add(mcGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'stargazer') {
    const { group: sgGrp, update } = createStargazerCapMesh();
    sgGrp.scale.setScalar(0.86);
    sgGrp.position.set(0, -0.03, 0.02);
    sgGrp.rotation.set(-0.06, 0, -0.08);
    group.add(sgGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'beret') {
    // Cozy Parisian crimson wool beret with cute top stem & cream silk ribbon bow!
    const woolMat = makePlushMat(0xb8384a, { roughness: 0.88 });
    const bowMat = makePlushMat(0xfff1dc, { roughness: 0.55 });
    const beretGrp = new THREE.Group();
    beretGrp.position.set(0.06, 0.04, 0.02);
    beretGrp.rotation.set(-0.08, 0.05, -0.22);

    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), woolMat);
    disc.scale.set(1.12, 0.36, 1.06);
    disc.position.y = 0.08;
    disc.castShadow = true;
    beretGrp.add(disc);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 10, 28), makePlushMat(0x8c2434, { roughness: 0.82 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.01;
    beretGrp.add(band);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.10, 8), woolMat);
    stem.position.set(0, 0.24, 0);
    stem.rotation.z = 0.25;
    beretGrp.add(stem);

    for (const s of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), bowMat);
      loop.scale.set(1.3, 0.65, 0.55);
      loop.position.set(-0.22 + s * 0.065, 0.07, 0.24);
      loop.rotation.y = 0.55;
      loop.rotation.z = s * 0.25;
      beretGrp.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), makePlushMat(0xf0c75e, { roughness: 0.32, metalness: 0.55 }));
    knot.position.set(-0.22, 0.07, 0.26);
    beretGrp.add(knot);

    group.add(beretGrp);
  } else if (hatId === 'crown') {
    const { group: crGrp, update } = createRoyalCrownMesh();
    crGrp.scale.setScalar(0.76);
    crGrp.position.set(0, -0.01, 0.02);
    group.add(crGrp);
    group.userData.hatUpdate = update;
  }

  return group;
}

// ==================== GAME CAT RIG BUILDER ====================

function makeTailSegmentMesh(curvePts, r0, r1, mat) {
  const segCurve = new THREE.CatmullRomCurve3(curvePts);
  const lenSegs = 12;
  const radSegs = 14;
  const frames = segCurve.computeFrenetFrames(lenSegs, false);
  const pos = [];
  const uvs = [];
  const rings = [];

  for (let i = 0; i <= lenSegs; i++) {
    const t = i / lenSegs;
    const c = segCurve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = THREE.MathUtils.lerp(r0, r1, t);
    const ring = [];
    for (let j = 0; j < radSegs; j++) {
      const a = (j / radSegs) * Math.PI * 2;
      ring.push(c.clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r));
    }
    rings.push({ pts: ring, t });
  }
  for (let i = 0; i < lenSegs; i++) {
    const aR = rings[i];
    const bR = rings[i + 1];
    for (let j = 0; j < radSegs; j++) {
      const jn = (j + 1) % radSegs;
      const a = aR.pts[j];
      const b = aR.pts[jn];
      const c = bR.pts[jn];
      const d = bR.pts[j];
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
      uvs.push(aR.t, j / radSegs, aR.t, (j + 1) / radSegs, bR.t, (j + 1) / radSegs, aR.t, j / radSegs, bR.t, (j + 1) / radSegs, bR.t, j / radSegs);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  computeSmoothSeamFreeNormals(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createCatRig(catConfig, hatId = 'none') {
  const catId = catConfig?.id || 'mikan';
  const spec = COZY_CAT_SPECS[catId] || COZY_CAT_SPECS.mikan;
  const col = spec.colors;
  const shape = spec.headShape;

  const sizeScale = spec.sizeScale ?? 1.0;
  const root = new THREE.Group();
  root.scale.setScalar(1.12 * sizeScale);

  const flockBump = getFlockBumpTexture();
  const { headTex, bodyTex, earTex, maneTex, bellyTex, tailBaseTex, tailTipTex, tailJointCol, tailTipCapCol } = createCoatTextures(catId);
  const pawPadTex = createFlushPawPadTexture(col.pawHex, col.padHex, col.padShadeHex);

  const furRough = col.metallic ? 0.40 : 0.78;
  const furMetal = col.metallic ? 0.30 : 0.02;

  const headFurMat = makePlushMat(0xffffff, { map: headTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const bodyFurMat = makePlushMat(0xffffff, { map: bodyTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const earFurMat = makePlushMat(0xffffff, { map: earTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const maneMat = maneTex
    ? makePlushMat(0xffffff, { map: maneTex, bumpMap: flockBump, bumpScale: 0.009, roughness: 0.84, metalness: 0.01 })
    : null;
  const tailBaseMat = makePlushMat(0xffffff, { map: tailBaseTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const tailFurMat = makePlushMat(0xffffff, { map: tailTipTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const tailJointMat = makePlushMat(tailJointCol, { bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const creamMat = makePlushMat(col.cream, { bumpMap: flockBump, bumpScale: 0.005, roughness: col.metallic ? 0.56 : 0.82, metalness: col.metallic ? 0.12 : 0.02 });
  const bellyMat = bellyTex
    ? makePlushMat(0xffffff, { map: bellyTex, bumpMap: flockBump, bumpScale: 0.005, roughness: 0.82, metalness: 0.02 })
    : creamMat;
  const muzzlePawMat = col.muzzlePaw
    ? makePlushMat(col.muzzlePaw, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80, metalness: 0.02 })
    : creamMat;
  const mittMat = col.mitt
    ? makePlushMat(col.mitt, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80, metalness: 0.02 })
    : muzzlePawMat;
  const tailTipCapMat = makePlushMat(tailTipCapCol, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80 });
  const pawMat = makePlushMat(0xffffff, { map: pawPadTex, bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80 });
  const earInnerMat = makePlushMat(col.earInner, { roughness: 0.82 });
  const noseMat = makePlushMat(col.nose, { roughness: 0.34 });
  const blushMat = makePlushMat(col.blush, { roughness: 0.84, transparent: true, opacity: 0.56 });
  const collarMat = makePlushMat(col.collar, { roughness: 0.52 });
  const goldMat = makePlushMat(col.bell, { roughness: 0.24, metalness: 0.74 });
  const darkInkMat = makePlushMat(0x4a2a1c, { roughness: 0.5 });

  // 1. Cozy Vermilion-Gold Temple Zabuton Cushion (sized cleanly clear of the wooden fish even for large Ragdoll Yuki!)
  const cushionMat = makePlushMat(0xd64a3a, { roughness: 0.86 });
  const cushionTrimMat = makePlushMat(0xf4cc62, { roughness: 0.42, metalness: 0.32 });
  const cushionR = Math.min(0.64, 0.64 / Math.max(1.0, sizeScale));
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(cushionR, cushionR + 0.055, 0.14, 36), cushionMat);
  cushion.position.y = 0.07;
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  root.add(cushion);

  const cushionTopRim = new THREE.Mesh(new THREE.TorusGeometry(cushionR, 0.036, 12, 40), cushionTrimMat);
  cushionTopRim.rotation.x = Math.PI / 2;
  cushionTopRim.position.y = 0.135;
  root.add(cushionTopRim);

  // Corner gold temple tassels on the zabuton cushion
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), cushionTrimMat);
    tassel.position.set(Math.cos(a) * (cushionR + 0.045), 0.055, Math.sin(a) * (cushionR + 0.045));
    root.add(tassel);
  }

  // 2. Unified Pocket Chibi Plush Seated Body Pivot (standard body ratio across all cats; extra-plump potbelly for Maneki!)
  const isManeki = catId === 'maneki';
  const isPersian = catId === 'persian';
  const isMaineCoon = catId === 'mainecoon';
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.14, 0);
  root.add(bodyPivot);

  const bodyPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.26, 0.015),
    new THREE.Vector2(0.41, 0.08),
    new THREE.Vector2(0.49, 0.19),
    new THREE.Vector2(0.51, 0.33),
    new THREE.Vector2(0.485, 0.48),
    new THREE.Vector2(0.43, 0.62),
    new THREE.Vector2(0.36, 0.74),
    new THREE.Vector2(0.295, 0.84),
    new THREE.Vector2(0.24, 0.94),
    new THREE.Vector2(0.0, 0.96),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 34), bodyFurMat);
  torso.scale.set(isManeki ? 1.18 : 0.98, 1.0, isManeki ? 1.14 : 0.94);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.365, 26, 20), bellyMat);
  belly.scale.set(isManeki ? 1.08 : isMaineCoon ? 0.92 : 0.90, isManeki ? 0.84 : isMaineCoon ? 0.86 : 0.78, isManeki ? 0.64 : isMaineCoon ? 0.56 : 0.54);
  belly.position.set(0, isManeki ? 0.395 : isMaineCoon ? 0.445 : 0.405, isManeki ? 0.35 : 0.292);
  bodyPivot.add(belly);

  // 3. Seated Stubby Plush Legs with Flush Painted Pink Toe Beans facing forward!
  const legProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.158, 0.12),
    new THREE.Vector2(0.172, 0.24),
    new THREE.Vector2(0.175, 0.30),
    new THREE.Vector2(0.0, 0.33),
  ];
  const legGeo = new THREE.LatheGeometry(legProfile, 24);
  const footGeo = createFlushPawGeometry(0.172);

  const footPivots = [];
  [-1, 1].forEach((side) => {
    const fPivot = new THREE.Group();
    fPivot.position.set(side * (isManeki ? 0.265 : 0.23), 0.17, isManeki ? 0.14 : 0.08);
    // Seated forward orientation showing flat pink toe beans!
    const legGrp = new THREE.Group();
    legGrp.rotation.set(-1.42, 0, side * 0.24);

    const leg = new THREE.Mesh(legGeo, bodyFurMat);
    leg.position.set(0, -0.26, 0);
    leg.scale.set(1.0, 1.0, 1.04);
    leg.castShadow = true;
    legGrp.add(leg);

    const paw = new THREE.Mesh(footGeo, pawMat);
    paw.scale.set(0.96, 0.62, 1.24);
    paw.position.set(0, -0.253, 0.048);
    paw.castShadow = true;
    paw.receiveShadow = true;
    legGrp.add(paw);

    fPivot.add(legGrp);
    bodyPivot.add(fPivot);
    footPivots.push(fPivot);
  });

  // 4. Compact Plump Teardrop Arms with Rounded Domed Shoulders
  const armProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.105, 0.025),
    new THREE.Vector2(0.128, 0.12),
    new THREE.Vector2(0.132, 0.23),
    new THREE.Vector2(0.128, 0.31),
    new THREE.Vector2(0.116, 0.355),
    new THREE.Vector2(0.094, 0.395),
    new THREE.Vector2(0.062, 0.42),
    new THREE.Vector2(0.028, 0.432),
    new THREE.Vector2(0.0, 0.438),
  ];
  const armGeo = new THREE.LatheGeometry(armProfile, 22);
  const mittGeo = new THREE.SphereGeometry(0.125, 18, 14);

  // Left striking paw (-X) holding the sandalwood singing-bowl striker (钵槌)!
  const armX = isManeki ? 0.41 : 0.34;
  const armY = isManeki ? 0.665 : 0.655;
  const armZ = isManeki ? 0.05 : 0.035;
  const leftPawPivot = new THREE.Group();
  leftPawPivot.position.set(-armX, armY, armZ);
  const leftArmInner = new THREE.Group();
  leftArmInner.rotation.set(-1.32, 0, -0.20);
  const leftArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  leftArmMesh.position.set(0, -0.33, 0);
  leftArmMesh.castShadow = true;
  leftArmInner.add(leftArmMesh);
  const leftMitt = new THREE.Mesh(mittGeo, mittMat);
  leftMitt.scale.set(0.98, 0.92, 1.04);
  leftMitt.position.set(0, -0.345, 0.01);
  leftMitt.castShadow = true;
  leftArmInner.add(leftMitt);
  leftPawPivot.add(leftArmInner);

  // Normalize mallet length across cat sizes so giant cats (Maneki / Maine Coon) strike the exact same fish & bowl contact points!
  const malletReachScale = 1 / sizeScale;

  // Calibrated bowlMalletHoldAnchor inside leftPawPivot: aims cleanly at the Alms Bowl cat-side rim (-X)!
  const bowlMalletHoldAnchor = new THREE.Object3D();
  bowlMalletHoldAnchor.position.set(0.04, -0.10, 0.34);
  bowlMalletHoldAnchor.rotation.set(-0.22, 0.04, -0.04);
  leftPawPivot.add(bowlMalletHoldAnchor);
  const bowlStrikerTip = new THREE.Object3D();
  bowlStrikerTip.position.set(0, 0, 0.56 * malletReachScale);
  bowlMalletHoldAnchor.add(bowlStrikerTip);
  bodyPivot.add(leftPawPivot);

  // Resting anchor on the left side of the cushion when the cat naps
  const bowlMalletAsideAnchor = new THREE.Object3D();
  bowlMalletAsideAnchor.position.set(-0.46, 0.20, 0.30);
  bowlMalletAsideAnchor.rotation.set(0.14, 0.46, -0.06);
  root.add(bowlMalletAsideAnchor);

  // Sandalwood & Suede Singing-Bowl Striker (颂钵槌) — sized so suede tip lands cleanly on the bowl's upper rim!
  const bowlMalletGroup = new THREE.Group();
  bowlMalletGroup.scale.setScalar(malletReachScale);
  const darkSandalMat = makePlushMat(0x5e3422, { roughness: 0.42, metalness: 0.06 });
  const suedeTipMat = makePlushMat(0xdca86c, { roughness: 0.84 });
  const brassFerruleMat = makePlushMat(0xf0c75e, { roughness: 0.25, metalness: 0.72 });

  const bowlStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.60, 12), darkSandalMat);
  bowlStick.rotation.x = Math.PI / 2;
  bowlStick.position.z = 0.24;
  bowlStick.castShadow = true;
  bowlMalletGroup.add(bowlStick);

  const bowlTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.10, 8, 14), suedeTipMat);
  bowlTip.rotation.x = Math.PI / 2;
  bowlTip.position.z = 0.56;
  bowlTip.castShadow = true;
  bowlMalletGroup.add(bowlTip);

  const bowlFerrule = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 10, 20), brassFerruleMat);
  bowlFerrule.position.z = 0.48;
  bowlMalletGroup.add(bowlFerrule);
  root.add(bowlMalletGroup);

  // Right striking paw (+X) holding the wooden fish mallet!
  const rightPawPivot = new THREE.Group();
  rightPawPivot.position.set(armX, armY, armZ);
  const rightArmInner = new THREE.Group();
  rightArmInner.rotation.set(-1.38, 0, 0.20);
  const rightArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  rightArmMesh.position.set(0, -0.33, 0);
  rightArmMesh.castShadow = true;
  rightArmInner.add(rightArmMesh);
  const rightMitt = new THREE.Mesh(mittGeo, mittMat);
  rightMitt.scale.set(0.98, 0.92, 1.04);
  rightMitt.position.set(0, -0.345, 0.01);
  rightMitt.castShadow = true;
  rightArmInner.add(rightMitt);
  rightPawPivot.add(rightArmInner);

  // Calibrated malletHoldAnchor inside rightPawPivot: hovers outward over the Wooden Fish (+X), completely clear of the cat's face!
  const malletHoldAnchor = new THREE.Object3D();
  malletHoldAnchor.position.set(0.05, -0.10, 0.34);
  malletHoldAnchor.rotation.set(-0.08, 0.16, 0.04);
  rightPawPivot.add(malletHoldAnchor);
  const fishBeaterTip = new THREE.Object3D();
  fishBeaterTip.position.set(0, 0, 0.78 * malletReachScale);
  malletHoldAnchor.add(fishBeaterTip);
  bodyPivot.add(rightPawPivot);

  // Resting anchor on the right side of the cushion when the cat naps
  const malletAsideAnchor = new THREE.Object3D();
  malletAsideAnchor.position.set(0.46, 0.20, 0.30);
  malletAsideAnchor.rotation.set(0.14, -0.46, 0.06);
  root.add(malletAsideAnchor);

  // Plush Temple Mallet (木鱼槌) — matches Picture 1 & Cat Studio!
  const malletGroup = new THREE.Group();
  malletGroup.scale.setScalar(malletReachScale);
  const woodMat = makePlushMat(0xa65c2e, { roughness: 0.44, metalness: 0.05 });
  const beaterMat = makePlushMat(0xfff3e0, { roughness: 0.78 });
  const bandMat = makePlushMat(0xd64538, { roughness: 0.54 });

  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.84, 12), woodMat);
  stick.rotation.x = Math.PI / 2;
  stick.position.z = 0.34;
  stick.castShadow = true;
  malletGroup.add(stick);

  const beater = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), beaterMat);
  beater.scale.set(1.06, 0.96, 1.06);
  beater.position.z = 0.78;
  beater.castShadow = true;
  malletGroup.add(beater);

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.018, 10, 20), bandMat);
  band.position.z = 0.715;
  malletGroup.add(band);
  root.add(malletGroup);

  // 5. Classic Temple Collar + Gold Bell (or Chinese Jade Ping'an-kou Disc for Li Hua; full 360° circular snow-silver mane & no necklace for Maine Coon!)
  if (isMaineCoon) {
    const neckPts = [
      new THREE.Vector2(0.35, 0.56),
      new THREE.Vector2(0.365, 0.65),
      new THREE.Vector2(0.335, 0.74),
      new THREE.Vector2(0.285, 0.83),
      new THREE.Vector2(0.24, 0.90),
    ];
    const neckFill = new THREE.Mesh(new THREE.LatheGeometry(neckPts, 28), creamMat);
    neckFill.scale.set(0.98, 1.0, 0.96);
    neckFill.receiveShadow = true;
    bodyPivot.add(neckFill);
  } else {
    const collarY = 0.795;
    const collarR = isManeki ? 0.38 : 0.345;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(collarR, 0.048, 14, 34), collarMat);
    collar.rotation.x = Math.PI / 2 + 0.08;
    collar.position.set(0, collarY, 0.03);
    collar.castShadow = true;
    bodyPivot.add(collar);

    if (isPersian) {
      const pearlMat = new THREE.MeshPhysicalMaterial({
        color: 0xfffaf6,
        roughness: 0.12,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), pearlMat);
      pearl.position.set(0, collarY - 0.085, 0.40);
      pearl.castShadow = true;
      bodyPivot.add(pearl);
      for (const s of [-1, 1]) {
        const bowLoop = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 10), collarMat);
        bowLoop.scale.set(1.38, 0.72, 0.48);
        bowLoop.position.set(s * 0.082, collarY - 0.022, 0.398);
        bowLoop.rotation.z = s * 0.24;
        bodyPivot.add(bowLoop);
      }
      const goldCap = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), makePlushMat(0xf5d47a, { roughness: 0.24, metalness: 0.72 }));
      goldCap.position.set(0, collarY - 0.022, 0.41);
      bodyPivot.add(goldCap);
    } else {
      const bellR = isManeki ? 0.098 : 0.086;
      const bellZ = isManeki ? 0.42 : 0.385;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(bellR, 20, 16), goldMat);
      bell.position.set(0, 0.725, bellZ);
      bell.castShadow = true;
      bodyPivot.add(bell);
      const bellBelt = new THREE.Mesh(new THREE.TorusGeometry(bellR - 0.002, 0.012, 8, 22), goldMat);
      bellBelt.rotation.x = Math.PI / 2;
      bellBelt.position.set(0, 0.725, bellZ);
      bodyPivot.add(bellBelt);
      const bellSlot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), darkInkMat);
      bellSlot.position.set(0, 0.703, bellZ + bellR - 0.01);
      bodyPivot.add(bellSlot);
    }
  }

  // 6. 3-Bone Articulated Plush Tail curving cleanly behind torso (lush plume for Maine Coon & Persian!)
  const isPlumeTail = isMaineCoon || isPersian;
  const tR0 = isPlumeTail ? 0.112 : 0.092;
  const tR1 = isPlumeTail ? 0.140 : 0.098;
  const tR2 = isPlumeTail ? 0.162 : 0.105;
  const tR3 = isPlumeTail ? 0.150 : 0.110;
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.18, isManeki ? -0.52 : -0.43);
  tailPivot.add(makeTailSegmentMesh([new THREE.Vector3(0, 0, 0.04), new THREE.Vector3(0.025, 0.02, -0.11), new THREE.Vector3(0.05, 0.08, -0.24)], tR0, tR1, tailBaseMat));
  const joint1 = new THREE.Mesh(new THREE.SphereGeometry(tR1, 14, 12), tailJointMat);
  joint1.position.set(0.05, 0.08, -0.24);
  tailPivot.add(joint1);

  const tailMidPivot = new THREE.Group();
  tailMidPivot.position.set(0.05, 0.08, -0.24);
  tailMidPivot.add(makeTailSegmentMesh([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.035, 0.10, -0.10), new THREE.Vector3(0.06, 0.24, -0.14)], tR1, tR2, tailBaseMat));
  const joint2 = new THREE.Mesh(new THREE.SphereGeometry(tR2, 14, 12), tailJointMat);
  joint2.position.set(0.06, 0.24, -0.14);
  tailMidPivot.add(joint2);
  tailPivot.add(tailMidPivot);

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0.06, 0.24, -0.14);
  tailTipPivot.add(makeTailSegmentMesh([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.015, 0.13, -0.03), new THREE.Vector3(-0.015, 0.25, -0.01)], tR2, tR3, tailFurMat));
  const tailTipCap = new THREE.Mesh(new THREE.SphereGeometry(tR3 + 0.002, 16, 14), tailTipCapMat);
  tailTipCap.position.set(-0.015, 0.25, -0.01);
  tailTipPivot.add(tailTipCap);
  tailMidPivot.add(tailTipPivot);
  bodyPivot.add(tailPivot);

  // 7. Sculpted Unique Head per Cozy Cat
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.18 + (shape.ryBot - 0.48), 0.03);
  bodyPivot.add(headPivot);

  const headMesh = new THREE.Mesh(buildSculptedCozyHeadGeometry(shape), headFurMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  if (isMaineCoon && maneMat) {
    const lionMane = new THREE.Mesh(buildPlushLionManeGeometry(shape), maneMat);
    lionMane.castShadow = true;
    lionMane.receiveShadow = true;
    headPivot.add(lionMane);
  }

  const zOff = shape.rz - 0.565;
  const eyeX = 0.235 + (shape.rx - 0.61) * 0.26;
  const blushX = 0.375 + (shape.rx - 0.61) * 0.85;
  const whiskerX = 0.575 + (shape.rx - 0.61) * 1.05;

  // Plump ":3" muzzle cushions (broad dark-smoke lion muzzle for Maine Coon; sweet plump high-set Persian cheeks for Persian!)
  [-0.122, 0.122].forEach((x) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.146, 20, 16), muzzlePawMat);
    if (isMaineCoon) {
      puff.scale.set(1.30, 0.90, 0.74);
      puff.position.set(x * 1.08, -0.148, 0.514 + zOff);
    } else if (isPersian) {
      puff.scale.set(1.24, 0.86, 0.66);
      puff.position.set(x * 1.04, -0.126, 0.506 + zOff);
    } else {
      puff.scale.set(1.18, 0.82, 0.64);
      puff.position.set(x, -0.145, 0.505 + zOff);
    }
    headPivot.add(puff);
  });
  if (isMaineCoon) {
    const lionChin = new THREE.Mesh(new THREE.SphereGeometry(0.108, 16, 14), muzzlePawMat);
    lionChin.scale.set(1.32, 0.78, 0.64);
    lionChin.position.set(0, -0.228, 0.502 + zOff);
    headPivot.add(lionChin);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(isPersian ? 0.044 : 0.052, 16, 14), noseMat);
  nose.scale.set(1.24, 0.76, 0.72);
  nose.position.set(0, isPersian ? -0.056 : -0.088, 0.568 + zOff);
  headPivot.add(nose);

  // Clean Picture-1 Glossy Button Eyes (supports odd-eyed heterochromia for Pure White Persian!)
  const openEyesGroup = new THREE.Group();
  const leftOpenEye = createCozyGlossyEye(-eyeX, -1, 0.515 + zOff, col.eyeIris);
  const rightOpenEye = createCozyGlossyEye(eyeX, 1, 0.515 + zOff, col.rightEyeIris !== undefined ? col.rightEyeIris : col.eyeIris);
  if (isMaineCoon) {
    const regalLidMat = makePlushMat(0x232128, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.78 });
    [
      { eyeGrp: leftOpenEye, side: -1 },
      { eyeGrp: rightOpenEye, side: 1 },
    ].forEach(({ eyeGrp, side }) => {
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), regalLidMat);
      lid.scale.set(1.06, 0.94, 0.64);
      lid.position.set(0, 0.019, 0.011);
      lid.rotation.z = side * 0.22;
      eyeGrp.add(lid);
    });
  }
  openEyesGroup.add(leftOpenEye, rightOpenEye);
  headPivot.add(openEyesGroup);

  const exprInkMat =
    catId === 'kuro'
      ? makePlushMat(0xffe07d, { roughness: 0.35 })
      : isMaineCoon
      ? makePlushMat(0xdce28c, { roughness: 0.35 })
      : darkInkMat;

  // Happy "^ ^" bliss eyes
  const happyEyesGroup = new THREE.Group();
  [-eyeX + 0.01, eyeX - 0.01].forEach((x) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 20, Math.PI), exprInkMat);
    arc.position.set(x, 0.015, 0.54 + zOff);
    happyEyesGroup.add(arc);
  });
  happyEyesGroup.visible = false;
  headPivot.add(happyEyesGroup);

  // Drowsy half-closed "∪ ∪" lids (for sitting-asleep in Sleep Mode or idle dozing)
  const sitSleepEyesGroup = new THREE.Group();
  [-eyeX + 0.01, eyeX - 0.01].forEach((x) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.02, 10, 20, Math.PI), exprInkMat);
    arc.rotation.z = Math.PI;
    arc.position.set(x, 0.065, 0.54 + zOff);
    sitSleepEyesGroup.add(arc);
  });
  sitSleepEyesGroup.visible = false;
  headPivot.add(sitSleepEyesGroup);

  // Peaceful tightly-closed sleeping eyelids (for lying-down deep sleep — muted tone on dark coats so they never look like glowing open irises!)
  const sleepLidMat =
    catId === 'kuro'
      ? makePlushMat(0x8a8298, { roughness: 0.78 })
      : isMaineCoon
      ? makePlushMat(0x8e8a92, { roughness: 0.78 })
      : darkInkMat;
  const sleepEyesGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    const x = side * (eyeX - 0.01);
    const lidGrp = new THREE.Group();
    lidGrp.position.set(x, 0.030, 0.542 + zOff);
    lidGrp.rotation.y = side * 0.14;

    // Gentle shallow shut eyelid curve ("⌣")
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.016, 10, 22, Math.PI * 0.84), sleepLidMat);
    arc.rotation.z = Math.PI + Math.PI * 0.08;
    arc.scale.set(1.16, 0.36, 0.82);
    lidGrp.add(arc);

    // Subtle tiny relaxed outer eyelash flick confirming peaceful shut lids
    const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.032, 6, 8), sleepLidMat);
    lash.position.set(side * 0.105, -0.006, -0.004);
    lash.rotation.z = Math.PI / 2 - side * 0.34;
    lidGrp.add(lash);

    sleepEyesGroup.add(lidGrp);
  });
  sleepEyesGroup.visible = false;
  headPivot.add(sleepEyesGroup);

  // ---- BESPOKE SIGNATURE KNOCKING EXPRESSION PER CAT! ----
  const knockExprGroup = new THREE.Group();
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffe970 });
  const addStarEye = (side, bgHex) => {
    const bg = new THREE.Mesh(new THREE.SphereGeometry(0.116, 16, 14), new THREE.MeshBasicMaterial({ color: bgHex }));
    bg.scale.set(0.96, 1.08, 0.52);
    bg.position.set(side * (eyeX - 0.01), 0.035, 0.505 + zOff);
    const starGrp = new THREE.Group();
    starGrp.position.set(side * (eyeX - 0.01), 0.04, 0.568 + zOff);
    const vSpoke = new THREE.Mesh(new THREE.OctahedronGeometry(0.074, 0), starMat);
    vSpoke.scale.set(0.35, 1.15, 0.22);
    const hSpoke = new THREE.Mesh(new THREE.OctahedronGeometry(0.074, 0), starMat);
    hSpoke.scale.set(1.15, 0.35, 0.22);
    starGrp.add(vSpoke, hSpoke);
    knockExprGroup.add(bg, starGrp);
  };
  const addOpenSmileMouth = () => {
    const cav = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), new THREE.MeshBasicMaterial({ color: 0x52171f }));
    cav.scale.set(1.15, 0.92, 0.42);
    cav.position.set(0, -0.205, 0.552 + zOff);
    const tng = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), makePlushMat(0xf0758c, { roughness: 0.45 }));
    tng.scale.set(1.05, 0.72, 0.42);
    tng.position.set(0, -0.23, 0.565 + zOff);
    knockExprGroup.add(cav, tng);
  };

  if (catId === 'mikan') {
    // Mikan: keeps BOTH glossy eyes OPEN + cute round chanting "o" mouth!
    const oMouth = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), new THREE.MeshBasicMaterial({ color: 0x52171f }));
    oMouth.scale.set(0.95, 1.15, 0.42);
    oMouth.position.set(0, -0.21, 0.558 + zOff);
    knockExprGroup.add(oMouth);
  } else if (catId === 'mochi') {
    // Mochi: keeps BOTH glossy eyes OPEN + laughing open pink-tongue mouth!
    addOpenSmileMouth();
  } else if (catId === 'kuro') {
    // Kuro: keeps BOTH golden-amber eyes OPEN + sleek focused brows + cheeky golden smirk!
    const browMat = makePlushMat(0x6a6382, { roughness: 0.72 });
    [-1, 1].forEach((side) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.056, 6, 10), browMat);
      brow.rotation.z = Math.PI / 2 + (side < 0 ? -0.45 : 0.45);
      brow.position.set(side * eyeX, 0.165, 0.495 + zOff);
      knockExprGroup.add(brow);
    });
    const smirk = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI * 0.72), exprInkMat);
    smirk.rotation.z = Math.PI + 0.58;
    smirk.position.set(0.022, -0.195, 0.558 + zOff);
    knockExprGroup.add(smirk);
  } else if (catId === 'yuki' || catId === 'persian') {
    // Yuki & Persian: keep vivid eyes OPEN + gentle peaceful Zen smile!
    const zenSmile = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 16, Math.PI * 0.85), darkInkMat);
    zenSmile.rotation.z = Math.PI + 0.24;
    zenSmile.position.set(0, -0.195, 0.558 + zOff);
    knockExprGroup.add(zenSmile);
  } else if (catId === 'mainecoon') {
    // Maine Coon: warm hearty open grin while honey-amber eyes stay bright!
    addOpenSmileMouth();
  } else {
    // Maneki: twin gleaming OPEN golden jackpot star eyes (✦ ✦) + joyful open fortune grin!
    addStarEye(-1, 0x3b1e0d);
    addStarEye(1, 0x3b1e0d);
    addOpenSmileMouth();
  }
  knockExprGroup.visible = false;
  headPivot.add(knockExprGroup);

  // ---- BESPOKE SIGNATURE PETTING EXPRESSION PER CAT (DISTINCT FROM KNOCKING!) ----
  const petExprGroup = new THREE.Group();
  const addZenSmileMouth = (targetGrp) => {
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 16, Math.PI * 0.85), darkInkMat);
    smile.rotation.z = Math.PI + 0.24;
    smile.position.set(0, -0.195, 0.558 + zOff);
    targetGrp.add(smile);
  };

  if (catId === 'mikan') {
    // Mikan: Melted warm "^ ^" bliss arcs + gentle purr smile!
    [-eyeX + 0.01, eyeX - 0.01].forEach((x) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 20, Math.PI), exprInkMat);
      arc.position.set(x, 0.015, 0.54 + zOff);
      petExprGroup.add(arc);
    });
    addZenSmileMouth(petExprGroup);
  } else if (catId === 'mochi') {
    // Mochi: Ticklish squeezed "> <" giggle squint + tiny pink blep tongue peek!
    [-1, 1].forEach((side) => {
      const barGeo = new THREE.CapsuleGeometry(0.02, 0.115, 6, 10);
      const topBar = new THREE.Mesh(barGeo, exprInkMat);
      topBar.position.set(side * (eyeX - 0.01), 0.065, 0.545 + zOff);
      topBar.rotation.z = side * 1.1;
      const botBar = new THREE.Mesh(barGeo, exprInkMat);
      botBar.position.set(side * (eyeX - 0.01), -0.005, 0.545 + zOff);
      botBar.rotation.z = -side * 1.1;
      petExprGroup.add(topBar, botBar);
    });
    const petBlep = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 14, 10),
      makePlushMat(0xf47995, { roughness: 0.38 })
    );
    petBlep.scale.set(0.95, 1.12, 0.45);
    petBlep.position.set(0, -0.215, 0.56 + zOff);
    petExprGroup.add(petBlep);
  } else if (catId === 'kuro') {
    // Kuro: Shy tsundere half-lidded golden-amber eyes (openEyes stays visible beneath!) + shy brows + bashful pout!
    const lidMat = makePlushMat(0x363245, { roughness: 0.74 });
    const browMat = makePlushMat(0x6a6382, { roughness: 0.72 });
    [-1, 1].forEach((side) => {
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.105, 0.09), lidMat);
      lid.position.set(side * eyeX, 0.095, 0.542 + zOff);
      lid.rotation.y = side * 0.15;
      lid.rotation.z = -side * 0.14;
      const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.165, 6, 10), exprInkMat);
      lash.position.set(side * eyeX, 0.044, 0.562 + zOff);
      lash.rotation.y = side * 0.15;
      lash.rotation.z = Math.PI / 2 - side * 0.14;
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.056, 6, 10), browMat);
      brow.rotation.z = Math.PI / 2 + (side < 0 ? -0.45 : 0.45);
      brow.position.set(side * eyeX, 0.165, 0.495 + zOff);
      petExprGroup.add(lid, lash, brow);
    });
    const pout = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 16, Math.PI * 0.82), exprInkMat);
    pout.rotation.z = 0.28;
    pout.position.set(0, -0.235, 0.562 + zOff);
    petExprGroup.add(pout);
  } else if (catId === 'yuki') {
    // Yuki: Affectionate Ragdoll pink heart-eyes (♥ ♥) on glossy sky-blue domes + sweet purr smile!
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.052);
    heartShape.bezierCurveTo(0.055, -0.015, 0.068, 0.042, 0.032, 0.058);
    heartShape.bezierCurveTo(0.012, 0.066, 0.0, 0.046, 0, 0.032);
    heartShape.bezierCurveTo(0.0, 0.046, -0.012, 0.066, -0.032, 0.058);
    heartShape.bezierCurveTo(-0.068, 0.042, -0.055, -0.015, 0, -0.052);
    const heartGeo = new THREE.ShapeGeometry(heartShape, 14);
    const heartMat = new THREE.MeshBasicMaterial({ color: 0xff6b9b });
    const heartGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach((side) => {
      const bg = new THREE.Mesh(
        new THREE.SphereGeometry(0.114, 18, 14),
        new THREE.MeshPhysicalMaterial({ color: 0x2f5f9e, roughness: 0.08, clearcoat: 1.0 })
      );
      bg.scale.set(0.96, 1.12, 0.54);
      bg.position.set(side * eyeX, 0.025, 0.512 + zOff);
      bg.rotation.y = side * 0.15;

      const heart = new THREE.Mesh(heartGeo, heartMat);
      heart.position.set(side * eyeX, 0.024, 0.576 + zOff);
      heart.rotation.y = side * 0.15;

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), heartGlintMat);
      glint.position.set(side * eyeX - 0.024, 0.048, 0.580 + zOff);
      petExprGroup.add(bg, heart, glint);
    });
    addZenSmileMouth(petExprGroup);
  } else {
    // Maneki: Royal pampered half-closed contented lids (— —) + pleased smile!
    [-1, 1].forEach((side) => {
      const topBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.15, 6, 10), darkInkMat);
      topBar.position.set(side * (eyeX - 0.008), 0.042, 0.552 + zOff);
      topBar.rotation.y = side * 0.14;
      topBar.rotation.z = Math.PI / 2 + side * 0.06;
      const lowerArc = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 8, 16, Math.PI), darkInkMat);
      lowerArc.rotation.z = Math.PI;
      lowerArc.position.set(side * (eyeX - 0.008), 0.040, 0.548 + zOff);
      petExprGroup.add(topBar, lowerArc);
    });
    addZenSmileMouth(petExprGroup);
  }
  petExprGroup.visible = false;
  headPivot.add(petExprGroup);

  // Hidden blep tongue (only peeks softly during deep sleep, hidden cleanly while awake!)
  const blepTongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10),
    makePlushMat(0xf0758c, { roughness: 0.45 })
  );
  blepTongue.position.set(0, -0.18, 0.52 + zOff);
  blepTongue.visible = false;
  headPivot.add(blepTongue);

  // Empty invisible ahoge pivot (keeps DioramaScene API intact with zero ahoge on head!)
  const ahogePivot = new THREE.Group();
  ahogePivot.visible = false;
  headPivot.add(ahogePivot);

  // 3D Translucent Snooze Bubble
  const snoozeBubble = new THREE.Group();
  const bShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.125, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xe6f7ff, roughness: 0.08, transmission: 0.5, transparent: true, opacity: 0.65 })
  );
  const bGlint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  bGlint.position.set(0.045, 0.045, 0.095);
  snoozeBubble.add(bShell, bGlint);
  snoozeBubble.position.set(0.11, -0.15, 0.65 + zOff);
  snoozeBubble.visible = false;
  headPivot.add(snoozeBubble);

  // Warm rosy cheek blushes flush to each cat's cheek contour
  [-blushX, blushX].forEach((x, idx) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), blushMat);
    blush.scale.set(1.22, 0.62, 0.16);
    blush.position.set(x, -0.125, 0.455 + zOff);
    blush.rotation.y = (idx === 0 ? -1 : 1) * 0.46;
    headPivot.add(blush);
  });

  // Delicate soft cheek whiskers
  const whiskerMat = makePlushMat(col.whisker, { roughness: 0.65 });
  [-1, 1].forEach((side) => {
    [-0.042, 0.035].forEach((dy, idx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.009, 0.22, 6), whiskerMat);
      w.rotation.z = Math.PI / 2 + side * (idx === 0 ? 0.14 : -0.1);
      w.position.set(side * whiskerX, -0.115 + dy, 0.34 + zOff * 0.6);
      headPivot.add(w);
    });
  });

  // Solid outward-facing plush ears tailored to each cat's unique silhouette
  const earPivots = [
    createPlushCozyEar(earFurMat, earInnerMat, -1, spec.earCfg, isMaineCoon ? creamMat : null),
    createPlushCozyEar(earFurMat, earInnerMat, 1, spec.earCfg, isMaineCoon ? creamMat : null),
  ];
  headPivot.add(earPivots[0], earPivots[1]);

  // Hat anchor seated cleanly at each cat's exact crown top!
  const hatAnchor = new THREE.Group();
  hatAnchor.position.set(0, shape.ryTop, 0);
  headPivot.add(hatAnchor);

  function setHat(nextHatId) {
    while (hatAnchor.children.length > 0) {
      const oldHat = hatAnchor.children[0];
      hatAnchor.remove(oldHat);
      disposeObject3D(oldHat);
    }
    const hatMesh = buildCozyHatMesh(nextHatId, shape);
    hatAnchor.add(hatMesh);
  }
  setHat(hatId);

  return {
    root,
    bodyPivot,
    headPivot,
    rightPawPivot,
    leftPawPivot,
    malletGroup,
    malletHoldAnchor,
    malletAsideAnchor,
    fishBeaterTip,
    bowlMalletGroup,
    bowlMalletHoldAnchor,
    bowlMalletAsideAnchor,
    bowlStrikerTip,
    beaterWorldRadius: 0.105 * 1.12,
    bowlTipWorldRadius: 0.056 * 1.12,
    tailPivot,
    tailMidPivot,
    tailTipPivot,
    footPivots,
    openEyesGroup,
    happyEyesGroup,
    sitSleepEyesGroup,
    sleepEyesGroup,
    knockExprGroup,
    knockUsesOpenEyes: catId !== 'maneki',
    petExprGroup,
    petUsesOpenEyes: catId === 'kuro',
    blushMat,
    earPivots,
    hatAnchor,
    blepTongue,
    ahogePivot,
    snoozeBubble,
    setHat,
  };
}
