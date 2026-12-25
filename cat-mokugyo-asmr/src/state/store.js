import {
  ATMOSPHERES,
  BAND_REQUIRED_CATS,
  BAND_SCALE_NOTES,
  BAND_SONGS,
  BOWL_SKINS,
  CATS,
  FISH_SKINS,
  FORTUNES,
  FORTUNE_GOAL,
  HATS,
  HOME_SCENE,
  SCENES,
  SHRINE_DECOR,
  WISH_PRESETS,
  getSceneById,
} from '../data/catalog.js';
import { IS_XHS_BUILD, xhsGetStorage, xhsSetStorage } from '../platform/xhsBridge.js';

const STORAGE_KEY = 'meowkugyo_save_v2';
const UNLOCK_ALL_SHOWCASE = false; // Normal Merit progression from the beginning

function applyShowcaseUnlocks(state) {
  if (!UNLOCK_ALL_SHOWCASE) return state;
  return {
    ...state,
    merit: Math.max(state.merit || 0, 99999),
    fortuneCharge: FORTUNE_GOAL,
    unlockedCats: CATS.map((c) => c.id),
    unlockedHats: HATS.map((h) => h.id),
    unlockedFish: FISH_SKINS.map((f) => f.id),
    unlockedBowls: BOWL_SKINS.map((b) => b.id),
    unlockedDecor: SHRINE_DECOR.map((d) => d.id),
    unlockedScenes: ['home', ...SCENES.map((s) => s.id)],
    collectedFortunes: FORTUNES.map((f) => f.id),
  };
}

const DEFAULT_BAND_SEAT_ORDER = [0, 1, 2, 4, 3, 5, 6];
export const MIN_FISH_BPM = 20;
export const MAX_FISH_BPM = 60; // Max 1.0s per knock (60 BPM) // Front 4 smaller cats (Do–Fa), Back 3 larger cats (Sol–Ti)
const BACK_ROW_LARGE_CAT_INDICES = new Set([3, 5, 6]); // Yuki (1.12), Maine Coon (1.28), Maneki (1.06)

function normalizeBandSeatOrder(order) {
  if (!Array.isArray(order) || order.length !== 7) {
    return [...DEFAULT_BAND_SEAT_ORDER];
  }
  const unique = new Set(order);
  if (unique.size !== 7) return [...DEFAULT_BAND_SEAT_ORDER];
  const front = order.slice(0, 4);
  const back = order.slice(4, 7);
  const allLargeInBack = back.every((idx) => BACK_ROW_LARGE_CAT_INDICES.has(idx));
  if (allLargeInBack) return [...order];
  // Keep larger cats in the back row (slots 4..6) and smaller cats in the front row (slots 0..3)
  const sortedFront = order.filter((idx) => !BACK_ROW_LARGE_CAT_INDICES.has(idx));
  const sortedBack = order.filter((idx) => BACK_ROW_LARGE_CAT_INDICES.has(idx));
  if (sortedFront.length === 4 && sortedBack.length === 3) {
    // Center the giant Maine Coon (5) in the middle back seat when upgrading legacy default [0..6]
    const isLegacyDefault = order.every((v, i) => v === i);
    return isLegacyDefault ? [...DEFAULT_BAND_SEAT_ORDER] : [...sortedFront, ...sortedBack];
  }
  return [...DEFAULT_BAND_SEAT_ORDER];
}

const DEFAULT_STATE = {
  lang: 'en',
  merit: 0,
  totalTaps: 0,
  fortuneCharge: 0,
  equippedCat: 'mikan',
  equippedHat: 'none',
  equippedFish: 'camphor',
  equippedBowl: 'brass_temple',
  atmosphere: 'sunset',
  unlockedCats: ['mikan'],
  unlockedHats: ['none'],
  unlockedFish: ['camphor'],
  unlockedBowls: ['brass_temple'],
  unlockedDecor: [],
  placedDecor: [],
  unlockedScenes: ['home', ...SCENES.map((s) => s.id)],
  activeScene: 'home',
  useSceneEnv: true,
  collectedFortunes: [],
  wishPresetId: 'merit',
  customWish: '',
  soundOn: true,
  ambientOn: false,
  autoChant: false,
  autoConfig: {
    fishEnabled: true,
    fishVolume: 1.0,
    fishBpm: 54,
    bowlEnabled: true,
    bowlVolume: 1.0,
    bowlEvery: 12,
  },
  // Band Mode state
  mode: 'solo', // 'solo' | 'band' | 'sleep'
  bandSubMode: 'free', // 'free' | 'song'
  bandSeatOrder: [...DEFAULT_BAND_SEAT_ORDER], // Front 4 smaller cats (Do–Fa), Back 3 larger cats (Sol–Ti)
  bandOctave: 0, // -1 (Low) | 0 (Mid) | +1 (High) for Free Play
  bandInstrument: 'both', // 'fish' | 'bowl' | 'both'
  selectedSongId: 'twinkle_zen',
  bandTempo: 1.0,
  bandPlaying: false,
  // Sleep / ASMR Mode state
  sleepConfig: {
    fishEnabled: true,
    fishVolume: 1.0,
    fishBpm: 32,
    fishSlowDown: true,
    bowlEnabled: true,
    bowlVolume: 1.0,
    bowlEvery: 6,
    sleepRhythmV2: true,
    sleepLoudnessParityV1: true,
    sceneVolume: 0.58,
    sceneLayerVolumes: {},
    propVolumes: {
      cat_purr: 0.55,
      campfire: 0.45,
      water_brook: 0.35,
      tea_steam: 0.0,
      vinyl_crackle: 0.0,
      wind_chimes: 0.25,
      temple_pink: 0.3,
    },
    timerMinutes: 0, // 0 = All Night (∞), 15, 30, 60, 90
  },
};

function detectDefaultLang() {
  if (IS_XHS_BUILD) return 'zh';
  try {
    const navLang = (navigator.language || 'en').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

export class GameStore {
  constructor() {
    this.listeners = new Set();
    this._saveTimer = null;
    this.state = this.load();
    this.combo = 0;
    this.lastTapMs = 0;
    if (IS_XHS_BUILD) {
      this._hydrateFromXhsStorage();
    }
  }

  _normalizeLoadedState(parsed) {
    if (!parsed || typeof parsed !== 'object') {
      return applyShowcaseUnlocks({ ...DEFAULT_STATE, lang: detectDefaultLang() });
    }
    const unlockedScenes = ['home', ...SCENES.map((s) => s.id)];
    const activeScene = unlockedScenes.includes(parsed.activeScene) ? parsed.activeScene : 'home';
    const rawFish = Array.isArray(parsed.unlockedFish) ? parsed.unlockedFish : ['camphor'];
    const hadRosewoodEquipped = parsed.equippedFish === 'rosewood';
    const migratedFishSet = new Set(rawFish.filter((id) => id !== 'rosewood'));
    migratedFishSet.add('camphor');
    if (hadRosewoodEquipped) {
      migratedFishSet.add('sandstone');
    }
    const unlockedFish = Array.from(migratedFishSet);
    const equippedFish = hadRosewoodEquipped
      ? 'sandstone'
      : FISH_SKINS.some((f) => f.id === parsed.equippedFish)
        ? parsed.equippedFish
        : 'camphor';
    const unlockedBowls = Array.isArray(parsed.unlockedBowls) && parsed.unlockedBowls.length > 0
      ? parsed.unlockedBowls
      : ['brass_temple'];
    const equippedBowl = BOWL_SKINS.some((b) => b.id === parsed.equippedBowl)
      ? parsed.equippedBowl
      : 'brass_temple';
    const bandSeatOrder = normalizeBandSeatOrder(parsed.bandSeatOrder);

    const rawCats = Array.isArray(parsed.unlockedCats) ? parsed.unlockedCats : ['mikan'];
    const migrateCatId = (id) => (id === 'matcha' || id === 'lihua' ? 'persian' : id === 'chai' ? 'mainecoon' : id);
    const unlockedCats = Array.from(new Set(rawCats.map(migrateCatId)));
    const equippedCat = migrateCatId(parsed.equippedCat || 'mikan');

    const rawAuto = parsed.autoConfig || {};
    const rawSleep = parsed.sleepConfig || {};
    const sharedFishBpm = Math.max(
      MIN_FISH_BPM,
      Math.min(MAX_FISH_BPM, Math.round(Number(rawAuto.fishBpm ?? DEFAULT_STATE.autoConfig.fishBpm) || 54))
    );
    const sharedBowlEvery = Math.max(
      2,
      Math.min(24, Math.round(Number(rawAuto.bowlEvery ?? rawSleep.bowlEvery ?? DEFAULT_STATE.autoConfig.bowlEvery) || 12))
    );
    const hasParityMigration = Boolean(rawSleep.sleepLoudnessParityV1);
    const clampVol = (v, fallback = 1.0) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
    };
    const sharedFishVolume = hasParityMigration
      ? clampVol(rawAuto.fishVolume ?? rawSleep.fishVolume, 1.0)
      : 1.0;
    const sharedBowlVolume = hasParityMigration
      ? clampVol(rawAuto.bowlVolume ?? rawSleep.bowlVolume, 1.0)
      : 1.0;

    const sharedAuto = {
      ...DEFAULT_STATE.autoConfig,
      ...rawAuto,
      fishEnabled: rawAuto.fishEnabled !== false,
      fishVolume: sharedFishVolume,
      fishBpm: sharedFishBpm,
      bowlEnabled: rawAuto.bowlEnabled !== false,
      bowlVolume: sharedBowlVolume,
      bowlEvery: sharedBowlEvery,
    };

    const migratedSleep = {
      ...DEFAULT_STATE.sleepConfig,
      ...rawSleep,
      fishEnabled: sharedAuto.fishEnabled,
      fishVolume: sharedAuto.fishVolume,
      fishBpm: sharedAuto.fishBpm,
      bowlEnabled: sharedAuto.bowlEnabled,
      bowlVolume: sharedAuto.bowlVolume,
      bowlEvery: sharedAuto.bowlEvery,
      sleepRhythmV2: true,
      sleepLoudnessParityV1: true,
      propVolumes: { ...DEFAULT_STATE.sleepConfig.propVolumes, ...(rawSleep.propVolumes || {}) },
    };

    return applyShowcaseUnlocks({
      ...DEFAULT_STATE,
      ...parsed,
      autoConfig: sharedAuto,
      sleepConfig: migratedSleep,
      equippedCat,
      unlockedCats,
      equippedHat: 'none',
      unlockedHats: ['none'],
      equippedFish,
      unlockedFish,
      unlockedBowls,
      equippedBowl,
      unlockedDecor: [],
      placedDecor: [],
      unlockedScenes,
      activeScene,
      bandSeatOrder,
      collectedFortunes: Array.isArray(parsed.collectedFortunes) ? parsed.collectedFortunes : [],
      autoChant: false,
      mode: 'solo',
      bandPlaying: false,
    });
  }

  _hydrateFromXhsStorage() {
    xhsGetStorage(STORAGE_KEY).then((parsed) => {
      if (!parsed || typeof parsed !== 'object') return;
      const hydrated = this._normalizeLoadedState(parsed);
      // Merge merit non-destructively in case user already tapped before async hydration resolved
      hydrated.merit = Math.max(hydrated.merit || 0, this.state.merit || 0);
      hydrated.totalTaps = Math.max(hydrated.totalTaps || 0, this.state.totalTaps || 0);
      this.state = hydrated;
      for (const fn of this.listeners) {
        fn(this.state, 'hydrate', null);
      }
    });
  }

  load() {
    if (__XHS_MINITOOL__) {
      return applyShowcaseUnlocks({ ...DEFAULT_STATE, lang: detectDefaultLang() });
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return applyShowcaseUnlocks({ ...DEFAULT_STATE, lang: detectDefaultLang() });
      }
      return this._normalizeLoadedState(JSON.parse(raw));
    } catch {
      return applyShowcaseUnlocks({ ...DEFAULT_STATE, lang: detectDefaultLang() });
    }
  }

  save() {
    const toPersist = {
      ...this.state,
      autoChant: false,
      mode: 'solo',
      bandPlaying: false,
    };
    if (__XHS_MINITOOL__) {
      if (this._saveTimer) clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => {
        this._saveTimer = null;
        xhsSetStorage(STORAGE_KEY, toPersist);
      }, 280);
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch {
      // Ignore private browsing / quota issues gracefully
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = 'change', payload = null) {
    this.save();
    for (const fn of this.listeners) {
      fn(this.state, event, payload);
    }
  }

  getCat() {
    return CATS.find((c) => c.id === this.state.equippedCat) || CATS[0];
  }

  getFish(id = null) {
    const targetId = id || this.state.equippedFish;
    return FISH_SKINS.find((f) => f.id === targetId) || FISH_SKINS[0];
  }

  getBowl(id = null) {
    const targetId = id || this.state.equippedBowl;
    return BOWL_SKINS.find((b) => b.id === targetId) || BOWL_SKINS[0];
  }

  getBandFishForSlot(noteIndex) {
    const note = BAND_SCALE_NOTES[((noteIndex % 7) + 7) % 7];
    return this.getFish(note.fishId);
  }

  getBandBowlForSlot(noteIndex) {
    const note = BAND_SCALE_NOTES[((noteIndex % 7) + 7) % 7];
    return this.getBowl(note.bowlId);
  }

  getBandCatForSlot(noteIndex) {
    const seatIdx = this.state.bandSeatOrder[((noteIndex % 7) + 7) % 7] ?? noteIndex;
    return CATS[seatIdx] || CATS[0];
  }

  getAtmosphere() {
    if (this.state.useSceneEnv) {
      const scene = this.getActiveScene();
      if (scene?.env) {
        return {
          id: `scene_${scene.id}`,
          emoji: scene.emoji,
          name: scene.name,
          ...scene.env,
        };
      }
    }
    return ATMOSPHERES.find((a) => a.id === this.state.atmosphere) || ATMOSPHERES[0];
  }

  getActiveScene() {
    return getSceneById(this.state.activeScene);
  }

  isAtHome() {
    return this.state.activeScene === 'home';
  }

  isSceneUnlocked(sceneId) {
    if (!sceneId || sceneId === 'home') return true;
    return this.state.unlockedScenes.includes(sceneId);
  }

  isBandUnlocked() {
    return this.state.unlockedCats.length >= BAND_REQUIRED_CATS;
  }

  getBandProgress() {
    return {
      unlocked: this.state.unlockedCats.length,
      required: BAND_REQUIRED_CATS,
      ready: this.isBandUnlocked(),
    };
  }

  getSceneCatalog(sceneId) {
    return {
      hats: HATS.filter((h) => h.sceneId === sceneId && h.id !== 'none'),
      decor: SHRINE_DECOR.filter((d) => d.sceneId === sceneId),
      fish: FISH_SKINS.filter((f) => f.sceneId === sceneId),
      bowls: BOWL_SKINS.filter((b) => b.sceneId === sceneId),
      songs: BAND_SONGS.filter((s) => s.sceneId === sceneId),
    };
  }

  getSelectedSong() {
    return BAND_SONGS.find((s) => s.id === this.state.selectedSongId) || BAND_SONGS[0];
  }

  isSongUnlocked(song) {
    return this.isSceneUnlocked(song?.sceneId);
  }

  getWishLabel(amount = 1) {
    const lang = this.state.lang;
    if (this.state.customWish && this.state.customWish.trim()) {
      return `${this.state.customWish.trim()} +${amount}`;
    }
    const preset = WISH_PRESETS.find((w) => w.id === this.state.wishPresetId) || WISH_PRESETS[0];
    const base = preset[lang] || preset.en;
    return `${base} +${amount}`;
  }

  getWishChipText() {
    const lang = this.state.lang;
    if (this.state.customWish && this.state.customWish.trim()) {
      return this.state.customWish.trim();
    }
    const preset = WISH_PRESETS.find((w) => w.id === this.state.wishPresetId) || WISH_PRESETS[0];
    const base = preset[lang] || preset.en;
    return preset.showAmount ? `${base} +${this.getCat().meritPerTap}` : base;
  }

  registerTap({ isAuto = false } = {}) {
    const now = performance.now();
    const cat = this.getCat();

    if (now - this.lastTapMs < 1350) {
      this.combo += 1;
    } else {
      this.combo = 1;
    }
    this.lastTapMs = now;

    const isDouble = !isAuto && cat.doubleChance > 0 && Math.random() < cat.doubleChance;
    const multiplier = isDouble ? 2 : 1;
    const comboBonus = this.combo > 0 && this.combo % 20 === 0 ? 3 : 0;
    const gained = cat.meritPerTap * multiplier + comboBonus;

    this.state.merit += gained;
    this.state.totalTaps += 1;
    const chargeGain = Math.ceil((isDouble ? 2 : 1) * cat.fortuneBonus);
    this.state.fortuneCharge = Math.min(FORTUNE_GOAL, this.state.fortuneCharge + chargeGain);

    const result = {
      gained,
      isDouble,
      combo: this.combo,
      comboMilestone: comboBonus > 0,
      fortuneReady: this.state.fortuneCharge >= FORTUNE_GOAL,
      isAuto,
    };
    this.emit('tap', result);
    return result;
  }

  registerBandNote({ isAuto = false } = {}) {
    const gained = isAuto ? 1 : 2;
    this.state.merit += gained;
    this.state.totalTaps += 1;
    this.state.fortuneCharge = Math.min(FORTUNE_GOAL, this.state.fortuneCharge + 1);
    const result = { gained, isAuto };
    this.emit('bandNote', result);
    return result;
  }

  registerPet() {
    this.state.merit += 2;
    this.state.fortuneCharge = Math.min(FORTUNE_GOAL, this.state.fortuneCharge + 2);
    this.emit('pet', { gained: 2 });
  }

  canDrawFortune() {
    return this.state.fortuneCharge >= FORTUNE_GOAL;
  }

  drawFortune() {
    if (!this.canDrawFortune()) return null;
    this.state.fortuneCharge = 0;

    const uncollected = FORTUNES.filter((f) => !this.state.collectedFortunes.includes(f.id));
    let picked;
    if (uncollected.length > 0 && Math.random() < 0.72) {
      picked = uncollected[Math.floor(Math.random() * uncollected.length)];
    } else {
      picked = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    }

    const isNew = !this.state.collectedFortunes.includes(picked.id);
    if (isNew) {
      this.state.collectedFortunes.push(picked.id);
    }
    this.state.merit += picked.reward;
    const payload = { fortune: picked, isNew };
    this.emit('fortune', payload);
    return payload;
  }

  toggleLanguage() {
    this.state.lang = this.state.lang === 'en' ? 'zh' : 'en';
    this.emit('lang');
  }

  toggleSound() {
    this.state.soundOn = !this.state.soundOn;
    this.emit('sound');
  }

  toggleAmbient() {
    this.state.ambientOn = !this.state.ambientOn;
    this.emit('ambient');
  }

  setAmbientOn(on) {
    const next = Boolean(on);
    if (this.state.ambientOn === next) return;
    this.state.ambientOn = next;
    this.emit('ambient');
  }

  toggleAutoChant() {
    this.state.autoChant = !this.state.autoChant;
    this.emit('auto');
  }

  setAtmosphere(id) {
    if (!ATMOSPHERES.some((a) => a.id === id)) return;
    this.state.atmosphere = id;
    this.state.useSceneEnv = false;
    this.emit('atmosphere', id);
  }

  cycleAtmosphere() {
    const idx = ATMOSPHERES.findIndex((a) => a.id === this.state.atmosphere);
    const next = ATMOSPHERES[(idx + 1) % ATMOSPHERES.length];
    this.setAtmosphere(next.id);
    return next;
  }

  setWishPreset(id) {
    this.state.wishPresetId = id;
    this.state.customWish = '';
    this.emit('wish');
  }

  setCustomWish(text) {
    const clean = text.trim().slice(0, 18);
    this.state.customWish = clean || '';
    this.emit('wish');
  }

  // ==================== WORLD SCENES & HOME ====================

  goHome() {
    this.state.activeScene = 'home';
    this.state.useSceneEnv = true;
    this.state.atmosphere = HOME_SCENE.defaultAtmosphere;
    this.emit('scene', 'home');
    return { ok: true, action: 'visited', scene: HOME_SCENE };
  }

  unlockOrEnterScene(sceneId) {
    if (sceneId === 'home') return this.goHome();
    const scene = SCENES.find((s) => s.id === sceneId);
    if (!scene) return { ok: false };

    if (this.state.unlockedScenes.includes(sceneId)) {
      this.state.activeScene = sceneId;
      this.state.useSceneEnv = true;
      if (scene.defaultAtmosphere) {
        this.state.atmosphere = scene.defaultAtmosphere;
      }
      this.emit('scene', sceneId);
      return { ok: true, action: 'visited', scene };
    }

    if (this.state.merit < scene.cost) return { ok: false, reason: 'funds' };
    this.state.merit -= scene.cost;
    this.state.unlockedScenes.push(sceneId);
    this.state.activeScene = sceneId;
    this.state.useSceneEnv = true;
    if (scene.defaultAtmosphere) {
      this.state.atmosphere = scene.defaultAtmosphere;
    }
    this.emit('scene', sceneId);
    return { ok: true, action: 'unlocked', scene };
  }

  // ==================== MODE CONTROLS (SOLO / BAND / SLEEP) ====================

  setMode(mode) {
    const nextMode = mode === 'band' ? 'band' : mode === 'sleep' ? 'sleep' : 'solo';
    if (nextMode === 'band' && !this.isBandUnlocked()) {
      return { ok: false, reason: 'locked' };
    }
    if (this.state.mode === nextMode) return { ok: true };
    this.state.mode = nextMode;
    if (nextMode === 'band' || nextMode === 'sleep') {
      this.state.autoChant = false;
      this.emit('auto');
    }
    if (nextMode !== 'band') {
      this.state.bandPlaying = false;
    }
    this.emit('mode', nextMode);
    return { ok: true };
  }

  getAutoConfig() {
    const base = DEFAULT_STATE.autoConfig;
    const cur = this.state.autoConfig || {};
    const rawFishVol = Number(cur.fishVolume);
    const rawBowlVol = Number(cur.bowlVolume);
    return {
      ...base,
      ...cur,
      fishEnabled: cur.fishEnabled !== false,
      fishVolume: Number.isFinite(rawFishVol) ? Math.max(0, Math.min(1, rawFishVol)) : base.fishVolume,
      fishBpm: Math.max(MIN_FISH_BPM, Math.min(MAX_FISH_BPM, Math.round(Number(cur.fishBpm) || base.fishBpm))),
      bowlEnabled: cur.bowlEnabled !== false,
      bowlVolume: Number.isFinite(rawBowlVol) ? Math.max(0, Math.min(1, rawBowlVol)) : base.bowlVolume,
      bowlEvery: Math.max(2, Math.min(24, Math.round(Number(cur.bowlEvery) || base.bowlEvery))),
    };
  }

  setAutoConfig(patch) {
    const cur = this.getAutoConfig();
    const next = {
      ...cur,
      ...patch,
      ...(patch.fishVolume !== undefined
        ? { fishVolume: Math.max(0, Math.min(1, Number(patch.fishVolume) || 0)) }
        : {}),
      ...(patch.bowlVolume !== undefined
        ? { bowlVolume: Math.max(0, Math.min(1, Number(patch.bowlVolume) || 0)) }
        : {}),
      ...(patch.fishBpm !== undefined
        ? { fishBpm: Math.max(MIN_FISH_BPM, Math.min(MAX_FISH_BPM, Math.round(Number(patch.fishBpm) || 54))) }
        : {}),
    };
    this.state.autoConfig = next;
    // Keep Sleep Mode's instrument volumes & knocking rate fields in sync with the single shared control
    const curSleep = this.state.sleepConfig || DEFAULT_STATE.sleepConfig;
    this.state.sleepConfig = {
      ...curSleep,
      fishEnabled: next.fishEnabled,
      fishVolume: next.fishVolume,
      fishBpm: next.fishBpm,
      bowlEnabled: next.bowlEnabled,
      bowlVolume: next.bowlVolume,
      bowlEvery: next.bowlEvery,
    };
    this.emit('autoConfig', this.getAutoConfig());
  }

  getSleepConfig() {
    const base = DEFAULT_STATE.sleepConfig;
    const cur = this.state.sleepConfig || {};
    const shared = this.getAutoConfig();
    return {
      ...base,
      ...cur,
      fishEnabled: shared.fishEnabled,
      fishVolume: shared.fishVolume,
      fishBpm: shared.fishBpm,
      bowlEnabled: shared.bowlEnabled,
      bowlVolume: shared.bowlVolume,
      bowlEvery: shared.bowlEvery,
      sceneLayerVolumes: { ...(cur.sceneLayerVolumes || {}) },
      propVolumes: { ...base.propVolumes, ...(cur.propVolumes || {}) },
    };
  }

  setSleepConfig(patch) {
    const cur = this.getSleepConfig();
    const nextShared = {
      ...this.getAutoConfig(),
      ...(patch.fishEnabled !== undefined ? { fishEnabled: Boolean(patch.fishEnabled) } : {}),
      ...(patch.fishVolume !== undefined
        ? { fishVolume: Math.max(0, Math.min(1, Number(patch.fishVolume) || 0)) }
        : {}),
      ...(patch.fishBpm !== undefined
        ? { fishBpm: Math.max(MIN_FISH_BPM, Math.min(MAX_FISH_BPM, Math.round(Number(patch.fishBpm) || 54))) }
        : {}),
      ...(patch.bowlEnabled !== undefined ? { bowlEnabled: Boolean(patch.bowlEnabled) } : {}),
      ...(patch.bowlVolume !== undefined
        ? { bowlVolume: Math.max(0, Math.min(1, Number(patch.bowlVolume) || 0)) }
        : {}),
      ...(patch.bowlEvery !== undefined ? { bowlEvery: Math.max(2, Math.min(24, Math.round(Number(patch.bowlEvery) || 12))) } : {}),
    };
    this.state.autoConfig = nextShared;
    this.state.sleepConfig = {
      ...cur,
      ...patch,
      fishEnabled: nextShared.fishEnabled,
      fishVolume: nextShared.fishVolume,
      fishBpm: nextShared.fishBpm,
      bowlEnabled: nextShared.bowlEnabled,
      bowlVolume: nextShared.bowlVolume,
      bowlEvery: nextShared.bowlEvery,
      sceneLayerVolumes: patch.sceneLayerVolumes
        ? { ...cur.sceneLayerVolumes, ...patch.sceneLayerVolumes }
        : cur.sceneLayerVolumes,
      propVolumes: patch.propVolumes ? { ...cur.propVolumes, ...patch.propVolumes } : cur.propVolumes,
    };
    this.emit('sleepConfig', this.getSleepConfig());
  }

  getSceneLayerVolume(sceneId, layerId, defaultVol = 0.5) {
    const cfg = this.getSleepConfig();
    const map = cfg.sceneLayerVolumes?.[sceneId];
    if (map && typeof map[layerId] === 'number') {
      return map[layerId];
    }
    return defaultVol;
  }

  setSceneLayerVolume(sceneId, layerId, vol) {
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0));
    const cur = this.getSleepConfig();
    const prevSceneMap = cur.sceneLayerVolumes?.[sceneId] || {};
    this.state.sleepConfig = {
      ...cur,
      sceneLayerVolumes: {
        ...(cur.sceneLayerVolumes || {}),
        [sceneId]: { ...prevSceneMap, [layerId]: clamped },
      },
    };
    this.emit('sleepConfig', this.state.sleepConfig);
  }

  setSleepPropVolume(propId, vol) {
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0));
    const cur = this.getSleepConfig();
    this.state.sleepConfig = {
      ...cur,
      propVolumes: { ...cur.propVolumes, [propId]: clamped },
    };
    this.emit('sleepConfig', this.state.sleepConfig);
  }

  cycleSleepTimer() {
    const options = [0, 15, 30, 60, 90];
    const cur = this.getSleepConfig().timerMinutes || 0;
    const next = options[(options.indexOf(cur) + 1) % options.length];
    this.setSleepConfig({ timerMinutes: next });
    return next;
  }

  awardDreamMerit(amount) {
    const gain = Math.max(0, Math.round(amount || 0));
    if (gain <= 0) return 0;
    this.state.merit += gain;
    this.emit('merit', gain);
    return gain;
  }

  setBandSubMode(subMode) {
    const next = subMode === 'song' ? 'song' : 'free';
    this.state.bandSubMode = next;
    if (next === 'free') {
      this.state.bandPlaying = false;
    }
    this.emit('bandSubMode', next);
  }

  swapBandSeats() {
    // Rotate cats within each row so every wooden fish keeps its fixed note (Do–Ti)
    // while the 3 larger cats always remain seated in the back row behind the 4 smaller cats.
    const current = normalizeBandSeatOrder(this.state.bandSeatOrder);
    const front = current.slice(0, 4);
    const back = current.slice(4, 7);
    front.push(front.shift());
    back.push(back.shift());
    const next = [...front, ...back];
    this.state.bandSeatOrder = next;
    this.emit('bandSeats', next);
    return next;
  }

  setSelectedSong(songId, { autoStart = false } = {}) {
    const song = BAND_SONGS.find((s) => s.id === songId);
    if (!song || !this.isSongUnlocked(song)) return { ok: false, reason: 'scene_locked' };
    this.state.selectedSongId = songId;
    this.state.bandSubMode = 'song';
    if (autoStart) {
      this.state.bandPlaying = true;
    }
    this.emit('bandSong', songId);
    return { ok: true, song };
  }

  setBandPlaying(playing) {
    this.state.bandPlaying = !!playing;
    this.emit('bandPlaying', this.state.bandPlaying);
  }

  setBandTempo(tempo) {
    this.state.bandTempo = tempo;
    this.emit('bandTempo', tempo);
  }

  setBandOctave(oct) {
    const clamped = Math.max(-1, Math.min(1, oct));
    this.state.bandOctave = clamped;
    this.emit('bandOctave', clamped);
  }

  cycleBandOctave() {
    const order = [0, 1, -1];
    const idx = order.indexOf(this.state.bandOctave);
    const next = order[(idx + 1) % order.length];
    this.setBandOctave(next);
    return next;
  }

  setBandInstrument(inst) {
    const next = inst === 'fish' || inst === 'bowl' ? inst : 'both';
    this.state.bandInstrument = next;
    this.emit('bandInstrument', next);
  }

  cycleBandInstrument() {
    const order = ['both', 'fish', 'bowl'];
    const idx = order.indexOf(this.state.bandInstrument || 'both');
    const next = order[(idx + 1) % order.length];
    this.setBandInstrument(next);
    return next;
  }

  // ==================== UNLOCKS & EXCHANGES ====================

  unlockOrEquipCat(id) {
    const cat = CATS.find((c) => c.id === id);
    if (!cat) return { ok: false };
    if (this.state.unlockedCats.includes(id)) {
      this.state.equippedCat = id;
      this.emit('cat', id);
      return { ok: true, action: 'equipped' };
    }
    if (this.state.merit < cat.cost) return { ok: false, reason: 'funds' };
    const wasBandLocked = !this.isBandUnlocked();
    this.state.merit -= cat.cost;
    this.state.unlockedCats.push(id);
    this.state.equippedCat = id;
    const justUnlockedBand = wasBandLocked && this.isBandUnlocked();
    this.emit('cat', { id, justUnlockedBand });
    return { ok: true, action: 'unlocked', justUnlockedBand };
  }

  unlockOrEquipHat(id) {
    const hat = HATS.find((h) => h.id === id);
    if (!hat) return { ok: false };
    if (this.state.unlockedHats.includes(id)) {
      this.state.equippedHat = id;
      this.emit('hat', id);
      return { ok: true, action: 'equipped' };
    }
    if (!this.isSceneUnlocked(hat.sceneId)) return { ok: false, reason: 'scene_locked', sceneId: hat.sceneId };
    if (this.state.merit < hat.cost) return { ok: false, reason: 'funds' };
    this.state.merit -= hat.cost;
    this.state.unlockedHats.push(id);
    this.state.equippedHat = id;
    this.emit('hat', id);
    return { ok: true, action: 'unlocked' };
  }

  unlockOrEquipFish(id) {
    const fish = FISH_SKINS.find((f) => f.id === id);
    if (!fish) return { ok: false };
    if (this.state.unlockedFish.includes(id)) {
      this.state.equippedFish = id;
      this.emit('fish', id);
      return { ok: true, action: 'equipped' };
    }
    if (!this.isSceneUnlocked(fish.sceneId)) return { ok: false, reason: 'scene_locked', sceneId: fish.sceneId };
    if (this.state.merit < fish.cost) return { ok: false, reason: 'funds' };
    this.state.merit -= fish.cost;
    this.state.unlockedFish.push(id);
    this.state.equippedFish = id;
    this.emit('fish', id);
    return { ok: true, action: 'unlocked' };
  }

  unlockOrEquipBowl(id) {
    const bowl = BOWL_SKINS.find((b) => b.id === id);
    if (!bowl) return { ok: false };
    if (this.state.unlockedBowls.includes(id)) {
      this.state.equippedBowl = id;
      this.emit('bowl', id);
      return { ok: true, action: 'equipped' };
    }
    if (!this.isSceneUnlocked(bowl.sceneId)) return { ok: false, reason: 'scene_locked', sceneId: bowl.sceneId };
    if (this.state.merit < bowl.cost) return { ok: false, reason: 'funds' };
    this.state.merit -= bowl.cost;
    this.state.unlockedBowls.push(id);
    this.state.equippedBowl = id;
    this.emit('bowl', id);
    return { ok: true, action: 'unlocked' };
  }

  unlockOrToggleDecor(id) {
    const decor = SHRINE_DECOR.find((d) => d.id === id);
    if (!decor) return { ok: false };
    if (this.state.unlockedDecor.includes(id)) {
      const idx = this.state.placedDecor.indexOf(id);
      if (idx >= 0) {
        this.state.placedDecor.splice(idx, 1);
      } else {
        this.state.placedDecor.push(id);
      }
      this.emit('decor', id);
      return { ok: true, action: idx >= 0 ? 'hidden' : 'placed' };
    }
    if (!this.isSceneUnlocked(decor.sceneId)) return { ok: false, reason: 'scene_locked', sceneId: decor.sceneId };
    if (this.state.merit < decor.cost) return { ok: false, reason: 'funds' };
    this.state.merit -= decor.cost;
    this.state.unlockedDecor.push(id);
    this.state.placedDecor.push(id);
    this.emit('decor', id);
    return { ok: true, action: 'unlocked' };
  }

  hasAffordableIn(list, unlockedIds) {
    return list.some(
      (item) =>
        !unlockedIds.includes(item.id) &&
        this.isSceneUnlocked(item.sceneId) &&
        this.state.merit >= item.cost
    );
  }

  hasAffordableScene() {
    return SCENES.some(
      (scene) => !this.state.unlockedScenes.includes(scene.id) && this.state.merit >= scene.cost
    );
  }
}
