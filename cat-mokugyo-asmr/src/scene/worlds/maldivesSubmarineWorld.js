// Maldives Coral Seafloor 3D World: sunlit underwater turquoise dome, shimmering caustic sand,
// volumetric god-rays, vibrant coral reef amphitheater, animated tropical fish schools,
// gliding manta ray, green sea turtle & rising ocean bubble streams.
import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  makeCachedCanvasTexture,
  addFloatingMotes,
} from './worldHelpers.js';

function getUnderwaterDomeTexture() {
  return makeCachedCanvasTexture('mv_sub_dome_v1', 64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#72f0f2');
    g.addColorStop(0.14, '#29b8d4');
    g.addColorStop(0.34, '#117ea6');
    g.addColorStop(0.52, '#0c5c82');
    g.addColorStop(0.72, '#093f61');
    g.addColorStop(1.0, '#05243b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function getCausticSeabedTexture() {
  return makeCachedCanvasTexture(
    'mv_sub_seabed_v1',
    512,
    512,
    (ctx, S) => {
      // Soft luminous aqua-cream coral seafloor sand
      ctx.fillStyle = '#c8e8e6';
      ctx.fillRect(0, 0, S, S);

      // Gentle underwater sand ripples
      for (let y = 0; y < S; y += 20) {
        ctx.strokeStyle = 'rgba(72, 152, 174, 0.24)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 16) {
          const wy = y + Math.sin((x / S) * Math.PI * 4) * 5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      // Shimmering sunlight caustic web cells
      ctx.strokeStyle = 'rgba(218, 255, 255, 0.52)';
      ctx.lineWidth = 3.5;
      let s = 131;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < 42; i++) {
        const cx = rand() * S;
        const cy = rand() * S;
        const rx = 24 + rand() * 44;
        const ry = 18 + rand() * 32;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Fine seafloor coral grains
      for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 255, 255, 0.32)' : 'rgba(42, 118, 140, 0.20)';
        ctx.fillRect(rand() * S, rand() * S, 2, 2);
      }
    },
    { repeat: [6, 6] }
  );
}

function getReefMatTexture() {
  return makeCachedCanvasTexture('mv_reef_clearing_v1', 512, 512, (ctx, S) => {
    const cx = S / 2;
    const cy = S / 2;
    const g = ctx.createRadialGradient(cx, cy, 24, cx, cy, S * 0.49);
    g.addColorStop(0.0, '#e3f5f2');
    g.addColorStop(0.68, '#b8e3e4');
    g.addColorStop(0.88, '#6dc8d2');
    g.addColorStop(1.0, '#369bb2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);

    // Subtle concentric pearl-shell floor shimmer
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.41, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 242, 245, 0.40)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 12]);
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

function getOceanSurfaceTexture() {
  return makeCachedCanvasTexture('mv_ocean_surface_v1', 256, 256, (ctx, S) => {
    const g = ctx.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S / 2);
    g.addColorStop(0.0, 'rgba(225, 255, 255, 0.92)');
    g.addColorStop(0.32, 'rgba(130, 240, 248, 0.56)');
    g.addColorStop(0.72, 'rgba(42, 185, 212, 0.18)');
    g.addColorStop(1.0, 'rgba(15, 110, 148, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  });
}

function buildBranchingCoral(colorHex, scale = 1.0) {
  const grp = new THREE.Group();
  const mat = makeMat(colorHex, { roughness: 0.68 });
  const tipMat = makeEmissiveMat(colorHex, colorHex, 0.22, 0.58);
  const branches = [
    [0, 0, 0, 0.0, 0.0, 1.05],
    [-0.18, 0.22, 0.08, 0.18, 0.42, 0.78],
    [0.20, 0.26, -0.06, -0.15, -0.38, 0.84],
    [0.04, 0.34, 0.18, 0.38, 0.08, 0.72],
    [-0.10, 0.38, -0.16, -0.35, 0.26, 0.68],
  ];
  for (const [bx, by, bz, rx, rz, h] of branches) {
    const stem = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, h, 6, 10), mat);
    stem.position.set(bx, by + h * 0.42, bz);
    stem.rotation.set(rx, 0, rz);
    stem.castShadow = true;
    grp.add(stem);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), tipMat);
    tip.position.set(bx - Math.sin(rz) * h * 0.48, by + h * 0.88, bz + Math.sin(rx) * h * 0.44);
    grp.add(tip);
  }
  grp.scale.setScalar(scale);
  return grp;
}

function buildBrainCoral(colorHex, radius = 0.55) {
  const grp = new THREE.Group();
  const mat = makeMat(colorHex, { roughness: 0.74 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), mat);
  dome.scale.set(1.15, 0.76, 1.05);
  dome.castShadow = true;
  grp.add(dome);
  // Subtle sculpted ridges around dome
  const ridgeMat = makeMat(0xffffff, { color: colorHex, roughness: 0.64 });
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * (0.28 + i * 0.11), 0.032, 6, 20), ridgeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = radius * (0.56 - i * 0.08);
    grp.add(ring);
  }
  return grp;
}

function buildTableCoral(colorHex, scale = 1.0) {
  const grp = new THREE.Group();
  const mat = makeMat(colorHex, { roughness: 0.66 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.52, 10), mat);
  stem.position.y = 0.26;
  grp.add(stem);
  const layers = [
    [0.52, 0.72, 0],
    [0.72, 0.52, 0.28],
    [0.86, 0.34, -0.22],
  ];
  for (const [y, r, ox] of layers) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.76, 0.11, 16), mat);
    plate.scale.set(1.1, 1, 0.85);
    plate.position.set(ox, y, 0);
    plate.castShadow = true;
    grp.add(plate);
  }
  grp.scale.setScalar(scale);
  return grp;
}

function buildSeaAnemone(colorHex, tipHex, scale = 1.0) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.22, 12), makeMat(colorHex, { roughness: 0.75 }));
  base.position.y = 0.11;
  grp.add(base);
  const tentacleMat = makeEmissiveMat(colorHex, tipHex, 0.35, 0.55);
  const tentacles = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 0.08 + (i % 3) * 0.06;
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.28 + (i % 2) * 0.08, 5, 8), tentacleMat);
    t.position.set(Math.cos(a) * r, 0.32, Math.sin(a) * r);
    t.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    grp.add(t);
    tentacles.push({ mesh: t, baseRx: t.rotation.x, baseRz: t.rotation.z, phase: i * 0.6 });
  }
  grp.scale.setScalar(scale);
  return { grp, tentacles };
}

function buildKelpRibbon(height = 2.8, colorHex = 0x269e7d) {
  const grp = new THREE.Group();
  const mat = makeMat(colorHex, { roughness: 0.65, side: THREE.DoubleSide });
  const segs = 6;
  const blades = [];
  for (let i = 0; i < segs; i++) {
    const w = THREE.MathUtils.lerp(0.26, 0.11, i / segs);
    const blade = new THREE.Mesh(new THREE.PlaneGeometry(w, height / segs + 0.12), mat);
    blade.position.y = (i + 0.5) * (height / segs);
    blade.position.x = Math.sin(i * 0.9) * 0.08;
    grp.add(blade);
    blades.push(blade);
  }
  return { grp, blades };
}

function buildGiantClam() {
  const grp = new THREE.Group();
  const shellMat = makeMat(0xefe6d8, { roughness: 0.72 });
  const mantleMat = makeEmissiveMat(0x5a4bd6, 0x35c9eb, 0.42, 0.48);
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8f0,
    emissive: 0xdff8ff,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.12,
    clearcoat: 1.0,
  });

  const lower = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), shellMat);
  lower.scale.set(1.28, 0.55, 0.95);
  lower.position.y = 0.24;
  grp.add(lower);

  const upperPivot = new THREE.Group();
  upperPivot.position.set(0, 0.24, -0.36);
  const upper = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), shellMat);
  upper.scale.set(1.28, 0.55, 0.95);
  upper.position.set(0, 0, 0.36);
  upperPivot.add(upper);
  upperPivot.rotation.x = -0.62;
  grp.add(upperPivot);

  const mantle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 20), mantleMat);
  mantle.rotation.x = Math.PI / 2;
  mantle.scale.set(1.25, 0.85, 1);
  mantle.position.y = 0.24;
  grp.add(mantle);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), pearlMat);
  pearl.position.set(0, 0.28, 0.04);
  grp.add(pearl);

  return { grp, upperPivot };
}

function buildTropicalFish(style = 'clown') {
  const fish = new THREE.Group();
  const isClown = style === 'clown';
  const isYellow = style === 'yellow';
  const bodyHex = isClown ? 0xff7033 : isYellow ? 0xffdb3d : 0x2278e8;
  const accentHex = isClown ? 0xffffff : isYellow ? 0xfff5b8 : 0xffd23f;

  const bodyMat = makeMat(bodyHex, { roughness: 0.32 });
  const accentMat = makeMat(accentHex, { roughness: 0.36 });
  const eyeMat = makeMat(0x161a22, { roughness: 0.2 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), bodyMat);
  body.scale.set(1.35, 0.88, 0.52);
  fish.add(body);

  if (isClown) {
    for (const sx of [-0.06, 0.08]) {
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.055, 12), accentMat);
      stripe.rotation.z = Math.PI / 2;
      stripe.scale.set(0.95, 1, 0.56);
      stripe.position.x = sx;
      fish.add(stripe);
    }
  } else {
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 6), accentMat);
    dorsal.position.set(-0.02, 0.16, 0);
    dorsal.rotation.z = 0.35;
    dorsal.scale.set(1, 1, 0.28);
    fish.add(dorsal);
  }

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.22, 0, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.20, 4), accentMat);
  tail.rotation.z = -Math.PI / 2;
  tail.scale.set(1, 1, 0.26);
  tail.position.x = -0.07;
  tailPivot.add(tail);
  fish.add(tailPivot);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
    eye.position.set(0.14, 0.04, side * 0.075);
    fish.add(eye);
  }

  return { fish, tailPivot };
}

function buildMantaRay() {
  const manta = new THREE.Group();
  const topMat = makeMat(0x1b4f78, { roughness: 0.42 });
  const bellyMat = makeMat(0xd6f4f8, { roughness: 0.52 });

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), topMat);
  core.scale.set(1.15, 0.24, 1.45);
  manta.add(core);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 10), bellyMat);
  belly.scale.set(1.05, 0.18, 1.32);
  belly.position.y = -0.05;
  manta.add(belly);

  const wings = [];
  for (const side of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.45, 0, 0.05);
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.72);
    wingShape.quadraticCurveTo(side * 1.1, 0.42, side * 1.65, -0.05);
    wingShape.quadraticCurveTo(side * 0.9, -0.45, 0, -0.78);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.08, bevelEnabled: false });
    wingGeo.rotateX(Math.PI / 2);
    const wing = new THREE.Mesh(wingGeo, topMat);
    wingPivot.add(wing);
    manta.add(wingPivot);
    wings.push({ pivot: wingPivot, side });
  }

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 1.85, 8), topMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.set(0, -0.02, -1.75);
  manta.add(tail);

  return { manta, wings };
}

function buildSeaTurtle() {
  const turtle = new THREE.Group();
  const shellMat = makeMat(0x2e7a5a, { roughness: 0.58 });
  const skinMat = makeMat(0x62ab7e, { roughness: 0.68 });

  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), shellMat);
  shell.scale.set(0.95, 0.44, 1.24);
  turtle.add(shell);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 8, 22), makeMat(0xc4b078, { roughness: 0.72 }));
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.96, 1.22, 1);
  rim.position.y = -0.04;
  turtle.add(rim);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skinMat);
  head.scale.set(0.92, 0.84, 1.18);
  head.position.set(0, 0.02, 0.62);
  turtle.add(head);

  const flippers = [];
  for (const side of [-1, 1]) {
    const flPivot = new THREE.Group();
    flPivot.position.set(side * 0.38, -0.02, 0.25);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skinMat);
    fl.scale.set(1.55, 0.22, 0.58);
    fl.position.set(side * 0.26, 0, 0.02);
    flPivot.add(fl);
    turtle.add(flPivot);
    flippers.push({ pivot: flPivot, side });

    const backFl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), skinMat);
    backFl.scale.set(1.15, 0.22, 0.62);
    backFl.position.set(side * 0.28, -0.05, -0.46);
    backFl.rotation.y = side * 0.5;
    turtle.add(backFl);
  }

  return { turtle, flippers };
}

export function buildMaldivesSubmarineWorld() {
  const root = new THREE.Group();

  // 1. Luminous Deep-Turquoise Underwater Dome + Rippling Sunlit Sea Surface Overhead
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(62, 28, 18),
    new THREE.MeshBasicMaterial({ map: getUnderwaterDomeTexture(), side: THREE.BackSide, fog: false })
  );
  root.add(dome);

  const surfaceMat = new THREE.MeshBasicMaterial({
    map: getOceanSurfaceTexture(),
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const oceanSurface = new THREE.Mesh(new THREE.CircleGeometry(28, 36), surfaceMat);
  oceanSurface.rotation.x = Math.PI / 2;
  oceanSurface.position.set(0, 14.5, -6);
  root.add(oceanSurface);

  // 2. Animated Volumetric Underwater Sunbeams (God-Rays)
  const sunbeams = [];
  const beamPositions = [
    [-6.5, 6.2, -9.5, 1.8, 0.18],
    [-2.2, 6.8, -11.5, 2.2, 0.20],
    [1.8, 6.6, -8.5, 1.9, 0.18],
    [5.8, 6.2, -10.5, 2.1, 0.16],
    [-8.8, 5.8, -5.5, 1.5, 0.14],
    [8.2, 5.8, -5.0, 1.6, 0.14],
  ];
  for (const [bx, by, bz, rad, baseOp] of beamPositions) {
    const bMat = new THREE.MeshBasicMaterial({
      color: 0x9ef7ff,
      transparent: true,
      opacity: baseOp,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.38, rad * 1.25, 16, 12, 1, true), bMat);
    cone.position.set(bx, by, bz);
    cone.rotation.z = -0.18;
    cone.rotation.x = 0.08;
    root.add(cone);
    sunbeams.push({ mesh: cone, mat: bMat, baseOp, phase: bx * 0.4 });
  }

  // 3. Sunlit Caustic Coral Seabed Floor (animated shimmering light caustics!)
  const seabedTex = getCausticSeabedTexture().clone();
  seabedTex.needsUpdate = true;
  seabedTex.wrapS = THREE.RepeatWrapping;
  seabedTex.wrapT = THREE.RepeatWrapping;
  seabedTex.repeat.set(7, 7);
  const seabed = new THREE.Mesh(
    new THREE.CircleGeometry(56, 48),
    makeMat(0xffffff, { map: seabedTex, roughness: 0.88, metalness: 0.02 })
  );
  seabed.rotation.x = -Math.PI / 2;
  seabed.position.y = -0.02;
  seabed.receiveShadow = true;
  root.add(seabed);

  // Smooth sandy coral clearing directly beneath cat, wooden fish & alms bowl
  const clearing = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.45, 0.04, 40),
    makeMat(0xffffff, { map: getReefMatTexture(), roughness: 0.86 })
  );
  clearing.position.set(0, 0.005, 0.25);
  clearing.receiveShadow = true;
  root.add(clearing);

  // 4. Sculpted Coral Reef Rock Amphitheater + Multi-Species Vibrant Corals
  const rockMat = makeMat(0x28677d, { roughness: 0.90 });
  const rockLightMat = makeMat(0x3a8294, { roughness: 0.86 });
  const reefMounds = [
    [-4.6, 0.55, -2.4, 2.3, 1.15, 1.8],
    [4.8, 0.65, -2.6, 2.5, 1.28, 1.9],
    [-1.4, 0.45, -6.2, 2.8, 1.05, 2.0],
    [2.6, 0.55, -6.6, 2.6, 1.22, 1.9],
    [-7.2, 1.1, -6.4, 3.2, 2.1, 2.4],
    [7.8, 1.2, -6.8, 3.4, 2.2, 2.5],
  ];
  for (let i = 0; i < reefMounds.length; i++) {
    const [rx, ry, rz, sx, sy, sz] = reefMounds[i];
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), i % 2 === 0 ? rockMat : rockLightMat);
    mound.scale.set(sx, sy, sz);
    mound.position.set(rx, ry * 0.35, rz);
    mound.rotation.y = i * 0.9;
    mound.receiveShadow = true;
    root.add(mound);
  }

  // Dramatic natural coral rock arch in the mid-background framing the sunlit blue deep
  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.68, 10, 26, Math.PI), rockMat);
  arch.position.set(-0.4, -0.35, -11.8);
  arch.rotation.y = 0.14;
  root.add(arch);

  // Branching staghorn, brain & table corals clustered vibrantly around the reef
  const staghornSpecs = [
    [-3.7, 0.52, -2.1, 0xff6f7d, 1.18],
    [3.85, 0.60, -2.2, 0xff9a4d, 1.22],
    [-1.8, 0.48, -5.5, 0xffd15c, 1.15],
    [2.2, 0.58, -5.8, 0xf26bc9, 1.25],
    [-5.4, 0.85, -4.8, 0xff7b6b, 1.45],
    [5.6, 0.92, -5.0, 0x56e0c2, 1.38],
  ];
  for (const [cx, cy, cz, col, sc] of staghornSpecs) {
    const c = buildBranchingCoral(col, sc);
    c.position.set(cx, cy, cz);
    c.rotation.y = cx * 0.7;
    root.add(c);
  }

  const brainSpecs = [
    [-2.85, 0.0, -1.65, 0x5ad4b8, 0.52],
    [3.05, 0.0, -1.5, 0xb88cf5, 0.56],
    [0.5, 0.0, -5.1, 0xf59f76, 0.66],
    [-4.1, 0.0, 0.8, 0x62d9e8, 0.46],
  ];
  for (const [bx, by, bz, col, r] of brainSpecs) {
    const b = buildBrainCoral(col, r);
    b.position.set(bx, by, bz);
    root.add(b);
  }

  const tableSpecs = [
    [-4.4, 0.42, -3.5, 0xff80a8, 1.15],
    [4.6, 0.48, -3.6, 0x4dd6c4, 1.2],
    [0.2, 0.35, -7.2, 0xffb36b, 1.35],
  ];
  for (const [tx, ty, tz, col, sc] of tableSpecs) {
    const tc = buildTableCoral(col, sc);
    tc.position.set(tx, ty, tz);
    root.add(tc);
  }

  // Swaying glowing sea anemones & tall kelp ribbons
  const anemones = [];
  const anemoneSpecs = [
    [-2.4, 0.0, 1.4, 0xff77a9, 0xffcce0, 0.92],
    [2.65, 0.0, 1.25, 0x9b7dff, 0xd9ccff, 0.98],
    [-3.1, 0.25, -3.1, 0xff9f59, 0xffe4b8, 1.05],
  ];
  for (const [ax, ay, az, col, tip, sc] of anemoneSpecs) {
    const an = buildSeaAnemone(col, tip, sc);
    an.grp.position.set(ax, ay, az);
    root.add(an.grp);
    anemones.push(an);
  }

  const kelps = [];
  const kelpSpecs = [
    [-5.2, 0, -1.2, 3.6, 0x20a482],
    [-4.8, 0, -1.6, 2.9, 0x32bf8f],
    [5.1, 0, -1.0, 3.8, 0x20a482],
    [5.5, 0, -1.7, 3.1, 0x38c796],
    [-3.2, 0, -6.2, 4.2, 0x1b8f7a],
    [3.4, 0, -6.5, 4.4, 0x1b8f7a],
  ];
  for (const [kx, ky, kz, kh, col] of kelpSpecs) {
    const k = buildKelpRibbon(kh, col);
    k.grp.position.set(kx, ky, kz);
    root.add(k.grp);
    kelps.push({ ...k, phase: kx * 0.6 + kz * 0.3 });
  }

  // Giant glowing-pearl clam resting near front-right coral edge
  const clam = buildGiantClam();
  clam.grp.position.set(2.35, -0.02, -0.85);
  clam.grp.rotation.y = -0.58;
  root.add(clam.grp);

  // 5. Lively Swimming Tropical Fish Schools + Gliding Manta Ray + Sea Turtle
  const swimmers = [];
  const styles = ['clown', 'yellow', 'blue'];
  for (let i = 0; i < 14; i++) {
    const { fish, tailPivot } = buildTropicalFish(styles[i % styles.length]);
    const scale = 0.72 + (i % 4) * 0.14;
    fish.scale.setScalar(scale);
    root.add(fish);
    swimmers.push({
      fish,
      tailPivot,
      radiusX: 3.4 + (i % 5) * 1.15,
      radiusZ: 2.6 + (i % 4) * 1.1,
      centerZ: -3.2 - (i % 3) * 1.4,
      baseY: 1.25 + (i % 5) * 0.68,
      speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.07),
      phase: (i / 14) * Math.PI * 2,
    });
  }

  const manta = buildMantaRay();
  manta.manta.scale.setScalar(1.08);
  root.add(manta.manta);

  const turtle = buildSeaTurtle();
  turtle.turtle.scale.setScalar(1.05);
  root.add(turtle.turtle);

  // 6. Rising Reef Air Bubble Streams & Bioluminescent Plankton Motes
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6ffff,
    emissive: 0x8cf4ff,
    emissiveIntensity: 0.32,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.56,
  });
  const bubbleGeo = new THREE.SphereGeometry(1, 10, 8);
  const bubbles = [];
  const ventPositions = [
    [-3.1, -1.8],
    [3.3, -1.6],
    [-0.8, -5.2],
    [2.1, -0.8],
  ];
  for (let i = 0; i < 32; i++) {
    const [vx, vz] = ventPositions[i % ventPositions.length];
    const b = new THREE.Mesh(bubbleGeo, bubbleMat);
    const r = 0.045 + (i % 5) * 0.022;
    b.scale.setScalar(r);
    root.add(b);
    bubbles.push({
      mesh: b,
      baseX: vx + ((i % 3) - 1) * 0.28,
      baseZ: vz + (((i * 7) % 3) - 1) * 0.25,
      speed: 0.72 + (i % 4) * 0.22,
      maxY: 7.5 + (i % 3) * 1.4,
      phase: i * 0.85,
    });
  }

  const plankton = addFloatingMotes(root, { count: 38, color: 0x9cfcff, spreadX: 9.0, minY: 0.4, maxY: 6.2, zCenter: -3.2, zSpread: 8, size: 0.042 });

  return {
    root,
    update(elapsed) {
      // Drifting underwater sunlight caustics across the seafloor
      seabedTex.offset.x = Math.sin(elapsed * 0.14) * 0.18 + elapsed * 0.018;
      seabedTex.offset.y = Math.cos(elapsed * 0.11) * 0.14 + elapsed * 0.012;

      // Gently pulsing sunbeams & surface shimmer
      surfaceMat.opacity = 0.68 + Math.sin(elapsed * 0.7) * 0.10;
      for (const b of sunbeams) {
        b.mat.opacity = b.baseOp * (0.72 + 0.28 * Math.sin(elapsed * 0.65 + b.phase));
        b.mesh.rotation.z = -0.18 + Math.sin(elapsed * 0.35 + b.phase) * 0.035;
      }

      // Swaying sea anemones & kelp ribbons
      for (const an of anemones) {
        for (const t of an.tentacles) {
          t.mesh.rotation.x = t.baseRx + Math.sin(elapsed * 1.8 + t.phase) * 0.14;
          t.mesh.rotation.z = t.baseRz + Math.cos(elapsed * 1.5 + t.phase) * 0.14;
        }
      }
      for (const k of kelps) {
        k.blades.forEach((blade, idx) => {
          blade.rotation.z = Math.sin(elapsed * 1.35 + k.phase + idx * 0.45) * 0.16;
          blade.position.x = Math.sin(elapsed * 1.1 + k.phase + idx * 0.5) * 0.08 * (idx + 1) * 0.28;
        });
      }

      // Giant clam gently breathing open & closed
      clam.upperPivot.rotation.x = -0.58 - Math.sin(elapsed * 0.65) * 0.10;

      // Swimming tropical fish schools
      for (const s of swimmers) {
        const ang = elapsed * s.speed + s.phase;
        const nextAng = ang + (s.speed > 0 ? 0.06 : -0.06);
        const x = Math.cos(ang) * s.radiusX;
        const z = s.centerZ + Math.sin(ang) * s.radiusZ;
        const nx = Math.cos(nextAng) * s.radiusX;
        const nz = s.centerZ + Math.sin(nextAng) * s.radiusZ;
        s.fish.position.set(x, s.baseY + Math.sin(elapsed * 1.6 + s.phase) * 0.22, z);
        s.fish.rotation.y = Math.atan2(-(nz - z), nx - x);
        s.tailPivot.rotation.y = Math.sin(elapsed * 9.5 + s.phase) * 0.34;
      }

      // Graceful gliding manta ray high through the sunbeams
      const mAng = elapsed * 0.14 + 0.8;
      const mx = Math.cos(mAng) * 7.8;
      const mz = -7.6 + Math.sin(mAng) * 3.8;
      const mnx = Math.cos(mAng + 0.05) * 7.8;
      const mnz = -7.6 + Math.sin(mAng + 0.05) * 3.8;
      manta.manta.position.set(mx, 5.2 + Math.sin(elapsed * 0.6) * 0.45, mz);
      manta.manta.rotation.y = Math.atan2(mnx - mx, mnz - mz);
      for (const w of manta.wings) {
        w.pivot.rotation.z = w.side * Math.sin(elapsed * 1.65) * 0.24;
      }

      // Relaxed swimming sea turtle gliding across mid-reef
      const tAng = -elapsed * 0.16 + 2.2;
      const tx = Math.cos(tAng) * 6.2;
      const tz = -5.6 + Math.sin(tAng) * 2.8;
      const tnx = Math.cos(tAng - 0.05) * 6.2;
      const tnz = -5.6 + Math.sin(tAng - 0.05) * 2.8;
      turtle.turtle.position.set(tx, 2.95 + Math.sin(elapsed * 0.9 + 1.2) * 0.3, tz);
      turtle.turtle.rotation.y = Math.atan2(tnx - tx, tnz - tz);
      for (const fl of turtle.flippers) {
        fl.pivot.rotation.z = fl.side * Math.sin(elapsed * 2.2) * 0.38;
        fl.pivot.rotation.y = fl.side * Math.cos(elapsed * 2.2) * 0.22;
      }

      // Rising shimmer reef bubbles
      for (const b of bubbles) {
        const y = ((elapsed * b.speed + b.phase) % b.maxY) + 0.2;
        b.mesh.position.set(
          b.baseX + Math.sin(elapsed * 2.4 + b.phase) * 0.16,
          y,
          b.baseZ + Math.cos(elapsed * 2.0 + b.phase) * 0.14
        );
      }

      for (const m of plankton) {
        const d = m.userData;
        m.position.y = d.by + Math.sin(elapsed * d.speed + d.phase) * 0.34;
        m.position.x = d.bx + Math.cos(elapsed * d.speed * 0.65 + d.phase) * 0.26;
        m.rotation.y = elapsed * d.speed;
      }
    },
  };
}
