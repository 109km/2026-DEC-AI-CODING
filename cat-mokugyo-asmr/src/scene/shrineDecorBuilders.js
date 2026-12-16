import * as THREE from 'three';

const decorTexCache = new Map();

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

// ==================== PROCEDURAL CRAFT TEXTURES ====================

function getBronzeKoroTextures() {
  if (decorTexCache.has('bronze_koro')) return decorTexCache.get('bronze_koro');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = W;
  bc.height = H;
  const bctx = bc.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);

  const rand = makeRng(401);
  // Verdigris antique patina gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#628371');
  g.addColorStop(0.45, '#4b6859');
  g.addColorStop(0.82, '#34473d');
  g.addColorStop(1.0, '#27362f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Organic verdigris & warm bronze patina mottling
  for (let i = 0; i < 48; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 18 + rand() * 44;
    const mg = ctx.createRadialGradient(x, y, 2, x, y, r);
    mg.addColorStop(0, i % 3 === 0 ? 'rgba(130, 178, 152, 0.22)' : i % 3 === 1 ? 'rgba(138, 108, 62, 0.18)' : 'rgba(26, 38, 32, 0.22)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);
  }

  // Embossed brushed-gold xiangyun cloud-scroll relief band around cauldron belly!
  const bandY = H * 0.56;
  const drawBandLines = (c2d, col, lw) => {
    c2d.strokeStyle = col;
    c2d.lineWidth = lw;
    c2d.beginPath();
    c2d.moveTo(0, bandY - 26);
    c2d.lineTo(W, bandY - 26);
    c2d.moveTo(0, bandY + 26);
    c2d.lineTo(W, bandY + 26);
    c2d.stroke();
  };
  drawBandLines(ctx, 'rgba(30, 38, 32, 0.65)', 5);
  drawBandLines(ctx, '#dfbb62', 2.4);
  drawBandLines(bctx, '#d8d8d8', 4);

  const drawScroll = (c2d, col, lw) => {
    c2d.strokeStyle = col;
    c2d.lineWidth = lw;
    c2d.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const cx = (i + 0.5) * (W / 8);
      c2d.beginPath();
      c2d.moveTo(cx - 26, bandY + 6);
      c2d.bezierCurveTo(cx - 18, bandY - 18, cx - 2, bandY - 18, cx, bandY);
      c2d.bezierCurveTo(cx + 2, bandY + 18, cx + 18, bandY + 18, cx + 26, bandY - 6);
      c2d.stroke();

      c2d.beginPath();
      c2d.arc(cx - 12, bandY - 4, 6.5, 0, Math.PI * 1.55);
      c2d.stroke();
      c2d.beginPath();
      c2d.arc(cx + 12, bandY + 4, 6.5, Math.PI, Math.PI * 2.55);
      c2d.stroke();
    }
  };
  drawScroll(ctx, 'rgba(36, 28, 12, 0.58)', 6.2);
  drawScroll(ctx, '#e8c468', 3.4);
  drawScroll(bctx, '#e8e8e8', 5.0);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  const pair = { map, bumpMap };
  decorTexCache.set('bronze_koro', pair);
  return pair;
}

export function getChochinPaperTexture() {
  if (decorTexCache.has('chochin_paper')) return decorTexCache.get('chochin_paper');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#ffd89a');
  g.addColorStop(0.25, '#fff0cc');
  g.addColorStop(0.55, '#fff6dc');
  g.addColorStop(0.85, '#ffe0a8');
  g.addColorStop(1.0, '#f4c47a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm inner candle-glow center bloom
  const glow = ctx.createRadialGradient(W * 0.25, H * 0.52, 8, W * 0.25, H * 0.52, 130);
  glow.addColorStop(0, 'rgba(255, 252, 232, 0.65)');
  glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Fine horizontal bamboo lantern paper ribs
  for (let y = 14; y < H; y += 16) {
    ctx.fillStyle = 'rgba(138, 86, 38, 0.26)';
    ctx.fillRect(0, y, W, 2.2);
    ctx.fillStyle = 'rgba(255, 250, 232, 0.25)';
    ctx.fillRect(0, y + 2.2, W, 1.4);
  }

  // Minimalist Vermilion Lucky Crescent Moon & Cute Cat-Paw Crest on BOTH front (+Z u=0.25) and back (-Z u=0.75)!
  for (const cx of [W * 0.25, W * 0.75]) {
    ctx.save();
    ctx.translate(cx, H * 0.50);

    // Vermilion crescent moon upper-left
    ctx.save();
    const mc = document.createElement('canvas');
    mc.width = 64;
    mc.height = 64;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = '#cf4834';
    mctx.beginPath();
    mctx.arc(32, 32, 19, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(39, 27, 15, 0, Math.PI * 2);
    mctx.fill();
    ctx.globalAlpha = 0.88;
    ctx.drawImage(mc, -48, -46);
    ctx.restore();

    // Cute minimalist vermilion cat paw lower-right
    ctx.fillStyle = 'rgba(207, 72, 52, 0.84)';
    // Main metacarpal pad
    ctx.beginPath();
    ctx.ellipse(14, 14, 15, 11.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    // 4 cute little toe beans
    [
      [-3, -2, 5.2, 6.8, -0.35],
      [7, -9, 5.4, 7.2, -0.10],
      [20, -9, 5.4, 7.2, 0.14],
      [30, -1, 5.2, 6.8, 0.36],
    ].forEach(([tx, ty, rx, ry, rot]) => {
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  decorTexCache.set('chochin_paper', tex);
  return tex;
}

function getRakuBowlTexture() {
  if (decorTexCache.has('raku_bowl')) return decorTexCache.get('raku_bowl');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const rand = makeRng(502);

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#445848');
  g.addColorStop(0.45, '#35443c');
  g.addColorStop(0.85, '#2b3230');
  g.addColorStop(1.0, '#3a2c24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Hand-thrown horizontal pottery wheel rings & dark celadon glaze clouds
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * H;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(104, 134, 110, 0.16)' : 'rgba(20, 26, 24, 0.22)';
    ctx.lineWidth = 2 + rand() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y + (rand() - 0.5) * 6);
    ctx.stroke();
  }
  for (let i = 0; i < 20; i++) {
    const mx = rand() * W;
    const my = rand() * H;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 42 + rand() * 48);
    mg.addColorStop(0, i % 2 === 0 ? 'rgba(92, 128, 108, 0.22)' : 'rgba(116, 78, 96, 0.14)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);
  }

  // Shimmering Gold Kintsugi crack vein down the front of the Raku bowl!
  const drawCrack = (pts, col, lw) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  };
  const mainCrack = [[138, 0], [150, 56], [166, 104], [156, 168], [168, 224]];
  const branchCrack = [[166, 104], [192, 84], [212, 58]];
  for (const crack of [mainCrack, branchCrack]) {
    drawCrack(crack, 'rgba(96, 62, 18, 0.6)', 8);
    drawCrack(crack, '#f0c65c', 4.2);
    drawCrack(crack, '#fff3bf', 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  decorTexCache.set('raku_bowl', tex);
  return tex;
}

function getMatchaFoamTexture() {
  if (decorTexCache.has('matcha_foam')) return decorTexCache.get('matcha_foam');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const rand = makeRng(509);

  // Vivid frothy jade-green whisked matcha base
  const g = ctx.createRadialGradient(S * 0.46, S * 0.46, 12, S * 0.5, S * 0.5, S * 0.5);
  g.addColorStop(0.0, '#9bd06c');
  g.addColorStop(0.65, '#76b04b');
  g.addColorStop(1.0, '#4f8231');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Micro-foam bubbles around outer rim
  for (let i = 0; i < 220; i++) {
    const a = rand() * Math.PI * 2;
    const r = 38 + rand() * 84;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(222, 248, 184, 0.24)' : 'rgba(64, 108, 38, 0.18)';
    ctx.beginPath();
    ctx.arc(S * 0.5 + Math.cos(a) * r, S * 0.5 + Math.sin(a) * r, 1.5 + rand() * 3.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Adorable creamy white foam Cat-Paw Latte Art centered on the matcha!
  ctx.save();
  ctx.translate(S * 0.5, S * 0.54);
  ctx.shadowColor = 'rgba(255, 255, 242, 0.55)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#fbf9ee';
  // Main pad
  ctx.beginPath();
  ctx.ellipse(0, 12, 26, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  // 4 cute toe beans
  [
    [-31, -12, 9.5, 12.5, -0.35],
    [-11, -24, 10, 13.5, -0.10],
    [11, -24, 10, 13.5, 0.10],
    [31, -12, 9.5, 12.5, 0.35],
  ].forEach(([tx, ty, rx, ry, rot]) => {
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  decorTexCache.set('matcha_foam', tex);
  return tex;
}

function getGraniteTexture() {
  if (decorTexCache.has('granite_stone')) return decorTexCache.get('granite_stone');
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const rand = makeRng(88);

  ctx.fillStyle = '#8b9296';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 45; i++) {
    const mx = rand() * S;
    const my = rand() * S;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 40 + rand() * 65);
    mg.addColorStop(0, i % 2 === 0 ? 'rgba(182, 188, 192, 0.24)' : 'rgba(72, 78, 82, 0.24)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, S, S);
  }
  for (let i = 0; i < 3200; i++) {
    const v = rand() > 0.45 ? 105 + Math.floor(rand() * 35) : 165 + Math.floor(rand() * 35);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 3})`;
    ctx.fillRect(rand() * S, rand() * S, 2.2, 2.2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  decorTexCache.set('granite_stone', tex);
  return tex;
}

// ==================== 1. BRONZE TEMPLE KORO INCENSE BURNER ====================

export function buildIncenseBurnerDecor(scale = 1.48) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const rosewoodMat = makeMat(0x522618, { roughness: 0.36, metalness: 0.08 });
  const darkRosewoodMat = makeMat(0x3a180e, { roughness: 0.44, metalness: 0.06 });
  const { map: koroMap, bumpMap: koroBump } = getBronzeKoroTextures();
  const bronzeMat = new THREE.MeshStandardMaterial({
    map: koroMap,
    bumpMap: koroBump,
    bumpScale: 0.015,
    roughness: 0.42,
    metalness: 0.56,
  });
  const patinaDarkMat = makeMat(0x3b5246, { roughness: 0.48, metalness: 0.52 });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6be5c,
    roughness: 0.26,
    metalness: 0.82,
    clearcoat: 0.35,
  });

  // 1. Scalloped Carved Dark Rosewood Display Stand resting cleanly on y = 0!
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.065, 32), rosewoodMat);
  standBase.position.y = 0.062;
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  group.add(standBase);

  const standRim = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.022, 10, 36), rosewoodMat);
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = 0.092;
  group.add(standRim);

  // 10 scalloped carved lotus-edge lobes + 5 carved claw feet around the rosewood stand
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), rosewoodMat);
    lobe.scale.set(1.15, 0.48, 0.95);
    lobe.position.set(Math.cos(a) * 0.31, 0.048, Math.sin(a) * 0.31);
    lobe.castShadow = true;
    group.add(lobe);
    if (i % 2 === 0) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.020, 0.042, 8), darkRosewoodMat);
      foot.position.set(Math.cos(a) * 0.30, 0.021, Math.sin(a) * 0.30);
      group.add(foot);
    }
  }

  // 2. Sculpted Patina Bronze Tripod Cauldron (Kōro)
  const potPts = [
    new THREE.Vector2(0.0, 0.19),
    new THREE.Vector2(0.16, 0.20),
    new THREE.Vector2(0.285, 0.27),
    new THREE.Vector2(0.305, 0.365),
    new THREE.Vector2(0.255, 0.445),
    new THREE.Vector2(0.285, 0.485),
    new THREE.Vector2(0.245, 0.492),
    new THREE.Vector2(0.225, 0.43),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 36), bronzeMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // 3 graceful curved bronze tripod feet seated cleanly onto the rosewood stand
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.19, 0.22, Math.sin(a) * 0.19),
      new THREE.Vector3(Math.cos(a) * 0.21, 0.15, Math.sin(a) * 0.21),
      new THREE.Vector3(Math.cos(a) * 0.175, 0.095, Math.sin(a) * 0.175),
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 12, 0.036, 10, false), patinaDarkMat);
    leg.castShadow = true;
    group.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), patinaDarkMat);
    paw.scale.set(1.1, 0.65, 1.1);
    paw.position.set(Math.cos(a) * 0.175, 0.098, Math.sin(a) * 0.175);
    group.add(paw);
  }

  // Twin Sculpted Curled Ruyi-Scroll Bronze Side Handles!
  for (const side of [-1, 1]) {
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.27, 0.31, 0),
      new THREE.Vector3(side * 0.38, 0.35, 0),
      new THREE.Vector3(side * 0.40, 0.46, 0),
      new THREE.Vector3(side * 0.36, 0.54, 0),
      new THREE.Vector3(side * 0.31, 0.52, 0),
    ]);
    const hMesh = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 22, 0.024, 10, false), patinaDarkMat);
    hMesh.castShadow = true;
    group.add(hMesh);

    const hCurl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), goldMat);
    hCurl.position.set(side * 0.31, 0.52, 0);
    group.add(hCurl);
    const hAnchor = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), goldMat);
    hAnchor.position.set(side * 0.34, 0.28, 0);
    group.add(hAnchor);
  }

  // Soft mounded pale temple ash bed
  const ash = new THREE.Mesh(new THREE.SphereGeometry(0.232, 22, 14), makeMat(0xdbd3c5, { roughness: 0.96 }));
  ash.scale.set(1.0, 0.16, 1.0);
  ash.position.y = 0.445;
  group.add(ash);

  // 3. Cute Tiny Brushed-Gold Sleeping Kitten Curled Right on the Front-Right Rim!
  const miniCat = new THREE.Group();
  miniCat.position.set(0.19, 0.495, 0.175);
  miniCat.rotation.y = -0.68;

  const mcBody = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), goldMat);
  mcBody.scale.set(1.22, 0.68, 0.92);
  mcBody.position.set(0.02, 0.026, 0);
  mcBody.castShadow = true;
  const mcHead = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), goldMat);
  mcHead.scale.set(1.06, 0.92, 0.96);
  mcHead.position.set(-0.046, 0.036, 0.015);
  mcHead.castShadow = true;
  for (const es of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.032, 6), goldMat);
    ear.position.set(-0.048 + es * 0.018, 0.074, 0.015 + es * 0.014);
    ear.rotation.z = -es * 0.25;
    miniCat.add(ear);
  }
  const mcTail = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 16, Math.PI * 1.15), goldMat);
  mcTail.rotation.x = Math.PI / 2;
  mcTail.position.set(0.02, 0.018, 0.015);
  miniCat.add(mcBody, mcHead, mcTail);
  group.add(miniCat);

  // 4. Three Slender Sandalwood Incense Sticks + Pulsing Glowing Ember Tips!
  const stickMat = makeMat(0x9b643c, { roughness: 0.72 });
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff622e });
  const stickSpecs = [
    { x: -0.042, z: 0.012, rotZ: 0.13, rotX: 0.04, h: 0.34 },
    { x: 0.0, z: -0.015, rotZ: 0.0, rotX: -0.05, h: 0.37 },
    { x: 0.045, z: 0.01, rotZ: -0.14, rotX: 0.03, h: 0.35 },
  ];
  const emberTips = [];
  for (const ss of stickSpecs) {
    const pivot = new THREE.Group();
    pivot.position.set(ss.x, 0.46, ss.z);
    pivot.rotation.set(ss.rotX, 0, ss.rotZ);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.010, ss.h, 8), stickMat);
    stick.position.y = ss.h * 0.5;
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), emberMat);
    ember.position.y = ss.h;
    pivot.add(stick, ember);
    group.add(pivot);
    emberTips.push({ x: ss.x - Math.sin(ss.rotZ) * ss.h, y: 0.46 + Math.cos(ss.rotZ) * ss.h, z: ss.z });
  }

  // 5. Unified Silky Tapered Flowing Incense Smoke Ribbons (emerging cleanly from all 3 embers & merging upward!)
  const getSmokeAlphaTexture = () => {
    if (decorTexCache.has('smoke_ribbon_fade')) return decorTexCache.get('smoke_ribbon_fade');
    const W = 64;
    const H = 256;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(W, H);
    const data = img.data;
    for (let y = 0; y < H; y++) {
      // v = 0 at bottom (y = H - 1), v = 1 at top (y = 0)
      const v = 1 - y / (H - 1);
      // Smooth vertical envelope: crisp rise from ember -> lush mid-plume -> soft dissolve at top
      const vFade = Math.min(1, v / 0.12) * Math.pow(1 - v, 1.35);
      for (let x = 0; x < W; x++) {
        // Horizontal silky gaussian feather across ribbon width (zero hard strip edges!)
        const u = (x / (W - 1)) * 2 - 1; // -1..+1
        const uFade = Math.pow(Math.max(0, 1 - u * u), 1.65);
        const a = Math.round(Math.min(1, vFade * uFade * 1.15) * 255);
        const idx = (y * W + x) * 4;
        data[idx + 0] = 252;
        data[idx + 1] = 249;
        data[idx + 2] = 243;
        data[idx + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    decorTexCache.set('smoke_ribbon_fade', tex);
    return tex;
  };

  const smokeTex = getSmokeAlphaTexture();
  const smokeMat = new THREE.MeshBasicMaterial({
    map: smokeTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Build 3 dynamic tapered cross-ribbon strips emerging right from each glowing ember tip and merging into one graceful S-plume!
  const SEG_Y = 34;
  const createSmokeStrand = (tipPos, strandIdx) => {
    // 2 crossed ribbon planes per strand so it looks lush & dimensional from EVERY 360-degree camera angle!
    const geo = new THREE.BufferGeometry();
    const vertCount = (SEG_Y + 1) * 4;
    const positions = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];

    for (let i = 0; i <= SEG_Y; i++) {
      const v = i / SEG_Y;
      // Plane A (XY)
      uvs[(i * 4 + 0) * 2] = 0;
      uvs[(i * 4 + 0) * 2 + 1] = v;
      uvs[(i * 4 + 1) * 2] = 1;
      uvs[(i * 4 + 1) * 2 + 1] = v;
      // Plane B (ZY)
      uvs[(i * 4 + 2) * 2] = 0;
      uvs[(i * 4 + 2) * 2 + 1] = v;
      uvs[(i * 4 + 3) * 2] = 1;
      uvs[(i * 4 + 3) * 2 + 1] = v;

      if (i < SEG_Y) {
        const a0 = i * 4;
        const b0 = (i + 1) * 4;
        indices.push(a0, a0 + 1, b0 + 1, a0, b0 + 1, b0);
        indices.push(a0 + 2, a0 + 3, b0 + 3, a0 + 2, b0 + 3, b0 + 2);
      }
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    const mesh = new THREE.Mesh(geo, smokeMat);
    mesh.frustumCulled = false;
    group.add(mesh);

    const height = strandIdx === 1 ? 0.56 : 0.46;
    const maxW = strandIdx === 1 ? 0.036 : 0.022;
    const phaseOff = strandIdx * 0.9;

    const updateStrand = (t) => {
      const posAttr = geo.attributes.position;
      for (let i = 0; i <= SEG_Y; i++) {
        const u = i / SEG_Y;
        // Blend smoothly from individual ember tip into one graceful shared rising S-curve plume!
        const merge = Math.min(1, Math.pow(u * 2.2, 1.35));
        const waveEnv = Math.pow(u, 1.15);
        const sharedX = Math.sin(u * Math.PI * 2.8 - t * 1.9) * 0.082 * waveEnv;
        const sharedZ = Math.cos(u * Math.PI * 2.2 - t * 1.55) * 0.042 * waveEnv;
        const ownDrift = Math.sin(u * Math.PI * 3.2 - t * 2.1 + phaseOff) * 0.014 * u * (1 - merge * 0.55);

        const cx = THREE.MathUtils.lerp(tipPos.x, 0.0, merge) + sharedX + ownDrift;
        const cy = tipPos.y + u * height;
        const cz = THREE.MathUtils.lerp(tipPos.z, 0.0, merge) + sharedZ;

        // Whisper-thin at the ember tip, softly billowing in mid-plume, tapering cleanly to a fine tip at the top!
        const w = maxW * (0.14 + Math.sin(Math.pow(u, 0.78) * Math.PI) * 0.92) * (1 - u * 0.35);

        posAttr.setXYZ(i * 4 + 0, cx - w, cy, cz);
        posAttr.setXYZ(i * 4 + 1, cx + w, cy, cz);
        posAttr.setXYZ(i * 4 + 2, cx, cy, cz - w);
        posAttr.setXYZ(i * 4 + 3, cx, cy, cz + w);
      }
      posAttr.needsUpdate = true;
    };
    updateStrand(0);
    return updateStrand;
  };

  const strandUpdaters = emberTips.map((tip, idx) => createSmokeStrand(tip, idx));

  const update = (t) => {
    const glow = 0.8 + Math.sin(t * 5.2) * 0.2;
    emberMat.color.setRGB(1.0, 0.32 + 0.18 * glow, 0.12);
    for (const fn of strandUpdaters) fn(t);
  };

  return { root, update };
}

// ==================== 2. KYOTO ARCHED SHRINE WARM PAPER LANTERN ====================

export function buildWarmLanternDecor({ scale = 0.90, sharedLanternMat = null, withPointLight = false } = {}) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const cedarMat = makeMat(0x5c3622, { roughness: 0.46, metalness: 0.06 });
  const darkCedarMat = makeMat(0x3f2316, { roughness: 0.54, metalness: 0.05 });
  const vermilionMat = makeMat(0xb83526, { roughness: 0.44, metalness: 0.08 });
  const blackLacquerMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1718, roughness: 0.22, clearcoat: 0.82 });
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xecc45c, roughness: 0.28, metalness: 0.78, clearcoat: 0.35 });

  // 1. Stepped Beveled Walnut-Cedar Plinth Base with Vermilion Inlay Line (flush on y = 0!)
  const baseLower = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.075, 0.54), cedarMat);
  baseLower.position.y = 0.038;
  baseLower.castShadow = true;
  baseLower.receiveShadow = true;
  group.add(baseLower);

  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.022, 0.48), vermilionMat);
  baseTrim.position.y = 0.082;
  group.add(baseTrim);

  const baseUpper = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.048, 0.44), darkCedarMat);
  baseUpper.position.y = 0.112;
  baseUpper.castShadow = true;
  baseUpper.receiveShadow = true;
  group.add(baseUpper);

  // 2. Graceful Curved Circular Cedar Shrine Arch Frame with Inner Vermilion Accent!
  const archPts = [];
  for (let i = 0; i <= 24; i++) {
    const a = -0.34 * Math.PI + (i / 24) * (1.68 * Math.PI);
    archPts.push(new THREE.Vector3(Math.cos(a) * 0.52, 0.78 + Math.sin(a) * 0.78, 0));
  }
  const archCurve = new THREE.CatmullRomCurve3(archPts);
  const archFrame = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 44, 0.056, 12, false), cedarMat);
  archFrame.scale.set(1.0, 1.0, 1.45);
  archFrame.castShadow = true;
  group.add(archFrame);

  // Inner vermilion lacquer piping line inside the arch
  const innerArchPts = archPts.map((p) => new THREE.Vector3(p.x * 0.89, 0.78 + (p.y - 0.78) * 0.92, 0));
  const innerArch = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerArchPts), 40, 0.016, 8, false),
    vermilionMat
  );
  innerArch.scale.set(1.0, 1.0, 2.2);
  group.add(innerArch);

  // 3. Miniature Upturned Temple Pagoda Roof Eave Cap + Brushed-Gold Hōju Finial!
  const roofGrp = new THREE.Group();
  roofGrp.position.set(0, 1.58, 0);

  const eaveBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.045, 0.42), darkCedarMat);
  roofGrp.add(eaveBase);

  // Upturned curved hip roof using displaced pyramid/box mesh
  const roofGeo = new THREE.ConeGeometry(0.46, 0.22, 4, 5);
  roofGeo.rotateY(Math.PI / 4);
  const rPos = roofGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const y = rPos.getY(i);
    const z = rPos.getZ(i);
    const r = Math.hypot(x, z);
    // Classic Japanese concave temple roof sweep with upturned eaves!
    const sweep = Math.pow(r / 0.46, 1.9) * 0.085;
    rPos.setY(i, y + sweep);
  }
  roofGeo.computeVertexNormals();
  const roofMesh = new THREE.Mesh(roofGeo, cedarMat);
  roofMesh.position.y = 0.11;
  roofMesh.scale.set(1.12, 1.0, 0.90);
  roofMesh.castShadow = true;
  roofGrp.add(roofMesh);

  // Brushed-gold plinth + sacred lotus-bud finial (Hōju) on roof peak!
  const fPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.052, 0.14), goldMat);
  fPlinth.position.y = 0.22;
  const fOrb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), goldMat);
  fOrb.position.y = 0.285;
  const fTip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.065, 12), goldMat);
  fTip.position.y = 0.345;
  roofGrp.add(fPlinth, fOrb, fTip);
  group.add(roofGrp);

  // 4. Swinging Warm-Amber Washi Paper Chōchin Lantern + Crimson Tassel + Wooden Ema Tag!
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 1.50, 0);
  group.add(swingPivot);

  // Gold wire hanging hook & bail
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 16), goldMat);
  hook.position.y = -0.055;
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.010, 8, 18, Math.PI), goldMat);
  bail.position.y = -0.20;
  swingPivot.add(hook, bail);

  const lanternMat =
    sharedLanternMat ||
    new THREE.MeshStandardMaterial({
      map: getChochinPaperTexture(),
      emissive: new THREE.Color(0xff9c38),
      emissiveIntensity: 0.76,
      roughness: 0.72,
    });

  // Plump ribbed oval washi paper chochin body (facing front +Z so crescent & paw crest shine right at viewer!)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.31, 28, 22), lanternMat);
  bulb.scale.set(0.96, 1.18, 0.96);
  bulb.position.y = -0.58;
  bulb.castShadow = true;
  swingPivot.add(bulb);

  // Glossy black-lacquered top & bottom collars with tiny gold rivet studs
  [-0.22, -0.94].forEach((cy) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.068, 22), blackLacquerMat);
    cap.position.y = cy;
    swingPivot.add(cap);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), goldMat);
      stud.position.set(Math.cos(a) * 0.148, cy, Math.sin(a) * 0.148);
      swingPivot.add(stud);
    }
  });

  // Dangling crimson silk tassel + cute pentagonal wooden Ema prayer plaque!
  const tasselMat = makeMat(0xb6282a, { roughness: 0.72 });
  const tKnot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), tasselMat);
  tKnot.position.y = -1.01;
  const tSkirt = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.19, 12), tasselMat);
  tSkirt.position.y = -1.12;
  swingPivot.add(tKnot, tSkirt);

  // Classic pentagonal wooden shrine Ema tag tilted gently beside the tassel
  const emaShape = new THREE.Shape();
  emaShape.moveTo(-0.072, -0.055);
  emaShape.lineTo(0.072, -0.055);
  emaShape.lineTo(0.072, 0.028);
  emaShape.lineTo(0, 0.068);
  emaShape.lineTo(-0.072, 0.028);
  emaShape.closePath();
  const emaGeo = new THREE.ExtrudeGeometry(emaShape, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  emaGeo.center();
  const ema = new THREE.Mesh(emaGeo, makeMat(0xd6b07c, { roughness: 0.62 }));
  ema.position.set(0.042, -1.085, 0.052);
  ema.rotation.set(0.08, 0.24, 0.22);
  swingPivot.add(ema);

  let pointLight = null;
  if (withPointLight) {
    pointLight = new THREE.PointLight(0xffb454, 1.15, 5.0, 1.8);
    pointLight.position.set(0, -0.58, 0.16);
    swingPivot.add(pointLight);
  }

  const update = (t) => {
    swingPivot.rotation.z = Math.sin(t * 1.4) * 0.065;
    swingPivot.rotation.x = Math.cos(t * 1.05) * 0.032;
    ema.rotation.z = 0.22 + Math.sin(t * 2.2) * 0.09;
    if (!sharedLanternMat) {
      lanternMat.emissiveIntensity = 0.72 + Math.sin(t * 4.2) * 0.10 + Math.sin(t * 7.6) * 0.04;
    }
  };

  return { root, update, swingPivot, lanternMat, pointLight };
}

// ==================== 3. KYOTO MATCHA CEREMONY & HANAMI DANGO TRAY ====================

export function buildMatchaDangoDecor(scale = 1.38) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  // 1. Rounded-Rectangle Dark Walnut Lacquer Serving Tray with Raised Lip (flush on y = 0!)
  const walnutMat = new THREE.MeshPhysicalMaterial({ color: 0x4f2c1b, roughness: 0.34, clearcoat: 0.32 });
  const walnutRimMat = new THREE.MeshPhysicalMaterial({ color: 0x643824, roughness: 0.36, clearcoat: 0.28 });

  const makeRoundedRectShape = (w, h, r) => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };

  const trayFloorGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.96, 0.72, 0.11), {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  trayFloorGeo.rotateX(Math.PI / 2);
  const trayFloor = new THREE.Mesh(trayFloorGeo, walnutMat);
  trayFloor.position.y = 0.046;
  trayFloor.castShadow = true;
  trayFloor.receiveShadow = true;
  group.add(trayFloor);

  // Raised perimeter tray wall with cutout center
  const outerRim = makeRoundedRectShape(0.98, 0.74, 0.115);
  const innerHole = makeRoundedRectShape(0.89, 0.65, 0.085);
  outerRim.holes.push(innerHole);
  const trayRimGeo = new THREE.ExtrudeGeometry(outerRim, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.010,
    bevelSegments: 3,
  });
  trayRimGeo.rotateX(Math.PI / 2);
  const trayRim = new THREE.Mesh(trayRimGeo, walnutRimMat);
  trayRim.position.y = 0.082;
  trayRim.castShadow = true;
  group.add(trayRim);

  // 2. Rustic Dark-Celadon Raku Matcha Bowl (Chawan) with Gold Kintsugi & Cat-Paw Foam Art!
  const cupPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.125, 0.035),
    new THREE.Vector2(0.185, 0.105),
    new THREE.Vector2(0.205, 0.205),
    new THREE.Vector2(0.198, 0.265),
    new THREE.Vector2(0.175, 0.268),
    new THREE.Vector2(0.168, 0.195),
  ];
  const cupGeo = new THREE.LatheGeometry(cupPts, 32);
  // Subtle organic hand-thrown rim undulation!
  const cPos = cupGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    const z = cPos.getZ(i);
    if (y > 0.18) {
      const ang = Math.atan2(z, x);
      cPos.setY(i, y + Math.sin(ang * 3) * 0.008 * ((y - 0.18) / 0.09));
    }
  }
  cupGeo.computeVertexNormals();
  const rakuMat = new THREE.MeshPhysicalMaterial({
    map: getRakuBowlTexture(),
    roughness: 0.36,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28,
  });
  const chawan = new THREE.Mesh(cupGeo, rakuMat);
  chawan.position.set(-0.22, 0.056, 0.03);
  chawan.rotation.y = -0.58;
  chawan.castShadow = true;
  group.add(chawan);

  // Frothy jade-green matcha with snowy cat-paw latte art!
  const matcha = new THREE.Mesh(
    new THREE.CircleGeometry(0.174, 28),
    new THREE.MeshStandardMaterial({ map: getMatchaFoamTexture(), roughness: 0.32 })
  );
  matcha.rotation.x = -Math.PI / 2;
  matcha.position.set(-0.22, 0.278, 0.03);
  group.add(matcha);

  // 3. Miniature Carved Natural Bamboo Matcha Whisk (Chasen) on Cream Porcelain Holder!
  const whiskGrp = new THREE.Group();
  whiskGrp.position.set(0.03, 0.056, -0.155);

  const holderMat = new THREE.MeshPhysicalMaterial({ color: 0xf4eee2, roughness: 0.18, clearcoat: 0.85 });
  const holderPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.058, 0.03),
    new THREE.Vector2(0.088, 0.085),
    new THREE.Vector2(0.075, 0.145),
    new THREE.Vector2(0.052, 0.18),
    new THREE.Vector2(0.0, 0.18),
  ];
  const holder = new THREE.Mesh(new THREE.LatheGeometry(holderPts, 24), holderMat);
  holder.castShadow = true;
  whiskGrp.add(holder);

  const whiskBambooMat = makeMat(0xdfc082, { roughness: 0.56 });
  const blackThreadMat = makeMat(0x201d1c, { roughness: 0.72 });
  const whiskNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 16), whiskBambooMat);
  whiskNeck.position.y = 0.185;
  const threadRing = new THREE.Mesh(new THREE.TorusGeometry(0.050, 0.006, 6, 18), blackThreadMat);
  threadRing.rotation.x = Math.PI / 2;
  threadRing.position.y = 0.188;
  whiskGrp.add(whiskNeck, threadRing);

  // 18 delicate outward-curving split bamboo whisk tines!
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const tineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.045, 0.19, Math.sin(a) * 0.045),
      new THREE.Vector3(Math.cos(a) * 0.078, 0.28, Math.sin(a) * 0.078),
      new THREE.Vector3(Math.cos(a) * 0.094, 0.365, Math.sin(a) * 0.094),
      new THREE.Vector3(Math.cos(a) * 0.065, 0.388, Math.sin(a) * 0.065),
    ]);
    const tine = new THREE.Mesh(new THREE.TubeGeometry(tineCurve, 10, 0.0042, 5, false), whiskBambooMat);
    whiskGrp.add(tine);
  }
  const whiskCore = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), whiskBambooMat);
  whiskCore.position.y = 0.355;
  whiskGrp.add(whiskCore);
  group.add(whiskGrp);

  // 4. Glossy Cream Ceramic Crescent Dish + Folded Sakura Paper Napkin + TWO 3-Color Hanami Dango Skewers!
  const dishGrp = new THREE.Group();
  dishGrp.position.set(0.21, 0.058, 0.095);
  dishGrp.rotation.y = -0.34;

  // Sculpted crescent stoneware dish
  const crescentShape = new THREE.Shape();
  crescentShape.absarc(0, 0, 0.24, -Math.PI * 0.65, Math.PI * 0.65, false);
  crescentShape.quadraticCurveTo(0.02, 0.0, Math.cos(-Math.PI * 0.65) * 0.24, Math.sin(-Math.PI * 0.65) * 0.24);
  const dishGeo = new THREE.ExtrudeGeometry(crescentShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  dishGeo.rotateX(Math.PI / 2);
  dishGeo.rotateY(-Math.PI * 0.5);
  const dish = new THREE.Mesh(
    dishGeo,
    new THREE.MeshPhysicalMaterial({ color: 0xf6efe0, roughness: 0.22, clearcoat: 0.78 })
  );
  dish.position.y = 0.028;
  dish.castShadow = true;
  dish.receiveShadow = true;
  dishGrp.add(dish);

  // Folded sakura-pink paper napkin sitting neatly on the crescent dish
  const napkin = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.012, 0.22),
    makeMat(0xf4b6c6, { roughness: 0.88 })
  );
  napkin.position.set(0.01, 0.044, 0.02);
  napkin.rotation.y = 0.26;
  dishGrp.add(napkin);

  // Two parallel bamboo skewers of plump glossy 3-color Hanami Dango (mugwort green, snowy white, sakura pink)!
  const skewerMat = makeMat(0xdfc086, { roughness: 0.62 });
  const dangoCols = [0x8bc269, 0xfff8f0, 0xf7a8bc];
  for (const row of [-0.058, 0.058]) {
    const skGrp = new THREE.Group();
    skGrp.position.set(row * 0.35, 0.095, row);
    skGrp.rotation.y = -0.22;

    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.39, 8), skewerMat);
    stick.rotation.z = Math.PI / 2;
    stick.position.x = -0.045;
    skGrp.add(stick);

    dangoCols.forEach((col, i) => {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 18, 14),
        new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.26, clearcoat: 0.68, clearcoatRoughness: 0.16 })
      );
      ball.scale.set(1.0, 0.90, 1.0);
      ball.position.set(-0.075 + i * 0.096, 0, 0);
      ball.castShadow = true;
      skGrp.add(ball);
    });
    dishGrp.add(skGrp);
  }
  group.add(dishGrp);

  // Soft rising steam wisps drifting gently above the hot matcha bowl!
  const steamWisps = [];
  const steamGeo = new THREE.SphereGeometry(0.036, 10, 8);
  for (let i = 0; i < 6; i++) {
    const wisp = new THREE.Mesh(
      steamGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, depthWrite: false })
    );
    wisp.userData.offset = i / 6;
    group.add(wisp);
    steamWisps.push(wisp);
  }

  const update = (t) => {
    for (const wisp of steamWisps) {
      const p = (t * 0.30 + wisp.userData.offset) % 1;
      wisp.position.set(
        -0.22 + Math.sin(p * Math.PI * 2 + wisp.userData.offset * 6) * 0.048,
        0.30 + p * 0.36,
        0.03 + Math.cos(p * Math.PI * 2) * 0.028
      );
      const s = 0.48 + p * 1.12;
      wisp.scale.set(s, s * 1.15, s);
      wisp.material.opacity = Math.sin(p * Math.PI) * 0.24;
    }
  };

  return { root, update };
}

// ==================== 4. KYOTO SAKURA BONSAI WITH STONE TORO & TANZAKU ====================

export function buildSakuraBonsaiDecor(scale = 0.96) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  // 1. Hexagonal Glazed Deep-Indigo Ceramic Bonsai Planter with Brushed-Gold Rim & 6 Ceramic Feet!
  const indigoPotMat = new THREE.MeshPhysicalMaterial({
    color: 0x2f3c6e,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });
  const goldRimMat = new THREE.MeshStandardMaterial({ color: 0xc8a45a, roughness: 0.34, metalness: 0.65 });

  const potPts = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.41, 0.26),
    new THREE.Vector2(0.46, 0.31),
    new THREE.Vector2(0.41, 0.33),
    new THREE.Vector2(0.37, 0.27),
  ];
  const hexPot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 6), indigoPotMat);
  hexPot.rotation.y = Math.PI / 6;
  hexPot.castShadow = true;
  hexPot.receiveShadow = true;
  group.add(hexPot);

  // Brushed-gold hexagonal lip trim & 6 corner ceramic feet resting cleanly on y = 0!
  const rimHex = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.016, 8, 6), goldRimMat);
  rimHex.rotation.x = Math.PI / 2;
  rimHex.rotation.z = Math.PI / 6;
  rimHex.position.y = 0.322;
  group.add(rimHex);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), indigoPotMat);
    foot.scale.set(1.15, 0.72, 0.92);
    foot.position.set(Math.cos(a) * 0.30, 0.032, Math.sin(a) * 0.30);
    foot.castShadow = true;
    group.add(foot);
  }

  // 2. Velvety Emerald Mounded Moss Hill + Fallen Pink Petals + Miniature Carved Stone Tōrō Lantern!
  const mossMat = makeMat(0x55843c, { roughness: 0.92 });
  const mossDome = new THREE.Mesh(new THREE.SphereGeometry(0.37, 22, 14), mossMat);
  mossDome.scale.set(1.0, 0.28, 1.0);
  mossDome.position.y = 0.285;
  mossDome.receiveShadow = true;
  group.add(mossDome);

  // Scattered tiny fallen sakura petals resting on the mossy mound
  const fallenPetalMat = makeMat(0xffbdd2, { roughness: 0.6 });
  [
    [-0.18, 0.355, 0.14],
    [-0.08, 0.378, 0.19],
    [0.08, 0.372, 0.20],
    [-0.24, 0.335, -0.02],
    [0.14, 0.365, -0.14],
  ].forEach(([px, py, pz], i) => {
    const fp = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), fallenPetalMat);
    fp.scale.set(1.25, 0.22, 0.82);
    fp.position.set(px, py, pz);
    fp.rotation.y = i * 1.1;
    group.add(fp);
  });

  // Miniature Carved Granite Stone Tōrō Lantern nestled right beside the bonsai roots!
  const toro = new THREE.Group();
  toro.position.set(0.20, 0.33, 0.11);
  const stoneMat = makeMat(0x8d9294, { roughness: 0.88 });
  const darkHoleMat = makeMat(0x2e3133, { roughness: 0.95 });
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.045, 6), stoneMat);
  tBase.position.y = 0.022;
  const tPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.065, 6), stoneMat);
  tPillar.position.y = 0.075;
  const tBox = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.056, 0.056), stoneMat);
  tBox.position.y = 0.132;
  const tWin = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 0.060), darkHoleMat);
  tWin.position.y = 0.132;
  const tRoof = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.055, 6), stoneMat);
  tRoof.position.y = 0.185;
  const tTop = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), stoneMat);
  tTop.position.y = 0.22;
  toro.add(tBase, tPillar, tBox, tWin, tRoof, tTop);
  toro.traverse((m) => {
    if (m.isMesh) m.castShadow = true;
  });
  group.add(toro);

  // 3. Expressive Twisting Gnarled Cherry-Bark Trunk + 5 Flared Surface Roots + 3 Branches!
  const barkMat = makeMat(0x523426, { roughness: 0.84 });
  const makeTaperedBranch = (pts, r0, r1, segs = 16) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, segs, 1, 10, false);
    const pos = geo.attributes.position;
    const radSegs = 10;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const center = curve.getPointAt(t);
      const r = THREE.MathUtils.lerp(r0, r1, t);
      for (let j = 0; j <= radSegs; j++) {
        const idx = i * (radSegs + 1) + j;
        const vx = pos.getX(idx) - center.x;
        const vy = pos.getY(idx) - center.y;
        const vz = pos.getZ(idx) - center.z;
        pos.setXYZ(idx, center.x + vx * r, center.y + vy * r, center.z + vz * r);
      }
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, barkMat);
    m.castShadow = true;
    return m;
  };

  group.add(
    makeTaperedBranch(
      [
        new THREE.Vector3(-0.02, 0.32, 0),
        new THREE.Vector3(0.09, 0.56, 0.03),
        new THREE.Vector3(-0.09, 0.84, -0.02),
        new THREE.Vector3(0.05, 1.12, 0.02),
        new THREE.Vector3(0.02, 1.32, 0.0),
      ],
      0.088,
      0.032,
      20
    )
  );
  // Sweeping left branch (holds the hanging vermilion Tanzaku wish strip!)
  group.add(
    makeTaperedBranch(
      [
        new THREE.Vector3(-0.05, 0.82, 0.0),
        new THREE.Vector3(-0.26, 0.89, 0.06),
        new THREE.Vector3(-0.44, 0.98, 0.04),
      ],
      0.046,
      0.018,
      12
    )
  );
  // Sweeping lower-right branch
  group.add(
    makeTaperedBranch(
      [
        new THREE.Vector3(0.06, 0.66, 0.02),
        new THREE.Vector3(0.28, 0.74, -0.03),
        new THREE.Vector3(0.46, 0.86, 0.02),
      ],
      0.042,
      0.016,
      12
    )
  );
  // Upper-right branch
  group.add(
    makeTaperedBranch(
      [
        new THREE.Vector3(0.02, 1.02, 0.01),
        new THREE.Vector3(0.24, 1.14, 0.06),
        new THREE.Vector3(0.36, 1.18, 0.02),
      ],
      0.034,
      0.015,
      10
    )
  );
  // 5 flared bonsai surface roots gripping the mossy mound
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.25;
    group.add(
      makeTaperedBranch(
        [
          new THREE.Vector3(-0.02, 0.39, 0),
          new THREE.Vector3(Math.cos(a) * 0.11, 0.36, Math.sin(a) * 0.11),
          new THREE.Vector3(Math.cos(a) * 0.22, 0.32, Math.sin(a) * 0.22),
        ],
        0.034,
        0.010,
        8
      )
    );
  }

  // 4. Layered Multi-Tone Blush-Pink Sakura Canopy + Distinct Sculpted 5-Petal Sakura Flowers!
  const canopyPivot = new THREE.Group();
  group.add(canopyPivot);
  const bMat1 = makeMat(0xffb4ca, { roughness: 0.68 });
  const bMat2 = makeMat(0xffd6e4, { roughness: 0.72 });
  const bMat3 = makeMat(0xf59ab7, { roughness: 0.68 });

  const cloudSpecs = [
    [0.02, 1.42, 0.0, 0.34, bMat2],
    [-0.22, 1.32, 0.06, 0.26, bMat1],
    [0.24, 1.30, -0.04, 0.25, bMat3],
    [-0.44, 1.04, 0.05, 0.29, bMat1],
    [-0.22, 1.06, 0.14, 0.22, bMat2],
    [0.34, 1.18, 0.06, 0.26, bMat2],
    [0.46, 0.90, 0.04, 0.26, bMat1],
    [0.26, 0.92, -0.10, 0.21, bMat3],
    [0.02, 1.24, -0.18, 0.24, bMat1],
  ];
  for (const [x, y, z, r, mat] of cloudSpecs) {
    const cloud = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), mat);
    cloud.scale.set(1.24, 0.64, 1.08);
    cloud.position.set(x, y, z);
    cloud.castShadow = true;
    canopyPivot.add(cloud);
  }

  // 12 crisp 3D sculpted 5-petal sakura blossoms perched cleanly ON the outer canopy clouds!
  const flowerPetalMat = makeMat(0xfff5f9, { roughness: 0.36 });
  const flowerCoreMat = makeMat(0xf8ca52, { roughness: 0.42 });
  const addMiniFlower = (x, y, z, rotX, rotY, sc = 1.0) => {
    const fl = new THREE.Group();
    fl.position.set(x, y, z);
    fl.rotation.set(rotX, rotY, 0);
    fl.scale.setScalar(sc);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), flowerPetalMat);
      p.scale.set(1.20, 0.36, 0.80);
      p.position.set(Math.cos(a) * 0.048, 0, Math.sin(a) * 0.048);
      p.rotation.y = -a;
      fl.add(p);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.020, 8, 6), flowerCoreMat);
    fl.add(core);
    canopyPivot.add(fl);
  };
  [
    [-0.04, 1.46, 0.35, 1.25, -0.1, 1.1],
    [0.16, 1.40, 0.33, 1.32, 0.2, 1.0],
    [-0.28, 1.34, 0.32, 1.30, -0.3, 1.0],
    [-0.50, 1.07, 0.34, 1.38, -0.3, 1.05],
    [-0.22, 1.08, 0.38, 1.40, -0.1, 1.0],
    [0.36, 1.20, 0.34, 1.34, 0.3, 1.05],
    [0.52, 0.92, 0.32, 1.38, 0.35, 1.0],
    [0.06, 1.62, 0.14, 0.65, 0.0, 1.0],
    [-0.36, 1.18, 0.26, 1.25, -0.25, 0.9],
    [0.24, 1.06, 0.30, 1.35, 0.22, 0.92],
  ].forEach((f) => addMiniFlower(...f));

  // 5. Hanging Vermilion Paper Wish Strip (Tanzaku) on Delicate Gold Thread!
  const tanzakuPivot = new THREE.Group();
  tanzakuPivot.position.set(-0.30, 0.90, 0.07);
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), goldRimMat);
  thread.position.y = -0.06;
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.072, 0.21, 0.008),
    makeMat(0xd64334, { roughness: 0.76 })
  );
  strip.position.y = -0.215;
  strip.rotation.z = -0.06;
  strip.castShadow = true;
  tanzakuPivot.add(thread, strip);
  group.add(tanzakuPivot);

  // 10 gently drifting falling sakura petals!
  const petals = [];
  const pGeo = new THREE.CircleGeometry(0.032, 7);
  const pMat = new THREE.MeshBasicMaterial({ color: 0xffc6d8, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const petal = new THREE.Mesh(pGeo, pMat);
    petal.scale.set(1.25, 0.72, 1);
    petal.userData = {
      offset: i / 10,
      ang: (i / 10) * Math.PI * 2,
      rad: 0.24 + (i % 4) * 0.12,
      spin: 2.1 + (i % 3) * 0.7,
    };
    group.add(petal);
    petals.push(petal);
  }

  const update = (t) => {
    canopyPivot.rotation.z = Math.sin(t * 1.35) * 0.022;
    canopyPivot.rotation.x = Math.cos(t * 1.05) * 0.016;
    tanzakuPivot.rotation.z = Math.sin(t * 1.85) * 0.11;
    tanzakuPivot.rotation.x = Math.cos(t * 1.45) * 0.05;

    for (const p of petals) {
      const u = (t * 0.18 + p.userData.offset) % 1;
      const a = p.userData.ang + u * 2.2;
      p.position.set(
        Math.cos(a) * p.userData.rad * (0.7 + u * 0.55),
        1.32 - u * 1.24,
        Math.sin(a) * p.userData.rad * (0.7 + u * 0.55)
      );
      p.rotation.set(t * p.userData.spin, a, Math.sin(t * 3 + p.userData.ang));
      p.visible = u < 0.96;
    }
  };

  return { root, update, canopyPivot };
}

// ==================== 5. KYOTO ZEN MINI KOI BASIN (TSUKUBAI & KAKEHI) ====================

export function buildMiniKoiBasinDecor(scale = 1.18) {
  const root = new THREE.Group();
  const group = new THREE.Group();
  group.scale.setScalar(scale);
  root.add(group);

  const rand = makeRng(707);

  // 1. Neat Ring of Smooth Natural River Pebbles resting flush on y = 0!
  const pebbleCols = [0x7e8284, 0x99958c, 0x626669, 0x8e8679, 0x737a7c];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + (rand() - 0.5) * 0.12;
    const dist = 0.51 + (i % 2) * 0.085 + rand() * 0.04;
    const r = 0.048 + rand() * 0.036;
    const pebble = new THREE.Mesh(
      new THREE.SphereGeometry(r, 10, 8),
      makeMat(pebbleCols[i % pebbleCols.length], { roughness: 0.72 })
    );
    pebble.scale.set(1.25, 0.52, 0.95);
    pebble.position.set(Math.cos(a) * dist, r * 0.44, Math.sin(a) * dist);
    pebble.rotation.y = rand() * Math.PI;
    pebble.receiveShadow = true;
    pebble.castShadow = true;
    group.add(pebble);
  }

  // 2. Sculpted Weathered Natural Granite Tsukubai Stone Basin + Velvety Emerald Moss Patches!
  const stoneTex = getGraniteTexture();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.012,
    roughness: 0.88,
  });

  const basinPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.55, 0.14),
    new THREE.Vector2(0.57, 0.28),
    new THREE.Vector2(0.53, 0.34),
    new THREE.Vector2(0.45, 0.34),
    new THREE.Vector2(0.43, 0.22),
    new THREE.Vector2(0.0, 0.20),
  ];
  const basinGeo = new THREE.LatheGeometry(basinPts, 32);
  // Subtle organic chiseled rock facets around outer wall!
  const bPos = basinGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.46 && y > 0.04) {
      const a = Math.atan2(z, x);
      const rough = 1 + (Math.sin(a * 7) * 0.025 + Math.cos(a * 11 + y * 9) * 0.018);
      bPos.setXYZ(i, x * rough, y + Math.sin(a * 5) * 0.008, z * rough);
    }
  }
  basinGeo.computeVertexNormals();
  const basin = new THREE.Mesh(basinGeo, stoneMat);
  basin.castShadow = true;
  basin.receiveShadow = true;
  group.add(basin);

  // Velvety emerald moss patches clinging organically to the weathered stone rim!
  const mossMat = makeMat(0x558c38, { roughness: 0.94 });
  const mossLightMat = makeMat(0x6da646, { roughness: 0.92 });
  [
    [-0.39, 0.335, 0.31, 0.11, 0.45],
    [-0.45, 0.32, 0.22, 0.085, 0.2],
    [0.37, 0.335, 0.32, 0.115, -0.4],
    [0.44, 0.32, 0.21, 0.085, -0.2],
    [0.34, 0.338, -0.35, 0.105, 0.6],
    [-0.44, 0.335, -0.20, 0.095, -0.5],
  ].forEach(([mx, my, mz, mr, rotY], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(mr, 12, 10), i % 2 === 0 ? mossMat : mossLightMat);
    m.scale.set(1.45, 0.38, 0.92);
    m.position.set(mx, my, mz);
    m.rotation.y = rotY;
    group.add(m);
  });

  // 3. Fresh Green Bamboo Kakehi Water Spout Bound with Black Hemp Twine + Glassy Water Arc!
  const bambooMat = makeMat(0x78ad56, { roughness: 0.42 });
  const bambooNodeMat = makeMat(0xd6e6a2, { roughness: 0.56 });
  const bambooHollowMat = makeMat(0x28361c, { roughness: 0.90 });
  const twineMat = makeMat(0x242222, { roughness: 0.88 });

  const spoutGrp = new THREE.Group();
  spoutGrp.position.set(-0.34, 0.0, -0.36);
  spoutGrp.rotation.y = 0.72;

  // Vertical bamboo post + cross-brace + slanted pouring spout
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.64, 14), bambooMat);
  post.position.y = 0.32;
  post.castShadow = true;
  spoutGrp.add(post);

  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.32, 14), bambooMat);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 0.51, 0);
  crossBar.castShadow = true;
  spoutGrp.add(crossBar);

  const spoutPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.34, 14), bambooMat);
  spoutPipe.rotation.x = Math.PI / 2 + 0.34;
  spoutPipe.position.set(0, 0.46, 0.16);
  spoutPipe.castShadow = true;
  spoutGrp.add(spoutPipe);

  // Dark hollow interior at the spout mouth + pale bamboo node collar
  const mouthHole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 12), bambooHollowMat);
  mouthHole.rotation.x = Math.PI / 2 + 0.34;
  mouthHole.position.set(0, 0.405, 0.315);
  spoutGrp.add(mouthHole);

  const spoutNode = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.009, 8, 16), bambooNodeMat);
  spoutNode.position.set(0, 0.48, 0.10);
  spoutGrp.add(spoutNode);

  // Black hemp twine criss-cross binding around the bamboo joint!
  for (const rz of [0.65, -0.65]) {
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 16), twineMat);
    tie.position.set(0, 0.51, 0.01);
    tie.rotation.y = rz;
    tie.rotation.x = 0.5;
    spoutGrp.add(tie);
  }

  // Curved Crystal-Clear Glassy Water Stream Arc pouring into the pool!
  const streamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.405, 0.31),
    new THREE.Vector3(0, 0.37, 0.39),
    new THREE.Vector3(0, 0.305, 0.45),
  ]);
  const streamMat = new THREE.MeshPhysicalMaterial({
    color: 0xdffbff,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.74,
  });
  const waterArc = new THREE.Mesh(new THREE.TubeGeometry(streamCurve, 14, 0.019, 10, false), streamMat);
  spoutGrp.add(waterArc);
  group.add(spoutGrp);

  // 4. Luminous Turquoise-Jade Pool Water + Concentric Animated Splash Ripples!
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.455, 34),
    new THREE.MeshPhysicalMaterial({
      color: 0x54b8be,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 0.96,
      clearcoatRoughness: 0.06,
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.302;
  group.add(water);

  // 5. Floating Emerald Lily Pads + Blooming Multi-Layer Soft Pink Lotus!
  const lilyMat = makeMat(0x529c4c, { roughness: 0.54 });
  [
    [0.16, 0.312, -0.14, 0.115, 0.5],
    [-0.22, 0.312, -0.05, 0.095, 2.2],
    [0.29, 0.312, -0.02, 0.075, 4.1],
    [-0.28, 0.312, 0.11, 0.068, 1.3],
  ].forEach(([lx, ly, lz, lr, rot]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(lr, lr, 0.012, 20, 1, false, 0.38, Math.PI * 1.84), lilyMat);
    pad.position.set(lx, ly, lz);
    pad.rotation.y = rot;
    group.add(pad);
  });

  const lotusGrp = new THREE.Group();
  lotusGrp.position.set(0.16, 0.322, -0.14);
  const lotusOuterMat = makeMat(0xff9ebe, { roughness: 0.38 });
  const lotusInnerMat = makeMat(0xffd0e2, { roughness: 0.34 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), lotusOuterMat);
    petal.scale.set(0.72, 1.45, 0.42);
    petal.position.set(Math.cos(a) * 0.052, 0.028, Math.sin(a) * 0.052);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.72;
    lotusGrp.add(petal);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), lotusInnerMat);
    petal.scale.set(0.72, 1.35, 0.42);
    petal.position.set(Math.cos(a) * 0.028, 0.042, Math.sin(a) * 0.028);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.34;
    lotusGrp.add(petal);
  }
  const lotusCore = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), makeMat(0xffd656, { roughness: 0.42 }));
  lotusCore.position.y = 0.046;
  lotusGrp.add(lotusCore);
  group.add(lotusGrp);

  // 6. Two Adorable Chubby Sculpted Koi Fish (Calico Kohaku + Golden Yamabuki) with Glossy Eyes & Fins!
  const makeChubbyKoi = (baseCol, patchCol) => {
    const koi = new THREE.Group();
    const baseMat = new THREE.MeshPhysicalMaterial({ color: baseCol, roughness: 0.24, clearcoat: 0.72 });
    const patchMat = new THREE.MeshPhysicalMaterial({ color: patchCol, roughness: 0.26, clearcoat: 0.68 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x181414 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.054, 16, 14), baseMat);
    body.scale.set(0.84, 0.74, 1.85);
    koi.add(body);

    const patch1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), patchMat);
    patch1.scale.set(0.95, 0.56, 1.15);
    patch1.position.set(0, 0.020, 0.032);
    const patch2 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), patchMat);
    patch2.scale.set(0.85, 0.52, 0.95);
    patch2.position.set(0.008, 0.018, -0.042);
    koi.add(patch1, patch2);

    // Cute side pectoral fins + tiny glossy black eyes
    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), baseMat);
      fin.scale.set(1.35, 0.22, 0.82);
      fin.position.set(side * 0.046, -0.004, 0.024);
      fin.rotation.y = side * 0.45;
      koi.add(fin);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), eyeMat);
      eye.position.set(side * 0.032, 0.012, 0.072);
      koi.add(eye);
    }

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.092);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.082, 4), baseMat);
    tail.rotation.x = Math.PI / 2;
    tail.scale.set(0.32, 1.0, 1.15);
    tail.position.z = -0.028;
    tailPivot.add(tail);
    koi.add(tailPivot);

    return { koi, tailPivot };
  };

  const koi1 = makeChubbyKoi(0xffffff, 0xf25c24); // Orange-and-white Kohaku calico koi
  const koi2 = makeChubbyKoi(0xf5b82e, 0xffd86b); // Radiant golden Yamabuki koi
  group.add(koi1.koi, koi2.koi);

  // Twin expanding concentric splash ripples right where the bamboo water arc lands!
  const ripples = [];
  for (let i = 0; i < 2; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xe6fcff,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.038, 0.054, 28), rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-0.04, 0.308, -0.02);
    ring.userData.offset = i * 0.5;
    group.add(ring);
    ripples.push({ ring, rMat });
  }

  const update = (t) => {
    const a1 = t * 0.78;
    koi1.koi.position.set(Math.cos(a1) * 0.22, 0.298, Math.sin(a1) * 0.22 + 0.03);
    koi1.koi.rotation.y = -a1;
    koi1.tailPivot.rotation.y = Math.sin(t * 8.8) * 0.42;

    const a2 = t * 0.78 + Math.PI;
    koi2.koi.position.set(Math.cos(a2) * 0.19 + 0.02, 0.296, Math.sin(a2) * 0.19 + 0.02);
    koi2.koi.rotation.y = -a2;
    koi2.tailPivot.rotation.y = Math.sin(t * 8.2 + 1.2) * 0.40;

    streamMat.opacity = 0.68 + Math.sin(t * 14.0) * 0.08;
    for (const r of ripples) {
      const rw = (t * 0.55 + r.ring.userData.offset) % 1;
      r.ring.scale.setScalar(0.55 + rw * 2.6);
      r.rMat.opacity = (1 - rw) * 0.48;
    }
  };

  return { root, update };
}
