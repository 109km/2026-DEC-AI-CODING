import './style.css';
import { BAND_SCALE_NOTES, BOWL_SKINS, CATS, FISH_SKINS, HOME_SCENE, formatNoteLabel } from './data/catalog.js';
import { GameStore } from './state/store.js';
import { SoundEngine } from './audio/soundEngine.js';
import { AsmrSleepEngine } from './audio/asmrEngine.js';
import { BandSequencer } from './audio/bandSequencer.js';
import { MonkRhythmSequencer } from './audio/monkRhythm.js';
import { DioramaScene } from './scene/DioramaScene.js';
import { AppUI } from './ui/appUI.js';
import {
  IS_XHS_BUILD,
  bindAppHeightVariable,
  detectCssCapabilities,
  setScreenKeepOn,
  triggerHaptic,
} from './platform/xhsBridge.js';

detectCssCapabilities();
bindAppHeightVariable();

const store = new GameStore();
const sound = new SoundEngine();

let sleepTickTimer = null;
let sleepElapsedSec = 0;
let sleepTimerSettingMin = 0;
let sleepTimerRemainingSec = 0;
let sleepTimerEnded = false;
let dreamMeritEarned = 0;

function haptic(ms = 12) {
  triggerHaptic(ms >= 16 ? 'heavy' : ms >= 13 ? 'medium' : 'light');
}

const MIN_FISH_KNOCK_MS = 350; // Calm max knocking speed (~2.85 knocks/s, ~1/2 of full mallet cycle)
const MIN_SLEEP_KNOCK_MS = 480;
const MIN_BOWL_STRIKE_MS = 560; // Calm max bowl strike speed (~1.8 strikes/s)
let lastManualFishMs = 0;
let lastManualBowlMs = 0;
let activePreview = null; // { type: 'cat'|'hat'|'fish'|'bowl'|'decor'|'scene', id, item, returnSheet, returnSubtab }

function handleBonk(clientX = null, clientY = null, { isAuto = false, velocity = 1.0 } = {}) {
  if (store.state.mode === 'band') return;
  if (!isAuto) {
    const now = performance.now();
    const minGap = store.state.mode === 'sleep' ? MIN_SLEEP_KNOCK_MS : MIN_FISH_KNOCK_MS;
    if (now - lastManualFishMs < minGap) return;
    lastManualFishMs = now;
  }
  if (store.state.mode === 'sleep') {
    ui.hideTapHint();
    asmr.triggerManualSoftKnock();
    return;
  }
  ui.hideTapHint();
  const cat = store.getCat();
  const fish = activePreview?.type === 'fish' ? activePreview.item : store.getFish();
  const withSakura = store.isAtHome() && store.state.placedDecor.includes('sakura');
  // Warm AudioContext & decode this fish's sample during the mallet swing so impact plays instantaneously
  sound.ensureContext();
  sound.ensureSampleLoaded(`fish:${fish.soundProfile}`);

  const emitBonkFeedback = () => {
    const result = store.registerTap({ isAuto });
    const fishVol = store.getAutoConfig().fishVolume;
    if (fishVol > 0.01) {
      sound.playMokugyoNote(fish.soundProfile, fish.noteIndex, {
        overtone: cat.bowlOvertone,
        velocity: velocity * fishVol,
        isSolo: true,
      });
    }
    if (!isAuto) haptic(10);

    const anchor = diorama.getMokugyoScreenPosition();
    const fx = clientX !== null ? anchor.x * 0.65 + clientX * 0.35 : anchor.x;
    const fy = clientY !== null ? Math.min(anchor.y, clientY - 16) : anchor.y;

    const wishText = store.getWishLabel(result.gained);
    ui.spawnFloatingText(wishText, fx, fy, result.isDouble ? 'is-double' : '');

    if (result.isDouble) {
      ui.spawnFloatingText(ui.t('doubleBonk'), anchor.x, anchor.y - 34, 'is-double');
    }

    ui.bumpMerit();
    if (!isAuto) ui.showCombo(result.combo);
  };

  const status = diorama.triggerBonk({
    isDouble: false,
    withSakura,
    onImpact: emitBonkFeedback,
  });

  if (status === 'waking' && !isAuto) {
    sound.playChime([523.25, 659.25]);
    haptic(10);
  }
}

function handleBowlStrike(clientX = null, clientY = null, { isAuto = false, velocity = 0.95 } = {}) {
  if (store.state.mode === 'band') return;
  if (!isAuto) {
    const now = performance.now();
    if (now - lastManualBowlMs < MIN_BOWL_STRIKE_MS) return;
    lastManualBowlMs = now;
  }
  ui.hideTapHint();
  const bowl = activePreview?.type === 'bowl' ? activePreview.item : store.getBowl();

  if (store.state.mode === 'sleep') {
    asmr.triggerManualSoftBowl();
    return;
  }

  sound.ensureContext();
  sound.ensureSampleLoaded(`bowl:${bowl.soundProfile}`);

  const withSakura = store.isAtHome() && store.state.placedDecor.includes('sakura');

  const emitBowlFeedback = () => {
    const result = store.registerTap({ isAuto });
    const bowlVol = store.getAutoConfig().bowlVolume;
    if (bowlVol > 0.01) {
      sound.playAlmsBowlNote(bowl.soundProfile, bowl.noteIndex, {
        durationSec: 5.0,
        velocity: velocity * bowlVol,
      });
    }
    if (!isAuto) haptic(14);

    const anchor = diorama.getAlmsBowlScreenPosition();
    const fx = clientX !== null ? anchor.x * 0.65 + clientX * 0.35 : anchor.x;
    const fy = clientY !== null ? Math.min(anchor.y, clientY - 16) : anchor.y;

    const wishText = `🔔 ${store.getWishLabel(result.gained)}`;
    ui.spawnFloatingText(wishText, fx, fy, 'is-double');
    ui.bumpMerit();
    if (!isAuto) ui.showCombo(result.combo);
  };

  const status = diorama.triggerBowlStrike({
    withSakura,
    onImpact: emitBowlFeedback,
  });

  if (status === 'waking' && !isAuto) {
    sound.playChime([523.25, 659.25]);
    haptic(10);
  }
}

function handlePet(clientX = null, clientY = null) {
  if (store.state.mode === 'band') return;
  if (store.state.mode === 'sleep') {
    ui.hideTapHint();
    diorama.triggerPetEffect();
    return;
  }
  ui.hideTapHint();
  store.registerPet();
  diorama.triggerPetEffect();
  sound.playPurr();
  haptic(16);

  const anchor = diorama.getMokugyoScreenPosition();
  const x = clientX ?? anchor.x;
  const y = clientY ?? anchor.y - 95;
  ui.spawnFloatingText(ui.t('purrToast'), x, y, 'is-pet');
  ui.bumpMerit();
}

function handleBandNote(
  noteIndex,
  { isAuto = false, octave = null, durationSec = 0.56, velocity = null, clientX = null, clientY = null, instrument = null } = {}
) {
  if (store.state.mode !== 'band') return;
  ui.hideTapHint();

  const idx = ((noteIndex % 7) + 7) % 7;
  const resolvedOctave = octave !== null ? octave : (isAuto ? 0 : store.state.bandOctave || 0);
  const fish = store.getBandFishForSlot(idx);
  const bowl = store.getBandBowlForSlot(idx);
  const cat = store.getBandCatForSlot(idx);
  const withSakura = store.isAtHome() && store.state.placedDecor.includes('sakura');

  // Decide whether this cat strikes Wooden Fish, Alms Bowl, or Both!
  const modeInst = instrument || store.state.bandInstrument || 'both';
  let resolvedInst = modeInst;
  if (modeInst === 'both' && isAuto) {
    // In Auto-Band Duo mode: Wooden Fish drives the melody & Alms Bowl rings majestically on held/accent notes!
    resolvedInst = durationSec >= 0.62 ? 'both' : 'fish';
  }

  const vel = velocity ?? (isAuto ? 0.88 : 1.0);
  if (resolvedInst === 'fish' || resolvedInst === 'both') {
    sound.playMokugyoNote(fish.soundProfile, idx, {
      octave: resolvedOctave,
      durationSec,
      overtone: cat.bowlOvertone,
      velocity: vel,
    });
  }
  if (resolvedInst === 'bowl' || resolvedInst === 'both') {
    sound.playAlmsBowlNote(bowl.soundProfile, idx, {
      octave: resolvedOctave,
      durationSec: Math.max(1.8, durationSec * 3.2),
      velocity: resolvedInst === 'both' ? vel * 0.68 : vel,
    });
  }

  diorama.triggerBandBonk(idx, { instrument: resolvedInst, withSakura });
  ui.pulseBandPad(idx);
  if (!isAuto) haptic(10);

  store.registerBandNote({ isAuto });
  ui.bumpMerit();

  const anchor = diorama.getBandCatScreenPosition(idx, resolvedInst === 'bowl' ? 'bowl' : 'fish');
  const fx = clientX !== null ? anchor.x * 0.6 + clientX * 0.4 : anchor.x;
  const fy = clientY !== null ? Math.min(anchor.y, clientY - 12) : anchor.y;
  const noteGlyph = resolvedInst === 'bowl' ? '🔔' : idx % 2 === 0 ? '♪' : '♫';
  const label = formatNoteLabel(idx, resolvedOctave);
  ui.spawnFloatingText(`${noteGlyph} ${label}`, fx, fy, resolvedInst === 'bowl' ? 'is-double' : 'is-note');
}

const sequencer = new BandSequencer({
  onNote: (noteIdx, info) => {
    handleBandNote(noteIdx, {
      isAuto: true,
      octave: info?.octave ?? 0,
      durationSec: info?.durationSec ?? 0.52,
      velocity: info?.velocity ?? 0.88,
    });
  },
});

const diorama = new DioramaScene(document.getElementById('canvas-wrap'), {
  onTap: (x, y) => handleBonk(x, y),
  onBowlTap: (x, y) => handleBowlStrike(x, y),
  onPet: (x, y) => handlePet(x, y),
  onBandTap: (noteIndex, x, y, instrument) =>
    handleBandNote(noteIndex, { isAuto: false, clientX: x, clientY: y, instrument }),
});

const asmr = new AsmrSleepEngine(sound, {
  onFishPulse: () => diorama.triggerSleepFishPulse(),
  onBowlPulse: () => diorama.triggerSleepBowlPulse(),
  onDeepSleep: (deep) => {
    if (store.state.mode === 'sleep') {
      diorama.setSleepFishActive(!deep);
      pushSleepReadout();
    }
  },
});

const ui = new AppUI(store, {
  onBowlButton: () => handleBowlStrike(),
  onPetButton: () => handlePet(),
  onBandPadTap: (noteIndex) => handleBandNote(noteIndex, { isAuto: false }),
  onDrawFortune: () => {
    const res = store.drawFortune();
    if (!res) return;
    sound.playChime(
      res.fortune.rarity === 'legendary'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [523.25, 659.25, 783.99, 1046.5]
    );
    diorama.triggerPetEffect();
    haptic([16, 45, 20]);
    ui.showFortuneReveal(res);
  },
  onUnlockOrEquip: (action) => {
    if (action === 'unlocked') {
      sound.playChime([587.33, 739.99, 880, 1174.66]);
      haptic([14, 35, 18]);
    } else {
      sound.playChime([659.25, 880]);
    }
  },
  onPreviewFish: (fishId) => {
    const fish = store.getFish(fishId);
    sound.ensureContext();
    sound.ensureSampleLoaded(`fish:${fish.soundProfile}`);
    setTimeout(() => {
      sound.playScalePreview(fish.soundProfile);
    }, 90);
  },
  onPreviewBowl: (bowlId) => {
    const bowl = store.getBowl(bowlId);
    sound.ensureContext();
    sound.ensureSampleLoaded(`bowl:${bowl.soundProfile}`);
    setTimeout(() => {
      sound.playBowlScalePreview(bowl.soundProfile);
    }, 90);
  },
  onStartPreview: (preview) => startItemPreview(preview),
  onExitPreview: () => stopItemPreview({ reopenSheet: false }),
  onPreviewBack: () => stopItemPreview({ reopenSheet: true }),
  onPreviewUnlock: () => unlockPreviewedItem(),
  getCatPortrait: (cat) => diorama.getCatPortraitUrl(cat),
  onSleepDimChange: (dimmed) => {
    diorama.setSleepDimmed(dimmed);
  },
});

function restoreFromStore() {
  const fish = store.getFish();
  const bowl = store.getBowl();
  sound.ensureSampleLoaded(`fish:${fish.soundProfile}`);
  sound.ensureSampleLoaded(`bowl:${bowl.soundProfile}`);
  diorama.setSceneTheme(store.getActiveScene());
  diorama.setAtmosphere(store.getAtmosphere());
  diorama.setCat(store.getCat(), store.state.equippedHat);
  diorama.setMokugyo(fish);
  diorama.setAlmsBowl(bowl);
  diorama.setPlacedDecor(store.state.placedDecor);
}

function startItemPreview(preview) {
  if (!preview || !preview.item) return;
  if (store.state.mode !== 'solo') {
    store.setMode('solo');
  }
  restoreFromStore();
  activePreview = preview;

  const { type, item } = preview;
  if (type === 'cat') {
    diorama.setCat(item, store.state.equippedHat);
    diorama.triggerPetEffect();
    sound.playPurr();
  } else if (type === 'hat') {
    diorama.setHat(item.id);
    diorama.triggerPetEffect();
    sound.playChime([659.25, 880]);
  } else if (type === 'fish') {
    sound.ensureContext();
    sound.ensureSampleLoaded(`fish:${item.soundProfile}`);
    diorama.setMokugyo(item);
    diorama.triggerBonk({ isDouble: false, withSakura: false });
    sound.playScalePreview(item.soundProfile);
  } else if (type === 'bowl') {
    sound.ensureContext();
    sound.ensureSampleLoaded(`bowl:${item.soundProfile}`);
    diorama.setAlmsBowl(item);
    diorama.triggerBowlStrike({ withSakura: false });
    sound.playBowlScalePreview(item.soundProfile);
  } else if (type === 'decor') {
    if (!store.isAtHome()) {
      diorama.setSceneTheme(HOME_SCENE);
      diorama.setAtmosphere(store.getAtmosphere());
    }
    const previewDecor = Array.from(new Set([...store.state.placedDecor, item.id]));
    diorama.setPlacedDecor(previewDecor);
    sound.playChime([587.33, 880]);
  } else if (type === 'scene') {
    diorama.setSceneTheme(item);
    if (item.env) {
      diorama.setAtmosphere({
        id: `scene_${item.id}`,
        emoji: item.emoji,
        name: item.name,
        ...item.env,
      });
    }
    sound.playChime([523.25, 659.25, 783.99]);
  }

  ui.closeSheet();
  ui.setPreviewBanner(activePreview);
}

function stopItemPreview({ reopenSheet = false } = {}) {
  const prev = activePreview;
  if (!prev) return;
  activePreview = null;
  restoreFromStore();
  ui.setPreviewBanner(null);
  if (reopenSheet && prev.returnSheet) {
    if (prev.returnSubtab) ui.styleSubtab = prev.returnSubtab;
    ui.openSheet(prev.returnSheet);
  }
}

function unlockPreviewedItem() {
  const prev = activePreview;
  if (!prev) return;
  const { type, id } = prev;
  let res = null;
  if (type === 'cat') res = store.unlockOrEquipCat(id);
  else if (type === 'hat') res = store.unlockOrEquipHat(id);
  else if (type === 'fish') res = store.unlockOrEquipFish(id);
  else if (type === 'bowl') res = store.unlockOrEquipBowl(id);
  else if (type === 'decor') res = store.unlockOrToggleDecor(id);
  else if (type === 'scene') res = store.unlockOrEnterScene(id);

  if (res?.ok) {
    activePreview = null;
    ui.setPreviewBanner(null);
    restoreFromStore();
    sound.playChime([587.33, 739.99, 880, 1174.66]);
    haptic([14, 35, 18]);
    if (type === 'fish') sound.playScalePreview(prev.item.soundProfile);
    if (type === 'bowl') sound.playBowlScalePreview(prev.item.soundProfile);
  }
}

const monkRhythm = new MonkRhythmSequencer({
  onStrike: ({ instrument, velocity }) => {
    if (!store.state.autoChant || store.state.mode !== 'solo') return;
    if (instrument === 'bowl') {
      handleBowlStrike(null, null, { isAuto: true, velocity });
    } else {
      handleBonk(null, null, { isAuto: true, velocity });
    }
  },
});

function syncAutoChant() {
  monkRhythm.setConfig(store.getAutoConfig());
  if (store.state.autoChant && store.state.mode === 'solo') {
    monkRhythm.start();
  } else {
    monkRhythm.stop();
  }
}

function syncSequencer() {
  const s = store.state;
  const shouldPlay = s.mode === 'band' && s.bandSubMode === 'song' && s.bandPlaying;
  sequencer.setTempoScale(s.bandTempo);
  const song = store.getSelectedSong();
  if (sequencer.song?.id !== song.id) {
    sequencer.setSong(song);
  }
  if (shouldPlay) {
    sequencer.play();
  } else {
    sequencer.pause();
  }
  diorama.setBandSongPlaying(shouldPlay);
}

// ==================== SLEEP & ASMR LIFECYCLE ====================
function buildAsmrConfig() {
  const s = store.state;
  const cfg = store.getSleepConfig();
  const fish = store.getFish();
  const bowl = store.getBowl();
  return {
    sceneId: s.activeScene,
    catId: s.equippedCat,
    fishProfile: fish.soundProfile,
    fishNoteIndex: fish.noteIndex,
    fishEnabled: cfg.fishEnabled,
    fishVolume: cfg.fishVolume ?? 1.0,
    fishBpm: cfg.fishBpm,
    fishSlowDown: cfg.fishSlowDown,
    bowlProfile: bowl.soundProfile,
    bowlEnabled: cfg.bowlEnabled !== false,
    bowlVolume: cfg.bowlVolume ?? 1.0,
    bowlEvery: cfg.bowlEvery ?? 6,
    sceneLayerVolumes: cfg.sceneLayerVolumes || {},
    ambientOn: Boolean(s.ambientOn),
  };
}

function formatClockNow() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

async function requestWakeLock() {
  await setScreenKeepOn(true);
}

function releaseWakeLock() {
  setScreenKeepOn(false);
}

function pushSleepReadout() {
  let timerText = '';
  if (sleepTimerSettingMin > 0) {
    timerText = sleepTimerEnded ? ui.t('sleepTimerEnded') : formatCountdown(sleepTimerRemainingSec);
  }
  ui.updateSleepReadout({
    clockText: formatClockNow(),
    timerText,
    timerEnded: sleepTimerEnded,
    dreamMerit: dreamMeritEarned,
    breathPhase: diorama.sleepBreathPhase || 0,
    isDeepSleep: Boolean(asmr.inDeepSleep || sleepTimerEnded),
    rateMult: asmr.getSleepRateMultiplier(),
    effectiveBpm: asmr.getEffectiveBpm(),
  });
}

function enterSleepMode() {
  const cfg = store.getSleepConfig();
  sleepElapsedSec = 0;
  dreamMeritEarned = 0;
  sleepTimerEnded = false;
  sleepTimerSettingMin = cfg.timerMinutes || 0;
  sleepTimerRemainingSec = sleepTimerSettingMin * 60;
  const debugTimerSec = Number(new URLSearchParams(window.location.search).get('sleepTimerSec') || 0);
  if (debugTimerSec > 0) {
    sleepTimerSettingMin = Math.max(sleepTimerSettingMin, 1);
    sleepTimerRemainingSec = debugTimerSec;
  }

  diorama.setSleepLying(false);
  diorama.setSleepFishActive(cfg.fishEnabled || cfg.bowlEnabled !== false);
  asmr.start(buildAsmrConfig());
  requestWakeLock();
  pushSleepReadout();
  ui.resetSleepHudAutoHide();

  if (sleepTickTimer) clearInterval(sleepTickTimer);
  sleepTickTimer = window.setInterval(() => {
    if (store.state.mode !== 'sleep') return;
    sleepElapsedSec += 1;

    // Gentle overnight Dream Merit (+2 per minute while resting)
    if (!sleepTimerEnded && sleepElapsedSec > 0 && sleepElapsedSec % 60 === 0) {
      dreamMeritEarned += store.awardDreamMerit(2);
    }

    // Sleep timer countdown + smooth 30-second fade-out -> dim screen & curl cat into lying sleep motion!
    if (sleepTimerSettingMin > 0 && !sleepTimerEnded) {
      sleepTimerRemainingSec = Math.max(0, sleepTimerRemainingSec - 1);
      if (sleepTimerRemainingSec <= 30 && sleepTimerRemainingSec > 0) {
        asmr.setFadeMultiplier(sleepTimerRemainingSec / 30);
      } else if (sleepTimerRemainingSec === 0) {
        sleepTimerEnded = true;
        asmr.stop();
        diorama.setSleepLying(true);
        ui.setSleepDimmed(true);
      }
    }

    pushSleepReadout();
  }, 1000);
}

function exitSleepMode() {
  asmr.stop({ keepAmbient: store.state.ambientOn });
  if (sleepTickTimer) {
    clearInterval(sleepTickTimer);
    sleepTickTimer = null;
  }
  releaseWakeLock();
  diorama.setSleepLying(false);
  ui.setSleepDimmed(false);

  if (dreamMeritEarned > 0) {
    const earned = dreamMeritEarned;
    dreamMeritEarned = 0;
    const anchor = diorama.getMokugyoScreenPosition();
    const toast = ui.t('sleepDreamToast').replace('{merit}', String(earned));
    ui.spawnFloatingText(toast, anchor.x, anchor.y - 46, 'is-double');
    ui.bumpMerit();
  }
}

document.addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden';
  if (hidden) {
    diorama.setPaused(true);
    monkRhythm.stop();
    if (IS_XHS_BUILD) {
      sound.pauseAllLocalAudio();
      if (store.state.mode === 'sleep') {
        asmr.stop({ keepAmbient: false });
      } else if (store.state.ambientOn) {
        asmr.setAmbientActive(false);
      }
      if (sound.ctx && sound.ctx.state === 'running') {
        sound.ctx.suspend().catch(() => {});
      }
    }
  } else {
    diorama.setPaused(false);
    if (IS_XHS_BUILD) {
      if (sound.ctx && sound.ctx.state === 'suspended') {
        sound.ctx.resume().catch(() => {});
      }
      if (store.state.mode === 'sleep' && !sleepTimerEnded) {
        asmr.start(buildAsmrConfig());
      } else if (store.state.ambientOn && store.state.soundOn) {
        asmr.setAmbientActive(true, buildAsmrConfig());
      }
    }
    syncAutoChant();
    if (store.state.mode === 'sleep') {
      requestWakeLock();
    }
  }
});

// Initial 3D scene hydration from saved state (dev-only inspection hooks disabled in XHS production build)
let devInitialMode = null;
if (!IS_XHS_BUILD && import.meta.env.DEV) {
  const params = new URLSearchParams(window.location.search);
  const previewId = params.get('preview');
  const placeAll = params.get('placeAll');
  const previewHat = params.get('hat');
  const previewMode = params.get('mode');
  if (previewId) {
    store.state.activeScene = previewId;
    store.state.useSceneEnv = true;
  }
  if (placeAll === '1') {
    store.state.placedDecor = [...store.state.unlockedDecor];
  }
  if (previewHat) {
    store.state.equippedHat = previewHat;
  }
  if (previewMode === 'sleep' || previewMode === 'band') {
    devInitialMode = previewMode;
  }
  if (previewId || placeAll === '1' || previewHat) {
    ui.renderAll();
  }
}
const initialFish = store.getFish();
const initialBowl = store.getBowl();
sound.ensureSampleLoaded(`fish:${initialFish.soundProfile}`);
sound.ensureSampleLoaded(`bowl:${initialBowl.soundProfile}`);
diorama.setSceneTheme(store.getActiveScene());
diorama.setCat(store.getCat(), store.state.equippedHat);
diorama.setMokugyo(initialFish);
diorama.setAlmsBowl(initialBowl);
diorama.setPlacedDecor(store.state.placedDecor);
diorama.setAtmosphere(store.getAtmosphere());
sound.setSoundOn(store.state.soundOn);
sequencer.setSong(store.getSelectedSong());

// Resume saved scene background soundscape smoothly on first user interaction
const resumeSceneAudioOnce = () => {
  if (store.state.mode === 'solo' && store.state.ambientOn && !asmr.ambientActive) {
    asmr.setAmbientActive(true, buildAsmrConfig());
  }
};
window.addEventListener('pointerdown', resumeSceneAudioOnce, { once: true });
window.addEventListener('keydown', resumeSceneAudioOnce, { once: true });

// React to store updates
let lastMode = store.state.mode;
store.subscribe((state, event, payload) => {
  if (activePreview && ['cat', 'hat', 'fish', 'bowl', 'decor', 'scene', 'mode'].includes(event)) {
    activePreview = null;
    ui.setPreviewBanner(null);
    restoreFromStore();
  }
  ui.renderAll(event);
  if (activePreview && event === 'tap') {
    ui.setPreviewBanner(activePreview);
  }

  if (event === 'cat') {
    diorama.setCat(store.getCat(), state.equippedHat);
    if (state.mode === 'sleep' || state.ambientOn) asmr.syncConfig(buildAsmrConfig());
  } else if (event === 'hat') {
    diorama.setHat(state.equippedHat);
    diorama.syncBandHats(state.equippedHat, state.unlockedHats);
  } else if (event === 'fish') {
    const fish = store.getFish();
    sound.ensureSampleLoaded(`fish:${fish.soundProfile}`);
    diorama.setMokugyo(fish);
    if (state.mode === 'sleep') asmr.syncConfig(buildAsmrConfig());
  } else if (event === 'bowl') {
    const bowl = store.getBowl();
    sound.ensureSampleLoaded(`bowl:${bowl.soundProfile}`);
    diorama.setAlmsBowl(bowl);
    if (state.mode === 'sleep') asmr.syncConfig(buildAsmrConfig());
  } else if (event === 'decor') {
    diorama.setPlacedDecor(state.placedDecor);
  } else if (event === 'atmosphere') {
    diorama.setAtmosphere(store.getAtmosphere());
  } else if (event === 'scene') {
    diorama.setSceneTheme(store.getActiveScene());
    diorama.setAtmosphere(store.getAtmosphere());
    if (state.mode === 'sleep') {
      asmr.syncConfig(buildAsmrConfig());
      pushSleepReadout();
    } else if (state.ambientOn) {
      asmr.setAmbientActive(true, buildAsmrConfig());
    }
  } else if (event === 'mode') {
    const prevMode = lastMode;
    lastMode = state.mode;
    diorama.setMode(state.mode, {
      cats: CATS,
      fishSkins: FISH_SKINS,
      bowlSkins: BOWL_SKINS,
      seatOrder: state.bandSeatOrder,
      equippedHat: state.equippedHat,
      unlockedHats: state.unlockedHats,
    });
    syncAutoChant();
    syncSequencer();
    if (state.mode === 'sleep' && prevMode !== 'sleep') {
      enterSleepMode();
    } else if (state.mode !== 'sleep' && prevMode === 'sleep') {
      exitSleepMode();
    }
  } else if (event === 'sleepConfig') {
    if (state.mode === 'sleep') {
      const cfg = store.getSleepConfig();
      diorama.setSleepFishActive(cfg.fishEnabled || cfg.bowlEnabled !== false);
      const timerChanged = (cfg.timerMinutes || 0) !== sleepTimerSettingMin;
      if (timerChanged) {
        sleepTimerSettingMin = cfg.timerMinutes || 0;
        sleepTimerRemainingSec = sleepTimerSettingMin * 60;
        if (sleepTimerEnded) {
          sleepTimerEnded = false;
          diorama.setSleepLying(false);
          ui.setSleepDimmed(false);
          diorama.setSleepFishActive(cfg.fishEnabled || cfg.bowlEnabled !== false);
          asmr.start(buildAsmrConfig());
        } else {
          asmr.setFadeMultiplier(1.0);
        }
      }
      asmr.syncConfig(buildAsmrConfig());
      pushSleepReadout();
    } else if (state.ambientOn) {
      asmr.syncConfig(buildAsmrConfig());
    }
  } else if (event === 'bandSeats') {
    diorama.syncBandSeats(CATS, state.bandSeatOrder, state.equippedHat, state.unlockedHats);
    sound.playChime([523.25, 659.25, 783.99]);
  } else if (event === 'bandSubMode' || event === 'bandSong' || event === 'bandPlaying' || event === 'bandTempo') {
    syncSequencer();
  } else if (event === 'sound') {
    sound.setSoundOn(state.soundOn);
    asmr.syncSoundEnabled(state.soundOn);
  } else if (event === 'ambient') {
    asmr.setAmbientActive(state.ambientOn, buildAsmrConfig());
  } else if (event === 'hydrate') {
    const fish = store.getFish();
    const bowl = store.getBowl();
    sound.ensureSampleLoaded(`fish:${fish.soundProfile}`);
    sound.ensureSampleLoaded(`bowl:${bowl.soundProfile}`);
    diorama.setSceneTheme(store.getActiveScene());
    diorama.setCat(store.getCat(), state.equippedHat);
    diorama.setMokugyo(fish);
    diorama.setAlmsBowl(bowl);
    diorama.setAtmosphere(store.getAtmosphere());
    sound.setSoundOn(state.soundOn);
    asmr.syncSoundEnabled(state.soundOn);
  } else if (event === 'auto') {
    syncAutoChant();
  } else if (event === 'autoConfig') {
    monkRhythm.setConfig(store.getAutoConfig());
  }
});

// Dismiss static first-screen boot splash smoothly once scene & UI are mounted
const bootSplash = document.getElementById('boot-splash');
if (bootSplash) {
  bootSplash.classList.add('is-ready');
  window.setTimeout(() => {
    if (bootSplash.parentNode) bootSplash.parentNode.removeChild(bootSplash);
  }, 360);
}

if (devInitialMode) {
  store.setMode(devInitialMode);
}

// Keyboard support: Spacebar in Solo; Keys 1-7 or A-J in Band Mode!
const BAND_KEY_MAP = {
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Digit4: 3,
  Digit5: 4,
  Digit6: 5,
  Digit7: 6,
  KeyA: 0,
  KeyS: 1,
  KeyD: 2,
  KeyF: 3,
  KeyG: 4,
  KeyH: 5,
  KeyJ: 6,
};

window.addEventListener('keydown', (e) => {
  if (document.activeElement?.tagName === 'INPUT') return;

  if (store.state.mode === 'band') {
    if (e.code in BAND_KEY_MAP && !e.repeat) {
      e.preventDefault();
      handleBandNote(BAND_KEY_MAP[e.code], { isAuto: false });
    } else if (e.code === 'KeyZ' && !e.repeat) {
      e.preventDefault();
      store.setBandOctave((store.state.bandOctave || 0) - 1);
    } else if (e.code === 'KeyX' && !e.repeat) {
      e.preventDefault();
      store.setBandOctave((store.state.bandOctave || 0) + 1);
    } else if (e.code === 'KeyI' && !e.repeat) {
      e.preventDefault();
      store.cycleBandInstrument();
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (store.state.bandSubMode === 'song') {
        store.setBandPlaying(!store.state.bandPlaying);
      }
    }
    return;
  }

  if (e.code === 'Space') {
    e.preventDefault();
    handleBonk();
  } else if (e.code === 'KeyB' && !e.repeat) {
    e.preventDefault();
    handleBowlStrike();
  }
});

window.__meowkugyo = { store, diorama, sound, asmr, ui, sequencer, monkRhythm };
