import * as THREE from 'three';

const texCache = new Map();

export function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.04,
    ...opts,
  });
}

export function makeEmissiveMat(color, emissive, intensity = 0.9, roughness = 0.45) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: intensity,
    roughness,
    metalness: 0.04,
  });
}

export function makeCachedCanvasTexture(key, width, height, drawFn, { repeat = [1, 1] } = {}) {
  if (texCache.has(key)) return texCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.userData = { shared: true };
  texCache.set(key, tex);
  return tex;
}

// ==================== PROCEDURAL WORLD GROUND & ARCHITECTURAL TEXTURES ====================

export function getRakedZenSandTexture() {
  return makeCachedCanvasTexture(
    'zen_raked_sand',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#e8dfd0';
      ctx.fillRect(0, 0, S, S);
      // Gentle parallel raked wave lines + subtle gravel speckle
      for (let y = 0; y < S; y += 16) {
        ctx.strokeStyle = 'rgba(170, 156, 134, 0.42)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 8) {
          const wy = y + Math.sin((x / S) * Math.PI * 4) * 3.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 252, 245, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 8) {
          const wy = y + 4 + Math.sin((x / S) * Math.PI * 4) * 3.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      let s = 42;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(155,142,120,0.22)' : 'rgba(255,255,255,0.28)';
        ctx.fillRect(rand() * S, rand() * S, 2, 2);
      }
    },
    { repeat: [7, 7] }
  );
}

export function getStoneFlagstoneTexture(baseHex = '#7c8280', lineHex = '#4b5250', repeat = [6, 6]) {
  return makeCachedCanvasTexture(
    `flagstone_${baseHex}_${lineHex}_${repeat.join('x')}`,
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = lineHex;
      ctx.fillRect(0, 0, S, S);
      const rows = 4;
      const cols = 4;
      const rw = S / cols;
      const rh = S / rows;
      let s = 17;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (rw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * rw + offset + 4;
          const y = r * rh + 4;
          ctx.fillStyle = baseHex;
          ctx.fillRect(x, y, rw - 8, rh - 8);
          const shade = (rand() - 0.5) * 28;
          ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 255})` : `rgba(0,0,0,${-shade / 255})`;
          ctx.fillRect(x, y, rw - 8, rh - 8);
        }
      }
    },
    { repeat }
  );
}

export function getSandRippleTexture() {
  return makeCachedCanvasTexture(
    'egypt_sand_ripples',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#e7be76';
      ctx.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 22) {
        const grad = ctx.createLinearGradient(0, y, 0, y + 22);
        grad.addColorStop(0.0, 'rgba(255, 240, 198, 0.35)');
        grad.addColorStop(0.48, 'rgba(231, 190, 118, 0.0)');
        grad.addColorStop(0.82, 'rgba(176, 126, 56, 0.25)');
        grad.addColorStop(1.0, 'rgba(255, 240, 198, 0.2)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, y, S, 22);
      }
    },
    { repeat: [10, 10] }
  );
}

export function getTalaveraPlazaTexture() {
  return makeCachedCanvasTexture(
    'talavera_plaza',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#d47c4c';
      ctx.fillRect(0, 0, S, S);
      const cell = 128;
      for (let y = 0; y < S; y += cell) {
        for (let x = 0; x < S; x += cell) {
          ctx.fillStyle = '#e08d58';
          ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
          ctx.strokeStyle = '#9c4e2a';
          ctx.lineWidth = 4;
          ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
          // Inset painted cobalt & cream Talavera diamond medallion at tile intersections
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          ctx.fillStyle = '#f8f0dc';
          ctx.beginPath();
          ctx.moveTo(cx, cy - 26);
          ctx.lineTo(cx + 26, cy);
          ctx.lineTo(cx, cy + 26);
          ctx.lineTo(cx - 26, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#255c99';
          ctx.beginPath();
          ctx.arc(cx, cy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f2b838';
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    { repeat: [5, 5] }
  );
}

export function getDinerCheckerTexture() {
  return makeCachedCanvasTexture(
    'diner_checker_patio',
    512,
    512,
    (ctx, S) => {
      const cells = 8;
      const step = S / cells;
      for (let y = 0; y < cells; y++) {
        for (let x = 0; x < cells; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#f7f1e3' : '#263442';
          ctx.fillRect(x * step, y * step, step, step);
        }
      }
    },
    { repeat: [3, 2] }
  );
}

export function getParisCobbleTexture() {
  return makeCachedCanvasTexture(
    'paris_cobbles',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#8e867c';
      ctx.fillRect(0, 0, S, S);
      let s = 91;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      const rows = 10;
      const cols = 10;
      const rw = S / cols;
      const rh = S / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (rw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * rw + off + 3;
          const y = r * rh + 3;
          const v = 165 + Math.floor((rand() - 0.5) * 34);
          ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v - 7})`;
          ctx.fillRect(x, y, rw - 6, rh - 6);
        }
      }
    },
    { repeat: [8, 8] }
  );
}

export function getVersaillesParquetTexture() {
  return makeCachedCanvasTexture(
    'versailles_parquet',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#c89b63';
      ctx.fillRect(0, 0, S, S);
      // Warm inlaid Versailles diamond panels + cream marble trim
      ctx.strokeStyle = '#7e5328';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, S - 16, S - 16);
      ctx.strokeStyle = '#e5c68a';
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 22, S - 44, S - 44);
      // Diagonal oak slats inside panel
      ctx.save();
      ctx.beginPath();
      ctx.rect(28, 28, S - 56, S - 56);
      ctx.clip();
      for (let i = -S; i < S * 2; i += 36) {
        ctx.strokeStyle = 'rgba(116, 72, 32, 0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + S, S);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + S, 0);
        ctx.lineTo(i, S);
        ctx.stroke();
      }
      ctx.restore();
    },
    { repeat: [7, 7] }
  );
}

export function getRoofTileTexture(baseHex = '#2e3440', ridgeHex = '#1d222b') {
  return makeCachedCanvasTexture(
    `roof_tiles_${baseHex}_${ridgeHex}`,
    256,
    256,
    (ctx, S) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, S, S);
      for (let x = 0; x < S; x += 16) {
        ctx.fillStyle = ridgeHex;
        ctx.fillRect(x, 0, 4, S);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + 4, 0, 3, S);
      }
      for (let y = 0; y < S; y += 24) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(0, y, S, 3);
      }
    },
    { repeat: [4, 2] }
  );
}

export function getNeonSignTexture(line1, line2, bgHex = '#241840', accentHex = '#ff5c93') {
  return makeCachedCanvasTexture(`neon_${line1}_${line2}`, 512, 256, (ctx, W, H) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#5ef2eb';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = accentHex;
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fff5fa';
    ctx.font = '900 72px system-ui, -apple-system, sans-serif';
    ctx.fillText(line1, W / 2, H * 0.39);

    ctx.shadowColor = '#5ef2eb';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#a8fffb';
    ctx.font = '800 44px system-ui, -apple-system, sans-serif';
    ctx.fillText(line2, W / 2, H * 0.72);
  });
}

export function getShojiGridTexture() {
  return makeCachedCanvasTexture('shoji_grid', 256, 512, (ctx, W, H) => {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#fff7e4');
    grad.addColorStop(1, '#ffe4b5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Crisp Japanese Kumiko cedar lattice mullions
    ctx.fillStyle = '#5c3824';
    const cols = 4;
    const rows = 8;
    for (let c = 0; c <= cols; c++) {
      ctx.fillRect((c / cols) * W - 3, 0, 6, H);
    }
    for (let r = 0; r <= rows; r++) {
      ctx.fillRect(0, (r / rows) * H - 3, W, 6);
    }
    // Solid lower cedar kick-panel (koshita)
    ctx.fillStyle = '#6c422a';
    ctx.fillRect(0, H * 0.78, W, H * 0.22);
    ctx.fillStyle = '#4a2b1a';
    ctx.fillRect(0, H * 0.78, W, 6);
  });
}

export function getPyramidMasonryTexture() {
  return makeCachedCanvasTexture(
    'pyramid_masonry',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#d9a455';
      ctx.fillRect(0, 0, S, S);
      const rows = 16;
      const rh = S / rows;
      let s = 31;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        ctx.fillStyle = 'rgba(135, 92, 34, 0.28)';
        ctx.fillRect(0, y, S, 3);
        const cols = 8;
        const cw = S / cols;
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const v = (rand() - 0.5) * 24;
          ctx.fillStyle = v > 0 ? `rgba(255,244,210,${v / 255})` : `rgba(110,72,22,${-v / 255})`;
          ctx.fillRect(c * cw + off + 2, y + 3, cw - 4, rh - 4);
        }
      }
    },
    { repeat: [3, 3] }
  );
}

export function getHieroglyphWallTexture() {
  return makeCachedCanvasTexture('egypt_hieroglyphs', 512, 512, (ctx, S) => {
    ctx.fillStyle = '#dcb06d';
    ctx.fillRect(0, 0, S, S);
    // Horizontal carved frieze registers
    for (let row = 0; row < 6; row++) {
      const y = 32 + row * 80;
      ctx.fillStyle = row % 2 === 0 ? 'rgba(35, 88, 148, 0.32)' : 'rgba(168, 112, 42, 0.34)';
      ctx.fillRect(0, y, S, 6);
      ctx.fillRect(0, y + 58, S, 4);
      // Stylized geometric ankh, eye, sun-disc & reed symbols
      for (let col = 0; col < 7; col++) {
        const x = 36 + col * 72;
        ctx.strokeStyle = 'rgba(115, 74, 28, 0.58)';
        ctx.fillStyle = col % 3 === 0 ? 'rgba(35, 88, 148, 0.45)' : 'rgba(140, 88, 30, 0.45)';
        ctx.lineWidth = 4;
        if ((row + col) % 3 === 0) {
          // Ankh
          ctx.beginPath();
          ctx.arc(x, y + 20, 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillRect(x - 2, y + 28, 4, 22);
          ctx.fillRect(x - 11, y + 34, 22, 4);
        } else if ((row + col) % 3 === 1) {
          // Solar scarab disc
          ctx.beginPath();
          ctx.arc(x, y + 31, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(x - 22, y + 29, 44, 4);
        } else {
          // Stepped temple glyph
          ctx.fillRect(x - 14, y + 38, 28, 12);
          ctx.fillRect(x - 9, y + 26, 18, 12);
          ctx.fillRect(x - 4, y + 16, 8, 10);
        }
      }
    }
  });
}

export function getPapelPicadoTexture(hexColor = '#ff4d7d') {
  return makeCachedCanvasTexture(`papel_picado_${hexColor}`, 256, 256, (ctx, S) => {
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = hexColor;
    // Banner body with scalloped bottom edge
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(S - 8, 8);
    ctx.lineTo(S - 8, S - 36);
    for (let i = 4; i >= 0; i--) {
      const x = 8 + (i / 4) * (S - 16);
      ctx.quadraticCurveTo(x - (S - 16) / 8, S + 4, x - (S - 16) / 4, S - 36);
    }
    ctx.closePath();
    ctx.fill();

    // Intricate Mexican folk-art cut-out diamond & floral perforations!
    ctx.globalCompositeOperation = 'destination-out';
    // Central marigold flower cutout
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(S / 2 + Math.cos(a) * 34, S * 0.44 + Math.sin(a) * 34, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(S / 2, S * 0.44, 14, 0, Math.PI * 2);
    ctx.fill();
    // Corner diamond cutouts
    for (const [cx, cy] of [[46, 46], [S - 46, 46], [46, S - 76], [S - 46, S - 76]]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + 16, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 16, cy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  });
}

export function getNavajoRugTexture() {
  return makeCachedCanvasTexture('navajo_camp_rug', 512, 320, (ctx, W, H) => {
    ctx.fillStyle = '#a83e2b';
    ctx.fillRect(0, 0, W, H);
    // Cream, ochre & turquoise woven borders
    const bands = [
      [18, '#f0d8a8'],
      [34, '#245863'],
      [48, '#e39e42'],
      [62, '#a83e2b'],
    ];
    bands.forEach(([inset, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(inset, inset, W - inset * 2, H - inset * 2);
    });
    // Classic stepped Southwestern diamond medallions across center
    for (let i = 0; i < 3; i++) {
      const cx = W * (0.25 + i * 0.25);
      const cy = H / 2;
      [
        [52, '#f4e3be'],
        [34, '#245863'],
        [18, '#e8a846'],
      ].forEach(([r, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.85);
        ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx, cy + r * 0.85);
        ctx.lineTo(cx - r, cy);
        ctx.closePath();
        ctx.fill();
      });
    }
  });
}

export function getImperialPlaqueTexture(text = '猫禅古坊') {
  return makeCachedCanvasTexture(`plaque_${text}`, 512, 256, (ctx, W, H) => {
    ctx.fillStyle = '#8e1c18';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#f2c855';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.fillStyle = '#ffe588';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 92px "PingFang SC", "Hiragino Sans GB", serif';
    ctx.fillText(text, W / 2, H / 2 + 4);
  });
}

export function getWoodDeckPlankTexture(baseHex = '#9c6b42', seamHex = '#59371e', repeat = [4, 3]) {
  return makeCachedCanvasTexture(
    `wood_deck_${baseHex}_${seamHex}_${repeat.join('x')}`,
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, S, S);
      const planks = 12;
      const ph = S / planks;
      let s = 53;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        const delta = (rand() - 0.5) * 26;
        ctx.fillStyle = delta > 0 ? `rgba(255,240,210,${delta / 255})` : `rgba(40,20,8,${-delta / 255})`;
        ctx.fillRect(0, y, S, ph - 2);
        // Fine wood grain lines
        ctx.strokeStyle = 'rgba(72, 42, 20, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y + ph * 0.45);
        ctx.bezierCurveTo(S * 0.35, y + ph * 0.25, S * 0.7, y + ph * 0.65, S, y + ph * 0.4);
        ctx.stroke();
        // Plank seam
        ctx.fillStyle = seamHex;
        ctx.fillRect(0, y + ph - 2.5, S, 2.5);
        // Cross joint
        const jx = Math.floor(rand() * (S - 80)) + 40;
        ctx.fillRect(jx, y, 2, ph);
      }
    },
    { repeat }
  );
}

export function getHaussmannFacadeTexture(stoneHex = '#efe3cc', trimHex = '#d4c3a4', repeat = [2, 1]) {
  return makeCachedCanvasTexture(
    `haussmann_${stoneHex}_${repeat.join('x')}`,
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = stoneHex;
      ctx.fillRect(0, 0, S, S);
      // Horizontal ashlar limestone masonry lines
      ctx.fillStyle = 'rgba(135, 118, 94, 0.22)';
      for (let y = 0; y < S; y += 28) {
        ctx.fillRect(0, y, S, 2);
      }
      // Classical molded stone stringcourses between floors
      for (const fy of [165, 335]) {
        ctx.fillStyle = trimHex;
        ctx.fillRect(0, fy, S, 14);
        ctx.fillStyle = 'rgba(255,250,240,0.6)';
        ctx.fillRect(0, fy, S, 3);
        ctx.fillStyle = 'rgba(105,88,68,0.28)';
        ctx.fillRect(0, fy + 12, S, 4);
      }
      // Two tall Parisian French windows per tile with warm interior glow, mullions & wrought-iron Juliet balconies!
      for (const wx of [128, 384]) {
        for (const [wy, wh] of [[34, 118], [198, 122]]) {
          // Carved limestone pediment & surround
          ctx.fillStyle = '#fff9ec';
          ctx.fillRect(wx - 50, wy - 8, 100, wh + 14);
          ctx.fillStyle = trimHex;
          ctx.fillRect(wx - 56, wy - 14, 112, 10);
          // Warm glowing French glass panes
          const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          g.addColorStop(0, '#ffe8b8');
          g.addColorStop(0.55, '#ffd082');
          g.addColorStop(1, '#e8a258');
          ctx.fillStyle = g;
          ctx.fillRect(wx - 42, wy, 84, wh);
          // Crisp French window muntin bars
          ctx.fillStyle = '#4a3f38';
          ctx.fillRect(wx - 2, wy, 4, wh);
          ctx.fillRect(wx - 42, wy + wh * 0.34, 84, 3);
          ctx.fillRect(wx - 42, wy + wh * 0.67, 84, 3);
          // Ornate wrought-iron Juliet balcony grillwork on lower third
          const by = wy + wh - 34;
          ctx.strokeStyle = '#232830';
          ctx.lineWidth = 3;
          ctx.strokeRect(wx - 48, by, 96, 34);
          for (let bx = wx - 38; bx <= wx + 38; bx += 12) {
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx, by + 34);
            ctx.stroke();
          }
          // Decorative iron scroll circles
          ctx.beginPath();
          ctx.arc(wx, by + 17, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
    { repeat }
  );
}

export function getVersaillesMirrorTexture() {
  return makeCachedCanvasTexture('versailles_mirror_panes', 256, 512, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0.0, '#eef7ff');
    g.addColorStop(0.32, '#fff2cc');
    g.addColorStop(0.55, '#d2e9fa');
    g.addColorStop(0.85, '#ffe5a8');
    g.addColorStop(1.0, '#c8dff2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Diagonal sunlit sheen streaks across antique mirrors
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.25);
    ctx.lineTo(W, H * 0.05);
    ctx.lineTo(W, H * 0.18);
    ctx.lineTo(0, H * 0.38);
    ctx.closePath();
    ctx.fill();
    // Classic Versailles gilded mirror muntin grid (3x6 bevelled mirror panes!)
    ctx.fillStyle = '#d4a63e';
    for (let c = 1; c < 3; c++) ctx.fillRect((c / 3) * W - 3, 0, 6, H);
    for (let r = 1; r < 6; r++) ctx.fillRect(0, (r / 6) * H - 3, W, 6);
    ctx.strokeStyle = '#f5d269';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
  });
}

export function getCanyonStrataTexture() {
  return makeCachedCanvasTexture(
    'canyon_strata',
    256,
    512,
    (ctx, W, H) => {
      const bands = [
        [0.0, '#b55638'],
        [0.14, '#8f3c26'],
        [0.26, '#c76d44'],
        [0.42, '#7d3321'],
        [0.58, '#a64a2e'],
        [0.72, '#6e2c1e'],
        [0.86, '#964229'],
        [1.0, '#5e2418'],
      ];
      const g = ctx.createLinearGradient(0, 0, 0, H);
      bands.forEach(([stop, col]) => g.addColorStop(stop, col));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // Subtle horizontal sedimentary grooves
      for (let y = 0; y < H; y += 14) {
        ctx.fillStyle = y % 28 === 0 ? 'rgba(255,220,180,0.12)' : 'rgba(35,12,8,0.18)';
        ctx.fillRect(0, y, W, 3);
      }
    },
    { repeat: [2, 1] }
  );
}

export function getMarigoldCarpetTexture() {
  return makeCachedCanvasTexture(
    'marigold_petal_carpet',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#c95e12';
      ctx.fillRect(0, 0, S, S);
      // Warm glowing center path gradient
      const g = ctx.createLinearGradient(0, 0, S, 0);
      g.addColorStop(0.0, 'rgba(130, 42, 16, 0.55)');
      g.addColorStop(0.22, 'rgba(255, 168, 36, 0.25)');
      g.addColorStop(0.5, 'rgba(255, 208, 66, 0.52)');
      g.addColorStop(0.78, 'rgba(255, 168, 36, 0.25)');
      g.addColorStop(1.0, 'rgba(130, 42, 16, 0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      // Hundreds of richly layered golden, tangerine & amber marigold flower petals!
      let s = 89;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      const cols = ['#ffcf40', '#ffa724', '#ff7b1c', '#ffe478', '#e65c14'];
      for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
        ctx.beginPath();
        ctx.ellipse(rand() * S, rand() * S, 4 + rand() * 8, 2.5 + rand() * 5, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { repeat: [2, 5] }
  );
}

export function getTatamiBoatTexture() {
  return makeCachedCanvasTexture(
    'yakatabune_tatami',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#dfd09f';
      ctx.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? 'rgba(165, 146, 94, 0.26)' : 'rgba(255, 250, 226, 0.28)';
        ctx.fillRect(0, y, S, 3);
      }
      // Classic green-gold brocade tatami borders
      ctx.strokeStyle = '#3d6347';
      ctx.lineWidth = 22;
      ctx.strokeRect(11, 11, S - 22, S - 22);
      ctx.fillStyle = '#3d6347';
      ctx.fillRect(S / 2 - 10, 0, 20, S);
      ctx.strokeStyle = '#d9b55c';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, S - 40, S - 40);
    },
    { repeat: [2, 1] }
  );
}

export function getGatoSignTexture() {
  return makeCachedCanvasTexture('trajinera_gato_sign', 512, 192, (ctx, W, H) => {
    // Festive Mexican Trajinera painted ribbon sign
    ctx.fillStyle = '#d93545';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.strokeStyle = '#2dc4c0';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    // Decorative folk flower dots on sides
    for (const cx of [68, W - 68]) {
      ctx.fillStyle = '#ffd147';
      ctx.beginPath();
      ctx.arc(cx, H / 2, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6ea1';
      ctx.beginPath();
      ctx.arc(cx, H / 2, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff9e6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 108px Georgia, serif';
    ctx.fillText('GATO', W / 2, H / 2 + 6);
  });
}

export function getPianoKeyboardTexture() {
  return makeCachedCanvasTexture('grand_piano_keys', 1024, 192, (ctx, W, H) => {
    ctx.fillStyle = '#fcf8ef';
    ctx.fillRect(0, 0, W, H);
    const whiteCount = 28;
    const kw = W / whiteCount;
    // Subtle ivory key seams
    ctx.strokeStyle = '#c8bfae';
    ctx.lineWidth = 2;
    for (let i = 0; i <= whiteCount; i++) {
      ctx.beginPath();
      ctx.moveTo(i * kw, 0);
      ctx.lineTo(i * kw, H);
      ctx.stroke();
    }
    // Red felt strip along top of keys
    ctx.fillStyle = '#8c1928';
    ctx.fillRect(0, 0, W, 14);
    // Classic 2-3 black sharp/flat key groupings!
    const blackPattern = [1, 1, 0, 1, 1, 1, 0];
    ctx.fillStyle = '#18181c';
    for (let i = 0; i < whiteCount - 1; i++) {
      if (blackPattern[i % 7]) {
        const bx = (i + 1) * kw - kw * 0.32;
        ctx.fillRect(bx, 12, kw * 0.64, H * 0.58);
        ctx.fillStyle = '#363640';
        ctx.fillRect(bx + 3, 14, kw * 0.16, H * 0.50);
        ctx.fillStyle = '#18181c';
      }
    }
  });
}

export function getGoldenTileSlopeTexture() {
  return makeCachedCanvasTexture(
    'imperial_gold_tiles',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#d99824';
      ctx.fillRect(0, 0, S, S);
      // Glazed golden-yellow curved barrel tile flutes (琉璃瓦)
      const cols = 16;
      const cw = S / cols;
      for (let i = 0; i < cols; i++) {
        const x = i * cw;
        const g = ctx.createLinearGradient(x, 0, x + cw, 0);
        g.addColorStop(0.0, '#9e6212');
        g.addColorStop(0.32, '#f5c242');
        g.addColorStop(0.55, '#ffe078');
        g.addColorStop(0.85, '#c9851a');
        g.addColorStop(1.0, '#854e0c');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, cw, S);
      }
      for (let y = 0; y < S; y += 36) {
        ctx.fillStyle = 'rgba(110, 62, 12, 0.34)';
        ctx.fillRect(0, y, S, 4);
        ctx.fillStyle = 'rgba(255, 240, 175, 0.25)';
        ctx.fillRect(0, y + 4, S, 2);
      }
    },
    { repeat: [3, 2] }
  );
}

/**
 * Normalizes ShapeGeometry UVs from world coordinates into clean [0..1] range so canvas textures tile crisply.
 */
export function normalizeShapeUVs(geometry) {
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const minX = bb.min.x;
  const maxX = bb.max.x;
  const minZ = bb.min.z;
  const maxZ = bb.max.z;
  const spanX = Math.max(0.001, maxX - minX);
  const spanZ = Math.max(0.001, maxZ - minZ);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - minX) / spanX, (pos.getZ(i) - minZ) / spanZ);
  }
  uv.needsUpdate = true;
  return geometry;
}

/**
 * Soft additive volumetric sun/moon light-ray halo cone for cinematic atmosphere.
 */
export function buildSunGlowHalo(radius = 3.2, color = 0xffe296, opacity = 0.24) {
  const grp = new THREE.Group();
  const matInner = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * 1.4, depthWrite: false });
  const matOuter = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * 0.65, depthWrite: false });
  grp.add(new THREE.Mesh(new THREE.CircleGeometry(radius * 1.25, 32), matInner));
  grp.add(new THREE.Mesh(new THREE.CircleGeometry(radius * 1.85, 32), matOuter));
  return grp;
}

// ==================== SHARED SCULPTED LANDSCAPE & ARCHITECTURE BUILDERS ====================

/**
 * Grounded seamless horizon plane sitting flush at y = 0 (or custom y).
 */
export function buildGroundDisk(material, { radius = 48, y = 0 } = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.36, 56), material);
  mesh.position.y = y - 0.18;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Sculpted multi-facet mountain ridge (looks organic & layered, never a plain cone!).
 */
export function buildSculptedMountain({
  width = 8,
  height = 5,
  depth = 5,
  color = 0x6f8b8e,
  snowColor = null,
  snowLine = 0.68,
  seed = 11,
} = {}) {
  const grp = new THREE.Group();
  let s = seed;
  const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);

  const geo = new THREE.ConeGeometry(1, 1, 9, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // -0.5 .. +0.5
    const z = pos.getZ(i);
    const ny = THREE.MathUtils.clamp(y + 0.5, 0, 1); // 0 .. 1
    const rad = Math.hypot(x, z);
    if (rad > 0.001) {
      const ang = Math.atan2(z, x);
      const ridge = 1 + Math.sin(ang * 3 + seed) * 0.14 + Math.cos(ang * 5 - seed * 0.7) * 0.08;
      // Concave graceful mountain slope (like Mt. Fuji or Kyoto hills)
      const oneMinusNy = Math.max(0, 1 - ny);
      const flare = Math.pow(oneMinusNy, 0.85) * 1.12;
      const scaleR = (rad > 0 ? (flare / Math.max(0.05, oneMinusNy)) : 1) * ridge;
      pos.setX(i, x * Math.min(scaleR, 1.35));
      pos.setZ(i, z * Math.min(scaleR, 1.35));
    }
    if (ny > 0.12 && ny < 0.92) {
      pos.setY(i, y + (rand() - 0.5) * 0.045);
    }
  }
  geo.computeVertexNormals();

  const mainMesh = new THREE.Mesh(geo, makeMat(color, { roughness: 0.92, flatShading: true }));
  mainMesh.scale.set(width * 0.55, height, depth * 0.55);
  mainMesh.position.y = height * 0.5;
  grp.add(mainMesh);

  if (snowColor) {
    const snowGeo = new THREE.ConeGeometry(1.22 * (1 - snowLine), (1 - snowLine) * 1.08, 9, 2);
    const snowPos = snowGeo.attributes.position;
    for (let i = 0; i < snowPos.count; i++) {
      const y = snowPos.getY(i);
      if (y < 0) {
        const ang = Math.atan2(snowPos.getZ(i), snowPos.getX(i));
        snowPos.setY(i, y + Math.sin(ang * 4 + seed) * 0.055);
      }
    }
    snowGeo.computeVertexNormals();
    const snow = new THREE.Mesh(snowGeo, makeMat(snowColor, { roughness: 0.84, flatShading: true }));
    snow.scale.set(width * 0.55, height, depth * 0.55);
    snow.position.y = height * (snowLine + (1 - snowLine) * 0.5) + 0.14;
    grp.add(snow);
  }

  return grp;
}

/**
 * Authentic curved upturned Asian temple/pavilion roof (sweeping eaves!).
 */
export function buildCurvedAsianRoof({
  width = 4.2,
  depth = 2.6,
  height = 1.0,
  roofColor = 0x2c3340,
  ridgeColor = 0x1d222b,
  goldTrim = 0xe8c25a,
  isHex = false,
} = {}) {
  const grp = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({
    map: getRoofTileTexture(
      `#${new THREE.Color(roofColor).getHexString()}`,
      `#${new THREE.Color(ridgeColor).getHexString()}`
    ),
    roughness: 0.62,
    metalness: 0.12,
  });
  const trimMat = makeMat(goldTrim, { roughness: 0.34, metalness: 0.65 });
  const underMat = makeMat(0x6b3a24, { roughness: 0.72 });

  if (isHex) {
    const geo = new THREE.ConeGeometry(width * 0.62, height, 6, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ny = THREE.MathUtils.clamp((pos.getY(i) + height / 2) / height, 0, 1); // 0 bottom .. 1 top
      const flare = 1 + Math.pow(Math.max(0, 1 - ny), 2.2) * 0.38;
      pos.setX(i, pos.getX(i) * flare);
      pos.setZ(i, pos.getZ(i) * flare);
      // Slight upturned corner tips at bottom rim
      if (ny < 0.05) {
        pos.setY(i, pos.getY(i) + 0.16);
      }
    }
    geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, roofMat);
    roof.position.y = height / 2;
    roof.castShadow = true;
    grp.add(roof);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), trimMat);
    finial.position.y = height + 0.08;
    grp.add(finial);
    return grp;
  }

  // Sweeping rectangular gabled pagoda/temple roof with flared eaves
  const segX = 12;
  const segZ = 8;
  const geo = new THREE.BoxGeometry(width, height, depth, segX, 4, segZ);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = THREE.MathUtils.clamp((y + height / 2) / height, 0, 1); // 0 bottom .. 1 top
    const nx = x / (width / 2); // -1 .. +1
    const nz = z / (depth / 2); // -1 .. +1
    const oneMinusNy = Math.max(0, 1 - ny);

    // Taper smoothly toward top ridge along Z and slightly along X
    const zTaper = Math.pow(oneMinusNy, 1.35) * 1.15 + 0.05;
    const xTaper = 1 - ny * 0.24;
    // Upturned graceful corner eaves!
    const cornerLift = Math.pow(Math.abs(nx), 2.4) * Math.pow(Math.abs(nz), 1.6) * oneMinusNy * 0.28;
    pos.setX(i, x * xTaper);
    pos.setZ(i, z * zTaper);
    pos.setY(i, y + cornerLift);
  }
  geo.computeVertexNormals();
  const roof = new THREE.Mesh(geo, roofMat);
  roof.position.y = height / 2;
  roof.castShadow = true;
  roof.receiveShadow = true;
  grp.add(roof);

  // Dark wooden fascia eaves underneath
  const under = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.12, depth * 0.86), underMat);
  under.position.y = 0.04;
  grp.add(under);

  // Main golden ridge beam + upturned ornamental shachihoko/chiwen ends
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.11, 0.16), trimMat);
  ridge.position.y = height + 0.03;
  grp.add(ridge);
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.34, 6), trimMat);
    horn.position.set(side * width * 0.40, height + 0.14, 0);
    horn.rotation.z = -side * 0.35;
    grp.add(horn);
  }

  return grp;
}

/**
 * Lush organic cherry blossom tree with gnarled branching trunk and fluffy multi-tiered pink canopy.
 */
export function buildLushSakuraTree({ scale = 1.0, seed = 7 } = {}) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const barkMat = makeMat(0x5b3b2c, { roughness: 0.88 });
  const pinkA = makeMat(0xffbdd4, { roughness: 0.74 });
  const pinkB = makeMat(0xffd7e6, { roughness: 0.72 });
  const pinkC = makeMat(0xf59ab8, { roughness: 0.76 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 2.3, 10), barkMat);
  trunk.position.y = 1.15;
  trunk.rotation.z = (seed % 2 === 0 ? 1 : -1) * 0.08;
  trunk.castShadow = true;
  grp.add(trunk);

  // Sculpted branches reaching into canopy
  [
    [-0.45, 2.15, 0.1, 0.55, 0.5],
    [0.48, 2.25, -0.08, -0.52, -0.3],
    [0.05, 2.35, 0.35, 0.12, 0.45],
  ].forEach(([bx, by, bz, rz, rx]) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 1.15, 8), barkMat);
    br.position.set(bx, by, bz);
    br.rotation.set(rx, 0, rz);
    grp.add(br);
  });

  // Layered cloud-like blossom puffs
  [
    [0.0, 2.95, 0.0, 1.25, 0.72, pinkA],
    [-0.95, 2.55, 0.25, 0.96, 0.68, pinkB],
    [0.98, 2.65, -0.18, 1.02, 0.68, pinkB],
    [-0.42, 3.35, -0.35, 0.86, 0.65, pinkC],
    [0.52, 3.25, 0.38, 0.88, 0.66, pinkB],
    [0.0, 2.45, 0.82, 0.76, 0.58, pinkC],
  ].forEach(([cx, cy, cz, r, sy, mat]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    puff.scale.set(1.18, sy, 1.08);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    grp.add(puff);
  });

  return grp;
}

/**
 * Graceful curved palm tree with segmented trunk and arching coconut fronds.
 */
export function buildLushPalmTree({ scale = 1.0, lean = 0.22, darkSilhouette = false } = {}) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const trunkMat = makeMat(darkSilhouette ? 0x3b2c25 : 0x7b5638, { roughness: 0.88 });
  const frondMat = makeMat(darkSilhouette ? 0x1e5c45 : 0x3b8c52, { roughness: 0.72 });

  const segs = 6;
  let topX = 0;
  let topY = 0;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const segH = 0.68;
    const rBot = 0.17 - t * 0.07;
    const rTop = 0.15 - t * 0.07;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH, 8), trunkMat);
    const angle = lean * (t + 0.2);
    seg.position.set(topX + Math.sin(angle) * (segH * 0.5), topY + Math.cos(angle) * (segH * 0.5), 0);
    seg.rotation.z = -angle;
    grp.add(seg);
    topX += Math.sin(angle) * segH * 0.92;
    topY += Math.cos(angle) * segH * 0.92;
  }

  const crown = new THREE.Group();
  crown.position.set(topX, topY, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const frondGrp = new THREE.Group();
    frondGrp.rotation.y = a;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), frondMat);
    leaf.scale.set(2.55, 0.16, 0.56);
    leaf.position.set(0.88, -0.05, 0);
    leaf.rotation.z = -0.32;
    frondGrp.add(leaf);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 7, 5), frondMat);
    tip.scale.set(1.85, 0.14, 0.44);
    tip.position.set(1.78, -0.45, 0);
    tip.rotation.z = -0.78;
    frondGrp.add(tip);
    crown.add(frondGrp);
  }
  grp.add(crown);
  return grp;
}

export function getChochinLanternTexture(hexColor = '#ff5442') {
  return makeCachedCanvasTexture(`chochin_rib_${hexColor}`, 256, 256, (ctx, S) => {
    const g = ctx.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0.0, '#b5281c');
    g.addColorStop(0.22, hexColor);
    g.addColorStop(0.50, '#ffe8a8');
    g.addColorStop(0.78, hexColor);
    g.addColorStop(1.0, '#9c1e16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    // Horizontal dark bamboo coil ribs
    for (let y = 18; y < S - 16; y += 22) {
      ctx.fillStyle = 'rgba(58, 22, 12, 0.32)';
      ctx.fillRect(0, y, S, 3);
      ctx.fillStyle = 'rgba(255, 245, 210, 0.25)';
      ctx.fillRect(0, y + 3, S, 2);
    }
    // Decorative black collar bands at top & bottom
    ctx.fillStyle = '#241612';
    ctx.fillRect(0, 0, S, 18);
    ctx.fillRect(0, S - 18, S, 18);
    ctx.fillStyle = '#f2c855';
    ctx.fillRect(0, 18, S, 5);
    ctx.fillRect(0, S - 23, S, 5);
  });
}

/**
 * Glowing traditional hanging paper lantern with painted bamboo ribs & golden collar bands.
 */
export function buildGlowingLantern({ color = 0xff6247, scale = 1.0, tassel = true } = {}) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const capMat = makeMat(0x261812, { roughness: 0.55 });
  const goldMat = makeMat(0xf0c254, { roughness: 0.28, metalness: 0.72 });
  const hex = `#${new THREE.Color(color).getHexString()}`;
  const bodyMat = new THREE.MeshStandardMaterial({
    map: getChochinLanternTexture(hex),
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.62,
    roughness: 0.45,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), bodyMat);
  body.scale.set(0.95, 1.24, 0.95);
  grp.add(body);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.08, 12), capMat);
  topCap.position.y = 0.29;
  grp.add(topCap);
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12), goldMat);
  topRing.position.y = 0.36;
  grp.add(topRing);

  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.08, 12), capMat);
  botCap.position.y = -0.29;
  grp.add(botCap);

  if (tassel) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), goldMat);
    knot.position.y = -0.35;
    grp.add(knot);
    const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.26, 8), goldMat);
    tas.position.y = -0.49;
    grp.add(tas);
  }
  return grp;
}

/**
 * Soft layered storybook clouds drifting slowly across the sky.
 */
export function addSoftClouds(group, color = 0xffffff, opacity = 0.86, baseY = 5.2, count = 6) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity });
  const clouds = [];
  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const x = -12 + (i / (count - 1)) * 24 + (i % 2 === 0 ? -0.6 : 0.6);
    const y = baseY + (i % 3) * 0.9;
    const z = -14 - (i % 3) * 4.5;
    const sc = 0.95 + (i % 3) * 0.32;
    [
      [0, 0, 0, 0.85],
      [-0.78, -0.14, 0.08, 0.62],
      [0.82, -0.1, -0.06, 0.66],
      [0.25, 0.32, 0.02, 0.58],
    ].forEach(([px, py, pz, r]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      p.scale.set(1.25, 0.68, 0.62);
      p.position.set(px, py, pz);
      cg.add(p);
    });
    cg.position.set(x, y, z);
    cg.scale.setScalar(sc);
    cg.userData = { baseX: x, phase: i * 1.15 };
    group.add(cg);
    clouds.push(cg);
  }
  return clouds;
}

/**
 * Twinkling starfield dome across night skies.
 */
export function addStarfield(group, count = 75, color = 0xfff3c4, minY = 2.6) {
  const geo = new THREE.OctahedronGeometry(0.075, 0);
  const mat = new THREE.MeshBasicMaterial({ color });
  const stars = [];
  let s = 211;
  const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < count; i++) {
    const st = new THREE.Mesh(geo, mat);
    const angle = (rand() - 0.5) * Math.PI * 1.25;
    const dist = 14 + rand() * 14;
    st.position.set(Math.sin(angle) * dist, minY + rand() * 8.5, -Math.cos(angle) * dist);
    st.userData = { phase: rand() * Math.PI * 2, baseScale: 0.5 + rand() * 1.1 };
    group.add(st);
    stars.push(st);
  }
  return stars;
}

/**
 * Ambient drifting glowing particles (sakura petals, golden marigold flakes, embers, fireflies).
 */
export function addFloatingMotes(group, { count = 28, color = 0xffc6d9, size = 0.065, spreadX = 11, minY = 0.6, maxY = 5.4, zCenter = -2.2, zSpread = 7 } = {}) {
  const geo = new THREE.OctahedronGeometry(size, 0);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88 });
  const motes = [];
  let s = 307;
  const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(1.2, 0.55, 0.9);
    const bx = (rand() - 0.5) * spreadX * 2;
    const by = minY + rand() * (maxY - minY);
    const bz = zCenter + (rand() - 0.5) * zSpread;
    m.position.set(bx, by, bz);
    m.userData = { bx, by, bz, phase: rand() * Math.PI * 2, speed: 0.45 + rand() * 0.75 };
    group.add(m);
    motes.push(m);
  }
  return motes;
}
