// Maldives Lagoon Beach 3D World:
// - 3-tone crystal-aqua -> glowing turquoise -> reef-foam -> deep-sapphire Indian Ocean lagoon
// - Sweeping curved teak boardwalk & crescent chain of 5 curved-eave thatched Overwater Water Villas
// - Organic sculpted white coral sandbar with wet-sand shoreline & animated wave wash
// - Luxury teak beach sunbed, coconut drink, "MALDIVES" driftwood signpost, lush palms & hibiscus
// - Iconic red-and-white twin-float Maldivian Seaplane & bobbing Dhoni sailboat
import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  addFloatingMotes,
} from './worldHelpers.js';
import { getWaterRippleBumpTexture } from './worldDetailBuilders.js';
import {
  getMaldivesSkyTexture,
  getMaldivesLagoonColorTexture,
  getLagoonSparkleTexture,
  getCoralSandTexture,
  getBeachMatTexture,
  getThatchRoofTexture,
  getTeakPlankTexture,
  getSunGlowTexture,
  getResortSignBoardTexture,
} from './maldivesBeachTextures.js';

/** Sculpted curved-eave Maldivian palm-thatch roof (concave flared tropical silhouette, NOT a flat cone!) */
function createCurvedThatchRoofGeometry(baseRadius = 2.65, height = 1.95) {
  const pts = [
    new THREE.Vector2(baseRadius, 0.0),
    new THREE.Vector2(baseRadius * 0.86, height * 0.16),
    new THREE.Vector2(baseRadius * 0.64, height * 0.36),
    new THREE.Vector2(baseRadius * 0.40, height * 0.60),
    new THREE.Vector2(baseRadius * 0.19, height * 0.82),
    new THREE.Vector2(0.06, height * 0.96),
    new THREE.Vector2(0.0, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.computeVertexNormals();
  return geo;
}

/** Luxury Maldivian Overwater Water Villa with swept-eave thatch roof, billowing curtains, plunge pool & ladder */
function buildMaldivesWaterVilla(thatchMat, teakMat, { scale = 1.0, showUmbrella = true, showHammock = true } = {}) {
  const villa = new THREE.Group();
  villa.scale.setScalar(scale);

  const stiltMat = makeMat(0x6e4d30, { roughness: 0.88 });
  const wallMat = makeMat(0xfef7ea, { roughness: 0.76 });
  const trimMat = makeMat(0x835632, { roughness: 0.72 });
  const poolMat = new THREE.MeshPhysicalMaterial({
    color: 0x35e5ea,
    emissive: 0x149eb0,
    emissiveIntensity: 0.32,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8be9f2,
    roughness: 0.10,
    metalness: 0.08,
    clearcoat: 0.92,
  });
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });
  const lanternMat = makeEmissiveMat(0xfff4d4, 0xffc66e, 1.35, 0.35);

  // Stilts standing cleanly in the turquoise lagoon
  const stiltCoords = [
    [-2.2, -1.7], [0, -1.7], [2.2, -1.7],
    [-2.2, 0.25], [2.2, 0.25],
    [-2.2, 2.15], [0, 2.15], [2.2, 2.15],
  ];
  for (const [sx, sz] of stiltCoords) {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.125, 2.35, 8), stiltMat);
    stilt.position.set(sx, 0.12, sz);
    villa.add(stilt);
  }

  // Cantilevered teak overwater sun deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.18, 4.55), teakMat);
  deck.position.set(0, 1.16, 0.22);
  deck.receiveShadow = true;
  deck.castShadow = true;
  villa.add(deck);

  // Recessed glowing turquoise infinity plunge pool on the right front deck!
  const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 1.35), wallMat);
  poolFrame.position.set(1.38, 1.27, 1.48);
  villa.add(poolFrame);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.16), poolMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(1.38, 1.312, 1.48);
  villa.add(poolWater);

  // Overwater catamaran hammock net suspended over the left deck edge
  if (showHammock) {
    const hFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 1.18), trimMat);
    hFrame.position.set(-2.95, 1.14, 1.25);
    villa.add(hFrame);
    const net = new THREE.Mesh(
      new THREE.PlaneGeometry(1.26, 1.02),
      makeMat(0xf8f3e8, { roughness: 0.9, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    );
    net.rotation.x = -Math.PI / 2;
    net.position.set(-2.95, 1.16, 1.25);
    villa.add(net);
  }

  // Main rounded-corner luxury suite cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.65, 1.88, 2.55), wallMat);
  cabin.position.set(0, 2.16, -0.62);
  cabin.castShadow = true;
  villa.add(cabin);

  // Warm sunlit wooden verandah posts
  for (const px of [-2.18, 2.18]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 1.85, 8), trimMat);
    col.position.set(px, 2.14, 0.85);
    villa.add(col);
  }

  // Panoramic ocean-facing glass doors + mullions
  const door = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.56), glassMat);
  door.position.set(0, 2.08, 0.67);
  villa.add(door);
  const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.12, 0.14), trimMat);
  headerBeam.position.set(0, 2.94, 0.68);
  villa.add(headerBeam);
  for (const mx of [-1.26, -0.42, 0.42, 1.26]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.66, 0.10), trimMat);
    mullion.position.set(mx, 2.08, 0.68);
    villa.add(mullion);
  }

  // Billowing sheer white linen resort curtains on left & right verandah posts!
  const curtains = [];
  for (const side of [-1, 1]) {
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.66, 4, 6), curtainMat);
    curtain.position.set(side * 1.98, 2.10, 0.86);
    curtain.rotation.y = side * -0.18;
    villa.add(curtain);
    curtains.push({ mesh: curtain, side });
  }

  // 2-tier sculpted curved-eave Maldivian palm-thatch roof (unmistakable tropical bungalow silhouette!)
  const mainRoof = new THREE.Mesh(createCurvedThatchRoofGeometry(3.25, 2.05), thatchMat);
  mainRoof.scale.set(1.14, 1.0, 0.92);
  mainRoof.position.set(0, 2.92, -0.42);
  mainRoof.castShadow = true;
  villa.add(mainRoof);

  // Upper ventilation cap roof + timber ridge finial
  const capRoof = new THREE.Mesh(createCurvedThatchRoofGeometry(1.18, 0.72), thatchMat);
  capRoof.scale.set(1.12, 1.0, 0.92);
  capRoof.position.set(0, 4.78, -0.42);
  villa.add(capRoof);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.42, 8), trimMat);
  finial.position.set(0, 5.58, -0.42);
  villa.add(finial);

  // Cozy sun-deck lounge + optional turquoise resort parasol
  const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 0.64), trimMat);
  lounger.position.set(-1.18, 1.34, 1.56);
  villa.add(lounger);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.09, 0.56), makeMat(0xffffff, { roughness: 0.85 }));
  cushion.position.set(-1.18, 1.44, 1.56);
  villa.add(cushion);

  if (showUmbrella) {
    const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1.85, 8), trimMat);
    uPole.position.set(-1.82, 2.12, 1.72);
    villa.add(uPole);
    const uTop = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 0.34, 10),
      makeMat(0x20bfd0, { roughness: 0.76, side: THREE.DoubleSide })
    );
    uTop.position.set(-1.82, 2.98, 1.72);
    villa.add(uTop);
  }

  // Warm glowing rattan porch lanterns
  for (const lx of [-1.62, 1.62]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), lanternMat);
    lantern.scale.set(0.85, 1.25, 0.85);
    lantern.position.set(lx, 2.74, 0.96);
    villa.add(lantern);
  }

  // Wooden ladder stepping straight into the crystal lagoon
  for (const rx of [-0.18, 0.22]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.62, 8), trimMat);
    rail.position.set(rx, 0.62, 2.58);
    rail.rotation.x = 0.22;
    villa.add(rail);
  }
  for (let r = 0; r < 4; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 8), trimMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0.02, 0.24 + r * 0.30, 2.66 - r * 0.065);
    villa.add(rung);
  }

  return { villa, curtains };
}

/** Iconic Curved Wooden Resort Boardwalk (栈桥) on stilts with rope rails & warm bollard lanterns */
function buildCurvedBoardwalk(teakMat) {
  const grp = new THREE.Group();
  const postMat = makeMat(0x745032, { roughness: 0.86 });
  const ropeMat = makeMat(0xe5cfa2, { roughness: 0.9 });
  const lampMat = makeEmissiveMat(0xfff2cc, 0xffc870, 1.3, 0.35);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.6, 0.44, -3.5),
    new THREE.Vector3(6.2, 0.48, -9.2),
    new THREE.Vector3(4.2, 0.48, -14.8),
    new THREE.Vector3(-1.4, 0.48, -17.6),
    new THREE.Vector3(-8.2, 0.48, -19.2),
    new THREE.Vector3(-14.6, 0.48, -21.4),
  ]);

  const plankCount = 54;
  const up = new THREE.Vector3(0, 1, 0);
  const leftPosts = [];
  const rightPosts = [];

  for (let i = 0; i <= plankCount; i++) {
    const t = i / plankCount;
    const p = curve.getPointAt(t);
    const tang = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tang, up).normalize();
    const yaw = Math.atan2(tang.x, tang.z);

    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 0.44), teakMat);
    plank.position.copy(p);
    plank.rotation.y = yaw;
    plank.receiveShadow = true;
    grp.add(plank);

    if (i % 4 === 0) {
      for (const side of [-1, 1]) {
        const px = p.x + right.x * side * 0.66;
        const pz = p.z + right.z * side * 0.66;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.55, 8), postMat);
        post.position.set(px, p.y - 0.12, pz);
        grp.add(post);

        const topPt = new THREE.Vector3(px, p.y + 0.58, pz);
        if (side < 0) leftPosts.push(topPt);
        else rightPosts.push(topPt);

        // Warm resort walkway bollard light every second pair
        if (i % 8 === 0 && i > 0) {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), lampMat);
          cap.position.set(px, p.y + 0.68, pz);
          grp.add(cap);
        }
      }
    }
  }

  // Sweeping nautical rope handrails along both sides of the curved boardwalk
  for (const pts of [leftPosts, rightPosts]) {
    if (pts.length >= 2) {
      const ropeCurve = new THREE.CatmullRomCurve3(pts);
      const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 44, 0.022, 6, false), ropeMat);
      grp.add(rope);
    }
  }

  return grp;
}

/** Sculpted Leaning Coconut Palm with smooth curved tapered trunk & lush feathered fronds */
function buildLushCoconutPalm({ height = 3.6, leanX = 1.15, leanZ = 0.25, crownScale = 0.96 } = {}) {
  const palm = new THREE.Group();
  const trunkMat = makeMat(0x9a7452, { roughness: 0.88 });
  const ringMat = makeMat(0x745336, { roughness: 0.92 });
  const frondDeep = makeMat(0x288c44, { roughness: 0.60, side: THREE.DoubleSide });
  const frondSun = makeMat(0x5ec248, { roughness: 0.54, side: THREE.DoubleSide });

  // Smooth curved sweeping coconut trunk via CatmullRomCurve3 + tapered radius rings (no chunky stair-step blocks!)
  const curvePts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const bend = Math.sin(t * Math.PI * 0.68);
    curvePts.push(new THREE.Vector3(bend * leanX, t * height, bend * leanZ));
  }
  const trunkCurve = new THREE.CatmullRomCurve3(curvePts);
  const segs = 18;
  const frames = trunkCurve.computeFrenetFrames(segs, false);
  const trunkPos = [];
  const trunkIdx = [];
  const radSegs = 10;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const c = trunkCurve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = THREE.MathUtils.lerp(0.20, 0.082, Math.pow(t, 0.82)) * (1 + (i % 2 === 0 ? 0.045 : -0.025));
    for (let j = 0; j <= radSegs; j++) {
      const a = (j / radSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      trunkPos.push(
        c.x + r * (ca * N.x + sa * B.x),
        c.y + r * (ca * N.y + sa * B.y),
        c.z + r * (ca * N.z + sa * B.z)
      );
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radSegs; j++) {
      const a = i * (radSegs + 1) + j;
      const b = a + radSegs + 1;
      trunkIdx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const trunkGeo = new THREE.BufferGeometry();
  trunkGeo.setAttribute('position', new THREE.Float32BufferAttribute(trunkPos, 3));
  trunkGeo.setIndex(trunkIdx);
  trunkGeo.computeVertexNormals();
  const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
  trunkMesh.castShadow = true;
  palm.add(trunkMesh);

  // Subtle decorative bark collar rings along the smooth curved trunk
  for (let i = 2; i < segs; i += 2) {
    const t = i / segs;
    const c = trunkCurve.getPointAt(t);
    const r = THREE.MathUtils.lerp(0.20, 0.084, Math.pow(t, 0.82));
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 12), ringMat);
    band.position.copy(c);
    band.lookAt(trunkCurve.getPointAt(Math.min(1, t + 0.05)));
    palm.add(band);
  }

  const topPos = trunkCurve.getPointAt(1.0);
  const crown = new THREE.Group();
  crown.position.set(topPos.x, topPos.y + 0.06, topPos.z);
  crown.scale.setScalar(crownScale);

  // Cluster of green & golden island coconuts tucked beneath the fronds
  const nutMat = makeMat(0x5f8530, { roughness: 0.48 });
  const nutRipeMat = makeMat(0x7c5328, { roughness: 0.68 });
  for (let c = 0; c < 5; c++) {
    const a = (c / 5) * Math.PI * 2 + 0.3;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), c % 2 === 0 ? nutMat : nutRipeMat);
    nut.scale.set(0.95, 1.12, 0.95);
    nut.position.set(Math.cos(a) * 0.15, -0.09 - (c % 2) * 0.03, Math.sin(a) * 0.15);
    crown.add(nut);
  }

  // Sculpted gracefully arching V-folded feathered palm frond blades
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.72, 0.38, 2.05, 0.04);
  frondShape.quadraticCurveTo(0.72, -0.38, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 12);
  const pos = frondGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const arch = -0.36 * px * px + 0.44 * px;
    pos.setXYZ(i, px, arch - Math.abs(py) * 0.38, py);
  }
  frondGeo.computeVertexNormals();

  for (let i = 0; i < 12; i++) {
    const frond = new THREE.Mesh(frondGeo, i % 3 === 0 ? frondSun : frondDeep);
    frond.rotation.y = (i / 12) * Math.PI * 2 + (i % 2) * 0.12;
    frond.rotation.z = -0.22 + (i % 2) * 0.14;
    frond.scale.setScalar(0.92 + (i % 3) * 0.08);
    crown.add(frond);
  }
  for (let i = 0; i < 6; i++) {
    const upper = new THREE.Mesh(frondGeo, frondSun);
    upper.rotation.y = (i / 6) * Math.PI * 2 + 0.3;
    upper.rotation.z = 0.24;
    upper.position.y = 0.07;
    upper.scale.setScalar(0.74);
    crown.add(upper);
  }

  palm.add(crown);
  return { palm, crown };
}

/** Luxury Beach Resort Lounge Vignette: teak sunbed, striped parasol, coconut drink & "MALDIVES" driftwood signpost */
function buildBeachResortLounge(teakMat) {
  const grp = new THREE.Group();
  const woodMat = makeMat(0x9b6d42, { roughness: 0.78 });
  const cushionMat = makeMat(0xfffaf0, { roughness: 0.86 });
  const towelMat = makeMat(0x1fc4cf, { roughness: 0.88 });

  // 1. Teak resort sun lounger + crisp white cushion + rolled turquoise beach towel
  const bed = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.11, 0.78), teakMat);
  frame.position.y = 0.26;
  frame.castShadow = true;
  bed.add(frame);
  for (const [lx, lz] of [[-0.72, -0.30], [0.72, -0.30], [-0.72, 0.30], [0.72, 0.30]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.26, 8), woodMat);
    leg.position.set(lx, 0.13, lz);
    bed.add(leg);
  }
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.09, 0.70), cushionMat);
  mattress.position.set(0.22, 0.35, 0);
  bed.add(mattress);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.70), cushionMat);
  backrest.position.set(-0.56, 0.50, 0);
  backrest.rotation.z = -0.52;
  bed.add(backrest);
  const towelRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.58, 12), towelMat);
  towelRoll.rotation.x = Math.PI / 2;
  towelRoll.position.set(-0.46, 0.61, 0);
  bed.add(towelRoll);

  bed.position.set(-0.35, 0, 0.2);
  bed.rotation.y = 0.55;
  grp.add(bed);

  // 2. Striped coral-and-cream tropical parasol
  const parasol = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 2.75, 10), woodMat);
  pole.position.y = 1.38;
  pole.castShadow = true;
  parasol.add(pole);
  const segs = 12;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const mat = makeMat(i % 2 === 0 ? 0xf27662 : 0xfff8ec, { roughness: 0.76, side: THREE.DoubleSide });
    const slice = new THREE.Mesh(new THREE.ConeGeometry(1.48, 0.52, 2, 1, true, a0, (Math.PI * 2) / segs), mat);
    slice.position.y = 2.58;
    slice.castShadow = true;
    parasol.add(slice);
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), makeMat(0xf5c85b, { roughness: 0.4 }));
  finial.position.y = 2.86;
  parasol.add(finial);
  parasol.position.set(-0.65, 0, -0.35);
  parasol.rotation.z = 0.14;
  grp.add(parasol);

  // 3. Round teak side table with fresh green drinking coconut + pink umbrella straw!
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.06, 16), teakMat);
  tableTop.position.set(0.65, 0.42, 0.55);
  grp.add(tableTop);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.42, 10), woodMat);
  tableLeg.position.set(0.65, 0.21, 0.55);
  grp.add(tableLeg);

  const coco = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), makeMat(0x5a9e3b, { roughness: 0.52 }));
  coco.scale.set(0.95, 1.12, 0.95);
  coco.position.set(0.65, 0.56, 0.55);
  grp.add(coco);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), makeMat(0xff6b8b, { roughness: 0.4 }));
  straw.position.set(0.69, 0.70, 0.55);
  straw.rotation.z = -0.32;
  grp.add(straw);

  // 4. Charming weathered driftwood beach signpost ("MALDIVES" / "WATER VILLAS →")
  const signPost = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 1.95, 8), woodMat);
  post.position.y = 0.96;
  post.rotation.z = -0.04;
  post.castShadow = true;
  signPost.add(post);

  const board1 = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.30, 0.055),
    makeMat(0xffffff, { map: getResortSignBoardTexture('MALDIVES', '#f4dcb2', '#0f6a82'), roughness: 0.82 })
  );
  board1.position.set(0.12, 1.62, 0.05);
  board1.rotation.z = 0.06;
  board1.castShadow = true;
  signPost.add(board1);

  const board2 = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.25, 0.05),
    makeMat(0xffffff, { map: getResortSignBoardTexture('VILLAS →', '#e8f7f5', '#e0644f'), roughness: 0.82 })
  );
  board2.position.set(0.18, 1.26, 0.05);
  board2.rotation.z = -0.05;
  board2.castShadow = true;
  signPost.add(board2);

  signPost.position.set(1.22, 0, -0.55);
  signPost.rotation.y = 0.36;
  grp.add(signPost);

  return grp;
}

/** Sculpted arching tropical beach fern blades with delicate 5-petal hibiscus blooms */
function buildTropicalFoliageCluster(flowerHex = 0xff5e8a) {
  const grp = new THREE.Group();
  const leafMat = makeMat(0x288d48, { roughness: 0.62, side: THREE.DoubleSide });
  const brightLeafMat = makeMat(0x4eb954, { roughness: 0.56, side: THREE.DoubleSide });
  const flowerMat = makeMat(flowerHex, { roughness: 0.46, side: THREE.DoubleSide });
  const stamenMat = makeMat(0xffdf59, { roughness: 0.4 });

  // Arching pointed fern-blade geometry
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.quadraticCurveTo(0.28, 0.16, 0.85, 0.02);
  bladeShape.quadraticCurveTo(0.28, -0.16, 0, 0);
  const bladeGeo = new THREE.ShapeGeometry(bladeShape, 8);
  const bp = bladeGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const bx = bp.getX(i);
    const by = bp.getY(i);
    bp.setXYZ(i, bx, -0.45 * bx * bx + 0.58 * bx - Math.abs(by) * 0.25, by);
  }
  bladeGeo.computeVertexNormals();

  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.18;
    const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? leafMat : brightLeafMat);
    blade.rotation.y = a;
    blade.rotation.z = 0.22 + (i % 3) * 0.14;
    blade.scale.setScalar(0.78 + (i % 3) * 0.16);
    blade.position.y = 0.04;
    grp.add(blade);
  }

  // 3 sculpted 5-petal tropical hibiscus blossoms nestled among the fern fronds
  for (let f = 0; f < 3; f++) {
    const fa = f * 2.1 + 0.4;
    const bloom = new THREE.Group();
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.CircleGeometry(0.068, 8), flowerMat);
      petal.rotation.x = -Math.PI / 2 + 0.35;
      petal.rotation.z = pa;
      petal.position.set(Math.cos(pa) * 0.055, 0, Math.sin(pa) * 0.055);
      bloom.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), stamenMat);
    center.position.y = 0.02;
    bloom.add(center);
    bloom.position.set(Math.cos(fa) * 0.34, 0.34 + (f % 2) * 0.09, Math.sin(fa) * 0.32);
    bloom.rotation.set(0.35, fa, 0.2);
    grp.add(bloom);
  }
  return grp;
}

function buildDhoniBoat() {
  const boat = new THREE.Group();
  const hullMat = makeMat(0xfff8ec, { roughness: 0.38 });
  const stripeMat = makeMat(0x16b8c8, { roughness: 0.42 });
  const woodMat = makeMat(0x8e5d38, { roughness: 0.72 });
  const sailMat = makeMat(0xfffbf2, { roughness: 0.76, side: THREE.DoubleSide });

  const hull = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 12, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54), hullMat);
  hull.scale.set(1.9, 0.55, 0.70);
  hull.position.y = 0.22;
  boat.add(hull);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.06, 8, 28), stripeMat);
  trim.rotation.x = Math.PI / 2;
  trim.scale.set(1.86, 0.68, 1);
  trim.position.y = 0.24;
  boat.add(trim);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 2.95, 8), woodMat);
  mast.position.set(0.1, 1.58, 0);
  boat.add(mast);

  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.quadraticCurveTo(0.95, 0.78, 1.62, 0.12);
  sailShape.quadraticCurveTo(0.72, 1.5, 0.04, 2.42);
  sailShape.closePath();
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape, 10), sailMat);
  sail.position.set(0.14, 0.48, 0.02);
  sail.rotation.y = 0.22;
  boat.add(sail);

  return boat;
}

function buildStarfish(colorHex = 0xf47b6a) {
  const star = new THREE.Group();
  const mat = makeMat(colorHex, { roughness: 0.72 });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat);
  center.scale.set(1, 0.42, 1);
  star.add(center);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 8), mat);
    arm.rotation.z = -Math.PI / 2;
    arm.rotation.y = a;
    arm.scale.set(0.55, 1, 1);
    arm.position.set(Math.cos(a) * 0.11, 0.01, -Math.sin(a) * 0.11);
    star.add(arm);
  }
  return star;
}

export function buildMaldivesBeachWorld() {
  const root = new THREE.Group();

  // 1. Luminous Tropical Maldives Sky Dome, Glowing Sun & Trade-Wind Cumulus Clouds
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(66, 30, 18),
    new THREE.MeshBasicMaterial({ map: getMaldivesSkyTexture(), side: THREE.BackSide, fog: false })
  );
  root.add(skyDome);

  const sunSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: getSunGlowTexture(), transparent: true, depthWrite: false, fog: false })
  );
  sunSprite.position.set(-12, 15.5, -44);
  sunSprite.scale.set(19, 19, 1);
  root.add(sunSprite);

  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.90, fog: false });
  const clouds = [];
  const cloudSeeds = [
    [-22, 11.8, -38, 1.45],
    [-6, 13.6, -44, 1.25],
    [13, 12.2, -40, 1.55],
    [27, 10.6, -34, 1.20],
  ];
  for (const [cx, cy, cz, cs] of cloudSeeds) {
    const cGrp = new THREE.Group();
    const puffs = [
      [0, 0, 0, 2.0, 0.78, 0.92],
      [-1.55, -0.18, 0.1, 1.4, 0.62, 0.8],
      [1.60, -0.20, -0.1, 1.5, 0.65, 0.82],
      [0.45, 0.46, 0.05, 1.2, 0.65, 0.78],
    ];
    for (const [px, py, pz, sx, sy, sz] of puffs) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), cloudMat);
      puff.position.set(px, py, pz);
      puff.scale.set(sx, sy, sz);
      cGrp.add(puff);
    }
    cGrp.position.set(cx, cy, cz);
    cGrp.scale.setScalar(cs);
    root.add(cGrp);
    clouds.push({ mesh: cGrp, baseX: cx, phase: cx * 0.14 });
  }

  // 2. Iconic Jewel-Tone Maldives Lagoon (envMapIntensity ~ 0.05 & fog: false prevent grey studio/fog washout!)
  const waterBump = getWaterRippleBumpTexture().clone();
  waterBump.needsUpdate = true;
  waterBump.wrapS = THREE.RepeatWrapping;
  waterBump.wrapT = THREE.RepeatWrapping;
  waterBump.repeat.set(16, 16);

  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getMaldivesLagoonColorTexture(),
    emissive: 0x0ca8ba,
    emissiveIntensity: 0.22,
    roughness: 0.26,
    metalness: 0.0,
    envMapIntensity: 0.05,
    bumpMap: waterBump,
    bumpScale: 0.10,
    fog: false,
  });
  const ocean = new THREE.Mesh(new THREE.CircleGeometry(64, 56), oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -0.24, -4.0);
  ocean.receiveShadow = true;
  root.add(ocean);

  // Translucent drifting sunlit water-caustic & wave-glint shimmer sheet floating just over the lagoon!
  const sparkleTex = getLagoonSparkleTexture().clone();
  sparkleTex.needsUpdate = true;
  sparkleTex.wrapS = THREE.RepeatWrapping;
  sparkleTex.wrapT = THREE.RepeatWrapping;
  sparkleTex.repeat.set(9, 9);
  const sparkleMesh = new THREE.Mesh(
    new THREE.CircleGeometry(42, 48),
    new THREE.MeshBasicMaterial({
      map: sparkleTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      fog: false,
    })
  );
  sparkleMesh.rotation.x = -Math.PI / 2;
  sparkleMesh.position.set(0, -0.215, -4.0);
  root.add(sparkleMesh);

  // Dual animated gentle translucent shoreline surf wash rings gliding across the wet sand!
  const surfMat1 = new THREE.MeshBasicMaterial({ color: 0xfaffff, transparent: true, opacity: 0.58, depthWrite: false });
  const surfRing1 = new THREE.Mesh(new THREE.RingGeometry(4.95, 5.58, 52), surfMat1);
  surfRing1.rotation.x = -Math.PI / 2;
  surfRing1.position.set(0, -0.17, 0.55);
  surfRing1.scale.set(1.26, 0.88, 1);
  root.add(surfRing1);

  const surfMat2 = new THREE.MeshBasicMaterial({ color: 0xbefcf9, transparent: true, opacity: 0.34, depthWrite: false });
  const surfRing2 = new THREE.Mesh(new THREE.RingGeometry(5.55, 6.45, 52), surfMat2);
  surfRing2.rotation.x = -Math.PI / 2;
  surfRing2.position.set(0, -0.19, 0.55);
  surfRing2.scale.set(1.26, 0.88, 1);
  root.add(surfRing2);

  // 3. Sculpted Organic White Coral Sandbar + Wet-Sand Tidal Rim (flat center at y = 0 for cat & instruments!)
  const wetSandMat = makeMat(0xd9c29c, { roughness: 0.52, metalness: 0.04 });
  const wetSand = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 6.2, 0.36, 52), wetSandMat);
  wetSand.scale.set(1.26, 1, 0.88);
  wetSand.position.set(0, -0.24, 0.55);
  wetSand.receiveShadow = true;
  root.add(wetSand);

  const sandMat = makeMat(0xffffff, { map: getCoralSandTexture(), roughness: 0.90, metalness: 0.0 });
  const sandGeo = new THREE.CylinderGeometry(4.85, 5.55, 0.42, 52);
  const sPos = sandGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const y = sPos.getY(i);
    const z = sPos.getZ(i);
    const a = Math.atan2(z, x);
    // Natural organic curved sandbank shoreline wobble (keeps central 2.4m pad flat!)
    const r = Math.hypot(x, z);
    if (r > 2.5) {
      const organic = 1 + Math.sin(a * 3 + 0.4) * 0.055 + Math.cos(a * 5 - 0.8) * 0.032;
      sPos.setX(i, x * organic);
      sPos.setZ(i, z * organic);
    }
    sPos.setY(i, y);
  }
  sandGeo.computeVertexNormals();
  const sandbank = new THREE.Mesh(sandGeo, sandMat);
  sandbank.scale.set(1.24, 1, 0.88);
  sandbank.position.set(0, -0.21, 0.55);
  sandbank.receiveShadow = true;
  root.add(sandbank);

  // Woven resort seagrass beach mat right beneath the cat, wooden fish & alms bowl
  const matMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.18, 0.032, 42),
    makeMat(0xffffff, { map: getBeachMatTexture(), roughness: 0.88 })
  );
  matMesh.position.set(0, 0.016, 0.26);
  matMesh.receiveShadow = true;
  root.add(matMesh);

  // 4. SIGNATURE MALDIVES POSTCARD CENTERPIECE: Curved Boardwalk + Crescent Chain of 5 Overwater Water Villas!
  const thatchMat = makeMat(0xffffff, { map: getThatchRoofTexture(), roughness: 0.92 });
  const teakMat = makeMat(0xffffff, { map: getTeakPlankTexture(), roughness: 0.74 });

  root.add(buildCurvedBoardwalk(teakMat));

  const allCurtains = [];
  const villaSpecs = [
    // Iconic crescent row gracefully spaced across the glowing turquoise lagoon with wide blue sky & horizon above!
    { pos: [7.6, -0.44, -12.6], rotY: -0.56, scale: 0.74, showUmbrella: true, showHammock: true },
    { pos: [3.8, -0.44, -17.6], rotY: -0.24, scale: 0.68, showUmbrella: true, showHammock: false },
    { pos: [-1.4, -0.44, -20.2], rotY: 0.12, scale: 0.65, showUmbrella: true, showHammock: true },
    { pos: [-7.6, -0.44, -21.8], rotY: 0.32, scale: 0.62, showUmbrella: false, showHammock: true },
    { pos: [-13.8, -0.44, -23.6], rotY: 0.44, scale: 0.58, showUmbrella: true, showHammock: false },
  ];
  for (const vs of villaSpecs) {
    const { villa, curtains } = buildMaldivesWaterVilla(thatchMat, teakMat, vs);
    villa.position.set(...vs.pos);
    villa.rotation.y = vs.rotY;
    root.add(villa);
    allCurtains.push(...curtains);
  }

  // Distant palm-tufted coral atoll islet glowing on the right deep-sapphire horizon
  const atoll = new THREE.Group();
  const atollHalo = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 28),
    new THREE.MeshBasicMaterial({ color: 0x3ae2e4, transparent: true, opacity: 0.45, depthWrite: false })
  );
  atollHalo.rotation.x = -Math.PI / 2;
  atollHalo.position.y = -0.21;
  atoll.add(atollHalo);
  const islet = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.8, 0.45, 24), sandMat);
  islet.position.y = -0.18;
  atoll.add(islet);
  const { palm: farPalm1 } = buildLushCoconutPalm({ height: 4.6, leanX: -0.8, leanZ: 0.2, crownScale: 0.92 });
  farPalm1.position.set(-0.8, 0, -0.2);
  atoll.add(farPalm1);
  const { palm: farPalm2 } = buildLushCoconutPalm({ height: 3.9, leanX: 0.7, leanZ: -0.1, crownScale: 0.82 });
  farPalm2.position.set(0.9, 0, 0.4);
  atoll.add(farPalm2);
  atoll.position.set(17.5, 0, -25.5);
  root.add(atoll);

  // 5. Lush Framing Coconut Palms (sized & curved so green fronds + coconuts arch right inside the upper corners!)
  const palms = [];
  const palmSpecs = [
    { pos: [-5.15, -0.02, -1.65], height: 3.45, leanX: 1.25, leanZ: 0.25, crownScale: 0.94 },
    { pos: [5.15, -0.02, -1.35], height: 3.35, leanX: -1.18, leanZ: 0.22, crownScale: 0.92 },
    { pos: [-6.6, -0.04, 1.3], height: 3.9, leanX: 0.85, leanZ: -0.15, crownScale: 0.88 },
    { pos: [6.6, -0.04, 1.2], height: 3.8, leanX: -0.82, leanZ: -0.15, crownScale: 0.86 },
  ];
  for (const ps of palmSpecs) {
    const { palm, crown } = buildLushCoconutPalm(ps);
    palm.position.set(...ps.pos);
    root.add(palm);
    palms.push({ crown, phase: ps.pos[0] * 0.45 });
  }

  const bushL = buildTropicalFoliageCluster(0xff5e8a);
  bushL.position.set(-4.5, -0.04, -0.6);
  bushL.scale.setScalar(0.92);
  root.add(bushL);

  const bushR = buildTropicalFoliageCluster(0xff8a5c);
  bushR.position.set(4.55, -0.04, -0.45);
  bushR.scale.setScalar(0.88);
  root.add(bushR);

  // 6. Beach Resort Foreground Lounge (Sunbed, Striped Parasol, Coconut Drink & "MALDIVES" Signpost)
  const lounge = buildBeachResortLounge(teakMat);
  lounge.position.set(-3.35, 0.0, -1.35);
  root.add(lounge);

  // Coral starfish & pearly spiral conch shells on the white sand
  const star1 = buildStarfish(0xf57a65);
  star1.position.set(-2.15, 0.02, 2.02);
  star1.rotation.y = 0.6;
  root.add(star1);

  const star2 = buildStarfish(0xffae52);
  star2.position.set(2.55, 0.02, 1.78);
  star2.scale.setScalar(0.78);
  star2.rotation.y = 1.9;
  root.add(star2);

  const shellMat = makeMat(0xfff1e4, { roughness: 0.36 });
  for (const [sx, sz, rot] of [[2.2, 2.25, 0.4], [-2.85, 1.05, 1.7], [3.15, 0.55, 2.5]]) {
    const shell = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 10), shellMat);
    shell.rotation.set(Math.PI / 2 - 0.15, rot, 0.3);
    shell.position.set(sx, 0.045, sz);
    root.add(shell);
  }

  // 7. Bobbing Dhoni Sailboat in the crystal turquoise lagoon
  const dhoni = buildDhoniBoat();
  dhoni.position.set(-5.8, -0.20, -10.8);
  dhoni.rotation.y = 0.62;
  dhoni.scale.setScalar(0.86);
  root.add(dhoni);

  // Subtle sunlit sea-mist sparkles
  const motes = addFloatingMotes(root, {
    count: 22,
    color: 0xfff8dc,
    spreadX: 7.5,
    minY: 0.6,
    maxY: 4.5,
    zCenter: -2.5,
    zSpread: 7,
    size: 0.042,
  });

  return {
    root,
    update(elapsed) {
      // Shimmering animated water ripples & sunlit wave-glint caustic overlay across the Maldives lagoon
      waterBump.offset.x = elapsed * 0.020;
      waterBump.offset.y = Math.sin(elapsed * 0.18) * 0.05 + elapsed * 0.011;
      sparkleTex.offset.x = -elapsed * 0.014;
      sparkleTex.offset.y = Math.cos(elapsed * 0.14) * 0.04 + elapsed * 0.016;

      // Dual gentle asynchronous shoreline surf tongues washing softly onto wet sand
      const w1 = Math.sin(elapsed * 0.72);
      surfRing1.scale.set(1.26 + w1 * 0.032, 0.88 + w1 * 0.024, 1);
      surfMat1.opacity = 0.30 + (w1 * 0.5 + 0.5) * 0.38;

      const w2 = Math.sin(elapsed * 0.72 - 1.4);
      surfRing2.scale.set(1.26 + w2 * 0.038, 0.88 + w2 * 0.028, 1);
      surfMat2.opacity = 0.18 + (w2 * 0.5 + 0.5) * 0.24;

      // Billowing white resort curtains on all 5 overwater villas
      for (const c of allCurtains) {
        c.mesh.rotation.x = Math.sin(elapsed * 1.45 + c.side) * 0.10;
        c.mesh.rotation.y = c.side * (-0.18 + Math.sin(elapsed * 1.15) * 0.08);
      }

      // Gently swaying coconut palm crowns
      for (const p of palms) {
        p.crown.rotation.z = Math.sin(elapsed * 1.1 + p.phase) * 0.042;
        p.crown.rotation.x = Math.cos(elapsed * 0.85 + p.phase) * 0.03;
      }

      // Gently bobbing Dhoni sailboat
      dhoni.position.y = -0.20 + Math.sin(elapsed * 1.15) * 0.06;
      dhoni.rotation.z = Math.sin(elapsed * 1.0 + 0.4) * 0.045;
      dhoni.rotation.x = Math.cos(elapsed * 0.85) * 0.025;

      // Slowly drifting trade-wind clouds
      for (const c of clouds) {
        c.mesh.position.x = c.baseX + Math.sin(elapsed * 0.055 + c.phase) * 2.2;
      }

      for (const m of motes) {
        const d = m.userData;
        m.position.y = d.by + Math.sin(elapsed * d.speed + d.phase) * 0.28;
        m.position.x = d.bx + Math.cos(elapsed * d.speed * 0.7 + d.phase) * 0.24;
        m.rotation.y = elapsed * d.speed;
      }
    },
  };
}
