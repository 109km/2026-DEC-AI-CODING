import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCatRig } from './catBuilder.js';
import { createMokugyoRig } from './mokugyoBuilder.js';
import { createAlmsBowlRig } from './bowlBuilder.js';
import { createShrineDiorama } from './shrineBuilder.js';
import { disposeObject3D } from './disposeUtils.js';
import { IS_XHS_BUILD } from '../platform/xhsBridge.js';
import { CatPortraitRenderer } from './catPortraitRenderer.js';
import { bandStageMethods } from './bandStage.js';
import { soloCatAnimatorMethods } from './soloCatAnimator.js';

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
    this.portraitRenderer = new CatPortraitRenderer();
    this.mokugyoRig = null;
    this.bowlRig = null;
    this.currentCatConfig = null;

    // Solo vs 7-Cat Band vs Sleep/ASMR Mode state
    this.mode = 'solo'; // 'solo' | 'band' | 'sleep'
    this.isHomeScene = true;
    this.isUnderwaterScene = false;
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
    this._projPos = new THREE.Vector3();
    this._canvasRect = null;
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
    this.catRig.setScubaGear?.(this.isUnderwaterScene);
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


  // Render a crisp studio-lit 3D headshot of each cat (delegated to CatPortraitRenderer)
  getCatPortraitUrl(catConfig) {
    return this.portraitRenderer.render(this.renderer, this.envRenderTarget, catConfig);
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
    this.isUnderwaterScene = Boolean(sceneConfig?.isUnderwater);
    if (this.webglUnavailable) return;
    this.shrine.setSceneTheme(sceneConfig);
    this.catRig?.setScubaGear?.(this.isUnderwaterScene);
    if (this.bandBuilt) {
      for (const m of this.bandMembers) {
        m.catRig?.setScubaGear?.(this.isUnderwaterScene);
      }
    }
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

  _getCanvasRect() {
    if (!this._canvasRect && this.renderer?.domElement) {
      this._canvasRect = this.renderer.domElement.getBoundingClientRect();
    }
    return this._canvasRect || { left: 0, top: 0, width: window.innerWidth || 1, height: window.innerHeight || 1 };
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
    this._projPos.set(0.50, 0.90, 0.90).project(this.camera);
    const rect = this._getCanvasRect();
    return {
      x: (this._projPos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-this._projPos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  getAlmsBowlScreenPosition() {
    if (this.webglUnavailable || !this.renderer) {
      return { x: window.innerWidth * 0.38, y: window.innerHeight * 0.56 };
    }
    this._projPos.set(-0.52, 0.90, 0.88).project(this.camera);
    const rect = this._getCanvasRect();
    return {
      x: (this._projPos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-this._projPos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  hitTestAlmsBowl(clientX, clientY) {
    if (!this.bowlRig || !this.bowlRig.root.visible) return false;
    const rect = this._getCanvasRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    return this.raycaster.intersectObject(this.bowlRig.root, true).length > 0;
  }

  hitTestCat(clientX, clientY) {
    if (!this.catRig || !this.catRig.root.visible) return false;
    const rect = this._getCanvasRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    return this.raycaster.intersectObject(this.catRig.root, true).length > 0;
  }

  // Depth-accurate 3D raycast returning whichever foreground target is closest to the camera: 'bowl' | 'fish' | 'cat' | null
  hitTestSoloTarget(clientX, clientY) {
    const rect = this._getCanvasRect();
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

    this._onPointerDown = (e) => {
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
    };

    this._onPointerMove = (e) => {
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
    };

    this._onPointerUp = (e) => {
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

    el.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  dispose() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    if (this._onPointerMove) window.removeEventListener('pointermove', this._onPointerMove);
    if (this._onPointerUp) {
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('pointercancel', this._onPointerUp);
    }
    if (this.renderer?.domElement && this._onPointerDown) {
      this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
    }
    if (this.envRenderTarget) this.envRenderTarget.dispose();
    this.portraitRenderer?.dispose();
    disposeObject3D(this.scene);
    this.renderer?.dispose();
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
    this._canvasRect = this.renderer.domElement.getBoundingClientRect();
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

    // ==================== SLEEP MODE SANCTUARY: LIGHTING, HALO & CAMERA ====================
    const inSleepMode = this.mode === 'sleep';
    const { sb, lie, sleepBreathEnv } = this._updateSleepLighting(dt, inSleepMode);
    this._updateCamera(dt, sb, lie, sleepBreathEnv);

    if (this.mode === 'band' && this.bandBuilt) {
      this.updateBandMembers(dt);
    }

    if ((this.mode === 'solo' || this.mode === 'sleep') && this.catRig) {
      this._updateSoloCat(dt, inSleepMode, lie, sleepBreathEnv);
    }

    this._updateInstrumentRecoil(dt);

    this.shrine.update(dt, this.elapsed);
    this.renderer.render(this.scene, this.camera);
  }

  _updateSleepLighting(dt, inSleepMode) {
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

    const bp = this.sleepBreathPhase;
    const sleepBreathEnv =
      bp < 0.4
        ? 0.5 - 0.5 * Math.cos((bp / 0.4) * Math.PI)
        : 0.5 + 0.5 * Math.cos(((bp - 0.4) / 0.6) * Math.PI);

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

    if (this.sleepBreathHalo) {
      const showHalo = sb > 0.015;
      this.sleepBreathHalo.group.visible = showHalo;
      if (showHalo) {
        this.sleepBreathHalo.mesh.scale.setScalar(0.78 + sleepBreathEnv * 0.34);
        this.sleepBreathHalo.outerMesh.scale.setScalar(0.84 + sleepBreathEnv * 0.42);
        this.sleepBreathHalo.mat.opacity = sb * (0.28 + sleepBreathEnv * 0.34);
        this.sleepBreathHalo.outerMat.opacity = sb * (0.10 + sleepBreathEnv * 0.24);
        this.sleepBreathHalo.group.lookAt(this.camera.position);
      }
    }

    return { sb, lie, sleepBreathEnv };
  }

  _updateCamera(dt, sb, lie, sleepBreathEnv) {
    const spring = this.isDragging ? 14 : 4.5;
    this.orbitYaw = THREE.MathUtils.lerp(this.orbitYaw, this.targetYaw, Math.min(1, dt * spring));
    this.orbitPitch = THREE.MathUtils.lerp(this.orbitPitch, this.targetPitch, Math.min(1, dt * spring));

    // In Sleep Mode, frame slightly closer & cozier; when curled into `sleep_lie`, elevate gently so the camera looks cleanly over the instruments onto the cat's sleeping face.
    const sleepZoomMul = THREE.MathUtils.lerp(1.0, THREE.MathUtils.lerp(0.90, 1.04, lie), sb);
    const sleepDriftDist = !this.isDragging ? sb * (sleepBreathEnv - 0.5) * 0.10 : 0;
    const sleepDriftH = !this.isDragging ? sb * (sleepBreathEnv - 0.5) * 0.045 : 0;
    const sleepTargetDist = this.baseDist * sleepZoomMul + sleepDriftDist;
    const sleepTargetHeight = this.baseHeight * THREE.MathUtils.lerp(1.0, THREE.MathUtils.lerp(0.94, 1.66, lie), sb) + sleepDriftH;

    this.camDistCurrent = THREE.MathUtils.lerp(this.camDistCurrent, sleepTargetDist, Math.min(1, dt * 4.5));
    this.camHeightCurrent = THREE.MathUtils.lerp(this.camHeightCurrent, sleepTargetHeight, Math.min(1, dt * 4.5));
    this.camLookYCurrent = THREE.MathUtils.lerp(this.camLookYCurrent, (this.targetLookY ?? 0.78) - 0.05 * lie, Math.min(1, dt * 5));
    this.lookTarget.y = this.camLookYCurrent;

    this.camera.position.set(
      Math.sin(this.orbitYaw) * this.camDistCurrent,
      this.camHeightCurrent + this.orbitPitch * 2.2,
      Math.cos(this.orbitYaw) * this.camDistCurrent
    );
    this.camera.lookAt(this.lookTarget);
  }

}

Object.assign(DioramaScene.prototype, bandStageMethods, soloCatAnimatorMethods);
