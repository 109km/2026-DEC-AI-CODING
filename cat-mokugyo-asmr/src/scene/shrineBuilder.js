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

  // ==================== INSTRUMENT-SPECIFIC KNOCKING VFX, ACOUSTIC WAVES, RAIN & FIREFLIES ====================
  const fxGroup = new THREE.Group();
  root.add(fxGroup);

  // Cached procedural soft-feathered VFX glow textures (0 KB external assets!)
  function createVfxRingTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 52, 128, 128, 126);
    g.addColorStop(0.0, 'rgba(255, 245, 210, 0.0)');
    g.addColorStop(0.42, 'rgba(255, 232, 170, 0.14)');
    g.addColorStop(0.64, 'rgba(255, 250, 224, 0.92)');
    g.addColorStop(0.74, 'rgba(255, 228, 152, 0.48)');
    g.addColorStop(0.88, 'rgba(255, 206, 118, 0.12)');
    g.addColorStop(1.0, 'rgba(255, 190, 96, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function createVfxOrbTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 245, 1.0)');
    g.addColorStop(0.24, 'rgba(255, 240, 192, 0.90)');
    g.addColorStop(0.55, 'rgba(255, 212, 134, 0.34)');
    g.addColorStop(1.0, 'rgba(255, 190, 100, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function createVfxStarTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const cx = 64;
    const cy = 64;
    // Soft glowing center
    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 44);
    core.addColorStop(0.0, 'rgba(255, 255, 250, 1.0)');
    core.addColorStop(0.28, 'rgba(255, 242, 198, 0.72)');
    core.addColorStop(1.0, 'rgba(255, 220, 140, 0.0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, 128, 128);
    // Crisp 4-point celestial starburst spikes
    ctx.save();
    ctx.translate(cx, cy);
    for (let k = 0; k < 2; k++) {
      ctx.rotate((k * Math.PI) / 2);
      const ray = ctx.createLinearGradient(-60, 0, 60, 0);
      ray.addColorStop(0.0, 'rgba(255, 240, 190, 0.0)');
      ray.addColorStop(0.36, 'rgba(255, 248, 220, 0.52)');
      ray.addColorStop(0.5, 'rgba(255, 255, 250, 0.98)');
      ray.addColorStop(0.64, 'rgba(255, 248, 220, 0.52)');
      ray.addColorStop(1.0, 'rgba(255, 240, 190, 0.0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.ellipse(0, 0, 60, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const vfxRingTex = createVfxRingTexture();
  const vfxOrbTex = createVfxOrbTexture();
  const vfxStarTex = createVfxStarTexture();
  const wavePlaneGeo = new THREE.PlaneGeometry(1, 1);

  // Dynamic localized warm strike PointLight (kisses wooden fish scales / hammered bronze rim on every hit!)
  const impactLight = new THREE.PointLight(0xffd88c, 0, 3.8, 1.8);
  impactLight.position.set(0.50, 0.85, 0.90);
  root.add(impactLight);
  let impactLightLife = 1;
  let impactLightDur = 0.25;
  let impactLightPeak = 0;

  function pulseImpactLight(origin, colorHex, peak, dur) {
    impactLight.position.set(origin.x, (origin.y ?? 0.62) + 0.22, origin.z + 0.08);
    impactLight.color.setHex(colorHex);
    impactLightPeak = peak;
    impactLightDur = dur;
    impactLightLife = 0;
  }

  // Overlapping subtle translucent acoustic wave rings (NormalBlending — clean & natural, never over-glowing!)
  const activeWaves = [];
  function spawnWaveRing(origin, {
    colorHex = 0xe8c980,
    startScale = 0.56,
    endScale = 1.55,
    duration = 0.52,
    delay = 0,
    riseY = 0.08,
    opacity = 0.36,
    tiltX = 0,
    tiltZ = 0,
  } = {}) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      map: vfxRingTex,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(wavePlaneGeo, mat);
    mesh.rotation.set(-Math.PI / 2 + tiltX, 0, tiltZ);
    mesh.position.set(origin.x, origin.y ?? 0.52, origin.z);
    mesh.scale.setScalar(startScale);
    mesh.visible = delay <= 0;
    fxGroup.add(mesh);
    activeWaves.push({
      mesh,
      baseY: origin.y ?? 0.52,
      startScale,
      endScale,
      duration,
      delay,
      riseY,
      opacity,
      age: -delay,
    });
  }

  // Subtle soft contact pulse (NormalBlending — crisp tactile feedback without harsh light flash)
  const activeFlares = [];
  function spawnContactFlare(origin, {
    colorHex = 0xf5dfa8,
    isStar = false,
    startScale = 0.12,
    endScale = 0.32,
    duration = 0.20,
    opacity = 0.36,
    spin = 0,
  } = {}) {
    const mat = new THREE.SpriteMaterial({
      color: colorHex,
      map: isStar ? vfxStarTex : vfxOrbTex,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(origin.x, origin.y ?? 0.65, origin.z);
    sprite.scale.setScalar(startScale);
    fxGroup.add(sprite);
    activeFlares.push({
      sprite,
      startScale,
      endScale,
      duration,
      opacity,
      spin,
      age: 0,
    });
  }

  const petalGeo = new THREE.SphereGeometry(0.05, 8, 6);
  petalGeo.scale(1.3, 0.22, 0.85);
  const activeParticles = [];

  function spawnSakuraFlurry() {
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

  // Calm, natural wooden-fish knock VFX: single subtle wood-resonance ring + a few gentle warm dust flecks
  function triggerFishVfx(origin, {
    colorHex = 0xe8c47a,
    isDouble = false,
    isStarry = false,
    gentle = false,
    withPetals = false,
  } = {}) {
    const soft = gentle ? 0.62 : 1.0;
    const crownPos = new THREE.Vector3(origin.x, (origin.y ?? 0.62) + 0.10, origin.z);
    const wavePos = new THREE.Vector3(origin.x, (origin.y ?? 0.62) - 0.08, origin.z);

    // 1. Barely-there warm contact puff (no bright light flash!)
    spawnContactFlare(crownPos, {
      colorHex: 0xf4dca0,
      isStar: false,
      startScale: 0.10,
      endScale: isDouble ? 0.36 : 0.26,
      duration: gentle ? 0.24 : 0.18,
      opacity: (isDouble ? 0.34 : 0.24) * soft,
    });

    // 2. Clean subtle translucent soundwave ring
    spawnWaveRing(wavePos, {
      colorHex,
      startScale: 0.58,
      endScale: isDouble ? 1.72 : 1.46,
      duration: gentle ? 0.72 : 0.48,
      riseY: 0.08,
      opacity: (isDouble ? 0.44 : 0.34) * soft,
    });
    if (isDouble) {
      spawnWaveRing(wavePos, {
        colorHex: 0xf0d290,
        startScale: 0.64,
        endScale: 1.95,
        duration: 0.68,
        delay: 0.08,
        riseY: 0.15,
        opacity: 0.24 * soft,
      });
    }

    // 3. Just 4–5 tiny, understated warm flecks rising gently
    const moteCount = gentle ? 3 : isDouble ? 7 : 4;
    for (let i = 0; i < moteCount; i++) {
      const mat = new THREE.SpriteMaterial({
        color: isStarry && i === 0 ? 0xc2ddf0 : i % 2 === 0 ? 0xf2d99b : 0xe4ba78,
        map: vfxOrbTex,
        transparent: true,
        opacity: 0.48 * soft,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const angle = (i / moteCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const startR = 0.08 + Math.random() * 0.14;
      sprite.position.set(
        crownPos.x + Math.cos(angle) * startR,
        crownPos.y + (Math.random() - 0.3) * 0.06,
        crownPos.z + Math.sin(angle) * startR
      );
      const baseScale = 0.048 + Math.random() * 0.028;
      sprite.scale.setScalar(baseScale);
      fxGroup.add(sprite);
      const spd = (gentle ? 0.20 : 0.38) + Math.random() * 0.24;
      activeParticles.push({
        mesh: sprite,
        isSprite: true,
        baseScale,
        vx: Math.cos(angle) * spd,
        vy: (gentle ? 0.32 : 0.52) + Math.random() * 0.28,
        vz: Math.sin(angle) * spd,
        drag: 2.6,
        gravity: -0.06,
        twinkleFreq: 4 + Math.random() * 3,
        twinklePhase: Math.random() * Math.PI * 2,
        baseOpacity: 0.48 * soft,
        life: 0,
        maxLife: (gentle ? 0.85 : 0.58) + Math.random() * 0.24,
      });
    }

    if (withPetals) spawnSakuraFlurry();
  }

  // Calm, refined Alms Bowl VFX: two understated rising translucent harmonic rings + delicate quiet shimmer motes
  function triggerBowlVfx(origin, {
    colorHex = 0xe8cc82,
    gentle = false,
    withPetals = false,
  } = {}) {
    const soft = gentle ? 0.62 : 1.0;
    const rimPos = new THREE.Vector3(origin.x, (origin.y ?? 0.54) + 0.05, origin.z);

    // 1. Subtle rim touch highlight (no blinding starburst or bright light flash!)
    spawnContactFlare(new THREE.Vector3(rimPos.x + 0.14, rimPos.y + 0.03, rimPos.z + 0.09), {
      colorHex: 0xf7e6b8,
      isStar: true,
      startScale: 0.12,
      endScale: gentle ? 0.30 : 0.38,
      duration: gentle ? 0.38 : 0.30,
      opacity: 0.36 * soft,
      spin: 0.6,
    });

    // 2. Two gentle ascending translucent harmonic wave rings matching the bowl's calm sustain
    const ringSpecs = [
      { delay: 0.0, start: 0.56, end: 1.72, dur: gentle ? 1.35 : 1.12, rise: 0.34, op: 0.34 * soft, col: colorHex },
      { delay: 0.22, start: 0.62, end: 2.02, dur: gentle ? 1.75 : 1.48, rise: 0.52, op: 0.20 * soft, col: 0xf2dfaa },
    ];
    ringSpecs.forEach((r) => {
      spawnWaveRing(rimPos, {
        colorHex: r.col,
        startScale: r.start,
        endScale: r.end,
        duration: r.dur,
        delay: r.delay,
        riseY: r.rise,
        opacity: r.op,
      });
    });

    // 3. 5–6 tiny quiet harmonic motes drifting softly upward around the rim
    const dustCount = gentle ? 4 : 6;
    for (let i = 0; i < dustCount; i++) {
      const mat = new THREE.SpriteMaterial({
        color: i % 2 === 0 ? 0xf6e6b8 : colorHex,
        map: vfxOrbTex,
        transparent: true,
        opacity: 0.44 * soft,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const startAngle = (i / dustCount) * Math.PI * 2 + Math.random() * 0.35;
      const orbitR = 0.24 + Math.random() * 0.14;
      sprite.position.set(
        rimPos.x + Math.cos(startAngle) * orbitR,
        rimPos.y + Math.random() * 0.08,
        rimPos.z + Math.sin(startAngle) * orbitR
      );
      const baseScale = 0.044 + Math.random() * 0.026;
      sprite.scale.setScalar(baseScale);
      fxGroup.add(sprite);
      activeParticles.push({
        mesh: sprite,
        isSprite: true,
        baseScale,
        spiral: {
          cx: rimPos.x,
          cz: rimPos.z,
          angle: startAngle,
          omega: (i % 2 === 0 ? 1 : -1) * (0.95 + Math.random() * 0.55),
          radius: orbitR,
          radialGrow: 0.14 + Math.random() * 0.10,
        },
        vx: 0,
        vy: (gentle ? 0.26 : 0.36) + Math.random() * 0.20,
        vz: 0,
        drag: 0.35,
        gravity: 0,
        twinkleFreq: 4 + Math.random() * 3,
        twinklePhase: Math.random() * Math.PI * 2,
        baseOpacity: 0.44 * soft,
        life: 0,
        maxLife: (gentle ? 1.55 : 1.25) + Math.random() * 0.45,
      });
    }

    if (withPetals) spawnSakuraFlurry();
  }

  // Backward-compatible wrapper for 7-Cat Band & legacy callers
  function spawnTapBurst(origin, { isStarry = false, withPetals = false, kind = 'fish', colorHex = null, gentle = false } = {}) {
    if (kind === 'bowl') {
      triggerBowlVfx(origin, { colorHex: colorHex || 0xffe28a, gentle, withPetals });
    } else {
      triggerFishVfx(origin, { colorHex: colorHex || (isStarry ? 0xffe680 : 0xffd57e), isStarry, gentle, withPetals });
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
      const pos = originPos || new THREE.Vector3(0, 0.56, 0.94);
      spawnWaveRing(pos, { colorHex, startScale: 0.62, endScale: 2.05, duration: 0.65, riseY: 0.14, opacity: 0.72 });
    },
    triggerFishVfx,
    triggerBowlVfx,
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

      // Update localized impact light pulse
      if (impactLightLife < 1) {
        impactLightLife = Math.min(1, impactLightLife + dt / Math.max(0.08, impactLightDur));
        impactLight.intensity = impactLightPeak * Math.pow(1 - impactLightLife, 2.1);
      } else if (impactLight.intensity > 0) {
        impactLight.intensity = 0;
      }

      // Update overlapping feathered acoustic wave rings
      for (let i = activeWaves.length - 1; i >= 0; i--) {
        const w = activeWaves[i];
        w.age += dt;
        if (w.age < 0) continue;
        w.mesh.visible = true;
        const p = w.age / w.duration;
        if (p >= 1) {
          fxGroup.remove(w.mesh);
          w.mesh.material.dispose();
          activeWaves.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - p, 2.8);
        w.mesh.scale.setScalar(w.startScale + (w.endScale - w.startScale) * ease);
        w.mesh.position.y = w.baseY + w.riseY * ease;
        const fadeIn = Math.min(1, p / 0.12);
        const fadeOut = Math.pow(1 - p, 1.45);
        w.mesh.material.opacity = w.opacity * fadeIn * fadeOut;
      }

      // Update billboarded contact impact flares & celestial 4-point rim starbursts
      for (let i = activeFlares.length - 1; i >= 0; i--) {
        const f = activeFlares[i];
        f.age += dt;
        const p = f.age / f.duration;
        if (p >= 1) {
          fxGroup.remove(f.sprite);
          f.sprite.material.dispose();
          activeFlares.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - p, 2.4);
        f.sprite.scale.setScalar(f.startScale + (f.endScale - f.startScale) * ease);
        f.sprite.material.rotation += f.spin * dt;
        f.sprite.material.opacity = f.opacity * Math.pow(1 - p, 1.6);
      }

      // Update buoyant stardust motes, spiraling bowl harmonic overtones & sakura petals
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
        if (p.isSprite) {
          if (p.spiral) {
            p.spiral.angle += p.spiral.omega * dt;
            p.spiral.radius += p.spiral.radialGrow * dt;
            p.mesh.position.x = p.spiral.cx + Math.cos(p.spiral.angle) * p.spiral.radius;
            p.mesh.position.z = p.spiral.cz + Math.sin(p.spiral.angle) * p.spiral.radius;
            p.mesh.position.y += p.vy * dt;
            p.vy *= Math.max(0, 1 - (p.drag || 0) * dt);
          } else {
            const dragMul = Math.max(0, 1 - (p.drag || 0) * dt);
            p.vx *= dragMul;
            p.vz *= dragMul;
            p.vy -= (p.gravity || 0) * dt;
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;
          }
          const twinkle = 0.72 + 0.28 * Math.sin(elapsed * (p.twinkleFreq || 6) + (p.twinklePhase || 0));
          const env = Math.sin(Math.min(1, ratio / 0.16) * (Math.PI * 0.5)) * Math.pow(1 - ratio, 1.35);
          p.mesh.scale.setScalar((p.baseScale || 0.1) * (0.8 + 0.35 * twinkle) * (1 - ratio * 0.35));
          p.mesh.material.opacity = (p.baseOpacity ?? 0.88) * env * twinkle;
        } else {
          p.vy -= p.gravity * dt;
          p.mesh.position.x += p.vx * dt + (p.flutter ? Math.sin(elapsed * 5 + i) * 0.004 : 0);
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.x += p.rotSpeed * dt;
          p.mesh.rotation.y += p.rotSpeed * 0.8 * dt;
          p.mesh.scale.setScalar(1 - ratio * 0.6);
          p.mesh.material.opacity = (1 - ratio) * 0.92;
        }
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
