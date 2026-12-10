// Subtle golden dust motes floating in the Jeep cabin sunbeams when viewed from inside.
import * as THREE from 'three/webgpu';
import {
  vec3, vec4, float, attribute, positionGeometry, modelWorldMatrix, cameraViewMatrix, cameraProjectionMatrix,
  cameraPosition, varying, sin, dot, normalize, max, pow, smoothstep, saturate, length, time,
} from 'three/tsl';
import { CAMERA_COACH } from '../train/consist.js';
import { mulberry32 } from '../core/rng.js';
import { lerp, smoothstep as sstep } from '../core/math.js';

const COUNT = 420;

export function createMotes({ ctx }) {
  const { scene, LAYER, g, consist, atmosphere, renderer, camera } = ctx;
  const rand = mulberry32(99);
  const data = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i++) {
    data[i * 4] = (rand() * 2 - 1) * 0.68;
    data[i * 4 + 1] = 0.72 + rand() * 1.0;
    data[i * 4 + 2] = -1.25 + rand() * 1.85;
    data[i * 4 + 3] = rand() * 1000;
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('mote', new THREE.InstancedBufferAttribute(data, 4));
  geometry.instanceCount = COUNT;

  const colour = g(new THREE.Color(1, 0.75, 0.45));
  const pixel = g(0.001);

  const mote = attribute('mote', 'vec4');
  const seed = mote.w;
  const drift = vec3(
    sin(time.mul(0.14).add(seed)).mul(0.055),
    sin(time.mul(0.11).add(seed.mul(2.3))).mul(0.045),
    sin(time.mul(0.13).add(seed.mul(4.1))).mul(0.065),
  );
  const home = mote.xyz.add(drift);

  const worldCentre = modelWorldMatrix.mul(vec4(home, 1)).xyz;
  const viewCentre = cameraViewMatrix.mul(vec4(worldCentre, 1)).xyz;
  const depth = max(viewCentre.z.negate(), 0.05);
  const trueSize = float(0.0015).add(pow(saturate(sin(seed.mul(12.9)).mul(0.5).add(0.5)), 4).mul(0.0018));
  const size = max(trueSize, depth.mul(pixel).mul(0.85));
  const coverage = saturate(trueSize.div(size)).pow(1.7);
  const corner = positionGeometry.xy;

  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  material.fog = false;
  material.vertexNode = cameraProjectionMatrix.mul(vec4(viewCentre.add(vec3(corner.mul(size), 0)), 1));

  const sunWorld = atmosphere.uniforms.lightDir;
  const toward = max(dot(normalize(worldCentre.sub(cameraPosition)), sunWorld), 0);
  const phase = float(0.18).add(pow(toward, 3).mul(1.3));
  const wink = pow(saturate(sin(time.mul(sin(seed.mul(7.7)).mul(0.9).add(1.6)).add(seed.mul(3.7))).mul(0.5).add(0.5)), 3).mul(0.85).add(0.15);
  const near = smoothstep(0.14, 0.42, depth);
  const far = smoothstep(3.2, 1.4, depth);
  const high = smoothstep(0.85, 1.28, home.y);
  const strength = varying(high.mul(0.45).mul(phase).mul(wink).mul(coverage).mul(near).mul(far), 'vMote');
  const vCorner = varying(corner, 'vMoteCorner');
  const disc = smoothstep(1.0, 0.15, length(vCorner));
  material.colorNode = vec4(colour.mul(strength), disc);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'motes';
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 22;
  mesh.layers.set(LAYER.NO_REFLECT);
  mesh.visible = false;
  scene.add(mesh);

  const buffer = new THREE.Vector2();
  let boost = 1;
  return {
    mesh,
    set boost(v) { boost = v; },
    update(frame, params) {
      const sunUp = sstep(-0.5, 2.5, params.sunElevation);
      mesh.visible = frame.interior && sunUp > 0.01 && frame.tunnelFactor < 0.9;
      if (!mesh.visible) return;
      const v = consist.vehicles[CAMERA_COACH];
      mesh.position.set(v.position.x - (frame.originX || 0), v.position.y, v.position.z - frame.originZ);
      mesh.quaternion.copy(v.quaternion);
      colour.value.copy(params.sunColor)
        .multiplyScalar(boost * params.sunIntensity * lerp(0.18, 0.24, sstep(0.2, 0.46, params.t)) * sunUp * (1 - frame.tunnelFactor));
      renderer.getDrawingBufferSize(buffer);
      pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, buffer.y);
    },
    warmup(on) { mesh.visible = on; },
  };
}
