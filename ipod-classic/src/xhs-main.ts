import './xhs-style.css';
import {
  Color,
  DirectionalLight,
  NeutralToneMapping,
  NoToneMapping,
  PerspectiveCamera,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { ClickerAudio } from './audio/clicker';
import { MusicPlayer } from './audio/music';
import { Backdrop } from './device/backdrop';
import { getFinishPreset, IPOD_FINISHES } from './device/finishes';
import { IpodDevice } from './device/ipod';
import { LcdScreen } from './device/lcd';
import { createMaterials } from './device/materials';
import { PostStack } from './device/post';
import { DeviceRig } from './device/rig';
import { buildStudioEnv } from './device/studio';
import { BUILTIN_TRACKS } from './ipod/library';
import { IpodOS, type BackdropOption, type IpodSettings } from './ipod/os';

declare global {
  interface Window {
    xhs?: {
      miniTool?: {
        writeTempFile?: (opts: { data: string }) => Promise<{ filePath: string }>;
        saveImageToPhotosAlbum?: (opts: { filePath: string }) => Promise<unknown>;
      };
    };
  }
}

const BACKDROP_COLORS: Record<BackdropOption, { hex: string; dark: boolean }> = {
  ivory: { hex: '#EDEAE4', dark: false },
  peach: { hex: '#F3CDB8', dark: false },
  slate: { hex: '#282B31', dark: true },
  obsidian: { hex: '#101217', dark: true },
};

const FINISH_LABELS_ZH: Record<string, string> = {
  'space-gray': '深空灰',
  silver: '经典银',
  obsidian: '曜石黑',
  'product-red': '中国红',
  'cobalt-blue': '钴蓝色',
  'sage-green': '鼠尾草绿',
  'champagne-gold': '香槟金',
};

interface StudioLightState {
  azimuth: number;
  elevation: number;
  keyPower: number;
  envFill: number;
  rimPower: number;
  glassGlare: number;
  tempK: number;
  shadow: number;
}

const LIGHT_PRESETS: Record<string, StudioLightState> = {
  'apple-ad': {
    azimuth: -34,
    elevation: 34,
    keyPower: 1.65,
    envFill: 1.32,
    rimPower: 1.05,
    glassGlare: 0.24,
    tempK: 5800,
    shadow: 0.3,
  },
  softbox: {
    azimuth: -24,
    elevation: 27,
    keyPower: 1.15,
    envFill: 1.18,
    rimPower: 0.55,
    glassGlare: 0.28,
    tempK: 5600,
    shadow: 0.28,
  },
  dramatic: {
    azimuth: -68,
    elevation: 18,
    keyPower: 1.75,
    envFill: 0.55,
    rimPower: 1.15,
    glassGlare: 0.42,
    tempK: 5200,
    shadow: 0.48,
  },
  warm: {
    azimuth: -35,
    elevation: 32,
    keyPower: 1.35,
    envFill: 1.05,
    rimPower: 0.5,
    glassGlare: 0.28,
    tempK: 3700,
    shadow: 0.34,
  },
  gallery: {
    azimuth: 18,
    elevation: 44,
    keyPower: 1.2,
    envFill: 1.35,
    rimPower: 0.68,
    glassGlare: 0.22,
    tempK: 7200,
    shadow: 0.22,
  },
};

function kelvinToColor(kelvin: number): Color {
  const t = (kelvin - 3200) / (8500 - 3200);
  const warm = new Color('#ffcf9e');
  const neutral = new Color('#fffaf4');
  const cool = new Color('#cfe4ff');
  if (t <= 0.45) {
    return warm.clone().lerp(neutral, t / 0.45);
  }
  return neutral.clone().lerp(cool, (t - 0.45) / 0.55);
}

/** Keep --app-height synced with actual mobile viewport height (Chrome 61 safe). */
function syncAppHeight() {
  const h = window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight;
  document.documentElement.style.setProperty('--app-height', `${h}px`);
}
syncAppHeight();

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const btnFlip = document.getElementById('btn-flip') as HTMLButtonElement;
const btnSave = document.getElementById('btn-save') as HTMLButtonElement;
const toastEl = document.getElementById('toast') as HTMLDivElement;

const sheetControls = document.getElementById('sheet-controls') as HTMLDivElement;
const sheetColor = document.getElementById('sheet-color') as HTMLDivElement;
const sheetLight = document.getElementById('sheet-light') as HTMLDivElement;
const tabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tab]'));

const npBannerTitle = document.getElementById('np-banner-title') as HTMLDivElement;
const npBannerSub = document.getElementById('np-banner-sub') as HTMLDivElement;
const actPrev = document.getElementById('act-prev') as HTMLButtonElement;
const actPlay = document.getElementById('act-play') as HTMLButtonElement;
const actNext = document.getElementById('act-next') as HTMLButtonElement;
const actMenu = document.getElementById('act-menu') as HTMLButtonElement;
const actSelect = document.getElementById('act-select') as HTMLButtonElement;
const actResetView = document.getElementById('act-reset-view') as HTMLButtonElement;

const finishLabelEl = document.getElementById('finish-label') as HTMLSpanElement;
const swatchGrid = document.getElementById('swatch-grid') as HTMLDivElement;
const paperBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-backdrop]'));

const btnSweep = document.getElementById('btn-sweep') as HTMLButtonElement;
const btnResetLight = document.getElementById('btn-reset-light') as HTMLButtonElement;
const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-light-preset]'));

const slAzimuth = document.getElementById('sl-azimuth') as HTMLInputElement;
const slElevation = document.getElementById('sl-elevation') as HTMLInputElement;
const slKey = document.getElementById('sl-key') as HTMLInputElement;
const slEnv = document.getElementById('sl-env') as HTMLInputElement;
const slRim = document.getElementById('sl-rim') as HTMLInputElement;
const slGlare = document.getElementById('sl-glare') as HTMLInputElement;
const slTemp = document.getElementById('sl-temp') as HTMLInputElement;
const slShadow = document.getElementById('sl-shadow') as HTMLInputElement;

const outAzimuth = document.getElementById('out-azimuth') as HTMLSpanElement;
const outElevation = document.getElementById('out-elevation') as HTMLSpanElement;
const outKey = document.getElementById('out-key') as HTMLSpanElement;
const outEnv = document.getElementById('out-env') as HTMLSpanElement;
const outRim = document.getElementById('out-rim') as HTMLSpanElement;
const outGlare = document.getElementById('out-glare') as HTMLSpanElement;
const outTemp = document.getElementById('out-temp') as HTMLSpanElement;
const outShadow = document.getElementById('out-shadow') as HTMLSpanElement;

let toastTimer: number | null = null;
function showToast(msg: string) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.classList.add('hidden');
    toastTimer = null;
  }, 2000);
}

// Show Save-to-Album button only when Xiaohongshu JSBridge is present
const hasXhsSave = Boolean(
  window.xhs &&
    window.xhs.miniTool &&
    typeof window.xhs.miniTool.writeTempFile === 'function' &&
    typeof window.xhs.miniTool.saveImageToPhotosAlbum === 'function'
);
if (hasXhsSave) {
  btnSave.classList.remove('hidden');
}

// 8 complete full-length tracks (6 vocal songs with synced lyrics + 2 iconic instrumentals)
// bundled as full-length .m4a (AAC) files in ./assets/ so every song plays 100% end-to-end under the 10 MiB ZIP cap!
const XHS_FULL_TRACK_IDS = new Set([
  'jw-release',
  'sf-come-inside',
  'jw-perfect',
  'sf-secret-things',
  'jw-bloom',
  'jw-show-me',
  'km-carefree',
  'km-gymnopedie',
]);
const xhsTracks = BUILTIN_TRACKS.filter((t) => XHS_FULL_TRACK_IDS.has(t.id));

// Audio & iPod OS: plays packaged full-length ./assets/*.m4a via native <audio> (per Xiaohongshu §2.6/§2.7), with automatic Web Audio synth fallback
const clicker = new ClickerAudio();
const player = new MusicPlayer({
  tracks: xhsTracks,
  useAudioFiles: true,
  directAudioElement: true,
  audioBasePath: './assets/',
  audioExtension: '.m4a',
});

function syncPlaybackUI() {
  const snap = player.getSnapshot();
  const track = snap.tracks[snap.currentIndex];
  if (track) {
    npBannerTitle.textContent = track.title;
    npBannerSub.textContent = `${track.artist} · ${track.album}`;
  }
  actPlay.textContent = snap.playing ? '⏸ 暂停' : '▶ 播放';
}

// 2D fallback UI if WebGL initialization fails or context is permanently lost
let fallbackShown = false;
function mountFallbackUI(os: IpodOS, reason: string) {
  if (fallbackShown) return;
  fallbackShown = true;
  const wrap = document.createElement('div');
  wrap.className = 'fallback-wrap';
  const card = document.createElement('div');
  card.className = 'fallback-card';

  const note = document.createElement('div');
  note.className = 'fallback-note';
  note.textContent = reason;

  const screenBox = document.createElement('div');
  screenBox.className = 'fallback-screen';
  const c2d = document.createElement('canvas');
  c2d.width = 640;
  c2d.height = 480;
  screenBox.appendChild(c2d);

  const row = document.createElement('div');
  row.className = 'row-flex';

  const mkBtn = (label: string, fn: () => void, primary = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = primary ? 'act-btn act-btn-primary' : 'act-btn';
    b.textContent = label;
    b.addEventListener('click', () => {
      clicker.buttonPress();
      fn();
      os.render(0.016);
      const ctx2 = c2d.getContext('2d');
      if (ctx2) ctx2.drawImage(os.canvas, 0, 0);
      syncPlaybackUI();
    });
    return b;
  };

  row.appendChild(mkBtn('⏮', () => { player.prevTrack(); os.openNowPlaying(); }));
  row.appendChild(mkBtn('▶ / ⏸', () => { player.togglePlay(); os.markDirty(); }, true));
  row.appendChild(mkBtn('⏭', () => { player.nextTrack(); os.openNowPlaying(); }));

  card.appendChild(note);
  card.appendChild(screenBox);
  card.appendChild(row);
  wrap.appendChild(card);
  document.body.appendChild(wrap);

  const ctx2 = c2d.getContext('2d');
  if (ctx2) ctx2.drawImage(os.canvas, 0, 0);
}

// Full 2x Retina sharpness on mobile/desktop (matches web version) while respecting pixel budgets & low-tier fallback
function computeBudgetedDpr(tier: 0 | 1 | 2): number {
  const maxDpr = tier === 2 ? 2.5 : tier === 1 ? 1.5 : 1.0;
  const maxPixels = tier === 2 ? 2600000 : tier === 1 ? 1600000 : 1000000;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const raw = Math.min(window.devicePixelRatio || 1, maxDpr);
  const pixelCapDpr = Math.sqrt(maxPixels / (w * h));
  return Math.max(1.0, Math.min(raw, pixelCapDpr));
}

// Initialize WebGL safely with WebGL1/2 detection and non-WebGL fallback
let renderer: WebGLRenderer | null = null;
let isWebGL2 = false;
try {
  renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'default',
    alpha: false,
  });
  isWebGL2 = renderer.capabilities.isWebGL2;
} catch (_err) {
  renderer = null;
}

// Quality tiers: 2 = PostStack Bloom + Shadow + DPR<=1.5 (WebGL2 only); 1 = Direct + Shadow + DPR<=1.25; 0 = Direct + No Shadow + DPR=1
let qualityTier: 0 | 1 | 2 = isWebGL2 ? 2 : 1;

const os = new IpodOS(
  () => player.getSnapshot(),
  {
    playTrack: (idx) => player.playTrack(idx),
    togglePlay: () => player.togglePlay(),
    nextTrack: () => player.nextTrack(),
    prevTrack: () => player.prevTrack(),
    seekBy: (deltaSec) => player.seekBy(deltaSec),
    setVolume: (v) => player.setVolume(v),
    shuffleAndPlay: () => player.shuffleAndPlay(),
    onSettingsChange: (s) => applyAppearance(s),
  }
);

let applyAppearance: (s: IpodSettings) => void = () => {};

if (!renderer) {
  mountFallbackUI(os, '当前设备不支持 WebGL，已切换为 2D 兼容模式');
} else {
  const glRenderer = renderer;
  let currentDpr = computeBudgetedDpr(qualityTier);
  glRenderer.setPixelRatio(currentDpr);
  glRenderer.setSize(window.innerWidth, window.innerHeight, false);
  glRenderer.outputColorSpace = SRGBColorSpace;
  glRenderer.toneMapping = qualityTier === 2 ? NoToneMapping : NeutralToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, window.innerWidth / window.innerHeight, 0.5, 120);

  let activeTab: 'controls' | 'color' | 'light' | null = null;

  function updateCameraFraming() {
    syncAppHeight();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(1, h);
    camera.aspect = aspect;
    // Keep the iPod fixed and centered regardless of whether bottom overlay menus are open
    const targetH = aspect < 0.72 ? 14.2 : 13.4;
    const vFovRad = (camera.fov * Math.PI) / 180;
    const distV = (targetH * 0.5) / Math.tan(vFovRad * 0.5);
    const targetW = 8.4;
    const hFovHalf = Math.atan(Math.tan(vFovRad * 0.5) * aspect);
    const distH = (targetW * 0.5) / hFovHalf;
    const yOffset = -0.12;
    camera.position.set(0, yOffset, Math.max(distV, distH));
    camera.lookAt(0, yOffset, 0);
    camera.updateProjectionMatrix();
  }
  updateCameraFraming();

  let studioEnv = buildStudioEnv(glRenderer, BACKDROP_COLORS.ivory.hex);
  scene.environment = studioEnv;
  scene.environmentIntensity = 1.32;

  const keyLight = new DirectionalLight('#fffaf2', 1.65);
  scene.add(keyLight);
  const rimLight = new DirectionalLight('#dbe8ff', 1.05);
  rimLight.position.set(16, 8, -14);
  scene.add(rimLight);

  const backdrop = new Backdrop();
  scene.add(backdrop.mesh);

  const materials = createMaterials();
  const lcd = new LcdScreen(glRenderer);
  lcd.setDirectSrgb(qualityTier < 2);
  const device = new IpodDevice(materials, lcd);
  scene.add(device.root);

  let post: PostStack | null =
    qualityTier === 2
      ? new PostStack(glRenderer, Math.round(window.innerWidth * currentDpr), Math.round(window.innerHeight * currentDpr))
      : null;

  const rig = new DeviceRig();

  function setQualityTier(nextTier: 0 | 1 | 2) {
    if (nextTier === qualityTier) return;
    qualityTier = nextTier;
    currentDpr = computeBudgetedDpr(qualityTier);
    glRenderer.setPixelRatio(currentDpr);
    glRenderer.setSize(window.innerWidth, window.innerHeight, false);
    if (qualityTier < 2) {
      post = null;
      glRenderer.toneMapping = NeutralToneMapping;
      lcd.setDirectSrgb(true);
    }
    if (qualityTier === 0) {
      backdrop.setShadowStrength(0);
    }
  }

  // Studio Lighting State
  const lightState: StudioLightState = { ...LIGHT_PRESETS['apple-ad'] };
  const keyDirTmp = new Vector3();
  let sweepEnabled = true;
  let sweepPhase = 0;

  function updateDynamicLightPosition(azimuthDeg: number) {
    const azRad = (azimuthDeg * Math.PI) / 180;
    const elRad = (lightState.elevation * Math.PI) / 180;
    keyDirTmp.set(
      Math.sin(azRad) * Math.cos(elRad),
      Math.sin(elRad),
      Math.cos(azRad) * Math.cos(elRad)
    ).normalize();
    keyLight.position.copy(keyDirTmp).multiplyScalar(25);
    if (scene.environmentRotation) {
      scene.environmentRotation.y = ((azimuthDeg + 28) * Math.PI) / 180;
    }
    rimLight.position.set(-keyDirTmp.x * 20, Math.max(4, keyDirTmp.y * 12 + 6), -14);
    if (qualityTier > 0) {
      backdrop.setLightDir(keyDirTmp);
    }
  }

  function syncSweepUI() {
    btnSweep.classList.toggle('active', sweepEnabled);
    btnSweep.textContent = sweepEnabled ? '扫光开' : '扫光关';
  }

  function applyStudioLight(activePreset: string | null = null) {
    updateDynamicLightPosition(lightState.azimuth);
    keyLight.intensity = lightState.keyPower;
    keyLight.color.copy(kelvinToColor(lightState.tempK));
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = lightState.envFill;
    }
    rimLight.intensity = lightState.rimPower;
    rimLight.color.copy(kelvinToColor(Math.min(8500, lightState.tempK + 1400)));
    backdrop.setShadowStrength(qualityTier > 0 ? lightState.shadow : 0);
    materials.setGlassGlare(lightState.glassGlare);
    if (post) post.setBloom(0.036);

    slAzimuth.value = String(lightState.azimuth);
    slElevation.value = String(lightState.elevation);
    slKey.value = String(lightState.keyPower);
    slEnv.value = String(lightState.envFill);
    slRim.value = String(lightState.rimPower);
    slGlare.value = String(lightState.glassGlare);
    slTemp.value = String(lightState.tempK);
    slShadow.value = String(lightState.shadow);

    outAzimuth.textContent = `${lightState.azimuth}°`;
    outElevation.textContent = `${lightState.elevation}°`;
    outKey.textContent = lightState.keyPower.toFixed(2);
    outEnv.textContent = lightState.envFill.toFixed(2);
    outRim.textContent = lightState.rimPower.toFixed(2);
    outGlare.textContent = `${Math.round(lightState.glassGlare * 100)}%`;
    outTemp.textContent = `${lightState.tempK}K`;
    outShadow.textContent = `${Math.round(lightState.shadow * 100)}%`;

    presetBtns.forEach((b) => {
      b.classList.toggle('active', activePreset !== null && b.dataset.lightPreset === activePreset);
    });
    syncSweepUI();
  }

  applyStudioLight('apple-ad');

  // Appearance & Swatch Sync
  const swatchBtns = new Map<string, HTMLButtonElement>();
  let lastBackdrop: BackdropOption = 'ivory';

  function syncAppearanceUI(finishId: string, backdropId: BackdropOption) {
    swatchBtns.forEach((btn, id) => {
      btn.classList.toggle('active', id === finishId);
    });
    finishLabelEl.textContent = FINISH_LABELS_ZH[finishId] || getFinishPreset(finishId).label;
    paperBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.backdrop === backdropId);
    });
  }

  applyAppearance = (s: IpodSettings) => {
    const preset = getFinishPreset(s.finish);
    materials.setAppearance(preset.shellHex, preset.wheelLight, preset.roughness);
    syncAppearanceUI(s.finish, s.backdrop);

    if (s.backdrop !== lastBackdrop) {
      lastBackdrop = s.backdrop;
      const bg = BACKDROP_COLORS[s.backdrop];
      backdrop.setPaperColor(bg.hex, bg.dark);
      document.body.style.background = bg.hex;
      studioEnv.dispose();
      studioEnv = buildStudioEnv(glRenderer, bg.hex);
      scene.environment = studioEnv;
    }

    player.setEq(s.eq);
    player.shuffle = s.shuffle;
    player.repeat = s.repeat;
    clicker.enabled = s.clicker;
    lcd.setBacklight(s.backlight);
  };

  for (const preset of IPOD_FINISHES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-item';
    btn.style.background = preset.swatch;
    btn.setAttribute('aria-label', FINISH_LABELS_ZH[preset.id] || preset.label);
    btn.addEventListener('click', () => {
      os.settings.finish = preset.id;
      applyAppearance(os.settings);
      os.markDirty();
      clicker.tick();
    });
    swatchGrid.appendChild(btn);
    swatchBtns.set(preset.id, btn);
  }
  syncAppearanceUI(os.settings.finish, os.settings.backdrop);

  paperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.backdrop as BackdropOption;
      if (!val) return;
      os.settings.backdrop = val;
      applyAppearance(os.settings);
      os.markDirty();
      clicker.tick();
    });
  });

  // Bottom Sheet Tabs (pure top-layer overlay — never shifts the 3D iPod camera!)
  function setActiveTab(tab: 'controls' | 'color' | 'light' | null) {
    activeTab = activeTab === tab ? null : tab;
    sheetControls.classList.toggle('hidden', activeTab !== 'controls');
    sheetColor.classList.toggle('hidden', activeTab !== 'color');
    sheetLight.classList.toggle('hidden', activeTab !== 'light');
    tabBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === activeTab);
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab as 'controls' | 'color' | 'light';
      setActiveTab(tab);
      clicker.tick();
    });
  });

  // Control Sheet Actions
  function pulseWheel(zone: 'top' | 'bottom' | 'left' | 'right' | 'center') {
    rig.pressWheel(zone);
    clicker.buttonPress();
    window.setTimeout(() => rig.pressWheel(null), 120);
  }

  btnFlip.addEventListener('click', () => {
    rig.toggleFlip();
    btnFlip.textContent = rig.flippedToBack ? '看正面' : '看背面';
    clicker.tick();
  });

  function bindTransportHold(
    btn: HTMLButtonElement,
    zone: 'left' | 'right',
    dir: -1 | 1,
    onShortTap: () => void
  ) {
    let holdTimer: number | null = null;
    let seekInterval: number | null = null;
    let active = false;
    let didSeek = false;
    let suppressClick = false;
    let seekTicks = 0;

    const stop = (runTap: boolean) => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (seekInterval !== null) {
        window.clearInterval(seekInterval);
        seekInterval = null;
      }
      if (!active) return;
      active = false;
      rig.pressWheel(null);
      os.setSeekingDir(0);
      if (runTap && !didSeek) {
        clicker.buttonPress();
        onShortTap();
      }
      didSeek = false;
    };

    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      active = true;
      didSeek = false;
      suppressClick = true;
      seekTicks = 0;
      rig.pressWheel(zone);
      holdTimer = window.setTimeout(() => {
        holdTimer = null;
        didSeek = true;
        os.openNowPlaying();
        os.setSeekingDir(dir);
        player.seekBy(dir * 3);
        clicker.tick();
        seekInterval = window.setInterval(() => {
          seekTicks++;
          const step = Math.min(6, 2.5 + seekTicks * 0.35);
          player.seekBy(dir * step);
          clicker.tick();
        }, 130);
      }, 300);
    });
    btn.addEventListener('pointerup', () => stop(true));
    btn.addEventListener('pointercancel', () => stop(false));
    btn.addEventListener('pointerleave', () => stop(false));
    btn.addEventListener('click', () => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      pulseWheel(zone);
      onShortTap();
    });
  }

  bindTransportHold(actPrev, 'left', -1, () => {
    player.prevTrack();
    os.openNowPlaying();
  });
  actPlay.addEventListener('click', () => {
    pulseWheel('bottom');
    player.togglePlay();
    os.markDirty();
  });
  bindTransportHold(actNext, 'right', 1, () => {
    player.nextTrack();
    os.openNowPlaying();
  });
  actMenu.addEventListener('click', () => {
    pulseWheel('top');
    os.menuBack();
  });
  actSelect.addEventListener('click', () => {
    pulseWheel('center');
    os.select();
  });
  actResetView.addEventListener('click', () => {
    rig.resetView();
    btnFlip.textContent = '看背面';
    clicker.tick();
  });

  // Xiaohongshu JSBridge Snapshot Save (only triggered by user gesture when bridge exists)
  btnSave.addEventListener('click', async () => {
    const mini = window.xhs && window.xhs.miniTool;
    if (!mini || !mini.writeTempFile || !mini.saveImageToPhotosAlbum) return;
    try {
      // Render one fresh frame directly before reading canvas data:uri
      renderOneFrame(performance.now() * 0.001);
      const dataUri = canvas.toDataURL('image/png');
      const res = await mini.writeTempFile({ data: dataUri });
      await mini.saveImageToPhotosAlbum({ filePath: res.filePath });
      showToast('已保存到相册');
    } catch (_err) {
      showToast('保存失败，请检查相册权限');
    }
  });

  // Studio Light Controls
  btnSweep.addEventListener('click', () => {
    sweepEnabled = !sweepEnabled;
    if (!sweepEnabled) updateDynamicLightPosition(lightState.azimuth);
    syncSweepUI();
    clicker.tick();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.lightPreset;
      if (!key || !LIGHT_PRESETS[key]) return;
      Object.assign(lightState, LIGHT_PRESETS[key]);
      sweepEnabled = key === 'apple-ad';
      sweepPhase = 0;
      applyStudioLight(key);
      clicker.tick();
    });
  });

  btnResetLight.addEventListener('click', () => {
    Object.assign(lightState, LIGHT_PRESETS['apple-ad']);
    sweepEnabled = true;
    sweepPhase = 0;
    applyStudioLight('apple-ad');
    clicker.tick();
  });

  const bindSlider = (el: HTMLInputElement, key: keyof StudioLightState) => {
    el.addEventListener('input', () => {
      if (key === 'azimuth' && sweepEnabled) {
        sweepEnabled = false;
        syncSweepUI();
      }
      lightState[key] = parseFloat(el.value);
      applyStudioLight(null);
    });
  };
  bindSlider(slAzimuth, 'azimuth');
  bindSlider(slElevation, 'elevation');
  bindSlider(slKey, 'keyPower');
  bindSlider(slEnv, 'envFill');
  bindSlider(slRim, 'rimPower');
  bindSlider(slGlare, 'glassGlare');
  bindSlider(slTemp, 'tempK');
  bindSlider(slShadow, 'shadow');

  // Pointer Events (unified touch & mouse for Click Wheel + 3D rotate)
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const hitLocal = new Vector3();

  type PointerMode = 'none' | 'rotate' | 'wheel' | 'center';
  let mode: PointerMode = 'none';
  let activePointerId = -1;
  let lastClientX = 0;
  let lastClientY = 0;
  let lastMoveTime = 0;
  let velYaw = 0;
  let velPitch = 0;
  let wheelLastAngle = 0;
  let wheelAngleAccum = 0;
  let wheelDidScroll = false;
  let wheelDownZone: 'top' | 'bottom' | 'left' | 'right' | null = null;
  let wheelHoldTimer: number | null = null;
  let wheelSeekInterval: number | null = null;
  let wheelDidSeek = false;
  let wheelSeekTicks = 0;

  function startWheelHoldSeek(dir: -1 | 1) {
    stopWheelHoldSeek();
    wheelDidSeek = false;
    wheelSeekTicks = 0;
    wheelHoldTimer = window.setTimeout(() => {
      wheelHoldTimer = null;
      if (mode !== 'wheel' || wheelDidScroll) return;
      wheelDidSeek = true;
      os.openNowPlaying();
      os.setSeekingDir(dir);
      player.seekBy(dir * 3);
      clicker.tick();
      wheelSeekInterval = window.setInterval(() => {
        wheelSeekTicks++;
        const step = Math.min(6, 2.5 + wheelSeekTicks * 0.35);
        player.seekBy(dir * step);
        clicker.tick();
      }, 130);
    }, 300);
  }

  function stopWheelHoldSeek(): boolean {
    if (wheelHoldTimer !== null) {
      window.clearTimeout(wheelHoldTimer);
      wheelHoldTimer = null;
    }
    if (wheelSeekInterval !== null) {
      window.clearInterval(wheelSeekInterval);
      wheelSeekInterval = null;
    }
    const hadSeek = wheelDidSeek;
    wheelDidSeek = false;
    os.setSeekingDir(0);
    return hadSeek;
  }

  function setNdc(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function classifyWheelZone(x: number, y: number): 'top' | 'bottom' | 'left' | 'right' {
    if (Math.abs(y) >= Math.abs(x)) return y >= 0 ? 'top' : 'bottom';
    return x >= 0 ? 'right' : 'left';
  }

  function hitTestControls(clientX: number, clientY: number) {
    const normYaw = ((rig.out.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (normYaw > Math.PI * 0.45 && normYaw < Math.PI * 1.55) {
      return { target: 'none' as const };
    }
    setNdc(clientX, clientY);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects([device.centerMesh, device.wheelMesh], false);
    if (hits.length === 0) return { target: 'none' as const };
    if (hits[0].object === device.centerMesh) return { target: 'center' as const };
    hitLocal.copy(hits[0].point);
    device.wheelMesh.worldToLocal(hitLocal);
    return { target: 'wheel' as const, local: hitLocal.clone() };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (activePointerId !== -1) return;
    activePointerId = e.pointerId;
    if (typeof canvas.setPointerCapture === 'function') {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (_err) {
        // ignore
      }
    }
    lastClientX = e.clientX;
    lastClientY = e.clientY;
    lastMoveTime = performance.now();
    velYaw = 0;
    velPitch = 0;

    const hit = hitTestControls(e.clientX, e.clientY);
    if (hit.target === 'center') {
      mode = 'center';
      rig.pressWheel('center');
      clicker.buttonPress();
    } else if (hit.target === 'wheel' && hit.local) {
      mode = 'wheel';
      wheelLastAngle = Math.atan2(hit.local.y, hit.local.x);
      wheelAngleAccum = 0;
      wheelDidScroll = false;
      wheelDownZone = classifyWheelZone(hit.local.x, hit.local.y);
      rig.pressWheel(wheelDownZone);
      if (wheelDownZone === 'right') startWheelHoldSeek(1);
      else if (wheelDownZone === 'left') startWheelHoldSeek(-1);
    } else {
      mode = 'rotate';
      rig.grab();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointerId) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - lastMoveTime) / 1000);
    lastMoveTime = now;

    if (mode === 'rotate') {
      const dx = e.clientX - lastClientX;
      const dy = e.clientY - lastClientY;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      const dYaw = dx * 0.0095;
      const dPitch = dy * 0.0085;
      rig.drag(dYaw, dPitch);
      velYaw = velYaw * 0.5 + (dYaw / dt) * 0.5;
      velPitch = velPitch * 0.5 + (dPitch / dt) * 0.5;
    } else if (mode === 'wheel') {
      setNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects([device.wheelMesh, device.frontMesh, device.centerMesh], false);
      if (hits.length > 0) {
        hitLocal.copy(hits[0].point);
        device.wheelMesh.worldToLocal(hitLocal);
        if (Math.hypot(hitLocal.x, hitLocal.y) > 0.35) {
          const ang = Math.atan2(hitLocal.y, hitLocal.x);
          let delta = ang - wheelLastAngle;
          if (delta > Math.PI) delta -= Math.PI * 2;
          if (delta < -Math.PI) delta += Math.PI * 2;
          wheelLastAngle = ang;
          wheelAngleAccum -= delta;
          const stepRad = 0.27;
          while (Math.abs(wheelAngleAccum) >= stepRad) {
            const dir = Math.sign(wheelAngleAccum);
            wheelAngleAccum -= dir * stepRad;
            if (!wheelDidScroll) {
              wheelDidScroll = true;
              stopWheelHoldSeek();
              rig.pressWheel(null);
            }
            os.scroll(dir);
            clicker.tick();
          }
        }
      }
    }
  });

  function endPointer(e: PointerEvent) {
    if (e.pointerId !== activePointerId) return;
    if (typeof canvas.releasePointerCapture === 'function') {
      try {
        if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch (_err) {
        // ignore
      }
    }

    if (mode === 'center') {
      rig.pressWheel(null);
      os.select();
    } else if (mode === 'wheel') {
      const didSeek = stopWheelHoldSeek();
      rig.pressWheel(null);
      if (!wheelDidScroll && !didSeek && wheelDownZone) {
        clicker.buttonPress();
        if (wheelDownZone === 'top') {
          os.menuBack();
        } else if (wheelDownZone === 'bottom') {
          player.togglePlay();
          os.markDirty();
        } else if (wheelDownZone === 'left') {
          player.prevTrack();
          os.openNowPlaying();
        } else if (wheelDownZone === 'right') {
          player.nextTrack();
          os.openNowPlaying();
        }
      }
    } else if (mode === 'rotate') {
      rig.release(velYaw, velPitch);
      btnFlip.textContent = rig.flippedToBack ? '看正面' : '看背面';
    }

    mode = 'none';
    activePointerId = -1;
  }

  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  // Mouse wheel scroll support in PC simulator
  let wheelAccumPx = 0;
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      wheelAccumPx += e.deltaY;
      const thresh = 36;
      while (Math.abs(wheelAccumPx) >= thresh) {
        const dir = Math.sign(wheelAccumPx);
        wheelAccumPx -= dir * thresh;
        os.scroll(dir);
        clicker.tick();
      }
    },
    { passive: false }
  );

  // Sync player changes
  player.onChange = () => {
    os.markDirty();
    syncPlaybackUI();
  };
  lcd.updateTexture(os.texture);
  syncPlaybackUI();

  // Resize listener (including visualViewport for mobile webviews)
  function onResize() {
    currentDpr = computeBudgetedDpr(qualityTier);
    glRenderer.setPixelRatio(currentDpr);
    glRenderer.setSize(window.innerWidth, window.innerHeight, false);
    if (post) {
      post.resize(Math.round(window.innerWidth * currentDpr), Math.round(window.innerHeight * currentDpr));
    }
    updateCameraFraming();
  }
  window.addEventListener('resize', onResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onResize);
  }

  // Render Loop with visibilitychange pause, context-lost handling, and dynamic frame-time degradation
  let rafId = 0;
  let pausedByVisibility = false;
  let contextLost = false;
  let contextLossCount = 0;
  let prevTime = performance.now();
  const bootTime = prevTime;
  let slowFrameCount = 0;

  function renderOneFrame(timeSec: number) {
    if (qualityTier > 0) {
      backdrop.updateShadow(glRenderer, scene);
    }
    if (post && qualityTier === 2) {
      post.render(scene, camera, timeSec);
    } else {
      glRenderer.setRenderTarget(null);
      glRenderer.render(scene, camera);
    }
  }

  function animate(now: number) {
    if (pausedByVisibility || contextLost) {
      rafId = 0;
      return;
    }
    rafId = window.requestAnimationFrame(animate);
    const frameMs = now - prevTime;
    prevTime = now;
    const dt = Math.min(0.05, Math.max(0.001, frameMs / 1000));

    // Ignore first 2.5s of shader warm-up; degrade only on sustained <19 FPS
    if (now - bootTime > 2500 && frameMs > 54 && frameMs < 500) {
      slowFrameCount++;
      if (slowFrameCount > 60 && qualityTier > 0) {
        slowFrameCount = 0;
        setQualityTier((qualityTier - 1) as 0 | 1);
      }
    } else if (slowFrameCount > 0) {
      slowFrameCount--;
    }

    player.update(dt);
    materials.stepTransition(dt);
    if (sweepEnabled) {
      sweepPhase += dt * 0.55;
      updateDynamicLightPosition(lightState.azimuth + Math.sin(sweepPhase) * 26);
    }
    rig.update(dt);
    device.applyRig(
      rig.out.yaw,
      rig.out.pitch,
      rig.out.roll,
      rig.wheelTiltX,
      rig.wheelTiltY,
      rig.centerPress
    );

    if (os.render(dt)) {
      lcd.updateTexture(os.texture);
      let nextSelectLabel = '中键确认';
      if (os.isNowPlaying()) {
        const m = os.getNowPlayingMode();
        nextSelectLabel = m === 'cover' ? '进度条' : m === 'scrub' ? '看歌词' : '看封面';
      }
      if (actSelect.textContent !== nextSelectLabel) {
        actSelect.textContent = nextSelectLabel;
      }
    }
    renderOneFrame(now * 0.001);
  }

  function startLoop() {
    if (rafId || pausedByVisibility || contextLost) return;
    prevTime = performance.now();
    rafId = window.requestAnimationFrame(animate);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pausedByVisibility = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      player.pause();
    } else {
      pausedByVisibility = false;
      startLoop();
    }
  });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    contextLossCount++;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (contextLossCount >= 2) {
      mountFallbackUI(os, '图形上下文多次中断，已切换 2D 兼容模式');
    } else {
      showToast('图形渲染暂停，正在恢复…');
    }
  });

  canvas.addEventListener('webglcontextrestored', () => {
    if (fallbackShown) return;
    contextLost = false;
    setQualityTier(0);
    lcd.updateTexture(os.texture);
    startLoop();
  });

  startLoop();
}
