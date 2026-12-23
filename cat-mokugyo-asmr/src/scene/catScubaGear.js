// Procedural 3D Scuba Diver Breathing Equipment for Cozy Cats (activated in underwater scenes):
// - Panoramic clear diving mask with silicone skirt, nose pocket & wrap-around strap
// - Second-stage breathing regulator mouthpiece + curved air hose to tank manifold
// - Twin yellow scuba oxygen tanks + chrome valves + shoulder harness straps
// - Animated rhythmic exhaust air bubbles rising from the regulator ports
import * as THREE from 'three';

export function buildCatScubaGear({ shape, isManeki = false, isPersian = false }) {
  const zOff = shape.rz - 0.565;
  const eyeX = 0.235 + (shape.rx - 0.61) * 0.26;
  const backZ = isManeki ? -0.60 : -0.50;
  const chestZ = isManeki ? 0.44 : 0.36;

  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xffc828,
    roughness: 0.28,
    metalness: 0.18,
  });
  const aquaTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1fc4d4,
    roughness: 0.34,
    metalness: 0.12,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x222933,
    roughness: 0.72,
    metalness: 0.08,
  });
  const siliconeMat = new THREE.MeshPhysicalMaterial({
    color: 0xaef4ff,
    roughness: 0.25,
    metalness: 0.0,
    transparent: true,
    opacity: 0.58,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdffeff,
    roughness: 0.05,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce5ec,
    roughness: 0.20,
    metalness: 0.85,
  });

  // ==================== 1. HEAD-MOUNTED MASK, REGULATOR, HOSE & BUBBLES ====================
  const headGroup = new THREE.Group();
  headGroup.visible = false;

  // Build curved stadium loop hugging the cat's eyes without clipping cheeks
  const maskHalfW = eyeX + 0.165;
  const maskHalfH = 0.132;
  const maskCenterY = 0.036;
  const maskPts = [];
  const segs = 36;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Super-ellipse stadium shape (flatter top/bottom, rounded temples)
    const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72) * maskHalfW;
    const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78) * maskHalfH;
    // Slight upward notch at bottom center for the molded nose pocket
    const noseNotch = sa < -0.55 ? (1 - Math.min(1, Math.abs(sx) / 0.13)) * 0.035 : 0;
    // Wrap backward cleanly along the spherical curvature of the cat's face
    const curveBack = (sx * sx) * 0.62 + (sy * sy) * 0.28;
    const sz = 0.585 + zOff - curveBack;
    maskPts.push(new THREE.Vector3(sx, maskCenterY + sy + noseNotch, sz));
  }
  const maskCurve = new THREE.CatmullRomCurve3(maskPts, true);

  // Outer vibrant yellow mask frame + inner soft translucent silicone cushion skirt
  const frameMesh = new THREE.Mesh(new THREE.TubeGeometry(maskCurve, 44, 0.024, 10, true), yellowMat);
  frameMesh.castShadow = true;
  headGroup.add(frameMesh);

  const skirtPts = maskPts.map((p) => new THREE.Vector3(p.x * 0.985, p.y, p.z - 0.028));
  const skirtCurve = new THREE.CatmullRomCurve3(skirtPts, true);
  const skirtMesh = new THREE.Mesh(new THREE.TubeGeometry(skirtCurve, 36, 0.028, 8, true), siliconeMat);
  headGroup.add(skirtMesh);

  // Crystal-clear curved panoramic glass lens (preserves full visibility of cat's cute eyes!)
  const lensGeo = new THREE.PlaneGeometry(maskHalfW * 1.92, maskHalfH * 1.88, 16, 8);
  const lPos = lensGeo.attributes.position;
  for (let i = 0; i < lPos.count; i++) {
    const lx = lPos.getX(i);
    const ly = lPos.getY(i);
    // Trim corners smoothly into rounded mask silhouette
    const nx = lx / (maskHalfW * 0.96);
    const ny = ly / (maskHalfH * 0.94);
    const r = Math.pow(Math.abs(nx), 2.8) + Math.pow(Math.abs(ny), 2.8);
    let fx = lx;
    let fy = ly;
    if (r > 1) {
      const k = 1 / Math.pow(r, 1 / 2.8);
      fx *= k;
      fy *= k;
    }
    const curveBack = (fx * fx) * 0.62 + (fy * fy) * 0.28;
    lPos.setXYZ(i, fx, maskCenterY + fy, 0.582 + zOff - curveBack);
  }
  lensGeo.computeVertexNormals();
  const lensMesh = new THREE.Mesh(lensGeo, glassMat);
  headGroup.add(lensMesh);

  // Subtle white diagonal specular glints on lens glass
  const glintMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  for (const [gx, gy, gw] of [[-0.19, 0.075, 0.085], [0.16, 0.082, 0.06]]) {
    const glint = new THREE.Mesh(new THREE.PlaneGeometry(gw, 0.018), glintMat);
    glint.position.set(gx, gy, 0.588 + zOff - gx * gx * 0.62);
    glint.rotation.set(0, -gx * 0.45, 0.52);
    headGroup.add(glint);
  }

  // Molded nose pocket gently hugging the cat's nose
  const nosePocket = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), siliconeMat);
  nosePocket.scale.set(1.1, 0.82, 0.72);
  nosePocket.position.set(0, isPersian ? -0.056 : -0.078, 0.592 + zOff);
  headGroup.add(nosePocket);

  // Elastic wrap-around black scuba strap + side buckles
  const strapPts = [];
  const strapRx = shape.rx + 0.022;
  const strapRz = shape.rz + 0.022;
  for (let i = 0; i <= 24; i++) {
    // Wrap from left temple around back of head to right temple
    const t = i / 24;
    const ang = THREE.MathUtils.lerp(-Math.PI * 0.36, Math.PI * 1.36, t);
    const sx = -Math.cos(ang) * strapRx;
    const sz = -Math.sin(ang) * strapRz;
    const sy = maskCenterY - Math.sin(t * Math.PI) * 0.04;
    strapPts.push(new THREE.Vector3(sx, sy, sz));
  }
  const strapCurve = new THREE.CatmullRomCurve3(strapPts, false);
  const strapMesh = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 32, 0.022, 8, false), rubberMat);
  headGroup.add(strapMesh);

  for (const side of [-1, 1]) {
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.072, 0.062), aquaTrimMat);
    buckle.position.set(side * (maskHalfW + 0.025), maskCenterY, 0.44 + zOff);
    buckle.rotation.y = side * 0.55;
    headGroup.add(buckle);
  }

  // Second-Stage Breathing Regulator Mouthpiece
  const regY = isPersian ? -0.158 : -0.186;
  const regZ = 0.592 + zOff;
  const regulator = new THREE.Group();
  regulator.position.set(0, regY, regZ);

  const regBody = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.072, 20), rubberMat);
  regBody.rotation.x = Math.PI / 2;
  regBody.castShadow = true;
  regulator.add(regBody);

  // Bright yellow front purge button + silver ring bezel
  const purgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.024, 18), yellowMat);
  purgeCap.rotation.x = Math.PI / 2;
  purgeCap.position.z = 0.036;
  regulator.add(purgeCap);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.011, 8, 20), chromeMat);
  bezel.position.z = 0.034;
  regulator.add(bezel);

  // Side exhaust tee whiskers (where bubbles emerge!)
  for (const side of [-1, 1]) {
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.095, 10), rubberMat);
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(side * 0.088, -0.008, -0.004);
    regulator.add(exhaust);
  }
  headGroup.add(regulator);

  // Sculpted curved black breathing air hose sweeping from regulator right side back over right shoulder
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.092, regY, regZ - 0.01),
    new THREE.Vector3(0.28, regY - 0.03, 0.49 + zOff),
    new THREE.Vector3(0.42, regY - 0.14, 0.24),
    new THREE.Vector3(0.41, regY - 0.28, -0.12),
    new THREE.Vector3(0.22, regY - 0.34, backZ + 0.04),
  ]);
  const hoseMesh = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 28, 0.024, 10, false), rubberMat);
  hoseMesh.castShadow = true;
  headGroup.add(hoseMesh);

  // Chrome swivel fitting connecting regulator to hose
  const swivel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.045, 10), chromeMat);
  swivel.rotation.z = Math.PI / 2;
  swivel.position.set(0.11, regY, regZ - 0.01);
  headGroup.add(swivel);

  // Rhythmic rising scuba air bubbles emerging from both side exhaust ports!
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xeeffff,
    emissive: 0x9cf8ff,
    emissiveIntensity: 0.35,
    roughness: 0.06,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
  });
  const bubbleGeo = new THREE.SphereGeometry(1, 10, 8);
  const bubbleSpecs = [];
  for (let i = 0; i < 12; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const mesh = new THREE.Mesh(bubbleGeo, bubbleMat);
    mesh.visible = false;
    headGroup.add(mesh);
    bubbleSpecs.push({
      mesh,
      side,
      phaseOffset: (i / 12) * 1.0,
      baseR: 0.022 + (i % 4) * 0.011,
      driftX: side * (0.12 + (i % 3) * 0.06),
      wobbleFreq: 3.4 + (i % 3) * 0.9,
    });
  }

  // ==================== 2. BODY-MOUNTED TWIN SCUBA TANKS & HARNESS ====================
  const backGroup = new THREE.Group();
  backGroup.visible = false;

  // Twin glossy dive-yellow aluminum oxygen cylinders on the cat's back
  for (const side of [-1, 1]) {
    const tx = side * 0.128;
    const tank = new THREE.Group();
    tank.position.set(tx, 0.56, backZ);

    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.44, 18), yellowMat);
    cyl.castShadow = true;
    tank.add(cyl);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.102, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), yellowMat);
    dome.position.y = 0.22;
    tank.add(dome);

    // Black rubber protective tank boot at bottom
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.108, 0.11, 16), rubberMat);
    boot.position.y = -0.21;
    tank.add(boot);

    // Chrome tank valve neck + black handwheel
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.10, 10), chromeMat);
    neck.position.y = 0.34;
    tank.add(neck);

    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 12), rubberMat);
    valve.rotation.z = Math.PI / 2;
    valve.position.set(side * 0.048, 0.37, 0);
    tank.add(valve);

    backGroup.add(tank);
  }

  // Dual-tank mounting band + chrome first-stage cross-manifold bar
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.22), rubberMat);
  band.position.set(0, 0.58, backZ);
  backGroup.add(band);

  const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.28, 10), chromeMat);
  manifold.rotation.z = Math.PI / 2;
  manifold.position.set(0, 0.93, backZ);
  backGroup.add(manifold);

  // Dark neoprene shoulder harness straps curving cleanly over shoulders + chest buckle
  for (const side of [-1, 1]) {
    const strap = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.15, 0.78, backZ + 0.09),
      new THREE.Vector3(side * 0.23, 0.84, -0.14),
      new THREE.Vector3(side * 0.24, 0.77, 0.18),
      new THREE.Vector3(side * 0.18, 0.58, chestZ),
    ]);
    const sMesh = new THREE.Mesh(new THREE.TubeGeometry(strap, 18, 0.024, 8, false), rubberMat);
    backGroup.add(sMesh);
  }

  // Chest buckle + waist strap accent
  const chestBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.036), yellowMat);
  chestBuckle.position.set(0, 0.59, chestZ + 0.02);
  backGroup.add(chestBuckle);

  const chestStrap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.044, 0.024), rubberMat);
  chestStrap.position.set(0, 0.59, chestZ + 0.01);
  backGroup.add(chestStrap);

  let enabled = false;

  return {
    headGroup,
    backGroup,
    setEnabled(next) {
      enabled = Boolean(next);
      headGroup.visible = enabled;
      backGroup.visible = enabled;
      if (!enabled) {
        for (const b of bubbleSpecs) b.mesh.visible = false;
      }
    },
    update(elapsed, isSleeping = false) {
      if (!enabled) return;
      // Smooth rhythmic scuba exhale bubble stream (slower, calmer puffs when sleeping!)
      const cycleDur = isSleeping ? 4.4 : 2.6;
      for (const b of bubbleSpecs) {
        const u = ((elapsed / cycleDur) + b.phaseOffset) % 1.0;
        // Brief pause at end of cycle so bubbles feel like distinct rhythmic breaths!
        if (u > 0.84) {
          b.mesh.visible = false;
          continue;
        }
        const p = u / 0.84;
        b.mesh.visible = true;
        const bx = b.side * 0.115 + b.driftX * p + Math.sin(elapsed * b.wobbleFreq + b.phaseOffset * 12) * 0.045;
        const by = regY + 0.03 + p * 1.15;
        const bz = regZ + 0.02 + Math.cos(elapsed * (b.wobbleFreq * 0.8) + b.phaseOffset * 9) * 0.035;
        b.mesh.position.set(bx, by, bz);
        // Expand gently as bubbles ascend and taper smoothly at spawn/pop
        const env = Math.sin(Math.min(1, p / 0.14) * (Math.PI / 2)) * (1 - Math.max(0, (p - 0.78) / 0.22));
        b.mesh.scale.setScalar(b.baseR * (0.65 + p * 0.95) * env);
      }
    },
  };
}
