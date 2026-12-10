// Single-draw-call volumetric tire surface FX: TSL-shaded turbulent fBM dust plumes, dark mud spray,
// bright river/lake water mist, and wet-asphalt spray behind the Jeep's spinning wheels.
// Uses per-particle alpha fading + age-driven wispy noise erosion + atmosphere-lit relief shading
// so dust expands naturally and dissolves into ragged haze instead of shrinking cartoon circles.
import * as THREE from 'three/webgpu';
import {
  vec2, vec3, vec4, float, attribute, positionGeometry, cameraViewMatrix, cameraProjectionMatrix,
  varying, texture, sin, cos, floor, mod, clamp, mix, smoothstep, abs, exp, pow, select,
} from 'three/tsl';
import { TRACK_HALF_W } from '../train/consist.js';

const MAX_PARTICLES = 280;
const MAX_TRACKS = 180;

// Linear RGB base albedos & physically grounded particle profiles per off-road terrain surface
const SURFACE_STYLE = {
  dirt:  { colA: [0.36, 0.25, 0.14], colB: [0.27, 0.19, 0.11], opacity: 0.31, size0: 0.44, size1: 2.35, grav: -0.22, up: 0.48, drag: 1.75, life: 1.48, rate: 48, relief: 0.85 },
  mud:   { colA: [0.055, 0.030, 0.012], colB: [0.095, 0.052, 0.020], opacity: 0.68, size0: 0.18, size1: 0.52, grav: -7.8, up: 2.15, drag: 1.20, life: 0.54, rate: 62, relief: 0.72 },
  water: { colA: [0.58, 0.68, 0.78], colB: [0.44, 0.56, 0.68], opacity: 0.24, size0: 0.18, size1: 0.68, grav: -6.2, up: 1.30, drag: 1.85, life: 0.54, rate: 42, relief: 0.55 },
  rock:  { colA: [0.30, 0.28, 0.24], colB: [0.22, 0.20, 0.18], opacity: 0.21, size0: 0.34, size1: 1.55, grav: -0.65, up: 0.52, drag: 1.85, life: 1.05, rate: 28, relief: 0.75 },
  grass: { colA: [0.28, 0.24, 0.13], colB: [0.20, 0.18, 0.10], opacity: 0.16, size0: 0.32, size1: 1.42, grav: -0.55, up: 0.44, drag: 1.90, life: 0.92, rate: 22, relief: 0.70 },
};

const WHEEL_OFFSETS = [
  [-TRACK_HALF_W, 0.16, -1.46],
  [ TRACK_HALF_W, 0.16, -1.46],
  [-TRACK_HALF_W, 0.16,  1.46],
  [ TRACK_HALF_W, 0.16,  1.46],
];

/** Deterministic 2D value noise + fBM for baking organic ragged smoke/dust sprites once at startup. */
function hash2(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}
function vnoise(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x, y, seed) {
  let v = 0, amp = 0.52, freq = 1;
  for (let o = 0; o < 4; o++) {
    v += amp * vnoise(x * freq, y * freq, seed + o * 17.3);
    freq *= 2.08;
    amp *= 0.5;
  }
  return v;
}

/**
 * Bake a 256×256 2×2 sprite atlas of 4 distinct turbulent fBM dust/smoke puffs.
 * R = billowing cloud density, G = soft top-lit 3D relief, B = fine wispy noise (age erosion), A = feathered border mask.
 */
function createDustAtlas() {
  const SIZE = 256;
  const TILE = 128;
  const data = new Uint8Array(SIZE * SIZE * 4);
  const densityBuf = new Float32Array(TILE * TILE);

  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const seed = (ty * 2 + tx) * 31.7 + 5.3;
      // Pass 1: build ragged, domain-warped turbulent cloud density field
      for (let py = 0; py < TILE; py++) {
        for (let px = 0; px < TILE; px++) {
          const nx = (px + 0.5) / TILE * 2 - 1;
          const ny = (py + 0.5) / TILE * 2 - 1;
          // Domain warp so the silhouette never reads as a smooth circle
          const wx = (fbm(nx * 2.1 + 3.1, ny * 2.1 + 1.7, seed) - 0.5) * 0.56;
          const wy = (fbm(nx * 2.1 + 8.4, ny * 2.1 + 6.2, seed + 11) - 0.5) * 0.56;
          const r = Math.hypot(nx + wx, ny + wy);
          const radial = Math.max(0, 1 - r * 1.08);
          const billow = fbm((nx + wx) * 3.4 + 4.2, (ny + wy) * 3.4 + 2.8, seed + 23);
          const d = Math.max(0, Math.min(1, Math.pow(radial, 1.35) * (0.45 + billow * 0.95)));
          densityBuf[py * TILE + px] = d;
        }
      }
      // Pass 2: compute soft directional relief from density gradient + write RGBA
      for (let py = 0; py < TILE; py++) {
        const ny = (py + 0.5) / TILE * 2 - 1;
        const yUp = Math.max(0, py - 2);
        const yDn = Math.min(TILE - 1, py + 2);
        for (let px = 0; px < TILE; px++) {
          const nx = (px + 0.5) / TILE * 2 - 1;
          const xL = Math.max(0, px - 2);
          const xR = Math.min(TILE - 1, px + 2);
          const d = densityBuf[py * TILE + px];
          // Light catches upper-left billows and creases sit softly darker
          const gradY = densityBuf[yUp * TILE + px] - densityBuf[yDn * TILE + px];
          const gradX = densityBuf[py * TILE + xL] - densityBuf[py * TILE + xR];
          const relief = Math.max(0, Math.min(1, 0.56 - gradY * 1.6 - gradX * 0.7 + d * 0.28));
          const wisp = fbm(nx * 5.6 + 1.3, ny * 5.6 + 7.9, seed + 47);
          // Strict zero fade at tile border so billboard quads can never show a hard edge
          const edge = Math.max(0, Math.min(1, (0.96 - Math.hypot(nx, ny)) / 0.24));
          const mask = Math.max(0, Math.min(1, d * edge * edge * (3 - 2 * edge)));

          const gx = tx * TILE + px;
          const gy = ty * TILE + py;
          const o = (gy * SIZE + gx) * 4;
          data[o] = Math.round(d * 255);
          data[o + 1] = Math.round(relief * 255);
          data[o + 2] = Math.round(wisp * 255);
          data[o + 3] = Math.round(mask * 255);
        }
      }
    }
  }

  const tex = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createSurfaceFx({ ctx }) {
  const { scene, consist, LAYER, atmosphere, world } = ctx;
  const terrain = world?.terrain;

  const atlasTex = createDustAtlas();

  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, -1, 0,
     1, -1, 0,
     1,  1, 0,
    -1,  1, 0,
  ]), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);

  const posData = new Float32Array(MAX_PARTICLES * 4);
  const colData = new Float32Array(MAX_PARTICLES * 4);
  const metaData = new Float32Array(MAX_PARTICLES * 4);
  const aPos = new THREE.InstancedBufferAttribute(posData, 4);
  const aCol = new THREE.InstancedBufferAttribute(colData, 4);
  const aMeta = new THREE.InstancedBufferAttribute(metaData, 4);
  aPos.setUsage(THREE.DynamicDrawUsage);
  aCol.setUsage(THREE.DynamicDrawUsage);
  aMeta.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('pPos', aPos);
  geometry.setAttribute('pCol', aCol);
  geometry.setAttribute('pMeta', aMeta);
  geometry.instanceCount = 1;

  // ---- TSL volumetric billboard shader ----
  const iPos = attribute('pPos', 'vec4');   // x, y, z, radius
  const iCol = attribute('pCol', 'vec4');   // linear r, g, b, opacity
  const iMeta = attribute('pMeta', 'vec4'); // rotRad, age01, tileIdx, reliefStrength

  const corner = positionGeometry.xy;
  const cr = cos(iMeta.x), sr = sin(iMeta.x);
  const rc = vec2(corner.x.mul(cr).sub(corner.y.mul(sr)), corner.x.mul(sr).add(corner.y.mul(cr)));
  const viewCenter = cameraViewMatrix.mul(vec4(iPos.xyz, 1)).xyz;
  const viewPos = viewCenter.add(vec3(rc.mul(iPos.w), 0));

  const tileIdx = iMeta.z;
  const tx = mod(tileIdx, 2.0);
  const ty = floor(tileIdx.mul(0.5));
  const localUv = corner.mul(0.5).add(0.5);
  const vTileUv = varying(vec2(tx, ty).add(localUv).mul(0.5), 'vFxUv');
  const vCol = varying(iCol, 'vFxCol');
  const vAgeRel = varying(vec2(iMeta.y, iMeta.w), 'vFxAgeRel');
  const vTop = varying(rc.y.mul(0.5).add(0.5), 'vFxTop');

  const u = atmosphere.uniforms;
  const sample = texture(atlasTex, vTileUv);
  const density = sample.r;
  const relief = sample.g;
  const wisp = sample.b;
  const mask = sample.a;

  // Age-driven wispy erosion: older dust dissolves into thin ragged trails instead of shrinking like circles
  const age = vAgeRel.x;
  const erodeLo = age.mul(0.46);
  const eroded = smoothstep(erodeLo, erodeLo.add(0.54), density.mul(0.76).add(wisp.mul(0.36))).mul(mask);
  const alpha = clamp(eroded.mul(vCol.a), 0.0, 0.88);

  // Atmosphere-matched 3D billow shading: sunlit golden tops & soft shaded undersides by day, dim dusty haze at night
  const topShade = clamp(mix(float(0.62), relief.mul(0.72).add(vTop.mul(0.38)), vAgeRel.y), 0.25, 1.15);
  const sunLift = u.sunColor.mul(u.sunIntensity).mul(u.sunVisible).mul(0.34).mul(topShade);
  const skyAmb = mix(u.mid, u.horizonSun, 0.35).mul(u.groundFill).mul(0.65).add(vec3(0.045, 0.052, 0.068));
  const litRgb = vCol.rgb.mul(skyAmb.add(sunLift));

  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  material.vertexNode = cameraProjectionMatrix.mul(vec4(viewPos, 1));
  material.colorNode = vec4(litRgb, alpha);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'jeep-surface-fx';
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.visible = false;
  mesh.layers.set(LAYER.NO_REFLECT);
  mesh.renderOrder = 2;
  scene.add(mesh);

  // ---- Persistent Tire Ruts (Mud/Dirt/Grass) & Foamy Water Bow-Wave Wakes (1 single draw call!) ----
  const trackGeo = new THREE.InstancedBufferGeometry();
  trackGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -0.5, 0, -0.5,
     0.5, 0, -0.5,
     0.5, 0,  0.5,
    -0.5, 0,  0.5,
  ]), 3));
  trackGeo.setIndex([0, 1, 2, 0, 2, 3]);

  const tkPosData  = new Float32Array(MAX_TRACKS * 4); // x, y, z, yaw
  const tkMetaData = new Float32Array(MAX_TRACKS * 4); // width, length, alpha, kind (0=rut, 1=water wake)
  const aTkPos  = new THREE.InstancedBufferAttribute(tkPosData, 4);
  const aTkMeta = new THREE.InstancedBufferAttribute(tkMetaData, 4);
  aTkPos.setUsage(THREE.DynamicDrawUsage);
  aTkMeta.setUsage(THREE.DynamicDrawUsage);
  trackGeo.setAttribute('tPos', aTkPos);
  trackGeo.setAttribute('tMeta', aTkMeta);
  trackGeo.instanceCount = 0;

  const iTkPos  = attribute('tPos', 'vec4');
  const iTkMeta = attribute('tMeta', 'vec4');
  const tkLocal = positionGeometry.xz; // -0.5..0.5
  const tkLx = tkLocal.x.mul(iTkMeta.x);
  const tkLz = tkLocal.y.mul(iTkMeta.y);
  const tkC = cos(iTkPos.w), tkS = sin(iTkPos.w);
  const tkWx = iTkPos.x.add(tkLx.mul(tkC).add(tkLz.mul(tkS)));
  const tkWz = iTkPos.z.add(tkLz.mul(tkC).sub(tkLx.mul(tkS)));
  const tkWorld = vec3(tkWx, iTkPos.y.add(0.032), tkWz);

  const vTkUv   = varying(tkLocal, 'vTkUv');
  const vTkMeta = varying(iTkMeta, 'vTkMeta');

  // Mud/dirt rut: recessed dark tire tread bar with cross-lug texture; Water wake: spreading foamy V-crest!
  const uAbs = abs(vTkUv.x.mul(2.0)); // 0..1 across width
  const vAbs = abs(vTkUv.y.mul(2.0)); // 0..1 along length
  const rutBody = smoothstep(1.0, 0.55, uAbs).mul(smoothstep(1.0, 0.45, vAbs));
  const treadLug = sin(vTkUv.y.mul(22.0)).mul(0.22).add(0.82);
  const rutAlpha = rutBody.mul(treadLug);

  const du = uAbs.sub(0.68).div(0.24);
  const wakeCrest = exp(du.mul(du).negate()).mul(smoothstep(1.0, 0.12, vAbs));
  const wakeInner = smoothstep(0.95, 0.2, uAbs).mul(smoothstep(1.0, 0.35, vAbs)).mul(0.28);
  const wakeAlpha = clamp(wakeCrest.add(wakeInner), 0, 1);

  const isWake = vTkMeta.w.greaterThan(0.5);
  const tkAlpha = clamp(select(isWake, wakeAlpha, rutAlpha).mul(vTkMeta.z), 0, 0.72);
  const rutCol = vec3(0.016, 0.010, 0.005);
  const wakeCol = vec3(0.72, 0.80, 0.86).mul(skyAmb.add(u.sunColor.mul(u.sunIntensity).mul(u.sunVisible).mul(0.32))).min(vec3(1.15));

  const trackMat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  trackMat.vertexNode = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(tkWorld, 1)));
  trackMat.colorNode = vec4(select(isWake, wakeCol, rutCol), tkAlpha);

  const trackMesh = new THREE.Mesh(trackGeo, trackMat);
  trackMesh.name = 'jeep-tire-tracks';
  trackMesh.frustumCulled = false;
  trackMesh.castShadow = false;
  trackMesh.receiveShadow = false;
  trackMesh.visible = false;
  trackMesh.layers.set(LAYER.NO_REFLECT);
  trackMesh.renderOrder = 1;
  scene.add(trackMesh);

  const trackPool = Array.from({ length: MAX_TRACKS }, () => ({
    alive: false, x: 0, y: 0, z: 0, yaw: 0, w: 0.42, l: 0.72, age: 0, life: 14, opacity: 0.45, kind: 0,
  }));
  let tkCursor = 0;
  let lastTrackX = NaN, lastTrackZ = NaN;
  function stampTrack(x, y, z, yaw, w, l, life, opacity, kind) {
    const tk = trackPool[tkCursor];
    tkCursor = (tkCursor + 1) % MAX_TRACKS;
    tk.alive = true; tk.x = x; tk.y = y; tk.z = z; tk.yaw = yaw;
    tk.w = w; tk.l = l; tk.age = 0; tk.life = life; tk.opacity = opacity; tk.kind = kind;
  }

  // Pre-allocate ring buffer (zero per-frame GC)
  const pool = Array.from({ length: MAX_PARTICLES }, () => ({
    alive: false,
    x: 0, y: 0, z: 0,
    vx: 0, vy: 0, vz: 0,
    age: 0, life: 1,
    size0: 0.4, size1: 2.0,
    grav: -0.4, drag: 1.8,
    rot: 0, spin: 0,
    tile: 0, relief: 0.8,
    r: 0.3, g: 0.22, b: 0.14, opacity: 0.28,
  }));
  let cursor = 0;
  let emitAcc = 0;
  let drawnCount = 0;
  const wp = new THREE.Vector3();

  function spawn(x, y, z, vx, vy, vz, style, spdScale) {
    const p = pool[cursor];
    cursor = (cursor + 1) % MAX_PARTICLES;
    const mixT = Math.random();
    p.alive = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.age = 0;
    p.life = style.life * (0.76 + Math.random() * 0.48);
    p.size0 = style.size0 * (0.8 + Math.random() * 0.4);
    p.size1 = style.size1 * (0.78 + Math.random() * 0.45) * (0.72 + 0.36 * spdScale);
    p.grav = style.grav;
    p.drag = style.drag;
    p.rot = Math.random() * Math.PI * 2;
    p.spin = (Math.random() - 0.5) * 1.15;
    p.tile = Math.floor(Math.random() * 4);
    p.relief = style.relief;
    p.r = style.colA[0] + (style.colB[0] - style.colA[0]) * mixT;
    p.g = style.colA[1] + (style.colB[1] - style.colA[1]) * mixT;
    p.b = style.colA[2] + (style.colB[2] - style.colA[2]) * mixT;
    p.opacity = style.opacity * (0.72 + Math.random() * 0.40) * Math.min(1.15, 0.55 + 0.55 * spdScale);
  }

  function clear() {
    for (let i = 0; i < MAX_PARTICLES; i++) pool[i].alive = false;
    for (let i = 0; i < MAX_TRACKS; i++) trackPool[i].alive = false;
    lastTrackX = NaN; lastTrackZ = NaN;
    drawnCount = 0;
    geometry.instanceCount = 0;
    mesh.visible = false;
    trackGeo.instanceCount = 0;
    trackMesh.visible = false;
  }

  function update(frame) {
    const dt = frame.dt || 0;
    const v = consist.vehicles[0];
    const absSpd = Math.abs(frame.speed || 0);
    const surfId = frame.surface?.id ?? 'asphalt';
    const wetness = frame.wetness ?? 0;

    let key = null;
    if (surfId === 'water' && absSpd > 1.3) key = 'water';
    else if (surfId === 'mud' && absSpd > 1.3) key = 'mud';
    else if (surfId === 'dirt' && absSpd > 2.6) key = 'dirt';
    else if (surfId === 'rock' && absSpd > 4.2) key = 'rock';
    else if (surfId === 'grass' && absSpd > 8.5) key = 'grass';

    // Damp dirt kicks up less dry dust in heavy rain
    const rainDamp = key === 'dirt' || key === 'rock' || key === 'grass' ? (1 - wetness * 0.65) : 1;

    if (key && dt > 0 && !frame.interior && rainDamp > 0.15) {
      const style = SURFACE_STYLE[key];
      const spdFactor = Math.min(1.35, absSpd / (key === 'water' || key === 'mud' ? 8.5 : 19));
      emitAcc += style.rate * spdFactor * rainDamp * dt;
      const toEmit = Math.min(6, Math.floor(emitAcc));
      emitAcc -= toEmit;

      const fwd = v.forward;
      const right = v.right;
      const dirSign = frame.speed >= 0 ? -1 : 1;

      const isWater = key === 'water';
      const halfTrack = TRACK_HALF_W + (v.isMonster ? 0.36 : 0);
      const rearZ = v.isSixBySix ? -3.32 : -1.52;
      for (let e = 0; e < toEmit; e++) {
        if (isWater) {
          // Emit water spray cleanly OUTSIDE the fenders/tires & behind the 6×6/4×4 rear wheels, arcing outward away from the hull!
          const side = Math.random() < 0.5 ? -1 : 1;
          const isRear = Math.random() < 0.72;
          const lx = side * (halfTrack + 0.34 + Math.random() * 0.14);
          const lz = isRear ? (rearZ + dirSign * 0.42) : (1.55 + dirSign * 0.25);
          const ly = 0.22 + (v.liftY || 0) * 0.25;
          consist.localToWorld(0, lx, ly, lz, wp);
          const kick = (1.3 + Math.min(absSpd * 0.20, 3.8)) * dirSign;
          const outPush = side * (1.25 + Math.random() * 1.35);
          const vx = fwd.x * kick + right.x * outPush;
          const vz = fwd.z * kick + right.z * outPush;
          const vy = style.up * (0.55 + Math.random() * 0.65) * (0.5 + 0.5 * spdFactor);
          spawn(wp.x, wp.y, wp.z, vx, vy, vz, style, spdFactor);
        } else {
          const wi = Math.random() < 0.72 ? (Math.random() < 0.5 ? 0 : 1) : (Math.random() < 0.5 ? 2 : 3);
          const [lx, ly, lz] = WHEEL_OFFSETS[wi];
          const useZ = wi < 2 && v.isSixBySix ? -3.14 : lz;
          consist.localToWorld(0, lx + (Math.random() - 0.5) * 0.24, ly, useZ + dirSign * 0.34, wp);
          const kick = (1.0 + Math.min(absSpd * 0.18, 3.6)) * dirSign;
          const spread = (Math.random() - 0.5) * 1.35;
          const vx = fwd.x * kick + right.x * spread;
          const vz = fwd.z * kick + right.z * spread;
          const vy = style.up * (0.55 + Math.random() * 0.65) * (0.5 + 0.5 * spdFactor);
          spawn(wp.x, wp.y, wp.z, vx, vy, vz, style, spdFactor);
        }
      }
    } else {
      emitAcc = 0;
    }

    let drawn = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = pool[i];
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) { p.alive = false; continue; }
      const uAge = p.age / p.life;
      p.vy += p.grav * dt;
      const drag = Math.exp(-dt * p.drag);
      p.vx *= drag;
      p.vz *= drag;
      // Gentle swirling trail curl as dust billows behind the vehicle
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.spin * dt;

      // Continuous expansion (never shrinks down to a circle!) + smooth alpha fade-in/fade-out
      const radius = p.size0 + (p.size1 - p.size0) * Math.pow(uAge, 0.68);
      if (terrain && p.grav > -2.0) {
        // Dust clouds roll smoothly over the trail surface rather than clipping into slopes
        const floorY = terrain.height(p.x, p.z, true) + radius * 0.24;
        if (p.y < floorY) {
          p.y = floorY;
          if (p.vy < 0) p.vy = 0;
        }
      }
      const fadeIn = Math.min(1, uAge / 0.14);
      const fadeOut = Math.pow(Math.max(0, 1 - uAge), 1.45);
      const alpha = p.opacity * fadeIn * fadeOut;

      const o = drawn * 4;
      posData[o] = p.x - (frame.originX || 0);
      posData[o + 1] = p.y;
      posData[o + 2] = p.z - frame.originZ;
      posData[o + 3] = radius;

      colData[o] = p.r;
      colData[o + 1] = p.g;
      colData[o + 2] = p.b;
      colData[o + 3] = alpha;

      metaData[o] = p.rot;
      metaData[o + 1] = uAge;
      metaData[o + 2] = p.tile;
      metaData[o + 3] = p.relief;
      drawn++;
    }

    // ---- Stamp Persistent Tire Ruts on Mud/Dirt/Grass (Water wakes are now rendered physically inside the water shader!) ----
    if (dt > 0 && absSpd > 0.6 && !v.onBridge && !v.inTunnel && !v.floating && surfId !== 'water') {
      const moved = Number.isFinite(lastTrackX) ? Math.hypot(v.position.x - lastTrackX, v.position.z - lastTrackZ) : 99;
      if (moved >= 0.62) {
        lastTrackX = v.position.x;
        lastTrackZ = v.position.z;
        const yaw = Math.atan2(v.forward.x, v.forward.z);
        if (surfId === 'mud' || surfId === 'dirt' || surfId === 'grass') {
          const op = surfId === 'mud' ? 0.56 : surfId === 'dirt' ? 0.34 : 0.20;
          const halfTrack = TRACK_HALF_W + (v.isMonster ? 0.36 : 0);
          const rutW = v.isMonster ? 0.58 : 0.38;
          for (const side of [-1, 1]) {
            consist.localToWorld(0, side * halfTrack, 0, -1.46, wp);
            const gy = consist.groundHeightAt(wp.x, wp.z, false, v.position.y);
            stampTrack(wp.x, gy, wp.z, yaw, rutW, 0.85, 16.0, op, 0);
          }
        }
      }
    }

    let drawnTk = 0;
    for (let i = 0; i < MAX_TRACKS; i++) {
      const tk = trackPool[i];
      if (!tk.alive) continue;
      tk.age += dt;
      if (tk.age >= tk.life) { tk.alive = false; continue; }
      const uAge = tk.age / tk.life;
      const spread = tk.kind > 0.5 ? (1.0 + uAge * 1.45) : 1.0;
      const fade = Math.pow(1 - uAge, tk.kind > 0.5 ? 1.3 : 1.7);
      const o = drawnTk * 4;
      tkPosData[o]     = tk.x - (frame.originX || 0);
      tkPosData[o + 1] = tk.y;
      tkPosData[o + 2] = tk.z - frame.originZ;
      tkPosData[o + 3] = tk.yaw;
      tkMetaData[o]     = tk.w * spread;
      tkMetaData[o + 1] = tk.l * (tk.kind > 0.5 ? (1 + uAge * 0.5) : 1);
      tkMetaData[o + 2] = tk.opacity * fade;
      tkMetaData[o + 3] = tk.kind;
      drawnTk++;
    }
    trackGeo.instanceCount = drawnTk;
    trackMesh.visible = drawnTk > 0;
    if (drawnTk > 0) {
      aTkPos.needsUpdate = true;
      aTkMeta.needsUpdate = true;
    }

    drawnCount = drawn;
    geometry.instanceCount = drawn;
    mesh.visible = drawn > 0;
    if (drawn > 0) {
      aPos.needsUpdate = true;
      aCol.needsUpdate = true;
      aMeta.needsUpdate = true;
    }
  }

  return {
    update,
    clear,
    mesh,
    get count() { return drawnCount; },
  };
}
