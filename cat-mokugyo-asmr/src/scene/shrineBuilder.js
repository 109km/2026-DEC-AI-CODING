import * as THREE from 'three';
import {
  buildIncenseBurnerDecor,
  buildWarmLanternDecor,
  buildMatchaDangoDecor,
  buildSakuraBonsaiDecor,
  buildMiniKoiBasinDecor,
  getChochinPaperTexture,
} from './shrineDecorBuilders.js';
import {
  buildChinaTeaDecor,
  buildEgyptObeliskDecor,
  buildUsaJukeboxDecor,
  buildMexicoCactusDecor,
  buildEuropePatisserieDecor,
} from './worldDecorBuilders.js';
import {
  getSceneFloorTexture,
  buildHomeRoom,
  buildCnLanternArchDecor,
  buildOasisFountainDecor,
  buildMarigoldAltarDecor,
  buildCampfireDecor,
  buildRoyalHarpDecor,
} from './sceneThemes.js';
import { buildWorldScene } from './worlds/index.js';

function createTatamiTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dfd0a5';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(176, 152, 98, 0.32)' : 'rgba(255, 248, 224, 0.28)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 18) {
    ctx.fillStyle = 'rgba(150, 128, 82, 0.08)';
    ctx.fillRect(x, 0, 2, 512);
  }

  ctx.fillStyle = '#5c7c58';
  ctx.fillRect(0, 248, 512, 16);
  ctx.fillStyle = '#d9be76';
  for (let x = 8; x < 512; x += 24) {
    ctx.fillRect(x, 253, 8, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.04,
    ...opts,
  });
}

function createChochinPaperTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#ffe6b0');
  g.addColorStop(0.5, '#fff3d4');
  g.addColorStop(1.0, '#ffd894');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(208, 62, 46, 0.85)';
  ctx.fillRect(0, 46, 256, 14);
  ctx.fillRect(0, 196, 256, 14);
  ctx.fillStyle = 'rgba(138, 86, 42, 0.24)';
  for (let y = 16; y < 256; y += 22) ctx.fillRect(0, y, 256, 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGraniteTexture() {
  const gc = document.createElement('canvas');
  gc.width = 256;
  gc.height = 256;
  const gctx = gc.getContext('2d');
  gctx.fillStyle = '#8f9699';
  gctx.fillRect(0, 0, 256, 256);
  let s = 88;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 1600; i++) {
    const v = rand() > 0.5 ? 110 + Math.floor(rand() * 25) : 160 + Math.floor(rand() * 25);
    gctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    gctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(gc);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createShrineDiorama() {
  const root = new THREE.Group();

  const woodMat = makeMat(0x9a633c, { roughness: 0.62 });
  const darkWoodMat = makeMat(0x6e4427, { roughness: 0.68 });
  const goldMat = makeMat(0xf0c75e, { roughness: 0.34, metalness: 0.62 });
  const tatamiMat = new THREE.MeshStandardMaterial({
    map: createTatamiTexture(),
    roughness: 0.88,
  });

  const deckGroup = new THREE.Group();
  root.add(deckGroup);

  const deckBase = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.15, 0.34, 48), woodMat);
  deckBase.position.y = -0.17;
  deckBase.receiveShadow = true;
  deckBase.castShadow = true;
  deckGroup.add(deckBase);

  const lowerRim = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.85, 0.16, 48), darkWoodMat);
  lowerRim.position.y = -0.4;
  deckGroup.add(lowerRim);

  const tatamiTop = new THREE.Mesh(new THREE.CylinderGeometry(2.24, 2.26, 0.06, 48), tatamiMat);
  tatamiTop.position.y = 0.02;
  tatamiTop.receiveShadow = true;
  deckGroup.add(tatamiTop);

  const rimMat = makeMat(0x9a633c, { roughness: 0.62 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.28, 0.085, 14, 56), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.04;
  rim.receiveShadow = true;
  rim.castShadow = true;
  deckGroup.add(rim);

  // Cultural Scene Backdrop placeholder (kept for paperMat compatibility; full 3D world landmarks live in surroundContainer!)
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e6,
    emissive: 0xffd7a1,
    emissiveIntensity: 0.18,
    roughness: 0.9,
  });
  const backdropContainer = new THREE.Group();
  backdropContainer.visible = false;
  root.add(backdropContainer);

  // Full-view Real-World 3D Architectural & Landscape Environment container (replaces floating plates across all 12 travel scenes!)
  const surroundContainer = new THREE.Group();
  root.add(surroundContainer);
  const surroundCache = new Map();
  let currentSurroundStyle = 'jp_shrine';
  let activeSurround = null;

  function setSurroundStyle(style) {
    currentSurroundStyle = style || 'jp_shrine';
    for (const [k, entry] of surroundCache.entries()) {
      entry.root.visible = k === currentSurroundStyle;
    }
    if (!surroundCache.has(currentSurroundStyle)) {
      const built = buildWorldScene(currentSurroundStyle);
      surroundCache.set(currentSurroundStyle, built);
      surroundContainer.add(built.root);
    }
    activeSurround = surroundCache.get(currentSurroundStyle);
  }

  // Spacious Real 3D Cozy Cat Room (shown ONLY at Home, replacing the small floating island!)
  const homeRoom = buildHomeRoom();
  homeRoom.root.visible = true;
  root.add(homeRoom.root);

  // ==================== 15 HOME DECORATIONS (ZERO-OCCLUSION SYMMETRIC CURATED GALLERY LAYOUT!) ====================
  // Every prop sits in its own dedicated camera sightline lane from Solo & Band angles — zero overlap, zero wall clip!

  // 1. Bronze Temple Koro Incense Burner (inner-left rug edge — Lane -2)
  const incenseDecor = buildIncenseBurnerDecor(1.04);
  const incenseGroup = incenseDecor.root;
  incenseGroup.position.set(-2.02, 0.02, 0.55);
  incenseGroup.rotation.y = 0.28;
  root.add(incenseGroup);

  // 2. Kyoto Warm Lanterns (flanking the big sunlit back window — Lanes ±1)
  const lanternsGroup = new THREE.Group();
  const lanternUpdaters = [];
  const lanternLights = [];
  const lanternMat = new THREE.MeshStandardMaterial({
    map: getChochinPaperTexture(),
    emissive: new THREE.Color(0xff9c38),
    emissiveIntensity: 0.76,
    roughness: 0.72,
  });

  [-2.05, 2.05].forEach((x, idx) => {
    const lantern = buildWarmLanternDecor({
      scale: 0.9,
      sharedLanternMat: lanternMat,
      withPointLight: true,
    });
    lantern.root.position.set(x, 0.02, -2.55);
    lantern.root.rotation.y = idx === 0 ? 0.24 : -0.24;
    lanternsGroup.add(lantern.root);
    lanternUpdaters.push((t) => lantern.update(t + idx * 1.1));
    if (lantern.pointLight) lanternLights.push(lantern.pointLight);
  });
  root.add(lanternsGroup);

  // 3. Kyoto Matcha & Hanami Dango Tray (inner-right rug edge — Lane +2)
  const teaDecor = buildMatchaDangoDecor(0.96);
  const teaGroup = teaDecor.root;
  teaGroup.position.set(2.02, 0.02, 0.55);
  teaGroup.rotation.y = -0.35;
  root.add(teaGroup);

  // 4. Kyoto Sakura Bonsai (back-left tall corner showcase — Lane -6)
  const sakuraDecor = buildSakuraBonsaiDecor(1.06);
  const sakuraGroup = sakuraDecor.root;
  sakuraGroup.position.set(-4.68, 0.02, -2.38);
  sakuraGroup.rotation.y = 0.36;
  root.add(sakuraGroup);

  // 5. Kyoto Zen Mini Koi Basin (mid-right outer garden nook — clear of campfire rug!)
  const pondDecor = buildMiniKoiBasinDecor(0.95);
  const pondGroup = pondDecor.root;
  pondGroup.position.set(4.56, 0.02, -0.04);
  pondGroup.rotation.y = -0.34;
  root.add(pondGroup);

  // 6-10. World Culture Decor Props (curated symmetric sightlines!)
  const chinaTeaDecor = buildChinaTeaDecor(0.96);
  const chinaTeaGroup = chinaTeaDecor.root;
  chinaTeaGroup.position.set(-2.52, 0.02, 1.92);
  chinaTeaGroup.rotation.y = 0.32;
  root.add(chinaTeaGroup);

  const egyptObeliskDecor = buildEgyptObeliskDecor(1.06);
  const egyptObeliskGroup = egyptObeliskDecor.root;
  egyptObeliskGroup.position.set(-3.26, 0.02, -2.55);
  egyptObeliskGroup.rotation.y = 0.22;
  root.add(egyptObeliskGroup);

  const usaJukeboxDecor = buildUsaJukeboxDecor(1.08);
  const usaJukeboxGroup = usaJukeboxDecor.root;
  usaJukeboxGroup.position.set(3.26, 0.02, -2.52);
  usaJukeboxGroup.rotation.y = -0.24;
  root.add(usaJukeboxGroup);

  const mexicoCactusDecor = buildMexicoCactusDecor(0.96);
  const mexicoCactusGroup = mexicoCactusDecor.root;
  mexicoCactusGroup.position.set(-4.52, 0.02, -0.06);
  mexicoCactusGroup.rotation.y = 0.42;
  root.add(mexicoCactusGroup);

  const europePatisserieDecor = buildEuropePatisserieDecor(0.96);
  const europePatisserieGroup = europePatisserieDecor.root;
  europePatisserieGroup.position.set(2.52, 0.02, 1.92);
  europePatisserieGroup.rotation.y = -0.32;
  root.add(europePatisserieGroup);

  // 11-15. Deluxe Cultural Scene Decor Props (each with crisp floor separation & zero occlusion!)
  const cnLanternArchDecor = buildCnLanternArchDecor(1.06);
  const cnLanternArchGroup = cnLanternArchDecor.root;
  cnLanternArchGroup.position.set(4.65, 0.02, -2.38);
  cnLanternArchGroup.rotation.y = -0.4;
  root.add(cnLanternArchGroup);

  const oasisFountainDecor = buildOasisFountainDecor(0.96);
  const oasisFountainGroup = oasisFountainDecor.root;
  oasisFountainGroup.position.set(3.42, 0.02, -0.58);
  oasisFountainGroup.rotation.y = -0.25;
  root.add(oasisFountainGroup);

  const marigoldAltarDecor = buildMarigoldAltarDecor(0.94);
  const marigoldAltarGroup = marigoldAltarDecor.root;
  marigoldAltarGroup.position.set(-3.98, 0.02, 2.04);
  marigoldAltarGroup.rotation.y = 0.34;
  root.add(marigoldAltarGroup);

  const campfireDecor = buildCampfireDecor(0.94);
  const campfireGroup = campfireDecor.root;
  campfireGroup.position.set(3.98, 0.02, 2.04);
  campfireGroup.rotation.y = -0.32;
  root.add(campfireGroup);

  const royalHarpDecor = buildRoyalHarpDecor(1.0);
  const royalHarpGroup = royalHarpDecor.root;
  royalHarpGroup.position.set(-3.42, 0.02, -0.58);
  royalHarpGroup.rotation.y = 0.48;
  root.add(royalHarpGroup);

  // ==================== TAP FX, RIPPLE, RAIN & FIREFLIES ====================
  const rippleRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.44, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffe27a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  rippleRing.rotation.x = -Math.PI / 2;
  rippleRing.position.set(0, 0.58, 0.94);
  root.add(rippleRing);

  const fxGroup = new THREE.Group();
  root.add(fxGroup);

  const sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
  const petalGeo = new THREE.SphereGeometry(0.05, 8, 6);
  petalGeo.scale(1.3, 0.22, 0.85);
  const activeParticles = [];

  function spawnTapBurst(origin, { isStarry = false, withPetals = false } = {}) {
    const count = isStarry ? 9 : 6;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: isStarry ? (i % 2 === 0 ? 0xffe680 : 0x99d6ff) : i % 2 === 0 ? 0xffe07d : 0xffb36b,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      mesh.position.copy(origin);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 0.75 + Math.random() * 0.7;
      fxGroup.add(mesh);
      activeParticles.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: 1.3 + Math.random() * 0.9,
        vz: Math.sin(angle) * speed,
        rotSpeed: 4 + Math.random() * 4,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.25,
        gravity: 2.2,
      });
    }

    if (withPetals) {
      for (let i = 0; i < 4; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 ? 0xffb7cc : 0xffdce6,
          transparent: true,
          opacity: 0.9,
        });
        const mesh = new THREE.Mesh(petalGeo, mat);
        mesh.position.set(
          sakuraGroup.position.x + (Math.random() - 0.5) * 0.8,
          sakuraGroup.position.y + 1.45 + Math.random() * 0.35,
          sakuraGroup.position.z + (Math.random() - 0.5) * 0.5
        );
        fxGroup.add(mesh);
        activeParticles.push({
          mesh,
          vx: 0.38 + Math.random() * 0.35,
          vy: -0.25 - Math.random() * 0.2,
          vz: 0.15 + (Math.random() - 0.5) * 0.35,
          rotSpeed: 2.5 + Math.random() * 2,
          life: 0,
          maxLife: 2.0 + Math.random() * 0.7,
          gravity: 0.08,
          flutter: true,
        });
      }
    }
  }

  function spawnPetHearts(origin) {
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xff7da0, transparent: true, opacity: 0.95 })
      );
      mesh.scale.set(1.1, 1.0, 0.7);
      mesh.position.set(origin.x + (Math.random() - 0.5) * 0.7, origin.y + Math.random() * 0.3, origin.z + 0.25);
      fxGroup.add(mesh);
      activeParticles.push({
        mesh,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.85 + Math.random() * 0.45,
        vz: 0.1,
        rotSpeed: 1.5,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.3,
        gravity: -0.1,
      });
    }
  }

  const rainGroup = new THREE.Group();
  const rainDrops = [];
  const dropGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.38, 4);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xc2d9ff, transparent: true, opacity: 0.34 });
  for (let i = 0; i < 55; i++) {
    const drop = new THREE.Mesh(dropGeo, dropMat);
    drop.position.set((Math.random() - 0.5) * 6.5, Math.random() * 5.2, (Math.random() - 0.5) * 5.2);
    drop.rotation.z = 0.08;
    rainGroup.add(drop);
    rainDrops.push(drop);
  }
  rainGroup.visible = false;
  root.add(rainGroup);

  const fireflyGroup = new THREE.Group();
  const fireflies = [];
  const ffGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const ffMat = new THREE.MeshBasicMaterial({ color: 0xfff099, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 16; i++) {
    const ff = new THREE.Mesh(ffGeo, ffMat);
    ff.userData = {
      angle: Math.random() * Math.PI * 2,
      radius: 1.4 + Math.random() * 1.4,
      baseY: 0.5 + Math.random() * 1.9,
      speed: 0.25 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    };
    fireflyGroup.add(ff);
    fireflies.push(ff);
  }
  fireflyGroup.visible = false;
  root.add(fireflyGroup);

  const decorMap = {
    incense: incenseGroup,
    lanterns: lanternsGroup,
    tea: teaGroup,
    sakura: sakuraGroup,
    pond: pondGroup,
    china_tea: chinaTeaGroup,
    cn_lantern_arch: cnLanternArchGroup,
    egypt_obelisk: egyptObeliskGroup,
    oasis_fountain: oasisFountainGroup,
    usa_jukebox: usaJukeboxGroup,
    campfire: campfireGroup,
    mexico_cactus: mexicoCactusGroup,
    marigold_altar: marigoldAltarGroup,
    europe_patisserie: europePatisserieGroup,
    royal_harp: royalHarpGroup,
  };

  let rippleProgress = 1;
  let lastPlacedIds = ['incense'];
  let isBandLayout = false;
  let isHomeScene = true;

  // Clean outer-corner gallery framing the 7-Cat Band concert with generous breathing room around every cat!
  const BAND_SAFE_HOME_DECOR = new Set([
    'sakura',
    'cn_lantern_arch',
    'mexico_cactus',
    'pond',
  ]);

  function applyDecorVisibility() {
    for (const [id, grp] of Object.entries(decorMap)) {
      // Decorations are ONLY displayed at Home!
      // Inside the big real Home room, perimeter decor even frames the 7-Cat Band concert cleanly!
      if (!isHomeScene) {
        grp.visible = false;
      } else if (isBandLayout) {
        grp.visible = BAND_SAFE_HOME_DECOR.has(id) && lastPlacedIds.includes(id);
      } else {
        grp.visible = lastPlacedIds.includes(id);
      }
    }
  }

  function applyStageVisibility() {
    homeRoom.root.visible = isHomeScene;
    // Cats sit directly on grounded real-world courtyards, terraces & vistas — never on a floating round plate!
    deckGroup.visible = false;
    backdropContainer.visible = false;
    surroundContainer.visible = !isHomeScene;
  }
  applyStageVisibility();

  return {
    root,
    decorMap,
    lanternLights,
    lanternMat,
    paperMat,
    rainGroup,
    fireflyGroup,
    setPlacedDecor(placedIds) {
      lastPlacedIds = [...placedIds];
      applyDecorVisibility();
    },
    setSceneTheme(sceneConfig) {
      const theme = sceneConfig?.stageTheme;
      if (!theme) return;
      isHomeScene = !!sceneConfig.isHome || sceneConfig.id === 'home';
      applyStageVisibility();
      if (!isHomeScene) {
        paperMat.color.setHex(theme.paperColor ?? 0xfff6e6);
        paperMat.emissive.setHex(theme.paperEmissive ?? 0xffd7a1);
        setSurroundStyle(theme.surroundStyle || 'jp_shrine');
      }
      applyDecorVisibility();
    },
    setBandLayout(enabled) {
      isBandLayout = !!enabled;
      applyDecorVisibility();
    },
    triggerRipple(colorHex = 0xffe27a, originPos = null) {
      rippleProgress = 0;
      rippleRing.material.color.setHex(colorHex);
      if (originPos) {
        rippleRing.position.set(originPos.x, originPos.y ?? 0.56, originPos.z);
      } else {
        rippleRing.position.set(0, 0.58, 0.94);
      }
    },
    spawnTapBurst,
    spawnPetHearts,
    update(dt, elapsed) {
      if (incenseGroup.visible) incenseDecor.update(elapsed);
      if (lanternsGroup.visible) lanternUpdaters.forEach((fn) => fn(elapsed));
      if (teaGroup.visible) teaDecor.update(elapsed);
      if (sakuraGroup.visible) sakuraDecor.update(elapsed);
      if (pondGroup.visible) pondDecor.update(elapsed);
      if (chinaTeaGroup.visible) chinaTeaDecor.update(elapsed);
      if (cnLanternArchGroup.visible) cnLanternArchDecor.update(elapsed);
      if (egyptObeliskGroup.visible) egyptObeliskDecor.update(elapsed);
      if (oasisFountainGroup.visible) oasisFountainDecor.update(elapsed);
      if (usaJukeboxGroup.visible) usaJukeboxDecor.update(elapsed);
      if (campfireGroup.visible) campfireDecor.update(elapsed);
      if (mexicoCactusGroup.visible) mexicoCactusDecor.update(elapsed);
      if (marigoldAltarGroup.visible) marigoldAltarDecor.update(elapsed);
      if (europePatisserieGroup.visible) europePatisserieDecor.update(elapsed);
      if (royalHarpGroup.visible) royalHarpDecor.update(elapsed);
      if (homeRoom.root.visible) homeRoom.update(elapsed);
      if (surroundContainer.visible && activeSurround) activeSurround.update(elapsed);

      if (rippleProgress < 1) {
        rippleProgress = Math.min(1, rippleProgress + dt * 2.5);
        const ease = 1 - Math.pow(1 - rippleProgress, 3);
        rippleRing.scale.setScalar(0.75 + ease * 2.1);
        rippleRing.material.opacity = (1 - rippleProgress) * 0.72;
      } else {
        rippleRing.material.opacity = 0;
      }

      for (let i = activeParticles.length - 1; i >= 0; i--) {
        const p = activeParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          fxGroup.remove(p.mesh);
          p.mesh.material.dispose();
          activeParticles.splice(i, 1);
          continue;
        }
        const ratio = p.life / p.maxLife;
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt + (p.flutter ? Math.sin(elapsed * 5 + i) * 0.004 : 0);
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += p.rotSpeed * dt;
        p.mesh.rotation.y += p.rotSpeed * 0.8 * dt;
        p.mesh.scale.setScalar(1 - ratio * 0.6);
        p.mesh.material.opacity = (1 - ratio) * 0.92;
      }

      if (rainGroup.visible) {
        for (const drop of rainDrops) {
          drop.position.y -= dt * 7.5;
          drop.position.x -= dt * 0.6;
          if (drop.position.y < -0.5) {
            drop.position.y = 4.6 + Math.random() * 1.2;
            drop.position.x = (Math.random() - 0.5) * 6.5;
          }
        }
      }

      if (fireflyGroup.visible) {
        for (const ff of fireflies) {
          const d = ff.userData;
          const a = d.angle + elapsed * d.speed;
          ff.position.set(
            Math.cos(a) * d.radius,
            d.baseY + Math.sin(elapsed * 1.6 + d.phase) * 0.25,
            Math.sin(a) * d.radius * 0.8
          );
          const pulse = 0.55 + Math.sin(elapsed * 3.5 + d.phase) * 0.45;
          ff.scale.setScalar(0.6 + pulse * 0.7);
        }
      }
    },
  };
}
