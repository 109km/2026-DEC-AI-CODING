// Shared procedural textures, sculpted Emperor Penguins, faceted Antarctic icebergs
// & cozy Nordic winter wool rugs for South Pole scenes.
import * as THREE from 'three';
import { makeMat, makeEmissiveMat, makeCachedCanvasTexture } from './worldHelpers.js';

export function getSnowGroundTexture(isNight = false) {
  return makeCachedCanvasTexture(
    isNight ? 'sp_snow_night_v1' : 'sp_snow_day_v1',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = isNight ? '#b8d7f0' : '#f4faff';
      ctx.fillRect(0, 0, S, S);
      // Soft wind-sculpted sastrugi snowdrifts
      for (let y = 0; y < S; y += 22) {
        ctx.strokeStyle = isNight ? 'rgba(92, 138, 186, 0.28)' : 'rgba(176, 214, 240, 0.34)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 16) {
          const wy = y + Math.sin((x / S) * Math.PI * 4) * 5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      // Fine crystalline ice sparkles in the snow
      let s = isNight ? 211 : 73;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = rand() > 0.45
          ? (isNight ? 'rgba(225, 250, 255, 0.48)' : 'rgba(255, 255, 255, 0.72)')
          : (isNight ? 'rgba(84, 134, 184, 0.26)' : 'rgba(155, 206, 238, 0.26)');
        ctx.fillRect(rand() * S, rand() * S, 2, 2);
      }
    },
    { repeat: [6, 6] }
  );
}

/** Cozy round Nordic winter knit wool rug so the cat stays warm & grounded on the Antarctic snow! */
export function getPolarWoolRugTexture(variant = 'day') {
  return makeCachedCanvasTexture(`sp_wool_rug_${variant}_v1`, 512, 512, (ctx, S) => {
    const cx = S / 2;
    const cy = S / 2;
    const base = variant === 'night' ? '#8c2d3e' : '#c94944';
    const ring1 = variant === 'night' ? '#24486c' : '#2f72a8';
    const cream = '#fcf5e6';

    ctx.fillStyle = cream;
    ctx.fillRect(0, 0, S, S);

    // Warm outer knit bands
    ctx.strokeStyle = base;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.43, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring1;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.36, 0, Math.PI * 2);
    ctx.stroke();

    // Nordic snowflake / diamond stitch ring
    ctx.fillStyle = cream;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rx = cx + Math.cos(a) * S * 0.43;
      const ry = cy + Math.sin(a) * S * 0.43;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(a + Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }

    // Center soft stitched winter snowflake star
    ctx.strokeStyle = variant === 'night' ? 'rgba(140, 45, 62, 0.26)' : 'rgba(47, 114, 168, 0.22)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 110, cy - Math.sin(a) * 110);
      ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
      ctx.stroke();
    }
  });
}

/** Sculpted cute Emperor Penguin (adult or fluffy grey baby chick!) with animated sway & flippers */
export function buildEmperorPenguin({ isChick = false, scale = 1.0 } = {}) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const blackMat = makeMat(isChick ? 0x8d9aa8 : 0x1c2330, { roughness: 0.72 });
  const whiteMat = makeMat(isChick ? 0xeef4f8 : 0xfafcff, { roughness: 0.78 });
  const goldMat = makeMat(0xffbe38, { roughness: 0.56 });
  const beakMat = makeMat(0xf27a30, { roughness: 0.44 });
  const eyeMat = makeMat(0x11151c, { roughness: 0.16 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Plump teardrop penguin body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), blackMat);
  body.scale.set(0.92, 1.38, 0.88);
  body.position.y = 0.44;
  body.castShadow = true;
  grp.add(body);

  // Bright snowy-white front belly oval
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), whiteMat);
  belly.scale.set(0.86, 1.24, 0.56);
  belly.position.set(0, 0.41, 0.16);
  grp.add(belly);

  // Signature Emperor penguin sunny yellow-gold neck/ear glow!
  if (!isChick) {
    const neckPatch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), goldMat);
    neckPatch.scale.set(1.05, 0.58, 0.65);
    neckPatch.position.set(0, 0.72, 0.14);
    grp.add(neckPatch);
  }

  // Cute round head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.88, 0.03);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 14), makeMat(isChick ? 0x262f3d : 0x1c2330, { roughness: 0.68 }));
  head.scale.set(1.02, 0.94, 0.98);
  head.castShadow = true;
  headPivot.add(head);

  if (isChick) {
    // Classic adorable Emperor penguin chick white face mask!
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), whiteMat);
    mask.scale.set(1.06, 0.78, 0.65);
    mask.position.set(0, -0.02, 0.10);
    headPivot.add(mask);
  } else {
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), goldMat);
      cheek.scale.set(0.65, 0.95, 0.85);
      cheek.position.set(side * 0.145, -0.04, 0.08);
      headPivot.add(cheek);
    }
  }

  // Glossy eyes with white sparkle highlight
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), eyeMat);
    eye.position.set(side * 0.088, 0.025, 0.168);
    headPivot.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), glintMat);
    glint.position.set(side * 0.082, 0.036, 0.194);
    headPivot.add(glint);
  }

  // Cute rounded orange beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.16, 10), beakMat);
  beak.rotation.x = Math.PI / 2 + 0.12;
  beak.position.set(0, -0.03, 0.23);
  headPivot.add(beak);
  grp.add(headPivot);

  // Animated flapping flippers
  const flippers = [];
  for (const side of [-1, 1]) {
    const fPivot = new THREE.Group();
    fPivot.position.set(side * 0.27, 0.60, 0.02);
    const fl = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 6, 10), blackMat);
    fl.scale.set(0.65, 1.0, 1.35);
    fl.position.set(side * 0.05, -0.14, 0);
    fl.rotation.z = side * 0.26;
    fPivot.add(fl);
    grp.add(fPivot);
    flippers.push({ pivot: fPivot, side });
  }

  // Webbed orange feet
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), beakMat);
    foot.scale.set(0.92, 0.36, 1.45);
    foot.position.set(side * 0.11, 0.03, 0.08);
    grp.add(foot);
  }

  // Tiny stubby penguin tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 8), blackMat);
  tail.rotation.x = -Math.PI * 0.62;
  tail.position.set(0, 0.12, -0.26);
  grp.add(tail);

  return { penguin: grp, headPivot, flippers };
}

/** Faceted sunlit Antarctic glacial iceberg with glowing icy-blue subsurface facets & snow cap */
export function buildGlacierIceberg({ width = 3.6, height = 3.2, depth = 2.8, isNight = false } = {}) {
  const grp = new THREE.Group();
  const iceMat = makeEmissiveMat(
    isNight ? 0x5aa4d6 : 0xb8eaff,
    isNight ? 0x1b6ca8 : 0x4bc0f0,
    isNight ? 0.34 : 0.24,
    0.26
  );
  iceMat.flatShading = true;
  const snowCapMat = makeMat(isNight ? 0xb4d8f4 : 0xf6fbff, { roughness: 0.78, flatShading: true });

  // Main jagged faceted glacial spire
  const main = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 0), iceMat);
  main.scale.set(width * 0.55, height * 0.62, depth * 0.52);
  main.position.y = height * 0.38;
  main.rotation.y = 0.4;
  grp.add(main);

  // Secondary glacial shoulder crystal
  const sideSpire = new THREE.Mesh(new THREE.ConeGeometry(width * 0.32, height * 0.85, 5), iceMat);
  sideSpire.position.set(width * 0.28, height * 0.36, depth * 0.12);
  sideSpire.rotation.set(0.08, 0.5, -0.14);
  grp.add(sideSpire);

  // Powdery snow drift resting on the upper glacier shoulder
  const snowCap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), snowCapMat);
  snowCap.scale.set(width * 0.46, height * 0.20, depth * 0.44);
  snowCap.position.set(-width * 0.08, height * 0.74, 0.06);
  grp.add(snowCap);

  return grp;
}

/** Floating polygonal Antarctic ice floe gently bobbing in the icy bay */
export function buildFloatingIceFloe(radius = 1.6, isNight = false) {
  const grp = new THREE.Group();
  const rimMat = makeEmissiveMat(
    isNight ? 0x4b94c8 : 0x8cdcf8,
    isNight ? 0x165685 : 0x3eb4e8,
    0.24,
    0.34
  );
  const topMat = makeMat(isNight ? 0xb8dcf5 : 0xf4fbff, { roughness: 0.82 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 1.06, 0.28, 7), rimMat);
  base.position.y = -0.06;
  grp.add(base);

  const snow = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.90, radius * 0.95, 0.10, 7), topMat);
  snow.position.y = 0.10;
  grp.add(snow);

  return grp;
}
