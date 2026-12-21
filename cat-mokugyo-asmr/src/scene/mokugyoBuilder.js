import * as THREE from 'three';

const skinTexCache = new Map();
const auxTexCache = new Map();

/**
 * Paired albedo + bump relief canvas textures for all 5 bespoke Wooden Fish skins
 * (synced 1:1 with Cat Studio's approved designer-craft references!).
 */
function getFishTextures(skinId = 'camphor') {
  if (skinTexCache.has(skinId)) return skinTexCache.get(skinId);

  const W = 1024;
  const H = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = W;
  colCanvas.height = H;
  const ctx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);

  let s = 37 + (skinId || 'c').charCodeAt(0) * 23;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  const drawWrapped = (fn) => {
    for (const ox of [-W, 0, W]) fn(ox);
  };

  if (skinId === 'camphor') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#c87742');
    grad.addColorStop(0.45, '#a45224');
    grad.addColorStop(0.84, '#7d3916');
    grad.addColorStop(1.0, '#5d260c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.lineCap = 'round';
    for (let i = 0; i < 64; i++) {
      const y = (i / 64) * H;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(246, 188, 124, 0.16)' : 'rgba(54, 18, 6, 0.24)';
      ctx.lineWidth = 1.5 + rand() * 3.2;
      const amp = 7 + rand() * 14;
      const phase = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.33, y + Math.sin(phase) * amp, W * 0.66, y - Math.cos(phase) * amp, W, y);
      ctx.stroke();
    }

    for (let row = 1; row < 12; row++) {
      const cy = row * 40 + 18;
      for (let col = -5; col <= 5; col++) {
        const cxBase = col * 42 + (row % 2) * 21;
        if (Math.abs(cxBase) > 205) continue;
        drawWrapped((ox) => {
          const cx = cxBase + ox;
          ctx.strokeStyle = 'rgba(42, 14, 4, 0.72)';
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 22, -0.35 * Math.PI, 0.35 * Math.PI);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(240, 178, 114, 0.38)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(cx - 2.5, cy, 19, -0.30 * Math.PI, 0.30 * Math.PI);
          ctx.stroke();

          if ((row + col) % 3 === 0 && Math.abs(cxBase) > 110) {
            ctx.strokeStyle = 'rgba(245, 206, 108, 0.65)';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(cx + 1, cy, 22, -0.26 * Math.PI, 0.26 * Math.PI);
            ctx.stroke();
          }

          bctx.strokeStyle = '#303030';
          bctx.lineWidth = 6.5;
          bctx.beginPath();
          bctx.arc(cx, cy, 22, -0.36 * Math.PI, 0.36 * Math.PI);
          bctx.stroke();
          bctx.strokeStyle = '#d4d4d4';
          bctx.lineWidth = 3.2;
          bctx.beginPath();
          bctx.arc(cx - 3, cy, 19, -0.32 * Math.PI, 0.32 * Math.PI);
          bctx.stroke();
        });
      }
    }

    for (const side of [-1, 1]) {
      drawWrapped((ox) => {
        const bx = side * 212 + ox;
        ctx.strokeStyle = 'rgba(42, 14, 4, 0.75)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        for (let y = 36; y <= H - 36; y += 6) {
          const wave = Math.sin((y / H) * Math.PI * 6) * 14 * side;
          if (y === 36) ctx.moveTo(bx + wave, y);
          else ctx.lineTo(bx + wave, y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#f2cc6e';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        for (let y = 36; y <= H - 36; y += 6) {
          const wave = Math.sin((y / H) * Math.PI * 6) * 14 * side;
          if (y === 36) ctx.moveTo(bx + wave, y);
          else ctx.lineTo(bx + wave, y);
        }
        ctx.stroke();

        bctx.strokeStyle = '#e5e5e5';
        bctx.lineWidth = 5;
        bctx.beginPath();
        for (let y = 36; y <= H - 36; y += 6) {
          const wave = Math.sin((y / H) * Math.PI * 6) * 14 * side;
          if (y === 36) bctx.moveTo(bx + wave, y);
          else bctx.lineTo(bx + wave, y);
        }
        bctx.stroke();
      });
    }
  } else if (skinId === 'sandstone') {
    // Warm Egyptian carved sandstone with lapis-cobalt & gold hieroglyph wave band
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#f3d48c');
    grad.addColorStop(0.45, '#dba858');
    grad.addColorStop(0.85, '#b67d34');
    grad.addColorStop(1.0, '#8f5b20');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 620; i++) {
      const px = rand() * W;
      const py = rand() * H;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 194, 0.18)' : 'rgba(105, 62, 18, 0.16)';
      ctx.fillRect(px, py, 2 + rand() * 3, 2);
    }

    // Lapis & gold solar collar band
    ctx.fillStyle = '#255c8f';
    ctx.fillRect(0, H * 0.40, W, 34);
    ctx.fillStyle = '#f2c95d';
    ctx.fillRect(0, H * 0.39, W, 7);
    ctx.fillRect(0, H * 0.40 + 34, W, 7);
    for (let x = 20; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, H * 0.40 + 4);
      ctx.lineTo(x + 14, H * 0.40 + 17);
      ctx.lineTo(x, H * 0.40 + 30);
      ctx.lineTo(x - 14, H * 0.40 + 17);
      ctx.closePath();
      ctx.fill();
    }
    bctx.fillStyle = '#d4d4d4';
    bctx.fillRect(0, H * 0.39, W, 48);
  } else if (skinId === 'jazz_brass') {
    // Burnished 1950s golden brass & teal enamel racing stripes
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#fff0ad');
    grad.addColorStop(0.38, '#ebc054');
    grad.addColorStop(0.78, '#c78f28');
    grad.addColorStop(1.0, '#946214');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#48b8ae';
    ctx.fillRect(0, H * 0.42, W, 24);
    ctx.fillStyle = '#e04f66';
    ctx.fillRect(0, H * 0.42 + 28, W, 12);
    ctx.fillStyle = '#fff5cf';
    for (let x = 24; x < W; x += 64) {
      ctx.beginPath();
      ctx.arc(x, H * 0.42 + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    bctx.fillStyle = '#d8d8d8';
    bctx.fillRect(0, H * 0.41, W, 44);
  } else if (skinId === 'bamboo') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#a0cf78');
    grad.addColorStop(0.45, '#7cb15e');
    grad.addColorStop(0.85, '#598c44');
    grad.addColorStop(1.0, '#446d34');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 160; i++) {
      const x = (i / 160) * W + (rand() - 0.5) * 4;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(228, 248, 190, 0.16)' : 'rgba(38, 72, 28, 0.16)';
      ctx.lineWidth = 1.4 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (rand() - 0.5) * 6, H);
      ctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#929292' : '#707070';
      bctx.lineWidth = 1.5;
      bctx.beginPath();
      bctx.moveTo(x, 0);
      bctx.lineTo(x, H);
      bctx.stroke();
    }

    for (const ux of [W * 0.17, W * 0.83]) {
      ctx.fillStyle = 'rgba(225, 236, 178, 0.62)';
      ctx.fillRect(ux - 7, 0, 14, H);
      ctx.fillStyle = 'rgba(58, 84, 38, 0.48)';
      ctx.fillRect(ux - 10, 0, 3, H);
      ctx.fillRect(ux + 7, 0, 3, H);

      bctx.fillStyle = '#e0e0e0';
      bctx.fillRect(ux - 6, 0, 12, H);
      bctx.fillStyle = '#404040';
      bctx.fillRect(ux - 9, 0, 3, H);
      bctx.fillRect(ux + 6, 0, 3, H);
    }
  } else if (skinId === 'jade') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#d7f4e9');
    grad.addColorStop(0.36, '#9ad5c1');
    grad.addColorStop(0.76, '#6ab39f');
    grad.addColorStop(1.0, '#4c8e7d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 26; i++) {
      const mx = rand() * W;
      const my = rand() * H;
      const mr = 65 + rand() * 110;
      const mg = ctx.createRadialGradient(mx, my, 6, mx, my, mr);
      mg.addColorStop(0, i % 2 === 0 ? 'rgba(235, 255, 248, 0.30)' : 'rgba(54, 118, 102, 0.14)');
      mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.strokeStyle = 'rgba(230, 255, 248, 0.22)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 24; i++) {
      let cx = rand() * W;
      let cy = rand() * H;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let k = 0; k < 4; k++) {
        cx += (rand() - 0.5) * 90;
        cy += (rand() - 0.5) * 65;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    const drawCloudScroll = (cx, cy, flipX = 1) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(flipX, 1);
      bctx.save();
      bctx.translate(cx, cy);
      bctx.scale(flipX, 1);

      const strokeGold = (c2d, col, lw) => {
        c2d.strokeStyle = col;
        c2d.lineWidth = lw;
        c2d.lineCap = 'round';
        c2d.lineJoin = 'round';
        c2d.beginPath();
        c2d.moveTo(-78, 18);
        c2d.bezierCurveTo(-55, -26, -15, -38, 16, -16);
        c2d.bezierCurveTo(38, -2, 58, -18, 72, 6);
        c2d.bezierCurveTo(80, 22, 60, 32, 48, 18);
        c2d.stroke();

        c2d.beginPath();
        c2d.moveTo(-125, 42);
        c2d.bezierCurveTo(-155, 16, -148, -22, -112, -16);
        c2d.bezierCurveTo(-86, -12, -88, 22, -108, 24);
        c2d.bezierCurveTo(-124, 26, -128, 6, -112, 2);
        c2d.stroke();

        c2d.beginPath();
        c2d.moveTo(-132, 46);
        c2d.bezierCurveTo(-110, 68, -76, 62, -66, 40);
        c2d.stroke();
      };

      strokeGold(ctx, 'rgba(72, 54, 18, 0.45)', 7.5);
      strokeGold(ctx, '#ecd078', 4.2);
      strokeGold(bctx, '#e6e6e6', 5.5);

      ctx.restore();
      bctx.restore();
    };
    drawCloudScroll(W * 0.28, H * 0.43, 1);
    drawCloudScroll(W * 0.72, H * 0.43, -1);
  } else if (skinId === 'sakura') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#fff4f7');
    grad.addColorStop(0.45, '#f6cfd8');
    grad.addColorStop(0.85, '#e6b1be');
    grad.addColorStop(1.0, '#d294a5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 16; i++) {
      const mx = rand() * W;
      const my = rand() * H;
      const mr = 65 + rand() * 100;
      const mg = ctx.createRadialGradient(mx, my, 8, mx, my, mr);
      mg.addColorStop(0, 'rgba(255, 250, 252, 0.36)');
      mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    }

    const kintsugiPaths = [
      [[0.02, 0.52], [0.11, 0.42], [0.19, 0.56], [0.24, 0.78], [0.32, 0.92]],
      [[0.11, 0.42], [0.21, 0.33], [0.33, 0.24], [0.46, 0.28], [0.58, 0.18]],
      [[0.21, 0.33], [0.25, 0.17], [0.36, 0.11]],
      [[0.33, 0.24], [0.41, 0.40], [0.50, 0.46], [0.60, 0.38], [0.71, 0.26]],
      [[0.19, 0.56], [0.31, 0.64], [0.40, 0.78], [0.54, 0.84]],
      [[0.60, 0.38], [0.69, 0.54], [0.79, 0.46], [0.89, 0.58], [0.98, 0.52]],
      [[0.69, 0.54], [0.74, 0.76], [0.84, 0.88]],
      [[0.79, 0.46], [0.84, 0.28], [0.93, 0.20]],
    ];

    const strokeVein = (c2d, pts, col, lw) => {
      c2d.strokeStyle = col;
      c2d.lineWidth = lw;
      c2d.lineCap = 'round';
      c2d.lineJoin = 'round';
      c2d.beginPath();
      pts.forEach(([u, v], idx) => {
        const x = u * W;
        const y = v * H;
        if (idx === 0) c2d.moveTo(x, y);
        else c2d.lineTo(x, y);
      });
      c2d.stroke();
    };

    for (const pts of kintsugiPaths) {
      strokeVein(ctx, pts, 'rgba(138, 86, 26, 0.55)', 9.5);
      strokeVein(ctx, pts, '#e9bf58', 5.8);
      strokeVein(ctx, pts, '#fff2bc', 2.0);
      strokeVein(bctx, pts, '#d8d8d8', 5.5);
    }
  } else if (skinId === 'taiyaki') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#f3bf6e');
    grad.addColorStop(0.42, '#dc8c3b');
    grad.addColorStop(0.84, '#b86322');
    grad.addColorStop(1.0, '#8d4414');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 420; i++) {
      const px = rand() * W;
      const py = rand() * H;
      const pr = 1.2 + rand() * 3.0;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 166, 0.16)' : 'rgba(116, 48, 12, 0.14)';
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let row = 1; row < 12; row++) {
      const cy = row * 42 + 16;
      for (let col = -6; col <= 6; col++) {
        const cxBase = col * 44 + (row % 2) * 22;
        if (Math.abs(cxBase) > 225) continue;
        drawWrapped((ox) => {
          const cx = cxBase + ox;
          ctx.strokeStyle = 'rgba(104, 42, 10, 0.62)';
          ctx.lineWidth = 6.2;
          ctx.beginPath();
          ctx.arc(cx, cy, 22, -0.38 * Math.PI, 0.38 * Math.PI);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(255, 220, 152, 0.44)';
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.arc(cx - 3, cy, 19, -0.32 * Math.PI, 0.32 * Math.PI);
          ctx.stroke();

          bctx.strokeStyle = '#2e2e2e';
          bctx.lineWidth = 7;
          bctx.beginPath();
          bctx.arc(cx, cy, 22, -0.38 * Math.PI, 0.38 * Math.PI);
          bctx.stroke();
          bctx.strokeStyle = '#dcdcdc';
          bctx.lineWidth = 3.5;
          bctx.beginPath();
          bctx.arc(cx - 3, cy, 19, -0.32 * Math.PI, 0.32 * Math.PI);
          bctx.stroke();
        });
      }
    }

    for (const side of [-1, 1]) {
      drawWrapped((ox) => {
        const gx = side * 234 + ox;
        ctx.strokeStyle = 'rgba(108, 44, 10, 0.65)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(gx, 48);
        ctx.quadraticCurveTo(gx + side * 26, H * 0.5, gx, H - 48);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 224, 160, 0.42)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(gx - side * 5, 48);
        ctx.quadraticCurveTo(gx + side * 21, H * 0.5, gx - side * 5, H - 48);
        ctx.stroke();

        bctx.strokeStyle = '#e0e0e0';
        bctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(gx - side * 4, 48);
        ctx.quadraticCurveTo(gx + side * 22, H * 0.5, gx - side * 4, H - 48);
        bctx.stroke();
      });
    }
  } else if (skinId === 'sandstone') {
    // Warm Egyptian carved sandstone with lapis-cobalt & gold hieroglyph wave band
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#f3d48c');
    grad.addColorStop(0.45, '#dba858');
    grad.addColorStop(0.85, '#b67d34');
    grad.addColorStop(1.0, '#8f5b20');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 620; i++) {
      const px = rand() * W;
      const py = rand() * H;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 194, 0.18)' : 'rgba(105, 62, 18, 0.16)';
      ctx.fillRect(px, py, 2 + rand() * 3, 2);
    }

    // Lapis & gold solar collar band
    ctx.fillStyle = '#255c8f';
    ctx.fillRect(0, H * 0.40, W, 34);
    ctx.fillStyle = '#f2c95d';
    ctx.fillRect(0, H * 0.39, W, 7);
    ctx.fillRect(0, H * 0.40 + 34, W, 7);
    for (let x = 20; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, H * 0.40 + 4);
      ctx.lineTo(x + 14, H * 0.40 + 17);
      ctx.lineTo(x, H * 0.40 + 30);
      ctx.lineTo(x - 14, H * 0.40 + 17);
      ctx.closePath();
      ctx.fill();
    }
    bctx.fillStyle = '#d4d4d4';
    bctx.fillRect(0, H * 0.39, W, 48);
  } else if (skinId === 'jazz_brass') {
    // Burnished 1950s golden brass & teal enamel racing stripes
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#fff0ad');
    grad.addColorStop(0.38, '#ebc054');
    grad.addColorStop(0.78, '#c78f28');
    grad.addColorStop(1.0, '#946214');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#48b8ae';
    ctx.fillRect(0, H * 0.42, W, 24);
    ctx.fillStyle = '#e04f66';
    ctx.fillRect(0, H * 0.42 + 28, W, 12);
    ctx.fillStyle = '#fff5cf';
    for (let x = 24; x < W; x += 64) {
      ctx.beginPath();
      ctx.arc(x, H * 0.42 + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    bctx.fillStyle = '#d8d8d8';
    bctx.fillRect(0, H * 0.41, W, 44);
  }

  const crown = ctx.createRadialGradient(W * 0.36, H * 0.22, 16, W * 0.36, H * 0.28, 260);
  crown.addColorStop(0, 'rgba(255, 248, 232, 0.18)');
  crown.addColorStop(1, 'rgba(255, 248, 232, 0)');
  ctx.fillStyle = crown;
  ctx.fillRect(0, 0, W, H);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;

  const pair = { map, bumpMap };
  skinTexCache.set(skinId, pair);
  return pair;
}

function getWovenMatTexture(variant = 'tatami') {
  if (auxTexCache.has(variant)) return auxTexCache.get(variant);
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  ctx.fillStyle = variant === 'tatami' ? '#d8ba7c' : '#85a15e';
  ctx.fillRect(0, 0, S, S);

  if (variant === 'tatami') {
    const cx = S / 2;
    const cy = S / 2;
    for (let r = 14; r < S * 0.49; r += 12) {
      ctx.strokeStyle = 'rgba(138, 102, 46, 0.42)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 242, 200, 0.38)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3.5, 0, Math.PI * 2);
      ctx.stroke();

      const stitches = Math.max(12, Math.floor(r * 0.45));
      ctx.strokeStyle = 'rgba(126, 92, 40, 0.32)';
      ctx.lineWidth = 2.0;
      for (let i = 0; i < stitches; i++) {
        const a = (i / stitches) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
        ctx.lineTo(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5));
        ctx.stroke();
      }
    }
  } else {
    for (let i = 0; i < S; i += 24) {
      ctx.fillStyle = 'rgba(164, 192, 114, 0.45)';
      ctx.fillRect(i, 0, 12, S);
      ctx.fillStyle = 'rgba(72, 94, 46, 0.30)';
      ctx.fillRect(0, i, S, 10);
      ctx.strokeStyle = 'rgba(54, 72, 34, 0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(i, 0, 12, S);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  auxTexCache.set(variant, tex);
  return tex;
}

function buildCustomFishBase(root, skinId, trimHex) {
  const goldMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.32, metalness: 0.62 });

  if (skinId === 'camphor') {
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xc93b2b, roughness: 0.72, metalness: 0.06 });
    const geo = new THREE.BoxGeometry(0.98, 0.19, 0.98, 16, 6, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = x / 0.49;
      const nz = z / 0.49;
      const edge = Math.min(1, Math.max(Math.abs(nx), Math.abs(nz)));
      const puff = Math.cos(Math.min(1, Math.hypot(nx * 0.72, nz * 0.72)) * Math.PI * 0.5);
      const centerDip = Math.exp(-((x * x + z * z) / 0.11)) * 0.045;
      const pinch = 1.0 - Math.pow(edge, 2.2) * 0.56;
      const newY = y * pinch + (y > 0 ? puff * 0.065 - centerDip : 0);
      pos.setXYZ(i, x * (1 + 0.04 * (1 - edge)), newY, z * (1 + 0.04 * (1 - edge)));
    }
    geo.computeVertexNormals();
    const pillow = new THREE.Mesh(geo, pillowMat);
    pillow.position.y = 0.095;
    pillow.rotation.y = Math.PI * 0.08;
    pillow.castShadow = true;
    pillow.receiveShadow = true;
    root.add(pillow);

    const cornerPts = [
      new THREE.Vector3(-0.49, 0.095, -0.49),
      new THREE.Vector3(0.49, 0.095, -0.49),
      new THREE.Vector3(0.49, 0.095, 0.49),
      new THREE.Vector3(-0.49, 0.095, 0.49),
    ];
    const trimGrp = new THREE.Group();
    trimGrp.rotation.y = Math.PI * 0.08;
    const edgeCurve = new THREE.CatmullRomCurve3(cornerPts, true, 'catmullrom', 0.18);
    const piping = new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 44, 0.017, 8, true), goldMat);
    trimGrp.add(piping);

    cornerPts.forEach((pt) => {
      const tassel = new THREE.Group();
      tassel.position.set(pt.x * 1.04, 0.085, pt.z * 1.04);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), goldMat);
      const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.085, 10), goldMat);
      skirt.position.y = -0.045;
      tassel.add(knot, skirt);
      trimGrp.add(tassel);
    });
    root.add(trimGrp);
    return 0.16;
  }

  if (skinId === 'bamboo') {
    const tatamiMat = new THREE.MeshStandardMaterial({ map: getWovenMatTexture('tatami'), roughness: 0.86, metalness: 0.02 });
    const clothRimMat = new THREE.MeshStandardMaterial({ color: 0x6f9460, roughness: 0.82 });

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.57, 0.052, 40), tatamiMat);
    disc.position.y = 0.026;
    disc.castShadow = true;
    disc.receiveShadow = true;
    root.add(disc);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.036, 12, 42), clothRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.032;
    rim.castShadow = true;
    rim.receiveShadow = true;
    root.add(rim);
    return 0.095;
  }

  if (skinId === 'jade' || skinId === 'sakura') {
    const petalCount = 8;
    const cushionMat = new THREE.MeshStandardMaterial({
      color: skinId === 'jade' ? 0x34468c : 0x9b4860,
      roughness: skinId === 'jade' ? 0.56 : 0.78,
      metalness: skinId === 'jade' ? 0.14 : 0.04,
    });

    const centerPad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.11, 24), cushionMat);
    centerPad.position.y = 0.055;
    centerPad.receiveShadow = true;
    root.add(centerPad);

    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), cushionMat);
      petal.scale.set(1.25, 0.46, 0.88);
      petal.position.set(Math.cos(a) * 0.37, 0.088, Math.sin(a) * 0.37);
      petal.rotation.y = -a;
      petal.castShadow = true;
      petal.receiveShadow = true;
      root.add(petal);

      const pipe = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.012, 8, 18, Math.PI * 1.1), goldMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.rotation.z = -a - Math.PI * 0.55;
      pipe.scale.set(1.22, 0.88, 1.0);
      pipe.position.set(Math.cos(a) * 0.38, 0.092, Math.sin(a) * 0.38);
      root.add(pipe);
    }
    return 0.145;
  }

  const trayMat = new THREE.MeshStandardMaterial({ map: getWovenMatTexture('bamboo_tray'), roughness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x7c9758, roughness: 0.72 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xdcc792, roughness: 0.78 });
  const washiMat = new THREE.MeshStandardMaterial({ color: 0xf7eed8, roughness: 0.90, side: THREE.DoubleSide });

  const trayDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.042, 40), trayMat);
  trayDisc.position.y = 0.022;
  trayDisc.castShadow = true;
  trayDisc.receiveShadow = true;
  root.add(trayDisc);

  const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.036, 12, 44), rimMat);
  trayRim.rotation.x = Math.PI / 2;
  trayRim.position.y = 0.044;
  trayRim.castShadow = true;
  root.add(trayRim);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 12), tieMat);
    tie.position.set(Math.cos(a) * 0.585, 0.044, Math.sin(a) * 0.585);
    tie.rotation.y = -a;
    root.add(tie);
  }

  const paperGeo = new THREE.PlaneGeometry(0.84, 0.84, 12, 12);
  paperGeo.rotateX(-Math.PI / 2);
  const pPos = paperGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const z = pPos.getZ(i);
    const r = Math.hypot(x, z);
    const curl = Math.max(0, r - 0.25) * 0.095 + Math.sin(x * 9 + z * 7) * 0.007;
    pPos.setY(i, curl);
  }
  paperGeo.computeVertexNormals();
  const washi = new THREE.Mesh(paperGeo, washiMat);
  washi.position.y = 0.048;
  washi.rotation.y = 0.36;
  washi.receiveShadow = true;
  root.add(washi);
  return 0.095;
}

function addCustomFishEyes(fishPivot, skinId, bodyMat, slotMat, goldMat) {
  for (const zSide of [1, -1]) {
    if (skinId === 'camphor') {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.28, 0.455, zSide * 0.375);
      eyeGrp.rotation.y = zSide > 0 ? 0.48 : Math.PI - 0.48;

      const socket = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 8, 18), slotMat);
      socket.scale.set(1.25, 0.85, 0.65);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), bodyMat);
      orb.scale.set(1.12, 0.82, 0.55);
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.015, 8, 16, Math.PI * 0.9), bodyMat);
      brow.position.set(-0.005, 0.022, 0.01);
      brow.rotation.z = 0.14;
      eyeGrp.add(socket, orb, brow);
      fishPivot.add(eyeGrp);
    } else if (skinId === 'bamboo') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.015, 8, 18, Math.PI * 0.82), slotMat);
      arc.position.set(0.24, 0.46, zSide * 0.395);
      arc.rotation.y = zSide > 0 ? 0.46 : Math.PI - 0.46;
      arc.rotation.z = Math.PI + 0.28;
      fishPivot.add(arc);
    } else if (skinId === 'jade') {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.28, 0.455, zSide * 0.378);
      eyeGrp.rotation.y = zSide > 0 ? 0.50 : Math.PI - 0.50;

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 18), goldMat);
      rim.scale.set(1.22, 0.88, 0.7);
      const cabochon = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), bodyMat);
      cabochon.scale.set(1.08, 0.84, 0.62);
      eyeGrp.add(rim, cabochon);
      fishPivot.add(eyeGrp);
    } else if (skinId === 'sakura') {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.28, 0.445, zSide * 0.382);
      eyeGrp.rotation.y = zSide > 0 ? 0.50 : Math.PI - 0.50;

      const lid = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 8, 18), bodyMat);
      lid.scale.set(1.22, 0.86, 0.68);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), bodyMat);
      orb.scale.set(1.08, 0.82, 0.62);
      orb.position.z = 0.008;
      eyeGrp.add(lid, orb);
      fishPivot.add(eyeGrp);
    } else {
      const smileEye = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 18, Math.PI * 0.88), slotMat);
      smileEye.position.set(0.26, 0.445, zSide * 0.39);
      smileEye.rotation.y = zSide > 0 ? 0.48 : Math.PI - 0.48;
      smileEye.rotation.z = 0.18;
      fishPivot.add(smileEye);
    }
  }
}

function addCustomFishCraftDetails(fishPivot, skinId, bodyMat, slotMat, goldMat) {
  if (skinId === 'camphor') {
    const dragonWoodMat = new THREE.MeshStandardMaterial({ color: 0x94451c, roughness: 0.42, metalness: 0.06 });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7d46e,
      emissive: new THREE.Color(0x5a3806),
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.86,
      clearcoat: 0.65,
    });

    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.128, 22, 18), pearlMat);
    pearl.position.set(-0.62, 0.34, 0.02);
    pearl.castShadow = true;
    fishPivot.add(pearl);

    for (const ySide of [1, -1]) {
      const crestCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0.34 + ySide * 0.24, 0),
        new THREE.Vector3(-0.54, 0.34 + ySide * 0.21, 0),
        new THREE.Vector3(-0.67, 0.34 + ySide * 0.145, 0),
        new THREE.Vector3(-0.74, 0.34 + ySide * 0.10, 0),
      ]);
      const neck = new THREE.Mesh(new THREE.TubeGeometry(crestCurve, 18, 0.068, 12, false), dragonWoodMat);
      neck.castShadow = true;
      fishPivot.add(neck);

      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), dragonWoodMat);
      snout.scale.set(1.25, 0.78, 1.05);
      snout.position.set(-0.73, 0.34 + ySide * 0.115, 0);
      snout.castShadow = true;
      fishPivot.add(snout);

      for (const zSide of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.11, 8), dragonWoodMat);
        horn.position.set(-0.58, 0.34 + ySide * 0.255, zSide * 0.042);
        horn.rotation.z = ySide > 0 ? -0.78 : Math.PI + 0.78;
        horn.rotation.x = zSide * 0.28;
        fishPivot.add(horn);

        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.042, 6, 8), goldMat);
        brow.position.set(-0.66, 0.34 + ySide * 0.145, zSide * 0.056);
        brow.rotation.z = Math.PI / 2 - ySide * 0.25;
        fishPivot.add(brow);
      }
    }
    return;
  }

  if (skinId === 'bamboo') {
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x7cb35d, roughness: 0.40, metalness: 0.03 });
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xd9e8a8, roughness: 0.56 });
    const leafMat = new THREE.MeshPhysicalMaterial({ color: 0x5ca444, roughness: 0.32, clearcoat: 0.45 });
    const redCordMat = new THREE.MeshStandardMaterial({ color: 0xc93a32, roughness: 0.62 });
    const creamCordMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd4, roughness: 0.68 });

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.34, 0),
      new THREE.Vector3(-0.64, 0.52, 0),
      new THREE.Vector3(-0.50, 0.80, 0),
      new THREE.Vector3(-0.22, 0.69, 0),
    ]);
    const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 26, 0.068, 14, false), bambooMat);
    archMesh.castShadow = true;
    fishPivot.add(archMesh);

    for (const t of [0.22, 0.52, 0.80]) {
      const pt = archCurve.getPointAt(t);
      const tan = archCurve.getTangentAt(t);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 18), nodeMat);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      fishPivot.add(ring);
    }

    const knotGrp = new THREE.Group();
    knotGrp.position.set(-0.24, 0.72, 0.04);
    knotGrp.rotation.set(0.15, 0.25, -0.32);

    const collarCord = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.017, 8, 18), redCordMat);
    collarCord.rotation.x = Math.PI / 2;
    const collarCream = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.012, 8, 18), creamCordMat);
    collarCream.rotation.x = Math.PI / 2;
    collarCream.position.y = 0.016;
    knotGrp.add(collarCord, collarCream);

    for (const side of [-1, 1]) {
      const loopR = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 18), redCordMat);
      loopR.scale.set(1.35, 0.78, 0.75);
      loopR.position.set(side * 0.085, 0.045, 0.055);
      loopR.rotation.z = -side * 0.35;
      const loopC = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 16), creamCordMat);
      loopC.scale.set(1.35, 0.78, 0.75);
      loopC.position.set(side * 0.085, 0.045, 0.065);
      loopC.rotation.z = -side * 0.35;

      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.14, 8), side < 0 ? redCordMat : creamCordMat);
      tail.position.set(side * 0.055, -0.055, 0.08);
      tail.rotation.z = side * 0.42;
      tail.rotation.x = 0.28;
      knotGrp.add(loopR, loopC, tail);
    }
    const centerKnot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), redCordMat);
    centerKnot.position.set(0, 0.035, 0.068);
    knotGrp.add(centerKnot);
    fishPivot.add(knotGrp);

    const leafCluster = new THREE.Group();
    leafCluster.position.set(-0.56, 0.54, 0.06);
    const leafSpecs = [
      { rotZ: 0.32, rotY: 0.18, len: 0.28, y: 0.03 },
      { rotZ: 0.82, rotY: 0.04, len: 0.32, y: 0.0 },
      { rotZ: 1.32, rotY: -0.14, len: 0.25, y: -0.02 },
    ];
    leafSpecs.forEach((ls, idx) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), leafMat);
      leaf.scale.set(ls.len / 0.112, 0.54, 0.18);
      const pivot = new THREE.Group();
      pivot.rotation.set(0.16, ls.rotY, ls.rotZ);
      leaf.position.set(-ls.len * 0.52, ls.y, 0);
      leaf.castShadow = true;
      pivot.add(leaf);
      if (idx === 1) {
        const dew = new THREE.Mesh(
          new THREE.SphereGeometry(0.020, 12, 10),
          new THREE.MeshPhysicalMaterial({ color: 0xeaffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.90 })
        );
        dew.scale.set(1.15, 1.0, 0.72);
        dew.position.set(-ls.len * 0.56, ls.y + 0.004, 0.018);
        pivot.add(dew);
      }
      leafCluster.add(pivot);
    });
    fishPivot.add(leafCluster);
    return;
  }

  if (skinId === 'jade') {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.30, 0),
      new THREE.Vector3(-0.66, 0.42, 0),
      new THREE.Vector3(-0.74, 0.62, 0),
      new THREE.Vector3(-0.58, 0.72, 0),
      new THREE.Vector3(-0.47, 0.62, 0),
    ]);
    const ruyiTail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 26, 0.072, 14, false), bodyMat);
    ruyiTail.castShadow = true;
    fishPivot.add(ruyiTail);

    [
      [-0.76, 0.63, 0, 0.078],
      [-0.69, 0.71, 0, 0.086],
      [-0.58, 0.73, 0, 0.074],
      [-0.47, 0.62, 0, 0.068],
    ].forEach(([x, y, z, r]) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), bodyMat);
      lobe.scale.set(1.0, 1.0, 0.76);
      lobe.position.set(x, y, z);
      lobe.castShadow = true;
      fishPivot.add(lobe);
    });

    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb6282a, roughness: 0.65 });
    const cordLoop = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.013, 8, 18), crimsonMat);
    cordLoop.position.set(-0.62, 0.41, 0);
    cordLoop.rotation.y = Math.PI / 2;
    cordLoop.rotation.x = 0.45;
    fishPivot.add(cordLoop);

    const tasselGrp = new THREE.Group();
    tasselGrp.position.set(-0.67, 0.37, 0.055);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), goldMat);
    bead.position.y = -0.055;
    const cordLine = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6), crimsonMat);
    cordLine.position.y = -0.025;
    const tasselSkirt = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.145, 12), crimsonMat);
    tasselSkirt.position.y = -0.145;
    tasselGrp.add(cordLine, bead, tasselSkirt);
    fishPivot.add(tasselGrp);

    const petalCount = 14;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const lotusPetal = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), bodyMat);
      lotusPetal.scale.set(0.95, 1.15, 0.52);
      lotusPetal.position.set(Math.cos(a) * 0.48, 0.135, Math.sin(a) * 0.40);
      lotusPetal.rotation.y = -a + Math.PI / 2;
      lotusPetal.rotation.x = -0.22;
      lotusPetal.castShadow = true;
      fishPivot.add(lotusPetal);
    }
    return;
  }

  if (skinId === 'sakura') {
    const curlCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.28, 0),
      new THREE.Vector3(-0.66, 0.42, 0),
      new THREE.Vector3(-0.68, 0.64, 0),
      new THREE.Vector3(-0.52, 0.70, 0),
      new THREE.Vector3(-0.44, 0.58, 0),
      new THREE.Vector3(-0.52, 0.52, 0),
    ]);
    const curlMesh = new THREE.Mesh(new THREE.TubeGeometry(curlCurve, 28, 0.056, 14, false), bodyMat);
    curlMesh.castShadow = true;
    fishPivot.add(curlMesh);

    const curlTip = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), goldMat);
    curlTip.position.set(-0.52, 0.52, 0);
    fishPivot.add(curlTip);

    const goldAccentCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.69, 0.46, 0.02),
      new THREE.Vector3(-0.71, 0.65, 0.02),
      new THREE.Vector3(-0.54, 0.73, 0.02),
      new THREE.Vector3(-0.45, 0.60, 0.02),
    ]);
    const goldEdge = new THREE.Mesh(new THREE.TubeGeometry(goldAccentCurve, 18, 0.011, 8, false), goldMat);
    fishPivot.add(goldEdge);

    const blossomGrp = new THREE.Group();
    blossomGrp.position.set(-0.22, 0.56, 0.34);
    blossomGrp.rotation.set(0.42, -0.45, 0.16);

    const petalWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xfff5f8, roughness: 0.18, clearcoat: 0.92 });
    const petalPinkMat = new THREE.MeshPhysicalMaterial({ color: 0xf4a8be, roughness: 0.22, clearcoat: 0.88 });

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), petalWhiteMat);
      petal.scale.set(1.22, 0.34, 0.78);
      petal.position.set(Math.cos(a) * 0.088, 0, Math.sin(a) * 0.088);
      petal.rotation.y = -a;
      petal.castShadow = true;
      blossomGrp.add(petal);

      const st = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), goldMat);
      st.position.set(Math.cos(a + 0.3) * 0.036, 0.028, Math.sin(a + 0.3) * 0.036);
      blossomGrp.add(st);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), petalPinkMat);
    core.scale.set(1.0, 0.6, 1.0);
    core.position.y = 0.012;
    blossomGrp.add(core);

    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), petalPinkMat);
    bud.scale.set(0.85, 1.32, 0.85);
    bud.position.set(0.145, 0.02, -0.095);
    bud.rotation.z = -0.58;
    blossomGrp.add(bud);

    for (const ang of [2.4, 3.6]) {
      const gLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), goldMat);
      gLeaf.scale.set(1.38, 0.22, 0.62);
      gLeaf.position.set(Math.cos(ang) * 0.135, -0.015, Math.sin(ang) * 0.135);
      gLeaf.rotation.y = -ang;
      blossomGrp.add(gLeaf);
    }
    fishPivot.add(blossomGrp);
    return;
  }

  const pastryMat = new THREE.MeshStandardMaterial({ color: 0xd48234, roughness: 0.56, metalness: 0.02 });
  const crustEdgeMat = new THREE.MeshStandardMaterial({ color: 0xb6601e, roughness: 0.62 });

  const tailGrp = new THREE.Group();
  tailGrp.position.set(-0.56, 0.35, 0);
  for (const ySide of [1, -1]) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), pastryMat);
    lobe.scale.set(1.35, 0.62, 0.36);
    lobe.position.set(-0.14, ySide * 0.125, 0);
    lobe.rotation.z = -ySide * 0.52;
    lobe.castShadow = true;
    tailGrp.add(lobe);
  }
  const tailMid = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), crustEdgeMat);
  tailMid.scale.set(1.05, 0.82, 0.42);
  tailMid.position.set(-0.04, 0, 0);
  tailGrp.add(tailMid);
  fishPivot.add(tailGrp);

  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.088 - t * 0.01, 14, 10), pastryMat);
    bump.scale.set(1.05, 0.92, 0.34);
    bump.position.set(-0.34 + t * 0.30, 0.69 + Math.sin(t * Math.PI) * 0.075, 0);
    bump.castShadow = true;
    fishPivot.add(bump);
  }

  for (const zSide of [1, -1]) {
    const pFin = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), pastryMat);
    pFin.scale.set(1.32, 0.68, 0.28);
    pFin.position.set(-0.14, 0.25, zSide * 0.45);
    pFin.rotation.set(zSide * 0.16, zSide * 0.22, 0.22);
    pFin.castShadow = true;
    fishPivot.add(pFin);
  }

  const ankoMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b151f,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const mochiMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff9f2,
    roughness: 0.32,
    clearcoat: 0.45,
  });

  for (let i = 0; i < 12; i++) {
    const a = 0.62 + (i / 11) * 1.18;
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.046 + (i % 3) * 0.009, 12, 10), ankoMat);
    bean.scale.set(1.16, 0.82, 1.06);
    bean.position.set(
      0.02 + Math.cos(a) * 0.525,
      0.295 + (i % 2 === 0 ? 0.016 : -0.014),
      0.02 + Math.sin(a) * 0.455
    );
    fishPivot.add(bean);
  }

  const mochiBite = new THREE.Mesh(new THREE.SphereGeometry(0.074, 16, 12), mochiMat);
  mochiBite.scale.set(1.18, 0.78, 0.96);
  mochiBite.position.set(0.24, 0.285, 0.435);
  fishPivot.add(mochiBite);
}

export function createMokugyoRig(fishConfig, { scale = 1.0 } = {}) {
  const root = new THREE.Group();
  if (scale !== 1.0) root.scale.setScalar(scale);
  const c = fishConfig.colors;
  const skinId = fishConfig.id || 'camphor';

  const trimHex =
    skinId === 'camphor'
      ? 0xe8be58
      : skinId === 'bamboo'
        ? 0x6f9460
        : skinId === 'jade'
          ? 0xe6c36a
          : skinId === 'sakura'
            ? 0xe8be62
            : skinId === 'sandstone'
              ? 0xf4cf68
              : skinId === 'jazz_brass'
                ? 0x5cc7bd
                : 0xf6ebd2;
  const darkHex =
    skinId === 'camphor'
      ? 0x2c1106
      : skinId === 'bamboo'
        ? 0x24421e
        : skinId === 'jade'
          ? 0x204d42
          : skinId === 'sakura'
            ? 0x7b3d50
            : skinId === 'sandstone'
              ? 0x5e3b14
              : skinId === 'jazz_brass'
                ? 0x4f340e
                : 0x5c290c;

  const baseSkinId = skinId === 'sandstone' || skinId === 'jazz_brass' ? 'camphor' : skinId;
  const seatY = buildCustomFishBase(root, baseSkinId, trimHex);

  const fishPivot = new THREE.Group();
  fishPivot.position.set(0, seatY, 0);
  root.add(fishPivot);

  const { map: woodTex, bumpMap } = getFishTextures(skinId);
  const isGlossy = skinId === 'jade' || skinId === 'sakura' || skinId === 'jazz_brass';
  const bumpScale = skinId === 'jade' ? 0.012 : skinId === 'sakura' ? 0.010 : 0.022;

  const bodyMat = isGlossy
    ? new THREE.MeshPhysicalMaterial({
        map: woodTex,
        bumpMap,
        bumpScale,
        roughness: skinId === 'jazz_brass' ? 0.22 : skinId === 'jade' ? 0.14 : 0.16,
        metalness: skinId === 'jazz_brass' ? 0.58 : 0.04,
        clearcoat: 0.96,
        clearcoatRoughness: 0.08,
        emissive: new THREE.Color(c.accent),
        emissiveIntensity: 0.0,
      })
    : new THREE.MeshStandardMaterial({
        map: woodTex,
        bumpMap,
        bumpScale,
        roughness: skinId === 'sandstone' ? 0.68 : skinId === 'taiyaki' ? 0.56 : skinId === 'bamboo' ? 0.40 : 0.36,
        metalness: 0.05,
        emissive: new THREE.Color(c.accent),
        emissiveIntensity: 0.0,
      });

  const slotMat = new THREE.MeshStandardMaterial({ color: darkHex, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.28, metalness: 0.72 });

  const bodyCenterY = 0.34 + (0.16 - seatY) * 0.55;
  const mainBody = new THREE.Mesh(new THREE.SphereGeometry(0.48, 36, 28), bodyMat);
  mainBody.scale.set(1.16, 0.86, 0.96);
  mainBody.position.set(0, bodyCenterY, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  fishPivot.add(mainBody);

  const detailShift = new THREE.Group();
  detailShift.position.y = bodyCenterY - 0.34;
  fishPivot.add(detailShift);

  const slot = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.044, 12, 28, Math.PI * 0.72), slotMat);
  slot.scale.set(1.14, 0.94, 0.86);
  slot.rotation.x = Math.PI / 2;
  slot.rotation.z = Math.PI * 0.14;
  slot.position.set(0.02, 0.30, 0.015);
  detailShift.add(slot);

  const holeGeo = new THREE.SphereGeometry(0.076, 16, 14);
  const holeL = new THREE.Mesh(holeGeo, slotMat);
  holeL.scale.set(1.0, 1.0, 0.62);
  holeL.position.set(-0.22, 0.30, 0.41);
  detailShift.add(holeL);

  const holeR = new THREE.Mesh(holeGeo, slotMat);
  holeR.scale.set(1.0, 1.0, 0.62);
  holeR.position.set(0.42, 0.30, 0.28);
  detailShift.add(holeR);

  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 10, 28, Math.PI * 0.76), bodyMat);
  lip.scale.set(1.13, 0.94, 0.86);
  lip.rotation.x = Math.PI / 2;
  lip.rotation.z = Math.PI * 0.12;
  lip.position.set(0.02, 0.235, 0.015);
  detailShift.add(lip);

  addCustomFishEyes(detailShift, baseSkinId, bodyMat, slotMat, goldMat);
  addCustomFishCraftDetails(detailShift, baseSkinId, bodyMat, slotMat, goldMat);

  return { root, fishPivot, bodyMat, accentColor: c?.accent || 0xffd57e };
}
