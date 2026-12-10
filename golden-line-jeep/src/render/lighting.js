// The one sun (cascaded shadows) and the sky fill. Materials may add `userData.horizonNode`, a 0..1 factor
// that carries the baked long shadows of distant hills; it applies inside and beyond the shadow cascades.
import * as THREE from 'three/webgpu';
import { Fn, vec4 } from 'three/tsl';
import { CSMShadowNode } from 'three/addons/csm/CSMShadowNode.js';
import { LAYER } from './globals.js';

const MAX_FAR = 650;
// Keep Cascade 0 well past the third-person camera + Jeep + foreground road (~44 m) so no cascade seam ever slices across the car or road ahead.
const SPLITS = [44, 120, 290, MAX_FAR];

export function createLighting({ scene, camera, renderer, atmosphere }) {
  const sun = new THREE.DirectionalLight(0xffffff, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 3200;       // must exceed lightMargin + the depth of the widest cascade
  sun.shadow.bias = -0.000018;
  sun.shadow.normalBias = 0;
  sun.shadow.radius = 1.6;
  scene.add(sun, sun.target);
  sun.shadow.camera.layers.enable(LAYER.NO_REFLECT);

  const csm = new CSMShadowNode(sun, {
    cascades: SPLITS.length,
    maxFar: MAX_FAR,
    mode: 'custom',
    lightMargin: 750,                 // at a low sun a tree casts about ten times its height
    customSplitsCallback: (count, near, far, target) => {
      for (const split of SPLITS) target.push(Math.min(1, split / far));
    },
  });
  csm.fade = true;
  csm._init({ camera, renderer });    // pin the cascades to the one cinematic camera

  sun.shadow.shadowNode = Fn((builder) => {
    const horizon = builder.material.userData?.horizonNode;
    const cascaded = vec4(csm);
    return horizon ? cascaded.mul(vec4(horizon, horizon, horizon, 1)) : cascaded;
  })();

  for (let i = 0; i < csm.lights.length; i++) {
    const light = csm.lights[i];
    light.shadow.autoUpdate = false;
    // Keep near & mid cascades (0–62 m) at razor-sharp 2048×2048; soft far cascades (62–650 m) use 1024×1024 (-24 MB VRAM).
    if (i >= 2) light.shadow.mapSize.set(1024, 1024);
  }
  // Smooth progressive softness across cascades so transitions stay invisible.
  [1.9, 2.1, 2.3, 2.5].forEach((radius, i) => { csm.lights[i].shadow.radius = radius; });

  const hemi = new THREE.HemisphereLight(0x9db8de, 0x8c6e48, 0.9);
  scene.add(hemi);

  const offset = new THREE.Vector3();
  let shadowFrame = 0;
  let forceAllFrames = 2; // ensure full shadow warm-up on boot, cuts, and teleports
  return {
    sun,
    csm,
    hemi,
    apply(p) {
      offset.copy(atmosphere.uniforms.lightDir.value).multiplyScalar(600);
      sun.position.copy(offset);
      sun.target.position.set(0, 0, 0);
      sun.color.copy(p.sunColor);
      sun.intensity = p.sunIntensity;
      hemi.color.copy(p.hemiSky);
      hemi.groundColor.copy(p.hemiGround);
      hemi.intensity = p.hemiIntensity;
      scene.environmentIntensity = 0.55;
    },
    /**
     * Keep near & mid cascades (0–120 m) synced every frame so moving shadow matrices never lag behind
     * the depth map and create a moving seam; distant 1024×1024 cascades (120–650 m) alternate at 30 Hz.
     * Always updates all cascades immediately on camera cuts, fast-travel, or resize.
     */
    beforeRender() {
      const f = shadowFrame++;
      if (forceAllFrames > 0) {
        forceAllFrames--;
        for (const light of csm.lights) light.shadow.needsUpdate = true;
        return;
      }
      csm.lights[0].shadow.needsUpdate = true;
      csm.lights[1].shadow.needsUpdate = true;
      csm.lights[2].shadow.needsUpdate = (f & 1) === 0;
      csm.lights[3].shadow.needsUpdate = (f & 1) === 1;
    },
    forceAll() {
      forceAllFrames = 2;
    },
    cameraChanged() {
      csm.updateFrustums();
      forceAllFrames = 2;
    },
  };
}
