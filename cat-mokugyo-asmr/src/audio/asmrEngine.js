// Pure Web Audio procedural ASMR & Sleep Companion Synthesizer (0 KB audio assets, Xiaohongshu-safe!)
// Architecture:
//   - Main sound: SINGLE equipped wooden fish played through a warm, muffled felt-mallet filter at slow sleep BPM.
//   - White noise layers: 100% tied to the active Scene + unlocked/placed Properties (Cat, Campfire, Koi/Fountain, Tea, Jukebox, Lanterns/Sakura, Incense).

export const SCENE_ASMR_PROFILES = {
  home: {
    noiseType: 'rain',
    emoji: '🌧️',
    name: { en: 'Window Rain & Quiet Room', zh: '窗外微雨 · 静室白噪' },
    desc: { en: 'Soft raindrops tapping the Home window', zh: '细雨轻敲猫猫小屋玻璃窗' },
    filterFreq: 760,
    filterQ: 0.45,
    dripRate: 0.35,
  },
  jp_shrine: {
    noiseType: 'rain',
    emoji: '⛩️',
    name: { en: 'Kyoto Temple Eave Rain', zh: '京都古寺檐雨' },
    desc: { en: 'Rain on cedar eaves & misty hillside', zh: '古寺木檐细雨与山林清雾' },
    filterFreq: 860,
    filterQ: 0.5,
    dripRate: 0.5,
  },
  jp_festival: {
    noiseType: 'water_lap',
    emoji: '🚣',
    name: { en: 'Lantern River Night Lap', zh: '游船夜河水波' },
    desc: { en: 'Gentle river ripples against the hull', zh: '画舫船舷轻拍的温柔河水声' },
    filterFreq: 520,
    filterQ: 0.7,
    dripRate: 0.25,
  },
  cn_teahouse: {
    noiseType: 'rain',
    emoji: '🏞️',
    name: { en: 'Guilin Misty Lake Rain', zh: '漓江烟雨微澜' },
    desc: { en: 'Fine drizzle over bamboo raft canopy', zh: '细密烟雨落在乌篷竹筏顶棚' },
    filterFreq: 980,
    filterQ: 0.48,
    dripRate: 0.42,
  },
  cn_lantern: {
    noiseType: 'wind',
    emoji: '🏮',
    name: { en: 'Midnight Eaves Breeze', zh: '宫檐子夜清风' },
    desc: { en: 'Soft breeze drifting across palace tiles', zh: '拂过金色琉璃瓦的温柔夜风' },
    filterFreq: 420,
    filterQ: 1.1,
    dripRate: 0.15,
  },
  eg_temple: {
    noiseType: 'wind',
    emoji: '🏜️',
    name: { en: 'Warm Desert Sand Wind', zh: '金字塔沙漠暖风' },
    desc: { en: 'Low brown-noise breeze across Giza dunes', zh: '掠过吉萨沙丘的低沉沙漠暖风' },
    filterFreq: 310,
    filterQ: 0.9,
    dripRate: 0.0,
  },
  eg_oasis: {
    noiseType: 'water_lap',
    emoji: '🌙',
    name: { en: 'Starry Nile Oasis Lap', zh: '尼罗星夜水波' },
    desc: { en: 'Calm starry river water & warm night air', zh: '星空下轻柔拍岸的绿洲河水' },
    filterFreq: 460,
    filterQ: 0.8,
    dripRate: 0.22,
  },
  mx_plaza: {
    noiseType: 'water_lap',
    emoji: '🛶',
    name: { en: 'Xochimilco Canal Ripples', zh: '花船运河轻波' },
    desc: { en: 'Warm canal water drifting past boat hull', zh: '彩绘花船划过宁静运河的细浪' },
    filterFreq: 540,
    filterQ: 0.65,
    dripRate: 0.3,
  },
  mx_fiesta: {
    noiseType: 'crickets',
    emoji: '🌼',
    name: { en: 'Marigold Night Crickets', zh: '万寿菊夜虫鸣' },
    desc: { en: 'Warm dusk air & distant fiesta crickets', zh: '温暖花夜的微风与远处虫鸣' },
    filterFreq: 360,
    filterQ: 0.95,
    dripRate: 0.0,
  },
  usa_diner: {
    noiseType: 'rain',
    emoji: '🪩',
    name: { en: 'Route 66 Highway Night Rain', zh: '66号公路夜雨' },
    desc: { en: 'Soft twilight rain on desert blacktop', zh: '洒在公路与霓虹餐厅外的微雨' },
    filterFreq: 680,
    filterQ: 0.55,
    dripRate: 0.28,
  },
  usa_canyon: {
    noiseType: 'crickets',
    emoji: '🌌',
    name: { en: 'Canyon Wind & Night Crickets', zh: '星光峡谷夜风虫鸣' },
    desc: { en: 'Deep canyon breeze under the Milky Way', zh: '银河星空下的低沉峡谷微风与虫鸣' },
    filterFreq: 330,
    filterQ: 1.0,
    dripRate: 0.0,
  },
  eu_cafe: {
    noiseType: 'rain',
    emoji: '🥐',
    name: { en: 'Parisian Awning Rain', zh: '巴黎露台细雨' },
    desc: { en: 'Cozy rain pattering on Montmartre awning', zh: '细雨轻敲蒙马特露台遮阳篷' },
    filterFreq: 880,
    filterQ: 0.45,
    dripRate: 0.48,
  },
  eu_palace: {
    noiseType: 'palace_hum',
    emoji: '👑',
    name: { en: 'Versailles Rain on Tall Glass', zh: '凡尔赛宫窗微雨' },
    desc: { en: 'Muffled rain outside velvet mirror hall', zh: '红丝绒镜厅高窗外沉静的微雨声' },
    filterFreq: 480,
    filterQ: 0.6,
    dripRate: 0.18,
  },
};

// Property-linked white noises: each layer is powered by real collectible properties!
export const PROPERTY_ASMR_LAYERS = [
  {
    id: 'cat_purr',
    emoji: '🐱',
    alwaysUnlocked: true,
    requiredDecor: [],
    name: { en: 'Cat Purr', zh: '猫咪呼噜' },
    source: { en: 'Your Companion Cat', zh: '当前陪伴猫咪' },
    defaultVol: 0.55,
  },
  {
    id: 'campfire',
    emoji: '🔥',
    requiredDecor: ['campfire'],
    name: { en: 'Campfire Crackle', zh: '篝火噼啪' },
    source: { en: 'Canyon Campfire', zh: '峡谷小篝火' },
    defaultVol: 0.45,
  },
  {
    id: 'water_brook',
    emoji: '🪷',
    requiredDecor: ['pond', 'oasis_fountain'],
    name: { en: 'Koi Water & Bamboo', zh: '水钵溪流' },
    source: { en: 'Koi Basin / Nile Fountain', zh: '锦鲤水钵 / 尼罗水泉' },
    defaultVol: 0.35,
  },
  {
    id: 'tea_steam',
    emoji: '🍵',
    requiredDecor: ['tea', 'china_tea'],
    name: { en: 'Simmering Tea Kettle', zh: '煮茶微沸' },
    source: { en: 'Matcha / Qinghua Tea Set', zh: '抹茶团子 / 青花瓷茶盘' },
    defaultVol: 0.0,
  },
  {
    id: 'vinyl_crackle',
    emoji: '🍩',
    requiredDecor: ['usa_jukebox'],
    name: { en: 'Lo-Fi Vinyl Crackle', zh: '黑胶唱片底噪' },
    source: { en: 'Diner Jukebox', zh: '复古点唱机' },
    defaultVol: 0.0,
  },
  {
    id: 'wind_chimes',
    emoji: '🏮',
    requiredDecor: ['lanterns', 'cn_lantern_arch', 'sakura'],
    name: { en: 'Breeze & Wind Chimes', zh: '晚风与清铃' },
    source: { en: 'Lanterns / Sakura Bonsai', zh: '暖光灯笼 / 樱花盆景' },
    defaultVol: 0.25,
  },
  {
    id: 'temple_pink',
    emoji: '🪔',
    requiredDecor: ['incense', 'marigold_altar'],
    name: { en: 'Velvet Pink Noise', zh: '檀香静谧粉红噪' },
    source: { en: 'Incense / Marigold Altar', zh: '青铜香炉 / 万寿菊烛台' },
    defaultVol: 0.3,
  },
];

export function isPropertyAsmrUnlocked(layer, unlockedDecor = []) {
  if (layer.alwaysUnlocked) return true;
  return layer.requiredDecor.some((id) => unlockedDecor.includes(id));
}

export class AsmrSleepEngine {
  constructor(soundEngine, { onFishPulse, onBowlPulse } = {}) {
    this.soundEngine = soundEngine;
    this.onFishPulse = onFishPulse;
    this.onBowlPulse = onBowlPulse;

    this.active = false;
    this.busGain = null;
    this.noiseBuffer = null;
    this.brownBuffer = null;

    // Active continuous audio node groups
    this.sceneGroup = null;
    this.propGroups = new Map();
    this.eventTimers = [];

    // Slow lullaby Wooden Fish + Alms Bowl sleep scheduler
    this.fishTimer = null;
    this.fishEnabled = true;
    this.fishVolume = 0.50;
    this.fishBpm = 32;
    this.fishSlowDown = true;
    this.effectiveBpm = 32;
    this.fishProfile = 'camphor';
    this.fishNoteIndex = 0;

    // Alms Bowl gentle bedtime chimes woven into the slow sleep cadence
    this.bowlEnabled = true;
    this.bowlVolume = 0.56;
    this.bowlProfile = 'brass_temple';
    this.bowlEvery = 6;
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;

    // Scene & property layer state
    this.sceneId = 'home';
    this.sceneVolume = 0.58;
    this.catId = 'mikan';
    this.propVolumes = {};
    PROPERTY_ASMR_LAYERS.forEach((l) => {
      this.propVolumes[l.id] = l.defaultVol;
    });
    this.unlockedDecor = ['incense'];

    // Master fade multiplier (for smooth sleep timer fade-out)
    this.fadeMultiplier = 1.0;
  }

  _ensureCtx() {
    const ctx = this.soundEngine.ensureContext();
    if (!ctx) return null;

    if (!this.busGain) {
      this.busGain = ctx.createGain();
      this.busGain.gain.value = 0.0001;
      // Connect directly to compressor (so sleep audio gets warm gentle compression!)
      this.busGain.connect(this.soundEngine.compressor || ctx.destination);
    }

    if (!this.noiseBuffer) {
      // 4-second seamless pink noise buffer
      const len = Math.floor(ctx.sampleRate * 4.0);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          b3 = 0.1848 * w;
          out[i] = (b0 + b1 + b2 + b3) * 0.12;
        }
        // Smooth crossfade at seam so loop is 100% click-free!
        const xf = Math.floor(ctx.sampleRate * 0.08);
        for (let i = 0; i < xf; i++) {
          const t = i / xf;
          out[i] = out[i] * t + out[len - xf + i] * (1 - t);
        }
      }
      this.noiseBuffer = buf;
    }

    if (!this.brownBuffer) {
      // 4-second seamless deep brown noise buffer (for desert wind, hearth rumble, velvet hum)
      const len = Math.floor(ctx.sampleRate * 4.0);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buf.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          out[i] = last * 2.6;
        }
        const xf = Math.floor(ctx.sampleRate * 0.1);
        for (let i = 0; i < xf; i++) {
          const t = i / xf;
          out[i] = out[i] * t + out[len - xf + i] * (1 - t);
        }
      }
      this.brownBuffer = buf;
    }

    return ctx;
  }

  start(config = {}) {
    this.syncConfig(config);
    const ctx = this._ensureCtx();
    if (!ctx) return;

    this.active = true;
    this.fadeMultiplier = 1.0;
    this.effectiveBpm = this.fishBpm;
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;

    const now = ctx.currentTime;
    const targetMaster = this.soundEngine.soundOn ? 0.95 : 0.0001;
    this.busGain.gain.cancelScheduledValues(now);
    this.busGain.gain.setTargetAtTime(targetMaster, now, 0.35);

    this._rebuildSceneNoise();
    this._syncAllPropertyLayers();
    this._startEventLoops();
    this._scheduleNextSleepBeat(true);
  }

  stop() {
    this.active = false;
    this._clearFishTimer();
    this._clearEventLoops();

    const ctx = this.soundEngine.ctx;
    if (this.busGain && ctx) {
      const now = ctx.currentTime;
      this.busGain.gain.cancelScheduledValues(now);
      this.busGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }

    const oldScene = this.sceneGroup;
    const oldProps = Array.from(this.propGroups.values());
    this.sceneGroup = null;
    this.propGroups.clear();

    setTimeout(() => {
      if (oldScene) this._disposeGroup(oldScene);
      oldProps.forEach((g) => this._disposeGroup(g));
    }, 450);
  }

  setFadeMultiplier(mult) {
    this.fadeMultiplier = Math.max(0.0001, Math.min(1, mult));
    const ctx = this.soundEngine.ctx;
    if (this.active && this.busGain && ctx) {
      const target = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
      this.busGain.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.25);
    }
  }

  syncSoundEnabled(on) {
    const ctx = this.soundEngine.ctx;
    if (!this.active || !this.busGain || !ctx) return;
    this.busGain.gain.setTargetAtTime(on ? 0.95 * this.fadeMultiplier : 0.0001, ctx.currentTime, 0.08);
  }

  triggerManualSoftKnock() {
    const ctx = this._ensureCtx();
    if (!ctx || !this.soundEngine.soundOn) return;
    if (this.fishVolume > 0.01) {
      this._playSoftSleepMokugyo(0.84);
    }
    this.onFishPulse?.();
  }

  triggerManualSoftBowl() {
    const ctx = this._ensureCtx();
    if (!ctx || !this.soundEngine.soundOn) return;
    if (this.bowlVolume > 0.01) {
      this._playSoftSleepBowl(0.88);
    }
    this.onBowlPulse?.();
  }

  syncConfig({
    sceneId,
    sceneVolume,
    catId,
    fishProfile,
    fishNoteIndex,
    fishEnabled,
    fishVolume,
    fishBpm,
    fishSlowDown,
    bowlProfile,
    bowlEnabled,
    bowlVolume,
    bowlEvery,
    propVolumes,
    unlockedDecor,
  } = {}) {
    const sceneChanged = sceneId && sceneId !== this.sceneId;
    const catChanged = catId && catId !== this.catId;
    const bpmChanged = typeof fishBpm === 'number' && fishBpm !== this.fishBpm;
    const instrumentToggleChanged =
      (typeof fishEnabled === 'boolean' && fishEnabled !== this.fishEnabled) ||
      (typeof bowlEnabled === 'boolean' && bowlEnabled !== this.bowlEnabled);

    if (sceneId) this.sceneId = sceneId;
    if (typeof sceneVolume === 'number') this.sceneVolume = sceneVolume;
    if (catId) this.catId = catId;
    if (fishProfile) this.fishProfile = fishProfile;
    if (typeof fishNoteIndex === 'number') this.fishNoteIndex = fishNoteIndex;
    if (typeof fishEnabled === 'boolean') this.fishEnabled = fishEnabled;
    if (typeof fishVolume === 'number') this.fishVolume = fishVolume;
    if (typeof fishBpm === 'number') {
      this.fishBpm = fishBpm;
      if (bpmChanged) this.effectiveBpm = fishBpm;
    }
    if (typeof fishSlowDown === 'boolean') this.fishSlowDown = fishSlowDown;
    if (bowlProfile) this.bowlProfile = bowlProfile;
    if (typeof bowlEnabled === 'boolean') this.bowlEnabled = bowlEnabled;
    if (typeof bowlVolume === 'number') this.bowlVolume = bowlVolume;
    if (typeof bowlEvery === 'number') this.bowlEvery = Math.max(3, Math.min(16, bowlEvery));
    if (propVolumes) {
      this.propVolumes = { ...this.propVolumes, ...propVolumes };
    }
    if (unlockedDecor) {
      this.unlockedDecor = [...unlockedDecor];
    }

    if (!this.active) return;

    if (sceneChanged) {
      this._rebuildSceneNoise();
    } else if (this.sceneGroup && this.soundEngine.ctx) {
      this.sceneGroup.gain.gain.setTargetAtTime(this.sceneVolume * 0.42, this.soundEngine.ctx.currentTime, 0.12);
    }

    if (catChanged && this.propGroups.has('cat_purr')) {
      this._disposeGroup(this.propGroups.get('cat_purr'));
      this.propGroups.delete('cat_purr');
    }

    this._syncAllPropertyLayers();

    const anyRhythm = this.fishEnabled || this.bowlEnabled;
    if (bpmChanged || instrumentToggleChanged || !anyRhythm) {
      this._clearFishTimer();
      this.fishBeatsSinceBowl = 0;
      if (anyRhythm) this._scheduleNextSleepBeat(false);
    } else if (anyRhythm && !this.fishTimer) {
      this._scheduleNextSleepBeat(false);
    }
  }

  // ==================== SLOW LULLABY WOODEN FISH + ALMS BOWL SCHEDULER ====================
  _clearFishTimer() {
    if (this.fishTimer) {
      clearTimeout(this.fishTimer);
      this.fishTimer = null;
    }
  }

  _scheduleNextSleepBeat(isFirst = false, customDelayMs = null) {
    this._clearFishTimer();
    if (!this.active || (!this.fishEnabled && !this.bowlEnabled)) return;

    const bpm = Math.max(20, Math.min(56, this.effectiveBpm));
    const baseMs = (60 / bpm) * 1000;
    // Gentle organic bedtime breathing jitter (±3%) so it feels alive and never mechanical
    const jitter = 1 + (Math.random() - 0.5) * 0.06;
    const delayMs =
      customDelayMs !== null
        ? customDelayMs
        : isFirst
          ? 750
          : Math.round(baseMs * jitter);

    this.fishTimer = window.setTimeout(() => {
      if (!this.active || (!this.fishEnabled && !this.bowlEnabled)) return;

      const curBpm = Math.max(20, Math.min(56, this.effectiveBpm));
      const curBaseMs = (60 / curBpm) * 1000;
      let nextDelayMs = null;

      // Case 1: Bowl-only bedtime mode (peaceful solo singing bowl every ~11–15s)
      if (!this.fishEnabled && this.bowlEnabled) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(0.84);
          this.onBowlPulse?.();
        }
        nextDelayMs = Math.max(10500, Math.round(curBaseMs * 5.6));
      } else if (this.bowlEnabled && (isFirst || this.fishBeatsSinceBowl >= this.bowlEvery)) {
        // Case 2: Opening Alms Bowl OR gentle Alms Bowl wave after every N slow wooden knocks!
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(isFirst ? 0.86 : 0.80);
          this.onBowlPulse?.();
        }
        this.fishBeatsSinceBowl = 0;
        // Let the 8–10.5s singing bowl bloom serenely (~4.2–5.8s) before the slow wood resumes
        nextDelayMs = Math.max(isFirst ? 4400 : 4000, Math.round(curBaseMs * (isFirst ? 2.35 : 2.2)));
      } else {
        // Case 3: Slow, gentle wooden fish breath knock (soft inhale/exhale dynamics)
        const breathVel = this.breathParity % 2 === 0 ? 0.84 : 0.70;
        this.breathParity += 1;
        if (this.soundEngine.soundOn && this.fishVolume > 0.01) {
          this._playSoftSleepMokugyo(breathVel);
          this.onFishPulse?.();
        }
        this.fishBeatsSinceBowl += 1;
      }

      // Optional bedtime deceleration smoothly easing down to a deeply hypnotic 22 BPM (~2.73s/knock)
      if (this.fishSlowDown && this.effectiveBpm > 22) {
        this.effectiveBpm = Math.max(22, this.effectiveBpm - 0.14);
      }

      this._scheduleNextSleepBeat(false, nextDelayMs);
    }, delayMs);
  }

  _playSoftSleepMokugyo(breathVel = 0.78) {
    if (!this.soundEngine.ctx || !this.busGain) return;
    // Real recorded wood gently softened for deep sleep
    this.soundEngine.playRealMokugyo(this.fishProfile, {
      velocity: this.fishVolume * breathVel,
      softSleep: true,
      targetNode: this.busGain,
    });
  }

  _playSoftSleepBowl(velScale = 0.82) {
    if (!this.soundEngine.ctx || !this.busGain) return;
    // Real long-sustain (7.5–10.5s) Alms Bowl softened & routed through the sleep bus
    this.soundEngine.playAlmsBowlNote(this.bowlProfile, null, {
      durationSec: 9.0,
      velocity: this.bowlVolume * velScale,
      softSleep: true,
      targetNode: this.busGain,
    });
  }

  // ==================== SCENE-LINKED AMBIENT WHITE NOISE ====================
  _rebuildSceneNoise() {
    if (this.sceneGroup) {
      this._disposeGroup(this.sceneGroup);
      this.sceneGroup = null;
    }
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    const prof = SCENE_ASMR_PROFILES[this.sceneId] || SCENE_ASMR_PROFILES.home;
    const nodes = [];
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(this.sceneVolume * 0.42, ctx.currentTime, 0.4);
    gain.connect(this.busGain);

    const src = ctx.createBufferSource();
    src.buffer = prof.noiseType === 'wind' || prof.noiseType === 'palace_hum' ? this.brownBuffer : this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = prof.noiseType === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value = prof.filterFreq || 760;
    filter.Q.value = prof.filterQ || 0.5;

    // Gentle slow breathing swell on wind / water lap so it feels natural, never static!
    if (prof.noiseType === 'wind' || prof.noiseType === 'water_lap' || prof.noiseType === 'crickets') {
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = prof.noiseType === 'water_lap' ? 0.16 : 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = prof.noiseType === 'water_lap' ? 180 : 120;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      nodes.push(lfo);
    }

    src.connect(filter);
    filter.connect(gain);
    src.start();
    nodes.push(src);

    this.sceneGroup = { gain, nodes, profile: prof };
  }

  // ==================== PROPERTY-LINKED CONTINUOUS WHITE NOISES ====================
  _syncAllPropertyLayers() {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    for (const layer of PROPERTY_ASMR_LAYERS) {
      const unlocked = isPropertyAsmrUnlocked(layer, this.unlockedDecor);
      const vol = unlocked ? Math.max(0, Math.min(1, this.propVolumes[layer.id] ?? 0)) : 0;

      if (vol <= 0.005) {
        if (this.propGroups.has(layer.id)) {
          this._disposeGroup(this.propGroups.get(layer.id));
          this.propGroups.delete(layer.id);
        }
        continue;
      }

      if (!this.propGroups.has(layer.id)) {
        const built = this._buildPropertyLayer(layer.id, vol);
        if (built) this.propGroups.set(layer.id, built);
      } else {
        const grp = this.propGroups.get(layer.id);
        grp.gain.gain.setTargetAtTime(vol * grp.scale, ctx.currentTime, 0.14);
      }
    }
  }

  _buildPropertyLayer(id, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return null;

    const nodes = [];
    const gain = ctx.createGain();
    let scale = 0.35;

    if (id === 'cat_purr') {
      // Rhythmic inhale/exhale living cat purr synced to calm breathing!
      scale = 0.24;
      const deepCat = this.catId === 'chai' || this.catId === 'maneki';
      const carrierFreq = deepCat ? 44 : this.catId === 'persian' ? 58 : 50;
      const rattleFreq = deepCat ? 22 : 26;

      const carrier = ctx.createOscillator();
      carrier.type = 'triangle';
      carrier.frequency.value = carrierFreq;

      // Subtle second warm harmonic
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.value = carrierFreq * 0.5;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.45;
      sub.connect(subGain);

      // Purr flutter LFO (~24 Hz)
      const flutter = ctx.createOscillator();
      flutter.type = 'sine';
      flutter.frequency.value = rattleFreq;
      const flutterDepth = ctx.createGain();
      flutterDepth.gain.value = 0.32;

      const flutterAmp = ctx.createGain();
      flutterAmp.gain.value = 0.55;
      flutter.connect(flutterDepth);
      flutterDepth.connect(flutterAmp.gain);

      // Slow inhale/exhale breath cycle (~3.8s per breath = ~0.26 Hz)
      const breathLfo = ctx.createOscillator();
      breathLfo.type = 'sine';
      breathLfo.frequency.value = 0.26;
      const breathDepth = ctx.createGain();
      breathDepth.gain.value = 0.38;
      const breathAmp = ctx.createGain();
      breathAmp.gain.value = 0.52;
      breathLfo.connect(breathDepth);
      breathDepth.connect(breathAmp.gain);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = deepCat ? 155 : 195;

      carrier.connect(lp);
      subGain.connect(lp);
      lp.connect(flutterAmp);
      flutterAmp.connect(breathAmp);
      breathAmp.connect(gain);

      carrier.start();
      sub.start();
      flutter.start();
      breathLfo.start();
      nodes.push(carrier, sub, flutter, breathLfo);
    } else if (id === 'campfire') {
      // Warm deep hearth ember rumble (crackles fire via stereo event loop!)
      scale = 0.36;
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 210;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.35;
      const lg = ctx.createGain();
      lg.gain.value = 45;
      lfo.connect(lg);
      lg.connect(lp.frequency);
      src.connect(lp);
      lp.connect(gain);
      src.start();
      lfo.start();
      nodes.push(src, lfo);
    } else if (id === 'water_brook') {
      // Flowing Koi Basin / Nile Fountain water trickle
      scale = 0.34;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 1.1;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.24;
      const lg = ctx.createGain();
      lg.gain.value = 260;
      lfo.connect(lg);
      lg.connect(bp.frequency);
      src.connect(bp);
      bp.connect(gain);
      src.start();
      lfo.start();
      nodes.push(src, lfo);
    } else if (id === 'tea_steam') {
      // Cozy simmering tea kettle steam hiss
      scale = 0.22;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400;
      bp.Q.value = 0.85;
      src.connect(bp);
      bp.connect(gain);
      src.start();
      nodes.push(src);
    } else if (id === 'vinyl_crackle') {
      // Warm lo-fi vintage jukebox vinyl floor (pops added via stereo event loop!)
      scale = 0.24;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1650;
      hp.Q.value = 0.7;
      src.connect(hp);
      hp.connect(gain);
      src.start();
      nodes.push(src);
    } else if (id === 'wind_chimes') {
      // Soft rustling leaf breeze (pentatonic wind chimes added via stereo event loop!)
      scale = 0.28;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 540;
      bp.Q.value = 1.4;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.11;
      const lg = ctx.createGain();
      lg.gain.value = 180;
      lfo.connect(lg);
      lg.connect(bp.frequency);
      src.connect(bp);
      bp.connect(gain);
      src.start();
      lfo.start();
      nodes.push(src, lfo);
    } else if (id === 'temple_pink') {
      // Pure velvety soothing pink/brown sleep masking noise
      scale = 0.32;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460;
      src.connect(lp);
      lp.connect(gain);
      src.start();
      nodes.push(src);
    }

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(vol * scale, ctx.currentTime, 0.35);
    gain.connect(this.busGain);
    return { gain, nodes, scale };
  }

  // ==================== STEREO ORGANIC TEXTURE EVENTS (CRACKLES, DRIPS, CRICKETS, CHIMES) ====================
  _clearEventLoops() {
    this.eventTimers.forEach((id) => clearInterval(id));
    this.eventTimers = [];
  }

  _startEventLoops() {
    this._clearEventLoops();

    // 1) Campfire crackles & vinyl dust ticks (~every 220ms)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.active || !this.soundEngine.soundOn) return;
        const fireVol = this._getEffectivePropVol('campfire');
        if (fireVol > 0.02 && Math.random() < 0.38) {
          this._playCrackle(fireVol * 0.28, 1200 + Math.random() * 2400, 0.018);
        }
        const vinylVol = this._getEffectivePropVol('vinyl_crackle');
        if (vinylVol > 0.02 && Math.random() < 0.45) {
          this._playCrackle(vinylVol * 0.16, 2600 + Math.random() * 3200, 0.007);
        }
      }, 220)
    );

    // 2) Rain drips, distant crickets & water droplets (~every 1.4s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.active || !this.soundEngine.soundOn) return;
        const prof = SCENE_ASMR_PROFILES[this.sceneId] || SCENE_ASMR_PROFILES.home;
        if (this.sceneVolume > 0.05 && prof.dripRate > 0 && Math.random() < prof.dripRate) {
          this._playWaterDrop(this.sceneVolume * 0.09);
        }
        if (this.sceneVolume > 0.05 && prof.noiseType === 'crickets' && Math.random() < 0.48) {
          this._playNightCricket(this.sceneVolume * 0.045);
        }
        const waterVol = this._getEffectivePropVol('water_brook');
        if (waterVol > 0.05 && Math.random() < 0.26) {
          this._playWaterDrop(waterVol * 0.11);
        }
      }, 1450)
    );

    // 3) Rare whisper-quiet wind chimes & distant bamboo shishi-odoshi clack (~every 5.2s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.active || !this.soundEngine.soundOn) return;
        const chimeVol = this._getEffectivePropVol('wind_chimes');
        if (chimeVol > 0.05 && Math.random() < 0.45) {
          const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
          const f = notes[Math.floor(Math.random() * notes.length)];
          this._playWhisperChime(f, chimeVol * 0.075);
        }
        const waterVol = this._getEffectivePropVol('water_brook');
        if (waterVol > 0.1 && Math.random() < 0.18) {
          this._playBambooClack(waterVol * 0.16);
        }
      }, 5200)
    );
  }

  _getEffectivePropVol(id) {
    const layer = PROPERTY_ASMR_LAYERS.find((l) => l.id === id);
    if (!layer || !isPropertyAsmrUnlocked(layer, this.unlockedDecor)) return 0;
    return this.propVolumes[id] || 0;
  }

  _connectStereo(node, panVal) {
    const ctx = this.soundEngine.ctx;
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.7, Math.min(0.7, panVal));
      node.connect(panner);
      panner.connect(this.busGain);
    } else {
      node.connect(this.busGain);
    }
  }

  _playCrackle(vol, freq, dur) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.value = vol * (0.5 + Math.random() * 0.8);
    src.connect(bp);
    bp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.1);
    src.start(now);
  }

  _playWaterDrop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const fStart = 580 + Math.random() * 520;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fStart * 1.65, now + 0.065);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.09);
    osc.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.2);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  _playNightCricket(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.25;
    const baseF = 3650 + Math.random() * 450;
    const chirps = 2 + Math.floor(Math.random() * 2);
    for (let c = 0; c < chirps; c++) {
      const t = now + c * 0.14;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseF;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0002, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0002, t + 0.095);
      osc.connect(g);
      this._connectStereo(g, pan);
      osc.start(t);
      osc.stop(t + 0.11);
    }
  }

  _playWhisperChime(freq, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0003, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 2.6);
    osc.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.1);
    osc.start(now);
    osc.stop(now + 2.7);
  }

  _playBambooClack(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(490, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.03);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 440;
    bp.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.22);
    osc.connect(bp);
    bp.connect(g);
    this._connectStereo(g, 0.38);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  _disposeGroup(grp) {
    try {
      const ctx = this.soundEngine.ctx;
      if (grp.gain && ctx) {
        grp.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      }
      setTimeout(() => {
        (grp.nodes || []).forEach((n) => {
          try {
            n.stop?.();
          } catch {}
          try {
            n.disconnect?.();
          } catch {}
        });
        try {
          grp.gain?.disconnect?.();
        } catch {}
      }, 260);
    } catch {}
  }
}
