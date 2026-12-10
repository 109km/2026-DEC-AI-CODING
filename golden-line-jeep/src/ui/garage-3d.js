// Photorealistic Interactive 3D Equipment Showroom for the Expedition Garage (U).
// Uses RoundedBoxGeometry, LatheGeometry, beveled ExtrudeGeometry, TubeGeometry, procedural PBR maps
// (sidewall lettering, drilled rotors, ACME shock threads, cast grain, fluted optics), 5-softbox PMREM IBL,
// and real soft PCF studio shadows on a brushed walnut/slate turntable (0% GPU cost when closed).
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createShowroomTextures, createTireSidewallTextures, buildStudioEnvScene } from './garage-textures.js';

/** Helper: create a beveled RoundedBoxGeometry cleanly. */
const rbox = (w, h, d, r = 0.015, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w * 0.42, h * 0.42, d * 0.42));

/** Helper: enable soft shadow casting & receiving across an entire model hierarchy. */
function enableShadows(root) {
  root.traverse((o) => {
    if (o.isMesh && !o.material?.transparent) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return root;
}

/** Shared photorealistic studio PBR materials with micro-bump & clearcoat. */
function createMaterials(T) {
  return {
    rubber:      new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.86, metalness: 0.03, bumpMap: T.rubberGrain, bumpScale: 0.016 }),
    rubberDark:  new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.88, metalness: 0.02, bumpMap: T.rubberGrain, bumpScale: 0.018 }),
    lldpeBlack:  new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.68, metalness: 0.06, bumpMap: T.castMetal, bumpScale: 0.010 }),
    bodyGreen:   new THREE.MeshPhysicalMaterial({ color: 0x2d4a35, roughness: 0.24, metalness: 0.26, clearcoat: 0.85, clearcoatRoughness: 0.08 }),
    alloy:       new THREE.MeshStandardMaterial({ color: 0xd4dbe2, roughness: 0.22, metalness: 0.90, bumpMap: T.brushed, bumpScale: 0.004 }),
    gunmetal:    new THREE.MeshStandardMaterial({ color: 0x4b525c, roughness: 0.28, metalness: 0.84, bumpMap: T.brushed, bumpScale: 0.005 }),
    matteBlack:  new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.54, metalness: 0.34, bumpMap: T.castMetal, bumpScale: 0.005 }),
    steel:       new THREE.MeshStandardMaterial({ color: 0xb0bac4, roughness: 0.24, metalness: 0.90, bumpMap: T.brushed, bumpScale: 0.004 }),
    chrome:      new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.10, metalness: 0.98 }),
    gold:        new THREE.MeshStandardMaterial({ color: 0xdca94f, roughness: 0.22, metalness: 0.90, bumpMap: T.brushed, bumpScale: 0.004 }),
    goldThread:  new THREE.MeshStandardMaterial({ color: 0xdca94f, roughness: 0.28, metalness: 0.88, bumpMap: T.shockThread, bumpScale: 0.022 }),
    steelThread: new THREE.MeshStandardMaterial({ color: 0xb8c2cc, roughness: 0.28, metalness: 0.88, bumpMap: T.shockThread, bumpScale: 0.022 }),
    brass:       new THREE.MeshStandardMaterial({ color: 0xc69444, roughness: 0.26, metalness: 0.88, bumpMap: T.brushed, bumpScale: 0.004 }),
    red:         new THREE.MeshPhysicalMaterial({ color: 0xb8241d, roughness: 0.26, metalness: 0.28, clearcoat: 0.72, clearcoatRoughness: 0.12 }),
    hemiOrange:  new THREE.MeshPhysicalMaterial({ color: 0xd94d18, roughness: 0.28, metalness: 0.24, clearcoat: 0.65, clearcoatRoughness: 0.14 }),
    castAlum:    new THREE.MeshStandardMaterial({ color: 0x8e959e, roughness: 0.52, metalness: 0.66, bumpMap: T.castMetal, bumpScale: 0.012 }),
    castIron:    new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.68, metalness: 0.52, bumpMap: T.castMetal, bumpScale: 0.016 }),
    bronze:      new THREE.MeshStandardMaterial({ color: 0xa47844, roughness: 0.30, metalness: 0.84, bumpMap: T.brushed, bumpScale: 0.004 }),
    carbon:      new THREE.MeshPhysicalMaterial({ map: T.carbonWeave, roughness: 0.30, metalness: 0.25, clearcoat: 0.65, clearcoatRoughness: 0.12 }),
    rotorMat:    new THREE.MeshStandardMaterial({ map: T.rotor.map, bumpMap: T.rotor.bumpMap, bumpScale: 0.018, roughness: 0.34, metalness: 0.86 }),
    filterTan:   new THREE.MeshStandardMaterial({ color: 0xd4b576, roughness: 0.86, metalness: 0.02, bumpMap: T.brushed, bumpScale: 0.012 }),
    glassClear:  new THREE.MeshPhysicalMaterial({ color: 0xe6f4ff, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.36, clearcoat: 1.0, bumpMap: T.flutedLens, bumpScale: 0.004 }),
    cycloneGlass:new THREE.MeshPhysicalMaterial({ color: 0xdff2fc, roughness: 0.10, metalness: 0.05, transparent: true, opacity: 0.38, clearcoat: 1.0 }),
    ledWhite:    new THREE.MeshStandardMaterial({ color: 0xfffaf0, emissive: 0xffe6b2, emissiveIntensity: 2.3, roughness: 0.12 }),
    ledAmber:    new THREE.MeshStandardMaterial({ color: 0xffc666, emissive: 0xffa02c, emissiveIntensity: 1.9, roughness: 0.14 }),
    ledCyan:     new THREE.MeshStandardMaterial({ color: 0xa4f0ff, emissive: 0x4ccce6, emissiveIntensity: 1.8, roughness: 0.16 }),
    plaqueHemi:  new THREE.MeshStandardMaterial({ map: T.plaqueHemi, roughness: 0.30, metalness: 0.65 }),
    plaqueSC:    new THREE.MeshStandardMaterial({ map: T.plaqueSC, roughness: 0.28, metalness: 0.70 }),
    plaqueEcu:   new THREE.MeshStandardMaterial({ map: T.plaqueEcu, roughness: 0.28, metalness: 0.72 }),
    plinthTop:   new THREE.MeshStandardMaterial({ map: T.plinthTop, roughness: 0.42, metalness: 0.45 }),
  };
}

/** True 3D helical coil spring geometry along Y (supports progressive variable pitch!). */
function makeHelix(radius, height, turns, tubeR, progressive = false, segs = 120) {
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const u = progressive ? Math.pow(t, 1.18) : t;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, (u - 0.5) * height, Math.sin(ang) * radius));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, tubeR, 10, false);
}

/** Pleated metallic-mesh conical air filter (LatheGeometry with crisp accordion pleats + machined end caps). */
function makePleatedCone(rTop, rBot, h, mat, capMat) {
  const grp = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const r = rBot + (rTop - rBot) * t + (i % 2 === 0 ? 0.009 : -0.005);
    pts.push(new THREE.Vector2(Math.max(0.01, r), (t - 0.5) * h));
  }
  grp.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.92, rTop * 1.04, 0.026, 22), capMat);
  cap.position.y = h * 0.5 + 0.012;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 0.76, rBot * 0.82, 0.05, 20), capMat);
  collar.position.y = -h * 0.5 - 0.022;
  grp.add(cap, collar);
  return grp;
}

// ============================================================================
// 1. OFF-ROAD TIRES (Sidewall raised lettering, beveled interlocking mud blocks,
//    deep-dish forged beadlock rim, split-Y concave spokes, drilled brake rotor & caliper)
// ============================================================================
const TIRE_SPECS = ['33×11.5R17', '35×12.5R17', '37×12.5R17', '40×13.5R17'];

function buildTireModel(lv, M) {
  const g = new THREE.Group();
  const outerR = [0.64, 0.70, 0.76, 0.81][lv] ?? 0.64;
  const width  = [0.40, 0.46, 0.52, 0.58][lv] ?? 0.40;
  const rimR   = outerR * (lv >= 3 ? 0.52 : 0.56);
  const hw = width * 0.5;

  // Sculpted anatomical carcass profile (LatheGeometry with smooth shoulder curvature)
  const prof = [
    new THREE.Vector2(rimR * 0.94, -hw * 0.78),
    new THREE.Vector2(rimR * 1.04, -hw * 0.95),
    new THREE.Vector2(rimR + (outerR - rimR) * 0.48, -hw * 1.02),
    new THREE.Vector2(outerR - 0.10, -hw * 0.97),
    new THREE.Vector2(outerR - 0.032, -hw * 0.82),
    new THREE.Vector2(outerR - 0.010, -hw * 0.44),
    new THREE.Vector2(outerR - 0.010,  hw * 0.44),
    new THREE.Vector2(outerR - 0.032,  hw * 0.82),
    new THREE.Vector2(outerR - 0.10,  hw * 0.97),
    new THREE.Vector2(rimR + (outerR - rimR) * 0.48,  hw * 1.02),
    new THREE.Vector2(rimR * 1.04,  hw * 0.95),
    new THREE.Vector2(rimR * 0.94,  hw * 0.78),
  ];
  const carcass = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), M.rubber);
  carcass.rotation.z = Math.PI / 2;
  g.add(carcass);

  // Embossed 512×512 sidewall lettering & molded radial-sipe ring on BOTH faces!
  const swTex = createTireSidewallTextures(TIRE_SPECS[lv], lv >= 2);
  const swMat = new THREE.MeshStandardMaterial({
    map: swTex.map, bumpMap: swTex.bumpMap, bumpScale: 0.022, roughness: 0.85, metalness: 0.03, side: THREE.DoubleSide,
  });
  const swGeo = new THREE.RingGeometry(rimR * 1.02, outerR - 0.065, 48);
  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(swGeo, swMat);
    sw.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    sw.position.x = side * (hw * 1.015);
    g.add(sw);
  }

  // Beveled, tapered interlocking mud-terrain tread blocks (flush-integrated — zero boxy gear teeth!)
  const lugCount = [32, 26, 24, 22][lv];
  const lugH = [0.020, 0.032, 0.044, 0.056][lv];
  const shGeo = rbox(width * 0.34, lugH, lv === 0 ? 0.062 : lv === 3 ? 0.092 : 0.078, 0.008, 2);
  const ctrGeo = rbox(width * 0.28, lugH * 0.85, lv === 0 ? 0.056 : 0.076, 0.008, 2);
  const clawGeo = rbox(0.032, lv >= 3 ? 0.11 : 0.082, lv >= 3 ? 0.068 : 0.052, 0.007, 2);

  for (let i = 0; i < lugCount; i++) {
    const ang = (i / lugCount) * Math.PI * 2;
    const r = outerR - 0.012 + lugH * 0.28;
    for (const side of [-1, 1]) {
      const a = ang + (side > 0 ? Math.PI / lugCount : 0);
      const sh = new THREE.Mesh(shGeo, M.rubberDark);
      sh.position.set(side * (hw * 0.56), Math.cos(a) * r, Math.sin(a) * r);
      sh.rotation.x = a;
      sh.rotation.y = side * (lv === 0 ? 0.16 : 0.30);
      g.add(sh);
    }
    const ctr = new THREE.Mesh(ctrGeo, M.rubberDark);
    ctr.position.set((i % 2 === 0 ? 1 : -1) * 0.032, Math.cos(ang + 0.04) * (r - 0.002), Math.sin(ang + 0.04) * (r - 0.002));
    ctr.rotation.x = ang + 0.04;
    ctr.rotation.y = i % 2 === 0 ? 0.24 : -0.24;
    g.add(ctr);

    if (lv >= 1) {
      const sr = outerR - 0.086;
      for (const side of [-1, 1]) {
        const claw = new THREE.Mesh(clawGeo, M.rubberDark);
        claw.position.set(side * (hw * 0.95), Math.cos(ang) * sr, Math.sin(ang) * sr);
        claw.rotation.x = ang;
        g.add(claw);
      }
    }
  }

  // Deep-dish lathe-turned forged wheel barrel
  const rimMat = lv === 0 ? M.alloy : lv === 1 ? M.gunmetal : M.matteBlack;
  const barrelProf = [
    new THREE.Vector2(rimR * 0.96, -hw * 0.78),
    new THREE.Vector2(rimR * 0.88, -hw * 0.76),
    new THREE.Vector2(rimR * 0.86, -hw * 0.10),
    new THREE.Vector2(rimR * 0.86,  hw * 0.58),
    new THREE.Vector2(rimR * 0.95,  hw * 0.80),
    new THREE.Vector2(rimR * 0.98,  hw * 0.78),
  ];
  const barrel = new THREE.Mesh(new THREE.LatheGeometry(barrelProf, 40), rimMat);
  barrel.rotation.z = Math.PI / 2;
  g.add(barrel);

  // Cross-drilled & slotted cast-iron brake rotor + sculpted multi-piston brake caliper!
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.74, rimR * 0.74, 0.032, 36), M.rotorMat);
  rotor.rotation.z = Math.PI / 2;
  const caliper = new THREE.Mesh(rbox(0.115, rimR * 0.44, rimR * 0.23, 0.022, 3), lv >= 3 ? M.gold : M.red);
  caliper.position.set(0.01, rimR * 0.46, -rimR * 0.25);
  caliper.rotation.x = 0.48;
  g.add(rotor, caliper);

  // Outer forged beadlock lip ring + perimeter hex bolts (Lv 2 brass / Lv 3 anodized gold)
  const ringMat = lv === 0 ? M.alloy : lv === 1 ? M.red : lv === 2 ? M.brass : M.gold;
  for (const side of [-1, 1]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(rimR * 0.95, lv >= 2 ? 0.044 : 0.024, 16, 44), ringMat);
    lip.rotation.y = Math.PI / 2;
    lip.position.x = side * (hw * 0.80);
    g.add(lip);
  }
  if (lv >= 2) {
    const bolts = lv === 2 ? 16 : 20;
    const boltGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.034, 6);
    boltGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * Math.PI * 2;
      const br = rimR * 0.945;
      for (const side of [-1, 1]) {
        const b = new THREE.Mesh(boltGeo, M.chrome);
        b.position.set(side * (hw * 0.88), Math.cos(a) * br, Math.sin(a) * br);
        g.add(b);
      }
    }
  }

  // Sculpted beveled concave split-Y forged spokes
  const spokeCount = lv >= 3 ? 6 : 5;
  const armGeo = rbox(0.040, rimR * 0.72, 0.040, 0.009, 2);
  const spokeMat = lv === 0 ? M.alloy : lv === 1 ? M.steel : lv === 2 ? M.gunmetal : M.alloy;
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / spokeCount) * Math.PI * 2;
    for (const side of [-1, 1]) {
      for (const fork of [-1, 1]) {
        const grp = new THREE.Group();
        grp.rotation.x = a;
        const arm = new THREE.Mesh(armGeo, spokeMat);
        arm.position.set(side * (hw * 0.44), rimR * 0.47, fork * 0.036);
        arm.rotation.x = fork * 0.15;
        arm.rotation.z = -side * 0.16;
        grp.add(arm);
        g.add(grp);
      }
    }
  }

  // Machined center hub, countersunk lug ring & 5 chrome lug nuts
  const hubMat = lv === 3 ? M.gold : lv === 2 ? M.brass : M.gunmetal;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.27, rimR * 0.30, width * 0.62 + (lv >= 3 ? 0.08 : 0), 24), hubMat);
  hub.rotation.z = Math.PI / 2;
  g.add(hub);
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.135, rimR * 0.155, 0.044, 20), M.matteBlack);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * (hw * 0.66 + (lv >= 3 ? 0.04 : 0));
    const capRing = new THREE.Mesh(new THREE.TorusGeometry(rimR * 0.138, 0.009, 8, 22), M.brass);
    capRing.rotation.y = Math.PI / 2;
    capRing.position.x = side * (hw * 0.70 + (lv >= 3 ? 0.04 : 0));
    g.add(cap, capRing);
  }
  const lugNutGeo = new THREE.CylinderGeometry(0.019, 0.019, 0.048, 6);
  lugNutGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    for (const side of [-1, 1]) {
      const nut = new THREE.Mesh(lugNutGeo, M.chrome);
      nut.position.set(side * (hw * 0.60), Math.cos(a) * rimR * 0.20, Math.sin(a) * rimR * 0.20);
      g.add(nut);
    }
  }

  g.rotation.y = 0.62;
  g.position.y = -0.02;
  return enableShadows(g);
}

// ============================================================================
// 2. SUSPENSION LIFT (CNC-threaded coilover body, dual-rate helical springs, spanner collars,
//    Heim joints, braided stainless line with AN-8 fittings, bypass reservoir & cast portal hub)
// ============================================================================
function buildLiftModel(lv, M) {
  const g = new THREE.Group();
  const h = [0.98, 1.18, 1.38, 1.54][lv] ?? 1.0;
  const coilR = [0.22, 0.24, 0.255, 0.27][lv];
  const coilMat = lv === 0 ? M.matteBlack : lv === 3 ? M.gold : M.red;

  // Dual-rate coilover springs on Lv 3 (tight tender spring + main coil), progressive spring on Lv 0..2
  if (lv >= 3) {
    const upper = new THREE.Mesh(makeHelix(coilR, h * 0.24, 4.0, 0.036, false, 72), M.matteBlack);
    upper.position.y = h * 0.28;
    const lower = new THREE.Mesh(makeHelix(coilR, h * 0.46, 5.5, 0.044, false, 96), M.gold);
    lower.position.y = -h * 0.07;
    const slider = new THREE.Mesh(new THREE.CylinderGeometry(coilR + 0.050, coilR + 0.050, 0.068, 28), M.gunmetal);
    slider.position.y = h * 0.16;
    g.add(upper, lower, slider);
  } else {
    const spring = new THREE.Mesh(makeHelix(coilR, h * 0.68, [5.5, 6.5, 7.5][lv], [0.033, 0.038, 0.042][lv], lv >= 2), coilMat);
    spring.position.y = 0.05;
    g.add(spring);
  }

  // CNC ACME-threaded coilover body + mirror-chrome damper shaft
  const bodyMat = lv === 0 ? M.matteBlack : lv === 3 ? M.goldThread : M.steelThread;
  const shockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.090, 0.090, h * 0.48, 28), bodyMat);
  shockBody.position.y = h * 0.16;
  const sealHead = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.092, 0.055, 24), lv >= 2 ? M.red : M.gunmetal);
  sealHead.position.y = -h * 0.08;
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, h * 0.48, 20), M.chrome);
  piston.position.y = -h * 0.18;
  g.add(shockBody, sealHead, piston);

  // Knurled anodized spanner preload collars + urethane jounce bumper (Lv 1+)
  if (lv >= 1) {
    const colMat = lv === 3 ? M.matteBlack : lv === 2 ? M.red : M.brass;
    for (const cy of [h * 0.37, h * 0.32]) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.036, 12), colMat);
      collar.position.y = cy;
      g.add(collar);
    }
    const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.082, 0.11, 18), lv >= 3 ? M.hemiOrange : M.red);
    bump.position.y = -h * 0.14;
    g.add(bump);
  }

  // Beveled billet spring perches + spherical Heim-joint top/bottom mounts with misalignment spacers
  const perchMat = lv >= 3 ? M.gold : lv >= 1 ? M.gunmetal : M.matteBlack;
  const topPerch = new THREE.Mesh(new THREE.CylinderGeometry(coilR + 0.058, coilR + 0.034, 0.065, 28), perchMat);
  topPerch.position.y = h * 0.41;
  const botPerch = new THREE.Mesh(new THREE.CylinderGeometry(coilR + 0.034, coilR + 0.064, 0.065, 28), perchMat);
  botPerch.position.y = -h * 0.31;
  g.add(topPerch, botPerch);

  for (const ey of [h * 0.50, -h * 0.44]) {
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.025, 14, 24), M.gunmetal);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), M.chrome);
    const spacer = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.11, 14), M.steel);
    spacer.rotation.x = Math.PI / 2;
    eye.position.y = ball.position.y = spacer.position.y = ey;
    g.add(eye, ball, spacer);
  }

  // External piggyback nitrogen bypass reservoir + billet dual clamp + braided steel hose + AN-8 hex fittings (Lv 2+)
  if (lv >= 2) {
    const resX = coilR + 0.24;
    const resMat = lv === 3 ? M.gold : M.alloy;
    const resBody = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, h * 0.48, 28), resMat);
    resBody.position.set(resX, h * 0.12, 0);
    // Billet CNC dual clamp bridge tying reservoir cleanly to coilover
    const bridge = new THREE.Mesh(rbox(resX * 0.92, 0.055, 0.065, 0.012, 2), M.matteBlack);
    bridge.position.set(resX * 0.5, h * 0.24, 0);
    g.add(resBody, bridge);

    for (const cy of [h * 0.37, -h * 0.13]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.090, 0.090, 0.052, 24), lv === 3 ? M.matteBlack : M.red);
      cap.position.set(resX, cy, 0);
      g.add(cap);
    }
    // Knurled compression clicker dial + Schrader valve cap
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.060, 12), M.red);
    dial.position.set(resX, h * 0.42, 0);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.045, 8), M.brass);
    valve.position.set(resX, -h * 0.175, 0);
    g.add(dial, valve);

    if (lv >= 3) {
      for (let f = 0; f < 6; f++) {
        const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.016, 26), M.matteBlack);
        fin.position.set(resX, -h * 0.04 + f * 0.064, 0);
        g.add(fin);
      }
    }
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, h * 0.34, 0),
      new THREE.Vector3(resX * 0.52, h * 0.48, 0.04),
      new THREE.Vector3(resX, h * 0.38, 0),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 26, 0.022, 10, false), M.steel));
    // AN-8 anodized hex hose fittings
    for (const [fx, fy] of [[0.11, h * 0.36], [resX, h * 0.385]]) {
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.042, 6), M.red);
      nut.position.set(fx, fy, 0.01);
      g.add(nut);
    }

    if (lv === 2) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.90, 18), M.red);
      arm.rotation.z = Math.PI / 2 - 0.16;
      arm.position.set(-0.22, -h * 0.42, 0.04);
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.12, 18), M.matteBlack);
      bush.rotation.x = Math.PI / 2;
      bush.position.set(-0.62, -h * 0.49, 0.04);
      g.add(arm, bush);
    } else {
      // Cast-iron & gold-billet Portal Axle Drop Box with beveled housing, perimeter bolts & 6-stud hub!
      const pBox = new THREE.Mesh(rbox(0.36, 0.44, 0.22, 0.04, 3), M.castIron);
      pBox.position.set(-0.21, -h * 0.42, 0);
      const pUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.26, 22), M.castAlum);
      pUpper.rotation.x = Math.PI / 2;
      pUpper.position.set(-0.21, -h * 0.30, 0);
      const pLower = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.28, 24), M.gold);
      pLower.rotation.x = Math.PI / 2;
      pLower.position.set(-0.21, -h * 0.54, 0);
      const studGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.07, 6);
      studGeo.rotateX(Math.PI / 2);
      for (let s = 0; s < 6; s++) {
        const sa = (s / 6) * Math.PI * 2;
        const stud = new THREE.Mesh(studGeo, M.chrome);
        stud.position.set(-0.21 + Math.cos(sa) * 0.115, -h * 0.54 + Math.sin(sa) * 0.115, 0.15);
        g.add(stud);
      }
      g.add(pBox, pUpper, pLower);
    }
  }

  g.scale.setScalar(1.36 / Math.max(1.22, h));
  g.position.y = -0.02;
  return enableShadows(g);
}

// ============================================================================
// 3. POWERTRAIN & 4L (Sculpted beveled V6/V8, cast timing cover, arched intake runners,
//    mandrel-bent headers, serpentine pulley belt, embossed plaques & ribbed 4:1 transfer case)
// ============================================================================
function buildPowertrainModel(lv, M) {
  const g = new THREE.Group();
  const isV8 = lv >= 3;
  const blockLen = isV8 ? 1.16 : 0.92;
  const bankCyls = isV8 ? 4 : 3;

  // Sculpted beveled V-block + finned sump oil pan + cast front timing chain cover
  const block = new THREE.Mesh(rbox(0.54, 0.38, blockLen, 0.045, 3), lv >= 3 ? M.castIron : M.castAlum);
  block.position.y = -0.08;
  const pan = new THREE.Mesh(rbox(0.42, 0.17, blockLen * 0.88, 0.035, 3), M.matteBlack);
  pan.position.y = -0.34;
  const panFlange = new THREE.Mesh(rbox(0.48, 0.034, blockLen * 0.94, 0.010, 2), M.steel);
  panFlange.position.y = -0.26;
  const timingCover = new THREE.Mesh(rbox(0.46, 0.36, 0.10, 0.036, 3), M.castAlum);
  timingCover.position.set(0, -0.06, blockLen * 0.5 + 0.02);
  g.add(block, pan, panFlange, timingCover);

  // V-angle cylinder heads, beveled finned valve covers with bolt bosses, & curved mandrel-bent exhaust headers
  const coverMat = lv === 3 ? M.hemiOrange : lv === 2 ? M.red : lv === 1 ? M.gunmetal : M.matteBlack;
  const headerMat = lv >= 3 ? M.bronze : lv >= 2 ? M.chrome : M.steel;
  for (const side of [-1, 1]) {
    const bank = new THREE.Group();
    bank.position.set(side * 0.25, 0.13, 0);
    bank.rotation.z = -side * 0.56;
    const head = new THREE.Mesh(rbox(0.24, 0.19, blockLen * 0.96, 0.026, 3), M.castAlum);
    const cover = new THREE.Mesh(rbox(0.21, 0.11, blockLen * 0.90, 0.030, 3), coverMat);
    cover.position.y = 0.14;
    bank.add(head, cover);
    // Machined cooling ribs + perimeter bolts along valve cover
    for (let r = -1; r <= 1; r++) {
      const rib = new THREE.Mesh(rbox(0.016, 0.018, blockLen * 0.80, 0.004, 2), lv >= 2 ? M.chrome : M.alloy);
      rib.position.set(r * 0.052, 0.198, 0);
      bank.add(rib);
    }
    for (let b = 0; b < bankCyls; b++) {
      const bz = ((b / (bankCyls - 1)) - 0.5) * (blockLen * 0.72);
      const coilPack = new THREE.Mesh(rbox(0.055, 0.034, 0.065, 0.008, 2), M.matteBlack);
      coilPack.position.set(0, 0.205, bz);
      bank.add(coilPack);
    }
    if (side === 1) {
      const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.042, 16), M.gold);
      oilCap.position.set(0, 0.218, blockLen * 0.32);
      bank.add(oilCap);
    }
    g.add(bank);

    // Curved mandrel-bent tubular exhaust headers sweeping smoothly down into merged collector flange!
    const collectorZ = -blockLen * 0.34;
    for (let c = 0; c < bankCyls; c++) {
      const cz = ((c / (bankCyls - 1)) - 0.5) * (blockLen * 0.72);
      const hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.35,  0.09, cz),
        new THREE.Vector3(side * 0.54,  0.04, cz - 0.03),
        new THREE.Vector3(side * 0.55, -0.12, cz * 0.52 + collectorZ * 0.48),
        new THREE.Vector3(side * 0.46, -0.18, collectorZ),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 22, 0.029, 12, false), headerMat));
    }
    const collector = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.26, 18), headerMat);
    collector.rotation.x = Math.PI / 2;
    collector.position.set(side * 0.46, -0.18, collectorZ - 0.11);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.024, 6), M.gunmetal);
    flange.rotation.x = Math.PI / 2;
    flange.position.set(side * 0.46, -0.18, collectorZ - 0.24);
    g.add(collector, flange);
  }

  // Front harmonic balancer, ribbed accessory pulleys, alternator housing & serpentine belt loop!
  const fz = blockLen * 0.5 + 0.09;
  const pulleys = [
    [0, -0.16, 0.135, M.gunmetal],
    [0.21, 0.11, 0.078, M.alloy],
    [-0.21, 0.10, 0.084, M.alloy],
    [0, 0.05, 0.062, M.steel],
  ];
  for (const [px, py, pr, pMat] of pulleys) {
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.052, 26), pMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(px, py, fz);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(pr * 0.30, pr * 0.30, 0.068, 6), M.chrome);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(px, py, fz);
    g.add(rim, bolt);
  }
  // Ribbed alternator cylinder tucked behind upper-left pulley
  const alt = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.16, 18), M.castAlum);
  alt.rotation.x = Math.PI / 2;
  alt.position.set(0.22, 0.11, fz - 0.12);
  g.add(alt);
  const beltCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.295, fz),
    new THREE.Vector3(0.26, 0.11, fz),
    new THREE.Vector3(0, 0.12, fz),
    new THREE.Vector3(-0.27, 0.10, fz),
  ], true);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 44, 0.015, 8, true), M.rubberDark));

  // Sculpted arched intake runners + performance induction per level!
  for (let c = 0; c < bankCyls; c++) {
    const cz = ((c / (bankCyls - 1)) - 0.5) * (blockLen * 0.68);
    for (const side of [-1, 1]) {
      const rCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.16, 0.22, cz),
        new THREE.Vector3(side * 0.12, 0.34, cz),
        new THREE.Vector3(0, 0.36, cz),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 12, 0.032, 10, false), lv >= 3 ? M.castAlum : M.matteBlack));
    }
  }

  if (lv === 0) {
    // Stock curved Pentastar V6 composite plenum + throttle body
    const plenum = new THREE.Mesh(rbox(0.32, 0.14, blockLen * 0.78, 0.048, 3), M.matteBlack);
    plenum.position.y = 0.36;
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.14, 18), M.alloy);
    tb.rotation.x = Math.PI / 2;
    tb.position.set(0, 0.36, blockLen * 0.44);
    g.add(plenum, tb);
  } else if (lv === 1) {
    // Tuned ECU + Mandrel-bent aluminum Cold-Air Intake with Pleated Cone Filter!
    const plenum = new THREE.Mesh(rbox(0.34, 0.15, blockLen * 0.78, 0.042, 3), M.gunmetal);
    plenum.position.y = 0.36;
    const cai = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.36, blockLen * 0.38),
      new THREE.Vector3(0.24, 0.39, blockLen * 0.38),
      new THREE.Vector3(0.42, 0.36, blockLen * 0.14),
    ]), 22, 0.048, 16, false), M.alloy);
    const cone = makePleatedCone(0.072, 0.108, 0.22, M.red, M.chrome);
    cone.rotation.z = -Math.PI / 2;
    cone.rotation.y = 0.42;
    cone.position.set(0.54, 0.35, blockLen * 0.04);
    // Embossed gold ECU unit mounted cleanly beside plenum
    const ecu = new THREE.Mesh(rbox(0.22, 0.055, 0.28, 0.012, 2), M.matteBlack);
    ecu.position.set(-0.34, 0.39, -0.06);
    const ecuFace = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.10), M.plaqueEcu);
    ecuFace.rotation.x = -Math.PI / 2;
    ecuFace.rotation.z = Math.PI / 2;
    ecuFace.position.set(-0.34, 0.419, -0.06);
    g.add(plenum, cai, cone, ecu, ecuFace);
  } else if (lv === 2) {
    // Finned Cast-Alloy Twin-Screw Supercharger Blower + Snout Drive + Embossed Plaque + Red Charge Pipe
    const blower = new THREE.Mesh(rbox(0.38, 0.20, blockLen * 0.78, 0.055, 3), M.alloy);
    blower.position.y = 0.40;
    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(rbox(0.41, 0.016, blockLen * 0.72, 0.004, 2), M.chrome);
      fin.position.set(0, 0.34 + (f + 2) * 0.028, 0);
      g.add(fin);
    }
    const scPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.12), M.plaqueSC);
    scPlaque.rotation.x = -Math.PI / 2;
    scPlaque.rotation.z = Math.PI / 2;
    scPlaque.position.set(0, 0.502, 0);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.084, 0.36, 22), M.alloy);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.41, blockLen * 0.46);
    const scPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.056, 24), M.red);
    scPulley.rotation.x = Math.PI / 2;
    scPulley.position.set(0, 0.41, blockLen * 0.64);
    const chargePipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.14, 0.40, -0.20),
      new THREE.Vector3(0.42, 0.42, -0.18),
      new THREE.Vector3(0.46, 0.35, 0.16),
    ]), 20, 0.046, 14, false), M.red);
    g.add(blower, scPlaque, snout, scPulley, chargePipe);
  } else {
    // Hemi 392 V8: Sculpted Carbon & Brass Cross-Ram Intake Plenum + "392 HEMI" Plaque + Brushed Throttle Body + Side Cone Intake!
    const plenum = new THREE.Mesh(rbox(0.42, 0.18, blockLen * 0.82, 0.052, 3), M.carbon);
    plenum.position.y = 0.40;
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.14), M.plaqueHemi);
    plaque.rotation.x = -Math.PI / 2;
    plaque.rotation.z = Math.PI / 2;
    plaque.position.set(0, 0.492, 0);
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.16, 20), M.alloy);
    tb.rotation.x = Math.PI / 2;
    tb.position.set(0, 0.40, blockLen * 0.46);
    // Swept side-mount polished aluminum intake elbow + single realistic pleated conical filter (zero bug-eye look!)
    const elbow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.40, blockLen * 0.50),
      new THREE.Vector3(0.18, 0.40, blockLen * 0.62),
      new THREE.Vector3(0.36, 0.36, blockLen * 0.50),
    ]), 20, 0.054, 16, false), M.chrome);
    const cone = makePleatedCone(0.068, 0.106, 0.22, M.hemiOrange, M.gold);
    cone.rotation.z = -Math.PI / 2 + 0.2;
    cone.rotation.y = -0.65;
    cone.position.set(0.46, 0.33, blockLen * 0.38);
    g.add(plenum, plaque, tb, elbow, cone);
  }

  // Ribbed bellhousing & heavy-duty 4:1 Rock-Trac Transfer Case behind engine (Lv 1+)
  if (lv >= 1) {
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.26, 24), M.castAlum);
    bell.rotation.x = Math.PI / 2;
    bell.position.set(0, -0.08, -blockLen * 0.5 - 0.12);
    const tc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.28, 22), lv >= 3 ? M.gold : M.gunmetal);
    tc.rotation.x = Math.PI / 2;
    tc.position.set(0, -0.08, -blockLen * 0.5 - 0.36);
    const tcDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 18), lv >= 2 ? M.red : M.castAlum);
    tcDrop.rotation.x = Math.PI / 2;
    tcDrop.position.set(0.18, -0.20, -blockLen * 0.5 - 0.37);
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 14), M.steel);
    yoke.rotation.x = Math.PI / 2;
    yoke.position.set(0, -0.08, -blockLen * 0.5 - 0.52);
    g.add(bell, tc, tcDrop, yoke);
  }

  // Dramatic 3/4 side-front showroom angle so headers, V-bank, pulleys, plaque & transfer case shine!
  g.scale.setScalar(0.88);
  g.rotation.y = 0.72;
  return enableShadows(g);
}

// ============================================================================
// 4. RAISED SNORKEL (Contoured oval-section ARB-style molded LLDPE body, Heritage Green fender cowling,
//    ribbed bellows coupler, stainless hose clamps & turbine cyclone pre-cleaner head)
// ============================================================================
function buildSnorkelModel(lv, M) {
  const g = new THREE.Group();

  if (lv === 0) {
    // Factory under-hood airbox with beveled lid, metal latch clips, visible pleated filter & ribbed intake bellows
    const box = new THREE.Mesh(rbox(0.76, 0.42, 0.54, 0.045, 3), M.lldpeBlack);
    box.position.y = -0.07;
    const lid = new THREE.Mesh(rbox(0.80, 0.095, 0.58, 0.032, 3), M.matteBlack);
    lid.position.y = 0.17;
    for (const cx of [-0.26, 0.26]) {
      const clip = new THREE.Mesh(rbox(0.055, 0.11, 0.032, 0.008, 2), M.steel);
      clip.position.set(cx, 0.11, 0.285);
      g.add(clip);
    }
    for (let k = -5; k <= 5; k++) {
      const pleat = new THREE.Mesh(rbox(0.022, 0.15, 0.36, 0.004, 2), M.filterTan);
      pleat.position.set(k * 0.044, 0.10, 0.10);
      g.add(pleat);
    }
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.50, 22), M.rubber);
    duct.rotation.z = Math.PI / 2;
    duct.position.set(0.56, 0.04, 0);
    for (let i = 0; i < 5; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.015, 10, 24), i === 0 ? M.brass : M.rubberDark);
      rib.rotation.y = Math.PI / 2;
      rib.position.set(0.40 + i * 0.065, 0.04, 0);
      g.add(rib);
    }
    g.add(box, lid, duct);
    g.rotation.y = -0.42;
    return enableShadows(g);
  }

  // Sculpted Heritage Expedition Green curved Wrangler fender & lower A-pillar section for authentic context!
  const fender = new THREE.Mesh(rbox(0.12, 0.44, 0.72, 0.035, 3), M.bodyGreen);
  fender.position.set(-0.32, -0.52, 0.18);
  fender.rotation.y = 0.14;
  const cowlTrim = new THREE.Mesh(rbox(0.13, 0.06, 0.70, 0.014, 2), M.matteBlack);
  cowlTrim.position.set(-0.32, -0.29, 0.18);
  cowlTrim.rotation.y = 0.14;
  g.add(fender, cowlTrim);

  // Molded ergonomic oval-section fender intake duct + sweeping A-pillar riser
  const bodyPod = new THREE.Mesh(rbox(0.22, 0.22, 0.56, 0.065, 3), M.lldpeBlack);
  bodyPod.position.set(-0.18, -0.48, 0.20);
  bodyPod.rotation.y = 0.14;
  g.add(bodyPod);

  const tubePts = [
    new THREE.Vector3(-0.16, -0.48,  0.22),
    new THREE.Vector3( 0.04, -0.44,  0.24),
    new THREE.Vector3( 0.16, -0.24,  0.18),
    new THREE.Vector3( 0.18,  0.10,  0.03),
    new THREE.Vector3( 0.18,  0.48, -0.14),
    new THREE.Vector3( 0.18,  0.69, -0.20),
  ];
  const curve = new THREE.CatmullRomCurve3(tubePts);
  const riser = new THREE.Mesh(new THREE.TubeGeometry(curve, 52, lv === 2 ? 0.094 : 0.084, 20, false), M.lldpeBlack);
  g.add(riser);

  // Ribbed silicone flex bellows + dual stainless/brass worm-gear clamps & billet A-pillar mount bracket
  const clampMat = lv === 2 ? M.gold : M.brass;
  for (const t of [0.32, 0.64, 0.88]) {
    const pos = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    if (t === 0.32 && lv === 2) {
      // Ribbed waterproof silicone bellows coupler + twin brass clamps
      const bellows = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.13, 22), M.hemiOrange);
      bellows.position.copy(pos);
      bellows.quaternion.copy(q);
      g.add(bellows);
      for (const off of [-0.055, 0.055]) {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.012, 8, 22), M.gold);
        band.position.copy(pos).addScaledVector(tan, off);
        band.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)));
        g.add(band);
      }
    } else {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.044, 22), clampMat);
      band.position.copy(pos);
      band.quaternion.copy(q);
      g.add(band);
    }
  }

  const topPos = tubePts[tubePts.length - 1];
  if (lv === 1) {
    // Sculpted beveled forward-facing ram-air intake scoop with angled stainless louver slats
    const scoop = new THREE.Mesh(rbox(0.25, 0.23, 0.34, 0.045, 3), M.lldpeBlack);
    scoop.position.set(topPos.x, topPos.y + 0.09, topPos.z + 0.06);
    const bezel = new THREE.Mesh(rbox(0.24, 0.21, 0.036, 0.012, 2), M.gunmetal);
    bezel.position.set(topPos.x, topPos.y + 0.09, topPos.z + 0.215);
    g.add(scoop, bezel);
    for (let s = -2; s <= 2; s++) {
      const slat = new THREE.Mesh(rbox(0.195, 0.014, 0.024, 0.004, 2), M.steel);
      slat.position.set(topPos.x, topPos.y + 0.09 + s * 0.035, topPos.z + 0.234);
      slat.rotation.x = 0.28;
      g.add(slat);
    }
  } else {
    // Lv 2: Centrifugal Cyclone Pre-Cleaner Head (clear polycarbonate sediment bowl, turbine impeller vanes, dome lid & brass wingnut!)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.09, 24), M.gold);
    collar.position.set(topPos.x, topPos.y + 0.04, topPos.z);
    const baseDish = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.11, 0.065, 28), M.lldpeBlack);
    baseDish.position.set(topPos.x, topPos.y + 0.085, topPos.z);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.20, 0.23, 32), M.cycloneGlass);
    bowl.position.set(topPos.x, topPos.y + 0.21, topPos.z);
    const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.20, 20), M.gunmetal);
    innerCore.position.set(topPos.x, topPos.y + 0.21, topPos.z);
    const capProf = [
      new THREE.Vector2(0.01, 0.065),
      new THREE.Vector2(0.18, 0.058),
      new THREE.Vector2(0.285, 0.022),
      new THREE.Vector2(0.290, 0),
      new THREE.Vector2(0.255, 0),
    ];
    const cap = new THREE.Mesh(new THREE.LatheGeometry(capProf, 32), M.lldpeBlack);
    cap.position.set(topPos.x, topPos.y + 0.325, topPos.z);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.052, 6), M.gold);
    nut.position.set(topPos.x, topPos.y + 0.40, topPos.z);
    const wing = new THREE.Mesh(rbox(0.11, 0.028, 0.022, 0.008, 2), M.gold);
    wing.position.set(topPos.x, topPos.y + 0.425, topPos.z);

    // Sculpted spinning turbine vortex impeller inside clear polycarbonate bowl
    const vanes = new THREE.Group();
    vanes.position.set(topPos.x, topPos.y + 0.21, topPos.z);
    vanes.userData.spinSpeed = 2.6;
    for (let v = 0; v < 8; v++) {
      const a = (v / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(rbox(0.145, 0.135, 0.016, 0.004, 2), M.hemiOrange);
      blade.position.set(Math.cos(a) * 0.105, 0, Math.sin(a) * 0.105);
      blade.rotation.y = a + 0.55;
      blade.rotation.z = 0.38;
      vanes.add(blade);
    }
    g.add(collar, baseDish, bowl, innerCore, cap, nut, wing, vanes);
  }

  g.scale.setScalar(0.84);
  g.position.y = -0.06;
  g.rotation.y = -0.35;
  return enableShadows(g);
}

// ============================================================================
// 5. LIGHTBAR & SCANNER (CNC finned aero housing, parabolic chrome reflector cups,
//    fluted polycarbonate optical cover, gusseted header rack & faceted Expedition Scanner Dome)
// ============================================================================
function buildLightbarModel(lv, M) {
  const g = new THREE.Group();

  if (lv === 0) {
    // Pair of iconic round Wrangler JL multi-element LED headlamps with brass bezels & parabolic bowls
    const bar = new THREE.Mesh(rbox(1.24, 0.085, 0.12, 0.024, 3), M.matteBlack);
    bar.position.y = -0.26;
    g.add(bar);
    const dishProf = [new THREE.Vector2(0.04, -0.08), new THREE.Vector2(0.16, -0.05), new THREE.Vector2(0.24, 0.02)];
    const dishGeo = new THREE.LatheGeometry(dishProf, 28);
    dishGeo.rotateX(Math.PI / 2);
    for (const sx of [-0.42, 0.42]) {
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.24, 0.24, 32), M.matteBlack);
      housing.rotation.x = Math.PI / 2;
      housing.position.set(sx, 0.05, -0.03);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.278, 0.020, 12, 32), M.brass);
      bezel.position.set(sx, 0.05, 0.09);
      const reflector = new THREE.Mesh(dishGeo, M.chrome);
      reflector.position.set(sx, 0.05, 0.06);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.017, 10, 32), M.ledWhite);
      halo.position.set(sx, 0.05, 0.094);
      const proj = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 14), M.ledWhite);
      proj.position.set(sx, 0.05, 0.065);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.268, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.32), M.glassClear);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(sx, 0.05, -0.10);
      const stalk = new THREE.Mesh(rbox(0.09, 0.16, 0.09, 0.016, 2), M.gunmetal);
      stalk.position.set(sx, -0.18, -0.02);
      g.add(housing, bezel, reflector, halo, proj, lens, stalk);
    }
    return enableShadows(g);
  }

  // Unified tubular A-pillar & windshield header mounting cage (zero floating components!)
  const barW = lv === 2 ? 1.66 : 1.46;
  const barH = lv === 2 ? 0.22 : 0.155;
  const framePts = [
    new THREE.Vector3(-barW * 0.52, -0.46, 0.12),
    new THREE.Vector3(-barW * 0.50,  0.04, 0.0),
    new THREE.Vector3(-barW * 0.45,  0.10, 0.0),
    new THREE.Vector3( barW * 0.45,  0.10, 0.0),
    new THREE.Vector3( barW * 0.50,  0.04, 0.0),
    new THREE.Vector3( barW * 0.52, -0.46, 0.12),
  ];
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(framePts), 44, 0.030, 12, false), M.matteBlack));

  // Beveled extruded-aluminum aero lightbar housing with deep rear cooling fins & bolted end-caps
  const housing = new THREE.Mesh(rbox(barW, barH, 0.19, 0.032, 3), M.matteBlack);
  housing.position.y = 0.08;
  g.add(housing);
  for (let f = 0; f < (lv === 2 ? 5 : 3); f++) {
    const fy = 0.08 - barH * 0.34 + (f / (lv === 2 ? 4 : 2)) * barH * 0.68;
    const fin = new THREE.Mesh(rbox(barW * 0.94, 0.015, 0.065, 0.004, 2), M.gunmetal);
    fin.position.set(0, fy, -0.115);
    g.add(fin);
  }

  // True parabolic chrome reflector bowls behind every glowing LED emitter + fluted clear optical cover!
  const cols = lv === 2 ? 14 : 12;
  const rows = lv === 2 ? 2 : 1;
  const cellW = (barW - 0.18) / cols;
  const cupProf = [new THREE.Vector2(0.008, -0.014), new THREE.Vector2(cellW * 0.36, 0.012)];
  const cupGeo = new THREE.LatheGeometry(cupProf, 14);
  cupGeo.rotateX(Math.PI / 2);
  const emitterGeo = new THREE.SphereGeometry(cellW * 0.18, 10, 8);

  for (let r = 0; r < rows; r++) {
    const cy = rows === 1 ? 0.08 : 0.08 + (r === 0 ? -0.046 : 0.046);
    for (let c = 0; c < cols; c++) {
      const cx = ((c + 0.5) / cols - 0.5) * (barW - 0.18);
      const cup = new THREE.Mesh(cupGeo, M.chrome);
      cup.position.set(cx, cy, 0.082);
      const isAmber = lv === 2 && (c === 0 || c === 1 || c === cols - 1 || c === cols - 2);
      const em = new THREE.Mesh(emitterGeo, isAmber ? M.ledAmber : M.ledWhite);
      em.position.set(cx, cy, 0.084);
      g.add(cup, em);
    }
  }
  const coverGlass = new THREE.Mesh(rbox(barW - 0.10, barH - 0.045, 0.018, 0.006, 2), M.glassClear);
  coverGlass.position.set(0, 0.08, 0.104);
  g.add(coverGlass);

  // CNC-machined brass/gold gusseted side brackets with stainless Torx bolts
  for (const sx of [-1, 1]) {
    const br = new THREE.Mesh(rbox(0.055, 0.24, 0.15, 0.012, 2), lv === 2 ? M.gold : M.brass);
    br.position.set(sx * (barW * 0.5 + 0.018), 0.02, 0);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.075, 6), M.chrome);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(sx * (barW * 0.5 + 0.032), 0.08, 0);
    const foot = new THREE.Mesh(rbox(0.18, 0.048, 0.20, 0.012, 2), M.gunmetal);
    foot.position.set(sx * (barW * 0.52), -0.47, 0.12);
    g.add(br, bolt, foot);
  }

  if (lv === 1) {
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.195, 0.095, 28), M.gunmetal);
    puck.position.set(0, 0.205, -0.02);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.015, 10, 28), M.ledAmber);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.252, -0.02);
    g.add(puck, ring);
  } else {
    // Lv 2: Twin beveled A-pillar cowl ditch pods mounted solidly to bracket arms + Expedition Scanner Dome!
    for (const sx of [-1, 1]) {
      const px = sx * (barW * 0.51);
      const arm = new THREE.Mesh(rbox(0.18, 0.042, 0.068, 0.010, 2), M.gold);
      arm.position.set(px - sx * 0.08, -0.34, 0.12);
      g.add(arm);

      const pod = new THREE.Group();
      pod.position.set(px - sx * 0.14, -0.25, 0.16);
      pod.rotation.y = sx * 0.26;
      const body = new THREE.Mesh(rbox(0.24, 0.20, 0.17, 0.030, 3), M.matteBlack);
      const bezel = new THREE.Mesh(rbox(0.245, 0.205, 0.028, 0.014, 2), M.gold);
      bezel.position.z = 0.076;
      const podLens = new THREE.Mesh(rbox(0.20, 0.16, 0.014, 0.005, 2), M.glassClear);
      podLens.position.z = 0.096;
      for (const lx of [-0.052, 0.052]) {
        for (const ly of [-0.040, 0.040]) {
          const cup = new THREE.Mesh(cupGeo, M.chrome);
          cup.position.set(lx, ly, 0.082);
          const em = new THREE.Mesh(emitterGeo, ly > 0 ? M.ledWhite : M.ledAmber);
          em.position.set(lx, ly, 0.086);
          pod.add(cup, em);
        }
      }
      pod.add(body, bezel, podLens);
      g.add(pod);
    }

    // Aviation-grade Expedition Radar Scanner Dome on machined brass pedestal with visible internal waveguide!
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.076, 0.14, 20), M.gold);
    mast.position.set(0, 0.25, -0.02);
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.065, 32), M.matteBlack);
    domeBase.position.set(0, 0.33, -0.02);
    const bandGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.248, 0.075, 32), M.cycloneGlass);
    bandGlass.position.set(0, 0.395, -0.02);
    const domeCap = new THREE.Mesh(new THREE.SphereGeometry(0.245, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), M.carbon);
    domeCap.position.set(0, 0.405, -0.02);
    // Internal rotating gold radar waveguide + cyan sweep arc
    const scanSpin = new THREE.Group();
    scanSpin.position.set(0, 0.395, -0.02);
    scanSpin.userData.spinSpeed = 2.1;
    const waveBar = new THREE.Mesh(rbox(0.36, 0.032, 0.045, 0.008, 2), M.gold);
    const sweepArc = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.014, 8, 32, Math.PI * 0.55), M.ledCyan);
    sweepArc.rotation.x = Math.PI / 2;
    scanSpin.add(waveBar, sweepArc);
    g.add(mast, domeBase, bandGlass, domeCap, scanSpin);
  }

  g.scale.setScalar(0.90);
  g.rotation.y = -0.20;
  return enableShadows(g);
}

const BUILDERS = {
  tires: buildTireModel,
  lift: buildLiftModel,
  powertrain: buildPowertrainModel,
  snorkel: buildSnorkelModel,
  lightbar: buildLightbarModel,
};

/**
 * Photorealistic Interactive 3D Equipment Showcase Controller.
 * Lazily boots a single lightweight WebGPURenderer with soft PCF shadows & 5-softbox IBL on first open.
 */
export function createGarage3D(canvas) {
  let renderer = null;
  let initPromise = null;
  let active = false;
  let rafId = 0;
  let currentKey = '';
  let currentModel = null;
  let popT = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 16 / 10, 0.1, 30);
  let zoomDist = 3.55;
  camera.position.set(0, 0.62, zoomDist);
  camera.lookAt(0, -0.04, 0);

  // Automotive product-photography lighting rig with soft 1024×1024 PCF shadow casting!
  const hemi = new THREE.HemisphereLight(0xfff5e4, 0x3b2c1e, 1.15);
  const keyLight = new THREE.DirectionalLight(0xffe9c8, 3.0);
  keyLight.position.set(3.0, 4.8, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 14.0;
  keyLight.shadow.camera.left = -1.8;
  keyLight.shadow.camera.right = 1.8;
  keyLight.shadow.camera.top = 1.8;
  keyLight.shadow.camera.bottom = -1.8;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 2.8;

  const frontFill = new THREE.DirectionalLight(0xfff6e8, 1.25);
  frontFill.position.set(-1.6, 1.4, 4.4);
  const rimLight = new THREE.DirectionalLight(0xa4ccff, 1.85);
  rimLight.position.set(-3.4, 2.5, -3.2);
  scene.add(hemi, keyLight, frontFill, rimLight);

  const textures = createShowroomTextures();
  const materials = createMaterials(textures);

  const turntable = new THREE.Group();
  scene.add(turntable);

  // Machined walnut/slate shadow-receiving showroom turntable plinth with chamfered brass trim ring!
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.20, 1.30, 0.10, 56),
    [materials.matteBlack, materials.plinthTop, materials.matteBlack],
  );
  plinth.position.y = -0.94;
  plinth.receiveShadow = true;
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(1.20, 0.017, 12, 56), materials.gold);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -0.89;
  const plinthBase = new THREE.Mesh(new THREE.TorusGeometry(1.29, 0.012, 10, 56), materials.brass);
  plinthBase.rotation.x = Math.PI / 2;
  plinthBase.position.y = -0.985;
  turntable.add(plinth, plinthRing, plinthBase);

  const stageHolder = new THREE.Group();
  turntable.add(stageHolder);

  const modelCache = new Map();
  let lastCategory = '';

  let yaw = 0.22;
  let pitch = 0.05;
  let dragging = false;
  let lastX = 0, lastY = 0;
  let velYaw = 0;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velYaw = 0;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    yaw += dx * 0.011;
    velYaw = dx * 0.008;
    pitch = Math.max(-0.38, Math.min(0.46, pitch + dy * 0.008));
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomDist = Math.max(2.35, Math.min(4.65, zoomDist + e.deltaY * 0.002));
  }, { passive: false });
  canvas.addEventListener('dblclick', () => {
    yaw = 0.22;
    pitch = 0.05;
    zoomDist = 3.55;
  });

  function resize() {
    if (!renderer) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(120, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  async function ensureInit() {
    if (renderer) return true;
    if (!initPromise) {
      initPromise = (async () => {
        try {
          const r = new THREE.WebGPURenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' });
          await r.init();
          r.toneMapping = THREE.ACESFilmicToneMapping;
          r.toneMappingExposure = 1.14;
          r.outputColorSpace = THREE.SRGBColorSpace;
          r.shadowMap.enabled = true;
          r.shadowMap.type = THREE.PCFShadowMap;
          r.setClearColor(0x000000, 0);
          try {
            const pmrem = new THREE.PMREMGenerator(r);
            const envRT = pmrem.fromScene(buildStudioEnvScene(), 0.02, 0.1, 24);
            scene.environment = envRT.texture;
            scene.environmentIntensity = 1.15;
            pmrem.dispose();
          } catch {}
          renderer = r;
          resize();
          return true;
        } catch {
          return false;
        }
      })();
    }
    return initPromise;
  }

  function show(upgradeId, level) {
    const key = `${upgradeId}:${level}`;
    if (key === currentKey && currentModel) return;
    currentKey = key;

    if (upgradeId !== lastCategory) {
      lastCategory = upgradeId;
      yaw = 0.22;
      pitch = 0.05;
      velYaw = 0;
    }

    if (currentModel) {
      stageHolder.remove(currentModel);
      currentModel = null;
    }
    let model = modelCache.get(key);
    if (!model) {
      const builder = BUILDERS[upgradeId];
      model = builder ? builder(level, materials) : new THREE.Group();
      modelCache.set(key, model);
    }
    currentModel = model;
    stageHolder.add(model);
    popT = 0;
  }

  let lastTime = 0;
  function tick(now) {
    if (!active) return;
    rafId = requestAnimationFrame(tick);
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    if (!dragging) {
      yaw += (0.40 + velYaw * 8) * dt;
      velYaw *= Math.exp(-dt * 5.5);
    }
    turntable.rotation.y = yaw;
    turntable.rotation.x = pitch;
    camera.position.z += (zoomDist - camera.position.z) * (1 - Math.exp(-dt * 10));
    camera.lookAt(0, -0.04, 0);

    if (popT < 1) {
      popT = Math.min(1, popT + dt * 4.5);
      const ease = 1 - Math.pow(1 - popT, 3);
      stageHolder.scale.setScalar(0.84 + 0.16 * ease);
    }
    if (currentModel) {
      currentModel.traverse((obj) => {
        if (obj.userData.spinSpeed) obj.rotation.y += obj.userData.spinSpeed * dt;
      });
    }
    if (renderer) renderer.render(scene, camera);
  }

  async function start() {
    if (active) return;
    active = true;
    lastTime = 0;
    const ok = await ensureInit();
    if (!ok || !active) return;
    resize();
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  window.addEventListener('resize', () => { if (active) resize(); });

  return { show, start, stop, resize };
}
