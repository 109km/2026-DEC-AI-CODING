// Corner heading-up radar minimap + interactive Infinite 2D Expedition Map (M) with Fog of War,
// named 2D biome regions, branching trails, 2D lakes/streams, custom GPS waypoints & Fast Travel.
import { MATERIALS, FOG_CELL } from '../game/progression.js';
import { WILD_BIOMES } from '../world/regions.js';
import { LAYOUT_BEGIN_Z } from '../world/config.js';

const TRAIL_COLOR = {
  dirt: '#d9b56e',
  rock: '#c8bfb0',
  mud: '#b07b4a',
};

export function createMinimap({ enabled, world, progression, expedition, read, onFastTravel, onGesture }) {
  if (!enabled) {
    return {
      update() {},
      toggleFull() { return false; },
      closeFull() {},
      get isOpen() { return false; },
      get waypoint() { return null; },
      setWaypoint() {},
      discoveredTowns: new Set(),
    };
  }

  const { track, terrain, layout, regions } = world;
  const discoveredTowns = progression?.towns ?? new Set();

  // Pre-seed the first nearby town ahead of START_Z so players always have at least one fast-travel target immediately
  const firstTown = layout.nextOfType('town', 1600);
  if (firstTown) discoveredTowns.add(firstTown.index);

  let waypoint = null; // { x, z }
  let open = false;
  let lastMiniDraw = -Infinity;

  // ---- Corner Minimap DOM ----
  const miniWrap = document.createElement('div');
  miniWrap.id = 'gl-minimap';
  miniWrap.setAttribute('role', 'button');
  miniWrap.setAttribute('tabindex', '0');
  miniWrap.setAttribute('aria-label', 'Open valley map (M)');
  miniWrap.innerHTML = `
    <canvas class="gl-mini-canvas" width="296" height="296"></canvas>
    <div class="gl-mini-key"><kbd>M</kbd><span>Map</span></div>
    <div class="gl-mini-wp" aria-hidden="true"></div>`;
  document.body.appendChild(miniWrap);

  const miniCanvas = miniWrap.querySelector('.gl-mini-canvas');
  const miniCtx = miniCanvas.getContext('2d');
  const miniWpLabel = miniWrap.querySelector('.gl-mini-wp');

  // ---- Full Interactive Map Modal DOM ----
  const modal = document.createElement('div');
  modal.id = 'gl-map-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Valley Exploration Map');
  modal.innerHTML = `
    <div class="gl-map-shell">
      <header class="gl-map-header">
        <div>
          <div class="gl-caps gl-map-sub">Infinite 2D World · Fog of War</div>
          <div class="gl-map-title">Expedition Map</div>
        </div>
        <div class="gl-map-actions">
          <button type="button" class="gl-map-btn gl-map-clear-wp" hidden>Clear Waypoint</button>
          <button type="button" class="gl-map-btn gl-map-center">Center on Jeep</button>
          <button type="button" class="gl-map-btn gl-map-close" aria-label="Close map">Close · M</button>
        </div>
      </header>
      <div class="gl-map-body">
        <div class="gl-map-stage">
          <canvas class="gl-full-canvas"></canvas>
          <div class="gl-map-zoom">
            <button type="button" class="gl-z-in" aria-label="Zoom in">+</button>
            <button type="button" class="gl-z-out" aria-label="Zoom out">−</button>
          </div>
          <div class="gl-map-hint">Drag to pan · Scroll to zoom · Click map to place GPS waypoint</div>
        </div>
        <aside class="gl-map-side">
          <div class="gl-map-sec">
            <div class="gl-caps">Fast-Travel Outposts</div>
            <div class="gl-town-list"></div>
          </div>
          <div class="gl-map-sec">
            <div class="gl-caps">Legend</div>
            <ul class="gl-legend">
              <li><i style="background:#f6ecda"></i>Main Highway</li>
              <li><i style="background:#d9b56e;border-style:dashed"></i>Dirt Trail</li>
              <li><i style="background:#c8bfb0;border-style:dashed"></i>Rocky Ridge Climb</li>
              <li><i style="background:#9d6a3d"></i>Mud Basin / Valley Ford</li>
              <li><i style="background:#5082a8"></i>Lakes & Rivers</li>
              <li><i class="diamond"></i>Town Outpost (Fast Travel)</li>
              <li><i class="star"></i>Scenic Viewpoint</li>
              <li><i class="dot" style="background:#e8b864"></i>Scrap / <i class="dot" style="background:#6ec4d8"></i>Ore / <i class="dot" style="background:#f6dc88"></i>Relic</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const fullCanvas = modal.querySelector('.gl-full-canvas');
  const fullCtx = fullCanvas.getContext('2d');
  const mapSubEl = modal.querySelector('.gl-map-sub');
  const fogCanvas = document.createElement('canvas');
  const fogCtx = fogCanvas.getContext('2d');
  const townListEl = modal.querySelector('.gl-town-list');
  const clearWpBtn = modal.querySelector('.gl-map-clear-wp');
  const centerBtn = modal.querySelector('.gl-map-center');
  const closeBtn = modal.querySelector('.gl-map-close');
  const zInBtn = modal.querySelector('.gl-z-in');
  const zOutBtn = modal.querySelector('.gl-z-out');

  // Full map view transform (world meters centered on viewX, viewZ; pixels per meter = zoom)
  const view = { x: 0, z: 1675, zoom: 0.24 };
  let dragging = false;
  let dragStart = null;
  let dragMoved = 0;

  function syncWpButton() {
    clearWpBtn.hidden = !waypoint;
  }

  function townsAround(zCenter) {
    const out = [];
    for (const seg of layout.inRange(zCenter - 4500, zCenter + 8500)) {
      if (seg.type !== 'town') continue;
      const f = terrain.features(seg);
      const zc = f.plan.station.zc;
      out.push({
        index: seg.index,
        name: f.plan.name,
        styleLabel: f.plan.styleLabel || 'Town Outpost',
        x: track.X(zc),
        z: zc,
        discovered: discoveredTowns.has(seg.index),
      });
    }
    return out;
  }

  function renderTownSidebar(ride) {
    const towns = townsAround(ride.z);
    const vps = expedition ? expedition.getViewpointsInRange(ride.z - 5500, ride.z + 8500, ride.x - 6500, ride.x + 6500) : [];
    const targets = [
      ...towns.map((t) => ({ ...t, kindLabel: t.styleLabel || 'Town Outpost' })),
      ...vps.map((v) => ({ ...v, kindLabel: 'Viewpoint' })),
    ].sort((a, b) => (b.discovered - a.discovered) || (Math.hypot(a.x - ride.x, a.z - ride.z) - Math.hypot(b.x - ride.x, b.z - ride.z)));

    townListEl.innerHTML = '';
    for (const t of targets.slice(0, 10)) {
      const dist = Math.hypot(t.x - ride.x, t.z - ride.z);
      const distStr = dist < 1000 ? `${Math.round(dist)} m` : `${(dist / 1000).toFixed(1)} km`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gl-town-item${t.discovered ? '' : ' locked'}`;
      btn.innerHTML = `
        <span class="gl-town-name">${t.name}</span>
        <span class="gl-town-meta">${t.discovered ? `Fast Travel · ${t.kindLabel} · ${distStr}` : `${t.kindLabel} · ${distStr}`}</span>`;
      btn.addEventListener('click', () => {
        if (t.discovered) {
          closeFull();
          onFastTravel?.(t.x, t.z, t.name);
        } else {
          // Center map & set waypoint to help explore toward undiscovered towns or viewpoints
          view.x = t.x;
          view.z = t.z;
          waypoint = { x: t.x, z: t.z };
          syncWpButton();
          drawFull();
        }
      });
      townListEl.appendChild(btn);
    }
  }

  /** Draw shared map layers (2D biomes, water, mud, trails, highway, towns, waypoint) in a given canvas transform. */
  function drawWorldLayers(ctx, { cx, cy, scale, centerX, centerZ, rotRad, radiusM, fullMode }) {
    const xMin = centerX - radiusM * 1.45;
    const xMax = centerX + radiusM * 1.45;
    const zMin = centerZ - radiusM * 1.45;
    const zMax = centerZ + radiusM * 1.45;

    ctx.save();
    ctx.translate(cx, cy);
    if (rotRad) ctx.rotate(rotRad);
    const toX = (wx) => -(wx - centerX) * scale; // +X is Jeep-left (west when heading +Z), so flip X so right-hand screen matches right-hand world!
    const toY = (wz) => -(wz - centerZ) * scale; // +Z (forward/north) is UP!

    // 1. 2D Wilderness Biome Regions, Alpine Peaks, 2D Lakes & 2D Streams
    if (regions) {
      const cells = regions.cellsInBounds(xMin, xMax, zMin, zMax, 600);
      for (const cell of cells) {
        if (!cell.clearOfCorridor) continue;
        const meta = WILD_BIOMES[cell.biome] || WILD_BIOMES.meadow;
        // Soft radial biome tint
        const rxS = toX(cell.cx), rzS = toY(cell.cz);
        const radPx = regions.REGION_SIZE * 0.56 * scale;
        ctx.fillStyle = meta.mapFill;
        ctx.beginPath();
        ctx.arc(rxS, rzS, radPx, 0, Math.PI * 2);
        ctx.fill();

        // Alpine summit contour rings
        if (cell.peak) {
          const p = cell.peak;
          ctx.strokeStyle = 'rgba(206, 198, 184, 0.28)';
          ctx.lineWidth = 1;
          for (const f of [0.82, 0.54, 0.28]) {
            ctx.beginPath();
            ctx.arc(toX(p.cx), toY(p.cz), p.radius * f * scale, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        // 2D Wilderness Lakes
        if (cell.lake) {
          const l = cell.lake;
          ctx.save();
          ctx.translate(toX(l.cx), toY(l.cz));
          ctx.rotate(-l.angle);
          ctx.fillStyle = 'rgba(72, 128, 168, 0.48)';
          ctx.strokeStyle = 'rgba(130, 185, 220, 0.48)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(0, 0, l.rx * scale, l.rz * scale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // 2D Wilderness Streams
        if (cell.stream) {
          const st = cell.stream;
          const px = -st.dirZ, pz = st.dirX;
          ctx.strokeStyle = 'rgba(78, 138, 178, 0.58)';
          ctx.lineWidth = Math.max(2.0, st.width * 1.4 * scale);
          ctx.lineCap = 'round';
          ctx.beginPath();
          const steps = 28;
          for (let i = 0; i <= steps; i++) {
            const along = -st.halfLen + (st.halfLen * 2 * i) / steps;
            const bend = st.amp * Math.sin(along * st.freq + st.phase);
            const wx = st.cx + st.dirX * along + px * bend;
            const wz = st.cz + st.dirZ * along + pz * bend;
            if (i === 0) ctx.moveTo(toX(wx), toY(wz)); else ctx.lineTo(toX(wx), toY(wz));
          }
          ctx.stroke();
        }
      }
    }

    // 2. Corridor Lakes, rivers & viaduct valleys (when visible in bounds)
    const segs = zMax >= LAYOUT_BEGIN_Z ? layout.inRange(zMin - 400, zMax + 400) : [];
    for (const seg of segs) {
      if (seg.type === 'lake') {
        const f = terrain.features(seg);
        ctx.fillStyle = 'rgba(72, 128, 168, 0.44)';
        ctx.strokeStyle = 'rgba(130, 185, 220, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(toX(f.cx), toY(f.cz), f.rx * scale, f.rz * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (seg.type === 'river') {
        const f = terrain.features(seg);
        ctx.strokeStyle = 'rgba(78, 138, 178, 0.58)';
        ctx.lineWidth = Math.max(2.5, f.width * 1.4 * scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let dx = -1020; dx <= 1020; dx += 40) {
          const wx = f.xr + dx;
          const wz = terrain.riverZ(seg, f, wx);
          if (dx === -1020) ctx.moveTo(toX(wx), toY(wz));
          else ctx.lineTo(toX(wx), toY(wz));
        }
        ctx.stroke();
      } else if (seg.type === 'viaduct') {
        const f = terrain.features(seg);
        // Valley river flowing under the viaduct
        ctx.strokeStyle = 'rgba(72, 128, 168, 0.48)';
        ctx.lineWidth = Math.max(2, 14 * scale);
        ctx.beginPath();
        for (let dx = -1020; dx <= 1020; dx += 40) {
          const wx = f.xv + dx;
          const wz = terrain.valleyRiverZ(seg, f, wx);
          if (dx === -1020) ctx.moveTo(toX(wx), toY(wz));
          else ctx.lineTo(toX(wx), toY(wz));
        }
        ctx.stroke();
      } else if (seg.type === 'canyon') {
        // Red-Rock Canyon terracotta cliffs flanking both sides of the highway
        ctx.save();
        ctx.strokeStyle = 'rgba(196, 102, 58, 0.34)';
        ctx.lineWidth = Math.max(4, 38 * scale);
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          ctx.beginPath();
          for (let z = seg.z0 + 40; z <= seg.z1 - 40; z += 36) {
            const wx = track.X(z) + side * 62;
            if (z === seg.z0 + 40) ctx.moveTo(toX(wx), toY(z));
            else ctx.lineTo(toX(wx), toY(z));
          }
          ctx.stroke();
        }
        ctx.restore();
      } else if (seg.type === 'dam') {
        const f = terrain.features(seg);
        const rs = f.resSide;
        // High upstream reservoir basin held behind the dam
        ctx.fillStyle = 'rgba(58, 132, 182, 0.54)';
        ctx.strokeStyle = 'rgba(128, 194, 232, 0.52)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(toX(f.xd + rs * 310), toY(f.zd), 305 * scale, f.half * 0.92 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Downstream tailrace canyon river
        ctx.strokeStyle = 'rgba(72, 134, 174, 0.50)';
        ctx.lineWidth = Math.max(2.2, 16 * scale);
        ctx.beginPath();
        for (let dist = 18; dist <= 940; dist += 40) {
          const wx = f.xd - rs * dist;
          const wz = terrain.damTailRiverZ(seg, f, wx);
          if (dist === 18) ctx.moveTo(toX(wx), toY(wz));
          else ctx.lineTo(toX(wx), toY(wz));
        }
        ctx.stroke();
      } else if (seg.type === 'coast') {
        const f = terrain.features(seg);
        const ss = f.seaSide;
        // Wide sparkling coastal ocean bay + red-and-white Lighthouse headland dot
        ctx.fillStyle = 'rgba(54, 128, 176, 0.50)';
        ctx.beginPath();
        ctx.ellipse(toX(track.X(f.zc) + ss * 440), toY(f.zc), 410 * scale, f.half * 0.96 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e84d3d';
        ctx.beginPath();
        ctx.arc(toX(f.headlandX), toY(f.headlandZ), Math.max(2.6, 5 * scale), 0, Math.PI * 2);
        ctx.fill();
      } else if (seg.type === 'marsh') {
        const f = terrain.features(seg);
        ctx.fillStyle = 'rgba(56, 98, 92, 0.44)';
        ctx.strokeStyle = 'rgba(104, 152, 138, 0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(toX(track.X(f.zc)), toY(f.zc), 360 * scale, f.half * 0.85 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (seg.type === 'badlands') {
        ctx.fillStyle = 'rgba(196, 102, 58, 0.22)';
        ctx.beginPath();
        ctx.ellipse(toX(track.X(seg.zc)), toY(seg.zc), 340 * scale, seg.length * 0.44 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Opening mud basin & viaduct valley mud indicators
    {
      const mx = track.X(1805) + 82;
      const mz = 1805;
      if (mz > zMin - 100 && mz < zMax + 100 && mx > xMin - 100 && mx < xMax + 100) {
        ctx.fillStyle = 'rgba(155, 102, 54, 0.36)';
        ctx.strokeStyle = 'rgba(196, 134, 74, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(toX(mx), toY(mz), 36 * scale, 50 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 4. ALL Branching Off-Road Trails & Mountain Passes (Corridor + Infinite 2D Wilderness!)
    const trails = terrain.trailsInBounds ? terrain.trailsInBounds(xMin, xMax, zMin, zMax) : terrain.trailsInRange(zMin, zMax);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const tr of trails) {
      ctx.strokeStyle = TRAIL_COLOR[tr.kind] ?? '#d9b56e';
      ctx.lineWidth = fullMode ? Math.max(1.8, 3.6 * scale) : Math.max(1.7, 3.2 * scale);
      ctx.setLineDash(tr.kind === 'rock' ? [3, 4] : [6, 4]);
      ctx.beginPath();
      const pts = tr.points;
      for (let i = 0; i < pts.length; i++) {
        const sx = toX(pts[i][0]), sy = toY(pts[i][1]);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 5. Main Golden Line Highway (north of LAYOUT_BEGIN_Z)
    if (zMax >= LAYOUT_BEGIN_Z + 40) {
      const stepZ = fullMode ? 24 : 14;
      const zStartHwy = Math.max(LAYOUT_BEGIN_Z + 40, Math.floor(zMin / stepZ) * stepZ);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(246, 236, 218, 0.92)';
      ctx.lineWidth = fullMode ? Math.max(2.6, 7.2 * scale) : Math.max(3.2, 6.5 * scale);
      ctx.beginPath();
      let started = false;
      for (let z = zStartHwy; z <= zMax; z += stepZ) {
        const sx = toX(track.X(z)), sy = toY(z);
        if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Highlight tunnel & viaduct spans along highway
      for (const seg of segs) {
        if (seg.type === 'tunnel') {
          const [a, b] = terrain.tunnelSpan(seg);
          ctx.strokeStyle = '#3a2e25';
          ctx.lineWidth = fullMode ? Math.max(2.8, 7.6 * scale) : Math.max(3.6, 7 * scale);
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          for (let z = a; z <= b; z += 14) {
            const sx = toX(track.X(z)), sy = toY(z);
            if (z === a) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (seg.type === 'viaduct' || seg.type === 'dam' || seg.type === 'marsh' || (seg.type === 'river' && seg.river?.grand)) {
          const [a, b] = terrain.bridgeSpan(seg);
          ctx.strokeStyle = seg.type === 'dam' ? '#e6decb' : seg.type === 'marsh' ? '#b88a58' : seg.river?.grand ? '#e8a864' : '#f0d697';
          ctx.lineWidth = fullMode ? Math.max(4.5, 11.5 * scale) : Math.max(5.2, 10.0 * scale);
          ctx.beginPath();
          for (let z = a; z <= b; z += 16) {
            const sx = toX(track.X(z)), sy = toY(z);
            if (z === a) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        } else if (seg.type === 'canyon' || seg.type === 'badlands') {
          ctx.strokeStyle = 'rgba(218, 118, 72, 0.85)';
          ctx.lineWidth = fullMode ? Math.max(3.2, 8.2 * scale) : Math.max(3.8, 7.6 * scale);
          ctx.beginPath();
          for (let z = seg.z0 + 40; z <= seg.z1 - 40; z += 22) {
            const sx = toX(track.X(z)), sy = toY(z);
            if (z === seg.z0 + 40) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        } else if (seg.type === 'mountain' || seg.type === 'snowpass') {
          ctx.strokeStyle = seg.type === 'snowpass' ? 'rgba(222, 238, 248, 0.90)' : 'rgba(218, 178, 128, 0.85)';
          ctx.lineWidth = fullMode ? Math.max(3.2, 8.2 * scale) : Math.max(3.8, 7.6 * scale);
          ctx.beginPath();
          for (let z = seg.z0 + 40; z <= seg.z1 - 40; z += 22) {
            const sx = toX(track.X(z)), sy = toY(z);
            if (z === seg.z0 + 40) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 6. Town Outposts
    for (const seg of segs) {
      if (seg.type !== 'town') continue;
      const f = terrain.features(seg);
      const zc = f.plan.station.zc;
      const tx = toX(track.X(zc)), ty = toY(zc);
      const disc = discoveredTowns.has(seg.index);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = disc ? '#f0d697' : 'rgba(246, 236, 218, 0.35)';
      ctx.strokeStyle = '#18100a';
      ctx.lineWidth = 1.5;
      const r = fullMode ? 6 : 4.8;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      if (fullMode || Math.hypot(tx, ty) < 110) {
        ctx.save();
        ctx.translate(tx, ty);
        if (rotRad) ctx.rotate(-rotRad);
        ctx.font = fullMode ? '600 12px "Segoe UI", system-ui, sans-serif' : '600 10px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = disc ? '#f6ecda' : 'rgba(246, 236, 218, 0.65)';
        ctx.strokeStyle = 'rgba(18, 11, 6, 0.85)';
        ctx.lineWidth = 3;
        ctx.textAlign = 'center';
        ctx.strokeText(f.plan.name, 0, -11);
        ctx.fillText(f.plan.name, 0, -11);
        ctx.restore();
      }
    }

    // 6b. Scenic Viewpoints & Uncollected Material Radar Pings
    if (expedition) {
      const ride = read();
      const radarR = progression?.capabilities?.radarRadius ?? 180;
      // Material caches within radar range of Jeep (always visible in radar circle!)
      const items = expedition.getRadarNodes(ride.x, ride.z, fullMode ? Math.max(radarR, 650) : radarR);
      for (const it of items) {
        const ix = toX(it.x), iy = toY(it.z);
        const col = MATERIALS[it.kind]?.color ?? '#e8b864';
        ctx.save();
        ctx.fillStyle = col;
        ctx.strokeStyle = '#18100a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(ix, iy, fullMode ? (it.kind === 'relic' ? 5.2 : 4.2) : (it.kind === 'relic' ? 4.4 : 3.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Scenic Viewpoints (corridor + infinite 2D wilderness!)
      // Hide already-collected viewpoints on the compact HUD minimap; keep them on Full Map (M) for Fast Travel.
      const vps = expedition.getViewpointsInRange(zMin, zMax, xMin, xMax);
      for (const vp of vps) {
        if (vp.discovered && !fullMode) continue;
        const vx = toX(vp.x), vy = toY(vp.z);
        ctx.save();
        ctx.translate(vx, vy);
        ctx.fillStyle = vp.discovered ? '#95c98a' : '#ffe07d';
        ctx.strokeStyle = '#18100a';
        ctx.lineWidth = 1.4;
        const rOut = fullMode ? 7 : 5.4, rIn = rOut * 0.44;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rr = k % 2 === 0 ? rOut : rIn;
          if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Hard-to-reach Apex Vault Monuments (Radiant Violet-Gold Diamonds — collectable whenever you reach them!)
      const isLegend = !!progression?.capabilities?.isLegend;
      const vts = expedition.getVaultsInRange?.(zMin, zMax, ride.x, ride.z, fullMode ? Math.max(radarR, 650) : radarR, isLegend) || [];
      for (const vt of vts) {
        const vx = toX(vt.x), vy = toY(vt.z);
        ctx.save();
        ctx.translate(vx, vy);
        ctx.strokeStyle = 'rgba(242, 140, 255, 0.80)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, fullMode ? 10.5 : 7.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#f28cff';
        ctx.strokeStyle = '#fff5b8';
        ctx.lineWidth = 1.6;
        const r = fullMode ? 6.2 : 4.6;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.restore();
        if (fullMode) {
          ctx.save();
          ctx.translate(vx, vy);
          if (rotRad) ctx.rotate(-rotRad);
          ctx.font = '700 10.5px system-ui, sans-serif';
          ctx.fillStyle = '#f7beff';
          ctx.strokeStyle = 'rgba(18, 11, 6, 0.90)';
          ctx.lineWidth = 3;
          ctx.textAlign = 'center';
          const tag = `APEX · ${vt.name.replace(' Apex Vault', '')}`;
          ctx.strokeText(tag, 0, -24);
          ctx.fillText(tag, 0, -24);
          ctx.font = '600 9.5px system-ui, sans-serif';
          ctx.fillStyle = '#f6d29b';
          const sub = `Recommended: ${vt.shortReq || vt.req}`;
          ctx.strokeText(sub, 0, -12);
          ctx.fillText(sub, 0, -12);
          ctx.restore();
        }
      }
    }

    // 7b. Active Expedition Contract Objective Beacon
    {
      const obj = read().objective;
      if (obj) {
        const ox = toX(obj.x), oy = toY(obj.z);
        const ride = read();
        ctx.save();
        ctx.strokeStyle = 'rgba(246, 200, 96, 0.62)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(toX(ride.x), toY(ride.z));
        ctx.lineTo(ox, oy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.translate(ox, oy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#f6c860';
        ctx.strokeStyle = '#18100a';
        ctx.lineWidth = 1.8;
        const r = fullMode ? 6.5 : 5.2;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
    }

    // 7. Custom GPS Waypoint
    if (waypoint) {
      const wx = toX(waypoint.x), wy = toY(waypoint.z);
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 200, 96, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      const ride = read();
      ctx.beginPath();
      ctx.moveTo(toX(ride.x), toY(ride.z));
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#f6c860';
      ctx.strokeStyle = '#18100a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, wy, fullMode ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawMini(ride) {
    const W = miniCanvas.width, H = miniCanvas.height;
    const cx = W * 0.5, cy = H * 0.5;
    // Radar zoom smoothly expands with Lightbar/Scanner upgrade (180m -> 320m -> 500m)
    const radarR = progression?.capabilities?.radarRadius ?? 180;
    const viewR = Math.max(220, radarR * 0.92);
    const scale = (W * 0.46) / viewR;

    miniCtx.clearRect(0, 0, W, H);
    // Warm translucent circular/rounded-square dark backdrop
    miniCtx.fillStyle = 'rgba(18, 12, 8, 0.72)';
    miniCtx.fillRect(0, 0, W, H);

    // Subtle concentric distance rings + active radar range ring
    miniCtx.strokeStyle = 'rgba(217, 181, 110, 0.14)';
    miniCtx.lineWidth = 1;
    for (const frac of [0.35, 0.7]) {
      miniCtx.beginPath();
      miniCtx.arc(cx, cy, W * 0.46 * frac, 0, Math.PI * 2);
      miniCtx.stroke();
    }
    miniCtx.strokeStyle = 'rgba(110, 196, 216, 0.24)';
    miniCtx.setLineDash([4, 4]);
    miniCtx.beginPath();
    miniCtx.arc(cx, cy, Math.min(W * 0.46, radarR * scale), 0, Math.PI * 2);
    miniCtx.stroke();
    miniCtx.setLineDash([]);

    // Heading-up rotation: Jeep yaw = atan2(dx, dz), so rotating canvas by +yaw keeps Jeep facing straight UP!
    const rotRad = ride.yaw;
    drawWorldLayers(miniCtx, {
      cx, cy, scale,
      centerX: ride.x, centerZ: ride.z,
      rotRad, radiusM: viewR, fullMode: false,
    });

    // North ("N") compass marker on outer rim
    const nAng = rotRad - Math.PI / 2;
    const nr = W * 0.43;
    const nx = cx + Math.cos(nAng) * nr, ny = cy + Math.sin(nAng) * nr;
    miniCtx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    miniCtx.fillStyle = '#f0d697';
    miniCtx.textAlign = 'center';
    miniCtx.textBaseline = 'middle';
    miniCtx.fillText('N', nx, ny);

    // Off-screen waypoint rim arrow & distance badge
    if (waypoint) {
      const dx = waypoint.x - ride.x, dz = waypoint.z - ride.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 14) {
        waypoint = null;
        syncWpButton();
        miniWpLabel.textContent = '';
        miniWpLabel.classList.remove('show');
      } else {
        miniWpLabel.textContent = dist < 1000 ? `WP · ${Math.round(dist)} m` : `WP · ${(dist / 1000).toFixed(1)} km`;
        miniWpLabel.classList.add('show');
        if (dist > radarR * 0.92) {
          // Local screen direction of waypoint in heading-up space
          const sx = -(dx * Math.cos(rotRad) - dz * Math.sin(rotRad));
          const sy = -(dx * Math.sin(rotRad) + dz * Math.cos(rotRad));
          const ang = Math.atan2(sy, sx);
          const rr = W * 0.44;
          const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr;
          miniCtx.save();
          miniCtx.translate(px, py);
          miniCtx.rotate(ang + Math.PI / 2);
          miniCtx.fillStyle = '#f6c860';
          miniCtx.beginPath();
          miniCtx.moveTo(0, -7);
          miniCtx.lineTo(5, 5);
          miniCtx.lineTo(-5, 5);
          miniCtx.closePath();
          miniCtx.fill();
          miniCtx.restore();
        }
      }
    } else {
      miniWpLabel.classList.remove('show');
    }

    // Player Jeep chevron at dead center (always pointing UP in heading-up view)
    miniCtx.save();
    miniCtx.translate(cx, cy);
    miniCtx.fillStyle = '#f6ecda';
    miniCtx.strokeStyle = '#18100a';
    miniCtx.lineWidth = 2;
    miniCtx.beginPath();
    miniCtx.moveTo(0, -10);
    miniCtx.lineTo(7, 8);
    miniCtx.lineTo(0, 4);
    miniCtx.lineTo(-7, 8);
    miniCtx.closePath();
    miniCtx.fill();
    miniCtx.stroke();
    miniCtx.restore();
  }

  function drawFull() {
    if (!open) return;
    const rect = fullCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(1, Math.round(rect.width * dpr));
    const H = Math.max(1, Math.round(rect.height * dpr));
    if (fullCanvas.width !== W || fullCanvas.height !== H) {
      fullCanvas.width = W;
      fullCanvas.height = H;
    }
    const cx = W * 0.5, cy = H * 0.5;
    const scale = view.zoom * dpr;
    const radiusM = Math.max(W, H) / (2 * scale) + 300;

    fullCtx.fillStyle = '#17120d';
    fullCtx.fillRect(0, 0, W, H);

    // Subtle coordinate grid every 250 m
    const gridStep = 250;
    fullCtx.strokeStyle = 'rgba(217, 181, 110, 0.08)';
    fullCtx.lineWidth = 1;
    const xStart = Math.floor((view.x - radiusM) / gridStep) * gridStep;
    const xEnd = view.x + radiusM;
    for (let gx = xStart; gx <= xEnd; gx += gridStep) {
      const sx = cx - (gx - view.x) * scale;
      fullCtx.beginPath(); fullCtx.moveTo(sx, 0); fullCtx.lineTo(sx, H); fullCtx.stroke();
    }
    const zStart = Math.floor((view.z - radiusM) / gridStep) * gridStep;
    const zEnd = view.z + radiusM;
    for (let gz = zStart; gz <= zEnd; gz += gridStep) {
      const sy = cy - (gz - view.z) * scale;
      fullCtx.beginPath(); fullCtx.moveTo(0, sy); fullCtx.lineTo(W, sy); fullCtx.stroke();
    }

    drawWorldLayers(fullCtx, {
      cx, cy, scale,
      centerX: view.x, centerZ: view.z,
      rotRad: 0, radiusM, fullMode: true,
    });

    const ride = read();

    // ---- Cartographic Fog of War Overlay (uncharted wilderness veiled until driven/scanned!) ----
    if (progression?.explored) {
      const fW = Math.max(1, Math.round(W * 0.5));
      const fH = Math.max(1, Math.round(H * 0.5));
      if (fogCanvas.width !== fW || fogCanvas.height !== fH) {
        fogCanvas.width = fW;
        fogCanvas.height = fH;
      }
      const fScale = scale * 0.5;
      const fCx = fW * 0.5, fCy = fH * 0.5;
      fogCtx.globalCompositeOperation = 'source-over';
      fogCtx.clearRect(0, 0, fW, fH);
      fogCtx.fillStyle = 'rgba(13, 9, 6, 0.84)';
      fogCtx.fillRect(0, 0, fW, fH);

      fogCtx.globalCompositeOperation = 'destination-out';
      const punch = (wx, wz, rMeters) => {
        const sx = fCx - (wx - view.x) * fScale;
        const sy = fCy - (wz - view.z) * fScale;
        const rPx = Math.max(10, rMeters * fScale);
        if (sx + rPx < 0 || sx - rPx > fW || sy + rPx < 0 || sy - rPx > fH) return;
        const g = fogCtx.createRadialGradient(sx, sy, rPx * 0.35, sx, sy, rPx);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        fogCtx.fillStyle = g;
        fogCtx.beginPath();
        fogCtx.arc(sx, sy, rPx, 0, Math.PI * 2);
        fogCtx.fill();
      };

      const fx0 = Math.floor((view.x - radiusM) / FOG_CELL) - 1;
      const fx1 = Math.ceil((view.x + radiusM) / FOG_CELL) + 1;
      const fz0 = Math.floor((view.z - radiusM) / FOG_CELL) - 1;
      const fz1 = Math.ceil((view.z + radiusM) / FOG_CELL) + 1;
      for (let fx = fx0; fx <= fx1; fx++) {
        for (let fz = fz0; fz <= fz1; fz++) {
          if (!progression.explored.has(`${fx},${fz}`)) continue;
          punch((fx + 0.5) * FOG_CELL, (fz + 0.5) * FOG_CELL, FOG_CELL * 1.45);
        }
      }
      // Live radar halo around Jeep
      punch(ride.x, ride.z, (progression.capabilities?.radarRadius ?? 180) + 220);

      fullCtx.drawImage(fogCanvas, 0, 0, W, H);
    }

    // ---- Named 2D Region Labels (crisp cartographic typography over discovered/explored regions) ----
    if (regions) {
      const cells = regions.cellsInBounds(view.x - radiusM, view.x + radiusM, view.z - radiusM, view.z + radiusM, 400);
      fullCtx.save();
      fullCtx.textAlign = 'center';
      for (const cell of cells) {
        if (!cell.clearOfCorridor) continue;
        const known = progression?.discoveredRegions?.has(cell.key) || progression?.isExplored?.(cell.cx, cell.cz);
        const sx = cx - (cell.cx - view.x) * scale;
        const sy = cy - (cell.cz - view.z) * scale;
        if (sx < -120 || sx > W + 120 || sy < -60 || sy > H + 60) continue;
        const meta = WILD_BIOMES[cell.biome] || WILD_BIOMES.meadow;
        fullCtx.font = `600 ${Math.round(11 * dpr)}px "Segoe UI", system-ui, sans-serif`;
        fullCtx.strokeStyle = 'rgba(14, 9, 6, 0.85)';
        fullCtx.lineWidth = 3 * dpr;
        const title = known ? cell.name.toUpperCase() : 'UNCHARTED';
        fullCtx.fillStyle = known ? 'rgba(246, 232, 198, 0.86)' : 'rgba(196, 178, 146, 0.34)';
        fullCtx.strokeText(title, sx, sy);
        fullCtx.fillText(title, sx, sy);
        if (known && scale > 0.08 * dpr) {
          fullCtx.font = `500 ${Math.round(9.5 * dpr)}px "Segoe UI", system-ui, sans-serif`;
          fullCtx.fillStyle = meta.color;
          fullCtx.strokeText(meta.label, sx, sy + 13 * dpr);
          fullCtx.fillText(meta.label, sx, sy + 13 * dpr);
        }
      }
      fullCtx.restore();
    }

    // Update header discovery counter
    if (mapSubEl && progression) {
      const km2 = progression.exploredKm2?.() ?? 0;
      const rCount = progression.discoveredRegions?.size ?? 0;
      mapSubEl.textContent = `Infinite 2D World · ${km2.toFixed(1)} km² charted · ${rCount} region${rCount === 1 ? '' : 's'} discovered`;
    }

    // Draw player Jeep arrow in world coordinates
    const jx = cx - (ride.x - view.x) * scale;
    const jy = cy - (ride.z - view.z) * scale;
    fullCtx.save();
    fullCtx.translate(jx, jy);
    fullCtx.rotate(-ride.yaw);
    fullCtx.fillStyle = '#9ff0b2';
    fullCtx.strokeStyle = '#120d08';
    fullCtx.lineWidth = 2.2;
    fullCtx.beginPath();
    fullCtx.moveTo(0, -10 * dpr);
    fullCtx.lineTo(6.5 * dpr, 7 * dpr);
    fullCtx.lineTo(0, 3.5 * dpr);
    fullCtx.lineTo(-6.5 * dpr, 7 * dpr);
    fullCtx.closePath();
    fullCtx.fill();
    fullCtx.stroke();
    fullCtx.restore();

    // Subtle compass rose in top-left of full map canvas
    fullCtx.save();
    const crX = 28 * dpr, crY = 28 * dpr;
    fullCtx.font = `700 ${Math.round(10 * dpr)}px system-ui, sans-serif`;
    fullCtx.fillStyle = 'rgba(240, 214, 151, 0.78)';
    fullCtx.textAlign = 'center';
    fullCtx.textBaseline = 'middle';
    fullCtx.fillText('N', crX, crY - 12 * dpr);
    fullCtx.fillStyle = 'rgba(240, 214, 151, 0.38)';
    fullCtx.fillText('S', crX, crY + 12 * dpr);
    fullCtx.fillText('E', crX + 12 * dpr, crY);
    fullCtx.fillText('W', crX - 12 * dpr, crY);
    fullCtx.restore();
  }

  function openFull() {
    if (open) return true;
    open = true;
    const ride = read();
    view.x = ride.x;
    view.z = ride.z;
    modal.classList.add('open');
    document.body.classList.add('gl-map-open');
    syncWpButton();
    renderTownSidebar(ride);
    requestAnimationFrame(drawFull);
    return true;
  }

  function closeFull() {
    if (!open) return;
    open = false;
    modal.classList.remove('open');
    document.body.classList.remove('gl-map-open');
  }

  function toggleFull() {
    return open ? (closeFull(), false) : openFull();
  }

  // ---- Interactions ----
  miniWrap.addEventListener('pointerdown', (e) => e.stopPropagation());
  miniWrap.addEventListener('click', (e) => {
    e.stopPropagation();
    onGesture?.();
    toggleFull();
    miniWrap.blur();
  });
  miniWrap.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); toggleFull(); }
  });

  modal.addEventListener('pointerdown', (e) => e.stopPropagation());
  modal.addEventListener('click', (e) => { if (e.target === modal) closeFull(); });
  closeBtn.addEventListener('click', closeFull);
  clearWpBtn.addEventListener('click', () => { waypoint = null; syncWpButton(); drawFull(); });
  centerBtn.addEventListener('click', () => {
    const ride = read();
    view.x = ride.x; view.z = ride.z;
    drawFull();
  });
  zInBtn.addEventListener('click', () => { view.zoom = Math.min(1.2, view.zoom * 1.35); drawFull(); });
  zOutBtn.addEventListener('click', () => { view.zoom = Math.max(0.035, view.zoom / 1.35); drawFull(); });

  fullCanvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    dragMoved = 0;
    dragStart = { x: e.clientX, y: e.clientY, vx: view.x, vz: view.z };
    try { fullCanvas.setPointerCapture(e.pointerId); } catch {}
  });
  fullCanvas.addEventListener('pointermove', (e) => {
    if (!dragging || !dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    dragMoved = Math.max(dragMoved, Math.hypot(dx, dy));
    view.x = dragStart.vx + dx / view.zoom;
    view.z = dragStart.vz + dy / view.zoom;
    drawFull();
  });
  fullCanvas.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (dragMoved < 6) {
      // Click on map → place custom GPS waypoint
      const rect = fullCanvas.getBoundingClientRect();
      const px = e.clientX - rect.left - rect.width * 0.5;
      const py = e.clientY - rect.top - rect.height * 0.5;
      const wx = view.x - px / view.zoom;
      const wz = view.z - py / view.zoom;
      waypoint = { x: wx, z: wz };
      syncWpButton();
      drawFull();
    }
  });
  fullCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    view.zoom = Math.max(0.035, Math.min(1.2, view.zoom * factor));
    drawFull();
  }, { passive: false });

  addEventListener('resize', () => { if (open) drawFull(); });

  function update(now) {
    const ride = read();
    // Auto-discover any town outpost within 380 m
    for (const seg of layout.inRange(ride.z - 420, ride.z + 420)) {
      if (seg.type !== 'town' || discoveredTowns.has(seg.index)) continue;
      const zc = terrain.features(seg).plan.station.zc;
      if (Math.hypot(ride.x - track.X(zc), ride.z - zc) < 380) {
        if (progression) progression.discoverTown(seg.index);
        else discoveredTowns.add(seg.index);
      }
    }
    if (open) {
      if (now - lastMiniDraw > 120) { lastMiniDraw = now; drawFull(); }
      return;
    }
    if (now - lastMiniDraw < 55) return; // ~18 fps crisp corner radar
    lastMiniDraw = now;
    drawMini(ride);
  }

  return {
    update,
    toggleFull,
    openFull,
    closeFull,
    get isOpen() { return open; },
    get waypoint() { return waypoint; },
    setWaypoint(wp) { waypoint = wp; syncWpButton(); if (open) drawFull(); },
    discoveredTowns,
  };
}
