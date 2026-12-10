// Expedition Garage & 3D Equipment Showroom (U): master-detail workspace with interactive 3D models
// for every upgrade category at every level (Lv 0..3), live stat delta previews, 1-click install, and auto-save.
import { MATERIALS, UPGRADES, UPGRADE_BY_ID, APEX_UPGRADES, PAINT_PRESETS, ROOF_PRESETS } from '../game/progression.js';
import { createGarage3D } from './garage-3d.js';

const CATEGORY_ICONS = {
  tires: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5v4.5M12 16v4.5M3.5 12H8M16 12h4.5M6 6l3.2 3.2M14.8 14.8L18 18M18 6l-3.2 3.2M9.2 14.8L6 18"/></svg>`,
  lift: `<svg viewBox="0 0 24 24"><path d="M8 4h8M8 20h8M12 4v3M12 17v3M8.5 7l7 2.4-7 2.4 7 2.4-7 2.4"/></svg>`,
  powertrain: `<svg viewBox="0 0 24 24"><path d="M4 10h2l2-3h7l2 2h3v7h-3l-2 2H8l-2-3H4zM10 4h4M12 4v3"/></svg>`,
  snorkel: `<svg viewBox="0 0 24 24"><path d="M6 19h5a3 3 0 0 0 3-3V6h4l-1.5-2.5H12a2 2 0 0 0-2 2v10a1 1 0 0 1-1 1H6z"/></svg>`,
  lightbar: `<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="6" rx="2"/><path d="M7 12h2M11 12h2M15 12h2M6 5l1 2M12 4v2M18 5l-1 2"/></svg>`,
  apex: `<svg viewBox="0 0 24 24"><polygon points="12,2.5 15.2,8.8 21.5,12 15.2,15.2 12,21.5 8.8,15.2 2.5,12 8.8,8.8"/></svg>`,
  style: `<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a1.5 1.5 0 0 1 0-3h3a5 5 0 0 0 5-5c0-2.76-4.03-5-9-5z"/><circle cx="8" cy="10" r="1.2"/><circle cx="11.5" cy="7.5" r="1.2"/><circle cx="15.5" cy="8.5" r="1.2"/></svg>`,
};

/** Compute vehicle capabilities for a hypothetical upgrade level override (for live delta preview). */
function computeSpecsFor(levels, cap = null) {
  const isMonster = !!cap?.isMonster;
  const isAmphib = !!cap?.isAmphibious;
  const isLegend = !!cap?.isLegend;
  const mud = Math.min(100, Math.round((0.44 + ([0, 0.18, 0.36, 0.55][levels.tires] ?? 0) + (isMonster ? 0.25 : 0)) * 100));
  const clearance = 27 + ([0, 10, 20, 30][levels.lift] ?? 0) + (isMonster ? 86 : 0);
  const climb = Math.round((1 + ([0, 0.18, 0.35, 0.55][levels.powertrain] ?? 0) + (isMonster ? 0.28 : 0) + (cap?.hasExocage ? 0.25 : 0)) * 100);
  const ford = isAmphib ? 99 : ([0.45, 0.78, 1.05][levels.snorkel] ?? 0.45) + (isMonster ? 0.65 : 0);
  const radar = isLegend ? 900 : ([180, 320, 500][levels.lightbar] ?? 180);
  return { mud, clearance, climb, ford, radar, isAmphib };
}

export function createGarage({ enabled, progression, onUpgrade, onStyleChange, onWashMud, getMud, onReset, onGesture }) {
  if (!enabled) {
    return { toggle() { return false; }, open() {}, close() {}, refresh() {}, get isOpen() { return false; } };
  }

  let open = false;
  let confirmReset = false;
  let resetTimer = 0;
  let selectedId = UPGRADES[0].id;
  let previewLevel = 0;

  // Compact clickable Material Counter bar directly below the corner minimap
  const strip = document.createElement('button');
  strip.type = 'button';
  strip.id = 'gl-mat-strip';
  strip.setAttribute('aria-label', 'Open Expedition Garage & Equipment (U)');
  strip.innerHTML = `
    <div class="gl-mat-row">
      <span class="gl-mat-item" data-mat="scrap" title="Scrap Parts"><i style="background:${MATERIALS.scrap.color}"></i><b>0</b></span>
      <span class="gl-mat-item" data-mat="ore" title="River Ore"><i style="background:${MATERIALS.ore.color}"></i><b>0</b></span>
      <span class="gl-mat-item" data-mat="relic" title="Alpine Relics"><i style="background:${MATERIALS.relic.color}"></i><b>0</b></span>
      <span class="gl-mat-item apex" data-mat="apex" title="Apex Cores (Hard-to-Reach Vaults)"><i style="background:${MATERIALS.apex.color}"></i><b>0</b></span>
    </div>
    <div class="gl-mat-foot"><kbd>U</kbd><span class="gl-mat-cta">Garage</span></div>`;
  document.body.appendChild(strip);

  const matVals = {
    scrap: strip.querySelector('[data-mat="scrap"] b'),
    ore: strip.querySelector('[data-mat="ore"] b'),
    relic: strip.querySelector('[data-mat="relic"] b'),
    apex: strip.querySelector('[data-mat="apex"] b'),
  };
  const matCta = strip.querySelector('.gl-mat-cta');

  // Redesigned Master-Detail 3D Showroom Modal (U)
  const modal = document.createElement('div');
  modal.id = 'gl-garage-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Expedition Garage');
  modal.innerHTML = `
    <div class="gl-gar-shell">
      <header class="gl-gar-header">
        <div class="gl-gar-brand">
          <div class="gl-caps">Jeep Wrangler JL Rubicon · Equipment & Apex Evolution</div>
          <div class="gl-map-title">Expedition Garage</div>
        </div>
        <div class="gl-gar-wallet">
          <span class="gl-wallet-chip" title="${MATERIALS.scrap.biome}"><i style="background:${MATERIALS.scrap.color}"></i>Scrap <b data-w="scrap">0</b></span>
          <span class="gl-wallet-chip" title="${MATERIALS.ore.biome}"><i style="background:${MATERIALS.ore.color}"></i>Ore <b data-w="ore">0</b></span>
          <span class="gl-wallet-chip" title="${MATERIALS.relic.biome}"><i style="background:${MATERIALS.relic.color}"></i>Relic <b data-w="relic">0</b></span>
          <span class="gl-wallet-chip apex" title="${MATERIALS.apex.biome}"><i style="background:${MATERIALS.apex.color}"></i>Apex Core <b data-w="apex">0</b></span>
          <button type="button" class="gl-map-btn gl-gar-close">Close · U</button>
        </div>
      </header>

      <div class="gl-gar-specs"></div>

      <div class="gl-gar-body">
        <aside class="gl-gar-nav" aria-label="Equipment categories"></aside>
        <section class="gl-gar-stage">
          <div class="gl-gar-equip-wrap">
            <div class="gl-gar-viewport">
              <canvas class="gl-gar-canvas"></canvas>
              <div class="gl-gar-vp-top">
                <div class="gl-gar-vp-label">
                  <span class="gl-gar-vp-cat"></span>
                  <strong class="gl-gar-vp-title"></strong>
                </div>
                <span class="gl-gar-vp-status"></span>
              </div>
              <div class="gl-gar-vp-hint">Drag to rotate · Scroll to zoom</div>
            </div>

            <div class="gl-gar-levels" role="tablist" aria-label="Equipment levels"></div>

            <div class="gl-gar-detail">
              <div class="gl-gar-detail-copy">
                <div class="gl-gar-detail-desc"></div>
                <div class="gl-gar-costs"></div>
              </div>
              <div class="gl-gar-detail-act"></div>
            </div>
          </div>
          <div class="gl-gar-apex-wrap"></div>
          <div class="gl-gar-style-wrap"></div>
        </section>
      </div>

      <footer class="gl-gar-foot">
        <span class="gl-gar-note">Inspect any tier in 3D · Installed upgrades & Apex Transformations mount live on your Wrangler</span>
        <button type="button" class="gl-map-btn gl-gar-reset">Reset Expedition</button>
      </footer>
    </div>`;
  document.body.appendChild(modal);

  const walletEls = {
    scrap: modal.querySelector('[data-w="scrap"]'),
    ore: modal.querySelector('[data-w="ore"]'),
    relic: modal.querySelector('[data-w="relic"]'),
    apex: modal.querySelector('[data-w="apex"]'),
  };
  const specsEl = modal.querySelector('.gl-gar-specs');
  const navEl = modal.querySelector('.gl-gar-nav');
  const equipWrap = modal.querySelector('.gl-gar-equip-wrap');
  const apexWrap = modal.querySelector('.gl-gar-apex-wrap');
  const styleWrap = modal.querySelector('.gl-gar-style-wrap');
  const vpCanvas = modal.querySelector('.gl-gar-canvas');
  const vpCatEl = modal.querySelector('.gl-gar-vp-cat');
  const vpTitleEl = modal.querySelector('.gl-gar-vp-title');
  const vpStatusEl = modal.querySelector('.gl-gar-vp-status');
  const levelsEl = modal.querySelector('.gl-gar-levels');
  const detailDescEl = modal.querySelector('.gl-gar-detail-desc');
  const detailCostsEl = modal.querySelector('.gl-gar-costs');
  const detailActEl = modal.querySelector('.gl-gar-detail-act');
  const closeBtn = modal.querySelector('.gl-gar-close');
  const resetBtn = modal.querySelector('.gl-gar-reset');

  const viewer3D = createGarage3D(vpCanvas);

  function defaultPreviewFor(id) {
    if (id === 'style' || id === 'apex') return 0;
    const def = UPGRADE_BY_ID[id];
    const owned = progression.levels[id] ?? 0;
    const maxLv = def.levels.length - 1;
    return Math.min(maxLv, owned < maxLv ? owned + 1 : owned);
  }

  function formatCost(cost) {
    if (!cost) return '';
    return Object.entries(cost).map(([k, need]) => {
      const have = progression.materials[k] ?? 0;
      const short = have < need ? ' short' : '';
      return `<span class="gl-cost${short}"><i style="background:${MATERIALS[k].color}"></i>${need} ${MATERIALS[k].short}</span>`;
    }).join('');
  }

  function renderStrip() {
    for (const k of ['scrap', 'ore', 'relic', 'apex']) {
      matVals[k].textContent = String(progression.materials[k] ?? 0);
    }
    const ready = progression.hasAnyAffordable();
    strip.classList.toggle('ready', ready);
    matCta.textContent = ready ? 'Upgrade Ready!' : 'Garage';
  }

  function renderSpecs() {
    const cap = progression.capabilities;
    const cur = computeSpecsFor(progression.levels, cap);
    const isSpecial = selectedId === 'style' || selectedId === 'apex';
    const ownedLv = isSpecial ? 0 : (progression.levels[selectedId] ?? 0);
    const simLevels = isSpecial ? progression.levels : { ...progression.levels, [selectedId]: Math.max(ownedLv, previewLevel) };
    const sim = computeSpecsFor(simLevels, cap);

    const rows = [
      { label: 'Mud Grip',       val: `${cur.mud}%`,                                     pct: cur.mud / 100,          simPct: sim.mud / 100,          delta: sim.mud > cur.mud ? `+${sim.mud - cur.mud}%` : '' },
      { label: 'Ride Clearance', val: `${cur.clearance} cm`,                             pct: Math.min(1, cur.clearance / 145), simPct: Math.min(1, sim.clearance / 145), delta: sim.clearance > cur.clearance ? `+${sim.clearance - cur.clearance} cm` : '' },
      { label: 'Climb Torque',   val: `${cur.climb}%`,                                   pct: Math.min(1, (cur.climb - 60) / 140), simPct: Math.min(1, (sim.climb - 60) / 140), delta: sim.climb > cur.climb ? `+${sim.climb - cur.climb}%` : '' },
      { label: 'Water Fording',  val: cur.isAmphib ? 'Float ∞' : `${cur.ford.toFixed(2)} m`, pct: cur.isAmphib ? 1 : Math.min(1, cur.ford / 1.7), simPct: sim.isAmphib ? 1 : Math.min(1, sim.ford / 1.7), delta: !cur.isAmphib && sim.ford > cur.ford ? `+${(sim.ford - cur.ford).toFixed(2)} m` : '' },
      { label: 'Radar Range',    val: `${cur.radar} m`,                                  pct: Math.min(1, cur.radar / 900),     simPct: Math.min(1, sim.radar / 900),     delta: sim.radar > cur.radar ? `+${sim.radar - cur.radar} m` : '' },
    ];

    specsEl.innerHTML = rows.map((r) => `
      <div class="gl-spec${r.delta ? ' has-delta' : ''}">
        <div class="gl-spec-top">
          <span>${r.label}</span>
          ${r.delta ? `<em class="gl-spec-delta">${r.delta}</em>` : ''}
        </div>
        <b>${r.val}</b>
        <div class="gl-spec-bar">
          <div class="gl-spec-fill-sim" style="width:${Math.min(100, Math.round(r.simPct * 100))}%"></div>
          <div class="gl-spec-fill" style="width:${Math.min(100, Math.round(r.pct * 100))}%"></div>
        </div>
      </div>`).join('');
  }

  function renderNav() {
    navEl.innerHTML = '';
    for (const u of UPGRADES) {
      const lv = progression.levels[u.id] ?? 0;
      const maxLv = u.levels.length - 1;
      const next = u.levels[lv + 1];
      const affordable = next && progression.canAfford(next.cost);
      const isSelected = u.id === selectedId;
      const pips = Array.from({ length: maxLv }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');

      const item = document.createElement('button');
      item.type = 'button';
      item.className = `gl-gar-nav-item${isSelected ? ' active' : ''}${lv >= maxLv ? ' maxed' : affordable ? ' affordable' : ''}`;
      item.dataset.cat = u.id;
      item.innerHTML = `
        <span class="gl-gar-nav-ico">${CATEGORY_ICONS[u.id] ?? ''}</span>
        <span class="gl-gar-nav-info">
          <span class="gl-gar-nav-row">
            <strong class="gl-gar-nav-name">${u.name}</strong>
            ${lv >= maxLv
              ? '<span class="gl-gar-tag max">MAX</span>'
              : affordable
                ? '<span class="gl-gar-tag ready">READY</span>'
                : `<span class="gl-gar-tag">Lv ${lv}/${maxLv}</span>`}
          </span>
          <span class="gl-gar-nav-sub">${u.levels[lv].title}</span>
          <span class="gl-pips">${pips}</span>
        </span>`;
      item.addEventListener('click', () => {
        selectedId = u.id;
        previewLevel = defaultPreviewFor(u.id);
        renderModal();
      });
      navEl.appendChild(item);
    }

    // 6th Showroom Tab: Apex Evolution (Monster Truck, Amphibious Hydro-Drive, Exo-Cage Turbo, Stinger Grapple, 1927 Legend)
    const apexUnlockedCount = APEX_UPGRADES.filter((a) => progression.isApexUnlocked(a.id)).length;
    const apexReady = APEX_UPGRADES.some((a) => progression.canUnlockApex(a.id));
    const apexItem = document.createElement('button');
    apexItem.type = 'button';
    apexItem.className = `gl-gar-nav-item apex${selectedId === 'apex' ? ' active' : ''}${apexReady ? ' affordable' : ''}`;
    apexItem.dataset.cat = 'apex';
    apexItem.innerHTML = `
      <span class="gl-gar-nav-ico">${CATEGORY_ICONS.apex}</span>
      <span class="gl-gar-nav-info">
        <span class="gl-gar-nav-row">
          <strong class="gl-gar-nav-name">Apex Evolution</strong>
          ${apexUnlockedCount >= APEX_UPGRADES.length
            ? '<span class="gl-gar-tag max">ALL</span>'
            : apexReady
              ? '<span class="gl-gar-tag ready">UNLOCK</span>'
              : `<span class="gl-gar-tag">${apexUnlockedCount}/${APEX_UPGRADES.length}</span>`}
        </span>
        <span class="gl-gar-nav-sub">Monster Truck · 6×6 · Exo</span>
      </span>`;
    apexItem.addEventListener('click', () => {
      selectedId = 'apex';
      renderModal();
    });
    navEl.appendChild(apexItem);

    // 7th Showroom Tab: Paint, Hardtop Finish, Custom License Plate & Mud Wash
    const styleItem = document.createElement('button');
    styleItem.type = 'button';
    styleItem.className = `gl-gar-nav-item${selectedId === 'style' ? ' active' : ''}`;
    styleItem.dataset.cat = 'style';
    const curPaint = PAINT_PRESETS.find((p) => p.id === progression.style.paint) ?? PAINT_PRESETS[0];
    styleItem.innerHTML = `
      <span class="gl-gar-nav-ico">${CATEGORY_ICONS.style}</span>
      <span class="gl-gar-nav-info">
        <span class="gl-gar-nav-row">
          <strong class="gl-gar-nav-name">Paint & Style</strong>
          <span class="gl-gar-tag">CUSTOM</span>
        </span>
        <span class="gl-gar-nav-sub">${curPaint.name} · ${progression.style.plate}</span>
      </span>`;
    styleItem.addEventListener('click', () => {
      selectedId = 'style';
      renderModal();
    });
    navEl.appendChild(styleItem);
  }

  function renderStylePanel() {
    const st = progression.style;
    const mudPct = Math.round((getMud?.() ?? 0) * 100);
    styleWrap.innerHTML = `
      <div class="gl-style-sec">
        <div class="gl-style-hdr"><strong>Body Paint Finish</strong><span>Applied live to your Wrangler JL</span></div>
        <div class="gl-swatch-row">
          ${PAINT_PRESETS.map((p) => `
            <button type="button" class="gl-swatch${st.paint === p.id ? ' active' : ''}" data-paint="${p.id}">
              <i style="background:${p.swatch}"></i><span>${p.name}</span>
            </button>`).join('')}
        </div>
      </div>
      <div class="gl-style-sec">
        <div class="gl-style-hdr"><strong>Freedom Hardtop Finish</strong><span>Classic 3-piece expedition top</span></div>
        <div class="gl-swatch-row four">
          ${ROOF_PRESETS.map((r) => `
            <button type="button" class="gl-swatch${st.roof === r.id ? ' active' : ''}" data-roof="${r.id}">
              <i style="background:${r.swatch}"></i><span>${r.name}</span>
            </button>`).join('')}
        </div>
      </div>
      <div class="gl-style-bottom">
        <div class="gl-style-plate-box">
          <label for="gl-plate-in">Custom License Plate</label>
          <div class="gl-plate-row">
            <input id="gl-plate-in" class="gl-plate-input" type="text" maxlength="10" value="${st.plate}" placeholder="GL · 1927" />
            <button type="button" class="gl-gar-install secondary gl-plate-apply">Apply</button>
          </div>
        </div>
        <div class="gl-style-mud-box">
          <div class="gl-style-hdr"><strong>Trail Mud Patina</strong><span>${mudPct}% coated</span></div>
          <button type="button" class="gl-gar-install secondary gl-wash-btn" ${mudPct === 0 ? 'disabled' : ''}>${mudPct === 0 ? 'Clean & Polished' : 'Wash Wrangler'}</button>
        </div>
      </div>`;

    styleWrap.querySelectorAll('[data-paint]').forEach((b) => {
      b.addEventListener('click', () => {
        progression.setStyle({ paint: b.dataset.paint });
        onStyleChange?.(progression.resolveStyleColors());
        renderModal();
      });
    });
    styleWrap.querySelectorAll('[data-roof]').forEach((b) => {
      b.addEventListener('click', () => {
        progression.setStyle({ roof: b.dataset.roof });
        onStyleChange?.(progression.resolveStyleColors());
        renderModal();
      });
    });
    const plateInput = styleWrap.querySelector('#gl-plate-in');
    const applyPlate = () => {
      progression.setStyle({ plate: plateInput.value });
      onStyleChange?.(progression.resolveStyleColors());
      renderModal();
    };
    styleWrap.querySelector('.gl-plate-apply').addEventListener('click', applyPlate);
    plateInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') applyPlate();
    });
    styleWrap.querySelector('.gl-wash-btn').addEventListener('click', () => {
      onWashMud?.();
      renderModal();
    });
  }

  function renderApexPanel() {
    const cores = progression.materials.apex ?? 0;
    const maxCount = progression.maxedTrackCount();
    apexWrap.innerHTML = `
      <div class="gl-apex-banner">
        <div>
          <strong>Apex Evolution · Endgame Mastery (${maxCount}/5 Regular Upgrades MAXED)</strong>
          <p>Reach hard-to-reach <b>Apex Vaults</b> (violet-gold diamonds on the Map) to collect <b>Apex Cores</b> — then <b>MAX the required regular upgrades</b> below to evolve your Wrangler.</p>
        </div>
        <span class="gl-apex-core-pill"><i style="background:${MATERIALS.apex.color}"></i>${cores} Apex Core${cores === 1 ? '' : 's'}</span>
      </div>
      <div class="gl-apex-list">
        ${APEX_UPGRADES.map((a) => {
          const unlocked = progression.isApexUnlocked(a.id);
          const equipped = progression.isApexEquipped(a.id);
          const reqs = progression.checkApexReqs(a.id);
          const hasCores = progression.canAfford(a.cost);
          const canUnlock = !unlocked && hasCores && reqs.met;
          const btnLabel = canUnlock ? 'Evolve Rig' : !reqs.met ? 'Max Req Parts' : 'Need Apex Core';
          return `
            <div class="gl-apex-card${equipped ? ' equipped' : unlocked ? ' unlocked' : ''}">
              <div class="gl-apex-info">
                <div class="gl-apex-head">
                  <strong>${a.name}</strong>
                  <span class="gl-apex-badge">${a.tag}</span>
                </div>
                <p class="gl-apex-desc">${a.desc}</p>
                ${!unlocked ? `
                  <div class="gl-apex-reqs">
                    <span class="gl-apex-req-lbl">Requires MAX:</span>
                    ${reqs.parts.map((p) => p.ok
                      ? `<span class="gl-apex-req ok">${p.label} MAX ✓</span>`
                      : `<button type="button" class="gl-apex-req miss" data-jump-track="${p.id}" title="Jump to ${p.label} upgrade">${p.label} Lv ${p.lv}/${p.maxLv} →</button>`).join('')}
                  </div>` : ''}
              </div>
              <div class="gl-apex-act">
                ${unlocked
                  ? `<button type="button" class="gl-gar-install ${equipped ? 'equipped-btn' : 'secondary'}" data-apex-toggle="${a.id}">${equipped ? 'Equipped ✓' : 'Equip'}</button>`
                  : `<div class="gl-apex-cost">${formatCost(a.cost)}</div>
                     <button type="button" class="gl-gar-install" data-apex-unlock="${a.id}" ${canUnlock ? '' : 'disabled'}>${btnLabel}</button>`}
              </div>
            </div>`;
        }).join('')}
      </div>`;

    apexWrap.querySelectorAll('[data-jump-track]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedId = b.dataset.jumpTrack;
        previewLevel = defaultPreviewFor(selectedId);
        renderModal();
      });
    });

    apexWrap.querySelectorAll('[data-apex-unlock]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = progression.unlockApex(b.dataset.apexUnlock);
        if (res) {
          onUpgrade?.({ spec: { title: `APEX · ${res.name}` } });
          renderModal();
        }
      });
    });
    apexWrap.querySelectorAll('[data-apex-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        progression.toggleApex(b.dataset.apexToggle);
        renderModal();
      });
    });
  }

  function renderShowcase() {
    const isStyle = selectedId === 'style';
    const isApex = selectedId === 'apex';
    equipWrap.style.display = (isStyle || isApex) ? 'none' : 'flex';
    apexWrap.style.display = isApex ? 'flex' : 'none';
    styleWrap.style.display = isStyle ? 'flex' : 'none';
    if (isApex) {
      renderApexPanel();
      return;
    }
    if (isStyle) {
      renderStylePanel();
      return;
    }
    const def = UPGRADE_BY_ID[selectedId] ?? UPGRADES[0];
    const ownedLv = progression.levels[def.id] ?? 0;
    const maxLv = def.levels.length - 1;
    previewLevel = Math.max(0, Math.min(maxLv, previewLevel));
    const spec = def.levels[previewLevel];
    const isInstalled = previewLevel === ownedLv;
    const isOwned = previewLevel <= ownedLv;
    const isNext = previewLevel === ownedLv + 1;
    const affordable = isNext && progression.canAfford(spec.cost);

    // Update 3D turntable model
    viewer3D.show(def.id, previewLevel);

    // Viewport overlay header
    vpCatEl.textContent = `${def.name} · Level ${previewLevel} of ${maxLv}`;
    vpTitleEl.textContent = spec.title;
    vpStatusEl.className = 'gl-gar-vp-status';
    if (isInstalled) {
      vpStatusEl.textContent = 'Equipped';
      vpStatusEl.classList.add('equipped');
    } else if (isOwned) {
      vpStatusEl.textContent = 'Owned Tier';
      vpStatusEl.classList.add('owned');
    } else if (affordable) {
      vpStatusEl.textContent = 'Ready to Install';
      vpStatusEl.classList.add('ready');
    } else if (isNext) {
      vpStatusEl.textContent = 'Next Unlock';
      vpStatusEl.classList.add('next');
    } else {
      vpStatusEl.textContent = `Requires Lv ${previewLevel - 1}`;
      vpStatusEl.classList.add('locked');
    }

    // Level selector tabs (Lv 0 .. Lv max)
    levelsEl.innerHTML = '';
    def.levels.forEach((lvSpec, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === previewLevel ? 'true' : 'false');
      const stateCls = idx === ownedLv ? 'equipped' : idx < ownedLv ? 'owned' : idx === ownedLv + 1 ? 'next' : 'locked';
      btn.className = `gl-gar-lv-tab ${stateCls}${idx === previewLevel ? ' active' : ''}`;
      btn.dataset.lv = String(idx);
      const shortName = lvSpec.title.replace(/^Stock\s+/i, '');
      btn.innerHTML = `
        <span class="gl-gar-lv-top">
          <b>Lv ${idx}</b>
          <i class="gl-gar-lv-dot"></i>
        </span>
        <span class="gl-gar-lv-name">${shortName}</span>`;
      btn.addEventListener('click', () => {
        previewLevel = idx;
        renderSpecs();
        renderShowcase();
      });
      levelsEl.appendChild(btn);
    });

    // Bottom detail copy & action button
    detailDescEl.textContent = spec.desc;
    detailCostsEl.innerHTML = spec.cost && !isOwned ? formatCost(spec.cost) : '';

    detailActEl.innerHTML = '';
    if (isInstalled) {
      if (ownedLv < maxLv) {
        const jump = document.createElement('button');
        jump.type = 'button';
        jump.className = 'gl-gar-install secondary';
        jump.textContent = `Preview Lv ${ownedLv + 1} →`;
        jump.addEventListener('click', () => {
          previewLevel = ownedLv + 1;
          renderSpecs();
          renderShowcase();
        });
        detailActEl.appendChild(jump);
      } else {
        detailActEl.innerHTML = '<div class="gl-gar-max">Fully Upgraded</div>';
      }
    } else if (isOwned) {
      detailActEl.innerHTML = '<div class="gl-gar-badge-done">Superseded by Higher Tier</div>';
    } else if (isNext) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gl-gar-install';
      btn.dataset.up = def.id;
      btn.disabled = !affordable;
      btn.textContent = affordable ? `Install Lv ${previewLevel}` : 'Need More Materials';
      btn.addEventListener('click', () => {
        const res = progression.installUpgrade(def.id);
        if (res) {
          previewLevel = res.level;
          onUpgrade?.(res);
          renderModal();
        }
      });
      detailActEl.appendChild(btn);
    } else {
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'gl-gar-install secondary';
      jump.textContent = `View Next Unlock (Lv ${ownedLv + 1})`;
      jump.addEventListener('click', () => {
        previewLevel = ownedLv + 1;
        renderSpecs();
        renderShowcase();
      });
      detailActEl.appendChild(jump);
    }
  }

  function renderModal() {
    for (const k of ['scrap', 'ore', 'relic', 'apex']) {
      walletEls[k].textContent = String(progression.materials[k] ?? 0);
    }
    renderSpecs();
    renderNav();
    renderShowcase();
  }

  function refresh() {
    renderStrip();
    if (open) renderModal();
  }

  function openModal() {
    if (open) return true;
    open = true;
    confirmReset = false;
    resetBtn.textContent = 'Reset Expedition';
    // Auto-focus an affordable upgrade category if one is ready, otherwise keep last selected
    const firstReady = UPGRADES.find((u) => progression.canUpgrade(u.id));
    if (firstReady) selectedId = firstReady.id;
    previewLevel = defaultPreviewFor(selectedId);
    modal.classList.add('open');
    document.body.classList.add('gl-garage-open');
    renderModal();
    viewer3D.start();
    return true;
  }

  function closeModal() {
    if (!open) return;
    open = false;
    viewer3D.stop();
    modal.classList.remove('open');
    document.body.classList.remove('gl-garage-open');
  }

  function toggle() {
    return open ? (closeModal(), false) : openModal();
  }

  strip.addEventListener('pointerdown', (e) => e.stopPropagation());
  strip.addEventListener('click', (e) => {
    e.stopPropagation();
    onGesture?.();
    toggle();
    strip.blur();
  });

  modal.addEventListener('pointerdown', (e) => e.stopPropagation());
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  closeBtn.addEventListener('click', closeModal);
  resetBtn.addEventListener('click', () => {
    if (!confirmReset) {
      confirmReset = true;
      resetBtn.textContent = 'Confirm Reset?';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { confirmReset = false; resetBtn.textContent = 'Reset Expedition'; }, 3500);
      return;
    }
    confirmReset = false;
    resetBtn.textContent = 'Reset Expedition';
    progression.reset();
    onReset?.();
    closeModal();
  });

  progression.onChange(() => refresh());
  refresh();

  return {
    toggle,
    open: openModal,
    close: closeModal,
    refresh,
    get isOpen() { return open; },
  };
}
