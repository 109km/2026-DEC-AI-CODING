// Modular Part-by-Part Countryside Traffic Fleet:
// 12 detailed vehicle archetypes built from reusable shared automotive assemblies:
//   1) Shared 3D Wheel & Brake Kits (LatheGeometry sculpted tires, brake discs, calipers, spokes/hubcaps)
//   2) Shared Sculpted Body Shells with REAL carved semicircular wheel-well cutouts (absarc) & dark wheel tubs
//   3) Shared Visible Cabin Interiors (seats, dashboard, steering wheel, driver figure) behind clearcoat glass
//   4) Shared Modular Front & Rear Fascia Kits (recessed grilles, multi-optic headlamps, 3-chamber taillights, exhausts)
//   5) Shared Modular Greenhouses (real 3D A/B/C/D pillars, transparent reflective glass, wipers, sculpted roofs)
//   6) Archetype-specific Off-Road / Touring / Commercial Roof & Cargo Kits
// Local space: +Z = front, -Z = rear, +Y = up (y = 0 tire ground contact).
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const rbox = (w, h, d, r = 0.035) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w * 0.42, h * 0.42, d * 0.42));

// ============================================================================
// SHARED AUTOMOTIVE MATERIALS & CACHED PART GEOMETRIES
// ============================================================================
function createSharedAssets() {
  const mats = {
    tire: new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: 0.86, metalness: 0.04 }),
    tireSide: new THREE.MeshStandardMaterial({ color: 0x35383e, roughness: 0.78, metalness: 0.06 }),
    whitewall: new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.72, metalness: 0.04 }),
    alloy: new THREE.MeshStandardMaterial({ color: 0xd2d8e0, roughness: 0.22, metalness: 0.86 }),
    gunmetal: new THREE.MeshStandardMaterial({ color: 0x5c636e, roughness: 0.34, metalness: 0.78 }),
    steelRim: new THREE.MeshStandardMaterial({ color: 0x9aa2ac, roughness: 0.36, metalness: 0.68 }),
    brakeDisc: new THREE.MeshStandardMaterial({ color: 0x868c94, roughness: 0.38, metalness: 0.84 }),
    caliperRed: new THREE.MeshStandardMaterial({ color: 0xb8241c, roughness: 0.32, metalness: 0.45 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe6ebf0, roughness: 0.12, metalness: 0.96 }),
    trimDark: new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.68, metalness: 0.22 }),
    wheelWell: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.94, metalness: 0.05 }),
    grille: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.56, metalness: 0.45 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x20323e, roughness: 0.06, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05,
      transparent: true, opacity: 0.46, depthWrite: false, side: THREE.DoubleSide,
    }),
    amber: new THREE.MeshStandardMaterial({
      color: 0xf49a1e, emissive: 0xff8812, emissiveIntensity: 0.65, roughness: 0.18,
    }),
    reverseWhite: new THREE.MeshStandardMaterial({
      color: 0xeaeef2, emissive: 0xdde8f2, emissiveIntensity: 0.25, roughness: 0.16,
    }),
    redAccent: new THREE.MeshStandardMaterial({ color: 0xc22820, roughness: 0.35, metalness: 0.2 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.26, metalness: 0.84 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x7a5634, roughness: 0.86, metalness: 0.03 }),
    woodLight: new THREE.MeshStandardMaterial({ color: 0xa67e4f, roughness: 0.84, metalness: 0.03 }),
    leatherTan: new THREE.MeshStandardMaterial({ color: 0x8a5630, roughness: 0.74, metalness: 0.05 }),
    leatherDark: new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.78, metalness: 0.06 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd2a482, roughness: 0.76, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x2b221c, roughness: 0.88 }),
    jackets: [
      new THREE.MeshStandardMaterial({ color: 0x2d3a4a, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0x5c3628, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0x3b4a38, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0x48384a, roughness: 0.82 }),
    ],
    plate: new THREE.MeshStandardMaterial({ color: 0xf2ecdc, roughness: 0.62, metalness: 0.05 }),
    plateBand: new THREE.MeshStandardMaterial({ color: 0x224b92, roughness: 0.52, metalness: 0.08 }),
    canvas: new THREE.MeshStandardMaterial({ color: 0xd8ccb4, roughness: 0.90, metalness: 0.02 }),
    crate: new THREE.MeshStandardMaterial({ color: 0x987246, roughness: 0.86, metalness: 0.02 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xefe7d4, roughness: 0.28, metalness: 0.14 }),
    whitePaint: new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.24, metalness: 0.18 }),
  };

  // Cache sculpted LatheGeometry tire profiles keyed by radius+width so identical wheel kits share GPU buffers!
  const tireGeoCache = new Map();
  function getTireGeo(radius, width) {
    const key = `${radius.toFixed(3)}_${width.toFixed(3)}`;
    if (tireGeoCache.has(key)) return tireGeoCache.get(key);
    const hw = width * 0.5;
    const innerR = radius * 0.58;
    const shoulderR = radius * 0.94;
    const bulgeW = hw * 1.04;
    // LatheGeometry revolves around Y; we rotate Z by PI/2 so axle lies along X!
    const pts = [
      new THREE.Vector2(innerR, -hw * 0.86),
      new THREE.Vector2(radius * 0.76, -bulgeW),
      new THREE.Vector2(shoulderR, -hw * 0.92),
      new THREE.Vector2(radius, -hw * 0.74),
      new THREE.Vector2(radius, hw * 0.74),
      new THREE.Vector2(shoulderR, hw * 0.92),
      new THREE.Vector2(radius * 0.76, bulgeW),
      new THREE.Vector2(innerR, hw * 0.86),
      new THREE.Vector2(innerR, -hw * 0.86),
    ];
    const geo = new THREE.LatheGeometry(pts, 22);
    geo.rotateZ(Math.PI / 2);
    geo.computeVertexNormals();
    tireGeoCache.set(key, geo);
    return geo;
  }

  return { mats, getTireGeo };
}

let SHARED = null;
const getShared = () => (SHARED || (SHARED = createSharedAssets()));

// ============================================================================
// PART LIBRARY 1: 4 SHARED 3D WHEEL & BRAKE KITS
// Kits: 'sportAlloy' | 'classicTouring' | 'offroadAT' | 'heavyCommercial'
// ============================================================================
function buildWheelPart(kit, radius, width, isRightSide = true) {
  const { mats, getTireGeo } = getShared();
  const wg = new THREE.Group();
  const s = isRightSide ? 1 : -1; // outward face direction along local X
  const hw = width * 0.5;

  // Sculpted LatheGeometry tire carcass with curved sidewalls
  const tire = new THREE.Mesh(getTireGeo(radius, width), mats.tire);
  tire.castShadow = true;
  wg.add(tire);

  // Subtle off-road outer shoulder tread lugs for offroadAT kit
  if (kit === 'offroadAT') {
    const lugCount = 14;
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.036, 0.052), mats.tireSide);
      lug.position.set(0, Math.cos(a) * (radius - 0.008), Math.sin(a) * (radius - 0.008));
      lug.rotation.x = a;
      wg.add(lug);
    }
  }

  // Deep-dish metallic rim barrel (open-ended cylinder so interior brake rotor is visible!)
  const rimR = radius * (kit === 'offroadAT' ? 0.58 : 0.65);
  const barrelMat = kit === 'offroadAT' ? mats.gunmetal : kit === 'heavyCommercial' ? mats.steelRim : mats.alloy;
  const barrelGeo = new THREE.CylinderGeometry(rimR, rimR, width * 0.86, 18, 1, true);
  barrelGeo.rotateZ(Math.PI / 2);
  wg.add(new THREE.Mesh(barrelGeo, barrelMat));

  // Outer metallic rim lip ring
  const lipRing = new THREE.Mesh(new THREE.TorusGeometry(rimR * 0.96, radius * 0.045, 7, 20), kit === 'classicTouring' ? mats.chrome : barrelMat);
  lipRing.rotation.y = Math.PI / 2;
  lipRing.position.x = s * (hw * 0.82);
  wg.add(lipRing);

  // Inner brake disc rotor + brake caliper (gives unmistakable automotive realism!)
  const rotorGeo = new THREE.CylinderGeometry(rimR * 0.74, rimR * 0.74, 0.024, 14);
  rotorGeo.rotateZ(Math.PI / 2);
  const rotor = new THREE.Mesh(rotorGeo, mats.brakeDisc);
  rotor.position.x = s * (hw * 0.14);
  wg.add(rotor);

  if (kit === 'sportAlloy') {
    // Red performance brake caliper visible behind 5-twin-spoke silver alloy!
    const cal = new THREE.Mesh(rbox(0.045, rimR * 0.44, rimR * 0.28, 0.01), mats.caliperRed);
    cal.position.set(s * (hw * 0.28), rimR * 0.42, rimR * 0.34);
    wg.add(cal);

    // 5 twin machined alloy spokes
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      for (const off of [-0.14, 0.14]) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(0.026, rimR * 0.86, rimR * 0.11), mats.alloy);
        const ang = a + off;
        sp.position.set(s * (hw * 0.66), Math.cos(ang) * rimR * 0.48, Math.sin(ang) * rimR * 0.48);
        sp.rotation.x = ang;
        wg.add(sp);
      }
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.24, rimR * 0.24, 0.042, 12), mats.chrome);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = s * (hw * 0.70);
    wg.add(hub);
  } else if (kit === 'classicTouring') {
    // Classic narrow whitewall ring + deep chrome lip + domed dog-dish chrome hubcap
    const ww = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.74, radius * 0.032, 6, 20), mats.whitewall);
    ww.rotation.y = Math.PI / 2;
    ww.position.x = s * (hw * 0.90);
    wg.add(ww);

    const dish = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.92, rimR * 0.92, 0.022, 16), mats.trimDark);
    dish.rotation.z = Math.PI / 2;
    dish.position.x = s * (hw * 0.54);
    wg.add(dish);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(rimR * 0.56, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), mats.chrome);
    cap.rotation.z = -s * Math.PI / 2;
    cap.position.x = s * (hw * 0.58);
    wg.add(cap);
  } else if (kit === 'offroadAT') {
    // Gunmetal 6-spoke off-road wheel + bronze beadlock ring + protruding locking hub
    const bead = new THREE.Mesh(new THREE.TorusGeometry(rimR * 0.94, 0.015, 6, 18), mats.brass);
    bead.rotation.y = Math.PI / 2;
    bead.position.x = s * (hw * 0.86);
    wg.add(bead);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.034, rimR * 0.86, rimR * 0.19), mats.gunmetal);
      sp.position.set(s * (hw * 0.62), Math.cos(a) * rimR * 0.45, Math.sin(a) * rimR * 0.45);
      sp.rotation.x = a;
      wg.add(sp);
    }
    const lockHub = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.26, rimR * 0.30, 0.075, 10), mats.trimDark);
    lockHub.rotation.z = Math.PI / 2;
    lockHub.position.x = s * (hw * 0.72);
    wg.add(lockHub);
  } else {
    // heavyCommercial: recessed steel wheel disc with 6 ventilation slots + heavy raised axle hub
    const face = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.90, rimR * 0.90, 0.030, 16), mats.steelRim);
    face.rotation.z = Math.PI / 2;
    face.position.x = s * (hw * 0.54);
    wg.add(face);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.13, rimR * 0.13, 0.036, 8), mats.trimDark);
      hole.rotation.z = Math.PI / 2;
      hole.position.set(s * (hw * 0.56), Math.cos(a) * rimR * 0.62, Math.sin(a) * rimR * 0.62);
      wg.add(hole);
    }
    const axleCap = new THREE.Mesh(new THREE.CylinderGeometry(rimR * 0.28, rimR * 0.34, 0.09, 12), mats.trimDark);
    axleCap.rotation.z = Math.PI / 2;
    axleCap.position.x = s * (hw * 0.68);
    wg.add(axleCap);
  }

  return wg;
}

/** Attach 4 (or 6 dually) wheels + dark recessed wheel-well liners + lower rocker sills. */
function attachWheelSet(g, {
  kit, trackHalfX, bodyHalfW, frontZ, rearZ, radius, width, duallyRear = false, flareColor = null,
}) {
  const { mats } = getShared();
  const wheels = [];
  const archX = bodyHalfW;

  const coords = [
    [-trackHalfX, frontZ, false, false],
    [trackHalfX, frontZ, false, true],
    [-trackHalfX, rearZ, duallyRear, false],
    [trackHalfX, rearZ, duallyRear, true],
  ];
  for (const [wx, wz, isDual, isRight] of coords) {
    const w = buildWheelPart(kit, radius, isDual ? width * 1.48 : width, isRight);
    w.position.set(wx, radius, wz);
    g.add(w);
    wheels.push(w);

    // Dark recessed wheel-well backing cylinder behind each wheel (eliminates see-through gaps!)
    const s = isRight ? 1 : -1;
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.075, radius + 0.075, 0.22, 16), mats.wheelWell);
    tub.rotation.z = Math.PI / 2;
    tub.position.set(s * (archX - 0.16), radius + 0.02, wz);
    g.add(tub);

    // Sculpted wheel-arch eyebrow lip hugging the carved fender cutout
    const flareMat = flareColor || mats.trimDark;
    const brow = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.082, kit === 'offroadAT' ? 0.052 : 0.036, 7, 14, Math.PI), flareMat);
    brow.rotation.y = Math.PI / 2;
    brow.position.set(s * (archX + 0.008), radius, wz);
    g.add(brow);
  }

  // Sculpted lower rocker sill skirt connecting front & rear wheel wells
  const sillLen = Math.max(0.5, frontZ - rearZ - radius * 2.25);
  const sillMidZ = (frontZ + rearZ) * 0.5;
  for (const s of [-1, 1]) {
    const sill = new THREE.Mesh(rbox(0.065, 0.095, sillLen, 0.02), mats.trimDark);
    sill.position.set(s * (archX + 0.005), radius * 0.72, sillMidZ);
    g.add(sill);
  }

  // Dark underbody floorpan connecting front & rear axles (prevents seeing daylight under car)
  const floorLen = Math.max(1.2, (frontZ - rearZ) + radius * 1.6);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(bodyHalfW * 1.65, 0.10, floorLen), mats.wheelWell);
  floor.position.set(0, radius * 0.78, (frontZ + rearZ) * 0.5);
  g.add(floor);

  return wheels;
}

// ============================================================================
// PART LIBRARY 2: SCULPTED BODY SHELL WITH REAL CARVED WHEEL-WELL CUTOUTS!
// Uses THREE.Shape.absarc to cut true semicircular wheel arches out of the flanks!
// ============================================================================
function buildCarvedBodyShell({
  ptsUpperZY, bottomY, width, bevel = 0.055,
  frontWheelZ, rearWheelZ, wheelR, archMargin = 0.085,
  bodyMat,
}) {
  const shape = new THREE.Shape();
  const rArch = wheelR + archMargin;
  const dy = Math.max(-rArch * 0.85, Math.min(rArch * 0.85, bottomY - wheelR));
  const aEnd = Math.asin(dy / rArch);
  const aStart = Math.PI - aEnd;
  const dxHalf = Math.cos(aEnd) * rArch;

  // Trace bottom silhouette from rear corner -> carved semicircular wheel arch(es) -> front corner
  const zBack = ptsUpperZY[0][0];
  const zFront = ptsUpperZY[ptsUpperZY.length - 1][0];
  shape.moveTo(zBack, bottomY);
  if (rearWheelZ > zBack + 0.1 && rearWheelZ < zFront - 0.1) {
    if (rearWheelZ - dxHalf > zBack + 0.04) shape.lineTo(rearWheelZ - dxHalf, bottomY);
    shape.absarc(rearWheelZ, wheelR, rArch, aStart, aEnd, true);
  }
  if (frontWheelZ > zBack + 0.1 && frontWheelZ < zFront - 0.1) {
    if (frontWheelZ - dxHalf > zBack + 0.04) shape.lineTo(frontWheelZ - dxHalf, bottomY);
    shape.absarc(frontWheelZ, wheelR, rArch, aStart, aEnd, true);
  }
  if (zFront > frontWheelZ + dxHalf + 0.04) shape.lineTo(zFront, bottomY);

  // Trace upper sculpted hood / beltline / rear deck from front back to rear
  for (let i = ptsUpperZY.length - 1; i >= 0; i--) {
    shape.lineTo(ptsUpperZY[i][0], ptsUpperZY[i][1]);
  }
  shape.closePath();

  const depth = Math.max(0.08, width - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Rotate -90° around Y maps shape.x (+z) -> +Z front and extrude Z -> symmetric X!
  geo.translate(0, 0, -depth * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, bodyMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================================
// PART LIBRARY 3: VISIBLE CABIN INTERIOR + DRIVER MODULE (Shared across fleet!)
// ============================================================================
function buildInteriorModule(g, {
  zDash, zSeat, yFloor, cabinW, seatRows = 1, leatherMat = null, driverIdx = 0,
}) {
  const { mats } = getShared();
  const seatM = leatherMat || mats.leatherTan;
  const jacketMat = mats.jackets[driverIdx % mats.jackets.length];
  const innerW = cabinW * 0.86;

  // Molded dashboard + instrument binnacle + steering column & wheel (left-hand drive: x = -0.34)
  const dash = new THREE.Mesh(rbox(innerW, 0.24, 0.34, 0.04), mats.trimDark);
  dash.position.set(0, yFloor + 0.44, zDash);
  g.add(dash);

  const steerX = -Math.min(0.36, innerW * 0.27);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.020, 7, 16), mats.trimDark);
  wheel.position.set(steerX, yFloor + 0.56, zDash - 0.24);
  wheel.rotation.x = 0.42;
  g.add(wheel);

  // Front seats (driver & passenger) with separate sculpted headrests
  const seatOff = Math.min(0.36, innerW * 0.27);
  for (const sx of [-seatOff, seatOff]) {
    const base = new THREE.Mesh(rbox(0.42, 0.14, 0.42, 0.04), seatM);
    base.position.set(sx, yFloor + 0.16, zSeat + 0.10);
    const back = new THREE.Mesh(rbox(0.42, 0.48, 0.13, 0.04), seatM);
    back.position.set(sx, yFloor + 0.44, zSeat - 0.08);
    back.rotation.x = -0.16;
    const headR = new THREE.Mesh(rbox(0.22, 0.15, 0.10, 0.03), seatM);
    headR.position.set(sx, yFloor + 0.75, zSeat - 0.12);
    g.add(base, back, headR);
  }

  // Optional 2nd row bench seat for sedans, wagons, SUVs, campers, coaches
  if (seatRows >= 2) {
    const r2Z = zSeat - 0.78;
    const bench = new THREE.Mesh(rbox(innerW * 0.92, 0.44, 0.16, 0.04), seatM);
    bench.position.set(0, yFloor + 0.42, r2Z);
    bench.rotation.x = -0.14;
    g.add(bench);
  }

  // Stylized driver sitting in the driver's seat (visible through transparent clearcoat glass!)
  const torso = new THREE.Mesh(rbox(0.34, 0.36, 0.20, 0.08), jacketMat);
  torso.position.set(steerX, yFloor + 0.48, zSeat + 0.02);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.10, 8), mats.skin);
  neck.position.set(steerX, yFloor + 0.70, zSeat + 0.03);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), mats.skin);
  head.position.set(steerX, yFloor + 0.81, zSeat + 0.04);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.124, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), mats.hair);
  hairCap.position.set(steerX, yFloor + 0.83, zSeat + 0.02);
  g.add(torso, neck, head, hairCap);
}

// ============================================================================
// PART LIBRARY 4: REAL TRANSPARENT GREENHOUSE WITH 3D PILLARS, WIPERS & ROOF
// ============================================================================
function buildGreenhouseModule(g, {
  zRear, zFront, zRoofRear, zRoofFront, yBase, yTop, baseW, roofW,
  roofMat, pillarMat, extraPillars = [], hasRearWindow = true,
}) {
  const { mats } = getShared();
  const h = yTop - yBase;
  const yMid = (yBase + yTop) * 0.5;
  const rLen = Math.max(0.4, zRoofFront - zRoofRear + 0.12);
  const rMidZ = (zRoofFront + zRoofRear) * 0.5;

  // Sculpted beveled roof cap overhanging the glass cleanly
  const roofCap = new THREE.Mesh(rbox(roofW + 0.10, 0.088, rLen, 0.038), roofMat);
  roofCap.position.set(0, yTop + 0.015, rMidZ);
  roofCap.castShadow = true;
  g.add(roofCap);

  // Subtle dark roof weather-strip edge rails
  for (const s of [-1, 1]) {
    const drip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, rLen - 0.10), mats.trimDark);
    drip.position.set(s * (roofW * 0.5 + 0.045), yTop - 0.015, rMidZ);
    g.add(drip);
  }

  // 1) Raked front windshield glass + interior hanging rearview mirror + twin wipers
  const wsDz = zRoofFront - zFront;
  const wsLen = Math.hypot(wsDz, h);
  const wsTilt = Math.atan2(wsDz, h);
  const wsW = (baseW + roofW) * 0.47;
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(wsW, wsLen * 0.96), mats.glass);
  ws.position.set(0, yMid, (zFront + zRoofFront) * 0.5);
  ws.rotation.x = wsTilt;
  g.add(ws);

  const rvMirror = new THREE.Mesh(rbox(0.18, 0.055, 0.04, 0.01), mats.trimDark);
  rvMirror.position.set(0, yTop - 0.10, zRoofFront - 0.04);
  g.add(rvMirror);

  for (const wx of [-0.26, 0.24]) {
    const wp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.020, 0.022), mats.trimDark);
    wp.position.set(wx, yBase + 0.06, zFront + 0.02);
    wp.rotation.z = 0.08;
    g.add(wp);
  }

  // 2) Raked rear window glass
  if (hasRearWindow) {
    const rwDz = zRoofRear - zRear;
    const rwLen = Math.hypot(rwDz, h);
    const rwTilt = Math.atan2(rwDz, h);
    const rw = new THREE.Mesh(new THREE.PlaneGeometry(wsW, rwLen * 0.94), mats.glass);
    rw.position.set(0, yMid, (zRear + zRoofRear) * 0.5);
    rw.rotation.x = rwTilt;
    g.add(rw);
  }

  // 3) Side window glass (angled inward for authentic automotive tumblehome!)
  const sideBotLen = Math.max(0.4, zFront - zRear - 0.12);
  const sideTopLen = Math.max(0.3, zRoofFront - zRoofRear - 0.08);
  const sideLen = (sideBotLen + sideTopLen) * 0.5;
  const sideMidZ = ((zFront + zRear) + (zRoofFront + zRoofRear)) * 0.25;
  const dxSide = (baseW - roofW) * 0.5;
  const sideH = Math.hypot(dxSide, h);
  const sideRoll = Math.atan2(dxSide, h);
  for (const s of [-1, 1]) {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, sideH * 0.92), mats.glass);
    sg.position.set(s * ((baseW + roofW) * 0.25 - 0.015), yMid, sideMidZ);
    sg.rotation.y = s * Math.PI / 2;
    sg.rotation.z = 0;
    // Tilt top edge inward around Z (after Y rotation, local X is along Z, so tilt around X!)
    sg.rotation.order = 'YXZ';
    sg.rotation.set(-sideRoll, s * Math.PI / 2, 0);
    g.add(sg);
  }

  // 4) Real 3D A-pillars, C-pillars & intermediate B/D pillars connecting body beltline to roof corners!
  const makePillarBetween = (p0, p1, thickX, thickZ, mat) => {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();
    const m = new THREE.Mesh(rbox(thickX, len + 0.03, thickZ, 0.012), mat);
    m.position.copy(p0).add(p1).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    g.add(m);
  };

  for (const s of [-1, 1]) {
    const xBot = s * (baseW * 0.5 - 0.02);
    const xTop = s * (roofW * 0.5 + 0.01);
    // A-pillar
    makePillarBetween(new THREE.Vector3(xBot, yBase, zFront - 0.02), new THREE.Vector3(xTop, yTop, zRoofFront), 0.068, 0.072, pillarMat);
    // Rear C/D-pillar
    makePillarBetween(new THREE.Vector3(xBot, yBase, zRear + 0.02), new THREE.Vector3(xTop, yTop, zRoofRear), 0.075, 0.11, pillarMat);
    // Extra B / C / window mullions
    for (const pz of extraPillars) {
      makePillarBetween(new THREE.Vector3(xBot, yBase, pz), new THREE.Vector3(xTop, yTop, pz), 0.064, 0.088, pillarMat);
    }
  }
}

// ============================================================================
// PART LIBRARY 5: 4 MODULAR FRONT FASCIA & REAR FASCIA KITS
// Front styles: 'classicRound' | 'euroQuad' | 'luxuryTouring' | 'heavyUtility'
// ============================================================================
function buildFrontFascia(g, {
  style = 'classicRound', frontFaceZ, width, yCenter, bumperY,
  grilleW = 0.84, grilleH = 0.24, grilleY = null,
  chromeBumper = true, headMat,
}) {
  const { mats } = getShared();
  const gy = grilleY ?? yCenter;
  const fz = frontFaceZ;

  // Sculpted bumper with rubber over-riders & lower valence air-dam
  const bmpMat = chromeBumper ? mats.chrome : mats.trimDark;
  const bmp = new THREE.Mesh(rbox(width + 0.10, 0.13, 0.16, 0.035), bmpMat);
  bmp.position.set(0, bumperY, fz + 0.06);
  g.add(bmp);
  for (const ox of [-width * 0.27, width * 0.27]) {
    const ov = new THREE.Mesh(rbox(0.068, 0.19, 0.075, 0.018), mats.trimDark);
    ov.position.set(ox, bumperY + 0.02, fz + 0.13);
    g.add(ov);
  }
  // Lower dark chin splitter / air intake valence
  const valence = new THREE.Mesh(rbox(width * 0.88, 0.085, 0.12, 0.02), mats.trimDark);
  valence.position.set(0, bumperY - 0.09, fz + 0.01);
  g.add(valence);

  // Euro blue-band front license plate
  const fPl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.022), mats.plate);
  fPl.position.set(0, bumperY + 0.01, fz + 0.145);
  const fBand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.026), mats.plateBand);
  fBand.position.set(-0.20, bumperY + 0.01, fz + 0.147);
  g.add(fPl, fBand);

  // Recessed radiator grille + surround + style-specific slats
  const surMat = style === 'heavyUtility' ? mats.trimDark : mats.chrome;
  const grSur = new THREE.Mesh(rbox(grilleW + 0.06, grilleH + 0.05, 0.055, 0.016), surMat);
  grSur.position.set(0, gy, fz + 0.008);
  const grCore = new THREE.Mesh(new THREE.BoxGeometry(grilleW, grilleH, 0.060), mats.grille);
  grCore.position.set(0, gy, fz + 0.018);
  g.add(grSur, grCore);

  if (style === 'luxuryTouring') {
    // Vertical chrome radiator bars + center vertical spine
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.016, grilleH - 0.02, 0.066), mats.chrome);
      bar.position.set(i * (grilleW / 8), gy, fz + 0.020);
      g.add(bar);
    }
  } else {
    // Horizontal chrome or dark slats + subtle red GTI/sport stripe on euroQuad
    for (const off of [-0.30, 0, 0.30]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(grilleW - 0.04, 0.018, 0.068), style === 'heavyUtility' ? mats.steelRim : mats.chrome);
      bar.position.set(0, gy + grilleH * off, fz + 0.020);
      g.add(bar);
    }
    if (style === 'euroQuad') {
      const redTrim = new THREE.Mesh(new THREE.BoxGeometry(grilleW + 0.04, 0.016, 0.066), mats.redAccent);
      redTrim.position.set(0, gy - grilleH * 0.52, fz + 0.022);
      g.add(redTrim);
    }
  }
  // Center grille badge
  const emb = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.032, 12), mats.chrome);
  emb.rotation.x = Math.PI / 2;
  emb.position.set(0, gy, fz + 0.046);
  g.add(emb);

  // Headlamps per fascia style
  const lampX = width * 0.36;
  if (style === 'classicRound' || style === 'euroQuad') {
    const xs = style === 'euroQuad' ? [-lampX, -lampX + 0.22, lampX - 0.22, lampX] : [-lampX, lampX];
    for (const hx of xs) {
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.128, 0.062, 16), mats.chrome);
      bucket.rotation.x = Math.PI / 2;
      bucket.position.set(hx, yCenter, fz + 0.016);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.070, 16), headMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(hx, yCenter, fz + 0.024);
      g.add(bucket, lens);
    }
  } else {
    // Rectangular multi-reflector headlamps with corner amber blinkers
    for (const s of [-1, 1]) {
      const hx = s * lampX;
      const bez = new THREE.Mesh(rbox(0.32, 0.155, 0.056, 0.02), surMat);
      bez.position.set(hx, yCenter, fz + 0.012);
      const lens = new THREE.Mesh(rbox(0.24, 0.115, 0.064, 0.014), headMat);
      lens.position.set(hx - s * 0.025, yCenter, fz + 0.020);
      const cornerAmb = new THREE.Mesh(rbox(0.075, 0.115, 0.064, 0.012), mats.amber);
      cornerAmb.position.set(hx + s * 0.125, yCenter, fz + 0.020);
      g.add(bez, lens, cornerAmb);
    }
  }

  // Lower bumper-mounted amber turn indicators / fog pods
  if (style === 'classicRound' || style === 'euroQuad') {
    for (const s of [-1, 1]) {
      const ind = new THREE.Mesh(rbox(0.14, 0.052, 0.052, 0.012), mats.amber);
      ind.position.set(s * (lampX + 0.03), yCenter - 0.15, fz + 0.020);
      g.add(ind);
    }
  }
}

function buildRearFascia(g, {
  rearFaceZ, width, yTail, bumperY, chromeBumper = true,
  wideTail = true, dualExhaust = false, tailMat,
}) {
  const { mats } = getShared();
  const rz = rearFaceZ;

  // Rear bumper
  const bmp = new THREE.Mesh(rbox(width + 0.10, 0.13, 0.16, 0.035), chromeBumper ? mats.chrome : mats.trimDark);
  bmp.position.set(0, bumperY, rz - 0.06);
  g.add(bmp);

  // Rear Euro license plate + chrome trunk bar above it
  const rPl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.022), mats.plate);
  rPl.position.set(0, bumperY + 0.18, rz - 0.018);
  const rBand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.026), mats.plateBand);
  rBand.position.set(0.20, bumperY + 0.18, rz - 0.020);
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.026, 0.034), mats.chrome);
  rBar.position.set(0, bumperY + 0.26, rz - 0.022);
  g.add(rPl, rBand, rBar);

  // 3-Chamber Rear Taillight Clusters (Red Brake + Amber Turn + White Reverse inside Chrome Bezel!)
  const tw = wideTail ? 0.40 : 0.20;
  const th = wideTail ? 0.15 : 0.22;
  const lx = width * 0.34;
  for (const s of [-1, 1]) {
    const tx = s * lx;
    const bez = new THREE.Mesh(rbox(tw + 0.04, th + 0.036, 0.052, 0.014), mats.chrome);
    bez.position.set(tx, yTail, rz - 0.010);
    const brake = new THREE.Mesh(rbox(tw * 0.62, th * 0.56, 0.058, 0.010), tailMat);
    brake.position.set(tx - s * tw * 0.16, yTail + th * 0.18, rz - 0.018);
    const amb = new THREE.Mesh(rbox(tw * 0.34, th * 0.56, 0.058, 0.010), mats.amber);
    amb.position.set(tx + s * tw * 0.32, yTail + th * 0.18, rz - 0.018);
    const rev = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.92, th * 0.28, 0.058), mats.reverseWhite);
    rev.position.set(tx, yTail - th * 0.30, rz - 0.018);
    g.add(bez, brake, amb, rev);
  }

  // Chrome exhaust pipe(s) tucked under rear bumper
  const exXs = dualExhaust ? [-width * 0.28, width * 0.28] : [-width * 0.28];
  for (const ex of exXs) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.24, 10), mats.chrome);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, bumperY - 0.08, rz - 0.08);
    g.add(pipe);
  }
}

/** Add side wing mirrors, recessed chrome door handles & subtle side chrome/dark body molding. */
function addSideTrimModule(g, {
  width, mirrorY, mirrorZ, mirrorMat, handleY, handleZs = [],
  moldingY = null, moldingZ0 = -1.6, moldingZ1 = 1.6, moldingMat = null,
}) {
  const { mats } = getShared();
  const hw = width * 0.5;
  for (const s of [-1, 1]) {
    // Wing mirror with arm & housing
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.048), mats.trimDark);
    stalk.position.set(s * (hw + 0.045), mirrorY, mirrorZ);
    const cap = new THREE.Mesh(rbox(0.145, 0.092, 0.115, 0.028), mirrorMat);
    cap.position.set(s * (hw + 0.115), mirrorY + 0.02, mirrorZ - 0.01);
    g.add(stalk, cap);

    // Door handles
    for (const hz of handleZs) {
      const hdl = new THREE.Mesh(rbox(0.038, 0.034, 0.155, 0.008), mats.chrome);
      hdl.position.set(s * (hw + 0.015), handleY, hz);
      g.add(hdl);
    }

    // Side body beltline trim strip
    if (moldingY !== null) {
      const mLen = Math.max(0.4, moldingZ1 - moldingZ0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.036, mLen), moldingMat || mats.chrome);
      strip.position.set(s * (hw + 0.008), moldingY, (moldingZ0 + moldingZ1) * 0.5);
      g.add(strip);
    }
  }
}

// ============================================================================
// 12 DISTINCT CAR ARCHETYPES & 48 CURATED AUTOMOTIVE COLORS
// Shared platforms/wheels/cabins combined with unmistakable individual character!
// ============================================================================
export const CAR_CATALOG = [
  {
    id: 'coupe',
    name: 'Classic Sports Coupe',
    palettes: [0xc92822, 0x1e523a, 0x1e5094, 0xdda822],
    halfW: 0.90, halfL: 2.24, wheelRadius: 0.34, speedRange: [15.5, 18.5],
  },
  {
    id: 'pickup',
    name: 'Vintage Farm Pickup',
    palettes: [0x2e868c, 0xb0482b, 0xc98d32, 0x446648],
    halfW: 0.96, halfL: 2.48, wheelRadius: 0.40, speedRange: [12.5, 15.0],
  },
  {
    id: 'sedan',
    name: 'Classic Touring Sedan',
    palettes: [0x223e68, 0x732435, 0xc8c0b2, 0x2b5a55],
    halfW: 0.91, halfL: 2.34, wheelRadius: 0.35, speedRange: [13.8, 16.5],
  },
  {
    id: 'wagon',
    name: 'Countryside Estate Wagon',
    palettes: [0x7a2838, 0x4b623c, 0x466d8c, 0xd8ceb8],
    halfW: 0.92, halfL: 2.44, wheelRadius: 0.35, speedRange: [13.2, 15.8],
  },
  {
    id: 'camper',
    name: 'Retro Two-Tone Camper Van',
    palettes: [0xd95a2e, 0x429e8d, 0x4680bd, 0xdba028],
    halfW: 0.94, halfL: 2.30, wheelRadius: 0.36, speedRange: [11.5, 13.8],
  },
  {
    id: 'suv',
    name: 'Expedition 4x4 SUV',
    palettes: [0xc4a068, 0x385438, 0x3b424c, 0x4e6c78],
    halfW: 0.98, halfL: 2.44, wheelRadius: 0.42, speedRange: [13.0, 15.5],
  },
  {
    id: 'roadster',
    name: 'Open-Top Roadster',
    palettes: [0x2462a8, 0xcf2b24, 0xeae5dc, 0xb05d2f],
    halfW: 0.88, halfL: 2.14, wheelRadius: 0.33, speedRange: [15.0, 18.0],
  },
  {
    id: 'hatchback',
    name: 'Euro Hot-Hatch',
    palettes: [0xdcb422, 0xdf6b24, 0x285cb0, 0xbd262e],
    halfW: 0.87, halfL: 1.98, wheelRadius: 0.33, speedRange: [14.0, 16.8],
  },
  {
    id: 'delivery',
    name: 'Artisan Delivery Van',
    palettes: [0x5c8c72, 0xe2dac8, 0x2f5e94, 0xba2c2c],
    halfW: 0.97, halfL: 2.58, wheelRadius: 0.39, speedRange: [11.2, 13.6],
  },
  {
    id: 'flatbed',
    name: 'Timber Flatbed Truck',
    palettes: [0xc98a24, 0xb83024, 0x3b5c7a, 0x485c3a],
    halfW: 1.04, halfL: 3.00, wheelRadius: 0.45, speedRange: [10.4, 12.8],
  },
  {
    id: 'muscle',
    name: 'Classic Muscle Fastback',
    palettes: [0x662c7a, 0x1e8991, 0x26282e, 0xdc521c],
    halfW: 0.95, halfL: 2.40, wheelRadius: 0.36, speedRange: [16.0, 19.0],
  },
  {
    id: 'coach',
    name: 'Scenic Countryside Coach',
    palettes: [0x295d94, 0x862b36, 0xc78b28, 0x2f5e42],
    halfW: 1.08, halfL: 3.54, wheelRadius: 0.45, speedRange: [10.8, 13.0],
  },
];

/**
 * Assemble any of the 12 vehicle archetypes from shared modular parts.
 * Returns a THREE.Group with `userData: { bodyMat, headMat, tailMat, wheels, spec, colorHex }`.
 */
export function buildTrafficVehicle(typeIndex, colorIndex = 0) {
  const idx = ((typeIndex % CAR_CATALOG.length) + CAR_CATALOG.length) % CAR_CATALOG.length;
  const spec = CAR_CATALOG[idx];
  const colorHex = spec.palettes[((colorIndex % spec.palettes.length) + spec.palettes.length) % spec.palettes.length];
  const { mats } = getShared();
  const g = new THREE.Group();

  // Clearcoat automotive paint material per vehicle (recolored cleanly on recycle)
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.24,
    metalness: 0.34,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e2, emissive: 0xffe49e, emissiveIntensity: 0.55, roughness: 0.12,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xd4261c, emissive: 0xff2c1a, emissiveIntensity: 0.55, roughness: 0.16,
  });

  let wheels = [];

  switch (spec.id) {
    // 1. Classic Sports Coupe (shares sportAlloy wheels + fastback greenhouse architecture with Muscle!)
    case 'coupe': {
      const bv = 0.06, w = 1.74;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.08, 0.78], [-1.96, 0.86], [-1.32, 0.88], [0.74, 0.84], [1.94, 0.74], [2.12, 0.56],
        ],
        bottomY: 0.28, width: w, bevel: bv, frontWheelZ: 1.32, rearWheelZ: -1.28, wheelR: 0.34, bodyMat,
      }));
      // Sculpted center hood bulge
      const hoodRidge = new THREE.Mesh(rbox(0.68, 0.05, 1.12, 0.025), bodyMat);
      hoodRidge.position.set(0, 0.84, 1.38);
      hoodRidge.rotation.x = 0.06;
      g.add(hoodRidge);
      // Visible cockpit interior + driver
      buildInteriorModule(g, { zDash: 0.56, zSeat: -0.18, yFloor: 0.36, cabinW: 1.44, seatRows: 1, leatherMat: mats.leatherTan, driverIdx: 0 });
      // Fastback transparent greenhouse
      buildGreenhouseModule(g, {
        zRear: -1.52, zFront: 0.68, zRoofRear: -0.76, zRoofFront: 0.04,
        yBase: 0.84, yTop: 1.26, baseW: 1.54, roofW: 1.26, roofMat: bodyMat, pillarMat: bodyMat,
      });
      // Ducktail rear spoiler
      const duck = new THREE.Mesh(rbox(1.56, 0.075, 0.22, 0.025), bodyMat);
      duck.position.set(0, 0.90, -1.96);
      duck.rotation.x = 0.26;
      g.add(duck);
      buildFrontFascia(g, { style: 'classicRound', frontFaceZ: 2.16, width: w, yCenter: 0.64, bumperY: 0.34, grilleW: 0.74, grilleH: 0.16, grilleY: 0.50, headMat });
      buildRearFascia(g, { rearFaceZ: -2.13, width: w, yTail: 0.70, bumperY: 0.35, wideTail: true, dualExhaust: true, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 0.90, mirrorZ: 0.52, mirrorMat: mats.chrome, handleY: 0.76, handleZs: [-0.22], moldingY: 0.60, moldingZ0: -0.82, moldingZ1: 0.84 });
      wheels = attachWheelSet(g, { kit: 'sportAlloy', trackHalfX: 0.80, bodyHalfW: w * 0.5, frontZ: 1.32, rearZ: -1.28, radius: 0.34, width: 0.25 });
      break;
    }

    // 2. Vintage Farm Pickup (shares offroadAT wheels with SUV, carved wheel arches, oak bed & cargo!)
    case 'pickup': {
      const bv = 0.055, w = 1.84;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.34, 0.98], [0.84, 0.98], [0.88, 1.06], [2.16, 1.02], [2.36, 0.86],
        ],
        bottomY: 0.38, width: w, bevel: bv, frontWheelZ: 1.50, rearWheelZ: -1.42, wheelR: 0.40, bodyMat,
      }));
      // Open cargo bed oak deck, side bed rails, wooden farm crates & canvas roll
      const bedDeck = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 1.98), mats.wood);
      bedDeck.position.set(0, 1.03, -1.28);
      g.add(bedDeck);
      for (const s of [-1, 1]) {
        const rail = new THREE.Mesh(rbox(0.11, 0.22, 2.02, 0.02), bodyMat);
        rail.position.set(s * 0.85, 1.11, -1.28);
        const capWood = new THREE.Mesh(rbox(0.08, 0.04, 1.96, 0.01), mats.woodLight);
        capWood.position.set(s * 0.85, 1.23, -1.28);
        g.add(rail, capWood);
      }
      const tg = new THREE.Mesh(rbox(1.78, 0.22, 0.09, 0.02), bodyMat);
      tg.position.set(0, 1.11, -2.29);
      const crate1 = new THREE.Mesh(rbox(0.76, 0.48, 0.68, 0.03), mats.crate);
      crate1.position.set(-0.28, 1.30, -0.84); crate1.castShadow = true;
      const crate2 = new THREE.Mesh(rbox(0.56, 0.36, 0.54, 0.03), mats.woodLight);
      crate2.position.set(0.34, 1.24, -1.50); crate2.rotation.y = 0.24;
      const tarp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.18, 10), mats.canvas);
      tarp.rotation.z = Math.PI / 2; tarp.position.set(0, 1.16, -1.96);
      g.add(tg, crate1, crate2, tarp);

      buildInteriorModule(g, { zDash: 0.76, zSeat: 0.12, yFloor: 0.56, cabinW: 1.56, seatRows: 1, leatherMat: mats.leatherTan, driverIdx: 1 });
      buildGreenhouseModule(g, {
        zRear: -0.24, zFront: 0.90, zRoofRear: -0.16, zRoofFront: 0.56,
        yBase: 1.06, yTop: 1.70, baseW: 1.66, roofW: 1.48, roofMat: mats.cream, pillarMat: bodyMat,
      });
      buildFrontFascia(g, { style: 'classicRound', frontFaceZ: 2.40, width: w, yCenter: 0.84, bumperY: 0.44, grilleW: 0.90, grilleH: 0.28, grilleY: 0.80, headMat });
      buildRearFascia(g, { rearFaceZ: -2.38, width: w, yTail: 0.86, bumperY: 0.44, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.18, mirrorZ: 0.68, mirrorMat: mats.chrome, handleY: 0.94, handleZs: [0.16], moldingY: 0.78, moldingZ0: -2.18, moldingZ1: 2.18 });
      wheels = attachWheelSet(g, { kit: 'offroadAT', trackHalfX: 0.86, bodyHalfW: w * 0.5, frontZ: 1.50, rearZ: -1.42, radius: 0.40, width: 0.27 });
      break;
    }

    // 3. Classic Touring Sedan (shares luxuryTouring fascia & classicTouring wheels with Wagon!)
    case 'sedan': {
      const bv = 0.055, w = 1.78;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.20, 0.80], [-2.12, 0.86], [-1.36, 0.90], [0.92, 0.90], [2.04, 0.86], [2.24, 0.72],
        ],
        bottomY: 0.30, width: w, bevel: bv, frontWheelZ: 1.38, rearWheelZ: -1.34, wheelR: 0.35, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 0.74, zSeat: 0.08, yFloor: 0.42, cabinW: 1.52, seatRows: 2, leatherMat: mats.leatherTan, driverIdx: 2 });
      buildGreenhouseModule(g, {
        zRear: -1.28, zFront: 0.90, zRoofRear: -0.84, zRoofFront: 0.40,
        yBase: 0.90, yTop: 1.44, baseW: 1.60, roofW: 1.36, roofMat: bodyMat, pillarMat: bodyMat, extraPillars: [-0.22],
      });
      buildFrontFascia(g, { style: 'luxuryTouring', frontFaceZ: 2.28, width: w, yCenter: 0.71, bumperY: 0.38, grilleW: 0.68, grilleH: 0.24, grilleY: 0.70, headMat });
      buildRearFascia(g, { rearFaceZ: -2.25, width: w, yTail: 0.74, bumperY: 0.38, wideTail: true, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 0.98, mirrorZ: 0.66, mirrorMat: bodyMat, handleY: 0.80, handleZs: [0.22, -0.56], moldingY: 0.68, moldingZ0: -2.02, moldingZ1: 2.02 });
      wheels = attachWheelSet(g, { kit: 'classicTouring', trackHalfX: 0.82, bodyHalfW: w * 0.5, frontZ: 1.38, rearZ: -1.34, radius: 0.35, width: 0.24 });
      break;
    }

    // 4. Countryside Estate Wagon (shares sedan front platform + luxuryTouring fascia + roof luggage rack!)
    case 'wagon': {
      const bv = 0.055, w = 1.80;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.32, 0.88], [-2.26, 0.92], [0.95, 0.92], [2.10, 0.88], [2.32, 0.72],
        ],
        bottomY: 0.30, width: w, bevel: bv, frontWheelZ: 1.42, rearWheelZ: -1.40, wheelR: 0.35, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 0.76, zSeat: 0.10, yFloor: 0.44, cabinW: 1.54, seatRows: 2, leatherMat: mats.leatherDark, driverIdx: 3 });
      buildGreenhouseModule(g, {
        zRear: -2.18, zFront: 0.92, zRoofRear: -1.92, zRoofFront: 0.42,
        yBase: 0.92, yTop: 1.48, baseW: 1.62, roofW: 1.40, roofMat: bodyMat, pillarMat: bodyMat, extraPillars: [-0.22, -1.08],
      });
      // Chrome roof luggage rails + vintage leather suitcase & tied bedroll
      for (const s of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.048, 1.98), mats.chrome);
        rail.position.set(s * 0.56, 1.57, -0.78);
        g.add(rail);
      }
      for (const cz of [-1.52, -0.78, -0.08]) {
        const cb = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.026, 0.036), mats.chrome);
        cb.position.set(0, 1.55, cz);
        g.add(cb);
      }
      const suitcase = new THREE.Mesh(rbox(0.84, 0.21, 0.58, 0.03), mats.leatherTan);
      suitcase.position.set(0.04, 1.65, -1.02);
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.84, 10), mats.canvas);
      roll.rotation.z = Math.PI / 2; roll.position.set(0, 1.65, -0.36);
      g.add(suitcase, roll);

      buildFrontFascia(g, { style: 'luxuryTouring', frontFaceZ: 2.36, width: w, yCenter: 0.72, bumperY: 0.38, grilleW: 0.74, grilleH: 0.24, grilleY: 0.70, headMat });
      buildRearFascia(g, { rearFaceZ: -2.37, width: w, yTail: 0.78, bumperY: 0.38, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.00, mirrorZ: 0.68, mirrorMat: bodyMat, handleY: 0.82, handleZs: [0.22, -0.62], moldingY: 0.70, moldingZ0: -2.14, moldingZ1: 2.12 });
      wheels = attachWheelSet(g, { kit: 'classicTouring', trackHalfX: 0.83, bodyHalfW: w * 0.5, frontZ: 1.42, rearZ: -1.40, radius: 0.35, width: 0.24 });
      break;
    }

    // 5. Retro Two-Tone Camper Van (VW Type 2 style: cream upper, pop-top sleeper, visible camper seats & driver!)
    case 'camper': {
      const bv = 0.06, w = 1.82;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.14, 1.08], [2.10, 1.08], [2.16, 0.78],
        ],
        bottomY: 0.32, width: w, bevel: bv, frontWheelZ: 1.26, rearWheelZ: -1.26, wheelR: 0.36, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 1.72, zSeat: 1.06, yFloor: 0.66, cabinW: 1.62, seatRows: 2, leatherMat: mats.leatherTan, driverIdx: 0 });
      buildGreenhouseModule(g, {
        zRear: -2.06, zFront: 2.04, zRoofRear: -1.92, zRoofFront: 1.80,
        yBase: 1.12, yTop: 1.94, baseW: 1.74, roofW: 1.56, roofMat: mats.cream, pillarMat: mats.cream, extraPillars: [0.68, -0.58],
      });
      // Pop-top white fiberglass camper roof + chrome front emblem + chrome side belt molding
      const popTop = new THREE.Mesh(rbox(1.38, 0.17, 2.38, 0.05), mats.whitePaint);
      popTop.position.set(0, 2.04, -0.22);
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), mats.chrome);
      badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.96, 2.22);
      g.add(popTop, badge);
      buildFrontFascia(g, { style: 'classicRound', frontFaceZ: 2.20, width: w, yCenter: 0.74, bumperY: 0.40, grilleW: 0.66, grilleH: 0.14, grilleY: 1.15, headMat });
      buildRearFascia(g, { rearFaceZ: -2.20, width: w, yTail: 0.78, bumperY: 0.40, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.28, mirrorZ: 1.72, mirrorMat: mats.chrome, handleY: 0.94, handleZs: [1.10, -0.35], moldingY: 1.10, moldingZ0: -2.04, moldingZ1: 2.04 });
      wheels = attachWheelSet(g, { kit: 'classicTouring', trackHalfX: 0.84, bodyHalfW: w * 0.5, frontZ: 1.26, rearZ: -1.26, radius: 0.36, width: 0.25 });
      break;
    }

    // 6. Rugged Expedition 4x4 SUV (shares offroadAT wheel kit with Pickup, safari roof, expedition rack, bullbar & rear spare!)
    case 'suv': {
      const bv = 0.055, w = 1.88;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.24, 1.14], [0.90, 1.14], [2.10, 1.12], [2.26, 0.98],
        ],
        bottomY: 0.42, width: w, bevel: bv, frontWheelZ: 1.40, rearWheelZ: -1.36, wheelR: 0.42, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 0.76, zSeat: 0.08, yFloor: 0.62, cabinW: 1.60, seatRows: 2, leatherMat: mats.leatherDark, driverIdx: 1 });
      buildGreenhouseModule(g, {
        zRear: -2.14, zFront: 0.92, zRoofRear: -2.02, zRoofFront: 0.64,
        yBase: 1.16, yTop: 1.88, baseW: 1.72, roofW: 1.56, roofMat: mats.whitePaint, pillarMat: bodyMat, extraPillars: [-0.20, -1.10],
      });
      // Roof expedition rack + side awning roll + rear-door off-road spare + tubular front brush guard
      const rack = new THREE.Mesh(rbox(1.48, 0.08, 2.18, 0.02), mats.trimDark);
      rack.position.set(0, 1.98, -0.74);
      const awning = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.10, 10), mats.canvas);
      awning.rotation.x = Math.PI / 2; awning.position.set(0.76, 1.98, -0.74);
      const spare = buildWheelPart('offroadAT', 0.39, 0.25, true);
      spare.rotation.y = Math.PI / 2; spare.position.set(0, 1.06, -2.44);
      const barTop = new THREE.Mesh(rbox(1.06, 0.055, 0.055, 0.015), mats.trimDark);
      barTop.position.set(0, 0.98, 2.42);
      g.add(rack, awning, spare, barTop);
      for (const bx of [-0.50, 0.50]) {
        const post = new THREE.Mesh(rbox(0.055, 0.48, 0.055, 0.015), mats.trimDark);
        post.position.set(bx, 0.73, 2.42);
        g.add(post);
      }
      buildFrontFascia(g, { style: 'classicRound', frontFaceZ: 2.30, width: w, yCenter: 0.88, bumperY: 0.48, grilleW: 0.88, grilleH: 0.30, grilleY: 0.88, chromeBumper: false, headMat });
      buildRearFascia(g, { rearFaceZ: -2.28, width: w, yTail: 0.94, bumperY: 0.48, chromeBumper: false, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.26, mirrorZ: 0.72, mirrorMat: mats.trimDark, handleY: 0.98, handleZs: [0.22, -0.68], moldingY: 0.76, moldingZ0: -2.08, moldingZ1: 2.08, moldingMat: mats.trimDark });
      wheels = attachWheelSet(g, { kit: 'offroadAT', trackHalfX: 0.89, bodyHalfW: w * 0.5, frontZ: 1.40, rearZ: -1.36, radius: 0.42, width: 0.28 });
      break;
    }

    // 7. Open-Top Roadster (shares sportAlloy wheels & sculpted low nose with Coupe; open cockpit with driver & roll hoops!)
    case 'roadster': {
      const bv = 0.055, w = 1.70;
      // Sculpted lower roadster body with open cockpit notch!
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.02, 0.76], [-1.90, 0.82], [-0.66, 0.82], [-0.58, 0.64], [0.40, 0.64], [0.48, 0.84], [1.86, 0.74], [2.04, 0.56],
        ],
        bottomY: 0.27, width: w, bevel: bv, frontWheelZ: 1.26, rearWheelZ: -1.24, wheelR: 0.33, bodyMat,
      }));
      // Visible tan leather cockpit, steering wheel, driver & chrome twin roll hoops
      buildInteriorModule(g, { zDash: 0.44, zSeat: -0.26, yFloor: 0.34, cabinW: 1.46, seatRows: 1, leatherMat: mats.leatherTan, driverIdx: 2 });
      for (const sx of [-0.36, 0.36]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.024, 8, 16, Math.PI), mats.chrome);
        hoop.position.set(sx, 0.94, -0.52);
        g.add(hoop);
      }
      const tonneau = new THREE.Mesh(rbox(1.50, 0.11, 0.30, 0.04), mats.trimDark);
      tonneau.position.set(0, 0.86, -0.74);
      // Chrome-framed raked roadster windshield
      const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.44), mats.glass);
      ws.position.set(0, 1.00, 0.42);
      ws.rotation.x = -0.60;
      const wsTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.036, 0.045), mats.chrome);
      wsTop.position.set(0, 1.18, 0.30);
      g.add(tonneau, ws, wsTop);
      for (const s of [-1, 1]) {
        const aPil = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.46, 0.042), mats.chrome);
        aPil.position.set(s * 0.73, 1.00, 0.42);
        aPil.rotation.x = -0.60;
        g.add(aPil);
      }
      buildFrontFascia(g, { style: 'classicRound', frontFaceZ: 2.08, width: w, yCenter: 0.62, bumperY: 0.34, grilleW: 0.72, grilleH: 0.16, grilleY: 0.50, headMat });
      buildRearFascia(g, { rearFaceZ: -2.06, width: w, yTail: 0.66, bumperY: 0.34, wideTail: true, dualExhaust: true, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 0.88, mirrorZ: 0.48, mirrorMat: mats.chrome, handleY: 0.72, handleZs: [-0.16] });
      wheels = attachWheelSet(g, { kit: 'sportAlloy', trackHalfX: 0.78, bodyHalfW: w * 0.5, frontZ: 1.26, rearZ: -1.24, radius: 0.33, width: 0.24 });
      break;
    }

    // 8. Euro Hot-Hatch (shares sportAlloy wheels + euroQuad red-stripe GTI fascia + white contrast roof!)
    case 'hatchback': {
      const bv = 0.05, w = 1.70;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-1.84, 0.86], [-1.74, 0.90], [0.82, 0.88], [1.72, 0.84], [1.88, 0.68],
        ],
        bottomY: 0.28, width: w, bevel: bv, frontWheelZ: 1.18, rearWheelZ: -1.16, wheelR: 0.33, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 0.66, zSeat: 0.02, yFloor: 0.40, cabinW: 1.46, seatRows: 2, leatherMat: mats.leatherDark, driverIdx: 3 });
      buildGreenhouseModule(g, {
        zRear: -1.72, zFront: 0.82, zRoofRear: -1.36, zRoofFront: 0.32,
        yBase: 0.90, yTop: 1.42, baseW: 1.56, roofW: 1.36, roofMat: mats.whitePaint, pillarMat: bodyMat, extraPillars: [-0.36],
      });
      // Sporty hatch roof spoiler + racing white side stripe
      const spoiler = new THREE.Mesh(rbox(1.38, 0.065, 0.20, 0.02), mats.trimDark);
      spoiler.position.set(0, 1.45, -1.44);
      g.add(spoiler);
      buildFrontFascia(g, { style: 'euroQuad', frontFaceZ: 1.91, width: w, yCenter: 0.68, bumperY: 0.36, grilleW: 0.86, grilleH: 0.20, grilleY: 0.68, chromeBumper: false, headMat });
      buildRearFascia(g, { rearFaceZ: -1.89, width: w, yTail: 0.74, bumperY: 0.36, chromeBumper: false, wideTail: true, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 0.98, mirrorZ: 0.58, mirrorMat: mats.trimDark, handleY: 0.80, handleZs: [-0.10], moldingY: 0.58, moldingZ0: -1.56, moldingZ1: 1.56, moldingMat: mats.whitePaint });
      wheels = attachWheelSet(g, { kit: 'sportAlloy', trackHalfX: 0.78, bodyHalfW: w * 0.5, frontZ: 1.18, rearZ: -1.16, radius: 0.33, width: 0.23 });
      break;
    }

    // 9. Artisan Delivery Van (shares heavyCommercial wheels + heavyUtility fascia; open transparent cab + corrugated cargo box!)
    case 'delivery': {
      const bv = 0.055, w = 1.90;
      // Lower body + tall rear cargo box (leaving front cab greenhouse open for real transparent glass & visible driver!)
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.42, 2.16], [0.40, 2.16], [0.42, 1.18], [2.20, 1.14], [2.44, 0.96],
        ],
        bottomY: 0.36, width: w, bevel: bv, frontWheelZ: 1.56, rearWheelZ: -1.48, wheelR: 0.39, bodyMat,
      }));
      // Real visible cab interior + driver behind transparent greenhouse!
      buildInteriorModule(g, { zDash: 1.48, zSeat: 0.86, yFloor: 0.66, cabinW: 1.66, seatRows: 1, leatherMat: mats.leatherDark, driverIdx: 0 });
      buildGreenhouseModule(g, {
        zRear: 0.42, zFront: 1.60, zRoofRear: 0.42, zRoofFront: 1.24,
        yBase: 1.18, yTop: 2.14, baseW: 1.84, roofW: 1.72, roofMat: bodyMat, pillarMat: bodyMat, hasRearWindow: false,
      });
      for (const s of [-1, 1]) {
        // Commercial cream livery stripe + corrugated cargo panel ribs
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.16, 4.30), mats.cream);
        stripe.position.set(s * 0.955, 0.98, -0.22);
        g.add(stripe);
        for (let r = 0; r < 5; r++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.96, 0.055), mats.trimDark);
          rib.position.set(s * 0.958, 1.56, 0.06 - r * 0.52);
          g.add(rib);
        }
      }
      // Roof commercial steel ladder rack + amber clearance markers
      for (const s of [-1, 1]) {
        const lr = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.075, 2.86), mats.steelRim);
        lr.position.set(s * 0.68, 2.26, -0.68);
        g.add(lr);
      }
      for (const cx of [-0.62, 0, 0.62]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.06), mats.amber);
        m.position.set(cx, 2.24, 1.24);
        g.add(m);
      }
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.48, 0.04), mats.trimDark);
      seam.position.set(0, 1.32, -2.49);
      g.add(seam);

      buildFrontFascia(g, { style: 'heavyUtility', frontFaceZ: 2.48, width: w, yCenter: 0.78, bumperY: 0.44, grilleW: 0.96, grilleH: 0.30, grilleY: 0.78, chromeBumper: false, headMat });
      buildRearFascia(g, { rearFaceZ: -2.47, width: w, yTail: 0.86, bumperY: 0.44, chromeBumper: false, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.40, mirrorZ: 1.48, mirrorMat: mats.trimDark, handleY: 1.12, handleZs: [0.72] });
      wheels = attachWheelSet(g, { kit: 'heavyCommercial', trackHalfX: 0.88, bodyHalfW: w * 0.5, frontZ: 1.56, rearZ: -1.48, radius: 0.39, width: 0.26 });
      break;
    }

    // 10. Timber Flatbed Truck (shares heavyCommercial dually wheels + heavyUtility fascia + cab-over + chained timber logs!)
    case 'flatbed': {
      const bv = 0.06, w = 2.00;
      // Heavy chassis I-beam frame
      const chassis = new THREE.Mesh(rbox(1.48, 0.24, 5.56, 0.03), mats.trimDark);
      chassis.position.set(0, 0.68, 0);
      g.add(chassis);

      // Forward cab-over shell with carved front wheel arch
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [0.92, 1.44], [2.82, 1.44], [2.86, 1.12],
        ],
        bottomY: 0.56, width: w, bevel: bv, frontWheelZ: 1.98, rearWheelZ: -9.0, wheelR: 0.45, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 2.48, zSeat: 1.78, yFloor: 0.98, cabinW: 1.76, seatRows: 1, leatherMat: mats.leatherDark, driverIdx: 1 });
      buildGreenhouseModule(g, {
        zRear: 0.94, zFront: 2.82, zRoofRear: 1.00, zRoofFront: 2.66,
        yBase: 1.48, yTop: 2.34, baseW: 1.94, roofW: 1.82, roofMat: bodyMat, pillarMat: bodyMat,
      });
      // Sun visor + roof amber markers
      const visor = new THREE.Mesh(rbox(1.90, 0.07, 0.28, 0.02), mats.trimDark);
      visor.position.set(0, 2.32, 2.84); visor.rotation.x = 0.24;
      g.add(visor);
      for (const cx of [-0.66, 0, 0.66]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.06), mats.amber);
        m.position.set(cx, 2.42, 2.68);
        g.add(m);
      }

      // Heavy steel flatbed + drop-side timber planks + headache rack + stacked chained pine logs
      const deck = new THREE.Mesh(rbox(2.04, 0.14, 3.68, 0.02), mats.trimDark);
      deck.position.set(0, 0.90, -1.04);
      const headboard = new THREE.Mesh(rbox(2.00, 1.02, 0.08, 0.02), mats.trimDark);
      headboard.position.set(0, 1.46, 0.78);
      g.add(deck, headboard);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(rbox(0.08, 0.44, 3.62, 0.02), mats.woodLight);
        side.position.set(s * 0.98, 1.18, -1.04);
        g.add(side);
      }
      for (const [lx, ly] of [[-0.52, 1.16], [0, 1.16], [0.52, 1.16], [-0.26, 1.48], [0.26, 1.48]]) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.21, 3.36, 10), mats.wood);
        log.rotation.x = Math.PI / 2; log.position.set(lx, ly, -1.04); log.castShadow = true;
        g.add(log);
      }

      buildFrontFascia(g, { style: 'heavyUtility', frontFaceZ: 2.88, width: w, yCenter: 0.98, bumperY: 0.58, grilleW: 1.08, grilleH: 0.34, grilleY: 1.22, chromeBumper: false, headMat });
      buildRearFascia(g, { rearFaceZ: -2.86, width: w, yTail: 0.88, bumperY: 0.58, chromeBumper: false, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.76, mirrorZ: 2.74, mirrorMat: mats.trimDark, handleY: 1.32, handleZs: [1.56] });
      wheels = attachWheelSet(g, { kit: 'heavyCommercial', trackHalfX: 0.92, bodyHalfW: w * 0.5, frontZ: 1.98, rearZ: -1.62, radius: 0.45, width: 0.28, duallyRear: true });
      break;
    }

    // 11. Classic Muscle Fastback (shares sportAlloy wheels + euroQuad fascia + fastback cabin; hood scoop, twin stripes & wing!)
    case 'muscle': {
      const bv = 0.055, w = 1.86;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-2.26, 0.84], [-2.18, 0.90], [-1.38, 0.92], [0.84, 0.90], [2.14, 0.86], [2.28, 0.70],
        ],
        bottomY: 0.30, width: w, bevel: bv, frontWheelZ: 1.42, rearWheelZ: -1.36, wheelR: 0.36, bodyMat,
      }));
      buildInteriorModule(g, { zDash: 0.66, zSeat: -0.06, yFloor: 0.40, cabinW: 1.54, seatRows: 1, leatherMat: mats.leatherDark, driverIdx: 2 });
      buildGreenhouseModule(g, {
        zRear: -1.70, zFront: 0.78, zRoofRear: -0.78, zRoofFront: 0.14,
        yBase: 0.92, yTop: 1.36, baseW: 1.62, roofW: 1.38, roofMat: bodyMat, pillarMat: bodyMat,
      });
      // Hood power scoop + twin racing stripes + pedestal matte wing
      const scoop = new THREE.Mesh(rbox(0.58, 0.10, 0.88, 0.025), mats.trimDark);
      scoop.position.set(0, 0.96, 1.44);
      const stripeMat = colorHex === 0x26282e ? mats.amber : mats.whitePaint;
      for (const sx of [-0.18, 0.18]) {
        const sHood = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 1.34), stripeMat);
        sHood.position.set(sx, 0.95, 1.45);
        const sRoof = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.96), stripeMat);
        sRoof.position.set(sx, 1.425, -0.32);
        g.add(sHood, sRoof);
      }
      const wing = new THREE.Mesh(rbox(1.68, 0.052, 0.22, 0.015), mats.trimDark);
      wing.position.set(0, 1.04, -2.10);
      g.add(scoop, wing);
      for (const wx of [-0.56, 0.56]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.14), mats.trimDark);
        strut.position.set(wx, 0.95, -2.08);
        g.add(strut);
      }
      buildFrontFascia(g, { style: 'euroQuad', frontFaceZ: 2.32, width: w, yCenter: 0.68, bumperY: 0.36, grilleW: 1.56, grilleH: 0.24, grilleY: 0.68, headMat });
      buildRearFascia(g, { rearFaceZ: -2.31, width: w, yTail: 0.74, bumperY: 0.36, wideTail: true, dualExhaust: true, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 0.98, mirrorZ: 0.56, mirrorMat: bodyMat, handleY: 0.80, handleZs: [-0.18] });
      wheels = attachWheelSet(g, { kit: 'sportAlloy', trackHalfX: 0.86, bodyHalfW: w * 0.5, frontZ: 1.42, rearZ: -1.36, radius: 0.36, width: 0.28 });
      break;
    }

    // 12. Scenic Countryside Coach (shares heavyCommercial dually wheels + euroQuad fascia + panoramic transparent greenhouse!)
    case 'coach': {
      const bv = 0.06, w = 2.08;
      g.add(buildCarvedBodyShell({
        ptsUpperZY: [
          [-3.38, 1.38], [3.38, 1.38], [3.42, 0.96],
        ],
        bottomY: 0.40, width: w, bevel: bv, frontWheelZ: 2.18, rearWheelZ: -1.96, wheelR: 0.45, bodyMat,
      }));
      // Cream beltline + driver & passenger rows visible through panoramic glass!
      const belt = new THREE.Mesh(rbox(2.14, 0.14, 6.80, 0.02), mats.cream);
      belt.position.set(0, 1.24, 0);
      g.add(belt);
      buildInteriorModule(g, { zDash: 2.94, zSeat: 2.26, yFloor: 0.86, cabinW: 1.88, seatRows: 2, leatherMat: mats.leatherTan, driverIdx: 3 });
      // Additional passenger seat rows visible through panoramic coach windows
      for (const rz of [0.55, -0.45, -1.45, -2.45]) {
        const row = new THREE.Mesh(rbox(1.66, 0.44, 0.16, 0.04), mats.leatherTan);
        row.position.set(0, 1.28, rz);
        g.add(row);
      }
      buildGreenhouseModule(g, {
        zRear: -3.28, zFront: 3.30, zRoofRear: -3.14, zRoofFront: 3.04,
        yBase: 1.40, yTop: 2.50, baseW: 2.04, roofW: 1.88, roofMat: mats.cream, pillarMat: mats.cream,
        extraPillars: [2.0, 0.95, -0.1, -1.15, -2.2],
      });
      // Illuminated amber route signboard + roof luggage railing + roof AC unit
      const dest = new THREE.Mesh(rbox(1.24, 0.22, 0.10, 0.02), mats.amber);
      dest.position.set(0, 2.42, 3.16);
      const acPod = new THREE.Mesh(rbox(1.18, 0.16, 1.12, 0.04), mats.whitePaint);
      acPod.position.set(0, 2.62, 0.55);
      g.add(dest, acPod);
      for (const s of [-1, 1]) {
        const rRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.10, 4.40), mats.chrome);
        rRail.position.set(s * 0.78, 2.60, -0.70);
        g.add(rRail);
      }

      buildFrontFascia(g, { style: 'euroQuad', frontFaceZ: 3.44, width: w, yCenter: 0.86, bumperY: 0.50, grilleW: 1.06, grilleH: 0.34, grilleY: 0.86, headMat });
      buildRearFascia(g, { rearFaceZ: -3.42, width: w, yTail: 0.98, bumperY: 0.50, wideTail: false, dualExhaust: false, tailMat });
      addSideTrimModule(g, { width: w, mirrorY: 1.76, mirrorZ: 3.28, mirrorMat: mats.cream, handleY: 1.08, handleZs: [2.72] });
      wheels = attachWheelSet(g, { kit: 'heavyCommercial', trackHalfX: 0.94, bodyHalfW: w * 0.5, frontZ: 2.18, rearZ: -1.96, radius: 0.45, width: 0.28, duallyRear: true });
      break;
    }
  }

  // Bake static sub-meshes per material (and each spinning wheel) to collapse ~175 meshes/car -> ~10 draw calls!
  bakeTrafficVehicle(g, wheels, bodyMat);
  g.userData = { bodyMat, headMat, tailMat, wheels, spec, colorHex };
  return g;
}

/** Merges an array of BufferGeometries (baked into local space) into one flat non-indexed BufferGeometry. */
function mergeBakedGeometries(geos) {
  let totalVerts = 0;
  for (let i = 0; i < geos.length; i++) totalVerts += geos[i].attributes.position.count;
  const pos = new Float32Array(totalVerts * 3);
  const nor = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  let off = 0;
  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    const cnt = p.count;
    pos.set(p.array, off * 3);
    if (n) nor.set(n.array, off * 3);
    if (u) uv.set(u.array, off * 2);
    off += cnt;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}

/** Collapses all child meshes of `root` (skipping `skipSet` subtrees) into one merged Mesh per unique Material. */
function mergeGroupByMaterial(root, skipSet, shadowMat = null) {
  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();
  const relMat = new THREE.Matrix4();
  const buckets = new Map(); // Material -> BufferGeometry[]
  const toRemove = [];

  function collect(obj) {
    if (skipSet && skipSet.has(obj)) return;
    if (obj.isMesh && obj.geometry && obj.material && !Array.isArray(obj.material)) {
      relMat.multiplyMatrices(invRoot, obj.matrixWorld);
      const nonIdx = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
      nonIdx.applyMatrix4(relMat);
      if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();
      let list = buckets.get(obj.material);
      if (!list) { list = []; buckets.set(obj.material, list); }
      list.push(nonIdx);
      toRemove.push(obj);
      return;
    }
    const kids = obj.children;
    for (let i = 0; i < kids.length; i++) collect(kids[i]);
  }
  for (let i = 0; i < root.children.length; i++) collect(root.children[i]);

  for (const m of toRemove) m.parent?.remove(m);
  // Prune now-empty intermediate groups (never removing skipped wheel groups)
  for (let i = root.children.length - 1; i >= 0; i--) {
    const ch = root.children[i];
    if ((!skipSet || !skipSet.has(ch)) && ch.isGroup && ch.children.length === 0) root.remove(ch);
  }

  for (const [mat, geos] of buckets) {
    const mergedGeo = mergeBakedGeometries(geos);
    for (let i = 0; i < geos.length; i++) geos[i].dispose();
    const mesh = new THREE.Mesh(mergedGeo, mat);
    mesh.castShadow = shadowMat !== null && mat === shadowMat;
    mesh.receiveShadow = !mat.transparent;
    root.add(mesh);
  }
}

function bakeTrafficVehicle(root, wheels, bodyMat) {
  const wheelSet = new Set(wheels || []);
  for (const wg of wheelSet) mergeGroupByMaterial(wg, null, null);
  mergeGroupByMaterial(root, wheelSet, bodyMat);
}
