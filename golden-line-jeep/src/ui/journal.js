// Expedition Journal & Contracts Overlay (J): displays available & active Town Expedition Contracts,
// lifetime driving telemetry, and exploration milestones.
import { MATERIALS } from '../game/progression.js';

export function createJournal({ enabled, progression, missions, onGesture, onAcceptContract, onAbandonContract }) {
  if (!enabled) {
    return { toggle() { return false; }, open() {}, close() {}, refresh() {}, get isOpen() { return false; } };
  }

  let open = false;
  let activeTab = 'contracts'; // 'contracts' | 'stats'

  const overlay = document.createElement('div');
  overlay.id = 'gl-journal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Expedition Journal & Contracts');
  overlay.innerHTML = `
    <div class="gl-jrn-shell">
      <div class="gl-jrn-head">
        <div>
          <div class="gl-jrn-kicker">THE GOLDEN LINE · FIELD LOG</div>
          <h2 class="gl-jrn-title">Expedition Journal</h2>
        </div>
        <div class="gl-jrn-tabs">
          <button type="button" class="gl-jrn-tab active" data-tab="contracts">Contracts</button>
          <button type="button" class="gl-jrn-tab" data-tab="stats">Logbook</button>
        </div>
        <button type="button" class="gl-map-btn gl-jrn-close">Close · J</button>
      </div>
      <div class="gl-jrn-body"></div>
      <div class="gl-jrn-foot">
        <span>Accept contracts to earn bonus materials · Press E to Winch · X for Diff Lock · K to Honk</span>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const bodyEl = overlay.querySelector('.gl-jrn-body');
  const tabBtns = [...overlay.querySelectorAll('.gl-jrn-tab')];
  const closeBtn = overlay.querySelector('.gl-jrn-close');

  function formatReward(rew) {
    return Object.entries(rew || {}).map(([k, n]) =>
      `<span class="gl-cost"><i style="background:${MATERIALS[k]?.color || '#e8b864'}"></i>+${n} ${MATERIALS[k]?.short || k}</span>`,
    ).join('');
  }

  function render() {
    tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));
    const st = progression.stats;

    if (activeTab === 'contracts') {
      const cur = missions.activeContract;
      const avail = missions.availableContracts || [];
      let html = '';
      if (cur) {
        const m = Math.floor(cur.remaining / 60);
        const s = String(Math.floor(cur.remaining % 60)).padStart(2, '0');
        html += `
          <div class="gl-jrn-active">
            <div class="gl-jrn-card-top">
              <span class="gl-jrn-badge active">ACTIVE · ${cur.badge}</span>
              <span class="gl-jrn-timer">${m}:${s} remaining</span>
            </div>
            <h3>${cur.title}</h3>
            <p>${cur.desc}</p>
            <div class="gl-jrn-card-bot">
              <div class="gl-jrn-rew">${formatReward(cur.reward)}</div>
              <button type="button" class="gl-jrn-btn danger" data-abandon="1">Abandon</button>
            </div>
          </div>`;
      }
      html += `<div class="gl-jrn-sec-title">Available Expedition Contracts</div><div class="gl-jrn-grid">`;
      for (const c of avail) {
        const isCur = cur && cur.id === c.id;
        html += `
          <div class="gl-jrn-card">
            <div class="gl-jrn-card-top">
              <span class="gl-jrn-badge">${c.badge}</span>
              <span class="gl-jrn-meta">${Math.floor(c.timeLimit / 60)}m ${c.timeLimit % 60}s</span>
            </div>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
            <div class="gl-jrn-card-bot">
              <div class="gl-jrn-rew">${formatReward(c.reward)}</div>
              <button type="button" class="gl-jrn-btn" data-accept="${c.id}" ${isCur ? 'disabled' : ''}>${isCur ? 'Active' : 'Accept'}</button>
            </div>
          </div>`;
      }
      html += `</div>`;
      bodyEl.innerHTML = html;

      bodyEl.querySelectorAll('[data-accept]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onGesture?.();
          onAcceptContract?.(btn.dataset.accept);
          close();
        });
      });
      bodyEl.querySelector('[data-abandon]')?.addEventListener('click', () => {
        onGesture?.();
        onAbandonContract?.();
        render();
      });
    } else {
      const milestones = [
        { name: 'Valley Wanderer', desc: 'Drive 5 km across The Golden Line', done: st.distanceKm >= 5 },
        { name: 'Off-Road Pioneer', desc: 'Drive 2 km off the paved highway', done: st.offroadKm >= 2 },
        { name: 'River Crosser', desc: 'Ford water deeper than 0.65 m', done: st.deepestFordM >= 0.65 },
        { name: 'Expedition Contractor', desc: 'Complete your first Town Contract', done: st.contractsDone >= 1 },
        { name: 'Scenic Surveyor', desc: 'Discover 3 Scenic Overlooks', done: progression.viewpoints.size >= 3 },
      ];
      bodyEl.innerHTML = `
        <div class="gl-jrn-medals">
          <div class="gl-jrn-stat"><b>${st.distanceKm.toFixed(1)} km</b><span>Total Distance</span></div>
          <div class="gl-jrn-stat"><b>${st.offroadKm.toFixed(1)} km</b><span>Off-Road Driven</span></div>
          <div class="gl-jrn-stat"><b>${Math.round(st.maxElevM)} m</b><span>Highest Elevation</span></div>
          <div class="gl-jrn-stat"><b>${st.deepestFordM.toFixed(2)} m</b><span>Deepest Crossing</span></div>
          <div class="gl-jrn-stat"><b>${st.contractsDone}</b><span>Contracts Done</span></div>
          <div class="gl-jrn-stat"><b>${progression.viewpoints.size}</b><span>Overlooks Found</span></div>
        </div>
        <div class="gl-jrn-sec-title">Expedition Milestones</div>
        <div class="gl-jrn-list">
          ${milestones.map((m) => `
            <div class="gl-jrn-row${m.done ? ' done' : ''}">
              <div><strong>${m.name}</strong><small>${m.desc}</small></div>
              <span class="gl-jrn-badge${m.done ? ' active' : ''}">${m.done ? 'UNLOCKED' : 'LOCKED'}</span>
            </div>`).join('')}
        </div>`;
    }
  }

  tabBtns.forEach((b) => b.addEventListener('click', () => {
    onGesture?.();
    activeTab = b.dataset.tab;
    render();
  }));
  closeBtn.addEventListener('click', () => close());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  function setOpen(next) {
    open = next;
    overlay.classList.toggle('open', open);
    if (open) render();
  }
  function close() { setOpen(false); }
  function openModal(tab = null) {
    if (tab) activeTab = tab;
    setOpen(true);
  }
  function toggle() { setOpen(!open); return open; }

  return {
    toggle,
    open: openModal,
    close,
    refresh() { if (open) render(); },
    get isOpen() { return open; },
  };
}
