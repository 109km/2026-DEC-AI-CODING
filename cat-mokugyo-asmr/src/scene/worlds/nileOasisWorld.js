import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getWoodDeckPlankTexture,
  getHieroglyphWallTexture,
  normalizeShapeUVs,
  buildGroundDisk,
  addStarfield,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  buildMilkyWayBand,
} from './worldDetailBuilders.js';

const noTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (noTexCache[key]) return noTexCache[key];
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
  noTexCache[key] = tex;
  return tex;
}

/** Royal Midnight-Lapis & Gold Starlight Barge Carpet resting cleanly on the Pharaoh's Solar Barge deck! */
function getNileBargeCarpetTexture() {
  return cachedTex('no_barge_carpet_v2', 512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 24, w / 2, h / 2, w * 0.62);
    g.addColorStop(0, '#1e4273');
    g.addColorStop(0.68, '#163259');
    g.addColorStop(1, '#0e2240');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle woven gold star-lattice pattern
    ctx.strokeStyle = 'rgba(240, 200, 96, 0.14)';
    ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + h, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }

    // Ornate turquoise & gold Egyptian lotus mosaic border
    ctx.strokeStyle = '#ebc052';
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.strokeStyle = '#2b9390';
    ctx.lineWidth = 5;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = '#f4d274';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Central golden crescent & star medallion framing the cat's cushion
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(242, 204, 102, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#f0c456' : '#31a39c';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 138, cy + Math.sin(a) * 138, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Painted Philae Temple Cavetto Cornice with Winged Solar Disc (有翼太阳轮) & Lotus Fluting! */
function getWingedSunCorniceTexture() {
  return cachedTex('no_winged_cornice_v2', 512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#c8aa7a';
    ctx.fillRect(0, 0, w, h);

    // Upper polychrome cavetto reed flutes (lapis, turquoise, ochre, red)
    const cols = ['#1f4b82', '#2b8682', '#d49d3a', '#a83c2c'];
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = cols[(x / 16) % cols.length];
      ctx.fillRect(x + 2, 6, 12, 34);
    }
    // Gold torus roll molding
    ctx.fillStyle = '#e5b84c';
    ctx.fillRect(0, 44, w, 10);

    // Lower limestone architrave with central Winged Sun Disc of Horus!
    ctx.fillStyle = '#d4b888';
    ctx.fillRect(0, 54, w, h - 54);
    const cx = w / 2;
    const cy = 90;
    // Outstretched falcon wings
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#1f4d85';
      ctx.beginPath();
      ctx.moveTo(cx + side * 16, cy - 12);
      ctx.quadraticCurveTo(cx + side * 120, cy - 22, cx + side * 195, cy - 4);
      ctx.quadraticCurveTo(cx + side * 115, cy + 16, cx + side * 16, cy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f0c85c';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Central glowing solar disc
    ctx.fillStyle = '#f2be42';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b03424';
    ctx.lineWidth = 3;
    ctx.stroke();
  });
}

/** Soft Organic Flickering Torch Flame Texture (white-gold core -> amber -> feathered orange tip) */
function getNileFlameTexture() {
  return cachedTex('no_flame_v2', 128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const drawDrop = (cx, botY, topY, halfW, stops) => {
      const g = ctx.createLinearGradient(0, botY, 0, topY);
      stops.forEach(([st, col]) => g.addColorStop(st, col));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.bezierCurveTo(cx + halfW * 1.15, botY - (botY - topY) * 0.42, cx + halfW, botY, cx, botY);
      ctx.bezierCurveTo(cx - halfW, botY, cx - halfW * 1.15, botY - (botY - topY) * 0.42, cx, topY);
      ctx.closePath();
      ctx.fill();
    };
    drawDrop(w * 0.5, h * 0.94, h * 0.06, w * 0.36, [
      [0.0, 'rgba(255, 112, 28, 0.92)'],
      [0.45, 'rgba(255, 162, 42, 0.85)'],
      [0.82, 'rgba(255, 194, 68, 0.40)'],
      [1.0, 'rgba(255, 194, 68, 0.0)'],
    ]);
    drawDrop(w * 0.5, h * 0.92, h * 0.25, w * 0.22, [
      [0.0, 'rgba(255, 218, 96, 0.96)'],
      [0.55, 'rgba(255, 244, 158, 0.86)'],
      [1.0, 'rgba(255, 244, 158, 0.0)'],
    ]);
    drawDrop(w * 0.5, h * 0.90, h * 0.54, w * 0.12, [
      [0.0, 'rgba(255, 253, 230, 1.0)'],
      [1.0, 'rgba(255, 250, 200, 0.0)'],
    ]);
  });
}

/** Moonlit Feathery Date Palm Frond Texture (deep moonlit oasis emerald-teal pinnate leaflets!) */
function getNightPalmFrondTexture() {
  return cachedTex('no_night_palm_v2', 128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#385440';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, h);
    ctx.quadraticCurveTo(w * 0.52, h * 0.45, w / 2, 8);
    ctx.stroke();

    const cols = ['#24463b', '#2f5948', '#3c6e58', '#1c3830'];
    for (let y = 18; y < h - 18; y += 9) {
      const t = y / h;
      const span = Math.sin(t * Math.PI) * (w * 0.44) + 8;
      for (const side of [-1, 1]) {
        ctx.fillStyle = cols[(y + (side > 0 ? 1 : 0)) % cols.length];
        ctx.beginPath();
        ctx.moveTo(w / 2, y);
        ctx.quadraticCurveTo(w / 2 + side * span * 0.55, y - 5, w / 2 + side * span, y + 6);
        ctx.quadraticCurveTo(w / 2 + side * span * 0.45, y + 4, w / 2, y + 4);
        ctx.fill();
      }
    }
  });
}

/** Painterly Broken Moonlight Ripple Reflection Texture (zero rectangular box edge!) */
function getMoonWaterShimmerTexture() {
  return cachedTex('no_moon_shimmer_v2', 256, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    let s = 91;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 62; i++) {
      const t = i / 61;
      const y = 18 + t * (h - 36);
      const env = Math.sin(t * Math.PI);
      const barW = (32 + rand() * 88) * (0.45 + 0.55 * env);
      const barX = w / 2 + (rand() - 0.5) * 44 * env - barW / 2;
      const alpha = (0.12 + rand() * 0.34) * env;
      const g = ctx.createLinearGradient(barX, y, barX + barW, y);
      g.addColorStop(0, 'rgba(255, 236, 174, 0)');
      g.addColorStop(0.5, `rgba(255, 240, 184, ${alpha.toFixed(2)})`);
      g.addColorStop(1, 'rgba(255, 236, 174, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(barX, y, barW, 3 + rand() * 4.5);
    }
  });
}

function getFeatheredMoonHaloTexture() {
  return cachedTex('no_moon_halo_v2', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * 0.46);
    g.addColorStop(0.0, 'rgba(255, 244, 198, 0.72)');
    g.addColorStop(0.36, 'rgba(255, 224, 146, 0.28)');
    g.addColorStop(0.76, 'rgba(186, 212, 245, 0.06)');
    g.addColorStop(1.0, 'rgba(186, 212, 245, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Sculpted Multi-Petal Golden Papyrus-Lotus Finial for the Pharaoh's Solar Barge Prow & Stern! */
function buildGoldenLotusFinial(goldMat, lapisMat) {
  const grp = new THREE.Group();
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.16, 0.22, 0.09, 0.56);
  petalShape.quadraticCurveTo(0, 0.72, -0.09, 0.56);
  petalShape.quadraticCurveTo(-0.16, 0.22, 0, 0);
  const pGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.03, bevelEnabled: false });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(pGeo, goldMat);
    p.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14);
    p.rotation.order = 'YXZ';
    p.rotation.y = -a + Math.PI / 2;
    p.rotation.x = 0.65;
    grp.add(p);
  }
  const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 1), lapisMat);
  jewel.position.y = 0.34;
  grp.add(jewel);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18), goldMat);
  collar.rotation.x = Math.PI / 2;
  grp.add(collar);
  return grp;
}

/** Sculpted Gilded-Bronze Egyptian Barge Torch Brazier with soft flickering teardrop flames! */
function buildBargeTorchBrazier(goldMat, flameMat) {
  const grp = new THREE.Group();
  const bronzeMat = makeMat(0x523924, { roughness: 0.44, metalness: 0.65 });
  const emberMat = makeEmissiveMat(0xff7224, 0xff480a, 1.2, 0.65);

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.08, 12), goldMat);
  foot.position.y = 0.04;
  grp.add(foot);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.48, 10), bronzeMat);
  stem.position.y = 0.30;
  grp.add(stem);
  const bowlPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0.02),
    new THREE.Vector2(0.22, 0.12),
    new THREE.Vector2(0.26, 0.22),
    new THREE.Vector2(0.21, 0.22),
    new THREE.Vector2(0.16, 0.12),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 18), bronzeMat);
  bowl.position.y = 0.50;
  grp.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 20), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.71;
  grp.add(rim);
  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), emberMat);
  coals.scale.set(1, 0.38, 1);
  coals.position.y = 0.69;
  grp.add(coals);

  const flames = [];
  [[0, 0.28, 0.48, 0], [Math.PI / 2, 0.26, 0.44, 1.7]].forEach(([ry, fw, fh, phase]) => {
    const geo = new THREE.PlaneGeometry(fw, fh);
    geo.translate(0, fh * 0.46, 0);
    const f = new THREE.Mesh(geo, flameMat);
    f.position.y = 0.68;
    f.rotation.y = ry;
    f.userData = { phase };
    grp.add(f);
    flames.push(f);
  });

  grp.userData.flames = flames;
  return grp;
}

/** Sculpted Egyptian Papyrus-Bundle Column with painted collar bands & flared lotus capital! */
function buildPhilaeColumn(height = 3.25) {
  const grp = new THREE.Group();
  const sandMat = makeMat(0xcbb086, { roughness: 0.84 });
  const lapisMat = makeMat(0x215088, { roughness: 0.55 });
  const goldMat = makeMat(0xebb948, { roughness: 0.32, metalness: 0.70 });
  const tealMat = makeMat(0x28847e, { roughness: 0.58 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.28, 14), sandMat);
  base.position.y = 0.14;
  grp.add(base);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, height - 0.78, 14), sandMat);
  shaft.position.y = 0.28 + (height - 0.78) * 0.5;
  grp.add(shaft);
  [0.24, 0.50, 0.76].forEach((f, idx) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.275, 0.14, 14),
      idx === 0 ? lapisMat : idx === 1 ? goldMat : tealMat
    );
    band.position.y = height * f;
    grp.add(band);
  });
  // Flared bell-shaped lotus capital (LatheGeometry!)
  const capPts = [
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.26, 0.16),
    new THREE.Vector2(0.42, 0.36),
    new THREE.Vector2(0.48, 0.44),
    new THREE.Vector2(0.36, 0.46),
  ];
  const cap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 16), sandMat);
  cap.position.y = height - 0.56;
  grp.add(cap);
  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.68), sandMat);
  abacus.position.y = height - 0.06;
  grp.add(abacus);
  return grp;
}

/** Authentic Illuminated Philae Island Kiosk of Trajan (菲莱岛星夜神殿) with Winged Sun Cornice, Screen Walls & Inner Torch Shrine! */
function buildPhilaeIslandKiosk(goldMat, flameMat) {
  const grp = new THREE.Group();
  const sandMat = makeMat(0xcbb086, { roughness: 0.84 });
  const quayMat = makeMat(0x9a8564, { roughness: 0.90 });
  const hieroMat = new THREE.MeshStandardMaterial({ map: getHieroglyphWallTexture(), roughness: 0.84 });
  const corniceMat = new THREE.MeshStandardMaterial({ map: getWingedSunCorniceTexture(), roughness: 0.72 });

  // Grounded stepped sandstone river quay plunging cleanly into the Nile below y=0!
  const quay = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.85, 5.4), quayMat);
  quay.position.y = 0.25;
  grp.add(quay);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.34, 4.6), sandMat);
  deck.position.y = 1.28;
  grp.add(deck);

  // 8 Sculpted Papyrus Columns + Carved Intercolumnar Low Screen Walls (leaving central portal open!)
  const xs = [-3.3, -1.1, 1.1, 3.3];
  xs.forEach((cx) => {
    for (const cz of [1.55, -1.55]) {
      const col = buildPhilaeColumn(3.3);
      col.position.set(cx, 1.44, cz);
      grp.add(col);
    }
  });
  // Carved hieroglyphic low screen walls between outer columns
  [-2.2, 2.2].forEach((sx) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.35, 0.26), hieroMat);
    wall.position.set(sx, 2.12, 1.55);
    grp.add(wall);
  });
  [-3.3, 3.3].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.35, 2.7), hieroMat);
    sideWall.position.set(sx, 2.12, 0);
    grp.add(sideWall);
  });

  // 4-sided Flared Egyptian Cavetto Cornice Architrave with Winged Sun Disc!
  const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.82, 0.52), [sandMat, sandMat, sandMat, sandMat, corniceMat, sandMat]);
  frontBeam.position.set(0, 5.12, 1.58);
  grp.add(frontBeam);
  const backBeam = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.72, 0.48), sandMat);
  backBeam.position.set(0, 5.08, -1.58);
  grp.add(backBeam);
  [-3.45, 3.45].forEach((sx) => {
    const sBeam = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 3.6), sandMat);
    sBeam.position.set(sx, 5.08, 0);
    grp.add(sBeam);
  });
  // Flared cavetto cap molding crowning the open roof rim
  const crown = new THREE.Mesh(new THREE.BoxGeometry(8.65, 0.22, 3.95), sandMat);
  crown.position.set(0, 5.58, 0);
  grp.add(crown);

  // Warm Inner Sanctuary Golden Isis Altar & Twin Flickering Temple Torches (replaces old floating yellow ball!)
  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.96, 0.82), hieroMat);
  altar.position.set(0, 1.92, -0.35);
  grp.add(altar);
  const sunDisc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 20), goldMat);
  sunDisc.position.set(0, 2.86, -0.35);
  grp.add(sunDisc);
  const innerFlames = [];
  [-1.05, 1.05].forEach((tx, idx) => {
    const torch = buildBargeTorchBrazier(goldMat, flameMat);
    torch.scale.setScalar(0.88);
    torch.position.set(tx, 1.44, 0.15);
    grp.add(torch);
    (torch.userData.flames || []).forEach((f) => {
      f.userData.phase += idx * 2.1;
      innerFlames.push(f);
    });
  });

  // Soft warm amber sanctuary glow lighting the Philae colonnade from within!
  const templeGlow = new THREE.PointLight(0xffa644, 2.2, 11, 1.6);
  templeGlow.position.set(0, 2.8, 0.2);
  grp.add(templeGlow);

  grp.userData.flames = innerFlames;
  return grp;
}

/** Graceful Moonlit Nile Felucca Sailboat with curved wooden hull, billowing lateen sail & bow lantern! */
function buildNileFelucca(hullMat, goldMat) {
  const grp = new THREE.Group();
  const hShape = new THREE.Shape();
  hShape.moveTo(-1.8, 0);
  hShape.quadraticCurveTo(-0.8, 0.56, 0, 0.56);
  hShape.quadraticCurveTo(0.8, 0.56, 1.95, 0);
  hShape.quadraticCurveTo(0.8, -0.56, 0, -0.56);
  hShape.quadraticCurveTo(-0.8, -0.56, -1.8, 0);
  const hGeo = new THREE.ExtrudeGeometry(hShape, { depth: 0.42, bevelEnabled: false });
  hGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hGeo, hullMat);
  hull.position.y = 0.24;
  grp.add(hull);

  // Angled mast + sweeping lateen yard spar
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 3.0, 8), makeMat(0x6e4728));
  mast.position.set(-0.08, 1.62, 0);
  mast.rotation.z = -0.10;
  grp.add(mast);

  const sparCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 1.05, 0),
    new THREE.Vector3(0.15, 2.45, 0),
    new THREE.Vector3(1.15, 3.85, 0),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(sparCurve, 12, 0.025, 6, false), makeMat(0x7c5330)));

  // Gracefully billowing curved lateen linen sail!
  const sailGeo = new THREE.BufferGeometry();
  const sVerts = [];
  const sIdx = [];
  const nu = 8;
  const nv = 8;
  const pA = new THREE.Vector3(-1.35, 1.05, 0);
  const pB = new THREE.Vector3(1.15, 3.85, 0);
  const pC = new THREE.Vector3(0.95, 0.82, 0);
  for (let i = 0; i <= nu; i++) {
    for (let j = 0; j <= nv; j++) {
      const u = i / nu;
      const v = j / nv;
      const wA = 1 - u;
      const wB = u * (1 - v);
      const wC = u * v;
      const x = pA.x * wA + pB.x * wB + pC.x * wC;
      const y = pA.y * wA + pB.y * wB + pC.y * wC;
      const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.42;
      sVerts.push(x, y, belly);
    }
  }
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + 1;
      const c = a + (nv + 1);
      const d = c + 1;
      sIdx.push(a, c, b, b, c, d);
    }
  }
  sailGeo.setAttribute('position', new THREE.Float32BufferAttribute(sVerts, 3));
  sailGeo.setIndex(sIdx);
  sailGeo.computeVertexNormals();
  const sail = new THREE.Mesh(
    sailGeo,
    makeMat(0xf4ead4, { roughness: 0.78, side: THREE.DoubleSide })
  );
  grp.add(sail);

  // Tiny warm glowing lantern on the felucca bow
  const bowLan = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), makeEmissiveMat(0xffe9a8, 0xff9b38, 1.2, 0.3));
  bowLan.position.set(1.62, 0.52, 0);
  grp.add(bowLan);
  const bowPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.36, 6), goldMat);
  bowPost.position.set(1.62, 0.34, 0);
  grp.add(bowPost);

  return grp;
}

/** Sculpted Moonlit Oasis Date Palm (curved trunk + arched feathery pinnate fronds, clamped t >= 0!) */
function buildMoonlitDatePalm(scale = 1.0, leanX = 0.45) {
  const grp = new THREE.Group();
  const trunkMat = makeMat(0x523c2a, { roughness: 0.94 });
  const frondMat = new THREE.MeshStandardMaterial({
    map: getNightPalmFrondTexture(),
    transparent: true,
    alphaTest: 0.22,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.2, 0),
    new THREE.Vector3(leanX * 0.3, 1.5, 0.08),
    new THREE.Vector3(leanX * 0.78, 3.0, -0.06),
    new THREE.Vector3(leanX, 4.1, 0),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.14, 7, false), trunkMat));

  const frondGeo = new THREE.PlaneGeometry(0.98, 2.4, 2, 6);
  frondGeo.translate(0, 1.2, 0);
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const y = fPos.getY(i);
    const t = Math.max(0, Math.min(1, y / 2.4));
    fPos.setZ(i, Math.pow(t, 1.65) * 1.18);
    fPos.setY(i, y - Math.pow(t, 2.1) * 0.76);
  }
  frondGeo.computeVertexNormals();

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const f = new THREE.Mesh(frondGeo, frondMat);
    f.position.set(leanX, 4.02, 0);
    f.rotation.order = 'YXZ';
    f.rotation.y = a;
    f.rotation.x = 0.56 + (i % 2) * 0.22;
    grp.add(f);
  }
  grp.scale.setScalar(scale);
  return grp;
}

/** Organic Displaced Oasis Sandstone Island Bank with river boulders & papyrus water reeds! */
function buildOasisIslandBank(scale = 1.0, seed = 1) {
  const grp = new THREE.Group();
  const bankMat = makeMat(0x7c694c, { roughness: 0.94 });
  const rockMat = makeMat(0x635748, { roughness: 0.90 });
  const reedMat = makeMat(0x2e5b46, { roughness: 0.78 });

  const geo = new THREE.SphereGeometry(2.3 * scale, 18, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const bump = 1 + Math.sin(a * 3 + seed) * 0.18 + Math.cos(a * 5 - seed) * 0.10;
    pos.setXYZ(i, x * bump * 1.25, y * 0.24, z * bump * 0.98);
  }
  geo.computeVertexNormals();
  grp.add(new THREE.Mesh(geo, bankMat));

  // River boulders & Nile papyrus reeds hugging the waterline
  [[-1.1, 0.08, 0.75, 0.55], [1.0, 0.06, 0.68, 0.45], [0.2, 0.05, 1.15, 0.40]].forEach(([rx, ry, rz, rs], idx) => {
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rs * scale, 1), rockMat);
    r.scale.set(1.2, 0.58, 0.95);
    r.position.set(rx * scale, ry, rz * scale);
    r.rotation.y = idx * 1.2 + seed;
    grp.add(r);
  });
  // Feathery Egyptian Papyrus Reeds (slender stalk + authentic flared papyrus umbel tuft — never bare spikes!)
  const umbelMat = makeMat(0x3a7054, { roughness: 0.76 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 1.3 - 0.15 + seed * 0.5;
    const rad = (1.45 + (i % 3) * 0.18) * scale;
    const h = (0.85 + (i % 3) * 0.22) * scale;
    const bx = Math.cos(a) * rad;
    const bz = Math.sin(a) * rad * 0.85;
    const leanZ = (i % 2 ? 1 : -1) * 0.12;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.016 * scale, 0.024 * scale, h, 5), reedMat);
    stalk.position.set(bx, h * 0.44, bz);
    stalk.rotation.z = leanZ;
    grp.add(stalk);
    const umbel = new THREE.Mesh(new THREE.ConeGeometry(0.14 * scale, 0.18 * scale, 7), umbelMat);
    umbel.rotation.x = Math.PI;
    umbel.rotation.z = leanZ;
    umbel.position.set(bx - Math.sin(leanZ) * h * 0.45, h * 0.90, bz);
    grp.add(umbel);
  }
  return grp;
}

/** Moonlit Floating Blue Nile Lotus (蓝睡莲) on notched emerald pad */
function buildBlueNileLotus(radius = 0.55) {
  const grp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, 0.22, Math.PI * 2 - 0.22, false);
  shape.lineTo(0, 0);
  const pGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
  pGeo.rotateX(Math.PI / 2);
  const pad = new THREE.Mesh(pGeo, makeMat(0x285c48, { roughness: 0.70 }));
  pad.position.y = 0.025;
  grp.add(pad);

  const petalMat = makeEmissiveMat(0x7cb8ff, 0x3b78d4, 0.45, 0.48);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 5), petalMat);
    pet.position.set(Math.cos(a) * 0.08, 0.10, Math.sin(a) * 0.08);
    pet.rotation.order = 'YXZ';
    pet.rotation.y = -a + Math.PI / 2;
    pet.rotation.x = 0.72;
    grp.add(pet);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), makeEmissiveMat(0xffe478, 0xffb832, 0.8, 0.4));
  core.position.y = 0.11;
  grp.add(core);
  return grp;
}

// ==================== MAIN HIGH-CRAFT STARRY NILE OASIS BUILDER ====================
export function buildDetailedStarryNileOasisWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Shimmering Animated Moonlit Deep-Turquoise Nile River (y = -1.25)
  const nileWater = createAnimatedWaterMaterial(0x134d68, { emissiveHex: 0x092438, emissiveIntensity: 0.45, roughness: 0.14 });
  group.add(buildGroundDisk(nileWater.material, { radius: 72, y: -1.25 }));
  animItems.push((t) => nileWater.update(t));

  // 2. HERO PERCH: ROYAL GOLDEN PHARAOH'S PAPYRUS SOLAR BARGE (flush deck at y = 0!)
  const barge = new THREE.Group();
  const deckTex = getWoodDeckPlankTexture('#a47342', '#5c391a', [4, 3]);
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.74 });
  const hullMat = makeMat(0x7c4824, { roughness: 0.68 });
  const goldMat = makeMat(0xf0c24b, { roughness: 0.26, metalness: 0.82 });
  const lapisMat = makeMat(0x1e4f8c, { roughness: 0.48 });
  const flameMat = new THREE.MeshBasicMaterial({
    map: getNileFlameTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  // Sculpted pointed-bow Egyptian boat hull
  const bShape = new THREE.Shape();
  bShape.moveTo(-5.8, 0);
  bShape.quadraticCurveTo(-4.2, 2.75, -1.8, 2.75);
  bShape.lineTo(1.8, 2.75);
  bShape.quadraticCurveTo(4.2, 2.75, 5.8, 0);
  bShape.quadraticCurveTo(4.2, -2.75, 1.8, -2.75);
  bShape.lineTo(-1.8, -2.75);
  bShape.quadraticCurveTo(-4.2, -2.75, -5.8, 0);

  const bHullGeo = new THREE.ExtrudeGeometry(bShape, { depth: 1.15, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
  bHullGeo.rotateX(Math.PI / 2);
  const bHull = new THREE.Mesh(bHullGeo, hullMat);
  bHull.position.set(0, -0.16, 0.05);
  barge.add(bHull);

  const bDeckGeo = new THREE.ShapeGeometry(bShape, 24);
  bDeckGeo.rotateX(-Math.PI / 2);
  bDeckGeo.scale(0.95, 1.0, 0.92);
  normalizeShapeUVs(bDeckGeo);
  const mainDeck = new THREE.Mesh(bDeckGeo, deckMat);
  mainDeck.position.set(0, -0.012, 0.05);
  mainDeck.receiveShadow = true;
  barge.add(mainDeck);

  // Royal Midnight-Lapis & Gold Starlight Barge Carpet flush at y = 0.004!
  const carpetMat = new THREE.MeshStandardMaterial({ map: getNileBargeCarpetTexture(), roughness: 0.82 });
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.032, 3.8), carpetMat);
  carpet.position.set(0, -0.002, 0.05);
  carpet.receiveShadow = true;
  barge.add(carpet);

  // Gleaming Gold & Lapis gunwale trim curving smoothly around the barge rim
  const rimPts = bShape.getPoints(40).map((p) => new THREE.Vector3(p.x, 0.14, p.y + 0.05));
  rimPts.push(rimPts[0].clone());
  barge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 60, 0.15, 8, true), goldMat));
  const lapisPts = bShape.getPoints(40).map((p) => new THREE.Vector3(p.x * 1.01, -0.26, p.y * 1.01 + 0.05));
  lapisPts.push(lapisPts[0].clone());
  barge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lapisPts), 60, 0.11, 8, true), lapisMat));

  // Soaring Curved Golden Papyrus Prow & Stern crowned with Multi-Petal Sculpted Golden Lotus Finials (framed cleanly at barge tips!)
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 4.3, -0.30, 0.05),
      new THREE.Vector3(side * 5.05, 0.30, 0.05),
      new THREE.Vector3(side * 5.35, 1.25, 0.05),
      new THREE.Vector3(side * 4.92, 2.08, 0.05),
    ]);
    barge.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.20, 12, false), goldMat));

    const lotus = buildGoldenLotusFinial(goldMat, lapisMat);
    lotus.scale.setScalar(0.84);
    lotus.position.set(side * 4.86, 2.16, 0.05);
    lotus.rotation.z = side * 0.42;
    barge.add(lotus);
  }

  // Four Sculpted Gilded-Bronze Barge Torch Braziers with soft flickering teardrop flames!
  const allFlames = [];
  [[-3.25, -1.85], [3.25, -1.85], [-3.25, 1.95], [3.25, 1.95]].forEach(([bx, bz], idx) => {
    const braz = buildBargeTorchBrazier(goldMat, flameMat);
    braz.position.set(bx, 0, bz);
    barge.add(braz);
    (braz.userData.flames || []).forEach((f) => {
      f.userData.phase += idx * 1.3;
      allFlames.push(f);
    });
  });

  // Carved Ceremonial Nile Steering Oar resting neatly along the rear-left gunwale
  const steerOar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.058, 3.6, 8), hullMat);
  steerOar.rotation.z = 0.78;
  steerOar.position.set(-4.05, -0.38, -2.05);
  barge.add(steerOar);
  group.add(barge);

  // Luminous Floating Moonlit Blue Nile Lotuses clearly visible in the open water channel between the barge & Philae temple!
  [
    [-3.6, -5.6, 0.68], [-2.1, -6.8, 0.56], [1.8, -6.2, 0.66], [3.5, -5.4, 0.60],
    [0.2, -7.8, 0.58], [4.6, -7.2, 0.54],
  ].forEach(([lx, lz, lr], idx) => {
    const lotus = buildBlueNileLotus(lr);
    lotus.position.set(lx, -1.23, lz);
    lotus.rotation.y = idx * 1.4;
    group.add(lotus);
  });

  // Warm golden torchlight casting intimate reflections on the cat & instruments
  const oasisLight = new THREE.PointLight(0xffb45c, 2.3, 19, 1.5);
  oasisLight.position.set(0, 3.2, -0.1);
  group.add(oasisLight);

  // 3. AUTHENTIC ILLUMINATED PHILAE ISLAND KIOSK OF TRAJAN (left-center midground, clean sky headroom!)
  const philaeKiosk = buildPhilaeIslandKiosk(goldMat, flameMat);
  philaeKiosk.position.set(-2.5, -1.25, -13.2);
  philaeKiosk.rotation.y = 0.16;
  philaeKiosk.scale.setScalar(0.84);
  group.add(philaeKiosk);
  (philaeKiosk.userData.flames || []).forEach((f) => allFlames.push(f));

  // 4. GRACEFUL MOONLIT WHITE-SAILED NILE FELUCCA gliding through open right Nile waters!
  const felucca = buildNileFelucca(hullMat, goldMat);
  felucca.position.set(4.9, -1.22, -12.4);
  felucca.rotation.y = -0.32;
  felucca.scale.setScalar(1.02);
  group.add(felucca);

  // 5. SCULPTED PALM OASIS ISLANDS WITH FEATHERY MOONLIT DATE PALMS & PAPYRUS UMBELS (cleanly framed inside viewport!)
  [
    [-8.6, -12.2, 0.96, 0.45, 1],
    [8.6, -11.8, 0.98, -0.45, 2],
    [11.8, -16.8, 1.05, -0.30, 3],
  ].forEach(([px, pz, sc, lean, seed]) => {
    const bank = buildOasisIslandBank(sc * 1.02, seed);
    bank.position.set(px, -1.25, pz);
    group.add(bank);
    const palm = buildMoonlitDatePalm(sc, lean);
    palm.position.set(px, -1.04, pz);
    group.add(palm);
  });

  // Smooth Continuous Distant Aswan Sandstone Cliff Ridge spanning the entire wide horizon (zero cutoff step!)
  const cliffGeo = new THREE.PlaneGeometry(156, 7.6, 72, 2);
  const cPos = cliffGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const y = cPos.getY(i);
    if (y > 0) {
      cPos.setY(i, 1.2 + Math.sin(x * 0.09) * 0.85 + Math.cos(x * 0.19 + 0.8) * 0.42);
    }
  }
  cliffGeo.computeVertexNormals();
  const cliff = new THREE.Mesh(cliffGeo, makeMat(0x162438, { roughness: 0.96 }));
  cliff.position.set(0, -1.9, -35);
  group.add(cliff);

  // 6. RADIANT CRESCENT MOON IN OPEN STARRY SKY (RIGHT) + FEATHERED HALO + VISIBLE BROKEN MOONLIGHT WATER SHIMMER!
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 1.22, 0.35, Math.PI * 1.65, false);
  moonShape.absarc(0.52, 0.10, 1.02, Math.PI * 1.52, 0.48, true);
  const moon = new THREE.Mesh(
    new THREE.ShapeGeometry(moonShape, 28),
    new THREE.MeshBasicMaterial({ color: 0xfff3c2, side: THREE.DoubleSide })
  );
  moon.position.set(4.8, 4.75, -24.5);
  group.add(moon);

  const moonHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 7.0),
    new THREE.MeshBasicMaterial({
      map: getFeatheredMoonHaloTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  moonHalo.position.set(4.8, 4.75, -24.6);
  group.add(moonHalo);

  // Painterly broken shimmering moonlight reflection path glistening across open Nile ripples beneath the Crescent Moon!
  const shimmerMat = new THREE.MeshBasicMaterial({
    map: getMoonWaterShimmerTexture(),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const moonRefl = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 15.0), shimmerMat);
  moonRefl.rotation.x = -Math.PI / 2;
  moonRefl.position.set(3.2, -1.21, -13.4);
  group.add(moonRefl);

  // High-altitude Milky Way band kept strictly in the upper night sky (NEVER overlapping the horizon water!)
  group.add(buildMilkyWayBand({ y: 9.8, z: -28.5, tiltZ: 0.12, opacity: 0.34 }));
  const stars = addStarfield(group, 95, 0xfff5cc, 4.2);

  animItems.push((t) => {
    allFlames.forEach((f) => {
      const p = f.userData.phase || 0;
      const sy = 0.85 + Math.sin(t * 7.4 + p) * 0.17 + Math.cos(t * 11.4 + p) * 0.07;
      f.scale.set(0.94 + Math.cos(t * 6.2 + p) * 0.08, sy, 1);
      f.rotation.z = Math.sin(t * 5.0 + p) * 0.09;
    });
    felucca.position.y = -1.22 + Math.sin(t * 1.15) * 0.06;
    felucca.rotation.z = Math.sin(t * 0.95) * 0.032;
    felucca.position.x = 5.4 + Math.sin(t * 0.18) * 0.85;
    shimmerMat.opacity = 0.62 + Math.sin(t * 1.5) * 0.14;
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.72 + Math.sin(t * 2.4 + st.userData.phase) * 0.28)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
