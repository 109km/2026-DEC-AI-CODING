// Ambient living effects: flocks of birds over the countryside and sunlit dust motes in the Jeep cabin.
// (Locomotive steam plume and steam ground shadow are intentionally omitted for the Jeep.)
import { createBirds } from './birds.js';
import { createMotes } from './motes.js';
import { createSurfaceFx } from './surface-fx.js';

export async function create(ctx) {
  const { tod } = ctx;
  const birds = createBirds({ ctx });
  const motes = createMotes({ ctx });
  const surfaceFx = createSurfaceFx({ ctx });

  let cpuMs = 0, jumpMs = 0;
  let hidden = false;

  return {
    update(frame) {
      const start = performance.now();
      birds.update(frame);
      motes.update(frame, tod.params);
      surfaceFx.update(frame);
      if (hidden) {
        birds.mesh.visible = false;
        motes.mesh.visible = false;
        surfaceFx.mesh.visible = false;
      }
      cpuMs = cpuMs * 0.95 + (performance.now() - start) * 0.05;
    },
    onJump(frame) {
      const start = performance.now();
      birds.scatter(frame);
      surfaceFx.clear();
      jumpMs = performance.now() - start;
    },
    warmup(on) {
      birds.warmup(on);
      motes.warmup(on);
    },
    debug: {
      get cpuMs() { return cpuMs; },
      get jumpMs() { return jumpMs; },
      set hidden(v) { hidden = v; },
      get puffs() { return surfaceFx.count; },
      get drawn() { return surfaceFx.count; },
      birds,
      motes,
      surfaceFx,
    },
  };
}
