// Procedural 2D coat/paw textures, plush material helpers, and cat breed specs
import * as THREE from 'three';

let sharedFlockBump = null;

export function getFlockBumpTexture() {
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

export function makePlushMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.02,
    ...opts,
  });
}

export function computeSmoothSeamFreeNormals(geometry) {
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

export function createFlushPawGeometry(radius = 0.172) {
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

export function createFlushPawPadTexture(baseHex = '#fff4e2', padHex = '#f59eb3', shadeHex = '#e6849d') {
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

export function createCoatTextures(catId) {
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

export const COZY_CAT_SPECS = {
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
