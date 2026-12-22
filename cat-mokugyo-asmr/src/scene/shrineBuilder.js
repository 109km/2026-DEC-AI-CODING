import * as THREE from 'three';
import { buildHomeRoom } from './sceneThemes.js';
import { buildWorldScene } from './worlds/index.js';
import { disposeObject3D } from './disposeUtils.js';

export function createShrineDiorama() {
  const root = new THREE.Group();

  // Cultural Scene Backdrop placeholder (kept for API compatibility)
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e6,
    emissive: 0xffd7a1,
    emissiveIntensity: 0.18,
    roughness: 0.9,
  });

  // Full-view Real-World 3D Architectural & Landscape Environment container.
  // Keeps ONLY the active world mounted in GPU VRAM (disposing the previous world on switch!).
  const surroundContainer = new THREE.Group();
  root.add(surroundContainer);
  let currentSurroundStyle = null;
  let activeSurround = null;

  function clearActiveSurround() {
    if (!activeSurround) return;
    surroundContainer.remove(activeSurround.root);
    disposeObject3D(activeSurround.root);
    activeSurround = null;
    currentSurroundStyle = null;
  }

  function setSurroundStyle(style) {
    const nextStyle = style || 'jp_shrine';
    if (currentSurroundStyle === nextStyle && activeSurround) return;
    clearActiveSurround();
    const built = buildWorldScene(nextStyle);
    currentSurroundStyle = nextStyle;
    activeSurround = built;
    surroundContainer.add(built.root);
  }

  // Lazily-built Cozy Cat Room (shown ONLY at Home; disposed when traveling to another scene to keep GPU VRAM minimal!)
  let homeRoom = null;
  function ensureHomeRoom() {
    if (!homeRoom) {
      homeRoom = buildHomeRoom();
      root.add(homeRoom.root);
    }
    homeRoom.root.visible = true;
  }
  function releaseHomeRoom() {
    if (!homeRoom) return;
    root.remove(homeRoom.root);
    disposeObject3D(homeRoom.root);
    homeRoom = null;
  }
  ensureHomeRoom();

  const lanternLights = [];
  const lanternMat = null;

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

  const petHeartGeo = new THREE.SphereGeometry(0.065, 10, 8);
  function spawnPetHearts(origin) {
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(
        petHeartGeo,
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

  const decorMap = {};
  let isHomeScene = true;

  function applyStageVisibility() {
    if (isHomeScene) {
      clearActiveSurround();
      ensureHomeRoom();
    } else {
      releaseHomeRoom();
    }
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
    setPlacedDecor() {
      // Room remains uncluttered (decorations are disabled to save memory & draw calls)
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
    },
    setBandLayout() {},
    hasActiveVfx() {
      return activeWaves.length > 0 || activeFlares.length > 0 || activeParticles.length > 0 || impactLightLife < 1;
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
      if (homeRoom && homeRoom.root.visible) homeRoom.update(elapsed);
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
