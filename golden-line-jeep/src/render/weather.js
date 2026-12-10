// Photorealistic Physical Valley Rain & Storm System:
// 1) Two-tier frustum-biased GPU rain volume (1 single draw call, 5,200 instanced drops):
//    - Tier 0 (3,800 near/mid drops): Gunn-Kinzer size-coupled terminal velocity & wind susceptibility,
//      coherent spatial gust waves (drops lean together in sweeping sheets, zero chaotic X-crossing),
//      exact camera-relative shutter-exposure motion blur (v_drop - v_cam), integrated wind phase
//      (zero lateral swimming during ramps), lens defocus bokeh for close drops, capillary-wave
//      internal shimmer, Mie sun/moon backlight forward-scatter, and headlight/LED cone illumination.
//    - Tier 1 (1,400 distant rain shafts): soft misty atmospheric curtains sweeping across valley hills.
//    - Exact curved-tunnel GPU exclusion so rain stops cleanly at stone portal arches.
// 2) 240-slot single-draw-call 3D ground splashes: expanding concentric water ripple + tiny leaping
//    crown-splash droplet pop, snapped to rendered road/bridge/terrain/lake height.
// 3) Storm atmosphere & lighting mood: drives overcast clouds, valley mist, and wet asphalt puddles.
import * as THREE from 'three/webgpu';
import {
  vec2, vec3, vec4, float, attribute, positionGeometry, cameraPosition, cameraViewMatrix, cameraProjectionMatrix,
  varying, uniform, sin, cos, exp, fract, dot, cross, length, normalize, abs, max, min, clamp, mix, smoothstep, pow, select,
} from 'three/tsl';
import { clamp as clampNum, lerp } from '../core/math.js';
import { mulberry32 } from '../core/rng.js';

const NEAR_COUNT = 3800;
const FAR_COUNT = 1400;
const DROP_COUNT = NEAR_COUNT + FAR_COUNT;

const NEAR_W = 28.0, NEAR_H = 18.0, NEAR_D = 28.0;
const FAR_W  = 56.0, FAR_H  = 28.0, FAR_D  = 56.0;

const SPLASH_COUNT = 240;

const MODES = ['auto', 'rain', 'storm', 'clear'];
const MODE_LABELS = {
  auto: 'Weather · Auto Cycle',
  rain: 'Weather · Rain Shower',
  storm: 'Weather · Heavy Storm',
  clear: 'Weather · Clear Sky',
};

export function createWeather({ scene, LAYER, renderer, atmosphere, world, consist, progression, onThunder }) {
  let mode = 'auto';
  let rain = 0;
  let wetness = 0;
  let autoClock = 0;
  // Storm sheet-lightning & delayed thunder state
  let lightningTimer = 7.5;
  let lightningFlash = 0;
  let thunderDelay = -1;

  // Integrated motion phases (prevents sideways teleport/swimming when rain intensity or wind changes)
  let windDispX = 0;
  let windDispZ = 0;
  let fallClock = 0;
  let prevCamX = 0, prevCamY = 0, prevCamZ = 0, prevOriginZ = 0;
  let hasPrevCam = false;
  let camVelX = 0, camVelY = 0, camVelZ = 0;

  // =========================================================================
  // 1. TWO-TIER FRUSTUM-BIASED PHYSICAL GPU RAIN (1 draw call)
  // =========================================================================
  const rand = mulberry32(7331);
  // rDrop: (seedX 0..1, seedY 0..1, seedZ 0..1, diameter01 0..1)
  // rRand: (microWobbleX -1..1, microWobbleZ -1..1, phase01 0..1, tier 0=near/mid 1=far curtain)
  const dropData = new Float32Array(DROP_COUNT * 4);
  const randData = new Float32Array(DROP_COUNT * 4);
  // Interleave near & far drops uniformly so scaling instanceCount smoothly scales both tiers!
  const farRatio = FAR_COUNT / DROP_COUNT;
  let farAcc = 0;
  for (let i = 0; i < DROP_COUNT; i++) {
    farAcc += farRatio;
    const isFar = farAcc >= 1.0 ? (farAcc -= 1.0, 1.0) : 0.0;
    // Skew droplet size distribution naturally: more fine/medium drops, fewer large heavy storm drops
    const uSize = Math.pow(rand(), 1.35);
    dropData[i * 4]     = rand();
    dropData[i * 4 + 1] = rand();
    dropData[i * 4 + 2] = rand();
    dropData[i * 4 + 3] = uSize;
    randData[i * 4]     = (rand() - 0.5) * 2.0;
    randData[i * 4 + 1] = (rand() - 0.5) * 2.0;
    randData[i * 4 + 2] = rand();
    randData[i * 4 + 3] = isFar;
  }

  const rainGeo = new THREE.InstancedBufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, 0, 0,
     1, 0, 0,
     1, 1, 0,
    -1, 1, 0,
  ]), 3));
  rainGeo.setIndex([0, 1, 2, 0, 2, 3]);
  rainGeo.setAttribute('rDrop', new THREE.InstancedBufferAttribute(dropData, 4));
  rainGeo.setAttribute('rRand', new THREE.InstancedBufferAttribute(randData, 4));
  rainGeo.instanceCount = DROP_COUNT;

  const uVolNearCenter = uniform(new THREE.Vector3());
  const uVolFarCenter  = uniform(new THREE.Vector3());
  const uOriginX       = uniform(0);
  const uOriginZ       = uniform(0);
  const uTime          = uniform(0);
  const uFallClock     = uniform(0);
  const uRain          = uniform(0);
  const uPixel         = uniform(0.001);
  const uNearClear     = uniform(2.1);
  const uWindDisp      = uniform(new THREE.Vector2(0, 0));
  const uWindVel       = uniform(new THREE.Vector2(1.8, 0.5));
  const uCamVel        = uniform(new THREE.Vector3(0, 0, 0));
  const uGroundY       = uniform(-1000);
  const uHeadPos       = uniform(new THREE.Vector3());
  const uHeadDir       = uniform(new THREE.Vector3(0, 0, 1));
  const uHeadGlow      = uniform(0);
  const uSkyCol        = uniform(new THREE.Color(0.76, 0.81, 0.88));
  const uSunDir        = uniform(new THREE.Vector3(0.4, 0.5, 0.7));
  const uSunCol        = uniform(new THREE.Color(1.0, 0.92, 0.80));
  const uSunScatter    = uniform(0.35);
  // Active tunnel-bore exclusion bounds (render coordinates) so rain NEVER falls through the tunnel roof!
  const uTunIn     = uniform(1e7);
  const uTunOut    = uniform(1e7 + 1);
  const uTunX      = uniform(0);
  const uTunRefZ   = uniform(0);
  const uTunSlopeX = uniform(0);
  const uTunRoofY  = uniform(-1000);

  const rDrop = attribute('rDrop', 'vec4');
  const rRand = attribute('rRand', 'vec4');
  const diam  = rDrop.w;               // physical droplet size 0..1 (0.6 mm drizzle .. 3.5 mm storm drop)
  const phase = rRand.z;
  const isFar = rRand.w;               // 0 = crisp near/mid volume, 1 = distant atmospheric rain shaft

  // Gunn-Kinzer physical coupling: larger drops fall faster (6.2..13.6 m/s) & resist lateral wind more;
  // smaller drizzle drops fall slower & drift further with crosswinds!
  const dropFallSpeed = float(6.2).add(pow(diam, 0.72).mul(7.4));
  const windSuscept   = float(1.32).sub(diam.mul(0.54));

  // Select volume bounds & frustum-biased center per tier (packs ~2.4× more drops inside the camera FOV!)
  const volW = mix(float(NEAR_W), float(FAR_W), isFar);
  const volH = mix(float(NEAR_H), float(FAR_H), isFar);
  const volD = mix(float(NEAR_D), float(FAR_D), isFar);
  const vCen = mix(uVolNearCenter, uVolFarCenter, isFar);

  // World-space wrapped position using integrated wind displacement (zero swimming when wind/rain changes!)
  const seedX = rDrop.x.mul(volW);
  const seedY = rDrop.y.mul(volH);
  const seedZ = rDrop.z.mul(volD);
  const wx = vCen.x.add(fract(seedX.sub(uOriginX).add(uWindDisp.x.mul(windSuscept)).sub(vCen.x).div(volW)).sub(0.5).mul(volW));
  const wy = vCen.y.add(fract(seedY.sub(uFallClock.mul(dropFallSpeed)).sub(vCen.y).div(volH)).sub(0.5).mul(volH)).add(mix(float(2.2), float(5.5), isFar));
  const wz = vCen.z.add(fract(seedZ.sub(uOriginZ).add(uWindDisp.y.mul(windSuscept)).sub(vCen.z).div(volD)).sub(0.5).mul(volD));
  const dropBase = vec3(wx, wy, wz);

  // Per-drop tunnel-bore exclusion: hard-clip any drop inside [uTunIn..uTunOut] beneath the hill roof!
  const tunCenterX   = uTunX.add(wz.sub(uTunRefZ).mul(uTunSlopeX));
  const inTunZ       = smoothstep(uTunIn.sub(0.75), uTunIn.sub(0.05), wz)
    .mul(smoothstep(uTunOut.add(0.75), uTunOut.add(0.05), wz));
  const inTunX       = smoothstep(10.5, 6.0, abs(wx.sub(tunCenterX)));
  const belowTunRoof = smoothstep(uTunRoofY.add(1.2), uTunRoofY.sub(1.2), wy);
  const outsideTunnel = float(1.0).sub(inTunZ.mul(inTunX).mul(belowTunRoof));

  // Coherent travelling atmospheric gust field: neighboring drops surge and lean TOGETHER in real wind sheets
  // (only tiny ±0.35 m/s aerodynamic wake flutter per drop — eliminates artificial X-crossing confetti!)
  const wPos = vec2(wx.add(uOriginX), wz.add(uOriginZ));
  const gust1 = sin(wPos.x.mul(0.095).add(wPos.y.mul(0.068)).sub(uTime.mul(1.35)));
  const gust2 = cos(wPos.x.mul(0.052).sub(wPos.y.mul(0.115)).add(uTime.mul(0.88)));
  const gustWave = gust1.mul(0.62).add(gust2.mul(0.38));
  const gustDensity = smoothstep(-0.78, 0.72, gustWave).mul(0.46).add(0.54);

  // Local coherent gust velocity + tiny micro-flutter
  const gustVelX = gustWave.mul(0.85).mul(uRain).add(rRand.x.mul(0.32));
  const gustVelZ = gust2.mul(0.65).mul(uRain).add(rRand.y.mul(0.32));

  // True 3D drop velocity minus camera velocity -> streak is strictly tangent to screen-space trajectory!
  const dropWorldVel = vec3(
    uWindVel.x.mul(windSuscept).add(gustVelX),
    dropFallSpeed.negate(),
    uWindVel.y.mul(windSuscept).add(gustVelZ),
  );
  const relVel = dropWorldVel.sub(uCamVel.mul(0.72));
  const relSpeed = max(length(relVel), 1.0);
  const streakDir = relVel.div(relSpeed);

  const toDrop = dropBase.sub(cameraPosition);
  const dist = max(length(toDrop), 0.1);
  const flatDist = length(toDrop.xz);
  const viewDir = toDrop.div(dist);

  // Billboard perpendicular to both view ray and true 3D relative streak vector
  const sideRaw = cross(viewDir, streakDir);
  const sideLen = length(sideRaw);
  const side = sideRaw.div(max(sideLen, 1e-4));
  // Foreshortening: when a drop moves straight along the view ray (driving fast into rain), it shortens naturally
  const foreshorten = clamp(sideLen, 0.22, 1.0);

  // Physical camera shutter exposure (~1/48 s .. 1/35 s) -> streak length = |v_rel| * shutter
  const shutter = mix(float(0.020), float(0.028), uRain);
  const nearStreakLen = clamp(relSpeed.mul(shutter).mul(float(0.78).add(diam.mul(0.52))), 0.15, 0.76);
  const farStreakLen  = clamp(relSpeed.mul(shutter).mul(1.85), 0.45, 1.65);
  const streakLen = mix(nearStreakLen, farStreakLen, isFar).mul(foreshorten);

  // Subtle lens-defocus bokeh for very close foreground drops (< 4.5 m), razor-thin silver threads at mid range,
  // and soft wide misty shafts for distant Tier 1 rain curtains!
  const bokeh = smoothstep(4.6, 1.7, dist).mul(float(1.0).sub(isFar));
  const nearHalfW = max(float(0.0032), dist.mul(uPixel).mul(float(0.68).add(diam.mul(0.52)).add(bokeh.mul(0.75))));
  const farHalfW  = max(float(0.018), dist.mul(uPixel).mul(float(1.45).add(diam.mul(0.85))));
  const halfW = mix(nearHalfW, farHalfW, isFar);

  const corner = positionGeometry.xy;
  // Offset streak upward from dropBase along -streakDir so the bright drop head sits at the bottom (vy=0)
  const worldPos = dropBase
    .add(side.mul(corner.x.mul(halfW)))
    .sub(streakDir.mul(corner.y.mul(streakLen)));

  // Tier-specific radial distance envelopes (seamless handoff from crisp Tier 0 into misty Tier 1!)
  // Hardware depth testing occludes rain accurately against hills, roads, lakes, and bridges at any elevation.
  const nearEnv = smoothstep(uNearClear, uNearClear.add(1.8), flatDist)
    .mul(smoothstep(23.0, 11.5, dist))
    .mul(float(1.0).sub(bokeh.mul(0.45)));
  const farEnv = smoothstep(12.5, 22.0, dist)
    .mul(smoothstep(54.0, 28.0, dist))
    .mul(0.42);
  const tierEnv = mix(nearEnv, farEnv, isFar);

  // Natural optical brightness: larger drops refract brighter specular glints; smaller drizzle stays gossamer
  const optTone = float(0.42).add(pow(max(diam, 1e-4), 1.25).mul(0.58));
  const dropVis = tierEnv.mul(gustDensity).mul(optTone).mul(outsideTunnel);

  // Mie forward-scattering from sun/moon backlight: raindrops catch a crisp silver-gold rim toward the light!
  const cosSun = max(dot(viewDir, uSunDir), 1e-4);
  const sunForward = pow(cosSun, 3.5).mul(uSunScatter).mul(float(0.45).add(diam.mul(0.55)));

  // Real Jeep headlight & high-beam / roof-LED volumetric cone illumination
  const hd = dropBase.sub(uHeadPos);
  const hAhead = dot(hd, uHeadDir);
  const hPerp = length(hd.sub(uHeadDir.mul(hAhead)));
  const headFarFade = smoothstep(20.0, 5.0, hAhead);
  const inCone = smoothstep(1.18, 0.16, hPerp.div(max(hAhead, 0.0).mul(0.45).add(0.90)))
    .mul(smoothstep(0.5, 2.4, hAhead))
    .mul(headFarFade)
    .mul(exp(max(hAhead, 0.0).mul(-0.062)));
  const headGlint = float(0.32).add(pow(max(diam, 1e-4), 1.35).mul(0.68));
  const headLit = inCone.mul(uHeadGlow).mul(headGlint).mul(tierEnv).mul(gustDensity).mul(outsideTunnel);

  const vRainUv   = varying(corner, 'vRainUv');
  // vRainMeta: (dropVis, headLit, phase, packed: isFar + bokeh * 0.5)
  const vRainMeta = varying(vec4(dropVis, headLit, phase, isFar.add(bokeh.mul(0.5))), 'vRainMeta');
  const vSunRim   = varying(sunForward, 'vSunRim');

  // Fragment shading: physically modeled translucent refractive droplet streak!
  const ux = vRainUv.x;
  const vy = vRainUv.y;
  const softFactor = mix(float(4.2), float(2.1), clamp(vRainMeta.w, 0.0, 1.0));
  const hSoft = exp(ux.mul(ux).mul(softFactor.negate()));

  // Asymmetric teardrop profile: rounded leading drop head near vy=0.10, tapering gossamer tail to vy=1.0
  const headEdge = smoothstep(0.0, 0.11, vy);
  const tailFade = pow(clamp(float(1.0).sub(vy), 1e-4, 1.0), 1.35);
  const dh = vy.sub(0.11).div(0.10);
  const dropHead = exp(dh.mul(dh).negate()).mul(0.52).add(0.76);

  // Real capillary-oscillation sparkle: oblate/prolate tumbling causes 1-2 delicate specular beats along the streak!
  const capOsc = sin(vy.mul(13.5).sub(uTime.mul(22.0)).add(vRainMeta.z.mul(62.8))).mul(0.18).add(0.88);
  const capSparkle = mix(capOsc, float(1.0), smoothstep(0.4, 0.9, vRainMeta.w));

  const profile = hSoft.mul(headEdge).mul(tailFade).mul(dropHead).mul(capSparkle);
  const ambientAlpha = profile.mul(vRainMeta.x).mul(mix(float(0.32), float(0.56), uRain));
  const headAlpha    = profile.mul(vRainMeta.y).mul(0.46);
  const alpha = clamp(ambientAlpha.add(headAlpha), 0.0, 0.66);

  // Subtle translucent sky + Mie sun backlight + warm Jeep headlight sparkle (capped cleanly below HDR bloom!)
  const baseCol = uSkyCol.add(uSunCol.mul(vSunRim.mul(0.55)));
  const headCol = vec3(1.05, 0.96, 0.80).mul(vRainMeta.y.mul(0.88));
  const rainRgb = min(baseCol.add(headCol), vec3(1.24));

  const rainMat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  rainMat.fog = false;
  rainMat.vertexNode = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(worldPos, 1)));
  rainMat.colorNode = vec4(rainRgb, alpha);

  const rainMesh = new THREE.Mesh(rainGeo, rainMat);
  rainMesh.name = 'weather-rain';
  rainMesh.frustumCulled = false;
  rainMesh.castShadow = false;
  rainMesh.receiveShadow = false;
  rainMesh.visible = false;
  rainMesh.layers.set(LAYER.NO_REFLECT);
  rainMesh.renderOrder = 4;
  scene.add(rainMesh);

  // =========================================================================
  // 2. 3D GROUND SPLASHES: EXPANDING RIPPLE RING + LEAPING CROWN POP (1 draw call)
  // =========================================================================
  // Geometry packs TWO quads per splash instance:
  //   Quad 0 (y = 0): flat horizontal water ripple ring on road/terrain/lake
  //   Quad 1 (y = 1): tiny vertical crown splash droplets leaping 0..9 cm off the impact point
  const splashGeo = new THREE.InstancedBufferGeometry();
  splashGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    // Horizontal ripple quad (y = 0)
    -1, 0, -1,
     1, 0, -1,
     1, 0,  1,
    -1, 0,  1,
    // Vertical crown-pop quad (y = 1 marks crown; x = -1..1 width, z = 0..1 height)
    -1, 1, 0,
     1, 1, 0,
     1, 1, 1,
    -1, 1, 1,
  ]), 3));
  splashGeo.setIndex([
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7,
  ]);

  const spPosData  = new Float32Array(SPLASH_COUNT * 4); // x, y, z, radius
  const spMetaData = new Float32Array(SPLASH_COUNT * 4); // age01, alpha, seed, 0
  const aSpPos  = new THREE.InstancedBufferAttribute(spPosData, 4);
  const aSpMeta = new THREE.InstancedBufferAttribute(spMetaData, 4);
  aSpPos.setUsage(THREE.DynamicDrawUsage);
  aSpMeta.setUsage(THREE.DynamicDrawUsage);
  splashGeo.setAttribute('sPos', aSpPos);
  splashGeo.setAttribute('sMeta', aSpMeta);
  splashGeo.instanceCount = 1;

  const iSpPos  = attribute('sPos', 'vec4');
  const iSpMeta = attribute('sMeta', 'vec4');
  const spGeom  = positionGeometry;
  const isCrown = spGeom.y; // 0 = ground ripple, 1 = vertical leaping crown

  // Billboard the vertical crown horizontally toward the camera!
  const toSp = iSpPos.xyz.sub(cameraPosition);
  const spRightRaw = vec3(toSp.z.negate(), float(0), toSp.x);
  const spRight = spRightRaw.div(max(length(spRightRaw), 1e-4));

  // Parabolic leap trajectory for the crown splash (peaks around age 0.25, settles by 0.65)
  const spAgeVert = iSpMeta.x;
  const crownRise = clamp(spAgeVert.mul(1.75), 0.0, 1.0);
  const crownH = float(0.085).mul(crownRise).mul(float(1.0).sub(crownRise.mul(0.55))).mul(iSpPos.w.div(0.14));
  const crownW = iSpPos.w.mul(float(0.32).add(crownRise.mul(0.45)));

  const ringPos  = iSpPos.xyz.add(vec3(spGeom.x.mul(iSpPos.w), float(0.024), spGeom.z.mul(iSpPos.w)));
  const crownPos = iSpPos.xyz
    .add(spRight.mul(spGeom.x.mul(crownW)))
    .add(vec3(float(0), float(0.015).add(spGeom.z.mul(crownH)), float(0)));
  const spWorld = mix(ringPos, crownPos, isCrown);

  const vSpUv   = varying(vec3(spGeom.x, spGeom.z, isCrown), 'vSpUv');
  const vSpMeta = varying(iSpMeta, 'vSpMeta');

  // Fragment: ground ripple ring vs tiny beaded crown splash droplets
  const spAge = vSpMeta.x;
  const spR   = length(vSpUv.xy);
  const ringR = spAge.mul(0.88).add(0.07);
  const dr1 = spR.sub(ringR).div(0.11);
  const dr2 = spR.sub(ringR.mul(0.58)).div(0.09);
  const ring  = exp(dr1.mul(dr1).negate()).mul(smoothstep(1.0, 0.68, spR));
  const ring2 = exp(dr2.mul(dr2).negate()).mul(smoothstep(0.6, 0.15, spAge)).mul(0.45);
  const core  = exp(spR.mul(spR).mul(-30.0)).mul(smoothstep(0.34, 0.0, spAge));
  const flatAlpha = ring.mul(0.58).add(ring2).add(core.mul(0.65));

  // Crown shape: tiny arcing spray of 3 micro-droplets fading cleanly as they fall back
  const cx = vSpUv.x;
  const cy = vSpUv.y;
  const arcY = float(1.0).sub(cx.mul(cx).mul(0.65));
  const dc = cy.sub(arcY.mul(0.75)).div(0.24);
  const crownBead = exp(dc.mul(dc).negate())
    .mul(smoothstep(1.0, 0.25, abs(cx)))
    .mul(sin(cx.mul(8.5).add(vSpMeta.z.mul(19.0))).mul(0.38).add(0.62))
    .mul(smoothstep(0.65, 0.06, spAge))
    .mul(smoothstep(0.0, 0.08, cy));

  const spAlpha = clamp(select(vSpUv.z.greaterThan(0.5), crownBead.mul(0.72), flatAlpha).mul(vSpMeta.y), 0.0, 0.50);

  const splashMat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  splashMat.vertexNode = cameraProjectionMatrix.mul(cameraViewMatrix.mul(vec4(spWorld, 1)));
  splashMat.colorNode = vec4(min(uSkyCol.mul(1.12).add(vec3(0.12, 0.14, 0.18)), vec3(1.22)), spAlpha);

  const splashMesh = new THREE.Mesh(splashGeo, splashMat);
  splashMesh.name = 'weather-splashes';
  splashMesh.frustumCulled = false;
  splashMesh.castShadow = false;
  splashMesh.receiveShadow = false;
  splashMesh.visible = false;
  splashMesh.layers.set(LAYER.NO_REFLECT);
  splashMesh.renderOrder = 3;
  scene.add(splashMesh);

  const splashes = Array.from({ length: SPLASH_COUNT }, (_, i) => ({
    x: 0, y: 0, z: 0,
    age: (i / SPLASH_COUNT) * 0.28,
    life: 0.20 + (i % 7) * 0.020,
    size: 0.11 + (i % 5) * 0.024,
    alive: false,
  }));

  const stormTint       = new THREE.Color(0x5d6876);
  const stormFog        = new THREE.Color(0x6d7785);
  const stormCloudLit   = new THREE.Color(0x6e7884);
  const stormCloudShade = new THREE.Color(0x3a424d);
  const bufSize = new THREE.Vector2();
  const wp      = new THREE.Vector3();
  const camFwd  = new THREE.Vector3();

  function targetRainForMode() {
    if (mode === 'clear') return 0;
    if (mode === 'rain') return 0.58;
    if (mode === 'storm') return 1.0;
    // Auto cycle: clear opening for first ~85s, then natural periodic valley showers
    const phase = (autoClock % 180) / 180;
    if (phase < 0.52) return 0;
    if (phase < 0.64) return ((phase - 0.52) / 0.12) * 0.68;
    if (phase < 0.80) return 0.68 + Math.sin(((phase - 0.64) / 0.16) * Math.PI) * 0.26;
    if (phase < 0.92) return ((0.92 - phase) / 0.12) * 0.68;
    return 0;
  }

  function cycle() {
    const idx = MODES.indexOf(mode);
    mode = MODES[(idx + 1) % MODES.length];
    return { mode, label: MODE_LABELS[mode] };
  }

  function setMode(next) {
    if (MODES.includes(next)) mode = next;
    return mode;
  }

  function respawnSplash(sp, cx, cz, refY, fwdX, fwdZ) {
    // Bias splashes across the visible road, lake & terrain ahead and around the Jeep (2.5 m .. 24 m)
    const ang = (Math.random() - 0.5) * Math.PI * 1.45;
    const dist = 2.5 + Math.pow(Math.random(), 0.72) * 21.5;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = (fwdX * ca - fwdZ * sa) * dist;
    const dz = (fwdX * sa + fwdZ * ca) * dist;
    const x = cx + dx;
    const z = cz + dz;
    // Never spawn raindrop splashes inside a covered tunnel bore!
    if (world?.terrain) {
      const roadX = world.track.X(z);
      if (Math.abs(x - roadX) < 6.0 && (world.terrain.lineStateAt(z).tunnel
        || world.terrain.lineStateAt(z - 0.8).tunnel
        || world.terrain.lineStateAt(z + 0.8).tunnel)) {
        sp.alive = false;
        return;
      }
    }
    // Snap strictly to the rendered terrain/road/bridge/water surface so splashes never float or bury!
    let y = refY;
    if (consist?.groundHeightAt) {
      y = consist.groundHeightAt(x, z, false, refY);
    } else if (world?.terrain) {
      const roadX = world.track.X(z);
      const onRoad = Math.abs(x - roadX) < 2.55;
      const th = world.terrain.height(x, z, true);
      y = onRoad ? Math.max(th, world.track.Y(z) + 0.01) : th;
    }
    if (world?.terrain) {
      const wl = world.terrain.waterLevelAt(x, z, y);
      if (wl !== null && wl > y) y = wl;
    }
    sp.x = x;
    sp.y = y;
    sp.z = z;
    sp.age = 0;
    sp.life = 0.19 + Math.random() * 0.15;
    sp.size = 0.10 + Math.random() * 0.11;
    sp.alive = true;
  }

  function update(frame, atmos, lighting) {
    const dt = frame.dt || 0;
    autoClock += dt;

    const target = targetRainForMode();
    const rate = mode === 'auto' ? 0.35 : 1.85;
    rain += (target - rain) * (1 - Math.exp(-dt * rate));
    if (Math.abs(rain - target) < 0.002) rain = target;

    // Roads/terrain soak quickly in rain and dry gradually after it clears
    const wetTarget = rain > 0.04 ? clampNum(rain * 1.18, 0, 1) : 0;
    const wetRate = wetTarget > wetness ? 0.55 : 0.10;
    wetness += (wetTarget - wetness) * (1 - Math.exp(-dt * wetRate));
    if (Math.abs(wetness - wetTarget) < 0.002) wetness = wetTarget;

    // Keep rain visible outside tunnel portals while per-drop GPU tunnel clipping keeps the bore 100% dry!
    const deepTunnel = clampNum(((frame.tunnelFactor ?? 0) - 0.65) / 0.35, 0, 1);
    const visRain = rain * (1 - deepTunnel);

    // Storm sheet lightning & delayed rolling thunder during heavy rainstorms!
    if (rain > 0.70 && dt > 0) {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningFlash = 1.0;
        thunderDelay = 0.85 + Math.random() * 1.35;
        lightningTimer = 9.0 + Math.random() * 14.0;
      }
    }
    if (lightningFlash > 0) {
      lightningFlash = Math.max(0, lightningFlash - dt * 5.2);
    }
    if (thunderDelay >= 0) {
      thunderDelay -= dt;
      if (thunderDelay <= 0) {
        thunderDelay = -1;
        onThunder?.();
      }
    }

    // Push live rain, wetness, morning lake fog & storm lightning into shared atmosphere uniforms!
    const u = atmos?.uniforms ?? atmosphere?.uniforms;
    if (u) {
      u.rain.value = visRain;
      u.wetness.value = wetness;
      // Soft morning valley mist around sunrise (05:30..08:15) that burns off naturally by mid-morning
      const hour = ((frame.hour ?? 18) % 24 + 24) % 24;
      const morningMist = hour >= 5.0 && hour <= 9.2
        ? Math.sin(clampNum((hour - 5.0) / 4.2, 0, 1) * Math.PI) * 0.65
        : 0;
      if (morningMist > 0.01) {
        u.valleyDensity.value *= 1 + morningMist * 1.35;
      }
      if (rain > 0.005 || wetness > 0.005) {
        const overcast = clampNum(rain * 0.85, 0, 0.85);
        u.cloudAmount.value = Math.min(0.98, u.cloudAmount.value + rain * 0.52);
        u.cloudLit.value.lerp(stormCloudLit, overcast * 0.72);
        u.cloudShade.value.lerp(stormCloudShade, overcast * 0.65);
        u.zenith.value.lerp(stormTint, overcast * 0.52);
        u.mid.value.lerp(stormTint, overcast * 0.55);
        u.horizonSun.value.lerp(stormFog, overcast * 0.62);
        u.horizonAway.value.lerp(stormFog, overcast * 0.55);
        u.fogSun.value.lerp(stormFog, overcast * 0.65);
        u.fogAway.value.lerp(stormFog, overcast * 0.58);
        u.valleyDensity.value *= 1 + rain * 1.65 + wetness * 0.35;
        u.fogDensity.value *= 1 + rain * 2.1;
        u.sunIntensity.value *= 1 - rain * 0.66;
        u.sunVisible.value *= 1 - rain * 0.72;
        u.glowStrength.value *= 1 - rain * 0.75;
        u.groundFill.value *= 1 - rain * 0.24;
      }
      if (lightningFlash > 0.01) {
        const pulse = lightningFlash * (0.65 + 0.35 * Math.sin(lightningFlash * 24));
        u.cloudLit.value.offsetHSL(0, -0.05, pulse * 0.42);
        u.zenith.value.offsetHSL(0, -0.04, pulse * 0.22);
        u.mid.value.offsetHSL(0, -0.04, pulse * 0.24);
      }
    }
    if (lighting && rain > 0.005) {
      lighting.sun.intensity *= 1 - rain * 0.74;
      lighting.sun.color.lerp(stormFog, rain * 0.45);
      lighting.hemi.color.lerp(stormFog, rain * 0.45);
      if (lightningFlash > 0.01) {
        lighting.hemi.intensity += lightningFlash * 1.15;
      }
    }

    const cam = frame.camera;
    const originX = frame.originX || 0;
    const originZ = frame.originZ || 0;
    const camWorldX = cam.position.x + originX;
    const camWorldY = cam.position.y;
    const camWorldZ = cam.position.z + originZ;

    // Smooth camera world velocity (zeroed on camera cuts / large jumps so streaks never glitch!)
    if (hasPrevCam && dt > 1e-4) {
      const dx = camWorldX - prevCamX;
      const dy = camWorldY - prevCamY;
      const dz = camWorldZ - prevCamZ;
      const stepDist = Math.hypot(dx, dy, dz);
      if (stepDist > 8.0) {
        camVelX = 0; camVelY = 0; camVelZ = 0;
      } else {
        const blend = 1 - Math.exp(-dt * 14);
        camVelX = lerp(camVelX, clampNum(dx / dt, -38, 38), blend);
        camVelY = lerp(camVelY, clampNum(dy / dt, -18, 18), blend);
        camVelZ = lerp(camVelZ, clampNum(dz / dt, -38, 38), blend);
      }
    }
    prevCamX = camWorldX; prevCamY = camWorldY; prevCamZ = camWorldZ; prevOriginZ = originZ;
    hasPrevCam = true;

    if (visRain < 0.03) {
      rainMesh.visible = false;
      splashMesh.visible = false;
      return;
    }

    // ---- Update Physical GPU Rain ----
    const v = consist?.vehicles?.[0];
    const fwdX = v?.forward?.x ?? 0;
    const fwdZ = v?.forward?.z ?? 1;

    // Slowly evolving macro valley wind gusts (changes direction & strength smoothly over 10-25 s)
    const t = frame.time || 0;
    const windGust = 1.0 + 0.35 * Math.sin(t * 0.27) + 0.20 * Math.cos(t * 0.61);
    const windX = (0.95 + visRain * 2.15) * windGust;
    const windZ = (0.35 + visRain * 0.85) * (1.0 + 0.28 * Math.cos(t * 0.33));

    // Integrate physical displacement continuously (eliminates sideways swimming during rain transitions!)
    windDispX += windX * dt;
    windDispZ += windZ * dt;
    fallClock += dt;

    // Bias both rain volume centers forward along camera look direction to pack drops into the active FOV!
    cam.getWorldDirection(camFwd);
    uVolNearCenter.value.set(
      cam.position.x + camFwd.x * (NEAR_D * 0.36),
      cam.position.y + camFwd.y * 2.5,
      cam.position.z + camFwd.z * (NEAR_D * 0.36),
    );
    uVolFarCenter.value.set(
      cam.position.x + camFwd.x * (FAR_D * 0.44),
      cam.position.y + camFwd.y * 4.5,
      cam.position.z + camFwd.z * (FAR_D * 0.44),
    );
    uOriginX.value = originX;
    uOriginZ.value = originZ;
    uTime.value = t;
    uFallClock.value = fallClock;
    uRain.value = visRain;
    uNearClear.value = frame.interior ? 1.45 : 2.15;
    uWindDisp.value.set(windDispX, windDispZ);
    uWindVel.value.set(windX, windZ);
    uCamVel.value.set(camVelX, camVelY, camVelZ);
    uGroundY.value = v?.position?.y ?? (cam.position.y - 3.5);

    // Update nearest tunnel exclusion bounds so rain stops cleanly right at the stone portal arch!
    if (world?.layout && world?.terrain && world?.track) {
      const refWorldZ = camWorldZ;
      let nearSpan = null;
      let bestGap = 1e9;
      for (const seg of world.layout.inRange(refWorldZ - 120, refWorldZ + 120)) {
        if (seg.type !== 'tunnel') continue;
        const [a, b] = world.terrain.tunnelSpan(seg);
        const gap = refWorldZ < a ? a - refWorldZ : refWorldZ > b ? refWorldZ - b : 0;
        if (gap < bestGap) { bestGap = gap; nearSpan = [a, b]; }
      }
      if (nearSpan && bestGap < 70) {
        const [a, b] = nearSpan;
        const clampedZ = clampNum(refWorldZ, a, b);
        uTunIn.value = a - originZ;
        uTunOut.value = b - originZ;
        uTunX.value = world.track.X(clampedZ) - originX;
        uTunRefZ.value = clampedZ - originZ;
        uTunSlopeX.value = world.track.slopeX(clampedZ);
        uTunRoofY.value = world.track.Y(clampedZ) + 11.5;
      } else {
        uTunIn.value = 1e7;
        uTunOut.value = 1e7 + 1;
        uTunRoofY.value = -1000;
      }
    }

    if (renderer) {
      renderer.getDrawingBufferSize(bufSize);
      uPixel.value = (2 * Math.tan(((cam.fov || 40) * Math.PI) / 360)) / Math.max(1, bufSize.y);
    }

    // Sky-lit raindrop tint + Sun/Moon forward-scatter backlight
    const skyLit = clampNum(frame.params?.groundFill ?? 0.5, 0, 1);
    const bright = lerp(0.40, 1.04, Math.pow(skyLit, 0.58));
    uSkyCol.value.setRGB(bright * 0.91, bright * 0.95, bright);
    if (u?.sunDir?.value) {
      uSunDir.value.copy(u.sunDir.value).normalize();
      uSunCol.value.copy(u.sunColor.value);
      uSunScatter.value = clampNum((u.sunVisible?.value ?? 0.5) * 0.55 + skyLit * 0.25, 0.08, 0.72);
    }

    // Headlight cone illumination through falling rain at dusk/night or when High Beam / LED is ON!
    const lamps = frame.params?.lamps ?? 0;
    const cap = progression?.capabilities;
    const highOn = !!cap?.highBeam;
    const ledOn = !!cap?.lightbarOn;
    const headStrength = Math.max(lamps * 0.85, highOn ? 1.35 : 0, ledOn ? 1.65 : 0)
      * (0.35 + 0.65 * Math.max(lamps, highOn ? 0.65 : 0));
    uHeadGlow.value = headStrength;
    if (v && consist) {
      consist.localToWorld(0, 0, 1.0 + (v.liftY || 0), 2.35, wp);
      uHeadPos.value.set(wp.x - originX, wp.y, wp.z - originZ);
      uHeadDir.value.copy(v.forward).normalize();
    }

    rainGeo.instanceCount = Math.floor(lerp(1800, DROP_COUNT, visRain));
    rainMesh.visible = true;

    // ---- Update 3D Ground & Road Raindrop Splashes (ripple + leaping crown) ----
    const activeSplashes = Math.floor(lerp(65, SPLASH_COUNT, visRain));
    const cx = v?.position?.x ?? camWorldX;
    const cy = v?.position?.y ?? (cam.position.y - 2.5);
    const cz = v?.position?.z ?? camWorldZ;
    let drawnSp = 0;
    for (let i = 0; i < activeSplashes; i++) {
      const sp = splashes[i];
      sp.age += dt;
      if (!sp.alive || sp.age >= sp.life) {
        respawnSplash(sp, cx, cz, cy, fwdX, fwdZ);
        if (!sp.alive) continue;
      }
      const uAge = sp.age / sp.life;
      const o = drawnSp * 4;
      spPosData[o]     = sp.x - originX;
      spPosData[o + 1] = sp.y;
      spPosData[o + 2] = sp.z - originZ;
      spPosData[o + 3] = sp.size;
      spMetaData[o]     = uAge;
      spMetaData[o + 1] = (1 - uAge) * (0.32 + visRain * 0.44);
      spMetaData[o + 2] = i * 0.37;
      spMetaData[o + 3] = 0;
      drawnSp++;
    }
    splashGeo.instanceCount = drawnSp;
    splashMesh.visible = drawnSp > 0 && !frame.trainInTunnel;
    if (drawnSp > 0) {
      aSpPos.needsUpdate = true;
      aSpMeta.needsUpdate = true;
    }
  }

  function description(baseText) {
    if (rain >= 0.72) return 'Heavy rain, mist in the valley';
    if (rain >= 0.25) return 'Passing rain shower';
    if (rain >= 0.05) return 'Light drizzle, damp air';
    if (wetness >= 0.25) return 'Clearing, wet roads';
    return baseText;
  }

  return {
    get rain() { return rain; },
    get wetness() { return wetness; },
    get mode() { return mode; },
    cycle,
    setMode,
    update,
    description,
    mesh: rainMesh,
    splashes: splashMesh,
  };
}
