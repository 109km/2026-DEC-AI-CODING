// Sleep Mode ASMR mixer & Daytime Scene Audio sheet renderers.
// Mixed onto AppUI.prototype.
import { SCENE_ASMR_PROFILES, getSceneAsmrProfile } from '../data/sceneAsmrProfiles.js';

export const audioSheetMethods = {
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
    const autoFishVolVal = this.el.sheetBody.querySelector('[data-auto-val="fishVolume"]');
    if (autoFishVolVal) autoFishVolVal.textContent = `${Math.round((ac.fishVolume ?? 1.0) * 100)}%`;
    const autoBowlVolVal = this.el.sheetBody.querySelector('[data-auto-val="bowlVolume"]');
    if (autoBowlVolVal) autoBowlVolVal.textContent = `${Math.round((ac.bowlVolume ?? 1.0) * 100)}%`;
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
  },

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

    const fishVolPct = Math.round((ac.fishVolume ?? 1.0) * 100);
    const bowlVolPct = Math.round((ac.bowlVolume ?? 1.0) * 100);
    const wrap = document.createElement('div');
    wrap.className = 'scene-audio-wrap';

    // 1) WOODEN FISH & ALMS BOWL VOLUME & KNOCKING RATE CONTROL CARD (Wake-Up Mode)
    const rateCard = document.createElement('div');
    rateCard.className = 'scene-audio-section';
    rateCard.innerHTML = `
      <div class="sleep-section-head">
        <div>
          <div class="sleep-section-title">📿 ${lang === 'zh' ? '木鱼与颂钵控制' : 'Wooden Fish & Alms Bowl'}</div>
          <div class="sleep-section-sub">${lang === 'zh' ? '醒着与伴眠共用音量与频率（伴眠中频率渐慢至 0.7×）' : 'Volume & knocking rate shared with Sleep Mode (rate eases to 0.7× while sleeping)'}</div>
        </div>
        <button type="button" class="asmr-toggle-btn ${autoOn ? 'on' : ''}" data-auto-main-toggle>
          ${autoOn ? (lang === 'zh' ? '自动开' : 'Auto ON') : lang === 'zh' ? '自动关' : 'Auto OFF'}
        </button>
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🪵 ${lang === 'zh' ? '木鱼音量' : 'Wooden Fish Volume'}</span>
          <span class="asmr-row-val" data-auto-val="fishVolume">${fishVolPct}%</span>
        </div>
        <input class="asmr-slider" type="range" min="0" max="100" step="1" value="${fishVolPct}" data-auto-slider="fishVolume" />
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🔔 ${lang === 'zh' ? '颂钵音量' : 'Alms Bowl Volume'}</span>
          <span class="asmr-row-val" data-auto-val="bowlVolume">${bowlVolPct}%</span>
        </div>
        <input class="asmr-slider" type="range" min="0" max="100" step="1" value="${bowlVolPct}" data-auto-slider="bowlVolume" />
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">
            🪵 ${lang === 'zh' ? '木鱼频率' : 'Wooden Fish Rate'}
            <button type="button" class="rate-mini-toggle ${ac.fishEnabled ? 'on' : ''}" data-auto-fish-toggle>${ac.fishEnabled ? (lang === 'zh' ? '开' : 'ON') : lang === 'zh' ? '关' : 'OFF'}</button>
          </span>
          <span class="asmr-row-val" data-auto-val="fishBpm">${ac.fishBpm} BPM · ${fishSecStr}s</span>
        </div>
        <input class="asmr-slider" type="range" min="20" max="60" step="1" value="${ac.fishBpm}" data-auto-slider="fishBpm" />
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
    rateCard.querySelector('[data-auto-slider="fishVolume"]').addEventListener('input', (e) => {
      this.store.setAutoConfig({ fishVolume: Number(e.target.value) / 100 });
    });
    rateCard.querySelector('[data-auto-slider="bowlVolume"]').addEventListener('input', (e) => {
      this.store.setAutoConfig({ bowlVolume: Number(e.target.value) / 100 });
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
  },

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
          <span class="asmr-row-label">🪵 ${lang === 'zh' ? '木鱼音量（全局共用）' : 'Wooden Fish Volume (Shared)'}</span>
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
          <span class="asmr-row-label">🔔 ${lang === 'zh' ? '颂钵音量（全局共用）' : 'Alms Bowl Volume (Shared)'}</span>
          <span class="asmr-row-val" data-asmr-val="bowlVolume">${Math.round(bowlVol * 100)}%</span>
        </div>
        <input class="asmr-slider" type="range" min="0" max="100" step="1" value="${Math.round(bowlVol * 100)}" data-asmr-slider="bowlVolume" />
      </div>
      <div class="asmr-row">
        <div class="asmr-row-top">
          <span class="asmr-row-label">🪵 ${lang === 'zh' ? '木鱼敲击频率（全局共用）' : 'Wooden Fish Rate (Shared)'}</span>
          <span class="asmr-row-val" data-asmr-val="fishBpm">${cfg.fishBpm} BPM · ${(60 / Math.max(20, cfg.fishBpm)).toFixed(1)}s${cfg.fishSlowDown && (this._sleepReadout.rateMult ?? 1) < 0.995 ? ` · ${(this._sleepReadout.rateMult ?? 1).toFixed(2)}×` : ''}</span>
        </div>
        <input class="asmr-slider" type="range" min="20" max="60" step="1" value="${cfg.fishBpm}" data-asmr-slider="fishBpm" />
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
};
