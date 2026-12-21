import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  getStoneFlagstoneTexture,
  buildGroundDisk,
  addSoftClouds,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
} from './worldDetailBuilders.js';

const jnTexCache = {};

function cachedTex(key, w, h, drawFn, rx = 1, ry = 1) {
  if (jnTexCache[key]) return jnTexCache[key];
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
  jnTexCache[key] = tex;
  return tex;
}

function getWovenBambooMatTexture() {
  return cachedTex('jn_bamboo_mat_v2', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d6c18c';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const even = ((x / step + y / step) % 2) === 0;
        ctx.fillStyle = even ? '#ddc996' : '#c6ae78';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        ctx.fillStyle = 'rgba(110, 82, 42, 0.16)';
        ctx.fillRect(x, y, step, 1.5);
        ctx.fillRect(x, y, 1.5, step);
      }
    }
    // Cobalt-indigo Qinghua woven border trim!
    const bw = 26;
    ctx.fillStyle = '#2d4f7c';
    ctx.fillRect(0, 0, w, bw);
    ctx.fillRect(0, h - bw, w, bw);
    ctx.fillRect(0, 0, bw, h);
    ctx.fillRect(w - bw, 0, bw, h);
    ctx.strokeStyle = '#e8eef5';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  });
}

function getWupengWeaveTexture() {
  return cachedTex('jn_wupeng_weave_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#272c32';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 12) {
      ctx.fillStyle = y % 24 === 0 ? 'rgba(68, 76, 86, 0.35)' : 'rgba(14, 16, 20, 0.45)';
      ctx.fillRect(0, y, w, 6);
    }
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = 'rgba(16, 18, 22, 0.32)';
      ctx.fillRect(x, 0, 3, h);
    }
  }, 3, 2);
}

function getQinghuaPorcelainTexture() {
  return cachedTex('jn_qinghua_porcelain_v2', 256, 256, (ctx, w, h) => {
    // Glossy Song-dynasty white porcelain glaze
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f9fbfd');
    g.addColorStop(0.5, '#eef3f8');
    g.addColorStop(1, '#e1e9f2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Cobalt-blue traditional Qinghua key-fret rim bands
    ctx.fillStyle = '#24528a';
    ctx.fillRect(0, 22, w, 10);
    ctx.fillRect(0, h - 32, w, 10);
    ctx.fillStyle = '#386cae';
    for (let x = 8; x < w; x += 24) {
      ctx.fillRect(x, 38, 12, 6);
      ctx.fillRect(x, h - 46, 12, 6);
    }

    // Hand-painted cobalt lotus blossom & swirling cloud vine medallions
    for (let i = 0; i < 4; i++) {
      const cx = 32 + i * 64;
      const cy = h * 0.5;
      ctx.strokeStyle = '#275996';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#3369ab';
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(cx + 18, cy);
      ctx.quadraticCurveTo(cx + 32, cy - 18, cx + 46, cy);
      ctx.stroke();
    }
  });
}

function getSuzhouWallTexture() {
  return cachedTex('jn_suzhou_wall_v2', 512, 512, (ctx, w, h) => {
    // Classic Suzhou whitewashed lime wall (Fenqiang 粉墙) with gentle rainwater patina near base!
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f4f1ea');
    g.addColorStop(0.72, '#ebe6dc');
    g.addColorStop(1, '#cfc9bc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    let s = 29;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(105,112,108,0.045)';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 14 + rand() * 34, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function getDaiwaTileTexture() {
  return cachedTex('jn_daiwa_tile_v2', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#323c44';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = 'rgba(18, 22, 26, 0.45)';
      ctx.fillRect(x, 0, 3.5, h);
      ctx.fillStyle = 'rgba(155, 174, 188, 0.14)';
      ctx.fillRect(x + 4, 0, 3, h);
    }
    for (let y = 0; y < h; y += 22) {
      ctx.fillStyle = 'rgba(16, 20, 24, 0.32)';
      ctx.fillRect(0, y, w, 2.5);
    }
  }, 2, 2);
}

function getInkWashKarstTexture(tintHex = '#527c84') {
  return cachedTex(`jn_karst_v3_${tintHex}`, 512, 512, (ctx, w, h) => {
    // Classic Chinese Shan-Shui ink-wash gradient: luminous white-jade valley mist base -> deep mineral indigo-teal crown!
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0.00, '#e2f0ec');
    g.addColorStop(0.24, '#b0cfcc');
    g.addColorStop(0.56, tintHex);
    g.addColorStop(0.86, '#395c64');
    g.addColorStop(1.00, '#2c4a52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Painterly vertical limestone fissures & mossy karst ledges
    let s = tintHex.charCodeAt(1) * 31 + tintHex.charCodeAt(3) * 17;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 72; i++) {
      const x = rand() * w;
      const top = rand() * h * 0.42;
      const rw = 6 + rand() * 18;
      ctx.fillStyle = rand() > 0.42 ? 'rgba(26, 48, 54, 0.16)' : 'rgba(232, 246, 242, 0.11)';
      ctx.fillRect(x, top, rw, h - top);
    }
    // Subtle dark mossy pine-stipple dots near the upper karst crown (classic Song Shan-Shui "Mi dots" 米点皴!)
    for (let i = 0; i < 120; i++) {
      const x = rand() * w;
      const y = rand() * h * 0.46;
      ctx.fillStyle = 'rgba(28, 56, 52, 0.18)';
      ctx.beginPath();
      ctx.ellipse(x, y, 5 + rand() * 8, 2.2 + rand() * 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function getSoftMistTexture() {
  return cachedTex('jn_mist_v4', 512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, h / w);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, w * 0.46);
    g.addColorStop(0.0, 'rgba(242, 251, 249, 0.72)');
    g.addColorStop(0.42, 'rgba(232, 247, 244, 0.36)');
    g.addColorStop(0.78, 'rgba(226, 244, 241, 0.08)');
    g.addColorStop(1.0, 'rgba(226, 244, 241, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function getWillowBarkTexture() {
  return cachedTex('jn_willow_bark_v1', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5c4b3c';
    ctx.fillRect(0, 0, w, h);
    let s = 71;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
    for (let i = 0; i < 95; i++) {
      const x = rand() * w;
      const rw = 2 + rand() * 5;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(38, 29, 22, 0.34)' : 'rgba(130, 114, 92, 0.22)';
      ctx.fillRect(x, 0, rw, h);
    }
    // Subtle moss tint near bark crevices
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(72, 98, 56, 0.16)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 6 + rand() * 12, 18 + rand() * 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 3);
}

/** Lush multi-strand drooping willow curtain texture (hundreds of fine lance-shaped willow leaves, zero solid blobs!) */
function getWillowCascadeTexture(tone = 'outer') {
  return cachedTex(`jn_willow_cascade_v2_${tone}`, 256, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const palette =
      tone === 'inner'
        ? ['#314f2e', '#3e6237', '#4a7140', '#588248']
        : ['#49713d', '#5d8949', '#739f56', '#8cb466', '#a4c778'];
    let s = tone === 'inner' ? 113 : 227;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    // 7 graceful intertwined hanging willow twigs per curtain veil (varied lengths so bottom edge is naturally feathery!)
    const strandSpecs = [
      { x0: 0.18, x1: 0.12, yStart: 0.04, yEnd: 0.72 },
      { x0: 0.30, x1: 0.26, yStart: 0.02, yEnd: 0.88 },
      { x0: 0.42, x1: 0.40, yStart: 0.00, yEnd: 0.96 },
      { x0: 0.52, x1: 0.54, yStart: 0.01, yEnd: 0.98 },
      { x0: 0.63, x1: 0.66, yStart: 0.02, yEnd: 0.90 },
      { x0: 0.74, x1: 0.79, yStart: 0.04, yEnd: 0.80 },
      { x0: 0.84, x1: 0.90, yStart: 0.08, yEnd: 0.66 },
    ];

    // Soft feathery leafy crown cluster at top anchor where the curtain drapes off the woody branch
    for (let i = 0; i < 64; i++) {
      const lx = w * (0.12 + rand() * 0.76);
      const ly = h * (0.01 + rand() * 0.18);
      const len = 18 + rand() * 20;
      const ang = (rand() - 0.5) * 1.6;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(4.5, len * 0.35, 0.5, len);
      ctx.quadraticCurveTo(-4.5, len * 0.35, 0, 0);
      ctx.fill();
      ctx.restore();
    }

    strandSpecs.forEach((st, idx) => {
      const startY = st.yStart * h;
      const endY = st.yEnd * h;
      const midX = w * ((st.x0 + st.x1) * 0.5 + (idx % 2 === 0 ? 0.03 : -0.03));

      // Slender olive-brown drooping twig stem
      ctx.strokeStyle = tone === 'inner' ? '#445938' : '#6b7e4a';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(w * st.x0, startY);
      ctx.quadraticCurveTo(midX, (startY + endY) * 0.5, w * st.x1, endY);
      ctx.stroke();

      // Dense alternating pairs of narrow lance-shaped willow leaves cascading down each twig
      const steps = Math.floor((endY - startY) / 10);
      for (let i = 0; i < steps; i++) {
        const t = i / Math.max(1, steps);
        const omt = 1 - t;
        const sx = omt * omt * (w * st.x0) + 2 * omt * t * midX + t * t * (w * st.x1);
        const sy = startY + t * (endY - startY);
        for (const side of [-1, 1]) {
          const leafLen = (24 + rand() * 12) * (1.0 - t * 0.38);
          const leafW = 3.2 + rand() * 1.8;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(side * (0.28 + rand() * 0.34));
          // Slightly brighter yellow-green toward the sunlit lower tips!
          const ci = Math.min(
            palette.length - 1,
            Math.floor(rand() * (palette.length - 1) + t * 1.35)
          );
          ctx.fillStyle = palette[ci];
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(side * leafW, leafLen * 0.35, side * leafW * 0.25, leafLen);
          ctx.quadraticCurveTo(-side * leafW * 0.65, leafLen * 0.4, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }
    });
  });
}

/** Feathery arching crown leaf-spray texture (zero geometric spheres — soft radiating sprays of fine willow leaves!) */
function getWillowCrownSprayTexture() {
  return cachedTex('jn_willow_crown_spray_v2', 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const palette = ['#3d6136', '#4f7941', '#648f4d', '#7da65c', '#98bd6e'];
    let s = 307;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    // 11 arching twig sprays radiating upward & drooping gracefully outward from center-bottom
    for (let b = 0; b < 11; b++) {
      const spread = (b / 10 - 0.5) * 2.0; // -1 to +1
      const x0 = w * 0.5;
      const y0 = h * 0.62;
      const cx = x0 + spread * w * 0.28;
      const cy = h * (0.14 + Math.abs(spread) * 0.14);
      const x1 = x0 + spread * w * 0.45;
      const y1 = h * (0.48 + Math.abs(spread) * 0.38);

      ctx.strokeStyle = '#5d6e43';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const omt = 1 - t;
        const px = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
        const py = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
        const dx = 2 * omt * (cx - x0) + 2 * t * (x1 - cx);
        const dy = 2 * omt * (cy - y0) + 2 * t * (y1 - cy);
        const baseAng = Math.atan2(dy, dx) - Math.PI / 2;

        for (const side of [-1, 1]) {
          const len = 18 + rand() * 14;
          const lw = 3.0 + rand() * 1.8;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(baseAng + side * (0.35 + rand() * 0.35));
          ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(side * lw, len * 0.35, 0, len);
          ctx.quadraticCurveTo(-side * lw * 0.7, len * 0.38, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  });
}

/** Tapered organic branch tube along a CatmullRomCurve3 (thick gnarled base -> slender graceful tips!) */
function buildTaperedWillowBranch(curve, rStart, rEnd, tubularSegs = 14, radialSegs = 8) {
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const ringVerts = radialSegs + 1;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, center);
    const r = rStart + (rEnd - rStart) * Math.pow(t, 0.85);
    for (let j = 0; j < ringVerts; j++) {
      const idx = i * ringVerts + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/** Gently arched 3D drooping willow curtain card (curved outward like an umbrella rib — never flat!) */
function createCurvedCurtainGeometry(width, height, archOut = 0.34) {
  const geo = new THREE.PlaneGeometry(width, height, 4, 8);
  geo.translate(0, -height / 2, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // 0 at top -> -height at bottom
    const t = -y / height; // 0 -> 1
    // Gentle outward fountain arch at top, falling gracefully downward + slight concave wrap across X
    const zBow = Math.sin(t * Math.PI * 0.78) * archOut - Math.pow(x / (width * 0.5), 2) * 0.14;
    pos.setZ(i, pos.getZ(i) + zBow);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Authentic Botanical Jiangnan Weeping Willow (垂柳): gnarled tapered trunk, arching boughs & lush feathery drooping leaf curtains — ZERO solid green balls! */
function buildJiangnanWeepingWillow({ scale = 1.0, leanX = 0.45, seed = 1 } = {}) {
  const grp = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({
    map: getWillowBarkTexture(),
    roughness: 0.92,
  });
  const innerCurtainMat = new THREE.MeshStandardMaterial({
    map: getWillowCascadeTexture('inner'),
    transparent: true,
    alphaTest: 0.22,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });
  const outerCurtainMat = new THREE.MeshStandardMaterial({
    map: getWillowCascadeTexture('outer'),
    transparent: true,
    alphaTest: 0.22,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const crownSprayMat = new THREE.MeshStandardMaterial({
    map: getWillowCrownSprayTexture(),
    transparent: true,
    alphaTest: 0.22,
    roughness: 0.80,
    side: THREE.DoubleSide,
  });

  // 1. Gnarled tapering leaning main trunk + 3 root buttresses gripping the mossy shoreline!
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.18, 0),
    new THREE.Vector3(leanX * 0.25, 0.95, 0.08),
    new THREE.Vector3(leanX * 0.68, 2.05, -0.06),
    new THREE.Vector3(leanX * 1.02, 2.88, 0.04),
  ]);
  grp.add(new THREE.Mesh(buildTaperedWillowBranch(trunkCurve, 0.26, 0.12, 14, 9), barkMat));

  for (let r = 0; r < 3; r++) {
    const ra = (r / 3) * Math.PI * 2 + seed * 0.7;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ra) * 0.06, 0.42, Math.sin(ra) * 0.06),
      new THREE.Vector3(Math.cos(ra) * 0.34, 0.12, Math.sin(ra) * 0.34),
      new THREE.Vector3(Math.cos(ra) * 0.62, -0.14, Math.sin(ra) * 0.62),
    ]);
    grp.add(new THREE.Mesh(buildTaperedWillowBranch(rootCurve, 0.11, 0.04, 8, 6), barkMat));
  }

  // 2. Five graceful arching primary willow boughs radiating outward like a fountain!
  const crownX = leanX * 1.02;
  const crownY = 2.85;
  const boughAngles = [0.15, 1.35, 2.55, 3.85, 5.15];
  const boughEnds = [];
  boughAngles.forEach((ang, idx) => {
    const a = ang + seed * 0.35;
    const reach = 1.45 + (idx % 2) * 0.38;
    const peakY = crownY + 0.95 + (idx % 3) * 0.22;
    const endX = crownX + Math.cos(a) * reach;
    const endZ = Math.sin(a) * reach * 0.85;
    const endY = peakY - 0.18;
    const bc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(crownX * 0.86, crownY - 0.22, 0),
      new THREE.Vector3(crownX + Math.cos(a) * reach * 0.52, peakY + 0.16, Math.sin(a) * reach * 0.44),
      new THREE.Vector3(endX, endY, endZ),
    ]);
    grp.add(new THREE.Mesh(buildTaperedWillowBranch(bc, 0.105, 0.028, 10, 7), barkMat));
    boughEnds.push({ x: endX, y: endY, z: endZ, a });
  });

  // 3. Soft feathery arching crown fronds (14 angled cross-spray cards forming a natural leafy dome — zero plastic spheres!)
  const sprayGeo = new THREE.PlaneGeometry(1.95, 1.75);
  const crownAnchors = [
    [crownX, crownY + 1.18, 0.0, 1.15],
    [crownX + 0.55, crownY + 1.05, 0.32, 0.98],
    [crownX - 0.58, crownY + 1.08, -0.25, 0.98],
    [crownX + 0.18, crownY + 1.24, -0.52, 0.92],
    [crownX - 0.22, crownY + 1.02, 0.54, 0.90],
    ...boughEnds.map((b) => [b.x * 0.85 + crownX * 0.15, b.y + 0.36, b.z * 0.85, 0.88]),
  ];
  crownAnchors.forEach(([ax, ay, az, sc], idx) => {
    // Two crossed angled feathery spray cards per anchor so it reads full & soft from every camera angle!
    for (let k = 0; k < 2; k++) {
      const card = new THREE.Mesh(sprayGeo, crownSprayMat);
      card.position.set(ax, ay, az);
      card.scale.setScalar(sc);
      card.rotation.y = idx * 0.85 + k * (Math.PI * 0.48) + seed;
      card.rotation.x = (k === 0 ? 0.14 : -0.10);
      grp.add(card);
    }
  });

  // 4. Inner shaded weeping willow veil ring (deep lush canopy volume) + Outer sunlit drooping curtain ring (22 graceful swaying veils!)
  const strands = [];
  const innerGeo = createCurvedCurtainGeometry(1.18, 2.55, 0.26);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + seed * 0.5;
    const rad = 0.62 + (i % 2) * 0.26;
    const pivot = new THREE.Group();
    pivot.position.set(
      crownX + Math.cos(a) * rad,
      crownY + 0.88 - (i % 3) * 0.12,
      Math.sin(a) * rad * 0.84
    );
    pivot.rotation.y = -a + Math.PI / 2;
    const veil = new THREE.Mesh(innerGeo, innerCurtainMat);
    pivot.add(veil);
    pivot.userData = { phase: i * 0.72 + seed, amp: 0.045 };
    grp.add(pivot);
    strands.push(pivot);
  }

  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + seed * 0.25;
    const rad = 1.12 + (i % 3) * 0.32;
    const len = 2.35 + (i % 4) * 0.34;
    const w = 0.96 + (i % 3) * 0.18;
    const pivot = new THREE.Group();
    pivot.position.set(
      crownX + Math.cos(a) * rad,
      crownY + 0.96 - (i % 3) * 0.18,
      Math.sin(a) * rad * 0.86
    );
    pivot.rotation.y = -a + Math.PI / 2 + ((i % 2) - 0.5) * 0.28;
    const veil = new THREE.Mesh(createCurvedCurtainGeometry(w, len, 0.34), outerCurtainMat);
    pivot.add(veil);
    pivot.userData = { phase: i * 0.55 + seed, amp: 0.068 };
    grp.add(pivot);
    strands.push(pivot);
  }

  grp.scale.setScalar(scale);
  grp.userData.strands = strands;
  return grp;
}

/** Organic sculpted lakeside mossy earth & weathered Taihu shoreline rock bank with slender water reeds! */
function buildLakesideMossBank(scale = 1.0, seed = 1) {
  const grp = new THREE.Group();
  const mossMat = makeMat(0x4e7448, { roughness: 0.94 });
  const rockMat = makeMat(0x7c8682, { roughness: 0.88 });
  const reedMat = makeMat(0x5a8248, { roughness: 0.72 });

  // Irregular sculpted mossy earth mound (displaced vertices — NOT a smooth green sphere!)
  const moundGeo = new THREE.SphereGeometry(1.75 * scale, 18, 12);
  const mPos = moundGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    const x = mPos.getX(i);
    const y = mPos.getY(i);
    const z = mPos.getZ(i);
    const a = Math.atan2(z, x);
    const bump = 1 + Math.sin(a * 3 + seed) * 0.16 + Math.cos(a * 5 - seed) * 0.09;
    mPos.setXYZ(i, x * bump * 1.25, y * 0.24, z * bump * 1.05);
  }
  moundGeo.computeVertexNormals();
  const mound = new THREE.Mesh(moundGeo, mossMat);
  mound.position.y = 0.02;
  grp.add(mound);

  // 4 weathered grey lakeside stones nestled along the mossy waterline
  [
    [-0.95, 0.08, 0.65, 0.52, 0.30, 0.42],
    [0.85, 0.06, 0.72, 0.46, 0.24, 0.36],
    [0.15, 0.05, 1.02, 0.38, 0.22, 0.32],
    [-0.55, 0.09, -0.78, 0.56, 0.32, 0.44],
  ].forEach(([rx, ry, rz, sx, sy, sz], idx) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), rockMat);
    rock.scale.set(sx * scale, sy * scale, sz * scale);
    rock.position.set(rx * scale, ry, rz * scale);
    rock.rotation.set(idx * 0.4, idx * 1.1 + seed, idx * 0.2);
    grp.add(rock);
  });

  // Delicate slender lakeside reed blades sprouting near the water's edge
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 1.3 - 0.2 + seed * 0.4;
    const rad = (1.35 + (i % 3) * 0.18) * scale;
    const h = (0.72 + (i % 3) * 0.24) * scale;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.026 * scale, h, 4), reedMat);
    blade.position.set(Math.cos(a) * rad, h * 0.42, Math.sin(a) * rad * 0.85);
    blade.rotation.z = (i % 2 ? 1 : -1) * (0.12 + (i % 3) * 0.06);
    grp.add(blade);
  }
  return grp;
}

/** Organic Steep-Shouldered Ink-Wash Guilin Karst Limestone Tower (displaced smooth geometry, NOT a pyramid!) */
function buildInkWashKarstPeak({ radius = 3.8, height = 13.5, tintHex = '#628a8f', seed = 1 } = {}) {
  const pts = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * height;
    // Steep dome-topped Guilin karst silhouette (broad mossy base, steep towering cliffs, rounded limestone crown!)
    const r = radius * (0.20 + 0.80 * Math.pow(1 - Math.pow(t, 1.85), 0.72));
    pts.push(new THREE.Vector2(Math.max(0.08, r), y));
  }
  pts.push(new THREE.Vector2(0, height + 0.1));

  const geo = new THREE.LatheGeometry(pts, 44);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.02) continue;
    const a = Math.atan2(z, x);
    const t = y / height;
    const ridge =
      Math.sin(a * 4 + seed) * 0.24 +
      Math.sin(a * 7 + seed * 2.1) * 0.14 +
      Math.cos(a * 11 - seed * 0.7) * 0.06;
    const s = 1 + ridge * (0.45 + 0.55 * Math.sin(t * Math.PI));
    // Slight organic secondary shoulder lump on one flank
    const shoulder = Math.exp(-Math.pow(a - (seed % 3) * 0.9, 2) * 3.0) * Math.exp(-Math.pow((t - 0.55) * 4.0, 2)) * 0.28;
    pos.setXYZ(i, x * (s + shoulder), y + Math.sin(a * 3 + seed) * 0.35 * t, z * (s + shoulder));
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: getInkWashKarstTexture(tintHex),
    roughness: 0.94,
    metalness: 0.0,
  });
  return new THREE.Mesh(geo, mat);
}

/** Authentic Suzhou White-Wall Moon Gate Garden Pavilion (real ExtrudeGeometry circular cutout + Daiwa eaves + bamboo!) */
function buildSuzhouMoonGateIsland(slateMat, tileMat, darkWoodMat) {
  const grp = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ map: getSuzhouWallTexture(), roughness: 0.86 });
  const ridgeMat = makeMat(0x232b32, { roughness: 0.72 });

  // Grounded mossy stone lake terrace plunging into jade water
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.35, 3.0), slateMat);
  base.position.set(0, 0.25, 0);
  grp.add(base);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(8.45, 0.14, 3.2), makeMat(0x9ea8a4, { roughness: 0.86 }));
  trim.position.set(0, 0.94, 0);
  grp.add(trim);

  // Real Whitewashed Suzhou Garden Wall with TRUE circular Moon Gate cutout (ExtrudeGeometry + Path hole!)
  const wallW = 7.4;
  const wallH = 3.25;
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-wallW / 2, 0);
  wallShape.lineTo(wallW / 2, 0);
  wallShape.lineTo(wallW / 2, wallH);
  wallShape.lineTo(-wallW / 2, wallH);
  wallShape.closePath();

  // Center circular Moon Gate opening (radius 1.24, centered at y = 1.38)
  const hole = new THREE.Path();
  hole.absarc(0, 1.38, 1.24, 0, Math.PI * 2, true);
  wallShape.holes.push(hole);

  // Left & Right delicate lattice garden window cutouts (Huachuang 花窗!)
  [-2.48, 2.48].forEach((wx) => {
    const wh = new THREE.Path();
    wh.absarc(wx, 1.72, 0.56, 0, Math.PI * 2, true);
    wallShape.holes.push(wh);
  });

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.34, bevelEnabled: false });
  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.position.set(0, 0.98, -0.17);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  grp.add(wallMesh);

  // Carved dark grey brick border lining the Moon Gate & Huachuang lattice windows!
  const moonTrim = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.085, 10, 36), ridgeMat);
  moonTrim.position.set(0, 2.36, 0);
  grp.add(moonTrim);

  [-2.48, 2.48].forEach((wx) => {
    const wRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 24), darkWoodMat);
    wRing.position.set(wx, 2.70, 0);
    grp.add(wRing);
    // Ice-ray Suzhou lattice bars inside each circular garden window!
    for (let k = 0; k < 3; k++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.036, 0.05), darkWoodMat);
      bar.position.set(wx, 2.70, 0);
      bar.rotation.z = (k * Math.PI) / 3;
      grp.add(bar);
    }
  });

  // Classic Suzhou Daiwa black-tile wall coping & sweeping central Moon Gate gable roof!
  const copingL = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.5, 0.14, 0.62), tileMat);
  copingL.position.set(0, 4.28, 0);
  grp.add(copingL);
  const copingRidge = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.62, 0.10, 0.20), ridgeMat);
  copingRidge.position.set(0, 4.40, 0);
  grp.add(copingRidge);

  // Sweeping concave Daiwa roof crowning the Moon Gate center!
  const roofPts = [];
  for (let i = 0; i <= 7; i++) {
    const t = i / 7;
    const r = 2.6 * (0.28 + 0.72 * Math.pow(1 - t, 1.38));
    const y = 1.05 * Math.pow(t, 1.2);
    roofPts.push(new THREE.Vector2(r, y));
  }
  const roofGeo = new THREE.LatheGeometry(roofPts, 4);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, tileMat);
  roof.scale.set(1.22, 1.0, 0.56);
  roof.position.set(0, 4.28, 0);
  grp.add(roof);

  // Graceful green bamboo stalks rising just behind the circular Moon Gate opening!
  const bamMat = makeMat(0x638c52, { roughness: 0.56 });
  [[-0.42, -0.78, 3.6], [-0.15, -0.92, 4.1], [0.28, -0.84, 3.4]].forEach(([bx, bz, bh], idx) => {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, bh, 8), bamMat);
    stalk.position.set(bx, 0.98 + bh / 2, bz);
    stalk.rotation.z = (idx - 1) * 0.05;
    grp.add(stalk);
    for (let l = 0; l < 5; l++) {
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34, 5), makeMat(0x527d46, { roughness: 0.62 }));
      lf.position.set(bx + (l % 2 ? 0.16 : -0.16), 2.3 + l * 0.38, bz + 0.06);
      lf.rotation.set(0.5, l * 1.1, l % 2 ? -0.9 : 0.9);
      grp.add(lf);
    }
  });

  return grp;
}

/** Authentic Hexagonal Jiangnan Lakeside Tea Pavilion (Huxin Ting 湖心亭) with upturned flying eaves & warm lantern! */
function buildHexagonalJiangnanPavilion(slateMat, tileMat, darkWoodMat) {
  const grp = new THREE.Group();
  const ridgeMat = makeMat(0x222a30, { roughness: 0.72 });
  const redColMat = makeMat(0x7d3428, { roughness: 0.62 });
  const goldMat = makeMat(0xdcb45c, { roughness: 0.36, metalness: 0.68 });

  // Grounded stepped hexagonal stone lake foundation plunging deep below water
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.95, 1.15, 6), slateMat);
  base1.position.y = 0.20;
  grp.add(base1);
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.52, 0.24, 6), makeMat(0x9aa4a0, { roughness: 0.86 }));
  base2.position.y = 0.88;
  grp.add(base2);

  // 6 Vermilion-russet pavilion columns + Meirenkao ("Beauty's Bench") carved perimeter wooden railings!
  const colR = 1.88;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const nextA = ((i + 1) / 6) * Math.PI * 2;
    const x = Math.cos(a) * colR;
    const z = Math.sin(a) * colR;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 2.55, 10), redColMat);
    col.position.set(x, 2.25, z);
    grp.add(col);
    // Stone column plinth shoe
    const shoe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.16, 10), makeMat(0xadb5b2));
    shoe.position.set(x, 1.06, z);
    grp.add(shoe);

    // Carved wooden railings on 5 of the 6 sides (leaving front entrance open)
    if (i !== 1) {
      const mx = (x + Math.cos(nextA) * colR) / 2;
      const mz = (z + Math.sin(nextA) * colR) / 2;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(colR * 0.96, 0.10, 0.16), darkWoodMat);
      rail.position.set(mx, 1.62, mz);
      rail.rotation.y = -((a + nextA) / 2) + Math.PI / 2;
      grp.add(rail);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(colR * 0.96, 0.08, 0.28), makeMat(0x8c5b38));
      seat.position.set(mx, 1.32, mz);
      seat.rotation.y = rail.rotation.y;
      grp.add(seat);
    }
  }

  // Carved timber fascia frieze beam ring
  const frieze = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.24, 6), darkWoodMat);
  frieze.position.y = 3.44;
  grp.add(frieze);

  // Sweeping Double-Tier Concave Hexagonal Daiwa-Tiled Roof with upturned flying eaves (Feiyan 飞檐)!
  const roofPts = [];
  for (let i = 0; i <= 9; i++) {
    const t = i / 9;
    const r = 3.45 * (0.04 + 0.96 * Math.pow(1 - t, 1.52));
    const y = 2.05 * Math.pow(t, 1.18) - (i === 0 ? 0.08 : 0);
    roofPts.push(new THREE.Vector2(r, y));
  }
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 6), tileMat);
  roof.position.y = 3.50;
  grp.add(roof);

  // 6 Curved sweeping upturned corner ridges!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.18, 5.52, Math.sin(a) * 0.18),
      new THREE.Vector3(Math.cos(a) * 1.95, 4.18, Math.sin(a) * 1.95),
      new THREE.Vector3(Math.cos(a) * 3.35, 3.46, Math.sin(a) * 3.35),
      new THREE.Vector3(Math.cos(a) * 3.55, 3.66, Math.sin(a) * 3.55),
    ]);
    grp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.055, 6, false), ridgeMat));
  }

  // Golden lotus roof finial (Baoding 宝顶)
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), goldMat);
  finial.scale.set(1, 1.55, 1);
  finial.position.y = 5.72;
  grp.add(finial);

  // Warm glowing palace lantern suspended inside the center of the pavilion!
  const lan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.48, 6),
    makeEmissiveMat(0xffebb5, 0xff9f38, 1.0, 0.4)
  );
  lan.position.y = 2.86;
  grp.add(lan);

  return grp;
}

/** High-Craft Blue-and-White Qinghua Porcelain Gongfu Tea Set with rising steam! */
function buildQinghuaGongfuTeaSet(darkWoodMat) {
  const grp = new THREE.Group();
  const qinghuaMat = new THREE.MeshStandardMaterial({
    map: getQinghuaPorcelainTexture(),
    roughness: 0.22,
    metalness: 0.06,
  });

  // Carved dark rosewood Gongfu slotted tea tray
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.085, 0.64), darkWoodMat);
  tray.position.y = 0.06;
  tray.castShadow = true;
  grp.add(tray);
  const topInlay = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.015, 0.54), makeMat(0xcbb27d, { roughness: 0.68 }));
  topInlay.position.y = 0.105;
  grp.add(topInlay);

  // Hand-painted Qinghua Porcelain Teapot (LatheGeometry + curved spout & loop handle!)
  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.095, 0),
    new THREE.Vector2(0.155, 0.08),
    new THREE.Vector2(0.145, 0.17),
    new THREE.Vector2(0.082, 0.21),
    new THREE.Vector2(0.092, 0.23),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 20), qinghuaMat);
  pot.position.set(-0.20, 0.11, -0.02);
  grp.add(pot);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 8), qinghuaMat);
  lid.scale.set(1, 0.45, 1);
  lid.position.set(-0.20, 0.34, -0.02);
  grp.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), makeMat(0x24528a, { roughness: 0.24 }));
  knob.position.set(-0.20, 0.38, -0.02);
  grp.add(knob);
  const spout = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.07, 0.19, -0.02),
    new THREE.Vector3(0.01, 0.24, -0.02),
    new THREE.Vector3(0.05, 0.32, -0.02),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 10, 0.020, 8, false), qinghuaMat));
  const handle = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0.29, -0.02),
    new THREE.Vector3(-0.42, 0.23, -0.02),
    new THREE.Vector3(-0.34, 0.15, -0.02),
  ]);
  grp.add(new THREE.Mesh(new THREE.TubeGeometry(handle, 10, 0.015, 8, false), qinghuaMat));

  // Two delicate Qinghua Gaiwan teacups filled with golden oolong tea!
  [[0.18, 0.10], [0.34, -0.10]].forEach(([cx, cz]) => {
    const cupPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.042, 0),
      new THREE.Vector2(0.072, 0.055),
      new THREE.Vector2(0.078, 0.095),
      new THREE.Vector2(0.068, 0.095),
      new THREE.Vector2(0.064, 0.065),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 16), qinghuaMat);
    cup.position.set(cx, 0.11, cz);
    grp.add(cup);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), makeMat(0xcfa144, { roughness: 0.25 }));
    tea.rotation.x = -Math.PI / 2;
    tea.position.set(cx, 0.185, cz);
    grp.add(tea);
  });

  // Gentle rising white tea steam wisps
  const steams = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), steamMat);
    puff.position.set(0.18, 0.24 + i * 0.10, 0.10);
    grp.add(puff);
    steams.push({ mesh: puff, phase: i * 0.33 });
  }

  return {
    root: grp,
    update(elapsed) {
      steams.forEach((st) => {
        const c = (elapsed * 0.38 + st.phase) % 1;
        st.mesh.position.y = 0.22 + c * 0.42;
        st.mesh.position.x = 0.18 + Math.sin(elapsed * 2.2 + st.phase * 6) * 0.025;
        st.mesh.scale.setScalar(0.55 + Math.sin(c * Math.PI) * 0.9);
      });
    },
  };
}

/** Sculpted Notched Lily Pad + Multi-Tier Cupped Pink Lotus Blossom */
function buildSculptedLotusPad(radius = 0.65, withBloom = true) {
  const grp = new THREE.Group();
  const padMat = makeMat(0x478a58, { roughness: 0.66 });
  // Authentic V-notched circular lily pad shape!
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, radius, 0.22, Math.PI * 2 - 0.22, false);
  shape.lineTo(0, 0);
  const padGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.026, bevelEnabled: false });
  padGeo.rotateX(Math.PI / 2);
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.y = 0.026;
  grp.add(pad);

  if (withBloom) {
    const outerMat = makeMat(0xf498b4, { roughness: 0.48 });
    const innerMat = makeMat(0xffd2e0, { roughness: 0.44 });
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.075, 0.08, 0.045, 0.20);
    petalShape.quadraticCurveTo(0, 0.26, -0.045, 0.20);
    petalShape.quadraticCurveTo(-0.075, 0.08, 0, 0);
    const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.01, bevelEnabled: false });

    // Outer 8 cupped petals + Inner 6 upright petals
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = new THREE.Mesh(petalGeo, outerMat);
      p.position.set(Math.cos(a) * 0.04, 0.05, Math.sin(a) * 0.04);
      p.rotation.order = 'YXZ';
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = 1.05;
      grp.add(p);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.32;
      const p = new THREE.Mesh(petalGeo, innerMat);
      p.scale.setScalar(0.76);
      p.position.set(Math.cos(a) * 0.025, 0.06, Math.sin(a) * 0.025);
      p.rotation.order = 'YXZ';
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = 0.58;
      grp.add(p);
    }
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.04, 0.07, 12), makeMat(0xf4cf56, { roughness: 0.56 }));
    pod.position.y = 0.095;
    grp.add(pod);
  }
  return grp;
}

/** Sculpted Swimming Koi Fish with sinuous fanning tail fin! */
function buildSculptedKoi(bodyColor = 0xf26430) {
  const grp = new THREE.Group();
  const bodyMat = makeMat(bodyColor, { roughness: 0.36 });
  const finMat = makeMat(0xfff5e8, { roughness: 0.48, transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 10), bodyMat);
  body.scale.set(0.85, 0.65, 2.2);
  grp.add(body);

  // Flowing forked koi tail fin
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), finMat);
  tail.scale.set(0.25, 1.0, 1.0);
  tail.rotation.x = Math.PI / 2;
  tail.position.z = -0.26;
  grp.add(tail);

  // Pectoral side fins
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(new THREE.CircleGeometry(0.08, 8), finMat);
    fin.rotation.x = -Math.PI / 2;
    fin.position.set(side * 0.09, -0.01, 0.05);
    grp.add(fin);
  });

  grp.userData.tail = tail;
  return grp;
}

// ==================== MAIN HIGH-CRAFT JIANGNAN TEA PAVILION BUILDER ====================
export function buildDetailedJiangnanTeaPavilionWorld() {
  const group = new THREE.Group();
  const animItems = [];

  // 1. Shimmering Celadon-Jade Guilin Lake (y = -0.52)
  const jadeWater = createAnimatedWaterMaterial(0x52938e, { roughness: 0.14 });
  group.add(buildGroundDisk(jadeWater.material, { radius: 68, y: -0.52 }));
  animItems.push((t) => jadeWater.update(t));

  // 2. HERO PERCH: LASHED-BAMBOO GUILIN TEA RAFT WITH WOVEN BLACK WUPENG CANOPY (flush at y = 0!)
  const raft = new THREE.Group();
  const bamLogMat = makeMat(0xb8a368, { roughness: 0.64 });
  const bamNodeMat = makeMat(0x7c6938, { roughness: 0.76 });
  const ropeMat = makeMat(0x593e25, { roughness: 0.90 });
  const wupengMat = new THREE.MeshStandardMaterial({
    map: getWupengWeaveTexture(),
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const brassMat = makeMat(0xdca944, { roughness: 0.32, metalness: 0.72 });
  const darkWoodMat = makeMat(0x543422, { roughness: 0.70 });

  const poleCount = 13;
  const raftW = 9.6;
  const raftD = 5.4;
  for (let i = 0; i < poleCount; i++) {
    const pz = -raftD / 2 + (i / (poleCount - 1)) * raftD + 0.05;
    const poleR = 0.21;
    const logY = -poleR - 0.036;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(poleR, poleR, raftW, 12), bamLogMat);
    log.rotation.z = Math.PI / 2;
    log.position.set(0, logY, pz);
    log.receiveShadow = true;
    raft.add(log);

    for (const side of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(poleR * 0.85, poleR, 0.98, 10), bamLogMat);
      tip.rotation.z = side * 1.18;
      tip.position.set(side * (raftW / 2 + 0.36), logY + 0.18, pz);
      raft.add(tip);
    }
    for (const nx of [-3.95, 3.95]) {
      const node = new THREE.Mesh(new THREE.TorusGeometry(poleR + 0.012, 0.022, 6, 12), bamNodeMat);
      node.rotation.y = Math.PI / 2;
      node.position.set(nx, logY, pz);
      raft.add(node);
    }
  }
  for (const bx of [-3.5, 3.5]) {
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, raftD + 0.32, 10), ropeMat);
    cross.rotation.x = Math.PI / 2;
    cross.position.set(bx, -0.04, 0.05);
    raft.add(cross);
  }

  // Woven Bamboo Sanctuary Floor Mat with Qinghua Cobalt Border (cleanly above bamboo joints, flush at y = 0.01!)
  const matFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.032, 4.4),
    new THREE.MeshStandardMaterial({ map: getWovenBambooMatTexture(), roughness: 0.86 })
  );
  matFloor.position.set(0, -0.004, 0.05);
  matFloor.receiveShadow = true;
  raft.add(matFloor);

  // Authentic Woven Black Wupeng Arched Boat Canopy sheltering the back-left corner (sleek proportions!)
  const wupengGrp = new THREE.Group();
  wupengGrp.position.set(-3.68, 0, -1.78);
  const archShell = new THREE.Mesh(
    new THREE.CylinderGeometry(1.62, 1.62, 2.55, 22, 1, true, 0, Math.PI),
    wupengMat
  );
  archShell.rotation.z = Math.PI / 2;
  archShell.rotation.y = Math.PI / 2;
  archShell.position.y = 0.01;
  wupengGrp.add(archShell);
  for (const ribZ of [-1.25, -0.42, 0.42, 1.25]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.052, 8, 24, Math.PI), bamNodeMat);
    rib.position.set(0, 0.01, ribZ);
    wupengGrp.add(rib);
  }
  raft.add(wupengGrp);

  // Warm Antique Brass Chinese Boat Lantern (left-front) + Hand-Painted Qinghua Gongfu Tea Set (right-front)!
  const oilLantern = new THREE.Group();
  oilLantern.position.set(-3.05, 0.01, 1.38);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 14), brassMat);
  lBase.position.y = 0.07;
  oilLantern.add(lBase);
  const lGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 14), makeEmissiveMat(0xfff0b5, 0xffa638, 1.0, 0.3));
  lGlass.position.y = 0.35;
  oilLantern.add(lGlass);
  for (let p = 0; p < 4; p++) {
    const a = (p / 4) * Math.PI * 2;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 6), brassMat);
    guard.position.set(Math.cos(a) * 0.20, 0.35, Math.sin(a) * 0.20);
    oilLantern.add(guard);
  }
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 14), brassMat);
  lCap.position.y = 0.66;
  oilLantern.add(lCap);
  const lRing = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 16), brassMat);
  lRing.position.y = 0.80;
  oilLantern.add(lRing);
  raft.add(oilLantern);

  const qinghuaTea = buildQinghuaGongfuTeaSet(darkWoodMat);
  qinghuaTea.root.position.set(2.86, 0.01, 1.18);
  qinghuaTea.root.rotation.y = -0.38;
  raft.add(qinghuaTea.root);
  animItems.push((t) => qinghuaTea.update(t));

  // Long slender bamboo punting pole resting cleanly along the front raft gunwale
  const puntPole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 7.4, 8), bamLogMat);
  puntPole.rotation.z = Math.PI / 2;
  puntPole.rotation.y = 0.06;
  puntPole.position.set(0.4, 0.05, 2.38);
  raft.add(puntPole);
  group.add(raft);

  // 3. Sculpted Notched Lily Pads, Multi-Tier Cupped Pink Lotus Blooms & Visible Swimming Koi in the Open Lake Channel!
  [
    [-5.8, -1.4, 0.64, true], [-6.6, 1.8, 0.54, false], [5.8, -1.5, 0.68, true], [6.6, 1.6, 0.56, false],
    [-3.6, -4.4, 0.66, true], [-2.5, -5.2, 0.48, false], [3.6, -4.3, 0.64, true], [2.4, -5.0, 0.50, false],
    [-1.4, -6.2, 0.58, true], [1.6, -6.4, 0.60, true], [-7.8, -4.2, 0.70, false], [7.8, -3.9, 0.66, true],
  ].forEach(([lx, lz, lr, hasBloom], idx) => {
    const lp = buildSculptedLotusPad(lr, hasBloom);
    lp.position.set(lx, -0.50, lz);
    lp.rotation.y = idx * 1.1;
    group.add(lp);
  });

  // 3 Vivid Sculpted Koi swimming in the clearly visible celadon water channel between the raft & lakeside pavilions!
  const koiList = [];
  const rippleMat = new THREE.MeshBasicMaterial({ color: 0xe6f8f5, transparent: true, opacity: 0.34, depthWrite: false });
  [
    [-2.4, -5.6, 1.45, 0xf25c2a, 0.4, 1.42],
    [2.5, -5.4, 1.35, 0xfbf4e4, 2.5, 1.38],
    [0.2, -7.2, 1.65, 0xf0a830, 4.4, 1.32],
  ].forEach(([cx, cz, rad, col, phase, sc]) => {
    const koi = buildSculptedKoi(col);
    koi.scale.setScalar(sc);
    koi.position.set(cx + rad, -0.46, cz);
    // Subtle translucent ripple halo trailing the swimming koi on the jade water
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 18), rippleMat);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.y = -0.02;
    koi.add(ripple);
    koi.userData = { cx, cz, rad, phase, tail: koi.userData.tail };
    group.add(koi);
    koiList.push(koi);
  });

  // 4. SUZHOU WHITE-WALL MOON GATE PAVILION (RIGHT) + HEXAGONAL HUXIN TING PAVILION (LEFT) — with generous sky headroom!
  const slateMat = new THREE.MeshStandardMaterial({ map: getStoneFlagstoneTexture('#8d9793', '#5c6662', [5, 4]), roughness: 0.84 });
  const tileMat = new THREE.MeshStandardMaterial({ map: getDaiwaTileTexture(), roughness: 0.72 });

  const moonGateIsland = buildSuzhouMoonGateIsland(slateMat, tileMat, darkWoodMat);
  moonGateIsland.position.set(5.4, -0.52, -12.4);
  moonGateIsland.rotation.y = -0.26;
  moonGateIsland.scale.setScalar(0.84);
  group.add(moonGateIsland);

  const hexPavilion = buildHexagonalJiangnanPavilion(slateMat, tileMat, darkWoodMat);
  hexPavilion.position.set(-6.4, -0.52, -12.8);
  hexPavilion.rotation.y = 0.24;
  hexPavilion.scale.setScalar(0.82);
  group.add(hexPavilion);

  // Graceful Botanical Jiangnan Weeping Willow Trees grounded cleanly on sculpted mossy Taihu rock banks!
  const willows = [];
  [
    [-11.2, -0.52, -10.8, 1.18, 0.55, 1],
    [11.2, -0.52, -10.4, 1.22, -0.55, 2],
    [-0.5, -0.52, -14.8, 0.94, 0.35, 3],
  ].forEach(([wx, wy, wz, sc, leanX, seed]) => {
    const bank = buildLakesideMossBank(sc * 0.85, seed);
    bank.position.set(wx, wy + 0.02, wz);
    group.add(bank);
    const wTree = buildJiangnanWeepingWillow({ scale: sc, leanX, seed });
    wTree.position.set(wx, wy + 0.06, wz);
    group.add(wTree);
    willows.push(wTree);
  });

  // 5. TWO-TIER SONG-DYNASTY INK-WASH GUILIN KARST LIMESTONE SKYLINE (varied slender peaks with serene sky above!)
  [
    // Closer mid-ground ink-jade karst towers
    [-15.4, -0.55, -24.5, 3.1, 5.2, '#4c767e', 3],
    [-8.4, -0.55, -26.2, 3.0, 5.8, '#547f87', 7],
    [-1.4, -0.55, -27.8, 3.2, 6.2, '#5c878f', 11],
    [6.6, -0.55, -25.8, 2.9, 5.5, '#517c84', 17],
    [14.6, -0.55, -24.0, 3.1, 5.0, '#4a737b', 23],
    // Far atmospheric mist-washed distant peaks peeking gracefully between the valleys!
    [-12.0, -0.55, -33.2, 3.6, 6.8, '#7ba2a8', 31],
    [-4.6, -0.55, -35.2, 3.9, 7.5, '#84aab0', 37],
    [2.8, -0.55, -34.2, 3.5, 6.9, '#7ea5ab', 41],
    [10.8, -0.55, -32.6, 3.4, 6.4, '#779ea4', 47],
  ].forEach(([x, y, z, rad, h, tintHex, seed]) => {
    const peak = buildInkWashKarstPeak({ radius: rad, height: h, tintHex, seed });
    peak.position.set(x, y, z);
    group.add(peak);
  });

  // Seamless elliptical Jiangnan valley mist ribbons gliding along the bases of the karst peaks!
  const mistMat = new THREE.MeshBasicMaterial({
    map: getSoftMistTexture(),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const mistRibbons = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 5.2), mistMat);
    m.position.set(-10 + i * 5.2, 1.0 + (i % 2) * 0.45, -18.8 - i * 2.4);
    m.userData = { baseX: m.position.x, phase: i * 1.4 };
    group.add(m);
    mistRibbons.push(m);
  }

  const clouds = addSoftClouds(group, 0xf2faf8, 0.72, 6.8, 6);

  animItems.push((t) => {
    clouds.forEach((c) => (c.position.x = c.userData.baseX + Math.sin(t * 0.1 + c.userData.phase) * 0.6));
    mistRibbons.forEach((m) => (m.position.x = m.userData.baseX + Math.sin(t * 0.14 + m.userData.phase) * 1.1));
    willows.forEach((wt) => {
      (wt.userData.strands || []).forEach((st) => {
        const amp = st.userData.amp || 0.06;
        st.rotation.z = Math.sin(t * 1.15 + st.userData.phase) * amp;
        st.rotation.x = Math.cos(t * 0.85 + st.userData.phase) * (amp * 0.55);
      });
    });
    koiList.forEach((k) => {
      const d = k.userData;
      const a = t * 0.52 + d.phase;
      k.position.x = d.cx + Math.cos(a) * d.rad;
      k.position.z = d.cz + Math.sin(a) * d.rad * 0.72;
      k.rotation.y = -a + Math.PI;
      if (d.tail) d.tail.rotation.y = Math.sin(t * 6.5 + d.phase) * 0.35;
    });
  });

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}
