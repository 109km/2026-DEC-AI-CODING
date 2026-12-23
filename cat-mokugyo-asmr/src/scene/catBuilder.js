import * as THREE from 'three';
import { disposeObject3D } from './disposeUtils.js';
import { buildCozyHatMesh } from './catHatMesh.js';
import { buildCatScubaGear } from './catScubaGear.js';
import {
  COZY_CAT_SPECS,
  computeSmoothSeamFreeNormals,
  createCoatTextures,
  createFlushPawGeometry,
  createFlushPawPadTexture,
  getFlockBumpTexture,
  makePlushMat,
} from './catCoatTextures.js';

function buildSculptedCozyHeadGeometry(shape) {
  const segU = 36;
  const segV = 24;
  const positions = [];
  const uvs = [];

  const sample = (u, v) => {
    const theta = (u - 0.5) * Math.PI * 2;
    const phi = Math.PI * (1 - v);
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    const cheekFullness = 1.0 + shape.cheekBulge * Math.exp(-Math.pow((v - shape.cheekV) / 0.23, 2));
    const crownFactor = 1.0 - shape.crownTaper * Math.pow(Math.max(0, cosP), 1.7);
    const chinFactor = 1.0 - (shape.chinTaper || 0) * Math.pow(Math.max(0, -cosP), 1.5);
    const rx = shape.rx * cheekFullness * crownFactor * chinFactor;
    const ry = cosP < 0 ? shape.ryBot : shape.ryTop;
    const muzzleSoft = 1.0 + (shape.muzzleSoft ?? 0.055) * Math.max(0, cosT) * Math.exp(-Math.pow((v - 0.36) / 0.26, 2));
    const rz = shape.rz * muzzleSoft * chinFactor;

    return new THREE.Vector3(sinP * sinT * rx, cosP * ry, sinP * cosT * rz);
  };

  for (let iv = 0; iv < segV; iv++) {
    const v0 = iv / segV;
    const v1 = (iv + 1) / segV;
    for (let iu = 0; iu < segU; iu++) {
      const u0 = iu / segU;
      const u1 = (iu + 1) / segU;
      const p00 = sample(u0, v0);
      const p10 = sample(u1, v0);
      const p11 = sample(u1, v1);
      const p01 = sample(u0, v1);

      if (iv === 0) {
        positions.push(p00.x, p00.y, p00.z, p11.x, p11.y, p11.z, p01.x, p01.y, p01.z);
        uvs.push((u0 + u1) * 0.5, v0, u1, v1, u0, v1);
      } else if (iv === segV - 1) {
        positions.push(p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p01.x, p01.y, p01.z);
        uvs.push(u0, v0, u1, v0, (u0 + u1) * 0.5, v1);
      } else {
        positions.push(p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p11.x, p11.y, p11.z);
        uvs.push(u0, v0, u1, v0, u1, v1);
        positions.push(p00.x, p00.y, p00.z, p11.x, p11.y, p11.z, p01.x, p01.y, p01.z);
        uvs.push(u0, v0, u1, v1, u0, v1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  computeSmoothSeamFreeNormals(geo);
  return geo;
}

function createCozyGlossyEye(x, side, zPos = 0.505, irisColor = null) {
  const grp = new THREE.Group();
  grp.position.set(x, 0.025, zPos);
  grp.rotation.y = side * 0.15;

  if (irisColor !== null) {
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.108, 22, 18),
      new THREE.MeshPhysicalMaterial({ color: irisColor, roughness: 0.08, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.04 })
    );
    iris.scale.set(0.94, 1.14, 0.54);
    grp.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: 0x161010, roughness: 0.05, clearcoat: 1.0 })
    );
    pupil.scale.set(0.90, 1.10, 0.52);
    pupil.position.set(0, 0.004, 0.022);
    grp.add(pupil);
  } else {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.106, 22, 18),
      new THREE.MeshPhysicalMaterial({ color: 0x1a1310, roughness: 0.06, metalness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.04 })
    );
    eye.scale.set(0.92, 1.12, 0.56);
    grp.add(eye);
  }

  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), shineMat);
  shine1.scale.set(1.0, 1.04, 0.55);
  shine1.position.set(0.032, 0.038, 0.058);
  grp.add(shine1);

  const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), shineMat);
  shine2.position.set(-0.028, -0.042, 0.056);
  grp.add(shine2);

  return grp;
}

function createPlushCozyEar(outerMat, innerMat, side, cfg, tuftMat = null) {
  const earPivot = new THREE.Group();
  earPivot.position.set(side * cfg.posX, cfg.posY, cfg.posZ ?? 0.01);
  earPivot.rotation.set(0.08, side * 0.14, -side * cfg.tiltZ);
  earPivot.userData.baseTiltZ = -side * cfg.tiltZ;

  const hs = (cfg.height ?? 0.465) / 0.465;
  const ws = (cfg.width ?? 0.23) / 0.23;

  const pts = cfg.lynxTuft
    ? [
        new THREE.Vector2(0.0, -0.20),
        new THREE.Vector2(0.18 * ws, -0.16),
        new THREE.Vector2(0.232 * ws, -0.05),
        new THREE.Vector2(0.236 * ws, 0.05 * hs),
        new THREE.Vector2(0.188 * ws, 0.20 * hs),
        new THREE.Vector2(0.118 * ws, 0.34 * hs),
        new THREE.Vector2(0.052 * ws, 0.43 * hs),
        new THREE.Vector2(0.024 * ws, 0.485 * hs),
        new THREE.Vector2(0.0, 0.525 * hs),
      ]
    : cfg.softCatTip
    ? [
        new THREE.Vector2(0.0, -0.20),
        new THREE.Vector2(0.18 * ws, -0.16),
        new THREE.Vector2(0.228 * ws, -0.06),
        new THREE.Vector2(0.232 * ws, 0.04 * hs),
        new THREE.Vector2(0.188 * ws, 0.20 * hs),
        new THREE.Vector2(0.125 * ws, 0.34 * hs),
        new THREE.Vector2(0.062 * ws, 0.43 * hs),
        new THREE.Vector2(0.0, 0.465 * hs),
      ]
    : [
        new THREE.Vector2(0.0, -0.20),
        new THREE.Vector2(0.175 * ws, -0.16),
        new THREE.Vector2(0.225 * ws, -0.06),
        new THREE.Vector2(0.23 * ws, 0.04 * hs),
        new THREE.Vector2(0.182 * ws, 0.19 * hs),
        new THREE.Vector2(0.112 * ws, 0.34 * hs),
        new THREE.Vector2(0.044 * ws, 0.44 * hs),
        new THREE.Vector2(0.0, 0.465 * hs),
      ];

  const outer = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), outerMat);
  outer.scale.set(1.02, 1.0, 0.62);
  outer.castShadow = true;
  earPivot.add(outer);

  const innerPts = cfg.softCatTip
    ? [
        new THREE.Vector2(0.0, -0.02),
        new THREE.Vector2(0.125 * ws, -0.02),
        new THREE.Vector2(0.15 * ws, 0.06 * hs),
        new THREE.Vector2(0.108 * ws, 0.21 * hs),
        new THREE.Vector2(0.054 * ws, 0.33 * hs),
        new THREE.Vector2(0.0, 0.358 * hs),
      ]
    : [
        new THREE.Vector2(0.0, -0.02),
        new THREE.Vector2(0.125 * ws, -0.02),
        new THREE.Vector2(0.148 * ws, 0.06 * hs),
        new THREE.Vector2(0.102 * ws, 0.21 * hs),
        new THREE.Vector2(0.042 * ws, 0.33 * hs),
        new THREE.Vector2(0.0, 0.355 * hs),
      ];
  const inner = new THREE.Mesh(new THREE.LatheGeometry(innerPts, 18), innerMat);
  inner.scale.set(1.0, 1.0, 0.36);
  inner.position.set(0, 0.02, 0.088 * ws);
  earPivot.add(inner);

  return earPivot;
}

function buildPlushLionManeGeometry(shape) {
  const segU = 72;
  const segV = 18;
  const petals = 12;
  const positions = [];
  const uvs = [];

  const ringRx = shape.rx * 0.96;
  const ringRyTop = shape.ryTop * 0.72;
  const ringRyBot = shape.ryBot * 0.90;

  const sample = (u, v) => {
    const theta = u * Math.PI * 2;
    const phi = v * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const topF = Math.max(0, cosT);
    const botF = Math.max(0, -cosT);
    const sideF = Math.abs(sinT);
    const cheekJawF = THREE.MathUtils.clamp(1.0 - Math.pow(topF, 1.35) * 0.88, 0.12, 1.0);

    const cx = sinT * ringRx * (0.94 + cheekJawF * 0.10);
    const cy = cosT >= 0 ? cosT * ringRyTop : cosT * ringRyBot;
    const cz = -0.02 - topF * 0.24 + botF * 0.25 + sideF * 0.03;

    const scallop = 0.5 + 0.5 * Math.cos(theta * petals);
    const baseThick = 0.075 + cheekJawF * 0.105 + botF * 0.038 + sideF * 0.032;
    const cosP = Math.cos(phi);
    const sinP = Math.sin(phi);

    const outwardWave = cosP > 0 ? 1.0 + (0.40 * cheekJawF) * Math.pow(scallop, 0.76) * cosP : 0.84;
    const rOut = baseThick * outwardWave * 1.15;
    const rZ = baseThick * (0.82 + 0.14 * scallop);

    return new THREE.Vector3(cx + sinT * (rOut * cosP), cy + cosT * (rOut * cosP), cz - rZ * sinP);
  };

  for (let iu = 0; iu < segU; iu++) {
    const u0 = iu / segU;
    const u1 = (iu + 1) / segU;
    for (let iv = 0; iv < segV; iv++) {
      const v0 = iv / segV;
      const v1 = (iv + 1) / segV;
      const p00 = sample(u0, v0);
      const p10 = sample(u1, v0);
      const p11 = sample(u1, v1);
      const p01 = sample(u0, v1);
      positions.push(
        p00.x, p00.y, p00.z, p10.x, p10.y, p10.z, p11.x, p11.y, p11.z,
        p00.x, p00.y, p00.z, p11.x, p11.y, p11.z, p01.x, p01.y, p01.z
      );
      uvs.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  computeSmoothSeamFreeNormals(geo);
  return geo;
}

// ==================== UPGRADED WEARABLE HATS & GEAR (ADAPTED TO EACH HEAD SHAPE) ====================


// ==================== GAME CAT RIG BUILDER ====================

function makeTailSegmentMesh(curvePts, r0, r1, mat) {
  const segCurve = new THREE.CatmullRomCurve3(curvePts);
  const lenSegs = 12;
  const radSegs = 14;
  const frames = segCurve.computeFrenetFrames(lenSegs, false);
  const pos = [];
  const uvs = [];
  const rings = [];

  for (let i = 0; i <= lenSegs; i++) {
    const t = i / lenSegs;
    const c = segCurve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = THREE.MathUtils.lerp(r0, r1, t);
    const ring = [];
    for (let j = 0; j < radSegs; j++) {
      const a = (j / radSegs) * Math.PI * 2;
      ring.push(c.clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r));
    }
    rings.push({ pts: ring, t });
  }
  for (let i = 0; i < lenSegs; i++) {
    const aR = rings[i];
    const bR = rings[i + 1];
    for (let j = 0; j < radSegs; j++) {
      const jn = (j + 1) % radSegs;
      const a = aR.pts[j];
      const b = aR.pts[jn];
      const c = bR.pts[jn];
      const d = bR.pts[j];
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
      uvs.push(aR.t, j / radSegs, aR.t, (j + 1) / radSegs, bR.t, (j + 1) / radSegs, aR.t, j / radSegs, bR.t, (j + 1) / radSegs, bR.t, j / radSegs);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  computeSmoothSeamFreeNormals(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function createCatRig(catConfig, hatId = 'none') {
  const catId = catConfig?.id || 'mikan';
  const spec = COZY_CAT_SPECS[catId] || COZY_CAT_SPECS.mikan;
  const col = spec.colors;
  const shape = spec.headShape;

  const sizeScale = spec.sizeScale ?? 1.0;
  const root = new THREE.Group();
  root.scale.setScalar(1.12 * sizeScale);

  const flockBump = getFlockBumpTexture();
  const { headTex, bodyTex, earTex, maneTex, bellyTex, tailBaseTex, tailTipTex, tailJointCol, tailTipCapCol } = createCoatTextures(catId);
  const pawPadTex = createFlushPawPadTexture(col.pawHex, col.padHex, col.padShadeHex);

  const furRough = col.metallic ? 0.40 : 0.78;
  const furMetal = col.metallic ? 0.30 : 0.02;

  const headFurMat = makePlushMat(0xffffff, { map: headTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const bodyFurMat = makePlushMat(0xffffff, { map: bodyTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const earFurMat = makePlushMat(0xffffff, { map: earTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const maneMat = maneTex
    ? makePlushMat(0xffffff, { map: maneTex, bumpMap: flockBump, bumpScale: 0.009, roughness: 0.84, metalness: 0.01 })
    : null;
  const tailBaseMat = makePlushMat(0xffffff, { map: tailBaseTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const tailFurMat = makePlushMat(0xffffff, { map: tailTipTex, bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const tailJointMat = makePlushMat(tailJointCol, { bumpMap: flockBump, bumpScale: 0.007, roughness: furRough, metalness: furMetal });
  const creamMat = makePlushMat(col.cream, { bumpMap: flockBump, bumpScale: 0.005, roughness: col.metallic ? 0.56 : 0.82, metalness: col.metallic ? 0.12 : 0.02 });
  const bellyMat = bellyTex
    ? makePlushMat(0xffffff, { map: bellyTex, bumpMap: flockBump, bumpScale: 0.005, roughness: 0.82, metalness: 0.02 })
    : creamMat;
  const muzzlePawMat = col.muzzlePaw
    ? makePlushMat(col.muzzlePaw, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80, metalness: 0.02 })
    : creamMat;
  const mittMat = col.mitt
    ? makePlushMat(col.mitt, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80, metalness: 0.02 })
    : muzzlePawMat;
  const tailTipCapMat = makePlushMat(tailTipCapCol, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80 });
  const pawMat = makePlushMat(0xffffff, { map: pawPadTex, bumpMap: flockBump, bumpScale: 0.005, roughness: 0.80 });
  const earInnerMat = makePlushMat(col.earInner, { roughness: 0.82 });
  const noseMat = makePlushMat(col.nose, { roughness: 0.34 });
  const blushMat = makePlushMat(col.blush, { roughness: 0.84, transparent: true, opacity: 0.56 });
  const collarMat = makePlushMat(col.collar, { roughness: 0.52 });
  const goldMat = makePlushMat(col.bell, { roughness: 0.24, metalness: 0.74 });
  const darkInkMat = makePlushMat(0x4a2a1c, { roughness: 0.5 });

  // 1. Cozy Vermilion-Gold Temple Zabuton Cushion (sized cleanly clear of the wooden fish even for large Ragdoll Yuki!)
  const cushionMat = makePlushMat(0xd64a3a, { roughness: 0.86 });
  const cushionTrimMat = makePlushMat(0xf4cc62, { roughness: 0.42, metalness: 0.32 });
  const cushionR = Math.min(0.64, 0.64 / Math.max(1.0, sizeScale));
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(cushionR, cushionR + 0.055, 0.14, 36), cushionMat);
  cushion.position.y = 0.07;
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  root.add(cushion);

  const cushionTopRim = new THREE.Mesh(new THREE.TorusGeometry(cushionR, 0.036, 12, 40), cushionTrimMat);
  cushionTopRim.rotation.x = Math.PI / 2;
  cushionTopRim.position.y = 0.135;
  root.add(cushionTopRim);

  // Corner gold temple tassels on the zabuton cushion
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), cushionTrimMat);
    tassel.position.set(Math.cos(a) * (cushionR + 0.045), 0.055, Math.sin(a) * (cushionR + 0.045));
    root.add(tassel);
  }

  // 2. Unified Pocket Chibi Plush Seated Body Pivot (standard body ratio across all cats; extra-plump potbelly for Maneki!)
  const isManeki = catId === 'maneki';
  const isPersian = catId === 'persian';
  const isMaineCoon = catId === 'mainecoon';
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.14, 0);
  root.add(bodyPivot);

  const bodyPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.26, 0.015),
    new THREE.Vector2(0.41, 0.08),
    new THREE.Vector2(0.49, 0.19),
    new THREE.Vector2(0.51, 0.33),
    new THREE.Vector2(0.485, 0.48),
    new THREE.Vector2(0.43, 0.62),
    new THREE.Vector2(0.36, 0.74),
    new THREE.Vector2(0.295, 0.84),
    new THREE.Vector2(0.24, 0.94),
    new THREE.Vector2(0.0, 0.96),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 34), bodyFurMat);
  torso.scale.set(isManeki ? 1.18 : 0.98, 1.0, isManeki ? 1.14 : 0.94);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.365, 26, 20), bellyMat);
  belly.scale.set(isManeki ? 1.08 : isMaineCoon ? 0.92 : 0.90, isManeki ? 0.84 : isMaineCoon ? 0.86 : 0.78, isManeki ? 0.64 : isMaineCoon ? 0.56 : 0.54);
  belly.position.set(0, isManeki ? 0.395 : isMaineCoon ? 0.445 : 0.405, isManeki ? 0.35 : 0.292);
  bodyPivot.add(belly);

  // 3. Seated Stubby Plush Legs with Flush Painted Pink Toe Beans facing forward!
  const legProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.158, 0.12),
    new THREE.Vector2(0.172, 0.24),
    new THREE.Vector2(0.175, 0.30),
    new THREE.Vector2(0.0, 0.33),
  ];
  const legGeo = new THREE.LatheGeometry(legProfile, 24);
  const footGeo = createFlushPawGeometry(0.172);

  const footPivots = [];
  [-1, 1].forEach((side) => {
    const fPivot = new THREE.Group();
    fPivot.position.set(side * (isManeki ? 0.265 : 0.23), 0.17, isManeki ? 0.14 : 0.08);
    // Seated forward orientation showing flat pink toe beans!
    const legGrp = new THREE.Group();
    legGrp.rotation.set(-1.42, 0, side * 0.24);

    const leg = new THREE.Mesh(legGeo, bodyFurMat);
    leg.position.set(0, -0.26, 0);
    leg.scale.set(1.0, 1.0, 1.04);
    leg.castShadow = true;
    legGrp.add(leg);

    const paw = new THREE.Mesh(footGeo, pawMat);
    paw.scale.set(0.96, 0.62, 1.24);
    paw.position.set(0, -0.253, 0.048);
    paw.castShadow = true;
    paw.receiveShadow = true;
    legGrp.add(paw);

    fPivot.add(legGrp);
    bodyPivot.add(fPivot);
    footPivots.push(fPivot);
  });

  // 4. Compact Plump Teardrop Arms with Rounded Domed Shoulders
  const armProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.105, 0.025),
    new THREE.Vector2(0.128, 0.12),
    new THREE.Vector2(0.132, 0.23),
    new THREE.Vector2(0.128, 0.31),
    new THREE.Vector2(0.116, 0.355),
    new THREE.Vector2(0.094, 0.395),
    new THREE.Vector2(0.062, 0.42),
    new THREE.Vector2(0.028, 0.432),
    new THREE.Vector2(0.0, 0.438),
  ];
  const armGeo = new THREE.LatheGeometry(armProfile, 22);
  const mittGeo = new THREE.SphereGeometry(0.125, 18, 14);

  // Left striking paw (-X) holding the sandalwood singing-bowl striker (钵槌)!
  const armX = isManeki ? 0.41 : 0.34;
  const armY = isManeki ? 0.665 : 0.655;
  const armZ = isManeki ? 0.05 : 0.035;
  const leftPawPivot = new THREE.Group();
  leftPawPivot.position.set(-armX, armY, armZ);
  const leftArmInner = new THREE.Group();
  leftArmInner.rotation.set(-1.32, 0, -0.20);
  const leftArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  leftArmMesh.position.set(0, -0.33, 0);
  leftArmMesh.castShadow = true;
  leftArmInner.add(leftArmMesh);
  const leftMitt = new THREE.Mesh(mittGeo, mittMat);
  leftMitt.scale.set(0.98, 0.92, 1.04);
  leftMitt.position.set(0, -0.345, 0.01);
  leftMitt.castShadow = true;
  leftArmInner.add(leftMitt);
  leftPawPivot.add(leftArmInner);

  // Normalize mallet length across cat sizes so giant cats (Maneki / Maine Coon) strike the exact same fish & bowl contact points!
  const malletReachScale = 1 / sizeScale;

  // Calibrated bowlMalletHoldAnchor inside leftPawPivot: aims cleanly at the Alms Bowl cat-side rim (-X)!
  const bowlMalletHoldAnchor = new THREE.Object3D();
  bowlMalletHoldAnchor.position.set(0.04, -0.10, 0.34);
  bowlMalletHoldAnchor.rotation.set(-0.22, 0.04, -0.04);
  leftPawPivot.add(bowlMalletHoldAnchor);
  const bowlStrikerTip = new THREE.Object3D();
  bowlStrikerTip.position.set(0, 0, 0.56 * malletReachScale);
  bowlMalletHoldAnchor.add(bowlStrikerTip);
  bodyPivot.add(leftPawPivot);

  // Resting anchor on the left side of the cushion when the cat naps
  const bowlMalletAsideAnchor = new THREE.Object3D();
  bowlMalletAsideAnchor.position.set(-0.46, 0.20, 0.30);
  bowlMalletAsideAnchor.rotation.set(0.14, 0.46, -0.06);
  root.add(bowlMalletAsideAnchor);

  // Sandalwood & Suede Singing-Bowl Striker (颂钵槌) — sized so suede tip lands cleanly on the bowl's upper rim!
  const bowlMalletGroup = new THREE.Group();
  bowlMalletGroup.scale.setScalar(malletReachScale);
  const darkSandalMat = makePlushMat(0x5e3422, { roughness: 0.42, metalness: 0.06 });
  const suedeTipMat = makePlushMat(0xdca86c, { roughness: 0.84 });
  const brassFerruleMat = makePlushMat(0xf0c75e, { roughness: 0.25, metalness: 0.72 });

  const bowlStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.60, 12), darkSandalMat);
  bowlStick.rotation.x = Math.PI / 2;
  bowlStick.position.z = 0.24;
  bowlStick.castShadow = true;
  bowlMalletGroup.add(bowlStick);

  const bowlTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.10, 8, 14), suedeTipMat);
  bowlTip.rotation.x = Math.PI / 2;
  bowlTip.position.z = 0.56;
  bowlTip.castShadow = true;
  bowlMalletGroup.add(bowlTip);

  const bowlFerrule = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 10, 20), brassFerruleMat);
  bowlFerrule.position.z = 0.48;
  bowlMalletGroup.add(bowlFerrule);
  root.add(bowlMalletGroup);

  // Right striking paw (+X) holding the wooden fish mallet!
  const rightPawPivot = new THREE.Group();
  rightPawPivot.position.set(armX, armY, armZ);
  const rightArmInner = new THREE.Group();
  rightArmInner.rotation.set(-1.38, 0, 0.20);
  const rightArmMesh = new THREE.Mesh(armGeo, bodyFurMat);
  rightArmMesh.position.set(0, -0.33, 0);
  rightArmMesh.castShadow = true;
  rightArmInner.add(rightArmMesh);
  const rightMitt = new THREE.Mesh(mittGeo, mittMat);
  rightMitt.scale.set(0.98, 0.92, 1.04);
  rightMitt.position.set(0, -0.345, 0.01);
  rightMitt.castShadow = true;
  rightArmInner.add(rightMitt);
  rightPawPivot.add(rightArmInner);

  // Calibrated malletHoldAnchor inside rightPawPivot: hovers outward over the Wooden Fish (+X), completely clear of the cat's face!
  const malletHoldAnchor = new THREE.Object3D();
  malletHoldAnchor.position.set(0.05, -0.10, 0.34);
  malletHoldAnchor.rotation.set(-0.08, 0.16, 0.04);
  rightPawPivot.add(malletHoldAnchor);
  const fishBeaterTip = new THREE.Object3D();
  fishBeaterTip.position.set(0, 0, 0.78 * malletReachScale);
  malletHoldAnchor.add(fishBeaterTip);
  bodyPivot.add(rightPawPivot);

  // Resting anchor on the right side of the cushion when the cat naps
  const malletAsideAnchor = new THREE.Object3D();
  malletAsideAnchor.position.set(0.46, 0.20, 0.30);
  malletAsideAnchor.rotation.set(0.14, -0.46, 0.06);
  root.add(malletAsideAnchor);

  // Plush Temple Mallet (木鱼槌) — matches Picture 1 & Cat Studio!
  const malletGroup = new THREE.Group();
  malletGroup.scale.setScalar(malletReachScale);
  const woodMat = makePlushMat(0xa65c2e, { roughness: 0.44, metalness: 0.05 });
  const beaterMat = makePlushMat(0xfff3e0, { roughness: 0.78 });
  const bandMat = makePlushMat(0xd64538, { roughness: 0.54 });

  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.84, 12), woodMat);
  stick.rotation.x = Math.PI / 2;
  stick.position.z = 0.34;
  stick.castShadow = true;
  malletGroup.add(stick);

  const beater = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), beaterMat);
  beater.scale.set(1.06, 0.96, 1.06);
  beater.position.z = 0.78;
  beater.castShadow = true;
  malletGroup.add(beater);

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.018, 10, 20), bandMat);
  band.position.z = 0.715;
  malletGroup.add(band);
  root.add(malletGroup);

  // 5. Classic Temple Collar + Gold Bell (or Chinese Jade Ping'an-kou Disc for Li Hua; full 360° circular snow-silver mane & no necklace for Maine Coon!)
  if (isMaineCoon) {
    const neckPts = [
      new THREE.Vector2(0.35, 0.56),
      new THREE.Vector2(0.365, 0.65),
      new THREE.Vector2(0.335, 0.74),
      new THREE.Vector2(0.285, 0.83),
      new THREE.Vector2(0.24, 0.90),
    ];
    const neckFill = new THREE.Mesh(new THREE.LatheGeometry(neckPts, 28), creamMat);
    neckFill.scale.set(0.98, 1.0, 0.96);
    neckFill.receiveShadow = true;
    bodyPivot.add(neckFill);
  } else {
    const collarY = 0.795;
    const collarR = isManeki ? 0.38 : 0.345;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(collarR, 0.048, 14, 34), collarMat);
    collar.rotation.x = Math.PI / 2 + 0.08;
    collar.position.set(0, collarY, 0.03);
    collar.castShadow = true;
    bodyPivot.add(collar);

    if (isPersian) {
      const pearlMat = new THREE.MeshPhysicalMaterial({
        color: 0xfffaf6,
        roughness: 0.12,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.072, 20, 16), pearlMat);
      pearl.position.set(0, collarY - 0.085, 0.40);
      pearl.castShadow = true;
      bodyPivot.add(pearl);
      for (const s of [-1, 1]) {
        const bowLoop = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 10), collarMat);
        bowLoop.scale.set(1.38, 0.72, 0.48);
        bowLoop.position.set(s * 0.082, collarY - 0.022, 0.398);
        bowLoop.rotation.z = s * 0.24;
        bodyPivot.add(bowLoop);
      }
      const goldCap = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), makePlushMat(0xf5d47a, { roughness: 0.24, metalness: 0.72 }));
      goldCap.position.set(0, collarY - 0.022, 0.41);
      bodyPivot.add(goldCap);
    } else {
      const bellR = isManeki ? 0.098 : 0.086;
      const bellZ = isManeki ? 0.42 : 0.385;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(bellR, 20, 16), goldMat);
      bell.position.set(0, 0.725, bellZ);
      bell.castShadow = true;
      bodyPivot.add(bell);
      const bellBelt = new THREE.Mesh(new THREE.TorusGeometry(bellR - 0.002, 0.012, 8, 22), goldMat);
      bellBelt.rotation.x = Math.PI / 2;
      bellBelt.position.set(0, 0.725, bellZ);
      bodyPivot.add(bellBelt);
      const bellSlot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), darkInkMat);
      bellSlot.position.set(0, 0.703, bellZ + bellR - 0.01);
      bodyPivot.add(bellSlot);
    }
  }

  // 6. 3-Bone Articulated Plush Tail curving cleanly behind torso (lush plume for Maine Coon & Persian!)
  const isPlumeTail = isMaineCoon || isPersian;
  const tR0 = isPlumeTail ? 0.112 : 0.092;
  const tR1 = isPlumeTail ? 0.140 : 0.098;
  const tR2 = isPlumeTail ? 0.162 : 0.105;
  const tR3 = isPlumeTail ? 0.150 : 0.110;
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.18, isManeki ? -0.52 : -0.43);
  tailPivot.add(makeTailSegmentMesh([new THREE.Vector3(0, 0, 0.04), new THREE.Vector3(0.025, 0.02, -0.11), new THREE.Vector3(0.05, 0.08, -0.24)], tR0, tR1, tailBaseMat));
  const joint1 = new THREE.Mesh(new THREE.SphereGeometry(tR1, 14, 12), tailJointMat);
  joint1.position.set(0.05, 0.08, -0.24);
  tailPivot.add(joint1);

  const tailMidPivot = new THREE.Group();
  tailMidPivot.position.set(0.05, 0.08, -0.24);
  tailMidPivot.add(makeTailSegmentMesh([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.035, 0.10, -0.10), new THREE.Vector3(0.06, 0.24, -0.14)], tR1, tR2, tailBaseMat));
  const joint2 = new THREE.Mesh(new THREE.SphereGeometry(tR2, 14, 12), tailJointMat);
  joint2.position.set(0.06, 0.24, -0.14);
  tailMidPivot.add(joint2);
  tailPivot.add(tailMidPivot);

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0.06, 0.24, -0.14);
  tailTipPivot.add(makeTailSegmentMesh([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.015, 0.13, -0.03), new THREE.Vector3(-0.015, 0.25, -0.01)], tR2, tR3, tailFurMat));
  const tailTipCap = new THREE.Mesh(new THREE.SphereGeometry(tR3 + 0.002, 16, 14), tailTipCapMat);
  tailTipCap.position.set(-0.015, 0.25, -0.01);
  tailTipPivot.add(tailTipCap);
  tailMidPivot.add(tailTipPivot);
  bodyPivot.add(tailPivot);

  // 7. Sculpted Unique Head per Cozy Cat
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.18 + (shape.ryBot - 0.48), 0.03);
  bodyPivot.add(headPivot);

  const headMesh = new THREE.Mesh(buildSculptedCozyHeadGeometry(shape), headFurMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  if (isMaineCoon && maneMat) {
    const lionMane = new THREE.Mesh(buildPlushLionManeGeometry(shape), maneMat);
    lionMane.castShadow = true;
    lionMane.receiveShadow = true;
    headPivot.add(lionMane);
  }

  const zOff = shape.rz - 0.565;
  const eyeX = 0.235 + (shape.rx - 0.61) * 0.26;
  const blushX = 0.375 + (shape.rx - 0.61) * 0.85;
  const whiskerX = 0.575 + (shape.rx - 0.61) * 1.05;

  // Plump ":3" muzzle cushions (broad dark-smoke lion muzzle for Maine Coon; sweet plump high-set Persian cheeks for Persian!)
  [-0.122, 0.122].forEach((x) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.146, 20, 16), muzzlePawMat);
    if (isMaineCoon) {
      puff.scale.set(1.30, 0.90, 0.74);
      puff.position.set(x * 1.08, -0.148, 0.514 + zOff);
    } else if (isPersian) {
      puff.scale.set(1.24, 0.86, 0.66);
      puff.position.set(x * 1.04, -0.126, 0.506 + zOff);
    } else {
      puff.scale.set(1.18, 0.82, 0.64);
      puff.position.set(x, -0.145, 0.505 + zOff);
    }
    headPivot.add(puff);
  });
  if (isMaineCoon) {
    const lionChin = new THREE.Mesh(new THREE.SphereGeometry(0.108, 16, 14), muzzlePawMat);
    lionChin.scale.set(1.32, 0.78, 0.64);
    lionChin.position.set(0, -0.228, 0.502 + zOff);
    headPivot.add(lionChin);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(isPersian ? 0.044 : 0.052, 16, 14), noseMat);
  nose.scale.set(1.24, 0.76, 0.72);
  nose.position.set(0, isPersian ? -0.056 : -0.088, 0.568 + zOff);
  headPivot.add(nose);

  // Clean Picture-1 Glossy Button Eyes (supports odd-eyed heterochromia for Pure White Persian!)
  const openEyesGroup = new THREE.Group();
  const leftOpenEye = createCozyGlossyEye(-eyeX, -1, 0.515 + zOff, col.eyeIris);
  const rightOpenEye = createCozyGlossyEye(eyeX, 1, 0.515 + zOff, col.rightEyeIris !== undefined ? col.rightEyeIris : col.eyeIris);
  if (isMaineCoon) {
    const regalLidMat = makePlushMat(0x232128, { bumpMap: flockBump, bumpScale: 0.005, roughness: 0.78 });
    [
      { eyeGrp: leftOpenEye, side: -1 },
      { eyeGrp: rightOpenEye, side: 1 },
    ].forEach(({ eyeGrp, side }) => {
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.118, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), regalLidMat);
      lid.scale.set(1.06, 0.94, 0.64);
      lid.position.set(0, 0.019, 0.011);
      lid.rotation.z = side * 0.22;
      eyeGrp.add(lid);
    });
  }
  openEyesGroup.add(leftOpenEye, rightOpenEye);
  headPivot.add(openEyesGroup);

  const exprInkMat =
    catId === 'kuro'
      ? makePlushMat(0xffe07d, { roughness: 0.35 })
      : isMaineCoon
      ? makePlushMat(0xdce28c, { roughness: 0.35 })
      : darkInkMat;

  // Happy "^ ^" bliss eyes
  const happyEyesGroup = new THREE.Group();
  [-eyeX + 0.01, eyeX - 0.01].forEach((x) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 20, Math.PI), exprInkMat);
    arc.position.set(x, 0.015, 0.54 + zOff);
    happyEyesGroup.add(arc);
  });
  happyEyesGroup.visible = false;
  headPivot.add(happyEyesGroup);

  // Drowsy half-closed "∪ ∪" lids (for sitting-asleep in Sleep Mode or idle dozing)
  const sitSleepEyesGroup = new THREE.Group();
  [-eyeX + 0.01, eyeX - 0.01].forEach((x) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.02, 10, 20, Math.PI), exprInkMat);
    arc.rotation.z = Math.PI;
    arc.position.set(x, 0.065, 0.54 + zOff);
    sitSleepEyesGroup.add(arc);
  });
  sitSleepEyesGroup.visible = false;
  headPivot.add(sitSleepEyesGroup);

  // Peaceful tightly-closed sleeping eyelids (for lying-down deep sleep — muted tone on dark coats so they never look like glowing open irises!)
  const sleepLidMat =
    catId === 'kuro'
      ? makePlushMat(0x8a8298, { roughness: 0.78 })
      : isMaineCoon
      ? makePlushMat(0x8e8a92, { roughness: 0.78 })
      : darkInkMat;
  const sleepEyesGroup = new THREE.Group();
  [-1, 1].forEach((side) => {
    const x = side * (eyeX - 0.01);
    const lidGrp = new THREE.Group();
    lidGrp.position.set(x, 0.030, 0.542 + zOff);
    lidGrp.rotation.y = side * 0.14;

    // Gentle shallow shut eyelid curve ("⌣")
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.016, 10, 22, Math.PI * 0.84), sleepLidMat);
    arc.rotation.z = Math.PI + Math.PI * 0.08;
    arc.scale.set(1.16, 0.36, 0.82);
    lidGrp.add(arc);

    // Subtle tiny relaxed outer eyelash flick confirming peaceful shut lids
    const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.032, 6, 8), sleepLidMat);
    lash.position.set(side * 0.105, -0.006, -0.004);
    lash.rotation.z = Math.PI / 2 - side * 0.34;
    lidGrp.add(lash);

    sleepEyesGroup.add(lidGrp);
  });
  sleepEyesGroup.visible = false;
  headPivot.add(sleepEyesGroup);

  // ---- BESPOKE SIGNATURE KNOCKING EXPRESSION PER CAT! ----
  const knockExprGroup = new THREE.Group();
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffe970 });
  const addStarEye = (side, bgHex) => {
    const bg = new THREE.Mesh(new THREE.SphereGeometry(0.116, 16, 14), new THREE.MeshBasicMaterial({ color: bgHex }));
    bg.scale.set(0.96, 1.08, 0.52);
    bg.position.set(side * (eyeX - 0.01), 0.035, 0.505 + zOff);
    const starGrp = new THREE.Group();
    starGrp.position.set(side * (eyeX - 0.01), 0.04, 0.568 + zOff);
    const vSpoke = new THREE.Mesh(new THREE.OctahedronGeometry(0.074, 0), starMat);
    vSpoke.scale.set(0.35, 1.15, 0.22);
    const hSpoke = new THREE.Mesh(new THREE.OctahedronGeometry(0.074, 0), starMat);
    hSpoke.scale.set(1.15, 0.35, 0.22);
    starGrp.add(vSpoke, hSpoke);
    knockExprGroup.add(bg, starGrp);
  };
  const addOpenSmileMouth = () => {
    const cav = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), new THREE.MeshBasicMaterial({ color: 0x52171f }));
    cav.scale.set(1.15, 0.92, 0.42);
    cav.position.set(0, -0.205, 0.552 + zOff);
    const tng = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), makePlushMat(0xf0758c, { roughness: 0.45 }));
    tng.scale.set(1.05, 0.72, 0.42);
    tng.position.set(0, -0.23, 0.565 + zOff);
    knockExprGroup.add(cav, tng);
  };

  if (catId === 'mikan') {
    // Mikan: keeps BOTH glossy eyes OPEN + cute round chanting "o" mouth!
    const oMouth = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), new THREE.MeshBasicMaterial({ color: 0x52171f }));
    oMouth.scale.set(0.95, 1.15, 0.42);
    oMouth.position.set(0, -0.21, 0.558 + zOff);
    knockExprGroup.add(oMouth);
  } else if (catId === 'mochi') {
    // Mochi: keeps BOTH glossy eyes OPEN + laughing open pink-tongue mouth!
    addOpenSmileMouth();
  } else if (catId === 'kuro') {
    // Kuro: keeps BOTH golden-amber eyes OPEN + sleek focused brows + cheeky golden smirk!
    const browMat = makePlushMat(0x6a6382, { roughness: 0.72 });
    [-1, 1].forEach((side) => {
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.056, 6, 10), browMat);
      brow.rotation.z = Math.PI / 2 + (side < 0 ? -0.45 : 0.45);
      brow.position.set(side * eyeX, 0.165, 0.495 + zOff);
      knockExprGroup.add(brow);
    });
    const smirk = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI * 0.72), exprInkMat);
    smirk.rotation.z = Math.PI + 0.58;
    smirk.position.set(0.022, -0.195, 0.558 + zOff);
    knockExprGroup.add(smirk);
  } else if (catId === 'yuki' || catId === 'persian') {
    // Yuki & Persian: keep vivid eyes OPEN + gentle peaceful Zen smile!
    const zenSmile = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 16, Math.PI * 0.85), darkInkMat);
    zenSmile.rotation.z = Math.PI + 0.24;
    zenSmile.position.set(0, -0.195, 0.558 + zOff);
    knockExprGroup.add(zenSmile);
  } else if (catId === 'mainecoon') {
    // Maine Coon: warm hearty open grin while honey-amber eyes stay bright!
    addOpenSmileMouth();
  } else {
    // Maneki: twin gleaming OPEN golden jackpot star eyes (✦ ✦) + joyful open fortune grin!
    addStarEye(-1, 0x3b1e0d);
    addStarEye(1, 0x3b1e0d);
    addOpenSmileMouth();
  }
  knockExprGroup.visible = false;
  headPivot.add(knockExprGroup);

  // ---- BESPOKE SIGNATURE PETTING EXPRESSION PER CAT (DISTINCT FROM KNOCKING!) ----
  const petExprGroup = new THREE.Group();
  const addZenSmileMouth = (targetGrp) => {
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 16, Math.PI * 0.85), darkInkMat);
    smile.rotation.z = Math.PI + 0.24;
    smile.position.set(0, -0.195, 0.558 + zOff);
    targetGrp.add(smile);
  };

  if (catId === 'mikan') {
    // Mikan: Melted warm "^ ^" bliss arcs + gentle purr smile!
    [-eyeX + 0.01, eyeX - 0.01].forEach((x) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 10, 20, Math.PI), exprInkMat);
      arc.position.set(x, 0.015, 0.54 + zOff);
      petExprGroup.add(arc);
    });
    addZenSmileMouth(petExprGroup);
  } else if (catId === 'mochi') {
    // Mochi: Ticklish squeezed "> <" giggle squint + tiny pink blep tongue peek!
    [-1, 1].forEach((side) => {
      const barGeo = new THREE.CapsuleGeometry(0.02, 0.115, 6, 10);
      const topBar = new THREE.Mesh(barGeo, exprInkMat);
      topBar.position.set(side * (eyeX - 0.01), 0.065, 0.545 + zOff);
      topBar.rotation.z = side * 1.1;
      const botBar = new THREE.Mesh(barGeo, exprInkMat);
      botBar.position.set(side * (eyeX - 0.01), -0.005, 0.545 + zOff);
      botBar.rotation.z = -side * 1.1;
      petExprGroup.add(topBar, botBar);
    });
    const petBlep = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 14, 10),
      makePlushMat(0xf47995, { roughness: 0.38 })
    );
    petBlep.scale.set(0.95, 1.12, 0.45);
    petBlep.position.set(0, -0.215, 0.56 + zOff);
    petExprGroup.add(petBlep);
  } else if (catId === 'kuro') {
    // Kuro: Shy tsundere half-lidded golden-amber eyes (openEyes stays visible beneath!) + shy brows + bashful pout!
    const lidMat = makePlushMat(0x363245, { roughness: 0.74 });
    const browMat = makePlushMat(0x6a6382, { roughness: 0.72 });
    [-1, 1].forEach((side) => {
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.105, 0.09), lidMat);
      lid.position.set(side * eyeX, 0.095, 0.542 + zOff);
      lid.rotation.y = side * 0.15;
      lid.rotation.z = -side * 0.14;
      const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.165, 6, 10), exprInkMat);
      lash.position.set(side * eyeX, 0.044, 0.562 + zOff);
      lash.rotation.y = side * 0.15;
      lash.rotation.z = Math.PI / 2 - side * 0.14;
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.056, 6, 10), browMat);
      brow.rotation.z = Math.PI / 2 + (side < 0 ? -0.45 : 0.45);
      brow.position.set(side * eyeX, 0.165, 0.495 + zOff);
      petExprGroup.add(lid, lash, brow);
    });
    const pout = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 16, Math.PI * 0.82), exprInkMat);
    pout.rotation.z = 0.28;
    pout.position.set(0, -0.235, 0.562 + zOff);
    petExprGroup.add(pout);
  } else if (catId === 'yuki') {
    // Yuki: Affectionate Ragdoll pink heart-eyes (♥ ♥) on glossy sky-blue domes + sweet purr smile!
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.052);
    heartShape.bezierCurveTo(0.055, -0.015, 0.068, 0.042, 0.032, 0.058);
    heartShape.bezierCurveTo(0.012, 0.066, 0.0, 0.046, 0, 0.032);
    heartShape.bezierCurveTo(0.0, 0.046, -0.012, 0.066, -0.032, 0.058);
    heartShape.bezierCurveTo(-0.068, 0.042, -0.055, -0.015, 0, -0.052);
    const heartGeo = new THREE.ShapeGeometry(heartShape, 14);
    const heartMat = new THREE.MeshBasicMaterial({ color: 0xff6b9b });
    const heartGlintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach((side) => {
      const bg = new THREE.Mesh(
        new THREE.SphereGeometry(0.114, 18, 14),
        new THREE.MeshPhysicalMaterial({ color: 0x2f5f9e, roughness: 0.08, clearcoat: 1.0 })
      );
      bg.scale.set(0.96, 1.12, 0.54);
      bg.position.set(side * eyeX, 0.025, 0.512 + zOff);
      bg.rotation.y = side * 0.15;

      const heart = new THREE.Mesh(heartGeo, heartMat);
      heart.position.set(side * eyeX, 0.024, 0.576 + zOff);
      heart.rotation.y = side * 0.15;

      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), heartGlintMat);
      glint.position.set(side * eyeX - 0.024, 0.048, 0.580 + zOff);
      petExprGroup.add(bg, heart, glint);
    });
    addZenSmileMouth(petExprGroup);
  } else {
    // Maneki: Royal pampered half-closed contented lids (— —) + pleased smile!
    [-1, 1].forEach((side) => {
      const topBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.15, 6, 10), darkInkMat);
      topBar.position.set(side * (eyeX - 0.008), 0.042, 0.552 + zOff);
      topBar.rotation.y = side * 0.14;
      topBar.rotation.z = Math.PI / 2 + side * 0.06;
      const lowerArc = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 8, 16, Math.PI), darkInkMat);
      lowerArc.rotation.z = Math.PI;
      lowerArc.position.set(side * (eyeX - 0.008), 0.040, 0.548 + zOff);
      petExprGroup.add(topBar, lowerArc);
    });
    addZenSmileMouth(petExprGroup);
  }
  petExprGroup.visible = false;
  headPivot.add(petExprGroup);

  // Hidden blep tongue (only peeks softly during deep sleep, hidden cleanly while awake!)
  const blepTongue = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10),
    makePlushMat(0xf0758c, { roughness: 0.45 })
  );
  blepTongue.position.set(0, -0.18, 0.52 + zOff);
  blepTongue.visible = false;
  headPivot.add(blepTongue);

  // Empty invisible ahoge pivot (keeps DioramaScene API intact with zero ahoge on head!)
  const ahogePivot = new THREE.Group();
  ahogePivot.visible = false;
  headPivot.add(ahogePivot);

  // 3D Translucent Snooze Bubble
  const snoozeBubble = new THREE.Group();
  const bShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.125, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: 0xe6f7ff, roughness: 0.08, transmission: 0.5, transparent: true, opacity: 0.65 })
  );
  const bGlint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  bGlint.position.set(0.045, 0.045, 0.095);
  snoozeBubble.add(bShell, bGlint);
  snoozeBubble.position.set(0.11, -0.15, 0.65 + zOff);
  snoozeBubble.visible = false;
  headPivot.add(snoozeBubble);

  // Warm rosy cheek blushes flush to each cat's cheek contour
  [-blushX, blushX].forEach((x, idx) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), blushMat);
    blush.scale.set(1.22, 0.62, 0.16);
    blush.position.set(x, -0.125, 0.455 + zOff);
    blush.rotation.y = (idx === 0 ? -1 : 1) * 0.46;
    headPivot.add(blush);
  });

  // Delicate soft cheek whiskers
  const whiskerMat = makePlushMat(col.whisker, { roughness: 0.65 });
  [-1, 1].forEach((side) => {
    [-0.042, 0.035].forEach((dy, idx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.009, 0.22, 6), whiskerMat);
      w.rotation.z = Math.PI / 2 + side * (idx === 0 ? 0.14 : -0.1);
      w.position.set(side * whiskerX, -0.115 + dy, 0.34 + zOff * 0.6);
      headPivot.add(w);
    });
  });

  // Solid outward-facing plush ears tailored to each cat's unique silhouette
  const earPivots = [
    createPlushCozyEar(earFurMat, earInnerMat, -1, spec.earCfg, isMaineCoon ? creamMat : null),
    createPlushCozyEar(earFurMat, earInnerMat, 1, spec.earCfg, isMaineCoon ? creamMat : null),
  ];
  headPivot.add(earPivots[0], earPivots[1]);

  // Hat anchor seated cleanly at each cat's exact crown top!
  const hatAnchor = new THREE.Group();
  hatAnchor.position.set(0, shape.ryTop, 0);
  headPivot.add(hatAnchor);

  function setHat(nextHatId) {
    while (hatAnchor.children.length > 0) {
      const oldHat = hatAnchor.children[0];
      hatAnchor.remove(oldHat);
      disposeObject3D(oldHat);
    }
    const hatMesh = buildCozyHatMesh(nextHatId, shape);
    hatAnchor.add(hatMesh);
  }
  setHat(hatId);

  // Optional Scuba Diver breathing gear (toggled on automatically in Maldives underwater scenes!)
  const scubaGear = buildCatScubaGear({ shape, isManeki, isPersian });
  headPivot.add(scubaGear.headGroup);
  bodyPivot.add(scubaGear.backGroup);

  return {
    root,
    bodyPivot,
    headPivot,
    rightPawPivot,
    leftPawPivot,
    malletGroup,
    malletHoldAnchor,
    malletAsideAnchor,
    fishBeaterTip,
    bowlMalletGroup,
    bowlMalletHoldAnchor,
    bowlMalletAsideAnchor,
    bowlStrikerTip,
    beaterWorldRadius: 0.105 * 1.12,
    bowlTipWorldRadius: 0.056 * 1.12,
    tailPivot,
    tailMidPivot,
    tailTipPivot,
    footPivots,
    openEyesGroup,
    happyEyesGroup,
    sitSleepEyesGroup,
    sleepEyesGroup,
    knockExprGroup,
    knockUsesOpenEyes: catId !== 'maneki',
    petExprGroup,
    petUsesOpenEyes: catId === 'kuro',
    blushMat,
    earPivots,
    hatAnchor,
    blepTongue,
    ahogePivot,
    snoozeBubble,
    setHat,
    setScubaGear: scubaGear.setEnabled,
    updateScuba: scubaGear.update,
  };
}
