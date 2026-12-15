import './style.css';
import { BAND_SCALE_NOTES, CATS, FISH_SKINS, formatNoteLabel } from './data/catalog.js';
import { GameStore } from './state/store.js';
import { SoundEngine } from './audio/soundEngine.js';
import { BandSequencer } from './audio/bandSequencer.js';
import { DioramaScene } from './scene/DioramaScene.js';
import { AppUI } from './ui/appUI.js';

const store = new GameStore();
const sound = new SoundEngine();

let autoTimer = null;

function haptic(ms = 12) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch {
    // Ignore on unsupported mobile browsers
  }
}

function handleBonk(clientX = null, clientY = null, { isAuto = false } = {}) {
  if (store.state.mode === 'band') return;
  ui.hideTapHint();
  const cat = store.getCat();
  const fish = store.getFish();
  const withSakura = store.isAtHome() && store.state.placedDecor.includes('sakura');

  const emitBonkFeedback = () => {
    const result = store.registerTap({ isAuto });
    sound.playMokugyoNote(fish.soundProfile, fish.noteIndex, { overtone: cat.bowlOvertone });
    if (!isAuto) haptic(result.isDouble ? [12, 40, 14] : 10);

    const anchor = diorama.getMokugyoScreenPosition();
    const fx = clientX !== null ? anchor.x * 0.65 + clientX * 0.35 : anchor.x;
    const fy = clientY !== null ? Math.min(anchor.y, clientY - 16) : anchor.y;

    const wishText = store.getWishLabel(result.gained);
    ui.spawnFloatingText(wishText, fx, fy, result.isDouble ? 'is-double' : '');

    if (result.isDouble) {
      setTimeout(() => {
        diorama.triggerBonk({ isDouble: true, withSakura });
        sound.playMokugyoNote(fish.soundProfile, fish.noteIndex, { overtone: cat.bowlOvertone, velocity: 0.92 });
      }, 125);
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

function handlePet(clientX = null, clientY = null) {
  if (store.state.mode === 'band') return;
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
  { isAuto = false, octave = null, durationSec = 0.56, velocity = null, clientX = null, clientY = null } = {}
) {
  if (store.state.mode !== 'band') return;
  ui.hideTapHint();

  const idx = ((noteIndex % 7) + 7) % 7;
  const resolvedOctave = octave !== null ? octave : (isAuto ? 0 : store.state.bandOctave || 0);
  const fish = store.getBandFishForSlot(idx);
  const cat = store.getBandCatForSlot(idx);
  const withSakura = store.isAtHome() && store.state.placedDecor.includes('sakura');

  // Fixed pitch belongs to THIS wooden fish (Do..Ti), played with its clean marimba-mokugyo voice!
  sound.playMokugyoNote(fish.soundProfile, idx, {
    octave: resolvedOctave,
    durationSec,
    overtone: cat.bowlOvertone,
    velocity: velocity ?? (isAuto ? 0.88 : 1.0),
  });
  diorama.triggerBandBonk(idx, { withSakura });
  ui.pulseBandPad(idx);
  if (!isAuto) haptic(10);

  store.registerBandNote({ isAuto });
  ui.bumpMerit();

  const anchor = diorama.getBandCatScreenPosition(idx);
  const fx = clientX !== null ? anchor.x * 0.6 + clientX * 0.4 : anchor.x;
  const fy = clientY !== null ? Math.min(anchor.y, clientY - 12) : anchor.y;
  const noteGlyph = idx % 2 === 0 ? '♪' : '♫';
  const label = formatNoteLabel(idx, resolvedOctave);
  ui.spawnFloatingText(`${noteGlyph} ${label}`, fx, fy, 'is-note');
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
  onPet: (x, y) => handlePet(x, y),
  onBandTap: (noteIndex, x, y) => handleBandNote(noteIndex, { isAuto: false, clientX: x, clientY: y }),
});

const ui = new AppUI(store, {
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
    setTimeout(() => {
      sound.playScalePreview(fish.soundProfile);
    }, 90);
  },
});

function syncAutoChant() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
  if (store.state.autoChant && store.state.mode === 'solo') {
    autoTimer = window.setInterval(() => {
      handleBonk(null, null, { isAuto: true });
    }, 920);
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

// Initial 3D scene hydration from saved state (plus dev-only ?preview=<sceneId>&placeAll=1&hat=<id> inspection hooks)
if (import.meta.env.DEV) {
  const params = new URLSearchParams(window.location.search);
  const previewId = params.get('preview');
  const placeAll = params.get('placeAll');
  const previewHat = params.get('hat');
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
  if (previewId || placeAll === '1' || previewHat) {
    ui.renderAll();
  }
}
diorama.setSceneTheme(store.getActiveScene());
diorama.setCat(store.getCat(), store.state.equippedHat);
diorama.setMokugyo(store.getFish());
diorama.setPlacedDecor(store.state.placedDecor);
diorama.setAtmosphere(store.getAtmosphere());
sound.setSoundOn(store.state.soundOn);
sound.setAmbientOn(store.state.ambientOn);
sequencer.setSong(store.getSelectedSong());

// React to store updates
store.subscribe((state, event, payload) => {
  ui.renderAll();

  if (event === 'cat') {
    diorama.setCat(store.getCat(), state.equippedHat);
    if (payload?.justUnlockedBand) {
      sound.playChime([523.25, 659.25, 783.99, 1046.5, 1318.5]);
      const anchor = diorama.getMokugyoScreenPosition();
      ui.spawnFloatingText(ui.t('bandUnlockReady'), anchor.x, anchor.y - 60, 'is-double');
    }
  } else if (event === 'hat') {
    diorama.setHat(state.equippedHat);
    diorama.syncBandHats(state.equippedHat, state.unlockedHats);
  } else if (event === 'fish') {
    diorama.setMokugyo(store.getFish());
  } else if (event === 'decor') {
    diorama.setPlacedDecor(state.placedDecor);
  } else if (event === 'atmosphere') {
    diorama.setAtmosphere(store.getAtmosphere());
  } else if (event === 'scene') {
    diorama.setSceneTheme(store.getActiveScene());
    diorama.setAtmosphere(store.getAtmosphere());
  } else if (event === 'mode') {
    diorama.setMode(state.mode, {
      cats: CATS,
      fishSkins: FISH_SKINS,
      seatOrder: state.bandSeatOrder,
      equippedHat: state.equippedHat,
      unlockedHats: state.unlockedHats,
    });
    syncAutoChant();
    syncSequencer();
  } else if (event === 'bandSeats') {
    diorama.syncBandSeats(CATS, state.bandSeatOrder, state.equippedHat, state.unlockedHats);
    sound.playChime([523.25, 659.25, 783.99]);
  } else if (event === 'bandSubMode' || event === 'bandSong' || event === 'bandPlaying' || event === 'bandTempo') {
    syncSequencer();
  } else if (event === 'sound') {
    sound.setSoundOn(state.soundOn);
  } else if (event === 'ambient') {
    sound.setAmbientOn(state.ambientOn);
  } else if (event === 'auto') {
    syncAutoChant();
  }
});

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
  }
});

window.__meowkugyo = { store, diorama, sound, ui, sequencer };
