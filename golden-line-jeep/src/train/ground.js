// Soft ambient occlusion contact shadow beneath the Jeep on the asphalt road: grounds the chassis
// and the four chunky off-road tires cleanly onto the road surface in every lighting condition.
import * as THREE from 'three/webgpu';
import {
  vec2, vec3, vec4, float, uv, abs, mix, smoothstep, clamp, exp, length, positionWorld, cameraPosition,
} from 'three/tsl';

export function createContactShadow(ctx) {
  const { LAYER } = ctx;

  // Plane in the Jeep's local frame lying 1.6 cm above the road crown (never z-fights asphalt).
  const geometry = new THREE.PlaneGeometry(3.2, 6.2, 4, 8);
  geometry.rotateX(-Math.PI / 2);

  // UV (0..1, 0..1) mapped to local x in [-1.6, 1.6] and z in [-3.1, 3.1]
  const st = uv();
  const lx = st.x.sub(0.5).mul(3.2);
  const lz = float(0.5).sub(st.y).mul(6.2);

  // Soft rounded-box shadow for the Jeep's body footprint (half-width ~0.88, half-length ~2.24)
  const q = abs(vec2(lx, lz)).sub(vec2(0.76, 2.02));
  const distBox = length(q.max(vec2(0, 0))).add(q.x.max(q.y).min(0));
  const body = smoothstep(0.68, -0.18, distBox);

  // Four tight dark tire contact patches at x = +/-0.83, z = +/-1.46
  const dx = abs(lx).sub(0.83).div(0.24);
  const dz = abs(lz).sub(1.46).div(0.32);
  const wheels = exp(dx.mul(dx).add(dz.mul(dz)).negate());

  const distance = length(positionWorld.sub(cameraPosition));
  const reach = smoothstep(320, 120, distance);
  const dark = clamp(body.mul(0.68).add(wheels.mul(0.45)), 0, 0.86).mul(reach);

  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.name = 'jeep-contact-shadow';
  material.fog = false;
  material.blending = THREE.CustomBlending;
  material.blendEquation = THREE.AddEquation;
  material.blendSrc = THREE.ZeroFactor;
  material.blendDst = THREE.SrcColorFactor;
  material.blendEquationAlpha = THREE.AddEquation;
  material.blendSrcAlpha = THREE.ZeroFactor;
  material.blendDstAlpha = THREE.OneFactor;
  material.colorNode = vec4(mix(vec3(1, 1, 1), vec3(0.08, 0.085, 0.105), dark), 1);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'jeep-contact-shadow';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = -20;
  mesh.layers.set(LAYER.NO_REFLECT);

  function update(frame, vehicle) {
    mesh.visible = !frame.interior && !vehicle.floating;
    if (!mesh.visible) return;
    const lift = vehicle.offroad ? 0.042 : 0.018;
    mesh.position.set(vehicle.position.x - (frame.originX || 0), vehicle.position.y + lift, vehicle.position.z - frame.originZ);
    mesh.quaternion.copy(vehicle.quaternion);
  }

  return { mesh, update };
}
