import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCatRig } from './catBuilder.js';
import { createMokugyoRig } from './mokugyoBuilder.js';
import { createShrineDiorama } from './shrineBuilder.js';

export class DioramaScene {
  constructor(container, { onTap, onPet, onBandTap }) {
    this.container = container;
    this.onTap = onTap;
    this.onPet = onPet;
    this.onBandTap = onBandTap;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 130);
    this.lookTarget = new THREE.Vector3(0, 0.78, 0.05);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    // Lightweight procedural studio environment map so gold, chrome, lacquered piano & rippling water gleam!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.52;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xfff4e6, 0xc9a88c, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffd6a5, 1.5);
    this.keyLight.position.set(3.4, 5.8, 4.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 28;
    // Wide shadow frustum covering the spacious Home room and grounded outdoor temple/plaza courts
    const d = 8.6;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0008;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xff9e7d, 0.7);
    this.rimLight.position.set(-3.8, 3.2, -3.5);
    this.scene.add(this.rimLight);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.shrine = createShrineDiorama();
    this.worldGroup.add(this.shrine.root);

    this.catRig = null;
    this.mokugyoRig = null;
    this.currentCatConfig = null;

    // Solo vs 7-Cat Band Mode state
    this.mode = 'solo'; // 'solo' | 'band'
    this.isHomeScene = true;
    this.bandGroup = new THREE.Group();
    this.bandGroup.visible = false;
    this.worldGroup.add(this.bandGroup);
    this.bandMembers = [];
    this.bandBuilt = false;
    this.bandFishId = null;
    this.bandSongPlaying = false;
    this.camDistCurrent = 7.45;
    this.camHeightCurrent = 3.55;
    this.camLookYCurrent = 0.92;

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.bonkAnim = 1;
    this.bonkCount = 0;
    this.waveLeftPaw = false;
    this.fishSquash = 0;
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

    // Reusable scratch math objects for zero-GC mallet hand-off
    this._holdWorldPos = new THREE.Vector3();
    this._holdWorldQuat = new THREE.Quaternion();
    this._rootInvMat = new THREE.Matrix4();
    this._rootWorldQuatInv = new THREE.Quaternion();
    this._holdLocalPos = new THREE.Vector3();
    this._holdLocalQuat = new THREE.Quaternion();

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
    this.animate();
  }

  setCat(catConfig, hatId) {
    if (this.catRig) this.worldGroup.remove(this.catRig.root);
    this.currentCatConfig = catConfig;
    this.catRig = createCatRig(catConfig, hatId);
    this.catRig.root.position.set(0, 0.04, -0.34);
    this.worldGroup.add(this.catRig.root);
    this.catRig.bodyPivot.scale.set(0.86, 1.16, 0.86);
    this.idleTimer = 0;
    this.knockExprTimer = 0;
    this.petExprTimer = 0;
    this.isSleeping = false;
    this.stickState = 'held';
    this.stickPhaseTime = 0;
    this.stickRestBlend = 0;
    this.pendingBonkOpts = null;
  }

  setHat(hatId) {
    if (this.catRig) {
      this.catRig.setHat(hatId);
      this.happyTimer = Math.max(this.happyTimer, 0.75);
      this.idleTimer = 0;
      if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
        this.startWakeCatch(null);
      }
    }
  }

  setMokugyo(fishConfig) {
    if (this.mokugyoRig) this.worldGroup.remove(this.mokugyoRig.root);
    this.mokugyoRig = createMokugyoRig(fishConfig);
    this.mokugyoRig.root.position.set(0.0, 0.04, 0.94);
    this.mokugyoRig.root.rotation.y = -0.18;
    this.worldGroup.add(this.mokugyoRig.root);
    this.fishSquash = 0.7;
  }

  setPlacedDecor(placedIds) {
    this.shrine.setPlacedDecor(placedIds);
  }

  setSceneTheme(sceneConfig) {
    this.isHomeScene = !!sceneConfig?.isHome || sceneConfig?.id === 'home';
    this.shrine.setSceneTheme(sceneConfig);
    this.handleResize();
  }

  setMode(mode, { cats = [], fishSkins = [], seatOrder = [0, 1, 2, 4, 3, 5, 6], equippedHat = 'none', unlockedHats = [] } = {}) {
    const nextMode = mode === 'band' ? 'band' : 'solo';
    this.mode = nextMode;
    const isBand = nextMode === 'band';

    if (this.catRig) this.catRig.root.visible = !isBand;
    if (this.mokugyoRig) this.mokugyoRig.root.visible = !isBand;
    this.shrine.setBandLayout(isBand);

    if (isBand) {
      this.ensureBandStage(cats, fishSkins, seatOrder, equippedHat, unlockedHats);
      this.bandGroup.visible = true;
    } else {
      this.bandGroup.visible = false;
    }
    this.handleResize();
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

  ensureBandStage(cats, fishSkins = [], seatOrder = [0, 1, 2, 4, 3, 5, 6], equippedHat = 'none', unlockedHats = []) {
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

        // Each slot has its OWN distinct wooden fish (Do=Camphor, Re=Bamboo, Mi=Jade, Fa=Sakura, Sol=Taiyaki, La=Sandstone, Ti=Neon Brass)!
        const fishCfg = fishSkins[idx] || fishSkins[0] || { id: 'camphor', colors: { accent: 0xe6ad6d } };
        const fishScale = 0.66 - idx * 0.022;
        const fishRig = createMokugyoRig(fishCfg, { scale: fishScale });
        fishRig.root.position.set(0, 0, 0.58);
        fishRig.root.rotation.y = -0.16;
        fishRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
        });
        slotGroup.add(fishRig.root);

        // Glowing note stage ring under each wooden fish
        const ringMat = new THREE.MeshBasicMaterial({
          color: bandColors[idx],
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const padRing = new THREE.Mesh(new THREE.RingGeometry(0.30, 0.39, 28), ringMat);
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
          slotGroup,
          catRig,
          fishRig,
          fishScale,
          padRing,
          ringMat,
          baseColor: bandColors[idx],
          bonkAnim: 1,
          fishSquash: 0,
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

  triggerBandBonk(noteIndex, { colorHex = null, withSakura = false } = {}) {
    const member = this.bandMembers[noteIndex];
    if (!member) return;
    member.bonkAnim = 0;
    member.fishSquash = 1.0;
    member.knockTimer = 0.42;
    member.glowPulse = 1.0;
    member.catRig.bodyPivot.scale.set(1.10, 0.90, 1.10);

    const worldPos = new THREE.Vector3();
    member.fishRig.root.getWorldPosition(worldPos);
    worldPos.y += 0.48;
    const fxColor = colorHex ?? member.baseColor;
    this.shrine.triggerRipple(fxColor, worldPos);
    this.shrine.spawnTapBurst(worldPos, { isStarry: noteIndex === 2 || noteIndex === 6, withPetals: withSakura });
  }

  getBandCatScreenPosition(noteIndex) {
    const member = this.bandMembers[noteIndex];
    if (!member) return this.getMokugyoScreenPosition();
    const pos = new THREE.Vector3();
    member.fishRig.root.getWorldPosition(pos);
    pos.y += 0.72;
    pos.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (pos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-pos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  hitTestBandMember(clientX, clientY) {
    if (this.mode !== 'band' || !this.bandBuilt) return -1;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObject(this.bandGroup, true);
    for (const h of hits) {
      let obj = h.object;
      while (obj) {
        if (typeof obj.userData?.bandNoteIndex === 'number') {
          return obj.userData.bandNoteIndex;
        }
        obj = obj.parent;
      }
    }
    return -1;
  }

  setAtmosphere(atmo) {
    this.hemiLight.color.setHex(atmo.ambientColor);
    this.hemiLight.intensity = atmo.ambientIntensity;
    this.keyLight.color.setHex(atmo.keyColor);
    this.keyLight.intensity = atmo.keyIntensity;
    this.rimLight.color.setHex(atmo.rimColor);
    this.rimLight.intensity = atmo.rimIntensity;

    this.shrine.lanternMat.emissiveIntensity = atmo.lanternGlow;
    this.shrine.lanternLights.forEach((l) => (l.intensity = atmo.lanternGlow * 1.45));
    this.shrine.paperMat.emissiveIntensity = atmo.isDark ? 0.35 : 0.14;
    this.shrine.rainGroup.visible = !!atmo.rain;
    this.shrine.fireflyGroup.visible = !!atmo.fireflies;
    this.scene.environmentIntensity = atmo.isDark ? 0.34 : 0.58;

    // Soft atmospheric perspective fog on outside worlds blends distant mountains & horizon seamlessly into the sky
    if (!this.isHomeScene && atmo.bgBottom) {
      this.scene.fog = new THREE.Fog(new THREE.Color(atmo.bgBottom), 28, 76);
    } else {
      this.scene.fog = null;
    }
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
    this.waveLeftPaw = isDouble || this.bonkCount % 4 === 0;
    this.ahogeSpring = 1.0;
    this.fishSquash = 1.0;

    if (this.catRig) {
      // Soft squishy clay bonk compression
      this.catRig.bodyPivot.scale.set(1.08, 0.92, 1.08);
    }

    // Trigger each cat's unique signature knocking facial expression!
    this.knockExprTimer = Math.max(this.knockExprTimer, isDouble ? 0.72 : 0.42);

    const isStarry = this.currentCatConfig?.id === 'kuro' || this.currentCatConfig?.id === 'maneki';
    const burstOrigin = new THREE.Vector3(0.0, 0.65, 0.94);
    this.shrine.triggerRipple(isStarry ? 0xffe680 : 0xffd275);
    this.shrine.spawnTapBurst(burstOrigin, { isStarry, withPetals: withSakura });
    onImpact?.();
  }

  triggerBonk(opts = {}) {
    this.idleTimer = 0;
    // If sleeping or stick is set aside, first play the wake-up stick-catching animation, then bonk!
    if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.startWakeCatch(opts);
      return 'waking';
    }
    if (this.stickState === 'catching') {
      this.pendingBonkOpts = opts;
      return 'catching';
    }
    this.performBonkMotion(opts);
    return 'bonked';
  }

  triggerPetEffect() {
    this.idleTimer = 0;
    if (this.isSleeping || this.stickState === 'aside' || this.stickState === 'puttingDown') {
      this.startWakeCatch(null);
    }
    this.happyTimer = 1.45;
    this.petExprTimer = 1.45;
    this.petSquish = 1.0;
    this.ahogeSpring = 0.85;
    this.shrine.spawnPetHearts(new THREE.Vector3(0, 1.75, -0.2));
  }

  getMokugyoScreenPosition() {
    const pos = new THREE.Vector3(0, 0.95, 0.94);
    pos.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (pos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-pos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  }

  hitTestCat(clientX, clientY) {
    if (!this.catRig) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    return this.raycaster.intersectObject(this.catRig.root, true).length > 0;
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
      this.startedOnCat = this.mode === 'solo' && this.hitTestCat(e.clientX, e.clientY);
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      const stepDist = Math.hypot(dx, dy);
      this.dragDist += stepDist;

      if (this.startedOnCat && this.hitTestCat(e.clientX, e.clientY)) {
        this.petRubDist += stepDist;
        if (this.petRubDist > 52 && this.petCooldown <= 0) {
          this.petRubDist = 0;
          this.petCooldown = 0.75;
          this.onPet?.(e.clientX, e.clientY);
        }
        return;
      }

      this.targetYaw = THREE.MathUtils.clamp(this.targetYaw - dx * 0.0065, -0.78, 0.78);
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.004, -0.22, 0.36);
    });

    const endPointer = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const elapsedMs = performance.now() - this.pointerStart.time;
      if (this.dragDist < 16 && elapsedMs < 480) {
        if (this.mode === 'band') {
          const hitIdx = this.hitTestBandMember(e.clientX, e.clientY);
          if (hitIdx >= 0) {
            this.onBandTap?.(hitIdx, e.clientX, e.clientY);
          }
        } else {
          this.onTap?.(e.clientX, e.clientY);
        }
      }
      this.targetYaw = 0;
      this.targetPitch = 0;
    };

    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
  }

  handleResize() {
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
      // Spacious Real Room framing: shows the whole cozy room (sunlit window, side walls, shelves, rug, cat & ALL 15 decorations!)
      const aspect = Math.max(w / h, 0.45);
      this.camera.fov = isPortrait ? 42 : 39;
      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const distW = (10.4 / 2) / Math.tan(hFov / 2);
      const distH = (5.4 / 2) / Math.tan(vFov / 2);
      this.baseDist = THREE.MathUtils.clamp(Math.max(distW * 1.02, distH * 1.02, 10.2), 9.6, 17.8);
      this.baseHeight = isPortrait ? this.baseDist * 0.46 : 4.25;
      this.targetLookY = isPortrait ? 1.05 : 1.25;
    } else {
      // Dramatic elevated scenic perch framing: shows BOTH the monument/cliff dropping beneath the cat AND the panoramic landmarks behind!
      const aspect = Math.max(w / h, 0.45);
      this.camera.fov = isPortrait ? 45 : 43;
      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
      const distW = (14.2 / 2) / Math.tan(hFov / 2);
      const distH = (7.2 / 2) / Math.tan(vFov / 2);
      this.baseDist = THREE.MathUtils.clamp(Math.max(distW * 1.04, distH * 1.04, 12.5), 12.2, 21.5);
      this.baseHeight = isPortrait ? this.baseDist * 0.42 : Math.max(4.65, this.baseDist * 0.37);
      this.targetLookY = isPortrait ? 0.92 : 1.08;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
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

    const spring = this.isDragging ? 14 : 4.5;
    this.orbitYaw = THREE.MathUtils.lerp(this.orbitYaw, this.targetYaw, Math.min(1, dt * spring));
    this.orbitPitch = THREE.MathUtils.lerp(this.orbitPitch, this.targetPitch, Math.min(1, dt * spring));

    this.camDistCurrent = THREE.MathUtils.lerp(this.camDistCurrent, this.baseDist, Math.min(1, dt * 6));
    this.camHeightCurrent = THREE.MathUtils.lerp(this.camHeightCurrent, this.baseHeight, Math.min(1, dt * 6));
    this.camLookYCurrent = THREE.MathUtils.lerp(this.camLookYCurrent, this.targetLookY ?? 0.78, Math.min(1, dt * 6));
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

    if (this.mode === 'solo' && this.catRig) {
      const {
        bodyPivot,
        headPivot,
        rightPawPivot,
        leftPawPivot,
        malletGroup,
        malletHoldAnchor,
        malletAsideAnchor,
        tailPivot,
        tailMidPivot,
        tailTipPivot,
        footPivots,
        openEyesGroup,
        happyEyesGroup,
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

      const breath = Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5)) * 0.026;
      const petFlat = Math.sin(this.petSquish * Math.PI) * 0.11;
      bodyPivot.scale.x = THREE.MathUtils.lerp(bodyPivot.scale.x, 1 + breath * 0.65 + petFlat, dt * 9);
      bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, 1 - breath * 0.75 - petFlat, dt * 9);
      bodyPivot.scale.z = THREE.MathUtils.lerp(bodyPivot.scale.z, 1 + breath * 0.65 + petFlat, dt * 9);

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
        // Sleeping peacefully: stick rests aside on the cushion while both round paws rest cozy on lap!
        this.stickRestBlend = 1;
        const sleepBreath = Math.sin(this.elapsed * 1.5) * 0.03;
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(rightPawPivot.rotation.x, 0.52 + sleepBreath, dt * 5);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, -0.22, dt * 5);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0.12, dt * 5);

        leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, 0.06 + sleepBreath, dt * 5);
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0.14, dt * 5);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, -0.06, dt * 5);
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
            this.performBonkMotion(queued);
          }
        }
      } else if (this.bonkAnim < 1) {
        this.stickRestBlend = 0;
        this.bonkAnim = Math.min(1, this.bonkAnim + dt * 5.8);
        const strike = Math.sin(this.bonkAnim * Math.PI);
        const catId = this.currentCatConfig?.id || 'mikan';

        // Per-cat body-bend, torso-twist & left-paw motion variations matching Cat Studio!
        let targetPitch = 0.08 * strike;
        let targetYaw = 0.06 * strike;
        let targetRoll = 0.02 * strike;
        let leftLift = this.waveLeftPaw ? 0.56 : 0.16;
        let nodMul = 1.0;

        if (catId === 'mikan') {
          targetPitch = 0.20 * strike; // earnest deep monk forward bow
          nodMul = 1.3;
        } else if (catId === 'mochi') {
          targetPitch = 0.07 * strike;
          targetRoll = 0.12 * strike; // lively side-sway + cheerful left-paw bounce
          leftLift = 0.56;
        } else if (catId === 'kuro') {
          targetPitch = 0.03 * strike;
          targetYaw = 0.18 * strike; // cool upright torso twist!
          leftLift = 0.05;
          nodMul = 0.55;
        } else if (catId === 'yuki') {
          targetPitch = 0.18 * strike; // graceful meditative Ragdoll bow
          targetYaw = 0.02 * strike;
          nodMul = 1.2;
        } else if (catId === 'maneki') {
          targetPitch = 0.09 * strike;
          targetRoll = 0.08 * strike;
          leftLift = 0.68; // festive lucky left-paw mini-beckon!
        }

        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, targetPitch, dt * 16);
        bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, targetYaw, dt * 16);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, targetRoll, dt * 16);

        // Calibrated strike depth compensating slightly for forward bow so mallet kisses crown cleanly!
        const bowComp = Math.max(0, targetPitch - 0.08) * 0.55;
        rightPawPivot.rotation.x = -0.14 + strike * (0.32 - bowComp);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, 0, dt * 16);
        rightPawPivot.rotation.z = -strike * 0.08;
        leftPawPivot.rotation.x = -strike * leftLift;
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 16);
        leftPawPivot.rotation.z = leftLift > 0.4 ? -strike * 0.22 : 0;
        bonkNod = strike * 0.16 * nodMul;
      } else {
        // Awake idle: settle body bend smoothly & hold mallet poised cleanly ABOVE the wooden fish
        this.stickRestBlend = 0;
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0, dt * 8);
        bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, 0, dt * 8);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0, dt * 8);
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(
          rightPawPivot.rotation.x,
          -0.14 + Math.sin(this.elapsed * 2.5) * 0.04,
          dt * 8
        );
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, 0, dt * 8);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0, dt * 8);
        const leftPetWiggle = this.petExprTimer > 0 && !this.isSleeping ? Math.sin(this.elapsed * 9.5) * 0.14 : 0;
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, leftPetWiggle, dt * 10);
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 8);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 8);
      }

      // Sync malletGroup transform seamlessly between paw hold anchor and cushion aside anchor!
      this.catRig.root.updateMatrixWorld(true);
      malletHoldAnchor.getWorldPosition(this._holdWorldPos);
      malletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);

      this._rootInvMat.copy(this.catRig.root.matrixWorld).invert();
      this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
      this.catRig.root.getWorldQuaternion(this._rootWorldQuatInv).invert();
      this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);

      malletGroup.position.lerpVectors(this._holdLocalPos, malletAsideAnchor.position, this.stickRestBlend);
      malletGroup.position.y += catchHopY;
      malletGroup.quaternion.slerpQuaternions(
        this._holdLocalQuat,
        malletAsideAnchor.quaternion,
        this.stickRestBlend
      );

      // Curious silly head tilt sway (leans gently forward when snoozing, nuzzles happily when petted!)
      const isPetting = this.petExprTimer > 0 && !this.isSleeping;
      const petRub = isPetting ? Math.sin(this.elapsed * 3.8) : 0;
      const curiousTilt = this.isSleeping
        ? Math.sin(this.elapsed * 1.3) * 0.13
        : isPetting
          ? petRub * 0.16
          : Math.sin(this.elapsed * 1.6) * 0.085;
      headPivot.rotation.z = THREE.MathUtils.lerp(headPivot.rotation.z, curiousTilt, dt * 10);
      headPivot.rotation.y = THREE.MathUtils.lerp(headPivot.rotation.y, isPetting ? petRub * 0.15 : 0, dt * 10);
      headPivot.rotation.x = THREE.MathUtils.lerp(
        headPivot.rotation.x,
        (this.isSleeping ? 0.18 : isPetting ? -0.04 + Math.abs(petRub) * 0.07 : 0.04) +
          bonkNod +
          (this.happyTimer > 0 ? Math.sin(this.elapsed * 10) * 0.035 : 0),
        dt * 12
      );

      // Smoothly tuck tongue inside mouth when awake, stretch out adorably when asleep!
      const targetTongue = this.isSleeping ? 1 : 0;
      this.tongueOut = THREE.MathUtils.lerp(this.tongueOut, targetTongue, Math.min(1, dt * (this.isSleeping ? 4.5 : 14)));
      blepTongue.visible = this.tongueOut > 0.04;
      if (blepTongue.visible) {
        const breatheWiggle = Math.sin(this.elapsed * 2.4) * 0.08 * this.tongueOut;
        blepTongue.position.y = THREE.MathUtils.lerp(-0.155, -0.238, this.tongueOut);
        blepTongue.position.z = THREE.MathUtils.lerp(0.49, 0.585, this.tongueOut);
        blepTongue.scale.set(
          0.88,
          THREE.MathUtils.lerp(0.42, 1.38, this.tongueOut) + breatheWiggle,
          0.48
        );
        blepTongue.rotation.z = Math.sin(this.elapsed * 2.0) * 0.08 * this.tongueOut;
      }

      // Boingy little cowlick hair tuft (呆毛)!
      if (ahogePivot.visible) {
        const boing = Math.sin(this.ahogeSpring * Math.PI * 3) * this.ahogeSpring * 0.42;
        ahogePivot.rotation.z = Math.sin(this.elapsed * 3.1) * 0.09 + boing;
        ahogePivot.rotation.x = bonkNod * 0.6;
      }

      // Happy kicking hind toe-bean feet when petted!
      if (footPivots) {
        footPivots.forEach((f, idx) => {
          const kick =
            this.petSquish > 0.04
              ? Math.sin(this.elapsed * 16 + idx * Math.PI) * 0.24
              : Math.sin(this.elapsed * 2.1 + idx * Math.PI) * 0.03;
          f.rotation.x = kick;
        });
      }

      tailPivot.rotation.y = Math.sin(this.elapsed * 2.8) * 0.24;
      tailPivot.rotation.z = Math.cos(this.elapsed * 2.1) * 0.06;
      if (tailMidPivot) {
        tailMidPivot.rotation.y = Math.sin(this.elapsed * 2.8 - 0.65) * 0.30;
      }
      if (tailTipPivot) {
        tailTipPivot.rotation.y = Math.sin(this.elapsed * 2.8 - 1.3) * 0.36;
      }

      // Playful ear bounce preserving each cat's unique sculpted ear tilt (softly relaxes flat during petting!)
      earPivots.forEach((ear, i) => {
        const baseZ = ear.userData.baseTiltZ ?? (i === 0 ? 0.36 : -0.36);
        const asym = i === 0 ? 0.34 : -0.26;
        const twitch = Math.sin(this.elapsed * 1.1 + i * 3.2) > 0.965 ? (i === 0 ? 0.16 : -0.16) : 0;
        const sleepDroop = this.isSleeping ? (i === 0 ? 0.16 : -0.16) : 0;
        const petDroop = isPetting ? (i === 0 ? 0.22 : -0.22) + petRub * 0.04 : 0;
        ear.rotation.z = THREE.MathUtils.lerp(ear.rotation.z, baseZ + bonkNod * asym + twitch + sleepDroop + petDroop, dt * 14);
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

      // Soft translucent snooze bubble after 8s idle
      snoozeBubble.visible = this.isSleeping;
      if (this.isSleeping) {
        snoozeBubble.scale.setScalar(0.75 + Math.sin(this.elapsed * 1.6) * 0.32);
      }

      if (this.isSleeping) {
        openEyesGroup.visible = false;
        happyEyesGroup.visible = false;
        sleepEyesGroup.visible = true;
        if (knockExprGroup) knockExprGroup.visible = false;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.56;
      } else if (this.knockExprTimer > 0 && knockExprGroup) {
        this.knockExprTimer -= dt;
        openEyesGroup.visible = !!knockUsesOpenEyes;
        happyEyesGroup.visible = false;
        sleepEyesGroup.visible = false;
        knockExprGroup.visible = true;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.84;
      } else if (this.petExprTimer > 0 && petExprGroup) {
        this.petExprTimer -= dt;
        if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - dt);
        openEyesGroup.visible = !!petUsesOpenEyes;
        happyEyesGroup.visible = false;
        sleepEyesGroup.visible = false;
        if (knockExprGroup) knockExprGroup.visible = false;
        petExprGroup.visible = true;
        if (blushMat) blushMat.opacity = 0.86;
      } else if (this.happyTimer > 0) {
        this.happyTimer -= dt;
        openEyesGroup.visible = false;
        happyEyesGroup.visible = true;
        sleepEyesGroup.visible = false;
        if (knockExprGroup) knockExprGroup.visible = false;
        if (petExprGroup) petExprGroup.visible = false;
        if (blushMat) blushMat.opacity = 0.82;
      } else {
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

    if (this.mode === 'solo' && this.mokugyoRig) {
      if (this.fishSquash > 0.001) {
        this.fishSquash = Math.max(0, this.fishSquash - dt * 5.2);
        const s = Math.sin(this.fishSquash * Math.PI);
        this.mokugyoRig.fishPivot.scale.set(1 + s * 0.16, 1 - s * 0.22, 1 + s * 0.16);
        this.mokugyoRig.bodyMat.emissiveIntensity = s * 0.38;
      } else {
        this.mokugyoRig.fishPivot.scale.set(1, 1, 1);
        this.mokugyoRig.bodyMat.emissiveIntensity = 0;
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
        tailPivot,
        tailMidPivot,
        tailTipPivot,
        openEyesGroup,
        happyEyesGroup,
        sleepEyesGroup,
        knockExprGroup,
        knockUsesOpenEyes,
        petExprGroup,
        hatAnchor,
        snoozeBubble,
      } = catRig;

      if (snoozeBubble) snoozeBubble.visible = false;
      if (sleepEyesGroup) sleepEyesGroup.visible = false;
      if (petExprGroup) petExprGroup.visible = false;

      const phase = noteIndex * 0.55;
      const breath = Math.sin(this.elapsed * 2.5 + phase) * 0.022;
      bodyPivot.scale.x = THREE.MathUtils.lerp(bodyPivot.scale.x, 1 + breath * 0.6, dt * 10);
      bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, 1 - breath * 0.7, dt * 10);
      bodyPivot.scale.z = THREE.MathUtils.lerp(bodyPivot.scale.z, 1 + breath * 0.6, dt * 10);

      let bonkNod = 0;
      if (m.bonkAnim < 1) {
        m.bonkAnim = Math.min(1, m.bonkAnim + dt * 6.5);
        const strike = Math.sin(m.bonkAnim * Math.PI);
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0.16 * strike, dt * 18);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, (noteIndex % 2 === 0 ? 1 : -1) * 0.08 * strike, dt * 16);
        rightPawPivot.rotation.x = -0.14 + strike * 0.34;
        rightPawPivot.rotation.z = -strike * 0.08;
        leftPawPivot.rotation.x = -strike * 0.42;
        bonkNod = strike * 0.18;
      } else {
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0, dt * 8);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(
          bodyPivot.rotation.z,
          Math.sin(this.elapsed * grooveSpeed + phase) * grooveAmp * 0.5,
          dt * 8
        );
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(
          rightPawPivot.rotation.x,
          -0.14 + Math.sin(this.elapsed * grooveSpeed + phase) * 0.04,
          dt * 9
        );
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0, dt * 9);
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, 0, dt * 9);
      }

      // Keep mallet held smoothly in right paw
      catRig.root.updateMatrixWorld(true);
      malletHoldAnchor.getWorldPosition(this._holdWorldPos);
      malletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
      this._rootInvMat.copy(catRig.root.matrixWorld).invert();
      this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
      catRig.root.getWorldQuaternion(this._rootWorldQuatInv).invert();
      this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
      malletGroup.position.copy(this._holdLocalPos);
      malletGroup.quaternion.copy(this._holdLocalQuat);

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

      // Fish squash & pad ring pulse
      if (m.fishSquash > 0.001) {
        m.fishSquash = Math.max(0, m.fishSquash - dt * 5.6);
        const s = Math.sin(m.fishSquash * Math.PI);
        fishRig.fishPivot.scale.set(1 + s * 0.18, 1 - s * 0.24, 1 + s * 0.18);
        fishRig.bodyMat.emissiveIntensity = s * 0.48;
      } else {
        fishRig.fishPivot.scale.set(1, 1, 1);
        fishRig.bodyMat.emissiveIntensity = 0;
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
