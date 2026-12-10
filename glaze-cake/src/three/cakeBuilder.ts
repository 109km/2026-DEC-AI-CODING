import * as THREE from 'three';
import {
  type CakeCrown,
  type CakeLayerConfig,
  type CakeStand,
  type CakeViewMode,
  DIAMETER_OPTIONS,
  DRIP_OPTIONS,
  MATERIAL_BY_ID,
  THICKNESS_OPTIONS,
} from '../data/cakeData';
import {
  getBananaBruleeTexture,
  getCocoaCookieMaps,
  getMarbleTexture,
  getPatisserieTextures,
  getSoftShadowTexture,
  getStrawberryCutTexture,
  getUbeFleshTexture,
  getVanillaBeanCreamTexture,
} from './patisserieTextures';

export interface BuiltCakeResult {
  root: THREE.Group;
  layerGroups: THREE.Group[];
  crownGroup: THREE.Group;
  totalHeight: number;
  baseY: number;
}

const SLICE_START = 0.28;
const SLICE_SPAN = Math.PI * 1.6; // 288 deg cake, 72 deg clean patisserie wedge cut

/**
 * Evaluates the organic vertical profile multiplier for a cake layer at normalized height v in [0, 1].
 */
function layerProfileRadius(
  v: number,
  radius: number,
  layer: CakeLayerConfig,
  theta: number,
  seed: number
): number {
  const organicWobble =
    (Math.sin(theta * 3 + seed) * 0.0046 +
      Math.cos(theta * 5 - seed * 1.4) * 0.003 +
      Math.sin(theta * 8 + v * 4 + seed) * 0.0017) *
    (layer.category === 'crunch' ? 2.1 : layer.category === 'cream' ? 1.4 : 1.0);

  const edgeDist = Math.min(v, 1 - v);
  const bevelZone = layer.category === 'cream' ? 0.24 : layer.category === 'sponge' ? 0.16 : 0.12;
  let shoulder = 1.0;
  if (edgeDist < bevelZone) {
    const t = edgeDist / bevelZone;
    const curve = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
    const inset =
      layer.category === 'cream'
        ? 0.038
        : layer.finish === 'glossy'
        ? 0.032
        : 0.022;
    shoulder = 1 - inset * (1 - curve);
  }

  let shapeMod = 1.0;
  if (layer.category === 'cream') {
    shapeMod = 1.0 + Math.sin(v * Math.PI) * 0.032;
  } else if (layer.category === 'compote') {
    shapeMod = 0.986 + Math.sin(v * Math.PI) * 0.018 + Math.sin(theta * 6 + seed) * 0.008;
  } else if (layer.category === 'crunch') {
    shapeMod = 1.012 - v * 0.016 + Math.sin(theta * 19 + v * 12) * 0.007;
  } else if (layer.category === 'sponge') {
    shapeMod = 1.0 + Math.sin(v * Math.PI) * 0.009;
  }

  let ribMod = 0;
  if (layer.finish === 'ribbed') {
    const numGrooves = 6;
    const envelope = Math.sin(v * Math.PI);
    ribMod = Math.sin(v * Math.PI * 2 * numGrooves) * 0.013 * Math.pow(envelope, 0.35);
  } else if (layer.finish === 'pressed') {
    ribMod = Math.sin(theta * 27 + v * 17 + seed) * 0.009;
  }

  return radius * shoulder * shapeMod + organicWobble + ribMod;
}

/**
 * Builds an organic, high-resolution, solid 3D cake layer with beveled shoulders,
 * isotropic world-space UVs, seam AO, and seamless Slice Cut cross-section walls.
 */
function buildOrganicLayerMeshes(
  layer: CakeLayerConfig,
  radius: number,
  height: number,
  isSlice: boolean,
  seed: number,
  outerMat: THREE.Material,
  innerMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();
  const radialSegs = isSlice ? 76 : 96;
  const heightSegs = layer.finish === 'ribbed' ? 30 : 18;
  const startAng = isSlice ? SLICE_START : 0;
  const spanAng = isSlice ? SLICE_SPAN : Math.PI * 2;
  const halfH = height / 2;

  const sidePositions: number[] = [];
  const sideUvs: number[] = [];
  const sideColors: number[] = [];
  const sideIndices: number[] = [];

  const isRibbed = layer.finish === 'ribbed';
  const tileDensity = layer.category === 'sponge' || layer.category === 'crunch' ? 1.55 : 0.95;
  const arcTotalLen = spanAng * radius;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const y = -halfH + v * height;
    const seamEdge = Math.min(v, 1 - v);
    const ao = seamEdge < 0.2 ? 0.76 + (seamEdge / 0.2) * 0.24 : 1.0;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = startAng + u * spanAng;
      const r = layerProfileRadius(v, radius, layer, theta, seed);
      sidePositions.push(Math.sin(theta) * r, y, Math.cos(theta) * r);
      if (isRibbed) {
        sideUvs.push(u * Math.max(2, Math.round(arcTotalLen)), v);
      } else {
        sideUvs.push(u * arcTotalLen * tileDensity, v * height * tileDensity);
      }
      sideColors.push(ao, ao, ao);
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = (iy + 1) * stride + ix;
      const d = c + 1;
      sideIndices.push(a, b, d, a, d, c);
    }
  }

  const sideGeo = new THREE.BufferGeometry();
  sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(sidePositions, 3));
  sideGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sideUvs, 2));
  sideGeo.setAttribute('color', new THREE.Float32BufferAttribute(sideColors, 3));
  sideGeo.setIndex(sideIndices);
  sideGeo.computeVertexNormals();

  const sideMesh = new THREE.Mesh(sideGeo, outerMat);
  sideMesh.castShadow = true;
  sideMesh.receiveShadow = true;
  sideMesh.userData = { layerId: layer.id };
  group.add(sideMesh);

  // Top & bottom organic caps
  const buildCap = (isTop: boolean) => {
    const capPos: number[] = [];
    const capUvs: number[] = [];
    const capColors: number[] = [];
    const capIdx: number[] = [];
    const vEdge = isTop ? 1 : 0;
    const yBase = isTop ? halfH : -halfH;
    const dome = isTop ? (layer.category === 'sponge' ? 0.012 : 0.006) : 0;

    capPos.push(0, yBase + dome, 0);
    capUvs.push(0.5, 0.5);
    capColors.push(1, 1, 1);

    const rings = 4;
    for (let ir = 1; ir <= rings; ir++) {
      const frac = ir / rings;
      const ringDome = dome * (1 - frac * frac);
      for (let ix = 0; ix <= radialSegs; ix++) {
        const u = ix / radialSegs;
        const theta = startAng + u * spanAng;
        const rEdge = layerProfileRadius(vEdge, radius, layer, theta, seed);
        const r = rEdge * frac;
        const px = Math.sin(theta) * r;
        const pz = Math.cos(theta) * r;
        capPos.push(px, yBase + ringDome, pz);
        capUvs.push(0.5 + px * tileDensity, 0.5 + pz * tileDensity);
        capColors.push(1, 1, 1);
      }
    }

    for (let ix = 0; ix < radialSegs; ix++) {
      const p1 = 1 + ix;
      const p2 = 1 + ix + 1;
      if (isTop) {
        capIdx.push(0, p1, p2);
      } else {
        capIdx.push(0, p2, p1);
      }
    }
    for (let ir = 1; ir < rings; ir++) {
      const r0 = 1 + (ir - 1) * stride;
      const r1 = 1 + ir * stride;
      for (let ix = 0; ix < radialSegs; ix++) {
        const a = r0 + ix;
        const b = a + 1;
        const c = r1 + ix;
        const d = c + 1;
        if (isTop) {
          capIdx.push(a, c, d, a, d, b);
        } else {
          capIdx.push(a, d, c, a, b, d);
        }
      }
    }

    const capGeo = new THREE.BufferGeometry();
    capGeo.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    capGeo.setAttribute('uv', new THREE.Float32BufferAttribute(capUvs, 2));
    capGeo.setAttribute('color', new THREE.Float32BufferAttribute(capColors, 3));
    capGeo.setIndex(capIdx);
    capGeo.computeVertexNormals();
    const capMesh = new THREE.Mesh(capGeo, outerMat);
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    capMesh.userData = { layerId: layer.id };
    return capMesh;
  };

  group.add(buildCap(true));
  group.add(buildCap(false));

  // Solid interior cross-section walls in Slice Cut mode with seam AO
  if (isSlice) {
    const buildCutWall = (theta: number, flipWinding: boolean) => {
      const pos: number[] = [];
      const uvs: number[] = [];
      const cols: number[] = [];
      const idx: number[] = [];
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      for (let iy = 0; iy <= heightSegs; iy++) {
        const v = iy / heightSegs;
        const y = -halfH + v * height;
        const rOuter = layerProfileRadius(v, radius, layer, theta, seed);
        const seamEdge = Math.min(v, 1 - v);
        const ao = seamEdge < 0.16 ? 0.8 + (seamEdge / 0.16) * 0.2 : 1.0;

        pos.push(0, y, 0);
        uvs.push(0, v * height * tileDensity);
        cols.push(ao * 0.88, ao * 0.88, ao * 0.88); // subtle inner wedge corner AO!

        pos.push(sinT * rOuter, y, cosT * rOuter);
        uvs.push(rOuter * tileDensity, v * height * tileDensity);
        cols.push(ao, ao, ao);
      }

      for (let iy = 0; iy < heightSegs; iy++) {
        const a = iy * 2;
        const b = a + 1;
        const c = (iy + 1) * 2;
        const d = c + 1;
        if (flipWinding) {
          idx.push(a, c, d, a, d, b);
        } else {
          idx.push(a, d, c, a, b, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, innerMat);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      mesh.userData = { layerId: layer.id };
      return mesh;
    };

    group.add(buildCutWall(SLICE_START, false));
    group.add(buildCutWall(SLICE_START + SLICE_SPAN, true));
  }

  return group;
}

/**
 * Continuous velvety patisserie glaze drip sheet with super-Gaussian rounded U-shaped
 * viscous rivulets that can cascade organically across multiple lower layers!
 */
function buildRealisticDripSheet(
  layer: CakeLayerConfig,
  radius: number,
  height: number,
  dripColor: string,
  isSlice: boolean,
  seed: number,
  cascadeDepth: number
): THREE.Group {
  const group = new THREE.Group();
  // Realistic velvety patisserie ganache/glaze drip: soft creamy sheen, NEVER chrome/car-paint mirror!
  const mat = new THREE.MeshPhysicalMaterial({
    color: dripColor,
    roughness: 0.27,
    metalness: 0.0,
    ior: 1.42,
    clearcoat: 0.34,
    clearcoatRoughness: 0.26,
    reflectivity: 0.42,
    sheen: 0.16,
    sheenColor: new THREE.Color(dripColor).lerp(new THREE.Color('#FFF8EE'), 0.3),
    sheenRoughness: 0.72,
    envMapIntensity: 0.52,
  });

  const radialSegs = isSlice ? 168 : 220;
  const vSegs = 28;
  const startAng = isSlice ? SLICE_START : 0;
  const spanAng = isSlice ? SLICE_SPAN : Math.PI * 2;
  const halfH = height / 2;

  const isMultiLayer = cascadeDepth > height * 1.35;
  const dripCount = Math.round(radius * (isMultiLayer ? 19 : 15));
  const lobes: { center: number; width: number; depth: number }[] = [];
  for (let i = 0; i < dripCount; i++) {
    const jitter = Math.sin(i * 4.7 + seed) * 0.16;
    const center = ((i + 0.5 + jitter) / dripCount) * Math.PI * 2;
    // Slender realistic rivulets when cascading across multiple layers!
    const width = isMultiLayer
      ? 0.044 + (Math.cos(i * 3.1 + seed) * 0.5 + 0.5) * 0.036
      : 0.088 + (Math.cos(i * 3.1 + seed) * 0.5 + 0.5) * 0.062;
    const rawLen = Math.sin(i * 2.3 + seed * 1.3) * 0.5 + 0.5;
    const lenFactor = isMultiLayer
      ? 0.18 + Math.pow(rawLen, 1.35) * 0.82
      : 0.3 + rawLen * 0.7;
    lobes.push({ center, width, depth: lenFactor });
  }

  const dripLengthAt = (theta: number) => {
    const minDrop = Math.min(0.038, height * 0.18);
    const maxDrop = Math.max(Math.min(height * 0.9, 0.28), cascadeDepth);
    let maxVal = 0;
    for (const lobe of lobes) {
      let d = theta - lobe.center;
      d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      const u = Math.abs(d) / lobe.width;
      if (u < 2.2) {
        const val = lobe.depth * Math.exp(-Math.pow(u, 2.5));
        if (val > maxVal) maxVal = val;
      }
    }
    return minDrop + maxVal * (maxDrop - minDrop);
  };

  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const t = iv / vSegs;
    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = startAng + u * spanAng;
      const dropLen = dripLengthAt(theta);
      const baseTopR = layerProfileRadius(0.95, radius, layer, theta, seed);

      let r = 0;
      let y = halfH + 0.022;

      if (t <= 0.22) {
        const f = t / 0.22;
        r = baseTopR * 0.97 * f;
        y = halfH + 0.022 - f * f * 0.006;
      } else if (t <= 0.38) {
        const f = (t - 0.22) / 0.16;
        const ang = f * (Math.PI / 2);
        r = baseTopR * 0.97 + Math.sin(ang) * (baseTopR * 0.03 + 0.026);
        y = halfH + 0.016 - (1 - Math.cos(ang)) * 0.028;
      } else {
        const f = (t - 0.38) / 0.62;
        const curY = halfH - 0.012 - f * dropLen;
        // Hug the cake wall smoothly even as drips cascade across lower layers!
        const wallR =
          curY >= -halfH
            ? layerProfileRadius(
                THREE.MathUtils.clamp((curY + halfH) / height, 0, 1),
                radius,
                layer,
                theta,
                seed
              )
            : radius + 0.012;

        const neckThin = 0.013;
        const bellyBulge =
          Math.sin(Math.pow(f, 2.0) * Math.PI) *
          0.021 *
          Math.min(1.25, 0.45 + (dropLen / Math.max(0.24, height)) * 0.45);
        const tuck = f > 0.91 ? 1 - (f - 0.91) / 0.09 : 1;
        r = wallR + (neckThin + bellyBulge) * tuck + 0.003;
        y = curY;
      }

      positions.push(Math.sin(theta) * r, y, Math.cos(theta) * r);
    }
  }

  const stride = radialSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iv * stride + ix;
      const b = a + 1;
      const c = (iv + 1) * stride + ix;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const sheet = new THREE.Mesh(geo, mat);
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  group.add(sheet);

  return group;
}

/**
 * Sculpted fresh halved strawberry with natural crimson seed-dimpled skin,
 * pale blush-white heart cut face, and tiny green calyx leaves!
 */
function buildStrawberryHalf(scale = 1, withLeaves = true): THREE.Group {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#C81B2D',
    roughness: 0.24,
    clearcoat: 0.48,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.68,
  });
  const cutMat = new THREE.MeshPhysicalMaterial({
    map: getStrawberryCutTexture(),
    roughness: 0.28,
    clearcoat: 0.36,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.55,
  });

  // Half-heart berry dome (flat cut face on +Z, rounded red skin on -Z)
  const domeGeo = new THREE.SphereGeometry(0.088 * scale, 20, 16, 0, Math.PI);
  const dp = domeGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const x = dp.getX(i);
    const y = dp.getY(i);
    const z = dp.getZ(i);
    // Taper gently to a strawberry tip at bottom (+Y is top shoulder, -Y is pointed tip)
    const t = (y / (0.088 * scale) + 1) * 0.5; // 0 tip -> 1 wide shoulder
    const taper = 0.28 + Math.pow(Math.max(0, t), 0.58) * 0.78;
    dp.setXYZ(i, x * taper, y * 1.18, -z * taper * 0.72);
  }
  domeGeo.computeVertexNormals();
  const dome = new THREE.Mesh(domeGeo, skinMat);
  dome.castShadow = true;
  g.add(dome);

  // Flat cut face matching the exact tapered strawberry heart outline
  const faceShape = new THREE.Shape();
  faceShape.moveTo(0, -0.102 * scale);
  faceShape.bezierCurveTo(
    0.075 * scale, -0.05 * scale,
    0.105 * scale, 0.065 * scale,
    0, 0.095 * scale
  );
  faceShape.bezierCurveTo(
    -0.105 * scale, 0.065 * scale,
    -0.075 * scale, -0.05 * scale,
    0, -0.102 * scale
  );
  const faceGeo = new THREE.ShapeGeometry(faceShape, 18);
  // Normalize UVs cleanly onto [0, 1] for our strawberry cut texture
  const fp = faceGeo.attributes.position;
  const fuvs: number[] = [];
  for (let i = 0; i < fp.count; i++) {
    const u = fp.getX(i) / (0.21 * scale) + 0.5;
    const v = fp.getY(i) / (0.21 * scale) + 0.5;
    fuvs.push(u, v);
  }
  faceGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fuvs, 2));
  const face = new THREE.Mesh(faceGeo, cutMat);
  face.position.z = 0.001;
  g.add(face);

  if (withLeaves) {
    const leafMat = new THREE.MeshStandardMaterial({ color: '#426D2A', roughness: 0.62, side: THREE.DoubleSide });
    for (let i = -1; i <= 1; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.022 * scale, 0.055 * scale, 4), leafMat);
      leaf.position.set(i * 0.022 * scale, 0.098 * scale, -0.015 * scale);
      leaf.rotation.set(-0.4, 0, -i * 0.58);
      g.add(leaf);
    }
  }

  return g;
}

/**
 * Modular Part: Piped Whipped Cream Filling Ring (for 'cream' layers with 'naked' finish!)
 * Creates authentic hand-piped buttercream pillow puffs peeking softly between naked sponge layers.
 */
function buildPipedCreamFillingBand(
  color: string,
  secondaryColor: string | undefined,
  radius: number,
  height: number,
  isSlice: boolean
): THREE.Group {
  const g = new THREE.Group();
  const count = Math.round(radius * 26);
  const arcStart = isSlice ? SLICE_START + 0.07 : 0;
  const arcSpan = isSlice ? SLICE_SPAN - 0.14 : Math.PI * 2;

  const puffMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.54,
    clearcoat: 0.0,
    sheen: 0.58,
    sheenColor: new THREE.Color('#FFFDF8'),
    sheenRoughness: 0.68,
    envMapIntensity: 0.34,
  });
  const altMat = secondaryColor
    ? new THREE.MeshPhysicalMaterial({
        color: secondaryColor,
        roughness: 0.54,
        clearcoat: 0.0,
        sheen: 0.58,
        sheenColor: new THREE.Color('#FFFDF8'),
        envMapIntensity: 0.34,
      })
    : puffMat;

  // Sculpted pinched star-tip cream dollop squished slightly between upper & lower sponges
  const puffGeo = new THREE.SphereGeometry(Math.min(0.088, height * 0.54), 14, 12);
  const pp = puffGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i);
    const y = pp.getY(i);
    const z = pp.getZ(i);
    const ang = Math.atan2(y, x);
    const flute = 1 + Math.cos(ang * 6) * 0.12;
    pp.setXYZ(i, x * flute * 1.15, y * 0.86, z * 1.12);
  }
  puffGeo.computeVertexNormals();

  for (let i = 0; i < count; i++) {
    const ang = arcStart + (i / (isSlice ? Math.max(1, count - 1) : count)) * arcSpan;
    const puff = new THREE.Mesh(puffGeo, i % 2 === 0 ? puffMat : altMat);
    puff.position.set(
      Math.sin(ang) * (radius - 0.008),
      Math.sin(i * 2.1) * 0.005,
      Math.cos(ang) * (radius - 0.008)
    );
    puff.rotation.y = ang;
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  }
  return g;
}

/**
 * Modular Part: Fresh Fruit-Studded Compote Band (for 'compote' layers with 'naked' finish!)
 * Embeds real sculpted sliced strawberries, dark cherry halves, or yuzu citrus pieces right
 * around the visible rim of the jam/compote band — just like real patisserie naked cakes!
 */
function buildFruitCompoteRim(
  materialId: string,
  radius: number,
  height: number,
  isSlice: boolean
): THREE.Group {
  const g = new THREE.Group();
  const arcStart = isSlice ? SLICE_START + 0.08 : 0;
  const arcSpan = isSlice ? SLICE_SPAN - 0.16 : Math.PI * 2;
  const count = Math.round(radius * 22);

  for (let i = 0; i < count; i++) {
    const ang = arcStart + (i / (isSlice ? Math.max(1, count - 1) : count)) * arcSpan;
    let piece: THREE.Object3D;

    if (materialId === 'strawberry-coulis') {
      piece = buildStrawberryHalf(Math.min(0.82, height * 4.4), false);
      piece.rotation.y = ang;
      piece.rotation.z = Math.PI + (i % 2 === 0 ? 0.18 : -0.18);
    } else if (materialId === 'dark-cherry-compote') {
      const cherryHalf = new THREE.Mesh(
        new THREE.SphereGeometry(Math.min(0.068, height * 0.44), 14, 12),
        new THREE.MeshPhysicalMaterial({
          color: '#520616',
          roughness: 0.18,
          clearcoat: 0.55,
          clearcoatRoughness: 0.16,
          envMapIntensity: 0.65,
        })
      );
      cherryHalf.scale.set(1.15, 0.85, 0.72);
      cherryHalf.rotation.y = ang;
      piece = cherryHalf;
    } else {
      const citrus = new THREE.Mesh(
        new THREE.SphereGeometry(Math.min(0.065, height * 0.42), 12, 10),
        new THREE.MeshPhysicalMaterial({
          color: '#F3CA3E',
          roughness: 0.22,
          clearcoat: 0.45,
          envMapIntensity: 0.6,
        })
      );
      citrus.scale.set(1.25, 0.78, 0.72);
      citrus.rotation.y = ang;
      piece = citrus;
    }

    piece.position.set(
      Math.sin(ang) * (radius - 0.012),
      Math.sin(i * 1.9) * 0.008,
      Math.cos(ang) * (radius - 0.012)
    );
    g.add(piece);
  }
  return g;
}

/**
 * Builds a LUSH, WATERTIGHT, ZERO-ARTIFACT French star-tip piped whipped cream rosette!
 * Uses a single continuous solid domed volume with deep twisted 8-flute star piping ridges
 * and stacked soft cream coil tiers spiraling cleanly into a curled patisserie peak
 * (never twists inside-out or produces jagged paper-thin spikes!).
 */
function buildPipedRosette(
  color: string,
  baseRadius = 0.145,
  height = 0.18,
  turns = 2.6,
  secondaryTint?: string
): THREE.Mesh {
  const uSegs = 64; // around circumference
  const vSegs = 40; // bottom base -> curled cream peak
  const flutes = 8;

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const c1 = new THREE.Color(color);
  const c2 = new THREE.Color(secondaryTint ?? color);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = plump sitting base, 1 = curled peak tip
    // Plump pillowy dome silhouette with soft coiled whip tiers
    const tierBulge = 1 + 0.11 * Math.sin(v * Math.PI * 2 * Math.max(1.5, turns * 0.9)) * Math.sin(v * Math.PI);
    const baseEnvelope =
      v < 0.14
        ? Math.sqrt(Math.max(0.02, v / 0.14)) * 0.96 + 0.04
        : Math.pow(Math.max(0, 1 - (v - 0.14) / 0.86), 0.72);
    const rBase = baseRadius * baseEnvelope * tierBulge;

    // Gentle spiral twist + soft curled pastry-bag flick at the very top
    const twist = v * Math.PI * 1.45;
    const tipFlick = Math.pow(v, 3.0) * baseRadius * 0.24;
    const y = v * height;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = u * Math.PI * 2;

      // Deep sculpted 8-flute French star-tip grooves (smoothly fading at very base and tip)
      const fluteEnv = Math.sin(v * Math.PI);
      const starAngle = flutes * (theta + twist);
      const starWave = Math.cos(starAngle);
      // Plump rounded ridges with crisp indented valleys
      const ridge = 1 + 0.24 * starWave * Math.pow(fluteEnv, 0.55);

      const r = Math.max(0.001, rBase * ridge);
      const px = Math.cos(theta) * r + tipFlick * Math.cos(twist * 0.6);
      const pz = Math.sin(theta) * r + tipFlick * Math.sin(twist * 0.6);

      positions.push(px, y, pz);

      // Soft ambient occlusion inside piping valleys + optional two-tone pastel marble swirl
      const grooveAO = 0.89 + 0.11 * starWave * fluteEnv;
      const baseAO = v < 0.12 ? 0.88 + (v / 0.12) * 0.12 : 1.0;
      const mixFactor = secondaryTint
        ? Math.pow(Math.sin(theta * 2 + twist * 1.3) * 0.5 + 0.5, 1.4)
        : 0;
      tmpColor.copy(c1).lerp(c2, mixFactor).multiplyScalar(grooveAO * baseAO);
      colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.58,
    metalness: 0.0,
    clearcoat: 0.0,
    sheen: 0.58,
    sheenColor: new THREE.Color('#FFFDF8'),
    sheenRoughness: 0.68,
    envMapIntensity: 0.36,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Museum-grade Bing cherry: heart-lobed silhouette with subtle vertical cleft, deep stem dimple,
 * optical clearcoat ruby sheen, studio water dewdrops, and organic botanical stem + calyx!
 */
function buildCherry(scale = 1, withDroplets = true): THREE.Group {
  const g = new THREE.Group();
  const uSegs = 36;
  const vSegs = 24;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const t = iv / vSegs; // 0 bottom tip -> 1 top stem dimple
    const phi = t * Math.PI;
    for (let iu = 0; iu <= uSegs; iu++) {
      const theta = (iu / uSegs) * Math.PI * 2;
      // Characteristic cherry heart-lobed cleft along one side + subtle ovality
      const cleft = 1 - 0.055 * Math.pow(Math.max(0, Math.cos(theta)), 4) * Math.sin(phi);
      let r = Math.sin(phi) * 0.088 * scale * cleft;
      let y = -Math.cos(phi) * 0.08 * scale;
      if (t > 0.76) {
        const d = (t - 0.76) / 0.24;
        y -= Math.pow(d, 1.7) * 0.028 * scale;
      }
      if (t < 0.28) {
        r *= 0.86 + 0.14 * (t / 0.28);
      }
      positions.push(Math.sin(theta) * r * 1.06, y, Math.cos(theta) * r * 0.96);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const berryMat = new THREE.MeshPhysicalMaterial({
    color: '#520514',
    emissive: '#220208',
    emissiveIntensity: 0.32,
    roughness: 0.045,
    metalness: 0.0,
    ior: 1.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    reflectivity: 1.0,
    envMapIntensity: 1.75,
  });

  const body = new THREE.Mesh(geo, berryMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Tiny realistic water dewdrops clinging to the glossy cherry skin
  if (withDroplets) {
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.02,
      transmission: 0.94,
      ior: 1.33,
      thickness: 0.06,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
    });
    const drops: [number, number, number, number][] = [
      [0.056, 0.026, 0.064, 0.008],
      [-0.048, -0.012, 0.068, 0.0065],
      [0.022, -0.036, 0.072, 0.0055],
    ];
    drops.forEach(([x, y, z, r]) => {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 10, 10), dropMat);
      drop.scale.set(1, 1.15, 0.72);
      drop.position.set(x * scale, y * scale, z * scale);
      g.add(drop);
    });
  }

  // Calyx collar where stem meets dimple
  const calyxMat = new THREE.MeshStandardMaterial({ color: '#3E5123', roughness: 0.65 });
  const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * scale, 0.008 * scale, 0.014 * scale, 10), calyxMat);
  calyx.position.y = 0.056 * scale;
  g.add(calyx);

  // Tapered botanical cherry stem
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.055 * scale, 0),
    new THREE.Vector3(0.014 * scale, 0.145 * scale, 0.012 * scale),
    new THREE.Vector3(0.056 * scale, 0.235 * scale, 0.025 * scale),
    new THREE.Vector3(0.088 * scale, 0.27 * scale, 0.028 * scale),
  ]);
  const stemGeo = new THREE.TubeGeometry(curve, 16, 0.0068 * scale, 8, false);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4A612C', roughness: 0.56 });
  g.add(new THREE.Mesh(stemGeo, stemMat));

  // Slightly swollen stem tip
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.011 * scale, 8, 8), calyxMat);
  tip.position.set(0.088 * scale, 0.27 * scale, 0.028 * scale);
  g.add(tip);

  return g;
}

/**
 * Museum-grade roasted Sicilian pistachio: curved thin-walled boat-like split shell halves
 * revealing an elongated emerald-green kernel flecked with papery mauve inner skin!
 */
function buildPistachioNut(scale = 1): THREE.Group {
  const g = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: '#E5D5B6',
    roughness: 0.62,
    clearcoat: 0.08,
    sheen: 0.32,
    sheenColor: new THREE.Color('#FFF8EA'),
    envMapIntensity: 0.72,
    side: THREE.DoubleSide,
  });

  // Sculpted concave almond-boat shell half
  const buildShellHalf = (flip: number) => {
    const uSegs = 22;
    const vSegs = 14;
    const pos: number[] = [];
    const idx: number[] = [];

    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs; // 0 = hinge edge -> 1 = open split lip
      const phi = v * Math.PI * 0.88;
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs; // 0 = base -> 1 = pointed tip
        const lenAngle = u * Math.PI;
        // Pointed almond taper at ends
        const taper = Math.pow(Math.sin(lenAngle), 0.72);
        const x = (u - 0.5) * 0.42 * scale;
        const r = 0.135 * scale * taper;
        const y = Math.sin(phi) * r * 0.92;
        const z = Math.cos(phi) * r * 0.96 * flip;
        pos.push(x, y, z);
      }
    }
    const stride = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = (iv + 1) * stride + iu;
        const d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, shellMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const leftHalf = buildShellHalf(1);
  leftHalf.rotation.x = 0.34;
  leftHalf.position.z = 0.018 * scale;

  const rightHalf = buildShellHalf(-1);
  rightHalf.rotation.x = -0.34;
  rightHalf.position.z = -0.018 * scale;

  // Vibrant emerald-green pistachio kernel with warm papery mauve skin accents
  const kernelGeo = new THREE.SphereGeometry(0.115 * scale, 22, 18);
  const kPos = kernelGeo.attributes.position;
  const kCols: number[] = [];
  const greenCol = new THREE.Color('#77A03D');
  const brightGreen = new THREE.Color('#98BD5A');
  const mauveCol = new THREE.Color('#8A5C56');
  const tmp = new THREE.Color();

  for (let i = 0; i < kPos.count; i++) {
    const x = kPos.getX(i);
    const y = kPos.getY(i);
    const z = kPos.getZ(i);
    // Elongate & slightly pinch tip like real pistachio kernel
    const ex = x * 1.55;
    const ey = y * 0.78 + Math.sin(x * 14) * 0.008 * scale;
    const ez = z * 0.82;
    kPos.setXYZ(i, ex, ey, ez);

    // Organic papery purple-mauve skin patches near the back/base
    const patch = Math.sin(x * 19 + y * 12) * Math.cos(z * 17);
    if (patch > 0.32 && y < 0.02 * scale) {
      tmp.copy(mauveCol);
    } else {
      tmp.copy(greenCol).lerp(brightGreen, Math.max(0, y / (0.1 * scale)));
    }
    kCols.push(tmp.r, tmp.g, tmp.b);
  }
  kernelGeo.setAttribute('color', new THREE.Float32BufferAttribute(kCols, 3));
  kernelGeo.computeVertexNormals();

  const kernelMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.42,
    clearcoat: 0.22,
    clearcoatRoughness: 0.3,
    sheen: 0.35,
    sheenColor: new THREE.Color('#D4E8A8'),
    envMapIntensity: 0.9,
  });
  const kernel = new THREE.Mesh(kernelGeo, kernelMat);
  kernel.position.set(0.01 * scale, 0.03 * scale, 0);
  kernel.castShadow = true;

  g.add(leftHalf, rightHalf, kernel);
  return g;
}

/**
 * Caramelized brûléed banana coin with radial seed texture & glassy torched sugar sheen!
 */
function buildBruleedBananaCoin(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bruleeTex = getBananaBruleeTexture();

  const fleshMat = new THREE.MeshPhysicalMaterial({
    color: '#F2DC96',
    roughness: 0.52,
    sheen: 0.4,
    sheenColor: new THREE.Color('#FFF5D4'),
    envMapIntensity: 0.65,
  });
  const topMat = new THREE.MeshPhysicalMaterial({
    map: bruleeTex,
    roughness: 0.07,
    metalness: 0.01,
    ior: 1.54,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.6,
  });

  const r = 0.125 * scale;
  const h = 0.04 * scale;
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r * 1.05, h, 32),
    [fleshMat, topMat, fleshMat]
  );
  coin.scale.set(1.12, 1, 0.92);
  coin.castShadow = true;
  coin.receiveShadow = true;
  g.add(coin);
  return g;
}

/**
 * Museum-grade dark Valrhona cocoa sandwich cookie:
 * Deep 36-flute notched biscuit rim, high-relief embossed patisserie face (albedo + normal + roughness),
 * and plump Madagascar vanilla-bean cream filling cushion!
 */
function buildDetailedCookie(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const { map, normalMap, roughnessMap } = getCocoaCookieMaps();

  const faceMat = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(2.15, 2.15),
    roughnessMap,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.34,
    sheenColor: new THREE.Color('#5C4542'),
    sheenRoughness: 0.82,
    envMapIntensity: 0.65,
  });

  const rimMat = new THREE.MeshPhysicalMaterial({
    color: '#2A1E1C',
    normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughness: 0.9,
    metalness: 0.0,
    sheen: 0.28,
    sheenColor: new THREE.Color('#523D3A'),
    envMapIntensity: 0.58,
  });

  const creamMat = new THREE.MeshPhysicalMaterial({
    map: getVanillaBeanCreamTexture(),
    roughness: 0.42,
    clearcoat: 0.08,
    sheen: 0.5,
    sheenColor: new THREE.Color('#FFFDF8'),
    envMapIntensity: 0.68,
  });

  const r = 0.165 * scale;
  const makeScallopedWafer = (yOff: number) => {
    const geo = new THREE.CylinderGeometry(r, r * 0.985, 0.03 * scale, 72, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const dist = Math.hypot(px, pz);
      if (dist > r * 0.82) {
        const ang = Math.atan2(pz, px);
        // Deep authentic 36-tooth notched biscuit rim + gentle rounded edge bevel
        const ridge = 1 + Math.sin(ang * 36) * 0.044;
        const bevel = Math.abs(py) > 0.011 * scale ? 0.975 : 1.0;
        pos.setX(i, px * ridge * bevel);
        pos.setZ(i, pz * ridge * bevel);
      }
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, [rimMat, faceMat, faceMat]);
    mesh.position.y = yOff * scale;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // Plump hand-pressed vanilla bean cream cushion with slight organic wave
  const creamPts = [
    new THREE.Vector2(0, -0.02 * scale),
    new THREE.Vector2(r * 0.9, -0.02 * scale),
    new THREE.Vector2(r * 0.965, -0.006 * scale),
    new THREE.Vector2(r * 0.97, 0.006 * scale),
    new THREE.Vector2(r * 0.9, 0.02 * scale),
    new THREE.Vector2(0, 0.02 * scale),
  ];
  const creamGeo = new THREE.LatheGeometry(creamPts, 40);
  const cp = creamGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i);
    const z = cp.getZ(i);
    const ang = Math.atan2(z, x);
    const wave = 1 + Math.sin(ang * 7) * 0.022 + Math.cos(ang * 11) * 0.014;
    cp.setX(i, x * wave);
    cp.setZ(i, z * wave);
  }
  creamGeo.computeVertexNormals();
  const cream = new THREE.Mesh(creamGeo, creamMat);
  cream.position.y = 0.032 * scale;
  cream.castShadow = true;

  g.add(makeScallopedWafer(0), cream, makeScallopedWafer(0.064));
  g.rotation.z = Math.PI / 2;
  return g;
}

/**
 * Authentic French patisserie macaron with glossy domed almond shells, dense ruffled feet,
 * and plump satin ganache center!
 */
function buildMacaron(shellColor: string, fillColor: string, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: shellColor,
    roughness: 0.18,
    clearcoat: 0.55,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.1,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: shellColor,
    roughness: 0.9,
  });
  const fillMat = new THREE.MeshPhysicalMaterial({
    color: fillColor,
    roughness: 0.24,
    clearcoat: 0.3,
    envMapIntensity: 0.9,
  });

  const r = 0.132 * scale;
  const topShell = new THREE.Mesh(
    new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    shellMat
  );
  topShell.scale.set(1, 0.48, 1);
  topShell.position.y = 0.025 * scale;
  topShell.castShadow = true;

  const botShell = new THREE.Mesh(
    new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    shellMat
  );
  botShell.scale.set(1, -0.45, 1);
  botShell.position.y = -0.023 * scale;
  botShell.castShadow = true;

  const footCount = 28;
  const footGeo = new THREE.SphereGeometry(0.014 * scale, 8, 8);
  for (let i = 0; i < footCount; i++) {
    const a = (i / footCount) * Math.PI * 2;
    const jitter = 0.94 + ((i * 7) % 5) * 0.015;
    const f1 = new THREE.Mesh(footGeo, footMat);
    f1.position.set(Math.cos(a) * r * jitter, 0.022 * scale, Math.sin(a) * r * jitter);
    const f2 = new THREE.Mesh(footGeo, footMat);
    f2.position.set(Math.cos(a) * r * jitter, -0.021 * scale, Math.sin(a) * r * jitter);
    g.add(f1, f2);
  }

  const fill = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.93, r * 0.93, 0.036 * scale, 28),
    fillMat
  );
  fill.position.y = 0.001 * scale;

  g.add(botShell, fill, topShell);
  return g;
}

/**
 * Optical-grade pedestals with Apple studio reflection tuning & platter micro-crumbs!
 */
function createPedestal(
  stand: CakeStand,
  bottomRadius: number,
  isSlice: boolean,
  crumbColor?: string
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'pedestal';

  let mat: THREE.Material;
  let accentMat: THREE.Material | null = null;

  if (stand === 'glass') {
    mat = new THREE.MeshPhysicalMaterial({
      color: '#F7FBFF',
      roughness: 0.035,
      metalness: 0.0,
      transmission: 0.86,
      thickness: 0.85,
      ior: 1.52,
      attenuationColor: new THREE.Color('#E8F1F8'),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.55,
      transparent: true,
      opacity: 0.94,
    });
  } else if (stand === 'marble') {
    mat = new THREE.MeshPhysicalMaterial({
      map: getMarbleTexture(),
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.82,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.15,
    });
    accentMat = new THREE.MeshStandardMaterial({
      color: '#DEC07C',
      roughness: 0.2,
      metalness: 0.94,
      envMapIntensity: 1.5,
    });
  } else if (stand === 'ceramic') {
    mat = new THREE.MeshPhysicalMaterial({
      color: '#EFE6D8',
      roughness: 0.28,
      metalness: 0.0,
      clearcoat: 0.48,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.95,
    });
  } else {
    mat = new THREE.MeshPhysicalMaterial({
      color: '#171418',
      roughness: 0.26,
      metalness: 0.08,
      clearcoat: 0.36,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.15,
    });
    accentMat = new THREE.MeshStandardMaterial({
      color: '#DFBE73',
      roughness: 0.18,
      metalness: 0.95,
      envMapIntensity: 1.6,
    });
  }

  const platterPts = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.76, -0.78),
    new THREE.Vector2(0.74, -0.71),
    new THREE.Vector2(0.48, -0.63),
    new THREE.Vector2(0.24, -0.46),
    new THREE.Vector2(0.2, -0.32),
    new THREE.Vector2(0.28, -0.2),
    new THREE.Vector2(0.58, -0.095),
    new THREE.Vector2(1.26, -0.082),
    new THREE.Vector2(1.375, -0.015),
    new THREE.Vector2(1.355, 0.018),
    new THREE.Vector2(1.26, 0.0),
    new THREE.Vector2(0.0, 0.0),
  ];
  const standGeo = new THREE.LatheGeometry(platterPts, 72);
  const standMesh = new THREE.Mesh(standGeo, mat);
  standMesh.castShadow = true;
  standMesh.receiveShadow = true;
  group.add(standMesh);

  if (stand === 'glass') {
    const fluteCount = 20;
    const fluteGeo = new THREE.CylinderGeometry(0.023, 0.029, 0.42, 12);
    for (let i = 0; i < fluteCount; i++) {
      const ang = (i / fluteCount) * Math.PI * 2;
      const flute = new THREE.Mesh(fluteGeo, mat);
      flute.position.set(Math.cos(ang) * 0.235, -0.44, Math.sin(ang) * 0.235);
      group.add(flute);
    }
  } else if (accentMat) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.358, 0.014, 16, 80), accentMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.011;
    group.add(rim);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 16, 56), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.34;
    group.add(collar);
  }

  // Soft contact AO shadow directly on the platter beneath Layer 1 (matches Slice Cut wedge!)
  if (bottomRadius > 0) {
    const shadowStart = isSlice ? SLICE_START - Math.PI / 2 : 0;
    const shadowSpan = isSlice ? SLICE_SPAN : Math.PI * 2;
    const shadowGeo = new THREE.CircleGeometry(
      bottomRadius * 1.18,
      56,
      shadowStart,
      shadowSpan
    );
    const contactShadow = new THREE.Mesh(
      shadowGeo,
      new THREE.MeshBasicMaterial({
        map: getSoftShadowTexture(),
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    contactShadow.rotation.order = 'YXZ';
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.0025;
    group.add(contactShadow);

    // Subtle Michelin food-photography toasted micro-crumbs nestled beside the cake base!
    if (crumbColor) {
      const crumbMat = new THREE.MeshStandardMaterial({
        color: crumbColor,
        roughness: 0.9,
      });
      const crumbGeo = new THREE.DodecahedronGeometry(0.012, 0);
      for (let i = 0; i < 22; i++) {
        const ang = (i * 2.39996) % (Math.PI * 2);
        // Keep crumbs neatly along the uncut perimeter when in Slice Cut mode
        if (isSlice && (ang < SLICE_START + 0.08 || ang > SLICE_START + SLICE_SPAN - 0.08)) {
          continue;
        }
        const dist = bottomRadius + 0.03 + ((i * 17) % 11) * 0.013;
        const c = new THREE.Mesh(crumbGeo, crumbMat);
        const sc = 0.55 + ((i * 7) % 5) * 0.22;
        c.scale.set(sc * 1.3, sc * 0.55, sc);
        c.rotation.set(i, i * 1.7, i * 0.5);
        c.position.set(Math.sin(ang) * dist, 0.006 * sc, Math.cos(ang) * dist);
        group.add(c);
      }
    }
  }

  return group;
}

function buildLayerGarnish(
  garnish: CakeLayerConfig['garnish'],
  radius: number,
  height: number,
  isSlice: boolean,
  layerIndex: number
): THREE.Group | null {
  if (garnish === 'none') return null;
  const group = new THREE.Group();
  const arcStart = isSlice ? SLICE_START + 0.08 : 0;
  const arcSpan = isSlice ? SLICE_SPAN - 0.16 : Math.PI * 2;

  if (garnish === 'piped-pearls') {
    const count = Math.round(radius * 22);
    for (let i = 0; i < count; i++) {
      const ang = arcStart + (i / count) * arcSpan;
      const pearl = buildPipedRosette('#FFF8EE', 0.052, 0.058, 1.85);
      pearl.position.set(
        Math.sin(ang) * (radius - 0.028),
        height / 2 - 0.002,
        Math.cos(ang) * (radius - 0.028)
      );
      pearl.rotation.y = ang;
      group.add(pearl);
    }
  } else if (garnish === 'berry-rim') {
    const count = Math.round(radius * 12);
    for (let i = 0; i < count; i++) {
      const ang = arcStart + (i / count) * arcSpan;
      const berry = buildCherry(0.66, false);
      berry.position.set(
        Math.sin(ang) * (radius - 0.055),
        height / 2 + 0.044,
        Math.cos(ang) * (radius - 0.055)
      );
      berry.rotation.y = ang + i * 0.4;
      group.add(berry);
    }
  } else if (garnish === 'nut-scatter') {
    const count = Math.round(radius * 42);
    const greenMat = new THREE.MeshPhysicalMaterial({ color: '#749C40', roughness: 0.56, clearcoat: 0.12 });
    const mauveMat = new THREE.MeshStandardMaterial({ color: '#9D7952', roughness: 0.7 });
    const geo = new THREE.DodecahedronGeometry(0.022, 0);
    for (let i = 0; i < count; i++) {
      const ang = arcStart + ((i + 0.35) / count) * arcSpan;
      const rOff = radius - 0.028 - ((i * 7) % 6) * 0.018;
      const piece = new THREE.Mesh(geo, i % 4 === 0 ? mauveMat : greenMat);
      piece.scale.set(1.4, 0.62, 0.88);
      piece.rotation.set(i * 1.1, i * 2.1, i * 0.7);
      piece.position.set(Math.sin(ang) * rOff, height / 2 + 0.014, Math.cos(ang) * rOff);
      group.add(piece);
    }
  } else if (garnish === 'gold-leaf') {
    const count = Math.round(radius * 16);
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: '#F7CF61',
      metalness: 0.98,
      roughness: 0.15,
      envMapIntensity: 1.9,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(0.062, 0.042);
    for (let i = 0; i < count; i++) {
      const ang = arcStart + ((i + 0.5) / count) * arcSpan;
      const yOff = Math.sin(i * 3.1 + layerIndex) * 0.28 * height;
      const flake = new THREE.Mesh(geo, goldMat);
      flake.position.set(
        Math.sin(ang) * (radius + 0.018),
        yOff,
        Math.cos(ang) * (radius + 0.018)
      );
      flake.lookAt(0, yOff, 0);
      flake.rotateZ(i * 0.9);
      group.add(flake);
    }
  } else if (garnish === 'cookie-shards') {
    const count = Math.round(radius * 10);
    for (let i = 0; i < count; i++) {
      const ang = arcStart + ((i + 0.5) / count) * arcSpan;
      const shard = buildDetailedCookie(0.45);
      shard.position.set(
        Math.sin(ang) * (radius - 0.055),
        height / 2 + 0.036,
        Math.cos(ang) * (radius - 0.055)
      );
      shard.rotation.y = ang + 0.4;
      shard.rotation.x = -0.35;
      group.add(shard);
    }
  }

  return group;
}

function buildSingleLayer(
  layer: CakeLayerConfig,
  index: number,
  viewMode: CakeViewMode,
  isSelected: boolean,
  cascadeDepth: number
): { group: THREE.Group; height: number; radius: number } {
  const matData = MATERIAL_BY_ID[layer.materialId] ?? Object.values(MATERIAL_BY_ID)[0];
  const diamOpt = DIAMETER_OPTIONS.find((d) => d.id === layer.diameter) ?? DIAMETER_OPTIONS[1];
  const thickOpt = THICKNESS_OPTIONS.find((t) => t.id === layer.thickness) ?? THICKNESS_OPTIONS[1];
  const radius = diamOpt.radius;
  const height = thickOpt.height;
  const isSlice = viewMode === 'slice';
  const seed = index * 4.17 + 1.3;

  const group = new THREE.Group();
  group.name = `cake-layer-${index}`;
  group.userData = { layerId: layer.id, layerIndex: index };

  // Natural bakery PBR reflection tuning: real cake materials are matte/velvety/soft-satin, never mirror plastic!
  const outerTex = getPatisserieTextures(matData, layer.finish, false);
  let roughness = Math.max(0.28, matData.roughness);
  let clearcoat =
    matData.category === 'compote' ? 0.38 : matData.category === 'ganache' ? 0.3 : 0.0;
  let clearcoatRoughness = 0.26;
  let normalScale = 1.15;
  let sheen = matData.category === 'sponge' ? 0.52 : matData.category === 'cream' ? 0.58 : 0.12;
  let envMapIntensity =
    matData.category === 'sponge' || matData.category === 'crunch'
      ? 0.24
      : matData.category === 'cream'
      ? 0.34
      : matData.category === 'compote'
      ? 0.55
      : 0.48;

  if (layer.finish === 'smooth') {
    roughness = 0.56;
    clearcoat = 0.0;
    clearcoatRoughness = 0.36;
    normalScale = 0.52;
    sheen = 0.52;
    envMapIntensity = 0.36;
  } else if (layer.finish === 'ribbed') {
    roughness = 0.52;
    clearcoat = 0.0;
    clearcoatRoughness = 0.36;
    normalScale = 0.95;
    sheen = 0.54;
    envMapIntensity = 0.38;
  } else if (layer.finish === 'glossy') {
    // True pastry glaçage sheen (soft rich highlight, not car-lacquer mirror)
    roughness = 0.22;
    clearcoat = 0.44;
    clearcoatRoughness = 0.2;
    normalScale = 0.24;
    sheen = 0.08;
    envMapIntensity = 0.62;
  } else if (layer.finish === 'pressed') {
    roughness = 0.92;
    clearcoat = 0.0;
    normalScale = 1.6;
    sheen = 0.2;
    envMapIntensity = 0.24;
  }

  const outerMat = new THREE.MeshPhysicalMaterial({
    map: outerTex.map,
    normalMap: outerTex.normalMap,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    roughnessMap: outerTex.roughnessMap,
    vertexColors: true,
    roughness,
    metalness: 0.0,
    ior: 1.4,
    reflectivity: layer.finish === 'glossy' ? 0.48 : 0.28,
    clearcoat,
    clearcoatRoughness,
    sheen,
    sheenColor: new THREE.Color(matData.color).lerp(new THREE.Color('#FFF8EC'), 0.42),
    sheenRoughness: 0.76,
    envMapIntensity,
  });

  // Interior Cut-Face PBR Material
  const innerTex = getPatisserieTextures(matData, 'naked', true);
  const innerMat = new THREE.MeshPhysicalMaterial({
    map: innerTex.map,
    normalMap: innerTex.normalMap,
    normalScale: new THREE.Vector2(
      matData.category === 'sponge' || matData.category === 'crunch' ? 1.45 : 0.45,
      matData.category === 'sponge' || matData.category === 'crunch' ? 1.45 : 0.45
    ),
    roughnessMap: innerTex.roughnessMap,
    vertexColors: true,
    roughness: Math.max(0.32, matData.roughness),
    clearcoat: matData.category === 'compote' ? 0.34 : matData.category === 'ganache' ? 0.22 : 0.0,
    clearcoatRoughness: 0.28,
    sheen: matData.category === 'sponge' ? 0.56 : 0.35,
    sheenColor: new THREE.Color(matData.color).lerp(new THREE.Color('#FFF8EC'), 0.38),
    sheenRoughness: 0.78,
    envMapIntensity:
      matData.category === 'sponge' || matData.category === 'crunch'
        ? 0.24
        : matData.category === 'compote' || matData.category === 'ganache'
        ? 0.48
        : 0.32,
  });

  const body = buildOrganicLayerMeshes(
    layer,
    radius,
    height,
    isSlice,
    seed,
    outerMat,
    innerMat
  );
  group.add(body);

  // Authentic modular patisserie filling details on naked cream & fruit compote layers!
  if (layer.category === 'cream' && layer.finish === 'naked') {
    const pipedRing = buildPipedCreamFillingBand(
      matData.color,
      layer.materialId === 'cotton-berry-cream' ? matData.secondaryColor : undefined,
      radius,
      height,
      isSlice
    );
    group.add(pipedRing);
  } else if (layer.category === 'compote' && layer.finish === 'naked') {
    const fruitRim = buildFruitCompoteRim(layer.materialId, radius, height, isSlice);
    group.add(fruitRim);
  }

  if (layer.drip !== 'none') {
    const dripOpt = DRIP_OPTIONS.find((d) => d.id === layer.drip);
    if (dripOpt && dripOpt.color !== 'transparent') {
      const drips = buildRealisticDripSheet(
        layer,
        radius,
        height,
        dripOpt.color,
        isSlice,
        seed + 2.3,
        cascadeDepth
      );
      group.add(drips);
    }
  }

  const garnishGroup = buildLayerGarnish(layer.garnish, radius, height, isSlice, index);
  if (garnishGroup) group.add(garnishGroup);

  if (isSelected) {
    const selRingGeo = new THREE.TorusGeometry(radius + 0.085, 0.0045, 10, 72);
    const selRingMat = new THREE.MeshBasicMaterial({
      color: '#FFF8EC',
      transparent: true,
      opacity: 0.0,
    });
    const selRing = new THREE.Mesh(selRingGeo, selRingMat);
    selRing.rotation.x = Math.PI / 2;
    selRing.name = 'selection-halo';
    group.add(selRing);
  }

  return { group, height, radius };
}

function buildCrown(crown: CakeCrown, topRadius: number, isSlice: boolean): THREE.Group {
  const group = new THREE.Group();
  group.name = 'cake-crown';

  const ringR = topRadius * 0.64;
  // Generous angular margin from the cut walls in Slice Cut mode so no rosette/cookie overhangs into the open wedge!
  const edgePad = isSlice ? Math.max(0.32, 0.24 / Math.max(0.65, topRadius)) : 0;
  const arcStart = isSlice ? SLICE_START + edgePad : 0;
  const arcSpan = isSlice ? Math.max(0.6, SLICE_SPAN - edgePad * 2) : Math.PI * 2;

  // In Slice Cut mode, pull the center focal swirl/topper safely back onto solid uncut cake (opposite the open wedge)
  const safeMidAng = SLICE_START + SLICE_SPAN / 2;
  const centerOff = isSlice ? Math.min(0.28, topRadius * 0.34) : 0;
  const cx = Math.sin(safeMidAng) * centerOff;
  const cz = Math.cos(safeMidAng) * centerOff;
  const centerScale = isSlice ? 0.84 : 1.0;

  if (crown === 'rosettes-cherries') {
    const count = isSlice ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : (i / count) * Math.PI * 2;
      const swirl = buildPipedRosette('#FFF8EE', 0.145, 0.17, 2.6);
      swirl.position.set(Math.sin(ang) * ringR, 0, Math.cos(ang) * ringR);
      swirl.rotation.y = ang;
      group.add(swirl);

      const cherry = buildCherry(0.95 + (i % 2) * 0.14, true);
      cherry.position.set(
        Math.sin(ang) * (ringR * 0.88),
        0.168 + (i % 2) * 0.02,
        Math.cos(ang) * (ringR * 0.88)
      );
      cherry.rotation.set(((i % 3) - 1) * 0.18, ang, 0.15);
      group.add(cherry);
    }
    const centerSwirl = buildPipedRosette('#FFF8EE', 0.22 * centerScale, 0.24 * centerScale, 3.0);
    centerSwirl.position.set(cx, 0, cz);
    group.add(centerSwirl);
    const heroCherry = buildCherry(1.25 * centerScale, true);
    heroCherry.position.set(cx, 0.245 * centerScale, cz);
    group.add(heroCherry);
  } else if (crown === 'pistachio-dome') {
    const count = isSlice ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : (i / count) * Math.PI * 2;
      const swirl = buildPipedRosette('#B9CD8E', 0.145, 0.165, 2.5, '#DCE6C1');
      swirl.position.set(Math.sin(ang) * ringR, 0, Math.cos(ang) * ringR);
      swirl.rotation.y = ang;
      group.add(swirl);
    }
    const centerSwirl = buildPipedRosette('#B5C989', 0.24 * centerScale, 0.25 * centerScale, 2.9, '#E4EED0');
    centerSwirl.position.set(cx, 0, cz);
    group.add(centerSwirl);

    const wholeCount = isSlice ? 5 : 7;
    for (let i = 0; i < wholeCount; i++) {
      const ang = isSlice
        ? arcStart + (wholeCount > 1 ? (i / (wholeCount - 1)) * arcSpan : arcSpan / 2)
        : ((i + 0.35) / wholeCount) * Math.PI * 2;
      const nut = buildPistachioNut(0.42);
      nut.position.set(
        Math.sin(ang) * (ringR * 0.82),
        0.14 + (i % 2) * 0.03,
        Math.cos(ang) * (ringR * 0.82)
      );
      nut.rotation.set(0.45, ang + 0.5, (i % 2 === 0 ? 1 : -1) * 0.3);
      group.add(nut);
    }

    const greenMat = new THREE.MeshPhysicalMaterial({ color: '#6E953E', roughness: 0.48, clearcoat: 0.14 });
    const toastMat = new THREE.MeshStandardMaterial({ color: '#C5A776', roughness: 0.7 });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: '#F7CF61',
      metalness: 0.98,
      roughness: 0.15,
      envMapIntensity: 1.9,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < 32; i++) {
      const ang = arcStart + (i / 32) * arcSpan;
      const rr = (0.24 + ((i * 13) % 10) * 0.052) * topRadius;
      const piece = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.026, 0),
        i % 4 === 0 ? toastMat : greenMat
      );
      piece.scale.set(1.4, 0.65, 0.85);
      piece.rotation.set(i * 0.7, ang, i * 0.4);
      piece.position.set(
        Math.sin(ang) * rr,
        0.08 + (1 - rr / topRadius) * 0.14,
        Math.cos(ang) * rr
      );
      group.add(piece);
    }
    for (let i = 0; i < 6; i++) {
      const ang = arcStart + (i / 6) * arcSpan;
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.045), goldMat);
      leaf.position.set(Math.sin(ang) * 0.32, 0.18 + (i % 2) * 0.05, Math.cos(ang) * 0.32);
      leaf.rotation.set(0.5, ang, 0.4);
      group.add(leaf);
    }
  } else if (crown === 'bruleed-bananas') {
    const count = isSlice ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : (i / count) * Math.PI * 2;
      const rosette = buildPipedRosette('#FCF3E2', 0.14, 0.165, 2.5);
      rosette.position.set(Math.sin(ang) * ringR, 0, Math.cos(ang) * ringR);
      rosette.rotation.y = ang;
      group.add(rosette);

      const coin = buildBruleedBananaCoin(0.96);
      coin.position.set(
        Math.sin(ang) * (ringR * 0.82),
        0.13 + (i % 2) * 0.035,
        Math.cos(ang) * (ringR * 0.82)
      );
      coin.rotation.set(0.52, ang, (i % 2 === 0 ? 1 : -1) * 0.24);
      group.add(coin);
    }
    const centerSwirl = buildPipedRosette('#FCF3E2', 0.23 * centerScale, 0.24 * centerScale, 2.9);
    centerSwirl.position.set(cx, 0, cz);
    group.add(centerSwirl);
    const topCoin = buildBruleedBananaCoin(1.08 * centerScale);
    topCoin.position.set(cx + 0.01, 0.235 * centerScale, cz);
    topCoin.rotation.set(0.32, 0.4, -0.2);
    group.add(topCoin);
  } else if (crown === 'cloud-swirl') {
    const count = isSlice ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : (i / count) * Math.PI * 2;
      const sw = buildPipedRosette(
        i % 2 === 0 ? '#F7C2D8' : '#AED2F3',
        0.155,
        0.19,
        2.6,
        '#FFF8FB'
      );
      sw.position.set(Math.sin(ang) * ringR, 0, Math.cos(ang) * ringR);
      sw.rotation.y = ang;
      group.add(sw);

      // Fresh halved strawberries nestled between the pastel rosettes!
      if (i % 2 === 0) {
        const berry = buildStrawberryHalf(1.05, true);
        berry.position.set(
          Math.sin(ang) * (ringR * 0.85),
          0.165,
          Math.cos(ang) * (ringR * 0.85)
        );
        berry.rotation.set(-0.28, ang + 0.15, (i % 4 === 0 ? 0.22 : -0.22));
        group.add(berry);
      }
    }
    const centerSwirl = buildPipedRosette('#FFF8FB', 0.24 * centerScale, 0.27 * centerScale, 3.0, '#F5C4D9');
    centerSwirl.position.set(cx, 0, cz);
    group.add(centerSwirl);
    const centerBerry = buildStrawberryHalf(1.12 * centerScale, true);
    centerBerry.position.set(cx + 0.03, 0.24 * centerScale, cz);
    centerBerry.rotation.set(-0.2, 0.4, 0.18);
    group.add(centerBerry);

    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFDF8',
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 0.65,
      envMapIntensity: 0.9,
    });
    for (let i = 0; i < 24; i++) {
      const ang = arcStart + (i / 24) * arcSpan;
      const rr = (0.28 + (i % 5) * 0.12) * topRadius;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 12), pearlMat);
      pearl.position.set(Math.sin(ang) * rr, 0.11 + (1 - rr / topRadius) * 0.12, Math.cos(ang) * rr);
      group.add(pearl);
    }
  } else if (crown === 'ube-coconut') {
    const count = isSlice ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : (i / count) * Math.PI * 2;
      const sw = buildPipedRosette(
        i % 2 === 0 ? '#7E52C2' : '#F4EEE6',
        0.145,
        0.18,
        2.6,
        '#A67CE0'
      );
      sw.position.set(Math.sin(ang) * ringR, 0, Math.cos(ang) * ringR);
      sw.rotation.y = ang;
      group.add(sw);
    }
    const centerSwirl = buildPipedRosette('#6A3DB0', 0.23 * centerScale, 0.26 * centerScale, 2.9, '#9C70DC');
    centerSwirl.position.set(cx, 0, cz);
    group.add(centerSwirl);

    // Curled organic toasted coconut shavings (curved thin ribbon instead of flat box rectangles!)
    const cocoMat = new THREE.MeshStandardMaterial({
      color: '#EAD8BE',
      roughness: 0.78,
      side: THREE.DoubleSide,
    });
    const flakeGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.032, 10, 1, true, 0, Math.PI * 0.68);
    for (let i = 0; i < 20; i++) {
      const ang = arcStart + (i / 20) * arcSpan;
      const rr = (0.34 + ((i * 7) % 5) * 0.09) * topRadius;
      const flake = new THREE.Mesh(flakeGeo, cocoMat);
      flake.position.set(
        Math.sin(ang) * rr,
        0.13 + (i % 3) * 0.04,
        Math.cos(ang) * rr
      );
      flake.rotation.set(0.65 + (i % 3) * 0.3, ang, i * 0.8);
      group.add(flake);
    }
  } else if (crown === 'cookie-crown') {
    const count = isSlice ? 5 : 7;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : ((i + 0.3) / count) * Math.PI * 2;
      const sw = buildPipedRosette('#F5EFE5', 0.155, 0.18, 2.6);
      sw.position.set(Math.sin(ang) * ringR, -0.004, Math.cos(ang) * ringR);
      sw.rotation.y = ang;
      group.add(sw);

      const cookie = buildDetailedCookie(0.92);
      cookie.position.set(
        Math.sin(ang) * (ringR * 0.9),
        0.155,
        Math.cos(ang) * (ringR * 0.9)
      );
      cookie.rotation.set(0.32 + (i % 2) * 0.14, ang + 0.35, 1.18 + ((i % 3) - 1) * 0.18);
      group.add(cookie);
    }
    const centerSwirl = buildPipedRosette('#F4EDE2', 0.23 * centerScale, 0.26 * centerScale, 3.0);
    centerSwirl.position.set(cx, -0.004, cz);
    group.add(centerSwirl);
    const heroCookie = buildDetailedCookie(1.12 * centerScale);
    heroCookie.position.set(cx, 0.24 * centerScale, cz);
    heroCookie.rotation.set(0.24, 0.55, 1.15);
    group.add(heroCookie);

    const crumbMat = new THREE.MeshStandardMaterial({ color: '#241A19', roughness: 0.92 });
    const crumbGeo = new THREE.DodecahedronGeometry(0.022, 0);
    for (let i = 0; i < 32; i++) {
      const ang = arcStart + (i / 32) * arcSpan;
      const rr = (0.28 + ((i * 11) % 9) * 0.062) * topRadius;
      const c = new THREE.Mesh(crumbGeo, crumbMat);
      const sc = 0.5 + ((i * 7) % 5) * 0.22;
      c.scale.set(sc * 1.3, sc * 0.6, sc);
      c.rotation.set(i, i * 1.4, i * 0.8);
      c.position.set(Math.sin(ang) * rr, 0.015, Math.cos(ang) * rr);
      group.add(c);
    }
  } else if (crown === 'gold-macarons') {
    const palette = [
      ['#F3B8C8', '#FAF2E8'],
      ['#B6CC8E', '#84A356'],
      ['#E8CA74', '#C47E2B'],
      ['#B497DB', '#6A41A6'],
      ['#A8CBEB', '#F2B8CF'],
    ];
    const count = isSlice ? 5 : 7;
    for (let i = 0; i < count; i++) {
      const ang = isSlice
        ? arcStart + (count > 1 ? (i / (count - 1)) * arcSpan : arcSpan / 2)
        : (i / count) * Math.PI * 2;
      const [sh, fl] = palette[i % palette.length];
      const mac = buildMacaron(sh, fl, 1.0);
      mac.position.set(
        Math.sin(ang) * (topRadius * 0.56),
        0.085,
        Math.cos(ang) * (topRadius * 0.56)
      );
      mac.rotation.y = ang;
      mac.rotation.z = 0.34;
      group.add(mac);
    }
    const centerSwirl = buildPipedRosette('#FFF7ED', 0.19 * centerScale, 0.215 * centerScale, 2.7);
    centerSwirl.position.set(cx, 0, cz);
    group.add(centerSwirl);
  }

  return group;
}

export function buildCakeAssembly(
  layers: CakeLayerConfig[],
  crown: CakeCrown,
  stand: CakeStand,
  viewMode: CakeViewMode,
  selectedLayerId: string | null
): BuiltCakeResult {
  const root = new THREE.Group();
  root.name = 'glaze-cake-root';

  const firstLayer = layers[0];
  const firstDiam = firstLayer
    ? DIAMETER_OPTIONS.find((d) => d.id === firstLayer.diameter)?.radius ?? 0.92
    : 0;
  const firstMat = firstLayer ? MATERIAL_BY_ID[firstLayer.materialId] : undefined;
  const crumbColor =
    firstLayer &&
    (firstLayer.category === 'crunch' ||
      firstLayer.category === 'sponge' ||
      firstLayer.finish === 'pressed')
      ? firstMat?.color
      : undefined;

  const pedestal = createPedestal(stand, firstDiam, viewMode === 'slice', crumbColor);
  root.add(pedestal);

  const layerGroups: THREE.Group[] = [];
  const gap = viewMode === 'exploded' ? 0.22 : -0.004;
  let currentY = 0.004;
  let topRadius = 0.92;

  layers.forEach((layer, idx) => {
    // Compute how far a drip on this layer can organically cascade down matching-width layers below!
    const myHeight = THICKNESS_OPTIONS.find((t) => t.id === layer.thickness)?.height ?? 0.25;
    let cascadeDepth = Math.min(myHeight * 0.9, 0.28);
    if (layer.drip !== 'none' && viewMode !== 'exploded') {
      let avail = myHeight;
      for (let below = idx - 1; below >= 0; below--) {
        if (layers[below].diameter !== layer.diameter) break;
        const bh = THICKNESS_OPTIONS.find((t) => t.id === layers[below].thickness)?.height ?? 0.25;
        avail += bh;
      }
      cascadeDepth = Math.min(avail * 0.84, 1.08);
    }

    const built = buildSingleLayer(
      layer,
      idx,
      viewMode,
      layer.id === selectedLayerId,
      cascadeDepth
    );
    const centerY = currentY + built.height / 2;
    built.group.position.y = centerY;
    built.group.userData.targetY = centerY;
    root.add(built.group);
    layerGroups.push(built.group);
    currentY += built.height + gap;
    topRadius = built.radius;
  });

  const crownGroup = buildCrown(crown, topRadius, viewMode === 'slice');
  const crownY = currentY - (viewMode === 'exploded' ? gap * 0.45 : 0.002);
  crownGroup.position.y = crownY;
  crownGroup.userData.targetY = crownY;
  root.add(crownGroup);

  const totalHeight = currentY + 0.36;
  return {
    root,
    layerGroups,
    crownGroup,
    totalHeight,
    baseY: -0.78,
  };
}

/**
 * Builds museum-grade sculpted 3D macro food ingredient models for the "WHAT GOES IN." showcase.
 */
export function buildHeroIngredientMesh(
  kind: 'cherry' | 'pistachio' | 'banana' | 'cloud' | 'ube' | 'cocoa',
  scale = 1
): THREE.Group {
  const g = new THREE.Group();

  if (kind === 'cherry') {
    const c1 = buildCherry(1.75 * scale, true);
    c1.position.set(-0.14 * scale, -0.05 * scale, 0);
    c1.rotation.z = 0.16;
    const c2 = buildCherry(1.6 * scale, true);
    c2.position.set(0.15 * scale, -0.08 * scale, 0.06 * scale);
    c2.rotation.z = -0.2;
    g.add(c1, c2);
  } else if (kind === 'pistachio') {
    const spots: [number, number, number, number, number, number][] = [
      [-0.18, -0.08, 0.04, 0.45, 0.65, 0.3],
      [0.02, 0.12, 0.02, -0.25, -0.35, -0.18],
      [0.19, -0.06, -0.04, 0.6, 2.2, -0.4],
    ];
    spots.forEach(([x, y, z, rx, ry, rz]) => {
      const nut = buildPistachioNut(0.95 * scale);
      nut.position.set(x * scale, y * scale, z * scale);
      nut.rotation.set(rx, ry, rz);
      g.add(nut);
    });
  } else if (kind === 'banana') {
    const c1 = buildBruleedBananaCoin(1.75 * scale);
    c1.position.set(-0.12 * scale, -0.04 * scale, 0);
    c1.rotation.set(0.85, 0.25, -0.35);
    const c2 = buildBruleedBananaCoin(1.65 * scale);
    c2.position.set(0.14 * scale, 0.07 * scale, 0.08 * scale);
    c2.rotation.set(1.12, -0.3, 0.28);
    g.add(c1, c2);
  } else if (kind === 'cloud') {
    const swirl = buildPipedRosette('#F5C1D7', 0.36 * scale, 0.44 * scale, 2.9, '#AED2F3');
    swirl.position.y = -0.18 * scale;
    swirl.rotation.x = 0.24;
    g.add(swirl);
  } else if (kind === 'ube') {
    // Organic rugged halved purple yam with fibrous violet cut-face texture!
    const skinMat = new THREE.MeshStandardMaterial({
      color: '#5B4548',
      roughness: 0.92,
    });
    const fleshMat = new THREE.MeshPhysicalMaterial({
      map: getUbeFleshTexture(),
      roughness: 0.46,
      clearcoat: 0.16,
      sheen: 0.35,
      sheenColor: new THREE.Color('#D5BAFF'),
      envMapIntensity: 0.72,
    });

    const halfGeo = new THREE.SphereGeometry(0.28 * scale, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    const hp = halfGeo.attributes.position;
    for (let i = 0; i < hp.count; i++) {
      const x = hp.getX(i);
      const y = hp.getY(i);
      const z = hp.getZ(i);
      const bump = 1 + Math.sin(x * 24 + y * 16) * 0.045 + Math.cos(z * 21) * 0.035;
      hp.setXYZ(i, x * 0.85 * bump, y * 1.48 * bump, z * 0.9 * bump);
    }
    halfGeo.computeVertexNormals();
    const half = new THREE.Mesh(halfGeo, skinMat);
    half.rotation.z = Math.PI;
    half.castShadow = true;

    const face = new THREE.Mesh(new THREE.CircleGeometry(0.245 * scale, 36), fleshMat);
    face.scale.set(0.85, 1.38, 1);
    face.rotation.x = -Math.PI / 2;
    g.add(half, face);
    g.rotation.set(0.95, 0.4, -0.25);
  } else {
    const c1 = buildDetailedCookie(1.42 * scale);
    c1.position.set(-0.08 * scale, 0.04 * scale, 0);
    c1.rotation.set(0.95, 0.4, -0.42);
    const c2 = buildDetailedCookie(1.18 * scale);
    c2.position.set(0.14 * scale, -0.1 * scale, 0.08 * scale);
    c2.rotation.set(1.25, -0.5, 0.65);
    g.add(c1, c2);
  }

  return g;
}
