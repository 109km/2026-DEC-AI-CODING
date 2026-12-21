import * as THREE from 'three';
import { buildDetailedGoldenSunTempleWorld } from './gizaPyramidWorld.js';
import { buildDetailedStarryNileOasisWorld } from './nileOasisWorld.js';
import { buildDetailedTalaveraSunPlazaWorld } from './xochimilcoCanalWorld.js';
import { buildDetailedMarigoldNightWorld } from './marigoldFiestaWorld.js';
import {
  makeMat,
  makeEmissiveMat,
  getSandRippleTexture,
  getStoneFlagstoneTexture,
  getTalaveraPlazaTexture,
  getPyramidMasonryTexture,
  getHieroglyphWallTexture,
  getPapelPicadoTexture,
  getWoodDeckPlankTexture,
  getMarigoldCarpetTexture,
  getGatoSignTexture,
  normalizeShapeUVs,
  buildGroundDisk,
  buildLushPalmTree,
  buildSunGlowHalo,
  addSoftClouds,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  createAnimatedWaterMaterial,
  getTrajineraFolkPanelTexture,
  buildVolumetricSunbeams,
  buildMilkyWayBand,
} from './worldDetailBuilders.js';

function buildEgyptianColumn(height = 3.4) {
  const grp = new THREE.Group();
  const sandMat = makeMat(0xdeb778, { roughness: 0.84 });
  const lapisMat = makeMat(0x285b96, { roughness: 0.58 });
  const goldMat = makeMat(0xf0c24b, { roughness: 0.34, metalness: 0.68 });
  const tealMat = makeMat(0x2e8c84, { roughness: 0.62 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.32, 14), sandMat);
  base.position.y = 0.16;
  grp.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, height - 0.8, 14), sandMat);
  shaft.position.y = 0.32 + (height - 0.8) / 2;
  shaft.castShadow = true;
  grp.add(shaft);

  [0.28, 0.54, 0.78].forEach((f, idx) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.30, 0.15, 14),
      idx === 0 ? lapisMat : idx === 1 ? goldMat : tealMat
    );
    band.position.y = height * f;
    grp.add(band);
  });

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.25, 0.42, 14), sandMat);
  cap.position.y = height - 0.32;
  grp.add(cap);

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.72), sandMat);
  abacus.position.y = height - 0.05;
  grp.add(abacus);
  return grp;
}

// ==================== 5. GOLDEN SUN TEMPLE — SITTING ON TOP OF THE GREAT PYRAMID OF GIZA!! ====================
export function buildGoldenSunTempleWorld() {
  return buildDetailedGoldenSunTempleWorld();
}

// ==================== 6. STARRY NILE OASIS — SITTING ABOARD A ROYAL GOLDEN PHARAOH SOLAR BARGE!! ====================
export function buildStarryNileOasisWorld() {
  return buildDetailedStarryNileOasisWorld();
}

// ==================== 7. TALAVERA SUN PLAZA — XOCHIMILCO "GATO" PAINTED FLOWER BOAT (TRAJINERA)!! ====================
export function buildTalaveraSunPlazaWorld() {
  return buildDetailedTalaveraSunPlazaWorld();
}

// ==================== 8. MARIGOLD NIGHT COURTYARD — SITTING ON THE GLOWING MARIGOLD PETAL ARCH BRIDGE!! ====================
export function buildMarigoldNightWorld() {
  return buildDetailedMarigoldNightWorld();
}
