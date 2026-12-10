// 2D Floating origin. The world extends forever in both X and Z, so everything is drawn relative to an
// origin point that snaps in 1024 m steps on both axes (every world-space texture tile divides 1024 m).
import { ORIGIN_STEP } from '../world/config.js';

export function createOrigin() {
  const anchored = new Map();   // Object3D -> { x, z }
  const listeners = [];
  let x = 0;
  let z = 0;

  function place(object, pos) {
    object.position.x = pos.x - x;
    object.position.z = pos.z - z;
    object.updateMatrix();
    object.updateMatrixWorld(true);
  }

  return {
    get x() { return x; },
    get z() { return z; },
    /** Keep `object` at true world coordinates `(trueX, trueZ)`. Defaults `trueX = 0` for corridor meshes. */
    anchor(object, trueZ, trueX = 0) {
      const pos = { x: trueX, z: trueZ };
      anchored.set(object, pos);
      place(object, pos);
      return object;
    },
    release(object) { anchored.delete(object); },
    onShift(fn) { listeners.push(fn); },
    update(focusZ, focusX = 0) {
      const nextX = Math.floor(focusX / ORIGIN_STEP) * ORIGIN_STEP;
      const nextZ = Math.floor(focusZ / ORIGIN_STEP) * ORIGIN_STEP;
      if (nextX === x && nextZ === z) return false;
      const deltaX = nextX - x;
      const deltaZ = nextZ - z;
      x = nextX;
      z = nextZ;
      for (const [object, pos] of anchored) place(object, pos);
      for (const fn of listeners) fn(z, deltaZ, x, deltaX);
      return true;
    },
  };
}
