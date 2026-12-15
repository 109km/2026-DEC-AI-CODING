import './styles.css';
import { ANKLET_COLLECTION } from './data/collection';
import { SCANNER_TOTAL_W, WebGLStage } from './engine/WebGLStage';

const appEl = document.getElementById('app') as HTMLDivElement;
const canvas = document.getElementById('stage-canvas') as HTMLCanvasElement;
const loaderEl = document.getElementById('stage-loader') as HTMLDivElement;

const brandBtn = document.getElementById('brand-btn') as HTMLButtonElement;
const btnLighting = document.getElementById('btn-lighting') as HTMLButtonElement;
const btnMaps = document.getElementById('btn-maps') as HTMLButtonElement;
const btnBag = document.getElementById('btn-bag') as HTMLButtonElement;
const bagCountEl = document.getElementById('bag-count') as HTMLSpanElement;

const trayEl = document.getElementById('anklet-tray') as HTMLDivElement;
const trayCaptionEl = document.getElementById('tray-caption') as HTMLDivElement;
const btnToggleAll = document.getElementById('btn-toggle-all') as HTMLButtonElement;

const mapHudEl = document.getElementById('map-hud') as HTMLDivElement;
const mapLabelPhoto = document.getElementById('map-label-photo') as HTMLDivElement;
const mapDividerHandle = document.getElementById('map-divider-handle') as HTMLDivElement;
const mapReadout = document.getElementById('map-readout') as HTMLDivElement;
const mapStripTags = Array.from(
  document.querySelectorAll<HTMLSpanElement>('.map-strip-tag')
);

const hoverPill = document.getElementById('hover-pill') as HTMLDivElement;
const hoverPillName = document.getElementById('hover-pill-name') as HTMLSpanElement;

const detailOverlay = document.getElementById('detail-overlay') as HTMLElement;
const detailTitle = document.getElementById('detail-title') as HTMLHeadingElement;
const detailDesc = document.getElementById('detail-desc') as HTMLParagraphElement;
const specMetal = document.getElementById('spec-metal') as HTMLElement;
const specStones = document.getElementById('spec-stones') as HTMLElement;
const specView = document.getElementById('spec-view') as HTMLElement;
const specPrice = document.getElementById('spec-price') as HTMLElement;
const btnPurchase = document.getElementById('btn-purchase') as HTMLButtonElement;
const btnShowStack = document.getElementById('btn-show-stack') as HTMLButtonElement;
const btnReturnAnkle = document.getElementById('btn-return-ankle') as HTMLButtonElement;
const btnPrevItem = document.getElementById('btn-prev-item') as HTMLButtonElement;
const btnNextItem = document.getElementById('btn-next-item') as HTMLButtonElement;
const detailCounter = document.getElementById('detail-counter') as HTMLSpanElement;

const bagDialog = document.getElementById('bag-dialog') as HTMLDialogElement;
const btnCloseBag = document.getElementById('btn-close-bag') as HTMLButtonElement;
const bagItemsEl = document.getElementById('bag-items') as HTMLDivElement;
const bagSubtotalEl = document.getElementById('bag-subtotal') as HTMLSpanElement;
const btnCheckout = document.getElementById('btn-checkout') as HTMLButtonElement;
const bagStatusEl = document.getElementById('bag-status') as HTMLParagraphElement;

const stage = new WebGLStage(canvas);

let isEvening = false;
let isInspectorOpen = false;
let isDraggingWipe = false;
let isOrbitDragging = false;
let orbitStart: [number, number] = [0, 0];
let orbitBase: [number, number] = [0, 0];

const bagIds: string[] = [];

// ---------------------------------------------------------------------------
// Tray Rendering & Sync
// ---------------------------------------------------------------------------
const trayButtons: HTMLButtonElement[] = [];

function buildTray(): void {
  trayEl.innerHTML = '';
  trayButtons.length = 0;

  ANKLET_COLLECTION.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tray-item';
    btn.setAttribute('aria-pressed', String(stage.worn[idx]));
    btn.setAttribute('aria-label', `Toggle ${item.name}`);

    const img = document.createElement('img');
    img.src = item.assets.thumb;
    img.alt = item.name;
    img.draggable = false;

    const inspectDot = document.createElement('span');
    inspectDot.className = 'tray-inspect-dot';
    inspectDot.textContent = '↗';
    inspectDot.title = `Inspect ${item.name} in 4K Macro`;
    inspectDot.addEventListener('click', (e) => {
      e.stopPropagation();
      void enterDetailMode(idx);
    });

    btn.appendChild(img);
    btn.appendChild(inspectDot);

    btn.addEventListener('mouseenter', () => {
      stage.hoveredAnkletIndex = idx;
      stage.prefetchSoloHD(idx);
      trayCaptionEl.textContent = `${item.name} · ${item.priceFormatted}`;
    });
    btn.addEventListener('mouseleave', () => {
      if (stage.hoveredAnkletIndex === idx) stage.hoveredAnkletIndex = -1;
      trayCaptionEl.textContent = '';
    });
    btn.addEventListener('click', () => {
      stage.worn[idx] = !stage.worn[idx];
      stage.rebuildComposites(false);
      syncTrayUI();
    });

    trayEl.appendChild(btn);
    trayButtons.push(btn);
  });

  syncTrayUI();
}

function syncTrayUI(): void {
  const wornCount = stage.worn.filter(Boolean).length;
  trayButtons.forEach((btn, idx) => {
    btn.setAttribute('aria-pressed', String(stage.worn[idx]));
  });
  btnToggleAll.textContent = wornCount === 0 ? 'Wear all' : 'Clear all';
}

// ---------------------------------------------------------------------------
// Theme, Inspector Wipe & Detail Modes
// ---------------------------------------------------------------------------
function setEveningMode(next: boolean): void {
  isEvening = next;
  stage.setEvening(next ? 1 : 0);
  appEl.dataset.theme = next ? 'evening' : 'day';
  btnLighting.setAttribute('aria-pressed', String(next));
}

function syncMapHudLayout(): void {
  const w = window.innerWidth;
  const xPx = Math.round(stage.wipeX * w);
  mapDividerHandle.style.left = `${xPx}px`;
  mapLabelPhoto.style.left = `${Math.max(115, xPx)}px`;

  // 4 equal scanner bands of total width SCANNER_TOTAL_W (44% of screen)
  const stripW = SCANNER_TOTAL_W * w * 0.25;
  mapStripTags.forEach((tag, i) => {
    const center = xPx + stripW * (i + 0.5);
    tag.style.left = `${center}px`;
    tag.style.opacity = stripW > 50 ? '1' : '0';
  });
}

function setInspectorMode(open: boolean): void {
  isInspectorOpen = open;
  appEl.dataset.inspector = open ? 'on' : 'off';
  stage.setInspector(open ? 1 : 0);
  btnMaps.setAttribute('aria-pressed', String(open));
  mapHudEl.classList.toggle('is-visible', open);
  mapHudEl.setAttribute('aria-hidden', String(!open));
  if (open) {
    syncMapHudLayout();
    hideHoverPill();
  }
}

function enterDetailMode(index: number): void {
  setInspectorMode(false);
  hideHoverPill();
  appEl.dataset.mode = 'detail';
  detailOverlay.setAttribute('aria-hidden', 'false');

  const item = ANKLET_COLLECTION[index];
  detailOverlay.dataset.align = item.detailAlign;
  detailTitle.textContent = item.name;
  detailDesc.textContent = item.description;
  specMetal.textContent = item.metal;
  specStones.textContent = item.stones;
  specView.textContent = item.viewLabel;
  specPrice.textContent = item.priceFormatted;
  detailCounter.textContent = `${index + 1} / ${ANKLET_COLLECTION.length}`;
  btnShowStack.textContent = 'Show with stack';

  stage.openDetail(index, false);
}

function exitDetailMode(): void {
  appEl.dataset.mode = 'hero';
  detailOverlay.setAttribute('aria-hidden', 'true');
  stage.returnToHero();
}

function hideHoverPill(): void {
  hoverPill.classList.remove('is-visible');
  appEl.classList.remove('is-hovering-item');
}

// ---------------------------------------------------------------------------
// Atelier Bag Drawer
// ---------------------------------------------------------------------------
function renderBag(): void {
  if (bagIds.length === 0) {
    bagCountEl.hidden = true;
    bagItemsEl.innerHTML =
      '<p class="bag-empty">Your atelier bag is empty. Select any piece in macro view to reserve it.</p>';
    bagSubtotalEl.textContent = '$0';
    return;
  }

  bagCountEl.hidden = false;
  bagCountEl.textContent = String(bagIds.length);

  let subtotal = 0;
  bagItemsEl.innerHTML = '';

  bagIds.forEach((id, listIdx) => {
    const item = ANKLET_COLLECTION.find((a) => a.id === id);
    if (!item) return;
    subtotal += item.price;

    const row = document.createElement('div');
    row.className = 'bag-row';
    row.innerHTML = `
      <img src="${item.assets.thumb}" alt="${item.name}" />
      <div>
        <div class="bag-row-title">${item.name}</div>
        <div class="bag-row-meta">${item.metal} · <span class="tabular">${item.priceFormatted}</span></div>
      </div>
      <button type="button" class="bag-remove" aria-label="Remove ${item.name}">Remove</button>
    `;
    row.querySelector('.bag-remove')!.addEventListener('click', () => {
      bagIds.splice(listIdx, 1);
      bagStatusEl.textContent = '';
      renderBag();
    });
    bagItemsEl.appendChild(row);
  });

  bagSubtotalEl.textContent = `$${subtotal.toLocaleString('en-US')}`;
}

// ---------------------------------------------------------------------------
// Event Wiring
// ---------------------------------------------------------------------------
brandBtn.addEventListener('click', () => {
  if (stage.mode === 'detail') exitDetailMode();
  if (isInspectorOpen) setInspectorMode(false);
});

btnLighting.addEventListener('pointerenter', () => void stage.prefetchEvening());
btnLighting.addEventListener('focus', () => void stage.prefetchEvening());
btnLighting.addEventListener('click', () => setEveningMode(!isEvening));
btnMaps.addEventListener('click', () => setInspectorMode(!isInspectorOpen));

btnToggleAll.addEventListener('click', () => {
  const anyWorn = stage.worn.some(Boolean);
  stage.worn = stage.worn.map(() => !anyWorn);
  stage.rebuildComposites(false);
  syncTrayUI();
});

btnReturnAnkle.addEventListener('click', () => exitDetailMode());

btnShowStack.addEventListener('click', () => {
  const nextStack = !stage.detailShowStack;
  if (nextStack && !stage.worn[stage.activeDetailIndex]) {
    stage.worn[stage.activeDetailIndex] = true;
    stage.rebuildComposites(false);
    syncTrayUI();
  }
  stage.setDetailShowStack(nextStack);
  btnShowStack.textContent = nextStack ? 'Solo piece' : 'Show with stack';
});

btnPurchase.addEventListener('click', () => {
  const item = ANKLET_COLLECTION[stage.activeDetailIndex];
  bagIds.push(item.id);
  bagStatusEl.textContent = '';
  renderBag();
  bagDialog.showModal();
});

btnPrevItem.addEventListener('click', () => {
  const prev = (stage.activeDetailIndex - 1 + ANKLET_COLLECTION.length) % ANKLET_COLLECTION.length;
  void enterDetailMode(prev);
});

btnNextItem.addEventListener('click', () => {
  const next = (stage.activeDetailIndex + 1) % ANKLET_COLLECTION.length;
  void enterDetailMode(next);
});

btnBag.addEventListener('click', () => {
  renderBag();
  bagDialog.showModal();
});

btnCloseBag.addEventListener('click', () => bagDialog.close());
bagDialog.addEventListener('click', (e) => {
  if (e.target === bagDialog) bagDialog.close();
});

btnCheckout.addEventListener('click', () => {
  if (bagIds.length === 0) return;
  bagStatusEl.textContent = 'Private atelier reservation noted. Our concierge will follow up shortly.';
});

// Wipe divider dragging
mapDividerHandle.addEventListener('pointerdown', (e) => {
  isDraggingWipe = true;
  mapDividerHandle.setPointerCapture(e.pointerId);
});
window.addEventListener('pointermove', (e) => {
  if (isDraggingWipe) {
    stage.wipeX = Math.min(1 - SCANNER_TOTAL_W - 0.02, Math.max(0.06, e.clientX / Math.max(window.innerWidth, 1)));
    syncMapHudLayout();
    return;
  }

  // Normalized -1..1 pointer for 2.5D parallax & dynamic point-light relighting
  const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
  const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
  stage.targetPointer = [nx, ny];

  if (stage.mode === 'detail') {
    if (isOrbitDragging) {
      const dx = (e.clientX - orbitStart[0]) / Math.max(window.innerWidth * 0.35, 1);
      const dy = (e.clientY - orbitStart[1]) / Math.max(window.innerHeight * 0.35, 1);
      stage.targetOrbit = [
        Math.max(-1, Math.min(1, orbitBase[0] + dx)),
        Math.max(-1, Math.min(1, orbitBase[1] + dy)),
      ];
    } else {
      stage.targetOrbit = [nx * 0.45, ny * 0.45];
    }
    if (isInspectorOpen) {
      const hit = stage.sampleAtClientPoint(e.clientX, e.clientY);
      if (hit) mapReadout.textContent = `${hit.depthMeters.toFixed(2)} m / ${hit.surfaceName}`;
    }
    return;
  }

  // Hero Mode: O(1) depth & segmentation sampling from perception maps
  const hit = stage.sampleAtClientPoint(e.clientX, e.clientY);
  if (!hit) return;

  if (isInspectorOpen) {
    mapReadout.textContent = `${hit.depthMeters.toFixed(2)} m / ${hit.surfaceName}`;
    hideHoverPill();
    return;
  }

  // Direct-on-photo anklet hover hit-testing (only when hovering canvas directly)
  if (e.target === canvas && hit.ankletIndex >= 0) {
    stage.hoveredAnkletIndex = hit.ankletIndex;
    stage.prefetchSoloHD(hit.ankletIndex);
    hoverPillName.textContent = ANKLET_COLLECTION[hit.ankletIndex].name;
    hoverPill.style.left = `${e.clientX}px`;
    hoverPill.style.top = `${e.clientY}px`;
    hoverPill.classList.add('is-visible');
    appEl.classList.add('is-hovering-item');
  } else if (e.target === canvas) {
    stage.hoveredAnkletIndex = -1;
    hideHoverPill();
  }
});

window.addEventListener('pointerup', () => {
  isDraggingWipe = false;
  if (isOrbitDragging) {
    isOrbitDragging = false;
    appEl.classList.remove('is-dragging');
  }
});

// Canvas interactions: click worn anklet to open 4K macro, drag in macro to orbit
canvas.addEventListener('pointerdown', (e) => {
  if (stage.mode === 'detail') {
    isOrbitDragging = true;
    orbitStart = [e.clientX, e.clientY];
    orbitBase = [...stage.targetOrbit];
    appEl.classList.add('is-dragging');
    return;
  }

  if (isInspectorOpen) return;
  const hit = stage.sampleAtClientPoint(e.clientX, e.clientY);
  if (hit && hit.ankletIndex >= 0) {
    void enterDetailMode(hit.ankletIndex);
  }
});

window.addEventListener('resize', () => {
  if (isInspectorOpen) syncMapHudLayout();
});

window.addEventListener('keydown', (e) => {
  if (bagDialog.open) return;
  if (e.key === 'Escape') {
    if (stage.mode === 'detail') exitDetailMode();
    else if (isInspectorOpen) setInspectorMode(false);
  } else if (e.key.toLowerCase() === 'l') {
    setEveningMode(!isEvening);
  } else if (e.key.toLowerCase() === 'm') {
    setInspectorMode(!isInspectorOpen);
  } else if (stage.mode === 'detail' && e.key === 'ArrowRight') {
    btnNextItem.click();
  } else if (stage.mode === 'detail' && e.key === 'ArrowLeft') {
    btnPrevItem.click();
  }
});

// Boot
async function boot(): Promise<void> {
  buildTray();
  renderBag();
  try {
    await stage.init();
    await document.fonts.ready;
  } finally {
    loaderEl.classList.add('is-ready');
  }
}

void boot();
