import { DISHES } from './dishes.js?v=20261215loader';

// ============================================================================
// Constants & 9-Step Sequential Multi-Layer Track
// ============================================================================
const ASSET_VER = '20261215loader';
const COVER_EXIT_START = 0.010;
const COVER_EXIT_END = 0.095;
const HEADER_REVEAL_P = 0.055;

const NUM_STEPS = 9;
const STEPS_START_P = 0.095;
const STEP_SPAN_P = (1.0 - STEPS_START_P) / NUM_STEPS; // ~0.10055 per step

// Helper: step k owns [startP, endP]. All layers finish entering by localP = 0.54
// and hold 100% crystal-clear through localP = 0.90 (rest showcase sits at 0.70).
const STEP_TRACK = Array.from({ length: NUM_STEPS }, (_, i) => {
  const pStart = STEPS_START_P + i * STEP_SPAN_P;
  const pEnd = i === NUM_STEPS - 1 ? 1.0 : STEPS_START_P + (i + 1) * STEP_SPAN_P;
  const pCenter = pStart + (pEnd - pStart) * 0.70;
  const pEntry = pStart + (pEnd - pStart) * 0.02;
  return { index: i, pStart, pEnd, pCenter, pEntry };
});

const CANVAS_W = 2560;
const CANVAS_H = 1440;
const FX_W = 1440;
const FX_H = 810;

// ============================================================================
// URL / QA Flags & State
// ============================================================================
const params = new URLSearchParams(window.location.search);
const IS_SCREENSHOT = params.get('screenshot') === '1';
const FORCE_REDUCED_MOTION =
  params.get('reducedMotion') === '1' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_COARSE_POINTER = window.matchMedia('(pointer: coarse)').matches;

const initDishNum = Number(params.get('dish') || '1');
const initLang = params.get('lang') === 'zh' ? 'zh' : 'en';
const initP = params.has('p') ? clamp01(Number(params.get('p'))) : 0;

if (IS_SCREENSHOT) {
  document.body.classList.add('screenshot-mode');
}

const state = {
  dishIdx: Number.isFinite(initDishNum) && initDishNum >= 1 && initDishNum <= DISHES.length ? initDishNum - 1 : 0,
  lang: initLang,
  targetP: initP,
  currentP: initP,
  pointerTargetX: 0,
  pointerTargetY: 0,
  pointerX: 0,
  pointerY: 0,
  lastPointerMoveMs: 0,
  autoPlaying: false,
  autoPauseTimer: 0,
  autoPausedStep: -1,
  // Short cinematic glide when user clicks a step rail dot or switches dish
  stepPlayback: null, // { fromP, toP, startMs, durationMs }
  lastStepIndex: -1,
  manifest: null,
  bootReady: false,
};

// Image cache: src -> HTMLImageElement
const spriteCache = new Map();
const dishPreloadPromises = new Map();

// ============================================================================
// DOM References
// ============================================================================
const dom = {
  loader: document.getElementById('stage-loader'),
  loaderFill: document.getElementById('loader-fill'),
  loaderPct: document.getElementById('loader-pct'),
  loaderStatus: document.getElementById('loader-status'),
  loaderDishPills: Array.from(document.querySelectorAll('.loader-dish-pill')),
  header: document.getElementById('site-header'),
  brandHomeBtn: document.getElementById('brand-home-btn'),
  dishTabs: document.getElementById('dish-tabs'),
  autoplayBtn: document.getElementById('autoplay-btn'),
  autoplayLabel: document.getElementById('autoplay-label'),
  langBtn: document.getElementById('lang-btn'),
  recipeOpenBtn: document.getElementById('recipe-open-btn'),

  heroScene: document.getElementById('hero-scene'),
  heroMid: document.getElementById('hero-mid'),
  heroNearLeft: document.getElementById('hero-near-left'),
  heroNearRight: document.getElementById('hero-near-right'),
  coverTitleLayer: document.getElementById('cover-title-layer'),
  coverTagline: document.getElementById('cover-tagline'),

  foodCanvas: document.getElementById('food-canvas'),
  fxCanvas: document.getElementById('fx-canvas'),

  stepCard: document.getElementById('step-card'),
  stepDishName: document.getElementById('step-dish-name'),
  stepPhaseLabel: document.getElementById('step-phase-label'),
  stepTitleZh: document.getElementById('step-title-zh'),
  stepTitleEn: document.getElementById('step-title-en'),
  stepBody: document.getElementById('step-body'),
  stepFlavorHeading: document.getElementById('step-flavor-heading'),
  stepSeasoning: document.getElementById('step-seasoning'),
  stepTip: document.getElementById('step-tip'),
  stepSpecs: document.getElementById('step-specs'),

  finaleOverlay: document.getElementById('finale-overlay'),
  finaleDishLabel: document.getElementById('finale-dish-label'),
  finaleHighlights: document.getElementById('finale-highlights'),
  finaleTitleZh: document.getElementById('finale-title-zh'),
  finaleTitleEn: document.getElementById('finale-title-en'),
  finaleBody: document.getElementById('finale-body'),
  finaleRecipeBtn: document.getElementById('finale-recipe-btn'),
  finaleNextBtn: document.getElementById('finale-next-btn'),

  stepRail: document.getElementById('step-rail'),
  railTrack: document.getElementById('rail-track'),
  dishDock: document.getElementById('dish-dock'),

  recipeDialog: document.getElementById('recipe-dialog'),
  recipeCloseBtn: document.getElementById('recipe-close-btn'),
  dialogRegion: document.getElementById('dialog-region'),
  dialogTitle: document.getElementById('dialog-dish-title'),
  dialogMeta: document.getElementById('dialog-meta'),
  dialogIngHeading: document.getElementById('dialog-ing-heading'),
  dialogIngredients: document.getElementById('dialog-ingredients'),
  dialogMistakesHeading: document.getElementById('dialog-mistakes-heading'),
  dialogMistakes: document.getElementById('dialog-mistakes'),
  dialogMethodHeading: document.getElementById('dialog-method-heading'),
  dialogMethod: document.getElementById('dialog-method'),
  dialogDishSwitcher: document.getElementById('dialog-dish-switcher'),
};

// Transparent alpha canvas floating directly over the permanent 4K hero-scene studio backdrop!
const foodCtx = dom.foodCanvas.getContext('2d', { alpha: true });
foodCtx.imageSmoothingEnabled = true;
foodCtx.imageSmoothingQuality = 'high';
const fxCtx = dom.fxCanvas.getContext('2d');

// ============================================================================
// Easing & Math Helpers
// ============================================================================
function clamp01(v) {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function quintic(t) {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutQuart(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

function easeOutBack(t) {
  const x = clamp01(t);
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeInOutQuad(t) {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function getMaxScroll() {
  return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

function scrollToP(p, smooth = true) {
  const clamped = clamp01(p);
  const top = Math.round(clamped * getMaxScroll());
  if (IS_SCREENSHOT || FORCE_REDUCED_MOTION || !smooth) {
    window.scrollTo({ top, behavior: 'auto' });
    state.targetP = clamped;
    state.currentP = clamped;
  } else {
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

// Smoothly animate a step's sequential layer-by-layer build when clicking a rail dot or switching dishes
function playStepBuildAnimation(stepIdx) {
  const st = STEP_TRACK[stepIdx];
  if (!st) return;
  if (IS_SCREENSHOT || FORCE_REDUCED_MOTION) {
    scrollToP(st.pCenter, false);
    return;
  }
  stopAutoPlay();
  scrollToP(st.pEntry, false);
  state.stepPlayback = {
    fromP: st.pEntry,
    toP: st.pCenter,
    startMs: performance.now(),
    durationMs: 1750,
  };
}

// Determine which step (0..8) is active and local progress localP in [0..1]
function getStepProgress(p) {
  if (p < STEPS_START_P - 0.015) {
    return { stepIdx: -1, localP: 0 };
  }
  const rel = (p - STEPS_START_P) / STEP_SPAN_P;
  const idx = Math.max(0, Math.min(NUM_STEPS - 1, Math.floor(rel)));
  const st = STEP_TRACK[idx];
  const localP = clamp01((p - st.pStart) / (st.pEnd - st.pStart));
  return { stepIdx: idx, localP };
}

// ============================================================================
// Sprite Preloader (Only ~1.8 MB per dish -> loads in <150ms!)
// ============================================================================
function loadSprite(src) {
  if (spriteCache.has(src)) return Promise.resolve(spriteCache.get(src));
  return new Promise((resolve) => {
    const img = new Image();
    img.src = `${src}?v=${ASSET_VER}`;
    img.onload = () => {
      spriteCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
  });
}

async function ensureDishLayersLoaded(dishId, onProgress) {
  if (!state.manifest) return;
  if (dishPreloadPromises.has(dishId)) {
    await dishPreloadPromises.get(dishId);
    onProgress?.(1);
    return;
  }
  const steps = state.manifest.dishes[dishId] || [];
  const urls = [];
  for (const st of steps) {
    for (const l of st.layers) {
      urls.push(l.src);
    }
  }
  let loaded = 0;
  const p = Promise.all(
    urls.map((u) =>
      loadSprite(u).then(() => {
        loaded++;
        onProgress?.(loaded / Math.max(1, urls.length));
      })
    )
  );
  dishPreloadPromises.set(dishId, p);
  await p;
}

// ============================================================================
// Sequential Multi-Layer Canvas Renderer (60fps True Layer-by-Layer Choreography!)
// ============================================================================
function drawLayerWithChoreography(layer, localP, isLastStep, px, py, exitOverride) {
  const img = spriteCache.get(layer.src);
  if (!img) return;

  // 1. Entrance progress [0..1] for THIS specific layer in sequential cooking order
  const enterT = FORCE_REDUCED_MOTION
    ? smoothstep(0.0, 0.12, localP)
    : clamp01((localP - layer.tStart) / Math.max(0.05, layer.tEnd - layer.tStart));

  if (enterT <= 0.002) return;

  // 2. Exit progress [0..1] ONLY near the very end of the step (localP > 0.90)
  //    so ladles, spoons, brushes, and streams stay 100% crystal-clear across 0.54..0.90!
  //    Step 9 Finale stays permanently assembled at p = 1.0
  let exitT = 0;
  if (exitOverride !== undefined) {
    exitT = exitOverride;
  } else if (!isLastStep && localP > 0.90) {
    const gentleShift = (1.8 - Math.min(1.8, layer.depth)) * 0.008;
    exitT = clamp01((localP - (0.90 + gentleShift)) / 0.09);
  }

  const exitEase = quintic(exitT);
  const alpha = clamp01(easeOutCubic(Math.min(1, enterT * 1.55)) * (1 - exitEase));
  if (alpha <= 0.004) return;

  // 3. Per-layer physical entrance & exit transforms by role/anim
  let tx = 0;
  let ty = 0;
  let scale = 1;
  let rotDeg = 0;
  let clipFracY = 1; // 1 = full height; < 1 clips top-to-bottom for pouring streams!

  if (!FORCE_REDUCED_MOTION) {
    const anim = layer.anim;
    const eBack = easeOutBack(enterT);
    const eCubic = easeOutCubic(enterT);
    const eQuart = easeOutQuart(enterT);

    if (anim === 'vessel-rise') {
      ty = (1 - eBack) * 105 + exitEase * 48;
      scale = 0.94 + 0.06 * eCubic - exitEase * 0.03;
    } else if (anim === 'drop-in') {
      // Individual ingredients & items fly in smoothly from above with a gentle lateral arc and land onto the tray/board!
      const sideBias = ((layer.x + layer.w * 0.5) / CANVAS_W - 0.5) * 2; // -1 left .. +1 right
      tx = sideBias * (1 - eQuart) * 145 + sideBias * exitEase * 55;
      ty = -(1 - eBack) * 215 - exitEase * 65;
      rotDeg = -sideBias * (1 - eCubic) * 6.5;
      scale = 0.86 + 0.14 * eCubic - exitEase * 0.04;
    } else if (anim === 'side-left') {
      tx = -(1 - eBack) * 155 - exitEase * 75;
      ty = (1 - eCubic) * 24 + exitEase * 18;
      scale = 0.92 + 0.08 * eCubic;
    } else if (anim === 'side-right') {
      tx = (1 - eBack) * 155 + exitEase * 75;
      ty = (1 - eCubic) * 24 + exitEase * 18;
      scale = 0.92 + 0.08 * eCubic;
    } else if (anim === 'tool-descend') {
      ty = -(1 - eQuart) * 210 - exitEase * 95;
      rotDeg = -(1 - eCubic) * 6.5;
      scale = 0.96 + 0.04 * eCubic;
    } else if (anim === 'pour-stream') {
      // Progressive top-to-bottom liquid pour straight out of the pitcher/ladle spout with zero seam gap!
      clipFracY = Math.max(0.02, eCubic);
      ty = -exitEase * 28;
    } else if (anim === 'pour-descend') {
      // Intact pouring vessel + stream descends smoothly into pouring position
      ty = -(1 - eQuart) * 190 - exitEase * 85;
      rotDeg = -(1 - eCubic) * 5.0;
      clipFracY = Math.min(1, 0.42 + eCubic * 0.58);
    } else if (anim.startsWith('cascade')) {
      // Falling golden aspic cubes / tumbling ivory tofu / Sichuan peppercorn snow!
      ty = -(1 - eQuart) * 210 + exitEase * 55;
      scale = 0.88 + 0.12 * eCubic;
    } else if (anim === 'lift-up') {
      // Bamboo steamer lid or chopsticks lifting upward!
      ty = (1 - eQuart) * 115 - exitEase * 75;
      scale = 0.97 + 0.03 * eCubic;
    } else {
      ty = (1 - eCubic) * 60 + exitEase * 30;
    }

    // Subtle 2.5D pointer parallax proportional to each layer's real depth!
    tx += px * layer.depth * 14;
    ty += py * layer.depth * 8;
  }

  const cx = layer.x + layer.w * 0.5 + tx;
  const cy = layer.y + layer.h * 0.5 + ty;

  foodCtx.save();
  foodCtx.globalAlpha = alpha;
  foodCtx.translate(cx, cy);
  if (rotDeg !== 0) foodCtx.rotate((rotDeg * Math.PI) / 180);
  if (scale !== 1) foodCtx.scale(scale, scale);

  if (clipFracY < 0.999) {
    const visH = layer.h * clipFracY;
    foodCtx.beginPath();
    foodCtx.rect(-layer.w * 0.5, -layer.h * 0.5, layer.w, visH);
    foodCtx.clip();
  }

  foodCtx.drawImage(img, -layer.w * 0.5, -layer.h * 0.5, layer.w, layer.h);
  foodCtx.restore();
}

function renderSequentialLayers(p, dishId, px, py) {
  foodCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (!state.manifest || p < STEPS_START_P - 0.02) return;

  const { stepIdx, localP } = getStepProgress(p);
  if (stepIdx < 0) return;

  const dishSteps = state.manifest.dishes[dishId];
  if (!dishSteps || !dishSteps[stepIdx]) return;

  // Smooth overlap: if just entering Step k (localP < 0.10), allow Step k-1's fading tail to finish exiting cleanly
  if (stepIdx > 0 && localP < 0.08 && !FORCE_REDUCED_MOTION) {
    const prevExit = smoothstep(0.0, 0.08, localP);
    const prevLayers = dishSteps[stepIdx - 1].layers;
    for (const l of prevLayers) {
      drawLayerWithChoreography(l, 0.85, false, px, py, 0.7 + prevExit * 0.3);
    }
  }

  // Draw active step's layers ONE BY ONE in exact cooking order!
  const layers = dishSteps[stepIdx].layers;
  const isLastStep = stepIdx === NUM_STEPS - 1;
  for (const layer of layers) {
    drawLayerWithChoreography(layer, localP, isLastStep, px, py);
  }
}

// ============================================================================
// Live 60fps Subtle Atmospheric Micro-Physics (Steam, Embers, Flour, Motes)
// ============================================================================
const FX_PARTICLES = Array.from({ length: 34 }, (_, i) => ({
  x: 0.36 + ((i * 0.6180339887) % 0.28),
  y: 0.45 + ((i * 0.381966) % 0.32),
  phase: i * 1.37,
  life: (i % 10) / 10,
}));

function renderAtmosphericFx(timeSec, p, dish) {
  if (FORCE_REDUCED_MOTION || IS_SCREENSHOT) {
    fxCtx.clearRect(0, 0, FX_W, FX_H);
    return;
  }

  fxCtx.clearRect(0, 0, FX_W, FX_H);
  if (p < STEPS_START_P) return;

  const { stepIdx, localP } = getStepProgress(p);
  if (stepIdx < 0) return;
  const step = dish.steps[stepIdx] || dish.steps[0];
  const mode = step.fx || 'motes';
  const stageOpacity = smoothstep(0.18, 0.45, localP) * (stepIdx === NUM_STEPS - 1 ? 1 : 1 - smoothstep(0.86, 0.98, localP));
  if (stageOpacity <= 0.01) return;

  fxCtx.save();
  for (let i = 0; i < FX_PARTICLES.length; i++) {
    const pt = FX_PARTICLES[i];
    const age = (pt.life + timeSec * (mode === 'embers' ? 0.24 : 0.13)) % 1;
    const envelope = Math.sin(age * Math.PI);

    if (mode === 'steam') {
      if (i > 16) continue;
      const px = (0.43 + ((i * 0.083) % 0.14) + Math.sin(timeSec * 0.9 + pt.phase + age * 4) * 0.018) * FX_W;
      const py = (0.64 - age * 0.32) * FX_H;
      const rad = 24 + age * 52;
      const grad = fxCtx.createRadialGradient(px, py, 2, px, py, rad);
      const a = 0.08 * envelope * stageOpacity;
      grad.addColorStop(0, `rgba(250, 246, 240, ${a.toFixed(4)})`);
      grad.addColorStop(1, 'rgba(250, 246, 240, 0)');
      fxCtx.fillStyle = grad;
      fxCtx.beginPath();
      fxCtx.arc(px, py, rad, 0, Math.PI * 2);
      fxCtx.fill();
    } else if (mode === 'embers') {
      if (i > 22) continue;
      const px = (0.40 + ((i * 0.067) % 0.20) + Math.sin(timeSec * 1.6 + pt.phase) * 0.015) * FX_W;
      const py = (0.68 - age * 0.26) * FX_H;
      const rad = 1.6 + (i % 3) * 0.9;
      const a = 0.44 * envelope * stageOpacity;
      fxCtx.fillStyle = `rgba(222, 92, 34, ${a.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(px, py, rad, 0, Math.PI * 2);
      fxCtx.fill();
    } else if (mode === 'flour') {
      const px = (0.36 + ((i * 0.091) % 0.28) + Math.cos(timeSec * 0.55 + pt.phase) * 0.02) * FX_W;
      const py = (0.66 - age * 0.24) * FX_H;
      const rad = 1.2 + (i % 4) * 0.7;
      const a = 0.34 * envelope * stageOpacity;
      fxCtx.fillStyle = `rgba(252, 248, 242, ${a.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(px, py, rad, 0, Math.PI * 2);
      fxCtx.fill();
    } else {
      if (i > 18) continue;
      const px = (0.18 + ((i * 0.137) % 0.64) + Math.sin(timeSec * 0.3 + pt.phase) * 0.016) * FX_W;
      const py = (0.14 + ((i * 0.193) % 0.44) + Math.cos(timeSec * 0.25 + pt.phase) * 0.012) * FX_H;
      const rad = 1.1 + (i % 3) * 0.6;
      const a = 0.16 * envelope * stageOpacity;
      fxCtx.fillStyle = `rgba(255, 248, 236, ${a.toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.arc(px, py, rad, 0, Math.PI * 2);
      fxCtx.fill();
    }
  }
  fxCtx.restore();
}

// ============================================================================
// UI Population & Language Sync
// ============================================================================
function getDish() {
  return DISHES[state.dishIdx];
}

function buildDishTabs() {
  const shortEn = ['Peking Duck', 'Xiaolongbao', 'Mapo Tofu', 'Dongpo Pork', 'Har Gow'];
  dom.dishTabs.innerHTML = '';
  DISHES.forEach((dish, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dish-tab${idx === state.dishIdx ? ' is-active' : ''}`;
    btn.textContent = state.lang === 'zh' ? dish.zhName : shortEn[idx];
    btn.setAttribute('aria-current', idx === state.dishIdx ? 'true' : 'false');
    btn.addEventListener('click', () => selectDish(idx, true));
    dom.dishTabs.appendChild(btn);
  });
}

function buildStepRail() {
  const dish = getDish();
  dom.railTrack.innerHTML = '';
  dish.steps.forEach((step, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rail-dot-btn';
    btn.dataset.stepIndex = String(idx);
    const labelText = state.lang === 'zh' ? step.shortZh : step.shortEn;
    btn.setAttribute('aria-label', `${dish.enName} - ${step.enTitle}`);

    const label = document.createElement('span');
    label.className = 'rail-label';
    label.textContent = labelText;

    const pip = document.createElement('span');
    pip.className = 'rail-pip';

    btn.appendChild(label);
    btn.appendChild(pip);
    btn.addEventListener('click', () => playStepBuildAnimation(idx));
    dom.railTrack.appendChild(btn);
  });
}

function updateStaticLanguageLabels() {
  const isZh = state.lang === 'zh';
  document.documentElement.lang = isZh ? 'zh-CN' : 'en';
  dom.coverTagline.textContent = isZh
    ? '中华五大经典名菜工艺志'
    : 'FIVE CLASSICS OF CHINESE CULINARY CRAFT';
  dom.langBtn.textContent = isZh ? 'EN' : '中文';
  dom.recipeOpenBtn.textContent = isZh ? '完整配方' : 'Full Recipe';
  dom.finaleRecipeBtn.textContent = isZh ? '完整配方与工艺' : 'Full Recipe & Craft';
  updateAutoPlayButtonUI();
  buildDishTabs();
  buildStepRail();
  populateRecipeDialog();
  state.lastStepIndex = -1;
}

function updateAutoPlayButtonUI() {
  const isZh = state.lang === 'zh';
  dom.autoplayBtn.classList.toggle('is-playing', state.autoPlaying);
  dom.autoplayBtn.setAttribute('aria-pressed', String(state.autoPlaying));
  dom.autoplayBtn.querySelector('.ctrl-icon').textContent = state.autoPlaying ? '⏸' : '▶';
  dom.autoplayLabel.textContent = state.autoPlaying
    ? isZh
      ? '暂停播放'
      : 'Pause'
    : isZh
      ? '自动播放'
      : 'Auto-Play';
}

function populateStepContent(stepIdx) {
  const dish = getDish();
  const step = dish.steps[stepIdx];
  if (!step) return;
  const isZh = state.lang === 'zh';

  if (step.side === 'finale') {
    dom.finaleDishLabel.textContent = isZh
      ? `${dish.zhName} · ${dish.regionZh}`
      : `${dish.enName} · ${dish.regionEn}`;
    dom.finaleHighlights.innerHTML = '';
    const list = isZh ? step.highlightsZh : step.highlightsEn;
    list.forEach((h) => {
      const li = document.createElement('li');
      const t = document.createElement('span');
      t.className = 'fh-title';
      t.textContent = h.title;
      const d = document.createElement('span');
      d.className = 'fh-detail';
      d.textContent = h.detail;
      li.appendChild(t);
      li.appendChild(d);
      dom.finaleHighlights.appendChild(li);
    });

    dom.finaleTitleZh.textContent = step.zhTitle;
    dom.finaleTitleEn.textContent = isZh ? dish.enName : step.enTitle;
    dom.finaleBody.textContent = isZh ? step.zhBody : step.enBody;

    const nextDish = DISHES[(state.dishIdx + 1) % DISHES.length];
    dom.finaleNextBtn.textContent = isZh
      ? `下一道：${nextDish.zhName} →`
      : `Next Dish: ${nextDish.enName} →`;
    return;
  }

  dom.stepCard.classList.toggle('align-left', step.side === 'left');
  dom.stepCard.classList.toggle('align-right', step.side === 'right');

  dom.stepDishName.textContent = isZh ? dish.zhName : dish.enName;
  dom.stepPhaseLabel.textContent = isZh ? step.phaseZh : step.phaseEn;
  dom.stepTitleZh.textContent = step.zhTitle;
  dom.stepTitleEn.textContent = step.enTitle;
  dom.stepBody.textContent = isZh ? step.zhBody : step.enBody;
  dom.stepFlavorHeading.textContent = isZh ? '本步调味与用料' : 'Flavoring & Ingredients';
  dom.stepSeasoning.textContent = isZh ? step.seasoningZh : step.seasoningEn;
  dom.stepTip.textContent = isZh ? step.tipZh : step.tipEn;

  dom.stepSpecs.innerHTML = '';
  const specs = isZh ? step.specsZh : step.specsEn;
  specs.forEach((sp) => {
    const wrap = document.createElement('div');
    wrap.className = 'spec-item';
    const dt = document.createElement('dt');
    dt.textContent = sp.label;
    const dd = document.createElement('dd');
    dd.textContent = sp.value;
    wrap.appendChild(dt);
    wrap.appendChild(dd);
    dom.stepSpecs.appendChild(wrap);
  });
}

function populateRecipeDialog() {
  const dish = getDish();
  const isZh = state.lang === 'zh';
  dom.dialogRegion.textContent = isZh ? dish.regionZh : dish.regionEn;
  dom.dialogTitle.textContent = isZh ? `${dish.zhName} · ${dish.enName}` : `${dish.enName} · ${dish.zhName}`;
  dom.dialogMeta.textContent = isZh
    ? `份量：${dish.recipe.servingsZh}    |    制作时长：${dish.recipe.totalTimeZh}`
    : `Yield: ${dish.recipe.servingsEn}    |    Total Time: ${dish.recipe.totalTimeEn}`;

  dom.dialogIngHeading.textContent = isZh ? '核心食材与调味清单（可勾选）' : 'Ingredients & Flavorings (Check off)';
  dom.dialogMethodHeading.textContent = isZh ? '新手零失败跟做步骤' : 'Beginner Cook-Along Steps';
  dom.dialogMistakesHeading.textContent = isZh ? '新手避坑指南' : 'Beginner Pitfalls to Avoid';

  dom.dialogIngredients.innerHTML = '';
  (isZh ? dish.recipe.ingredientsZh : dish.recipe.ingredientsEn).forEach((line) => {
    const li = document.createElement('li');
    const lbl = document.createElement('label');
    lbl.className = 'dialog-check-row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.addEventListener('change', () => lbl.classList.toggle('is-checked', cb.checked));
    const span = document.createElement('span');
    span.textContent = line;
    lbl.appendChild(cb);
    lbl.appendChild(span);
    li.appendChild(lbl);
    dom.dialogIngredients.appendChild(li);
  });

  dom.dialogMistakes.innerHTML = '';
  (isZh ? dish.recipe.mistakesZh : dish.recipe.mistakesEn).forEach((line) => {
    const li = document.createElement('li');
    li.textContent = line;
    dom.dialogMistakes.appendChild(li);
  });

  dom.dialogMethod.innerHTML = '';
  (isZh ? dish.recipe.methodZh : dish.recipe.methodEn).forEach((line, idx) => {
    const li = document.createElement('li');
    const lbl = document.createElement('label');
    lbl.className = 'dialog-check-row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.addEventListener('change', () => lbl.classList.toggle('is-checked', cb.checked));
    const badge = document.createElement('span');
    badge.className = 'dialog-step-num';
    badge.textContent = String(idx + 1);
    const span = document.createElement('span');
    span.textContent = line;
    lbl.appendChild(cb);
    lbl.appendChild(badge);
    lbl.appendChild(span);
    li.appendChild(lbl);
    dom.dialogMethod.appendChild(li);
  });

  dom.dialogDishSwitcher.innerHTML = '';
  DISHES.forEach((d, idx) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `dialog-dish-pill${idx === state.dishIdx ? ' is-active' : ''}`;
    pill.textContent = isZh ? d.zhName : `${d.zhName} ${d.enName}`;
    pill.addEventListener('click', () => {
      selectDish(idx, false);
      populateRecipeDialog();
    });
    dom.dialogDishSwitcher.appendChild(pill);
  });
}

async function selectDish(idx, animateStep1 = true) {
  if (idx < 0 || idx >= DISHES.length) return;
  stopAutoPlay();
  state.stepPlayback = null;
  state.dishIdx = idx;
  state.lastStepIndex = -1;

  buildDishTabs();
  buildStepRail();
  populateRecipeDialog();

  const dish = getDish();
  await ensureDishLayersLoaded(dish.id);

  if (animateStep1) {
    playStepBuildAnimation(0);
  }
}

// ============================================================================
// Auto-Play Controller (Snappy layer build-in -> 5s full showcase hold -> next)
// ============================================================================
const AUTO_COVER_SPEED = 0.14;   // ~0.68s cover exit
const AUTO_BUILD_SPEED = 0.072;  // ~0.82s fast sequential layer build-in (0.00 -> 0.58)
const AUTO_EXIT_SPEED  = 0.12;   // ~0.12s brisk fade transition into next step
const AUTO_HOLD_LOCAL_P = 0.60;  // All layers have landed by 0.54; rest cleanly at 0.60
const AUTO_EXIT_LOCAL_P = 0.89;  // Begin brisk cross-step fade-out after 5s hold
const AUTO_HOLD_SECONDS = 5.0;   // Wait 5s once all layers in the step are shown

function startAutoPlay() {
  if (FORCE_REDUCED_MOTION) return;
  state.stepPlayback = null;
  state.autoPlaying = true;
  state.autoPauseTimer = 0;
  state.autoPausedStep = -1;
  state.lastPointerMoveMs = 0;

  const { stepIdx, localP } = getStepProgress(state.currentP);
  if (state.currentP >= STEP_TRACK[NUM_STEPS - 1].pStart + STEP_SPAN_P * AUTO_HOLD_LOCAL_P) {
    // At finale: restart cleanly from Step 1 entry
    scrollToP(STEP_TRACK[0].pEntry, false);
  } else if (stepIdx >= 0 && localP >= AUTO_HOLD_LOCAL_P) {
    // Already resting on a completed step: immediately transition to the next step
    state.autoPausedStep = stepIdx;
    const exitP = STEP_TRACK[stepIdx].pStart + STEP_SPAN_P * AUTO_EXIT_LOCAL_P;
    scrollToP(exitP, false);
  }
  updateAutoPlayButtonUI();
}

function stopAutoPlay() {
  if (!state.autoPlaying) return;
  state.autoPlaying = false;
  state.autoPauseTimer = 0;
  state.autoPausedStep = -1;
  state.lastPointerMoveMs = 0;
  updateAutoPlayButtonUI();
}

// ============================================================================
// Core Render Function (Pure Reversible Function of Scroll Progress p)
// ============================================================================
function applyStageState(p, timeSec) {
  const dish = getDish();
  const px = FORCE_REDUCED_MOTION || (IS_COARSE_POINTER && !state.autoPlaying) ? 0 : state.pointerX;
  const py = FORCE_REDUCED_MOTION || (IS_COARSE_POINTER && !state.autoPlaying) ? 0 : state.pointerY;

  // 1. Minimal Corner Header: hidden at p = 0, revealed cleanly on scroll
  const showHeader = p >= HEADER_REVEAL_P;
  dom.header.classList.toggle('is-visible', showHeader);
  dom.header.inert = !showHeader;
  dom.header.setAttribute('aria-hidden', String(!showHeader));

  // 2. Permanent 4K Studio World (hero-scene ALWAYS stays crisp behind our transparent layers!)
  dom.heroScene.style.visibility = 'visible';
  dom.heroScene.style.opacity = '1';
  dom.heroScene.style.transform = `translate3d(${(-px * 0.35).toFixed(2)}%, ${(-py * 0.25).toFixed(2)}%, 0)`;

  // 3. Opening 3-Plane 4K nano-banana-parallax Cover Props & One-Way Exit
  const exitT = smoothstep(COVER_EXIT_START, COVER_EXIT_END, p);
  const coverActive = p < COVER_EXIT_END + 0.004;

  if (coverActive) {
    const easeExit = quintic(exitT);

    dom.coverTitleLayer.style.visibility = 'visible';
    dom.coverTitleLayer.style.opacity = String(1 - smoothstep(0.01, 0.065, p));
    dom.coverTitleLayer.style.transform = `translate3d(${(px * 0.35).toFixed(2)}%, ${(-easeExit * 13 + py * 0.25).toFixed(2)}%, 0)`;

    dom.heroMid.style.visibility = 'visible';
    dom.heroMid.style.opacity = '1';
    dom.heroMid.style.transform = `translate3d(${(px * 1.15).toFixed(2)}%, ${(easeExit * 62 + py * 0.85).toFixed(2)}%, 0) scale(${(1 + easeExit * 0.08).toFixed(4)})`;

    const nearBlur = exitT > 0.06 && !FORCE_REDUCED_MOTION ? `blur(${(exitT * 3.2).toFixed(2)}px)` : 'none';
    dom.heroNearLeft.style.visibility = 'visible';
    dom.heroNearLeft.style.filter = nearBlur;
    dom.heroNearLeft.style.transform = `translate3d(${(-4.2 - easeExit * 44 + px * 2.3).toFixed(2)}%, ${(4.8 + easeExit * 44 + py * 1.4).toFixed(2)}%, 0)`;

    dom.heroNearRight.style.visibility = 'visible';
    dom.heroNearRight.style.filter = nearBlur;
    dom.heroNearRight.style.transform = `translate3d(${(4.2 + easeExit * 44 + px * 2.3).toFixed(2)}%, ${(4.8 + easeExit * 44 + py * 1.4).toFixed(2)}%, 0)`;
  } else {
    dom.coverTitleLayer.style.visibility = 'hidden';
    dom.heroMid.style.visibility = 'hidden';
    dom.heroNearLeft.style.visibility = 'hidden';
    dom.heroNearLeft.style.filter = 'none';
    dom.heroNearRight.style.visibility = 'hidden';
    dom.heroNearRight.style.filter = 'none';
  }

  // 4. Sequential Multi-Layer 2560x1440 Culinary Canvas
  const foodActive = p >= STEPS_START_P - 0.015;
  if (foodActive) {
    dom.foodCanvas.style.visibility = 'visible';
    dom.foodCanvas.style.opacity = '1';
    dom.foodCanvas.style.transform = 'none';
    renderSequentialLayers(p, dish.id, px, py);
  } else {
    dom.foodCanvas.style.visibility = 'hidden';
    dom.foodCanvas.style.opacity = '0';
  }

  // 5. Live Atmospheric Micro-Physics Canvas
  renderAtmosphericFx(timeSec, p, dish);

  // 6. Alternating Editorial Step Narrative & Finale
  const { stepIdx, localP } = getStepProgress(p);
  const showRail = p >= STEPS_START_P - 0.01;
  dom.stepRail.classList.toggle('is-visible', showRail);
  dom.dishDock.classList.toggle('is-visible', showRail);
  dom.dishDock.inert = !showRail;
  dom.dishDock.setAttribute('aria-hidden', String(!showRail));

  if (stepIdx >= 0) {
    const dots = dom.railTrack.querySelectorAll('.rail-dot-btn');
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === stepIdx));
  }

  if (stepIdx >= 0 && stepIdx !== state.lastStepIndex) {
    state.lastStepIndex = stepIdx;
    populateStepContent(stepIdx);
  }

  const isFinaleStep = stepIdx === NUM_STEPS - 1;
  const textFadeIn = smoothstep(0.04, 0.18, localP);
  const textFadeOut = isFinaleStep ? 1 : 1 - smoothstep(0.90, 0.98, localP);
  const textOp = stepIdx >= 0 ? clamp01(Math.min(textFadeIn, textFadeOut)) : 0;

  if (stepIdx >= 0 && textOp > 0.04 && !isFinaleStep) {
    dom.stepCard.classList.add('is-visible');
    dom.stepCard.style.opacity = textOp.toFixed(3);
    dom.finaleOverlay.classList.remove('is-visible');
    dom.finaleOverlay.hidden = true;
  } else if (stepIdx >= 0 && textOp > 0.04 && isFinaleStep) {
    dom.stepCard.classList.remove('is-visible');
    dom.finaleOverlay.hidden = false;
    dom.finaleOverlay.classList.add('is-visible');
    dom.finaleOverlay.style.opacity = textOp.toFixed(3);
  } else {
    dom.stepCard.classList.remove('is-visible');
    dom.finaleOverlay.classList.remove('is-visible');
    dom.finaleOverlay.hidden = true;
  }
}

// ============================================================================
// Main 60fps Animation Loop
// ============================================================================
let lastTickMs = performance.now();

function tick(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastTickMs) / 1000);
  lastTickMs = nowMs;

  // 1. Short step-jump layer build playback (triggered by clicking a step rail dot or dish tab)
  if (state.stepPlayback) {
    const pb = state.stepPlayback;
    const t = clamp01((nowMs - pb.startMs) / pb.durationMs);
    const nextP = pb.fromP + (pb.toP - pb.fromP) * easeInOutQuad(t);
    window.scrollTo({ top: nextP * getMaxScroll(), behavior: 'auto' });
    state.targetP = nextP;
    state.currentP = nextP;
    if (t >= 1) state.stepPlayback = null;
  } else if (state.autoPlaying) {
    // 2. Full Auto-Play: fast sequential layer entrances (~0.8s) -> 5s full hold -> brisk next step
    const { stepIdx, localP } = getStepProgress(state.currentP);

    if (stepIdx < 0) {
      // Fast sweep out of opening cover into Step 1
      const nextP = Math.min(STEP_TRACK[0].pStart, state.currentP + AUTO_COVER_SPEED * dt);
      window.scrollTo({ top: nextP * getMaxScroll(), behavior: 'auto' });
      state.targetP = nextP;
      state.currentP = nextP;
    } else {
      const st = STEP_TRACK[stepIdx];
      const holdP = st.pStart + (st.pEnd - st.pStart) * AUTO_HOLD_LOCAL_P;
      const exitP = st.pStart + (st.pEnd - st.pStart) * AUTO_EXIT_LOCAL_P;

      if (state.autoPausedStep !== stepIdx && localP >= AUTO_HOLD_LOCAL_P - 0.005) {
        // All layers for this step are now fully shown -> hold cleanly for 5.0 seconds
        if (state.autoPauseTimer === 0) {
          state.targetP = holdP;
          state.currentP = holdP;
          window.scrollTo({ top: holdP * getMaxScroll(), behavior: 'auto' });
        }
        state.autoPauseTimer += dt;
        if (state.autoPauseTimer >= AUTO_HOLD_SECONDS) {
          state.autoPauseTimer = 0;
          state.autoPausedStep = stepIdx;
          if (stepIdx === NUM_STEPS - 1) {
            stopAutoPlay();
          } else {
            // Skip static middle hold and glide briskly through the exit fade into next step
            state.targetP = exitP;
            state.currentP = exitP;
            window.scrollTo({ top: exitP * getMaxScroll(), behavior: 'auto' });
          }
        }
      } else {
        const isExiting = state.autoPausedStep === stepIdx && localP >= AUTO_EXIT_LOCAL_P - 0.02;
        const speed = isExiting ? AUTO_EXIT_SPEED : AUTO_BUILD_SPEED;
        const rawNextP = state.currentP + speed * dt;
        const nextP =
          state.autoPausedStep !== stepIdx && rawNextP >= holdP
            ? holdP
            : Math.min(1, rawNextP);
        state.targetP = nextP;
        state.currentP = nextP;
        window.scrollTo({ top: nextP * getMaxScroll(), behavior: 'auto' });
        if (nextP >= 0.996) {
          stopAutoPlay();
        }
      }
    }
  }

  // Smooth inertial scroll & pointer parallax damping (with synthetic 2.5D mouse-glide during 5s Auto-Play hold!)
  if (IS_SCREENSHOT || FORCE_REDUCED_MOTION) {
    state.currentP = state.targetP;
    state.pointerX = 0;
    state.pointerY = 0;
  } else {
    const diff = state.targetP - state.currentP;
    state.currentP += Math.abs(diff) < 0.00012 ? diff : diff * Math.min(1, dt * 8.5);

    let desiredPX = state.pointerTargetX;
    let desiredPY = state.pointerTargetY;
    const userMovedRecently = nowMs - state.lastPointerMoveMs < 1600;
    if (state.autoPlaying && state.autoPauseTimer > 0 && !userMovedRecently) {
      const u = clamp01(state.autoPauseTimer / AUTO_HOLD_SECONDS);
      const env = Math.sin(u * Math.PI); // Smooth 0 -> 1 -> 0 envelope across the 5s hold
      const driftX = env * Math.sin(u * Math.PI * 2) * 0.95;
      const driftY = env * Math.sin(u * Math.PI * 3 - Math.PI * 0.25) * 0.55;
      desiredPX = Math.max(-1, Math.min(1, desiredPX * 0.25 + driftX));
      desiredPY = Math.max(-1, Math.min(1, desiredPY * 0.25 + driftY));
    }

    state.pointerX += (desiredPX - state.pointerX) * Math.min(1, dt * 4.8);
    state.pointerY += (desiredPY - state.pointerY) * Math.min(1, dt * 4.8);
  }

  applyStageState(state.currentP, nowMs / 1000);
  if (!IS_SCREENSHOT) {
    requestAnimationFrame(tick);
  }
}

// ============================================================================
// Event Wiring
// ============================================================================
function wireEvents() {
  window.addEventListener(
    'scroll',
    () => {
      if (!state.stepPlayback && !state.autoPlaying) {
        state.targetP = clamp01(window.scrollY / getMaxScroll());
      }
    },
    { passive: true }
  );

  window.addEventListener('wheel', () => {
    stopAutoPlay();
    state.stepPlayback = null;
  }, { passive: true });
  window.addEventListener('touchstart', () => {
    stopAutoPlay();
    state.stepPlayback = null;
  }, { passive: true });

  if (!FORCE_REDUCED_MOTION && !IS_COARSE_POINTER) {
    window.addEventListener(
      'pointermove',
      (e) => {
        state.pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
        state.pointerTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
        state.lastPointerMoveMs = performance.now();
      },
      { passive: true }
    );
  }

  dom.brandHomeBtn.addEventListener('click', () => {
    stopAutoPlay();
    state.stepPlayback = null;
    scrollToP(0, true);
  });

  dom.autoplayBtn.addEventListener('click', () => {
    if (state.autoPlaying) stopAutoPlay();
    else startAutoPlay();
  });

  dom.langBtn.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    updateStaticLanguageLabels();
    applyStageState(state.currentP, performance.now() / 1000);
  });

  const openRecipe = () => {
    stopAutoPlay();
    state.stepPlayback = null;
    populateRecipeDialog();
    if (!dom.recipeDialog.open) dom.recipeDialog.showModal();
  };

  dom.recipeOpenBtn.addEventListener('click', openRecipe);
  dom.finaleRecipeBtn.addEventListener('click', openRecipe);
  dom.recipeCloseBtn.addEventListener('click', () => dom.recipeDialog.close());
  dom.recipeDialog.addEventListener('click', (e) => {
    if (e.target === dom.recipeDialog) dom.recipeDialog.close();
  });

  dom.finaleNextBtn.addEventListener('click', () => {
    selectDish((state.dishIdx + 1) % DISHES.length, true);
  });

  window.addEventListener('keydown', (e) => {
    if (dom.recipeDialog.open) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectDish((state.dishIdx + 1) % DISHES.length, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectDish((state.dishIdx - 1 + DISHES.length) % DISHES.length, true);
    } else if (e.key === ' ' && document.activeElement === document.body) {
      e.preventDefault();
      if (state.autoPlaying) stopAutoPlay();
      else startAutoPlay();
    }
  });
}

// ============================================================================
// QA Helper: Collect Visible Text Boxes for Automated Pixel-Contrast Audit
// ============================================================================
function collectVisibleQaTextBoxes() {
  const selectors = [
    '.cover-tagline',
    '.cover-title',
    '.brand-zh',
    '.brand-en',
    '.dish-tab',
    '.ctrl-btn',
    '.step-dish-meta',
    '.step-title-zh',
    '.step-title-en',
    '.step-body',
    '.step-flavor-heading',
    '.step-seasoning',
    '.step-tip',
    '.spec-item dt',
    '.spec-item dd',
    '.finale-dish-label',
    '.fh-title',
    '.fh-detail',
    '.rail-label',
  ];

  const boxes = [];
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  document.querySelectorAll(selectors.join(',')).forEach((el) => {
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) < 0.25) {
      return;
    }
    let cur = el.parentElement;
    while (cur && cur !== document.body) {
      if (cur.hidden) return;
      const ps = getComputedStyle(cur);
      if (ps.visibility === 'hidden' || ps.display === 'none' || Number(ps.opacity) < 0.25) return;
      cur = cur.parentElement;
    }

    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) {
      return;
    }
    const text = (el.textContent || '').trim().slice(0, 32);
    if (!text) return;

    boxes.push({
      label: `${el.className || el.id}: ${text}`,
      color: style.color,
      fontSize: parseFloat(style.fontSize) || 16,
      fontWeight: style.fontWeight || '400',
      x0: Math.max(0, Math.round(r.left)),
      y0: Math.max(0, Math.round(r.top)),
      x1: Math.min(vw, Math.round(r.right)),
      y1: Math.min(vh, Math.round(r.bottom)),
    });
  });

  window.__QA_TEXT_BOXES__ = boxes;
}

// ============================================================================
// Reliable Boot Sequence
// ============================================================================
function waitImgLoaded(imgEl, timeoutMs = 4500) {
  if (!imgEl || (imgEl.complete && imgEl.naturalWidth > 0)) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, timeoutMs);
    imgEl.addEventListener('load', done, { once: true });
    imgEl.addEventListener('error', done, { once: true });
  });
}

function setLoaderProgress(pct, statusText) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  if (dom.loaderFill) dom.loaderFill.style.width = `${clamped}%`;
  if (dom.loaderPct) dom.loaderPct.textContent = `${clamped}%`;
  if (dom.loaderStatus && statusText) dom.loaderStatus.textContent = statusText;
  if (dom.loaderDishPills && dom.loaderDishPills.length) {
    dom.loaderDishPills.forEach((pill, i) => {
      pill.classList.toggle('is-lit', clamped >= (i + 1) * 18);
    });
  }
}

async function boot() {
  const bootStartMs = performance.now();
  const isZh = state.lang === 'zh';
  const dish = getDish();

  wireEvents();
  updateStaticLanguageLabels();
  setLoaderProgress(6, isZh ? '正在布置光影厨房…' : 'Preparing culinary studio…');

  // Track real loading progress across 4K hero planes (35%) + manifest & dish sprites (60%) + fonts (5%)
  let heroDone = 0;
  let spriteFrac = 0;
  let fontsDone = 0;

  const refreshProgress = () => {
    const heroPct = (heroDone / 4) * 35;
    const spritePct = spriteFrac * 60;
    const fontPct = fontsDone * 5;
    const total = Math.max(8, heroPct + spritePct + fontPct);
    let label;
    if (heroDone < 4) {
      label = isZh ? '加载 4K 封面景深图层…' : 'Loading 4K studio planes…';
    } else if (spriteFrac < 1) {
      label = isZh
        ? `加载「${dish.zhName}」分层素材…`
        : `Plating ${dish.enName} layers…`;
    } else {
      label = isZh ? '五味俱全，即将入席…' : 'Ready to plate…';
    }
    setLoaderProgress(total, label);
  };

  const trackHero = (imgEl) =>
    waitImgLoaded(imgEl).then(() => {
      heroDone += 1;
      refreshProgress();
    });

  const manifestPromise = fetch(`./assets/step-layers/manifest.json?v=${ASSET_VER}`)
    .then((r) => r.json())
    .then((json) => {
      state.manifest = json;
      refreshProgress();
      return ensureDishLayersLoaded(dish.id, (frac) => {
        spriteFrac = frac;
        refreshProgress();
      });
    });

  const fontsPromise = (document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve()).then(() => {
    fontsDone = 1;
    refreshProgress();
  });

  await Promise.all([
    trackHero(dom.heroScene),
    trackHero(dom.heroMid),
    trackHero(dom.heroNearLeft),
    trackHero(dom.heroNearRight),
    manifestPromise,
    fontsPromise,
  ]);

  setLoaderProgress(100, isZh ? '五味俱全，即将入席' : 'Ready to plate');

  scrollToP(initP, false);
  applyStageState(state.currentP, 0);

  // Brief graceful dwell so first-time visitors see the crafted loader finish to 100% smoothly
  if (!IS_SCREENSHOT && !FORCE_REDUCED_MOTION) {
    const minDwellMs = 950;
    const remaining = Math.max(220, minDwellMs - (performance.now() - bootStartMs));
    await new Promise((r) => setTimeout(r, remaining));
  }

  state.bootReady = true;
  if (dom.loader) dom.loader.classList.add('is-ready');

  if (!IS_SCREENSHOT) {
    requestAnimationFrame(tick);
  } else {
    requestAnimationFrame(() => {
      applyStageState(state.currentP, 0);
      requestAnimationFrame(() => {
        collectVisibleQaTextBoxes();
        document.body.id = 'screenshot-ready';
      });
    });
  }
}

boot();
