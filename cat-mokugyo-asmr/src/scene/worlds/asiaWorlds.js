import * as THREE from 'three';
import { buildDetailedKyotoZenShrineWorld } from './kyotoShrineWorld.js';
import { buildDetailedSakuraMatsuriWorld } from './sakuraMatsuriWorld.js';
import { buildDetailedJiangnanTeaPavilionWorld } from './jiangnanTeaWorld.js';
import { buildDetailedCrimsonLanternStreetWorld } from './crimsonLanternWorld.js';
import {
  makeMat,
  makeEmissiveMat,
  getStoneFlagstoneTexture,
  getWoodDeckPlankTexture,
  getShojiGridTexture,
  getImperialPlaqueTexture,
  getTatamiBoatTexture,
  getGoldenTileSlopeTexture,
  normalizeShapeUVs,
  buildGroundDisk,
  buildSculptedMountain,
  buildCurvedAsianRoof,
  buildLushSakuraTree,
  buildGlowingLantern,
  buildSunGlowHalo,
  addSoftClouds,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  buildDetailedPineTree,
  buildWeepingWillowTree,
  buildVolumetricSunbeams,
  buildMilkyWayBand,
  buildCozyTeaTrayProp,
} from './worldDetailBuilders.js';

function buildFiveTierPagoda(scale = 1.0) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);

  const redMat = makeMat(0xb8352a, { roughness: 0.58 });
  const creamMat = makeMat(0xf5ebd6, { roughness: 0.82 });
  const goldMat = makeMat(0xebc154, { roughness: 0.34, metalness: 0.68 });
  const stoneMat = makeMat(0x8a8780, { roughness: 0.9 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 2.6), stoneMat);
  plinth.position.y = 0.375;
  grp.add(plinth);

  let y = 0.75;
  for (let tier = 0; tier < 5; tier++) {
    const s = 1 - tier * 0.13;
    const w = 1.95 * s;
    const h = 0.88 * (1 - tier * 0.05);

    const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), tier === 0 ? redMat : creamMat);
    core.position.y = y + h / 2;
    grp.add(core);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * s, 0.065 * s, h, 8), redMat);
        col.position.set(sx * (w * 0.5 + 0.02), y + h / 2, sz * (w * 0.5 + 0.02));
        grp.add(col);
      }
    }

    const roof = buildCurvedAsianRoof({
      width: w * 1.56,
      depth: w * 1.56,
      height: 0.44 * s + 0.12,
      roofColor: 0x333945,
      ridgeColor: 0x20252e,
      goldTrim: 0xebc154,
    });
    roof.position.y = y + h - 0.04;
    grp.add(roof);
    y += h + 0.24 * s;
  }

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.55, 10), goldMat);
  spire.position.y = y + 0.88;
  grp.add(spire);
  for (let r = 0; r < 5; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11 - r * 0.012, 0.02, 6, 14), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 0.42 + r * 0.16;
    grp.add(ring);
  }
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
  jewel.position.y = y + 1.66;
  grp.add(jewel);
  return grp;
}

/**
 * Helper: Sculpted pointed-bow wooden boat hull (ExtrudeGeometry) so boats read unmistakably as boats!
 */
function buildPointedBoatHull({ length = 10.6, width = 5.4, depth = 1.25, hullMat, gunwaleMat, deckMat } = {}) {
  const grp = new THREE.Group();
  const halfL = length / 2;
  const halfW = width / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-halfL, 0);
  shape.quadraticCurveTo(-halfL * 0.72, halfW, -halfL * 0.32, halfW);
  shape.lineTo(halfL * 0.32, halfW);
  shape.quadraticCurveTo(halfL * 0.72, halfW, halfL, 0);
  shape.quadraticCurveTo(halfL * 0.72, -halfW, halfL * 0.32, -halfW);
  shape.lineTo(-halfL * 0.32, -halfW);
  shape.quadraticCurveTo(-halfL * 0.72, -halfW, -halfL, 0);

  // Main wooden boat hull positioned cleanly below y = 0 so its top bevel never covers the tatami deck!
  const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 3 });
  hullGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = -0.16;
  hull.castShadow = true;
  hull.receiveShadow = true;
  grp.add(hull);

  // Lower narrower keel layer underneath for sleek water-cutting boat profile
  const keelGeo = new THREE.ExtrudeGeometry(shape, { depth: depth * 0.55, bevelEnabled: false });
  keelGeo.rotateX(Math.PI / 2);
  keelGeo.scale(0.86, 1.0, 0.76);
  const keel = new THREE.Mesh(keelGeo, hullMat);
  keel.position.y = -depth * 0.78;
  grp.add(keel);

  // Raised sculpted wooden gunwale rim lip around the boat perimeter
  const rimPts = shape.getPoints(36).map((p) => new THREE.Vector3(p.x, 0.16, p.y));
  rimPts.push(rimPts[0].clone());
  const rim = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts), 56, 0.16, 8, true),
    gunwaleMat
  );
  grp.add(rim);

  // Flat usable deck surface flush at y = 0.0 inside the boat with normalized 0..1 UVs for crisp tatami/planks!
  const deckGeo = new THREE.ShapeGeometry(shape, 24);
  deckGeo.rotateX(-Math.PI / 2);
  deckGeo.scale(0.94, 1.0, 0.92);
  normalizeShapeUVs(deckGeo);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.y = 0.005;
  deck.receiveShadow = true;
  grp.add(deck);

  return grp;
}

// ==================== 1. KYOTO ZEN SHRINE — KIYOMIZU-DERA WOODEN CLIFF STAGE ====================
export function buildKyotoZenShrineWorld() {
  return buildDetailedKyotoZenShrineWorld();
}

// ==================== 2. SAKURA LANTERN MATSURI — JAPANESE YAKATABUNE FESTIVAL RIVERBOAT!! ====================
export function buildSakuraMatsuriWorld() {
  return buildDetailedSakuraMatsuriWorld();
}

// ==================== 3. JIANGNAN TEA PAVILION — LASHED BAMBOO GUILIN RAFT & WUPENG CANOPY!! ====================
export function buildJiangnanTeaPavilionWorld() {
  return buildDetailedJiangnanTeaPavilionWorld();
}

// ==================== 4. CRIMSON LANTERN STREET — IMPERIAL CURVED GOLDEN-TILE PALACE ROOF RIDGE!! ====================
export function buildCrimsonLanternStreetWorld() {
  return buildDetailedCrimsonLanternStreetWorld();
}
