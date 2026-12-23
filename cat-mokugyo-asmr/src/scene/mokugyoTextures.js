// Procedural canvas albedo & bump textures for Wooden Fish skins and woven mats
import * as THREE from 'three';

const skinTexCache = new Map();
const auxTexCache = new Map();

/**
 * Paired albedo + bump relief canvas textures for all 5 bespoke Wooden Fish skins
 * (synced 1:1 with Cat Studio's approved designer-craft references!).
 */
export function getFishTextures(skinId = 'camphor') {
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
  } else if (skinId === 'cypress_bass' || skinId === 'ebony' || skinId === 'giant_temple') {
    // Rich hand-carved deep temple hardwoods (Aged Cypress, Ancient Ebony, Grand Hall Giant Fish)
    const palettes = {
      cypress_bass: {
        stops: ['#b07b4d', '#8c5a34', '#694022', '#472914'],
        grainLight: 'rgba(244, 212, 162, 0.20)',
        grainDark: 'rgba(48, 24, 10, 0.28)',
        scaleDark: 'rgba(46, 24, 10, 0.70)',
        scaleHi: 'rgba(240, 204, 152, 0.36)',
        goldAccent: 'rgba(228, 198, 134, 0.52)',
      },
      ebony: {
        stops: ['#413939', '#2b2525', '#1c1818', '#110e0e'],
        grainLight: 'rgba(148, 128, 112, 0.16)',
        grainDark: 'rgba(6, 5, 5, 0.45)',
        scaleDark: 'rgba(5, 4, 4, 0.85)',
        scaleHi: 'rgba(182, 148, 104, 0.32)',
        goldAccent: 'rgba(222, 178, 96, 0.76)',
      },
      giant_temple: {
        stops: ['#9c4427', '#7a311a', '#572010', '#381208'],
        grainLight: 'rgba(252, 184, 118, 0.18)',
        grainDark: 'rgba(34, 10, 4, 0.34)',
        scaleDark: 'rgba(34, 10, 4, 0.80)',
        scaleHi: 'rgba(248, 186, 116, 0.40)',
        goldAccent: 'rgba(252, 214, 110, 0.82)',
      },
    };
    const pal = palettes[skinId];
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, pal.stops[0]);
    grad.addColorStop(0.45, pal.stops[1]);
    grad.addColorStop(0.84, pal.stops[2]);
    grad.addColorStop(1.0, pal.stops[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.lineCap = 'round';
    for (let i = 0; i < 72; i++) {
      const y = (i / 72) * H;
      ctx.strokeStyle = i % 3 === 0 ? pal.grainLight : pal.grainDark;
      ctx.lineWidth = 1.6 + rand() * 3.4;
      const amp = 8 + rand() * 16;
      const phase = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(W * 0.33, y + Math.sin(phase) * amp, W * 0.66, y - Math.cos(phase) * amp, W, y);
      ctx.stroke();

      bctx.strokeStyle = i % 3 === 0 ? '#969696' : '#686868';
      bctx.lineWidth = 1.6;
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.bezierCurveTo(W * 0.33, y + Math.sin(phase) * amp, W * 0.66, y - Math.cos(phase) * amp, W, y);
      bctx.stroke();
    }

    for (let row = 1; row < 12; row++) {
      const cy = row * 40 + 18;
      for (let col = -5; col <= 5; col++) {
        const cxBase = col * 42 + (row % 2) * 21;
        if (Math.abs(cxBase) > 205) continue;
        drawWrapped((ox) => {
          const cx = cxBase + ox;
          ctx.strokeStyle = pal.scaleDark;
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 22, -0.35 * Math.PI, 0.35 * Math.PI);
          ctx.stroke();

          ctx.strokeStyle = pal.scaleHi;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(cx - 2.5, cy, 19, -0.30 * Math.PI, 0.30 * Math.PI);
          ctx.stroke();

          if ((row + col) % 2 === 0 && Math.abs(cxBase) > 95) {
            ctx.strokeStyle = pal.goldAccent;
            ctx.lineWidth = skinId === 'giant_temple' ? 3.2 : 2.5;
            ctx.beginPath();
            ctx.arc(cx + 1, cy, 22, -0.28 * Math.PI, 0.28 * Math.PI);
            ctx.stroke();
          }

          bctx.strokeStyle = '#484848';
          bctx.lineWidth = 5.0;
          bctx.beginPath();
          bctx.arc(cx, cy, 22, -0.34 * Math.PI, 0.34 * Math.PI);
          bctx.stroke();
          bctx.strokeStyle = '#b4b4b4';
          bctx.lineWidth = 2.4;
          bctx.beginPath();
          bctx.arc(cx - 2.5, cy, 19, -0.28 * Math.PI, 0.28 * Math.PI);
          bctx.stroke();
        });
      }
    }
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
  map.userData = { shared: true };

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;
  bumpMap.userData = { shared: true };

  const pair = { map, bumpMap };
  skinTexCache.set(skinId, pair);
  return pair;
}

export function getWovenMatTexture(variant = 'tatami') {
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
  tex.userData = { shared: true };
  auxTexCache.set(variant, tex);
  return tex;
}
