import * as THREE from 'three';

const worldDecorTexCache = new Map();

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.68,
    metalness: opts.metalness ?? 0.04,
    ...opts,
  });
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// ==================== SHARED FEATHERED STEAM RIBBON ====================

function getSilkySteamTexture() {
  if (worldDecorTexCache.has('silky_steam')) return worldDecorTexCache.get('silky_steam');
  const W = 64;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = 1 - y / (H - 1); // 0 = bottom, 1 = top
    const fadeIn = Math.min(1, Math.pow(v / 0.16, 1.3));
    const fadeOut = Math.pow(Math.max(0, 1 - v), 1.45);
    const vAlpha = fadeIn * fadeOut;
    for (let x = 0; x < W; x++) {
      const u = (x / (W - 1)) * 2 - 1;
      const hAlpha = Math.exp(-u * u * 3.8);
      const a = Math.max(0, Math.min(255, Math.round(vAlpha * hAlpha * 255)));
      const idx = (y * W + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 250;
      img.data[idx + 2] = 242;
      img.data[idx + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldDecorTexCache.set('silky_steam', tex);
  return tex;
}

function createSteamWisp(height = 0.34, widthBase = 0.022, widthTop = 0.082, phase = 0, opacity = 0.42) {
  const segY = 20;
  const planes = [];
  const mat = new THREE.MeshBasicMaterial({
    map: getSilkySteamTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const group = new THREE.Group();
  for (let p = 0; p < 2; p++) {
    const geo = new THREE.PlaneGeometry(1, height, 1, segY);
    // Shift bottom to y = 0
    geo.translate(0, height * 0.5, 0);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.y = (p * Math.PI) / 2;
    group.add(mesh);
    planes.push({ geo, basePos: Float32Array.from(geo.attributes.position.array), rotIdx: p });
  }

  const update = (t) => {
    for (const pl of planes) {
      const pos = pl.geo.attributes.position;
      const base = pl.basePos;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const v = Math.max(0, Math.min(1, by / height));
        const halfW = THREE.MathUtils.lerp(widthBase, widthTop, Math.pow(v, 0.85)) * 0.5;
        const swayX = Math.sin(v * 5.2 - t * 2.1 + phase) * 0.036 * Math.pow(v, 1.15);
        const swayZ = Math.cos(v * 4.4 - t * 1.8 + phase * 1.3) * 0.026 * Math.pow(v, 1.15);
        pos.setXYZ(i, bx * halfW * 2 + (pl.rotIdx === 0 ? swayX : swayZ), by, pl.rotIdx === 0 ? swayZ : -swayX);
      }
      pos.needsUpdate = true;
    }
  };
  update(0);
  return { group, update };
}

// ==================== PROCEDURAL CULTURAL TEXTURES ====================

function getQinghuaPorcelainTexture() {
  if (worldDecorTexCache.has('qinghua_porcelain')) return worldDecorTexCache.get('qinghua_porcelain');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Luminous Jingdezhen white-celadon porcelain glaze base
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#fbfdff');
  g.addColorStop(0.55, '#f2f6fb');
  g.addColorStop(1.0, '#e3ebf5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Classic cobalt double rings top & bottom
  const drawRings = (y, thick) => {
    ctx.fillStyle = '#1f4d9e';
    ctx.fillRect(0, y, W, thick);
    ctx.fillStyle = '#3367bd';
    ctx.fillRect(0, y + thick + 4, W, thick * 0.55);
  };
  drawRings(24, 5);
  drawRings(H - 36, 5);

  // Ruyi cloud collar along upper shoulder
  ctx.strokeStyle = '#2352a3';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 16; i++) {
    const cx = (i + 0.5) * (W / 16);
    ctx.beginPath();
    ctx.arc(cx, 44, 15, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(42, 92, 178, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, 44, 10, 0, Math.PI);
    ctx.fill();
  }

  // Hand-painted scrolling cobalt lotus & peony medallions around belly
  for (let i = 0; i < 4; i++) {
    const cx = (i + 0.5) * (W / 4);
    const cy = H * 0.54;

    // Scrolling stem vines left & right
    ctx.strokeStyle = '#2252a6';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx - 60, cy + 12);
    ctx.bezierCurveTo(cx - 38, cy - 26, cx - 18, cy + 28, cx, cy);
    ctx.bezierCurveTo(cx + 18, cy - 28, cx + 38, cy + 26, cx + 60, cy - 12);
    ctx.stroke();

    // Cobalt leaves along vine
    for (const [lx, ly, ang] of [
      [-42, -4, -0.5],
      [-26, 16, 0.45],
      [26, -16, -0.45],
      [42, 6, 0.5],
    ]) {
      ctx.save();
      ctx.translate(cx + lx, cy + ly);
      ctx.rotate(ang);
      ctx.fillStyle = '#285db5';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Layered cobalt peony blossom
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
      ctx.rotate(a);
      ctx.fillStyle = p % 2 === 0 ? '#1e4b9b' : '#3a72ca';
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f3f7fc';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b438c';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower lotus-petal lappets
  ctx.strokeStyle = '#2556a8';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 16; i++) {
    const cx = (i + 0.5) * (W / 16);
    ctx.beginPath();
    ctx.moveTo(cx - 14, H - 38);
    ctx.quadraticCurveTo(cx, H - 64, cx + 14, H - 38);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  worldDecorTexCache.set('qinghua_porcelain', tex);
  return tex;
}

function getMooncakeTopTexture() {
  if (worldDecorTexCache.has('mooncake_top')) return worldDecorTexCache.get('mooncake_top');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(S * 0.45, S * 0.42, 12, S * 0.5, S * 0.5, S * 0.52);
  g.addColorStop(0.0, '#eab055');
  g.addColorStop(0.65, '#c97e2f');
  g.addColorStop(1.0, '#9d591c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Stamped traditional mooncake ring & petal border
  ctx.strokeStyle = '#f5ca78';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 92, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#8b4a16';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, 76, 0, Math.PI * 2);
  ctx.stroke();

  // Lotus petal stamp ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(S / 2 + Math.cos(a) * 58, S / 2 + Math.sin(a) * 58);
    ctx.rotate(a);
    ctx.fillStyle = '#f3c36e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Embossed auspicious character "福" in center
  ctx.fillStyle = '#7e4012';
  ctx.font = 'bold 64px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', S / 2 + 2, S / 2 + 5);
  ctx.fillStyle = '#f8d386';
  ctx.fillText('福', S / 2, S / 2 + 3);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldDecorTexCache.set('mooncake_top', tex);
  return tex;
}

function getRosewoodTexture() {
  if (worldDecorTexCache.has('rosewood')) return worldDecorTexCache.get('rosewood');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5a281d';
  ctx.fillRect(0, 0, S, S);
  const rand = makeRng(612);
  for (let y = 0; y < S; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(34, 12, 8, 0.28)' : 'rgba(130, 58, 38, 0.16)';
    ctx.fillRect(0, y, S, 2);
  }
  for (let i = 0; i < 36; i++) {
    ctx.strokeStyle = 'rgba(28, 10, 6, 0.2)';
    ctx.lineWidth = 1.5 + rand() * 2;
    const y = rand() * S;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(S * 0.33, y + (rand() - 0.5) * 16, S * 0.66, y + (rand() - 0.5) * 16, S, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  worldDecorTexCache.set('rosewood', tex);
  return tex;
}

function getEgyptSandstoneHieroglyphTextures() {
  if (worldDecorTexCache.has('egypt_hieroglyphs')) return worldDecorTexCache.get('egypt_hieroglyphs');
  const W = 256;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = W;
  bc.height = H;
  const bctx = bc.getContext('2d');
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, W, H);

  const rand = makeRng(777);
  // Warm golden desert sandstone gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#e8c78b');
  g.addColorStop(0.55, '#d9b171');
  g.addColorStop(1.0, '#c29454');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Sandstone mineral speckles & horizontal strata
  for (let i = 0; i < 2400; i++) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 240, 206, 0.25)' : 'rgba(130, 88, 42, 0.22)';
    ctx.fillRect(x, y, 2.5, 2);
  }

  // Lapis-blue & gold Egyptian collar bands near top and bottom
  const drawCollar = (y) => {
    ctx.fillStyle = '#204d86';
    ctx.fillRect(0, y, W, 18);
    ctx.fillStyle = '#e8bd4b';
    ctx.fillRect(0, y - 5, W, 5);
    ctx.fillRect(0, y + 18, W, 5);
    for (let x = 10; x < W; x += 22) {
      ctx.fillStyle = '#40b4ad';
      ctx.fillRect(x, y + 4, 10, 10);
    }
    bctx.fillStyle = '#cccccc';
    bctx.fillRect(0, y - 5, W, 28);
  };
  drawCollar(28);
  drawCollar(H - 52);

  // Carved vertical golden-inked hieroglyph column down the center!
  const drawGlyphs = (target, strokeCol, fillCol, lw) => {
    target.strokeStyle = strokeCol;
    target.fillStyle = fillCol;
    target.lineWidth = lw;
    target.lineCap = 'round';
    target.lineJoin = 'round';

    const cx = W * 0.5;
    // Vertical border lines
    target.beginPath();
    target.moveTo(cx - 56, 72);
    target.lineTo(cx - 56, H - 72);
    target.moveTo(cx + 56, 72);
    target.lineTo(cx + 56, H - 72);
    target.stroke();

    // 1. Eye of Horus (Wedjat)
    const y1 = 122;
    target.beginPath();
    target.moveTo(cx - 32, y1);
    target.quadraticCurveTo(cx, y1 - 24, cx + 32, y1);
    target.quadraticCurveTo(cx, y1 + 18, cx - 32, y1);
    target.stroke();
    target.beginPath();
    target.arc(cx, y1 - 1, 9, 0, Math.PI * 2);
    target.fill();
    target.beginPath();
    target.moveTo(cx + 2, y1 + 12);
    target.lineTo(cx + 2, y1 + 30);
    target.moveTo(cx - 10, y1 + 14);
    target.quadraticCurveTo(cx - 24, y1 + 28, cx - 12, y1 + 36);
    target.stroke();

    // 2. Royal Cartouche with Sun Disc + Waves
    const y2 = 220;
    target.beginPath();
    target.roundRect(cx - 30, y2 - 44, 60, 92, 28);
    target.stroke();
    target.beginPath();
    target.arc(cx, y2 - 16, 13, 0, Math.PI * 2);
    target.fill();
    // Water zig-zag wave inside cartouche
    target.beginPath();
    for (let k = -2; k <= 2; k++) {
      const wx = cx + k * 9;
      const wy = y2 + 12 + (k % 2 === 0 ? -4 : 4);
      if (k === -2) target.moveTo(wx, wy);
      else target.lineTo(wx, wy);
    }
    target.stroke();
    // Cartouche base bar
    target.beginPath();
    target.moveTo(cx - 34, y2 + 52);
    target.lineTo(cx + 34, y2 + 52);
    target.stroke();

    // 3. Ankh symbol
    const y3 = 336;
    target.beginPath();
    target.ellipse(cx, y3 - 20, 14, 18, 0, 0, Math.PI * 2);
    target.stroke();
    target.beginPath();
    target.moveTo(cx - 24, y3 + 4);
    target.lineTo(cx + 24, y3 + 4);
    target.moveTo(cx, y3 - 2);
    target.lineTo(cx, y3 + 38);
    target.stroke();

    // 4. Feather & Sun Scarab emblem
    const y4 = 414;
    target.beginPath();
    target.arc(cx, y4, 16, 0, Math.PI * 2);
    target.stroke();
    target.beginPath();
    target.moveTo(cx - 36, y4 + 4);
    target.quadraticCurveTo(cx - 18, y4 - 14, cx - 16, y4);
    target.moveTo(cx + 36, y4 + 4);
    target.quadraticCurveTo(cx + 18, y4 - 14, cx + 16, y4);
    target.stroke();
  };

  // Carved dark recessed shadow + warm gold inlay
  drawGlyphs(ctx, 'rgba(92, 56, 22, 0.72)', 'rgba(92, 56, 22, 0.72)', 7);
  drawGlyphs(ctx, '#e2b64d', '#e2b64d', 3.4);
  drawGlyphs(bctx, '#383838', '#383838', 7);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.repeat.set(4, 1);
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 1);
  const pair = { map, bumpMap };
  worldDecorTexCache.set('egypt_hieroglyphs', pair);
  return pair;
}

function getDinerCheckerTexture() {
  if (worldDecorTexCache.has('diner_checker')) return worldDecorTexCache.get('diner_checker');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const cells = 8;
  const sz = S / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#faf4e8' : '#252830';
      ctx.fillRect(x * sz, y * sz, sz, sz);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldDecorTexCache.set('diner_checker', tex);
  return tex;
}

function getTalaveraPotTexture() {
  if (worldDecorTexCache.has('talavera_pot')) return worldDecorTexCache.get('talavera_pot');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Warm Mexican cream tin-glaze base
  ctx.fillStyle = '#fcf6e8';
  ctx.fillRect(0, 0, W, H);

  // Upper cobalt rim band & marigold dots
  ctx.fillStyle = '#1b479e';
  ctx.fillRect(0, 0, W, 36);
  ctx.fillStyle = '#f3a724';
  ctx.fillRect(0, 36, W, 9);
  for (let x = 14; x < W; x += 28) {
    ctx.fillStyle = '#fff5db';
    ctx.beginPath();
    ctx.arc(x, 18, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower terracotta & cobalt scalloped stripe
  ctx.fillStyle = '#d4512b';
  ctx.fillRect(0, H - 40, W, 14);
  ctx.fillStyle = '#1b479e';
  ctx.fillRect(0, H - 26, W, 26);
  for (let x = 16; x < W; x += 32) {
    ctx.fillStyle = '#f5b32e';
    ctx.beginPath();
    ctx.arc(x, H - 13, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold Puebla Talavera floral sun medallions + cobalt garlands!
  for (let i = 0; i < 6; i++) {
    const cx = (i + 0.5) * (W / 6);
    const cy = H * 0.52;

    // Scalloped cobalt arch framing each medallion
    ctx.strokeStyle = '#1d4b9f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Alternating terracotta / teal / marigold petals
    const petalCols = ['#d94d2c', '#219b8e', '#f3a724', '#1d4b9f'];
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.rotate(a);
      ctx.fillStyle = petalCols[(p + i) % petalCols.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bright marigold flower center
    ctx.fillStyle = '#f5b62b';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b9361d';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Small turquoise teardrop dots between medallions
    const bx = i * (W / 6);
    ctx.fillStyle = '#1e9a8e';
    ctx.beginPath();
    ctx.arc(bx, cy - 30, 5, 0, Math.PI * 2);
    ctx.arc(bx, cy + 30, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  worldDecorTexCache.set('talavera_pot', tex);
  return tex;
}

function getCroissantTexture() {
  if (worldDecorTexCache.has('croissant')) return worldDecorTexCache.get('croissant');
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.0, '#c8732a');
  g.addColorStop(0.25, '#e8a246');
  g.addColorStop(0.5, '#d27c2e');
  g.addColorStop(0.75, '#edb054');
  g.addColorStop(1.0, '#bd6822');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Subtle laminated flaky pastry striations
  for (let x = 0; x < W; x += 16) {
    ctx.fillStyle = 'rgba(130, 56, 14, 0.22)';
    ctx.fillRect(x, 0, 4, H);
    ctx.fillStyle = 'rgba(255, 224, 152, 0.24)';
    ctx.fillRect(x + 4, 0, 3, H);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  worldDecorTexCache.set('croissant', tex);
  return tex;
}

// ==================== 1. CHINESE — QINGHUA PORCELAIN TEA & MOONCAKES ====================

export function buildChinaTeaDecor(scale = 1.0) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const woodMat = makeMat(0xffffff, { map: getRosewoodTexture(), roughness: 0.42, metalness: 0.08 });
  const darkWoodMat = makeMat(0x3a1811, { roughness: 0.52 });
  const goldMat = makeMat(0xe7be5b, { roughness: 0.26, metalness: 0.78 });
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    map: getQinghuaPorcelainTexture(),
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const whitePorcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7fbff,
    roughness: 0.16,
    clearcoat: 0.9,
  });
  const cobaltMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e4c9c,
    roughness: 0.18,
    clearcoat: 0.9,
  });

  // Carved round rosewood lacquer tea tray flush on y = 0
  const trayPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.49, 0.03),
    new THREE.Vector2(0.51, 0.075),
    new THREE.Vector2(0.48, 0.088),
    new THREE.Vector2(0.455, 0.055),
    new THREE.Vector2(0.0, 0.055),
  ];
  const tray = new THREE.Mesh(new THREE.LatheGeometry(trayPts, 40), woodMat);
  tray.castShadow = true;
  tray.receiveShadow = true;
  group.add(tray);

  const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.495, 0.009, 10, 44), goldMat);
  trayRim.rotation.x = Math.PI / 2;
  trayRim.position.y = 0.084;
  group.add(trayRim);

  // Subtle carved wooden feet beneath tray
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.024, 12), darkWoodMat);
    foot.position.set(Math.cos(a) * 0.36, 0.012, Math.sin(a) * 0.36);
    group.add(foot);
  }

  // ---- QINGHUA PORCELAIN TEAPOT ----
  const potGrp = new THREE.Group();
  potGrp.position.set(-0.12, 0.056, -0.05);
  potGrp.rotation.y = 0.32;
  group.add(potGrp);

  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.155, 0.025),
    new THREE.Vector2(0.225, 0.115),
    new THREE.Vector2(0.238, 0.195),
    new THREE.Vector2(0.205, 0.285),
    new THREE.Vector2(0.135, 0.335),
    new THREE.Vector2(0.118, 0.355),
    new THREE.Vector2(0.105, 0.345),
  ];
  const potBody = new THREE.Mesh(new THREE.LatheGeometry(potPts, 36), porcelainMat);
  potBody.castShadow = true;
  potBody.receiveShadow = true;
  potGrp.add(potBody);

  // Domed Qinghua teapot lid + cobalt bead finial
  const lidPts = [
    new THREE.Vector2(0.122, 0.35),
    new THREE.Vector2(0.105, 0.39),
    new THREE.Vector2(0.055, 0.418),
    new THREE.Vector2(0.0, 0.422),
  ];
  const lid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 28), whitePorcelainMat);
  lid.castShadow = true;
  potGrp.add(lid);

  const lidRing = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.009, 10, 28), cobaltMat);
  lidRing.rotation.x = Math.PI / 2;
  lidRing.position.y = 0.362;
  potGrp.add(lidRing);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), cobaltMat);
  finial.position.y = 0.448;
  finial.castShadow = true;
  potGrp.add(finial);

  const finialGold = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 18), goldMat);
  finialGold.rotation.x = Math.PI / 2;
  finialGold.position.y = 0.424;
  potGrp.add(finialGold);

  // Graceful S-curve porcelain spout
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.19, 0.15, 0),
    new THREE.Vector3(0.28, 0.19, 0),
    new THREE.Vector3(0.32, 0.29, 0),
    new THREE.Vector3(0.37, 0.33, 0),
  ]);
  const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 18, 0.032, 14, false), whitePorcelainMat);
  spout.castShadow = true;
  potGrp.add(spout);

  const spoutTip = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.009, 10, 18), cobaltMat);
  spoutTip.position.set(0.37, 0.33, 0);
  spoutTip.rotation.y = Math.PI / 2;
  spoutTip.rotation.x = -0.35;
  potGrp.add(spoutTip);

  // Curved ear handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.16, 0.30, 0),
    new THREE.Vector3(-0.31, 0.29, 0),
    new THREE.Vector3(-0.33, 0.18, 0),
    new THREE.Vector3(-0.27, 0.09, 0),
    new THREE.Vector3(-0.18, 0.09, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 20, 0.022, 12, false), cobaltMat);
  handle.castShadow = true;
  potGrp.add(handle);

  // ---- TWO QINGHUA PORCELAIN TEACUPS ----
  const teaLiqMat = new THREE.MeshPhysicalMaterial({
    color: 0xd48e32,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  const makeTeacup = (x, z, rotY) => {
    const cupGrp = new THREE.Group();
    cupGrp.position.set(x, 0.056, z);
    cupGrp.rotation.y = rotY;
    const cupPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.056, 0.0),
      new THREE.Vector2(0.086, 0.048),
      new THREE.Vector2(0.098, 0.108),
      new THREE.Vector2(0.086, 0.112),
      new THREE.Vector2(0.074, 0.042),
      new THREE.Vector2(0.0, 0.036),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 24), porcelainMat);
    cup.castShadow = true;
    cupGrp.add(cup);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.0055, 8, 24), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.109;
    cupGrp.add(rim);

    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.082, 20), teaLiqMat);
    tea.rotation.x = -Math.PI / 2;
    tea.position.y = 0.088;
    cupGrp.add(tea);

    group.add(cupGrp);
  };
  makeTeacup(0.24, 0.14, 0.4);
  makeTeacup(0.04, 0.28, -0.6);

  // ---- LOTUS-EMBOSSED GOLDEN MOONCAKE ON CELADON SAUCER ----
  const cakeGrp = new THREE.Group();
  cakeGrp.position.set(0.22, 0.056, -0.15);
  group.add(cakeGrp);

  const celadonMat = new THREE.MeshPhysicalMaterial({
    color: 0xaad2c0,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.112, 0.022, 28), celadonMat);
  saucer.position.y = 0.011;
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  cakeGrp.add(saucer);

  // Fluted golden mooncake body (12 scallops around edge)
  const cakeGeo = new THREE.CylinderGeometry(0.106, 0.112, 0.082, 48, 2);
  const cPos = cakeGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const z = cPos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.02) {
      const a = Math.atan2(z, x);
      const flute = 1 + 0.065 * Math.cos(a * 12);
      cPos.setX(i, x * flute);
      cPos.setZ(i, z * flute);
    }
  }
  cakeGeo.computeVertexNormals();
  const cakeSideMat = makeMat(0xc97b2c, { roughness: 0.46 });
  const cakeTopMat = new THREE.MeshStandardMaterial({
    map: getMooncakeTopTexture(),
    roughness: 0.36,
    metalness: 0.05,
  });
  const mooncake = new THREE.Mesh(cakeGeo, [cakeSideMat, cakeTopMat, cakeSideMat]);
  mooncake.position.y = 0.062;
  mooncake.castShadow = true;
  cakeGrp.add(mooncake);

  // Silky rising warm tea steam wisps
  const steamSpout = createSteamWisp(0.32, 0.018, 0.072, 0.0, 0.40);
  steamSpout.group.position.set(0.24, 0.39, -0.17);
  group.add(steamSpout.group);

  const steamCup = createSteamWisp(0.26, 0.016, 0.064, 2.2, 0.34);
  steamCup.group.position.set(0.24, 0.16, 0.14);
  group.add(steamCup.group);

  const update = (t) => {
    steamSpout.update(t);
    steamCup.update(t);
  };

  return { root, update };
}

// ==================== 2. ANCIENT EGYPTIAN — SANDSTONE OBELISK & GOLDEN SCARAB ====================

export function buildEgyptObeliskDecor(scale = 1.0) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const { map: hieroMap, bumpMap: hieroBump } = getEgyptSandstoneHieroglyphTextures();
  const sandstoneMat = makeMat(0xdcb476, { roughness: 0.84, metalness: 0.02 });
  const darkSandMat = makeMat(0xb68a4d, { roughness: 0.88 });
  const obeliskFaceMat = new THREE.MeshStandardMaterial({
    map: hieroMap,
    bumpMap: hieroBump,
    bumpScale: 0.018,
    roughness: 0.78,
    metalness: 0.06,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c74e,
    emissive: new THREE.Color(0x8a5b08),
    emissiveIntensity: 0.14,
    roughness: 0.20,
    metalness: 0.88,
  });
  const turquoiseMat = new THREE.MeshPhysicalMaterial({
    color: 0x26b6b0,
    roughness: 0.14,
    metalness: 0.10,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
  });
  const lapisMat = makeMat(0x1f458c, { roughness: 0.32, metalness: 0.16 });

  // Stepped desert sandstone plinth resting flush on y = 0
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 0.84), darkSandMat);
  step1.position.y = 0.045;
  step1.castShadow = true;
  step1.receiveShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.68), sandstoneMat);
  step2.position.y = 0.135;
  step2.castShadow = true;
  step2.receiveShadow = true;
  group.add(step2);

  // Decorative lapis & gold cornice trim around upper step
  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.022, 0.70), lapisMat);
  trimBand.position.y = 0.172;
  group.add(trimBand);

  // ---- TAPERED SANDSTONE OBELISK ----
  const obGroup = new THREE.Group();
  obGroup.position.set(-0.08, 0.18, -0.10);
  group.add(obGroup);

  const obPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.36), sandstoneMat);
  obPedestal.position.y = 0.055;
  obPedestal.castShadow = true;
  obGroup.add(obPedestal);

  // 4-sided tapered obelisk shaft (CylinderGeometry with 4 radial segments rotated 45 deg)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.178, 0.92, 4, 1), obeliskFaceMat);
  shaft.position.y = 0.11 + 0.46;
  shaft.rotation.y = Math.PI / 4;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  obGroup.add(shaft);

  // Gleaming Gold Pyramidion Cap (4-sided pyramid cone)
  const pyramidion = new THREE.Mesh(new THREE.ConeGeometry(0.107, 0.21, 4), goldMat);
  pyramidion.position.y = 0.11 + 0.92 + 0.105;
  pyramidion.rotation.y = Math.PI / 4;
  pyramidion.castShadow = true;
  obGroup.add(pyramidion);

  // Gold collar ring where shaft meets pyramidion
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.022, 0.162), goldMat);
  collar.position.y = 0.11 + 0.92;
  obGroup.add(collar);

  // ---- JEWELED TURQUOISE & GOLD SCARAB BEETLE ----
  const scarabGrp = new THREE.Group();
  scarabGrp.position.set(0.14, 0.185, 0.16);
  scarabGrp.rotation.y = -0.32;
  group.add(scarabGrp);

  // Lapis pedestal cushion under scarab
  const scarabPad = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.038, 20), lapisMat);
  scarabPad.position.y = 0.019;
  scarabPad.castShadow = true;
  scarabGrp.add(scarabPad);

  // Turquoise domed wing-cases (elytra)
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.108, 22, 16), turquoiseMat);
  shell.scale.set(0.92, 0.62, 1.18);
  shell.position.set(0, 0.072, -0.01);
  shell.castShadow = true;
  scarabGrp.add(shell);

  // Gold central wing seam + pronotum collar
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.145), goldMat);
  seam.position.set(0, 0.132, -0.032);
  scarabGrp.add(seam);

  const pronotum = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 10, 20, Math.PI), goldMat);
  pronotum.rotation.x = Math.PI / 2 - 0.28;
  pronotum.position.set(0, 0.095, 0.035);
  scarabGrp.add(pronotum);

  // Gold scarab head & tiny curved forelegs cradling a radiant Solar Disc!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), goldMat);
  head.scale.set(1.15, 0.72, 0.95);
  head.position.set(0, 0.068, 0.112);
  scarabGrp.add(head);

  [-1, 1].forEach((side) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.068, 0.056, 0.085),
      new THREE.Vector3(side * 0.095, 0.064, 0.145),
      new THREE.Vector3(side * 0.045, 0.076, 0.185),
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.011, 8, false), goldMat);
    scarabGrp.add(leg);

    // Side decorative legs
    const midLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.08, 8), goldMat);
    midLeg.position.set(side * 0.112, 0.052, 0.0);
    midLeg.rotation.z = side * 1.15;
    scarabGrp.add(midLeg);
  });

  // Glowing Ra Sun Orb held by scarab forelegs
  const sunOrbMat = new THREE.MeshStandardMaterial({
    color: 0xffd75e,
    emissive: new THREE.Color(0xff9d2e),
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.72,
  });
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(0.046, 16, 14), sunOrbMat);
  sunOrb.position.set(0, 0.086, 0.185);
  sunOrb.castShadow = true;
  scarabGrp.add(sunOrb);

  // ---- MINI TURQUOISE LOTUS OFFERING BOWL ----
  const bowlGrp = new THREE.Group();
  bowlGrp.position.set(-0.20, 0.18, 0.18);
  group.add(bowlGrp);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.062, 0.068, 20), turquoiseMat);
  bowl.position.y = 0.034;
  bowl.castShadow = true;
  bowlGrp.add(bowl);

  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.008, 8, 24), goldMat);
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = 0.068;
  bowlGrp.add(bowlRim);

  const petalMat = makeMat(0xf8b6c8, { roughness: 0.48 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), petalMat);
    p.scale.set(0.65, 0.35, 1.45);
    p.position.set(Math.cos(a) * 0.042, 0.075, Math.sin(a) * 0.042);
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = -0.35;
    bowlGrp.add(p);
  }
  const lotusCore = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), goldMat);
  lotusCore.position.y = 0.082;
  bowlGrp.add(lotusCore);

  const update = (t) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    goldMat.emissiveIntensity = 0.12 + pulse * 0.14;
    sunOrbMat.emissiveIntensity = 0.38 + pulse * 0.32;
    sunOrb.position.y = 0.086 + Math.sin(t * 2.4) * 0.008;
  };

  return { root, update };
}

// ==================== 3. AMERICAN — RETRO 1950s DINER JUKEBOX & DONUT ====================

export function buildUsaJukeboxDecor(scale = 1.0) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6edf4,
    roughness: 0.16,
    metalness: 0.90,
  });
  const cherryMat = new THREE.MeshPhysicalMaterial({
    color: 0xd42c34,
    roughness: 0.20,
    metalness: 0.08,
    clearcoat: 0.92,
    clearcoatRoughness: 0.10,
  });
  const warmWoodMat = makeMat(0x8a4822, { roughness: 0.42 });
  const darkRecessMat = makeMat(0x2a1814, { roughness: 0.72 });
  const burgundyFabricMat = makeMat(0x7c1d28, { roughness: 0.88 });

  // Classic 1950s checkerboard diner coaster base flush on y = 0
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.50, 0.52, 0.046, 36),
    [chromeMat, makeMat(0xffffff, { map: getDinerCheckerTexture(), roughness: 0.38 }), chromeMat]
  );
  baseDisc.position.y = 0.023;
  baseDisc.castShadow = true;
  baseDisc.receiveShadow = true;
  group.add(baseDisc);

  // ---- CHUNKY TABLETOP WURLITZER JUKEBOX ----
  const jukeGrp = new THREE.Group();
  jukeGrp.position.set(-0.10, 0.046, -0.05);
  jukeGrp.rotation.y = 0.18;
  group.add(jukeGrp);

  // Rounded-arch extruded main cabinet body
  const archW = 0.25;
  const straightH = 0.56;
  const cabShape = new THREE.Shape();
  cabShape.moveTo(-archW, 0);
  cabShape.lineTo(archW, 0);
  cabShape.lineTo(archW, straightH);
  cabShape.absarc(0, straightH, archW, 0, Math.PI, false);
  cabShape.lineTo(-archW, 0);

  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 0.30,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 5,
    curveSegments: 24,
  });
  cabGeo.translate(0, 0, -0.15);
  const cabMesh = new THREE.Mesh(cabGeo, cherryMat);
  cabMesh.castShadow = true;
  cabMesh.receiveShadow = true;
  jukeGrp.add(cabMesh);

  // Warm walnut front trim surround
  const innerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.04), warmWoodMat);
  innerPanel.position.set(0, 0.30, 0.16);
  jukeGrp.add(innerPanel);

  // Glowing Pastel Neon Arch Tube (segmented for warm rainbow cycling!)
  const neonSegMats = [];
  const neonColors = [0xffa94d, 0xff6b8b, 0x64dfdf, 0xffe066, 0xff8fab];
  const segCount = 5;
  for (let i = 0; i < segCount; i++) {
    const a0 = Math.PI - (i / segCount) * Math.PI;
    const a1 = Math.PI - ((i + 1) / segCount) * Math.PI;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const a = THREE.MathUtils.lerp(a0, a1, k / 6);
      pts.push(new THREE.Vector3(Math.cos(a) * 0.245, straightH + Math.sin(a) * 0.245, 0.175));
    }
    const nMat = new THREE.MeshStandardMaterial({
      color: neonColors[i],
      emissive: new THREE.Color(neonColors[i]),
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.026, 10, false), nMat);
    jukeGrp.add(tube);
    neonSegMats.push(nMat);
  }

  // Twin vertical glowing side pilasters + chrome caps
  [-0.225, 0.225].forEach((sx, idx) => {
    const pilMat = new THREE.MeshStandardMaterial({
      color: idx === 0 ? 0xffc062 : 0x72e6d8,
      emissive: new THREE.Color(idx === 0 ? 0xff9b38 : 0x45d6c8),
      emissiveIntensity: 0.72,
      roughness: 0.22,
    });
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.50, 12), pilMat);
    pil.position.set(sx, 0.30, 0.175);
    jukeGrp.add(pil);
    neonSegMats.push(pilMat);

    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12), chromeMat);
    capTop.position.set(sx, 0.56, 0.175);
    jukeGrp.add(capTop);
    const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.045, 12), chromeMat);
    capBot.position.set(sx, 0.04, 0.175);
    jukeGrp.add(capBot);
  });

  // Upper illuminated record-player showcase window
  const stageBack = new THREE.Mesh(
    new THREE.CircleGeometry(0.175, 28, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0xffe4aa,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.52,
      roughness: 0.4,
    })
  );
  stageBack.position.set(0, 0.56, 0.172);
  jukeGrp.add(stageBack);

  // Spinning miniature Vinyl Record inside window!
  const vinylPivot = new THREE.Group();
  vinylPivot.position.set(0, 0.64, 0.184);
  jukeGrp.add(vinylPivot);

  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.088, 0.012, 24),
    makeMat(0x1b1c22, { roughness: 0.22, metalness: 0.24 })
  );
  vinylDisc.rotation.x = Math.PI / 2;
  vinylPivot.add(vinylDisc);

  const vinylLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.034, 0.014, 18),
    makeMat(0xf0524f, { roughness: 0.42 })
  );
  vinylLabel.rotation.x = Math.PI / 2;
  vinylPivot.add(vinylLabel);

  // Tiny white sheen notch on vinyl so rotation is super crisp & readable!
  const vinylHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.008, 0.015),
    makeMat(0x4b4e5c, { roughness: 0.3 })
  );
  vinylHighlight.position.set(0.048, 0.016, 0);
  vinylPivot.add(vinylHighlight);

  // Chrome center bar & selector buttons
  const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.05), chromeMat);
  midBar.position.set(0, 0.535, 0.182);
  jukeGrp.add(midBar);

  for (let b = -3; b <= 3; b++) {
    const btn = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.024, 0.022),
      makeMat(b % 2 === 0 ? 0xf8e5a0 : 0xff6b6b, { roughness: 0.32 })
    );
    btn.position.set(b * 0.046, 0.465, 0.186);
    jukeGrp.add(btn);
  }

  // Lower Chrome Speaker Grille over burgundy cloth
  const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.02), burgundyFabricMat);
  grilleBg.position.set(0, 0.24, 0.176);
  jukeGrp.add(grilleBg);

  for (let r = -3; r <= 3; r++) {
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), chromeMat);
    rib.position.set(r * 0.044, 0.24, 0.19);
    jukeGrp.add(rib);
  }

  // Chrome base bumper
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.35), chromeMat);
  bumper.position.set(0, 0.028, 0.01);
  jukeGrp.add(bumper);

  // ---- SIDE DINER PLATE & PINK-FROSTED SPRINKLE DONUT ----
  const plateGrp = new THREE.Group();
  plateGrp.position.set(0.28, 0.046, 0.20);
  group.add(plateGrp);

  const plateMat = new THREE.MeshPhysicalMaterial({ color: 0xfdf8ee, roughness: 0.18, clearcoat: 0.85 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.135, 0.028, 28), plateMat);
  plate.position.y = 0.014;
  plate.castShadow = true;
  plate.receiveShadow = true;
  plateGrp.add(plate);

  const plateStripe = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.006, 8, 28), makeMat(0x2fb3a7, { roughness: 0.3 }));
  plateStripe.rotation.x = Math.PI / 2;
  plateStripe.position.y = 0.028;
  plateGrp.add(plateStripe);

  // Golden fried donut base
  const donutDough = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.044, 16, 28),
    makeMat(0xdc9343, { roughness: 0.62 })
  );
  donutDough.rotation.x = Math.PI / 2;
  donutDough.position.y = 0.068;
  donutDough.castShadow = true;
  plateGrp.add(donutDough);

  // Glossy strawberry pink frosting cap
  const icingMat = new THREE.MeshPhysicalMaterial({
    color: 0xff7da6,
    roughness: 0.16,
    clearcoat: 0.92,
    clearcoatRoughness: 0.10,
  });
  const icing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.039, 14, 28), icingMat);
  icing.rotation.x = Math.PI / 2;
  icing.scale.set(1.03, 1.03, 0.72);
  icing.position.y = 0.084;
  plateGrp.add(icing);

  // 16 colorful pastel sprinkles scattered cleanly over the pink icing
  const sprinkleCols = [0xffe066, 0x66d9e8, 0xffffff, 0x8ce99a, 0xff922b];
  const sprRand = makeRng(1955);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + (sprRand() - 0.5) * 0.2;
    const rr = 0.066 + sprRand() * 0.042;
    const spr = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0055, 0.016, 4, 6),
      makeMat(sprinkleCols[i % sprinkleCols.length], { roughness: 0.35 })
    );
    spr.position.set(Math.cos(a) * rr, 0.108 + (sprRand() - 0.5) * 0.006, Math.sin(a) * rr);
    spr.rotation.set(Math.PI / 2 + (sprRand() - 0.5) * 0.4, sprRand() * Math.PI, sprRand() * Math.PI);
    plateGrp.add(spr);
  }

  const update = (t) => {
    vinylPivot.rotation.z = -t * 1.8;
    // Soft pastel neon wave along the arch
    for (let i = 0; i < neonSegMats.length; i++) {
      const wave = 0.5 + 0.5 * Math.sin(t * 2.8 - i * 0.75);
      neonSegMats[i].emissiveIntensity = 0.55 + wave * 0.55;
    }
  };

  return { root, update };
}

// ==================== 4. MEXICAN — TALAVERA PAINTED CACTUS PLANTER ====================

export function buildMexicoCactusDecor(scale = 1.0) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const potMat = new THREE.MeshPhysicalMaterial({
    map: getTalaveraPotTexture(),
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const cobaltMat = new THREE.MeshPhysicalMaterial({ color: 0x1b479e, roughness: 0.24, clearcoat: 0.85 });
  const soilMat = makeMat(0x8e5635, { roughness: 0.94 });
  const cactusMat = makeMat(0x4b9454, { roughness: 0.62 });
  const cactusLightMat = makeMat(0x5da863, { roughness: 0.58 });
  const spineMat = makeMat(0xf5e3b0, { roughness: 0.5 });

  // Chunky glazed Puebla Talavera ceramic planter flush on y = 0
  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.26, 0.04),
    new THREE.Vector2(0.35, 0.19),
    new THREE.Vector2(0.36, 0.30),
    new THREE.Vector2(0.33, 0.38),
    new THREE.Vector2(0.36, 0.42),
    new THREE.Vector2(0.33, 0.445),
    new THREE.Vector2(0.29, 0.43),
    new THREE.Vector2(0.28, 0.36),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 36), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // Rolled cobalt rim accent
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.018, 10, 36), cobaltMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.432;
  group.add(rim);

  // Terra-cotta soil mound & smooth desert pebbles
  const soil = new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), soilMat);
  soil.scale.set(1, 0.22, 1);
  soil.position.y = 0.375;
  soil.receiveShadow = true;
  group.add(soil);

  const pebCols = [0xd6a87c, 0xc97b54, 0xe8cfb0, 0xa86f4c];
  const pebRand = makeRng(2026);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + pebRand() * 0.35;
    const rr = 0.16 + pebRand() * 0.095;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028 + pebRand() * 0.014, 10, 8), makeMat(pebCols[i % pebCols.length], { roughness: 0.78 }));
    p.scale.set(1.25, 0.65, 1.0);
    p.position.set(Math.cos(a) * rr, 0.415, Math.sin(a) * rr);
    group.add(p);
  }

  // ---- CHUBBY RIBBED SAGUARO CACTUS ----
  const cactusPivot = new THREE.Group();
  cactusPivot.position.set(0, 0.40, 0);
  group.add(cactusPivot);

  // Build fluted 10-ribbed cactus trunk geometry
  const trunkGeo = new THREE.CapsuleGeometry(0.145, 0.46, 12, 30);
  const tPos = trunkGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const y = tPos.getY(i);
    const z = tPos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.01) {
      const a = Math.atan2(z, x);
      const rib = 1 + 0.11 * Math.cos(a * 10);
      tPos.setX(i, x * rib);
      tPos.setZ(i, z * rib);
    }
    tPos.setY(i, y + 0.35);
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, cactusMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  cactusPivot.add(trunk);

  // Tiny pale-gold spine nubs along ribs
  for (let row = 0; row < 4; row++) {
    const yy = 0.14 + row * 0.14;
    for (let k = 0; k < 10; k += 2) {
      const a = (k / 10) * Math.PI * 2;
      const nub = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), spineMat);
      nub.position.set(Math.cos(a) * 0.162, yy, Math.sin(a) * 0.162);
      cactusPivot.add(nub);
    }
  }

  // Two cute asymmetrical upturned Saguaro arms!
  const makeCactusArm = (side, startY, reachX, tipY, zOff) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.11, startY, zOff),
      new THREE.Vector3(side * reachX, startY + 0.02, zOff),
      new THREE.Vector3(side * (reachX + 0.02), tipY, zOff),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.078, 12, false), cactusLightMat);
    armTube.castShadow = true;
    cactusPivot.add(armTube);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 10), cactusLightMat);
    cap.position.set(side * (reachX + 0.02), tipY, zOff);
    cap.castShadow = true;
    cactusPivot.add(cap);
    return new THREE.Vector3(side * (reachX + 0.02), tipY + 0.072, zOff);
  };

  const leftTip = makeCactusArm(-1, 0.25, 0.25, 0.50, 0.02);
  const rightTip = makeCactusArm(1, 0.32, 0.23, 0.56, -0.02);

  // Mini baby barrel cactus beside the main trunk
  const baby = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), cactusLightMat);
  baby.position.set(0.09, 0.075, 0.14);
  baby.castShadow = true;
  cactusPivot.add(baby);

  // Vibrant layered desert blossoms!
  const flowers = [];
  const makeCactusFlower = (pos, colorHex, sc = 1.0) => {
    const fGrp = new THREE.Group();
    fGrp.position.copy(pos);
    fGrp.scale.setScalar(sc);
    const pMat = makeMat(colorHex, { roughness: 0.42 });
    const coreMat = makeMat(0xffd43b, { roughness: 0.36 });
    for (let layer = 0; layer < 2; layer++) {
      const count = layer === 0 ? 7 : 5;
      const rad = layer === 0 ? 0.052 : 0.032;
      const yOff = layer === 0 ? 0.015 : 0.032;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + layer * 0.4;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), pMat);
        p.scale.set(0.72, 0.34, 1.38);
        p.position.set(Math.cos(a) * rad, yOff, Math.sin(a) * rad);
        p.rotation.y = -a + Math.PI / 2;
        p.rotation.x = layer === 0 ? -0.35 : -0.68;
        fGrp.add(p);
      }
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), coreMat);
    core.position.y = 0.034;
    fGrp.add(core);
    cactusPivot.add(fGrp);
    flowers.push(fGrp);
  };

  makeCactusFlower(new THREE.Vector3(0.02, 0.72, 0.02), 0xff4d6d, 1.18);
  makeCactusFlower(new THREE.Vector3(-0.07, 0.69, 0.07), 0xff9f1c, 0.86);
  makeCactusFlower(leftTip, 0xffd166, 0.82);
  makeCactusFlower(rightTip, 0xff5c8a, 0.78);

  const update = (t) => {
    cactusPivot.rotation.z = Math.sin(t * 1.45) * 0.024;
    cactusPivot.rotation.x = Math.cos(t * 1.15) * 0.016;
    for (let i = 0; i < flowers.length; i++) {
      flowers[i].rotation.y = Math.sin(t * 1.6 + i * 1.3) * 0.08;
    }
  };

  return { root, update };
}

// ==================== 5. EUROPEAN (PARISIAN) — CAFÉ PATISSERIE & CROISSANT STAND ====================

export function buildEuropePatisserieDecor(scale = 1.0) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6be63,
    roughness: 0.24,
    metalness: 0.84,
  });
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdf9f2,
    roughness: 0.14,
    clearcoat: 0.92,
    clearcoatRoughness: 0.10,
  });
  const croissantMat = new THREE.MeshPhysicalMaterial({
    map: getCroissantTexture(),
    roughness: 0.36,
    clearcoat: 0.42,
  });

  // ---- TWO-TIER PARISIAN CAKE STAND ----
  const standGrp = new THREE.Group();
  standGrp.position.set(-0.06, 0, -0.04);
  group.add(standGrp);

  // Turned brass pedestal foot flush on y = 0
  const footPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.16, 0.032),
    new THREE.Vector2(0.08, 0.065),
    new THREE.Vector2(0.045, 0.13),
    new THREE.Vector2(0.068, 0.16),
    new THREE.Vector2(0.035, 0.18),
  ];
  const foot = new THREE.Mesh(new THREE.LatheGeometry(footPts, 28), brassMat);
  foot.castShadow = true;
  foot.receiveShadow = true;
  standGrp.add(foot);

  // Helper for scalloped porcelain tier plate with gold rim
  const makeTierPlate = (radius, y) => {
    const pGeo = new THREE.CylinderGeometry(radius, radius * 0.84, 0.028, 48);
    const pPos = pGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const z = pPos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > radius * 0.72) {
        const a = Math.atan2(z, x);
        const sc = 1 + 0.026 * Math.cos(a * 16);
        pPos.setX(i, x * sc);
        pPos.setZ(i, z * sc);
      }
    }
    pGeo.computeVertexNormals();
    const plate = new THREE.Mesh(pGeo, porcelainMat);
    plate.position.y = y;
    plate.castShadow = true;
    plate.receiveShadow = true;
    standGrp.add(plate);

    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.99, 0.007, 8, 44), brassMat);
    goldRim.rotation.x = Math.PI / 2;
    goldRim.position.y = y + 0.012;
    standGrp.add(goldRim);
  };

  makeTierPlate(0.39, 0.19);
  makeTierPlate(0.27, 0.56);

  // Central fluted brass post & top ring handle finial
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.58, 16), brassMat);
  rod.position.y = 0.48;
  rod.castShadow = true;
  standGrp.add(rod);

  const ringFinial = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.013, 12, 24), brassMat);
  ringFinial.position.y = 0.81;
  ringFinial.castShadow = true;
  standGrp.add(ringFinial);

  // Sculpted French Butter Croissant helper
  const makeCroissant = (pos, rotY, sc = 1.0) => {
    const cGrp = new THREE.Group();
    cGrp.position.copy(pos);
    cGrp.rotation.y = rotY;
    cGrp.scale.setScalar(sc);
    const segs = [
      { ang: -0.95, r: 0.026, sx: 1.0, sy: 0.88 },
      { ang: -0.52, r: 0.044, sx: 1.12, sy: 0.96 },
      { ang: 0.0, r: 0.056, sx: 1.22, sy: 1.02 },
      { ang: 0.52, r: 0.044, sx: 1.12, sy: 0.96 },
      { ang: 0.95, r: 0.026, sx: 1.0, sy: 0.88 },
    ];
    for (const s of segs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(s.r, 14, 12), croissantMat);
      puff.scale.set(s.sx, s.sy, 0.95);
      puff.position.set(Math.sin(s.ang) * 0.105, s.r * 0.72, Math.cos(s.ang) * 0.068 - 0.045);
      puff.rotation.y = -s.ang;
      puff.castShadow = true;
      cGrp.add(puff);
    }
    standGrp.add(cGrp);
  };

  // Sculpted Pastel Macaron helper
  const makeMacaron = (pos, shellHex, creamHex, tiltZ = 0) => {
    const mGrp = new THREE.Group();
    mGrp.position.copy(pos);
    mGrp.rotation.z = tiltZ;
    const sMat = makeMat(shellHex, { roughness: 0.36 });
    const cMat = makeMat(creamHex, { roughness: 0.45 });

    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 10), sMat);
    bot.scale.set(1, 0.42, 1);
    bot.position.y = 0.022;
    bot.castShadow = true;
    mGrp.add(bot);

    const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.022, 18), cMat);
    filling.position.y = 0.042;
    mGrp.add(filling);

    const top = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 10), sMat);
    top.scale.set(1, 0.42, 1);
    top.position.y = 0.062;
    top.castShadow = true;
    mGrp.add(top);

    standGrp.add(mGrp);
  };

  // Lower tier pastries: 2 golden croissants + 3 pastel macarons!
  makeCroissant(new THREE.Vector3(-0.17, 0.205, 0.13), 0.55, 1.04);
  makeCroissant(new THREE.Vector3(0.16, 0.205, -0.14), -2.4, 0.96);
  makeMacaron(new THREE.Vector3(0.18, 0.205, 0.14), 0xf8a5c2, 0xfff3f6, 0.04); // Rose
  makeMacaron(new THREE.Vector3(0.23, 0.205, 0.04), 0xa8d89a, 0xf2fce8, -0.05); // Pistachio
  makeMacaron(new THREE.Vector3(0.18, 0.278, 0.11), 0xffe07d, 0xfff8dc, 0.16); // Lemon stacked

  // Upper tier pastries: berry tartlet + baby croissant + mini lavender macaron!
  makeCroissant(new THREE.Vector3(-0.11, 0.575, 0.05), 0.72, 0.78);
  makeMacaron(new THREE.Vector3(0.09, 0.575, -0.11), 0xc8a8f0, 0xf7f0ff, 0.05);

  // French Berry Tartlet
  const tartGrp = new THREE.Group();
  tartGrp.position.set(0.11, 0.575, 0.08);
  standGrp.add(tartGrp);
  const crust = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.066, 0.042, 16), makeMat(0xd49042, { roughness: 0.62 }));
  crust.position.y = 0.021;
  crust.castShadow = true;
  tartGrp.add(crust);
  const custard = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.012, 16), makeMat(0xfff1c4, { roughness: 0.4 }));
  custard.position.y = 0.042;
  tartGrp.add(custard);
  const berryRed = new THREE.MeshPhysicalMaterial({ color: 0xd92644, roughness: 0.18, clearcoat: 0.9 });
  const berryBlue = new THREE.MeshPhysicalMaterial({ color: 0x354b8c, roughness: 0.22, clearcoat: 0.85 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), i % 2 === 0 ? berryRed : berryBlue);
    b.position.set(Math.cos(a) * 0.036, 0.060, Math.sin(a) * 0.036);
    tartGrp.add(b);
  }
  const topBerry = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), berryRed);
  topBerry.position.set(0, 0.074, 0);
  tartGrp.add(topBerry);

  // ---- SIDE PARISIAN ESPRESSO CUP & GOLD SAUCER ----
  const espGrp = new THREE.Group();
  espGrp.position.set(0.36, 0, 0.26);
  group.add(espGrp);

  const espSaucer = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.095, 0.022, 24), porcelainMat);
  espSaucer.position.y = 0.011;
  espSaucer.castShadow = true;
  espSaucer.receiveShadow = true;
  espGrp.add(espSaucer);

  const espRim = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.005, 8, 24), brassMat);
  espRim.rotation.x = Math.PI / 2;
  espRim.position.y = 0.022;
  espGrp.add(espRim);

  const espCup = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.062, 0.125, 22), porcelainMat);
  espCup.position.y = 0.084;
  espCup.castShadow = true;
  espGrp.add(espCup);

  const espCupRim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.005, 8, 22), brassMat);
  espCupRim.rotation.x = Math.PI / 2;
  espCupRim.position.y = 0.146;
  espGrp.add(espCupRim);

  const espHandle = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.010, 8, 16, Math.PI * 1.45), brassMat);
  espHandle.position.set(0.086, 0.09, 0);
  espHandle.rotation.z = -Math.PI / 2;
  espGrp.add(espHandle);

  const crema = new THREE.Mesh(
    new THREE.CircleGeometry(0.078, 20),
    new THREE.MeshPhysicalMaterial({ color: 0x6b3b1e, roughness: 0.14, clearcoat: 0.9 })
  );
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = 0.132;
  espGrp.add(crema);

  const espSteam = createSteamWisp(0.26, 0.016, 0.062, 1.1, 0.34);
  espSteam.group.position.set(0, 0.145, 0);
  espGrp.add(espSteam.group);

  const update = (t) => {
    espSteam.update(t);
  };

  return { root, update };
}
