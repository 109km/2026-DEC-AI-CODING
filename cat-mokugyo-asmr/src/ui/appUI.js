import {
  ATMOSPHERES,
  BAND_REQUIRED_CATS,
  BAND_SCALE_NOTES,
  BAND_SONGS,
  BOWL_SKINS,
  CATS,
  COUNTRIES,
  FISH_SKINS,
  FORTUNES,
  FORTUNE_GOAL,
  HATS,
  HOME_SCENE,
  I18N,
  SCENES,
  SHRINE_DECOR,
  WISH_PRESETS,
  getCountryById,
  getSceneById,
  getScenesForCountry,
} from '../data/catalog.js';
import {
  SCENE_ASMR_PROFILES,
  getSceneAsmrProfile,
} from '../audio/asmrEngine.js';

export class AppUI {
  constructor(store, callbacks) {
    this.store = store;
    this.cb = callbacks;

    this.activeSheet = null; // 'world' | 'cats' | 'band' | 'style' | 'fortunes' | 'songbook' | 'sleep_mixer' | null
    const initCountry = this.store.getActiveScene().countryId;
    this.selectedCountryId = initCountry === 'home' ? 'japan' : (initCountry || 'japan');
    this.styleSubtab = 'fish'; // 'fish' | 'bowls'
    this.hasTappedOnce = false;
    this.comboHideTimer = null;
    this.padTimers = new Map();
    this.sleepDimmed = false;
    this.sleepHudIdle = false;
    this._sleepHudTimer = null;
    this.activePreview = null;
    this._sleepReadout = {
      clockText: '23:00',
      timerText: '',
      dreamMerit: 0,
      breathPhase: 0,
      isDeepSleep: false,
      rateMult: 1.0,
      effectiveBpm: 54,
    };

    this.el = {
      app: document.getElementById('app'),
      floatingLayer: document.getElementById('floating-layer'),
      meritPill: document.getElementById('merit-pill'),
      meritValue: document.getElementById('merit-value'),
      sheetMeritValue: document.getElementById('sheet-merit-value'),
      fortuneMeterBtn: document.getElementById('fortune-meter-btn'),
      fortuneRingFill: document.getElementById('fortune-ring-fill'),
      fortuneMeterTitle: document.getElementById('fortune-meter-title'),
      fortuneMeterSub: document.getElementById('fortune-meter-sub'),
      btnLang: document.getElementById('btn-lang'),
      langLabel: document.getElementById('lang-label'),
      btnSound: document.getElementById('btn-sound'),
      soundIcon: document.getElementById('sound-icon'),
      btnRain: document.getElementById('btn-rain'),
      rainIcon: document.getElementById('rain-icon'),
      btnMore: document.getElementById('btn-more'),
      dotMore: document.getElementById('dot-more'),
      btnLocation: document.getElementById('btn-location'),
      locationFlag: document.getElementById('location-flag'),
      locationName: document.getElementById('location-name'),
      btnGoHome: document.getElementById('btn-go-home'),
      btnWish: document.getElementById('btn-wish'),
      currentWishText: document.getElementById('current-wish-text'),
      comboBadge: document.getElementById('combo-badge'),
      comboText: document.getElementById('combo-text'),
      tapHint: document.getElementById('tap-hint'),
      tapHintText: document.getElementById('tap-hint-text'),
      soloDockWrap: document.getElementById('solo-dock-wrap'),
      btnAutoRate: document.getElementById('btn-auto-rate'),
      autoRateText: document.getElementById('auto-rate-text'),
      btnBowl: document.getElementById('btn-bowl'),
      btnAuto: document.getElementById('btn-auto'),
      autoLabel: document.getElementById('auto-label'),
      btnPet: document.getElementById('btn-pet'),
      btnWeather: document.getElementById('btn-weather'),
      weatherEmoji: document.getElementById('weather-emoji'),
      weatherLabel: document.getElementById('weather-label'),
      btnSleep: document.getElementById('btn-sleep'),
      dockBtns: Array.from(document.querySelectorAll('.dock-btn[data-sheet]')),
      dockBandBtn: document.getElementById('dock-band-btn'),
      dotWorld: document.getElementById('dot-world'),
      dotCats: document.getElementById('dot-cats'),
      dotStyle: document.getElementById('dot-style'),
      catsCountBadge: document.getElementById('cats-count-badge'),
      bandLockBadge: document.getElementById('band-lock-badge'),
      fortuneCountBadge: document.getElementById('fortune-count-badge'),
      // Band Stage controls
      bandDockWrap: document.getElementById('band-dock-wrap'),
      btnBandExit: document.getElementById('btn-band-exit'),
      btnBandFree: document.getElementById('btn-band-free'),
      btnBandAuto: document.getElementById('btn-band-auto'),
      btnBandInst: document.getElementById('btn-band-inst'),
      bandInstEmoji: document.getElementById('band-inst-emoji'),
      bandInstLabel: document.getElementById('band-inst-label'),
      btnBandOctave: document.getElementById('btn-band-octave'),
      bandOctaveLabel: document.getElementById('band-octave-label'),
      btnBandSwap: document.getElementById('btn-band-swap'),
      bandSongBar: document.getElementById('band-song-bar'),
      btnBandPlay: document.getElementById('btn-band-play'),
      btnBandSongbook: document.getElementById('btn-band-songbook'),
      bandSongEmoji: document.getElementById('band-song-emoji'),
      bandSongTitle: document.getElementById('band-song-title'),
      bandSongSub: document.getElementById('band-song-sub'),
      btnBandTempo: document.getElementById('btn-band-tempo'),
      bandPads: document.getElementById('band-pads'),
      // Sleep & ASMR Mode Bedside controls
      sleepDockWrap: document.getElementById('sleep-dock-wrap'),
      sleepBedsideHeader: document.getElementById('sleep-bedside-header'),
      sleepBedsideClock: document.getElementById('sleep-bedside-clock'),
      sleepBreathDot: document.getElementById('sleep-breath-dot'),
      sleepBreathCue: document.getElementById('sleep-breath-cue'),
      sleepBedsideDream: document.getElementById('sleep-bedside-dream'),
      sleepStatusFish: document.getElementById('sleep-status-fish'),
      sleepStatusScene: document.getElementById('sleep-status-scene'),
      sleepStatusDream: document.getElementById('sleep-status-dream'),
      btnSleepExit: document.getElementById('btn-sleep-exit'),
      btnSleepFishToggle: document.getElementById('btn-sleep-fish-toggle'),
      sleepFishBpmChip: document.getElementById('sleep-fish-bpm-chip'),
      btnSleepMixer: document.getElementById('btn-sleep-mixer'),
      btnSleepTimer: document.getElementById('btn-sleep-timer'),
      sleepTimerLabel: document.getElementById('sleep-timer-label'),
      btnSleepDim: document.getElementById('btn-sleep-dim'),
      sleepDimVeil: document.getElementById('sleep-dim-veil'),
      sleepDimClock: document.getElementById('sleep-dim-clock'),
      sleepDimMeta: document.getElementById('sleep-dim-meta'),
      sleepDimTimer: document.getElementById('sleep-dim-timer'),
      // Live 3D Preview controls
      previewDockWrap: document.getElementById('preview-dock-wrap'),
      previewTitle: document.getElementById('preview-title'),
      previewHint: document.getElementById('preview-hint'),
      btnPreviewBack: document.getElementById('btn-preview-back'),
      btnPreviewUnlock: document.getElementById('btn-preview-unlock'),
      previewUnlockLabel: document.getElementById('preview-unlock-label'),
      btnPreviewExit: document.getElementById('btn-preview-exit'),
      // Drawer & Modals
      sheetBackdrop: document.getElementById('sheet-backdrop'),
      bottomSheet: document.getElementById('bottom-sheet'),
      sheetTitle: document.getElementById('sheet-title'),
      sheetClose: document.getElementById('sheet-close'),
      sheetSubtabs: document.getElementById('sheet-subtabs'),
      sheetBody: document.getElementById('sheet-body'),
      wishModalBackdrop: document.getElementById('wish-modal-backdrop'),
      wishModalClose: document.getElementById('wish-modal-close'),
      wishPresets: document.getElementById('wish-presets'),
      wishForm: document.getElementById('wish-form'),
      wishInput: document.getElementById('wish-input'),
      fortuneModalBackdrop: document.getElementById('fortune-modal-backdrop'),
      fortuneRarity: document.getElementById('fortune-rarity'),
      fortuneEmoji: document.getElementById('fortune-emoji'),
      fortuneTitle: document.getElementById('fortune-title'),
      fortuneBody: document.getElementById('fortune-body'),
      fortuneReward: document.getElementById('fortune-reward'),
      fortuneNewBadge: document.getElementById('fortune-new-badge'),
      fortuneModalClose: document.getElementById('fortune-modal-close'),
    };

    this.bindEvents();
    this.renderAll();

    // Gently fade the first-time tap hint after 4s so the sanctuary stays completely uncluttered
    window.setTimeout(() => this.hideTapHint(), 4200);
  }

  t(key) {
    const lang = this.store.state.lang;
    return I18N[lang]?.[key] ?? I18N.en[key] ?? key;
  }

  bindEvents() {
    this.el.btnLang?.addEventListener('click', () => this.store.toggleLanguage());
    this.el.btnSound?.addEventListener('click', () => this.store.toggleSound());
    this.el.btnRain?.addEventListener('click', () => {
      const targetSheet = this.store.state.mode === 'sleep' ? 'sleep_mixer' : 'scene_audio';
      if (this.activeSheet === targetSheet) {
        this.closeSheet();
      } else {
        this.openSheet(targetSheet);
      }
    });
    this.el.btnMore?.addEventListener('click', () => {
      if (this.activeSheet === 'more') {
        this.closeSheet();
      } else {
        this.openSheet('more');
      }
    });
    this.el.btnBowl?.addEventListener('click', () => this.cb.onBowlButton?.());
    this.el.btnAuto?.addEventListener('click', () => this.store.toggleAutoChant());
    this.el.btnAutoRate?.addEventListener('click', () => {
      if (this.activeSheet === 'scene_audio') {
        this.closeSheet();
      } else {
        this.openSheet('scene_audio');
      }
    });
    this.el.btnPet?.addEventListener('click', () => this.cb.onPetButton?.());
    this.el.btnWeather?.addEventListener('click', () => this.store.cycleAtmosphere());
    this.el.btnSleep?.addEventListener('click', () => {
      this.closeSheet();
      this.store.setMode('sleep');
    });

    // Sleep & ASMR Mode Bedside Controls
    this.el.btnSleepExit?.addEventListener('click', () => {
      this.closeSheet();
      this.setSleepDimmed(false);
      this.store.setMode('solo');
    });
    this.el.btnSleepFishToggle?.addEventListener('click', () => {
      const cfg = this.store.getSleepConfig();
      const anyOn = cfg.fishEnabled || cfg.bowlEnabled !== false;
      this.store.setSleepConfig({ fishEnabled: !anyOn, bowlEnabled: !anyOn });
    });
    this.el.btnSleepMixer?.addEventListener('click', () => {
      if (this.activeSheet === 'sleep_mixer') {
        this.closeSheet();
      } else {
        this.openSheet('sleep_mixer');
      }
    });
    this.el.btnSleepTimer?.addEventListener('click', () => {
      this.store.cycleSleepTimer();
    });
    this.el.btnSleepDim?.addEventListener('click', () => {
      this.setSleepDimmed(true);
    });
    this.el.sleepDimVeil?.addEventListener('click', () => {
      this.setSleepDimmed(false);
    });

    // Wake auto-hidden Sleep HUD smoothly on any interaction
    const wakeSleepHud = () => {
      if (this.store.state.mode === 'sleep') {
        this.resetSleepHudAutoHide();
      }
    };
    window.addEventListener('pointerdown', wakeSleepHud, { passive: true });
    window.addEventListener('keydown', wakeSleepHud);

    // Live 3D Preview Bar controls
    this.el.btnPreviewBack?.addEventListener('click', () => {
      this.cb.onPreviewBack?.();
    });
    this.el.btnPreviewExit?.addEventListener('click', () => {
      this.cb.onExitPreview?.();
    });
    this.el.btnPreviewUnlock?.addEventListener('click', () => {
      this.cb.onPreviewUnlock?.();
    });
    this.el.sleepDimVeil?.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.setSleepDimmed(false);
      }
    });

    this.el.btnLocation?.addEventListener('click', () => {
      const cid = this.store.getActiveScene().countryId;
      if (cid && cid !== 'home') this.selectedCountryId = cid;
      this.openSheet('world');
    });

    this.el.btnGoHome?.addEventListener('click', () => {
      const res = this.store.goHome();
      if (res.ok) this.cb.onUnlockOrEquip?.('equipped');
    });

    this.el.fortuneMeterBtn?.addEventListener('click', () => {
      if (this.store.canDrawFortune()) {
        this.cb.onDrawFortune?.();
      } else {
        this.openSheet('fortunes');
      }
    });

    this.el.dockBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const sheet = btn.dataset.sheet;
        if (sheet === 'band') {
          if (this.store.isBandUnlocked()) {
            this.closeSheet();
            this.store.setMode('band');
          } else {
            this.openSheet('band');
          }
          return;
        }
        if (this.activeSheet === sheet) {
          this.closeSheet();
        } else {
          if (sheet === 'world') {
            const cid = this.store.getActiveScene().countryId;
            if (cid && cid !== 'home') this.selectedCountryId = cid;
          }
          this.openSheet(sheet);
        }
      });
    });

    // Band Mode Stage Controls
    this.el.btnBandExit.addEventListener('click', () => {
      this.closeSheet();
      this.store.setMode('solo');
    });
    this.el.btnBandFree.addEventListener('click', () => {
      this.store.setBandSubMode('free');
    });
    this.el.btnBandAuto.addEventListener('click', () => {
      this.store.setBandSubMode('song');
    });
    this.el.btnBandInst?.addEventListener('click', () => {
      this.store.cycleBandInstrument();
    });
    this.el.btnBandOctave.addEventListener('click', () => {
      this.store.cycleBandOctave();
    });
    this.el.btnBandSwap.addEventListener('click', () => {
      this.store.swapBandSeats();
    });
    this.el.btnBandSongbook.addEventListener('click', () => {
      this.openSheet('songbook');
    });
    this.el.btnBandPlay.addEventListener('click', () => {
      this.store.setBandPlaying(!this.store.state.bandPlaying);
    });
    this.el.btnBandTempo.addEventListener('click', () => {
      const steps = [0.75, 1.0, 1.25];
      const idx = steps.indexOf(this.store.state.bandTempo);
      this.store.setBandTempo(steps[(idx + 1) % steps.length]);
    });

    this.el.sheetClose.addEventListener('click', () => this.closeSheet());
    this.el.sheetBackdrop.addEventListener('click', () => this.closeSheet());

    // Wish customizer modal (also accessible by tapping Merit pill or via More drawer!)
    this.el.btnWish?.addEventListener('click', () => this.openWishModal());
    this.el.meritPill?.addEventListener('click', () => {
      if (this.store.state.mode === 'solo') this.openWishModal();
    });
    this.el.wishModalClose.addEventListener('click', () => this.closeWishModal());
    this.el.wishModalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.wishModalBackdrop) this.closeWishModal();
    });
    this.el.wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.store.setCustomWish(this.el.wishInput.value);
      this.closeWishModal();
    });

    // Fortune slip modal
    this.el.fortuneModalClose.addEventListener('click', () => {
      this.el.fortuneModalBackdrop.classList.add('hidden');
    });
    this.el.fortuneModalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.fortuneModalBackdrop) {
        this.el.fortuneModalBackdrop.classList.add('hidden');
      }
    });
  }

  hideTapHint() {
    if (!this.hasTappedOnce) {
      this.hasTappedOnce = true;
      this.el.tapHint.classList.add('fade-out');
    }
  }

  pulseBandPad(noteIndex) {
    const pad = this.el.bandPads.querySelector(`[data-note-index="${noteIndex}"]`);
    if (!pad) return;
    pad.classList.add('hit');
    if (this.padTimers.has(noteIndex)) clearTimeout(this.padTimers.get(noteIndex));
    this.padTimers.set(
      noteIndex,
      setTimeout(() => pad.classList.remove('hit'), 175)
    );
  }

  spawnFloatingText(text, x, y, variant = '') {
    const el = document.createElement('div');
    el.className = `float-wish ${variant}`;
    el.textContent = text;
    const jitterX = (Math.random() - 0.5) * 34;
    el.style.left = `${x + jitterX}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--drift', `${(Math.random() - 0.5) * 30}px`);
    this.el.floatingLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  showCombo(combo) {
    if (combo < 3) return;
    this.el.comboText.textContent = `Combo x${combo}`;
    this.el.comboBadge.classList.remove('hidden');
    this.el.comboBadge.classList.remove('pop');
    void this.el.comboBadge.offsetWidth;
    this.el.comboBadge.classList.add('pop');
    clearTimeout(this.comboHideTimer);
    this.comboHideTimer = setTimeout(() => {
      this.el.comboBadge.classList.add('hidden');
    }, 1500);
  }

  bumpMerit() {
    this.el.meritPill.classList.remove('bump');
    void this.el.meritPill.offsetWidth;
    this.el.meritPill.classList.add('bump');
    setTimeout(() => this.el.meritPill.classList.remove('bump'), 150);
  }

  showFortuneReveal({ fortune, isNew }) {
    const lang = this.store.state.lang;
    const rarityLabel = I18N[lang].rarity[fortune.rarity] || fortune.rarity;
    this.el.fortuneRarity.textContent = rarityLabel;
    this.el.fortuneRarity.className = `fortune-ribbon ${fortune.rarity}`;
    this.el.fortuneEmoji.textContent = fortune.emoji;
    this.el.fortuneTitle.textContent = fortune.title[lang];
    this.el.fortuneBody.textContent = fortune.body[lang];
    this.el.fortuneReward.textContent = `+${fortune.reward} ${this.t('merit')} 🪷`;
    this.el.fortuneNewBadge.textContent = this.t('newSlip');
    this.el.fortuneNewBadge.classList.toggle('hidden', !isNew);
    this.el.fortuneModalBackdrop.classList.remove('hidden');
  }

  openWishModal() {
    const lang = this.store.state.lang;
    this.el.wishInput.placeholder = this.t('wishPlaceholder');
    this.el.wishInput.value = this.store.state.customWish || '';
    this.el.wishPresets.innerHTML = '';

    WISH_PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = !this.store.state.customWish && this.store.state.wishPresetId === p.id;
      btn.className = `wish-preset-btn ${isSelected ? 'active' : ''}`;
      btn.textContent = p[lang];
      btn.addEventListener('click', () => {
        this.store.setWishPreset(p.id);
        this.closeWishModal();
      });
      this.el.wishPresets.appendChild(btn);
    });

    this.el.wishModalBackdrop.classList.remove('hidden');
  }

  closeWishModal() {
    this.el.wishModalBackdrop.classList.add('hidden');
  }

  openSheet(sheetName) {
    this.activeSheet = sheetName;
    if (this.store.state.mode === 'sleep') {
      this._setSleepHudIdle(false);
      this._clearSleepHudTimer();
    }
    this.el.sheetBackdrop.classList.remove('hidden');
    this.el.bottomSheet.classList.remove('hidden');
    this.el.dockBtns.forEach((b) => b.classList.toggle('active', b.dataset.sheet === sheetName));
    this.renderSheet();
  }

  jumpToScene(sceneId) {
    const scene = getSceneById(sceneId);
    this.selectedCountryId = scene.countryId;
    this.openSheet('world');
  }

  closeSheet() {
    this.activeSheet = null;
    this._returnToSceneAudio = false;
    this.el.sheetBackdrop.classList.add('hidden');
    this.el.bottomSheet.classList.add('hidden');
    this.el.dockBtns.forEach((b) => b.classList.remove('active'));
    this.el.btnMore?.classList.remove('active');
    this.el.btnRain?.classList.toggle('active', Boolean(this.store.state.ambientOn));
    if (this.store.state.mode === 'sleep') {
      this.resetSleepHudAutoHide();
    }
  }

  _clearSleepHudTimer() {
    if (this._sleepHudTimer) {
      clearTimeout(this._sleepHudTimer);
      this._sleepHudTimer = null;
    }
  }

  _setSleepHudIdle(idle) {
    this.sleepHudIdle = Boolean(idle);
    this.el.app?.classList.toggle('is-sleep-hud-idle', this.sleepHudIdle);
  }

  resetSleepHudAutoHide() {
    this._clearSleepHudTimer();
    this._setSleepHudIdle(false);
    if (this.store.state.mode !== 'sleep' || this.activeSheet || this.sleepDimmed) return;
    this._sleepHudTimer = window.setTimeout(() => {
      if (this.store.state.mode === 'sleep' && !this.activeSheet && !this.sleepDimmed) {
        this._setSleepHudIdle(true);
      }
    }, 5000);
  }

  setSleepDimmed(dimmed) {
    this.sleepDimmed = Boolean(dimmed);
    if (this.sleepDimmed) {
      this.closeSheet();
      this._clearSleepHudTimer();
      this._setSleepHudIdle(false);
    }
    this.el.app?.classList.toggle('is-sleep-dimmed', this.sleepDimmed);
    this.el.sleepDimVeil?.classList.toggle('hidden', !this.sleepDimmed);
    this.cb.onSleepDimChange?.(this.sleepDimmed);
    if (this.sleepDimmed) {
      this.renderSleepDock();
    } else if (this.store.state.mode === 'sleep') {
      this.resetSleepHudAutoHide();
    }
  }

  updateSleepReadout({ clockText, timerText, timerEnded, dreamMerit, breathPhase, isDeepSleep, rateMult, effectiveBpm } = {}) {
    if (typeof clockText === 'string') this._sleepReadout.clockText = clockText;
    if (typeof timerText === 'string') this._sleepReadout.timerText = timerText;
    if (typeof timerEnded === 'boolean') this._sleepReadout.timerEnded = timerEnded;
    if (typeof dreamMerit === 'number') this._sleepReadout.dreamMerit = dreamMerit;
    if (typeof breathPhase === 'number') this._sleepReadout.breathPhase = breathPhase;
    if (typeof isDeepSleep === 'boolean') this._sleepReadout.isDeepSleep = isDeepSleep;
    if (typeof rateMult === 'number') this._sleepReadout.rateMult = rateMult;
    if (typeof effectiveBpm === 'number') this._sleepReadout.effectiveBpm = effectiveBpm;
    if (this.store.state.mode === 'sleep') {
      this.renderSleepDock();
    }
  }

  renderAll(event = '') {
    const s = this.store.state;
    const lang = s.lang;
    const isBand = s.mode === 'band';
    const isSleep = s.mode === 'sleep';

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.dataset.i18n;
      node.textContent = this.t(key);
    });

    const atmo = this.store.getAtmosphere();
    document.documentElement.style.setProperty('--bg-top', atmo.bgTop);
    document.documentElement.style.setProperty('--bg-bottom', atmo.bgBottom);

    this.el.meritValue.textContent = s.merit.toLocaleString();
    this.el.sheetMeritValue.textContent = s.merit.toLocaleString();

    const ratio = Math.min(1, s.fortuneCharge / FORTUNE_GOAL);
    const offset = 94.25 * (1 - ratio);
    if (this.el.fortuneRingFill) this.el.fortuneRingFill.style.strokeDashoffset = `${offset}`;
    const ready = this.store.canDrawFortune();
    this.el.fortuneMeterBtn?.classList.toggle('ready', ready);
    this.el.dotMore?.classList.toggle('hidden', !ready);
    this.el.btnMore?.classList.toggle('active', this.activeSheet === 'more' || this.activeSheet === 'fortunes');
    this.el.dockBtns
      .find((b) => b.dataset.sheet === 'fortunes')
      ?.classList.toggle('is-fortune-ready', ready);
    if (this.el.fortuneMeterTitle) this.el.fortuneMeterTitle.textContent = ready ? this.t('drawFortune') : this.t('fortune');
    if (this.el.fortuneMeterSub) this.el.fortuneMeterSub.textContent = `${s.fortuneCharge} / ${FORTUNE_GOAL}`;

    if (this.el.langLabel) this.el.langLabel.textContent = this.t('languageSwitch');
    if (this.el.soundIcon) this.el.soundIcon.textContent = s.soundOn ? '🔊' : '🔇';
    this.el.btnRain?.classList.toggle(
      'active',
      s.ambientOn || this.activeSheet === 'scene_audio' || this.activeSheet === 'sleep_mixer'
    );

    // Location, Home Return & Wish chips (if present)
    const activeScene = this.store.getActiveScene();
    const activeCountry = getCountryById(activeScene.countryId);
    const atHome = this.store.isAtHome();
    if (this.el.locationFlag) this.el.locationFlag.textContent = activeCountry.flag;
    if (this.el.locationName) this.el.locationName.textContent = activeScene.name[lang];
    this.el.btnGoHome?.classList.toggle('hidden', atHome);
    this.el.btnWish?.classList.toggle('hidden', isBand || isSleep);
    if (this.el.currentWishText) this.el.currentWishText.textContent = this.store.getWishChipText();

    // Tap hint text adapts to Solo vs Band vs Sleep
    if (this.el.tapHintText) {
      this.el.tapHintText.textContent = isSleep
        ? this.t('sleepTapHint')
        : isBand
          ? this.t('bandTapHint')
          : this.t('tapHint');
    }

    // Solo vs Band vs Sleep vs Preview Dock visibility
    this.el.app.classList.toggle('is-band', isBand);
    this.el.app.classList.toggle('is-sleep', isSleep);
    const inPreview = !isBand && !isSleep && Boolean(this.activePreview);
    this.el.soloDockWrap.classList.toggle('hidden', isBand || isSleep || inPreview);
    this.el.bandDockWrap.classList.toggle('hidden', !isBand);
    this.el.sleepDockWrap?.classList.toggle('hidden', !isSleep);
    this.el.sleepBedsideHeader?.classList.toggle('hidden', !isSleep);
    this.el.previewDockWrap?.classList.toggle('hidden', !inPreview);
    if (inPreview) {
      this._refreshPreviewBanner();
    }
    if (!isSleep) {
      this._clearSleepHudTimer();
      this._setSleepHudIdle(false);
      if (this.sleepDimmed) this.setSleepDimmed(false);
    } else if (!this._sleepHudTimer && !this.sleepHudIdle && !this.activeSheet && !this.sleepDimmed) {
      this.resetSleepHudAutoHide();
    }

    // Solo Unified Dock states
    this.el.btnAuto?.classList.toggle('active', s.autoChant);
    if (this.el.autoLabel) {
      this.el.autoLabel.textContent = s.autoChant
        ? lang === 'zh'
          ? '诵经中'
          : 'Auto · On'
        : lang === 'zh'
          ? '自动'
          : 'Auto';
    }
    if (this.el.btnAutoRate && this.el.autoRateText) {
      const showAutoPill = !isBand && !isSleep && !inPreview && Boolean(s.autoChant);
      this.el.btnAutoRate.classList.toggle('hidden', !showAutoPill);
      if (showAutoPill) {
        const ac = this.store.getAutoConfig();
        const parts = [];
        if (ac.fishEnabled) parts.push(`🪵 ${ac.fishBpm} BPM`);
        if (ac.bowlEnabled) {
          parts.push(
            ac.fishEnabled
              ? lang === 'zh'
                ? `🔔 每${ac.bowlEvery}下`
                : `🔔 /${ac.bowlEvery}`
              : `🔔 ${ac.bowlEvery}s`
          );
        }
        this.el.autoRateText.textContent =
          parts.length > 0 ? parts.join(' · ') : lang === 'zh' ? '敲击已暂停' : 'Paused';
      }
    }
    if (this.el.weatherEmoji) this.el.weatherEmoji.textContent = s.useSceneEnv ? '🌤️' : atmo.emoji;
    if (this.el.weatherLabel) this.el.weatherLabel.textContent = s.useSceneEnv ? this.t('subMood') : atmo.name[lang];

    // Badges & notification dots
    this.el.dotWorld?.classList.toggle('hidden', !this.store.hasAffordableScene());
    this.el.dotCats?.classList.toggle('hidden', !this.store.hasAffordableIn(CATS, s.unlockedCats));
    if (this.el.catsCountBadge) this.el.catsCountBadge.textContent = `${s.unlockedCats.length}/${CATS.length}`;

    const bandUnlocked = this.store.isBandUnlocked();
    if (this.el.bandLockBadge) this.el.bandLockBadge.textContent = bandUnlocked ? 'LIVE' : `${s.unlockedCats.length}/7`;
    this.el.dockBandBtn?.classList.toggle('band-ready', bandUnlocked);

    const canBuyStyle =
      this.store.hasAffordableIn(FISH_SKINS, s.unlockedFish) ||
      this.store.hasAffordableIn(BOWL_SKINS, s.unlockedBowls);
    this.el.dotStyle?.classList.toggle('hidden', !canBuyStyle);
    if (this.el.fortuneCountBadge) this.el.fortuneCountBadge.textContent = `${s.collectedFortunes.length}/${FORTUNES.length}`;

    if (isBand) {
      this.renderBandDock();
    } else if (isSleep) {
      this.renderSleepDock();
    }

    if (this.activeSheet) {
      // Keep slider inputs intact while adjusting ASMR / Scene Sound / Knocking Rate sliders
      if (
        (this.activeSheet === 'sleep_mixer' || this.activeSheet === 'scene_audio') &&
        (event === 'sleepConfig' || event === 'ambient' || event === 'autoConfig' || event === 'auto')
      ) {
        this.syncSleepMixerValues();
      } else {
        this.renderSheet();
      }
    }
  }

  renderSleepDock() {
    const s = this.store.state;
    const lang = s.lang;
    const cfg = this.store.getSleepConfig();
    const fish = this.store.getFish();
    const bowl = this.store.getBowl();
    const profile = SCENE_ASMR_PROFILES[s.activeScene] || SCENE_ASMR_PROFILES.home;
    const bowlOn = cfg.bowlEnabled !== false;
    const anyOn = cfg.fishEnabled || bowlOn;
    const rhythmNames = [
      cfg.fishEnabled ? `${fish.emoji} ${fish.name[lang]}` : null,
      bowlOn ? `${bowl.emoji} ${bowl.name[lang]}` : null,
    ]
      .filter(Boolean)
      .join(' + ');
    const fishLabel = anyOn
      ? `${rhythmNames} · ${cfg.fishBpm} BPM`
      : `${fish.emoji} ${lang === 'zh' ? '敲击已暂停' : 'Rhythm Paused'}`;
    if (this.el.sleepStatusFish) this.el.sleepStatusFish.textContent = fishLabel;
    if (this.el.sleepStatusScene) {
      this.el.sleepStatusScene.textContent = `${profile.emoji} ${profile.name[lang]}`;
    }

    const dream = this._sleepReadout.dreamMerit || 0;
    if (this.el.sleepStatusDream) {
      this.el.sleepStatusDream.classList.toggle('hidden', dream <= 0);
      this.el.sleepStatusDream.textContent = `🌙 +${dream}`;
    }

    this.el.btnSleepFishToggle?.classList.toggle('active', anyOn);
    if (this.el.sleepFishBpmChip) {
      this.el.sleepFishBpmChip.textContent = anyOn
        ? `${cfg.fishBpm} BPM`
        : lang === 'zh'
          ? '静音'
          : 'Off';
    }

    const timerText =
      cfg.timerMinutes > 0
        ? this._sleepReadout.timerText || `${cfg.timerMinutes}m`
        : this.t('sleepAllNight');
    if (this.el.sleepTimerLabel) this.el.sleepTimerLabel.textContent = timerText;
    this.el.btnSleepTimer?.classList.toggle('active', cfg.timerMinutes > 0);
    this.el.btnSleepMixer?.classList.toggle('active', this.activeSheet === 'sleep_mixer');

    // Sync Bedside Floating Clock & Guided Breath Whisper
    if (this.el.sleepBedsideClock) {
      this.el.sleepBedsideClock.textContent = this._sleepReadout.clockText || '23:00';
    }
    if (this.el.sleepBedsideDream) {
      this.el.sleepBedsideDream.classList.toggle('hidden', dream <= 0);
      this.el.sleepBedsideDream.textContent = `🌙 +${dream}`;
    }
    const isInhale = (this._sleepReadout.breathPhase || 0) < 0.4;
    if (this.el.sleepBreathDot) {
      this.el.sleepBreathDot.classList.toggle('is-inhale', isInhale);
      this.el.sleepBreathDot.classList.toggle('is-exhale', !isInhale);
    }
    if (this.el.sleepBreathCue) {
      if (this._sleepReadout.isDeepSleep) {
        this.el.sleepBreathCue.textContent =
          lang === 'zh' ? '深度安眠 · 纯享白噪' : 'Deep Sleep · Pure ASMR';
      } else {
        this.el.sleepBreathCue.textContent = isInhale
          ? lang === 'zh'
            ? '轻吸… 跟随光晕'
            : 'Inhale gently…'
          : lang === 'zh'
            ? '缓呼… 放松入眠'
            : 'Exhale slowly…';
      }
    }

    // Sync OLED Bedside Dimmer Veil readouts
    if (this.el.sleepDimClock) {
      this.el.sleepDimClock.textContent = this._sleepReadout.clockText || '23:00';
    }
    if (this.el.sleepDimMeta) {
      if (this._sleepReadout.timerEnded) {
        this.el.sleepDimMeta.textContent = lang === 'zh' ? '猫猫已蜷缩安眠 · 晚安好梦' : 'Curled up asleep · Sweet dreams';
      } else {
        const fishBrief = cfg.fishEnabled ? `🪵 ${cfg.fishBpm} BPM` : `🪵 ${lang === 'zh' ? '静音' : 'Off'}`;
        this.el.sleepDimMeta.textContent = `${fishBrief} · ${profile.emoji} ${profile.name[lang]}`;
      }
    }
    if (this.el.sleepDimTimer) {
      const showTimer = cfg.timerMinutes > 0 && Boolean(this._sleepReadout.timerText);
      this.el.sleepDimTimer.classList.toggle('hidden', !showTimer);
      if (showTimer) {
        this.el.sleepDimTimer.textContent = `⏲️ ${this._sleepReadout.timerText}`;
      }
    }
  }

  renderBandDock() {
    const s = this.store.state;
    const lang = s.lang;
    const isSong = s.bandSubMode === 'song';
    const song = this.store.getSelectedSong();

    this.el.btnBandFree.classList.toggle('active', !isSong);
    this.el.btnBandAuto.classList.toggle('active', isSong);

    const inst = s.bandInstrument || 'both';
    if (this.el.bandInstEmoji && this.el.bandInstLabel) {
      this.el.bandInstEmoji.textContent = inst === 'fish' ? '🪵' : inst === 'bowl' ? '🔔' : '✨';
      this.el.bandInstLabel.textContent =
        inst === 'fish' ? this.t('bandInstFish') : inst === 'bowl' ? this.t('bandInstBowl') : this.t('bandInstBoth');
      this.el.btnBandInst?.classList.toggle('active', inst !== 'fish');
    }

    // Show Octave selector cleanly during Free Play so players can reach Low / Mid / High octaves!
    const oct = s.bandOctave || 0;
    this.el.btnBandOctave.classList.toggle('hidden', isSong);
    this.el.btnBandOctave.classList.toggle('active', oct !== 0);
    const octLabels =
      lang === 'zh'
        ? { '-1': '低八度', '0': '中八度', '1': '高八度' }
        : { '-1': 'Low', '0': 'Mid', '1': 'High' };
    this.el.bandOctaveLabel.textContent = octLabels[String(oct)] || 'Mid';

    this.el.bandSongBar.classList.toggle('hidden', !isSong);
    this.el.btnBandPlay.textContent = s.bandPlaying ? '⏸' : '▶';
    this.el.btnBandPlay.classList.toggle('playing', s.bandPlaying);
    this.el.bandSongEmoji.textContent = song.emoji;
    this.el.bandSongTitle.textContent = song.title[lang];
    this.el.bandSongSub.textContent = `${song.subtitle[lang]} · ▾`;
    this.el.btnBandTempo.textContent = `${s.bandTempo}×`;

    // Render 7 clean Do-Re-Mi-Fa-Sol-La-Ti scale pads (with subtle octave mark in Free Play)
    const padOct = isSong ? 0 : (s.bandOctave || 0);
    const padSig = `fixed-do-ti:${padOct}`;
    if (this.el.bandPads.dataset.sig !== padSig) {
      this.el.bandPads.dataset.sig = padSig;
      this.el.bandPads.innerHTML = '';
      BAND_SCALE_NOTES.forEach((note) => {
        const suffix = padOct > 0 ? "'" : padOct < 0 ? ',' : '';
        const pad = document.createElement('button');
        pad.type = 'button';
        pad.className = 'band-pad';
        pad.dataset.noteIndex = String(note.index);
        pad.style.setProperty('--pad-color', note.color);
        pad.innerHTML = `
          <span class="band-pad-key">${note.index + 1}</span>
          <span class="band-pad-note">${note.label}${suffix}</span>
        `;
        pad.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          this.cb.onBandPadTap?.(note.index);
        });
        this.el.bandPads.appendChild(pad);
      });
    }
  }

  renderSheet() {
    const s = this.store.state;
    const lang = s.lang;

    const unlockedTravelCount = s.unlockedScenes.filter((id) => id !== 'home').length;
    const titles = {
      world: `🌍 ${this.t('tabWorld')} (${unlockedTravelCount}/${SCENES.length})`,
      cats: `${this.t('tabCats')} (${s.unlockedCats.length}/${CATS.length})`,
      band: `🎵 ${this.t('bandTitle')}`,
      style: this.t('tabStyle'),
      fortunes: `${this.t('tabFortunes')} (${s.collectedFortunes.length}/${FORTUNES.length})`,
      songbook: `🎼 ${this.t('bandAutoPlay')}`,
      sleep_mixer: `🎧 ${this.t('sleepMixer')}`,
      scene_audio: `🎧 ${this.t('sceneAudioTitle')}`,
      more: lang === 'zh' ? '⋯ 更多设置与祈愿' : '⋯ Menu & Blessings',
    };
    this.el.sheetTitle.textContent = titles[this.activeSheet] || '';
    this.el.sheetMeritValue.textContent = s.merit.toLocaleString();

    // Subtabs
    if (this.activeSheet === 'style') {
      if (this.styleSubtab !== 'fish' && this.styleSubtab !== 'bowls') {
        this.styleSubtab = 'fish';
      }
      this.el.sheetSubtabs.classList.remove('hidden');
      this.el.sheetSubtabs.innerHTML = '';
      [
        { id: 'fish', label: `🪵 ${this.t('subFish')}` },
        { id: 'bowls', label: `🔔 ${this.t('subBowls')}` },
      ].forEach((tab) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `subtab-btn ${this.styleSubtab === tab.id ? 'active' : ''}`;
        b.textContent = tab.label;
        b.addEventListener('click', () => {
          this.styleSubtab = tab.id;
          this.renderSheet();
        });
        this.el.sheetSubtabs.appendChild(b);
      });
    } else {
      this.el.sheetSubtabs.classList.add('hidden');
      this.el.sheetSubtabs.innerHTML = '';
    }

    this.el.sheetBody.innerHTML = '';

    if (this.activeSheet === 'world') {
      this.renderWorldSheet();
    } else if (this.activeSheet === 'cats') {
      this.renderCatsSheet();
    } else if (this.activeSheet === 'band') {
      this.renderBandLockedSheet();
    } else if (this.activeSheet === 'songbook') {
      this.renderSongbookSheet();
    } else if (this.activeSheet === 'style') {
      this.renderStyleSheet();
    } else if (this.activeSheet === 'fortunes') {
      this.renderFortunesSheet();
    } else if (this.activeSheet === 'sleep_mixer') {
      this.renderSleepMixerSheet();
    } else if (this.activeSheet === 'scene_audio') {
      this.renderSceneAudioSheet();
    } else if (this.activeSheet === 'more') {
      this.renderMoreSheet();
    }
  }

  renderMoreSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const activeScene = this.store.getActiveScene();
    const activeCountry = getCountryById(activeScene.countryId);
    const ready = this.store.canDrawFortune();
    const pct = Math.round(Math.min(1, s.fortuneCharge / FORTUNE_GOAL) * 100);

    const wrap = document.createElement('div');
    wrap.className = 'more-menu-list';

    // 1) Fortune Slips card (progress + draw button + collection shortcut)
    const fortuneCard = document.createElement('div');
    fortuneCard.className = `more-card ${ready ? 'is-ready' : ''}`;
    fortuneCard.innerHTML = `
      <div class="more-card-head">
        <div class="more-card-title">
          <span class="more-card-emoji">🎋</span>
          <div>
            <div class="more-card-name">${this.t('tabFortunes')}</div>
            <div class="more-card-sub">${s.fortuneCharge} / ${FORTUNE_GOAL} · ${s.collectedFortunes.length}/${FORTUNES.length} ${lang === 'zh' ? '已收集' : 'collected'}</div>
          </div>
        </div>
        <div class="more-card-actions">
          ${ready ? `<button type="button" class="more-btn-primary" data-more-draw>${this.t('drawFortune')}</button>` : ''}
          <button type="button" class="more-btn-soft" data-more-album>${lang === 'zh' ? '签文集' : 'Collection'}</button>
        </div>
      </div>
      <div class="more-progress-track"><div class="more-progress-fill" style="width:${pct}%"></div></div>
    `;
    fortuneCard.querySelector('[data-more-draw]')?.addEventListener('click', () => {
      this.closeSheet();
      this.cb.onDrawFortune?.();
    });
    fortuneCard.querySelector('[data-more-album]')?.addEventListener('click', () => {
      this.openSheet('fortunes');
    });
    wrap.appendChild(fortuneCard);

    // 2) Floating Blessing / Wish card
    const wishCard = document.createElement('div');
    wishCard.className = 'more-card';
    wishCard.innerHTML = `
      <div class="more-card-head">
        <div class="more-card-title">
          <span class="more-card-emoji">✨</span>
          <div>
            <div class="more-card-name">${this.t('wishTitle')}</div>
            <div class="more-card-sub">${this.store.getWishChipText()}</div>
          </div>
        </div>
        <button type="button" class="more-btn-soft" data-more-wish>${lang === 'zh' ? '修改' : 'Edit'}</button>
      </div>
    `;
    wishCard.querySelector('[data-more-wish]')?.addEventListener('click', () => {
      this.closeSheet();
      this.openWishModal();
    });
    wrap.appendChild(wishCard);

    // 3) Current Scene + Quick Go Home (if away from home)
    const sceneCard = document.createElement('div');
    sceneCard.className = 'more-card';
    sceneCard.innerHTML = `
      <div class="more-card-head">
        <div class="more-card-title">
          <span class="more-card-emoji">${activeCountry.flag}</span>
          <div>
            <div class="more-card-name">${activeScene.name[lang]}</div>
            <div class="more-card-sub">${lang === 'zh' ? '当前所在场景' : 'Current sanctuary'}</div>
          </div>
        </div>
        <div class="more-card-actions">
          ${!this.store.isAtHome() ? `<button type="button" class="more-btn-soft" data-more-home>🏠 ${this.t('homeLabel')}</button>` : ''}
          <button type="button" class="more-btn-soft" data-more-world>${lang === 'zh' ? '切换' : 'Switch'}</button>
        </div>
      </div>
    `;
    sceneCard.querySelector('[data-more-home]')?.addEventListener('click', () => {
      const res = this.store.goHome();
      if (res.ok) this.cb.onUnlockOrEquip?.('equipped');
      this.closeSheet();
    });
    sceneCard.querySelector('[data-more-world]')?.addEventListener('click', () => {
      this.openSheet('world');
    });
    wrap.appendChild(sceneCard);

    // 4) Language Toggle card
    const langCard = document.createElement('div');
    langCard.className = 'more-card';
    langCard.innerHTML = `
      <div class="more-card-head">
        <div class="more-card-title">
          <span class="more-card-emoji">🌐</span>
          <div>
            <div class="more-card-name">${lang === 'zh' ? '界面语言' : 'Language'}</div>
            <div class="more-card-sub">${lang === 'zh' ? '当前：简体中文' : 'Current: English'}</div>
          </div>
        </div>
        <button type="button" class="more-btn-soft" data-more-lang>${this.t('languageSwitch')}</button>
      </div>
    `;
    langCard.querySelector('[data-more-lang]')?.addEventListener('click', () => {
      this.store.toggleLanguage();
    });
    wrap.appendChild(langCard);

    this.el.sheetBody.appendChild(wrap);
  }

  syncSleepMixerValues() {
    const cfg = this.store.getSleepConfig();
    const lang = this.store.state.lang;
    const toggleBtn = this.el.sheetBody.querySelector('[data-asmr-fish-toggle]');
    if (toggleBtn) {
      toggleBtn.classList.toggle('on', cfg.fishEnabled);
      toggleBtn.textContent = cfg.fishEnabled
        ? lang === 'zh'
          ? '木鱼开'
          : 'Fish ON'
        : lang === 'zh'
          ? '木鱼关'
          : 'Fish OFF';
    }
    const bowlOn = cfg.bowlEnabled !== false;
    const bowlToggleBtn = this.el.sheetBody.querySelector('[data-asmr-bowl-toggle]');
    if (bowlToggleBtn) {
      bowlToggleBtn.classList.toggle('on', bowlOn);
      bowlToggleBtn.textContent = bowlOn
        ? lang === 'zh'
          ? '颂钵开'
          : 'Bowl ON'
        : lang === 'zh'
          ? '颂钵关'
          : 'Bowl OFF';
    }
    const fishVolVal = this.el.sheetBody.querySelector('[data-asmr-val="fishVolume"]');
    if (fishVolVal) fishVolVal.textContent = `${Math.round((cfg.fishVolume ?? 1.0) * 100)}%`;
    const bowlVolVal = this.el.sheetBody.querySelector('[data-asmr-val="bowlVolume"]');
    if (bowlVolVal) bowlVolVal.textContent = `${Math.round((cfg.bowlVolume ?? 1.0) * 100)}%`;
    const fishBpmVal = this.el.sheetBody.querySelector('[data-asmr-val="fishBpm"]');
    if (fishBpmVal) {
      const sec = (60 / Math.max(20, cfg.fishBpm)).toFixed(1);
      const mult = this._sleepReadout.rateMult ?? 1.0;
      const multNote = cfg.fishSlowDown && mult < 0.995 ? ` · ${mult.toFixed(2)}×` : '';
      fishBpmVal.textContent = `${cfg.fishBpm} BPM · ${sec}s${multNote}`;
    }
    const bowlEveryVal = this.el.sheetBody.querySelector('[data-asmr-val="bowlEvery"]');
    if (bowlEveryVal) {
      const be = cfg.bowlEvery ?? 12;
      if (cfg.fishEnabled) {
        bowlEveryVal.textContent = lang === 'zh' ? `每 ${be} 下` : `Every ${be} knocks`;
      } else {
        bowlEveryVal.textContent = lang === 'zh' ? `每 ${be} 秒` : `Every ${be}s`;
      }
    }

    // Sync Auto Mode Knocking Rate controls inside Scene Audio sheet without breaking slider drag
    const ac = this.store.getAutoConfig();
    const autoMainToggle = this.el.sheetBody.querySelector('[data-auto-main-toggle]');
    if (autoMainToggle) {
      const on = Boolean(this.store.state.autoChant);
      autoMainToggle.classList.toggle('on', on);
      autoMainToggle.textContent = on
        ? lang === 'zh'
          ? '自动开'
          : 'Auto ON'
        : lang === 'zh'
          ? '自动关'
          : 'Auto OFF';
    }
    const autoFishToggle = this.el.sheetBody.querySelector('[data-auto-fish-toggle]');
    if (autoFishToggle) {
      autoFishToggle.classList.toggle('on', ac.fishEnabled);
      autoFishToggle.textContent = ac.fishEnabled ? (lang === 'zh' ? '开' : 'ON') : lang === 'zh' ? '关' : 'OFF';
    }
    const autoBowlToggle = this.el.sheetBody.querySelector('[data-auto-bowl-toggle]');
    if (autoBowlToggle) {
      autoBowlToggle.classList.toggle('on', ac.bowlEnabled);
      autoBowlToggle.textContent = ac.bowlEnabled ? (lang === 'zh' ? '开' : 'ON') : lang === 'zh' ? '关' : 'OFF';
    }
    const autoFishBpmVal = this.el.sheetBody.querySelector('[data-auto-val="fishBpm"]');
    if (autoFishBpmVal) {
      const sec = (60 / Math.max(20, ac.fishBpm)).toFixed(1);
      autoFishBpmVal.textContent = `${ac.fishBpm} BPM · ${sec}s`;
    }
    const autoBowlEveryVal = this.el.sheetBody.querySelector('[data-auto-val="bowlEvery"]');
    if (autoBowlEveryVal) {
      if (ac.fishEnabled) {
        autoBowlEveryVal.textContent = lang === 'zh' ? `每 ${ac.bowlEvery} 下` : `Every ${ac.bowlEvery} knocks`;
      } else {
        autoBowlEveryVal.textContent = lang === 'zh' ? `每 ${ac.bowlEvery} 秒` : `Every ${ac.bowlEvery}s`;
      }
    }

    const sceneId = this.store.state.activeScene;
    const profile = getSceneAsmrProfile(sceneId);
    const ambientToggleBtn = this.el.sheetBody.querySelector('[data-scene-audio-toggle]');
    if (ambientToggleBtn) {
      const on = Boolean(this.store.state.ambientOn);
      ambientToggleBtn.classList.toggle('on', on);
      ambientToggleBtn.textContent = on ? this.t('sceneAudioOn') : this.t('sceneAudioOff');
    }
    profile.layers.forEach((layer) => {
      const el = this.el.sheetBody.querySelector(`[data-asmr-layer-val="${layer.id}"]`);
      if (el) {
        const vol = this.store.getSceneLayerVolume(sceneId, layer.id, layer.defaultVol);
        el.textContent = `${Math.round(vol * 100)}%`;
      }
    });
  }

  renderSceneAudioSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const sceneId = s.activeScene;
    const profile = getSceneAsmrProfile(sceneId);
    const ambientOn = Boolean(s.ambientOn);
    const ac = this.store.getAutoConfig();
    const autoOn = Boolean(s.autoChant);
    const fishSecStr = (60 / Math.max(20, ac.fishBpm)).toFixed(1);
    const bowlRateLabel = ac.fishEnabled
      ? lang === 'zh'
        ? `每 ${ac.bowlEvery} 下`
        : `Every ${ac.bowlEvery} knocks`
      : lang === 'zh'
        ? `每 ${ac.bowlEvery} 秒`
        : `Every ${ac.bowlEvery}s`;

    const wrap = document.createElement('div');
    wrap.className = 'scene-audio-wrap';

    // 1) WOODEN FISH & ALMS BOWL KNOCKING RATE CONTROL CARD (Auto Mode)
    const rateCard = document.createElement('div');
    rateCard.className = 'scene-audio-section';
    rateCard.innerHTML = `
      <div class="sleep-section-head">
        <div>
          <div class="sleep-section-title">📿 ${lang === 'zh' ? '木鱼与颂钵敲击频率' : 'Knocking Rate Control'}</div>
          <div class="sleep-section-sub">${lang === 'zh' ? '自动与伴眠共用此敲击频率（伴眠中随时间渐慢至 0.7×）' : 'Shared knocking rate across Auto & Sleep (gently eases to 0.7× while sleeping)'}</div>
        </div>
        <button type="button" class="asmr-toggle-btn ${autoOn ? 'on' : ''}" data-auto-main-toggle>
          ${autoOn ? (lang === 'zh' ? '自动开' : 'Auto ON') : lang === 'zh' ? '自动关' : 'Auto OFF'}
        </button>
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">
            🪵 ${lang === 'zh' ? '木鱼频率' : 'Wooden Fish Rate'}
            <button type="button" class="rate-mini-toggle ${ac.fishEnabled ? 'on' : ''}" data-auto-fish-toggle>${ac.fishEnabled ? (lang === 'zh' ? '开' : 'ON') : lang === 'zh' ? '关' : 'OFF'}</button>
          </span>
          <span class="asmr-row-val" data-auto-val="fishBpm">${ac.fishBpm} BPM · ${fishSecStr}s</span>
        </div>
        <input class="asmr-slider" type="range" min="20" max="90" step="1" value="${ac.fishBpm}" data-auto-slider="fishBpm" />
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">
            🔔 ${lang === 'zh' ? '颂钵频率' : 'Alms Bowl Rate'}
            <button type="button" class="rate-mini-toggle ${ac.bowlEnabled ? 'on' : ''}" data-auto-bowl-toggle>${ac.bowlEnabled ? (lang === 'zh' ? '开' : 'ON') : lang === 'zh' ? '关' : 'OFF'}</button>
          </span>
          <span class="asmr-row-val" data-auto-val="bowlEvery">${bowlRateLabel}</span>
        </div>
        <input class="asmr-slider" type="range" min="2" max="24" step="1" value="${ac.bowlEvery}" data-auto-slider="bowlEvery" />
      </div>
    `;
    rateCard.querySelector('[data-auto-main-toggle]').addEventListener('click', () => {
      this.store.toggleAutoChant();
    });
    rateCard.querySelector('[data-auto-fish-toggle]').addEventListener('click', () => {
      const cur = this.store.getAutoConfig();
      this.store.setAutoConfig({ fishEnabled: !cur.fishEnabled });
    });
    rateCard.querySelector('[data-auto-bowl-toggle]').addEventListener('click', () => {
      const cur = this.store.getAutoConfig();
      this.store.setAutoConfig({ bowlEnabled: !cur.bowlEnabled });
    });
    rateCard.querySelector('[data-auto-slider="fishBpm"]').addEventListener('input', (e) => {
      this.store.setAutoConfig({ fishBpm: Number(e.target.value), fishEnabled: true });
    });
    rateCard.querySelector('[data-auto-slider="bowlEvery"]').addEventListener('input', (e) => {
      this.store.setAutoConfig({ bowlEvery: Number(e.target.value), bowlEnabled: true });
    });
    wrap.appendChild(rateCard);

    // 2) SCENE AMBIENT SOUNDSCAPE CARD
    const card = document.createElement('div');
    card.className = 'scene-audio-section';
    card.innerHTML = `
      <div class="sleep-section-head">
        <div>
          <div class="sleep-section-title">${profile.emoji} ${profile.name[lang]}</div>
          <div class="sleep-section-sub">${profile.desc[lang]}</div>
        </div>
        <div class="scene-audio-head-actions">
          <button type="button" class="asmr-toggle-btn ${ambientOn ? 'on' : ''}" data-scene-audio-toggle>
            ${ambientOn ? this.t('sceneAudioOn') : this.t('sceneAudioOff')}
          </button>
          <button type="button" class="asmr-switch-scene-btn" data-scene-audio-switch>
            🌍 ${this.t('sleepSceneSwitch')}
          </button>
        </div>
      </div>
      <div class="scene-audio-hint">${this.t('sceneAudioHint')}</div>
    `;

    card.querySelector('[data-scene-audio-toggle]').addEventListener('click', () => {
      this.store.toggleAmbient();
    });
    card.querySelector('[data-scene-audio-switch]').addEventListener('click', () => {
      this._returnToSceneAudio = true;
      const cid = this.store.getActiveScene().countryId;
      if (cid && cid !== 'home') this.selectedCountryId = cid;
      this.openSheet('world');
    });

    profile.layers.forEach((layer) => {
      const vol = Math.round(this.store.getSceneLayerVolume(sceneId, layer.id, layer.defaultVol) * 100);
      const row = document.createElement('div');
      row.className = 'asmr-row';
      row.innerHTML = `
        <div class="asmr-row-top">
          <div>
            <div class="asmr-row-label">
              <span>${layer.emoji}</span>
              <span>${layer.name[lang]}</span>
            </div>
            <div class="asmr-row-source">${layer.desc[lang]}</div>
          </div>
          <span class="asmr-row-val" data-asmr-layer-val="${layer.id}">${vol}%</span>
        </div>
      `;

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'asmr-slider';
      slider.min = '0';
      slider.max = '100';
      slider.step = '1';
      slider.value = String(vol);
      slider.setAttribute('data-asmr-layer-slider', layer.id);
      slider.addEventListener('input', (e) => {
        const nextVol = Number(e.target.value) / 100;
        if (!this.store.state.ambientOn && nextVol > 0) {
          this.store.setAmbientOn(true);
        }
        this.store.setSceneLayerVolume(sceneId, layer.id, nextVol);
      });
      row.appendChild(slider);
      card.appendChild(row);
    });

    wrap.appendChild(card);
    this.el.sheetBody.appendChild(wrap);
  }

  renderSleepMixerSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const cfg = this.store.getSleepConfig();
    const fish = this.store.getFish();
    const bowl = this.store.getBowl();
    const bowlOn = cfg.bowlEnabled !== false;
    const fishVol = cfg.fishVolume ?? 1.0;
    const bowlVol = cfg.bowlVolume ?? 1.0;
    const profile = SCENE_ASMR_PROFILES[s.activeScene] || SCENE_ASMR_PROFILES.home;

    const wrap = document.createElement('div');
    wrap.className = 'sleep-mixer-wrap';

    // 1) SLOW LULLABY WOODEN FISH + ALMS BOWL SECTION
    const fishSec = document.createElement('div');
    fishSec.className = 'sleep-mixer-section';
    fishSec.innerHTML = `
      <div class="sleep-section-head">
        <div>
          <div class="sleep-section-title">${fish.emoji} ${this.t('sleepMainFish')} · ${fish.name[lang]}</div>
          <div class="sleep-section-sub">${this.t('sleepMainFishDesc')}</div>
        </div>
        <button type="button" class="asmr-toggle-btn ${cfg.fishEnabled ? 'on' : ''}" data-asmr-fish-toggle>
          ${cfg.fishEnabled ? (lang === 'zh' ? '木鱼开' : 'Fish ON') : lang === 'zh' ? '木鱼关' : 'Fish OFF'}
        </button>
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🪵 ${lang === 'zh' ? '木鱼音量' : 'Wooden Fish Volume'}</span>
          <span class="asmr-row-val" data-asmr-val="fishVolume">${Math.round(fishVol * 100)}%</span>
        </div>
        <input class="asmr-slider" type="range" min="0" max="100" step="1" value="${Math.round(fishVol * 100)}" data-asmr-slider="fishVolume" />
      </div>
      <div class="sleep-section-head" style="margin-top: 10px;">
        <div>
          <div class="sleep-section-title">${bowl.emoji} ${lang === 'zh' ? '助眠颂钵' : 'Sleep Alms Bowl'} · ${bowl.name[lang]}</div>
          <div class="sleep-section-sub">${lang === 'zh' ? '按设定频率轻敲颂钵，长音绵延助眠' : 'Gentle singing-bowl resonance synced to your bowl rate'}</div>
        </div>
        <button type="button" class="asmr-toggle-btn ${bowlOn ? 'on' : ''}" data-asmr-bowl-toggle>
          ${bowlOn ? (lang === 'zh' ? '颂钵开' : 'Bowl ON') : lang === 'zh' ? '颂钵关' : 'Bowl OFF'}
        </button>
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🔔 ${lang === 'zh' ? '颂钵音量' : 'Alms Bowl Volume'}</span>
          <span class="asmr-row-val" data-asmr-val="bowlVolume">${Math.round(bowlVol * 100)}%</span>
        </div>
        <input class="asmr-slider" type="range" min="0" max="100" step="1" value="${Math.round(bowlVol * 100)}" data-asmr-slider="bowlVolume" />
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🪵 ${lang === 'zh' ? '木鱼敲击频率（全局共用）' : 'Wooden Fish Rate (Shared)'}</span>
          <span class="asmr-row-val" data-asmr-val="fishBpm">${cfg.fishBpm} BPM · ${(60 / Math.max(20, cfg.fishBpm)).toFixed(1)}s${cfg.fishSlowDown && (this._sleepReadout.rateMult ?? 1) < 0.995 ? ` · ${(this._sleepReadout.rateMult ?? 1).toFixed(2)}×` : ''}</span>
        </div>
        <input class="asmr-slider" type="range" min="20" max="90" step="1" value="${cfg.fishBpm}" data-asmr-slider="fishBpm" />
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🔔 ${lang === 'zh' ? '颂钵敲击频率（全局共用）' : 'Alms Bowl Rate (Shared)'}</span>
          <span class="asmr-row-val" data-asmr-val="bowlEvery">${cfg.fishEnabled ? (lang === 'zh' ? `每 ${cfg.bowlEvery ?? 12} 下` : `Every ${cfg.bowlEvery ?? 12} knocks`) : lang === 'zh' ? `每 ${cfg.bowlEvery ?? 12} 秒` : `Every ${cfg.bowlEvery ?? 12}s`}</span>
        </div>
        <input class="asmr-slider" type="range" min="2" max="24" step="1" value="${cfg.bowlEvery ?? 12}" data-asmr-slider="bowlEvery" />
      </div>
      <label class="asmr-check-row">
        <span>🌙 ${lang === 'zh' ? '随入睡渐慢（3分 0.9× · 10分 0.8× · 30分 0.7×）' : 'Gradually slow down (3m 0.9× · 10m 0.8× · 30m 0.7×)'}</span>
        <input type="checkbox" ${cfg.fishSlowDown ? 'checked' : ''} data-asmr-slowdown />
      </label>
    `;

    fishSec.querySelector('[data-asmr-fish-toggle]').addEventListener('click', () => {
      const cur = this.store.getSleepConfig();
      this.store.setSleepConfig({ fishEnabled: !cur.fishEnabled });
    });
    fishSec.querySelector('[data-asmr-bowl-toggle]').addEventListener('click', () => {
      const cur = this.store.getSleepConfig();
      this.store.setSleepConfig({ bowlEnabled: !(cur.bowlEnabled !== false) });
    });
    fishSec.querySelector('[data-asmr-slider="fishVolume"]').addEventListener('input', (e) => {
      this.store.setSleepConfig({ fishVolume: Number(e.target.value) / 100 });
    });
    fishSec.querySelector('[data-asmr-slider="bowlVolume"]').addEventListener('input', (e) => {
      this.store.setSleepConfig({ bowlVolume: Number(e.target.value) / 100 });
    });
    fishSec.querySelector('[data-asmr-slider="fishBpm"]').addEventListener('input', (e) => {
      this.store.setSleepConfig({ fishBpm: Number(e.target.value), fishEnabled: true });
    });
    fishSec.querySelector('[data-asmr-slider="bowlEvery"]').addEventListener('input', (e) => {
      this.store.setSleepConfig({ bowlEvery: Number(e.target.value), bowlEnabled: true });
    });
    fishSec.querySelector('[data-asmr-slowdown]').addEventListener('change', (e) => {
      this.store.setSleepConfig({ fishSlowDown: Boolean(e.target.checked) });
    });
    wrap.appendChild(fishSec);

    // 2) SCENE-EXCLUSIVE ADJUSTABLE ASMR SOUNDSCAPE SECTION
    const sceneSec = document.createElement('div');
    sceneSec.className = 'sleep-mixer-section';
    sceneSec.innerHTML = `
      <div class="sleep-section-head">
        <div>
          <div class="sleep-section-title">${profile.emoji} ${this.t('sleepSceneNoise')} · ${profile.name[lang]}</div>
          <div class="sleep-section-sub">${profile.desc[lang]}</div>
        </div>
        <button type="button" class="asmr-switch-scene-btn" data-asmr-switch-scene>
          🌍 ${this.t('sleepSceneSwitch')}
        </button>
      </div>
    `;
    sceneSec.querySelector('[data-asmr-switch-scene]').addEventListener('click', () => {
      const cid = this.store.getActiveScene().countryId;
      if (cid && cid !== 'home') this.selectedCountryId = cid;
      this.openSheet('world');
    });

    const activeSceneId = s.activeScene;
    profile.layers.forEach((layer) => {
      const vol = Math.round(this.store.getSceneLayerVolume(activeSceneId, layer.id, layer.defaultVol) * 100);
      const row = document.createElement('div');
      row.className = 'asmr-row';
      row.innerHTML = `
        <div class="asmr-row-top">
          <div>
            <div class="asmr-row-label">
              <span>${layer.emoji}</span>
              <span>${layer.name[lang]}</span>
            </div>
            <div class="asmr-row-source">${layer.desc[lang]}</div>
          </div>
          <span class="asmr-row-val" data-asmr-layer-val="${layer.id}">${vol}%</span>
        </div>
      `;

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'asmr-slider';
      slider.min = '0';
      slider.max = '100';
      slider.step = '1';
      slider.value = String(vol);
      slider.setAttribute('data-asmr-layer-slider', layer.id);
      slider.addEventListener('input', (e) => {
        const nextVol = Number(e.target.value) / 100;
        if (!this.store.state.ambientOn && nextVol > 0) {
          this.store.setAmbientOn(true);
        }
        this.store.setSceneLayerVolume(activeSceneId, layer.id, nextVol);
      });
      row.appendChild(slider);
      sceneSec.appendChild(row);
    });

    wrap.appendChild(sceneSec);
    this.el.sheetBody.appendChild(wrap);
  }

  setPreviewBanner(preview) {
    this.activePreview = preview || null;
    const isSolo = this.store.state.mode === 'solo';
    const show = isSolo && Boolean(this.activePreview);
    this.el.soloDockWrap?.classList.toggle('hidden', !isSolo || show);
    this.el.previewDockWrap?.classList.toggle('hidden', !show);
    if (show) {
      this._refreshPreviewBanner();
    }
  }

  _refreshPreviewBanner() {
    const p = this.activePreview;
    if (!p || !p.item) return;
    const s = this.store.state;
    const lang = s.lang;
    const item = p.item;

    if (this.el.previewTitle) {
      this.el.previewTitle.textContent = `${this.t('previewing')} · ${item.emoji || ''} ${item.name[lang]}`;
    }
    if (this.el.previewHint) {
      const isSoundItem = p.type === 'fish' || p.type === 'bowl';
      this.el.previewHint.textContent = isSoundItem ? this.t('previewSoundHint') : this.t('previewLookHint');
    }

    const sceneOk = p.type === 'cat' || p.type === 'scene' || !item.sceneId || this.store.isSceneUnlocked(item.sceneId);
    const canUnlockNow = sceneOk && s.merit >= (item.cost || 0);
    if (this.el.btnPreviewUnlock) {
      this.el.btnPreviewUnlock.classList.toggle('hidden', !canUnlockNow);
      if (canUnlockNow && this.el.previewUnlockLabel) {
        this.el.previewUnlockLabel.textContent = `✨ ${this.t('unlock')} · 🪷 ${item.cost}`;
      }
    }
  }

  renderWorldSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const atHome = this.store.isAtHome();

    // Cozy Cat Home Banner Card (always accessible!)
    const homeCard = document.createElement('div');
    homeCard.className = `scene-card home-banner-card ${atHome ? 'active-scene' : ''}`;
    homeCard.innerHTML = `
      <div class="scene-card-head">
        <div class="scene-card-title-row">
          <div class="scene-emoji-badge">${HOME_SCENE.emoji}</div>
          <div>
            <div class="scene-name">${HOME_SCENE.name[lang]}</div>
            <div class="scene-sub">${HOME_SCENE.subtitle[lang]}</div>
          </div>
        </div>
      </div>
    `;
    const homeBtn = document.createElement('button');
    homeBtn.type = 'button';
    homeBtn.className = `scene-action-btn ${atHome ? 'visiting' : 'buy'}`;
    homeBtn.textContent = atHome ? `✓ ${this.t('atHome')}` : `🏠 ${this.t('goHome')}`;
    homeBtn.addEventListener('click', () => {
      if (!atHome) {
        this.store.goHome();
        this.cb.onUnlockOrEquip?.('equipped');
      }
      if (this.store.state.mode === 'sleep') {
        this.openSheet('sleep_mixer');
      } else if (this._returnToSceneAudio) {
        this._returnToSceneAudio = false;
        this.openSheet('scene_audio');
      } else {
        this.closeSheet();
      }
    });
    homeCard.querySelector('.scene-card-head').appendChild(homeBtn);
    this.el.sheetBody.appendChild(homeCard);

    const intro = document.createElement('p');
    intro.className = 'world-intro';
    intro.style.marginTop = '10px';
    intro.textContent = this.t('worldSubtitle');
    this.el.sheetBody.appendChild(intro);

    // 6 Country Selector Pills
    const pillBar = document.createElement('div');
    pillBar.className = 'country-pills';
    COUNTRIES.forEach((country) => {
      const countryScenes = getScenesForCountry(country.id);
      const unlockedCount = countryScenes.filter((sc) => s.unlockedScenes.includes(sc.id)).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `country-pill ${this.selectedCountryId === country.id ? 'active' : ''}`;
      btn.innerHTML = `
        <span>${country.flag}</span>
        <span>${country.name[lang]}</span>
        <span class="country-pill-count">${unlockedCount}/${countryScenes.length}</span>
      `;
      btn.addEventListener('click', () => {
        this.selectedCountryId = country.id;
        this.renderSheet();
      });
      pillBar.appendChild(btn);
    });
    this.el.sheetBody.appendChild(pillBar);

    // Cultural Scenes for selected Country
    const list = document.createElement('div');
    list.className = 'scene-card-list';
    const scenes = getScenesForCountry(this.selectedCountryId);

    scenes.forEach((scene) => {
      const isUnlocked = s.unlockedScenes.includes(scene.id);
      const isActive = s.activeScene === scene.id;
      const canAfford = s.merit >= scene.cost;
      const catalog = this.store.getSceneCatalog(scene.id);

      const card = document.createElement('div');
      card.className = `scene-card ${isActive ? 'active-scene' : ''}`;

      const head = document.createElement('div');
      head.className = 'scene-card-head';
      head.innerHTML = `
        <div class="scene-card-title-row">
          <div class="scene-emoji-badge">${scene.emoji}</div>
          <div>
            <div class="scene-name">${scene.name[lang]}</div>
            <div class="scene-sub">${scene.subtitle[lang]}</div>
          </div>
        </div>
      `;

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      if (isActive) {
        actionBtn.className = 'scene-action-btn visiting';
        actionBtn.textContent = `✓ ${this.t('sceneUnlocked')}`;
      } else if (isUnlocked) {
        actionBtn.className = 'scene-action-btn visit';
        actionBtn.textContent = this.t('visitScene');
      } else if (canAfford) {
        actionBtn.className = 'scene-action-btn buy';
        actionBtn.textContent = `${this.t('unlockScene')} · 🪷 ${scene.cost}`;
      } else {
        actionBtn.className = 'scene-action-btn locked';
        actionBtn.textContent = `🔒 🪷 ${scene.cost}`;
      }

      actionBtn.addEventListener('click', () => {
        const res = this.store.unlockOrEnterScene(scene.id);
        if (res.ok) {
          this.cb.onUnlockOrEquip?.(res.action === 'unlocked' ? 'unlocked' : 'equipped');
          if (this.store.state.mode === 'sleep') {
            this.openSheet('sleep_mixer');
          } else if (this._returnToSceneAudio) {
            this._returnToSceneAudio = false;
            this.openSheet('scene_audio');
          }
        }
      });

      const headActions = document.createElement('div');
      headActions.className = 'scene-actions-group';

      if (!isUnlocked) {
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'scene-preview-btn';
        previewBtn.textContent = `👁️ ${this.t('preview')}`;
        previewBtn.addEventListener('click', () => {
          this.cb.onStartPreview?.({
            type: 'scene',
            id: scene.id,
            item: scene,
            returnSheet: 'world',
          });
        });
        headActions.appendChild(previewBtn);
      }

      headActions.appendChild(actionBtn);
      head.appendChild(headActions);
      card.appendChild(head);

      // Scene-Associated Wooden Fish & Alms Bowls only
      const allProps = [
        ...catalog.fish.map((item) => ({ type: 'fish', item })),
        ...(catalog.bowls || []).map((item) => ({ type: 'bowl', item })),
      ];

      if (allProps.length > 0) {
        const propsSection = document.createElement('div');
        propsSection.className = 'scene-props-section';
        propsSection.innerHTML = `
          <div class="scene-props-label">
            <span>🎁 ${this.t('sceneProperties')}</span>
            <span>${allProps.length} ${this.t('propsCount')}</span>
          </div>
        `;

        const chips = document.createElement('div');
        chips.className = 'scene-prop-chips';

        allProps.forEach(({ type, item }) => {
          const isOwned =
            type === 'hat'
              ? s.unlockedHats.includes(item.id)
              : type === 'decor'
                ? s.unlockedDecor.includes(item.id)
                : type === 'bowl'
                  ? s.unlockedBowls.includes(item.id)
                  : s.unlockedFish.includes(item.id);
          const isEquipped =
            type === 'hat'
              ? s.equippedHat === item.id
              : type === 'decor'
                ? s.placedDecor.includes(item.id)
                : type === 'bowl'
                  ? s.equippedBowl === item.id
                  : s.equippedFish === item.id;
          const affordable = isUnlocked && s.merit >= item.cost;

          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `scene-prop-chip ${!isUnlocked ? 'scene-locked' : isEquipped ? 'equipped' : isOwned ? 'owned' : ''}`;

          let tagHtml = '';
          if (!isUnlocked) {
            tagHtml = `<span class="scene-prop-tag">👁️ ${this.t('preview')}</span>`;
          } else if (isEquipped) {
            tagHtml = `<span class="scene-prop-tag ok">✓</span>`;
          } else if (isOwned) {
            tagHtml = `<span class="scene-prop-tag ok">${type === 'decor' ? this.t('place') : this.t('equip')}</span>`;
          } else if (affordable) {
            tagHtml = `<span class="scene-prop-tag buy">🪷 ${item.cost}</span>`;
          } else {
            tagHtml = `<span class="scene-prop-tag">👁️ 🪷 ${item.cost}</span>`;
          }

          chip.innerHTML = `
            <span class="scene-prop-left">
              <span>${item.emoji}</span>
              <span class="scene-prop-name">${item.name[lang]}</span>
            </span>
            ${tagHtml}
          `;

          chip.addEventListener('click', () => {
            if (!isUnlocked || (!isOwned && !affordable)) {
              this.cb.onStartPreview?.({
                type,
                id: item.id,
                item,
                returnSheet: 'world',
              });
              return;
            }
            let res;
            if (type === 'hat') res = this.store.unlockOrEquipHat(item.id);
            else if (type === 'decor') res = this.store.unlockOrToggleDecor(item.id);
            else if (type === 'bowl') res = this.store.unlockOrEquipBowl(item.id);
            else res = this.store.unlockOrEquipFish(item.id);
            if (res?.ok) {
              this.cb.onUnlockOrEquip?.(res.action);
              if (type === 'fish') this.cb.onPreviewFish?.(item.id);
              if (type === 'bowl') this.cb.onPreviewBowl?.(item.id);
              if (type === 'decor' && !this.store.isAtHome()) {
                this.spawnFloatingText(
                  this.t('homeDecorSaved'),
                  window.innerWidth * 0.5,
                  window.innerHeight * 0.34,
                  'is-double'
                );
              }
            }
          });
          chips.appendChild(chip);
        });

        propsSection.appendChild(chips);
        card.appendChild(propsSection);
      }

      list.appendChild(card);
    });

    this.el.sheetBody.appendChild(list);
  }

  renderCatsSheet() {
    const s = this.store.state;
    const lang = s.lang;

    const grid = document.createElement('div');
    grid.className = 'item-grid';
    CATS.forEach((cat) => {
      const unlocked = s.unlockedCats.includes(cat.id);
      const equipped = s.equippedCat === cat.id;
      const canAfford = s.merit >= cat.cost;

      const portraitUrl = this.cb.getCatPortrait?.(cat);
      const avatarHtml = portraitUrl
        ? `<div class="item-avatar cat-portrait-avatar" style="background:${cat.swatch}2b;border-color:${cat.swatch}88"><img class="cat-face-thumb" src="${portraitUrl}" alt="${cat.name[lang]}" /></div>`
        : `<div class="item-avatar" style="background:${cat.swatch}33;border-color:${cat.swatch}">${cat.emoji}</div>`;

      const card = document.createElement('div');
      card.className = `item-card ${equipped ? 'selected' : ''}`;
      card.innerHTML = `
        <div>
          <div class="item-top">
            ${avatarHtml}
            <div class="item-meta">
              <div class="item-name">${cat.name[lang]}</div>
              <div class="item-sub">${cat.title[lang]}</div>
            </div>
          </div>
          <div class="item-desc" style="margin-top:7px">${cat.perk[lang]}</div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'card-action-btn equipped';
        btn.textContent = `✓ ${this.t('equipped')}`;
      } else if (unlocked) {
        btn.className = 'card-action-btn equip';
        btn.textContent = this.t('equip');
      } else if (canAfford) {
        btn.className = 'card-action-btn buy';
        btn.textContent = `${this.t('unlock')} · 🪷 ${cat.cost}`;
      } else {
        btn.className = 'card-action-btn locked';
        btn.textContent = `🔒 🪷 ${cat.cost}`;
      }
      btn.addEventListener('click', () => {
        const res = this.store.unlockOrEquipCat(cat.id);
        if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
      });
      if (!unlocked) {
        const actions = document.createElement('div');
        actions.className = 'card-actions-row';
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'card-preview-btn';
        previewBtn.textContent = `👁️ ${this.t('preview')}`;
        previewBtn.addEventListener('click', () => {
          this.cb.onStartPreview?.({
            type: 'cat',
            id: cat.id,
            item: cat,
            returnSheet: 'cats',
          });
        });
        actions.appendChild(previewBtn);
        actions.appendChild(btn);
        card.appendChild(actions);
      } else {
        card.appendChild(btn);
      }
      grid.appendChild(card);
    });
    this.el.sheetBody.appendChild(grid);
  }

  renderBandLockedSheet() {
    const prog = this.store.getBandProgress();
    const pct = Math.min(100, Math.round((prog.unlocked / prog.required) * 100));

    const box = document.createElement('div');
    box.className = 'band-locked-card';
    box.innerHTML = `
      <div style="font-size:2.4rem;margin-bottom:6px">🐱🪵🎵</div>
      <h3 style="margin:0 0 8px;font-size:1.1rem">${this.t('bandLockedTitle')}</h3>
      <p style="margin:0 0 12px;font-size:0.84rem;color:var(--ink-soft);line-height:1.45">${this.t('bandLockedDesc')}</p>
      <div class="band-progress-top" style="justify-content:center;gap:10px">
        <span>${this.t('bandProgress')}: <strong>${prog.unlocked} / ${prog.required}</strong></span>
      </div>
      <div class="band-progress-bar" style="max-width:260px;margin:8px auto 0">
        <div class="band-progress-fill" style="width:${pct}%"></div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'primary-btn full-btn';
    btn.textContent = `🐱 ${this.t('tabCats')} (${prog.unlocked}/${prog.required})`;
    btn.addEventListener('click', () => this.openSheet('cats'));
    box.appendChild(btn);
    this.el.sheetBody.appendChild(box);
  }

  renderSongbookSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const list = document.createElement('div');
    list.className = 'songbook-list';

    BAND_SONGS.forEach((song) => {
      const unlocked = this.store.isSongUnlocked(song);
      const selected = s.selectedSongId === song.id;
      const scene = getSceneById(song.sceneId);
      const country = getCountryById(song.countryId);

      const row = document.createElement('div');
      row.className = `song-row ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}`;
      row.innerHTML = `
        <div class="song-row-left">
          <div class="scene-emoji-badge" style="width:40px;height:40px;font-size:1.25rem">${song.emoji}</div>
          <div>
            <div class="song-row-title">${song.title[lang]}</div>
            <div class="song-row-sub">${country.flag} ${scene.name[lang]} · ${song.subtitle[lang]}</div>
          </div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (unlocked) {
        btn.className = `scene-action-btn ${selected && s.bandPlaying ? 'visiting' : 'buy'}`;
        btn.textContent = selected && s.bandPlaying ? `⏸ ${this.t('bandPause')}` : `▶ ${this.t('bandPlay')}`;
        btn.addEventListener('click', () => {
          if (selected && s.bandPlaying) {
            this.store.setBandPlaying(false);
          } else {
            this.store.setSelectedSong(song.id, { autoStart: true });
            this.closeSheet();
          }
        });
      } else {
        btn.className = 'scene-action-btn visit';
        btn.textContent = `🔒 ${this.t('goToScene')}`;
        btn.addEventListener('click', () => this.jumpToScene(song.sceneId));
      }

      row.appendChild(btn);
      list.appendChild(row);
    });

    this.el.sheetBody.appendChild(list);
  }

  renderStyleSheet() {
    const s = this.store.state;
    const lang = s.lang;

    if (this.styleSubtab === 'hats') {
      this.renderUnlockGrid(
        HATS,
        s.unlockedHats,
        s.equippedHat,
        (id) => {
          const res = this.store.unlockOrEquipHat(id);
          if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
        },
        'hat'
      );
    } else if (this.styleSubtab === 'fish') {
      this.renderUnlockGrid(
        FISH_SKINS,
        s.unlockedFish,
        s.equippedFish,
        (id) => {
          const res = this.store.unlockOrEquipFish(id);
          if (res.ok) {
            this.cb.onUnlockOrEquip?.(res.action);
            this.cb.onPreviewFish?.(id);
          }
        },
        'fish'
      );
    } else if (this.styleSubtab === 'bowls') {
      this.renderUnlockGrid(
        BOWL_SKINS,
        s.unlockedBowls,
        s.equippedBowl,
        (id) => {
          const res = this.store.unlockOrEquipBowl(id);
          if (res.ok) {
            this.cb.onUnlockOrEquip?.(res.action);
            this.cb.onPreviewBowl?.(id);
          }
        },
        'bowl'
      );
    } else if (this.styleSubtab === 'decor') {
      if (!this.store.isAtHome()) {
        const notice = document.createElement('div');
        notice.className = 'home-decor-notice';
        notice.innerHTML = `<span>🏠 ${this.t('homeDecorNotice')}</span>`;
        const goBtn = document.createElement('button');
        goBtn.type = 'button';
        goBtn.className = 'scene-action-btn buy';
        goBtn.textContent = `🏠 ${this.t('goHome')}`;
        goBtn.addEventListener('click', () => {
          this.store.goHome();
          this.cb.onUnlockOrEquip?.('equipped');
        });
        notice.appendChild(goBtn);
        this.el.sheetBody.appendChild(notice);
      }

      const grid = document.createElement('div');
      grid.className = 'item-grid';
      SHRINE_DECOR.forEach((item) => {
        const unlocked = s.unlockedDecor.includes(item.id);
        const sceneUnlocked = this.store.isSceneUnlocked(item.sceneId);
        const placed = s.placedDecor.includes(item.id);
        const canAfford = s.merit >= item.cost;
        const scene = getSceneById(item.sceneId);
        const country = getCountryById(scene.countryId);

        const card = document.createElement('div');
        card.className = `item-card ${placed ? 'selected' : ''}`;
        card.innerHTML = `
          <div>
            <div class="item-top">
              <div class="item-avatar">${item.emoji}</div>
              <div class="item-meta">
                <div class="item-name">${item.name[lang]}</div>
                <div class="scene-req-pill">${country.flag} ${scene.name[lang]}</div>
              </div>
            </div>
            <div class="item-desc" style="margin-top:7px">${item.desc[lang]}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.type = 'button';
        if (unlocked && placed) {
          btn.className = 'card-action-btn equipped';
          btn.textContent = `✓ ${this.t('placed')}`;
          btn.addEventListener('click', () => {
            const res = this.store.unlockOrToggleDecor(item.id);
            if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
          });
        } else if (unlocked) {
          btn.className = 'card-action-btn equip';
          btn.textContent = this.t('place');
          btn.addEventListener('click', () => {
            const res = this.store.unlockOrToggleDecor(item.id);
            if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
          });
        } else if (!sceneUnlocked) {
          btn.className = 'card-action-btn locked';
          btn.textContent = `🔒 ${this.t('goToScene')}`;
          btn.addEventListener('click', () => this.jumpToScene(item.sceneId));
        } else if (canAfford) {
          btn.className = 'card-action-btn buy';
          btn.textContent = `${this.t('unlock')} · 🪷 ${item.cost}`;
          btn.addEventListener('click', () => {
            const res = this.store.unlockOrToggleDecor(item.id);
            if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
          });
        } else {
          btn.className = 'card-action-btn locked';
          btn.textContent = `🔒 🪷 ${item.cost}`;
        }
        if (!unlocked) {
          const actions = document.createElement('div');
          actions.className = 'card-actions-row';
          const previewBtn = document.createElement('button');
          previewBtn.type = 'button';
          previewBtn.className = 'card-preview-btn';
          previewBtn.textContent = `👁️ ${this.t('preview')}`;
          previewBtn.addEventListener('click', () => {
            this.cb.onStartPreview?.({
              type: 'decor',
              id: item.id,
              item,
              returnSheet: 'style',
              returnSubtab: 'decor',
            });
          });
          actions.appendChild(previewBtn);
          actions.appendChild(btn);
          card.appendChild(actions);
        } else {
          card.appendChild(btn);
        }
        grid.appendChild(card);
      });
      this.el.sheetBody.appendChild(grid);
    } else if (this.styleSubtab === 'mood') {
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      ATMOSPHERES.forEach((atmo) => {
        const active = s.atmosphere === atmo.id;
        const card = document.createElement('div');
        card.className = `item-card ${active ? 'selected' : ''}`;
        card.innerHTML = `
          <div class="item-top">
            <div class="item-avatar" style="background:linear-gradient(135deg,${atmo.bgTop},${atmo.bgBottom})">${atmo.emoji}</div>
            <div class="item-meta">
              <div class="item-name">${atmo.name[lang]}</div>
            </div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `card-action-btn ${active ? 'equipped' : 'equip'}`;
        btn.textContent = active ? `✓ ${this.t('active')}` : this.t('use');
        btn.addEventListener('click', () => this.store.setAtmosphere(atmo.id));
        if (!unlocked) {
          const actions = document.createElement('div');
          actions.className = 'card-actions-row';
          const previewBtn = document.createElement('button');
          previewBtn.type = 'button';
          previewBtn.className = 'card-preview-btn';
          previewBtn.textContent = `👁️ ${this.t('preview')}`;
          previewBtn.addEventListener('click', () => {
            this.cb.onStartPreview?.({
              type: 'decor',
              id: item.id,
              item,
              returnSheet: 'style',
              returnSubtab: 'decor',
            });
          });
          actions.appendChild(previewBtn);
          actions.appendChild(btn);
          card.appendChild(actions);
        } else {
          card.appendChild(btn);
        }
        grid.appendChild(card);
      });
      this.el.sheetBody.appendChild(grid);
    }
  }

  renderFortunesSheet() {
    const s = this.store.state;
    const lang = s.lang;
    if (s.collectedFortunes.length === 0) {
      const msg = document.createElement('div');
      msg.className = 'fortune-empty-state';
      msg.innerHTML = `<div style="font-size:2.2rem;margin-bottom:8px">🎋</div><div>${this.t('fortuneEmpty')}</div>`;
      this.el.sheetBody.appendChild(msg);
    }
    const grid = document.createElement('div');
    grid.className = 'fortune-album-grid';
    FORTUNES.forEach((f) => {
      const owned = s.collectedFortunes.includes(f.id);
      const card = document.createElement('div');
      if (!owned) {
        card.className = 'slip-mini uncollected';
        card.textContent = '🎋 ???';
      } else {
        card.className = 'slip-mini';
        card.innerHTML = `
          <div class="slip-mini-head">
            <span>${I18N[lang].rarity[f.rarity]}</span>
            <span>${f.emoji}</span>
          </div>
          <div class="slip-mini-title">${f.title[lang]}</div>
          <div class="slip-mini-body">${f.body[lang]}</div>
        `;
      }
      grid.appendChild(card);
    });
    this.el.sheetBody.appendChild(grid);
  }

  renderUnlockGrid(list, unlockedIds, equippedId, onClickItem, itemType = null) {
    const s = this.store.state;
    const lang = s.lang;
    const grid = document.createElement('div');
    grid.className = 'item-grid';

    list.forEach((item) => {
      const unlocked = unlockedIds.includes(item.id);
      const sceneUnlocked = this.store.isSceneUnlocked(item.sceneId);
      const equipped = equippedId === item.id;
      const canAfford = s.merit >= item.cost;
      const scene = item.sceneId ? getSceneById(item.sceneId) : null;
      const country = scene ? getCountryById(scene.countryId) : null;

      const card = document.createElement('div');
      card.className = `item-card ${equipped ? 'selected' : ''}`;
      card.innerHTML = `
        <div>
          <div class="item-top">
            <div class="item-avatar">${item.emoji}</div>
            <div class="item-meta">
              <div class="item-name">${item.name[lang]}</div>
              ${scene ? `<div class="scene-req-pill">${country.flag} ${scene.name[lang]}</div>` : ''}
            </div>
          </div>
          <div class="item-desc" style="margin-top:7px">${item.desc[lang]}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'card-action-btn equipped';
        btn.textContent = `✓ ${this.t('equipped')}`;
        btn.addEventListener('click', () => onClickItem(item.id));
      } else if (unlocked) {
        btn.className = 'card-action-btn equip';
        btn.textContent = this.t('equip');
        btn.addEventListener('click', () => onClickItem(item.id));
      } else if (!sceneUnlocked) {
        btn.className = 'card-action-btn locked';
        btn.textContent = `🔒 ${this.t('goToScene')}`;
        btn.addEventListener('click', () => this.jumpToScene(item.sceneId));
      } else if (canAfford) {
        btn.className = 'card-action-btn buy';
        btn.textContent = `${this.t('unlock')} · 🪷 ${item.cost}`;
        btn.addEventListener('click', () => onClickItem(item.id));
      } else {
        btn.className = 'card-action-btn locked';
        btn.textContent = `🔒 🪷 ${item.cost}`;
      }

      if (!unlocked && itemType) {
        const actions = document.createElement('div');
        actions.className = 'card-actions-row';
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'card-preview-btn';
        previewBtn.textContent = `👁️ ${this.t('preview')}`;
        previewBtn.addEventListener('click', () => {
          this.cb.onStartPreview?.({
            type: itemType,
            id: item.id,
            item,
            returnSheet: 'style',
            returnSubtab: this.styleSubtab,
          });
        });
        actions.appendChild(previewBtn);
        actions.appendChild(btn);
        card.appendChild(actions);
      } else {
        card.appendChild(btn);
      }
      grid.appendChild(card);
    });

    this.el.sheetBody.appendChild(grid);
  }
}
