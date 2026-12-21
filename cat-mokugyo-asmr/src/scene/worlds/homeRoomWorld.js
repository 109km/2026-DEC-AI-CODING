import * as THREE from 'three';

// ======================== PROCEDURAL HIGH-CRAFT PBR TEXTURES ========================
const texCache = {};

function cachedTex(key, sizeW, sizeH, drawFn, repeatX = 1, repeatY = 1) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas');
  c.width = sizeW;
  c.height = sizeH;
  const ctx = c.getContext('2d');
  drawFn(ctx, sizeW, sizeH);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  texCache[key] = tex;
  return tex;
}

function getWarmPlankTexture() {
  return cachedTex('home_wood_floor_v2', 1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#c89462';
    ctx.fillRect(0, 0, w, h);
    const rows = 12;
    const rh = h / rows;
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const palette = ['#c9935f', '#be8753', '#d29f6d', '#b57d4a', '#ca9665'];
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 3) * 185 + (rand() - 0.5) * 40;
      const cols = 3;
      const cw = w / cols;
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + offset;
        const base = palette[Math.floor(rand() * palette.length)];
        ctx.fillStyle = base;
        ctx.fillRect(x, y, cw, rh);

        // Organic wood grain streaks
        for (let g = 0; g < 16; g++) {
          const gy = y + rand() * rh;
          ctx.strokeStyle = rand() > 0.5 ? 'rgba(92, 52, 24, 0.14)' : 'rgba(255, 224, 182, 0.12)';
          ctx.lineWidth = 1 + rand() * 2.2;
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.bezierCurveTo(
            x + cw * 0.33, gy + (rand() - 0.5) * 8,
            x + cw * 0.66, gy + (rand() - 0.5) * 8,
            x + cw, gy + (rand() - 0.5) * 4
          );
          ctx.stroke();
        }
        // Subtle knot
        if (rand() > 0.72) {
          const kx = x + cw * (0.2 + rand() * 0.6);
          const ky = y + rh * (0.25 + rand() * 0.5);
          ctx.strokeStyle = 'rgba(84, 46, 20, 0.22)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(kx, ky, 14, 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Plank vertical seam
        ctx.fillStyle = 'rgba(72, 38, 16, 0.38)';
        ctx.fillRect(x, y, 2.5, rh);
      }
      // Horizontal plank bevel seam
      ctx.fillStyle = 'rgba(68, 36, 14, 0.42)';
      ctx.fillRect(0, y, w, 2.5);
      ctx.fillStyle = 'rgba(255, 232, 200, 0.18)';
      ctx.fillRect(0, y + 2.5, w, 1.5);
    }
  }, 2.4, 1.8);
}

function getPlasterWallTexture() {
  return cachedTex('home_plaster_v2', 512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#efe1cd');
    grad.addColorStop(0.6, '#e8d7be');
    grad.addColorStop(1, '#dec9ac');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm lime-wash brush variation
    let s = 17;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 420; i++) {
      const rx = rand() * w;
      const ry = rand() * h;
      const rad = 18 + rand() * 48;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 248, 236, 0.045)' : 'rgba(164, 128, 92, 0.038)';
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 2, 1);
}

function getCraftRugTexture() {
  return cachedTex('home_rug_v2', 1024, 1024, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    // Warm woven wool base
    ctx.fillStyle = '#f3e7d1';
    ctx.fillRect(0, 0, w, h);

    // Concentric braided rug bands
    const rings = [
      { r: 492, color: '#d7be98' },
      { r: 472, color: '#698a64' },
      { r: 438, color: '#f2e6cf' },
      { r: 416, color: '#d78452' },
      { r: 392, color: '#f6ebd7' },
      { r: 365, color: '#e8c47a' },
      { r: 344, color: '#f5ead6' },
    ];
    rings.forEach(({ r, color }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    // Woven circular stitch texture across entire rug
    for (let r = 24; r < 495; r += 9) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 18 === 0 ? 'rgba(130, 96, 62, 0.10)' : 'rgba(255, 250, 238, 0.20)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Delicate embroidered botanical & paw medallions around the outer ring
    const count = 12;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const px = cx + Math.cos(a) * 378;
      const py = cy + Math.sin(a) * 378;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = i % 2 === 0 ? '#c86f42' : '#5e7f5a';
      ctx.beginPath();
      ctx.ellipse(0, 4, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      [[-9, -6], [-3, -10], [3, -10], [9, -6]].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Subtle warm center mandala ring
    ctx.beginPath();
    ctx.arc(cx, cy, 210, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(196, 138, 76, 0.28)';
    ctx.lineWidth = 5;
    ctx.stroke();
  });
}

function getHearthBrickTexture() {
  return cachedTex('home_hearth_brick_v2', 512, 512, (ctx, w, h) => {
    // Warm mortar base
    ctx.fillStyle = '#d9cbb7';
    ctx.fillRect(0, 0, w, h);

    const rows = 10;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    const brickPalette = ['#c88d68', '#b97b57', '#d19b77', '#b27553', '#c48662', '#d7a885'];
    let s = 91;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + shift + 4;
        const by = r * rh + 4;
        const bw = cw - 8;
        const bh = rh - 8;
        ctx.fillStyle = brickPalette[Math.floor(rand() * brickPalette.length)];
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 5);
        ctx.fill();
        // Top highlight & bottom shadow for 3D relief feel
        ctx.fillStyle = 'rgba(255, 240, 220, 0.22)';
        ctx.fillRect(bx + 3, by + 2, bw - 6, 4);
        ctx.fillStyle = 'rgba(72, 38, 22, 0.20)';
        ctx.fillRect(bx + 3, by + bh - 5, bw - 6, 4);
      }
    }
  }, 1.2, 1.4);
}

function getClockDialTexture() {
  return cachedTex('home_clock_dial_v2', 256, 256, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#fbf3e2';
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9c733d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#3b2618';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const inner = i % 3 === 0 ? 82 : 92;
      ctx.lineWidth = i % 3 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * 105, cy + Math.sin(a) * 105);
      ctx.stroke();
    }

    // Elegant clock hands (10:10 cozy smile angle)
    ctx.strokeStyle = '#2d1c12';
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 44, cy - 30);
    ctx.stroke();

    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 56, cy - 42);
    ctx.stroke();

    ctx.fillStyle = '#c8923e';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function getWatercolorArtTexture() {
  return cachedTex('home_art_watercolor_v2', 512, 384, (ctx, w, h) => {
    // Warm twilight parchment sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    sky.addColorStop(0, '#f5d9b8');
    sky.addColorStop(0.55, '#f2b89b');
    sky.addColorStop(1, '#dce3d6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Glowing setting sun / harvest moon
    const sunGrad = ctx.createRadialGradient(355, 118, 12, 355, 118, 86);
    sunGrad.addColorStop(0, '#fff7dc');
    sunGrad.addColorStop(0.45, '#f7c27c');
    sunGrad.addColorStop(1, 'rgba(247, 194, 124, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(355, 118, 86, 0, Math.PI * 2);
    ctx.fill();

    // Distant misty mountains
    ctx.fillStyle = '#8fa69d';
    ctx.beginPath();
    ctx.moveTo(0, 265);
    ctx.quadraticCurveTo(130, 155, 250, 235);
    ctx.quadraticCurveTo(370, 145, 512, 240);
    ctx.lineTo(512, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Snow-capped Fuji peak silhouette
    ctx.fillStyle = '#5c7874';
    ctx.beginPath();
    ctx.moveTo(88, 285);
    ctx.quadraticCurveTo(180, 130, 214, 130);
    ctx.quadraticCurveTo(248, 130, 342, 285);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fbf4e8';
    ctx.beginPath();
    ctx.moveTo(185, 174);
    ctx.quadraticCurveTo(214, 128, 243, 174);
    ctx.lineTo(226, 184);
    ctx.lineTo(214, 172);
    ctx.lineTo(201, 184);
    ctx.closePath();
    ctx.fill();

    // Calm reflective lake
    const lake = ctx.createLinearGradient(0, 278, 0, h);
    lake.addColorStop(0, '#c6d6cd');
    lake.addColorStop(1, '#9ab2ab');
    ctx.fillStyle = lake;
    ctx.fillRect(0, 278, w, h - 278);

    // Golden water ripples
    ctx.fillStyle = 'rgba(255, 234, 186, 0.45)';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(310 - i * 4, 294 + i * 11, 86 - i * 8, 3.5);
    }

    // Foreground sakura branch silhouette & pink blossoms
    ctx.strokeStyle = '#5a3a2c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 88);
    ctx.quadraticCurveTo(95, 108, 178, 72);
    ctx.stroke();

    const blossoms = [[52, 92], [86, 84], [116, 102], [146, 78], [174, 70], [104, 74]];
    blossoms.forEach(([bx, by]) => {
      ctx.fillStyle = '#f8c8d4';
      ctx.beginPath();
      ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe8ee';
      ctx.beginPath();
      ctx.arc(bx - 3, by - 3, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function getWindowSkyTexture() {
  return cachedTex('home_window_sky_v2', 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9fcdf0');
    g.addColorStop(0.52, '#d5eaf8');
    g.addColorStop(0.76, '#f7e5c6');
    g.addColorStop(1, '#b9d49d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Layered soft pastel hills painted in distance
    ctx.fillStyle = '#9bb88e';
    ctx.beginPath();
    ctx.moveTo(0, 382);
    ctx.quadraticCurveTo(150, 315, 305, 372);
    ctx.quadraticCurveTo(420, 330, w, 365);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#7ea470';
    ctx.beginPath();
    ctx.moveTo(0, 424);
    ctx.quadraticCurveTo(180, 364, 360, 412);
    ctx.quadraticCurveTo(450, 388, w, 405);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  });
}

function getFabricPleatTexture() {
  return cachedTex('home_curtain_linen_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ecdbc4';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(176, 146, 114, 0.14)' : 'rgba(255, 252, 245, 0.16)';
      ctx.fillRect(x, 0, 2, h);
    }
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = 'rgba(162, 134, 102, 0.07)';
      ctx.fillRect(0, y, w, 1.5);
    }
  }, 2, 2);
}

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.04,
    ...opts,
  });
}

// ======================== SCULPTED FURNITURE & BOTANICAL BUILDERS ========================

/** Sculpted pleated curtain panel using fluted vertical wave folds + gathered waist & brass tieback */
function buildSculptedCurtain(side, winH, fabricMat, brassMat) {
  const grp = new THREE.Group();
  const folds = 5;
  const panelW = 0.72;
  const h = winH + 0.68;

  for (let i = 0; i < folds; i++) {
    const frac = i / (folds - 1) - 0.5;
    const pts = [];
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const y = -h / 2 + t * h;
      // Waist gather around 42% height, gently flaring at hem
      const pinch = 1 - 0.36 * Math.exp(-Math.pow((t - 0.42) * 5.2, 2));
      const baseR = (0.068 + (i % 2) * 0.014) * pinch;
      pts.push(new THREE.Vector2(Math.max(0.025, baseR), y));
    }
    const geo = new THREE.LatheGeometry(pts, 12);
    const fold = new THREE.Mesh(geo, fabricMat);
    fold.position.set(frac * panelW * 0.78, 0, Math.sin(i * 1.45) * 0.035);
    // Curve the inner folds subtly outward toward the tieback waist
    fold.rotation.z = side * (0.035 + (0.5 - Math.abs(frac)) * 0.025);
    fold.castShadow = true;
    fold.receiveShadow = true;
    grp.add(fold);
  }

  // Braided gold tieback band hugging the gathered waist
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 10, 28), brassMat);
  tie.rotation.x = Math.PI / 2;
  tie.scale.set(1.15, 0.56, 1.0);
  tie.position.set(side * 0.02, -h * 0.08, 0.02);
  grp.add(tie);

  // Brass hanging rings along top
  for (let r = 0; r < 4; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 8, 18), brassMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set((-0.36 + r * 0.24) * 0.88, h / 2 + 0.035, 0);
    grp.add(ring);
  }

  return grp;
}

/** Multi-petal sculpted Echeveria succulent rosette in glazed terracotta pot */
function buildSucculentPot() {
  const grp = new THREE.Group();

  // Lathe terracotta pot with rolled rim
  const potPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.085, 0.0),
    new THREE.Vector2(0.115, 0.135),
    new THREE.Vector2(0.128, 0.145),
    new THREE.Vector2(0.128, 0.172),
    new THREE.Vector2(0.105, 0.172),
    new THREE.Vector2(0.098, 0.145),
  ];
  const potMat = makeMat(0xc96e4b, { roughness: 0.76 });
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 20), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  grp.add(pot);

  // Rich pebble soil bed
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.02, 16), makeMat(0x523c2c, { roughness: 0.94 }));
  soil.position.y = 0.15;
  grp.add(soil);

  // 3 concentric tiers of individually sculpted fleshy succulent petals
  const leafMatOuter = makeMat(0x6b9a72, { roughness: 0.62 });
  const leafMatMid = makeMat(0x7fb083, { roughness: 0.58 });
  const leafMatInner = makeMat(0x9ac494, { roughness: 0.54 });

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.036, 0.032, 0.024, 0.088);
  leafShape.quadraticCurveTo(0, 0.115, -0.024, 0.088);
  leafShape.quadraticCurveTo(-0.036, 0.032, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  leafGeo.center();

  const tiers = [
    { count: 9, radius: 0.068, y: 0.185, tilt: 1.05, scale: 1.0, mat: leafMatOuter },
    { count: 7, radius: 0.044, y: 0.205, tilt: 0.68, scale: 0.82, mat: leafMatMid },
    { count: 5, radius: 0.022, y: 0.222, tilt: 0.34, scale: 0.62, mat: leafMatInner },
  ];
  tiers.forEach((tier, tIdx) => {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2 + tIdx * 0.45;
      const leaf = new THREE.Mesh(leafGeo, tier.mat);
      leaf.scale.setScalar(tier.scale);
      leaf.position.set(Math.cos(a) * tier.radius, tier.y, Math.sin(a) * tier.radius);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = tier.tilt;
      grp.add(leaf);
    }
  });

  return grp;
}

/** Cottage Stone & Timber Hearth Fireplace with burning birch logs, flickering flames, embers, mantel clock & candles */
function buildCozyHearthFireplace(oakMat, darkOakMat, brassMat) {
  const grp = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({
    map: getHearthBrickTexture(),
    roughness: 0.86,
    metalness: 0.02,
  });
  const stoneMat = makeMat(0xcbbca7, { roughness: 0.85 });
  const sootMat = makeMat(0x281e1a, { roughness: 0.95 });
  const ironMat = makeMat(0x2e2a28, { roughness: 0.45, metalness: 0.68 });

  // Stepped stone hearth base slab
  const hearthSlab = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 1.08), stoneMat);
  hearthSlab.position.set(0, 0.07, 0.26);
  hearthSlab.receiveShadow = true;
  hearthSlab.castShadow = true;
  grp.add(hearthSlab);

  const hearthEdge = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.05, 1.14), makeMat(0xdfd2be, { roughness: 0.82 }));
  hearthEdge.position.set(0, 0.155, 0.26);
  grp.add(hearthEdge);

  // Left & Right Brick Chimney Piers + Upper Chimney Breast (creating a real recessed firebox!)
  const pierW = 0.52;
  const boxW = 1.04;
  const openH = 1.06;
  const bodyH = 1.62;
  [-1, 1].forEach((side) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, bodyH, 0.78), brickMat);
    pier.position.set(side * (boxW / 2 + pierW / 2), 0.16 + bodyH / 2, 0.05);
    pier.castShadow = true;
    pier.receiveShadow = true;
    grp.add(pier);
  });

  // Lintel masonry above firebox
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.04, bodyH - openH, 0.78), brickMat);
  lintel.position.set(0, 0.16 + openH + (bodyH - openH) / 2, 0.05);
  lintel.castShadow = true;
  grp.add(lintel);

  // Smooth curved brick/stone arch framing the firebox opening + carved center keystone
  const archCount = 13;
  for (let i = 0; i < archCount; i++) {
    const a = Math.PI * (0.08 + (i / (archCount - 1)) * 0.84);
    const isKey = i === Math.floor(archCount / 2);
    const brick = new THREE.Mesh(
      new THREE.BoxGeometry(isKey ? 0.14 : 0.115, isKey ? 0.21 : 0.16, isKey ? 0.085 : 0.06),
      makeMat(isKey ? 0xd9cbb7 : (i % 2 ? 0xc2835e : 0xb1704b), { roughness: 0.84 })
    );
    brick.position.set(Math.cos(a) * 0.56, 0.82 + Math.sin(a) * 0.44, 0.435);
    brick.rotation.z = a - Math.PI / 2;
    grp.add(brick);
  }

  // Dark recessed firebox interior
  const fireBack = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.06, openH + 0.08, 0.12), sootMat);
  fireBack.position.set(0, 0.16 + openH / 2, -0.26);
  grp.add(fireBack);

  const fireFloor = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.04, 0.06, 0.70), sootMat);
  fireFloor.position.set(0, 0.19, 0.08);
  grp.add(fireFloor);

  // Tapered Chimney Hood rising to ceiling beam
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.76, 3.25, 0.62), makeMat(0xe5d4be, { roughness: 0.90 }));
  chimney.position.set(0, 1.88 + 3.25 / 2, -0.02);
  chimney.receiveShadow = true;
  grp.add(chimney);

  // Sculpted Oak Mantelpiece Shelf + Carved Corbel Brackets
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.14, 0.94), oakMat);
  mantel.position.set(0, 1.84, 0.10);
  mantel.castShadow = true;
  mantel.receiveShadow = true;
  grp.add(mantel);

  const mantelCap = new THREE.Mesh(new THREE.BoxGeometry(2.50, 0.06, 0.98), darkOakMat);
  mantelCap.position.set(0, 1.93, 0.10);
  grp.add(mantelCap);

  [-0.86, 0.86].forEach((cx) => {
    const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.24), darkOakMat);
    corbel.position.set(cx, 1.66, 0.42);
    grp.add(corbel);
  });

  // Cast-iron Fire Grate & Andirons
  [-0.32, 0.32].forEach((ax) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.22, 10), ironMat);
    leg.position.set(ax, 0.30, 0.26);
    grp.add(leg);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), brassMat);
    finial.position.set(ax, 0.43, 0.26);
    grp.add(finial);
  });
  for (let b = 0; b < 4; b++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 8), ironMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.25, -0.06 + b * 0.09);
    grp.add(bar);
  }

  // Stacked Split Birch & Oak Logs
  const barkMat = makeMat(0x5b3c27, { roughness: 0.92 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff6218,
    emissive: 0xff4b0c,
    emissiveIntensity: 1.65,
    roughness: 0.65,
  });
  const logConfigs = [
    { pos: [0, 0.31, 0.05], rot: [0.05, 0.18, Math.PI / 2], r: 0.072, len: 0.66 },
    { pos: [-0.04, 0.32, -0.08], rot: [-0.08, -0.22, Math.PI / 2], r: 0.068, len: 0.62 },
    { pos: [0.05, 0.41, 0.0], rot: [0.18, 0.55, 1.38], r: 0.058, len: 0.56 },
    { pos: [-0.08, 0.42, 0.02], rot: [-0.15, -0.48, 1.72], r: 0.054, len: 0.52 },
  ];
  logConfigs.forEach((l) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(l.r, l.r * 1.06, l.len, 10), barkMat);
    log.position.set(...l.pos);
    log.rotation.set(...l.rot);
    grp.add(log);
  });

  // Glowing coal bed underneath logs
  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), emberMat);
  coals.scale.set(1.45, 0.32, 0.95);
  coals.position.set(0, 0.26, 0.02);
  grp.add(coals);

  // Layered Sculpted 3D Flames (outer orange, mid amber, bright cream core)
  const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.88 });
  const flameMidMat = new THREE.MeshBasicMaterial({ color: 0xffb336, transparent: true, opacity: 0.92 });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff0b2, transparent: true, opacity: 0.95 });
  const flames = [];
  const flameSpecs = [
    { x: 0.0, z: 0.02, s: 1.05, h: 0.44, phase: 0.0 },
    { x: -0.17, z: 0.05, s: 0.78, h: 0.34, phase: 1.7 },
    { x: 0.16, z: -0.02, s: 0.82, h: 0.36, phase: 3.1 },
    { x: 0.04, z: -0.06, s: 0.68, h: 0.30, phase: 4.5 },
  ];
  flameSpecs.forEach((fs) => {
    const fGrp = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11 * fs.s, fs.h, 8), flameOuterMat);
    outer.position.y = fs.h * 0.5;
    fGrp.add(outer);
    const mid = new THREE.Mesh(new THREE.ConeGeometry(0.072 * fs.s, fs.h * 0.74, 8), flameMidMat);
    mid.position.y = fs.h * 0.38;
    fGrp.add(mid);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.038 * fs.s, fs.h * 0.46, 7), flameCoreMat);
    core.position.y = fs.h * 0.24;
    fGrp.add(core);
    fGrp.position.set(fs.x, 0.32, fs.z);
    grp.add(fGrp);
    flames.push({ mesh: fGrp, phase: fs.phase, baseY: 0.32 });
  });

  // Rising glowing sparks/embers
  const embers = [];
  const sparkGeo = new THREE.OctahedronGeometry(0.018, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffcf6b, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(sparkGeo, sparkMat);
    sp.position.set((Math.random() - 0.5) * 0.46, 0.35 + Math.random() * 0.55, (Math.random() - 0.5) * 0.18);
    grp.add(sp);
    embers.push({ mesh: sp, phase: i * 0.85, baseX: sp.position.x, speed: 0.55 + (i % 3) * 0.18 });
  }

  // Real Warm Firelight PointLight casting soft cozy glow into the room!
  const fireLight = new THREE.PointLight(0xff8e3c, 1.35, 7.2, 1.6);
  fireLight.position.set(0, 0.65, 0.55);
  grp.add(fireLight);

  // ---- MANTELPIECE HERO PROPS ----
  // 1) Antique Arched Mahogany Mantel Clock (matches Home's clock tick ASMR!)
  const clockGrp = new THREE.Group();
  const clockBase = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.07, 0.22), darkOakMat);
  clockBase.position.y = 0.035;
  clockGrp.add(clockBase);
  const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), makeMat(0x5c341d, { roughness: 0.48 }));
  clockBody.position.y = 0.20;
  clockGrp.add(clockBody);
  const clockArch = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.18, 22), makeMat(0x5c341d, { roughness: 0.48 }));
  clockArch.rotation.x = Math.PI / 2;
  clockArch.position.y = 0.33;
  clockGrp.add(clockArch);
  const dialBezel = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 10, 26), brassMat);
  dialBezel.position.set(0, 0.31, 0.095);
  clockGrp.add(dialBezel);
  const dialFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.148, 24),
    new THREE.MeshStandardMaterial({ map: getClockDialTexture(), roughness: 0.42 })
  );
  dialFace.position.set(0, 0.31, 0.096);
  clockGrp.add(dialFace);
  clockGrp.position.set(0, 1.96, 0.24);
  grp.add(clockGrp);

  // 2) Cluster of Honey Beeswax Pillar Candles with tiny glowing flames (left side of mantel)
  const candleColors = [0xe8b566, 0xd8924e, 0xf0c97e];
  const candleFlames = [];
  [
    [-0.78, 0.26, 0.054, 0.28],
    [-0.64, 0.18, 0.046, 0.20],
    [-0.88, 0.15, 0.040, 0.14],
  ].forEach(([cx, ch, cr, cz], idx) => {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(cr + 0.026, cr + 0.034, 0.032, 14), brassMat);
    holder.position.set(cx, 1.975, cz);
    grp.add(holder);
    const wax = new THREE.Mesh(new THREE.CylinderGeometry(cr * 0.96, cr, ch, 14), makeMat(candleColors[idx], { roughness: 0.54 }));
    wax.position.set(cx, 1.99 + ch / 2, cz);
    grp.add(wax);
    const cf = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.068, 8), flameCoreMat);
    cf.position.set(cx, 2.025 + ch, cz);
    grp.add(cf);
    candleFlames.push({ mesh: cf, phase: idx * 2.1 });
  });

  // 3) Glazed Celadon Vase with Rich Eucalyptus Sprigs (right side of mantel)
  const vasePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.072, 0),
    new THREE.Vector2(0.118, 0.11),
    new THREE.Vector2(0.098, 0.22),
    new THREE.Vector2(0.054, 0.30),
    new THREE.Vector2(0.068, 0.34),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 18), makeMat(0x5e8c7a, { roughness: 0.30 }));
  vase.position.set(0.76, 1.96, 0.22);
  grp.add(vase);
  const sprigMat = makeMat(0x477350, { roughness: 0.68 });
  [-0.26, 0.02, 0.26].forEach((rot, sIdx) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.44, 6), makeMat(0x3f543b));
    stem.position.set(0.76 + rot * 0.22, 2.40, 0.22 + (sIdx - 1) * 0.03);
    stem.rotation.z = -rot;
    grp.add(stem);
    for (let k = 0; k < 5; k++) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), sprigMat);
      lf.scale.set(1.25, 0.48, 0.95);
      lf.position.set(
        0.76 + rot * (0.14 + k * 0.065) + (k % 2 ? 0.048 : -0.048),
        2.30 + k * 0.078,
        0.22 + (sIdx - 1) * 0.04
      );
      grp.add(lf);
    }
  });

  // 4) Framed Watercolor Landscape Painting mounted right on the Chimney Breast!
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.10, 0.075), oakMat);
  artFrame.position.set(0, 3.16, 0.31);
  artFrame.castShadow = true;
  grp.add(artFrame);
  const artInnerGold = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.98, 0.082), brassMat);
  artInnerGold.position.set(0, 3.16, 0.312);
  grp.add(artInnerGold);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.90),
    new THREE.MeshStandardMaterial({ map: getWatercolorArtTexture(), roughness: 0.78 })
  );
  artCanvas.position.set(0, 3.16, 0.358);
  grp.add(artCanvas);

  // 5) Woven Firewood Basket beside the hearth (left)
  const basketPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.32, 0.34),
    new THREE.Vector2(0.30, 0.36),
    new THREE.Vector2(0.22, 0.04),
  ];
  const basket = new THREE.Mesh(new THREE.LatheGeometry(basketPts, 18), makeMat(0xb98a56, { roughness: 0.88 }));
  basket.position.set(-1.38, 0.02, 0.42);
  basket.castShadow = true;
  grp.add(basket);
  for (let i = 0; i < 4; i++) {
    const spareLog = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.46, 8), barkMat);
    spareLog.position.set(-1.38 + (i - 1.5) * 0.08, 0.28 + (i % 2) * 0.04, 0.42 + (i % 2 - 0.5) * 0.08);
    spareLog.rotation.set(0.18, i * 0.6, (i - 1.5) * 0.16);
    grp.add(spareLog);
  }

  return {
    root: grp,
    update(elapsed) {
      flames.forEach((f) => {
        const flick = 0.86 + Math.sin(elapsed * 9.5 + f.phase) * 0.14 + Math.cos(elapsed * 15.2 + f.phase * 1.7) * 0.07;
        f.mesh.scale.set(0.92 + (1 - flick) * 0.2, flick, 0.92 + (1 - flick) * 0.2);
        f.mesh.rotation.z = Math.sin(elapsed * 7.2 + f.phase) * 0.09;
      });
      candleFlames.forEach((cf) => {
        const s = 0.9 + Math.sin(elapsed * 11 + cf.phase) * 0.12;
        cf.mesh.scale.set(1, s, 1);
      });
      embers.forEach((e) => {
        const cycle = ((elapsed * e.speed + e.phase) % 1.0);
        e.mesh.position.y = 0.34 + cycle * 0.72;
        e.mesh.position.x = e.baseX + Math.sin(elapsed * 4.2 + e.phase) * 0.08;
        const sc = Math.sin(cycle * Math.PI);
        e.mesh.scale.setScalar(Math.max(0.01, sc));
      });
      fireLight.intensity = 1.25 + Math.sin(elapsed * 8.4) * 0.18 + Math.cos(elapsed * 13.7) * 0.10;
    },
  };
}

/** Carved Oak Apothecary & Tea Bookcase with books, ceramic teapot, bowls & cascading potted ivy */
function buildCozyBookcase(oakMat, darkOakMat, brassMat) {
  const grp = new THREE.Group();
  const W = 2.05;
  const H = 3.25;
  const D = 0.62;

  // Turned bun feet
  [[-W / 2 + 0.14, -D / 2 + 0.12], [W / 2 - 0.14, -D / 2 + 0.12], [-W / 2 + 0.14, D / 2 - 0.12], [W / 2 - 0.14, D / 2 - 0.12]].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), darkOakMat);
    foot.scale.set(1.1, 0.78, 1.1);
    foot.position.set(fx, 0.06, fz);
    grp.add(foot);
  });

  // Back panel + side gables
  const back = new THREE.Mesh(new THREE.BoxGeometry(W - 0.08, H - 0.18, 0.05), makeMat(0x835533, { roughness: 0.78 }));
  back.position.set(0, 0.10 + (H - 0.18) / 2, -D / 2 + 0.03);
  grp.add(back);

  [-1, 1].forEach((side) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.09, H - 0.12, D), oakMat);
    sideWall.position.set(side * (W / 2 - 0.045), 0.10 + (H - 0.12) / 2, 0);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    grp.add(sideWall);
  });

  // Stepped Cornice Crown Top
  const topBoard = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, 0.10, D + 0.14), darkOakMat);
  topBoard.position.set(0, H + 0.02, 0.02);
  topBoard.castShadow = true;
  grp.add(topBoard);

  const pediment = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.07, D + 0.06), oakMat);
  pediment.position.set(0, H - 0.06, 0.01);
  grp.add(pediment);

  // Lower enclosed wooden cabinet with double paneled doors & brass knobs
  const cabH = 0.88;
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.07, D + 0.06), darkOakMat);
  cabTop.position.set(0, 0.12 + cabH, 0.02);
  grp.add(cabTop);

  [-1, 1].forEach((side) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.11, cabH - 0.08, 0.05), oakMat);
    door.position.set(side * (W / 4 - 0.02), 0.12 + cabH / 2, D / 2 - 0.02);
    grp.add(door);
    const doorInset = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.25, cabH - 0.24, 0.02), makeMat(0xb67d4f, { roughness: 0.72 }));
    doorInset.position.set(side * (W / 4 - 0.02), 0.12 + cabH / 2, D / 2 + 0.01);
    grp.add(doorInset);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), brassMat);
    knob.position.set(side * 0.10, 0.12 + cabH * 0.56, D / 2 + 0.045);
    grp.add(knob);
  });

  // 3 Open Shelving Tiers
  const shelfYs = [1.66, 2.34, 2.98];
  shelfYs.forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, 0.06, D - 0.04), oakMat);
    shelf.position.set(0, sy, 0);
    shelf.receiveShadow = true;
    grp.add(shelf);
  });

  // Shelf 1 (y=1.03 top of cabinet): Cozy Ceramic Teapot + Stacked Matcha Cups + Wooden Caddy!
  const teapotMat = makeMat(0x527d77, { roughness: 0.28, metalness: 0.06 });
  const tpPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.165, 0.09),
    new THREE.Vector2(0.148, 0.18),
    new THREE.Vector2(0.082, 0.22),
    new THREE.Vector2(0.092, 0.24),
  ];
  const teapot = new THREE.Mesh(new THREE.LatheGeometry(tpPts, 18), teapotMat);
  teapot.position.set(-0.36, 1.04, 0.04);
  grp.add(teapot);
  const tpLid = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 8), teapotMat);
  tpLid.scale.set(1, 0.45, 1);
  tpLid.position.set(-0.36, 1.28, 0.04);
  grp.add(tpLid);
  const tpKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), brassMat);
  tpKnob.position.set(-0.36, 1.32, 0.04);
  grp.add(tpKnob);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 1.12, 0.04),
    new THREE.Vector3(-0.14, 1.17, 0.04),
    new THREE.Vector3(-0.11, 1.24, 0.04),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.022, 8, false), teapotMat));
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.49, 1.22, 0.04),
    new THREE.Vector3(-0.58, 1.16, 0.04),
    new THREE.Vector3(-0.51, 1.08, 0.04),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 10, 0.016, 8, false), darkOakMat));

  // Two stacked warm stoneware teacups + brass tea canister
  [0.14, 0.36].forEach((cx, idx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.10, 14), makeMat(idx === 0 ? 0xf2e3cb : 0xd99e76, { roughness: 0.42 }));
    cup.position.set(cx, 1.09, 0.08);
    grp.add(cup);
  });
  const teaCan = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 16), makeMat(0xc85b42, { roughness: 0.42 }));
  teaCan.position.set(0.62, 1.15, 0.02);
  grp.add(teaCan);
  const canLid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16), brassMat);
  canLid.position.set(0.62, 1.27, 0.02);
  grp.add(canLid);

  // Shelf 2 (y=1.69): Rich row of varied hardcover books (with gold spine bands + leaning book!)
  const bookColors = [0xb84c3e, 0x4f7a65, 0xd8a143, 0x4b5f82, 0x8b5468, 0x6c8c58, 0xc76d44, 0x5c4738];
  let bx = -0.78;
  bookColors.forEach((col, i) => {
    const bw = 0.085 + (i % 3) * 0.018;
    const bh = 0.34 + ((i * 7) % 5) * 0.04;
    const bd = 0.34 + (i % 2) * 0.05;
    const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), makeMat(col, { roughness: 0.72 }));
    book.position.set(bx + bw / 2, 1.69 + bh / 2, 0.04);
    grp.add(book);
    // Gold spine band accent
    const band = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.004, 0.024, 0.02), brassMat);
    band.position.set(bx + bw / 2, 1.69 + bh * 0.78, 0.04 + bd / 2);
    grp.add(band);
    bx += bw + 0.014;
  });
  // Leaning book on right
  const leanBook = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.40, 0.36), makeMat(0xd68c45, { roughness: 0.70 }));
  leanBook.position.set(0.28, 1.88, 0.04);
  leanBook.rotation.z = -0.26;
  grp.add(leanBook);
  // Small glowing amber lantern jar on right side of shelf 2
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 0.22, 14),
    new THREE.MeshStandardMaterial({ color: 0xffe4ad, emissive: 0xffab40, emissiveIntensity: 0.72, roughness: 0.35 })
  );
  jar.position.set(0.66, 1.80, 0.06);
  grp.add(jar);

  // Shelf 3 (y=2.37): Stacked horizontal books + tiny ceramic cat figurine + trailing pothos plant!
  [0, 1, 2].forEach((sIdx) => {
    const hBook = new THREE.Mesh(new THREE.BoxGeometry(0.42 - sIdx * 0.04, 0.068, 0.30), makeMat([0x5c7c6e, 0xd49654, 0x9b4d42][sIdx]));
    hBook.position.set(-0.54, 2.405 + sIdx * 0.07, 0.04);
    hBook.rotation.y = (sIdx - 1) * 0.10;
    grp.add(hBook);
  });

  // Trailing pothos plant perched on top-right edge cascading down
  const ivyPot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.16, 14), makeMat(0xebdcc6, { roughness: 0.52 }));
  ivyPot.position.set(0.64, 2.45, 0.08);
  grp.add(ivyPot);
  const ivyLeafMat = makeMat(0x528858, { roughness: 0.58 });
  const ivyVines = [];
  for (let v = 0; v < 3; v++) {
    const vGrp = new THREE.Group();
    const len = 0.58 + v * 0.18;
    const vineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08 + v * 0.04, -len * 0.32, 0.10),
      new THREE.Vector3(0.05 + v * 0.06, -len * 0.68, 0.13),
      new THREE.Vector3(0.10 + v * 0.04, -len, 0.11),
    ]);
    vGrp.add(new THREE.Mesh(new THREE.TubeGeometry(vineCurve, 12, 0.008, 6, false), makeMat(0x456e48)));
    for (let k = 1; k <= 6; k++) {
      const pt = vineCurve.getPoint(k / 6);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), ivyLeafMat);
      leaf.scale.set(1.25, 0.35, 1.0);
      leaf.position.copy(pt).add(new THREE.Vector3((k % 2 ? 0.032 : -0.032), 0, 0.02));
      leaf.rotation.set(0.4, k * 0.8, 0.3);
      vGrp.add(leaf);
    }
    vGrp.position.set(0.64 + (v - 1) * 0.07, 2.52, 0.14);
    grp.add(vGrp);
    ivyVines.push({ mesh: vGrp, phase: v * 1.4 });
  }

  return {
    root: grp,
    update(elapsed) {
      ivyVines.forEach((iv) => {
        iv.mesh.rotation.z = Math.sin(elapsed * 1.1 + iv.phase) * 0.035;
      });
    },
  };
}

/** Vintage Turned-Wood Pleated-Linen Floor Lamp with warm practical glow */
function buildCozyFloorLamp(darkOakMat, brassMat) {
  const grp = new THREE.Group();

  // Turned pedestal base
  const basePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.28, 0),
    new THREE.Vector2(0.26, 0.06),
    new THREE.Vector2(0.14, 0.12),
    new THREE.Vector2(0.055, 0.24),
    new THREE.Vector2(0.042, 1.85),
    new THREE.Vector2(0.068, 1.92),
    new THREE.Vector2(0.038, 2.02),
  ];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(basePts, 18), darkOakMat);
  stand.castShadow = true;
  grp.add(stand);

  // Brass collar accent
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.058, 0.12, 14), brassMat);
  collar.position.y = 1.98;
  grp.add(collar);

  // Scalloped Pleated Warm Linen Shade (warm self-lit inner glow!)
  const shadeMat = new THREE.MeshStandardMaterial({
    map: getFabricPleatTexture(),
    color: 0xfff0d4,
    emissive: new THREE.Color(0xffb454),
    emissiveIntensity: 0.42,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 0.48, 24, 1, true), shadeMat);
  shade.position.y = 2.22;
  grp.add(shade);

  // Top & bottom brass shade trim rings
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 8, 28), brassMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 2.46;
  grp.add(ringTop);
  const ringBot = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.014, 8, 32), brassMat);
  ringBot.rotation.x = Math.PI / 2;
  ringBot.position.y = 1.98;
  grp.add(ringBot);

  // Warm glowing bulb + pull chain tassel
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff5d4 })
  );
  bulb.position.y = 2.15;
  grp.add(bulb);

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 6), brassMat);
  chain.position.set(0.11, 1.88, 0.08);
  grp.add(chain);
  const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), brassMat);
  tassel.position.set(0.11, 1.75, 0.08);
  grp.add(tassel);

  const lampLight = new THREE.PointLight(0xffcb82, 0.85, 6.5, 1.7);
  lampLight.position.set(0, 2.08, 0.15);
  grp.add(lampLight);

  return {
    root: grp,
    update(elapsed) {
      lampLight.intensity = 0.82 + Math.sin(elapsed * 2.1) * 0.05;
    },
  };
}

/** Sculpted Indoor Fiddle-Leaf Fig / Monstera Plant in Glazed Planter on Wooden Stand */
function buildCozyBotanicalPlant(oakMat) {
  const grp = new THREE.Group();

  // Mid-century crossed wooden plant stand
  const standH = 0.34;
  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, standH + 0.16, 8), oakMat);
      leg.position.set(sx * 0.24, (standH + 0.16) / 2, sz * 0.24);
      grp.add(leg);
    });
  });
  const braceA = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.035, 0.04), oakMat);
  braceA.position.y = 0.22;
  grp.add(braceA);
  const braceB = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.52), oakMat);
  braceB.position.y = 0.22;
  grp.add(braceB);

  // Cream speckled ceramic planter
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.28, 0.36),
    new THREE.Vector2(0.29, 0.42),
    new THREE.Vector2(0.25, 0.42),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 20), makeMat(0xefe4d0, { roughness: 0.44 }));
  pot.position.y = 0.24;
  pot.castShadow = true;
  grp.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), makeMat(0x4b3828, { roughness: 0.94 }));
  soil.position.y = 0.62;
  grp.add(soil);

  // Sculpted broad botanical leaf geometry
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.14, 0.06, 0.22, 0.24, 0.14, 0.40);
  leafShape.quadraticCurveTo(0, 0.48, -0.14, 0.40);
  leafShape.bezierCurveTo(-0.22, 0.24, -0.14, 0.06, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });

  const stemMat = makeMat(0x526b46, { roughness: 0.78 });
  const leavesMatA = makeMat(0x4a7f52, { roughness: 0.52 });
  const leavesMatB = makeMat(0x5e9662, { roughness: 0.48 });

  const foliagePivot = new THREE.Group();
  foliagePivot.position.y = 0.62;
  grp.add(foliagePivot);

  const branches = [
    { angle: 0.2, len: 1.05, spread: 0.36, tilt: 0.62, s: 1.05 },
    { angle: 1.25, len: 0.92, spread: 0.42, tilt: 0.78, s: 0.96 },
    { angle: 2.35, len: 1.15, spread: 0.34, tilt: 0.52, s: 1.08 },
    { angle: 3.55, len: 0.85, spread: 0.40, tilt: 0.82, s: 0.92 },
    { angle: 4.65, len: 0.98, spread: 0.38, tilt: 0.68, s: 1.0 },
    { angle: 5.55, len: 0.74, spread: 0.32, tilt: 0.92, s: 0.84 },
    { angle: 0.75, len: 0.66, spread: 0.28, tilt: 0.95, s: 0.78 },
    { angle: 2.95, len: 1.26, spread: 0.22, tilt: 0.38, s: 0.94 },
  ];
  branches.forEach((b, idx) => {
    const tipX = Math.cos(b.angle) * b.spread;
    const tipZ = Math.sin(b.angle) * b.spread;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(tipX * 0.45, b.len * 0.55, tipZ * 0.45),
      new THREE.Vector3(tipX, b.len, tipZ),
    ]);
    foliagePivot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.016, 7, false), stemMat));

    const leaf = new THREE.Mesh(leafGeo, idx % 2 === 0 ? leavesMatA : leavesMatB);
    leaf.position.set(tipX, b.len, tipZ);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = -b.angle + Math.PI / 2;
    leaf.rotation.x = b.tilt;
    leaf.scale.setScalar(b.s);
    leaf.castShadow = true;
    foliagePivot.add(leaf);
  });

  return {
    root: grp,
    update(elapsed) {
      foliagePivot.rotation.z = Math.sin(elapsed * 0.95) * 0.025;
      foliagePivot.rotation.x = Math.cos(elapsed * 0.78) * 0.018;
    },
  };
}

/** Low Japanese Oak Tea Table (Chabudai) with steaming porcelain teacup & hanami dango plate */
function buildCozyTeaTable(oakMat, darkOakMat) {
  const grp = new THREE.Group();

  // Beveled oval/rounded tabletop
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.065, 28), oakMat);
  top.scale.set(1.12, 1, 0.88);
  top.position.y = 0.38;
  top.castShadow = true;
  top.receiveShadow = true;
  grp.add(top);

  // Subtle underside apron
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.06, 24), darkOakMat);
  apron.scale.set(1.12, 1, 0.88);
  apron.position.y = 0.32;
  grp.add(apron);

  // 4 tapered splayed legs
  [[-0.36, -0.26], [0.36, -0.26], [-0.36, 0.26], [0.36, 0.26]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.36, 10), darkOakMat);
    leg.position.set(lx, 0.18, lz);
    leg.rotation.z = lx > 0 ? -0.10 : 0.10;
    leg.rotation.x = lz > 0 ? 0.10 : -0.10;
    leg.castShadow = true;
    grp.add(leg);
  });

  // Woven bamboo placemat
  const mat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.34), makeMat(0xddc799, { roughness: 0.9 }));
  mat.position.set(0.04, 0.42, 0.02);
  mat.rotation.y = 0.14;
  grp.add(mat);

  // Ceramic matcha cup with frothy green tea surface
  const cupPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.068, 0),
    new THREE.Vector2(0.095, 0.075),
    new THREE.Vector2(0.088, 0.135),
    new THREE.Vector2(0.076, 0.135),
    new THREE.Vector2(0.072, 0.095),
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 18), makeMat(0x3f5e4c, { roughness: 0.38 }));
  cup.position.set(-0.14, 0.425, 0.04);
  grp.add(cup);
  const teaSurf = new THREE.Mesh(new THREE.CircleGeometry(0.076, 16), makeMat(0x7ca655, { roughness: 0.32 }));
  teaSurf.rotation.x = -Math.PI / 2;
  teaSurf.position.set(-0.14, 0.53, 0.04);
  grp.add(teaSurf);

  // Delicate ceramic plate with 3-color Hanami Dango skewer!
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.025, 20), makeMat(0xf8efe2, { roughness: 0.32 }));
  plate.position.set(0.18, 0.435, -0.02);
  grp.add(plate);
  const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.24, 6), makeMat(0xcfa872));
  skewer.rotation.z = Math.PI / 2;
  skewer.rotation.y = 0.35;
  skewer.position.set(0.18, 0.475, -0.02);
  grp.add(skewer);
  [0xf7b7c6, 0xfaf3e6, 0x89b372].forEach((dCol, dIdx) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), makeMat(dCol, { roughness: 0.42 }));
    const off = (dIdx - 1) * 0.064;
    ball.position.set(0.18 + Math.cos(0.35) * off, 0.48, -0.02 - Math.sin(0.35) * off);
    grp.add(ball);
  });

  // Gentle rising steam wisps above the warm tea
  const steams = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), steamMat);
    puff.position.set(-0.14, 0.58 + i * 0.10, 0.04);
    grp.add(puff);
    steams.push({ mesh: puff, phase: i * 0.33 });
  }

  return {
    root: grp,
    update(elapsed) {
      steams.forEach((st) => {
        const c = (elapsed * 0.38 + st.phase) % 1;
        st.mesh.position.y = 0.56 + c * 0.38;
        st.mesh.position.x = -0.14 + Math.sin(elapsed * 2.2 + st.phase * 6) * 0.025;
        const sc = Math.sin(c * Math.PI);
        st.mesh.scale.setScalar(0.55 + sc * 0.9);
      });
    },
  };
}

// ======================== MAIN COZY CAT HOME ROOM BUILDER ========================
export function buildDetailedHomeRoom() {
  const group = new THREE.Group();
  const updaters = [];

  const W = 11.4;
  const D = 8.4;
  const H = 5.4;
  const backZ = -3.4;
  const frontZ = backZ + D;
  const centerZ = (backZ + frontZ) / 2;

  const floorMat = new THREE.MeshStandardMaterial({
    map: getWarmPlankTexture(),
    roughness: 0.68,
    metalness: 0.03,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: getPlasterWallTexture(),
    roughness: 0.90,
  });
  const wainscotMat = makeMat(0xd6b78f, { roughness: 0.74 });
  const wainscotInsetMat = makeMat(0xc8a477, { roughness: 0.78 });
  const oakMat = makeMat(0x9a633b, { roughness: 0.58 });
  const darkOakMat = makeMat(0x694024, { roughness: 0.62 });
  const brassMat = makeMat(0xd9ae54, { roughness: 0.32, metalness: 0.72 });
  const curtainMat = new THREE.MeshStandardMaterial({
    map: getFabricPleatTexture(),
    color: 0xf0e0ca,
    roughness: 0.88,
  });

  // 1. Crafted Hardwood Floor Slab + Beveled Perimeter Plinth
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.28, D), floorMat);
  floor.position.set(0, -0.14, centerZ);
  floor.receiveShadow = true;
  group.add(floor);

  const floorTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.26, 0.16, D + 0.26), darkOakMat);
  floorTrim.position.set(0, -0.32, centerZ);
  group.add(floorTrim);

  // 2. Plush Hand-Tufted Woven Center Rug with Braided Rim & Fringe Tassels!
  const rugMat = new THREE.MeshStandardMaterial({
    map: getCraftRugTexture(),
    roughness: 0.94,
  });
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.20, 2.24, 0.038, 56), rugMat);
  rug.position.set(0, 0.019, 0.22);
  rug.receiveShadow = true;
  group.add(rug);

  const rugBraid = new THREE.Mesh(new THREE.TorusGeometry(2.21, 0.036, 10, 64), makeMat(0xd4ba92, { roughness: 0.92 }));
  rugBraid.rotation.x = Math.PI / 2;
  rugBraid.position.set(0, 0.022, 0.22);
  group.add(rugBraid);

  // Soft cotton fringe tassels spaced neatly around the rug
  const tasselMat = makeMat(0xf4ead8, { roughness: 0.94 });
  const tasselGeo = new THREE.CylinderGeometry(0.012, 0.022, 0.11, 6);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const t = new THREE.Mesh(tasselGeo, tasselMat);
    t.position.set(Math.cos(a) * 2.28, 0.016, 0.22 + Math.sin(a) * 2.28);
    t.rotation.z = Math.PI / 2;
    t.rotation.y = -a;
    group.add(t);
  }

  // 3. Textured Plaster Back Wall with Real Cutout Window Opening
  const winW = 3.2;
  const winH = 2.28;
  const winBotY = 1.62;
  const winTopY = winBotY + winH;
  const sideSpan = (W - winW) / 2;

  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, H, 0.28), wallMat);
  backWallLeft.position.set(-(winW / 2 + sideSpan / 2), H / 2, backZ);
  backWallLeft.receiveShadow = true;
  group.add(backWallLeft);

  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, H, 0.28), wallMat);
  backWallRight.position.set(winW / 2 + sideSpan / 2, H / 2, backZ);
  backWallRight.receiveShadow = true;
  group.add(backWallRight);

  const backWallBelow = new THREE.Mesh(new THREE.BoxGeometry(winW, winBotY, 0.28), wallMat);
  backWallBelow.position.set(0, winBotY / 2, backZ);
  backWallBelow.receiveShadow = true;
  group.add(backWallBelow);

  const backWallAbove = new THREE.Mesh(new THREE.BoxGeometry(winW, H - winTopY, 0.28), wallMat);
  backWallAbove.position.set(0, winTopY + (H - winTopY) / 2, backZ);
  backWallAbove.receiveShadow = true;
  group.add(backWallAbove);

  // Recessed Shaker Wainscoting Panels + Profiled Chair Rail & Baseboard
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 1.24, 0.06), wainscotMat);
  backWainscot.position.set(0, 0.625, backZ + 0.16);
  backWainscot.receiveShadow = true;
  group.add(backWainscot);

  const panelCount = 12;
  const panelStep = (W - 0.8) / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const px = -W / 2 + 0.4 + panelStep * (i + 0.5);
    const inset = new THREE.Mesh(new THREE.BoxGeometry(panelStep - 0.16, 0.78, 0.025), wainscotInsetMat);
    inset.position.set(px, 0.66, backZ + 0.195);
    group.add(inset);
  }

  const backRail = new THREE.Mesh(new THREE.BoxGeometry(W + 0.04, 0.09, 0.13), oakMat);
  backRail.position.set(0, 1.28, backZ + 0.19);
  group.add(backRail);

  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.18, 0.12), darkOakMat);
  backBaseboard.position.set(0, 0.09, backZ + 0.19);
  group.add(backBaseboard);

  // 4. Architectural Bay Picture Window + Layered Exterior Garden & Clouds
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(winW + 1.0, winH + 0.9),
    new THREE.MeshBasicMaterial({ map: getWindowSkyTexture() })
  );
  skyPane.position.set(0, winBotY + winH / 2, backZ - 0.68);
  group.add(skyPane);

  // Soft warm glowing sun & gentle drifting layered clouds outside
  const outSun = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff3be })
  );
  outSun.position.set(0.88, winBotY + 1.62, backZ - 0.56);
  group.add(outSun);

  const winCloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const winCloudA = new THREE.Group();
  [[0, 0, 0.26], [-0.24, -0.05, 0.19], [0.25, -0.04, 0.21], [0.06, 0.10, 0.17]].forEach(([cx, cy, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), winCloudMat);
    p.scale.set(1.25, 0.72, 0.35);
    p.position.set(cx, cy, 0);
    winCloudA.add(p);
  });
  winCloudA.position.set(-0.62, winBotY + 1.48, backZ - 0.48);
  group.add(winCloudA);

  // Swaying Sakura / Maple tree bough peeking in from outside top-left window corner!
  const outBough = new THREE.Group();
  const boughCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.85, winTopY - 0.22, backZ - 0.36),
    new THREE.Vector3(-1.25, winTopY - 0.42, backZ - 0.34),
    new THREE.Vector3(-0.72, winTopY - 0.32, backZ - 0.32),
  ]);
  outBough.add(new THREE.Mesh(new THREE.TubeGeometry(boughCurve, 10, 0.032, 7, false), darkOakMat));
  [
    [-1.42, winTopY - 0.34, 0.22, 0xf8c9d6],
    [-1.12, winTopY - 0.46, 0.20, 0x87b67c],
    [-0.86, winTopY - 0.28, 0.19, 0xffdbe5],
    [-0.64, winTopY - 0.36, 0.16, 0x99c48d],
  ].forEach(([bx, by, br, col]) => {
    const cluster = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
    cluster.scale.set(1.2, 0.78, 0.45);
    cluster.position.set(bx, by, backZ - 0.32);
    outBough.add(cluster);
  });
  group.add(outBough);

  // Subtle translucent glass reflections
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(winW - 0.08, winH - 0.08),
    new THREE.MeshPhysicalMaterial({
      color: 0xeaf6ff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.12,
      metalness: 0.08,
      depthWrite: false,
    })
  );
  glassPane.position.set(0, winBotY + winH / 2, backZ + 0.02);
  group.add(glassPane);

  // Deep Stepped Wooden Window Casing, Sill & Delicate Lattice Muntins
  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.48, 0.12, 0.44), oakMat);
  sill.position.set(0, winBotY - 0.03, backZ + 0.22);
  sill.castShadow = true;
  sill.receiveShadow = true;
  group.add(sill);
  const sillApron = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.34, 0.08, 0.14), darkOakMat);
  sillApron.position.set(0, winBotY - 0.12, backZ + 0.19);
  group.add(sillApron);

  const winHeader = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.44, 0.16, 0.36), oakMat);
  winHeader.position.set(0, winTopY + 0.06, backZ + 0.16);
  group.add(winHeader);
  const winCrown = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.56, 0.07, 0.40), darkOakMat);
  winCrown.position.set(0, winTopY + 0.17, backZ + 0.18);
  group.add(winCrown);

  [-winW / 2, winW / 2].forEach((x) => {
    const casing = new THREE.Mesh(new THREE.BoxGeometry(0.16, winH + 0.12, 0.30), oakMat);
    casing.position.set(x, winBotY + winH / 2, backZ + 0.14);
    group.add(casing);
  });

  // Central mullion + delicate upper transom & sash crossbars
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.068, winH, 0.12), oakMat);
  mullionV.position.set(0, winBotY + winH / 2, backZ + 0.09);
  group.add(mullionV);
  [-winW * 0.25, winW * 0.25].forEach((mx) => {
    const subV = new THREE.Mesh(new THREE.BoxGeometry(0.032, winH, 0.07), oakMat);
    subV.position.set(mx, winBotY + winH / 2, backZ + 0.07);
    group.add(subV);
  });
  [0.44, 0.78].forEach((frac) => {
    const barH = new THREE.Mesh(new THREE.BoxGeometry(winW, frac === 0.44 ? 0.062 : 0.036, 0.09), oakMat);
    barH.position.set(0, winBotY + winH * frac, backZ + 0.08);
    group.add(barH);
  });

  // Brass-finial Curtain Rod + Sculpted Pleated Curtains with Tiebacks
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, winW + 1.48, 12), darkOakMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, winTopY + 0.34, backZ + 0.32);
  group.add(rod);
  [-1, 1].forEach((side) => {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), brassMat);
    finial.position.set(side * (winW / 2 + 0.76), winTopY + 0.34, backZ + 0.32);
    group.add(finial);
    const curtain = buildSculptedCurtain(side, winH, curtainMat, brassMat);
    curtain.position.set(side * (winW / 2 + 0.30), winBotY + winH / 2 - 0.04, backZ + 0.31);
    group.add(curtain);
  });

  // Windowsill Storytelling Vignette: Multi-petal Succulent Rosette (right) + Mini Ceramic Cat & Tea Tin (left)
  const succulent = buildSucculentPot();
  succulent.position.set(0.98, winBotY + 0.03, backZ + 0.28);
  group.add(succulent);

  // Cute tiny curled ceramic sleeping cat figurine on left sill
  const miniCatMat = makeMat(0xfcf6ea, { roughness: 0.28 });
  const miniCat = new THREE.Group();
  const mcBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), miniCatMat);
  mcBody.scale.set(1.25, 0.72, 0.92);
  mcBody.position.y = 0.06;
  miniCat.add(mcBody);
  const mcHead = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), miniCatMat);
  mcHead.position.set(0.08, 0.11, 0.02);
  miniCat.add(mcHead);
  [-0.03, 0.03].forEach((ez) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.048, 6), miniCatMat);
    ear.position.set(0.08, 0.175, 0.02 + ez);
    miniCat.add(ear);
  });
  miniCat.position.set(-1.14, winBotY + 0.03, backZ + 0.28);
  miniCat.rotation.y = 0.42;
  group.add(miniCat);

  // 5. Open Left & Right Sides (no enclosing side walls!) — Sculpted Timber Corner Pillars & Top Crown Beam
  [-1, 1].forEach((side) => {
    const postH = H - 0.16;
    const edgePost = new THREE.Mesh(new THREE.BoxGeometry(0.28, postH, 0.36), oakMat);
    edgePost.position.set(side * (W / 2 + 0.02), postH / 2 + 0.01, backZ + 0.02);
    group.add(edgePost);
    // Decorative timber capital bracket
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.44), darkOakMat);
    cap.position.set(side * (W / 2 + 0.02), H - 0.24, backZ + 0.02);
    group.add(cap);
  });

  const backBeam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.44, 0.28, 0.42), darkOakMat);
  backBeam.position.set(0, H - 0.06, backZ + 0.04);
  group.add(backBeam);

  // Warm Fairy String Lights draped softly across the upper timber beam!
  const fairyBulbs = [];
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W / 2 + 0.2, H - 0.22, backZ + 0.26),
    new THREE.Vector3(-2.8, H - 0.62, backZ + 0.28),
    new THREE.Vector3(0.0, H - 0.28, backZ + 0.26),
    new THREE.Vector3(2.8, H - 0.62, backZ + 0.28),
    new THREE.Vector3(W / 2 - 0.2, H - 0.22, backZ + 0.26),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 36, 0.009, 6, false), darkOakMat));
  const bulbGeo = new THREE.SphereGeometry(0.046, 10, 8);
  for (let i = 1; i <= 15; i++) {
    const pt = wireCurve.getPoint(i / 16);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0xfff2c6,
      emissive: 0xffb84d,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    });
    const b = new THREE.Mesh(bulbGeo, bMat);
    b.position.copy(pt).add(new THREE.Vector3(0, -0.045, 0));
    group.add(b);
    fairyBulbs.push({ mat: bMat, phase: i * 0.65 });
  }

  // ==================== HERO ROOM FURNITURE (CLEAR OF CENTER RUG & ORBIT LANES!) ====================

  // A. Back-Left: Cozy Brick & Oak Hearth Fireplace (matches Home's Fireplace & Clock ASMR!)
  const fireplace = buildCozyHearthFireplace(oakMat, darkOakMat, brassMat);
  fireplace.root.position.set(-3.72, 0.0, backZ + 0.44);
  group.add(fireplace.root);
  updaters.push((t) => fireplace.update(t));

  // B. Back-Right: Carved Oak Apothecary & Tea Bookcase with Teapot, Books & Trailing Pothos
  const bookcase = buildCozyBookcase(oakMat, darkOakMat, brassMat);
  bookcase.root.position.set(3.86, 0.0, backZ + 0.50);
  group.add(bookcase.root);
  updaters.push((t) => bookcase.update(t));

  // C. Inner Back-Right: Vintage Pleated-Shade Floor Lamp casting warm golden light (cleanly clear of curtain!)
  const floorLamp = buildCozyFloorLamp(darkOakMat, brassMat);
  floorLamp.root.position.set(2.50, 0.0, backZ + 0.88);
  floorLamp.root.scale.setScalar(0.92);
  group.add(floorLamp.root);
  updaters.push((t) => floorLamp.update(t));

  // D. Mid-Left: Low Chabudai Tea Table with Steaming Matcha & Hanami Dango!
  const teaTable = buildCozyTeaTable(oakMat, darkOakMat);
  teaTable.root.position.set(-3.26, 0.0, 0.35);
  teaTable.root.rotation.y = 0.28;
  group.add(teaTable.root);
  updaters.push((t) => teaTable.update(t));

  // E. Mid-Right: Lush Sculpted Botanical Fiddle-Leaf Fig Plant on Wooden Stand
  const plant = buildCozyBotanicalPlant(oakMat);
  plant.root.position.set(3.45, 0.0, 0.18);
  plant.root.rotation.y = -0.35;
  group.add(plant.root);
  updaters.push((t) => plant.update(t));

  // Soft warm sunlit floor glow streaming diagonally from the picture window
  const sunPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.8),
    new THREE.MeshBasicMaterial({ color: 0xfff5d4, transparent: true, opacity: 0.16, depthWrite: false })
  );
  sunPatch.rotation.x = -Math.PI / 2;
  sunPatch.position.set(0.15, 0.044, -1.25);
  group.add(sunPatch);

  return {
    root: group,
    update(elapsed) {
      winCloudA.position.x = -0.62 + Math.sin(elapsed * 0.20) * 0.44;
      outBough.rotation.z = Math.sin(elapsed * 0.85) * 0.012;
      fairyBulbs.forEach((fb) => {
        fb.mat.emissiveIntensity = 0.92 + Math.sin(elapsed * 2.2 + fb.phase) * 0.30;
      });
      for (const fn of updaters) fn(elapsed);
    },
  };
}
