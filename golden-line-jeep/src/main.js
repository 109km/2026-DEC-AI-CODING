// The endless line: wires the world, the renderer, the train, the cameras and the sound together.
import * as THREE from 'three/webgpu';
import { create as createTrain } from '@mod/train';
import { create as createStructures } from '@mod/structures';
import { create as createVegetation } from '@mod/vegetation';
import { create as createWater } from '@mod/water';
import { create as createEffects } from '@mod/effects';
import { create as createAudio } from '@mod/audio';
import { createRenderer, createPipeline, pixelRatioFor } from './render/pipeline.js';
import { createNoiseTextures } from './render/noise-textures.js';
import { createAtmosphere } from './render/atmosphere.js';
import { createWeather } from './render/weather.js';
import { createLighting } from './render/lighting.js';
import { createTimeOfDay } from './render/timeofday.js';
import { createOrigin } from './render/origin.js';
import { createTerrainMaterial, horizonVisibility } from './render/terrain-material.js';
import { createTerrainChunks } from './render/terrain-chunks.js';
import { LAYER, g } from './render/globals.js';
import { createWorld } from './world/world.js';
import { createStreamer } from './world/streamer.js';
import { createColliders } from './world/colliders.js';
import { SEED, START_Z } from './world/config.js';
import { createConsist, LANE_OFFSET, MAX_OFFROAD, WHEELBASE } from './train/consist.js';
import { createShots } from './camera/shots.js';
import { createCameraman } from './camera/cameraman.js';
import { createControls } from './ui/controls.js';
import { createHud } from './ui/hud.js';
import { createMinimap } from './ui/minimap.js';
import { createGarage } from './ui/garage.js';
import { createJournal } from './ui/journal.js';
import { createProgression } from './game/progression.js';
import { createWinch } from './game/winch.js';
import { createMissions } from './game/missions.js';
import { createExpedition } from './world/expedition.js';
import { createLivingWorld } from './world/living.js';
import { createLoader } from './ui/loader.js';
import { createFilm } from './capture/film.js';
import { clamp, lerp } from './core/math.js';

const params = new URLSearchParams(location.search);
const HUD = params.get('hud') !== '0';
const MAX_SPEED = 51;           // world m/s (~130 km/h felt speed in grand-scale valley)
const MAX_OFFROAD_SPEED = 36;   // world m/s (~92 km/h on fast dirt trails)
const MAX_REV_SPEED = -15;      // world m/s (~-38 km/h)
const KMH_PER_MPS = 2.55;       // calibrated so 40..130 km/h matches real visual road flow
const MAX_STEER = 0.46;
const CRUISE = 18;
// Low on the shadow side, just behind the Jeep, looking up the road into the low sun: the Jeep holds
// the right third on the golden asphalt road, and behind it a strip of wheat, a broken line of
// poplars, a green crop, the lake and the ridges step away. No telegraph pole crosses the Jeep while the take plays.
const OPENING = {
  seed: 5, side: -1, back: 2.3, lat0: 7.6, lat1: 6.8, up0: 2.1, up1: 1.9, along0: -6.8, along1: -8.0,
  fov: 34, place: [0.60, 0.46, 0.63, 0.47], clear: 1.5, sight: 0.4, crop: 1.0, clearPoles: [1640, 2160],
};

const log = (...args) => console.log('[ride]', ...args);
const loader = createLoader();
let readyResolve, readyReject;
const ready = new Promise((resolve, reject) => { readyResolve = resolve; readyReject = reject; });
window.__ride = { ready };
// Present from the first moment so capture tools know to wait for it; filled in once the ride is ready.
window.__worldTaste = { ready, cameras: [] };

function showFailure(error) {
  console.error(error);
  const box = document.createElement('div');
  box.id = 'failure';
  box.innerHTML = '<h1>This ride needs WebGPU</h1><p></p>';
  box.querySelector('p').textContent = `${error.message} Use a current Chrome or Edge with hardware acceleration switched on.`;
  document.body.appendChild(box);
}

async function boot() {
  const started = performance.now();
  await loader.stage('boiler');
  const renderer = await createRenderer({ trackTimestamp: params.has('perf') });
  const info = renderer.backend.device.adapterInfo;
  log(`adapter ${info?.vendor ?? 'unknown'} ${info?.architecture ?? ''}`);
  // Surface GPU driver resets / WebGPU device loss clearly instead of leaving a silent black screen.
  renderer.backend.device?.lost?.then((lostInfo) => {
    console.error('[ride] WebGPU device lost:', lostInfo);
    if (!document.getElementById('failure')) {
      showFailure(new Error(`Graphics context lost (${lostInfo?.reason || 'GPU reset'}). Please reload the page.`));
    }
  });
  const canvas = renderer.domElement;
  document.body.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.5, 14000);
  camera.layers.enable(LAYER.NO_REFLECT);

  function resize() {
    renderer.setPixelRatio(pixelRatioFor(innerWidth, innerHeight));
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  resize();

  await loader.stage('survey');
  const textures = createNoiseTextures();
  const atmosphere = createAtmosphere({ renderer, scene, textures });
  const lighting = createLighting({ scene, camera, renderer, atmosphere });
  const post = createPipeline({ renderer, scene, camera });
  let renderPaused = false;
  addEventListener('resize', () => {
    resize();
    lighting.cameraChanged();
    if (renderPaused) render();
  });

  const startHour = params.has('hour')
    ? Number(params.get('hour'))
    : params.has('time')
      ? (Number(params.get('time')) > 1 ? Number(params.get('time')) : Number(params.get('time')) * 24)
      : 18.25;
  const tod = createTimeOfDay({ startHour, speed: params.has('dayspeed') ? Number(params.get('dayspeed')) : 1 });
  atmosphere.apply(tod.params);
  lighting.apply(tod.params);

  const world = createWorld(SEED);
  const { track } = world;
  const colliders = createColliders(world);
  const consist = createConsist(track, world.terrain);
  const origin = createOrigin();
  const streamer = createStreamer(world);
  const terrainMaterial = createTerrainMaterial({ textures, atmosphere });
  const terrain = createTerrainChunks({ scene, origin, material: terrainMaterial, trackY: track.Y });
  streamer.onChunk(terrain);
  streamer.onChunk({ add: (data) => consist.addChunk(data), remove: (index) => consist.removeChunk(index) });

  const ctx = {
    THREE, renderer, scene, camera, post, world, colliders, consist, origin, streamer, atmosphere, lighting, textures, tod,
    LAYER, g, horizonVisibility,
    params,
  };
  const modules = {};
  for (const [name, factory] of [
    ['structures', createStructures], ['train', createTrain], ['vegetation', createVegetation],
    ['water', createWater], ['effects', createEffects], ['audio', createAudio],
  ]) {
    await loader.stage(name);
    const t0 = performance.now();
    modules[name] = (await factory(ctx)) || {};
    log(`${name} ready in ${(performance.now() - t0).toFixed(0)} ms`);
  }
  const moduleList = Object.values(modules);
  for (const m of moduleList) {
    if (m.addChunk) streamer.onChunk({ add: (data) => m.addChunk(data), remove: (index) => m.removeChunk(index) });
    if (m.addSegment) streamer.onSegment({ add: (seg, water) => m.addSegment(seg, water), remove: (seg) => m.removeSegment(seg) });
  }
  // Infinite 2D wilderness streaming (high-res near 200×200 m tiles, far 400×400 m horizon, 2D lakes/streams!)
  streamer.onWild({
    add: (data) => {
      terrain.addWild(data);
      consist.addWildTile(data);
      modules.vegetation?.addWild?.(data);
      colliders.addWildTrees(data);
    },
    remove: (key, gx, gz) => {
      terrain.removeWild(key);
      consist.removeWildTile(key);
      colliders.removeWildTrees(key);
      modules.vegetation?.removeWild?.(key, gx, gz);
    },
  });
  streamer.onFar({
    add: (data) => {
      terrain.addFar(data);
      modules.vegetation?.addFar?.(data);
    },
    remove: (key) => {
      terrain.removeFar(key);
      modules.vegetation?.removeFar?.(key);
    },
    setVisible: (key, visible) => {
      terrain.setFarVisible(key, visible);
      modules.vegetation?.setFarVisible?.(key, visible);
    },
  });
  streamer.onWildWater({
    add: (data) => modules.water?.addWildWater?.(data),
    remove: (id) => modules.water?.removeWildWater?.(id),
  });

  const shots = createShots({ world, consist });
  const cameraman = createCameraman({ camera, shots, streamer, world });

  const progression = createProgression();
  const weather = createWeather({
    scene, LAYER, renderer, atmosphere, world, consist, progression,
    onThunder: () => modules.audio?.playThunder?.(),
  });
  const state = {
    sFront: track.sOfZ(START_Z), x: 0, z: START_Z, yaw: 0, speed: 0, steer: 0, accel: 0, braking: false,
    onBridge: false, inTunnel: false, floating: false, waterLevel: null, snapPose: true, lowRange: false, diffLock: false,
    turboActive: 0, turboCharge: 1,
    photoFov: null,
    surface: { id: 'asphalt', label: 'Asphalt', mud: 0, waterDepth: 0, rock: 0, trail: 0, grip: 1, drag: 1, topFactor: 1 },
    get capabilities() { return progression.capabilities; },
    lastWarnAt: -10, lastSaveAt: 0,
    time: 0, timeScale: 1, manualDrive: false, paused: false,
    exposureAdapt: 1, snapExposure: true, jumped: false, valleyBase: null, throttle: 0,
  };

  const roadF = {};
  function placeOnRoad(s, keepSpeed = false) {
    const safeS = Number.isFinite(s) ? Math.max(0, s) : track.sOfZ(START_Z);
    track.frameAt(safeS - consist.vehicles[0].centre, roadF);
    state.sFront = safeS;
    state.x = roadF.x + roadF.sx * LANE_OFFSET;
    state.z = roadF.z + roadF.sz * LANE_OFFSET;
    state.yaw = Math.atan2(roadF.tx, roadF.tz);
    state.steer = 0;
    state.accel = 0;
    state.braking = false;
    state.floating = false;
    state.waterLevel = null;
    if (!keepSpeed) state.speed = 0;
    const line = world.terrain.lineStateAt(state.z);
    state.onBridge = !!line.bridge;
    state.inTunnel = !!line.tunnel;
    state.snapPose = true;
    state.snapExposure = true;
    state.exposureAdapt = 1;
  }
  placeOnRoad(track.sOfZ(START_Z));

  const driveState = (dt = 0) => ({
    x: state.x, z: state.z, yaw: state.yaw, steer: state.steer, accel: state.accel,
    onBridge: state.onBridge, inTunnel: state.inTunnel, floating: state.floating, waterLevel: state.waterLevel,
    dt, snap: state.snapPose,
  });

  const camContext = () => ({
    sFront: state.sFront,
    x: state.x,
    z: state.z,
    speed: state.speed,
    apply(s) {
      placeOnRoad(s, true);
      consist.update(s, state.time, state.speed, driveState(0));
      state.snapPose = false;
      origin.update(consist.vehicles[0].position.z, consist.vehicles[0].position.x);
    },
  });

  cameraman.on('cut', (id) => {
    state.snapExposure = true;
    lighting.forceAll?.();
    for (const m of moduleList) m.onCut?.(id);
  });
  cameraman.on('jump', () => { state.jumped = true; lighting.forceAll?.(); });

  const frame = {
    dt: 0, time: 0, sFront: 0, speed: 0, braking: false, originX: 0, originZ: 0, camera, cameraTrue: cameraman.truePosition,
    shotId: 'rearTop', interior: false, tunnelFactor: 0, trainInTunnel: false, params: tod.params, director: false,
    surface: state.surface, rain: 0, wetness: 0,
    jumped: false, cut: 0, clearPoles: null,
  };

  let controls = null;
  let expedition = null;
  let winch = null;
  let missions = null;
  let livingWorld = null;
  let journal = null;

  /** Dynamic world-space collision footprint matching the Wrangler's active upgrades & Apex kits. */
  function vehicleFootprint(cap) {
    let halfW = 0.96;
    if (cap.isMonster) halfW = 1.50;
    else if (cap.tireWidthScale > 1.05) halfW = 0.96 + (cap.tireWidthScale - 1) * 0.24;
    const halfLFront = cap.hasStinger ? 2.95 : (cap.isMonster ? 2.44 : 2.34);
    const halfLRear = cap.isSixBySix ? 3.84 : (cap.isMonster ? 2.46 : 2.36);
    return { halfW, halfLFront, halfLRear };
  }

  /** Clamp world (nx, nz) back inside lateral corridor [-maxD, +maxD] around the highway. */
  function clampToCorridor(nx, nz, maxD) {
    const sx = track.slopeX(nz);
    const inv = 1 / Math.hypot(1, sx);
    const d = (nx - track.X(nz)) * inv;
    if (Math.abs(d) <= maxD) return [nx, nz, false];
    const targetD = Math.sign(d) * maxD;
    return [track.X(nz) + targetD / inv, nz, true];
  }

  /**
   * Oriented 4-corner corridor clamp for bridges (stone parapets at ±3.12 m) & tunnels (brick walls at ±3.32 m).
   * Projects ALL 4 outer corners of the vehicle (including wide 66" Monster Tires, pontoons, and Stinger bullbar)
   * onto the road-perpendicular axis so neither tires nor bumpers can EVER penetrate parapets — even sideways!
   */
  function clampOrientedCorridor(nx, nz, yaw, prevYaw, wallHalfW, fp) {
    const sx = track.slopeX(nz);
    const inv = 1 / Math.hypot(1, sx);
    const roadYaw = Math.atan2(sx, 1);
    let useYaw = yaw;
    const extentsFor = (y) => {
      const rel = y - roadYaw;
      const cR = Math.cos(rel), sR = Math.sin(rel);
      const wLat = Math.abs(cR) * fp.halfW;
      const extPos = wLat + Math.max(sR * fp.halfLFront, -sR * fp.halfLRear);
      const extNeg = wLat + Math.max(-sR * fp.halfLFront, sR * fp.halfLRear);
      return { extPos, extNeg };
    };
    let { extPos, extNeg } = extentsFor(useYaw);
    // If vehicle is turning so wide that front+rear corners span wider than the bridge/tunnel, hold previous yaw
    if (extPos + extNeg > wallHalfW * 2 - 0.08) {
      useYaw = prevYaw;
      ({ extPos, extNeg } = extentsFor(useYaw));
    }
    const minCenter = -wallHalfW + extNeg;
    const maxCenter = wallHalfW - extPos;
    const d = (nx - track.X(nz)) * inv;
    let clampedD = d;
    let hit = false;
    if (minCenter > maxCenter) {
      clampedD = (minCenter + maxCenter) * 0.5;
      hit = true;
    } else if (d > maxCenter) {
      clampedD = maxCenter;
      hit = true;
    } else if (d < minCenter) {
      clampedD = minCenter;
      hit = true;
    }
    if (!hit) return [nx, nz, useYaw, false];
    // Prevent rotating further into a parapet wall when already pressed flush against it
    const prevExt = extentsFor(prevYaw);
    const prevMin = -wallHalfW + prevExt.extNeg;
    const prevMax = wallHalfW - prevExt.extPos;
    if ((d > maxCenter && maxCenter < prevMax) || (d < minCenter && minCenter > prevMin)) {
      useYaw = prevYaw;
      const { extPos: pPos, extNeg: pNeg } = extentsFor(useYaw);
      clampedD = clamp(d, -wallHalfW + pNeg, wallHalfW - pPos);
    }
    return [track.X(nz) + clampedD / inv, nz, useYaw, true];
  }

  function step(dt) {
    state.time += dt;
    cameraman.update(camContext(), dt);

    if (dt > 0 && !state.manualDrive) {
      const throttle = controls?.throttle ?? 0;
      const steerInput = controls?.steer ?? 0;

      // Surface awareness (asphalt, dirt trail, grassland, deep mud, rocky slope, shallow water, Hydro-Jet float) & terrain grade
      const onStructure = state.onBridge || state.inTunnel;
      const dCur = consist.roadOffsetAt(state.x, state.z);
      const offroad = !onStructure && Math.abs(dCur) > 2.55;
      const curY = consist.vehicles[0].position.y;
      const fx = Math.sin(state.yaw), fz = Math.cos(state.yaw);
      const yF = consist.groundHeightAt(state.x + fx * (WHEELBASE * 0.5), state.z + fz * (WHEELBASE * 0.5), onStructure, curY);
      const yR = consist.groundHeightAt(state.x - fx * (WHEELBASE * 0.5), state.z - fz * (WHEELBASE * 0.5), onStructure, curY);
      const grade = (yF - yR) / WHEELBASE;

      const cap = state.capabilities;
      // Twin-Turbo Overdrive decay & recharge
      if (state.turboActive > 0) {
        state.turboActive = Math.max(0, state.turboActive - dt / 3.2);
      } else if (cap.hasExocage && state.turboCharge < 1) {
        state.turboCharge = Math.min(1, state.turboCharge + dt / 6.2);
      }
      const turboOn = cap.hasExocage && state.turboActive > 0;

      // Amphibious Hydro-Drive floating check at current water surface
      const gHere = onStructure ? curY : consist.groundHeightAt(state.x, state.z, false, curY);
      const wlHere = onStructure ? null : world.terrain.waterLevelAt(state.x, state.z, gHere);
      const depthHere = wlHere !== null ? Math.max(0, wlHere - gHere) : 0;
      const isFloating = !!(cap.isAmphibious && wlHere !== null && depthHere > 0.28);
      state.floating = isFloating;
      state.waterLevel = isFloating ? wlHere : null;

      const surf = world.terrain.surfaceAt(state.x, state.z, gHere, Math.abs(grade), {
        onRoad: !offroad, onBridge: state.onBridge, inTunnel: state.inTunnel,
      });
      if (isFloating) {
        surf.id = 'water';
        surf.label = '6×6 Float';
        surf.waterDepth = depthHere;
        surf.grip = 0.85;
        surf.drag = 1.45;
      }
      state.surface = surf;

      // Soft physics gating: 5-speed automatic + 4H/4L transfer case + Diff Lock + realistic slope power & gravity resistance!
      const low4 = state.lowRange;
      const locked = state.diffLock;
      const wetSlip = weather.wetness * 0.08;
      const effMudGrip = clamp(surf.grip - wetSlip + (surf.id === 'mud' ? cap.mudGripBonus : 0) + (surf.id === 'rock' ? cap.rockGripBonus : 0) + (low4 ? 0.22 : 0) + (locked ? 0.24 : 0), 0.42, 1.32);
      const turboTopBonus = turboOn ? 14.5 : 0;
      const abyssalBog = surf.id === 'mud' && surf.mud >= 0.86 && progression.levels.tires < 3 && !cap.isMonster;
      const baseTop = (MAX_SPEED + cap.topSpeedBonus + turboTopBonus) * (offroad ? Math.min(1, surf.topFactor + (surf.id === 'mud' ? cap.mudGripBonus * 0.45 : 0) + (turboOn ? 0.22 : 0)) : 1);
      const lockCap = (locked && !low4) ? 14.5 : 99;
      const bogCap = abyssalBog ? (low4 ? 4.4 : 2.9) : 99;
      const flatTopFwd = isFloating
        ? (turboOn ? 18.5 : 13.5)
        : Math.min(lockCap, bogCap, low4 ? Math.min(15.5 + cap.topSpeedBonus * 0.35 + (turboOn ? 4.5 : 0), Math.max(9.5, baseTop * 1.15)) : Math.max(7.2, Math.min(offroad ? MAX_OFFROAD_SPEED + cap.topSpeedBonus * 0.6 + turboTopBonus : MAX_SPEED + cap.topSpeedBonus + turboTopBonus, baseTop)));

      // Gear selection (4H: D1..D5 auto with uphill kickdown; 4L: L1..L3 high-torque crawl gears)
      const upSlope = isFloating ? 0 : Math.max(0, grade);
      const downSlope = isFloating ? 0 : Math.max(0, -grade);
      const spdPos = Math.max(0, state.speed);
      let gearLabel = 'P';
      let gearTorque = 1.0;
      if (Math.abs(state.speed) < 0.08 && throttle === 0) {
        gearLabel = 'P';
      } else if (state.speed < -0.08 || (Math.abs(state.speed) <= 0.08 && throttle < 0)) {
        gearLabel = 'R';
        gearTorque = low4 ? 2.25 : 1.35;
      } else if (low4) {
        // 4L Low-Range Crawl (4:1 transfer case): 3 heavy-reduction gears with huge climbing torque
        const shiftHold = upSlope * 5.0;
        if (spdPos < 5.5 + shiftHold * 0.6) { gearLabel = 'L1'; gearTorque = 2.55; }
        else if (spdPos < 10.5 + shiftHold) { gearLabel = 'L2'; gearTorque = 1.95; }
        else { gearLabel = 'L3'; gearTorque = 1.48; }
      } else {
        // 4H High-Range 5-speed automatic: holds lower gears longer / downshifts on uphill climbs
        const hold = upSlope * 14.0;
        if (spdPos < 9.5 + hold * 0.5) { gearLabel = 'D1'; gearTorque = 1.05; }
        else if (spdPos < 18.0 + hold * 0.75) { gearLabel = 'D2'; gearTorque = 0.80; }
        else if (spdPos < 27.5 + hold) { gearLabel = 'D3'; gearTorque = 0.62; }
        else if (spdPos < 38.0 + hold * 1.1) { gearLabel = 'D4'; gearTorque = 0.48; }
        else { gearLabel = 'D5'; gearTorque = 0.36; }
      }
      state.gear = gearLabel;
      state.grade = isFloating ? 0 : grade;

      // Power-limited hill-climbing speed: steeper slopes strongly slow 4H; 4L Crawl, Diff Lock, Powertrain & Turbo boost climbing ability!
      const gripFactor = clamp(effMudGrip / 0.85, low4 ? 0.65 : 0.55, 1.38);
      const climbAbility = (low4 ? 2.65 : 1.0) * (locked ? 1.28 : 1.0) * (1 + cap.climbPowerBonus) * (turboOn ? 1.60 : 1.0) * gripFactor;
      const slopeDragK = low4 ? (offroad ? 3.8 : 2.2) : (offroad ? 11.5 : 4.8);
      const hillSpeedFactor = upSlope > 0.015 ? (1 / (1 + (upSlope * slopeDragK) / climbAbility)) : 1;
      // 4L engine braking also holds controlled descent speed going downhill
      const downhillCap = (low4 && downSlope > 0.08) ? Math.max(7.6, flatTopFwd * (1 - Math.min(0.45, downSlope * 0.9))) : flatTopFwd;
      const topFwd = isFloating ? flatTopFwd : Math.max(low4 ? 5.2 : 1.6, Math.min(downhillCap, flatTopFwd * hillSpeedFactor));
      const topRev = isFloating ? -6.5 : (low4 ? -7.6 : (surf.id === 'mud' ? -8.0 : MAX_REV_SPEED));

      // Balanced SUV steering: crisp response without twitchiness, slightly tighter radius resistance when Diff Lock is engaged
      const absSpd = Math.abs(state.speed);
      const maxSteerNow = (MAX_STEER * (locked ? 0.84 : 1.0)) / (1 + Math.pow(absSpd / 28, 1.35));
      if (steerInput !== 0) {
        const target = steerInput * maxSteerNow;
        const diff = target - state.steer;
        const stepSteer = (surf.id === 'mud' ? 1.85 : 2.2) * dt;
        state.steer += Math.abs(diff) <= stepSteer ? diff : Math.sign(diff) * stepSteer;
      } else {
        const stepCenter = 3.2 * dt;
        state.steer = Math.abs(state.steer) <= stepCenter ? 0 : state.steer - Math.sign(state.steer) * stepCenter;
      }
      state.steer = clamp(state.steer, -maxSteerNow, maxSteerNow);

      const prevSpeed = state.speed;
      let braking = false;
      const crawlBoost = (1 + cap.climbPowerBonus) * (locked ? 1.18 : 1.0) * (turboOn ? 1.65 : 1.0);
      if (throttle > 0) {
        if (state.speed < -0.25) {
          state.speed = Math.min(0, state.speed + 24.0 * dt);
          braking = true;
        } else {
          const baseDrive = isFloating ? 9.2 : (offroad ? 9.6 : 11.4);
          const rawAccel = baseDrive * effMudGrip * crawlBoost * gearTorque;
          // Ensure mud feels heavy/slow in 4H without ever trapping the Jeep on flat ground
          const accelRate = surf.id === 'mud' ? Math.max(5.2, rawAccel) : rawAccel;
          state.speed = Math.min(topFwd, state.speed + accelRate * dt);
        }
      } else if (throttle < 0) {
        if (state.speed > 0.25) {
          state.speed = Math.max(0, state.speed - 24.0 * dt);
          braking = true;
        } else {
          // Reverse gear has strong low-end torque so you can pull back out of steep banks or water
          const revRate = Math.max(8.4, 9.8 * effMudGrip * crawlBoost * (low4 ? 1.45 : 1.0));
          state.speed = Math.max(topRev, state.speed - revRate * dt);
        }
      } else {
        const baseDrag = (offroad ? 2.8 * surf.drag : 2.4) + 0.0032 * state.speed * state.speed;
        const drag = (low4 ? baseDrag + 3.4 : baseDrag) * dt;
        state.speed = Math.abs(state.speed) <= drag ? 0 : state.speed - Math.sign(state.speed) * drag;
      }

      // Smooth momentum bleed when hitting an uphill slope, mud/water, or shifting into 4L
      if (state.speed > topFwd) {
        const scrub = ((surf.id === 'mud' || surf.id === 'water' ? 14.0 : 5.5) + upSlope * 14.0) * dt;
        state.speed = Math.max(topFwd, state.speed - scrub);
      }
      // Realistic slope gravity pull (sin(theta) * g): heavy pull against 4H on steep climbs; 4L crawl gearing holds strong!
      if (!isFloating && (Math.abs(state.speed) > 0.08 || Math.abs(grade) > 0.08)) {
        const sinGrade = grade / Math.hypot(1, grade);
        const gravScale = low4 ? 7.4 : (surf.id === 'rock' ? 21.0 : surf.id === 'mud' ? 17.5 : 19.2);
        const gravCap = throttle < 0 && grade < 0 ? 5.2 : (low4 ? 6.0 : 11.8);
        state.speed = clamp(state.speed - clamp(sinGrade * gravScale, -gravCap, gravCap) * dt, topRev, topFwd);
      }
      // Helpful gear tip when laboring uphill in 4H on a steep grade
      if (!low4 && throttle > 0 && upSlope > 0.20 && state.speed < 8.5 && state.time - state.lastWarnAt > 7.5) {
        state.lastWarnAt = state.time;
        controls?.reveal(`Steep climb (${Math.round(upSlope * 100)}%) · Press G for 4L Crawl or X for Diff Lock`, 3.4);
      }
      if (!low4 && throttle > 0 && surf.id === 'mud' && state.speed < 7.8 && state.time - state.lastWarnAt > 8) {
        state.lastWarnAt = state.time;
        controls?.reveal('Deep mud · Press G or Shift for 4L Crawl', 3.2);
      }

      // Winch reeling pull (overrides bog drag & helps haul up steep rocky climbs!)
      const winchPull = winch?.applyPull(state, throttle, dt);

      state.accel = (state.speed - prevSpeed) / dt;
      state.braking = braking;

      // Full 360° world-space bicycle kinematics with surface-scaled lateral grip
      const rawYawRate = (state.speed / WHEELBASE) * Math.tan(state.steer);
      const maxLatAccel = (offroad ? 17.5 * Math.max(0.55, effMudGrip) : 23.0);
      const maxYawRate = Math.min(1.5, maxLatAccel / Math.max(Math.abs(state.speed), 9.5));
      const yawRate = clamp(rawYawRate, -maxYawRate, maxYawRate);
      const prevYaw = state.yaw;
      state.yaw += yawRate * dt;
      let nx = state.x + Math.sin(state.yaw) * state.speed * dt;
      let nz = state.z + Math.cos(state.yaw) * state.speed * dt;
      const fp = vehicleFootprint(cap);

      // Bridge parapets, tunnel walls, deep-water shoreline guard, and ±320 m exploration corridor
      const lineNext = world.terrain.lineStateAt(nz);
      const lineFront = world.terrain.lineStateAt(nz + fz * 2.1);
      const lineRear = world.terrain.lineStateAt(nz - fz * 2.1);
      const nearPortal = lineNext.tunnel || lineFront.tunnel || lineRear.tunnel
        || world.terrain.lineStateAt(nz + 2.6).tunnel || world.terrain.lineStateAt(nz - 2.6).tunnel;
      const nd = consist.roadOffsetAt(nx, nz);

      if (lineNext.bridge || lineFront.bridge || lineRear.bridge) {
        if (!state.onBridge && Math.abs(nd) < 4.9 && Math.abs(curY - track.Y(nz)) < 3.0) state.onBridge = true;
      } else {
        state.onBridge = false;
      }
      if (nearPortal) {
        if (!state.inTunnel && Math.abs(nd) < 5.4 && curY < track.Y(nz) + 5.2) state.inTunnel = true;
      } else {
        state.inTunnel = false;
      }

      if (state.onBridge) {
        // Stone bridge & viaduct inner parapet faces sit at |d| = 4.84 m (9.68 m clear width); oriented 4-corner clamp prevents clipping!
        const [cx, cz, cyaw, hit] = clampOrientedCorridor(nx, nz, state.yaw, prevYaw, 4.74, fp);
        nx = cx; nz = cz; state.yaw = cyaw;
        if (hit) state.speed *= Math.exp(-5.0 * dt);
      } else if (state.inTunnel) {
        // Tunnel masonry inner kerb faces sit at |d| = 4.65 m and walls at 5.6 m; oriented 4-corner clamp keeps wide rigs cleanly inside!
        const [cx, cz, cyaw, hit] = clampOrientedCorridor(nx, nz, state.yaw, prevYaw, 4.82, fp);
        nx = cx; nz = cz; state.yaw = cyaw;
        if (hit) state.speed *= Math.exp(-2.5 * dt);
      } else {
        // Infinite 2D open-world exploration — no corridor boundary wall!
        // Water fording & steep shoreside guard:
        // - Skipped when Amphibious Hydro-Drive is equipped (the Wrangler floats buoyantly across lakes & rivers!).
        // - Otherwise can drive into water up to rated maxFordDepth (0.45..1.05 m, +0.65 m with Monster Truck!).
        let curWetDepth = 0;
        let blockedHint = null;
        if (!cap.isAmphibious) {
        const vFwdX = Math.sin(state.yaw), vFwdZ = Math.cos(state.yaw);
        const vRightX = Math.cos(state.yaw), vRightZ = -Math.sin(state.yaw);
        const pointWaterDepth = (px, pz) => {
          const py = consist.groundHeightAt(px, pz, false, curY);
          const wl = world.terrain.waterLevelAt(px, pz, py);
          return wl !== null ? Math.max(0, wl - py) : 0;
        };
        // Axle/wheel depth across center + all 4 wheel contact patches (±1.46 m wheelbase/2, ±0.83 m track/2)
        const wheelWaterDepth = (cx, cz) => Math.max(
          pointWaterDepth(cx, cz),
          pointWaterDepth(cx + vFwdX * 1.46 + vRightX * 0.83, cz + vFwdZ * 1.46 + vRightZ * 0.83),
          pointWaterDepth(cx + vFwdX * 1.46 - vRightX * 0.83, cz + vFwdZ * 1.46 - vRightZ * 0.83),
          pointWaterDepth(cx - vFwdX * 1.46 + vRightX * 0.83, cz - vFwdZ * 1.46 + vRightZ * 0.83),
          pointWaterDepth(cx - vFwdX * 1.46 - vRightX * 0.83, cz - vFwdZ * 1.46 - vRightZ * 0.83),
        );
        // Probe just ahead of the leading bumper (in the intended direction of motion, including throttle from 0 km/h)
        // so steep shoreside drop-offs stop forward entry without EVER blocking reverse pull-back!
        const moveSign = (state.speed < -0.001 || (Math.abs(state.speed) <= 0.1 && throttle < 0)) ? -1 : 1;
        const shoreAheadDepth = (cx, cz) => {
          const d1 = 2.25 * moveSign;
          const d2 = 2.95 * moveSign;
          return Math.max(
            pointWaterDepth(cx + vFwdX * d1, cz + vFwdZ * d1),
            pointWaterDepth(cx + vFwdX * d1 + vRightX * 0.78, cz + vFwdZ * d1 + vRightZ * 0.78),
            pointWaterDepth(cx + vFwdX * d1 - vRightX * 0.78, cz + vFwdZ * d1 - vRightZ * 0.78),
            pointWaterDepth(cx + vFwdX * d2, cz + vFwdZ * d2),
          );
        };
        const wheelLimit = Math.min(cap.maxFordDepth + 0.16, 2.25);
        const dropoffLimit = Math.min(cap.maxFordDepth + 0.30, 2.40);
        const waterMetric = (cx, cz) => {
          const cD = pointWaterDepth(cx, cz);
          const wD = wheelWaterDepth(cx, cz);
          const aD = shoreAheadDepth(cx, cz);
          const steepDrop = aD > dropoffLimit && cD < cap.maxFordDepth * 0.75;
          const blocked = cD > cap.maxFordDepth || wD > wheelLimit || steepDrop;
          // Scalar depth score used to guarantee reversing/steering toward shallower water is ALWAYS permitted
          const score = Math.max(cD, wD - 0.16, steepDrop ? aD - 0.30 : 0);
          return { cD, wD, aD, steepDrop, blocked, score };
        };

        const curW = waterMetric(state.x, state.z);
        curWetDepth = Math.max(curW.cD, curW.wD);
        // Only block if entering deep water from safe ground OR moving strictly deeper than current position.
        // Never require a per-frame drop threshold, so accelerating in reverse from 0 km/h is never deadlocked!
        const isMovingIntoDeep = (m) => m.blocked && (!curW.blocked || m.score > curW.score + 1e-5);

        // Sweep sub-steps along (state.x, state.z) -> (nx, nz) so high-speed approaches never overshoot a steep shore
        const moveLen = Math.hypot(nx - state.x, nz - state.z);
        const subSteps = moveLen > 0.35 ? Math.min(8, Math.ceil(moveLen / 0.35)) : 1;
        let hitDeepWater = false;
        let hitSteepDrop = false;
        let safeX = state.x, safeZ = state.z;
        if (moveLen > 1e-6) {
          for (let s = 1; s <= subSteps; s++) {
            const frac = s / subSteps;
            const tx = lerp(state.x, nx, frac);
            const tz = lerp(state.z, nz, frac);
            const m = waterMetric(tx, tz);
            if (isMovingIntoDeep(m)) {
              hitDeepWater = true;
              hitSteepDrop = m.steepDrop;
              break;
            }
            safeX = tx;
            safeZ = tz;
          }
        }

        if (hitDeepWater) {
          // Stop cleanly right at the depth limit / steep shoreside edge (no sliding into deep water)
          nx = safeX;
          nz = safeZ;
          state.speed = 0;
          blockedHint = hitSteepDrop
            ? `Deep water drop-off (>${cap.maxFordDepth.toFixed(2)} m) · Steer along shore, reverse, or press R to road`
            : cap.snorkelLevel >= 2
              ? `Max wading depth (${cap.maxFordDepth.toFixed(2)} m) · Unlock 6×6 Leviathan in Garage (U), or press R to road`
              : `Water too deep (>${cap.maxFordDepth.toFixed(2)} m) · Upgrade Snorkel (U), steer back to shore, or press R to road`;
          if (state.time - state.lastWarnAt > 3.2) {
            state.lastWarnAt = state.time;
            controls?.reveal(blockedHint, 3.6);
          }
        }

        // Active shoreline recovery: if a steep bank slide or saved pose ever places the Jeep past its limit,
        // gently push back up the local depth gradient toward shallower ground (without killing reverse throttle!).
        const postW = waterMetric(nx, nz);
        if ((postW.cD > cap.maxFordDepth + 0.05 || postW.wD > wheelLimit + 0.06) && throttle >= 0) {
          const gStep = 1.6;
          const gx = pointWaterDepth(nx + gStep, nz) - pointWaterDepth(nx - gStep, nz);
          const gz = pointWaterDepth(nx, nz + gStep) - pointWaterDepth(nx, nz - gStep);
          const glen = Math.hypot(gx, gz);
          if (glen > 1e-4) {
            const over = Math.max(postW.cD - cap.maxFordDepth, postW.wD - wheelLimit);
            const push = Math.min(0.45, over * 0.85) * Math.min(1, dt * 10);
            nx -= (gx / glen) * push;
            nz -= (gz / glen) * push;
            if (state.speed > 0) state.speed = 0;
          }
        }
        } // end !cap.isAmphibious

        // Prevent climbing genuine sheer rock cliffs (skipped while floating buoyantly over deep water!)
        const stepDist = Math.hypot(nx - state.x, nz - state.z);
        if (!isFloating && (stepDist > 1e-4 || throttle !== 0)) {
          const dirX = stepDist > 1e-4 ? (nx - state.x) / stepDist : Math.sin(state.yaw) * Math.sign(throttle);
          const dirZ = stepDist > 1e-4 ? (nz - state.z) / stepDist : Math.cos(state.yaw) * Math.sign(throttle);
          const SPAN = 2.4;
          const prevGroundY = consist.groundHeightAt(state.x, state.z, false, curY);
          const aheadGroundY = consist.groundHeightAt(state.x + dirX * SPAN, state.z + dirZ * SPAN, false, curY);
          const slopeNow = (aheadGroundY - prevGroundY) / SPAN;
          // Allow climbing out of rivers/lakes onto steep banks in BOTH forward & reverse so you never get trapped at the shoreline!
          const wetEscapeBonus = curWetDepth > 0.04 ? 0.50 : 0;
          const climbLimit = cap.maxClimbSlope + (low4 ? 0.24 : 0) + (locked ? 0.18 : 0) + (winchPull?.pulling ? 0.65 : 0) + wetEscapeBonus;
          if (slopeNow > climbLimit) {
            nx = state.x;
            nz = state.z;
            state.speed *= Math.exp(-10 * dt);
            const pct = Math.round(slopeNow * 100);
            blockedHint = !low4
              ? `Slope too steep (${pct}%) · Press G for 4L Crawl, X for Diff Lock, E for Winch, or R to road`
              : !locked
                ? `Very steep slope (${pct}%) · Press X for Diff Lock, E for Winch, steer diagonally, or press R to road`
                : `Sheer slope (${pct}%) · Use E Winch, steer diagonally, or press R to return to road`;
            if (state.time - state.lastWarnAt > 3.2) {
              state.lastWarnAt = state.time;
              controls?.reveal(blockedHint, 3.6);
            }
          }
        }
        state._blockedHint = blockedHint;
      }

      // Resolve solid world obstacles (houses, barns, church, stations, trees, walls, fences, poles, bales, viaduct piers)
      // Ignore below-bridge viaduct piers at deck elevation, and ignore hilltop forest above tunnel bores when at road level.
      const atDeckHeight = state.onBridge || curY > track.Y(nz) - 3.5;
      const belowHilltop = state.inTunnel || curY < track.Y(nz) + 5.2;
      const col = colliders.resolveVehicle(nx, nz, state.yaw, atDeckHeight, state.inTunnel, belowHilltop, fp);
      if (col.hit) {
        // Never allow a shoreline tree/rock collider push to shove the Wrangler into deep water!
        let colX = col.x, colZ = col.z;
        if (!state.onBridge && !state.inTunnel && !cap.isAmphibious) {
          const cFwdX = Math.sin(state.yaw), cFwdZ = Math.cos(state.yaw);
          const cRightX = Math.cos(state.yaw), cRightZ = -Math.sin(state.yaw);
          const ptDepth = (px, pz) => {
            const py = consist.groundHeightAt(px, pz, false, curY);
            const wl = world.terrain.waterLevelAt(px, pz, py);
            return wl !== null ? Math.max(0, wl - py) : 0;
          };
          const maxPtDepth = (cx, cz) => Math.max(
            ptDepth(cx, cz),
            ptDepth(cx + cFwdX * 1.46 + cRightX * 0.83, cz + cFwdZ * 1.46 + cRightZ * 0.83),
            ptDepth(cx + cFwdX * 1.46 - cRightX * 0.83, cz + cFwdZ * 1.46 - cRightZ * 0.83),
            ptDepth(cx - cFwdX * 1.46 + cRightX * 0.83, cz - cFwdZ * 1.46 + cRightZ * 0.83),
            ptDepth(cx - cFwdX * 1.46 - cRightX * 0.83, cz - cFwdZ * 1.46 - cRightZ * 0.83),
          );
          const colDepth = maxPtDepth(colX, colZ);
          const prevDepth = maxPtDepth(state.x, state.z);
          if (colDepth > cap.maxFordDepth + 0.16 && colDepth > prevDepth + 0.01) {
            colX = state.x;
            colZ = state.z;
            state.speed = 0;
          }
        }
        nx = colX;
        nz = colZ;
        const fwdX = Math.sin(state.yaw), fwdZ = Math.cos(state.yaw);
        const vx = fwdX * state.speed, vz = fwdZ * state.speed;
        const vn = vx * col.nx + vz * col.nz;
        if (vn < 0) {
          // Strip inward velocity component and keep smooth tangential slide along walls/trunks
          const slideX = vx - col.nx * vn;
          const slideZ = vz - col.nz * vn;
          const nextSpeed = (slideX * fwdX + slideZ * fwdZ) * 0.82;
          state.speed = Math.abs(nextSpeed) < 0.25 ? 0 : nextSpeed;
        }
      }

      // Also resolve solid collisions against oncoming vintage highway traffic cars
      if (livingWorld?.resolveTraffic) {
        const tcol = livingWorld.resolveTraffic(nx, nz, state.yaw, fp);
        if (tcol.hit) {
          nx = tcol.x;
          nz = tcol.z;
          const fwdX = Math.sin(state.yaw), fwdZ = Math.cos(state.yaw);
          const vn = fwdX * state.speed * tcol.nx + fwdZ * state.speed * tcol.nz;
          if (vn < 0) state.speed *= 0.35;
        }
      }

      const movedStep = Math.hypot(nx - state.x, nz - state.z);
      // Clear, reliable feedback whenever holding throttle while stuck (never silently stalled with 0 tips!)
      if (throttle !== 0 && movedStep < 0.005 && !state.paused) {
        state.stuckTime = (state.stuckTime || 0) + dt;
        if (state.stuckTime > 0.35 && state.time - (state.lastStuckWarnAt || -10) > 2.6) {
          state.lastStuckWarnAt = state.time;
          const tagNames = { tree: 'tree', house: 'building', church: 'church', station: 'station', wall: 'stone wall', fence: 'fence', pole: 'pole', pier: 'bridge pier', bale: 'hay bale' };
          const hint = state._blockedHint
            || (col.hit ? `Blocked by ${tagNames[col.tag] || 'obstacle'} · Steer around, reverse (S), or press R to road` : null)
            || (!low4 ? 'Traction stalled · Press G for 4L Crawl, X for Diff Lock, E for Winch, or R to road' : 'Stuck · Try X Diff Lock, E Winch, reverse (S), or press R to return to road');
          controls?.reveal(hint, 3.4);
        }
      } else {
        state.stuckTime = 0;
      }
      state._blockedHint = null;
      state.x = nx;
      state.z = nz;
      state.sFront = track.sOfZ(state.z);
      consist.update(state.sFront, state.time, state.speed, driveState(dt));
      state.snapPose = false;
      progression.recordTelemetry({
        distM: movedStep,
        offroad,
        elevM: Math.max(0, consist.vehicles[0].position.y + 30),
        fordDepthM: surf.waterDepth || 0,
      });
    } else if (dt > 0) {
      state.sFront += state.speed * dt;
      state.accel = 0;
      state.braking = false;
      consist.update(state.sFront, state.time, state.speed);
      const v = consist.vehicles[0];
      state.x = v.position.x;
      state.z = v.position.z;
      state.yaw = Math.atan2(v.forward.x, v.forward.z);
    } else {
      consist.update(state.sFront, state.time, state.speed, driveState(0));
      state.snapPose = false;
    }

    if (!Number.isFinite(state.x) || !Number.isFinite(state.z) || !Number.isFinite(state.yaw) || !Number.isFinite(state.speed)) {
      console.warn('[ride] non-finite vehicle state detected; recovering to highway');
      placeOnRoad(track.sOfZ(START_Z), false);
      consist.update(state.sFront, state.time, 0, driveState(0));
      state.jumped = true;
    }
    const trainX = consist.vehicles[0].position.x;
    const trainZ = consist.vehicles[0].position.z;
    origin.update(trainZ, trainX);

    // Reveal fog of war around the Jeep & announce entry into new named 2D biome regions!
    if (progression) {
      progression.revealArea(trainX, trainZ, (progression.capabilities?.radarRadius ?? 180) + 180);
      const reg = world.regions?.describeAt(trainX, trainZ);
      if (reg && reg.inWilderness && state.lastRegionId !== reg.id) {
        state.lastRegionId = reg.id;
        const firstTime = progression.discoverRegion(reg.id);
        if (firstTime) {
          controls?.reveal(`Discovered · ${reg.name} (${reg.biomeLabel})`, 4.0);
        } else if (state.time > 4) {
          controls?.reveal(`${reg.name} · ${reg.biomeLabel}`, 2.6);
        }
      } else if (reg && !reg.inWilderness && state.lastRegionId && state.lastRegionId !== 'corridor') {
        state.lastRegionId = 'corridor';
        controls?.reveal('Golden Line Highway Valley', 2.4);
      }
    }

    tod.update(dt);
    const cameraMoved = cameraman.frame(camContext(), dt, origin.z, origin.x);
    if (cameraMoved) lighting.cameraChanged();
    const cameraTrue = cameraman.truePosition;
    const inside = shots.insideTunnel(cameraTrue);

    // A new day begins in the dark of a tunnel, so the train bursts out into gold again.
    if (tod.wantsNewDay && inside > 0.9) { tod.newDay(); state.envDirty = true; }
    atmosphere.apply(tod.params);
    const base = track.Y(trainZ) - 33;
    state.valleyBase = state.valleyBase === null || state.jumped ? base : state.valleyBase + (base - state.valleyBase) * (1 - Math.exp(-dt * 0.4));
    atmosphere.uniforms.valleyBase.value = state.valleyBase;
    atmosphere.uniforms.hazeScale.value = 1 - inside * 0.9;
    lighting.apply(tod.params);

    // The eye. Out of doors it opens wide in the dark of a bore and stays open until the camera itself is
    // out in the sun, so the daylight ahead burns out to a warm white; then it closes over a second or two.
    // From a carriage seat the lamp-lit saloon is what the eye settles on, so it opens far less.
    // A shot may also work the eye itself (the tunnel exit: dazzled as the engine breaks out into the sun,
    // with more glare off bright things). After dusk there is nothing to be dazzled by.
    const EYE_OPEN = 3.8;                            // exposure multiplier of an eye used to the dark
    const interior = !!cameraman.rig?.interior;
    const daylight = 1 - 0.8 * tod.params.lamps;
    const dazzle = ((cameraman.rig?.exposure ?? 1) - 1) * daylight;
    const target = interior ? (1 + inside * 2.2) * 1.06 : 1 + shots.eye.dark * (EYE_OPEN - 1);
    if (!Number.isFinite(state.exposureAdapt) || state.snapExposure) { state.exposureAdapt = Number.isFinite(target) ? target : 1; state.snapExposure = false; }
    const tau = target > state.exposureAdapt ? 1.3 : 0.62;
    state.exposureAdapt += (target - state.exposureAdapt) * (1 - Math.exp(-dt / tau));
    const safeExp = Number.isFinite(tod.params.exposure * state.exposureAdapt * (1 + dazzle))
      ? tod.params.exposure * state.exposureAdapt * (1 + dazzle) : 1;
    renderer.toneMappingExposure = Math.max(0.25, safeExp);
    // the shot's extra exposure, so that a tunnel mouth can stay black while the eye is dazzled
    frame.dazzle = dazzle;
    const open = interior ? 0 : clamp((state.exposureAdapt - 1) / (EYE_OPEN - 1), 0, 1);
    post.setGlare(open, (cameraman.rig?.glare ?? 0) * daylight);

    terrain.follow(cameraTrue.z, origin.z, cameraTrue.x, origin.x);
    streamer.apply(1);

    frame.dt = dt;
    frame.time = state.time;
    frame.hour = tod.hour;
    frame.sFront = state.sFront;
    frame.speed = state.speed;
    frame.accel = state.accel;
    frame.braking = state.braking;
    frame.originX = origin.x;
    frame.originZ = origin.z;
    frame.shotId = cameraman.shotId;
    frame.interior = interior;
    frame.tunnelFactor = inside;
    frame.trainInTunnel = world.terrain.lineStateAt(consist.vehicles[0].position.z).tunnel;
    const capLights = progression?.capabilities;
    frame.highBeam = !!capLights?.highBeam;
    frame.lightbarOn = !!capLights?.lightbarOn;
    frame.director = cameraman.director;
    frame.surface = state.surface;
    frame.turboActive = state.turboActive;
    frame.jumped = state.jumped;
    frame.cut = cameraman.cuts;
    frame.clearPoles = cameraman.rig?.clearPoles ?? null;

    if (state.photoFov !== null && Math.abs(camera.fov - state.photoFov) > 0.05) {
      camera.fov = state.photoFov;
      camera.updateProjectionMatrix();
    }

    // Update dynamic rain/mist/lightning weather
    weather.update(frame, atmosphere, lighting);
    frame.rain = weather.rain;
    frame.wetness = weather.wetness;

    if (state.jumped) {
      for (const m of moduleList) m.onJump?.(frame);
      state.envDirty = true;
      state.jumped = false;
    }
    for (const m of moduleList) m.update?.(frame);
    expedition?.update(frame, consist.vehicles[0]);
    winch?.updateVisual(frame);
    missions?.update(frame);
    livingWorld?.update(frame);
    if (state.time - state.lastSaveAt > 3.5 && !state.manualDrive) {
      state.lastSaveAt = state.time;
      progression.save({ x: state.x, z: state.z, yaw: state.yaw });
    }
    atmosphere.follow(cameraTrue, camera, canvas.height);
    atmosphere.update(dt, tod.params, state.envDirty);
    state.envDirty = false;
  }

  function render() {
    lighting.beforeRender();
    post.render();
  }

  // ---------------------------------------------------------------- loading
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

  async function waitForWorld(z, behind = 600, ahead = 1500, timeoutMs = 25000) {
    const until = performance.now() + timeoutMs;
    while (!streamer.isReady(z, behind, ahead)) {
      streamer.apply(6);
      if (performance.now() > until) { console.warn('[ride] world streaming timed out'); break; }
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
  }

  function renderOnce() {
    return new Promise((resolve, reject) => renderer.setAnimationLoop(() => {
      renderer.setAnimationLoop(null);
      try { render(); resolve(); } catch (error) { reject(error); }
    }));
  }

  /** Compile and draw every material variant once behind the black screen, so nothing hitches later. */
  async function warmUp() {
    await post.scenePass.compileAsync(renderer);
    await loader.stage('frames');
    for (const m of moduleList) m.warmup?.(true);
    const saved = [];
    scene.traverse((o) => {
      if (o.isLight) return;
      saved.push([o, o.visible, o.frustumCulled]);
      o.visible = true;
      o.frustumCulled = false;
    });
    await renderOnce();
    for (const [o, visible, culled] of saved) { o.visible = visible; o.frustumCulled = culled; }
    for (const m of moduleList) m.warmup?.(false);
    atmosphere.refreshEnvironment();
    await renderOnce();
    await renderer.backend.device.queue.onSubmittedWorkDone();
  }

  // Permanent pooled PointLights added BEFORE warmUp() so scene light count NEVER changes mid-drive
  // (changing PointLight count in Three.js WebGPU invalidates LightsNode and causes 600–2800 ms shader recompiles!).
  const campfireLight = new THREE.PointLight(0xff8e36, 0, 22, 1.8);
  campfireLight.name = 'pooled-campfire-light';
  const vaultLight = new THREE.PointLight(0xffcb5c, 0, 16, 1.6);
  vaultLight.name = 'pooled-vault-light';
  scene.add(campfireLight, vaultLight);

  await loader.stage('world');
  {
    const z = track.zOfS(state.sFront);
    consist.update(state.sFront, 0, state.speed, driveState());
    const x = consist.vehicles[0].position.x;
    origin.update(z, x);
    streamer.setFocus({ x, z });
    await waitForWorld({ x, z });
    log(`world streamed in ${(performance.now() - started).toFixed(0)} ms`);
    cameraman.start(camContext(), 'rearTop');
    state.jumped = true;
    step(0);
    state.envDirty = true;
    step(1 / 60);
    await loader.stage('shaders');
    await warmUp();
    step(1 / 60);
  }
  log(`ready in ${(performance.now() - started).toFixed(0)} ms`);

  // ---------------------------------------------------------------- main loop
  const perf = { on: false, samples: [], cuts: 0, jumps: 0, drawCalls: 0, triangles: 0 };
  let gpuMs = 0;
  let last = performance.now();
  let lastCut = cameraman.cuts;
  const recent = [];

  function loop() {
    const now = performance.now();
    const interval = now - last;
    last = now;
    const dt = Math.min(interval / 1000, 1 / 15);
    const t0 = performance.now();
    step(state.manualDrive ? 0 : dt * state.timeScale);
    render();
    hud.update(now);
    minimap.update(now);
    const cpu = performance.now() - t0;
    if (renderer.backend.trackTimestamp) renderer.resolveTimestampsAsync('render').then((ms) => { if (ms) gpuMs = ms; });
    const sample = { interval, cpu, gpu: gpuMs, shot: cameraman.shotId, travelling: cameraman.travelling, at: now };
    recent.push(sample);
    if (recent.length > 120) recent.shift();
    if (perf.on) {
      if (cameraman.cuts !== lastCut) { perf.cuts++; sample.cut = true; }
      perf.samples.push(sample);
      perf.drawCalls = Math.max(perf.drawCalls, renderer.info.render.drawCalls);
      perf.triangles = Math.max(perf.triangles, renderer.info.render.triangles);
    }
    lastCut = cameraman.cuts;
  }

  const startLoop = () => {
    if (state.paused || document.hidden) return;
    last = performance.now();
    renderer.setAnimationLoop(loop);
  };

  // Pause WebGPU rendering completely when the browser tab is hidden to save 100% GPU & battery
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      renderer.setAnimationLoop(null);
      audio.setPaused?.(true);
    } else if (!state.paused) {
      audio.setPaused?.(false);
      startLoop();
    }
  });

  function setPaused(on) {
    const next = !!on;
    if (state.paused === next) return state.paused;
    state.paused = next;
    renderPaused = next;
    audio.setPaused?.(next);
    if (next) {
      renderer.setAnimationLoop(null);
      if (document.pointerLockElement) document.exitPointerLock?.();
    } else {
      startLoop();
    }
    hud.syncPaused(next);
    return state.paused;
  }

  // ---------------------------------------------------------------- controls
  const audio = modules.audio;
  const DRIVE_VIEWS = ['rearTop', 'chase', 'cab'];
  const VIEW_LABELS = { rearTop: '1  Rear top view', chase: '2  Rear 45° view', cab: '3  First-person · Driver\'s seat' };
  const cycleDriveView = () => {
    const idx = DRIVE_VIEWS.indexOf(cameraman.targetId);
    const next = DRIVE_VIEWS[(idx + 1) % DRIVE_VIEWS.length];
    cameraman.select(camContext(), next);
    if (state.paused) { step(0); render(); }
    return next;
  };
  const toggleLowRange = () => {
    state.lowRange = !state.lowRange;
    return state.lowRange;
  };
  const LIGHT_LABELS = {
    low: 'Headlights · Auto Low Beam',
    high: 'Distance Light · High Beam ON',
    led: 'Distance Light · High Beam + Roof LED',
  };
  const cycleLights = () => {
    const mode = progression.cycleLights();
    modules.train.applyUpgrades?.(progression.capabilities);
    if (state.paused) { step(0); render(); }
    return mode;
  };
  let minimap = null;
  let garage = null;

  expedition = createExpedition({
    scene,
    world,
    consist,
    progression,
    vaultLight,
    isMuted: () => !!audio.debug?.()?.muted,
    onNotify: (msg, sec = 3.2) => controls?.reveal(msg, sec),
  });

  winch = createWinch({
    scene,
    consist,
    world,
    colliders,
    progression,
    onNotify: (msg, sec = 2.6) => controls?.reveal(msg, sec),
    onSound: (attach) => audio.playWinch?.(attach),
  });

  missions = createMissions({
    scene,
    world,
    consist,
    progression,
    onNotify: (msg, sec = 3.6) => controls?.reveal(msg, sec),
    onChime: (kind) => audio.playChime?.(kind),
  });

  livingWorld = createLivingWorld({
    scene,
    world,
    consist,
    campfireLight,
    onNotify: (msg, sec = 3.2) => controls?.reveal(msg, sec),
  });

  // Apply any saved 3D upgrades & custom paint/roof/plate right onto the Jeep model & keep synced!
  modules.train.applyUpgrades?.(progression.capabilities);
  modules.train.setStyle?.(progression.resolveStyleColors());
  progression.onChange(() => {
    modules.train.applyUpgrades?.(progression.capabilities);
    modules.train.setStyle?.(progression.resolveStyleColors());
    journal?.refresh();
    if (state.paused) { step(0); render(); }
  });

  // Restore saved Jeep pose cleanly if returning from a previous expedition (unless explicit URL preset)
  if (progression.savedPose && !params.has('cam') && !params.has('z')) {
    const p = progression.savedPose;
    if (Number.isFinite(p.x) && Number.isFinite(p.z) && p.z > -1800) {
      state.x = p.x;
      state.z = p.z;
      state.yaw = Number.isFinite(p.yaw) ? p.yaw : 0;
      state.sFront = track.sOfZ(state.z);
      state.snapPose = true;
      state.jumped = true;
      consist.update(state.sFront, state.time, 0, driveState(0));
      origin.update(state.z, state.x);
      streamer.setFocus({ x: state.x, z: state.z });
    }
  }

  const fastTravelTo = (wx, wz, label = null) => {
    state.speed = 0;
    const onRoadDist = Math.abs(wx - track.X(wz));
    if (onRoadDist < 22 && wz > -1800) {
      placeOnRoad(track.sOfZ(wz), false);
    } else {
      state.x = wx;
      state.z = wz;
      state.sFront = track.sOfZ(state.z);
      state.steer = 0;
      state.accel = 0;
      state.onBridge = false;
      state.inTunnel = false;
      state.snapPose = true;
      consist.update(state.sFront, state.time, 0, driveState(0));
    }
    origin.update(state.z, state.x);
    streamer.setFocus({ x: state.x, z: state.z });
    state.jumped = true;
    lighting.forceAll?.();
    progression.save({ x: state.x, z: state.z, yaw: state.yaw });
    step(0);
    if (state.paused) render();
    if (label) controls?.reveal(`Fast travelled to ${label}`, 3.2);
  };

  minimap = createMinimap({
    enabled: HUD,
    world,
    progression,
    expedition,
    onGesture: () => audio.start?.(),
    onFastTravel: (x, z, name) => fastTravelTo(x, z, name),
    read: () => ({
      x: state.x, z: state.z, yaw: state.yaw, speed: state.speed, lowRange: state.lowRange, surface: state.surface,
      objective: missions?.getObjective(state.x, state.z) ?? null,
    }),
  });

  journal = createJournal({
    enabled: HUD,
    progression,
    missions,
    onGesture: () => audio.start?.(),
    onAcceptContract: (id) => missions.acceptContract(id),
    onAbandonContract: () => missions.abandonContract(),
  });

  garage = createGarage({
    enabled: HUD,
    progression,
    onGesture: () => audio.start?.(),
    onUpgrade: (res) => {
      controls?.reveal(`Installed · ${res.spec.title}`, 3.2);
    },
    onStyleChange: (colors) => {
      modules.train.setStyle?.(colors);
      if (state.paused) { step(0); render(); }
    },
    onWashMud: () => {
      modules.train.washMud?.();
      if (state.paused) { step(0); render(); }
      controls?.reveal('Wrangler washed clean', 2.2);
    },
    getMud: () => modules.train.mud ?? 0,
    onReset: () => {
      winch?.detach(true);
      placeOnRoad(track.sOfZ(START_Z), false);
      state.lowRange = false;
      state.diffLock = false;
      modules.train.washMud?.();
      modules.train.setStyle?.(progression.resolveStyleColors());
      state.jumped = true;
      step(0);
      if (state.paused) render();
      controls?.reveal('Expedition reset · Back to stock Rubicon', 3.2);
    },
  });

  const toggleDiffLock = () => {
    state.diffLock = !state.diffLock;
    return state.diffLock;
  };
  const toggleWinch = () => {
    const v = consist.vehicles[0];
    return winch.toggle({ x: state.x, z: state.z, y: v?.position?.y ?? 0, yaw: state.yaw, onBridge: state.onBridge, inTunnel: state.inTunnel });
  };
  const triggerTurbo = () => {
    if (!state.capabilities.hasExocage) {
      controls?.reveal('Unlock Exo-Cage & Twin-Turbo in Apex Garage (U) to use Turbo Overdrive', 3.0);
      return false;
    }
    if (state.turboActive > 0.05) return true;
    if (state.turboCharge < 0.98) {
      controls?.reveal(`Twin-Turbo recharging (${Math.round(state.turboCharge * 100)}%)`, 1.8);
      return false;
    }
    state.turboActive = 1.0;
    state.turboCharge = 0;
    audio.playTurbo?.();
    controls?.reveal('TWIN-TURBO OVERDRIVE ENGAGED!', 2.4);
    return true;
  };
  const honkHorn = () => {
    audio.playHorn?.();
    const startled = livingWorld.onHorn(state.x, state.z);
    if (startled > 0) controls?.reveal('Horn · Startled nearby wildlife', 1.8);
  };

  /** Export framed Expedition Postcard PNG from the live WebGPU canvas! */
  const savePostcard = () => {
    render();
    const srcW = canvas.width || 1280;
    const srcH = canvas.height || 720;
    const pad = Math.round(Math.min(srcW, srcH) * 0.032);
    const foot = Math.round(srcH * 0.11);
    const out = document.createElement('canvas');
    out.width = srcW + pad * 2;
    out.height = srcH + pad * 2 + foot;
    const g2 = out.getContext('2d');
    g2.fillStyle = '#f5eedc';
    g2.fillRect(0, 0, out.width, out.height);
    g2.drawImage(canvas, pad, pad, srcW, srcH);
    g2.strokeStyle = 'rgba(42, 34, 24, 0.25)';
    g2.lineWidth = 2;
    g2.strokeRect(pad, pad, srcW, srcH);

    const townSeg = world.layout.nextOfType('town', state.z - 500);
    const townName = townSeg ? world.terrain.features(townSeg).plan.name : 'Golden Valley';
    const hh = String(Math.floor(((tod.hour % 24) + 24) % 24)).padStart(2, '0');
    const mm = String(Math.floor((((tod.hour % 24) + 24) % 24) * 60) % 60).padStart(2, '0');
    const cy = pad + srcH + foot * 0.56;
    g2.fillStyle = '#241d16';
    g2.font = `400 ${Math.round(foot * 0.42)}px Georgia, "Times New Roman", serif`;
    g2.textAlign = 'left';
    g2.textBaseline = 'middle';
    g2.fillText('THE GOLDEN LINE', pad + 8, cy);
    g2.fillStyle = '#6c5a44';
    g2.font = `600 ${Math.round(foot * 0.24)}px system-ui, sans-serif`;
    g2.textAlign = 'right';
    g2.fillText(`${townName.toUpperCase()}  ·  ${hh}:${mm}  ·  ${progression.style.plate}`, out.width - pad - 8, cy);

    const link = document.createElement('a');
    link.download = `golden-line-postcard-${hh}${mm}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const cycleTimeOfDay = () => {
    const preset = tod.cyclePreset();
    state.envDirty = true;
    lighting.forceAll?.();
    if (state.paused) { step(0); render(); }
    return `Time · ${preset.label}`;
  };

  controls = createControls({
    element: canvas,
    hud: HUD,
    onGesture: () => audio.start?.(),
    onSelect: (id) => { cameraman.select(camContext(), id); if (state.paused) { step(0); render(); } },
    onCab: cycleDriveView,
    onResetRoad: () => {
      winch?.detach(true);
      const safeZ = Number.isFinite(state.z) && state.z > -1800 ? state.z : START_Z;
      placeOnRoad(track.sOfZ(safeZ), false);
      consist.update(state.sFront, state.time, 0, driveState(0));
      origin.update(state.z, state.x);
      streamer.setFocus({ x: state.x, z: state.z });
      state.jumped = true;
      lighting.forceAll?.();
      step(0);
      if (state.paused) render();
    },
    onLowRange: toggleLowRange,
    onDiffLock: toggleDiffLock,
    onWinch: toggleWinch,
    onTurbo: triggerTurbo,
    onHorn: honkHorn,
    onLightbar: () => {
      const mode = cycleLights();
      return LIGHT_LABELS[mode] ?? mode;
    },
    onWeather: () => weather.cycle().label,
    onTime: cycleTimeOfDay,
    onGarage: () => garage.toggle(),
    isGarageOpen: () => garage.isOpen,
    onCloseGarage: () => garage.close(),
    onJournal: () => journal.toggle(),
    isJournalOpen: () => journal.isOpen,
    onCloseJournal: () => journal.close(),
    onMap: () => minimap.toggleFull(),
    isMapOpen: () => minimap.isOpen,
    onCloseMap: () => minimap.closeFull(),
    onDirector: () => cameraman.setDirector(camContext(), !cameraman.director),
    onMute: () => audio.toggleMute?.() ?? false,
    onPause: () => setPaused(!state.paused),
    isPaused: () => state.paused,
    onLook: (dx, dy) => {
      cameraman.addLook(dx, dy);
      if (state.paused) { step(0); render(); }
    },
    onZoom: (delta) => {
      cameraman.addZoom(delta);
      if (state.paused) { step(0); render(); }
    },
    onDragChange: (down) => cameraman.setDragging(down),
    isDirector: () => cameraman.director,
    isPhoto: () => hud.photo,
    onPhoto: () => hud.togglePhoto(),
    onLeavePhoto: () => hud.setPhoto(false),
  });
  const hud = createHud({
    enabled: HUD,
    world,
    topSpeed: MAX_SPEED,
    kmhPerMps: KMH_PER_MPS,
    trainLength: consist.length,
    onGesture: () => audio.start?.(),
    onCab: () => {
      const next = cycleDriveView();
      controls.reveal(VIEW_LABELS[next] ?? next);
    },
    onLowRange: () => {
      const on = toggleLowRange();
      controls.reveal(on ? '4L Low-Range Crawl · High Torque' : '4H Standard Drive', 2.4);
    },
    onDiffLock: () => {
      const on = toggleDiffLock();
      controls.reveal(on ? 'Diff Lock Engaged · Maximum Traction' : 'Diff Lock Open', 2.2);
    },
    onWinch: toggleWinch,
    onTurbo: triggerTurbo,
    onLightbar: () => {
      const mode = cycleLights();
      controls.reveal(LIGHT_LABELS[mode] ?? mode, 2.4);
    },
    onWeather: () => {
      const { label } = weather.cycle();
      controls.reveal(label, 2.6);
    },
    onTime: () => {
      const label = cycleTimeOfDay();
      controls.reveal(label, 2.6);
    },
    onGarage: () => {
      if (minimap.isOpen) minimap.closeFull();
      if (journal.isOpen) journal.close();
      garage.toggle();
    },
    onJournal: () => {
      if (minimap.isOpen) minimap.closeFull();
      if (garage.isOpen) garage.close();
      journal.toggle();
    },
    onMap: () => {
      if (garage.isOpen) garage.close();
      if (journal.isOpen) journal.close();
      minimap.toggleFull();
    },
    onPhotoFov: (fov) => {
      state.photoFov = fov;
      camera.fov = fov ?? 40;
      camera.updateProjectionMatrix();
      if (state.paused) render();
    },
    onSavePostcard: savePostcard,
    onPause: () => setPaused(!state.paused),
    isPaused: () => state.paused,
    read: () => ({
      hour: tod.hour, t: tod.t, stars: tod.params.stars, sFront: state.sFront, speed: state.speed,
      gear: state.gear, grade: state.grade,
      x: state.x, z: state.z,
      region: world.regions?.describeAt(state.x, state.z) ?? null,
      lowRange: state.lowRange, diffLock: state.diffLock, winchActive: winch?.active ?? false,
      hasTurbo: !!state.capabilities.hasExocage, turboActive: state.turboActive, turboCharge: state.turboCharge,
      surface: state.surface,
      objective: missions?.getObjective(state.x, state.z) ?? null,
      lightbarLevel: progression.levels.lightbar,
      lightMode: progression.lightMode(),
      upgradeReady: progression.hasAnyAffordable(),
      weatherText: (base) => weather.description(base),
      valley: world.terrain.biomeAt(track.zOfS(state.sFront)).viaduct,
    }),
    currentShot: () => cameraman.targetId,
    sound: {
      state() {
        const d = audio.debug?.();
        if (!d || d.unavailable) return 'none';
        if (d.muted) return 'off';
        return d.audio?.state === 'running' ? 'on' : 'waiting';   // browsers hold sound until a first click or key
      },
      toggle() {
        const d = audio.debug?.();
        if (!d) return;
        if (d.audio?.state === 'running') audio.toggleMute();
        else { audio.start(); if (d.muted) audio.toggleMute(); }
      },
    },
  });

  // ---------------------------------------------------------------- tool and capture API
  const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
  const summarise = (samples) => {
    const iv = samples.map((s) => s.interval).sort((a, b) => a - b);
    const cpu = samples.map((s) => s.cpu).sort((a, b) => a - b);
    const gpu = samples.map((s) => s.gpu).sort((a, b) => a - b);
    const r = (v) => Math.round(v * 100) / 100;
    return {
      frames: samples.length, p50: r(percentile(iv, 0.5)), p95: r(percentile(iv, 0.95)), p99: r(percentile(iv, 0.99)),
      max: r(iv[iv.length - 1] ?? 0), over20: iv.filter((v) => v > 20).length, over34: iv.filter((v) => v > 34).length,
      cpu95: r(percentile(cpu, 0.95)), gpu50: r(percentile(gpu, 0.5)), gpu95: r(percentile(gpu, 0.95)),
    };
  };

  let composing = Promise.resolve();
  async function composeNow({ shot = 'drone', time = null, at = 0, speed = CRUISE, base = START_Z, from = null, fromZ = null, keepRunning = false, passOffset = 0, ...rigOptions }) {
    state.manualDrive = true;
    if (cameraman.director) cameraman.setDirector(camContext(), false);
    if (time !== null) tod.set(time);
    state.speed = speed;
    const spec = shots.list[shot];
    let s = track.sOfZ(base);
    const probe = { sFront: s, speed };
    if (fromZ !== null) s = track.sOfZ(fromZ);   // engine front at this world depth
    else if (from !== null) s = from;            // engine front at this arc length
    else if (!spec.fits(probe)) s = spec.place(probe) ?? s;
    let z = track.zOfS(s);
    streamer.setFocus(z);
    state.sFront = s;
    consist.update(s, state.time, speed);
    origin.update(z, consist.vehicles[0].position.x);
    await waitForWorld(z, 600, 1600);
    // The beside-the-rails camera takes its spot from where the train is when the shot is composed.
    const spot = shot === 'trackside' ? spec.spotFor(state.sFront, speed) : null;
    if (spot !== null && at === 'pass') at = (spot - state.sFront - 13) / speed + passOffset;
    cameraman.compose(camContext(), shot, rigOptions);
    if (at < 0) {
      // A long lead-in starts before the composed position: the camera has its spot, so the train goes back along the line.
      state.sFront += at * speed;
      at = 0;
      consist.update(state.sFront, state.time, speed);
      origin.update(track.zOfS(state.sFront), consist.vehicles[0].position.x);
      streamer.setFocus(track.zOfS(state.sFront));
      await waitForWorld(track.zOfS(state.sFront), 600, 1600);
    }
    state.jumped = true;
    step(0);
    for (let t = 0; t < at - 1e-6; t += 1 / 60) {
      step(1 / 60);
      if (!streamer.isReady(track.zOfS(state.sFront), 300, 700)) streamer.apply(4);
    }
    if (time !== null) { tod.set(time); step(0); }
    z = track.zOfS(state.sFront);
    await waitForWorld(z, 600, 1500);
    state.snapExposure = shot !== 'tunnel';
    state.envDirty = true;
    step(0);
    await nextFrame(); await nextFrame(); await nextFrame();
    state.manualDrive = false;
    state.timeScale = keepRunning ? 1 : 0;
    const passGap = spot === null ? null : Math.round((spot - state.sFront) * 10) / 10;   // metres the engine still has to run to the camera
    return { s: state.sFront, z, camera: cameraman.truePosition.toArray().map((v) => Math.round(v * 10) / 10), shot, passGap };
  }

  Object.assign(window.__ride, {
    compose(options = {}) {
      composing = composing.then(() => composeNow(options), () => composeNow(options));
      return composing;
    },
    setTime(t) { tod.set(t); state.envDirty = true; lighting.forceAll?.(); },
    setHour(h) { tod.setHour(h); state.envDirty = true; lighting.forceAll?.(); },
    cycleTime: cycleTimeOfDay,
    setTimeScale(s) { state.timeScale = s; },
    setPaused(on) { return setPaused(on); },
    setSpeed(v) { state.speed = clamp(v, MAX_REV_SPEED, MAX_SPEED); },
    setDrive({ speed, x, z, yaw, steer } = {}) {
      if (speed !== undefined) state.speed = clamp(speed, MAX_REV_SPEED, MAX_SPEED);
      if (x !== undefined) state.x = x;
      if (z !== undefined) { state.z = z; state.sFront = track.sOfZ(state.z); }
      if (yaw !== undefined) state.yaw = yaw;
      if (steer !== undefined) state.steer = clamp(steer, -MAX_STEER, MAX_STEER);
    },
    resetRoad() { placeOnRoad(track.sOfZ(state.z), false); },
    toggleLowRange,
    cycleLights,
    toggleLightbar: cycleLights,
    fastTravelTo,
    minimap,
    garage,
    progression,
    expedition,
    weather,
    living: livingWorld,
    setShot(id) { state.timeScale = 1; cameraman.select(camContext(), id); },
    setDirector(on) { state.timeScale = 1; cameraman.setDirector(camContext(), on); controls.syncDirector(); },
    info: () => {
      const v = consist.vehicles[0];
      return {
        shot: cameraman.shotId, director: cameraman.director, paused: state.paused, travelling: cameraman.travelling, s: state.sFront,
        x: state.x, y: v.position.y, z: state.z, yaw: state.yaw, lat: v.laneOffset, offroad: v.offroad,
        onBridge: state.onBridge, inTunnel: state.inTunnel, lowRange: state.lowRange, diffLock: state.diffLock,
        gear: state.gear, grade: state.grade, surface: state.surface,
        speed: state.speed, steer: state.steer, braking: state.braking,
        tod: tod.t, camera: cameraman.truePosition.toArray(),
      };
    },
    stats: () => ({
      drawCalls: renderer.info.render.drawCalls, triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, gpuMs,
      fps: Math.round(1000 / (recent.reduce((a, s) => a + s.interval, 0) / Math.max(1, recent.length))),
    }),
    perfStart({ director = true } = {}) {
      perf.samples.length = 0; perf.cuts = 0; perf.drawCalls = 0; perf.triangles = 0;
      state.timeScale = 1;
      if (director) { cameraman.setDirector(camContext(), true); controls.syncDirector(); }
      perf.on = true;
    },
    perfPeek() {
      const mean = (key) => (recent.reduce((a, s) => a + s[key], 0) / Math.max(1, recent.length)).toFixed(2);
      return { fps: Math.round(1000 / mean('interval')), cpu: mean('cpu'), gpu: mean('gpu'), shot: cameraman.shotId, tod: tod.t.toFixed(2) };
    },
    perfStop() {
      perf.on = false;
      const samples = perf.samples.slice(2);
      const shotsSeen = {};
      for (const s of samples) (shotsSeen[s.shot] ||= []).push(s);
      const worst = samples.map((s, i) => ({ i, ms: Math.round(s.interval * 10) / 10, cpu: Math.round(s.cpu * 10) / 10, shot: s.shot, cut: !!s.cut }))
        .sort((a, b) => b.ms - a.ms).slice(0, 12);
      return {
        all: summarise(samples), shots: Object.fromEntries(Object.entries(shotsSeen).map(([k, v]) => [k, summarise(v)])),
        cuts: perf.cuts, jumps: perf.jumps, drawCalls: perf.drawCalls, triangles: perf.triangles, worst,
      };
    },
    modules, world, colliders, consist, scene, camera, renderer, post, atmosphere, lighting, tod, cameraman, streamer,
    progression, expedition, winch, missions, livingWorld, journal, garage, hud, savePostcard, toggleWinch, toggleDiffLock, triggerTurbo, honkHorn,
  });
  cameraman.on('jump', () => { if (perf.on) perf.jumps++; });
  // Frame-by-frame rendering of the film (tools/render-video.mjs); idle unless that tool asks for it.
  window.__ride.film = createFilm({
    renderer, post, world, camera, cameraman, streamer, modules, audio: modules.audio, state, frame, tod, step, render,
    compose: (options) => window.__ride.compose(options), resume: startLoop,
  });

  // The same hook the world-check script drives.
  const PRESETS = {
    chase: { shot: 'chase', time: 0.1, at: 0, speed: 0 },
    rearTop: { shot: 'rearTop', time: 0.1, at: 0, speed: 0 },
    hero: { shot: 'drone', time: 0.1, at: 1.2, ...OPENING },
    drone: { shot: 'drone', time: 0.12, at: 3, seed: 21, side: -1, base: 4350 },
    trackside: { shot: 'trackside', time: 0.12, at: 'pass', seed: 4, base: 1500 },
    bridge: { shot: 'bridge', time: 0.17, at: 3.5, seed: 3 },
    interior: { shot: 'interior', time: 0.14, at: 2.5, seed: 3, variant: 0, side: 1, bay: 3 },
    tunnel: { shot: 'tunnel', time: 0.12, at: 3.8, seed: 2 },
    // The opening again at sunset, a little lower, so the Jeep stands silhouetted against the burning haze.
    sunset: { shot: 'drone', time: 0.36, at: 3, ...OPENING, lat0: 8.0, lat1: 7.2, up0: 2.0, up1: 1.85, fov: 35, place: [0.61, 0.5, 0.62, 0.51], base: START_Z },
    dusk: { shot: 'trackside', time: 0.7, at: 'pass', seed: 12, base: 4300 },
    'dusk-interior': { shot: 'interior', time: 0.74, at: 2.5, seed: 3, variant: 1, side: 1, bay: 3 },
    cab: { shot: 'cab', time: 0.12, at: 2, seed: 3 },
    'dusk-cab': { shot: 'cab', time: 0.72, at: 2, seed: 3 },
    motion: { shot: 'trackside', time: 0.12, at: 'pass', seed: 4, base: 1500 },
  };
  window.__ride.presets = PRESETS;
  Object.assign(window.__worldTaste, {
    cameras:['hero', 'drone', 'trackside', 'bridge', 'interior', 'tunnel', 'sunset', 'dusk', 'dusk-interior', 'cab', 'dusk-cab', 'motion'],
    setCamera: (name) => window.__ride.compose({ ...PRESETS[name] }),
    setTimeScale: (s) => { state.timeScale = s; },
  });

  window.__ride.loadTimes = loader.times;
  await loader.arrive();
  startLoop();
  await nextFrame();
  canvas.classList.add('shown');
  loader.reveal();
  hud.show();
  readyResolve({ ms: Math.round(performance.now() - started) });

  const startCamera = params.get('cam');
  if (startCamera && PRESETS[startCamera]) window.__ride.compose({ ...PRESETS[startCamera], keepRunning: true });
  if (params.get('director') === '1') window.__ride.setDirector(true);
}

boot().catch((error) => { loader.remove(); readyReject(error); showFailure(error); });
