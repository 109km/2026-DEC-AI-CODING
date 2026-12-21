import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getStoneFlagstoneTexture,
  getImperialPlaqueTexture,
  buildGroundDisk,
  addStarfield,
} from './worldHelpers.js';

const clTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (clTexCache[key]) return clTexCache[key];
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
  clTexCache[key] = tex;
  return tex;
}

/** Imperial Golden Glazed Tile Texture (琉璃瓦) with rich fluted bamboo-rib shading & amber specular bands */
function getImperialGlazedTileTexture() {
  return cachedTex('cl_glazed_gold_v2', 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c88318');
    g.addColorStop(0.5, '#df9d28');
    g.addColorStop(1, '#b87212');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Fluted glazed bamboo-tile vertical channels
    const ribW = 24;
    for (let x = 0; x < w; x += ribW) {
      const rg = ctx.createLinearGradient(x, 0, x + ribW, 0);
      rg.addColorStop(0.0, 'rgba(72, 36, 4, 0.52)');
      rg.addColorStop(0.28, 'rgba(255, 224, 130, 0.42)');
      rg.addColorStop(0.58, 'rgba(235, 168, 42, 0.14)');
      rg.addColorStop(0.88, 'rgba(84, 42, 6, 0.48)');
      rg.addColorStop(1.0, 'rgba(54, 24, 2, 0.55)');
      ctx.fillStyle = rg;
      ctx.fillRect(x, 0, ribW, h);
    }

    // Horizontal overlapping tile-course seams
    for (let y = 0; y < h; y += 36) {
      ctx.fillStyle = 'rgba(78, 38, 6, 0.34)';
      ctx.fillRect(0, y, w, 3.5);
      ctx.fillStyle = 'rgba(255, 232, 148, 0.20)';
      ctx.fillRect(0, y + 4, w, 2);
    }
  }, 2, 2);
}

/** Imperial Crimson Silk Brocade Sanctuary Mat (御用云纹锦垫) resting flush at y=0 */
function getImperialBrocadeTexture() {
  return cachedTex('cl_brocade_v2', 512, 512, (ctx, w, h) => {
    // Rich Forbidden City crimson silk gradient
    const g = ctx.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.6);
    g.addColorStop(0, '#9e201d');
    g.addColorStop(0.7, '#7c1716');
    g.addColorStop(1, '#590f10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle woven gold damask diamond lattice across the silk
    ctx.strokeStyle = 'rgba(238, 192, 86, 0.14)';
    ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + h, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }

    // Double gilded imperial key-fret border (回字纹)
    ctx.strokeStyle = '#e8bd56';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#c8922c';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Decorative gold corner cloud-scroll ruyi flourishes
    const corners = [[46, 46, 0], [w - 46, 46, Math.PI / 2], [w - 46, h - 46, Math.PI], [46, h - 46, -Math.PI / 2]];
    corners.forEach(([cx, cy, rot]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = '#f2cc6c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(0, 0);
      ctx.lineTo(26, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14, 14, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Subtle central golden lotus halo ring framing the cat's seat
    ctx.strokeStyle = 'rgba(244, 204, 102, 0.32)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 114, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

/** Authentic Painted Qing/Ming Hexi Caihua (和玺彩画) Teal, Indigo & Gold Architrave Frieze */
function getHexiFriezeTexture() {
  return cachedTex('cl_hexi_frieze_v2', 512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#1b5a58';
    ctx.fillRect(0, 0, w, h);
    // Upper & lower royal indigo bands
    ctx.fillStyle = '#1e3c64';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 24, w, 24);
    // Gold border lines
    ctx.fillStyle = '#e5b84b';
    ctx.fillRect(0, 22, w, 5);
    ctx.fillRect(0, h - 27, w, 5);
    // Repeating golden cloud-scroll medallions
    for (let x = 32; x < w; x += 64) {
      ctx.strokeStyle = '#f0c65d';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(x, h / 2, 22, 18, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#c43a2e';
      ctx.beginPath();
      ctx.arc(x, h / 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.arc(x, h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 3, 1);
}

/** Backlit Ming/Qing Carved Wooden Lattice Window (隔扇窗) glowing warmly with amber interior candlelight */
function getChineseLatticeWindowTexture() {
  return cachedTex('cl_lattice_win_v2', 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.55, 16, w / 2, h / 2, w * 0.65);
    g.addColorStop(0, '#fff2c4');
    g.addColorStop(0.55, '#ffb954');
    g.addColorStop(1, '#cf6c22');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Dark crimson lacquered wood lattice frame & classic octagonal/key-fret mullions
    ctx.strokeStyle = '#5a1612';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.lineWidth = 6;
    for (let x = 44; x < w - 20; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 10);
      ctx.lineTo(x, h - 10);
      ctx.stroke();
    }
    for (let y = 44; y < h - 20; y += 42) {
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(w - 10, y);
      ctx.stroke();
    }
    // Central decorative diamond lattice insert
    ctx.strokeStyle = '#6c1b14';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(w / 2, 28);
    ctx.lineTo(w - 28, h / 2);
    ctx.lineTo(w / 2, h - 28);
    ctx.lineTo(28, h / 2);
    ctx.closePath();
    ctx.stroke();
  });
}

/** Crimson Silk Palace Lantern Texture with vertical bamboo ribs & gilded calligraphy medallion */
function getPalaceLanternSilkTexture() {
  return cachedTex('cl_lantern_silk_v2', 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#c21e1a');
    g.addColorStop(0.28, '#ff4d2e');
    g.addColorStop(0.55, '#ff8e3c');
    g.addColorStop(0.82, '#e33022');
    g.addColorStop(1, '#961310');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Fine vertical lantern ribs
    for (let x = 0; x < w; x += 22) {
      ctx.fillStyle = 'rgba(110, 14, 10, 0.34)';
      ctx.fillRect(x, 0, 2.5, h);
    }
    // Gold-rimmed silk medallions with auspicious 福 character
    [w * 0.25, w * 0.75].forEach((cx) => {
      ctx.strokeStyle = '#ffd978';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, h / 2, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffe9a3';
      ctx.font = 'bold 34px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('福', cx, h / 2 + 2);
    });
  });
}

/** Painterly Warm Harvest Moon Texture with subtle craters & golden glow */
function getMoonTexture() {
  return cachedTex('cl_moon_v2', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.45, h * 0.44, 12, w / 2, h / 2, w * 0.46);
    g.addColorStop(0, '#fff9e6');
    g.addColorStop(0.68, '#ffe7a8');
    g.addColorStop(0.92, '#f5c770');
    g.addColorStop(1, 'rgba(245, 199, 112, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.47, 0, Math.PI * 2);
    ctx.fill();
    // Delicate mare shading
    ctx.fillStyle = 'rgba(204, 148, 72, 0.16)';
    [
      [0.38, 0.42, 26], [0.58, 0.36, 18], [0.54, 0.58, 22], [0.42, 0.62, 14],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(w * cx, h * cy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function getSoftHaloTexture(hexRgb = '255, 178, 86') {
  return cachedTex(`cl_halo_${hexRgb}`, 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w * 0.48);
    g.addColorStop(0.0, `rgba(${hexRgb}, 0.65)`);
    g.addColorStop(0.35, `rgba(${hexRgb}, 0.25)`);
    g.addColorStop(0.75, `rgba(${hexRgb}, 0.05)`);
    g.addColorStop(1.0, `rgba(${hexRgb}, 0.0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Sculpted Curved Imperial Golden-Tile Xieshan Roof (歇山顶) with silky smooth concave slopes, corner ridges & golden Chiwen finials! */
function buildImperialGoldenRoof({ width = 10, depth = 5.4, height = 1.85, tileMat, goldMat, ridgeMat }) {
  const grp = new THREE.Group();

  // Silky-smooth concave curved rectangular hip roof (LatheGeometry(pts, 4) — ZERO stair-stepping!)
  const pts = [];
  const segs = 12;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const r = Math.SQRT1_2 * (0.28 + 0.72 * Math.pow(1 - t, 1.48));
    const y = height * Math.pow(t, 1.15);
    pts.push(new THREE.Vector2(r, y));
  }
  const roofGeo = new THREE.LatheGeometry(pts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roofMesh = new THREE.Mesh(roofGeo, tileMat);
  roofMesh.scale.set(width, 1.0, depth);
  roofMesh.castShadow = true;
  grp.add(roofMesh);

  // Solid underside eave soffit trim so the concave roof looks thick and finished from low angles
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, 0.14, depth * 0.90), ridgeMat);
  soffit.position.y = 0.04;
  grp.add(soffit);

  // Main upper central ridge beam (正脊) + ornate upturned Chiwen dragon-fish finials (鸱吻)!
  const ridgeW = width * 0.34;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(ridgeW, 0.22, 0.28), ridgeMat);
  ridge.position.y = height + 0.08;
  grp.add(ridge);

  [-1, 1].forEach((side) => {
    const chiwen = new THREE.Group();
    chiwen.position.set(side * (ridgeW * 0.5), height + 0.18, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.24), goldMat);
    body.position.y = 0.16;
    chiwen.add(body);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 8, 14, Math.PI * 1.35), goldMat);
    curl.position.set(-side * 0.08, 0.36, 0);
    curl.rotation.z = side > 0 ? 0.4 : Math.PI - 0.4;
    chiwen.add(curl);
    grp.add(chiwen);
  });

  // 4 sweeping upturned curved corner hip ridges (垂脊 / 飞檐)!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * (ridgeW * 0.46), height + 0.04, sz * 0.08),
        new THREE.Vector3(sx * (width * 0.36), height * 0.44, sz * (depth * 0.32)),
        new THREE.Vector3(sx * (width * 0.50), 0.04, sz * (depth * 0.50)),
        new THREE.Vector3(sx * (width * 0.55), 0.28, sz * (depth * 0.55)),
      ]);
      grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.085, 7, false), ridgeMat));
      // Golden eave tip bell cap
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.24, 6), goldMat);
      tip.position.set(sx * (width * 0.56), 0.34, sz * (depth * 0.56));
      tip.rotation.z = -sx * 0.45;
      tip.rotation.x = sz * 0.45;
      grp.add(tip);
    }
  }

  return grp;
}

/** Sculpted Ornate Hexagonal Crimson Silk Palace Lantern (六角宫灯) with carved frame & swaying gold tassel */
function buildPalaceHexLantern({ scale = 1.0, goldMat, woodMat }) {
  const grp = new THREE.Group();
  const silkMat = new THREE.MeshStandardMaterial({
    map: getPalaceLanternSilkTexture(),
    emissive: new THREE.Color(0xff5226),
    emissiveMap: getPalaceLanternSilkTexture(),
    emissiveIntensity: 0.92,
    roughness: 0.42,
  });

  // Top carved gold-capped pagoda canopy
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 0.14, 6), woodMat);
  topCap.position.y = 0.36;
  grp.add(topCap);
  const topTrim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.022, 6, 6), goldMat);
  topTrim.rotation.x = Math.PI / 2;
  topTrim.position.y = 0.29;
  grp.add(topTrim);

  // Glowing ribbed silk lantern body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.27, 0.56, 6), silkMat);
  body.position.y = 0;
  grp.add(body);

  // 6 vertical dark-rosewood corner mullions around the silk panels
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.60, 6), woodMat);
    post.position.set(Math.cos(a) * 0.30, 0, Math.sin(a) * 0.30);
    grp.add(post);
  }

  // Bottom carved ring & silky crimson-gold hanging tassel
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.12, 6), woodMat);
  botCap.position.y = -0.34;
  grp.add(botCap);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), goldMat);
  knot.position.y = -0.44;
  grp.add(knot);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 8), makeMat(0xc92620, { roughness: 0.65 }));
  tassel.rotation.x = Math.PI;
  tassel.position.y = -0.64;
  grp.add(tassel);

  grp.scale.setScalar(scale);
  return grp;
}

/** Carved Rosewood Floor Palace Lantern Stand (红木宫灯架) flanking the hero golden rooftop! */
function buildHeroLanternStand({ side = -1, woodMat, goldMat }) {
  const grp = new THREE.Group();
  // Stepped carved rosewood base
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.12, 8), woodMat);
  base1.position.y = 0.06;
  grp.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.16, 8), goldMat);
  base2.position.y = 0.18;
  grp.add(base2);

  // Tall turned column + graceful curved dragon-scroll hook arm reaching inward!
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 2.32, 10), woodMat);
  pole.position.y = 1.38;
  grp.add(pole);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.02, 8, 12), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.95;
  grp.add(collar);

  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.48, 0),
    new THREE.Vector3(-side * 0.28, 2.74, 0),
    new THREE.Vector3(-side * 0.66, 2.66, 0),
    new THREE.Vector3(-side * 0.72, 2.48, 0),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.036, 7, false), woodMat));
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), goldMat);
  fin.position.set(0, 2.58, 0);
  grp.add(fin);

  // Hanging lantern pivot so the palace lantern sways gently in the night breeze!
  const pivot = new THREE.Group();
  pivot.position.set(-side * 0.70, 2.48, 0);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), goldMat);
  cord.position.y = -0.12;
  pivot.add(cord);
  const lan = buildPalaceHexLantern({ scale: 0.96, goldMat, woodMat });
  lan.position.y = -0.58;
  pivot.add(lan);
  grp.add(pivot);
  grp.userData.pivot = pivot;
  return grp;
}

/** Sculpted Miniature Imperial Roof-Ridge Guardian Beast (脊兽) sitting proudly on a golden glazed pedestal! */
function buildRoofGuardianBeast(goldMat, scale = 1.0) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.24), goldMat);
  ped.position.y = 0.04;
  g.add(ped);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
  body.scale.set(0.85, 1.05, 1.25);
  body.position.set(0, 0.16, 0);
  g.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldMat);
  chest.position.set(0, 0.26, 0.05);
  g.add(chest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), goldMat);
  head.position.set(0, 0.35, 0.08);
  g.add(head);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.08, 5), goldMat);
    ear.position.set(s * 0.045, 0.42, 0.06);
    ear.rotation.z = -s * 0.35;
    g.add(ear);
  }
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 6, 12, Math.PI * 1.2), goldMat);
  tail.position.set(0, 0.24, -0.12);
  tail.rotation.y = Math.PI / 2;
  g.add(tail);
  g.scale.setScalar(scale);
  return g;
}

/** Gilded Bronze Tripod Incense Censer (博山香炉) with gently rising sandalwood smoke wisps */
function buildBronzeIncenseCenser(goldMat) {
  const grp = new THREE.Group();
  const bronzeMat = makeMat(0x7c5528, { roughness: 0.38, metalness: 0.68 });
  // 3 curved tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.16, 8), bronzeMat);
    leg.position.set(Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14);
    grp.add(leg);
  }
  const bowlPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0.02),
    new THREE.Vector2(0.22, 0.10),
    new THREE.Vector2(0.20, 0.19),
    new THREE.Vector2(0.17, 0.22),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), bronzeMat);
  bowl.position.y = 0.10;
  grp.add(bowl);
  // Twin curved golden handles
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 14, Math.PI), goldMat);
    ear.position.set(side * 0.21, 0.26, 0);
    ear.rotation.z = -side * Math.PI / 2;
    grp.add(ear);
  });
  // Pierced mountain-peak bronze lid
  const lid = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.22, 14), goldMat);
  lid.position.y = 0.42;
  grp.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), goldMat);
  knob.position.y = 0.54;
  grp.add(knob);

  const wisps = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xffe8c8, transparent: true, opacity: 0.26, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), smokeMat);
    puff.position.set(0, 0.58 + i * 0.16, 0);
    grp.add(puff);
    wisps.push({ mesh: puff, phase: i * 0.25 });
  }

  return {
    root: grp,
    update(t) {
      wisps.forEach((w) => {
        const c = (t * 0.30 + w.phase) % 1;
        w.mesh.position.y = 0.56 + c * 0.72;
        w.mesh.position.x = Math.sin(t * 1.8 + w.phase * 6) * 0.045;
        w.mesh.scale.setScalar(0.5 + Math.sin(c * Math.PI) * 1.15);
      });
    },
  };
}

/** Authentic Two-Tier Imperial Gatehouse / Drum Tower (猫禅古坊) with Hanbaiyu Marble Balustrade, Crimson Columns & Carved Lattice Windows! */
function buildImperialGatehouse({ tileMat, vermMat, goldMat, ridgeMat, marbleMat, friezeMat, winMat, woodMat }) {
  const grp = new THREE.Group();

  // 1. Grounded Carved Hanbaiyu White Marble Xumizuo Terrace (plunging cleanly to courtyard y = 0!)
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.8, 5.8), marbleMat);
  terrace.position.y = 1.4;
  grp.add(terrace);
  const coping = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.22, 6.2), makeMat(0xf8f3ea, { roughness: 0.68 }));
  coping.position.y = 2.88;
  grp.add(coping);

  // Carved marble lotus-post balustrade (望柱栏杆) along the front terrace edge
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.12, 0.14), marbleMat);
  railBar.position.set(0, 3.68, 2.95);
  grp.add(railBar);
  for (let i = -6; i <= 6; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 0.16), marbleMat);
    post.position.set(i * 1.05, 3.42, 2.95);
    grp.add(post);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), marbleMat);
    finial.position.set(i * 1.05, 3.92, 2.95);
    grp.add(finial);
  }

  // 2. First Story: Open Crimson-Column Colonnade, Carved Backlit Lattice Doors & Hexi Dougong Frieze!
  const core1 = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.3, 4.0), vermMat);
  core1.position.y = 4.65;
  grp.add(core1);

  for (let i = -3; i <= 3; i++) {
    const x = i * 1.62;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 3.35, 10), vermMat);
    col.position.set(x, 4.68, 2.24);
    grp.add(col);
    const shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.22, 10), marbleMat);
    shoe.position.set(x, 3.10, 2.24);
    grp.add(shoe);
    if (i < 3) {
      const wx = x + 0.81;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.15), winMat);
      win.position.set(wx, 4.62, 2.02);
      grp.add(win);
      // Hanging warm glowing palace lantern between columns!
      if (Math.abs(i + 0.5) <= 2.6) {
        const lan = buildPalaceHexLantern({ scale: 0.58, goldMat, woodMat });
        lan.position.set(wx, 5.45, 2.42);
        grp.add(lan);
      }
    }
  }
  const frieze1 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.56, 4.8), friezeMat);
  frieze1.position.y = 6.38;
  grp.add(frieze1);

  // Lower Sweeping Golden Glazed Roof
  const roof1 = buildImperialGoldenRoof({ width: 13.6, depth: 6.4, height: 1.55, tileMat, goldMat, ridgeMat });
  roof1.position.y = 6.62;
  grp.add(roof1);

  // 3. Second Story Pavilion + Gilded Imperial Plaque ("猫禅古坊") + Upper Sweeping Golden Roof!
  const core2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.35, 3.4), vermMat);
  core2.position.y = 8.95;
  grp.add(core2);
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.35, 8), vermMat);
    col.position.set(i * 1.65, 8.95, 1.86);
    grp.add(col);
    if (i !== 0 && i < 2) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.5), winMat);
      win.position.set(i * 1.65 + 0.82, 8.88, 1.72);
      grp.add(win);
    }
  }
  const frieze2 = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.44, 3.9), friezeMat);
  frieze2.position.y = 10.20;
  grp.add(frieze2);

  // Gilded Imperial Calligraphy Plaque framed in carved gold molding
  const plaqueTex = getImperialPlaqueTexture('猫禅古坊');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 1.08, 0.18),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: plaqueTex }), vermMat]
  );
  plaque.position.set(0, 9.15, 2.02);
  grp.add(plaque);

  const roof2 = buildImperialGoldenRoof({ width: 9.8, depth: 5.0, height: 1.55, tileMat, goldMat, ridgeMat });
  roof2.position.y = 10.38;
  grp.add(roof2);

  return grp;
}

/** Flanking Illuminated Courtyard Pavilion Gallery with curved golden roof, columns & glowing lattice windows! */
function buildCourtyardGallery({ width = 6.2, height = 4.2, depth = 5.0, tileMat, vermMat, goldMat, ridgeMat, marbleMat, friezeMat, winMat }) {
  const grp = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 1.4, depth + 0.8), marbleMat);
  plinth.position.y = 0.7;
  grp.add(plinth);
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), vermMat);
  body.position.y = 1.4 + height * 0.5;
  grp.add(body);
  for (let i = -1; i <= 1; i++) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.35, height * 0.56), winMat);
    win.position.set(i * (width * 0.29), 1.4 + height * 0.48, depth * 0.5 + 0.04);
    grp.add(win);
  }
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, height, 8), vermMat);
    col.position.set(i * (width * 0.23), 1.4 + height * 0.5, depth * 0.5 + 0.22);
    grp.add(col);
  }
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.44, depth + 0.5), friezeMat);
  frieze.position.y = 1.4 + height + 0.15;
  grp.add(frieze);
  const roof = buildImperialGoldenRoof({ width: width + 1.8, depth: depth + 1.6, height: 1.45, tileMat, goldMat, ridgeMat });
  roof.position.y = 1.4 + height + 0.35;
  grp.add(roof);
  return grp;
}

/** Sculpted Detailed Kongming Sky Lantern (孔明灯) with tapered glowing paper dome, bamboo frame & warm inner candle flame! */
function buildKongmingSkyLantern(paperMat, flameMat, frameMat) {
  const grp = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.14, 0),
    new THREE.Vector2(0.21, 0.16),
    new THREE.Vector2(0.24, 0.36),
    new THREE.Vector2(0.18, 0.48),
    new THREE.Vector2(0.0, 0.52),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, 10), paperMat);
  grp.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 6, 12), frameMat);
  rim.rotation.x = Math.PI / 2;
  grp.add(rim);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), flameMat);
  flame.position.y = 0.06;
  grp.add(flame);
  return grp;
}

/** Graceful Catenary String of Festive Glowing Crimson Lanterns draped between courtyard roofs! */
function buildLanternGarland(start, end, count, goldMat, woodMat) {
  const grp = new THREE.Group();
  const mid = start.clone().lerp(end, 0.5);
  mid.y -= 1.35;
  const curve = new THREE.CatmullRomCurve3([start, mid, end]);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.025, 6, false), woodMat);
  grp.add(cord);

  const lanterns = [];
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const pt = curve.getPointAt(t);
    const pivot = new THREE.Group();
    pivot.position.copy(pt);
    const lan = buildPalaceHexLantern({ scale: 0.64, goldMat, woodMat });
    lan.position.y = -0.32;
    pivot.add(lan);
    pivot.userData = { phase: i * 0.9 + start.x * 0.2 };
    grp.add(pivot);
    lanterns.push(pivot);
  }
  grp.userData.lanterns = lanterns;
  return grp;
}

// ==================== MAIN HIGH-CRAFT CRIMSON LANTERN STREET BUILDER ====================
export function buildDetailedCrimsonLanternStreetWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Deep Evening Palace Flagstone Courtyard Ground (y = -6.8)
  const stoneTex = getStoneFlagstoneTexture('#5a3436', '#2e1618', [8, 8]);
  group.add(buildGroundDisk(new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.68 }), { radius: 72, y: -6.8 }));

  const vermMat = makeMat(0x9e211c, { roughness: 0.52 });
  const darkWoodMat = makeMat(0x471c16, { roughness: 0.60 });
  const goldMat = makeMat(0xe8b948, { roughness: 0.30, metalness: 0.72 });
  const ridgeMat = makeMat(0xbf841d, { roughness: 0.42, metalness: 0.42 });
  const goldTileMat = new THREE.MeshStandardMaterial({
    map: getImperialGlazedTileTexture(),
    roughness: 0.34,
    metalness: 0.28,
  });
  const friezeMat = new THREE.MeshStandardMaterial({
    map: getHexiFriezeTexture(),
    roughness: 0.56,
  });
  const marbleMat = makeMat(0xede5d8, { roughness: 0.78 });
  const winMat = new THREE.MeshStandardMaterial({
    map: getChineseLatticeWindowTexture(),
    emissive: new THREE.Color(0xff9a38),
    emissiveMap: getChineseLatticeWindowTexture(),
    emissiveIntensity: 0.92,
    roughness: 0.45,
  });

  // 2. HERO PERCH: SCULPTED IMPERIAL FORBIDDEN CITY GOLDEN-GLAZED ROOF TERRACE (flush crest at y = 0!)
  const roofCrest = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.38, 5.2), goldTileMat);
  roofCrest.position.set(0, -0.19, 0.05);
  roofCrest.receiveShadow = true;
  group.add(roofCrest);

  // Carved Crimson & Gold Silk Brocade Sanctuary Mat resting cleanly at y = 0.005 so cats & instruments sit regal!
  const brocadeMat = new THREE.MeshStandardMaterial({
    map: getImperialBrocadeTexture(),
    roughness: 0.80,
  });
  const brocadePad = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.032, 4.1), brocadeMat);
  brocadePad.position.set(0, -0.004, 0.05);
  brocadePad.receiveShadow = true;
  group.add(brocadePad);

  // Sweeping Glazed Golden-Tile Roof Slopes + Real 3D Cylindrical Bamboo Tile Ribs (筒瓦) & Drip Medallions (瓦当)!
  const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 3.8), goldTileMat);
  frontSlope.position.set(0, -1.06, 3.88);
  frontSlope.rotation.x = 0.50;
  group.add(frontSlope);

  const backSlope = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 3.8), goldTileMat);
  backSlope.position.set(0, -1.06, -3.78);
  backSlope.rotation.x = -0.50;
  group.add(backSlope);

  // Individual raised golden tubular tile ribs along the front & back slopes
  for (let i = -7; i <= 7; i++) {
    const rx = i * 0.72;
    const ribF = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.85, 8), ridgeMat);
    ribF.rotation.x = Math.PI / 2 + 0.50;
    ribF.position.set(rx, -0.88, 3.92);
    group.add(ribF);
    const wadao = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 12), goldMat);
    wadao.rotation.x = Math.PI / 2;
    wadao.position.set(rx, -1.78, 5.55);
    group.add(wadao);
  }

  for (const side of [-1, 1]) {
    const sideSlope = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.34, 9.8), goldTileMat);
    sideSlope.position.set(side * 5.48, -1.04, 0.05);
    sideSlope.rotation.z = -side * 0.46;
    group.add(sideSlope);

    // Sculpted curved golden corner ridge rib + sweeping upturned flying eave tip!
    const ridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 3.8, 0.06, 2.2),
      new THREE.Vector3(side * 5.0, -0.56, 3.6),
      new THREE.Vector3(side * 6.0, -1.22, 4.9),
      new THREE.Vector3(side * 6.5, -0.88, 5.35),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(ridgeCurve, 14, 0.14, 8, false), ridgeMat));

    // Procession of 4 sculpted golden Imperial Roof-Ridge Guardian Beasts (脊兽) marching along each front corner ridge!
    for (let g = 0; g < 4; g++) {
      const t = 0.08 + g * 0.21;
      const pt = ridgeCurve.getPointAt(t);
      const beast = buildRoofGuardianBeast(goldMat, 0.92 - g * 0.05);
      beast.position.set(pt.x, pt.y + 0.08, pt.z);
      beast.rotation.y = side * 0.72;
      group.add(beast);
    }
  }

  // Painted Hexi Caihua Dougong Frieze & Palace Hall beneath the hero roof plunging solidly to y = -6.8!
  const dougong = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.76, 7.8), friezeMat);
  dougong.position.set(0, -2.08, 0.05);
  group.add(dougong);
  const palaceBody = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.8, 7.2), vermMat);
  palaceBody.position.set(0, -4.75, 0.05);
  group.add(palaceBody);

  // Two Ornate Carved Rosewood Floor Palace Lantern Stands flanking left & right of the golden rooftop!
  const swayingLanterns = [];
  [-1, 1].forEach((side) => {
    const stand = buildHeroLanternStand({ side, woodMat: darkWoodMat, goldMat });
    stand.position.set(side * 3.72, 0, -1.68);
    stand.rotation.y = -side * 0.28;
    group.add(stand);
    if (stand.userData.pivot) {
      stand.userData.pivot.userData = { phase: side > 0 ? 1.6 : 0.2 };
      swayingLanterns.push(stand.userData.pivot);
    }
  });

  // Gilded Bronze Tripod Incense Censer (right-front) & Lacquer Mooncake Tray (left-front)!
  const censer = buildBronzeIncenseCenser(goldMat);
  censer.root.position.set(2.92, 0.01, 1.38);
  group.add(censer.root);
  animItems.push((t) => censer.update(t));

  const snackTray = new THREE.Group();
  snackTray.position.set(-2.95, 0.01, 1.42);
  const tDish = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.30, 0.06, 16), darkWoodMat);
  tDish.position.y = 0.03;
  snackTray.add(tDish);
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.016, 8, 24), goldMat);
  tRim.rotation.x = Math.PI / 2;
  tRim.position.y = 0.06;
  snackTray.add(tRim);
  [[-0.10, -0.05], [0.11, -0.04], [0.0, 0.12]].forEach(([mx, mz]) => {
    const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.10, 0.07, 12), makeMat(0xc88232, { roughness: 0.58 }));
    cake.position.set(mx, 0.095, mz);
    snackTray.add(cake);
  });
  group.add(snackTray);

  // Warm crimson-amber rooftop illumination
  const streetGlow = new THREE.PointLight(0xff9f45, 2.5, 22, 1.4);
  streetGlow.position.set(0, 3.6, 0.2);
  group.add(streetGlow);

  // 3. GRAND IMPERIAL DRUM PAVILION ("猫禅古坊") — framed with generous starry sky headroom!
  const gatehouse = buildImperialGatehouse({
    tileMat: goldTileMat,
    vermMat,
    goldMat,
    ridgeMat,
    marbleMat,
    friezeMat,
    winMat,
    woodMat: darkWoodMat,
  });
  gatehouse.position.set(0, -6.8, -19.2);
  gatehouse.scale.setScalar(0.84);
  group.add(gatehouse);

  // 4. FLANKING ILLUMINATED COURTYARD PAVILION GALLERIES + FESTIVE CATENARY CRIMSON LANTERN GARLANDS!
  [
    [-11.2, -6.8, -9.2, 6.2, 4.4, 5.2, 0.24],
    [11.2, -6.8, -9.2, 6.2, 4.4, 5.2, -0.24],
    [-13.4, -6.8, -17.2, 6.8, 5.2, 5.2, 0.14],
    [13.4, -6.8, -17.2, 6.8, 5.2, 5.2, -0.14],
  ].forEach(([gx, gy, gz, w, h, d, ry]) => {
    const gal = buildCourtyardGallery({
      width: w, height: h, depth: d,
      tileMat: goldTileMat, vermMat, goldMat, ridgeMat, marbleMat, friezeMat, winMat,
    });
    gal.position.set(gx, gy, gz);
    gal.rotation.y = ry;
    group.add(gal);
  });

  // Catenary lantern garlands strung gracefully from flanking courtyard pavilions toward the central gatehouse!
  [
    [new THREE.Vector3(-8.4, 0.8, -8.5), new THREE.Vector3(-4.2, 1.2, -16.2), 5],
    [new THREE.Vector3(8.4, 0.8, -8.5), new THREE.Vector3(4.2, 1.2, -16.2), 5],
  ].forEach(([p0, p1, count]) => {
    const garland = buildLanternGarland(p0, p1, count, goldMat, darkWoodMat);
    group.add(garland);
    (garland.userData.lanterns || []).forEach((l) => swayingLanterns.push(l));
  });

  // 5. WARM HARVEST MOON + GLOW HALO + DISTANT MIDNIGHT RIDGE + SCULPTED KONGMING SKY LANTERNS!
  const moonDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 3.1),
    new THREE.MeshBasicMaterial({ map: getMoonTexture(), transparent: true, depthWrite: false })
  );
  moonDisc.position.set(6.8, 4.35, -27.5);
  group.add(moonDisc);

  const moonHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, 7.8),
    new THREE.MeshBasicMaterial({ map: getSoftHaloTexture('255, 196, 110'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  moonHalo.position.set(6.8, 4.35, -27.6);
  group.add(moonHalo);

  // Soft organic rolling Beijing Western Hills (西山) midnight horizon silhouette + warm city-lantern haze!
  const hillGeo = new THREE.PlaneGeometry(92, 11.5, 48, 2);
  const hPos = hillGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const x = hPos.getX(i);
    const y = hPos.getY(i);
    if (y > 0) {
      const undulate =
        Math.sin(x * 0.11) * 1.45 +
        Math.sin(x * 0.23 + 1.3) * 0.82 +
        Math.cos(x * 0.06 - 0.7) * 1.15;
      hPos.setY(i, 2.2 + undulate);
    }
  }
  hillGeo.computeVertexNormals();
  const farHills = new THREE.Mesh(hillGeo, makeMat(0x2a1826, { roughness: 0.98 }));
  farHills.position.set(0, -3.4, -36);
  group.add(farHills);

  // Subtle low Forbidden City outer crimson-wall rampart encircling the distant courtyard edge
  const outerWall = new THREE.Mesh(new THREE.BoxGeometry(68, 3.8, 0.9), makeMat(0x5a1a1c, { roughness: 0.88 }));
  outerWall.position.set(0, -4.9, -28.5);
  group.add(outerWall);
  const outerCap = new THREE.Mesh(new THREE.BoxGeometry(68.4, 0.38, 1.3), ridgeMat);
  outerCap.position.set(0, -2.92, -28.5);
  group.add(outerCap);

  // 34 Detailed Sculpted Kongming Sky Lanterns drifting lazily into the starry sky!
  const skyLanterns = [];
  const paperMat = makeEmissiveMat(0xffd27a, 0xff7b24, 1.0, 0.40);
  const flameMat = makeEmissiveMat(0xfffbe0, 0xffdd78, 1.4, 0.2);
  let seed = 83;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 34; i++) {
    const k = buildKongmingSkyLantern(paperMat, flameMat, darkWoodMat);
    const bx = (rand() - 0.5) * 26;
    const by = -2.2 + rand() * 8.6;
    const bz = -6.0 - rand() * 17.0;
    const sc = 0.72 + rand() * 0.55;
    k.scale.setScalar(sc);
    k.position.set(bx, by, bz);
    k.userData = { bx, by, bz, phase: rand() * Math.PI * 2, speed: 0.18 + rand() * 0.22 };
    group.add(k);
    skyLanterns.push(k);
  }

  const stars = addStarfield(group, 88, 0xffe8b5, 2.6);

  animItems.push((t) => {
    swayingLanterns.forEach((p) => {
      p.rotation.z = Math.sin(t * 1.4 + (p.userData.phase || 0)) * 0.065;
      p.rotation.x = Math.cos(t * 1.1 + (p.userData.phase || 0)) * 0.035;
    });
    skyLanterns.forEach((l) => {
      const d = l.userData;
      l.position.y = ((d.by + t * d.speed + 2.2) % 9.6) - 2.2;
      l.position.x = d.bx + Math.sin(t * 0.55 + d.phase) * 0.45;
      l.rotation.y = Math.sin(t * 0.4 + d.phase) * 0.25;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.72 + Math.sin(t * 2.3 + st.userData.phase) * 0.28)));
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
