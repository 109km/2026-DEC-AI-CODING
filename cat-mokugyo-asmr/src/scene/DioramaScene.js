import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCatRig } from './catBuilder.js';
import { createMokugyoRig } from './mokugyoBuilder.js';
import { createAlmsBowlRig } from './bowlBuilder.js';
import { createShrineDiorama } from './shrineBuilder.js';
import { disposeObject3D } from './disposeUtils.js';
import { IS_XHS_BUILD } from '../platform/xhsBridge.js';

export class DioramaScene {
  constructor(container, { onTap, onBowlTap, onPet, onBandTap }) {
    this.container = container;
    this.onTap = onTap;
    this.onBowlTap = onBowlTap;
    this.onPet = onPet;
    this.onBandTap = onBandTap;

    this.webglUnavailable = false;
    this.contextLost = false;
    this.paused = false;
    this.rafId = null;
    this.qualityTier = 'normal'; // 'normal' | 'low'
    this._slowFrameStreak = 0;
    this._lastFrameMs = 0;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 130);
    this.lookTarget = new THREE.Vector3(0, 0.78, 0.05);

    this.renderer = null;
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      this.webglUnavailable = true;
    }

    if (this.webglUnavailable || !this.renderer) {
      this._init2DFallback();
      return;
    }

    this._applyPixelBudget(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    container.appendChild(this.renderer.domElement);

    // Handle WebGL context loss/restore cleanly without infinite reload loops
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this._showContextNotice(true);
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this._showContextNotice(false);
      this.clock.getDelta();
      if (!this.paused && this.rafId === null) {
        this.rafId = requestAnimationFrame(this.animate);
      }
    });

    // Lightweight procedural studio environment map so gold, chrome, lacquered piano & rippling water gleam!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.34;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xf6ead9, 0xb89578, 0.74);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffd6a5, 1.15);
    this.keyLight.position.set(3.4, 5.8, 4.2);
    this.keyLight.castShadow = true;
    const shadowRes = 1024;
    this.keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 24;
    // Tight shadow frustum centered on the cat, instruments, and stage (sharp 1024px shadows at 4x less GPU cost!)
    const d = 6.2;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0008;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xff9e7d, 0.7);
    this.rimLight.position.set(-3.8, 3.2, -3.5);
    this.scene.add(this.rimLight);

    // Warm bedside candlelight fill (softly fades in ONLY during Sleep Mode to cast cozy amber glow on cat & instruments!)
    this.sleepCandleLight = new THREE.PointLight(0xffa954, 0, 8.2, 1.65);
    this.sleepCandleLight.position.set(0.28, 1.92, 1.62);
    this.scene.add(this.sleepCandleLight);

    // Cached base atmosphere lighting so Sleep Mode nightfall blends cleanly on top of any scene
    this._baseAtmo = {
      hemiColor: new THREE.Color(0xf6ead9),
      hemiIntensity: 0.74,
      keyColor: new THREE.Color(0xffd6a5),
      keyIntensity: 1.15,
      rimColor: new THREE.Color(0xff9e7d),
      rimIntensity: 0.7,
      envIntensity: 0.34,
    };
    this._sleepNightHemi = new THREE.Color(0x463d58);
    this._sleepNightKey = new THREE.Color(0xffb266);
    this._sleepNightRim = new THREE.Color(0xff9452);
    this._tmpColor = new THREE.Color();

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.shrine = createShrineDiorama();
    this.worldGroup.add(this.shrine.root);

    // Guided 6-breaths/min golden breathing halo behind the cat (Sleep Mode sanctuary visual!)
    this.sleepBreathHalo = this._createSleepBreathHalo();
    this.worldGroup.add(this.sleepBreathHalo.group);

    this.catRig = null;
    this.catPortraitCache = new Map();
    this.mokugyoRig = null;
    this.bowlRig = null;
    this.currentCatConfig = null;

    // Solo vs 7-Cat Band vs Sleep/ASMR Mode state
    this.mode = 'solo'; // 'solo' | 'band' | 'sleep'
    this.isHomeScene = true;
    this.sleepEcoMode = false;
    this._lastEcoRenderMs = 0;
    this.bandGroup = new THREE.Group();
    this.bandGroup.visible = false;
    this.worldGroup.add(this.bandGroup);
    this.bandMembers = [];
    this.bandBuilt = false;
    this.bandFishId = null;
    this.bandSongPlaying = false;
    this.camDistCurrent = 7.5;
    this.camHeightCurrent = 3.15;
    this.camLookYCurrent = 1.18;

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.bonkAnim = 1;
    this.bowlAnim = 1;
    this.sleepBonkAnim = 1;
    this.sleepBowlAnim = 1;
    this.sleepFishActive = true;
    this.sleepDimmed = false;
    this.sleepDimBlend = 0; // 0 = normal nightfall, 1 = extra-dimmed bedroom lighting
    this.sleepLying = false; // true after sleep countdown ends (cat curls up lying down on cushion)
    this.sleepLyingBlend = 0; // 0 = seated, 1 = curled lying-down sleep motion
    this.sleepLightBlend = 0; // 0 = bright normal/auto lighting, 1 = cozy warm nightfall sanctuary
    this.sleepElapsed = 0; // seconds spent in Sleep Mode for progressive drowsy -> deep sleep arc
    this.sleepBreathPhase = 0; // 0..1 within 10s sleep breath cycle (0..0.4 inhale, 0.4..1.0 exhale)
    this.sleepYawnTimer = 6.5; // first cute sleepy yawn ~6.5s after entering Sleep Mode
    this.sleepYawnAnim = 1; // 0..1 active yawn progress (1 = idle)
    this.bonkCount = 0;
    this.waveLeftPaw = false;
    this.fishSquash = 0;
    this.bowlRingPulse = 0;
    this.happyTimer = 0;
    this.knockExprTimer = 0;
    this.petExprTimer = 0;
    this.petSquish = 0;
    this.idleTimer = 0;
    this.knockExprTimer = 0;
    this.petExprTimer = 0;
    this.isSleeping = false;
    this.stickState = 'held'; // 'held' | 'puttingDown' | 'aside' | 'catching'
    this.stickPhaseTime = 0;
    this.stickRestBlend = 0;
    this.pendingBonkOpts = null;
    this.tongueOut = 0;
    this.ahogeSpring = 0;
    this.blinkTimer = 2.6;
    this.isBlinking = false;
    this.petCooldown = 0;

    // Reusable scratch math objects for zero-GC mallet hand-off & exact strike-point contact solving
    this._holdWorldPos = new THREE.Vector3();
    this._holdWorldQuat = new THREE.Quaternion();
    this._rootInvMat = new THREE.Matrix4();
    this._rootWorldQuatInv = new THREE.Quaternion();
    this._holdLocalPos = new THREE.Vector3();
    this._holdLocalQuat = new THREE.Quaternion();
    this._tipWorldPos = new THREE.Vector3();
    this._vfxOrigin = new THREE.Vector3();
    this._lastHoverHitMs = 0;

    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.isDragging = false;
    this.pointerStart = { x: 0, y: 0, time: 0 };
    this.dragDist = 0;
    this.petRubDist = 0;
    this.startedOnCat = false;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.handleResize = this.handleResize.bind(this);
    this.animate = this.animate.bind(this);

    window.addEventListener('resize', this.handleResize);
    this.bindPointerEvents();
    this.handleResize();
    this.rafId = requestAnimationFrame(this.animate);
  }

  _applyPixelBudget(w, h) {
    if (!this.renderer) return;
    const isLow = this.qualityTier === 'low';
    const maxDpr = isLow ? 1.0 : IS_XHS_BUILD ? 1.4 : 1.75;
    const maxPixels = isLow ? 900000 : IS_XHS_BUILD ? 1600000 : 2200000;
    const rawDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const area = Math.max(1, w * h);
    const pixelLimitedDpr = Math.sqrt(maxPixels / area);
    const finalDpr = Math.max(0.75, Math.min(rawDpr, pixelLimitedDpr));
    this.renderer.setPixelRatio(finalDpr);
  }

  _downgradeQuality() {
    if (this.qualityTier === 'low' || !this.renderer) return;
    this.qualityTier = 'low';
    this.renderer.shadowMap.enabled = false;
    if (this.keyLight) this.keyLight.castShadow = false;
    this._applyPixelBudget(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
  }

  _showContextNotice(show) {
    if (!this.container) return;
    let el = this.container.querySelector('.webgl-context-notice');
    if (show) {
      if (!el) {
        el = document.createElement('div');
        el.className = 'webgl-context-notice';
        el.setAttribute('role', 'status');
        el.textContent = '3D 画面正在恢复中… / Restoring 3D scene…';
        this.container.appendChild(el);
      }
      el.classList.remove('hidden');
    } else if (el) {
      el.classList.add('hidden');
    }
  }

  // Graceful interactive 2D sanctuary fallback when WebGL is unavailable on legacy devices
  _init2DFallback() {
    this.catPortraitCache = new Map();
    const wrap = document.createElement('div');
    wrap.className = 'fallback-2d-stage';
    wrap.innerHTML = `
      <div class="fallback-2d-badge">2D 轻享模式</div>
      <button type="button" class="fallback-2d-cat" aria-label="Pet cat">
        <span class="fallback-2d-cat-emoji" id="fb-cat-emoji">🐱</span>
      </button>
      <div class="fallback-2d-instruments">
        <button type="button" class="fallback-2d-btn" id="fb-bowl-btn">
          <span class="fallback-2d-inst-emoji">🔔</span>
          <span>颂钵</span>
        </button>
        <button type="button" class="fallback-2d-btn fallback-2d-fish" id="fb-fish-btn">
          <span class="fallback-2d-inst-emoji">🪵</span>
          <span>木鱼</span>
        </button>
      </div>
    `;
    const catBtn = wrap.querySelector('.fallback-2d-cat');
    const fishBtn = wrap.querySelector('#fb-fish-btn');
    const bowlBtn = wrap.querySelector('#fb-bowl-btn');
    catBtn.addEventListener('click', (e) => this.onPet?.(e.clientX, e.clientY));
    fishBtn.addEventListener('click', (e) => {
      fishBtn.classList.remove('bonk');
      void fishBtn.offsetWidth;
      fishBtn.classList.add('bonk');
      this.onTap?.(e.clientX, e.clientY);
    });
    bowlBtn.addEventListener('click', (e) => {
      bowlBtn.classList.remove('bonk');
      void bowlBtn.offsetWidth;
      bowlBtn.classList.add('bonk');
      this.onBowlTap?.(e.clientX, e.clientY);
    });
    this._fallbackCatEmoji = wrap.querySelector('#fb-cat-emoji');
    this.container.appendChild(wrap);
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (this.webglUnavailable) return;
    if (this.paused) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (!this.contextLost && this.rafId === null) {
      this.clock.getDelta();
      this._lastFrameMs = 0;
      this.rafId = requestAnimationFrame(this.animate);
    }
  }

  setCat(catConfig, hatId) {
    this.currentCatConfig = catConfig;
    if (this.webglUnavailable) {
      if (this._fallbackCatEmoji && catConfig?.emoji) {
        this._fallbackCatEmoji.textContent = catConfig.emoji;
      }
      return;
    }
    if (this.catRig) {
      this.worldGroup.remove(this.catRig.root);
      disposeObject3D(this.catRig.root);
    }
    this.catRig = createCatRig(catConfig, hatId);
    this.catRig.root.position.set(0, 0.04, -0.34);
    this.worldGroup.add(this.catRig.root);
    this.catRig.bodyPivot.scale.set(0.86, 1.16, 0.86);
    this.idleTimer = 0;
    this.knockExprTimer = 0;
    this.petExprTimer = 0;
    this.isSleeping = this.mode === 'sleep';
    this.stickState = this.mode === 'sleep' && !this.sleepFishActive ? 'aside' : 'held';
    this.stickPhaseTime = 0;
    this.stickRestBlend = this.mode === 'sleep' && !this.sleepFishActive ? 1 : 0;
    this.pendingBonkOpts = null;
  }

  // Render a crisp studio-lit 3D headshot of each cat's actual face (cached once per cat, 0 KB bundle cost!)
  getCatPortraitUrl(catConfig) {
    if (!catConfig?.id || !this.renderer) return null;
    if (this.catPortraitCache.has(catConfig.id)) {
      return this.catPortraitCache.get(catConfig.id);
    }

    const S = 256;
    if (!this._portraitRT) {
      this._portraitRT = new THREE.WebGLRenderTarget(S, S, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
      });
      this._portraitScene = new THREE.Scene();
      if (this.envRenderTarget) {
        this._portraitScene.environment = this.envRenderTarget.texture;
        this._portraitScene.environmentIntensity = 0.28;
      }
      this._portraitScene.add(new THREE.HemisphereLight(0xfef3e4, 0xc9a88c, 0.95));
      const pKey = new THREE.DirectionalLight(0xffebd2, 1.18);
      pKey.position.set(1.6, 2.2, 3.4);
      this._portraitScene.add(pKey);
      const pRim = new THREE.DirectionalLight(0xfff1dc, 0.42);
      pRim.position.set(-2.0, 1.5, -2.0);
      this._portraitScene.add(pRim);
      this._portraitCam = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
    }

    const rig = createCatRig(catConfig, 'none');
    if (rig.malletGroup) rig.malletGroup.visible = false;
    if (rig.bowlMalletGroup) rig.bowlMalletGroup.visible = false;
    rig.root.rotation.y = 0.12;
    this._portraitScene.add(rig.root);
    rig.root.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(rig.headPivot);
    if (catConfig.id === 'mainecoon') {
      // Include Maine Coon's iconic fluffy white lion mane around its face
      box.min.y -= 0.08;
      box.min.x -= 0.09;
      box.max.x += 0.09;
    }
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxSpan = Math.max(size.x, size.y) * 0.47;
    const fovRad = THREE.MathUtils.degToRad(this._portraitCam.fov * 0.5);
    const dist = maxSpan / Math.tan(fovRad) + size.z * 0.36;
    const targetY = center.y - size.y * 0.01;
    this._portraitCam.position.set(center.x, targetY + size.y * 0.03, center.z + dist);
    this._portraitCam.lookAt(center.x, targetY, center.z);
    this._portraitCam.updateMatrixWorld(true);

    const prevTarget = this.renderer.getRenderTarget();
    const prevClearColor = new THREE.Color();
    this.renderer.getClearColor(prevClearColor);
    const prevClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setRenderTarget(this._portraitRT);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear(true, true, true);
    this.renderer.render(this._portraitScene, this._portraitCam);

    const pixels = new Uint8Array(S * S * 4);
    this.renderer.readRenderTargetPixels(this._portraitRT, 0, 0, S, S, pixels);

    this.renderer.setRenderTarget(prevTarget);
    this.renderer.setClearColor(prevClearColor, prevClearAlpha);

    this._portraitScene.remove(rig.root);
    disposeObject3D(rig.root);

    // Convert linear render-target pixels -> ACES Filmic sRGB + flip Y + 2x SSAA downscale to 128x128
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = S;
    rawCanvas.height = S;
    const rctx = rawCanvas.getContext('2d');
    const imgData = rctx.createImageData(S, S);
    const dst = imgData.data;
    const aces = (v) => {
      const x = v * 0.94;
      const y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
      const clamped = Math.max(0, Math.min(1, y));
      return clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    };

    for (let y = 0; y < S; y++) {
      const srcRow = (S - 1 - y) * S * 4;
      const dstRow = y * S * 4;
      for (let x = 0; x < S; x++) {
        const si = srcRow + x * 4;
        const di = dstRow + x * 4;
        const a = pixels[si + 3];
        if (a === 0) {
          dst[di] = 0;
          dst[di + 1] = 0;
          dst[di + 2] = 0;
          dst[di + 3] = 0;
        } else {
          dst[di] = Math.round(aces(pixels[si] / 255) * 255);
          dst[di + 1] = Math.round(aces(pixels[si + 1] / 255) * 255);
          dst[di + 2] = Math.round(aces(pixels[si + 2] / 255) * 255);
          dst[di + 3] = a;
        }
      }
    }
    rctx.putImageData(imgData, 0, 0);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = 128;
    outCanvas.height = 128;
    const octx = outCanvas.getContext('2d');
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(rawCanvas, 0, 0, 128, 128);

    const url = outCanvas.toDataURL('image/png');
    this.catPortraitCache.set(catConfig.id, url);
    return url;
  }

  setHat(hatId) {
    if (this.catRig) {
      this.catRig.setHat(hatId);
      if (this.mode !== 'sleep') {
        this.happyTimer = Math.max(this.happyTimer, 0.75);
        this.idleTimer = 0;
        if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
          this.startWakeCatch(null);
        }
      }
    }
  }

  setMokugyo(fishConfig) {
    if (this.webglUnavailable) return;
    if (this.mokugyoRig) {
      this.worldGroup.remove(this.mokugyoRig.root);
      disposeObject3D(this.mokugyoRig.root);
    }
    this.mokugyoRig = createMokugyoRig(fishConfig, { scale: 0.88 });
    const isGiant = fishConfig?.id === 'giant_temple';
    const isLarge = fishConfig?.id === 'ebony' || fishConfig?.id === 'cypress_bass';
    this.mokugyoRig.root.position.set(isGiant ? 0.64 : isLarge ? 0.54 : 0.50, 0.04, isGiant ? 0.94 : 0.90);
    this._fishBasePos = this.mokugyoRig.root.position.clone();
    this.mokugyoRig.root.rotation.y = -0.22;
    this.mokugyoRig.root.visible = this.mode !== 'band';
    this.worldGroup.add(this.mokugyoRig.root);
    this.fishSquash = 0.7;
  }

  setAlmsBowl(bowlConfig) {
    if (this.webglUnavailable) return;
    if (this.bowlRig) {
      this.worldGroup.remove(this.bowlRig.root);
      disposeObject3D(this.bowlRig.root);
    }
    this.bowlRig = createAlmsBowlRig(bowlConfig, { scale: 0.88 });
    const isBass = bowlConfig?.id === 'tibetan_bass';
    this.bowlRig.root.position.set(isBass ? -0.57 : -0.52, 0.04, isBass ? 0.89 : 0.88);
    this._bowlBasePos = this.bowlRig.root.position.clone();
    this.bowlRig.root.rotation.y = 0.20;
    this.bowlRig.root.visible = this.mode !== 'band';
    this.worldGroup.add(this.bowlRig.root);
    this.bowlRingPulse = 0.75;
  }

  setPlacedDecor() {
    if (this.webglUnavailable) return;
    // Keep the room serene and uncluttered — only the cat, wooden fish, and Alms Bowl are displayed
    this.shrine.setPlacedDecor([]);
  }

  setSceneTheme(sceneConfig) {
    this.isHomeScene = !!sceneConfig?.isHome || sceneConfig?.id === 'home';
    if (this.webglUnavailable) return;
    this.shrine.setSceneTheme(sceneConfig);
    this.handleResize();
  }

  setMode(
    mode,
    { cats = [], fishSkins = [], bowlSkins = [], seatOrder = [0, 1, 2, 4, 3, 5, 6], equippedHat = 'none', unlockedHats = [] } = {}
  ) {
    const nextMode = mode === 'band' ? 'band' : mode === 'sleep' ? 'sleep' : 'solo';
    const prevMode = this.mode;
    this.mode = nextMode;
    if (this.webglUnavailable) return;
    const isBand = nextMode === 'band';
    const isSleep = nextMode === 'sleep';

    if (this.catRig) this.catRig.root.visible = !isBand;
    if (this.mokugyoRig) this.mokugyoRig.root.visible = !isBand;
    if (this.bowlRig) this.bowlRig.root.visible = !isBand;
    this.shrine.setBandLayout(isBand);

    if (isBand) {
      this.ensureBandStage(cats, fishSkins, bowlSkins, seatOrder, equippedHat, unlockedHats);
      this.bandGroup.visible = true;
    } else {
      this.bandGroup.visible = false;
    }

    // Keep pixel budget respected in Sleep Mode (only throttle FPS while dark Dim Veil covers the screen!)
    this._applyPixelBudget(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
    this.sleepEcoMode = false;

    if (isSleep) {
      this.isSleeping = true;
      this.sleepLying = false;
      this.sleepBonkAnim = 1;
      this.sleepElapsed = 0;
      this.sleepBreathPhase = 0;
      this.sleepYawnTimer = 6.5;
      this.sleepYawnAnim = 1;
      if (this.sleepFishActive) {
        // Hold mallet gently in sleepy posture so the cat knocks on every soft ASMR beat
        this.stickState = 'held';
        this.stickRestBlend = 0;
      } else if (this.stickState === 'held') {
        this.stickState = 'puttingDown';
        this.stickPhaseTime = 0;
      }
      this.shrine.fireflyGroup.visible = true;
    } else if (prevMode === 'sleep') {
      this.sleepDimmed = false;
      this.sleepLying = false;
      this.sleepBonkAnim = 1;
      this.sleepElapsed = 0;
      this.sleepYawnAnim = 1;
      if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
        this.startWakeCatch(null);
      }
    }

    this.handleResize();
  }

  // Toggle whether the sleeping cat holds & knocks the mallet (ON) or sets it aside to curl up (OFF)
  setSleepFishActive(active) {
    this.sleepFishActive = Boolean(active);
    if (this.mode !== 'sleep') return;
    if (this.sleepFishActive && !this.sleepLying) {
      if (this.stickState === 'aside' || this.stickState === 'puttingDown') {
        this.stickState = 'catching';
        this.stickPhaseTime = 0;
      }
    } else if (!this.sleepFishActive && (this.stickState === 'held' || this.stickState === 'catching')) {
      this.stickState = 'puttingDown';
      this.stickPhaseTime = 0;
    }
  }

  // Transition the cat smoothly into a cozy curled-up lying sleep pose on the cushion (used after Sleep Mode countdown finishes)
  setSleepLying(lying) {
    this.sleepLying = Boolean(lying);
    if (this.mode !== 'sleep') return;
    if (this.sleepLying) {
      this.isSleeping = true;
      this.sleepFishActive = false;
      if (this.stickState === 'held' || this.stickState === 'catching') {
        this.stickState = 'puttingDown';
        this.stickPhaseTime = 0;
      }
    } else if (this.sleepFishActive && (this.stickState === 'aside' || this.stickState === 'puttingDown')) {
      this.stickState = 'catching';
      this.stickPhaseTime = 0;
    }
  }

  // Throttle FPS ONLY while the dark OLED Dim Veil is covering the screen (preserves full crisp DPR!)
  setSleepDimmed(dimmed) {
    this.sleepDimmed = Boolean(dimmed);
    this.sleepEcoMode = this.mode === 'sleep' && this.sleepDimmed;
  }

  // Exact world-space top-shell Y of the equipped Wooden Fish at (wx, wz), preventing mallet pass-through!
  _getWoodenFishSurfaceY(wx, wz) {
    const scale = this.mokugyoRig?.root?.scale?.x ?? 0.88;
    const cx = this.mokugyoRig?.root?.position?.x ?? 0.50;
    const cz = this.mokugyoRig?.root?.position?.z ?? 0.90;
    const squash = this.mokugyoRig?.fishPivot?.scale?.y ?? 1.0;
    const cy = 0.04 + 0.46 * scale * squash;
    const rx = 0.5568 * scale;
    const ry = 0.4128 * scale * squash;
    const rz = 0.4608 * scale;
    // Rotate (wx - cx, wz - cz) by +0.22 rad (inverse of fish root rotation.y = -0.22)
    const dx = wx - cx;
    const dz = wz - cz;
    const cosA = Math.cos(0.22);
    const sinA = Math.sin(0.22);
    const lx = dx * cosA - dz * sinA;
    const lz = dx * sinA + dz * cosA;
    const r2 = (lx / rx) * (lx / rx) + (lz / rz) * (lz / rz);
    if (r2 >= 0.96) {
      return cy + ry * 0.20;
    }
    return cy + ry * Math.sqrt(1 - r2);
  }

  // Exact world-space upper rim Y of the equipped Alms Bowl (scales cleanly with bowl size)
  _getAlmsBowlRimY() {
    const scale = this.bowlRig?.root?.scale?.x ?? 0.88;
    const bob = this.bowlRig?.bowlPivot?.position?.y ?? 0.078;
    const rimY = this.bowlRig?.rimY ?? 0.452;
    return 0.04 + (bob + rimY) * scale;
  }

  // Zero-GC 10-step binary search for the exact paw pitch (rotation.x) where tipAnchor kisses the instrument surface!
  _solveContactPawRx(pawPivot, tipAnchor, getTargetY, pawZ = 0, loInit = -0.36, hiInit = 0.62) {
    if (!this.catRig || !tipAnchor) return 0.12;
    const savedX = pawPivot.rotation.x;
    const savedY = pawPivot.rotation.y;
    const savedZ = pawPivot.rotation.z;
    let lo = loInit;
    let hi = hiInit;
    pawPivot.rotation.y = 0;
    pawPivot.rotation.z = pawZ;
    this.catRig.root.updateMatrixWorld(true);
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) * 0.5;
      pawPivot.rotation.x = mid;
      pawPivot.updateMatrixWorld(true);
      tipAnchor.getWorldPosition(this._tipWorldPos);
      const targetY = getTargetY(this._tipWorldPos.x, this._tipWorldPos.z);
      if (this._tipWorldPos.y > targetY) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    pawPivot.rotation.set(savedX, savedY, savedZ);
    return (lo + hi) * 0.5;
  }

  // Gentle drowsy cat knock + dreamy candlelit wood-resonance VFX in Sleep Mode (eyes stay peacefully closed!)
  triggerSleepFishPulse() {
    if (this.mode !== 'sleep' || this.sleepLying || !this.mokugyoRig) return;
    if (this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.stickState = 'held';
      this.stickRestBlend = 0;
    }
    this.sleepBonkAnim = 0;
    this.fishSquash = 0.68;
    const accent = this.mokugyoRig.accentColor || 0xffe29a;
    const fp = this.mokugyoRig.root.position;
    const fScale = this.mokugyoRig.root.scale.x || 0.88;
    this.shrine.triggerFishVfx(this._vfxOrigin.set(fp.x, 0.04 + 0.64 * fScale, fp.z), {
      colorHex: accent,
      gentle: true,
    });
  }

  // Gentle drowsy left-paw Alms Bowl chime + soft ascending harmonic rings in Sleep Mode!
  triggerSleepBowlPulse() {
    if (this.mode !== 'sleep' || this.sleepLying || !this.bowlRig) return;
    if (this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.stickState = 'held';
      this.stickRestBlend = 0;
    }
    this.sleepBowlAnim = 0;
    this.bowlRingPulse = 0.92;
    const accent = this.bowlRig.accentColor || 0xffdc7a;
    this.shrine.triggerBowlVfx(this._vfxOrigin.set(-0.52, 0.54, 0.88), {
      colorHex: accent,
      gentle: true,
    });
  }

  setBandSongPlaying(playing) {
    this.bandSongPlaying = !!playing;
  }

  createBandRiser() {
    const riser = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xc28a58, roughness: 0.64, metalness: 0.03 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x7b4f2e, roughness: 0.72, metalness: 0.04 });
    const runnerMat = new THREE.MeshStandardMaterial({ color: 0xf4e5c8, roughness: 0.9, metalness: 0.0 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x729d79, roughness: 0.85, metalness: 0.0 });

    const centerW = 3.46;
    const depth = 1.66;
    const endR = depth / 2;
    const height = 0.34;
    const riserZ = -1.00;

    const addPill = (w, h, r, y, mat, cast = false) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, r * 2), mat);
      box.position.set(0, y, riserZ);
      box.receiveShadow = true;
      box.castShadow = cast;
      riser.add(box);
      for (const side of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat);
        cap.position.set(side * (w / 2), y, riserZ);
        cap.receiveShadow = true;
        cap.castShadow = cast;
        riser.add(cap);
      }
    };

    // Lower walnut base lip + warm honey-oak choir riser deck + cozy woven runner mat
    addPill(centerW + 0.04, 0.07, endR + 0.04, 0.045, trimMat, false);
    addPill(centerW, height, endR, 0.02 + height / 2, deckMat, true);
    addPill(centerW - 0.08, 0.02, endR - 0.10, 0.02 + height + 0.01, runnerMat, false);
    addPill(centerW - 0.14, 0.022, endR - 0.16, 0.02 + height + 0.011, stripeMat, false);
    addPill(centerW - 0.22, 0.024, endR - 0.22, 0.02 + height + 0.012, runnerMat, false);

    return riser;
  }

  ensureBandStage(
    cats,
    fishSkins = [],
    bowlSkins = [],
    seatOrder = [0, 1, 2, 4, 3, 5, 6],
    equippedHat = 'none',
    unlockedHats = []
  ) {
    if (!cats || cats.length < 7) return;

    if (!this.bandBuilt) {
      this.bandBuilt = true;
      const bandColors = [0xf3a04b, 0x7cb06d, 0x6fc2ad, 0xf59db6, 0xe59542, 0xdca24c, 0xf4c752];
      const hatPool = unlockedHats.filter((h) => h !== 'none');

      // Cozy tiered wooden choir riser under the 3 larger back-row cats (Sol, La, Ti)
      this.bandRiser = this.createBandRiser();
      this.bandGroup.add(this.bandRiser);

      // Two staggered rows:
      // - Front row (slots 0..3: Do, Re, Mi, Fa): 4 smaller cats on the main stage
      // - Back row  (slots 4..6: Sol, La, Ti):    3 larger cats elevated on the wooden riser in the front-row gaps
      const seatLayout = [
        { x: -2.30, y: 0.04, z: 0.92, rotY: 0.20 },  // 0: Do (front left)
        { x: -0.78, y: 0.04, z: 0.74, rotY: 0.07 },  // 1: Re (front mid-left)
        { x: 0.78, y: 0.04, z: 0.74, rotY: -0.07 },  // 2: Mi (front mid-right)
        { x: 2.30, y: 0.04, z: 0.92, rotY: -0.20 },  // 3: Fa (front right)
        { x: -1.54, y: 0.38, z: -1.16, rotY: 0.13 }, // 4: Sol (back left)
        { x: 0.0, y: 0.38, z: -1.28, rotY: 0.0 },    // 5: La (back center - grandest giant!)
        { x: 1.54, y: 0.38, z: -1.16, rotY: -0.13 }, // 6: Ti (back right)
      ];

      for (let idx = 0; idx < 7; idx++) {
        const slotGroup = new THREE.Group();
        const layout = seatLayout[idx];

        slotGroup.position.set(layout.x, layout.y, layout.z);
        slotGroup.rotation.y = layout.rotY;
        slotGroup.userData.bandNoteIndex = idx;

        const catIdx = seatOrder[idx] ?? idx;
        const catCfg = cats[catIdx] || cats[idx];
        const catHat =
          idx === 0
            ? equippedHat
            : hatPool.length > 0
              ? hatPool[idx % hatPool.length]
              : 'none';

        const catRig = createCatRig(catCfg, catHat);
        catRig.root.scale.multiplyScalar(0.68);
        catRig.root.position.set(0, 0, -0.18);
        catRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
        });
        slotGroup.add(catRig.root);

        // Right instrument (+X): Each slot's fixed-scale Wooden Fish (Do..Ti)
        const fishCfg = fishSkins[idx] || fishSkins[0] || { id: 'camphor', colors: { accent: 0xe6ad6d } };
        const fishScale = 0.50 - idx * 0.012;
        const fishRig = createMokugyoRig(fishCfg, { scale: fishScale });
        fishRig.root.position.set(0.30, 0, 0.58);
        fishRig.root.rotation.y = -0.22;
        fishRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
          obj.userData.bandInstrument = 'fish';
        });
        slotGroup.add(fishRig.root);

        // Left instrument (-X): Each slot's fixed-scale Alms Bowl / Singing Bowl (Do..Ti)
        const bowlCfg = bowlSkins[idx] || bowlSkins[0] || { id: 'brass_temple', colors: { accent: 0xffdc7a } };
        const bowlScale = 0.50 - idx * 0.012;
        const bowlRig = createAlmsBowlRig(bowlCfg, { scale: bowlScale });
        bowlRig.root.position.set(-0.30, 0, 0.57);
        bowlRig.root.rotation.y = 0.20;
        bowlRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
          obj.userData.bandInstrument = 'bowl';
        });
        slotGroup.add(bowlRig.root);

        // Glowing note stage ring spanning cleanly beneath both instruments
        const ringMat = new THREE.MeshBasicMaterial({
          color: bandColors[idx],
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const padRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 32), ringMat);
        padRing.rotation.x = -Math.PI / 2;
        padRing.position.set(0, 0.03, 0.58);
        padRing.userData.bandNoteIndex = idx;
        slotGroup.add(padRing);

        this.bandGroup.add(slotGroup);
        this.bandMembers.push({
          noteIndex: idx,
          catIdx,
          catCfg,
          fishCfg,
          bowlCfg,
          slotGroup,
          catRig,
          fishRig,
          bowlRig,
          fishScale,
          padRing,
          ringMat,
          baseColor: bandColors[idx],
          bonkAnim: 1,
          bowlAnim: 1,
          fishSquash: 0,
          bowlRingPulse: 0,
          knockTimer: 0,
          glowPulse: 0,
          blinkTimer: 1.5 + idx * 0.6,
          isBlinking: false,
        });
      }
    } else {
      this.syncBandSeats(cats, seatOrder, equippedHat, unlockedHats);
    }
  }

  syncBandSeats(cats, seatOrder = [0, 1, 2, 4, 3, 5, 6], equippedHat = 'none', unlockedHats = []) {
    if (!this.bandBuilt || !cats || cats.length < 7) return;
    const hatPool = unlockedHats.filter((h) => h !== 'none');
    this.bandMembers.forEach((m, idx) => {
      const nextCatIdx = seatOrder[idx] ?? idx;
      if (m.catIdx === nextCatIdx) return;
      const nextCatCfg = cats[nextCatIdx] || cats[idx];
      const nextHat =
        idx === 0
          ? equippedHat
          : hatPool.length > 0
            ? hatPool[idx % hatPool.length]
            : 'none';
      m.slotGroup.remove(m.catRig.root);
      const nextCatRig = createCatRig(nextCatCfg, nextHat);
      nextCatRig.root.scale.multiplyScalar(0.68);
      nextCatRig.root.position.set(0, 0, -0.18);
      nextCatRig.root.traverse((obj) => {
        obj.userData.bandNoteIndex = idx;
      });
      nextCatRig.bodyPivot.scale.set(0.9, 1.14, 0.9);
      m.slotGroup.add(nextCatRig.root);
      m.catRig = nextCatRig;
      m.catCfg = nextCatCfg;
      m.catIdx = nextCatIdx;
    });
  }

  syncBandHats(equippedHat, unlockedHats = []) {
    if (!this.bandBuilt) return;
    const hatPool = unlockedHats.filter((h) => h !== 'none');
    this.bandMembers.forEach((m, idx) => {
      const nextHat =
        idx === 0
          ? equippedHat
          : hatPool.length > 0
            ? hatPool[idx % hatPool.length]
            : 'none';
      m.catRig.setHat(nextHat);
    });
  }

  triggerBandBonk(noteIndex, { instrument = 'fish', colorHex = null, withSakura = false } = {}) {
    const member = this.bandMembers[noteIndex];
    if (!member) return;
    const hitFish = instrument === 'fish' || instrument === 'both';
    const hitBowl = instrument === 'bowl' || instrument === 'both';

    if (hitFish) {
      member.bonkAnim = 0;
      member.fishSquash = 1.0;
    }
    if (hitBowl) {
      member.bowlAnim = 0;
      member.bowlRingPulse = 1.0;
    }
    member.knockTimer = 0.42;
    member.glowPulse = 1.0;
    member.catRig.bodyPivot.scale.set(1.10, 0.90, 1.10);

    const worldPos = new THREE.Vector3();
    const targetRig = hitBowl && !hitFish && member.bowlRig ? member.bowlRig : member.fishRig;
    targetRig.root.getWorldPosition(worldPos);
    worldPos.y += 0.46;
    const fxColor = colorHex ?? (hitBowl && !hitFish ? member.bowlRig?.accentColor : null) ?? member.baseColor;
    this.shrine.triggerRipple(fxColor, worldPos);
    this.shrine.spawnTapBurst(worldPos, { isStarry: hitBowl || noteIndex === 2 || noteIndex === 6, withPetals: withSakura });
  }

  getBandCatScreenPosition(noteIndex, instrument = 'fish') {
    const member = this.bandMembers[noteIndex];
    if (!member) return this.getMokugyoScreenPosition();
    const pos = new THREE.Vector3();
    const targetRig = instrument === 'bowl' && member.bowlRig ? member.bowlRig : member.fishRig;
    targetRig.root.getWorldPosition(pos);
    pos.y += 0.72;
    pos.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (pos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-pos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  hitTestBandMember(clientX, clientY) {
    if (this.mode !== 'band' || !this.bandBuilt) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObject(this.bandGroup, true);
    for (const h of hits) {
      let obj = h.object;
      let inst = null;
      while (obj) {
        if (!inst && obj.userData?.bandInstrument) {
          inst = obj.userData.bandInstrument;
        }
        if (typeof obj.userData?.bandNoteIndex === 'number') {
          return { noteIndex: obj.userData.bandNoteIndex, instrument: inst };
        }
        obj = obj.parent;
      }
    }
    return null;
  }

  setAtmosphere(atmo) {
    if (this.webglUnavailable) return;
    const indoorMul = this.isHomeScene && !atmo.isDark ? 0.90 : 1.0;
    const hemiInt = atmo.ambientIntensity * indoorMul;
    const keyInt = atmo.keyIntensity * indoorMul;
    const rimInt = atmo.rimIntensity * indoorMul;
    const envInt = atmo.isDark ? 0.24 : this.isHomeScene ? 0.30 : 0.38;

    this._baseAtmo.hemiColor.setHex(atmo.ambientColor);
    this._baseAtmo.hemiIntensity = hemiInt;
    this._baseAtmo.keyColor.setHex(atmo.keyColor);
    this._baseAtmo.keyIntensity = keyInt;
    this._baseAtmo.rimColor.setHex(atmo.rimColor);
    this._baseAtmo.rimIntensity = rimInt;
    this._baseAtmo.envIntensity = envInt;

    this.hemiLight.color.copy(this._baseAtmo.hemiColor);
    this.hemiLight.intensity = hemiInt;
    this.keyLight.color.copy(this._baseAtmo.keyColor);
    this.keyLight.intensity = keyInt;
    this.rimLight.color.copy(this._baseAtmo.rimColor);
    this.rimLight.intensity = rimInt;

    if (this.shrine.lanternMat) this.shrine.lanternMat.emissiveIntensity = atmo.lanternGlow;
    this.shrine.lanternLights.forEach((l) => (l.intensity = atmo.lanternGlow * 1.45));
    this.shrine.paperMat.emissiveIntensity = atmo.isDark ? 0.35 : 0.14;
    this.shrine.rainGroup.visible = !!atmo.rain;
    this.shrine.fireflyGroup.visible = !!atmo.fireflies || this.mode === 'sleep';
    this.scene.environmentIntensity = envInt;

    // Soft atmospheric perspective fog on outside worlds blends distant mountains & horizon seamlessly into the sky
    if (!this.isHomeScene && atmo.bgBottom) {
      this.scene.fog = new THREE.Fog(new THREE.Color(atmo.bgBottom), 28, 76);
    } else {
      this.scene.fog = null;
    }
  }

  _createSleepBreathHalo() {
    const group = new THREE.Group();
    group.position.set(0, 1.04, -0.58);
    group.visible = false;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const cx = 128;
    const cy = 128;

    // Soft warm inner glow + delicate ethereal breathing halo ring
    const innerGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 124);
    innerGrad.addColorStop(0.0, 'rgba(255, 212, 138, 0.34)');
    innerGrad.addColorStop(0.46, 'rgba(255, 192, 108, 0.16)');
    innerGrad.addColorStop(0.72, 'rgba(255, 218, 152, 0.28)');
    innerGrad.addColorStop(0.80, 'rgba(255, 224, 168, 0.42)');
    innerGrad.addColorStop(0.87, 'rgba(255, 198, 120, 0.14)');
    innerGrad.addColorStop(1.0, 'rgba(255, 180, 96, 0.0)');
    ctx.fillStyle = innerGrad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 3.15), mat);
    group.add(mesh);

    // Subtle secondary outer breathing ripple ring
    const outerCanvas = document.createElement('canvas');
    outerCanvas.width = 256;
    outerCanvas.height = 256;
    const octx = outerCanvas.getContext('2d');
    const outerGrad = octx.createRadialGradient(cx, cy, 78, cx, cy, 126);
    outerGrad.addColorStop(0.0, 'rgba(255, 214, 146, 0.0)');
    outerGrad.addColorStop(0.55, 'rgba(255, 214, 146, 0.22)');
    outerGrad.addColorStop(0.78, 'rgba(255, 198, 118, 0.08)');
    outerGrad.addColorStop(1.0, 'rgba(255, 180, 96, 0.0)');
    octx.fillStyle = outerGrad;
    octx.fillRect(0, 0, 256, 256);

    const outerTex = new THREE.CanvasTexture(outerCanvas);
    outerTex.colorSpace = THREE.SRGBColorSpace;
    const outerMat = new THREE.MeshBasicMaterial({
      map: outerTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const outerMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.55, 3.55), outerMat);
    outerMesh.position.z = -0.02;
    group.add(outerMesh);

    return { group, mesh, mat, outerMesh, outerMat };
  }

  startWakeCatch(bonkOpts = null) {
    this.isSleeping = false;
    this.idleTimer = 0;
    if (this.catRig) {
      this.catRig.snoozeBubble.visible = false;
      // Cute startled little hop when woken from snooze!
      this.catRig.bodyPivot.scale.set(0.92, 1.14, 0.92);
    }
    this.ahogeSpring = 1.0;
    if (this.stickState !== 'held') {
      this.stickState = 'catching';
      this.stickPhaseTime = 0;
      this.pendingBonkOpts = bonkOpts;
    }
  }

  performBonkMotion({ isDouble = false, withSakura = false, onImpact = null } = {}) {
    this.bonkAnim = 0;
    this.bonkCount += 1;
    this.waveLeftPaw = false; // Left paw now holds the Alms Bowl striker!
    this.ahogeSpring = 1.0;
    this.fishSquash = 1.0;

    if (this.catRig) {
      // Soft squishy clay bonk compression
      this.catRig.bodyPivot.scale.set(1.08, 0.92, 1.08);
    }

    // Trigger each cat's unique signature knocking facial expression!
    this.knockExprTimer = Math.max(this.knockExprTimer, isDouble ? 0.72 : 0.42);

    const isStarry = this.currentCatConfig?.id === 'kuro' || this.currentCatConfig?.id === 'maneki';
    const fishAccent = this.mokugyoRig?.accentColor || (isStarry ? 0xffe680 : 0xffd57e);
    const fp = this.mokugyoRig?.root?.position;
    const fScale = this.mokugyoRig?.root?.scale?.x ?? 0.88;
    this.shrine.triggerFishVfx(this._vfxOrigin.set(fp?.x ?? 0.50, 0.04 + 0.66 * fScale, fp?.z ?? 0.90), {
      colorHex: fishAccent,
      isDouble,
      isStarry,
      withPetals: withSakura,
    });
    onImpact?.();
  }

  performBowlStrike({ withSakura = false, onImpact = null } = {}) {
    this.bowlAnim = 0;
    this.ahogeSpring = 0.85;
    this.bowlRingPulse = 1.0;

    if (this.catRig) {
      this.catRig.bodyPivot.scale.set(1.06, 0.94, 1.06);
    }

    this.knockExprTimer = Math.max(this.knockExprTimer, 0.56);

    const accent = this.bowlRig?.accentColor || 0xffdc7a;
    this.shrine.triggerBowlVfx(this._vfxOrigin.set(-0.52, 0.54, 0.88), {
      colorHex: accent,
      withPetals: withSakura,
    });
    onImpact?.();
  }

  triggerBonk(opts = {}) {
    if (this.webglUnavailable) {
      opts.onImpact?.();
      return 'bonked';
    }
    this.idleTimer = 0;
    // If sleeping or stick is set aside, first play the wake-up stick-catching animation, then bonk!
    if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.startWakeCatch({ ...opts, instrument: 'fish' });
      return 'waking';
    }
    if (this.stickState === 'catching') {
      this.pendingBonkOpts = { ...opts, instrument: 'fish' };
      return 'catching';
    }
    this.performBonkMotion(opts);
    return 'bonked';
  }

  triggerBowlStrike(opts = {}) {
    if (this.webglUnavailable) {
      opts.onImpact?.();
      return 'struck';
    }
    this.idleTimer = 0;
    if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.startWakeCatch({ ...opts, instrument: 'bowl' });
      return 'waking';
    }
    if (this.stickState === 'catching') {
      this.pendingBonkOpts = { ...opts, instrument: 'bowl' };
      return 'catching';
    }
    this.performBowlStrike(opts);
    return 'struck';
  }

  triggerPetEffect() {
    if (this.webglUnavailable) return;
    if (this.mode === 'sleep') {
      this.petSquish = 0.65;
      this.shrine.spawnPetHearts(this._vfxOrigin.set(0, 1.75, -0.2));
      return;
    }
    this.idleTimer = 0;
    if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.startWakeCatch(null);
    }
    this.happyTimer = 1.45;
    this.petExprTimer = 1.45;
    this.petSquish = 1.0;
    this.ahogeSpring = 0.85;
    this.shrine.spawnPetHearts(this._vfxOrigin.set(0, 1.75, -0.2));
  }

  getMokugyoScreenPosition() {
    if (this.webglUnavailable || !this.renderer) {
      return { x: window.innerWidth * 0.62, y: window.innerHeight * 0.56 };
    }
    const pos = new THREE.Vector3(0.50, 0.90, 0.90);
    pos.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (pos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-pos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  getAlmsBowlScreenPosition() {
    if (this.webglUnavailable || !this.renderer) {
      return { x: window.innerWidth * 0.38, y: window.innerHeight * 0.56 };
    }
    const pos = new THREE.Vector3(-0.52, 0.90, 0.88);
    pos.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (pos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-pos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  hitTestAlmsBowl(clientX, clientY) {
    if (!this.bowlRig || !this.bowlRig.root.visible) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    return this.raycaster.intersectObject(this.bowlRig.root, true).length > 0;
  }

  hitTestCat(clientX, clientY) {
    if (!this.catRig || !this.catRig.root.visible) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    return this.raycaster.intersectObject(this.catRig.root, true).length > 0;
  }

  // Depth-accurate 3D raycast returning whichever foreground target is closest to the camera: 'bowl' | 'fish' | 'cat' | null
  hitTestSoloTarget(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    let bestTarget = null;
    let bestDist = Infinity;
    const check = (rig, label) => {
      if (!rig || !rig.root.visible) return;
      const hits = this.raycaster.intersectObject(rig.root, true);
      if (hits.length > 0 && hits[0].distance < bestDist) {
        bestDist = hits[0].distance;
        bestTarget = label;
      }
    };
    check(this.bowlRig, 'bowl');
    check(this.mokugyoRig, 'fish');
    check(this.catRig, 'cat');
    return bestTarget;
  }

  bindPointerEvents() {
    const el = this.renderer.domElement;

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      this.isDragging = true;
      this.pointerStart = { x: e.clientX, y: e.clientY, time: performance.now() };
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.dragDist = 0;
      this.petRubDist = 0;
      this.didPetDuringDrag = false;
      this.startedTarget =
        this.mode === 'solo' || this.mode === 'sleep' ? this.hitTestSoloTarget(e.clientX, e.clientY) : null;
      this.startedOnCat = this.startedTarget === 'cat';
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) {
        if (e.pointerType === 'mouse' && e.target === el && (this.mode === 'solo' || this.mode === 'sleep')) {
          const now = performance.now();
          if (now - this._lastHoverHitMs >= 90) {
            this._lastHoverHitMs = now;
            const hovered = this.hitTestSoloTarget(e.clientX, e.clientY);
            el.style.cursor = hovered ? 'pointer' : 'grab';
          }
        }
        return;
      }
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      const stepDist = Math.hypot(dx, dy);
      this.dragDist += stepDist;

      if (this.startedOnCat) {
        if (this.hitTestCat(e.clientX, e.clientY)) {
          this.petRubDist += stepDist;
          if (this.petRubDist > 38 && this.petCooldown <= 0) {
            this.petRubDist = 0;
            this.petCooldown = 0.65;
            this.didPetDuringDrag = true;
            this.onPet?.(e.clientX, e.clientY);
          }
        }
        return;
      }

      this.targetYaw = THREE.MathUtils.clamp(this.targetYaw - dx * 0.0065, -0.95, 0.95);
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.004, -0.22, 0.36);
    });

    const endPointer = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const elapsedMs = performance.now() - this.pointerStart.time;
      if (this.dragDist < 16 && elapsedMs < 480) {
        if (this.mode === 'band') {
          const hit = this.hitTestBandMember(e.clientX, e.clientY);
          if (hit) {
            this.onBandTap?.(hit.noteIndex, e.clientX, e.clientY, hit.instrument);
          }
        } else {
          const hitTarget = this.hitTestSoloTarget(e.clientX, e.clientY) || this.startedTarget;
          if (hitTarget === 'cat') {
            if (!this.didPetDuringDrag && this.petCooldown <= 0) {
              this.petCooldown = 0.42;
              this.onPet?.(e.clientX, e.clientY);
            }
          } else if (hitTarget === 'bowl') {
            this.onBowlTap?.(e.clientX, e.clientY);
          } else if (hitTarget === 'fish') {
            this.onTap?.(e.clientX, e.clientY);
          }
        }
      } else if (this.startedOnCat && !this.didPetDuringDrag && this.petRubDist > 12 && this.petCooldown <= 0) {
        // Short gentle stroke across the cat also registers as petting!
        this.petCooldown = 0.45;
        this.onPet?.(e.clientX, e.clientY);
      }
      this.startedOnCat = false;
      this.startedTarget = null;
      this.didPetDuringDrag = false;
      this.targetYaw = 0;
      this.targetPitch = 0;
    };

    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
  }

  handleResize() {
    if (this.webglUnavailable || !this.renderer) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;

    const isPortrait = h > w;
    if (this.mode === 'band') {
      const aspect = Math.max(w / h, 0.45);
      this.camera.fov = isPortrait ? (this.isHomeScene ? 40 : 45) : (this.isHomeScene ? 37 : 43);
      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const fitSpan = this.isHomeScene ? 9.2 : 13.8;
      const distW = (fitSpan / 2) / Math.tan(hFov / 2);
      const distH = ((this.isHomeScene ? 5.0 : 6.8) / 2) / Math.tan(vFov / 2);
      const minDist = this.isHomeScene ? 9.8 : 12.6;
      this.baseDist = THREE.MathUtils.clamp(Math.max(distW * 1.05, distH * 1.05, minDist), minDist, 22.5);
      this.baseHeight = this.baseDist * (isPortrait ? (this.isHomeScene ? 0.50 : 0.44) : (this.isHomeScene ? 0.44 : 0.39));
      this.targetLookY = isPortrait ? (this.isHomeScene ? 0.58 : 0.85) : (this.isHomeScene ? 0.86 : 1.02);
    } else if (this.isHomeScene) {
      // Intimate Cozy Close-Up Portrait Framing: cat (including tall Maine Coon + hats!), wooden fish & alms bowl
      // sit big & tactile right between the top pills and bottom dock with clean headroom!
      const aspect = Math.max(w / h, 0.45);
      this.camera.fov = isPortrait ? 41 : 38;
      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const distW = (3.85 / 2) / Math.tan(hFov / 2);
      const distH = (4.85 / 2) / Math.tan(vFov / 2);
      this.baseDist = THREE.MathUtils.clamp(Math.max(distW * 1.04, distH * 1.04, 7.55), 7.55, 10.6);
      this.baseHeight = isPortrait ? this.baseDist * 0.42 : 3.18;
      this.targetLookY = isPortrait ? 1.06 : 1.18;
    } else {
      // Close & Warm Travel Framing: cat + instruments big and tactile up front with iconic landmarks soaring behind!
      const aspect = Math.max(w / h, 0.45);
      this.camera.fov = isPortrait ? 43 : 40;
      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const distW = (4.25 / 2) / Math.tan(hFov / 2);
      const distH = (5.25 / 2) / Math.tan(vFov / 2);
      this.baseDist = THREE.MathUtils.clamp(Math.max(distW * 1.04, distH * 1.04, 8.2), 8.2, 11.6);
      this.baseHeight = isPortrait ? this.baseDist * 0.40 : 3.32;
      this.targetLookY = isPortrait ? 1.10 : 1.22;
    }
    this._applyPixelBudget(w, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  animate() {
    if (this.webglUnavailable || this.paused || this.contextLost) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);
    const nowMs = performance.now();
    // Adaptive Frame-Rate Pacing:
    // - Dimmed Sleep Mode: ~18 FPS (minimal overnight battery & CPU)
    // - Bright Sleep Mode: ~30 FPS (slow breathing & gentle knocks stay silky at half the GPU/CPU cost)
    // - Calm Idle Solo Mode: ~30 FPS after 2.5s of no active animation/drag/VFX (wakes instantly to 60 FPS on any interaction!)
    const isCalmSoloIdle =
      this.mode === 'solo' &&
      !this.isDragging &&
      this.idleTimer > 2.5 &&
      this.bonkAnim >= 1 &&
      this.bowlAnim >= 1 &&
      this.fishSquash < 0.01 &&
      this.bowlRingPulse < 0.01 &&
      this.petSquish < 0.01 &&
      this.happyTimer <= 0 &&
      this.knockExprTimer <= 0 &&
      this.petExprTimer <= 0 &&
      Math.abs(this.orbitYaw) < 0.005 &&
      Math.abs(this.orbitPitch) < 0.005 &&
      !this.shrine?.hasActiveVfx?.();

    const targetFrameMs = this.sleepEcoMode ? 55 : this.mode === 'sleep' || isCalmSoloIdle ? 32 : 0;
    if (targetFrameMs > 0) {
      if (nowMs - this._lastEcoRenderMs < targetFrameMs) return;
      this._lastEcoRenderMs = nowMs;
      this._lastFrameMs = nowMs;
    } else if (this.qualityTier === 'normal' && this._lastFrameMs > 0) {
      // Dynamic runtime downgrade if sustained frame time exceeds 52ms (< 19 FPS)
      const frameMs = nowMs - this._lastFrameMs;
      if (frameMs > 52 && frameMs < 500) {
        this._slowFrameStreak += 1;
        if (this._slowFrameStreak >= 18) {
          this._downgradeQuality();
        }
      } else {
        this._slowFrameStreak = Math.max(0, this._slowFrameStreak - 1);
      }
      this._lastFrameMs = nowMs;
    } else {
      this._lastFrameMs = nowMs;
    }
    const dt = Math.min(this.clock.getDelta(), 0.08);
    this.elapsed += dt;
    if (this.petCooldown > 0) this.petCooldown -= dt;
    if (this.petSquish > 0) this.petSquish = Math.max(0, this.petSquish - dt * 1.4);
    if (this.ahogeSpring > 0) this.ahogeSpring = Math.max(0, this.ahogeSpring - dt * 2.2);

    this.idleTimer += dt;
    if (this.idleTimer > 120.0 && !this.isSleeping) {
      this.isSleeping = true;
      if (this.stickState === 'held') {
        this.stickState = 'puttingDown';
        this.stickPhaseTime = 0;
      }
    }

    // Grounded real-world monuments & Home room (no artificial saucer bobbing!)
    this.worldGroup.position.y = 0;

    // ==================== SLEEP MODE SANCTUARY: NIGHTFALL LIGHTING & 6-BPM BREATHING HALO ====================
    const inSleepMode = this.mode === 'sleep';
    const targetSleepBlend = inSleepMode ? 1 : 0;
    this.sleepLightBlend = THREE.MathUtils.lerp(this.sleepLightBlend, targetSleepBlend, Math.min(1, dt * 2.2));
    const targetDimBlend = inSleepMode && this.sleepDimmed ? 1 : 0;
    this.sleepDimBlend = THREE.MathUtils.lerp(this.sleepDimBlend, targetDimBlend, Math.min(1, dt * 2.0));
    // Smoothly curl down into lying sleep pose once mallets are set aside after countdown finishes
    const targetLie = inSleepMode && this.sleepLying && this.stickRestBlend > 0.65 ? 1 : 0;
    this.sleepLyingBlend = THREE.MathUtils.lerp(
      this.sleepLyingBlend,
      targetLie,
      Math.min(1, dt * (targetLie > 0.5 ? 1.45 : 3.6))
    );
    const lie = this.sleepLyingBlend * this.sleepLyingBlend * (3 - 2 * this.sleepLyingBlend);
    if (inSleepMode) {
      this.sleepElapsed += dt;
      // 10-second sleep breathing cadence: 0..0.40 smooth inhale (4s), 0.40..1.00 slow calming exhale (6s)
      this.sleepBreathPhase = (this.sleepElapsed % 10.0) / 10.0;
    }

    // Smooth 0..1 breath envelope (0 = rested exhale bottom, 1 = full gentle inhale peak)
    const bp = this.sleepBreathPhase;
    const sleepBreathEnv =
      bp < 0.4
        ? 0.5 - 0.5 * Math.cos((bp / 0.4) * Math.PI)
        : 0.5 + 0.5 * Math.cos(((bp - 0.4) / 0.6) * Math.PI);

    // Smoothly blend lighting between full daytime/scene ambiance (Auto/Solo) and warm candlelit bedtime nightfall (Sleep)
    const sb = this.sleepLightBlend;
    const dimMul = THREE.MathUtils.lerp(1.0, 0.72, this.sleepDimBlend);
    if (sb > 0.002 || inSleepMode) {
      const candleFlicker = 1 + Math.sin(this.elapsed * 3.1) * 0.045 + Math.sin(this.elapsed * 5.7) * 0.025;
      this.hemiLight.color.copy(this._baseAtmo.hemiColor).lerp(this._sleepNightHemi, sb * 0.72);
      this.hemiLight.intensity = THREE.MathUtils.lerp(this._baseAtmo.hemiIntensity, this._baseAtmo.hemiIntensity * 0.42, sb) * dimMul;
      this.keyLight.color.copy(this._baseAtmo.keyColor).lerp(this._sleepNightKey, sb * 0.78);
      this.keyLight.intensity = THREE.MathUtils.lerp(this._baseAtmo.keyIntensity, this._baseAtmo.keyIntensity * 0.44, sb) * dimMul;
      this.rimLight.color.copy(this._baseAtmo.rimColor).lerp(this._sleepNightRim, sb * 0.70);
      this.rimLight.intensity = THREE.MathUtils.lerp(this._baseAtmo.rimIntensity, this._baseAtmo.rimIntensity * 0.62, sb) * dimMul;
      this.scene.environmentIntensity = THREE.MathUtils.lerp(this._baseAtmo.envIntensity, 0.14, sb) * dimMul;
      this.renderer.toneMappingExposure = THREE.MathUtils.lerp(0.92, 0.68, sb) * THREE.MathUtils.lerp(1.0, 0.84, this.sleepDimBlend);
      this.sleepCandleLight.intensity = sb * 1.48 * candleFlicker * (0.94 + sleepBreathEnv * 0.12) * THREE.MathUtils.lerp(1.0, 0.78, this.sleepDimBlend);
    } else if (this.sleepCandleLight.intensity > 0) {
      this.hemiLight.color.copy(this._baseAtmo.hemiColor);
      this.hemiLight.intensity = this._baseAtmo.hemiIntensity;
      this.keyLight.color.copy(this._baseAtmo.keyColor);
      this.keyLight.intensity = this._baseAtmo.keyIntensity;
      this.rimLight.color.copy(this._baseAtmo.rimColor);
      this.rimLight.intensity = this._baseAtmo.rimIntensity;
      this.scene.environmentIntensity = this._baseAtmo.envIntensity;
      this.renderer.toneMappingExposure = 0.92;
      this.sleepCandleLight.intensity = 0;
    }

    // Guided warm golden breathing halo softly pulsing behind the sleeping cat
    if (this.sleepBreathHalo) {
      const showHalo = sb > 0.015;
      this.sleepBreathHalo.group.visible = showHalo;
      if (showHalo) {
        const innerScale = 0.78 + sleepBreathEnv * 0.34;
        const outerScale = 0.84 + sleepBreathEnv * 0.42;
        this.sleepBreathHalo.mesh.scale.setScalar(innerScale);
        this.sleepBreathHalo.outerMesh.scale.setScalar(outerScale);
        this.sleepBreathHalo.mat.opacity = sb * (0.28 + sleepBreathEnv * 0.34);
        this.sleepBreathHalo.outerMat.opacity = sb * (0.10 + sleepBreathEnv * 0.24);
        this.sleepBreathHalo.group.lookAt(this.camera.position);
      }
    }

    const spring = this.isDragging ? 14 : 4.5;
    this.orbitYaw = THREE.MathUtils.lerp(this.orbitYaw, this.targetYaw, Math.min(1, dt * spring));
    this.orbitPitch = THREE.MathUtils.lerp(this.orbitPitch, this.targetPitch, Math.min(1, dt * spring));

    // In Sleep Mode, frame slightly closer & cozier; when curled into `sleep_lie`, elevate gently so the camera looks cleanly over the stationary bowl & giant wooden fish onto the cat's entire sleeping face!
    const sleepZoomMul = THREE.MathUtils.lerp(1.0, THREE.MathUtils.lerp(0.90, 1.04, lie), sb);
    const sleepDriftDist = !this.isDragging ? sb * (sleepBreathEnv - 0.5) * 0.10 : 0;
    const sleepDriftH = !this.isDragging ? sb * (sleepBreathEnv - 0.5) * 0.045 : 0;
    const sleepTargetDist = this.baseDist * sleepZoomMul + sleepDriftDist;
    const sleepTargetHeight = this.baseHeight * THREE.MathUtils.lerp(1.0, THREE.MathUtils.lerp(0.94, 1.66, lie), sb) + sleepDriftH;

    this.camDistCurrent = THREE.MathUtils.lerp(this.camDistCurrent, sleepTargetDist, Math.min(1, dt * 4.5));
    this.camHeightCurrent = THREE.MathUtils.lerp(this.camHeightCurrent, sleepTargetHeight, Math.min(1, dt * 4.5));
    const lieLookOffset = -0.05 * lie;
    this.camLookYCurrent = THREE.MathUtils.lerp(this.camLookYCurrent, (this.targetLookY ?? 0.78) + lieLookOffset, Math.min(1, dt * 5));
    this.lookTarget.y = this.camLookYCurrent;

    this.camera.position.set(
      Math.sin(this.orbitYaw) * this.camDistCurrent,
      this.camHeightCurrent + this.orbitPitch * 2.2,
      Math.cos(this.orbitYaw) * this.camDistCurrent
    );
    this.camera.lookAt(this.lookTarget);

    if (this.mode === 'band' && this.bandBuilt) {
      this.updateBandMembers(dt);
    }

    if ((this.mode === 'solo' || this.mode === 'sleep') && this.catRig) {
      const {
        bodyPivot,
        headPivot,
        rightPawPivot,
        leftPawPivot,
        malletGroup,
        malletHoldAnchor,
        malletAsideAnchor,
        fishBeaterTip,
        bowlMalletGroup,
        bowlMalletHoldAnchor,
        bowlMalletAsideAnchor,
        bowlStrikerTip,
        beaterWorldRadius,
        bowlTipWorldRadius,
        tailPivot,
        tailMidPivot,
        tailTipPivot,
        footPivots,
        openEyesGroup,
        happyEyesGroup,
        sitSleepEyesGroup,
        sleepEyesGroup,
        knockExprGroup,
        knockUsesOpenEyes,
        petExprGroup,
        petUsesOpenEyes,
        blushMat,
        earPivots,
        hatAnchor,
        blepTongue,
        ahogePivot,
        snoozeBubble,
      } = this.catRig;

      // Progressive sleepy yawn arc in Sleep Mode (cute slow stretch & yawn while drowsy, then deep peaceful breathing!)
      const sleepDepth = inSleepMode ? Math.min(1, this.sleepElapsed / 180) : 0;
      const isDeepSleep = inSleepMode && (this.stickState === 'aside' || !this.sleepFishActive);
      let yawnLift = 0;
      if (inSleepMode && !isDeepSleep) {
        if (this.sleepYawnAnim < 1) {
          this.sleepYawnAnim = Math.min(1, this.sleepYawnAnim + dt / 2.6);
          yawnLift = Math.sin(this.sleepYawnAnim * Math.PI);
        } else {
          this.sleepYawnTimer -= dt;
          if (this.sleepYawnTimer <= 0 && this.sleepBonkAnim >= 0.85 && this.sleepBowlAnim >= 0.85) {
            this.sleepYawnAnim = 0;
            this.sleepYawnTimer = 22 + Math.random() * 14;
          }
        }
      } else {
        this.sleepYawnAnim = 1;
      }

      // In Sleep Mode, sync chest rise-and-fall directly to the soothing 10-second golden breathing halo!
      // When lying down (Cat Studio `sleep_lie`), apply exact tummy-down sploot breathing & body squash!
      const lieBreath = (sleepBreathEnv - 0.5) * 2.0; // -1..+1 matching Cat Studio Math.sin(t * 1.25)
      const breath = inSleepMode
        ? (sleepBreathEnv - 0.5) * 0.068
        : Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5)) * 0.026;
      const yawnStretch = yawnLift * 0.055;
      const petFlat = Math.sin(this.petSquish * Math.PI) * 0.11;
      const seatedSx = 1 + breath * 0.65 - yawnStretch * 0.5 + petFlat;
      const seatedSy = 1 - breath * 0.75 + yawnStretch - petFlat;
      const seatedSz = 1 + breath * 0.65 - yawnStretch * 0.4 + petFlat;
      const lieSx = 1.06 + lieBreath * 0.034;
      const lieSy = 0.94 - lieBreath * 0.022;
      const lieSz = 1.06 + lieBreath * 0.034;
      bodyPivot.scale.x = THREE.MathUtils.lerp(bodyPivot.scale.x, THREE.MathUtils.lerp(seatedSx, lieSx, lie), dt * 9);
      bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, THREE.MathUtils.lerp(seatedSy, lieSy, lie), dt * 9);
      bodyPivot.scale.z = THREE.MathUtils.lerp(bodyPivot.scale.z, THREE.MathUtils.lerp(seatedSz, lieSz, lie), dt * 9);

      // Cat Studio `sleep_lie` tummy-down placement: keep the bowl & wooden fish stationary and slide the cat smoothly back so its face stays centered in the exact right position behind both instruments!
      const catScaleNow = this.catRig.root.scale.x || 1.0;
      const lieBackShift = 0.88 + Math.max(0, catScaleNow - 1.0) * 1.15;
      this.catRig.root.position.x = THREE.MathUtils.lerp(this.catRig.root.position.x, 0, dt * 4.5);
      this.catRig.root.position.z = THREE.MathUtils.lerp(this.catRig.root.position.z, -0.34 - lieBackShift * lie, dt * 4.5);
      this.catRig.root.rotation.y = THREE.MathUtils.lerp(this.catRig.root.rotation.y, 0, dt * 4.5);
      const lieBodyY = 0.56 + lieBreath * 0.012;
      bodyPivot.position.x = THREE.MathUtils.lerp(bodyPivot.position.x, 0, dt * 6);
      bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, THREE.MathUtils.lerp(0.14, lieBodyY, lie), dt * 6);
      bodyPivot.position.z = THREE.MathUtils.lerp(bodyPivot.position.z, -0.44 * lie, dt * 6);

      let bonkNod = 0;
      let catchHopY = 0;

      if (this.stickState === 'puttingDown') {
        // Gently reach down to the front-right cushion edge and set the stick aside before napping!
        this.stickPhaseTime += dt;
        const p = Math.min(1, this.stickPhaseTime / 0.56);
        const reach = Math.sin(Math.min(1, p * 1.45) * (Math.PI / 2));
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(rightPawPivot.rotation.x, 0.56 * reach, dt * 10);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, 0.24 * reach, dt * 10);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, -0.16 * reach, dt * 10);
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, 0, dt * 6);
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 6);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 6);

        // Release stick smoothly onto the cushion during second half of reach
        if (p > 0.45) {
          this.stickRestBlend = Math.min(1, (p - 0.45) / 0.45);
        }
        if (p >= 1) {
          this.stickState = 'aside';
          this.stickRestBlend = 1;
        }
      } else if (this.stickState === 'aside') {
        // Sleeping peacefully: mallets rest aside on cushion; transitions cleanly into Cat Studio `sleep_lie` tummy-down nap after countdown!
        this.stickRestBlend = 1;
        const sleepBreath = inSleepMode ? (sleepBreathEnv - 0.5) * 0.06 : Math.sin(this.elapsed * 1.5) * 0.03;

        // Cat Studio `sleep_lie`: belly flat down (bodyRot.x = 1.40)
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 1.40 * lie, dt * 4.5);
        bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, 0, dt * 4.5);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0, dt * 4.5);

        // Front paws stretched forward underneath the resting chin (exact Cat Studio `sleep_lie` delta from seated armInner bind pose!)
        const rRx = THREE.MathUtils.lerp(0.52 + sleepBreath, -1.16, lie);
        const rRy = THREE.MathUtils.lerp(-0.22, 0, lie);
        const rRz = THREE.MathUtils.lerp(0.12, 0.04, lie);
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(rightPawPivot.rotation.x, rRx, dt * 5);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, rRy, dt * 5);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, rRz, dt * 5);

        const lRx = THREE.MathUtils.lerp(0.06 + sleepBreath, -1.22, lie);
        const lRy = THREE.MathUtils.lerp(0.14, 0, lie);
        const lRz = THREE.MathUtils.lerp(-0.06, -0.04, lie);
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, lRx, dt * 5);
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, lRy, dt * 5);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, lRz, dt * 5);
      } else if (this.stickState === 'catching') {
        // Waking up: swiftly reach down to the cushion, CATCH the stick, and lift it up ready to bonk!
        this.stickPhaseTime += dt;
        const totalDur = 0.52;
        const t = Math.min(1, this.stickPhaseTime / totalDur);

        if (t < 0.44) {
          // Phase 1: Reach down & right straight toward the stick on the cushion
          const u = t / 0.44;
          const ease = 1 - Math.pow(1 - u, 2);
          rightPawPivot.rotation.x = THREE.MathUtils.lerp(0.52, 0.62, ease);
          rightPawPivot.rotation.y = THREE.MathUtils.lerp(-0.22, 0.28, ease);
          rightPawPivot.rotation.z = THREE.MathUtils.lerp(0.12, -0.2, ease);
          // Left paw gives a cute startled mini-lift!
          leftPawPivot.rotation.x = -Math.sin(u * Math.PI) * 0.32;
          leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 12);
          leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 12);
          this.stickRestBlend = 1;
        } else {
          // Phase 2: Grab & swiftly lift the caught stick back up into poised stance!
          const u = (t - 0.44) / 0.56;
          const ease = 1 - Math.pow(1 - u, 3);
          rightPawPivot.rotation.x = THREE.MathUtils.lerp(0.62, -0.16, ease);
          rightPawPivot.rotation.y = THREE.MathUtils.lerp(0.28, 0, ease);
          rightPawPivot.rotation.z = THREE.MathUtils.lerp(-0.2, 0, ease);
          leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, 0, dt * 12);
          leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 12);
          leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 12);

          // Smooth brisk hand-off from cushion into paw + cute little catch arc
          this.stickRestBlend = Math.max(0, 1 - u * 2.8);
          catchHopY = Math.sin(Math.min(1, u * 1.4) * Math.PI) * 0.1;
          bonkNod = -Math.sin(u * Math.PI) * 0.1;
        }

        if (t >= 1) {
          this.stickState = 'held';
          this.stickRestBlend = 0;
          const queued = this.pendingBonkOpts;
          this.pendingBonkOpts = null;
          if (queued) {
            if (queued.instrument === 'bowl') {
              this.performBowlStrike(queued);
            } else {
              this.performBonkMotion(queued);
            }
          }
        }
      } else {
        // Dual-instrument holding stance: Right Paw knocks Wooden Fish, Left Paw knocks Alms Bowl!
        this.stickRestBlend = 0;
        const fishActive = this.bonkAnim < 1;
        const bowlActive = this.bowlAnim < 1;
        const sleepFishNow = this.mode === 'sleep' && this.sleepBonkAnim < 1;
        const sleepBowlNow = this.mode === 'sleep' && this.sleepBowlAnim < 1;

        let targetPitch = 0;
        let targetYaw = 0;
        let targetRoll = 0;

        // Ready poise sits ~24-29cm above the instruments and angled outward (+Y/-Y) so it NEVER blocks the cat's face!
        // Lift poise slightly higher for oversized Giant Hall wooden fish so the beater clears the taller crown cleanly
        const fishScaleNow = this.mokugyoRig?.root?.scale?.x ?? 0.88;
        const giantLift = Math.max(0, (fishScaleNow - 0.88) * 0.72);
        const fishPoiseRx = (this.mode === 'sleep' ? -0.22 : -0.26) - giantLift;
        const fishPoiseRy = 0.08;
        const bowlPoiseRx = this.mode === 'sleep' ? -0.22 : -0.26;
        const bowlPoiseRy = -0.06;

        // Pure sound-locked percussion strike: crisp downward tap straight to exact contact (0 -> 1 at u=0.22),
        // then smooth lift back up to poised ready height (1 -> 0 by u=1.0)!
        const computeStrike = (u) =>
          u < 0.22
            ? Math.sin((u / 0.22) * (Math.PI / 2))
            : Math.cos(((u - 0.22) / 0.78) * (Math.PI / 2));

        let fishStrike = 0;
        let fishStrikeZ = 0;
        let bowlStrike = 0;
        let bowlStrikeZ = 0;

        // Right Paw: Wooden Fish strike (awake or drowsy sleep knock)
        if (fishActive) {
          this.bonkAnim = Math.min(1, this.bonkAnim + dt * 3.1);
          const strike = computeStrike(this.bonkAnim);
          const catId = this.currentCatConfig?.id || 'mikan';

          let p = 0.08 * strike;
          let y = 0.06 * strike;
          let r = 0.02 * strike;
          let nodMul = 1.0;

          if (catId === 'mikan') {
            p = 0.14 * strike;
            nodMul = 1.2;
          } else if (catId === 'mochi') {
            p = 0.07 * strike;
            r = 0.08 * strike;
          } else if (catId === 'kuro') {
            p = 0.04 * strike;
            y = 0.12 * strike;
            nodMul = 0.55;
          } else if (catId === 'yuki') {
            p = 0.12 * strike;
            nodMul = 1.1;
          } else if (catId === 'maneki') {
            p = 0.08 * strike;
            r = 0.06 * strike;
          }

          targetPitch += p;
          targetYaw += y;
          targetRoll += r;
          fishStrike = strike;
          fishStrikeZ = -strike * 0.05;
          bonkNod = Math.max(bonkNod, strike * 0.14 * nodMul);
        } else if (sleepFishNow) {
          this.sleepBonkAnim = Math.min(1, this.sleepBonkAnim + dt * 1.75);
          const strike = computeStrike(this.sleepBonkAnim);
          targetPitch += 0.075 * strike;
          targetYaw += 0.025 * strike;
          fishStrike = strike;
          fishStrikeZ = -strike * 0.04;
          bonkNod = Math.max(bonkNod, strike * 0.09);
        }

        // Left Paw: Alms Bowl strike (awake serene bell-strike or drowsy sleep chime)
        if (bowlActive) {
          this.bowlAnim = Math.min(1, this.bowlAnim + dt * 2.65);
          const strike = computeStrike(this.bowlAnim);
          targetPitch += 0.09 * strike;
          targetYaw -= 0.08 * strike;
          targetRoll -= 0.05 * strike;
          bowlStrike = strike;
          bowlStrikeZ = strike * 0.05;
          bonkNod = Math.max(bonkNod, strike * 0.13);
        } else if (sleepBowlNow) {
          this.sleepBowlAnim = Math.min(1, this.sleepBowlAnim + dt * 1.45);
          const strike = computeStrike(this.sleepBowlAnim);
          targetPitch += 0.07 * strike;
          targetYaw -= 0.04 * strike;
          bowlStrike = strike;
          bowlStrikeZ = strike * 0.04;
          bonkNod = Math.max(bonkNod, strike * 0.095);
        }

        // Update bodyPivot FIRST so exact contact solver sees the true live body tilt (zero wooden-fish pass-through!)
        const bodyLerp = fishActive || bowlActive ? 10 : 8;
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, targetPitch, dt * bodyLerp);
        bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, targetYaw, dt * bodyLerp);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, targetRoll, dt * bodyLerp);

        if (fishStrike > 0.001) {
          const contactRx = this._solveContactPawRx(
            rightPawPivot,
            fishBeaterTip,
            (wx, wz) => this._getWoodenFishSurfaceY(wx, wz) + (beaterWorldRadius ?? 0.118) - 0.008,
            fishStrikeZ,
            -0.78,
            0.42
          );
          rightPawPivot.rotation.x = THREE.MathUtils.lerp(fishPoiseRx, contactRx, fishStrike);
          rightPawPivot.rotation.y = THREE.MathUtils.lerp(fishPoiseRy, 0, fishStrike);
          rightPawPivot.rotation.z = fishStrikeZ;
        } else {
          rightPawPivot.rotation.x = THREE.MathUtils.lerp(
            rightPawPivot.rotation.x,
            fishPoiseRx + Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5)) * 0.035,
            dt * 8
          );
          rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, fishPoiseRy, dt * 8);
          rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0, dt * 8);
        }

        if (bowlStrike > 0.001) {
          const bowlTargetY = this._getAlmsBowlRimY() + (bowlTipWorldRadius ?? 0.063) - 0.006;
          const contactRx = this._solveContactPawRx(
            leftPawPivot,
            bowlStrikerTip,
            () => bowlTargetY,
            bowlStrikeZ,
            -0.28,
            0.62
          );
          leftPawPivot.rotation.x = THREE.MathUtils.lerp(bowlPoiseRx, contactRx, bowlStrike);
          leftPawPivot.rotation.y = THREE.MathUtils.lerp(bowlPoiseRy, 0, bowlStrike);
          leftPawPivot.rotation.z = bowlStrikeZ;
        } else {
          const leftPetWiggle = this.petExprTimer > 0 && !this.isSleeping ? Math.sin(this.elapsed * 9.5) * 0.12 : 0;
          leftPawPivot.rotation.x = THREE.MathUtils.lerp(
            leftPawPivot.rotation.x,
            bowlPoiseRx + Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5) + 0.9) * 0.035 + leftPetWiggle,
            dt * 8
          );
          leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, bowlPoiseRy, dt * 8);
          leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 8);
        }
      }

      // Sync BOTH mallets seamlessly between paw hold anchors and cushion aside anchors!
      this.catRig.root.updateMatrixWorld(true);
      this._rootInvMat.copy(this.catRig.root.matrixWorld).invert();
      this.catRig.root.getWorldQuaternion(this._rootWorldQuatInv).invert();

      malletHoldAnchor.getWorldPosition(this._holdWorldPos);
      malletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
      this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
      this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
      malletGroup.position.lerpVectors(this._holdLocalPos, malletAsideAnchor.position, this.stickRestBlend);
      malletGroup.position.y += catchHopY;
      malletGroup.quaternion.slerpQuaternions(
        this._holdLocalQuat,
        malletAsideAnchor.quaternion,
        this.stickRestBlend
      );

      if (bowlMalletGroup && bowlMalletHoldAnchor && bowlMalletAsideAnchor) {
        bowlMalletHoldAnchor.getWorldPosition(this._holdWorldPos);
        bowlMalletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
        this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
        this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
        bowlMalletGroup.position.lerpVectors(this._holdLocalPos, bowlMalletAsideAnchor.position, this.stickRestBlend);
        bowlMalletGroup.position.y += catchHopY;
        bowlMalletGroup.quaternion.slerpQuaternions(
          this._holdLocalQuat,
          bowlMalletAsideAnchor.quaternion,
          this.stickRestBlend
        );
      }

      // Curious silly head tilt sway (leans progressively deeper forward as cat drifts off, or Cat Studio `sleep_lie` chin-on-paws nap!)
      const isPetting = this.petExprTimer > 0 && !this.isSleeping;
      const petRub = isPetting ? Math.sin(this.elapsed * 3.8) : 0;
      const sleepHeadLean = isDeepSleep ? 0.27 : 0.17 + sleepDepth * 0.08;
      const baseCuriousTilt = this.isSleeping
        ? Math.sin(this.elapsed * (inSleepMode ? 0.62 : 1.3)) * (isDeepSleep ? 0.09 : 0.13)
        : isPetting
          ? petRub * 0.16
          : Math.sin(this.elapsed * 1.6) * 0.085;
      // Exact Cat Studio `sleep_lie` head pose: chin resting peacefully on stretched front paws, tilted softly sideways!
      const lieHeadX = -1.24 + lieBreath * 0.045;
      const lieHeadY = 0.08;
      const lieHeadZ = 0.18 + Math.sin(this.elapsed * 0.65) * 0.04;
      headPivot.rotation.z = THREE.MathUtils.lerp(headPivot.rotation.z, THREE.MathUtils.lerp(baseCuriousTilt, lieHeadZ, lie), dt * (lie > 0.05 ? 5 : 10));
      headPivot.rotation.y = THREE.MathUtils.lerp(headPivot.rotation.y, THREE.MathUtils.lerp(isPetting ? petRub * 0.15 : 0, lieHeadY, lie), dt * (lie > 0.05 ? 5 : 10));
      const baseHeadX =
        (this.isSleeping ? sleepHeadLean - yawnLift * 0.28 + (sleepBreathEnv - 0.5) * 0.045 : isPetting ? -0.04 + Math.abs(petRub) * 0.07 : 0.04) +
        bonkNod +
        (this.happyTimer > 0 ? Math.sin(this.elapsed * 10) * 0.035 : 0);
      headPivot.rotation.x = THREE.MathUtils.lerp(
        headPivot.rotation.x,
        THREE.MathUtils.lerp(baseHeadX, lieHeadX, lie),
        dt * (inSleepMode ? 6 : 12)
      );

      // Smoothly tuck tongue inside mouth when awake, gentle blep when asleep (curls slightly wider during a cute yawn!)
      const targetTongue = this.isSleeping ? (yawnLift > 0.08 ? 1.25 : 1) : 0;
      this.tongueOut = THREE.MathUtils.lerp(this.tongueOut, targetTongue, Math.min(1, dt * (this.isSleeping ? 4.5 : 14)));
      blepTongue.visible = this.tongueOut > 0.04;
      if (blepTongue.visible) {
        const breatheWiggle = Math.sin(this.elapsed * (inSleepMode ? 1.2 : 2.4)) * 0.06 * this.tongueOut;
        blepTongue.position.y = THREE.MathUtils.lerp(-0.155, -0.238, Math.min(1, this.tongueOut));
        blepTongue.position.z = THREE.MathUtils.lerp(0.49, 0.585, Math.min(1, this.tongueOut));
        blepTongue.scale.set(
          0.88 + yawnLift * 0.22,
          THREE.MathUtils.lerp(0.42, 1.38, Math.min(1, this.tongueOut)) + yawnLift * 0.28 + breatheWiggle,
          0.48
        );
        blepTongue.rotation.z = Math.sin(this.elapsed * (inSleepMode ? 1.0 : 2.0)) * 0.06 * Math.min(1, this.tongueOut);
      }

      // Boingy little cowlick hair tuft (呆毛)!
      if (ahogePivot.visible) {
        const boing = Math.sin(this.ahogeSpring * Math.PI * 3) * this.ahogeSpring * 0.42;
        ahogePivot.rotation.z = Math.sin(this.elapsed * (inSleepMode ? 1.2 : 3.1)) * (inSleepMode ? 0.04 : 0.09) + boing;
        ahogePivot.rotation.x = bonkNod * 0.6;
      }

      // Happy kicking hind toe-bean feet when petted, or Cat Studio `sleep_lie` splooted comfortably along the cushion/floor!
      if (footPivots) {
        footPivots.forEach((f, idx) => {
          const kick =
            this.petSquish > 0.04
              ? Math.sin(this.elapsed * 16 + idx * Math.PI) * 0.24
              : Math.sin(this.elapsed * (inSleepMode ? 0.7 : 2.1) + idx * Math.PI) * (inSleepMode ? 0.015 : 0.03);
          // Undo seated -1.42 legGrp tilt to reach Cat Studio's -0.18 splooted-back hind legs!
          f.rotation.x = THREE.MathUtils.lerp(f.rotation.x, THREE.MathUtils.lerp(kick, 1.24, lie), dt * 6);
          f.rotation.z = THREE.MathUtils.lerp(f.rotation.z, 0, dt * 6);
        });
      }

      // Brisk lively tail wag when awake, slow sleepy sway in Sleep Mode, or exact Cat Studio `sleep_lie` tail curl around the right side!
      const tailSpeed = inSleepMode ? (isDeepSleep ? 0.45 : 0.85) : 2.8;
      const tailAmp = inSleepMode ? (isDeepSleep ? 0.08 : 0.14) : 0.24;
      const tailBaseY = Math.sin(this.elapsed * tailSpeed) * tailAmp;
      const tailBaseZ = Math.cos(this.elapsed * (tailSpeed * 0.75)) * (inSleepMode ? 0.025 : 0.06);
      const isManekiNow = this.currentCatConfig?.id === 'maneki';
      const tailRestZ = isManekiNow ? -0.52 : -0.43;
      const tipTwitch = Math.sin(this.elapsed * 1.1) * 0.05;
      tailPivot.position.x = THREE.MathUtils.lerp(tailPivot.position.x, (isManekiNow ? 0.14 : 0.06) * lie, dt * 6);
      tailPivot.position.y = THREE.MathUtils.lerp(tailPivot.position.y, 0.18 - 0.14 * lie, dt * 6);
      tailPivot.position.z = THREE.MathUtils.lerp(tailPivot.position.z, tailRestZ + (isManekiNow ? 0.28 : 0.22) * lie, dt * 6);
      const tScale = THREE.MathUtils.lerp(1.0, 1.14, lie);
      tailPivot.scale.setScalar(THREE.MathUtils.lerp(tailPivot.scale.x, tScale, dt * 6));
      tailPivot.rotation.x = THREE.MathUtils.lerp(tailPivot.rotation.x, -1.812 * lie, dt * 6);
      tailPivot.rotation.y = THREE.MathUtils.lerp(tailPivot.rotation.y, THREE.MathUtils.lerp(tailBaseY, -1.046, lie), dt * 6);
      tailPivot.rotation.z = THREE.MathUtils.lerp(tailPivot.rotation.z, THREE.MathUtils.lerp(tailBaseZ, -2.087, lie), dt * 6);
      if (tailMidPivot) {
        const midBaseY = Math.sin(this.elapsed * tailSpeed - 0.65) * (tailAmp * 1.25);
        tailMidPivot.rotation.x = THREE.MathUtils.lerp(tailMidPivot.rotation.x, -0.133 * lie, dt * 6);
        tailMidPivot.rotation.y = THREE.MathUtils.lerp(tailMidPivot.rotation.y, THREE.MathUtils.lerp(midBaseY, 0.101, lie), dt * 6);
        tailMidPivot.rotation.z = THREE.MathUtils.lerp(tailMidPivot.rotation.z, (0.141 + tipTwitch * 0.4) * lie, dt * 6);
      }
      if (tailTipPivot) {
        const tipBaseY = Math.sin(this.elapsed * tailSpeed - 1.3) * (tailAmp * 1.5);
        tailTipPivot.rotation.x = THREE.MathUtils.lerp(tailTipPivot.rotation.x, 0.394 * lie, dt * 6);
        tailTipPivot.rotation.y = THREE.MathUtils.lerp(tailTipPivot.rotation.y, THREE.MathUtils.lerp(tipBaseY, -0.003 + tipTwitch, lie), dt * 6);
        tailTipPivot.rotation.z = THREE.MathUtils.lerp(tailTipPivot.rotation.z, -0.114 * lie, dt * 6);
      }

      // Playful ear bounce preserving each cat's unique sculpted ear tilt (relaxes & flattens cleanly in Cat Studio `sleep_lie`!)
      earPivots.forEach((ear, i) => {
        const baseZ = ear.userData.baseTiltZ ?? (i === 0 ? 0.36 : -0.36);
        const asym = i === 0 ? 0.34 : -0.26;
        const twitch = !inSleepMode && Math.sin(this.elapsed * 1.1 + i * 3.2) > 0.965 ? (i === 0 ? 0.16 : -0.16) : 0;
        const sleepDroop = this.isSleeping ? (i === 0 ? 0.16 + sleepDepth * 0.08 : -(0.16 + sleepDepth * 0.08)) : 0;
        const lieEarDroop = i === 0 ? 0.24 : -0.24;
        const finalSleepDroop = THREE.MathUtils.lerp(sleepDroop, lieEarDroop, lie);
        const petDroop = isPetting ? (i === 0 ? 0.22 : -0.22) + petRub * 0.04 : 0;
        ear.rotation.z = THREE.MathUtils.lerp(ear.rotation.z, baseZ + bonkNod * asym + twitch + finalSleepDroop + petDroop, dt * 14);
        ear.rotation.x = THREE.MathUtils.lerp(ear.rotation.x, 0.12 * lie, dt * 10);
      });

      hatAnchor.children.forEach((hatGrp) => {
        if (typeof hatGrp.userData.hatUpdate === 'function') {
          hatGrp.userData.hatUpdate(this.elapsed);
        }
        hatGrp.children.forEach((child) => {
          if (child.userData.isHalo) {
            child.position.y = 0.34 + Math.sin(this.elapsed * 2.8) * 0.04;
            child.rotation.y = this.elapsed * 0.7;
          }
        });
      });

      // Soft translucent snooze bubble synced cleanly to the 10s sleep breath cycle in Sleep Mode!
      snoozeBubble.visible = this.isSleeping && yawnLift < 0.15;
      if (snoozeBubble.visible) {
        const bubbleScale = inSleepMode ? 0.68 + sleepBreathEnv * 0.56 : 0.75 + Math.sin(this.elapsed * 1.6) * 0.32;
        snoozeBubble.scale.setScalar(bubbleScale);
      }

      const showSleepEyes = this.isSleeping || this.mode === 'sleep' || this.sleepLyingBlend > 0.05;
      if (showSleepEyes) {
        const isLyingAsleep = this.sleepLying || this.sleepLyingBlend > 0.35;
        openEyesGroup.visible = false;
        happyEyesGroup.visible = false;
        if (sitSleepEyesGroup) sitSleepEyesGroup.visible = !isLyingAsleep;
        sleepEyesGroup.visible = isLyingAsleep || !sitSleepEyesGroup;
        if (knockExprGroup) knockExprGroup.visible = false;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.56;
      } else if (this.knockExprTimer > 0 && knockExprGroup) {
        this.knockExprTimer -= dt;
        openEyesGroup.visible = !!knockUsesOpenEyes;
        happyEyesGroup.visible = false;
        if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
        sleepEyesGroup.visible = false;
        knockExprGroup.visible = true;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.84;
      } else if (this.petExprTimer > 0 && petExprGroup) {
        this.petExprTimer -= dt;
        if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - dt);
        openEyesGroup.visible = !!petUsesOpenEyes;
        happyEyesGroup.visible = false;
        if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
        sleepEyesGroup.visible = false;
        if (knockExprGroup) knockExprGroup.visible = false;
        petExprGroup.visible = true;
        if (blushMat) blushMat.opacity = 0.86;
      } else if (this.happyTimer > 0) {
        this.happyTimer -= dt;
        openEyesGroup.visible = false;
        happyEyesGroup.visible = true;
        if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
        sleepEyesGroup.visible = false;
        if (knockExprGroup) knockExprGroup.visible = false;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.82;
      } else {
        if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
        sleepEyesGroup.visible = false;
        if (knockExprGroup) knockExprGroup.visible = false;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.56;
        this.blinkTimer -= dt;
        if (this.blinkTimer <= 0) {
          this.isBlinking = !this.isBlinking;
          this.blinkTimer = this.isBlinking ? 0.12 : 2.5 + Math.random() * 2.2;
        }
        openEyesGroup.visible = !this.isBlinking;
        happyEyesGroup.visible = this.isBlinking;
      }
    }

    if ((this.mode === 'solo' || this.mode === 'sleep') && this.mokugyoRig) {
      if (this.fishSquash > 0.001) {
        this.fishSquash = Math.max(0, this.fishSquash - dt * 2.8);
        // Subtle, natural damped wooden recoil (gentle tap compression -> smooth settle, whisper wood sheen)
        const t = 1 - this.fishSquash;
        const env = Math.exp(-t * 5.6);
        const bounce = Math.sin(t * Math.PI * 2.2) * env;
        const glow = Math.pow(this.fishSquash, 1.8);
        this.mokugyoRig.fishPivot.scale.set(1 + bounce * 0.085, 1 - bounce * 0.11, 1 + bounce * 0.085);
        this.mokugyoRig.fishPivot.rotation.z = bounce * 0.032;
        this.mokugyoRig.bodyMat.emissiveIntensity = glow * (this.mode === 'sleep' ? 0.06 : 0.11);
      } else {
        this.mokugyoRig.fishPivot.scale.set(1, 1, 1);
        this.mokugyoRig.fishPivot.rotation.z = 0;
        this.mokugyoRig.bodyMat.emissiveIntensity = 0;
      }
    }

    if ((this.mode === 'solo' || this.mode === 'sleep') && this.bowlRig) {
      if (this.bowlRingPulse > 0.001) {
        // Long ~6.5s subtle visual resonance matching the 7.5–10.5s real singing-bowl sustain
        this.bowlRingPulse = Math.max(0, this.bowlRingPulse - dt * 0.155);
        const p = this.bowlRingPulse;
        const vibAmp = Math.pow(p, 3.0);
        const vib = (Math.sin(this.elapsed * 40) * 0.014 + Math.sin(this.elapsed * 16) * 0.005) * vibAmp;
        this.bowlRig.bowlPivot.scale.set(1 + vib, 1 - vib * 0.55, 1 - vib);
        // Understated warm bronze rim sheen (no blinding glow!)
        const breathe = 0.86 + 0.14 * Math.sin(this.elapsed * 4.0);
        this.bowlRig.rimMat.emissiveIntensity = 0.04 + p * (this.mode === 'sleep' ? 0.16 : 0.24) * breathe;
        const haloP = Math.max(0, (p - 0.52) / 0.48);
        const rise = 1 - haloP;
        this.bowlRig.haloRing.position.y = 0.455 + rise * 0.34;
        this.bowlRig.haloRing.scale.setScalar(0.96 + rise * 0.72);
        this.bowlRig.haloRing.rotation.z = this.elapsed * 0.28;
        this.bowlRig.haloMat.opacity = haloP > 0 ? Math.sin(haloP * Math.PI) * (this.mode === 'sleep' ? 0.18 : 0.28) : 0;
      } else {
        this.bowlRig.bowlPivot.scale.set(1, 1, 1);
        this.bowlRig.rimMat.emissiveIntensity = 0.04;
        this.bowlRig.haloMat.opacity = 0;
      }
    }

    this.shrine.update(dt, this.elapsed);
    this.renderer.render(this.scene, this.camera);
  }

  updateBandMembers(dt) {
    const grooveSpeed = this.bandSongPlaying ? 6.2 : 2.3;
    const grooveAmp = this.bandSongPlaying ? 0.085 : 0.04;

    for (const m of this.bandMembers) {
      const {
        catRig,
        fishRig,
        bowlRig,
        ringMat,
        padRing,
        noteIndex,
      } = m;
      const {
        bodyPivot,
        headPivot,
        rightPawPivot,
        leftPawPivot,
        malletGroup,
        malletHoldAnchor,
        bowlMalletGroup,
        bowlMalletHoldAnchor,
        tailPivot,
        tailMidPivot,
        tailTipPivot,
        openEyesGroup,
        happyEyesGroup,
        sitSleepEyesGroup,
        sleepEyesGroup,
        knockExprGroup,
        knockUsesOpenEyes,
        petExprGroup,
        hatAnchor,
        snoozeBubble,
      } = catRig;

      if (snoozeBubble) snoozeBubble.visible = false;
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
      if (sleepEyesGroup) sleepEyesGroup.visible = false;
      if (petExprGroup) petExprGroup.visible = false;

      const phase = noteIndex * 0.55;
      const breath = Math.sin(this.elapsed * 2.5 + phase) * 0.022;
      bodyPivot.scale.x = THREE.MathUtils.lerp(bodyPivot.scale.x, 1 + breath * 0.6, dt * 10);
      bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, 1 - breath * 0.7, dt * 10);
      bodyPivot.scale.z = THREE.MathUtils.lerp(bodyPivot.scale.z, 1 + breath * 0.6, dt * 10);

      let bonkNod = 0;
      const fishActive = m.bonkAnim < 1;
      const bowlActive = m.bowlAnim < 1;
      let targetPitch = 0;
      let targetRoll = Math.sin(this.elapsed * grooveSpeed + phase) * grooveAmp * 0.5;

      if (fishActive) {
        m.bonkAnim = Math.min(1, m.bonkAnim + dt * 6.5);
        const strike = Math.sin(m.bonkAnim * Math.PI);
        targetPitch += 0.14 * strike;
        targetRoll = (noteIndex % 2 === 0 ? 1 : -1) * 0.07 * strike;
        rightPawPivot.rotation.x = -0.14 + strike * 0.34;
        rightPawPivot.rotation.z = -strike * 0.08;
        bonkNod = Math.max(bonkNod, strike * 0.16);
      } else {
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(
          rightPawPivot.rotation.x,
          -0.14 + Math.sin(this.elapsed * grooveSpeed + phase) * 0.04,
          dt * 9
        );
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0, dt * 9);
      }

      if (bowlActive) {
        m.bowlAnim = Math.min(1, m.bowlAnim + dt * 5.2);
        const strike = Math.sin(m.bowlAnim * Math.PI);
        targetPitch += 0.12 * strike;
        targetRoll = -0.07 * strike;
        leftPawPivot.rotation.x = -0.14 + strike * 0.34;
        leftPawPivot.rotation.z = strike * 0.08;
        bonkNod = Math.max(bonkNod, strike * 0.15);
      } else {
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(
          leftPawPivot.rotation.x,
          -0.14 + Math.sin(this.elapsed * grooveSpeed + phase + 0.8) * 0.04,
          dt * 9
        );
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 9);
      }

      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, targetPitch, dt * (fishActive || bowlActive ? 16 : 8));
      bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, targetRoll, dt * (fishActive || bowlActive ? 14 : 8));

      // Keep BOTH mallets held smoothly in right paw (fish) & left paw (alms bowl)
      catRig.root.updateMatrixWorld(true);
      this._rootInvMat.copy(catRig.root.matrixWorld).invert();
      catRig.root.getWorldQuaternion(this._rootWorldQuatInv).invert();

      malletHoldAnchor.getWorldPosition(this._holdWorldPos);
      malletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
      this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
      this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
      malletGroup.position.copy(this._holdLocalPos);
      malletGroup.quaternion.copy(this._holdLocalQuat);

      if (bowlMalletGroup && bowlMalletHoldAnchor) {
        bowlMalletHoldAnchor.getWorldPosition(this._holdWorldPos);
        bowlMalletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
        this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
        this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
        bowlMalletGroup.position.copy(this._holdLocalPos);
        bowlMalletGroup.quaternion.copy(this._holdLocalQuat);
      }

      // Rhythmic head bob + tail wag
      headPivot.rotation.z = THREE.MathUtils.lerp(
        headPivot.rotation.z,
        Math.sin(this.elapsed * grooveSpeed + phase) * grooveAmp,
        dt * 10
      );
      headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0.04 + bonkNod, dt * 14);
      tailPivot.rotation.y = Math.sin(this.elapsed * 3.0 + phase) * 0.24;
      if (tailMidPivot) tailMidPivot.rotation.y = Math.sin(this.elapsed * 3.0 + phase - 0.6) * 0.28;
      if (tailTipPivot) tailTipPivot.rotation.y = Math.sin(this.elapsed * 3.0 + phase - 1.2) * 0.34;

      hatAnchor.children.forEach((hatGrp) => {
        if (typeof hatGrp.userData.hatUpdate === 'function') hatGrp.userData.hatUpdate(this.elapsed + phase);
      });

      // Expressions + blink
      if (m.knockTimer > 0 && knockExprGroup) {
        m.knockTimer -= dt;
        openEyesGroup.visible = !!knockUsesOpenEyes;
        happyEyesGroup.visible = false;
        knockExprGroup.visible = true;
      } else {
        if (knockExprGroup) knockExprGroup.visible = false;
        m.blinkTimer -= dt;
        if (m.blinkTimer <= 0) {
          m.isBlinking = !m.isBlinking;
          m.blinkTimer = m.isBlinking ? 0.11 : 2.4 + Math.random() * 2.4;
        }
        openEyesGroup.visible = !m.isBlinking;
        happyEyesGroup.visible = m.isBlinking;
      }

      // Fish squash, Alms Bowl harmonic shimmer & pad ring pulse
      if (m.fishSquash > 0.001) {
        m.fishSquash = Math.max(0, m.fishSquash - dt * 5.6);
        const s = Math.sin(m.fishSquash * Math.PI);
        fishRig.fishPivot.scale.set(1 + s * 0.18, 1 - s * 0.24, 1 + s * 0.18);
        fishRig.bodyMat.emissiveIntensity = s * 0.48;
      } else {
        fishRig.fishPivot.scale.set(1, 1, 1);
        fishRig.bodyMat.emissiveIntensity = 0;
      }

      if (bowlRig) {
        if (m.bowlRingPulse > 0.001) {
          m.bowlRingPulse = Math.max(0, m.bowlRingPulse - dt * 1.25);
          const p = m.bowlRingPulse;
          const vib = Math.sin(this.elapsed * 42 + phase) * 0.025 * p;
          bowlRig.bowlPivot.scale.set(1 + vib, 1 - vib * 0.6, 1 - vib);
          bowlRig.rimMat.emissiveIntensity = 0.05 + p * 0.95;
          const rise = 1 - p;
          bowlRig.haloRing.position.y = 0.455 + rise * 0.34;
          bowlRig.haloRing.scale.setScalar(1 + rise * 0.72);
          bowlRig.haloMat.opacity = Math.sin(p * Math.PI) * 0.62;
        } else {
          bowlRig.bowlPivot.scale.set(1, 1, 1);
          bowlRig.rimMat.emissiveIntensity = 0.05;
          bowlRig.haloMat.opacity = 0;
        }
      }

      if (m.glowPulse > 0.001) {
        m.glowPulse = Math.max(0, m.glowPulse - dt * 2.8);
        padRing.scale.setScalar(1 + m.glowPulse * 0.45);
        ringMat.opacity = 0.24 + m.glowPulse * 0.68;
      } else {
        padRing.scale.setScalar(1);
        ringMat.opacity = 0.22;
      }
    }
  }
}
