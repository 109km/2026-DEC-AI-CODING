import {
  ATMOSPHERES,
  BAND_REQUIRED_CATS,
  BAND_SCALE_NOTES,
  BAND_SONGS,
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

export class AppUI {
  constructor(store, callbacks) {
    this.store = store;
    this.cb = callbacks;

    this.activeSheet = null; // 'world' | 'cats' | 'band' | 'style' | 'fortunes' | 'songbook' | null
    const initCountry = this.store.getActiveScene().countryId;
    this.selectedCountryId = initCountry === 'home' ? 'japan' : (initCountry || 'japan');
    this.styleSubtab = 'hats'; // 'hats' | 'fish' | 'decor' | 'mood'
    this.hasTappedOnce = false;
    this.comboHideTimer = null;
    this.padTimers = new Map();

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
      btnAuto: document.getElementById('btn-auto'),
      autoLabel: document.getElementById('auto-label'),
      btnPet: document.getElementById('btn-pet'),
      btnWeather: document.getElementById('btn-weather'),
      weatherEmoji: document.getElementById('weather-emoji'),
      weatherLabel: document.getElementById('weather-label'),
      dockBtns: Array.from(document.querySelectorAll('.dock-btn')),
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
  }

  t(key) {
    const lang = this.store.state.lang;
    return I18N[lang]?.[key] ?? I18N.en[key] ?? key;
  }

  bindEvents() {
    this.el.btnLang.addEventListener('click', () => this.store.toggleLanguage());
    this.el.btnSound.addEventListener('click', () => this.store.toggleSound());
    this.el.btnRain.addEventListener('click', () => this.store.toggleAmbient());
    this.el.btnAuto.addEventListener('click', () => this.store.toggleAutoChant());
    this.el.btnPet.addEventListener('click', () => this.cb.onPetButton?.());
    this.el.btnWeather.addEventListener('click', () => this.store.cycleAtmosphere());

    this.el.btnLocation.addEventListener('click', () => {
      const cid = this.store.getActiveScene().countryId;
      if (cid && cid !== 'home') this.selectedCountryId = cid;
      this.openSheet('world');
    });

    this.el.btnGoHome.addEventListener('click', () => {
      const res = this.store.goHome();
      if (res.ok) this.cb.onUnlockOrEquip?.('equipped');
    });

    this.el.fortuneMeterBtn.addEventListener('click', () => {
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

    // Wish customizer modal
    this.el.btnWish.addEventListener('click', () => this.openWishModal());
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
    this.el.sheetBackdrop.classList.add('hidden');
    this.el.bottomSheet.classList.add('hidden');
    this.el.dockBtns.forEach((b) => b.classList.remove('active'));
  }

  renderAll() {
    const s = this.store.state;
    const lang = s.lang;
    const isBand = s.mode === 'band';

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
    this.el.fortuneRingFill.style.strokeDashoffset = `${offset}`;
    const ready = this.store.canDrawFortune();
    this.el.fortuneMeterBtn.classList.toggle('ready', ready);
    this.el.fortuneMeterTitle.textContent = ready ? this.t('drawFortune') : this.t('fortune');
    this.el.fortuneMeterSub.textContent = `${s.fortuneCharge} / ${FORTUNE_GOAL}`;

    this.el.langLabel.textContent = this.t('languageSwitch');
    this.el.soundIcon.textContent = s.soundOn ? '🔊' : '🔇';
    this.el.btnRain.classList.toggle('active', s.ambientOn);

    // Location, Home Return & Wish chips
    const activeScene = this.store.getActiveScene();
    const activeCountry = getCountryById(activeScene.countryId);
    const atHome = this.store.isAtHome();
    this.el.locationFlag.textContent = activeCountry.flag;
    this.el.locationName.textContent = activeScene.name[lang];
    this.el.btnGoHome.classList.toggle('hidden', atHome);
    this.el.btnWish.classList.toggle('hidden', isBand);
    this.el.currentWishText.textContent = this.store.getWishChipText();

    // Tap hint text adapts to Solo vs Band
    if (this.el.tapHintText) {
      this.el.tapHintText.textContent = isBand ? this.t('bandTapHint') : this.t('tapHint');
    }

    // Solo vs Band Dock visibility
    this.el.app.classList.toggle('is-band', isBand);
    this.el.soloDockWrap.classList.toggle('hidden', isBand);
    this.el.bandDockWrap.classList.toggle('hidden', !isBand);

    // Solo Quick Bar states
    this.el.btnAuto.classList.toggle('active', s.autoChant);
    this.el.autoLabel.textContent = s.autoChant ? this.t('autoOn') : this.t('autoOff');
    this.el.weatherEmoji.textContent = s.useSceneEnv ? '🌤️' : atmo.emoji;
    this.el.weatherLabel.textContent = s.useSceneEnv ? this.t('subMood') : atmo.name[lang];

    // Badges & notification dots
    this.el.dotWorld.classList.toggle('hidden', !this.store.hasAffordableScene());
    this.el.dotCats.classList.toggle('hidden', !this.store.hasAffordableIn(CATS, s.unlockedCats));
    this.el.catsCountBadge.textContent = `${s.unlockedCats.length}/${CATS.length}`;

    const bandUnlocked = this.store.isBandUnlocked();
    this.el.bandLockBadge.textContent = bandUnlocked ? 'LIVE' : `${s.unlockedCats.length}/7`;
    this.el.dockBandBtn.classList.toggle('band-ready', bandUnlocked);

    const canBuyStyle =
      this.store.hasAffordableIn(HATS, s.unlockedHats) ||
      this.store.hasAffordableIn(FISH_SKINS, s.unlockedFish) ||
      this.store.hasAffordableIn(SHRINE_DECOR, s.unlockedDecor);
    this.el.dotStyle.classList.toggle('hidden', !canBuyStyle);
    this.el.fortuneCountBadge.textContent = `${s.collectedFortunes.length}/${FORTUNES.length}`;

    if (isBand) {
      this.renderBandDock();
    }

    if (this.activeSheet) {
      this.renderSheet();
    }
  }

  renderBandDock() {
    const s = this.store.state;
    const lang = s.lang;
    const isSong = s.bandSubMode === 'song';
    const song = this.store.getSelectedSong();

    this.el.btnBandFree.classList.toggle('active', !isSong);
    this.el.btnBandAuto.classList.toggle('active', isSong);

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
    };
    this.el.sheetTitle.textContent = titles[this.activeSheet] || '';
    this.el.sheetMeritValue.textContent = s.merit.toLocaleString();

    // Subtabs
    if (this.activeSheet === 'style') {
      this.el.sheetSubtabs.classList.remove('hidden');
      this.el.sheetSubtabs.innerHTML = '';
      [
        { id: 'hats', label: `🎩 ${this.t('subHats')}` },
        { id: 'fish', label: `🪵 ${this.t('subFish')}` },
        { id: 'decor', label: `🏮 ${this.t('subDecor')}` },
        { id: 'mood', label: `🌅 ${this.t('subMood')}` },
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
      this.closeSheet();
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
        }
      });

      head.appendChild(actionBtn);
      card.appendChild(head);

      // Scene-Gated Cultural Properties right inside each scene card!
      const allProps = [
        ...catalog.hats.map((item) => ({ type: 'hat', item })),
        ...catalog.decor.map((item) => ({ type: 'decor', item })),
        ...catalog.fish.map((item) => ({ type: 'fish', item })),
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
                : s.unlockedFish.includes(item.id);
          const isEquipped =
            type === 'hat'
              ? s.equippedHat === item.id
              : type === 'decor'
                ? s.placedDecor.includes(item.id)
                : s.equippedFish === item.id;
          const affordable = isUnlocked && s.merit >= item.cost;

          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `scene-prop-chip ${!isUnlocked ? 'scene-locked' : isEquipped ? 'equipped' : isOwned ? 'owned' : ''}`;

          let tagHtml = '';
          if (!isUnlocked) {
            tagHtml = `<span class="scene-prop-tag">🔒</span>`;
          } else if (isEquipped) {
            tagHtml = `<span class="scene-prop-tag ok">✓</span>`;
          } else if (isOwned) {
            tagHtml = `<span class="scene-prop-tag ok">${type === 'decor' ? this.t('place') : this.t('equip')}</span>`;
          } else if (affordable) {
            tagHtml = `<span class="scene-prop-tag buy">🪷 ${item.cost}</span>`;
          } else {
            tagHtml = `<span class="scene-prop-tag">🪷 ${item.cost}</span>`;
          }

          chip.innerHTML = `
            <span class="scene-prop-left">
              <span>${item.emoji}</span>
              <span class="scene-prop-name">${item.name[lang]}</span>
            </span>
            ${tagHtml}
          `;

          if (isUnlocked) {
            chip.addEventListener('click', () => {
              let res;
              if (type === 'hat') res = this.store.unlockOrEquipHat(item.id);
              else if (type === 'decor') res = this.store.unlockOrToggleDecor(item.id);
              else res = this.store.unlockOrEquipFish(item.id);
              if (res?.ok) {
                this.cb.onUnlockOrEquip?.(res.action);
                if (type === 'fish') this.cb.onPreviewFish?.(item.id);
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
          }
          chips.appendChild(chip);
        });

        propsSection.appendChild(chips);

        // Cultural Band Song unlocked by this scene!
        if (catalog.songs.length > 0) {
          const song = catalog.songs[0];
          const songRow = document.createElement('div');
          songRow.className = 'scene-song-banner';
          songRow.innerHTML = `<span>🎵 ${this.t('sceneSong')}: <strong>${song.emoji} ${song.title[lang]}</strong></span>`;
          if (isUnlocked && this.store.isBandUnlocked()) {
            const playNow = document.createElement('button');
            playNow.type = 'button';
            playNow.className = 'scene-action-btn buy';
            playNow.style.padding = '4px 10px';
            playNow.style.fontSize = '0.72rem';
            playNow.textContent = `▶ ${this.t('tabBand')}`;
            playNow.addEventListener('click', () => {
              this.store.unlockOrEnterScene(scene.id);
              this.store.setMode('band');
              this.store.setSelectedSong(song.id, { autoStart: true });
              this.closeSheet();
            });
            songRow.appendChild(playNow);
          }
          propsSection.appendChild(songRow);
        }

        card.appendChild(propsSection);
      }

      list.appendChild(card);
    });

    this.el.sheetBody.appendChild(list);
  }

  renderCatsSheet() {
    const s = this.store.state;
    const lang = s.lang;
    const prog = this.store.getBandProgress();

    // Band Roster Progress Banner
    const banner = document.createElement('div');
    banner.className = 'band-progress-banner';
    const pct = Math.min(100, Math.round((prog.unlocked / prog.required) * 100));
    banner.innerHTML = `
      <div class="band-progress-top">
        <span>🎵 ${this.t('bandProgress')}: ${prog.unlocked} / ${prog.required}</span>
        <span>${prog.ready ? '✨ READY!' : `${pct}%`}</span>
      </div>
      <div class="band-progress-bar">
        <div class="band-progress-fill" style="width:${pct}%"></div>
      </div>
    `;
    if (prog.ready) {
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'primary-btn full-btn';
      goBtn.style.marginTop = '10px';
      goBtn.style.padding = '9px 12px';
      goBtn.textContent = `🎵 ${this.t('bandEnter')}`;
      goBtn.addEventListener('click', () => {
        this.closeSheet();
        this.store.setMode('band');
      });
      banner.appendChild(goBtn);
    }
    this.el.sheetBody.appendChild(banner);

    const grid = document.createElement('div');
    grid.className = 'item-grid';
    CATS.forEach((cat) => {
      const unlocked = s.unlockedCats.includes(cat.id);
      const equipped = s.equippedCat === cat.id;
      const canAfford = s.merit >= cat.cost;

      const card = document.createElement('div');
      card.className = `item-card ${equipped ? 'selected' : ''}`;
      card.innerHTML = `
        <div>
          <div class="item-top">
            <div class="item-avatar" style="background:${cat.swatch}33;border-color:${cat.swatch}">${cat.emoji}</div>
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
      card.appendChild(btn);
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
      this.renderUnlockGrid(HATS, s.unlockedHats, s.equippedHat, (id) => {
        const res = this.store.unlockOrEquipHat(id);
        if (res.ok) this.cb.onUnlockOrEquip?.(res.action);
      });
    } else if (this.styleSubtab === 'fish') {
      this.renderUnlockGrid(FISH_SKINS, s.unlockedFish, s.equippedFish, (id) => {
        const res = this.store.unlockOrEquipFish(id);
        if (res.ok) {
          this.cb.onUnlockOrEquip?.(res.action);
          this.cb.onPreviewFish?.(id);
        }
      });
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
        card.appendChild(btn);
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
        card.appendChild(btn);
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

  renderUnlockGrid(list, unlockedIds, equippedId, onClickItem) {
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
              ${item.noteLabel ? `<div class="cat-note-pill">♪ ${item.noteLabel} (${item.noteName})</div>` : ''}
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

      card.appendChild(btn);
      grid.appendChild(card);
    });

    this.el.sheetBody.appendChild(grid);
  }
}
