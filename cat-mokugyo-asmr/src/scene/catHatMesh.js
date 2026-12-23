// Hat mesh dispatcher & local hat textures (yuzu, lotus leaf, frog beret, world hats, etc.)
import * as THREE from 'three';
import {
  createKitsuneMaskMesh,
  createFrogBeretMesh,
  createStrawberryDaifukuMesh,
  createOnsenDucklingMesh,
  createToriiCrownMesh,
} from './cuteHatBuilders.js';
import {
  createTigerCapMesh,
  createPharaohNemesMesh,
  createCowboyHatMesh,
  createFiestaSombreroMesh,
  createRoyalCrownMesh,
  createMarigoldCrownMesh,
  createStargazerCapMesh,
} from './worldHatBuilders.js';
import { makePlushMat } from './catCoatTextures.js';

let yuzuTexCache = null;
function getYuzuTex() {
  if (yuzuTexCache) return yuzuTexCache;
  const yc = document.createElement('canvas');
  yc.width = 256;
  yc.height = 256;
  const yctx = yc.getContext('2d');
  const yg = yctx.createLinearGradient(0, 0, 0, 256);
  yg.addColorStop(0.0, '#ffd44c');
  yg.addColorStop(0.55, '#f6b828');
  yg.addColorStop(1.0, '#de9318');
  yctx.fillStyle = yg;
  yctx.fillRect(0, 0, 256, 256);
  let s = 55;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 650; i++) {
    yctx.fillStyle = rand() > 0.5 ? 'rgba(255,244,180,0.22)' : 'rgba(182,110,12,0.18)';
    yctx.beginPath();
    yctx.arc(rand() * 256, rand() * 256, 1.5 + rand() * 2.2, 0, Math.PI * 2);
    yctx.fill();
  }
  const tex = new THREE.CanvasTexture(yc);
  tex.colorSpace = THREE.SRGBColorSpace;
  yuzuTexCache = tex;
  return tex;
}

let lotusLeafTexCache = null;
function getLotusLeafTex() {
  if (lotusLeafTexCache) return lotusLeafTexCache;
  const lc = document.createElement('canvas');
  lc.width = 256;
  lc.height = 256;
  const lctx = lc.getContext('2d');
  const lg = lctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  lg.addColorStop(0.0, '#78c96b');
  lg.addColorStop(0.65, '#4da055');
  lg.addColorStop(1.0, '#367c42');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 256, 256);
  lctx.strokeStyle = 'rgba(204, 245, 174, 0.38)';
  lctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    lctx.beginPath();
    lctx.moveTo(128, 128);
    lctx.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124);
    lctx.stroke();
  }
  const tex = new THREE.CanvasTexture(lc);
  tex.colorSpace = THREE.SRGBColorSpace;
  lotusLeafTexCache = tex;
  return tex;
}

export function buildCozyHatMesh(hatId, shape) {
  const group = new THREE.Group();
  if (!hatId || hatId === 'none') return group;

  const zOff = shape.rz - 0.565;
  const eyeX = 0.235 + (shape.rx - 0.61) * 0.26;
  const crownTop = shape.ryTop;

  if (hatId === 'yuzu') {
    const fruit = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 24, 18),
      new THREE.MeshPhysicalMaterial({ map: getYuzuTex(), roughness: 0.34, clearcoat: 0.45 })
    );
    fruit.scale.set(1.08, 0.88, 1.08);
    fruit.position.set(0, 0.14, 0.02);
    fruit.castShadow = true;
    group.add(fruit);

    const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.034, 10), makePlushMat(0x527d36, { roughness: 0.6 }));
    calyx.position.set(0, 0.30, 0.02);
    group.add(calyx);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.075, 8), makePlushMat(0x5c4228));
    stem.position.set(0.008, 0.335, 0.02);
    stem.rotation.z = -0.15;
    group.add(stem);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 14, 10),
      new THREE.MeshPhysicalMaterial({ color: 0x4ca24c, roughness: 0.36, clearcoat: 0.4 })
    );
    leaf.scale.set(1.55, 0.24, 0.72);
    leaf.position.set(0.105, 0.335, 0.04);
    leaf.rotation.set(0.12, -0.22, 0.34);
    leaf.castShadow = true;
    group.add(leaf);
  } else if (hatId === 'lotus') {
    const leafGeo = new THREE.ConeGeometry(0.45, 0.19, 34, 6, true);
    const pos = leafGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const ang = Math.atan2(z, x);
      pos.setY(i, y + Math.sin(ang * 7) * 0.026 * Math.pow(r / 0.45, 1.8));
    }
    leafGeo.computeVertexNormals();

    const cap = new THREE.Mesh(
      leafGeo,
      makePlushMat(0xffffff, { map: getLotusLeafTex(), roughness: 0.52, side: THREE.DoubleSide })
    );
    cap.position.set(0, 0.08, 0.01);
    cap.rotation.z = -0.06;
    cap.castShadow = true;
    group.add(cap);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.12, 10), makePlushMat(0x3f7b40));
    stem.position.set(0.02, 0.21, 0.01);
    stem.rotation.z = -0.28;
    group.add(stem);

    const dewMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6fbff,
      roughness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });
    [
      [0.18, 0.11, 0.12, 0.036],
      [-0.14, 0.12, 0.10, 0.028],
    ].forEach(([x, y, z, r]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), dewMat);
      d.scale.set(1.15, 0.72, 1.15);
      d.position.set(x, y, z);
      group.add(d);
    });
  } else if (hatId === 'glasses') {
    const goldMat = makePlushMat(0xefd074, { roughness: 0.22, metalness: 0.86 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xdcf4ff,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    });
    const eyeYLocal = 0.025 - crownTop;
    const zFace = 0.565 + zOff;

    [-eyeX, eyeX].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 12, 30), goldMat);
      rim.position.set(x, eyeYLocal, zFace);
      group.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.145, 24), lensMat);
      lens.position.set(x, eyeYLocal, zFace - 0.004);
      group.add(lens);
    });

    const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 10, 16, Math.PI), goldMat);
    bridge.position.set(0, eyeYLocal + 0.015, zFace);
    group.add(bridge);
  } else if (hatId === 'mala') {
    // 18-bead sandalwood prayer necklace draped around the Pocket Chibi collar!
    const beadMat = new THREE.MeshPhysicalMaterial({ color: 0x8a4826, roughness: 0.28, clearcoat: 0.65 });
    const guruMat = new THREE.MeshPhysicalMaterial({ color: 0xdca74c, roughness: 0.24, metalness: 0.42, clearcoat: 0.72 });
    const neckY = -shape.ryBot - crownTop + 0.04;
    const count = 16;
    const ringR = 0.39;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const isGuru = i === 0;
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(isGuru ? 0.068 : 0.052, 14, 12),
        isGuru ? guruMat : beadMat
      );
      bead.position.set(Math.sin(a) * ringR, neckY - Math.cos(a) * 0.055, Math.cos(a) * ringR + 0.03);
      bead.castShadow = true;
      group.add(bead);
    }
  } else if (hatId === 'halo') {
    const haloGrp = new THREE.Group();
    haloGrp.userData.isHalo = true;
    haloGrp.position.set(0, 0.34, -0.02);

    const haloMat = new THREE.MeshStandardMaterial({
      color: 0xffe478,
      emissive: new THREE.Color(0xffb830),
      emissiveIntensity: 0.78,
      roughness: 0.20,
      metalness: 0.78,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.036, 16, 44), haloMat);
    ring.rotation.x = Math.PI / 2;
    haloGrp.add(ring);

    const starMat = new THREE.MeshBasicMaterial({ color: 0xfff6c2 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), starMat);
      star.position.set(Math.cos(a) * 0.45, 0.02, Math.sin(a) * 0.45);
      haloGrp.add(star);
    }
    group.add(haloGrp);
  } else if (hatId === 'kitsune') {
    // Worn jauntily tilted on the upper-left side of the crown so the cat's own face & ears shine!
    const { group: mGrp, update } = createKitsuneMaskMesh();
    mGrp.scale.setScalar(0.72);
    mGrp.position.set(-0.22, -0.06, 0.20);
    mGrp.rotation.set(-0.26, -0.44, 0.34);
    group.add(mGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'frog') {
    const { group: fGrp, update } = createFrogBeretMesh();
    fGrp.scale.setScalar(0.84);
    fGrp.position.set(0, -0.04, 0.03);
    group.add(fGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'daifuku') {
    const { group: dGrp, update } = createStrawberryDaifukuMesh();
    dGrp.scale.setScalar(0.68);
    dGrp.position.set(0, -0.02, 0.03);
    group.add(dGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'duck') {
    const { group: duckGrp, update } = createOnsenDucklingMesh();
    duckGrp.scale.setScalar(0.76);
    duckGrp.position.set(0, -0.02, 0.03);
    group.add(duckGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'torii') {
    const { group: tGrp, update } = createToriiCrownMesh();
    tGrp.scale.setScalar(0.92);
    tGrp.position.set(0, -0.14, 0.02);
    group.add(tGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'tiger') {
    const { group: tgGrp, update } = createTigerCapMesh();
    tgGrp.scale.setScalar(0.82);
    tgGrp.position.set(0, -0.05, 0.03);
    group.add(tgGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'pharaoh') {
    const { group: phGrp, update } = createPharaohNemesMesh();
    phGrp.scale.setScalar(0.96);
    phGrp.position.set(0, -0.14, 0.01);
    group.add(phGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'cowboy') {
    const { group: cwGrp, update } = createCowboyHatMesh();
    cwGrp.scale.setScalar(0.84);
    cwGrp.position.set(0, -0.04, 0.02);
    cwGrp.rotation.set(-0.08, 0.05, -0.06);
    group.add(cwGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'sombrero') {
    const { group: smGrp, update } = createFiestaSombreroMesh();
    smGrp.scale.setScalar(0.82);
    smGrp.position.set(0, -0.03, 0.02);
    smGrp.rotation.set(-0.08, 0, -0.10);
    group.add(smGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'marigold_crown') {
    const { group: mcGrp, update } = createMarigoldCrownMesh();
    mcGrp.scale.setScalar(0.92);
    mcGrp.position.set(0, -0.05, 0.01);
    group.add(mcGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'stargazer') {
    const { group: sgGrp, update } = createStargazerCapMesh();
    sgGrp.scale.setScalar(0.86);
    sgGrp.position.set(0, -0.03, 0.02);
    sgGrp.rotation.set(-0.06, 0, -0.08);
    group.add(sgGrp);
    group.userData.hatUpdate = update;
  } else if (hatId === 'beret') {
    // Cozy Parisian crimson wool beret with cute top stem & cream silk ribbon bow!
    const woolMat = makePlushMat(0xb8384a, { roughness: 0.88 });
    const bowMat = makePlushMat(0xfff1dc, { roughness: 0.55 });
    const beretGrp = new THREE.Group();
    beretGrp.position.set(0.06, 0.04, 0.02);
    beretGrp.rotation.set(-0.08, 0.05, -0.22);

    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), woolMat);
    disc.scale.set(1.12, 0.36, 1.06);
    disc.position.y = 0.08;
    disc.castShadow = true;
    beretGrp.add(disc);

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 10, 28), makePlushMat(0x8c2434, { roughness: 0.82 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.01;
    beretGrp.add(band);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.10, 8), woolMat);
    stem.position.set(0, 0.24, 0);
    stem.rotation.z = 0.25;
    beretGrp.add(stem);

    for (const s of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), bowMat);
      loop.scale.set(1.3, 0.65, 0.55);
      loop.position.set(-0.22 + s * 0.065, 0.07, 0.24);
      loop.rotation.y = 0.55;
      loop.rotation.z = s * 0.25;
      beretGrp.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), makePlushMat(0xf0c75e, { roughness: 0.32, metalness: 0.55 }));
    knot.position.set(-0.22, 0.07, 0.26);
    beretGrp.add(knot);

    group.add(beretGrp);
  } else if (hatId === 'crown') {
    const { group: crGrp, update } = createRoyalCrownMesh();
    crGrp.scale.setScalar(0.76);
    crGrp.position.set(0, -0.01, 0.02);
    group.add(crGrp);
    group.userData.hatUpdate = update;
  }

  return group;
}
