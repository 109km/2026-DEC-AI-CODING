// Keeps the world loaded around one or more 2D focus points.
// Streams:
//   - Corridor chunks (d ∈ [-600, +600]) and corridor segments (water, structures) when near the Golden Line highway
//   - Near 2D wilderness tiles (200×200 m, high-res drivable terrain + 2D grass + 3D trees) in all directions
//   - Far 2D horizon super-tiles (400×400 m, mountain horizon vista out to ±2,400 m in every direction)
//   - 2D wilderness lakes & streams (water surface meshes with reflections & Kelvin V-wakes)
import ChunkWorker from './chunk-worker.js?worker&inline';
import { CHUNK_LEN, CORRIDOR_HALF_W, WILD_TILE_W, WILD_FAR_W, LAYOUT_BEGIN_Z } from './config.js';

const BEHIND = 760;
const AHEAD = 1650;
const SEG_BEHIND = 900;
const SEG_AHEAD = 1800;
const KEEP_MARGIN = 160;
const CORRIDOR_ACTIVE_D = 2500;
const NEAR_MACRO_R = 1;       // 3×3 macro-cells (6×6 near 200 m tiles = 1200×1200 m high-res around camera)
const FAR_MACRO_R = 4;        // 9×9 macro-cells (~±1800 m horizon vista in every direction, seamlessly into haze)
const WATER_RADIUS = 1900;

export function createStreamer(world, { workers = Math.max(2, Math.min(6, (navigator.hardwareConcurrency || 4) - 1)) } = {}) {
  const pool = [];
  const jobs = new Map();   // id -> { resolve, reject }
  const queue = [];         // { id, payload, priority }
  let nextId = 1;

  for (let i = 0; i < workers; i++) {
    const worker = new ChunkWorker();
    const slot = { worker, busy: false };
    worker.onmessage = (event) => {
      slot.busy = false;
      const { id, data, error } = event.data;
      const job = jobs.get(id);
      jobs.delete(id);
      if (job) { if (error) job.reject(new Error(error)); else job.resolve(data); }
      pump();
    };
    worker.onerror = (event) => console.error('[streamer] worker error', event.message);
    worker.postMessage({ type: 'init', seed: world.seed });
    pool.push(slot);
  }

  function pump() {
    for (const slot of pool) {
      if (slot.busy || !queue.length) continue;
      let best = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i].priority < queue[best].priority) best = i;
      const [job] = queue.splice(best, 1);
      slot.busy = true;
      slot.worker.postMessage({ ...job.payload, id: job.id });
    }
  }

  function request(payload, priority) {
    const id = nextId++;
    const promise = new Promise((resolve, reject) => jobs.set(id, { resolve, reject }));
    queue.push({ id, payload, priority });
    return { id, promise };
  }

  function cancelJob(jobId) {
    const qi = queue.findIndex((j) => j.id === jobId);
    if (qi >= 0) { queue.splice(qi, 1); jobs.delete(jobId); }
  }

  const chunkListeners = [];
  const segmentListeners = [];
  const wildListeners = [];
  const farListeners = [];
  const wildWaterListeners = [];

  const chunks = new Map();     // iz -> { state: 'queued'|'ready'|'live', data, jobId }
  const segments = new Map();   // segIndex -> { seg, state, water, jobId }
  const wildTiles = new Map();  // "w:gx,gz" -> { gx, gz, state, data, jobId }
  const farTiles = new Map();   // "f:fx,fz" -> { fx, fz, state, data, jobId, hidden }
  const wildWaters = new Map(); // id -> { rx, rz, state, data, jobId }

  let focus = [{ x: 0, z: 0 }];

  const chunkRange = (z, behind, ahead) => [
    Math.max(Math.floor((LAYOUT_BEGIN_Z - 400) / CHUNK_LEN), Math.floor((z - behind) / CHUNK_LEN)),
    Math.floor((z + ahead) / CHUNK_LEN),
  ];

  const isCorridorTile = (gx, gz) => (gx >= -3 && gx <= 2) && (gz * CHUNK_LEN >= LAYOUT_BEGIN_Z - 400);
  const isCorridorMacro = (fx, fz) => (fx >= -2 && fx <= 0) && (fz * WILD_FAR_W >= LAYOUT_BEGIN_Z - 400);

  function corridorVisible() {
    return focus.some((f) => Math.abs(f.x - world.track.X(f.z)) < CORRIDOR_ACTIVE_D && f.z > LAYOUT_BEGIN_Z - 1600);
  }

  function allNearChildrenLive(fx, fz) {
    const gx0 = fx * 2 + 1;
    const gz0 = fz * 2;
    for (let dx = 0; dx < 2; dx++) {
      for (let dz = 0; dz < 2; dz++) {
        const gx = gx0 + dx, gz = gz0 + dz;
        if (isCorridorTile(gx, gz)) {
          if (chunks.get(gz)?.state !== 'live') return false;
        } else {
          if (wildTiles.get(`w:${gx},${gz}`)?.state !== 'live') return false;
        }
      }
    }
    return true;
  }

  function syncFarVisibility() {
    const corrOn = corridorVisible();
    for (const entry of farTiles.values()) {
      if (entry.state !== 'live') continue;
      const shouldHide = (corrOn && isCorridorMacro(entry.fx, entry.fz)
        && chunks.get(entry.fz * 2)?.state === 'live' && chunks.get(entry.fz * 2 + 1)?.state === 'live')
        || allNearChildrenLive(entry.fx, entry.fz);
      if (shouldHide !== entry.hidden) {
        entry.hidden = shouldHide;
        for (const l of farListeners) l.setVisible?.(entry.key, !shouldHide);
      }
    }
  }

  function wantedChunks() {
    const wanted = new Map();
    if (!corridorVisible()) return wanted;
    focus.forEach((pt, fi) => {
      if (Math.abs(pt.x - world.track.X(pt.z)) >= CORRIDOR_ACTIVE_D) return;
      const [a, b] = chunkRange(pt.z, BEHIND, AHEAD);
      for (let i = a; i <= b; i++) {
        const delta = (i + 0.5) * CHUNK_LEN - pt.z;
        const priority = (delta >= 0 ? delta : -delta * 1.8) + fi * 150;
        if (!wanted.has(i) || wanted.get(i) > priority) wanted.set(i, priority);
      }
    });
    return wanted;
  }

  function wantedSegments() {
    const wanted = new Map();
    if (!corridorVisible()) return wanted;
    for (const pt of focus) {
      if (Math.abs(pt.x - world.track.X(pt.z)) >= CORRIDOR_ACTIVE_D) continue;
      for (const s of world.layout.inRange(pt.z - SEG_BEHIND, pt.z + SEG_AHEAD)) wanted.set(s.index, s);
    }
    return wanted;
  }

  function wanted2DTiles() {
    const wantedWild = new Map(); // key -> { gx, gz, priority }
    const wantedFar = new Map();  // key -> { fx, fz, priority }
    const corrOn = corridorVisible();

    focus.forEach((pt, fi) => {
      const dFocus = pt.x - world.track.X(pt.z);
      const fx0 = Math.floor((dFocus - 200) / WILD_FAR_W);
      const fz0 = Math.floor(pt.z / WILD_FAR_W);

      // Near high-res 200×200 m tiles in the 3×3 macro-cell neighborhood around each focus
      for (let dfx = -NEAR_MACRO_R; dfx <= NEAR_MACRO_R; dfx++) {
        for (let dfz = -NEAR_MACRO_R; dfz <= NEAR_MACRO_R; dfz++) {
          const fx = fx0 + dfx, fz = fz0 + dfz;
          const gxBase = fx * 2 + 1;
          const gzBase = fz * 2;
          for (let ox = 0; ox < 2; ox++) {
            for (let oz = 0; oz < 2; oz++) {
              const gx = gxBase + ox, gz = gzBase + oz;
              if (corrOn && isCorridorTile(gx, gz)) continue;
              const key = `w:${gx},${gz}`;
              const dMid = (gx + 0.5) * WILD_TILE_W;
              const zMid = (gz + 0.5) * CHUNK_LEN;
              const priority = Math.hypot(dMid - dFocus, zMid - pt.z) * 0.85 + fi * 240;
              if (!wantedWild.has(key) || wantedWild.get(key).priority > priority) {
                wantedWild.set(key, { key, gx, gz, priority });
              }
            }
          }
        }
      }

      // Far 400×400 m horizon super-tiles covering ±2,200 m in every direction
      for (let dfx = -FAR_MACRO_R; dfx <= FAR_MACRO_R; dfx++) {
        for (let dfz = -FAR_MACRO_R; dfz <= FAR_MACRO_R; dfz++) {
          if (dfx * dfx + dfz * dfz > FAR_MACRO_R * FAR_MACRO_R + 4) continue;
          const fx = fx0 + dfx, fz = fz0 + dfz;
          if (corrOn && isCorridorMacro(fx, fz)) continue;
          // Skip far tile if it's inside the near ring AND all 4 child near tiles are already live
          const inNear = Math.abs(dfx) <= NEAR_MACRO_R && Math.abs(dfz) <= NEAR_MACRO_R;
          if (inNear && allNearChildrenLive(fx, fz)) continue;
          const key = `f:${fx},${fz}`;
          const dMid = fx * WILD_FAR_W + 400;
          const zMid = (fz + 0.5) * WILD_FAR_W;
          const priority = 220 + Math.hypot(dMid - dFocus, zMid - pt.z) + fi * 400;
          if (!wantedFar.has(key) || wantedFar.get(key).priority > priority) {
            wantedFar.set(key, { key, fx, fz, priority });
          }
        }
      }
    });
    return { wantedWild, wantedFar };
  }

  function wantedWildWater() {
    const wanted = new Map();
    if (!world.regions) return wanted;
    for (const pt of focus) {
      const cells = world.regions.cellsInBounds(
        pt.x - WATER_RADIUS, pt.x + WATER_RADIUS,
        pt.z - WATER_RADIUS, pt.z + WATER_RADIUS,
        400,
      );
      for (const c of cells) {
        const feat = c.lake || c.stream;
        if (!feat) continue;
        const dist = Math.hypot(feat.cx - pt.x, feat.cz - pt.z);
        if (dist > WATER_RADIUS + 450) continue;
        const prio = dist * 0.6;
        if (!wanted.has(feat.id) || wanted.get(feat.id).priority > prio) {
          wanted.set(feat.id, { id: feat.id, rx: c.rx, rz: c.rz, priority: prio });
        }
      }
    }
    return wanted;
  }

  function sync() {
    // 1. Corridor chunks
    const wanted = wantedChunks();
    for (const [index, priority] of wanted) {
      let c = chunks.get(index);
      if (!c) {
        c = { state: 'queued', data: null };
        chunks.set(index, c);
        const job = request({ type: 'chunk', index }, priority);
        c.jobId = job.id;
        job.promise.then((data) => {
          if (chunks.get(index) !== c) return;
          c.data = data; c.state = 'ready';
        }, (error) => { console.error(`[streamer] chunk ${index}: ${error.message}`); chunks.delete(index); });
      } else if (c.state === 'queued') {
        const q = queue.find((j) => j.id === c.jobId);
        if (q) q.priority = priority;
      }
    }
    for (const [index, c] of chunks) {
      if (wanted.has(index)) continue;
      const z = (index + 0.5) * CHUNK_LEN;
      if (corridorVisible() && focus.some((f) => z > f.z - BEHIND - KEEP_MARGIN && z < f.z + AHEAD + KEEP_MARGIN)) continue;
      if (c.state === 'live') for (const l of chunkListeners) l.remove(index);
      if (c.state === 'queued') cancelJob(c.jobId);
      chunks.delete(index);
    }

    // 2. Corridor segments (towns, viaducts, bridges, corridor lakes/rivers)
    const wantedSeg = wantedSegments();
    for (const [index, seg] of wantedSeg) {
      if (segments.has(index)) continue;
      const entry = { seg, state: 'ready', water: null };
      segments.set(index, entry);
      if (seg.type === 'lake' || seg.type === 'river' || seg.type === 'viaduct' || seg.type === 'dam' || seg.type === 'coast' || seg.type === 'marsh') {
        entry.state = 'queued';
        const priority = Math.min(...focus.map((f) => Math.abs(seg.zc - f.z))) * 0.5;
        const job = request({ type: 'water', index }, priority);
        entry.jobId = job.id;
        job.promise.then((water) => {
          if (segments.get(index) !== entry) return;
          entry.water = water; entry.state = 'ready';
        }, (error) => { console.error(`[streamer] water ${index}: ${error.message}`); entry.state = 'ready'; });
      }
    }
    for (const [index, entry] of segments) {
      if (wantedSeg.has(index)) continue;
      if (entry.state === 'live') for (const l of segmentListeners) l.remove(entry.seg);
      if (entry.state === 'queued') cancelJob(entry.jobId);
      segments.delete(index);
    }

    // 3. Near 2D Wilderness Tiles & Far 2D Horizon Super-Tiles
    const { wantedWild, wantedFar } = wanted2DTiles();
    for (const [key, spec] of wantedWild) {
      let entry = wildTiles.get(key);
      if (!entry) {
        entry = { key, gx: spec.gx, gz: spec.gz, state: 'queued', data: null };
        wildTiles.set(key, entry);
        const job = request({ type: 'wild', gx: spec.gx, gz: spec.gz }, spec.priority);
        entry.jobId = job.id;
        job.promise.then((data) => {
          if (wildTiles.get(key) !== entry) return;
          entry.data = data; entry.state = 'ready';
        }, (error) => { console.error(`[streamer] wild ${key}: ${error.message}`); wildTiles.delete(key); });
      } else if (entry.state === 'queued') {
        const q = queue.find((j) => j.id === entry.jobId);
        if (q) q.priority = spec.priority;
      }
    }
    for (const [key, entry] of wildTiles) {
      if (wantedWild.has(key)) continue;
      if (entry.state === 'live') for (const l of wildListeners) l.remove(key, entry.gx, entry.gz);
      if (entry.state === 'queued') cancelJob(entry.jobId);
      wildTiles.delete(key);
    }

    for (const [key, spec] of wantedFar) {
      let entry = farTiles.get(key);
      if (!entry) {
        entry = { key, fx: spec.fx, fz: spec.fz, state: 'queued', data: null, hidden: false };
        farTiles.set(key, entry);
        const job = request({ type: 'far', fx: spec.fx, fz: spec.fz }, spec.priority);
        entry.jobId = job.id;
        job.promise.then((data) => {
          if (farTiles.get(key) !== entry) return;
          entry.data = data; entry.state = 'ready';
        }, (error) => { console.error(`[streamer] far ${key}: ${error.message}`); farTiles.delete(key); });
      } else if (entry.state === 'queued') {
        const q = queue.find((j) => j.id === entry.jobId);
        if (q) q.priority = spec.priority;
      }
    }
    for (const [key, entry] of farTiles) {
      if (wantedFar.has(key)) continue;
      if (entry.state === 'live') for (const l of farListeners) l.remove(key);
      if (entry.state === 'queued') cancelJob(entry.jobId);
      farTiles.delete(key);
    }

    // 4. 2D Wilderness Lakes & Streams
    const wantedW = wantedWildWater();
    for (const [id, spec] of wantedW) {
      let entry = wildWaters.get(id);
      if (!entry) {
        entry = { id, rx: spec.rx, rz: spec.rz, state: 'queued', data: null };
        wildWaters.set(id, entry);
        const job = request({ type: 'wildWater', rx: spec.rx, rz: spec.rz }, spec.priority);
        entry.jobId = job.id;
        job.promise.then((data) => {
          if (wildWaters.get(id) !== entry) return;
          entry.data = data; entry.state = 'ready';
        }, (error) => { console.error(`[streamer] wildWater ${id}: ${error.message}`); wildWaters.delete(id); });
      }
    }
    for (const [id, entry] of wildWaters) {
      if (wantedW.has(id)) continue;
      if (entry.state === 'live') for (const l of wildWaterListeners) l.remove(id);
      if (entry.state === 'queued') cancelJob(entry.jobId);
      wildWaters.delete(id);
    }

    syncFarVisibility();
    pump();
  }

  /** Hand finished work to the renderer. `budget` limits heavy corridor uploads per frame to avoid hitches. */
  function apply(budget = 1) {
    let done = 0;
    const ready = [];
    for (const [index, c] of chunks) if (c.state === 'ready') ready.push([index, c]);
    if (ready.length) {
      ready.sort((a, b) => {
        const da = Math.min(...focus.map((f) => Math.abs((a[0] + 0.5) * CHUNK_LEN - f.z)));
        const db = Math.min(...focus.map((f) => Math.abs((b[0] + 0.5) * CHUNK_LEN - f.z)));
        return da - db;
      });
      for (const [, c] of ready) {
        if (done >= budget) break;
        for (const l of chunkListeners) l.add(c.data);
        c.state = 'live'; c.data = null; done++;
      }
    }
    for (const entry of segments.values()) {
      if (done >= budget) break;
      if (entry.state !== 'ready') continue;
      for (const l of segmentListeners) l.add(entry.seg, entry.water);
      entry.state = 'live'; entry.water = null; done++;
    }

    // Lightweight 2D wilderness & horizon tiles: upload at most 1 near tile per frame during live driving (budget===1)
    // so main-thread grass/tree uploads never stack into a frame hitch!
    const tileBudget = budget <= 1 ? 1 : budget * 3;
    let tileDone = 0;
    const readyWild = [];
    for (const entry of wildTiles.values()) if (entry.state === 'ready') readyWild.push(entry);
    if (readyWild.length) {
      const p0 = focus[0];
      const d0 = p0.x - world.track.X(p0.z);
      readyWild.sort((a, b) => Math.hypot((a.gx + 0.5) * WILD_TILE_W - d0, (a.gz + 0.5) * CHUNK_LEN - p0.z)
        - Math.hypot((b.gx + 0.5) * WILD_TILE_W - d0, (b.gz + 0.5) * CHUNK_LEN - p0.z));
      for (const entry of readyWild) {
        if (tileDone >= tileBudget) break;
        for (const l of wildListeners) l.add(entry.data);
        entry.state = 'live'; entry.data = null; tileDone++;
      }
    }
    for (const entry of farTiles.values()) {
      if (tileDone >= tileBudget + 1) break;
      if (entry.state !== 'ready') continue;
      for (const l of farListeners) l.add(entry.data);
      entry.state = 'live'; entry.data = null; entry.hidden = false; tileDone++;
    }
    for (const entry of wildWaters.values()) {
      if (tileDone >= tileBudget + 2) break;
      if (entry.state !== 'ready') continue;
      if (entry.data) for (const l of wildWaterListeners) l.add(entry.data);
      entry.state = 'live'; entry.data = null; tileDone++;
    }
    if (done || tileDone) syncFarVisibility();
    return done + tileDone;
  }

  /** True when everything within the given reach of `(x, z)` (or corridor `z`) is on screen. */
  function isReady(zOrPt, behind = 500, ahead = 1300) {
    const pt = typeof zOrPt === 'number' ? { x: world.track.X(zOrPt), z: zOrPt } : zOrPt;
    const dFocus = pt.x - world.track.X(pt.z);
    if (Math.abs(dFocus) < CORRIDOR_HALF_W + 400 && pt.z >= LAYOUT_BEGIN_Z - 200) {
      const [a, b] = chunkRange(pt.z, behind, ahead);
      for (let i = a; i <= b; i++) if (chunks.get(i)?.state !== 'live') return false;
      for (const s of world.layout.inRange(pt.z - behind, pt.z + ahead)) if (segments.get(s.index)?.state !== 'live') return false;
    }
    // Check immediate 2D near tiles around pt
    const gx0 = Math.floor(dFocus / WILD_TILE_W);
    const gz0 = Math.floor(pt.z / CHUNK_LEN);
    const corrOn = corridorVisible();
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const gx = gx0 + dx, gz = gz0 + dz;
        if (corrOn && isCorridorTile(gx, gz)) continue;
        if (wildTiles.get(`w:${gx},${gz}`)?.state !== 'live') return false;
      }
    }
    return true;
  }

  function normalizeFocus(pts) {
    return pts.map((p) => (typeof p === 'number' ? { x: world.track.X(p), z: p } : { x: p.x, z: p.z }));
  }

  let lastSyncFocus = null;
  function focusChanged(next) {
    if (!lastSyncFocus || lastSyncFocus.length !== next.length) return true;
    for (let i = 0; i < next.length; i++) {
      if (Math.hypot(next[i].x - lastSyncFocus[i].x, next[i].z - lastSyncFocus[i].z) > 24) return true;
    }
    return false;
  }

  return {
    onChunk(listener) { chunkListeners.push(listener); },
    onSegment(listener) { segmentListeners.push(listener); },
    onWild(listener) { wildListeners.push(listener); },
    onFar(listener) { farListeners.push(listener); },
    onWildWater(listener) { wildWaterListeners.push(listener); },
    /** Accepts either 2D `{ x, z }` points or legacy Z numbers. Throttles sync() until focus moves >24 m! */
    setFocus(...pts) {
      if (!pts.length) return;
      const next = normalizeFocus(pts);
      if (!focusChanged(next)) return;
      focus = next;
      lastSyncFocus = next;
      sync();
    },
    apply,
    isReady,
    get pending() { return queue.length + pool.filter((s) => s.busy).length; },
    dispose() { for (const slot of pool) slot.worker.terminate(); },
  };
}
