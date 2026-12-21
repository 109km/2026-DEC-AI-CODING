import * as THREE from 'three';
import {
  makeMat,
  getTalaveraPlazaTexture,
  getStoneFlagstoneTexture,
  getWoodDeckPlankTexture,
  getPapelPicadoTexture,
  getGatoSignTexture,
  buildGroundDisk,
  addSoftClouds,
} from './worldHelpers.js';
import {
  getTrajineraFolkPanelTexture,
} from './worldDetailBuilders.js';

const xoTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (xoTexCache[key]) return xoTexCache[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  xoTexCache[key] = tex;
  return tex;
}

/** Vibrant Hand-Woven Mexican Serape / Oaxaca Boat Runner Rug resting flush at y = 0! */
function getMexicanSerapeMatTexture() {
  return cachedTex('xo_serape_mat_v2', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f6ebd6';
    ctx.fillRect(0, 0, w, h);

    // Rich horizontal woven fiesta bands (terracotta, turquoise, marigold, cobalt, magenta, cream)
    const bands = [
      [0, 32, '#1f5496'],
      [32, 22, '#f4b42c'],
      [54, 42, '#d43548'],
      [96, 18, '#269c94'],
      [114, 34, '#f5e7cc'],
      [148, 28, '#e86838'],
      [176, 160, '#f4e6cc'], // serene cream central weave so the cat & wooden fish pop crisply!
      [336, 28, '#e86838'],
      [364, 34, '#f5e7cc'],
      [398, 18, '#269c94'],
      [416, 42, '#d43548'],
      [458, 22, '#f4b42c'],
      [480, 32, '#1f5496'],
    ];
    bands.forEach(([y, bh, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, y, w, bh);
    });

    // Woven Oaxaca diamond motifs along the upper & lower cream bands
    [131, 381].forEach((cy) => {
      for (let x = 24; x < w; x += 48) {
        ctx.fillStyle = (x / 48) % 2 === 0 ? '#1e5494' : '#d63448';
        ctx.beginPath();
        ctx.moveTo(x, cy - 11);
        ctx.lineTo(x + 14, cy);
        ctx.lineTo(x, cy + 11);
        ctx.lineTo(x - 14, cy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f5ba32';
        ctx.beginPath();
        ctx.arc(x, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Subtle woven textile warp/weft grain across the entire rug
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(65,38,18,0.06)';
      ctx.fillRect(0, y, w, 2);
    }

    // Cobalt & gold side trim edges
    ctx.fillStyle = '#1f5496';
    ctx.fillRect(0, 0, 18, h);
    ctx.fillRect(w - 18, 0, 18, h);
    ctx.fillStyle = '#f4b42c';
    ctx.fillRect(18, 0, 6, h);
    ctx.fillRect(w - 24, 0, 6, h);
  });
}

/** Authentic Puebla Blue-and-White Talavera Ceramic Glaze Texture for planters & church dome! */
function getTalaveraPotTexture() {
  return cachedTex('xo_talavera_pot_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f7f4ec';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d4f91';
    ctx.fillRect(0, 14, w, 14);
    ctx.fillRect(0, h - 28, w, 14);
    ctx.fillStyle = '#f2b62d';
    ctx.fillRect(0, 32, w, 8);
    ctx.fillRect(0, h - 38, w, 8);

    for (let i = 0; i < 4; i++) {
      const cx = 32 + i * 64;
      const cy = h / 2;
      ctx.fillStyle = '#1f559b';
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2a829';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Authentic Glazed Puebla Cobalt, Ochre & White Talavera Church Dome Mosaic Texture! */
function getTalaveraDomeTexture() {
  return cachedTex('xo_talavera_dome_v2', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1c4d8f';
    ctx.fillRect(0, 0, w, h);
    // Horizontal decorative gold & white Talavera zigzag mosaic bands
    const rows = [32, 92, 152, 212];
    rows.forEach((ry, rIdx) => {
      ctx.fillStyle = rIdx % 2 === 0 ? '#f4be34' : '#f7f3e8';
      ctx.fillRect(0, ry, w, 16);
      ctx.fillStyle = rIdx % 2 === 0 ? '#f7f3e8' : '#248c88';
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, ry + 16);
        ctx.lineTo(x + 16, ry + 34);
        ctx.lineTo(x + 32, ry + 16);
        ctx.closePath();
        ctx.fill();
      }
    });
    // Vertical architectural dome ribs
    for (let x = 0; x < w; x += 64) {
      ctx.fillStyle = 'rgba(255, 245, 220, 0.35)';
      ctx.fillRect(x, 0, 4, h);
    }
  });
}

/** Sunlit Mexican Colonial Shuttered Window Texture (carved turquoise/timber shutters + recessed window panes!) */
function getColonialWindowTexture() {
  return cachedTex('xo_colonial_win_v2', 256, 256, (ctx, w, h) => {
    // Carved stone surround
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(0, 0, w, h);
    // Warm sunlit interior glass panes
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5a788a');
    g.addColorStop(0.5, '#7e9ead');
    g.addColorStop(1, '#e8c48e');
    ctx.fillStyle = g;
    ctx.fillRect(46, 22, w - 92, h - 44);
    // Crisp timber window mullions
    ctx.fillStyle = '#5c3420';
    ctx.fillRect(w / 2 - 4, 22, 8, h - 44);
    ctx.fillRect(46, h / 2 - 4, w - 92, 8);
    ctx.strokeStyle = '#4a2818';
    ctx.lineWidth = 10;
    ctx.strokeRect(46, 22, w - 92, h - 44);
    // Flanking louvered turquoise-teal wooden colonial shutters!
    [8, w - 42].forEach((sx) => {
      ctx.fillStyle = '#1f7a7c';
      ctx.fillRect(sx, 20, 34, h - 40);
      ctx.fillStyle = 'rgba(14, 54, 56, 0.35)';
      for (let y = 30; y < h - 26; y += 12) {
        ctx.fillRect(sx + 4, y, 26, 4);
      }
    });
  });
}

/** Terracotta Barrel-Tile Roof Eave Texture (Tejas) */
function getTerracottaTileTexture() {
  return cachedTex('xo_teja_tile_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c45434';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 22) {
      const g = ctx.createLinearGradient(x, 0, x + 22, 0);
      g.addColorStop(0, 'rgba(72, 22, 12, 0.45)');
      g.addColorStop(0.35, 'rgba(248, 152, 108, 0.32)');
      g.addColorStop(0.85, 'rgba(84, 26, 14, 0.40)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 22, h);
    }
    for (let y = 0; y < h; y += 34) {
      ctx.fillStyle = 'rgba(74, 22, 12, 0.34)';
      ctx.fillRect(0, y, w, 3);
    }
  }, 2, 1);
}

/** Sculpted Multi-Petal Fiesta Flower Rosette (Cempasúchil Marigold or Bougainvillea + green leaves!) */
function buildFiestaRosette(petalHex = 0xff9f1c, coreHex = 0xffd652, scale = 1.0) {
  const grp = new THREE.Group();
  const petMat = makeMat(petalHex, { roughness: 0.62 });
  const leafMat = makeMat(0x3f8448, { roughness: 0.72 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), petMat);
    p.scale.set(1.25, 0.65, 0.85);
    p.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.04);
    grp.add(p);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), makeMat(coreHex, { roughness: 0.56 }));
  core.position.z = 0.09;
  grp.add(core);
  // Two crisp botanical green vine leaves tucked behind the bloom
  [-1, 1].forEach((s) => {
    const lf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 5), leafMat);
    lf.position.set(s * 0.20, -0.06, -0.02);
    lf.rotation.z = -s * 1.15;
    grp.add(lf);
  });
  grp.scale.setScalar(scale);
  return grp;
}

/** Hand-Painted Puebla Talavera Ceramic Planter overflowing with Magenta Bougainvillea Blooms! */
function buildTalaveraPlanterPot() {
  const grp = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ map: getTalaveraPotTexture(), roughness: 0.28, metalness: 0.05 });
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.30, 0.16),
    new THREE.Vector2(0.28, 0.36),
    new THREE.Vector2(0.33, 0.42),
    new THREE.Vector2(0.27, 0.42),
    new THREE.Vector2(0.25, 0.34),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), potMat);
  pot.castShadow = true;
  grp.add(pot);

  const leafMat = makeMat(0x3a7d44, { roughness: 0.72 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.30, 5), leafMat);
    lf.position.set(Math.cos(a) * 0.22, 0.46, Math.sin(a) * 0.22);
    lf.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
    grp.add(lf);
  }
  const cols = [0xe83878, 0xff5ca0, 0xff9f1c, 0xe83878, 0xff70b4];
  [[0, 0.56, 0], [-0.14, 0.48, 0.12], [0.15, 0.50, 0.08], [0.04, 0.48, -0.15], [-0.12, 0.46, -0.12]].forEach(([fx, fy, fz], idx) => {
    const fl = buildFiestaRosette(cols[idx], 0xffe066, 0.68);
    fl.position.set(fx, fy, fz);
    fl.rotation.x = -0.7;
    grp.add(fl);
  });
  return grp;
}

/** Sculpted Terracotta Clay Cántaro Pitcher & Bowl of Sunlit Mexican Limes/Oranges! */
function buildTerracottaCantaroSet() {
  const grp = new THREE.Group();
  const clayMat = makeMat(0xc85c38, { roughness: 0.62 });
  const darkClay = makeMat(0x8e3a20, { roughness: 0.70 });

  // Coaster tray
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.05, 16), makeMat(0x9a6434, { roughness: 0.80 }));
  tray.position.y = 0.025;
  grp.add(tray);

  // Sculpted Cántaro terracotta jug (LatheGeometry + curved handle!)
  const jugPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.19, 0.14),
    new THREE.Vector2(0.16, 0.28),
    new THREE.Vector2(0.08, 0.36),
    new THREE.Vector2(0.11, 0.42),
  ];
  const jug = new THREE.Mesh(new THREE.LatheGeometry(jugPts, 18), clayMat);
  jug.position.set(-0.10, 0.05, -0.02);
  grp.add(jug);
  const handle = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, 0.41, -0.02),
    new THREE.Vector3(-0.32, 0.32, -0.02),
    new THREE.Vector3(-0.26, 0.20, -0.02),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(handle, 10, 0.018, 7, false), darkClay));

  // Small painted bowl with bright limes & tangerines
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.11, 14), makeMat(0x1f559b, { roughness: 0.32 }));
  bowl.position.set(0.16, 0.105, 0.08);
  grp.add(bowl);
  [[0.12, 0.18, 0.05, 0x76c043], [0.20, 0.18, 0.06, 0xff9f24], [0.16, 0.22, 0.12, 0xf5c836]].forEach(([cx, cy, cz, col]) => {
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), makeMat(col, { roughness: 0.45 }));
    fr.position.set(cx, cy, cz);
    grp.add(fr);
  });
  return grp;
}

/** Detailed Colonial Mexican Canal House with shuttered windows, open wrought-iron Juliet balcony & terracotta barrel-tile eaves! */
function buildColonialCanalHouse({ width = 5.2, height = 4.8, depth = 4.8, wallMat, winMat, tileMat, faceSide = 1 }) {
  const grp = new THREE.Group();
  const ironMat = makeMat(0x26242a, { roughness: 0.48, metalness: 0.68 });
  const trimMat = makeMat(0xf5ead6, { roughness: 0.78 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height / 2;
  grp.add(body);

  // Carved cream stucco base plinth & upper cornice frieze
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.55, depth + 0.14), trimMat);
  plinth.position.y = 0.27;
  grp.add(plinth);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.26, 0.22, depth + 0.26), trimMat);
  cornice.position.y = height + 0.08;
  grp.add(cornice);

  // Sloped terracotta barrel-tile eave cap overhanging the canal!
  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, 0.28, depth + 0.55), tileMat);
  roof.position.y = height + 0.26;
  grp.add(roof);

  // Shuttered Colonial Window & REAL Open Wrought-Iron Juliet Balcony facing the canal (`faceSide` = +1 or -1 on X!)
  const fx = faceSide * (width / 2 + 0.03);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.85), winMat);
  win.position.set(fx, height - 1.55, 0);
  win.rotation.y = faceSide > 0 ? Math.PI / 2 : -Math.PI / 2;
  grp.add(win);

  // Open Wrought-Iron Juliet Balcony (floor slab + slender iron vertical bars + top rail!)
  const balFloor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 1.85), trimMat);
  balFloor.position.set(faceSide * (width / 2 + 0.22), height - 2.52, 0);
  grp.add(balFloor);
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.82), ironMat);
  topRail.position.set(faceSide * (width / 2 + 0.42), height - 1.92, 0);
  grp.add(topRail);
  for (let b = -4; b <= 4; b++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 6), ironMat);
    bar.position.set(faceSide * (width / 2 + 0.42), height - 2.20, b * 0.21);
    grp.add(bar);
  }
  // Cascading bougainvillea flower clusters draped across the Juliet balcony!
  [-0.55, 0, 0.55].forEach((bz, idx) => {
    const fl = buildFiestaRosette(idx === 1 ? 0xff9f1c : 0xe83878, 0xffe066, 0.62);
    fl.position.set(faceSide * (width / 2 + 0.46), height - 1.94, bz);
    fl.rotation.y = faceSide > 0 ? Math.PI / 2 : -Math.PI / 2;
    grp.add(fl);
  });

  return grp;
}

/** Wide Authentic Arched Stone Xochimilco Canal Bridge spanning the expansive sunlit lagoon! */
function buildArchedStoneCanalBridge() {
  const grp = new THREE.Group();
  const stoneTex = getStoneFlagstoneTexture('#d6b992', '#9e7d54', [1, 1]);
  stoneTex.repeat.set(0.28, 0.28);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.86 });
  const trimMat = makeMat(0xb68a58, { roughness: 0.82 });
  const ironMat = makeMat(0x28262e, { roughness: 0.48, metalness: 0.68 });
  const lampGlow = makeMat(0xfff0b8, { roughness: 0.35 });

  // Wide soaring semicircular stone bridge span (width 30m, broad open 6.0m canal arch!)
  const shape = new THREE.Shape();
  shape.moveTo(-15.0, 0);
  shape.lineTo(-15.0, 2.35);
  shape.quadraticCurveTo(0, 3.65, 15.0, 2.35);
  shape.lineTo(15.0, 0);
  shape.lineTo(5.8, 0);
  shape.absarc(0, 0, 5.8, 0, Math.PI, false);
  shape.lineTo(-15.0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.2, bevelEnabled: false });
  const bridge = new THREE.Mesh(geo, stoneMat);
  bridge.position.set(0, 0, -1.1);
  grp.add(bridge);

  // Carved stone arch voussoir ring & curved top stone parapet coping rail!
  const archRing = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.20, 8, 36, Math.PI), trimMat);
  archRing.position.set(0, 0, 1.12);
  grp.add(archRing);

  const copeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-15.0, 2.40, 1.05),
    new THREE.Vector3(0, 3.05, 1.05),
    new THREE.Vector3(15.0, 2.40, 1.05),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(copeCurve, 28, 0.15, 6, false), trimMat));

  // Charming colonial wrought-iron bridge post lanterns flanking the wide arch!
  [-6.2, 6.2].forEach((lx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.25, 8), ironMat);
    post.position.set(lx, 3.22, 1.05);
    grp.add(post);
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 6), lampGlow);
    lan.position.set(lx, 3.92, 1.05);
    grp.add(lan);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.20, 6), ironMat);
    cap.position.set(lx, 4.18, 1.05);
    grp.add(cap);
  });

  return grp;
}

/** Rich Sunlit Turquoise-Jade Xochimilco Canal Water Texture with natural caustic ripples & wave crests (tileable!) */
function getSunlitCanalWaterTexture() {
  return cachedTex('xo_canal_water_v3', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1b8ea4';
    ctx.fillRect(0, 0, w, h);

    let s = 131;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    // Soft overlapping emerald/turquoise/cobalt underwater depth swells (seamless tiled wrap!)
    const drawWrapped = (fn) => {
      for (const ox of [-w, 0, w]) {
        for (const oy of [-h, 0, h]) fn(ox, oy);
      }
    };
    for (let i = 0; i < 42; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rx = 44 + rand() * 76;
      const ry = 18 + rand() * 28;
      const col = rand() > 0.45 ? 'rgba(42, 174, 188, 0.28)' : 'rgba(14, 96, 126, 0.26)';
      drawWrapped((ox, oy) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Crisp sunlit undulating horizontal ripple crests & delicate caustic shimmer streaks!
    for (let i = 0; i < 150; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const rw = 26 + rand() * 72;
      const rh = 2.0 + rand() * 3.2;
      const bright = rand() > 0.35;
      drawWrapped((ox, oy) => {
        const gx = x + ox;
        const gy = y + oy;
        const g = ctx.createLinearGradient(gx - rw / 2, gy, gx + rw / 2, gy);
        if (bright) {
          g.addColorStop(0, 'rgba(176, 244, 248, 0)');
          g.addColorStop(0.5, 'rgba(186, 248, 252, 0.34)');
          g.addColorStop(1, 'rgba(176, 244, 248, 0)');
        } else {
          g.addColorStop(0, 'rgba(10, 74, 98, 0)');
          g.addColorStop(0.5, 'rgba(10, 74, 98, 0.24)');
          g.addColorStop(1, 'rgba(10, 74, 98, 0)');
        }
        ctx.fillStyle = g;
        ctx.fillRect(gx - rw / 2, gy, rw, rh);
      });
    }
  }, 9, 9);
}

/** Sunlit Specular Water Glint & Caustic Sparkle Overlay Texture (transparent additive scrolling shimmer!) */
function getWaterSparkleTexture() {
  return cachedTex('xo_water_sparkle_v2', 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    let s = 211;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 110; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const rw = 14 + rand() * 44;
      const g = ctx.createLinearGradient(x - rw / 2, y, x + rw / 2, y);
      g.addColorStop(0, 'rgba(235, 255, 255, 0)');
      g.addColorStop(0.5, `rgba(240, 255, 255, ${(0.14 + rand() * 0.26).toFixed(2)})`);
      g.addColorStop(1, 'rgba(235, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - rw / 2, y, rw, 2 + rand() * 2.5);
    }
  }, 6, 6);
}

/** Striped Festive Awning Canvas Texture for the Distant Passing Trajinera Canopy */
function getTrajineraAwningTexture() {
  return cachedTex('xo_mini_awning_v2', 256, 256, (ctx, w, h) => {
    const stripes = ['#d63244', '#f8efe0', '#249892', '#f8efe0', '#f2b42e', '#f8efe0'];
    const sw = w / stripes.length;
    stripes.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(i * sw, 0, sw + 1, h);
    });
    // Subtle canvas weave shading
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = 'rgba(40, 20, 12, 0.06)';
      ctx.fillRect(0, y, w, 2);
    }
  });
}

/** Hand-Painted Miniature Trajinera Nameplate ("LUNA") */
function getMiniTrajineraSignTexture(label = 'LUNA') {
  return cachedTex(`xo_mini_sign_${label}`, 256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#cf2e40';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f6c844';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#fff6df';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, h / 2 + 2);
  });
}

/** Soft Translucent V-Shaped Boat Wake Ripple Texture trailing behind the passing Trajinera */
function getBoatWakeTexture() {
  return cachedTex('xo_boat_wake_v2', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Concentric feathered V-wake & hull foam arcs
    for (let k = 0; k < 4; k++) {
      const alpha = 0.34 - k * 0.07;
      ctx.strokeStyle = `rgba(235, 252, 255, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 5 - k;
      ctx.beginPath();
      ctx.moveTo(w * (0.28 - k * 0.05), h * 0.14);
      ctx.quadraticCurveTo(w * 0.5, h * (0.34 + k * 0.15), w * (0.72 + k * 0.05), h * 0.14);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(w / 2, h * 0.45, 16, w / 2, h * 0.45, w * 0.46);
    g.addColorStop(0, 'rgba(220, 252, 255, 0.24)');
    g.addColorStop(1, 'rgba(220, 252, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Floating Notched Emerald Water Lily Pad & Small Sunlit Blossom for Canal Shoreline Life */
function buildCanalWaterLily(radius = 0.45, withBloom = false) {
  const grp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, 0.24, Math.PI * 2 - 0.24, false);
  shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  const pad = new THREE.Mesh(geo, makeMat(0x3a8450, { roughness: 0.68 }));
  pad.position.y = 0.02;
  grp.add(pad);
  if (withBloom) {
    const pMat = makeMat(0xffa4c2, { roughness: 0.52 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), pMat);
      pet.position.set(Math.cos(a) * 0.06, 0.07, Math.sin(a) * 0.06);
      pet.rotation.order = 'YXZ';
      pet.rotation.y = -a + Math.PI / 2;
      pet.rotation.x = 0.85;
      grp.add(pet);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), makeMat(0xffe054));
    core.position.y = 0.08;
    grp.add(core);
  }
  return grp;
}

/** High-Craft Sculpted Passing Xochimilco Trajinera ("LUNA") with sloped folk-art hull, vaulted striped awning, floral arch, benches, punting pole & water wake! */
function buildDistantTrajinera(folkPanelMat, crimsonMat, tealMat, ochreMat) {
  const grp = new THREE.Group();
  const woodMat = makeMat(0x8e5928, { roughness: 0.72 });
  const awningMat = new THREE.MeshStandardMaterial({
    map: getTrajineraAwningTexture(),
    roughness: 0.76,
    side: THREE.DoubleSide,
  });

  // 1. Authentic Sloped-Bow Flat-Bottom Trajinera Hull (ExtrudeGeometry boat silhouette — NOT a rectangle box!)
  const hShape = new THREE.Shape();
  hShape.moveTo(-1.45, 0.0);
  hShape.lineTo(1.45, 0.0);
  hShape.lineTo(1.92, 0.44);
  hShape.lineTo(1.82, 0.54);
  hShape.lineTo(-1.82, 0.54);
  hShape.lineTo(-1.92, 0.44);
  hShape.closePath();
  const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 1.56, bevelEnabled: false });
  hGeo.translate(0, 0, -0.78);
  const hull = new THREE.Mesh(hGeo, folkPanelMat);
  hull.position.y = -0.04;
  grp.add(hull);

  // Inner wooden deck + crimson & marigold gunwale rails
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.08, 1.46), woodMat);
  deck.position.y = 0.42;
  grp.add(deck);
  for (const sz of [-0.79, 0.79]) {
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(3.66, 0.10, 0.09), crimsonMat);
    gunwale.position.set(0, 0.52, sz);
    grp.add(gunwale);
    const goldRail = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.06, 0.11), ochreMat);
    goldRail.position.set(0, 0.59, sz);
    grp.add(goldRail);
    // Interior wooden passenger benches
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.07, 0.24), tealMat);
    bench.position.set(0, 0.68, sz * 0.68);
    grp.add(bench);
  }
  // Tiny fiesta table centered inside the passing Trajinera
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.44), ochreMat);
  table.position.set(0, 0.84, 0);
  grp.add(table);
  const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.38, 6), woodMat);
  tLeg.position.set(0, 0.64, 0);
  grp.add(tLeg);

  // 2. Six Turned Canopy Posts + Vaulted Curved Striped Fiesta Awning Roof (NOT a flat plank!)
  for (const sx of [-1.12, 0, 1.12]) {
    for (const sz of [-0.72, 0.72]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.18, 8), tealMat);
      p.position.set(sx, 1.16, sz);
      grp.add(p);
    }
  }
  const canopyShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 2.48, 16, 1, true, 0, Math.PI),
    awningMat
  );
  canopyShell.rotation.z = Math.PI / 2;
  canopyShell.scale.set(0.42, 1.0, 1.0);
  canopyShell.position.set(0, 1.72, 0);
  grp.add(canopyShell);
  for (const sz of [-0.82, 0.82]) {
    const valance = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.11, 0.05), crimsonMat);
    valance.position.set(0, 1.70, sz);
    grp.add(valance);
  }

  // 3. Front Miniature Floral Arch & Hand-Painted "LUNA" Nameplate!
  const fArch = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.075, 8, 22, Math.PI), crimsonMat);
  fArch.rotation.y = Math.PI / 2;
  fArch.scale.set(1.0, 0.46, 1.0);
  fArch.position.set(1.24, 1.72, 0);
  grp.add(fArch);
  const miniColors = [0xff9f1c, 0xe83878, 0xf6c634, 0xff5a8a, 0xff9f1c];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI;
    const ros = buildFiestaRosette(miniColors[i % miniColors.length], 0xffe478, 0.34);
    ros.position.set(1.29, 1.72 + Math.sin(a) * 0.82 * 0.46, Math.cos(a) * 0.82);
    ros.rotation.y = Math.PI / 2;
    grp.add(ros);
  }
  const signMat = new THREE.MeshBasicMaterial({ map: getMiniTrajineraSignTexture('LUNA') });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.34, 1.05),
    [signMat, crimsonMat, ochreMat, ochreMat, ochreMat, ochreMat]
  );
  sign.position.set(1.26, 1.94, 0);
  grp.add(sign);

  // 4. Angled Wooden Punting Pole dipping cleanly into the water at the stern + Soft Translucent Water Wake!
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 2.75, 6), woodMat);
  pole.position.set(-1.65, 0.72, 0.42);
  pole.rotation.z = 0.42;
  grp.add(pole);

  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 3.2),
    new THREE.MeshBasicMaterial({
      map: getBoatWakeTexture(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  wake.rotation.x = -Math.PI / 2;
  wake.rotation.z = -Math.PI / 2;
  wake.position.set(-0.35, 0.03, 0);
  grp.add(wake);

  return grp;
}

/** Authentic Puebla Talavera-Domed Colonial Church Belfry & Glazed Mosaic Dome! */
function buildPueblaColonialChurch(ochreMat, goldMat) {
  const grp = new THREE.Group();
  const trimMat = makeMat(0xf5ead6, { roughness: 0.78 });
  const domeMat = new THREE.MeshStandardMaterial({ map: getTalaveraDomeTexture(), roughness: 0.30, metalness: 0.08 });
  const darkArch = makeMat(0x3a241c, { roughness: 0.90 });

  // Grounded bell tower base plunging below canal level
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.4, 3.8), ochreMat);
  tower.position.y = 2.7;
  grp.add(tower);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.28, 4.25), trimMat);
  cornice.position.y = 5.45;
  grp.add(cornice);

  // Rounded-top arched belfry niche with hanging golden church bell!
  const belfryRect = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.25, 0.16), darkArch);
  belfryRect.position.set(0, 3.65, 1.92);
  grp.add(belfryRect);
  const belfryArch = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.16, 16, 1, false, 0, Math.PI), darkArch);
  belfryArch.rotation.z = Math.PI / 2;
  belfryArch.rotation.y = Math.PI / 2;
  belfryArch.position.set(0, 4.26, 1.92);
  grp.add(belfryArch);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.44, 14), goldMat);
  bell.position.set(0, 4.18, 1.98);
  grp.add(bell);

  // Octagonal drum + Glazed Puebla Talavera Cobalt-and-Gold Dome + Lantern Cupola!
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.70, 1.80, 0.85, 8), trimMat);
  drum.position.y = 5.95;
  grp.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.72, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.y = 6.36;
  grp.add(dome);
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.56, 8), trimMat);
  cupola.position.y = 8.20;
  grp.add(cupola);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), goldMat);
  finial.position.y = 8.62;
  grp.add(finial);

  return grp;
}

/** Organic Sculpted Ribbed Saguaro Cactus (curved TubeGeometry arms + pink crown blossoms!) */
function buildSculptedSaguaro(scale = 1.0) {
  const grp = new THREE.Group();
  const cacMat = makeMat(0x468850, { roughness: 0.74 });
  const bloomMat = makeMat(0xff6b9d, { roughness: 0.55 });

  const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 2.2, 8, 14), cacMat);
  trunk.position.y = 1.3;
  grp.add(trunk);

  const armL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 1.12, 0),
    new THREE.Vector3(-0.62, 1.24, 0),
    new THREE.Vector3(-0.66, 1.95, 0),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(armL, 12, 0.16, 10, false), cacMat));
  const capL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), cacMat);
  capL.position.set(-0.66, 1.95, 0);
  grp.add(capL);

  const armR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 1.36, 0),
    new THREE.Vector3(0.58, 1.48, 0),
    new THREE.Vector3(0.62, 2.18, 0),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(armR, 12, 0.15, 10, false), cacMat));
  const capR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), cacMat);
  capR.position.set(0.62, 2.18, 0);
  grp.add(capR);

  // Cute pink cactus crown flowers
  [[0, 2.52, 0], [-0.66, 2.12, 0], [0.62, 2.34, 0]].forEach(([bx, by, bz]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bloomMat);
    b.position.set(bx, by, bz);
    grp.add(b);
  });

  grp.scale.setScalar(scale);
  return grp;
}

// ==================== MAIN HIGH-CRAFT XOCHIMILCO TRAJINERA CANAL BUILDER ====================
export function buildDetailedTalaveraSunPlazaWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. LIVING, SPARKLING SUNLIT TURQUOISE XOCHIMILCO CANAL WATER (rich caustic ripples + scrolling sun sparkles + lily pads!)
  const waterTex = getSunlitCanalWaterTexture();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    roughness: 0.14,
    metalness: 0.16,
  });
  group.add(buildGroundDisk(waterMat, { radius: 74, y: -0.85 }));

  // Secondary scrolling sunlit specular sparkle & caustic shimmer sheet drifting smoothly across the canal!
  const sparkleTex = getWaterSparkleTexture();
  const sparkleMat = new THREE.MeshBasicMaterial({
    map: sparkleTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparklePlane = new THREE.Mesh(new THREE.PlaneGeometry(52, 58), sparkleMat);
  sparklePlane.rotation.x = -Math.PI / 2;
  sparklePlane.position.set(0, -0.825, -16);
  group.add(sparklePlane);

  // Subtle shoreline dark-teal depth shadow strips hugging both stone canal embankments!
  const bankShadeMat = new THREE.MeshBasicMaterial({ color: 0x0b4c5e, transparent: true, opacity: 0.32, depthWrite: false });
  [-11.2, 11.2].forEach((bx) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 48), bankShadeMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(bx, -0.82, -12);
    group.add(strip);
  });

  // Floating notched emerald water-lily pads & tiny pink blossoms dotting the sunlit canal!
  [
    [-8.6, -5.8, 0.54, true], [-7.5, -7.2, 0.44, false], [-9.2, -11.4, 0.58, true],
    [8.4, -6.2, 0.52, true], [7.2, -8.4, 0.42, false], [9.0, -12.6, 0.56, true],
    [-4.8, -11.8, 0.48, true], [2.4, -10.5, 0.44, false], [-6.2, -16.8, 0.50, true],
  ].forEach(([lx, lz, lr, hasBloom], idx) => {
    const lily = buildCanalWaterLily(lr, hasBloom);
    lily.position.set(lx, -0.835, lz);
    lily.rotation.y = idx * 1.25;
    group.add(lily);
  });

  animItems.push((t) => {
    waterTex.offset.x = Math.sin(t * 0.14) * 0.08 + t * 0.014;
    waterTex.offset.y = t * 0.022;
    sparkleTex.offset.x = -t * 0.020 + Math.cos(t * 0.22) * 0.05;
    sparkleTex.offset.y = t * 0.032;
    sparkleMat.opacity = 0.48 + Math.sin(t * 1.6) * 0.10;
  });

  const talaveraMat = new THREE.MeshStandardMaterial({ map: getTalaveraPlazaTexture(), roughness: 0.72 });
  const deckWoodMat = new THREE.MeshStandardMaterial({ map: getWoodDeckPlankTexture('#dda850', '#966422', [4, 3]), roughness: 0.74 });
  const folkPanelMat = new THREE.MeshStandardMaterial({ map: getTrajineraFolkPanelTexture(), roughness: 0.56 });
  const winMat = new THREE.MeshStandardMaterial({ map: getColonialWindowTexture(), roughness: 0.65 });
  const tileMat = new THREE.MeshStandardMaterial({ map: getTerracottaTileTexture(), roughness: 0.74 });

  const crimsonMat = makeMat(0xcf3042, { roughness: 0.54 });
  const tealMat = makeMat(0x22928c, { roughness: 0.56 });
  const ochreMat = makeMat(0xeeb038, { roughness: 0.72 });
  const coralMat = makeMat(0xe46e54, { roughness: 0.76 });
  const goldMat = makeMat(0xf0c24b, { roughness: 0.30, metalness: 0.72 });

  // 2. HERO PERCH: HAND-PAINTED MEXICAN XOCHIMILCO TRAJINERA FLOWER BOAT ("GATO", flush deck at y = 0!)
  const boat = new THREE.Group();
  const hullBot = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.82, 5.2), folkPanelMat);
  hullBot.position.set(0, -0.56, 0.05);
  boat.add(hullBot);
  const hullStripeA = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.20, 5.5), crimsonMat);
  hullStripeA.position.set(0, -0.24, 0.05);
  boat.add(hullStripeA);
  const hullStripeB = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.12, 5.62), ochreMat);
  hullStripeB.position.set(0, -0.10, 0.05);
  boat.add(hullStripeB);

  // Turned wooden teal & saffron side safety railings along the Trajinera edges
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 4.6), tealMat);
    rail.position.set(side * 4.18, 0.58, 0.05);
    boat.add(rail);
    for (const pz of [-1.8, -0.6, 0.6, 1.8]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.58, 8), ochreMat);
      p.position.set(side * 4.18, 0.30, pz);
      boat.add(p);
    }
    const bow = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 4.9), tealMat);
    bow.position.set(side * 4.95, -0.24, 0.05);
    bow.rotation.z = side * 0.28;
    boat.add(bow);
  }

  // Varnished cedar plank deck (flush at y = -0.015) + Woven Mexican Serape Runner Rug proudly visible at y = +0.004!
  const boatDeck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 5.0), deckWoodMat);
  boatDeck.position.set(0, -0.045, 0.05);
  boatDeck.receiveShadow = true;
  boat.add(boatDeck);

  const serapeMat = new THREE.MeshStandardMaterial({ map: getMexicanSerapeMatTexture(), roughness: 0.84 });
  const serapeRug = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.028, 3.9), serapeMat);
  serapeRug.position.set(0, -0.004, 0.05);
  serapeRug.receiveShadow = true;
  boat.add(serapeRug);

  // Iconic Overhead Xochimilco Floral Arch & Hand-Painted "GATO" Signboard (wide airy span framing the broad lagoon!)
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 2.55, 10), tealMat);
    post.position.set(side * 3.85, 1.28, -2.25);
    boat.add(post);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.22, 10), ochreMat);
    band.position.set(side * 3.85, 1.92, -2.25);
    boat.add(band);
  }
  const floralArch = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.18, 12, 38, Math.PI), crimsonMat);
  floralArch.scale.set(1.0, 0.34, 1.0);
  floralArch.position.set(0, 2.48, -2.25);
  boat.add(floralArch);

  const rosettePalette = [0xff9f1c, 0xe83878, 0xf6c634, 0xff5a8a, 0xff7b28];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    const fx = Math.cos(a) * 3.85;
    const fy = 2.48 + Math.sin(a) * 3.85 * 0.34;
    const ros = buildFiestaRosette(rosettePalette[i % rosettePalette.length], 0xffe478, 0.84 + (i % 2) * 0.12);
    ros.position.set(fx, fy + 0.05, -2.14);
    boat.add(ros);
  }

  const gatoTex = getGatoSignTexture();
  const gatoBoard = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.84, 0.14),
    [ochreMat, ochreMat, ochreMat, ochreMat, new THREE.MeshBasicMaterial({ map: gatoTex }), crimsonMat]
  );
  gatoBoard.position.set(0, 2.94, -2.12);
  boat.add(gatoBoard);

  // Hand-Painted Puebla Talavera Planter (front-left) & Terracotta Cántaro Lime Set (front-right)!
  const planterL = buildTalaveraPlanterPot();
  planterL.position.set(-3.45, 0.01, 1.65);
  boat.add(planterL);

  const cantaroR = buildTerracottaCantaroSet();
  cantaroR.position.set(3.38, 0.01, 1.62);
  cantaroR.rotation.y = -0.35;
  boat.add(cantaroR);
  group.add(boat);

  // 3. WIDE, OPEN SUNLIT XOCHIMILCO CANAL LAGOON, TALAVERA EMBANKMENTS & COLONIAL HOUSES!
  for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.6, 48), talaveraMat);
    bank.position.set(side * 17.5, -0.75, -12.0);
    group.add(bank);

    const bankPalette = side < 0 ? [coralMat, ochreMat, tealMat] : [tealMat, coralMat, ochreMat];
    for (let h = 0; h < 3; h++) {
      const hz = -6.5 - h * 6.8;
      const hh = 4.6 + (h % 2) * 1.05;
      const detailedHouse = buildColonialCanalHouse({
        width: 5.6,
        height: hh,
        depth: 5.2,
        wallMat: bankPalette[h],
        winMat,
        tileMat,
        faceSide: -side,
      });
      detailedHouse.position.set(side * 16.2, 0.04, hz);
      group.add(detailedHouse);

      // Weathered wooden canal mooring pilings along the wider canal shoreline with draped hemp ropes!
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.42, 8), makeMat(0x6b4528, { roughness: 0.86 }));
      piling.position.set(side * 11.3, -0.32, hz + 1.6);
      group.add(piling);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.036, 6, 12), makeMat(0xc9a568, { roughness: 0.92 }));
      rope.rotation.x = Math.PI / 2;
      rope.position.set(side * 11.3, 0.16, hz + 1.6);
      group.add(rope);
      if (h < 2) {
        const nextZ = -6.5 - (h + 1) * 6.8 + 1.6;
        const rc = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 11.3, 0.14, hz + 1.6),
          new THREE.Vector3(side * 11.22, -0.42, (hz + 1.6 + nextZ) * 0.5),
          new THREE.Vector3(side * 11.3, 0.14, nextZ),
        ]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(rc, 14, 0.034, 6, false), makeMat(0xc49e60, { roughness: 0.92 })));
      }
    }
  }

  // 4. EXPANSIVE ARCHED STONE CANAL BRIDGE, PUEBLA TALAVERA CHURCH & PASSING DISTANT TRAJINERA!
  const bridge = buildArchedStoneCanalBridge();
  bridge.position.set(0, -0.85, -21.8);
  group.add(bridge);

  const church = buildPueblaColonialChurch(ochreMat, goldMat);
  church.position.set(-7.6, -0.85, -26.8);
  church.scale.setScalar(0.84);
  group.add(church);

  // Sculpted High-Craft Passing Trajinera ("LUNA") gliding gracefully across the sparkling right lagoon!
  const farBoat = buildDistantTrajinera(folkPanelMat, crimsonMat, tealMat, ochreMat);
  farBoat.position.set(4.8, -0.85, -13.8);
  farBoat.rotation.y = -2.42;
  farBoat.scale.setScalar(1.06);
  group.add(farBoat);

  // Organic Sculpted Ribbed Saguaro Cacti & sunlit shoreline accents flanking the spacious banks!
  [[-12.2, 0.04, -10.0, 1.05], [12.2, 0.04, -10.2, 1.08]].forEach(([cx, cy, cz, s]) => {
    const cac = buildSculptedSaguaro(s);
    cac.position.set(cx, cy, cz);
    group.add(cac);
  });

  // 5. FESTIVE LACE-CUT PAPEL PICADO BANNERS SWEEPING HIGH ACROSS THE WIDE SUNLIT LAGOON!
  const cordMat = makeMat(0x4c362e, { roughness: 0.65 });
  const flags = [];
  const flagColors = ['#ff4d79', '#38b6ff', '#ffc436', '#45c486', '#a35bff', '#ff7b38'];
  [[-8.8, 5.25, 0.72], [-15.8, 5.45, 0.80]].forEach(([fz, fy, sagAmp], rowIdx) => {
    const cordPts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      cordPts.push(new THREE.Vector3(-13.4 + t * 26.8, fy - Math.sin(t * Math.PI) * sagAmp, fz));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 28, 0.024, 6, false), cordMat));
    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16;
      const x = -12.6 + t * 25.2;
      const sag = Math.sin(t * Math.PI) * sagAmp;
      const fl = new THREE.Mesh(
        new THREE.PlaneGeometry(0.84, 0.66),
        new THREE.MeshBasicMaterial({
          map: getPapelPicadoTexture(flagColors[(i + rowIdx * 2) % flagColors.length]),
          transparent: true,
          side: THREE.DoubleSide,
          alphaTest: 0.3,
        })
      );
      fl.position.set(x, fy - 0.36 - sag, fz);
      fl.userData = { phase: i * 0.55 + rowIdx * 1.4 };
      group.add(fl);
      flags.push(fl);
    }
  });

  // Soft distant sunlit Sierra Madre mountain horizon peaking gracefully behind the wide arched bridge!
  const ridgeGeo = new THREE.PlaneGeometry(148, 13.0, 64, 2);
  const rPos = ridgeGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const y = rPos.getY(i);
    if (y > 0) {
      rPos.setY(i, 3.8 + Math.sin(x * 0.075) * 1.85 + Math.cos(x * 0.16 + 0.9) * 0.92);
    }
  }
  ridgeGeo.computeVertexNormals();
  const farRidge = new THREE.Mesh(ridgeGeo, makeMat(0x7ca2b4, { roughness: 0.96 }));
  farRidge.position.set(0, -0.4, -39);
  group.add(farRidge);

  const clouds = addSoftClouds(group, 0xffffff, 0.88, 6.8, 6);
  animItems.push((t) => {
    flags.forEach((fl) => (fl.rotation.x = Math.sin(t * 2.4 + fl.userData.phase) * 0.20));
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.14 + c.userData.phase) * 0.65));
    farBoat.position.x = 4.8 + Math.sin(t * 0.22) * 0.95;
    farBoat.position.y = -0.85 + Math.sin(t * 1.3) * 0.035;
    farBoat.rotation.z = Math.sin(t * 1.1) * 0.022;
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
