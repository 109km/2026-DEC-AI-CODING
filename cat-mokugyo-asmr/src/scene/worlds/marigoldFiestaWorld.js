import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getStoneFlagstoneTexture,
  getPapelPicadoTexture,
  buildGroundDisk,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import { buildMilkyWayBand } from './worldDetailBuilders.js';

const mgTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (mgTexCache[key]) return mgTexCache[key];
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
  mgTexCache[key] = tex;
  return tex;
}

/** Luminous Woven Cempasúchil (Marigold) Petal Roadway Carpet Texture (rich layered glowing golden-orange petals!) */
function getLuminousMarigoldCarpetTexture() {
  return cachedTex('mg_petal_carpet_v2', 512, 512, (ctx, w, h) => {
    // Deep warm amber-terracotta stone base beneath dense glowing petals
    const bg = ctx.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0.0, '#823418');
    bg.addColorStop(0.10, '#df7414');
    bg.addColorStop(0.50, '#ffa51e');
    bg.addColorStop(0.90, '#df7414');
    bg.addColorStop(1.0, '#823418');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    let s = 173;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    // Hundreds of overlapping hand-painted golden, tangerine & saffron marigold petals!
    const petalCols = ['#ffbc2e', '#ff9818', '#f27210', '#ffd452', '#e85d12', '#ffad22'];
    for (let i = 0; i < 1600; i++) {
      const px = 22 + rand() * (w - 44);
      const py = rand() * h;
      const rx = 5 + rand() * 8;
      const ry = 3 + rand() * 5;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = petalCols[Math.floor(rand() * petalCols.length)];
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ornate bright-gold flower-border edging along both sides of the petal bridge
    [24, w - 24].forEach((ex) => {
      for (let y = 16; y < h; y += 32) {
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(ex, y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff7b14';
        ctx.beginPath();
        ctx.arc(ex, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, 1, 2);
}

/** Illuminated Colonial Hillside Fiesta City Facade Texture (warm arched candlelit windows & balconies!) */
function getFiestaCityFacadeTexture(wallHex = '#3e1b3c') {
  return cachedTex(`mg_city_facade_${wallHex}`, 256, 512, (ctx, w, h) => {
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle stone cornice ledges between floors
    for (let y = 64; y < h; y += 72) {
      ctx.fillStyle = 'rgba(255, 198, 128, 0.14)';
      ctx.fillRect(0, y, w, 5);
    }

    let s = wallHex.charCodeAt(2) * 41;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    // Warm glowing arched colonial fiesta windows with delicate dark mullions
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 3; col++) {
        if (rand() < 0.22) continue;
        const cx = 44 + col * 84;
        const cy = 54 + row * 74;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 26);
        g.addColorStop(0, '#fff7cc');
        g.addColorStop(0.55, '#ffb742');
        g.addColorStop(1, '#d96918');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy - 10, 14, Math.PI, 0);
        ctx.lineTo(cx + 14, cy + 20);
        ctx.lineTo(cx - 14, cy + 20);
        ctx.closePath();
        ctx.fill();
        // Window crossbars
        ctx.fillStyle = 'rgba(62, 24, 48, 0.65)';
        ctx.fillRect(cx - 1.5, cy - 22, 3, 42);
        ctx.fillRect(cx - 14, cy + 2, 28, 3);
      }
    }
  });
}

/** Soft Organic Teardrop Candle Flame Texture (zero stiff octahedrons!) */
function getCandleFlameTexture() {
  return cachedTex('mg_candle_flame_v2', 128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const drawDrop = (cx, botY, topY, halfW, stops) => {
      const g = ctx.createLinearGradient(0, botY, 0, topY);
      stops.forEach(([st, col]) => g.addColorStop(st, col));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.bezierCurveTo(cx + halfW * 1.12, botY - (botY - topY) * 0.42, cx + halfW, botY, cx, botY);
      ctx.bezierCurveTo(cx - halfW, botY, cx - halfW * 1.12, botY - (botY - topY) * 0.42, cx, topY);
      ctx.closePath();
      ctx.fill();
    };
    drawDrop(w * 0.5, h * 0.94, h * 0.06, w * 0.36, [
      [0.0, 'rgba(255, 118, 24, 0.92)'],
      [0.45, 'rgba(255, 174, 44, 0.86)'],
      [0.82, 'rgba(255, 206, 80, 0.42)'],
      [1.0, 'rgba(255, 206, 80, 0.0)'],
    ]);
    drawDrop(w * 0.5, h * 0.92, h * 0.28, w * 0.21, [
      [0.0, 'rgba(255, 224, 108, 0.98)'],
      [0.55, 'rgba(255, 246, 172, 0.88)'],
      [1.0, 'rgba(255, 246, 172, 0.0)'],
    ]);
    drawDrop(w * 0.5, h * 0.90, h * 0.58, w * 0.11, [
      [0.0, 'rgba(255, 254, 236, 1.0)'],
      [1.0, 'rgba(255, 250, 208, 0.0)'],
    ]);
  });
}

function getFeatheredCityGlowTexture(rgb = '255, 168, 66') {
  return cachedTex(`mg_glow_${rgb}`, 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.46);
    g.addColorStop(0.0, `rgba(${rgb}, 0.56)`);
    g.addColorStop(0.45, `rgba(${rgb}, 0.22)`);
    g.addColorStop(0.82, `rgba(${rgb}, 0.04)`);
    g.addColorStop(1.0, `rgba(${rgb}, 0.0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Ruffled Multi-Petal Glowing Cempasúchil Marigold Cluster with dark botanical leaves! */
function buildMarigoldBloomCluster(matA, matB, scale = 1.0) {
  const grp = new THREE.Group();
  const leafMat = makeMat(0x2a5432, { roughness: 0.78 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), i % 2 === 0 ? matA : matB);
    p.scale.set(1.2, 0.75, 0.85);
    p.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.04);
    grp.add(p);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), matB);
  center.position.z = 0.09;
  grp.add(center);
  [-1, 1].forEach((s) => {
    const lf = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 5), leafMat);
    lf.position.set(s * 0.19, -0.08, -0.02);
    lf.rotation.z = -s * 1.1;
    grp.add(lf);
  });
  grp.scale.setScalar(scale);
  return grp;
}

/** Clustered Beeswax Altar Candles with Soft Flickering Teardrop Flames! */
function buildCandleCluster(waxMat, flameMat, seed = 0) {
  const grp = new THREE.Group();
  const flames = [];
  [
    [0, 0, 0.085, 0.44],
    [-0.11, 0.08, 0.068, 0.30],
    [0.10, -0.06, 0.064, 0.24],
  ].forEach(([cx, cz, rad, ch], idx) => {
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.92, rad, ch, 12), waxMat);
    wax.position.set(cx, ch / 2, cz);
    grp.add(wax);
    // Warm melted wax drip rim
    const drip = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.92, 0.015, 6, 12), waxMat);
    drip.rotation.x = Math.PI / 2;
    drip.position.set(cx, ch, cz);
    grp.add(drip);
    const fGeo = new THREE.PlaneGeometry(0.18, 0.28);
    fGeo.translate(0, 0.12, 0);
    const fl = new THREE.Mesh(fGeo, flameMat);
    fl.position.set(cx, ch + 0.02, cz);
    fl.userData = { phase: seed + idx * 1.7 };
    grp.add(fl);
    flames.push(fl);
  });
  grp.userData.flames = flames;
  return grp;
}

/** Sculpted Black-Clay Mexican Copal Incense Chalice (Copalera) with glowing coals & rising aromatic smoke! */
function buildCopalChalice() {
  const grp = new THREE.Group();
  const blackClay = makeMat(0x28222a, { roughness: 0.46, metalness: 0.16 });
  const goldTrim = makeMat(0xe8b442, { roughness: 0.35, metalness: 0.65 });
  const coalMat = makeEmissiveMat(0xff6b22, 0xff3b08, 1.3, 0.65);

  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.08, 0.20),
    new THREE.Vector2(0.09, 0.32),
    new THREE.Vector2(0.24, 0.44),
    new THREE.Vector2(0.27, 0.54),
    new THREE.Vector2(0.22, 0.54),
    new THREE.Vector2(0.18, 0.44),
  ];
  grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), blackClay));
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.016, 8, 20), goldTrim);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.52;
  grp.add(band);

  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), coalMat);
  coals.scale.set(1, 0.36, 1);
  coals.position.y = 0.50;
  grp.add(coals);

  const wisps = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xffe4c4, transparent: true, opacity: 0.28, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), smokeMat);
    puff.position.set(0, 0.58 + i * 0.18, 0);
    grp.add(puff);
    wisps.push({ mesh: puff, phase: i * 0.25 });
  }
  return {
    root: grp,
    update(t) {
      wisps.forEach((w) => {
        const c = (t * 0.28 + w.phase) % 1;
        w.mesh.position.y = 0.54 + c * 0.85;
        w.mesh.position.x = Math.sin(t * 1.9 + w.phase * 6) * 0.05;
        w.mesh.scale.setScalar(0.55 + Math.sin(c * Math.PI) * 1.15);
      });
    },
  };
}

/** Sculpted Terracotta Marigold Altar Urn brimming with glowing Cempasúchil flowers! */
function buildMarigoldAltarUrn(matA, matB) {
  const grp = new THREE.Group();
  const clayMat = makeMat(0xb84c30, { roughness: 0.62 });
  const trimMat = makeMat(0xf0be44, { roughness: 0.38, metalness: 0.55 });
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.26, 0.16),
    new THREE.Vector2(0.24, 0.36),
    new THREE.Vector2(0.18, 0.44),
    new THREE.Vector2(0.24, 0.50),
  ];
  grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), clayMat));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 8, 18), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.49;
  grp.add(rim);

  [[0, 0.60, 0], [-0.12, 0.52, 0.10], [0.13, 0.53, 0.08], [0.02, 0.52, -0.12]].forEach(([fx, fy, fz]) => {
    const fl = buildMarigoldBloomCluster(matA, matB, 0.68);
    fl.position.set(fx, fy, fz);
    fl.rotation.x = -0.6;
    grp.add(fl);
  });
  return grp;
}

/** Pierced Glowing Mexican Tin Star Lantern (Estrella de Hojalata) hanging beneath the Marigold Arch! */
function buildTinStarLantern(goldMat) {
  const grp = new THREE.Group();
  const glowMat = makeEmissiveMat(0xfff0b2, 0xff9a28, 1.1, 0.3);
  grp.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), glowMat));
  const dirs = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
    [0.7, 0.7, 0], [-0.7, 0.7, 0], [0.7, -0.7, 0], [-0.7, -0.7, 0],
  ];
  dirs.forEach(([dx, dy, dz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), goldMat);
    cone.position.set(dx * 0.28, dy * 0.28, dz * 0.28);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
    grp.add(cone);
  });
  return grp;
}

/** Grand Twin-Spire Baroque Mexican Fiesta Cathedral glowing warmly on the distant hillside! */
function buildBaroqueFiestaCathedral(facadeMat, domeMat, goldMat) {
  const grp = new THREE.Group();
  const trimMat = makeMat(0x88425e, { roughness: 0.78 });

  // Central Nave + Ribbed Illuminated Baroque Dome
  const nave = new THREE.Mesh(new THREE.BoxGeometry(6.8, 10.6, 4.6), facadeMat);
  nave.position.y = 5.3;
  grp.add(nave);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 1.1, 10), trimMat);
  drum.position.y = 11.0;
  grp.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.15, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.y = 11.45;
  grp.add(dome);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), goldMat);
  cross.position.y = 13.95;
  grp.add(cross);
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.12), goldMat);
  crossBar.position.y = 14.08;
  grp.add(crossBar);

  // Twin flanking Baroque Bell Towers with rounded arched glowing belfries!
  [-3.8, 3.8].forEach((tx) => {
    const tw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 12.6, 2.6), facadeMat);
    tw.position.set(tx, 6.3, 0.4);
    grp.add(tw);
    const bellGlowMat = makeEmissiveMat(0xffc960, 0xe87410, 0.62, 0.48);
    const bellFrameMat = makeMat(0x5a2844, { roughness: 0.78 });
    const bellFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.15, 0.14), bellFrameMat);
    bellFrame.position.set(tx, 10.65, 1.66);
    grp.add(bellFrame);
    const bellRect = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.16), bellGlowMat);
    bellRect.position.set(tx, 10.62, 1.72);
    grp.add(bellRect);
    const bellTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 14, 1, false, 0, Math.PI), bellGlowMat);
    bellTop.rotation.z = Math.PI / 2;
    bellTop.rotation.y = Math.PI / 2;
    bellTop.position.set(tx, 11.06, 1.72);
    grp.add(bellTop);
    // Dark bronze silhouette bell hanging inside each belfry arch
    const bellBody = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 10), makeMat(0x3a1c28, { roughness: 0.5, metalness: 0.6 }));
    bellBody.position.set(tx, 10.74, 1.84);
    grp.add(bellBody);
    const spireDome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    spireDome.position.set(tx, 12.6, 0.4);
    grp.add(spireDome);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 6), goldMat);
    fin.position.set(tx, 14.05, 0.4);
    grp.add(fin);
  });
  return grp;
}

// ==================== MAIN HIGH-CRAFT MARIGOLD NIGHT COURTYARD BUILDER ====================
export function buildDetailedMarigoldNightWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Deep Starry Amethyst Fiesta Canyon far below (y = -7.4)
  group.add(buildGroundDisk(makeMat(0x210f28, { roughness: 0.94 }), { radius: 74, y: -7.4 }));

  const stoneTex = getStoneFlagstoneTexture('#6a3b4e', '#401e30', [4, 8]);
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.84 });
  const trimStoneMat = makeMat(0x7c4658, { roughness: 0.80 });
  const goldMat = makeMat(0xf0be44, { roughness: 0.30, metalness: 0.72 });
  const marigoldMat = makeEmissiveMat(0xff9e1c, 0xff620e, 0.62, 0.62);
  const brightMarigold = makeEmissiveMat(0xffc93c, 0xff8a18, 0.82, 0.54);
  const candleWax = makeMat(0xfff1d6, { roughness: 0.72 });
  const flameMat = new THREE.MeshBasicMaterial({
    map: getCandleFlameTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  // 2. HERO PERCH: BROAD GLOWING MARIGOLD PETAL STONE BRIDGE WITH CARVED COLONIAL BALUSTRADES (flush at y = 0!)
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.56, 18.8), stoneMat);
  bridgeDeck.position.set(0, -0.28, -4.4);
  bridgeDeck.receiveShadow = true;
  group.add(bridgeDeck);

  // Rich Luminous Glowing Cempasúchil (Marigold) Petal Roadway Carpet flush at y = 0.004!
  const marigoldCarpetMat = new THREE.MeshStandardMaterial({
    map: getLuminousMarigoldCarpetTexture(),
    emissive: new THREE.Color(0xff8414),
    emissiveMap: getLuminousMarigoldCarpetTexture(),
    emissiveIntensity: 0.36,
    roughness: 0.80,
  });
  const petalRoad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.036, 18.4), marigoldCarpetMat);
  petalRoad.position.set(0, -0.004, -4.4);
  petalRoad.receiveShadow = true;
  group.add(petalRoad);

  // Monumental Stone Bridge Arch Piers plunging cleanly into the candlelit canyon below
  for (const bz of [-10.5, -4.2, 2.2]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(8.2, 7.2, 1.5), stoneMat);
    pier.position.set(0, -3.9, bz);
    group.add(pier);
  }

  // Carved Colonial Stone Balustrades + Lamp Pedestals + Soft Flickering Altar Candles & Marigold Garlands!
  const allFlames = [];
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 18.8), trimStoneMat);
    curb.position.set(side * 4.02, 0.12, -4.4);
    group.add(curb);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 18.8), trimStoneMat);
    rail.position.set(side * 4.02, 0.78, -4.4);
    group.add(rail);

    // Turned stone balusters along the bridge rail
    for (let bz = 3.2; bz >= -12.6; bz -= 1.05) {
      const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.56, 8), trimStoneMat);
      bal.position.set(side * 4.02, 0.48, bz);
      group.add(bal);
    }

    // 5 Carved Pedestals topped with Clustered Melting Beeswax Candles & Overflowing Marigold Rosettes!
    for (let i = 0; i < 5; i++) {
      const pz = 2.4 - i * 3.1;
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.96, 0.68), stoneMat);
      ped.position.set(side * 4.02, 0.48, pz);
      group.add(ped);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.10, 0.76), trimStoneMat);
      cap.position.set(side * 4.02, 0.98, pz);
      group.add(cap);

      const candles = buildCandleCluster(candleWax, flameMat, i * 1.9 + side);
      candles.position.set(side * 4.02, 1.03, pz);
      group.add(candles);
      (candles.userData.flames || []).forEach((f) => allFlames.push(f));

      // Cascading multi-petal glowing marigold blossoms hugging each pedestal base!
      const mg = buildMarigoldBloomCluster(marigoldMat, brightMarigold, 0.95);
      mg.position.set(side * 3.62, 0.22, pz + 0.32);
      mg.rotation.y = -side * 0.6;
      group.add(mg);
    }
  }

  // Foreground Hand-Crafted Dia-de-los-Muertos Altar Props: Black-Clay Copal Incense Chalice (left) & Marigold Urn (right)!
  const copal = buildCopalChalice();
  copal.root.position.set(-3.12, 0.01, 1.56);
  group.add(copal.root);
  animItems.push((t) => copal.update(t));

  const urnR = buildMarigoldAltarUrn(marigoldMat, brightMarigold);
  urnR.position.set(3.14, 0.01, 1.52);
  group.add(urnR);

  // 3. GRAND MARIGOLD PORTAL ARCH & HANGING TIN STAR LANTERN (entire glowing arch framed cleanly with starry sky headroom!)
  const portal = new THREE.Group();
  portal.position.set(0, 0, -11.4);
  for (const side of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.25, 0.84), stoneMat);
    col.position.set(side * 3.75, 1.12, 0);
    portal.add(col);
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.22, 1.04), trimStoneMat);
    colCap.position.set(side * 3.75, 2.30, 0);
    portal.add(colCap);
  }
  const archCore = new THREE.Mesh(new THREE.TorusGeometry(3.75, 0.26, 12, 36, Math.PI), marigoldMat);
  archCore.scale.set(1.0, 0.56, 1.0);
  archCore.position.set(0, 2.24, 0);
  portal.add(archCore);

  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    const fx = Math.cos(a) * 3.75;
    const fy = 2.24 + Math.sin(a) * 3.75 * 0.56;
    const bloom = buildMarigoldBloomCluster(marigoldMat, brightMarigold, 1.08 + (i % 2) * 0.16);
    bloom.position.set(fx, fy, 0.18);
    portal.add(bloom);
  }
  // Glowing Mexican Tin Star Lantern suspended cleanly inside the Marigold Arch!
  const starPivot = new THREE.Group();
  starPivot.position.set(0, 4.22, 0);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 6), goldMat);
  chain.position.y = -0.31;
  starPivot.add(chain);
  const tinStar = buildTinStarLantern(goldMat);
  tinStar.position.y = -0.72;
  starPivot.add(tinStar);
  portal.add(starPivot);
  group.add(portal);

  // 4. SHIMMERING DISTANT GOLDEN FIESTA HILLSIDE CITY & BAROQUE TWIN-SPIRE CATHEDRAL!
  const facadeA = new THREE.MeshStandardMaterial({ map: getFiestaCityFacadeTexture('#421d42'), roughness: 0.80 });
  const facadeB = new THREE.MeshStandardMaterial({ map: getFiestaCityFacadeTexture('#522446'), roughness: 0.80 });
  const domeMat = makeMat(0x6b2f54, { roughness: 0.68 });

  const cathedral = buildBaroqueFiestaCathedral(facadeA, domeMat, goldMat);
  cathedral.position.set(0, -7.4, -27.5);
  cathedral.scale.setScalar(0.92);
  group.add(cathedral);

  // Flanking Illuminated Colonial Fiesta Hillside Mansions & Towers stepping down both sides of the canyon!
  [
    [-11.2, -7.4, -21.5, 4.6, 9.6, 4.0, facadeB],
    [-6.6, -7.4, -23.5, 4.4, 10.8, 4.0, facadeA],
    [6.6, -7.4, -23.5, 4.4, 10.6, 4.0, facadeA],
    [11.4, -7.4, -21.2, 4.8, 9.4, 4.0, facadeB],
    [-15.6, -7.4, -18.5, 5.0, 8.4, 4.2, facadeA],
    [15.6, -7.4, -18.5, 5.0, 8.6, 4.2, facadeA],
    [-20.4, -7.4, -15.8, 5.2, 7.2, 4.4, facadeB],
    [20.4, -7.4, -15.8, 5.2, 7.4, 4.4, facadeB],
    [-25.2, -7.4, -13.2, 5.4, 6.2, 4.6, facadeA],
    [25.2, -7.4, -13.2, 5.4, 6.3, 4.6, facadeA],
  ].forEach(([cx, cy, cz, w, h, d, mat]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(cx, cy + h / 2, cz);
    group.add(b);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.28, d + 0.35), trimStoneMat);
    cap.position.set(cx, cy + h + 0.12, cz);
    group.add(cap);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(w * 0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.set(cx, cy + h + 0.24, cz);
    group.add(dome);
  });

  // Soft warm golden city-light mist glow rising gently out of the fiesta valley below!
  const cityGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 12),
    new THREE.MeshBasicMaterial({
      map: getFeatheredCityGlowTexture('255, 162, 58'),
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  cityGlow.position.set(0, -1.8, -19.5);
  group.add(cityGlow);

  // Wide Continuous Organic Sculpted Amethyst Canyon Rim Hills spanning the full horizon (zero side cutoff edge!)
  const rimGeo = new THREE.PlaneGeometry(220, 14.0, 72, 2);
  const rPos = rimGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const y = rPos.getY(i);
    if (y > 0) {
      rPos.setY(i, 3.0 + Math.sin(x * 0.07) * 1.7 + Math.cos(x * 0.15 + 0.6) * 0.85);
    }
  }
  rimGeo.computeVertexNormals();
  const canyonRim = new THREE.Mesh(rimGeo, makeMat(0x2d1330, { roughness: 0.96 }));
  canyonRim.position.set(0, -4.8, -36);
  group.add(canyonRim);

  // 5. GRACEFUL HIGH LACE-CUT PAPEL PICADO GARLAND ARCHED CLEANLY ABOVE THE PORTAL VIEW!
  const ironMat = makeMat(0x2b1822, { roughness: 0.58, metalness: 0.55 });
  const fiestaCols = ['#ff4d7d', '#ffb627', '#3ae0d8', '#c45cff', '#ff6b35', '#4be08a'];
  const banners = [];
  const z = -5.6;
  const postH = 4.95;
  for (const side of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, postH, 8), ironMat);
    p.position.set(side * 4.05, postH / 2, z);
    group.add(p);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), goldMat);
    fin.position.set(side * 4.05, postH + 0.08, z);
    group.add(fin);
  }
  const pts = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    pts.push(new THREE.Vector3(-4.05 + t * 8.1, postH - 0.12 - Math.sin(t * Math.PI) * 0.42, z));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.022, 6, false), ironMat));
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10;
    const x = -3.75 + t * 7.5;
    const sag = Math.sin(t * Math.PI) * 0.42;
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.50),
      new THREE.MeshBasicMaterial({
        map: getPapelPicadoTexture(fiestaCols[i % fiestaCols.length]),
        transparent: true,
        side: THREE.DoubleSide,
        alphaTest: 0.3,
      })
    );
    b.position.set(x, postH - 0.40 - sag, z);
    b.userData = { phase: i * 0.6 };
    group.add(b);
    banners.push(b);
  }

  // 6. HIGH-ALTITUDE MILKY WAY BAND, TWINKLING STARS & ASCENDING GLOWING MARIGOLD PETALS!
  group.add(buildMilkyWayBand({ y: 9.8, z: -29.0, tiltZ: -0.10, opacity: 0.36 }));
  const stars = addStarfield(group, 90, 0xffe49c, 4.4);

  const fiestaLight = new THREE.PointLight(0xffa43b, 2.5, 20, 1.5);
  fiestaLight.position.set(0, 3.2, -0.4);
  group.add(fiestaLight);

  const petals = addFloatingMotes(group, {
    count: 48,
    color: 0xffb82e,
    size: 0.072,
    spreadX: 11.0,
    minY: -2.0,
    maxY: 5.6,
    zCenter: -3.2,
    zSpread: 9.5,
  });

  animItems.push((t) => {
    allFlames.forEach((f) => {
      const p = f.userData.phase || 0;
      const sy = 0.85 + Math.sin(t * 8.2 + p) * 0.16 + Math.cos(t * 12.6 + p) * 0.07;
      f.scale.set(0.92 + Math.cos(t * 6.5 + p) * 0.08, sy, 1);
      f.rotation.z = Math.sin(t * 5.2 + p) * 0.09;
    });
    starPivot.rotation.z = Math.sin(t * 1.1) * 0.06;
    starPivot.rotation.y = t * 0.35;
    banners.forEach((b) => (b.rotation.x = Math.sin(t * 2.1 + b.userData.phase) * 0.20));
    petals.forEach((p) => {
      const d = p.userData;
      p.position.y = ((d.by + t * 0.38 + 2.0) % 7.4) - 2.0;
      p.position.x = d.bx + Math.sin(t * d.speed + d.phase) * 0.55;
      p.rotation.y = t * 1.6 + d.phase;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.72 + Math.sin(t * 2.5 + st.userData.phase) * 0.28)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
