// Safe recursive GPU resource disposal helper for Three.js objects.
// Respects module-level cached textures marked with `tex.userData.shared = true`.

const TEXTURE_KEYS = [
  'map',
  'bumpMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'alphaMap',
  'aoMap',
  'lightMap',
  'specularMap',
];

export function markSharedTexture(tex) {
  if (tex) {
    tex.userData = tex.userData || {};
    tex.userData.shared = true;
  }
  return tex;
}

export function disposeObject3D(root) {
  if (!root) return;
  const disposedGeos = new Set();
  const disposedMats = new Set();
  const disposedTexs = new Set();

  root.traverse((obj) => {
    if (obj.geometry && !disposedGeos.has(obj.geometry)) {
      disposedGeos.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || disposedMats.has(m)) continue;
        disposedMats.add(m);
        for (const k of TEXTURE_KEYS) {
          const t = m[k];
          if (t && t.isTexture && !t.userData?.shared && !disposedTexs.has(t)) {
            disposedTexs.add(t);
            t.dispose();
          }
        }
        m.dispose();
      }
    }
  });
}
