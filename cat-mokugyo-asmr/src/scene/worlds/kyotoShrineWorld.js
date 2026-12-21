import * as THREE from 'three';
import {
  makeMat,
  getWoodDeckPlankTexture,
  getShojiGridTexture,
  buildGroundDisk,
  buildSculptedMountain,
  buildCurvedAsianRoof,
  buildLushSakuraTree,
  addSoftClouds,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  buildDetailedPineTree,
  buildVolumetricSunbeams,
} from './worldDetailBuilders.js';

const kyotoTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (kyotoTexCache[key]) return kyotoTexCache[key];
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
  kyotoTexCache[key] = tex;
  return tex;
}

function getKyotoTatamiInlayTexture() {
  return cachedTex('kyoto_tatami_v2', 1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#d9ca97';
    ctx.fillRect(0, 0, w, h);
    // Fine woven rush reeds
    for (let y = 0; y < h; y += 5) {
      ctx.fillStyle = y % 10 === 0 ? 'rgba(154, 134, 78, 0.28)' : 'rgba(255, 248, 224, 0.25)';
      ctx.fillRect(0, y, w, 2.5);
    }
    for (let x = 0; x < w; x += 28) {
      ctx.fillStyle = 'rgba(136, 114, 64, 0.08)';
      ctx.fillRect(x, 0, 2, h);
    }
    // Traditional dark pine-green brocade Heri border with woven gold diamonds
    const bw = 44;
    ctx.fillStyle = '#3e5e46';
    ctx.fillRect(0, 0, w, bw);
    ctx.fillRect(0, h - bw, w, bw);
    ctx.fillRect(0, 0, bw, h);
    ctx.fillRect(w - bw, 0, bw, h);
    ctx.fillStyle = '#dab96b';
    for (let i = 22; i < w - 22; i += 32) {
      for (const y of [bw / 2, h - bw / 2]) {
        ctx.beginPath();
        ctx.moveTo(i, y - 8);
        ctx.lineTo(i + 8, y);
        ctx.lineTo(i, y + 8);
        ctx.lineTo(i - 8, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (let i = 22; i < h - 22; i += 32) {
      for (const x of [bw / 2, w - bw / 2]) {
        ctx.beginPath();
        ctx.moveTo(x, i - 8);
        ctx.lineTo(x + 8, i);
        ctx.lineTo(x, i + 8);
        ctx.lineTo(x - 8, i);
        ctx.closePath();
        ctx.fill();
      }
    }
  });
}

function getMossyGraniteTexture() {
  return cachedTex('kyoto_granite_moss_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b8d87';
    ctx.fillRect(0, 0, w, h);
    let s = 31;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 2200; i++) {
      const v = 104 + Math.floor(rand() * 64);
      ctx.fillStyle = `rgb(${v},${v + 2},${v - 1})`;
      ctx.fillRect(rand() * w, rand() * h, 2.5, 2.5);
    }
    // Soft organic moss patches clinging to stone
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = `rgba(${78 + Math.floor(rand() * 24)}, ${112 + Math.floor(rand() * 28)}, ${62 + Math.floor(rand() * 18)}, 0.34)`;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 8 + rand() * 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 2, 2);
}

function getTanzakuPaperTexture() {
  return cachedTex('kyoto_tanzaku_v2', 128, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fff7ee');
    g.addColorStop(0.7, '#fde5e8');
    g.addColorStop(1, '#f7c5d2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Gold speck flakes
    ctx.fillStyle = 'rgba(222, 178, 86, 0.55)';
    [[22, 48], [96, 86], [34, 210], [88, 290], [64, 340]].forEach(([x, y]) => ctx.fillRect(x, y, 7, 7));
    // Vertical zen brush calligraphy strokes ("禅心")
    ctx.strokeStyle = '#3a2b28';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, 72);
    ctx.lineTo(64, 145);
    ctx.moveTo(40, 102);
    ctx.lineTo(88, 98);
    ctx.moveTo(46, 134);
    ctx.lineTo(82, 132);
    ctx.moveTo(42, 198);
    ctx.quadraticCurveTo(64, 232, 88, 202);
    ctx.moveTo(62, 186);
    ctx.lineTo(66, 218);
    ctx.stroke();
  });
}

function getEmaPlaqueTexture(seed = 0) {
  return cachedTex(`kyoto_ema_${seed}`, 128, 96, (ctx, w, h) => {
    ctx.fillStyle = '#e7c998';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b48a54';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    // Red shrine stamp circle + cute brush motif
    ctx.fillStyle = seed % 2 === 0 ? '#cc4b3c' : '#507d63';
    ctx.beginPath();
    ctx.arc(36, 48, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(66, 28, 8, 44);
    ctx.fillRect(84, 34, 8, 36);
    ctx.fillRect(102, 26, 8, 46);
  });
}

/** Sculpted Bronze Giboshi Finial (authentic Japanese temple bridge/railing onion cap) */
function buildGiboshiFinial(bronzeMat, goldMat) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.095, 0.04),
    new THREE.Vector2(0.112, 0.06),
    new THREE.Vector2(0.092, 0.085),
    new THREE.Vector2(0.096, 0.145),
    new THREE.Vector2(0.072, 0.195),
    new THREE.Vector2(0.030, 0.245),
    new THREE.Vector2(0.0, 0.285),
  ];
  const grp = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), bronzeMat);
  grp.add(cap);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.015, 8, 20), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.06;
  grp.add(collar);
  return grp;
}

/** Animated Shishi-Odoshi Bamboo Fountain + Mossy Tsukubai Stone Basin + Red Maple Sapling! */
function buildShishiOdoshiFountain(graniteMat, waterMat) {
  const grp = new THREE.Group();
  const bambooMat = makeMat(0x7c9c59, { roughness: 0.44 });
  const bambooNodeMat = makeMat(0x5b763e, { roughness: 0.56 });
  const wetStoneMat = makeMat(0x525754, { roughness: 0.34, metalness: 0.08 });
  const mossMat = makeMat(0x5a8448, { roughness: 0.92 });

  // Low river-pebble garden bed framed by dark basalt border stones
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.04, 0.10, 24), makeMat(0x696d68, { roughness: 0.92 }));
  bed.position.y = 0.05;
  bed.receiveShadow = true;
  grp.add(bed);

  // Carved Mossy Granite Tsukubai Basin (LatheGeometry with hollowed water bowl!)
  const basinPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.46, 0.18),
    new THREE.Vector2(0.49, 0.44),
    new THREE.Vector2(0.46, 0.52),
    new THREE.Vector2(0.37, 0.52),
    new THREE.Vector2(0.34, 0.36),
    new THREE.Vector2(0.0, 0.35),
  ];
  const basin = new THREE.Mesh(new THREE.LatheGeometry(basinPts, 20), graniteMat);
  basin.position.set(0.10, 0.06, 0.08);
  basin.castShadow = true;
  basin.receiveShadow = true;
  grp.add(basin);

  // Shimmering spring water surface inside basin + expanding ripple ring
  const waterSurf = new THREE.Mesh(new THREE.CircleGeometry(0.36, 22), waterMat);
  waterSurf.rotation.x = -Math.PI / 2;
  waterSurf.position.set(0.10, 0.525, 0.08);
  grp.add(waterSurf);

  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.06, 0.095, 22),
    new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(0.10, 0.534, 0.08);
  grp.add(ripple);

  // Vertical bamboo feed pipe (Kakehi) + angled spout pouring glistening water stream!
  const feedPost = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 1.02, 12), bambooMat);
  feedPost.position.set(-0.46, 0.56, -0.26);
  feedPost.castShadow = true;
  grp.add(feedPost);
  [0.32, 0.64, 0.94].forEach((ny) => {
    const node = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 8, 14), bambooNodeMat);
    node.rotation.x = Math.PI / 2;
    node.position.set(-0.46, ny, -0.26);
    grp.add(node);
  });

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.66, 12), bambooMat);
  spout.rotation.z = Math.PI / 2 - 0.16;
  spout.rotation.y = -0.35;
  spout.position.set(-0.18, 0.96, -0.14);
  grp.add(spout);

  // Translucent water stream pouring from spout into rocker tube!
  const streamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 0.90, -0.02),
    new THREE.Vector3(0.14, 0.78, 0.03),
    new THREE.Vector3(0.16, 0.54, 0.06),
  ]);
  const streamMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff6ff,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    transmission: 0.35,
  });
  const stream = new THREE.Mesh(new THREE.TubeGeometry(streamCurve, 12, 0.016, 8, false), streamMat);
  grp.add(stream);

  // Pivoting Shishi-Odoshi Bamboo Rocker Tube supported by 2 bamboo A-frame posts!
  [-0.08, 0.08].forEach((dz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.52, 10), bambooMat);
    post.position.set(-0.14, 0.58, 0.10 + dz);
    grp.add(post);
  });

  const rockerPivot = new THREE.Group();
  rockerPivot.position.set(-0.14, 0.78, 0.10);
  const rockerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.68, 12), bambooMat);
  rockerTube.rotation.z = Math.PI / 2;
  rockerTube.position.x = 0.06;
  rockerPivot.add(rockerTube);
  const rockerNode = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 8, 14), bambooNodeMat);
  rockerNode.rotation.y = Math.PI / 2;
  rockerPivot.add(rockerNode);
  grp.add(rockerPivot);

  // Smooth wet river striking stone beneath the back tail of the bamboo rocker
  const strikeStone = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), wetStoneMat);
  strikeStone.scale.set(1.2, 0.65, 1.0);
  strikeStone.position.set(-0.46, 0.14, 0.12);
  grp.add(strikeStone);

  // Accent mossy boulders & miniature red Momiji maple leaves tucked at the base!
  [
    [-0.58, 0.14, 0.38, 0.18, 0.12],
    [0.58, 0.14, 0.32, 0.16, 0.11],
    [0.48, 0.16, -0.34, 0.22, 0.15],
  ].forEach(([rx, ry, rz, r1, r2]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r1, 1), graniteMat);
    rock.scale.set(1.2, r2 / r1, 1.05);
    rock.position.set(rx, ry, rz);
    grp.add(rock);
    const moss = new THREE.Mesh(new THREE.SphereGeometry(r1 * 0.72, 10, 8), mossMat);
    moss.scale.set(1.15, 0.42, 1.0);
    moss.position.set(rx, ry + r2 * 0.62, rz);
    grp.add(moss);
  });

  // Mini graceful Kyoto bamboo stalks rising behind the fountain
  [[-0.68, -0.45, 2.25], [-0.52, -0.58, 2.65], [-0.82, -0.30, 1.95]].forEach(([bx, bz, bh], idx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, bh, 10), bambooMat);
    stalk.position.set(bx, bh / 2, bz);
    stalk.rotation.z = (idx - 1) * 0.045;
    grp.add(stalk);
    for (let y = 0.45; y < bh - 0.1; y += 0.42) {
      const n = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 12), bambooNodeMat);
      n.rotation.x = Math.PI / 2;
      n.position.set(bx, y, bz);
      grp.add(n);
    }
    // Delicate bamboo leaf spray at top
    for (let l = 0; l < 5; l++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.26, 5), makeMat(0x5b8a47, { roughness: 0.62 }));
      leaf.position.set(bx + Math.cos(l * 1.3) * 0.14, bh - 0.18 + (l % 2) * 0.14, bz + Math.sin(l * 1.3) * 0.14);
      leaf.rotation.set(0.7, l * 1.3, 0.6);
      grp.add(leaf);
    }
  });

  return {
    root: grp,
    update(elapsed) {
      // Natural Shishi-Odoshi filling -> tip -> clack cycle every ~5.5 seconds!
      const cycle = (elapsed % 5.5) / 5.5;
      let angle = 0.24; // resting tilted back on stone
      if (cycle < 0.78) {
        // Slowly filling with water
        angle = 0.24 - (cycle / 0.78) * 0.14;
      } else if (cycle < 0.88) {
        // Tips forward & spills water!
        const p = (cycle - 0.78) / 0.10;
        angle = 0.10 - Math.sin(p * Math.PI * 0.5) * 0.56;
      } else {
        // Springs back smartly to clack the stone!
        const p = (cycle - 0.88) / 0.12;
        angle = -0.46 + p * 0.70;
      }
      rockerPivot.rotation.z = angle;

      const rCyc = (elapsed * 0.9) % 1;
      ripple.scale.setScalar(0.7 + rCyc * 2.6);
      ripple.material.opacity = (1 - rCyc) * 0.52;
    },
  };
}

/** Authentic 6-part Carved Granite Kasuga Stone Lantern (Tōrō) with glowing firebox! */
function buildKasugaStoneLantern(graniteMat) {
  const grp = new THREE.Group();

  // 1) Hexagonal stepped plinth (Kiso)
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 6), graniteMat);
  base1.position.y = 0.07;
  base1.castShadow = true;
  base1.receiveShadow = true;
  grp.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.38, 0.12, 6), graniteMat);
  base2.position.y = 0.20;
  grp.add(base2);

  // 2) Turned stone column shaft (Sao) with center collar ring
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.74, 12), graniteMat);
  shaft.position.y = 0.62;
  shaft.castShadow = true;
  grp.add(shaft);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.025, 8, 16), graniteMat);
  midRing.rotation.x = Math.PI / 2;
  midRing.position.y = 0.62;
  grp.add(midRing);

  // 3) Carved Lotus Platform (Chūdai)
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.20, 0.18, 6), graniteMat);
  plat.position.y = 1.07;
  grp.add(plat);

  // 4) Hollowed Firebox (Hibukuro) with 6 carved stone corner posts + warm glowing inner paper core!
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4ad,
    emissive: new THREE.Color(0xff9b32),
    emissiveIntensity: 1.25,
    roughness: 0.4,
  });
  const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 6), glowMat);
  innerCore.position.y = 1.34;
  grp.add(innerCore);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.38, 6), graniteMat);
    post.position.set(Math.cos(a) * 0.24, 1.34, Math.sin(a) * 0.24);
    grp.add(post);
  }

  // 5) Sweeping Curved Hexagonal Stone Umbrella Roof (Kasa) + upturned corner eaves
  const roofPts = [
    new THREE.Vector2(0.0, 0.36),
    new THREE.Vector2(0.16, 0.30),
    new THREE.Vector2(0.34, 0.18),
    new THREE.Vector2(0.56, 0.04),
    new THREE.Vector2(0.58, 0.07),
    new THREE.Vector2(0.48, 0.0),
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 6), graniteMat);
  roof.position.y = 1.50;
  roof.castShadow = true;
  grp.add(roof);

  // 6) Lotus-bud Jewel Finial (Hōju)
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), graniteMat);
  finial.scale.set(1, 1.35, 1);
  finial.position.y = 1.92;
  grp.add(finial);

  const lanternLight = new THREE.PointLight(0xffa445, 0.95, 5.5, 1.7);
  lanternLight.position.set(0, 1.36, 0);
  grp.add(lanternLight);

  return {
    root: grp,
    update(elapsed) {
      const f = 1.0 + Math.sin(elapsed * 5.4) * 0.12 + Math.cos(elapsed * 9.1) * 0.06;
      lanternLight.intensity = 0.90 * f;
      glowMat.emissiveIntensity = 1.18 * f;
    },
  };
}

/** Blown-Glass Kyoto Fūrin Wind Chime with swaying painted Tanzaku calligraphy strip! */
function buildGlassFurinWindChime() {
  const grp = new THREE.Group();
  const cordMat = makeMat(0xc93b32, { roughness: 0.72 });

  // Hanging red silk cord from temple eave
  const topCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 6), cordMat);
  topCord.position.y = -0.18;
  grp.add(topCord);

  const swayPivot = new THREE.Group();
  swayPivot.position.y = -0.36;
  grp.add(swayPivot);

  // Blown translucent glass dome bell (open bottom)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdaf2ff,
    emissive: new THREE.Color(0x9ed8ff),
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.62,
    roughness: 0.08,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.68), glassMat);
  bell.position.y = -0.115;
  swayPivot.add(bell);

  // Delicate sakura-pink painted rim band on the glass dome
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.008, 8, 22), makeMat(0xf49bb4, { roughness: 0.35 }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.165;
  swayPivot.add(rim);

  // Inner glass bead clapper + lower silk thread
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), makeMat(0xf4b2c4, { roughness: 0.25 }));
  clapper.position.y = -0.18;
  swayPivot.add(clapper);

  const lowerCord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6), cordMat);
  lowerCord.position.y = -0.25;
  swayPivot.add(lowerCord);

  // Painted Tanzaku paper strip fluttering in the breeze!
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.105, 0.36),
    new THREE.MeshStandardMaterial({
      map: getTanzakuPaperTexture(),
      roughness: 0.82,
      side: THREE.DoubleSide,
    })
  );
  paper.position.y = -0.52;
  swayPivot.add(paper);

  return {
    root: grp,
    update(elapsed) {
      swayPivot.rotation.z = Math.sin(elapsed * 2.3) * 0.14 + Math.cos(elapsed * 3.7) * 0.05;
      swayPivot.rotation.x = Math.sin(elapsed * 1.8 + 0.7) * 0.06;
      paper.rotation.y = Math.sin(elapsed * 2.9) * 0.32;
    },
  };
}

/** Wooden Temple Ema Prayer Plaque Stand with miniature swaying prayer tablets */
function buildEmaPlaqueRack(timberMat, darkTimberMat) {
  const grp = new THREE.Group();
  [-0.56, 0.56].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.48, 0.08), darkTimberMat);
    post.position.set(px, 0.74, 0);
    post.castShadow = true;
    grp.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.38), darkTimberMat);
    foot.position.set(px, 0.04, 0);
    grp.add(foot);
  });
  // Miniature gabled temple roof cap over the rack
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.28), makeMat(0x3a404b, { roughness: 0.78 }));
  roofL.position.set(0, 1.54, 0.10);
  roofL.rotation.x = 0.42;
  grp.add(roofL);
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.28), makeMat(0x3a404b, { roughness: 0.78 }));
  roofR.position.set(0, 1.54, -0.10);
  roofR.rotation.x = -0.42;
  grp.add(roofR);

  // Horizontal hanger rods & 8 miniature pentagonal Ema plaques!
  const plaques = [];
  const emaShape = new THREE.Shape();
  emaShape.moveTo(-0.085, -0.06);
  emaShape.lineTo(0.085, -0.06);
  emaShape.lineTo(0.085, 0.03);
  emaShape.lineTo(0, 0.075);
  emaShape.lineTo(-0.085, 0.03);
  emaShape.closePath();
  const emaGeo = new THREE.ExtrudeGeometry(emaShape, { depth: 0.014, bevelEnabled: false });

  [1.18, 0.82].forEach((ry, rowIdx) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.12, 8), timberMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, ry, 0);
    grp.add(rod);

    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshStandardMaterial({ map: getEmaPlaqueTexture(rowIdx * 4 + i), roughness: 0.78 });
      const pl = new THREE.Mesh(emaGeo, mat);
      pl.position.set(-0.36 + i * 0.24, ry - 0.14, (i % 2 ? 0.02 : -0.01));
      pl.rotation.y = (i - 1.5) * 0.08;
      grp.add(pl);
      plaques.push({ mesh: pl, phase: rowIdx * 2.1 + i * 0.9 });
    }
  });

  return {
    root: grp,
    update(elapsed) {
      plaques.forEach((p) => {
        p.mesh.rotation.x = Math.sin(elapsed * 2.1 + p.phase) * 0.09;
      });
    },
  };
}

/** High-Craft Lacquered Temple Tea Tray with Cast-Iron Tetsubin Teapot, Matcha Chawan & Cherry Wagashi */
function buildKyotoTetsubinTeaSet(darkTimberMat, goldMat) {
  const grp = new THREE.Group();

  // Raised black-and-vermilion lacquered Zen tea table tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.62), makeMat(0x2d1e1c, { roughness: 0.30 }));
  tray.position.y = 0.12;
  tray.castShadow = true;
  tray.receiveShadow = true;
  grp.add(tray);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.03, 0.66), makeMat(0xa8362a, { roughness: 0.34 }));
  rim.position.y = 0.145;
  grp.add(rim);
  [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.06), darkTimberMat);
    leg.position.set(lx, 0.06, lz);
    grp.add(leg);
  });

  // Lathe-turned Cast-Iron Tetsubin Teapot with arched iron handle
  const ironMat = makeMat(0x2a292b, { roughness: 0.42, metalness: 0.58 });
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.165, 0.07),
    new THREE.Vector2(0.15, 0.15),
    new THREE.Vector2(0.08, 0.19),
    new THREE.Vector2(0.09, 0.21),
  ];
  const tetsubin = new THREE.Mesh(new THREE.LatheGeometry(potPts, 18), ironMat);
  tetsubin.position.set(-0.20, 0.16, -0.02);
  tetsubin.castShadow = true;
  grp.add(tetsubin);
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), goldMat);
  lidKnob.position.set(-0.20, 0.38, -0.02);
  grp.add(lidKnob);
  const archHandle = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 8, 20, Math.PI), ironMat);
  archHandle.position.set(-0.20, 0.34, -0.02);
  grp.add(archHandle);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.07, 0.23, -0.02),
    new THREE.Vector3(0.0, 0.27, -0.02),
    new THREE.Vector3(0.03, 0.34, -0.02),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 8, 0.018, 7, false), ironMat));

  // Handcrafted Raku Ceramic Matcha Chawan + frothy green tea
  const bowlPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.065, 0),
    new THREE.Vector2(0.105, 0.06),
    new THREE.Vector2(0.098, 0.12),
    new THREE.Vector2(0.086, 0.12),
    new THREE.Vector2(0.082, 0.085),
  ];
  const chawan = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 16), makeMat(0x3a493f, { roughness: 0.44 }));
  chawan.position.set(0.18, 0.16, 0.09);
  grp.add(chawan);
  const matcha = new THREE.Mesh(new THREE.CircleGeometry(0.084, 16), makeMat(0x74a34c, { roughness: 0.35 }));
  matcha.rotation.x = -Math.PI / 2;
  matcha.position.set(0.18, 0.255, 0.09);
  grp.add(matcha);

  // Sakura Mochi sweet on a small leaf dish
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.018, 16), makeMat(0xf5ece0, { roughness: 0.35 }));
  dish.position.set(0.24, 0.168, -0.14);
  grp.add(dish);
  const mochi = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), makeMat(0xf7b6c8, { roughness: 0.45 }));
  mochi.scale.set(1.15, 0.72, 1.0);
  mochi.position.set(0.24, 0.21, -0.14);
  grp.add(mochi);

  return grp;
}

function getPagodaWallTexture(isGround = false) {
  return cachedTex(`kyoto_pagoda_wall_v3_${isGround ? 'g' : 'u'}`, 256, 256, (ctx, w, h) => {
    // Aged warm Kyoto lime-plaster stucco
    ctx.fillStyle = isGround ? '#6b4734' : '#e0d5c0';
    ctx.fillRect(0, 0, w, h);

    // Subtle organic plaster weathering
    let s = isGround ? 19 : 53;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.06)' : 'rgba(92,72,54,0.06)';
      ctx.fillRect(rand() * w, rand() * h, 10 + rand() * 18, 6 + rand() * 12);
    }

    // Authentic dark aged hinoki timber post-and-beam framing (3 bays)
    ctx.fillStyle = '#4a3122';
    ctx.fillRect(0, 0, w, 24); // top lintel beam
    ctx.fillRect(0, h - 22, w, 22); // bottom sill beam
    ctx.fillRect(0, 56, w, 12); // upper nageshi tie-beam
    [0, 78, 166, w - 16].forEach((px) => ctx.fillRect(px, 0, 16, h));

    if (isGround) {
      // Carved double temple sanctuary doors in center bay + lattice side bays
      ctx.fillStyle = '#5c3c2a';
      ctx.fillRect(96, 72, 68, h - 94);
      ctx.strokeStyle = '#332015';
      ctx.lineWidth = 4;
      ctx.strokeRect(98, 74, 32, h - 98);
      ctx.strokeRect(130, 74, 32, h - 98);
      // Warm interior lantern glow peeking through upper wooden lattice transom!
      ctx.fillStyle = '#e8c488';
      ctx.fillRect(96, 26, 68, 28);
      ctx.fillStyle = '#4a3122';
      for (let lx = 104; lx < 164; lx += 10) ctx.fillRect(lx, 26, 4, 28);
      // Side bay wooden lattice windows (renji-mado)
      [18, 184].forEach((bx) => {
        ctx.fillStyle = '#3b2519';
        ctx.fillRect(bx, 82, 56, 98);
        ctx.fillStyle = '#8b5e42';
        for (let lx = bx + 6; lx < bx + 52; lx += 8) ctx.fillRect(lx, 84, 3, 94);
      });
    } else {
      // Upper tier central wooden sanctuary shutter + carved lattice window
      ctx.fillStyle = '#583b29';
      ctx.fillRect(96, 72, 68, h - 98);
      ctx.fillStyle = '#3c2619';
      for (let lx = 104; lx < 160; lx += 9) ctx.fillRect(lx, 78, 3.5, h - 110);
      // Subtle warm paper shoji glow behind central wooden bars
      ctx.fillStyle = 'rgba(246, 212, 148, 0.34)';
      ctx.fillRect(102, 82, 56, h - 118);
      // Side bay subtle recessed timber braces
      ctx.fillStyle = '#5c3f2e';
      ctx.fillRect(16, 134, 62, 10);
      ctx.fillRect(182, 134, 62, 10);
    }
  });
}

function getKawaraRoofTileTexture() {
  return cachedTex('kyoto_kawara_roof_v3', 512, 512, (ctx, w, h) => {
    // Weathered slate-charcoal Kyoto ceramic kawara tiles
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3a414c');
    g.addColorStop(0.5, '#464e5a');
    g.addColorStop(1, '#2f353f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Vertical cylindrical tile ribs (hongawara-buki)
    for (let x = 0; x < w; x += 18) {
      ctx.fillStyle = 'rgba(20, 24, 30, 0.48)';
      ctx.fillRect(x, 0, 4, h);
      ctx.fillStyle = 'rgba(148, 162, 180, 0.16)';
      ctx.fillRect(x + 4, 0, 4, h);
    }
    // Overlapping horizontal tile courses
    for (let y = 0; y < h; y += 26) {
      ctx.fillStyle = 'rgba(18, 22, 28, 0.36)';
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = 'rgba(185, 198, 214, 0.10)';
      ctx.fillRect(0, y + 3, w, 2);
    }
    // Delicate ancient moss dust along lower eaves
    ctx.fillStyle = 'rgba(104, 126, 92, 0.12)';
    ctx.fillRect(0, h - 72, w, 72);
  }, 2, 2);
}

function getSoftMistSpriteTexture() {
  return cachedTex('kyoto_soft_mist_v3', 512, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, w * 0.48);
    g.addColorStop(0.0, 'rgba(246, 250, 255, 0.62)');
    g.addColorStop(0.45, 'rgba(238, 246, 254, 0.30)');
    g.addColorStop(0.80, 'rgba(232, 242, 252, 0.08)');
    g.addColorStop(1.0, 'rgba(232, 242, 252, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Authentic Concave Sweeping Kawara-Tiled Pagoda Roof (true curved eaves, dark rafters, subtle aged-bronze ridge caps!) */
function buildAuthenticPagodaRoof(span, height, tileMat, timberMat, ridgeMat, bronzeMat) {
  const grp = new THREE.Group();

  // 4-sided sweeping concave pyramidal hip roof built with 10 radial elevation rings!
  const rings = 9;
  const pts = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings; // 0 = wide eave rim, 1 = upper crown
    // Classic Japanese concave roof flare (steep near crown, gently upturned sweeping eaves!)
    const r = (span * 0.707) * (0.34 + 0.66 * Math.pow(1 - t, 1.38));
    const y = height * Math.pow(t, 1.25) - (i === 0 ? 0.055 : 0);
    pts.push(new THREE.Vector2(r, y));
  }
  const roofGeo = new THREE.LatheGeometry(pts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roofMesh = new THREE.Mesh(roofGeo, tileMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  grp.add(roofMesh);

  // Dark underside wooden rafter soffit & carved eave fascia board (gives deep realistic shadow under eaves!)
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(span * 0.94, 0.06, span * 0.94), timberMat);
  soffit.position.y = -0.02;
  grp.add(soffit);

  // 4 Curved Hip Ridges (kudari-mune) running diagonally down the 4 corners, ending in dark tile onigawara caps!
  for (let c = 0; c < 4; c++) {
    const ang = (c * Math.PI) / 2 + Math.PI / 4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * span * 0.25, height + 0.02, Math.sin(ang) * span * 0.25),
      new THREE.Vector3(Math.cos(ang) * span * 0.48, height * 0.36, Math.sin(ang) * span * 0.48),
      new THREE.Vector3(Math.cos(ang) * span * 0.71, -0.03, Math.sin(ang) * span * 0.71),
      new THREE.Vector3(Math.cos(ang) * span * 0.75, 0.05, Math.sin(ang) * span * 0.75),
    ]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.036, 6, false), ridgeMat));

    // Subtle aged-bronze hanging corner wind bell (fūtaku) beneath each eave tip
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 8), bronzeMat);
    bell.position.set(Math.cos(ang) * span * 0.70, -0.11, Math.sin(ang) * span * 0.70);
    grp.add(bell);
  }

  return grp;
}

/** Authentic Centuries-Old Kyoto 5-Tier Yasaka Pagoda (aged hinoki timber, plaster bays, dou-gong brackets, kawara tile roofs & oxidized bronze spire!) */
function buildDetailedYasakaPagoda(scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const agedTimberMat = makeMat(0x4c3222, { roughness: 0.80 });
  const russetMat = makeMat(0x7c382a, { roughness: 0.72 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: getMossyGraniteTexture(), roughness: 0.92 });
  const tileMat = new THREE.MeshStandardMaterial({ map: getKawaraRoofTileTexture(), roughness: 0.78, metalness: 0.06 });
  const ridgeMat = makeMat(0x282d36, { roughness: 0.74 });
  const antiqueBronzeMat = makeMat(0x8c774c, { roughness: 0.42, metalness: 0.65 });
  const groundWallMat = new THREE.MeshStandardMaterial({ map: getPagodaWallTexture(true), roughness: 0.84 });
  const upperWallMat = new THREE.MeshStandardMaterial({ map: getPagodaWallTexture(false), roughness: 0.86 });

  // Stepped mossy Kyoto ashlar stone base plinth
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.60, 3.4), stoneMat);
  plinth1.position.y = 0.30;
  grp.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.42, 2.95), makeMat(0x787b74, { roughness: 0.90 }));
  plinth2.position.y = 0.81;
  grp.add(plinth2);

  let y = 1.02;
  for (let tier = 0; tier < 5; tier++) {
    const s = 1 - tier * 0.115;
    const w = 2.08 * s;
    const h = (tier === 0 ? 1.12 : 0.86) * (1 - tier * 0.035);

    // Architectural stucco + timber-framed core
    const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), tier === 0 ? groundWallMat : upperWallMat);
    core.position.y = y + h / 2;
    grp.add(core);

    // 4 Corner round hinoki structural pillars + intermediate bay columns
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * s, 0.074 * s, h, 8), agedTimberMat);
        col.position.set(sx * (w * 0.505), y + h / 2, sz * (w * 0.505));
        grp.add(col);
      }
    }

    // Authentic open-rail veranda balcony (kōran) wrapping each tier
    const railW = w * 1.24;
    const railY = y + 0.18;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(railW, 0.07, railW), agedTimberMat);
    deck.position.y = y + 0.035;
    grp.add(deck);
    // Top & mid rail bars around perimeter
    [-railW / 2, railW / 2].forEach((offset) => {
      const barX = new THREE.Mesh(new THREE.BoxGeometry(railW + 0.06, 0.045, 0.045), russetMat);
      barX.position.set(0, railY, offset);
      grp.add(barX);
      const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, railW + 0.06), russetMat);
      barZ.position.set(offset, railY, 0);
      grp.add(barZ);
    });

    // Stepped Dou-gong / Tokyō timber bracket cornice beneath the overhanging roof eaves!
    const bracket1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.16, 0.09, w * 1.16), agedTimberMat);
    bracket1.position.y = y + h - 0.04;
    grp.add(bracket1);
    const bracket2 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.32, 0.08, w * 1.32), russetMat);
    bracket2.position.y = y + h + 0.04;
    grp.add(bracket2);

    // Sweeping Concave Kawara-Tiled Roof!
    const roofSpan = w * 1.94;
    const roofH = (tier === 4 ? 0.82 : 0.58) * s + 0.14;
    const roof = buildAuthenticPagodaRoof(roofSpan, roofH, tileMat, agedTimberMat, ridgeMat, antiqueBronzeMat);
    roof.position.y = y + h + 0.06;
    grp.add(roof);

    y += h + 0.34 * s;
  }

  // Authentic Oxidized Bronze Sōrin Spire: square dew-basin (roban), inverted bowl (fukubachi), 9 sacred rings (kurin), filigree flame & jewel!
  const roban = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.46), ridgeMat);
  roban.position.y = y + 0.24;
  grp.add(roban);
  const fukubachi = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), antiqueBronzeMat);
  fukubachi.position.y = y + 0.32;
  grp.add(fukubachi);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.072, 1.95, 10), antiqueBronzeMat);
  spire.position.y = y + 1.24;
  grp.add(spire);
  for (let r = 0; r < 9; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115 - r * 0.006, 0.017, 6, 14), antiqueBronzeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 0.56 + r * 0.135;
    grp.add(ring);
  }
  const flamePlate = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), antiqueBronzeMat);
  flamePlate.scale.set(1.1, 1.4, 0.22);
  flamePlate.position.y = y + 1.92;
  grp.add(flamePlate);
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), antiqueBronzeMat);
  jewel.position.y = y + 2.24;
  grp.add(jewel);
  return grp;
}

/** Authentic Curved-Kasagi Vermilion Kyoto Torii Gate (seated firmly on stone hillside steps!) */
function buildVermilionTorii(scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  const redMat = makeMat(0xb83428, { roughness: 0.56 });
  const darkMat = makeMat(0x282b32, { roughness: 0.74 });

  [-0.92, 0.92].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.55, 10), darkMat);
    foot.position.set(x, 0.22, 0);
    grp.add(foot);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.145, 2.55, 12), redMat);
    col.position.set(x, 1.48, 0);
    col.rotation.z = x > 0 ? 0.045 : -0.045;
    grp.add(col);
  });

  // Lower nuki tie-beam with dark wedge ends (kusabi)
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.14, 0.12), redMat);
  nuki.position.y = 2.26;
  grp.add(nuki);

  // Gracefully upturned curved upper kasagi lintel + dark shimaki cap (TubeGeometry curve!)
  const kasagiCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.58, 2.86, 0),
    new THREE.Vector3(-0.92, 2.74, 0),
    new THREE.Vector3(0, 2.71, 0),
    new THREE.Vector3(0.92, 2.74, 0),
    new THREE.Vector3(1.58, 2.86, 0),
  ]);
  const kasagi = new THREE.Mesh(new THREE.TubeGeometry(kasagiCurve, 18, 0.105, 8, false), redMat);
  kasagi.scale.set(1, 0.88, 1.15);
  grp.add(kasagi);

  const capCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.64, 2.95, 0),
    new THREE.Vector3(-0.94, 2.83, 0),
    new THREE.Vector3(0, 2.80, 0),
    new THREE.Vector3(0.94, 2.83, 0),
    new THREE.Vector3(1.64, 2.95, 0),
  ]);
  const cap = new THREE.Mesh(new THREE.TubeGeometry(capCurve, 18, 0.068, 8, false), darkMat);
  cap.scale.set(1, 0.72, 1.55);
  grp.add(cap);

  const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.14), darkMat);
  tablet.position.y = 2.50;
  grp.add(tablet);

  return grp;
}

/** Delicate Multi-Cluster Kyoto Sakura Tree (visible dark branches + varied small blossom puffs, never marshmallow blobs!) */
function buildDelicateKyotoSakuraTree(scale = 1.0, seed = 1) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  let s = seed * 97 + 13;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  const barkMat = makeMat(0x52372b, { roughness: 0.88 });
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3((rand() - 0.5) * 0.35, 1.1, (rand() - 0.5) * 0.2),
    new THREE.Vector3((rand() - 0.5) * 0.4, 2.3, (rand() - 0.5) * 0.25),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(trunk, 10, 0.16, 8, false), barkMat));

  const blossomMats = [
    makeMat(0xf8b9cf, { roughness: 0.82 }),
    makeMat(0xffd7e5, { roughness: 0.80 }),
    makeMat(0xfff0f5, { roughness: 0.78 }),
    makeMat(0xee9db9, { roughness: 0.84 }),
  ];

  // 3 graceful forked branches carrying airy, small layered blossom puffs
  const branchAngles = [0.2, 2.3, 4.3];
  branchAngles.forEach((ba, bi) => {
    const tipX = Math.cos(ba) * (1.25 + rand() * 0.35);
    const tipZ = Math.sin(ba) * (1.10 + rand() * 0.30);
    const tipY = 2.75 + rand() * 0.55;
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.95, 0),
      new THREE.Vector3(tipX * 0.55, 2.45, tipZ * 0.55),
      new THREE.Vector3(tipX, tipY, tipZ),
    ]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 8, 0.065, 6, false), barkMat));

    // Cluster of 7 smaller varied blossom clouds per branch
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + bi;
      const dist = 0.22 + rand() * 0.42;
      const r = 0.26 + rand() * 0.18;
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), blossomMats[(k + bi) % blossomMats.length]);
      puff.scale.set(1.25, 0.68, 1.15);
      puff.position.set(tipX + Math.cos(a) * dist, tipY + (rand() - 0.3) * 0.32, tipZ + Math.sin(a) * dist);
      grp.add(puff);
    }
  });
  return grp;
}

/** Photorealistic-Painterly Sculpted Mt. Fuji: displaced volcanic lava ridges, Hōei shoulder, notched crater, organic streaked snowpack & misty base! */
function buildSmoothMtFuji() {
  const tex = cachedTex('kyoto_mt_fuji_v3', 2048, 1024, (ctx, w, h) => {
    // 1) Deep atmospheric aerial-perspective gradient (hazy valley blue -> deep indigo-violet volcanic slopes)
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0.00, '#c6d8e4'); // valley mist blend
    g.addColorStop(0.24, '#9ab3c8');
    g.addColorStop(0.48, '#6f89a8');
    g.addColorStop(0.72, '#536c8c');
    g.addColorStop(1.00, '#445a78');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 2) Fine volcanic radial lava gullies & sunlit/shadowed scree ridges across the full mountain!
    let seed = 73;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 95; i++) {
      const x = (i / 95) * w;
      const ridgeW = 14 + rand() * 32;
      const isLit = Math.sin((i / 95) * Math.PI * 2 + 0.8) > -0.15;
      const col = isLit
        ? `rgba(210, 224, 240, ${0.05 + rand() * 0.08})`
        : `rgba(34, 48, 72, ${0.08 + rand() * 0.11})`;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.10);
      ctx.lineTo(x + ridgeW * 1.4, h);
      ctx.lineTo(x - ridgeW * 0.6, h);
      ctx.closePath();
      ctx.fill();
    }

    // 3) Organic multi-layered alpine snowpack with natural jagged gullies, wind-blown drifts & exposed dark volcanic ribs!
    const snowLayers = [
      { color: 'rgba(202, 220, 240, 0.55)', baseDepth: 0.44, amp: 0.11, freqA: 11, freqB: 27 }, // shadowed lower snow tongues
      { color: 'rgba(232, 242, 252, 0.86)', baseDepth: 0.37, amp: 0.095, freqA: 13, freqB: 31 }, // mid snowfield
      { color: '#fafcff', baseDepth: 0.28, amp: 0.075, freqA: 9, freqB: 23 }, // sunlit crisp upper snow
    ];
    snowLayers.forEach((layer, lIdx) => {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      const pts = 180;
      for (let i = pts; i >= 0; i--) {
        const u = i / pts;
        const a = u * Math.PI * 2;
        // Seamless periodic multi-octave snow gully fingers
        const n =
          Math.sin(a * layer.freqA + lIdx * 1.4) * 0.48 +
          Math.sin(a * layer.freqB + lIdx * 2.7) * 0.30 +
          Math.cos(a * (layer.freqB + 16) - lIdx) * 0.22;
        const depth = layer.baseDepth + n * layer.amp;
        ctx.lineTo(u * w, h * Math.max(0.06, Math.min(0.62, depth)));
      }
      ctx.closePath();
      ctx.fill();
    });

    // 4) Exposed dark basalt volcanic ridge ribs cutting naturally upward into the lower snowline!
    for (let i = 0; i < 34; i++) {
      const u = i / 34;
      const x = u * w;
      const topY = h * (0.18 + rand() * 0.17);
      const botY = h * (0.48 + rand() * 0.16);
      const rw = 4 + rand() * 10;
      ctx.fillStyle = `rgba(68, 88, 114, ${0.26 + rand() * 0.24})`;
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x + rw, botY);
      ctx.lineTo(x - rw, botY);
      ctx.closePath();
      ctx.fill();
    }

    // 5) Soft sunlit warm-pink alpenglow tint on left slope + cool alpine shadow on right slope
    const lightShade = ctx.createLinearGradient(0, 0, w, 0);
    lightShade.addColorStop(0.0, 'rgba(255, 240, 224, 0.14)');
    lightShade.addColorStop(0.42, 'rgba(255, 248, 240, 0.08)');
    lightShade.addColorStop(0.70, 'rgba(66, 94, 136, 0.18)');
    lightShade.addColorStop(1.0, 'rgba(255, 240, 224, 0.14)');
    ctx.fillStyle = lightShade;
    ctx.fillRect(0, 0, w, h * 0.72);

    // 6) Soft atmospheric mist fade at the bottom foothills
    const baseMist = ctx.createLinearGradient(0, h * 0.72, 0, h);
    baseMist.addColorStop(0, 'rgba(218, 232, 242, 0.0)');
    baseMist.addColorStop(1, 'rgba(218, 232, 242, 0.78)');
    ctx.fillStyle = baseMist;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  });

  // High-resolution displaced volcanic silhouette (96 radial × 36 vertical rings — organic ridges, notched crater, Hōei flank shoulder!)
  const radialSegs = 96;
  const heightSegs = 36;
  const H = 13.6;
  const R = 19.5;
  const pts = [];
  for (let i = 0; i <= heightSegs; i++) {
    const t = i / heightSegs;
    const y = t * H;
    // Authentic wide sweeping Fuji base flaring smoothly into a classic steep upper cone + broad volcanic crater rim
    const r = 1.95 + (R - 1.95) * Math.pow(1 - t, 1.72);
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(0, H - 0.35));

  const geo = new THREE.LatheGeometry(pts, radialSegs);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;
    const theta = Math.atan2(z, x);
    const t = THREE.MathUtils.clamp(y / H, 0, 1);

    // Multi-frequency carved volcanic gullies & ridges running naturally from summit to base
    const ridgeMask = Math.sin(t * Math.PI) * 0.85 + 0.15;
    const gully =
      Math.sin(theta * 7 + 0.4) * 0.36 +
      Math.sin(theta * 13 - 1.1) * 0.19 +
      Math.sin(theta * 21 + 2.2) * 0.08;

    // Iconic subtle Hōei crater shoulder bulge on the right-side flank (theta around 0.25, mid-upper slope)
    const hoeiAngle = Math.exp(-Math.pow(theta - 0.15, 2) * 5.0);
    const hoeiElev = Math.exp(-Math.pow((t - 0.54) * 5.2, 2));
    const hoeiBulge = hoeiAngle * hoeiElev * 1.15;

    const newR = r + gully * ridgeMask * 0.95 + hoeiBulge;
    const scaleR = newR / r;

    // Subtle organic notched crater rim asymmetry (Kengamine peak slightly higher on left!)
    const rimNotch = t > 0.88 ? (Math.sin(theta * 3 - 0.8) * 0.22 + Math.cos(theta * 5) * 0.10) * ((t - 0.88) / 0.12) : 0;

    pos.setXYZ(i, x * scaleR, y + rimNotch, z * scaleR);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.96,
    metalness: 0.0,
  });
  const fujiGroup = new THREE.Group();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.y = -0.35;
  fujiGroup.add(mesh);

  // Soft wispy alpine cloud ribbon drifting gently across Fuji's lower slopes for real atmospheric depth!
  const mistTex = getSoftMistSpriteTexture();
  const cloudBeltMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  [
    [-3.8, 3.6, 12.2, 16, 4.2],
    [4.4, 2.8, 13.0, 18, 4.6],
    [0.2, 4.8, 11.4, 14, 3.4],
  ].forEach(([cx, cy, cz, cw, ch]) => {
    const cloud = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), cloudBeltMat);
    cloud.position.set(cx, cy, cz);
    fujiGroup.add(cloud);
  });

  return fujiGroup;
}

/** Lush Red Japanese Maple Tree (Momiji) with delicate layered autumn leaves! */
function buildKyotoMapleTree(scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  const barkMat = makeMat(0x52392b, { roughness: 0.88 });
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.16, 0.85, 0.08),
    new THREE.Vector3(-0.10, 1.85, -0.05),
    new THREE.Vector3(0.06, 2.55, 0.04),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.12, 8, false), barkMat));

  const leafMats = [
    makeMat(0xd4523c, { roughness: 0.72 }),
    makeMat(0xe5744a, { roughness: 0.70 }),
    makeMat(0xb8382a, { roughness: 0.76 }),
  ];
  [
    [0.0, 2.65, 0.0, 0.56],
    [-0.58, 2.38, 0.22, 0.46],
    [0.62, 2.42, -0.18, 0.48],
    [-0.28, 2.92, -0.28, 0.42],
    [0.36, 2.82, 0.34, 0.40],
    [0.10, 2.22, 0.48, 0.38],
    [-0.78, 2.15, -0.14, 0.36],
  ].forEach(([cx, cy, cz, r], idx) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMats[idx % leafMats.length]);
    puff.scale.set(1.28, 0.58, 1.14);
    puff.position.set(cx, cy, cz);
    grp.add(puff);
  });
  return grp;
}

// ==================== MAIN HIGH-CRAFT KYOTO ZEN SHRINE BUILDER ====================
export function buildDetailedKyotoZenShrineWorld() {
  const group = new THREE.Group();
  const animItems = [];

  const cypressTex = getWoodDeckPlankTexture('#a8764b', '#5e3b22', [6, 4]);
  const cypressMat = new THREE.MeshStandardMaterial({ map: cypressTex, roughness: 0.72 });
  const timberMat = makeMat(0x693e23, { roughness: 0.72 });
  const darkTimberMat = makeMat(0x462816, { roughness: 0.76 });
  const bronzeMat = makeMat(0x524636, { roughness: 0.36, metalness: 0.76 });
  const goldMat = makeMat(0xebc154, { roughness: 0.30, metalness: 0.74 });
  const graniteMat = new THREE.MeshStandardMaterial({ map: getMossyGraniteTexture(), roughness: 0.88 });
  const water = createAnimatedWaterMaterial({ deepColor: 0x3b6e78, shallowColor: 0x8fd2d8, opacity: 0.86 });
  animItems.push((t) => water.update(t));

  // 1. HERO PERCH: KIYOMIZU-DERA CYPRESS WOODEN VERANDA + EMBEDDED TATAMI SANCTUARY MAT (y = 0)
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.34, 5.4), cypressMat);
  stageDeck.position.set(0, -0.17, 0.05);
  stageDeck.receiveShadow = true;
  group.add(stageDeck);

  // Flush embedded Tatami Sanctuary Mat beneath the cat & instruments (zero z-fighting!)
  const tatamiFrame = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.036, 3.36), darkTimberMat);
  tatamiFrame.position.set(0, 0.004, 0.25);
  group.add(tatamiFrame);
  const tatamiMat = new THREE.MeshStandardMaterial({ map: getKyotoTatamiInlayTexture(), roughness: 0.88 });
  const tatamiInlay = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.042, 3.22), tatamiMat);
  tatamiInlay.position.set(0, 0.008, 0.25);
  tatamiInlay.receiveShadow = true;
  group.add(tatamiInlay);

  // Ornate Kiyomizu Temple Railings with Carved Balusters & Lathe Bronze Giboshi Finials
  const buildRailSegment = (len, isZ = false) => {
    const rg = new THREE.Group();
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.15 : len, 0.12, isZ ? len : 0.15), timberMat);
    topBar.position.y = 0.76;
    rg.add(topBar);
    const capStrip = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.18 : len + 0.04, 0.04, isZ ? len + 0.04 : 0.18), darkTimberMat);
    capStrip.position.y = 0.83;
    rg.add(capStrip);
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.10 : len, 0.08, isZ ? len : 0.10), darkTimberMat);
    midBar.position.y = 0.42;
    rg.add(midBar);
    const lowBar = new THREE.Mesh(new THREE.BoxGeometry(isZ ? 0.10 : len, 0.08, isZ ? len : 0.10), darkTimberMat);
    lowBar.position.y = 0.14;
    rg.add(lowBar);
    const count = Math.max(5, Math.floor(len / 0.48));
    for (let i = 1; i < count; i++) {
      const p = -len / 2 + (i / count) * len;
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.64, 0.055), darkTimberMat);
      bal.position.set(isZ ? 0 : p, 0.45, isZ ? p : 0);
      rg.add(bal);
    }
    return rg;
  };

  for (const side of [-1, 1]) {
    const rSide = buildRailSegment(5.3, true);
    rSide.position.set(side * 4.02, 0, 0.05);
    group.add(rSide);
    for (const pz of [-2.55, 0.05, 2.65]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.90, 12), timberMat);
      post.position.set(side * 4.02, 0.45, pz);
      group.add(post);
      const giboshi = buildGiboshiFinial(bronzeMat, goldMat);
      giboshi.position.set(side * 4.02, 0.90, pz);
      group.add(giboshi);
    }
  }
  const backRail = buildRailSegment(8.05, false);
  backRail.position.set(0, 0, -2.55);
  group.add(backRail);
  for (const bx of [-2.0, 0, 2.0]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.088, 0.88, 12), timberMat);
    post.position.set(bx, 0.44, -2.55);
    group.add(post);
    const giboshi = buildGiboshiFinial(bronzeMat, goldMat);
    giboshi.position.set(bx, 0.88, -2.55);
    group.add(giboshi);
  }

  // Interlocking Kiyomizu Cedar Stilt Scaffold plunging into the blossom valley
  for (const sx of [-3.6, -1.8, 0, 1.8, 3.6]) {
    for (const sz of [-2.25, 0.05, 2.35]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 8.2, 8), darkTimberMat);
      pillar.position.set(sx, -4.25, sz);
      group.add(pillar);
    }
  }
  for (let row = 1; row <= 4; row++) {
    const by = -row * 1.65;
    for (const sz of [-2.25, 2.35]) {
      const beamX = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 0.18), timberMat);
      beamX.position.set(0, by, sz);
      group.add(beamX);
    }
    for (const sx of [-3.6, 3.6]) {
      const beamZ = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 5.0), timberMat);
      beamZ.position.set(sx, by, 0.05);
      group.add(beamZ);
    }
  }

  // 2. FOREGROUND & VERANDA HERO STORYTELLING PROPS (DIRECTLY MATCHING KYOTO ASMR SOUNDS!)
  // A) Left-Mid: Animated Shishi-Odoshi Bamboo Fountain & Mossy Tsukubai Basin!
  const shishi = buildShishiOdoshiFountain(graniteMat, water.material);
  shishi.root.position.set(-2.92, 0.0, -0.35);
  shishi.root.rotation.y = 0.42;
  group.add(shishi.root);
  animItems.push((t) => shishi.update(t));

  // B) Left-Back Veranda Corner: Carved Mossy Granite Kasuga Stone Lantern (cleanly visible in front view!)
  const kasuga = buildKasugaStoneLantern(graniteMat);
  kasuga.root.position.set(-2.22, 0.0, -1.94);
  kasuga.root.scale.setScalar(0.92);
  group.add(kasuga.root);
  animItems.push((t) => kasuga.update(t));

  // C) Right-Front Deck: High-Craft Lacquered Tea Tray with Cast-Iron Tetsubin & Matcha Chawan
  const teaSet = buildKyotoTetsubinTeaSet(darkTimberMat, goldMat);
  teaSet.position.set(2.96, 0.0, 1.38);
  teaSet.rotation.y = -0.38;
  group.add(teaSet);

  // D) Right-Mid Corner: Wooden Temple Ema Prayer Plaque Rack!
  const emaRack = buildEmaPlaqueRack(timberMat, darkTimberMat);
  emaRack.root.position.set(3.22, 0.0, -0.18);
  emaRack.root.rotation.y = -0.78;
  group.add(emaRack.root);
  animItems.push((t) => emaRack.update(t));

  // E) Right-Back Veranda Corner: Authentic Kiyomizu Main Hall Overhang + Hanging Glass Fūrin Wind Chime!
  const hallCorner = new THREE.Group();
  hallCorner.position.set(5.35, 0, -1.72);
  const cDeck = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.34, 4.2), cypressMat);
  cDeck.position.set(0.25, -0.17, -0.15);
  hallCorner.add(cDeck);

  const vermilionMat = makeMat(0xb8352a, { roughness: 0.56 });
  for (const [px, pz] of [[-1.25, 1.45], [-1.25, -1.45], [1.45, 1.45]]) {
    const cStilt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 7.8, 8), darkTimberMat);
    cStilt.position.set(px, -4.1, pz);
    hallCorner.add(cStilt);
    const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.35, 12), vermilionMat);
    cPillar.position.set(px, 2.18, pz);
    hallCorner.add(cPillar);
    // Carved bracket capital (Tokyō)
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.54), timberMat);
    bracket.position.set(px, 4.18, pz);
    hallCorner.add(bracket);
  }
  const cWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 3.8, 2.8),
    new THREE.MeshStandardMaterial({
      map: getShojiGridTexture(),
      emissive: new THREE.Color(0xffc978),
      emissiveIntensity: 0.30,
      roughness: 0.78,
    })
  );
  cWall.position.set(0.55, 1.9, -0.3);
  hallCorner.add(cWall);

  const cRoof = buildCurvedAsianRoof({
    width: 5.5,
    depth: 5.6,
    height: 1.55,
    roofColor: 0x2b3240,
    ridgeColor: 0x191e28,
    goldTrim: 0xebc154,
  });
  cRoof.position.set(0.30, 4.18, -0.10);
  hallCorner.add(cRoof);
  group.add(hallCorner);

  // Blown-Glass Fūrin Wind Chime hanging gracefully from the left front corner of the Kiyomizu eave!
  const furin = buildGlassFurinWindChime();
  furin.root.position.set(2.96, 3.82, -0.82);
  furin.root.scale.setScalar(1.18);
  group.add(furin.root);
  animItems.push((t) => furin.update(t));

  // 3. POSTCARD KYOTO VALLEY: DELICATE SAKURA SEA, RED MAPLES, VERMILION TORII, FULL 5-TIER PAGODA & SMOOTH MT. FUJI!
  group.add(buildGroundDisk(makeMat(0x5a7f52, { roughness: 0.94 }), { radius: 76, y: -7.8 }));

  // Delicate multi-cluster Sakura Trees nestled BELOW the veranda railing (framing the valley without swallowing landmarks!)
  [
    [-6.6, -4.5, -4.6, 1.32, 3],
    [-4.2, -5.2, -7.2, 1.28, 5],
    [5.4, -4.8, -5.6, 1.30, 7],
    [3.8, -5.4, -8.2, 1.24, 11],
    [-8.4, -4.6, -1.2, 1.25, 13],
    [-0.8, -5.4, -7.8, 1.22, 19],
    [1.8, -5.6, -9.8, 1.25, 23],
  ].forEach(([tx, ty, tz, sc, seed]) => {
    const tree = buildDelicateKyotoSakuraTree(sc, seed);
    tree.position.set(tx, ty, tz);
    group.add(tree);
  });

  // Delicate Red Japanese Maple Trees (Momiji) cleanly OUTSIDE the veranda railing (zero clipping!)
  [
    [-6.2, -2.5, -2.6, 1.05],
    [-7.4, -3.2, -6.4, 1.22],
    [6.8, -3.4, -5.4, 1.18],
  ].forEach(([mx, my, mz, sc]) => {
    const maple = buildKyotoMapleTree(sc);
    maple.position.set(mx, my, mz);
    group.add(maple);
  });

  // Grounded Mossy Stone Shrine Hillside & Ishidan Stone Staircase supporting the 3 Vermilion Torii Gates (zero floating!)
  const toriiHill = new THREE.Mesh(
    new THREE.SphereGeometry(5.8, 22, 14),
    makeMat(0x557a52, { roughness: 0.94 })
  );
  toriiHill.scale.set(1.15, 1.12, 1.45);
  toriiHill.position.set(3.2, -7.25, -11.4);
  group.add(toriiHill);

  // Carved mossy granite terraced walkway & stepped stone retaining plinth beneath each Torii gate
  const toriiGates = [
    [1.85, -1.05, -7.8, 0.72, -0.22],
    [2.95, -1.35, -10.8, 0.66, -0.32],
    [4.10, -1.65, -13.8, 0.60, -0.40],
  ];
  toriiGates.forEach(([gx, gy, gz, sc, ry]) => {
    const stepPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.6 * sc, 2.4, 2.2 * sc), graniteMat);
    stepPlinth.position.set(gx, gy - 1.12, gz);
    stepPlinth.rotation.y = ry;
    group.add(stepPlinth);

    const stepCap = new THREE.Mesh(new THREE.BoxGeometry(2.85 * sc, 0.18, 2.45 * sc), makeMat(0x9a9c94, { roughness: 0.88 }));
    stepCap.position.set(gx, gy + 0.02, gz);
    stepCap.rotation.y = ry;
    group.add(stepCap);

    const torii = buildVermilionTorii(sc);
    torii.position.set(gx, gy + 0.05, gz);
    torii.rotation.y = ry;
    group.add(torii);
  });

  // Grounded Lush Temple Hillock beneath the Yasaka Pagoda & Main Temple Hall (zero floating!)
  const pagodaHill = new THREE.Mesh(
    new THREE.SphereGeometry(6.4, 22, 14),
    makeMat(0x52754e, { roughness: 0.94 })
  );
  pagodaHill.scale.set(1.35, 0.95, 1.15);
  pagodaHill.position.set(-3.6, -8.3, -14.2);
  group.add(pagodaHill);

  // Hero 5-Tier Aged Hinoki Yasaka Pagoda — grounded on mossy stone retaining terrace with clean sky headroom!
  const pagodaRetain = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 4.2), graniteMat);
  pagodaRetain.position.set(-4.65, -3.9, -13.8);
  pagodaRetain.rotation.y = 0.28;
  group.add(pagodaRetain);

  const pagoda = buildDetailedYasakaPagoda(0.83);
  pagoda.position.set(-4.65, -2.55, -13.8);
  pagoda.rotation.y = 0.28;
  group.add(pagoda);

  // Distant Kyoto Temple Hall nestled beside the pagoda (authentic hinoki timber + weathered kawara roof!)
  const midTemple = new THREE.Group();
  midTemple.position.set(-1.35, -3.55, -15.6);
  const hallWallMat = new THREE.MeshStandardMaterial({
    map: getPagodaWallTexture(true),
    roughness: 0.84,
  });
  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.0, 2.2), hallWallMat);
  hall.position.y = 1.0;
  midTemple.add(hall);
  const hallTileMat = new THREE.MeshStandardMaterial({
    map: getKawaraRoofTileTexture(),
    roughness: 0.78,
    metalness: 0.05,
  });
  const hallRoof = buildAuthenticPagodaRoof(6.6, 1.35, hallTileMat, darkTimberMat, makeMat(0x282d36, { roughness: 0.74 }), bronzeMat);
  hallRoof.scale.set(1.0, 1.0, 0.65);
  hallRoof.position.y = 2.02;
  midTemple.add(hallRoof);
  group.add(midTemple);

  // Silky-Smooth Sculpted Snow-Capped Mt. Fuji (full iconic crater summit with breathing sky above!)
  const fuji = buildSmoothMtFuji();
  fuji.scale.setScalar(0.88);
  fuji.position.set(2.25, -6.4, -34.0);
  group.add(fuji);

  [
    [-16.5, -7.4, -24.5, 19, 9.6, 10, 0x6b8d87, 5],
    [-5.8, -7.5, -23.5, 16, 7.6, 9, 0x7ca091, 13],
    [16.8, -7.4, -23.5, 18, 9.0, 10, 0x668883, 29],
  ].forEach(([x, y, z, w, h, d, col, seed]) => {
    const hill = buildSculptedMountain({ width: w, height: h, depth: d, color: col, seed });
    hill.position.set(x, y, z);
    group.add(hill);
  });

  // Layered Pine Trees & Soft Valley Mist Ribbons
  [[-9.2, -4.4, -6.2, 1.75], [-3.0, -5.0, -9.2, 1.55], [8.8, -4.6, -7.4, 1.8]].forEach(([px, py, pz, sc]) => {
    const pine = buildDetailedPineTree({ scale: sc });
    pine.position.set(px, py, pz);
    group.add(pine);
  });

  // Soft feathered mist clouds drifting through the valley below the pagoda (zero sharp rectangular bands!)
  const mistMat = new THREE.MeshBasicMaterial({
    map: getSoftMistSpriteTexture(),
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const mistBands = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.2), mistMat);
    m.position.set(-6 + i * 4.5, -1.5 + (i % 2) * 0.65, -9.8 - i * 2.2);
    m.userData = { baseX: m.position.x, phase: i * 1.4 };
    group.add(m);
    mistBands.push(m);
  }

  group.add(buildVolumetricSunbeams({ color: 0xffe8b5, opacity: 0.085, count: 4 }));

  const clouds = addSoftClouds(group, 0xfff8fa, 0.84, 6.2, 6);
  const petals = addFloatingMotes(group, {
    count: 48,
    color: 0xffbfd4,
    size: 0.072,
    spreadX: 11.5,
    minY: -1.5,
    maxY: 5.4,
    zCenter: -1.8,
    zSpread: 8.2,
  });

  animItems.push((t) => {
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.12 + c.userData.phase) * 0.75));
    mistBands.forEach((m) => (m.position.x = m.userData.baseX + Math.sin(t * 0.16 + m.userData.phase) * 1.1));
    petals.forEach((p) => {
      const d = p.userData;
      p.position.x = d.bx + Math.sin(t * d.speed + d.phase) * 0.75;
      p.position.y = ((d.by - t * 0.36 + 1.5) % 6.9 + 6.9) % 6.9 - 1.5;
      p.rotation.z = t * 1.4 + d.phase;
      p.rotation.x = t * 1.1;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
