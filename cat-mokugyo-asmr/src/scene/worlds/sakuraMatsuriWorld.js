import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getTatamiBoatTexture,
  normalizeShapeUVs,
  buildGroundDisk,
  buildSculptedMountain,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  buildDetailedPineTree,
  buildMilkyWayBand,
} from './worldDetailBuilders.js';

const matsuriTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (matsuriTexCache[key]) return matsuriTexCache[key];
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
  matsuriTexCache[key] = tex;
  return tex;
}

function getChochinLanternTexture(variant = 'red') {
  return cachedTex(`matsuri_chochin_${variant}_v2`, 256, 256, (ctx, w, h) => {
    const isRed = variant === 'red';
    const isSakura = variant === 'sakura';
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (isRed) {
      g.addColorStop(0, '#c83428');
      g.addColorStop(0.5, '#f45d42');
      g.addColorStop(1, '#b82a20');
    } else if (isSakura) {
      g.addColorStop(0, '#f49bb4');
      g.addColorStop(0.5, '#ffe2ec');
      g.addColorStop(1, '#e87f9f');
    } else {
      g.addColorStop(0, '#f2b852');
      g.addColorStop(0.5, '#fff0c4');
      g.addColorStop(1, '#e09b38');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Fine horizontal bamboo coil ribs
    ctx.fillStyle = 'rgba(42, 18, 12, 0.24)';
    for (let y = 16; y < h; y += 20) ctx.fillRect(0, y, w, 2.5);

    // Subtle dark ink brush character ("祭" / "桜")
    ctx.strokeStyle = isRed ? 'rgba(255, 240, 210, 0.85)' : 'rgba(54, 28, 22, 0.82)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    [64, 192].forEach((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx - 22, 102);
      ctx.lineTo(cx + 22, 102);
      ctx.moveTo(cx - 16, 128);
      ctx.lineTo(cx + 16, 128);
      ctx.moveTo(cx, 102);
      ctx.lineTo(cx, 162);
      ctx.moveTo(cx - 20, 152);
      ctx.lineTo(cx - 8, 138);
      ctx.moveTo(cx + 20, 152);
      ctx.lineTo(cx + 8, 138);
      ctx.stroke();
    });
  });
}

function getToroPaperTexture() {
  return cachedTex('matsuri_toro_paper_v2', 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.62, 6, w / 2, h * 0.56, w * 0.65);
    g.addColorStop(0, '#fffce6');
    g.addColorStop(0.45, '#ffe099');
    g.addColorStop(0.85, '#f0a24c');
    g.addColorStop(1, '#c97834');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Subtle dark wooden paper frame edge
    ctx.strokeStyle = 'rgba(72, 40, 22, 0.55)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });
}

function getChayaFacadeTexture() {
  return cachedTex('matsuri_chaya_v2', 512, 256, (ctx, w, h) => {
    // Aged Kyoto cedar timber walls
    ctx.fillStyle = '#3c2920';
    ctx.fillRect(0, 0, w, h);

    // 4 Warm glowing shoji lattice windows across the Kyoto riverfront teahouse!
    for (let i = 0; i < 4; i++) {
      const wx = 26 + i * 122;
      const wy = 42;
      const ww = 92;
      const wh = 166;
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      wg.addColorStop(0, '#ffd88a');
      wg.addColorStop(0.6, '#ffba62');
      wg.addColorStop(1, '#e89342');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, ww, wh);

      // Fine Kumiko wooden lattice bars
      ctx.fillStyle = '#38241a';
      for (let x = wx; x <= wx + ww; x += 23) ctx.fillRect(x, wy, 4, wh);
      for (let y = wy; y <= wy + wh; y += 28) ctx.fillRect(wx, y, ww, 4);
    }
    // Horizontal dark timber nageshi beam
    ctx.fillStyle = '#291b14';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 22, w, 22);
  });
}

function getStoneEmbankmentTexture() {
  return cachedTex('matsuri_ishigaki_v2', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#484c54';
    ctx.fillRect(0, 0, w, h);
    const rows = 5;
    const cols = 7;
    const rh = h / rows;
    const cw = w / cols;
    let s = 61;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.45);
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + off + 3;
        const by = r * rh + 3;
        const v = 76 + Math.floor(rand() * 36);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
        ctx.beginPath();
        ctx.roundRect(bx, by, cw - 6, rh - 6, 4);
        ctx.fill();
      }
    }
  }, 2, 1);
}

function getSoftGlowTexture(r = 255, g = 210, b = 130) {
  return cachedTex(`matsuri_glow_${r}_${g}_${b}`, 256, 256, (ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    gr.addColorStop(0.0, `rgba(${r},${g},${b},0.85)`);
    gr.addColorStop(0.35, `rgba(${r},${g},${b},0.35)`);
    gr.addColorStop(0.75, `rgba(${r},${g},${b},0.08)`);
    gr.addColorStop(1.0, `rgba(${r},${g},${b},0.0)`);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
  });
}

function getBoatCedarPlankTexture() {
  return cachedTex('matsuri_boat_hull_v2', 512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#6c4228';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#74482c' : '#633b22';
      ctx.fillRect(0, y, w, 30);
      ctx.fillStyle = 'rgba(32, 16, 8, 0.45)';
      ctx.fillRect(0, y + 30, w, 2);
    }
  }, 2, 1);
}

/** Sculpted Ribbed Japanese Chōchin Paper Lantern (LatheGeometry + calligraphy + silk tassel!) */
function buildSculptedChochinLantern(variant = 'red', scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const capMat = makeMat(0x231a18, { roughness: 0.52 });
  const goldMat = makeMat(0xe6bc55, { roughness: 0.34, metalness: 0.68 });
  const emColor = variant === 'red' ? 0xff5a36 : variant === 'sakura' ? 0xff9cb8 : 0xffb848;
  const paperMat = new THREE.MeshStandardMaterial({
    map: getChochinLanternTexture(variant),
    emissive: new THREE.Color(emColor),
    emissiveIntensity: 0.85,
    roughness: 0.64,
  });

  // Hanging wire
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.24, 6), capMat);
  cord.position.y = 0.38;
  grp.add(cord);

  // Ribbed oval paper body via LatheGeometry
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = -0.26 + t * 0.52;
    const r = 0.095 + Math.sin(t * Math.PI) * 0.135 + Math.sin(t * Math.PI * 7) * 0.007;
    pts.push(new THREE.Vector2(r, y));
  }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), paperMat);
  grp.add(body);

  // Top & bottom black lacquer rims + brass bail
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.112, 0.055, 14), capMat);
  topCap.position.y = 0.27;
  grp.add(topCap);
  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.095, 0.055, 14), capMat);
  botCap.position.y = -0.27;
  grp.add(botCap);

  // Silk golden tassel hanging below
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 8), goldMat);
  tassel.position.y = -0.40;
  grp.add(tassel);

  return grp;
}

/** Sculpted Arched Vermilion Festival Drum Bridge (Taiko-bashi) grounded cleanly into both riverbanks! */
function buildArchedDrumBridge(stoneMat, goldMat) {
  const grp = new THREE.Group();
  const vermMat = makeMat(0xb83428, { roughness: 0.50 });
  const darkWoodMat = makeMat(0x3a241a, { roughness: 0.72 });
  const deckWoodMat = makeMat(0x704930, { roughness: 0.76 });

  const span = 12.6;
  const archH = 2.45;
  const width = 2.15;

  // Grounded mossy stone bridge abutments at both ends plunging deep below y = -0.95!
  [-span / 2 - 0.65, span / 2 + 0.65].forEach((ax) => {
    const abut = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, width + 0.65), stoneMat);
    abut.position.set(ax, -0.55, 0);
    grp.add(abut);
  });

  // Curved timber bridge deck arch built from 20 stepped planks
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = -span / 2 + u * span;
    const y = Math.sin(u * Math.PI) * archH;
    const dy = Math.cos(u * Math.PI) * archH * Math.PI / span;
    const rotZ = Math.atan(dy);

    const plank = new THREE.Mesh(new THREE.BoxGeometry((span / steps) * 1.15, 0.22, width), deckWoodMat);
    plank.position.set(x, y, 0);
    plank.rotation.z = rotZ;
    grp.add(plank);
  }

  // Curved vermilion deck side fascia & twin upper railings with bronze Giboshi posts!
  [-width / 2, width / 2].forEach((rz) => {
    const railPts = [];
    const midPts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const x = -span / 2 + u * span;
      const y = Math.sin(u * Math.PI) * archH;
      railPts.push(new THREE.Vector3(x, y + 0.88, rz));
      midPts.push(new THREE.Vector3(x, y + 0.48, rz));
    }
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 24, 0.068, 8, false), vermMat));
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midPts), 24, 0.045, 7, false), darkWoodMat));

    // Vertical railing posts with golden Giboshi caps
    for (let p = 0; p <= 6; p++) {
      const u = p / 6;
      const x = -span / 2 + u * span;
      const y = Math.sin(u * Math.PI) * archH;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.96, 8), vermMat);
      post.position.set(x, y + 0.48, rz);
      grp.add(post);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), goldMat);
      cap.scale.set(1, 1.35, 1);
      cap.position.set(x, y + 1.02, rz);
      grp.add(cap);
    }
  });

  // Two submerged dark wooden support trestle piers beneath the bridge arch
  [-2.6, 2.6].forEach((px) => {
    [-0.75, 0.75].forEach((pz) => {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.6, 8), darkWoodMat);
      pier.position.set(px, 0.15, pz);
      grp.add(pier);
    });
  });

  return grp;
}

/** Lantern-Lit Waterfront Kyoto Chaya Teahouse seated solidly on an Ishigaki Stone Riverbank! */
function buildWaterfrontChayaTeahouse(stoneMat) {
  const grp = new THREE.Group();
  const timberMat = makeMat(0x3a2419, { roughness: 0.76 });
  const roofMat = makeMat(0x282d38, { roughness: 0.76 });
  const chayaMat = new THREE.MeshStandardMaterial({
    map: getChayaFacadeTexture(),
    emissive: new THREE.Color(0xff9e38),
    emissiveIntensity: 0.55,
    roughness: 0.74,
  });

  // Solid Ishigaki stone river embankment wall plunging below y = -0.95!
  const wall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 3.6), stoneMat);
  wall.position.set(0, -0.1, 0);
  grp.add(wall);

  // Wooden riverside veranda deck cantilevered slightly over the stone embankment
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.18, 3.9), timberMat);
  deck.position.set(0, 1.05, 0.25);
  grp.add(deck);

  // Two-story glowing Kyoto Chaya wooden teahouse
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.1, 2.8), chayaMat);
  floor1.position.set(0, 2.18, -0.15);
  grp.add(floor1);

  const midEave = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.18, 3.5), roofMat);
  midEave.position.set(0, 3.28, 0.05);
  grp.add(midEave);

  const floor2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.75, 2.5), chayaMat);
  floor2.position.set(0, 4.22, -0.15);
  grp.add(floor2);

  // Sweeping concave Kawara-tiled roof over the Chaya teahouse + overhanging wooden veranda eaves
  const roofPts = [];
  for (let i = 0; i <= 7; i++) {
    const t = i / 7;
    const r = 4.65 * (0.28 + 0.72 * Math.pow(1 - t, 1.35));
    const y = 1.65 * Math.pow(t, 1.2);
    roofPts.push(new THREE.Vector2(r, y));
  }
  const roofGeo = new THREE.LatheGeometry(roofPts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.scale.set(1.16, 1.0, 0.70);
  roof.position.set(0, 5.05, -0.15);
  grp.add(roof);

  // Indigo festival Noren split doorway curtains hanging beneath the ground-floor eave
  const norenMat = makeMat(0x283e66, { roughness: 0.85 });
  for (let n = 0; n < 4; n++) {
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.04), norenMat);
    flap.position.set(-0.72 + n * 0.48, 2.86, 1.36);
    grp.add(flap);
  }

  // 4 Glowing red & gold Chōchin lanterns along the riverside eave
  for (let i = 0; i < 4; i++) {
    const lan = buildSculptedChochinLantern(i % 2 === 0 ? 'red' : 'gold', 0.62);
    lan.position.set(-2.1 + i * 1.4, 2.88, 1.54);
    grp.add(lan);
  }

  return grp;
}

/** Delicate Moonlight-Illuminated Night Sakura Tree (Yozakura) */
function buildYozakuraTree(scale = 1.0, seed = 1) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  let s = seed * 89 + 17;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const barkMat = makeMat(0x362420, { roughness: 0.88 });
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((rand() - 0.5) * 0.4, 1.2, (rand() - 0.5) * 0.25),
    new THREE.Vector3((rand() - 0.5) * 0.45, 2.4, (rand() - 0.5) * 0.25),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(trunk, 10, 0.16, 8, false), barkMat));

  // Softly glowing twilight-lit cherry blossoms (warm rose + lantern-lit blush)
  const mats = [
    new THREE.MeshStandardMaterial({ color: 0xf4a8c4, emissive: 0x6b2848, emissiveIntensity: 0.42, roughness: 0.82 }),
    new THREE.MeshStandardMaterial({ color: 0xffd0e2, emissive: 0x7a3452, emissiveIntensity: 0.36, roughness: 0.80 }),
    new THREE.MeshStandardMaterial({ color: 0xe688ac, emissive: 0x5c203e, emissiveIntensity: 0.45, roughness: 0.84 }),
  ];

  [0.2, 2.25, 4.35].forEach((ba, bi) => {
    const tx = Math.cos(ba) * (1.25 + rand() * 0.35);
    const tz = Math.sin(ba) * (1.05 + rand() * 0.30);
    const ty = 2.75 + rand() * 0.55;
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.9, 0),
      new THREE.Vector3(tx * 0.5, 2.45, tz * 0.5),
      new THREE.Vector3(tx, ty, tz),
    ]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.065, 6, false), barkMat));

    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + bi;
      const dist = 0.20 + rand() * 0.42;
      const r = 0.26 + rand() * 0.16;
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mats[(k + bi) % mats.length]);
      puff.scale.set(1.25, 0.65, 1.15);
      puff.position.set(tx + Math.cos(a) * dist, ty + (rand() - 0.3) * 0.30, tz + Math.sin(a) * dist);
      grp.add(puff);
    }
  });
  return grp;
}

/** Grounded Waterfront Vermilion Torii Gate with curved upturned kasagi standing right in the twilight shallows! */
function buildWaterTorii(scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  const redMat = makeMat(0xc43628, { roughness: 0.52 });
  const darkMat = makeMat(0x23202a, { roughness: 0.72 });

  [-1.15, 1.15].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.72, 10), darkMat);
    foot.position.set(x, 0.25, 0);
    grp.add(foot);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.15, 12), redMat);
    col.position.set(x, 1.85, 0);
    col.rotation.z = x > 0 ? 0.04 : -0.04;
    grp.add(col);
  });

  const nuki = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.17, 0.14), redMat);
  nuki.position.y = 2.86;
  grp.add(nuki);

  const kCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.95, 3.58, 0),
    new THREE.Vector3(-1.15, 3.42, 0),
    new THREE.Vector3(0, 3.38, 0),
    new THREE.Vector3(1.15, 3.42, 0),
    new THREE.Vector3(1.95, 3.58, 0),
  ]);
  const kasagi = new THREE.Mesh(new THREE.TubeGeometry(kCurve, 18, 0.125, 8, false), redMat);
  kasagi.scale.set(1, 0.88, 1.2);
  grp.add(kasagi);

  const cCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.02, 3.69, 0),
    new THREE.Vector3(-1.18, 3.53, 0),
    new THREE.Vector3(0, 3.49, 0),
    new THREE.Vector3(1.18, 3.53, 0),
    new THREE.Vector3(2.02, 3.69, 0),
  ]);
  const cap = new THREE.Mesh(new THREE.TubeGeometry(cCurve, 18, 0.08, 8, false), darkMat);
  cap.scale.set(1, 0.72, 1.5);
  grp.add(cap);

  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.16), darkMat);
  tablet.position.y = 3.14;
  grp.add(tablet);

  return grp;
}

/** Sculpted Pointed-Bow Traditional Yakatabune Wooden Boat Hull */
function buildCraftBoatHull(hullMat, gunwaleMat, deckMat, brassMat) {
  const grp = new THREE.Group();
  const length = 11.4;
  const width = 5.5;
  const depth = 1.08;
  const halfL = length / 2;
  const halfW = width / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-halfL, 0);
  shape.quadraticCurveTo(-halfL * 0.72, halfW, -halfL * 0.32, halfW);
  shape.lineTo(halfL * 0.32, halfW);
  shape.quadraticCurveTo(halfL * 0.72, halfW, halfL, 0);
  shape.quadraticCurveTo(halfL * 0.72, -halfW, halfL * 0.32, -halfW);
  shape.lineTo(-halfL * 0.32, -halfW);
  shape.quadraticCurveTo(-halfL * 0.72, -halfW, -halfL, 0);

  const hullGeo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.10,
    bevelSegments: 3,
  });
  hullGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = -0.16;
  hull.castShadow = true;
  hull.receiveShadow = true;
  grp.add(hull);

  // Raised wooden gunwale lip
  const rimPts = shape.getPoints(40).map((p) => new THREE.Vector3(p.x, 0.16, p.y));
  rimPts.push(rimPts[0].clone());
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 60, 0.16, 8, true), gunwaleMat));

  // Brass bow & stern ornamental prow plates (Mizu-yoke)
  [-halfL + 0.05, halfL - 0.05].forEach((px) => {
    const prow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), brassMat);
    prow.scale.set(1.3, 0.9, 0.65);
    prow.position.set(px, 0.24, 0);
    grp.add(prow);
  });

  // Flush tatami deck at y = 0.005
  const deckGeo = new THREE.ShapeGeometry(shape, 24);
  deckGeo.rotateX(-Math.PI / 2);
  deckGeo.scale(0.94, 1.0, 0.92);
  normalizeShapeUVs(deckGeo);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.y = 0.005;
  deck.receiveShadow = true;
  grp.add(deck);

  return grp;
}

/** Cozy Wooden Floor Andon Lamp + Lacquered Sake/Tea Tray inside the Yakatabune Boat */
function buildBoatAndonAndTea(darkWoodMat, goldMat) {
  const grp = new THREE.Group();

  // Miniature warm wooden Andon floor lamp
  const andon = new THREE.Group();
  const aBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.34), darkWoodMat);
  aBase.position.y = 0.025;
  andon.add(aBase);
  const aPaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.44, 0.24),
    new THREE.MeshStandardMaterial({
      map: getToroPaperTexture(),
      emissive: new THREE.Color(0xff9d3a),
      emissiveIntensity: 0.95,
      roughness: 0.65,
    })
  );
  aPaper.position.y = 0.28;
  andon.add(aPaper);
  for (const sx of [-0.12, 0.12]) {
    for (const sz of [-0.12, 0.12]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.52, 0.028), darkWoodMat);
      post.position.set(sx, 0.29, sz);
      andon.add(post);
    }
  }
  const aTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.32), darkWoodMat);
  aTop.position.y = 0.55;
  andon.add(aTop);
  andon.position.set(-0.46, 0.0, -0.18);
  grp.add(andon);

  // Lacquered low tray with ceramic Tokkuri flask & Ochoko cups
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.52), makeMat(0x281816, { roughness: 0.28 }));
  tray.position.set(0.12, 0.09, 0.06);
  grp.add(tray);
  const trayRim = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.025, 0.56), makeMat(0xa8342a, { roughness: 0.34 }));
  trayRim.position.set(0.12, 0.11, 0.06);
  grp.add(trayRim);

  // Tokkuri ceramic flask (LatheGeometry)
  const fPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.055, 0),
    new THREE.Vector2(0.088, 0.08),
    new THREE.Vector2(0.045, 0.16),
    new THREE.Vector2(0.032, 0.23),
    new THREE.Vector2(0.046, 0.26),
  ];
  const flask = new THREE.Mesh(new THREE.LatheGeometry(fPts, 16), makeMat(0xeef0eb, { roughness: 0.30 }));
  flask.position.set(-0.04, 0.12, 0.02);
  grp.add(flask);

  [0.18, 0.34].forEach((cx, i) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.06, 12), makeMat(i === 0 ? 0xf6c2cf : 0xeef0eb, { roughness: 0.32 }));
    cup.position.set(cx, 0.15, 0.12 - i * 0.14);
    grp.add(cup);
  });

  // Small gilded lacquer sweet box
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.20), makeMat(0x8e2c24, { roughness: 0.30 }));
  box.position.set(0.24, 0.16, -0.06);
  grp.add(box);
  const boxTrim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.018, 0.21), goldMat);
  boxTrim.position.set(0.24, 0.195, -0.06);
  grp.add(boxTrim);

  return grp;
}

// ==================== MAIN HIGH-CRAFT SAKURA LANTERN MATSURI BUILDER ====================
export function buildDetailedSakuraMatsuriWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Shimmering Twilight Indigo Festival River (y = -0.95)
  const riverWater = createAnimatedWaterMaterial(0x1b274f, {
    emissiveHex: 0x111734,
    emissiveIntensity: 0.45,
    roughness: 0.14,
  });
  group.add(buildGroundDisk(riverWater.material, { radius: 68, y: -0.95 }));
  animItems.push((t) => riverWater.update(t));

  const hullMat = new THREE.MeshStandardMaterial({ map: getBoatCedarPlankTexture(), roughness: 0.72 });
  const gunwaleMat = makeMat(0x4b2c1a, { roughness: 0.68 });
  const darkWoodMat = makeMat(0x361f14, { roughness: 0.72 });
  const tatamiMat = new THREE.MeshStandardMaterial({ map: getTatamiBoatTexture(), roughness: 0.88 });
  const goldMat = makeMat(0xe8bd58, { roughness: 0.32, metalness: 0.72 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: getStoneEmbankmentTexture(), roughness: 0.88 });

  // 2. HERO PERCH: TRADITIONAL JAPANESE YAKATABUNE FESTIVAL RIVERBOAT (flush tatami deck at y = 0!)
  const boat = new THREE.Group();
  const hull = buildCraftBoatHull(hullMat, gunwaleMat, tatamiMat, goldMat);
  hull.position.set(0, 0, 0.05);
  boat.add(hull);

  // Low traditional red-lacquered side balustrade framing the back & sides of the boat deck
  const redLacquerMat = makeMat(0xa63228, { roughness: 0.46 });
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.092, 4.35, 10), darkWoodMat);
    post.position.set(side * 3.55, 2.18, -2.05);
    boat.add(post);
    const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.092, 4.35, 10), darkWoodMat);
    postF.position.set(side * 3.55, 2.18, 2.15);
    boat.add(postF);

    // Low sculpted red side gunwale rail between posts
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 4.25), redLacquerMat);
    rail.position.set(side * 3.55, 0.56, 0.05);
    boat.add(rail);
  }
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(7.15, 0.075, 0.075), redLacquerMat);
  backRail.position.set(0, 0.56, -2.05);
  boat.add(backRail);

  // Overhead Yakatabune Cedar-Shingle Canopy Roof with carved eaves & exposed rafters (y = 4.32)
  const canopy = new THREE.Group();
  canopy.position.set(0, 4.32, 0.05);
  const roofMat = makeMat(0x3a2a22, { roughness: 0.78 });
  const slopeL = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 2.95), roofMat);
  slopeL.position.set(0, 0.36, -1.25);
  slopeL.rotation.x = -0.26;
  canopy.add(slopeL);
  const slopeR = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 2.95), roofMat);
  slopeR.position.set(0, 0.36, 1.25);
  slopeR.rotation.x = 0.26;
  canopy.add(slopeR);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.18, 0.28), darkWoodMat);
  ridge.position.y = 0.76;
  canopy.add(ridge);
  for (let r = -3; r <= 3; r++) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 4.8), darkWoodMat);
    rafter.position.set(r * 1.18, -0.02, 0);
    canopy.add(rafter);
  }
  boat.add(canopy);

  // Sculpted Glowing Calligraphy Chōchin Paper Lanterns hanging along the boat canopy eaves!
  const canopyLanterns = [];
  const variants = ['red', 'gold', 'sakura', 'gold', 'red', 'sakura', 'red'];
  for (let i = 0; i < 7; i++) {
    const lx = -3.15 + i * 1.05;
    const lanF = buildSculptedChochinLantern(variants[i], 0.72);
    lanF.position.set(lx, 3.84, 2.42);
    lanF.userData = { phase: i * 0.72 };
    boat.add(lanF);
    canopyLanterns.push(lanF);

    if (i % 2 === 0) {
      const lanB = buildSculptedChochinLantern(variants[(i + 2) % variants.length], 0.66);
      lanB.position.set(lx, 3.84, -2.32);
      lanB.userData = { phase: i * 0.72 + 1.1 };
      boat.add(lanB);
      canopyLanterns.push(lanB);
    }
  }

  // Boat Props: Right-front Andon lamp & Lacquer Tea/Sake Set + Left-back Sculpted Wooden Ro Oar dipping in the water!
  const boatProps = buildBoatAndonAndTea(darkWoodMat, goldMat);
  boatProps.position.set(2.82, 0.01, 1.08);
  boatProps.rotation.y = -0.45;
  boat.add(boatProps);

  // Left-front plush tufted silk Zabuton cushion (sculpted puffy pillow + 4 gold corner tassels + folding paper Sensu fan!)
  const zabGrp = new THREE.Group();
  const zabMat = makeMat(0xa63234, { roughness: 0.82 });
  const zabBody = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 12), zabMat);
  zabBody.scale.set(1.05, 0.24, 0.98);
  zabBody.position.y = 0.085;
  zabGrp.add(zabBody);
  const zabBtn = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), goldMat);
  zabBtn.scale.set(1, 0.45, 1);
  zabBtn.position.y = 0.195;
  zabGrp.add(zabBtn);
  for (const [tx, tz] of [[-0.46, -0.42], [0.46, -0.42], [-0.46, 0.42], [0.46, 0.42]]) {
    const tsl = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 8), goldMat);
    tsl.position.set(tx, 0.055, tz);
    tsl.rotation.z = tx > 0 ? -0.9 : 0.9;
    zabGrp.add(tsl);
  }
  // Open Japanese folding paper fan (Sensu) resting gracefully on the cushion!
  const fanShape = new THREE.Shape();
  fanShape.moveTo(0, 0);
  fanShape.absarc(0, 0, 0.34, 0.35, Math.PI - 0.35, false);
  fanShape.lineTo(0, 0);
  const fanGeo = new THREE.ShapeGeometry(fanShape, 14);
  fanGeo.rotateX(-Math.PI / 2);
  const fan = new THREE.Mesh(fanGeo, makeMat(0xfbe8ee, { roughness: 0.72, side: THREE.DoubleSide }));
  fan.position.set(0.06, 0.215, 0.12);
  fan.rotation.y = -0.35;
  zabGrp.add(fan);
  zabGrp.position.set(-2.68, 0.0, 0.96);
  zabGrp.rotation.y = 0.25;
  boat.add(zabGrp);

  // Sculpted Wooden Ro Steering Oar resting on a brass oarlock (visible handle & blade gently rowing!)
  const oarPivot = new THREE.Group();
  oarPivot.position.set(-3.55, 0.56, -0.45);
  const oarlock = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 14, Math.PI * 1.4), goldMat);
  oarlock.position.y = 0.05;
  oarPivot.add(oarlock);
  const oarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.054, 4.2, 10), gunwaleMat);
  oarShaft.rotation.z = Math.PI / 2 - 0.28;
  oarShaft.position.set(-0.92, -0.22, -0.10);
  oarPivot.add(oarShaft);
  const oarBlade = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.26), gunwaleMat);
  oarBlade.rotation.z = -0.28;
  oarBlade.position.set(-2.42, -0.68, -0.10);
  oarPivot.add(oarBlade);
  boat.add(oarPivot);

  group.add(boat);

  // Warm golden lantern light illuminating the boat deck & cat
  const boatLight = new THREE.PointLight(0xffaa56, 2.4, 18, 1.5);
  boatLight.position.set(0, 3.3, 0.4);
  group.add(boatLight);

  // 3. 26 Authentic Floating Tōrō Nagashi Water Lanterns (4-post wood frame + warm glowing washi paper + shimmering reflections!)
  const waterLanterns = [];
  const toroPaperMat = new THREE.MeshStandardMaterial({
    map: getToroPaperTexture(),
    emissive: new THREE.Color(0xff9636),
    emissiveIntensity: 1.05,
    roughness: 0.45,
  });
  const glowTex = getSoftGlowTexture(255, 178, 92);
  const reflMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0.45, depthWrite: false });
  let ws = 41;
  const wrand = () => ((ws = (ws * 1664525 + 1013904223) % 4294967296) / 4294967296);

  for (let i = 0; i < 26; i++) {
    const lg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.52), darkWoodMat);
    lg.add(base);
    const shade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.40, 0.32), toroPaperMat);
    shade.position.y = 0.24;
    lg.add(shade);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.38), darkWoodMat);
    cap.position.y = 0.45;
    lg.add(cap);
    const refl = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), reflMat);
    refl.rotation.x = -Math.PI / 2;
    refl.position.y = -0.02;
    lg.add(refl);

    let bx = (wrand() - 0.5) * 26;
    let bz = -3.8 - wrand() * 9.2;
    if (i < 6) {
      bx = (i % 2 === 0 ? -1 : 1) * (6.2 + wrand() * 4.5);
      bz = -1.6 + wrand() * 4.4;
    }
    lg.position.set(bx, -0.90, bz);
    lg.rotation.y = wrand() * Math.PI;
    lg.userData = { bx, bz, phase: wrand() * Math.PI * 2, speed: 0.14 + wrand() * 0.14 };
    group.add(lg);
    waterLanterns.push(lg);
  }

  // 4. ICONIC KYOTO FESTIVAL WATERFRONT: ARCHED VERMILION DRUM BRIDGE + LANTERN CHAYA TEAHOUSE + WATER TORII!
  // A) Arched Vermilion Drum Bridge (Taiko-bashi) spanning cleanly across the right-center twilight river!
  const bridge = buildArchedDrumBridge(stoneMat, goldMat);
  bridge.position.set(3.2, -0.45, -11.4);
  bridge.rotation.y = -0.16;
  group.add(bridge);

  // Soft warm red-gold water shimmer reflection under the bridge & Chaya teahouse
  const bridgeRefl = new THREE.Mesh(
    new THREE.PlaneGeometry(12.0, 4.5),
    new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(255, 140, 90), transparent: true, opacity: 0.28, depthWrite: false })
  );
  bridgeRefl.rotation.x = -Math.PI / 2;
  bridgeRefl.position.set(3.2, -0.92, -10.2);
  group.add(bridgeRefl);

  // B) Lantern-Lit Kyoto Waterfront Chaya Teahouse seated solidly on the left stone river embankment!
  const chayaL = buildWaterfrontChayaTeahouse(stoneMat);
  chayaL.position.set(-7.6, -0.65, -12.8);
  chayaL.rotation.y = 0.28;
  group.add(chayaL);

  const chayaRefl = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 5.2),
    new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(255, 174, 88), transparent: true, opacity: 0.34, depthWrite: false })
  );
  chayaRefl.rotation.x = -Math.PI / 2;
  chayaRefl.position.set(-7.0, -0.92, -10.4);
  group.add(chayaRefl);

  // C) Iconic Grounded Waterfront Vermilion Torii Gate standing cleanly in open twilight shallows (zero bridge abutment overlap!)
  const waterTorii = buildWaterTorii(0.98);
  waterTorii.position.set(-4.35, -0.98, -8.5);
  waterTorii.rotation.y = 0.34;
  group.add(waterTorii);

  // D) Delicate Illuminated Night Sakura (Yozakura) Trees & Silhouetted Pines along both riverbanks!
  const bankHillL = buildSculptedMountain({ width: 22, height: 6.2, depth: 12, color: 0x241e3e, seed: 7 });
  bankHillL.position.set(-10.5, -1.0, -17.5);
  group.add(bankHillL);
  const bankHillR = buildSculptedMountain({ width: 22, height: 6.0, depth: 12, color: 0x201a38, seed: 13 });
  bankHillR.position.set(11.2, -1.0, -17.0);
  group.add(bankHillR);

  [
    [-11.2, -0.9, -10.6, 1.45, 3],
    [-2.4, -0.95, -13.8, 1.35, 5],
    [9.4, -0.9, -11.2, 1.50, 9],
    [6.8, -0.95, -13.6, 1.32, 14],
  ].forEach(([x, y, z, s, seed]) => {
    const tree = buildYozakuraTree(s, seed);
    tree.position.set(x, y, z);
    group.add(tree);
  });

  [[-14.2, -0.95, -13.5, 1.9], [0.8, -0.95, -15.4, 1.6], [13.2, -0.95, -13.2, 1.95]].forEach(([px, py, pz, sc]) => {
    const pine = buildDetailedPineTree({ scale: sc, dark: true });
    pine.position.set(px, py, pz);
    group.add(pine);
  });

  // 5. Glowing Full Harvest Moon + Atmospheric Halo + Delicate 3D Chrysanthemum Hanabi Fireworks (framed unobstructed in open sky!)
  const moonGrp = new THREE.Group();
  moonGrp.position.set(5.4, 4.35, -23.5);
  const moonHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({ map: getSoftGlowTexture(255, 232, 176), transparent: true, opacity: 0.58, depthWrite: false })
  );
  moonGrp.add(moonHalo);
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff6dc })
  );
  moonDisc.position.z = 0.05;
  moonGrp.add(moonDisc);
  group.add(moonGrp);

  group.add(buildMilkyWayBand({ y: 5.8, z: -26.5, tiltZ: -0.22, opacity: 0.34 }));

  // Delicate multi-ring sparkling Hanabi fireworks framed cleanly below the boat eaves!
  const fireworks = [];
  [
    [-2.4, 4.15, -18.5, 0xff9ec4, 0xffe8a6, 0.0],
    [5.8, 4.55, -19.2, 0xffd578, 0xff89ab, 0.36],
    [0.5, 4.75, -20.5, 0x9ef0ff, 0xfff0b2, 0.68],
  ].forEach(([x, y, z, colA, colB, phase]) => {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);

    const glowMat = new THREE.MeshBasicMaterial({
      map: getSoftGlowTexture(255, 210, 175),
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const coreGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), glowMat);
    fg.add(coreGlow);

    const sparkMatA = new THREE.MeshBasicMaterial({ color: colA, transparent: true, opacity: 0.92 });
    const sparkMatB = new THREE.MeshBasicMaterial({ color: colB, transparent: true, opacity: 0.95 });

    // Outer chrysanthemum ring (24 fine radiating spark streaks & golden tips)
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const len = 1.15 + (i % 2) * 0.45;
      const streak = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.004, len, 5), sparkMatA);
      streak.position.set(Math.cos(ang) * (len * 0.68), Math.sin(ang) * (len * 0.68), 0);
      streak.rotation.z = ang - Math.PI / 2;
      fg.add(streak);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), sparkMatB);
      tip.position.set(Math.cos(ang) * (len * 1.25), Math.sin(ang) * (len * 1.25), 0);
      fg.add(tip);
    }
    // Inner secondary ring (12 tiny golden sparkles)
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + 0.14;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), sparkMatB);
      dot.position.set(Math.cos(ang) * 0.65, Math.sin(ang) * 0.65, 0.02);
      fg.add(dot);
    }
    fg.userData = { phase, sparkMatA, sparkMatB, glowMat };
    group.add(fg);
    fireworks.push(fg);
  });

  const stars = addStarfield(group, 92, 0xffecc8, 2.2);
  const petals = addFloatingMotes(group, {
    count: 34,
    color: 0xffc6da,
    size: 0.065,
    spreadX: 11.5,
    minY: -0.4,
    maxY: 4.4,
    zCenter: -1.8,
    zSpread: 8.5,
  });

  animItems.push((t) => {
    // Gentle riverboat breathing & wooden oar rowing sway!
    oarPivot.rotation.y = Math.sin(t * 0.85) * 0.14;
    oarPivot.rotation.z = Math.sin(t * 0.85 + 0.6) * 0.06;

    canopyLanterns.forEach((l) => {
      l.rotation.z = Math.sin(t * 1.4 + l.userData.phase) * 0.075;
    });
    waterLanterns.forEach((wl) => {
      const d = wl.userData;
      wl.position.x = ((d.bx + t * d.speed + 13) % 26) - 13;
      wl.position.y = -0.90 + Math.sin(t * 1.7 + d.phase) * 0.028;
    });
    fireworks.forEach((fg) => {
      const d = fg.userData;
      const cyc = (t * 0.34 + d.phase) % 1;
      // Organic bloom expansion -> brief golden hang -> smooth fade-out
      const expand = 1 - Math.pow(1 - Math.min(1, cyc * 1.8), 3);
      const fade = cyc < 0.15 ? cyc / 0.15 : cyc < 0.72 ? 1.0 : Math.max(0, (1 - cyc) / 0.28);
      fg.scale.setScalar(0.25 + expand * 0.95);
      d.sparkMatA.opacity = fade * 0.9;
      d.sparkMatB.opacity = fade * 0.95;
      d.glowMat.opacity = fade * 0.42;
    });
    stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.72 + Math.sin(t * 2.6 + st.userData.phase) * 0.28)));
    petals.forEach((p) => {
      const d = p.userData;
      p.position.x = d.bx + Math.sin(t * d.speed + d.phase) * 0.65;
      p.position.y = ((d.by - t * 0.26 + 0.4) % 4.8 + 4.8) % 4.8 - 0.4;
      p.rotation.z = t * 1.2 + d.phase;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
