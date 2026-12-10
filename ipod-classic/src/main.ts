import './style.css';
import {
  Color,
  DirectionalLight,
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
import { IpodOS, type BackdropOption, type IpodSettings } from './ipod/os';

const BACKDROP_COLORS: Record<BackdropOption, { hex: string; dark: boolean }> = {
  ivory: { hex: '#EDEAE4', dark: false },
  peach: { hex: '#F3CDB8', dark: false },
  slate: { hex: '#282B31', dark: true },
  obsidian: { hex: '#101217', dark: true },
};

interface StudioLightState {
  azimuth: number;   // degrees (-180..180)
  elevation: number; // degrees (-15..75)
  keyPower: number;  // 0..2.4
  envFill: number;   // 0.2..1.8
  rimPower: number;  // 0..1.6
  glassGlare: number;// 0..1.2
  tempK: number;     // 3200..8500
  shadow: number;    // 0..0.65
  bloom: number;     // 0..0.15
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
    shadow: 0.30,
    bloom: 0.036,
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
    bloom: 0.028,
  },
  dramatic: {
    azimuth: -68,
    elevation: 18,
    keyPower: 1.75,
    envFill: 0.45,
    rimPower: 1.15,
    glassGlare: 0.48,
    tempK: 5200,
    shadow: 0.52,
    bloom: 0.052,
  },
  warm: {
    azimuth: -35,
    elevation: 32,
    keyPower: 1.25,
    envFill: 0.92,
    rimPower: 0.42,
    glassGlare: 0.36,
    tempK: 3700,
    shadow: 0.36,
    bloom: 0.044,
  },
  gallery: {
    azimuth: 18,
    elevation: 44,
    keyPower: 1.1,
    envFill: 1.28,
    rimPower: 0.62,
    glassGlare: 0.28,
    tempK: 7200,
    shadow: 0.22,
    bloom: 0.024,
  },
};

function kelvinToColor(kelvin: number): Color {
  // Smooth studio light color temperature approximation (3200K warm tungsten -> 5600K neutral -> 8500K cool daylight)
  const t = (kelvin - 3200) / (8500 - 3200);
  const warm = new Color('#ffcf9e');
  const neutral = new Color('#fffaf4');
  const cool = new Color('#cfe4ff');
  if (t <= 0.45) {
    return warm.clone().lerp(neutral, t / 0.45);
  }
  return neutral.clone().lerp(cool, (t - 0.45) / 0.55);
}

// DOM References
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const sidebarOpenBtn = document.getElementById('sidebar-open') as HTMLButtonElement;
const sidebarCloseBtn = document.getElementById('sidebar-close') as HTMLButtonElement;

const npStatus = document.getElementById('np-status') as HTMLSpanElement;
const npTitle = document.getElementById('np-title') as HTMLDivElement;
const npArtist = document.getElementById('np-artist') as HTMLDivElement;

const actPrev = document.getElementById('act-prev') as HTMLButtonElement;
const actPlay = document.getElementById('act-play') as HTMLButtonElement;
const actNext = document.getElementById('act-next') as HTMLButtonElement;
const actMenu = document.getElementById('act-menu') as HTMLButtonElement;
const actSelect = document.getElementById('act-select') as HTMLButtonElement;

const btnFlip = document.getElementById('btn-flip') as HTMLButtonElement;
const btnResetView = document.getElementById('btn-reset-view') as HTMLButtonElement;
const btnUpload = document.getElementById('btn-upload') as HTMLButtonElement;
const fileInput = document.getElementById('file-input') as HTMLInputElement;

const finishNameEl = document.getElementById('finish-name') as HTMLSpanElement;
const swatchContainer = document.getElementById('color-swatches') as HTMLDivElement;
const colorCustomInput = document.getElementById('color-custom') as HTMLInputElement;
const colorCustomLabel = colorCustomInput.parentElement as HTMLLabelElement;
const paperBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-backdrop]'));

const btnLightSweep = document.getElementById('btn-light-sweep') as HTMLButtonElement;
const btnResetLight = document.getElementById('btn-reset-light') as HTMLButtonElement;
const lightPresetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-light-preset]'));

const slAzimuth = document.getElementById('light-azimuth') as HTMLInputElement;
const slElevation = document.getElementById('light-elevation') as HTMLInputElement;
const slKey = document.getElementById('light-key') as HTMLInputElement;
const slEnv = document.getElementById('light-env') as HTMLInputElement;
const slRim = document.getElementById('light-rim') as HTMLInputElement;
const slGlare = document.getElementById('light-glare') as HTMLInputElement;
const slTemp = document.getElementById('light-temp') as HTMLInputElement;
const slShadow = document.getElementById('light-shadow') as HTMLInputElement;
const slBloom = document.getElementById('light-bloom') as HTMLInputElement;

const valAzimuth = document.getElementById('val-azimuth') as HTMLOutputElement;
const valElevation = document.getElementById('val-elevation') as HTMLOutputElement;
const valKey = document.getElementById('val-key') as HTMLOutputElement;
const valEnv = document.getElementById('val-env') as HTMLOutputElement;
const valRim = document.getElementById('val-rim') as HTMLOutputElement;
const valGlare = document.getElementById('val-glare') as HTMLOutputElement;
const valTemp = document.getElementById('val-temp') as HTMLOutputElement;
const valShadow = document.getElementById('val-shadow') as HTMLOutputElement;
const valBloom = document.getElementById('val-bloom') as HTMLOutputElement;

// 1. Renderer setup (HDR linear pipeline -> PostStack handles NeutralToneMapping + sRGB)
const renderer = new WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: 'high-performance',
  alpha: false,
});
const dpr = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(dpr);
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = NoToneMapping;
renderer.outputColorSpace = SRGBColorSpace;

// 2. Scene, Camera, Procedural Studio IBL, & Key/Rim Lights
const scene = new Scene();
const camera = new PerspectiveCamera(28, window.innerWidth / window.innerHeight, 0.5, 120);

function updateCameraFraming() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  const isMobile = window.innerWidth <= 820;
  const targetH = isMobile ? (aspect < 0.72 ? 14.2 : 13.4) : 13.6;
  const vFovRad = (camera.fov * Math.PI) / 180;
  const distV = (targetH * 0.5) / Math.tan(vFovRad * 0.5);
  const targetW = isMobile ? 8.4 : 9.0;
  const hFovHalf = Math.atan(Math.tan(vFovRad * 0.5) * aspect);
  const distH = (targetW * 0.5) / hFovHalf;
  // Optical centering when desktop right sidebar is open (never shifts on mobile bottom sheet!)
  const sidebarOffset = !isMobile && !document.body.classList.contains('sidebar-collapsed') && window.innerWidth > 960 ? 1.05 : 0;
  camera.position.set(sidebarOffset, -0.12, Math.max(distV, distH));
  camera.lookAt(sidebarOffset, -0.12, 0);
  camera.updateProjectionMatrix();
}

// Start with bottom drawer collapsed on mobile so the 3D iPod is unobstructed on first load
if (window.innerWidth <= 820) {
  document.body.classList.add('sidebar-collapsed');
}
updateCameraFraming();

let studioEnv = buildStudioEnv(renderer, BACKDROP_COLORS.ivory.hex);
scene.environment = studioEnv;
scene.environmentIntensity = 1.0;

const keyLight = new DirectionalLight('#fffaf2', 0.95);
scene.add(keyLight);

const rimLight = new DirectionalLight('#dbe8ff', 0.38);
rimLight.position.set(16, 8, -14);
scene.add(rimLight);

// 3. Hardware, Backdrop, LCD, Post-Processing
const backdrop = new Backdrop();
scene.add(backdrop.mesh);

const materials = createMaterials();
const lcd = new LcdScreen(renderer);
const device = new IpodDevice(materials, lcd);
scene.add(device.root);

const post = new PostStack(renderer, Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr));
const rig = new DeviceRig();

// 4. Studio Lighting State & Real-Time Application
const lightState: StudioLightState = { ...LIGHT_PRESETS['apple-ad'] };
const keyDirTmp = new Vector3();
let sweepEnabled = true;
let sweepPhase = 0;

function updateDynamicLightPosition(azimuthDeg: number) {
  const azRad = (azimuthDeg * Math.PI) / 180;
  const elRad = (lightState.elevation * Math.PI) / 180;

  // Spherical coordinates around +Z front axis
  keyDirTmp.set(
    Math.sin(azRad) * Math.cos(elRad),
    Math.sin(elRad),
    Math.cos(azRad) * Math.cos(elRad)
  ).normalize();

  keyLight.position.copy(keyDirTmp).multiplyScalar(25);
  // Rotate studio IBL gradient scrims smoothly with key azimuth
  scene.environmentRotation.y = ((azimuthDeg + 28) * Math.PI) / 180;

  // Opposite-side sculpting silver rim kicker
  rimLight.position.set(-keyDirTmp.x * 20, Math.max(4, keyDirTmp.y * 12 + 6), -14);

  // Live soft shadow projection follows key light
  backdrop.setLightDir(keyDirTmp);
}

function syncSweepUI() {
  btnLightSweep.classList.toggle('active', sweepEnabled);
  btnLightSweep.textContent = sweepEnabled ? 'Sweep On' : 'Sweep Off';
}

function applyStudioLight(activePreset: string | null = null) {
  updateDynamicLightPosition(lightState.azimuth);
  keyLight.intensity = lightState.keyPower;
  keyLight.color.copy(kelvinToColor(lightState.tempK));
  scene.environmentIntensity = lightState.envFill;
  rimLight.intensity = lightState.rimPower;
  rimLight.color.copy(kelvinToColor(Math.min(8500, lightState.tempK + 1400)));
  backdrop.setShadowStrength(lightState.shadow);

  // Live glass lens reflection strength & HDR bloom
  materials.setGlassGlare(lightState.glassGlare);
  post.setBloom(lightState.bloom);

  // Sync slider positions & numeric readouts
  slAzimuth.value = String(lightState.azimuth);
  slElevation.value = String(lightState.elevation);
  slKey.value = String(lightState.keyPower);
  slEnv.value = String(lightState.envFill);
  slRim.value = String(lightState.rimPower);
  slGlare.value = String(lightState.glassGlare);
  slTemp.value = String(lightState.tempK);
  slShadow.value = String(lightState.shadow);
  slBloom.value = String(lightState.bloom);

  valAzimuth.textContent = `${lightState.azimuth}°`;
  valElevation.textContent = `${lightState.elevation}°`;
  valKey.textContent = lightState.keyPower.toFixed(2);
  valEnv.textContent = lightState.envFill.toFixed(2);
  valRim.textContent = lightState.rimPower.toFixed(2);
  valGlare.textContent = `${Math.round(lightState.glassGlare * 100)}%`;
  valTemp.textContent = `${lightState.tempK}K`;
  valShadow.textContent = `${Math.round(lightState.shadow * 100)}%`;
  valBloom.textContent = `${(lightState.bloom * 100).toFixed(1)}%`;

  lightPresetBtns.forEach((btn) => {
    btn.classList.toggle('active', activePreset !== null && btn.dataset.lightPreset === activePreset);
  });
  syncSweepUI();
}

applyStudioLight('apple-ad');

// 5. Audio, iPod OS & Appearance Sync
const clicker = new ClickerAudio();
const player = new MusicPlayer();

const swatchButtons = new Map<string, HTMLButtonElement>();
let lastBackdrop: BackdropOption = 'ivory';

function syncSwatchUI(activeId: string, customHex?: string) {
  for (const [id, btn] of swatchButtons) {
    const isActive = id === activeId;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-checked', String(isActive));
  }
  colorCustomLabel.classList.toggle('active', activeId === 'custom');
  finishNameEl.textContent = activeId === 'custom'
    ? (customHex ? customHex.toUpperCase() : 'Custom')
    : getFinishPreset(activeId).label;
}

function syncPaperUI(backdropId: BackdropOption) {
  paperBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.backdrop === backdropId);
  });
}

function syncPlaybackSidebar() {
  const snap = player.getSnapshot();
  const track = snap.tracks[snap.currentIndex];
  if (track) {
    npTitle.textContent = track.title;
    npArtist.textContent = `${track.artist} · ${track.album}`;
  }
  npStatus.textContent = snap.playing ? 'Playing' : 'Paused';
  npStatus.classList.toggle('playing', snap.playing);
  actPlay.textContent = snap.playing ? '⏸ Pause' : '▶ Play';
}

function hexLuminance(hex: string): number {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

const applySettings = (s: IpodSettings) => {
  if (s.finish === 'custom' && s.customHex) {
    const wheelLight = hexLuminance(s.customHex) > 0.56;
    materials.setAppearance(s.customHex, wheelLight, 0.36);
  } else {
    const preset = getFinishPreset(s.finish);
    materials.setAppearance(preset.shellHex, preset.wheelLight, preset.roughness);
  }
  syncSwatchUI(s.finish, s.customHex);
  syncPaperUI(s.backdrop);

  if (s.backdrop !== lastBackdrop) {
    lastBackdrop = s.backdrop;
    const bg = BACKDROP_COLORS[s.backdrop];
    backdrop.setPaperColor(bg.hex, bg.dark);
    document.body.style.background = bg.hex;
    studioEnv.dispose();
    studioEnv = buildStudioEnv(renderer, bg.hex);
    scene.environment = studioEnv;
  }

  player.setEq(s.eq);
  player.shuffle = s.shuffle;
  player.repeat = s.repeat;
  clicker.enabled = s.clicker;
  lcd.setBacklight(s.backlight);
};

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
    onSettingsChange: applySettings,
  }
);

player.onChange = () => {
  os.markDirty();
  syncPlaybackSidebar();
};
lcd.updateTexture(os.texture);
syncPlaybackSidebar();

// Build anodized shell color swatches
for (const preset of IPOD_FINISHES) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'color-swatch';
  btn.style.background = preset.swatch;
  btn.title = preset.label;
  btn.setAttribute('role', 'radio');
  btn.setAttribute('aria-label', `${preset.label} iPod finish`);
  btn.addEventListener('click', () => {
    os.settings.finish = preset.id;
    os.settings.customHex = undefined;
    applySettings(os.settings);
    os.markDirty();
    clicker.tick();
  });
  swatchContainer.appendChild(btn);
  swatchButtons.set(preset.id, btn);
}
syncSwatchUI(os.settings.finish);

colorCustomInput.addEventListener('input', () => {
  os.settings.finish = 'custom';
  os.settings.customHex = colorCustomInput.value;
  applySettings(os.settings);
  os.markDirty();
});

paperBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.backdrop as BackdropOption;
    if (!val) return;
    os.settings.backdrop = val;
    applySettings(os.settings);
    os.markDirty();
    clicker.tick();
  });
});

// Sidebar Collapse / Expand
function setSidebarCollapsed(collapsed: boolean) {
  document.body.classList.toggle('sidebar-collapsed', collapsed);
  updateCameraFraming();
}
sidebarCloseBtn.addEventListener('click', () => setSidebarCollapsed(true));
sidebarOpenBtn.addEventListener('click', () => setSidebarCollapsed(false));

// Sidebar Action Controls (supports press-and-hold fast-forward / rewind on ⏭ / ⏮)
function pulseWheel(zone: 'top' | 'bottom' | 'left' | 'right' | 'center') {
  rig.pressWheel(zone);
  clicker.buttonPress();
  window.setTimeout(() => rig.pressWheel(null), 120);
}

function bindTransportButton(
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

bindTransportButton(actPrev, 'left', -1, () => {
  player.prevTrack();
  os.openNowPlaying();
});
actPlay.addEventListener('click', () => {
  pulseWheel('bottom');
  player.togglePlay();
  os.markDirty();
});
bindTransportButton(actNext, 'right', 1, () => {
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

btnFlip.addEventListener('click', () => {
  rig.toggleFlip();
  btnFlip.textContent = rig.flippedToBack ? 'Flip Front' : 'Flip Back';
});
btnResetView.addEventListener('click', () => {
  rig.resetView();
  btnFlip.textContent = 'Flip Back';
});
btnUpload.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  if (fileInput.files && fileInput.files.length > 0) {
    const idx = player.addAudioFiles(fileInput.files);
    if (idx >= 0) os.openNowPlaying();
    fileInput.value = '';
  }
});

// Studio Light Presets & Sliders
btnLightSweep.addEventListener('click', () => {
  sweepEnabled = !sweepEnabled;
  if (!sweepEnabled) {
    updateDynamicLightPosition(lightState.azimuth);
  }
  syncSweepUI();
  clicker.tick();
});

lightPresetBtns.forEach((btn) => {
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

const bindSlider = (input: HTMLInputElement, key: keyof StudioLightState) => {
  input.addEventListener('input', () => {
    if (key === 'azimuth' && sweepEnabled) {
      sweepEnabled = false;
      syncSweepUI();
    }
    lightState[key] = parseFloat(input.value);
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
bindSlider(slBloom, 'bloom');

// 6. Raycast Click Wheel + Circular Scroll + Hand-Inspection Pointer Controls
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

let wheelStartAngle = 0;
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
  if (Math.abs(y) >= Math.abs(x)) {
    return y >= 0 ? 'top' : 'bottom';
  }
  return x >= 0 ? 'right' : 'left';
}

function hitTestControls(clientX: number, clientY: number): { target: 'center' | 'wheel' | 'none'; local?: Vector3 } {
  const normYaw = ((rig.out.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  if (normYaw > Math.PI * 0.45 && normYaw < Math.PI * 1.55) {
    return { target: 'none' };
  }
  setNdc(clientX, clientY);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects([device.centerMesh, device.wheelMesh], false);
  if (hits.length === 0) return { target: 'none' };
  const top = hits[0];
  if (top.object === device.centerMesh) {
    return { target: 'center' };
  }
  hitLocal.copy(top.point);
  device.wheelMesh.worldToLocal(hitLocal);
  return { target: 'wheel', local: hitLocal.clone() };
}

canvas.addEventListener('pointerdown', (e) => {
  if (activePointerId !== -1) return;
  activePointerId = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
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
    wheelStartAngle = Math.atan2(hit.local.y, hit.local.x);
    wheelLastAngle = wheelStartAngle;
    wheelAngleAccum = 0;
    wheelDidScroll = false;
    wheelDownZone = classifyWheelZone(hit.local.x, hit.local.y);
    rig.pressWheel(wheelDownZone);
    if (wheelDownZone === 'right') startWheelHoldSeek(1);
    else if (wheelDownZone === 'left') startWheelHoldSeek(-1);
  } else {
    mode = 'rotate';
    rig.grab();
    canvas.classList.add('dragging');
  }
});

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  rig.leanX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  rig.leanY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

  if (mode === 'none') {
    const hover = hitTestControls(e.clientX, e.clientY);
    canvas.classList.toggle('pointer', hover.target !== 'none');
    return;
  }
  if (e.pointerId !== activePointerId) return;

  const now = performance.now();
  const dt = Math.max(0.004, (now - lastMoveTime) / 1000);
  lastMoveTime = now;

  if (mode === 'rotate') {
    const dx = e.clientX - lastClientX;
    const dy = e.clientY - lastClientY;
    lastClientX = e.clientX;
    lastClientY = e.clientY;
    const dYaw = dx * 0.0085;
    const dPitch = dy * 0.0075;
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
  if (canvas.hasPointerCapture(e.pointerId)) {
    canvas.releasePointerCapture(e.pointerId);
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
    canvas.classList.remove('dragging');
    btnFlip.textContent = rig.flippedToBack ? 'Flip Front' : 'Flip Back';
  }

  mode = 'none';
  activePointerId = -1;
}

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => {
  if (mode === 'none') {
    rig.leanX = 0;
    rig.leanY = 0;
  }
});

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

// Keyboard controls (ignored when typing/dragging sliders)
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
    e.preventDefault();
    os.scroll(1);
    clicker.tick();
  } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    e.preventDefault();
    os.scroll(-1);
    clicker.tick();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    pulseWheel('center');
    os.select();
  } else if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'm' || e.key === 'M') {
    e.preventDefault();
    pulseWheel('top');
    os.menuBack();
  } else if (e.key === ' ') {
    e.preventDefault();
    pulseWheel('bottom');
    player.togglePlay();
    os.markDirty();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    if (e.shiftKey || e.repeat) {
      os.openNowPlaying();
      player.seekBy(e.shiftKey ? 10 : 5);
      clicker.tick();
    } else {
      pulseWheel('right');
      player.nextTrack();
      os.openNowPlaying();
    }
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    if (e.shiftKey || e.repeat) {
      os.openNowPlaying();
      player.seekBy(e.shiftKey ? -10 : -5);
      clicker.tick();
    } else {
      pulseWheel('left');
      player.prevTrack();
      os.openNowPlaying();
    }
  } else if (e.key === 'l' || e.key === 'L') {
    e.preventDefault();
    pulseWheel('center');
    os.toggleLyrics();
  } else if (e.key === 'f' || e.key === 'F') {
    rig.toggleFlip();
    btnFlip.textContent = rig.flippedToBack ? 'Flip Front' : 'Flip Back';
  }
});

// Drag-and-drop audio files anywhere on window
window.addEventListener('dragover', (e) => {
  e.preventDefault();
  document.body.classList.add('drop-active');
});
window.addEventListener('dragleave', (e) => {
  if (e.relatedTarget === null) document.body.classList.remove('drop-active');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('drop-active');
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    const idx = player.addAudioFiles(e.dataTransfer.files);
    if (idx >= 0) os.openNowPlaying();
  }
});

window.addEventListener('resize', () => {
  const newDpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(newDpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  post.resize(Math.round(window.innerWidth * newDpr), Math.round(window.innerHeight * newDpr));
  updateCameraFraming();
});

// 7. Main 60fps Studio Render Loop
let prevTime = performance.now();
function animate(now: number) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;

  player.update(dt);
  materials.stepTransition(dt);
  if (sweepEnabled) {
    sweepPhase += dt * 0.55;
    const sweepAz = lightState.azimuth + Math.sin(sweepPhase) * 26;
    updateDynamicLightPosition(sweepAz);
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
    let nextSelectLabel = 'Select';
    if (os.isNowPlaying()) {
      const m = os.getNowPlayingMode();
      nextSelectLabel = m === 'cover' ? 'Scrub' : m === 'scrub' ? 'Lyrics' : 'Cover Art';
    }
    if (actSelect.textContent !== nextSelectLabel) {
      actSelect.textContent = nextSelectLabel;
    }
  }

  backdrop.updateShadow(renderer, scene);
  post.render(scene, camera, now * 0.001);
}

requestAnimationFrame(animate);
