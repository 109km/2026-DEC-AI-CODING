import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getSandRippleTexture,
  getHieroglyphWallTexture,
  buildGroundDisk,
  addFloatingMotes,
} from './worldHelpers.js';

const gzTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (gzTexCache[key]) return gzTexCache[key];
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
  gzTexCache[key] = tex;
  return tex;
}

/** Sun-Baked Weathered Giza Limestone Masonry Texture (crisp ashlar courses, ochre strata & desert patina!) */
function getGizaLimestoneTexture(rx = 2, ry = 2) {
  return cachedTex(`gz_limestone_${rx}_${ry}`, 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e3ba76');
    g.addColorStop(0.5, '#d5a55d');
    g.addColorStop(1, '#c49048');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    let s = 43;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    // Individual weathered limestone ashlar block courses
    const rows = 14;
    const rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * 34;
      let x = -offset;
      while (x < w) {
        const bw = 54 + Math.floor(rand() * 38);
        const shade = (rand() - 0.5) * 26;
        const R = Math.min(255, Math.max(0, 218 + shade));
        const G = Math.min(255, Math.max(0, 174 + shade * 0.85));
        const B = Math.min(255, Math.max(0, 104 + shade * 0.65));
        ctx.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
        ctx.fillRect(x + 2, y + 2, bw - 3, rowH - 3);
        // Sunlit upper bevel highlight & warm shadow groove
        ctx.fillStyle = 'rgba(255, 240, 200, 0.22)';
        ctx.fillRect(x + 2, y + 2, bw - 3, 2.5);
        ctx.fillStyle = 'rgba(92, 56, 22, 0.26)';
        ctx.fillRect(x, y + rowH - 2, bw, 2.5);
        ctx.fillRect(x + bw - 2, y, 2.5, rowH);
        x += bw;
      }
    }

    // Fine wind-blown desert grain speckles
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,244,214,0.12)' : 'rgba(105,68,26,0.11)';
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 5, 1.5 + rand() * 3);
    }
  }, rx, ry);
}

/** Authentic Khafre Pyramid Casing Texture: weathered limestone courses below + smooth pale Tura limestone summit cap! */
function getKhafreCasingTexture() {
  return cachedTex('gz_khafre_casing_v2', 512, 512, (ctx, w, h) => {
    // Lower 74% weathered golden stepped limestone courses
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#f3e5c6');
    g.addColorStop(0.24, '#e6d3ad');
    g.addColorStop(0.30, '#d8aa62');
    g.addColorStop(0.70, '#c8954c');
    g.addColorStop(1.0, '#b6803b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Horizontal stepped pyramid courses on lower 74%
    for (let y = Math.floor(h * 0.27); y < h; y += 14) {
      ctx.fillStyle = 'rgba(92, 56, 20, 0.28)';
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = 'rgba(255, 236, 186, 0.16)';
      ctx.fillRect(0, y + 3, w, 2);
    }

    // Ragged preserved smooth white Tura limestone casing on the upper 27% (Khafre's unmistakable signature!)
    ctx.fillStyle = '#f2e6cc';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.27);
    for (let x = w; x >= 0; x -= 24) {
      const jag = Math.sin(x * 0.055) * 14 + Math.cos(x * 0.13) * 8;
      ctx.lineTo(x, h * 0.27 + jag);
    }
    ctx.closePath();
    ctx.fill();

    // Subtle shadow lip under the eroded white limestone cap edge
    ctx.strokeStyle = 'rgba(110, 74, 34, 0.32)';
    ctx.lineWidth = 4;
    ctx.stroke();
  });
}

/** Museum-Grade Inlaid Golden Sun-Temple Sanctuary Floor Texture (lapis, turquoise, gold cartouches & central Solar Disc!) */
function getSolarAltarFloorTexture() {
  return cachedTex('gz_solar_altar_v2', 512, 512, (ctx, w, h) => {
    // Warm sunlit sandstone altar pavement
    const bg = ctx.createRadialGradient(w / 2, h / 2, 24, w / 2, h / 2, w * 0.62);
    bg.addColorStop(0, '#ebd098');
    bg.addColorStop(0.7, '#ddb672');
    bg.addColorStop(1, '#c89a52');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle stone flagstone seams
    ctx.strokeStyle = 'rgba(128, 86, 36, 0.20)';
    ctx.lineWidth = 2;
    for (let i = 64; i < w; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 36);
      ctx.lineTo(i, h - 36);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(36, i);
      ctx.lineTo(w - 36, i);
      ctx.stroke();
    }

    // Royal Lapis Lazuli & Gold Egyptian Lotus Border Band
    ctx.fillStyle = '#1e4a82';
    ctx.fillRect(0, 0, w, 30);
    ctx.fillRect(0, h - 30, w, 30);
    ctx.fillRect(0, 0, 30, h);
    ctx.fillRect(w - 30, 0, 30, h);

    // Repeating turquoise & gold mosaic inlay blocks around the lapis border
    for (let p = 24; p < w - 24; p += 28) {
      ctx.fillStyle = (p / 28) % 2 === 0 ? '#e8bd4c' : '#2d8d8a';
      ctx.fillRect(p, 9, 14, 12);
      ctx.fillRect(p, h - 21, 14, 12);
      ctx.fillRect(9, p, 12, 14);
      ctx.fillRect(w - 21, p, 12, 14);
    }
    ctx.strokeStyle = '#f2cc62';
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Central Inlaid Golden Solar Sunburst Halo (frames the cat & instruments cleanly!)
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = '#c88d2c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 134, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#1f508c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.stroke();

    // 24 subtle golden sun-ray petals radiating between the rings
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#e9bd4c' : '#2d8c88';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124);
      ctx.lineTo(cx + Math.cos(a - 0.08) * 144, cy + Math.sin(a - 0.08) * 144);
      ctx.lineTo(cx + Math.cos(a + 0.08) * 144, cy + Math.sin(a + 0.08) * 144);
      ctx.closePath();
      ctx.fill();
    }
  });
}

/** Striped Gold & Lapis Pharaoh Nemes Headdress Texture for the Great Sphinx */
function getNemesStripeTexture() {
  return cachedTex('gz_nemes_v2', 256, 256, (ctx, w, h) => {
    for (let y = 0; y < h; y += 20) {
      ctx.fillStyle = (y / 20) % 2 === 0 ? '#23508a' : '#dfb354';
      ctx.fillRect(0, y, w, 20);
    }
  });
}

/** Painterly Pinnate Date Palm Frond Texture (feathery date-palm leaflets — zero solid blocks!) */
function getDatePalmFrondTexture() {
  return cachedTex('gz_palm_frond_v2', 128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#6d8242';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, h);
    ctx.quadraticCurveTo(w * 0.52, h * 0.45, w / 2, 8);
    ctx.stroke();

    const cols = ['#4b7236', '#5c8742', '#6e994e', '#3e622c'];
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

function getFeatheredSunHaloTexture() {
  return cachedTex('gz_sun_halo_v2', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w * 0.46);
    g.addColorStop(0.0, 'rgba(255, 245, 200, 0.85)');
    g.addColorStop(0.32, 'rgba(255, 214, 120, 0.42)');
    g.addColorStop(0.72, 'rgba(255, 186, 86, 0.10)');
    g.addColorStop(1.0, 'rgba(255, 186, 86, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Organic Teardrop Brazier Flame Texture (glowing white-gold core -> amber -> soft orange tip — zero stiff cones!) */
function getSoftFlameTexture() {
  return cachedTex('gz_soft_flame_v1', 128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Outer soft fiery orange teardrop
    const drawTeardrop = (cx, botY, topY, halfW, gradStops) => {
      const g = ctx.createLinearGradient(0, botY, 0, topY);
      gradStops.forEach(([stop, col]) => g.addColorStop(stop, col));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.bezierCurveTo(cx + halfW * 1.15, botY - (botY - topY) * 0.42, cx + halfW, botY, cx, botY);
      ctx.bezierCurveTo(cx - halfW, botY, cx - halfW * 1.15, botY - (botY - topY) * 0.42, cx, topY);
      ctx.closePath();
      ctx.fill();
    };
    drawTeardrop(w * 0.5, h * 0.94, h * 0.06, w * 0.38, [
      [0.0, 'rgba(255, 104, 24, 0.92)'],
      [0.45, 'rgba(255, 152, 36, 0.85)'],
      [0.82, 'rgba(255, 186, 56, 0.42)'],
      [1.0, 'rgba(255, 186, 56, 0.0)'],
    ]);
    drawTeardrop(w * 0.5, h * 0.92, h * 0.24, w * 0.24, [
      [0.0, 'rgba(255, 210, 88, 0.96)'],
      [0.55, 'rgba(255, 240, 148, 0.85)'],
      [1.0, 'rgba(255, 240, 148, 0.0)'],
    ]);
    drawTeardrop(w * 0.5, h * 0.90, h * 0.52, w * 0.13, [
      [0.0, 'rgba(255, 252, 224, 1.0)'],
      [1.0, 'rgba(255, 248, 192, 0.0)'],
    ]);
  });
}

/** Sculpted Obsidian & Gold Bastet Sacred Cat Statue (贝斯特猫神像) perched on a hieroglyphic altar pedestal! */
function buildBastetCatStatue(hieroMat, goldMat) {
  const grp = new THREE.Group();
  const obsidianMat = makeMat(0x1f222a, { roughness: 0.24, metalness: 0.35 });
  const turquoiseMat = makeMat(0x28918b, { roughness: 0.38 });

  // Stepped hieroglyphic sandstone pedestal
  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), goldMat);
  pedBase.position.y = 0.07;
  grp.add(pedBase);
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), hieroMat);
  ped.position.y = 0.42;
  ped.castShadow = true;
  grp.add(ped);
  const pedCap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), goldMat);
  pedCap.position.y = 0.74;
  grp.add(pedCap);

  // Regal seated Bastet feline body (LatheGeometry silhouette!)
  const bodyPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.20, 0.14),
    new THREE.Vector2(0.15, 0.38),
    new THREE.Vector2(0.11, 0.58),
    new THREE.Vector2(0.08, 0.68),
  ];
  const catGrp = new THREE.Group();
  catGrp.position.y = 0.78;
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 18), obsidianMat);
  body.scale.set(0.92, 1.0, 1.15);
  body.castShadow = true;
  catGrp.add(body);

  // Straight elegant forelegs & sculpted paws
  [-0.07, 0.07].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.44, 10), obsidianMat);
    leg.position.set(px, 0.22, 0.12);
    catGrp.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), obsidianMat);
    paw.scale.set(0.9, 0.65, 1.3);
    paw.position.set(px, 0.03, 0.15);
    catGrp.add(paw);
  });

  // Broad golden & turquoise Usekh pectoral collar!
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.028, 8, 20), goldMat);
  collar.rotation.x = Math.PI / 2 + 0.28;
  collar.position.set(0, 0.56, 0.04);
  catGrp.add(collar);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), turquoiseMat);
  gem.position.set(0, 0.52, 0.16);
  catGrp.add(gem);

  // Poised Egyptian cat head + tall pointed ears + golden ear-ring hoops!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), obsidianMat);
  head.scale.set(0.92, 1.05, 1.08);
  head.position.set(0, 0.76, 0.03);
  catGrp.add(head);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), obsidianMat);
  muzzle.scale.set(0.9, 0.78, 1.15);
  muzzle.position.set(0, 0.72, 0.13);
  catGrp.add(muzzle);

  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.17, 6), obsidianMat);
    ear.position.set(s * 0.078, 0.92, 0.02);
    ear.rotation.z = -s * 0.14;
    catGrp.add(ear);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), goldMat);
    ring.position.set(s * 0.105, 0.87, 0.03);
    catGrp.add(ring);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), goldMat);
    eye.position.set(s * 0.052, 0.77, 0.135);
    catGrp.add(eye);
  });

  // Curled Egyptian tail wrapping cleanly around the right flank
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, -0.16),
    new THREE.Vector3(0.18, 0.06, -0.10),
    new THREE.Vector3(0.20, 0.05, 0.08),
    new THREE.Vector3(0.13, 0.05, 0.17),
  ]);
  catGrp.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.026, 7, false), obsidianMat));
  grp.add(catGrp);
  return grp;
}

/** Gilded Bronze Lotus Temple Brazier (圣殿火盆) with glowing coals & animated flickering flames! */
function buildTempleBrazier(goldMat) {
  const grp = new THREE.Group();
  const bronzeMat = makeMat(0x5a3e22, { roughness: 0.42, metalness: 0.65 });
  const emberMat = makeEmissiveMat(0xff6b22, 0xff4208, 1.25, 0.65);

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.10, 12), bronzeMat);
  foot.position.y = 0.05;
  grp.add(foot);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.48, 8), bronzeMat);
    leg.position.set(Math.cos(a) * 0.14, 0.30, Math.sin(a) * 0.14);
    leg.rotation.z = -Math.cos(a) * 0.12;
    leg.rotation.x = Math.sin(a) * 0.12;
    grp.add(leg);
  }
  const bowlPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0.02),
    new THREE.Vector2(0.24, 0.10),
    new THREE.Vector2(0.30, 0.22),
    new THREE.Vector2(0.34, 0.26),
    new THREE.Vector2(0.28, 0.26),
    new THREE.Vector2(0.22, 0.14),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), bronzeMat);
  bowl.position.y = 0.46;
  grp.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 8, 24), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.71;
  grp.add(rim);

  const coals = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), emberMat);
  coals.scale.set(1, 0.38, 1);
  coals.position.y = 0.68;
  grp.add(coals);

  // Soft organic crossed teardrop flame ribbons flickering naturally inside the bronze lotus bowl!
  const flameMat = new THREE.MeshBasicMaterial({
    map: getSoftFlameTexture(),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const flames = [];
  const fSpecs = [
    [0, 0, 0.34, 0.54, 0, 0],
    [0, 0, 0.32, 0.50, Math.PI / 2, 1.5],
    [-0.08, 0.04, 0.22, 0.36, 0.5, 2.8],
    [0.08, -0.04, 0.22, 0.34, -0.6, 4.1],
  ];
  fSpecs.forEach(([fx, fz, fw, fh, ry, phase]) => {
    const geo = new THREE.PlaneGeometry(fw, fh);
    geo.translate(0, fh * 0.46, 0);
    const f = new THREE.Mesh(geo, flameMat);
    f.position.set(fx, 0.68, fz);
    f.rotation.y = ry;
    f.userData = { phase };
    grp.add(f);
    flames.push(f);
  });

  return {
    root: grp,
    update(t) {
      flames.forEach((f) => {
        const p = f.userData.phase;
        const sy = 0.86 + Math.sin(t * 7.2 + p) * 0.16 + Math.cos(t * 11.8 + p) * 0.07;
        const sx = 0.94 + Math.cos(t * 6.4 + p) * 0.08;
        f.scale.set(sx, sy, 1);
        f.rotation.z = Math.sin(t * 5.2 + p) * 0.09;
      });
    },
  };
}

/** Sculpted Great Sphinx of Giza (狮身人面像) with lion haunches, Dream Stele, striped Nemes headdress & royal Uraeus! */
function buildSculptedGreatSphinx(stoneMat, goldMat) {
  const grp = new THREE.Group();
  const nemesMat = new THREE.MeshStandardMaterial({ map: getNemesStripeTexture(), roughness: 0.65 });

  // Grounded carved limestone bedrock cliff plunging deeply down into the Sahara valley sand (zero floating!)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 7.6, 2.8), stoneMat);
  plinth.position.set(0.1, -3.55, 0);
  grp.add(plinth);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.26, 3.1), makeMat(0xc79248, { roughness: 0.88 }));
  ledge.position.set(0.1, 0.22, 0);
  grp.add(ledge);

  // Muscular recumbent lion torso + rounded hindquarters
  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 1.25), stoneMat);
  torso.position.set(0.35, 0.82, 0);
  grp.add(torso);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.76, 14, 10), stoneMat);
  chest.scale.set(1.05, 1.05, 0.92);
  chest.position.set(-0.85, 0.95, 0);
  grp.add(chest);
  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 10), stoneMat);
  haunch.scale.set(1.18, 0.96, 0.95);
  haunch.position.set(1.48, 0.78, 0);
  grp.add(haunch);

  // Outstretched monumental forepaws + carved toes + Dream Stele between the paws!
  [-0.44, 0.44].forEach((pz) => {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.34), stoneMat);
    paw.position.set(-1.72, 0.42, pz);
    grp.add(paw);
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), stoneMat);
    knuckle.scale.set(1.2, 0.85, 0.9);
    knuckle.position.set(-2.54, 0.40, pz);
    grp.add(knuckle);
  });
  const stele = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.44), makeMat(0xc48b52, { roughness: 0.80 }));
  stele.position.set(-1.35, 0.62, 0);
  grp.add(stele);

  // Sculpted Pharaoh Head + Striped Gold & Lapis Nemes Royal Headdress with wing flaps + Uraeus cobra!
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 0.52, 12), stoneMat);
  neck.position.set(-1.05, 1.56, 0);
  grp.add(neck);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.50, 16, 12), stoneMat);
  face.scale.set(1.06, 1.12, 0.94);
  face.position.set(-1.14, 2.02, 0);
  grp.add(face);
  // Subtle sculpted stone nose bridge, brow ridge & kohl-rimmed eyes so the Sphinx face reads clearly in sunlit 3/4 view!
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.14), makeMat(0xd4a45c, { roughness: 0.86 }));
  nose.position.set(-1.60, 1.98, 0);
  grp.add(nose);
  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.54), makeMat(0xc8954c, { roughness: 0.86 }));
  browRidge.position.set(-1.54, 2.13, 0);
  grp.add(browRidge);
  const kohlMat = makeMat(0x4a3420, { roughness: 0.78 });
  [-0.18, 0.18].forEach((ez) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.16), kohlMat);
    eye.position.set(-1.58, 2.06, ez);
    grp.add(eye);
  });
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.24), makeMat(0xba843e, { roughness: 0.88 }));
  mouth.position.set(-1.59, 1.80, 0);
  grp.add(mouth);

  // Flared Nemes crown & broad twin pleated cheek wings
  const nemesTop = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.72, 0.98, 12), nemesMat);
  nemesTop.scale.set(0.95, 1.0, 1.28);
  nemesTop.position.set(-0.98, 1.98, 0);
  grp.add(nemesTop);
  [-0.50, 0.50].forEach((lz) => {
    const lappet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.82, 0.24), nemesMat);
    lappet.position.set(-1.26, 1.52, lz);
    lappet.rotation.z = 0.16;
    grp.add(lappet);
  });
  // Golden royal brow band + Uraeus cobra + ceremonial beard
  const brow = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.045, 8, 20), goldMat);
  brow.rotation.x = Math.PI / 2;
  brow.position.set(-1.12, 2.24, 0);
  grp.add(brow);
  const cobra = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 8), goldMat);
  cobra.position.set(-1.60, 2.34, 0);
  grp.add(cobra);
  const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.36, 8), goldMat);
  beard.position.set(-1.54, 1.48, 0);
  beard.rotation.z = 0.18;
  grp.add(beard);

  return grp;
}

/** Monumental Carved Hieroglyphic Granite Obelisk (方尖碑) with Gleaming Golden Pyramidion Cap! */
function buildEgyptianObelisk(hieroMat, goldMat, height = 7.4) {
  const grp = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.2, 1.55), makeMat(0xcfa05a, { roughness: 0.86 }));
  plinth.position.y = 0.6;
  grp.add(plinth);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, height, 4), hieroMat);
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 1.2 + height * 0.5;
  grp.add(shaft);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 4), goldMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 1.2 + height + 0.36;
  grp.add(cap);
  return grp;
}

/** Sculpted Feathery Egyptian Date Palm Tree (curved ringed trunk + arched alpha-painted palm fronds — zero blobs!) */
function buildDesertDatePalm(scale = 1.0, leanX = 0.4) {
  const grp = new THREE.Group();
  const trunkMat = makeMat(0x7c5a38, { roughness: 0.94 });
  const frondMat = new THREE.MeshStandardMaterial({
    map: getDatePalmFrondTexture(),
    transparent: true,
    alphaTest: 0.22,
    roughness: 0.74,
    side: THREE.DoubleSide,
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.2, 0),
    new THREE.Vector3(leanX * 0.3, 1.4, 0.08),
    new THREE.Vector3(leanX * 0.8, 2.8, -0.06),
    new THREE.Vector3(leanX, 3.8, 0),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.14, 7, false), trunkMat));

  // 10 gracefully arched curved palm fronds radiating from the crown (clamped t >= 0 so Math.pow never produces NaN!)
  const frondGeo = new THREE.PlaneGeometry(0.95, 2.35, 2, 6);
  frondGeo.translate(0, 2.35 / 2, 0);
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const y = fPos.getY(i);
    const t = Math.max(0, Math.min(1, y / 2.35));
    // Arch outward and droop softly toward tip
    fPos.setZ(i, Math.pow(t, 1.65) * 1.15);
    fPos.setY(i, y - Math.pow(t, 2.1) * 0.72);
  }
  frondGeo.computeVertexNormals();

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const f = new THREE.Mesh(frondGeo, frondMat);
    f.position.set(leanX, 3.72, 0);
    f.rotation.order = 'YXZ';
    f.rotation.y = a;
    f.rotation.x = 0.58 + (i % 2) * 0.24;
    grp.add(f);
  }
  grp.scale.setScalar(scale);
  return grp;
}

/** Wind-Carved Sculpted Sahara Barchan Sand Dunes Terrain (smooth S-curved crests, NOT sphere balls!) */
function buildSculptedSaharaDunes(sandMat) {
  const geo = new THREE.PlaneGeometry(118, 92, 64, 48);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // Keep foreground around the Great Pyramid base & Nile river channel low, rise into sweeping Sahara dunes across valley & far horizon!
    const distFromCenter = Math.hypot(x * 0.75, z + 6);
    const valleyMask = Math.min(1, Math.max(0, (distFromCenter - 11) / 14));
    const nileTrough = 1 - Math.exp(-Math.pow((x + 17.5 + Math.sin(z * 0.08) * 3.2) / 5.5, 2));
    const ridge1 = Math.abs(Math.sin(x * 0.095 + Math.sin(z * 0.075) * 1.6)) * 2.8;
    const ridge2 = Math.sin(z * 0.11 - x * 0.05) * 1.25;
    const farRise = Math.max(0, (-z - 22) * 0.14);
    const h = (ridge1 + ridge2) * valleyMask * nileTrough + farRise * nileTrough;
    pos.setY(i, h);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, sandMat);
  mesh.position.set(0, -10.8, -14);
  mesh.receiveShadow = true;
  return mesh;
}

// ==================== MAIN HIGH-CRAFT GIZA PYRAMID SANCTUARY BUILDER ====================
export function buildDetailedGoldenSunTempleWorld() {
  const group = new THREE.Group();
  const animItems = [];

  const limestoneMat = new THREE.MeshStandardMaterial({
    map: getGizaLimestoneTexture(2, 2),
    roughness: 0.86,
  });
  const pyrFaceMat = new THREE.MeshStandardMaterial({
    map: getGizaLimestoneTexture(3, 3),
    roughness: 0.86,
  });
  const khafreMat = new THREE.MeshStandardMaterial({
    map: getKhafreCasingTexture(),
    roughness: 0.80,
  });
  const warmStoneMat = makeMat(0xdfb268, { roughness: 0.86 });
  const shadowStoneMat = makeMat(0xbe8940, { roughness: 0.90 });
  const hieroMat = new THREE.MeshStandardMaterial({
    map: getHieroglyphWallTexture(),
    roughness: 0.82,
  });
  const goldMat = makeMat(0xf0c24b, { roughness: 0.28, metalness: 0.78 });
  const lapisMat = makeMat(0x1f4e8c, { roughness: 0.50 });

  // 1. HERO PERCH: STEPPED SUMMIT SANCTUARY OF THE GREAT PYRAMID OF KHUFU (flush at y = 0!)
  const summit = new THREE.Group();
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.48, 5.4), limestoneMat);
  topSlab.position.set(0, -0.24, 0.05);
  topSlab.receiveShadow = true;
  summit.add(topSlab);

  // Inlaid Golden Solar Sunburst & Lapis Mosaic Sanctuary Mat flush at y = 0.004!
  const altarMat = new THREE.MeshStandardMaterial({
    map: getSolarAltarFloorTexture(),
    roughness: 0.76,
  });
  const altarTop = new THREE.Mesh(new THREE.BoxGeometry(6.45, 0.032, 4.65), altarMat);
  altarTop.position.set(0, -0.004, 0.05);
  altarTop.receiveShadow = true;
  summit.add(altarTop);

  // Twin Sculpted Obsidian & Gold Bastet Sacred Cat Guardians on the back altar corners!
  [-1, 1].forEach((side) => {
    const bastet = buildBastetCatStatue(hieroMat, goldMat);
    bastet.position.set(side * 3.18, 0, -2.15);
    bastet.rotation.y = -side * 0.42;
    summit.add(bastet);
  });

  // Twin Crackling Gilded-Bronze Lotus Temple Braziers on the front altar corners (matches ASMR Braziers!)
  [-1, 1].forEach((side) => {
    const brazier = buildTempleBrazier(goldMat);
    brazier.root.position.set(side * 3.12, 0, 1.98);
    summit.add(brazier.root);
    animItems.push((t) => brazier.update(t));
  });

  // 14 Monumental Stepped Weathered Limestone Courses plunging steeply down to the Sahara desert valley (-10.8)!
  for (let tier = 1; tier <= 14; tier++) {
    const h = 0.78;
    const w = 7.2 + tier * 1.46;
    const d = 5.4 + tier * 1.40;
    const y = -0.48 - (tier - 0.5) * h;
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      tier % 2 === 0 ? limestoneMat : warmStoneMat
    );
    block.position.set(0, y, 0.05);
    block.receiveShadow = true;
    summit.add(block);
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.08, d + 0.08), shadowStoneMat);
    ledge.position.set(0, y + h * 0.46, 0.05);
    summit.add(ledge);
  }
  group.add(summit);

  // 2. SCULPTED WIND-CARVED SAHARA SAND DUNES (warm amber-ochre contrast!) + SHIMMERING NILE OASIS + FEATHERY DATE PALMS!
  const sandMat = new THREE.MeshStandardMaterial({
    map: getSandRippleTexture(),
    color: 0xe3b165,
    roughness: 0.94,
  });
  group.add(buildGroundDisk(sandMat, { radius: 80, y: -11.0 }));
  group.add(buildSculptedSaharaDunes(sandMat));

  // Graceful S-curving turquoise Nile River & desert oasis lagoon curving cleanly across the sunlit left valley
  const nileShape = new THREE.Shape();
  for (let i = 0; i <= 24; i++) {
    const z = -55 + (i / 24) * 85;
    const cx = -15.5 - Math.sin(z * 0.08) * 3.0;
    if (i === 0) nileShape.moveTo(cx - 3.2, z);
    else nileShape.lineTo(cx - 3.2, z);
  }
  for (let i = 24; i >= 0; i--) {
    const z = -55 + (i / 24) * 85;
    const cx = -15.5 - Math.sin(z * 0.08) * 3.0;
    nileShape.lineTo(cx + 3.2, z);
  }
  nileShape.closePath();
  const nileGeo = new THREE.ShapeGeometry(nileShape);
  nileGeo.rotateX(Math.PI / 2);
  const nileMesh = new THREE.Mesh(
    nileGeo,
    new THREE.MeshPhysicalMaterial({ color: 0x26829a, roughness: 0.16, clearcoat: 0.85 })
  );
  nileMesh.position.y = -10.45;
  group.add(nileMesh);

  // Feathery Egyptian Date Palms planted visibly around the valley palms & Sphinx ridge!
  [
    [-11.8, -6.2, -16.5, 1.32, 0.42],
    [-13.4, -7.2, -19.2, 1.24, -0.32],
    [-9.8, -5.8, -14.2, 1.18, 0.35],
    [11.6, -6.0, -15.2, 1.25, -0.38],
    [13.4, -6.8, -17.8, 1.16, 0.30],
  ].forEach(([px, py, pz, sc, lean]) => {
    const palm = buildDesertDatePalm(sc, lean);
    palm.position.set(px, py, pz);
    group.add(palm);
    // Warm sandstone dune mound anchoring each valley palm trunk cleanly into the terrain
    const mound = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 8), warmStoneMat);
    mound.scale.set(1.2, 1.8, 1.1);
    mound.position.set(px, py - 3.4, pz);
    group.add(mound);
  });

  // 3. MONUMENTAL SISTER GREAT PYRAMIDS OF GIZA (KHAFRE WITH ERODED WHITE LIMESTONE CAP + MENKAURE + QUEEN'S PYRAMID)!
  const khafre = new THREE.Mesh(new THREE.ConeGeometry(10.6, 12.6, 4), khafreMat);
  khafre.rotation.y = Math.PI / 4;
  khafre.position.set(-10.8, -10.8 + 6.3, -24.5);
  group.add(khafre);

  const menkaure = new THREE.Mesh(new THREE.ConeGeometry(7.8, 9.6, 4), pyrFaceMat);
  menkaure.rotation.y = Math.PI / 4;
  menkaure.position.set(11.4, -10.8 + 4.8, -22.5);
  group.add(menkaure);

  // Smaller Queen's Pyramid visibly stepping beside Menkaure on the right plateau!
  const queenPyr = new THREE.Mesh(new THREE.ConeGeometry(4.4, 5.4, 4), pyrFaceMat);
  queenPyr.rotation.y = Math.PI / 4;
  queenPyr.position.set(16.6, -9.2 + 2.7, -23.5);
  group.add(queenPyr);

  // 4. SCULPTED GREAT SPHINX OF GIZA (3/4 turned toward camera so its regal face, Nemes & outstretched paws shine!)
  const sphinx = buildSculptedGreatSphinx(warmStoneMat, goldMat);
  sphinx.position.set(4.6, -2.55, -15.6);
  sphinx.rotation.y = 0.62;
  sphinx.scale.setScalar(1.08);
  group.add(sphinx);

  // Monumental Carved Hieroglyphic Granite Obelisk balancing the left Giza causeway!
  const obeliskL = buildEgyptianObelisk(hieroMat, goldMat, 9.4);
  obeliskL.position.set(-4.6, -9.8, -16.4);
  group.add(obeliskL);

  // 5. RADIANT SEAMLESS SOLAR DISC OF RA + FEATHERED GOLDEN HALO + SHIMMERING GOLDEN SAND MOTES!
  const sunGrp = new THREE.Group();
  sunGrp.position.set(0.4, 3.85, -30.5);
  sunGrp.add(new THREE.Mesh(new THREE.CircleGeometry(2.35, 36), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })));
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(12.5, 12.5),
    new THREE.MeshBasicMaterial({
      map: getFeatheredSunHaloTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.position.z = -0.1;
  sunGrp.add(halo);
  group.add(sunGrp);

  const sunLight = new THREE.PointLight(0xffcb68, 1.8, 22, 1.4);
  sunLight.position.set(0, 3.8, -1.8);
  group.add(sunLight);

  const goldMotes = addFloatingMotes(group, {
    count: 34,
    color: 0xffe696,
    size: 0.058,
    spreadX: 10.5,
    minY: -1.4,
    maxY: 4.5,
    zCenter: -1.5,
    zSpread: 6.8,
  });

  animItems.push((t) => {
    halo.scale.setScalar(1 + Math.sin(t * 1.2) * 0.045);
    goldMotes.forEach((m) => {
      const d = m.userData;
      m.position.x = d.bx + Math.sin(t * 0.45 + d.phase) * 0.65;
      m.position.y = d.by + Math.cos(t * 0.65 + d.phase) * 0.25;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
