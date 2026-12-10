// Classic inline worker (module workers cannot start from file://).
import { createWorld } from './world.js';
import { buildChunk, buildWater, buildWildTile, buildFarTile, buildWildWater } from './chunk.js';

let world = null;

function transferables(value, out = []) {
  if (!value || typeof value !== 'object') return out;
  if (ArrayBuffer.isView(value)) { out.push(value.buffer); return out; }
  for (const key in value) transferables(value[key], out);
  return out;
}

self.onmessage = (event) => {
  const msg = event.data;
  if (msg.type === 'init') { world = createWorld(msg.seed); return; }
  try {
    let data;
    if (msg.type === 'chunk') data = buildChunk(world, msg.index);
    else if (msg.type === 'water') data = buildWater(world, msg.index);
    else if (msg.type === 'wild') data = buildWildTile(world, msg.gx, msg.gz);
    else if (msg.type === 'far') data = buildFarTile(world, msg.fx, msg.fz);
    else if (msg.type === 'wildWater') data = buildWildWater(world, msg.rx, msg.rz);
    self.postMessage({ id: msg.id, data }, [...new Set(transferables(data))]);
  } catch (error) {
    self.postMessage({ id: msg.id, error: `${error.message}\n${error.stack}` });
  }
};
