import { getNoteByBowlId, getNoteByFishId, getScaleFrequency } from '../data/worldSongs.js';
import { createShortPetPurrBuffer } from './realisticFoley.js';
import { IS_XHS_BUILD } from '../platform/xhsBridge.js';

// Zero-latency Web Audio procedural synthesizer for cozy wooden fish, musical scales, singing bowl, purr, and temple rain.

const FISH_SAMPLE_PROFILES = [
  'camphor',
  'bamboo',
  'jade',
  'sakura',
  'taiyaki',
  'sandstone',
  'jazz_brass',
  'cypress_bass',
  'ebony',
  'giant_temple',
];

const BOWL_SAMPLE_PROFILES = [
  'brass_temple',
  'celadon_zen',
  'blue_porcelain',
  'sakura_crystal',
  'lotus_gold',
  'talavera_clay',
  'velvet_chime',
  'tibetan_bass',
];

const FISH_GAIN_TRIM = {
  camphor: 1.12,
  bamboo: 1.16,
  taiyaki: 1.08,
  cypress_bass: 1.04,
  sandstone: 1.24,
  ebony: 1.24,
  giant_temple: 1.26,
  jazz_brass: 1.24,
  jade: 1.30,
  sakura: 1.30,
};

const BOWL_GAIN_TRIM = {
  tibetan_bass: 0.82,
  brass_temple: 0.86,
  talavera_clay: 0.88,
  sakura_crystal: 0.90,
  velvet_chime: 0.96,
  blue_porcelain: 1.08,
  lotus_gold: 1.18,
  celadon_zen: 1.24,
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.soundOn = true;
    this.ambientOn = false;
    this.rainNodes = null;
    this.chimeTimer = null;

    // On-demand LRU-cached audio buffers (frees raw bytes immediately after decode & avoids decoding ~75 MB of unused samples upfront!)
    this.sampleRawBytes = new Map();
    this.sampleBuffers = new Map();
    this.sampleFetchPromises = new Map();
    this.sampleDecodePromises = new Map();
    this.onSampleDecoded = null;
    this._sampleUrlMap = this._buildSampleUrlMap();
    // Pooled native <audio> elements for Xiaohongshu offline zip builds (zero fetch() calls!)
    this.localAudioPools = new Map();
  }

  _buildSampleUrlMap() {
    const map = new Map();
    FISH_SAMPLE_PROFILES.forEach((p) => {
      map.set(`fish:${p}`, p === 'sandstone' ? `${this._getSampleUrl('fish', p)}?v=2` : this._getSampleUrl('fish', p));
    });
    BOWL_SAMPLE_PROFILES.forEach((p) => {
      map.set(`bowl:${p}`, this._getSampleUrl('bowl', p));
    });
    map.set('foley:fire_hearth', this._getSampleUrl('foley', 'fire_hearth'));
    map.set('foley:indoor_fireplace', this._getSampleUrl('foley', 'indoor_fireplace'));
    map.set('foley:grandfather_clock', this._getSampleUrl('foley', 'grandfather_clock'));
    map.set('foley:palace_window_rain', this._getSampleUrl('foley', 'palace_window_rain'));
    map.set('foley:highway_cars', `${this._getSampleUrl('foley', 'highway_cars')}?v=2`);
    map.set('foley:camp_kettle', this._getSampleUrl('foley', 'camp_kettle'));
    return map;
  }

  _getSampleUrl(kind, profile) {
    if (__XHS_MINITOOL__) {
      return `./assets/audio/${kind}_${profile}.mp3`;
    }
    const base = (import.meta.env?.BASE_URL || './').replace(/\/?$/, '/');
    return `${base}assets/audio/${kind}_${profile}.mp3`;
  }

  _playLocalMp3(key, url, volume = 0.9, playbackRate = 1.0, onFallback = null) {
    if (typeof Audio === 'undefined') {
      if (onFallback) onFallback();
      return false;
    }
    let pool = this.localAudioPools.get(key);
    if (!pool) {
      pool = { idx: 0, els: [] };
      this.localAudioPools.set(key, pool);
    }
    if (pool.els.length < 3) {
      const a = new Audio();
      a.preload = 'auto';
      a.playsInline = true;
      a.src = url;
      pool.els.push(a);
    }
    const el = pool.els[pool.idx % pool.els.length];
    pool.idx = (pool.idx + 1) % 3;
    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // Ignore seek error before metadata loads
    }
    try {
      el.volume = Math.max(0.05, Math.min(1, volume));
      el.playbackRate = Math.max(0.8, Math.min(1.25, playbackRate));
    } catch {
      // iOS WebView ignores volume assignment gracefully
    }
    try {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (onFallback) onFallback();
        });
      }
      return true;
    } catch {
      if (onFallback) onFallback();
      return false;
    }
  }

  pauseAllLocalAudio() {
    this.localAudioPools.forEach((pool) => {
      pool.els.forEach((el) => {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {
          // Ignore
        }
      });
    });
  }

  _fetchSampleKey(key) {
    if (__XHS_MINITOOL__ || typeof fetch !== 'function') return Promise.resolve(null);
    if (this.sampleBuffers.has(key)) return Promise.resolve(null);
    if (this.sampleRawBytes.has(key)) return Promise.resolve(this.sampleRawBytes.get(key));
    if (this.sampleFetchPromises.has(key)) return this.sampleFetchPromises.get(key);
    const url = this._sampleUrlMap.get(key);
    if (!url) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => {
        if (!arr) return null;
        if (!this.sampleBuffers.has(key)) {
          this.sampleRawBytes.set(key, arr);
        }
        return arr;
      })
      .catch(() => null)
      .finally(() => {
        this.sampleFetchPromises.delete(key);
      });

    this.sampleFetchPromises.set(key, promise);
    return promise;
  }

  _evictOverflowBuffers(prefix, maxCount) {
    const keys = [];
    for (const k of this.sampleBuffers.keys()) {
      if (k.startsWith(prefix)) keys.push(k);
    }
    while (keys.length > maxCount) {
      const oldest = keys.shift();
      this.sampleBuffers.delete(oldest);
    }
  }

  evictFoleyBuffers(keepKeys = []) {
    const keep = new Set(keepKeys);
    for (const k of Array.from(this.sampleBuffers.keys())) {
      if (k.startsWith('foley:') && !keep.has(k)) {
        this.sampleBuffers.delete(k);
      }
    }
    for (const k of Array.from(this.sampleRawBytes.keys())) {
      if (k.startsWith('foley:') && !keep.has(k)) {
        this.sampleRawBytes.delete(k);
      }
    }
  }

  ensureSampleLoaded(key) {
    if (__XHS_MINITOOL__ || !key) return;
    if (this.sampleBuffers.has(key)) {
      // Refresh LRU recency
      const buf = this.sampleBuffers.get(key);
      this.sampleBuffers.delete(key);
      this.sampleBuffers.set(key, buf);
      return;
    }
    if (this.ctx) {
      this._decodeSampleKey(key);
      return;
    }
    this._fetchSampleKey(key);
  }

  _decodeSampleKey(key) {
    if (__XHS_MINITOOL__ || !key) return Promise.resolve(null);
    if (this.sampleBuffers.has(key)) {
      const buf = this.sampleBuffers.get(key);
      this.sampleBuffers.delete(key);
      this.sampleBuffers.set(key, buf);
      return Promise.resolve(buf);
    }
    if (!this.ctx) {
      this._fetchSampleKey(key);
      return Promise.resolve(null);
    }
    if (this.sampleDecodePromises.has(key)) {
      return this.sampleDecodePromises.get(key);
    }

    const ctx = this.ctx;
    const rawPromise = this.sampleRawBytes.has(key)
      ? Promise.resolve(this.sampleRawBytes.get(key))
      : this._fetchSampleKey(key);

    const promise = rawPromise
      .then((raw) => {
        if (!raw) return null;
        if (this.sampleBuffers.has(key)) return this.sampleBuffers.get(key);
        return ctx.decodeAudioData(raw.slice(0));
      })
      .then((audioBuf) => {
        if (!audioBuf) return null;
        // Immediately drop compressed ArrayBuffer once decoded to cut audio RAM in half!
        this.sampleRawBytes.delete(key);
        this.sampleBuffers.set(key, audioBuf);
        if (key.startsWith('fish:')) this._evictOverflowBuffers('fish:', 10);
        else if (key.startsWith('bowl:')) this._evictOverflowBuffers('bowl:', 4);
        else if (key.startsWith('foley:')) this._evictOverflowBuffers('foley:', 2);
        this.onSampleDecoded?.(key, audioBuf);
        return audioBuf;
      })
      .catch(() => null)
      .finally(() => {
        this.sampleDecodePromises.delete(key);
      });

    this.sampleDecodePromises.set(key, promise);
    return promise;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.soundOn ? 0.85 : 0;

      // Gentle master compressor keeps multi-note melodies warm, even, and clip-free
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 3;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.14;

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Subtle procedural quiet-room reverb (0 KB assets!) for authentic wooden-fish & bronze-bowl air
      this.roomSend = this.ctx.createGain();
      this.roomSend.gain.value = 1.0;
      this.roomConvolver = this.ctx.createConvolver();
      this.roomConvolver.buffer = this._createRoomImpulse(this.ctx, 2.2, 2.4);
      this.roomFilter = this.ctx.createBiquadFilter();
      this.roomFilter.type = 'lowpass';
      this.roomFilter.frequency.value = 1450;
      this.roomReturn = this.ctx.createGain();
      this.roomReturn.gain.value = 0.30;

      this.roomSend.connect(this.roomConvolver);
      this.roomConvolver.connect(this.roomFilter);
      this.roomFilter.connect(this.roomReturn);
      this.roomReturn.connect(this.masterGain);

      // Cached 2.8ms padded cotton-mallet contact + wood-grain excitation impulse (instant fallback while MP3 decodes)
      this.malletExcBuffers = [0, 1, 2, 3].map(() => this._createMalletImpulse(this.ctx));

      // Decode any already-prefetched (or currently fetching) samples right away!
      for (const key of this.sampleRawBytes.keys()) {
        this._decodeSampleKey(key);
      }
      for (const key of this.sampleFetchPromises.keys()) {
        this._decodeSampleKey(key);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createMalletImpulse(ctx) {
    const len = Math.floor(ctx.sampleRate * 0.004);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    const contactN = Math.floor(ctx.sampleRate * 0.0022);
    const grainN = Math.floor(ctx.sampleRate * 0.0028);
    for (let i = 0; i < len; i++) {
      let s = 0;
      if (i < contactN) {
        s += Math.pow(Math.sin((Math.PI * i) / contactN), 1.3);
      }
      if (i < grainN) {
        s += (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.0007)) * 0.34;
      }
      data[i] = s;
    }
    return buf;
  }

  _createRoomImpulse(ctx, seconds = 2.2, decay = 2.4) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    // Warm quiet-temple early reflections + smooth ~2.2s low-passed diffuse tail for long singing bowls
    const taps = [
      { ms: 28, gain: 0.34 },
      { ms: 43, gain: -0.26 },
      { ms: 66, gain: 0.21 },
      { ms: 91, gain: 0.24 },
      { ms: 124, gain: -0.14 },
    ];
    const tau = seconds / Math.max(1.2, decay * 2.1);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      const alpha = (2 * Math.PI * 1250) / (ctx.sampleRate + 2 * Math.PI * 1250);
      for (let i = 0; i < len; i++) {
        const t = i / ctx.sampleRate;
        const n = Math.random() * 2 - 1;
        lp += alpha * (n - lp);
        const env = t < 0.016 ? 0 : Math.exp(-(t - 0.016) / tau);
        data[i] = lp * env * 0.48;
      }
      taps.forEach((tap) => {
        const offset = Math.floor(((tap.ms + (ch === 1 ? 3.2 : 0)) / 1000) * ctx.sampleRate);
        if (offset < len) {
          data[offset] += tap.gain;
        }
      });
    }
    return buf;
  }

  setSoundOn(on) {
    this.soundOn = on;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(on ? 0.85 : 0, this.ctx.currentTime, 0.03);
    }
    if (!on) {
      this.stopRain();
      this.pauseAllLocalAudio();
    } else if (this.ambientOn) {
      this.startRain();
    }
  }

  setAmbientOn(on) {
    this.ambientOn = on;
    if (on && this.soundOn) {
      this.startRain();
    } else {
      this.stopRain();
    }
  }

  // Authentic tactile mokugyo tones differentiated by wooden fish material
  playMokugyo(profile = 'camphor', { overtone = false, pitchShift = 0 } = {}) {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Slight natural pitch variation so rapid tapping feels handmade & alive
    const microDetune = 1 + (Math.random() - 0.5) * 0.032 + pitchShift;

    const presets = {
      camphor: { f1: 420, f2: 760, q1: 10, q2: 7, decay: 0.16, click: 1450, gain: 0.9 },
      bamboo: { f1: 690, f2: 1280, q1: 12, q2: 8, decay: 0.12, click: 2200, gain: 0.8 },
      jade: { f1: 580, f2: 1160, q1: 18, q2: 14, decay: 0.42, click: 2600, gain: 0.72, shimmer: 1740 },
      sakura: { f1: 523.25, f2: 1046.5, q1: 14, q2: 10, decay: 0.28, click: 1900, gain: 0.76, shimmer: 1568 },
      taiyaki: { f1: 350, f2: 640, q1: 8, q2: 6, decay: 0.18, click: 1100, gain: 0.9, pop: true },
      sandstone: { f1: 392, f2: 784, q1: 11, q2: 9, decay: 0.26, click: 1600, gain: 0.84, shimmer: 1176 },
      jazz_brass: { f1: 466, f2: 932, q1: 15, q2: 11, decay: 0.34, click: 2100, gain: 0.78, shimmer: 1398 },
    };

    const p = presets[profile] || presets.camphor;

    // 1) Resonant hollow cavity body (fundamental woody drop)
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(p.f1 * 1.18 * microDetune, now);
    osc1.frequency.exponentialRampToValueAtTime(p.f1 * microDetune, now + 0.022);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.001, now);
    g1.gain.linearRampToValueAtTime(0.55 * p.gain, now + 0.004);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.value = p.f1 * microDetune;
    bp1.Q.value = p.q1 * 0.45;

    osc1.connect(bp1);
    bp1.connect(g1);
    g1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + p.decay + 0.04);

    // 2) Secondary wooden knock harmonic
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(p.f2 * 1.12 * microDetune, now);
    osc2.frequency.exponentialRampToValueAtTime(p.f2 * microDetune, now + 0.018);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.001, now);
    g2.gain.linearRampToValueAtTime(0.28 * p.gain, now + 0.003);
    g2.gain.exponentialRampToValueAtTime(0.0008, now + p.decay * 0.75);

    osc2.connect(g2);
    g2.connect(this.masterGain);
    osc2.start(now);
    osc2.stop(now + p.decay + 0.03);

    // 3) Crisp mallet transient impulse (short filtered noise burst)
    const bufLen = Math.floor(ctx.sampleRate * 0.024);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = p.click * microDetune;
    nf.Q.value = 2.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.42, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(this.masterGain);
    noise.start(now);

    // 4) Optional jade/sakura crystalline bell shimmer
    if (p.shimmer) {
      const sh = ctx.createOscillator();
      sh.type = 'sine';
      sh.frequency.setValueAtTime(p.shimmer * microDetune, now);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.11, now + 0.008);
      sg.gain.exponentialRampToValueAtTime(0.0006, now + p.decay * 1.45);
      sh.connect(sg);
      sg.connect(this.masterGain);
      sh.start(now);
      sh.stop(now + p.decay * 1.5);
    }

    // 5) Optional playful bouncy pop for Taiyaki
    if (p.pop) {
      const pop = ctx.createOscillator();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(280 * microDetune, now);
      pop.frequency.exponentialRampToValueAtTime(520 * microDetune, now + 0.055);
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.18, now);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      pop.connect(pg);
      pg.connect(this.masterGain);
      pop.start(now);
      pop.stop(now + 0.09);
    }

    // 6) Zen cat singing-bowl overtone
    if (overtone) {
      const bowl = ctx.createOscillator();
      bowl.type = 'sine';
      bowl.frequency.setValueAtTime(880 * microDetune, now);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.001, now);
      bg.gain.linearRampToValueAtTime(0.085, now + 0.03);
      bg.gain.exponentialRampToValueAtTime(0.0005, now + 0.9);
      bowl.connect(bg);
      bg.connect(this.masterGain);
      bowl.start(now);
      bowl.stop(now + 0.95);
    }
  }

  // Real Studio-Recorded Wooden Fish Playback (7 authentic hollow wooden fish / temple woodblock / slit drum samples!)
  // Falls back transparently to physical modal synthesis only if a sample is still decoding on frame 0.
  playRealMokugyo(
    profile = 'camphor',
    { velocity = 1.0, softSleep = false, overtone = false, targetNode = null } = {}
  ) {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dest = targetNode || this.masterGain;

    // 0) Xiaohongshu offline zip path: play local package MP3 directly via pooled <audio> (zero fetch()!)
    if (IS_XHS_BUILD) {
      const safeProfile = FISH_SAMPLE_PROFILES.includes(profile) ? profile : 'camphor';
      const url = this._getSampleUrl('fish', safeProfile);
      const baseRate = softSleep ? 0.965 : 1.0;
      const rate = baseRate * (1 + (Math.random() - 0.5) * 0.022);
      const vol = (softSleep ? 0.72 : 0.92) * velocity;
      this._playLocalMp3(`fish:${safeProfile}`, url, vol, rate, () => {
        this._playSynthMokugyoFallback(ctx, dest, safeProfile, velocity, softSleep);
      });
      return;
    }

    // 1) Primary Path (Web): Play THIS wooden fish's own studio-recorded AudioBuffer (never substitute camphor!)
    const exactKey = `fish:${profile}`;
    const sampleBuf = this.sampleBuffers.get(exactKey);
    if (sampleBuf) {
      this.ensureSampleLoaded(exactKey);
      this._playFishBuffer(ctx, dest, sampleBuf, profile, { velocity, softSleep });
      return;
    }

    // If this wooden fish sample is still fetching/decoding on its very first knock, await its real buffer (~5-25ms)
    // instead of playing the wrong instrument's sound; only fall back to profile-matched synth if loading fails.
    const requestedAt = performance.now();
    this._decodeSampleKey(exactKey).then((decodedBuf) => {
      if (!this.soundOn) return;
      if (decodedBuf) {
        if (performance.now() - requestedAt < 1200) {
          this._playFishBuffer(ctx, dest, decodedBuf, profile, { velocity, softSleep });
        }
        return;
      }
      this._playSynthMokugyoFallback(ctx, dest, profile, velocity, softSleep);
    });
  }

  _playFishBuffer(ctx, dest, sampleBuf, profile, { velocity = 1.0, softSleep = false } = {}) {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = sampleBuf;
    // Subtle organic hand-strike micro-variation (±1.1% rate) so consecutive knocks feel genuinely hand-tapped
    const baseRate = softSleep ? 0.965 : 1.0;
    src.playbackRate.value = baseRate * (1 + (Math.random() - 0.5) * 0.022);

    const gain = ctx.createGain();
    const fishTrim = FISH_GAIN_TRIM[profile] ?? 1.15;
    const humanVol = (0.94 + Math.random() * 0.12) * velocity;
    gain.gain.setValueAtTime((softSleep ? 1.02 : 1.26) * fishTrim * humanVol, now);

    if (softSleep) {
      // Gentle bedtime pillow-warm filter so all-night wooden fish feels extra velvety & relaxing
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      lp.Q.value = 0.55;
      src.connect(lp);
      lp.connect(gain);
    } else {
      src.connect(gain);
    }

    gain.connect(dest);

    // Subtle quiet-room air reflection
    if (this.roomSend) {
      const send = ctx.createGain();
      send.gain.value = softSleep ? 0.16 : 0.18;
      gain.connect(send);
      send.connect(this.roomSend);
    }

    src.start(now);
  }

  _playSynthMokugyoFallback(ctx, dest, profile, velocity, softSleep) {
    const now = ctx.currentTime;
    if (!this.malletExcBuffers?.length) return;

    // 7 realistic carved wooden-fish acoustic bodies (fallback)
    const presets = {
      camphor: { f0: 738, qMain: 24.0, knockBright: 0.92, bodyWarmth: 1.05, ringGain: 0.0 },
      bamboo: { f0: 890, qMain: 20.0, knockBright: 1.35, bodyWarmth: 0.80, ringGain: 0.0 },
      jade: { f0: 780, qMain: 34.0, knockBright: 1.12, bodyWarmth: 0.78, ringGain: 0.16 },
      sakura: { f0: 835, qMain: 28.0, knockBright: 1.02, bodyWarmth: 0.85, ringGain: 0.10 },
      taiyaki: { f0: 585, qMain: 22.0, knockBright: 0.84, bodyWarmth: 1.22, ringGain: 0.0 },
      sandstone: { f0: 440, qMain: 25.0, knockBright: 0.78, bodyWarmth: 1.32, ringGain: 0.0 },
      jazz_brass: { f0: 710, qMain: 32.0, knockBright: 1.22, bodyWarmth: 0.90, ringGain: 0.14 },
      cypress_bass: { f0: 385, qMain: 22.0, knockBright: 0.72, bodyWarmth: 1.36, ringGain: 0.0 },
      ebony: { f0: 330, qMain: 24.0, knockBright: 0.64, bodyWarmth: 1.45, ringGain: 0.0 },
      giant_temple: { f0: 255, qMain: 26.0, knockBright: 0.54, bodyWarmth: 1.62, ringGain: 0.0 },
    };

    const p = presets[profile] || presets.camphor;
    // Tiny natural hand-strike variation (±0.8% frequency, ±6% loudness) so consecutive knocks feel alive
    const f0 = p.f0 * (1 + (Math.random() - 0.5) * 0.016);
    const vol = (softSleep ? 2.4 : 3.45) * velocity * (0.95 + Math.random() * 0.10);

    // Pick one of 4 slightly varied mallet-contact noise buffers
    const src = ctx.createBufferSource();
    src.buffer = this.malletExcBuffers[Math.floor(Math.random() * this.malletExcBuffers.length)];

    const outGain = ctx.createGain();
    outGain.gain.value = vol;

    // Warm anti-harshness cabinet low-pass (softer in Sleep Mode)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = softSleep ? 1550 : 2800;
    lp.Q.value = 0.6;
    outGain.connect(lp);
    lp.connect(dest);

    // Quiet wooden-room early reflections & subtle ambient air
    if (this.roomSend) {
      const send = ctx.createGain();
      send.gain.value = softSleep ? 0.26 : 0.34;
      lp.connect(send);
      send.connect(this.roomSend);
    }

    // Helper: wire one fixed-frequency physical cavity resonator mode
    const addMode = (fc, Q, gainVal) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(fc, now);
      bp.Q.setValueAtTime(Q, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, now);
      src.connect(bp);
      bp.connect(g);
      g.connect(outGain);
    };

    // Tight hollow carved-cavity modal cluster (measured directly from real camphor wooden fish!)
    const qScale = softSleep ? 0.92 : 1.0;
    addMode(f0, p.qMain * qScale, 1.0);
    addMode(f0 * 0.912, p.qMain * 0.85 * qScale, 0.52 * p.bodyWarmth);
    addMode(f0 * 0.964, p.qMain * 1.05 * qScale, 0.48);
    addMode(f0 * 1.040, p.qMain * 0.90 * qScale, 0.34);

    // Dry physical wood-shell impact knock modes (low Q = ultra-short 4ms natural hardwood slap!)
    const brightMul = softSleep ? 0.45 : 1.0;
    addMode(f0 * 1.52, 5.5, 0.28 * p.knockBright * brightMul);
    addMode(f0 * 2.35, 4.5, 0.14 * p.knockBright * brightMul);

    // Optional delicate jade / ceramic / brass material resonance
    if (p.ringGain > 0) {
      addMode(f0 * 1.99, p.qMain * 2.3, p.ringGain * (softSleep ? 0.55 : 1.0));
    }

    // Optional subtle overtone whisper for zen cats
    if (overtone && !softSleep) {
      addMode(f0 * 2.0, p.qMain * 2.6, 0.055);
    }

    src.start(now);
    src.stop(now + 0.02);
  }

  // Unified wooden-fish note entry point (routes straight to real physical wooden fish acoustics!)
  playMokugyoNote(
    profile = 'camphor',
    noteIndex = null,
    { overtone = false, velocity = 1.0 } = {}
  ) {
    this.playRealMokugyo(profile, { velocity, overtone });
  }

  // Preview a wooden fish's real physical material timbre
  playScalePreview(profile = 'camphor') {
    if (!this.soundOn) return;
    this.playRealMokugyo(profile, { velocity: 0.96 });
  }

  // Real Studio-Recorded Alms Bowl / Singing Bowl Playback (7 authentic real recordings — ZERO forced musical scales!)
  // Falls back cleanly to 4-mode bronze physics only if a sample is still decoding on frame 0.
  playAlmsBowlNote(
    profile = 'brass_temple',
    noteIndex = null,
    { durationSec = 8.5, velocity = 0.95, softSleep = false, targetNode = null } = {}
  ) {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dest = targetNode || this.masterGain;

    // 0) Xiaohongshu offline zip path: play local package MP3 directly via pooled <audio> (zero fetch()!)
    if (IS_XHS_BUILD) {
      const safeProfile = BOWL_SAMPLE_PROFILES.includes(profile) ? profile : 'brass_temple';
      const url = this._getSampleUrl('bowl', safeProfile);
      const rate = (softSleep ? 0.975 : 1.0) * (1 + (Math.random() - 0.5) * 0.016);
      const bowlTrim = BOWL_GAIN_TRIM[safeProfile] ?? 0.92;
      const vol = (softSleep ? 0.42 : 0.64) * bowlTrim * velocity;
      this._playLocalMp3(`bowl:${safeProfile}`, url, vol, rate, () => {
        this._playSynthBowlFallback(ctx, dest, safeProfile, durationSec, velocity, softSleep);
      });
      return;
    }

    // 1) Primary Path: Play THIS Alms Bowl's own studio-recorded AudioBuffer (never substitute brass_temple!)
    const exactBowlKey = `bowl:${profile}`;
    const sampleBuf = this.sampleBuffers.get(exactBowlKey);
    if (sampleBuf) {
      this.ensureSampleLoaded(exactBowlKey);
      this._playBowlBuffer(ctx, dest, sampleBuf, profile, { velocity, softSleep });
      return;
    }

    // Await this bowl's real MP3 decode on its first strike instead of playing another bowl's buffer
    const requestedAt = performance.now();
    this._decodeSampleKey(exactBowlKey).then((decodedBuf) => {
      if (!this.soundOn) return;
      if (decodedBuf) {
        if (performance.now() - requestedAt < 1500) {
          this._playBowlBuffer(ctx, dest, decodedBuf, profile, { velocity, softSleep });
        }
        return;
      }
      this._playSynthBowlFallback(ctx, dest, profile, durationSec, velocity, softSleep);
    });
  }

  _playBowlBuffer(ctx, dest, sampleBuf, profile, { velocity = 0.95, softSleep = false } = {}) {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = sampleBuf;
    // Subtle organic natural mallet variation (±0.8% — zero forced musical scale pitch!)
    src.playbackRate.value = (softSleep ? 0.975 : 1.0) * (1 + (Math.random() - 0.5) * 0.016);

    const gain = ctx.createGain();
    const bowlTrim = BOWL_GAIN_TRIM[profile] ?? 0.92;
    const vol = (softSleep ? 0.44 : 0.64) * bowlTrim * velocity;
    gain.gain.setValueAtTime(vol, now);

    if (softSleep) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1850;
      lp.Q.value = 0.55;
      src.connect(lp);
      lp.connect(gain);
    } else {
      src.connect(gain);
    }

    gain.connect(dest);

    if (this.roomSend) {
      const send = ctx.createGain();
      send.gain.value = softSleep ? 0.30 : 0.36;
      gain.connect(send);
      send.connect(this.roomSend);
    }

    src.start(now);
  }

  _playSynthBowlFallback(ctx, dest, profile, durationSec, velocity, softSleep) {
    const now = ctx.currentTime;
    const fallbackFreqs = {
      brass_temple: 498,
      celadon_zen: 680,
      blue_porcelain: 760,
      sakura_crystal: 523,
      lotus_gold: 440,
      talavera_clay: 618,
      velvet_chime: 710,
      tibetan_bass: 262,
    };
    const fSing = fallbackFreqs[profile] || 498;
    const fHum = fSing * 0.357;

    const presets = {
      brass_temple: { humGain: 0.30, singGain: 0.38, midRatio: 1.860, midGain: 0.22, ringRatio: 2.903, ringGain: 0.20, beatHz: 0.95, decayMul: 1.15, lpHz: 3200 },
      celadon_zen: { humGain: 0.20, singGain: 0.38, midRatio: 2.000, midGain: 0.20, ringRatio: 2.98, ringGain: 0.16, beatHz: 0.72, decayMul: 0.92, lpHz: 3800 },
      blue_porcelain: { humGain: 0.16, singGain: 0.38, midRatio: 2.002, midGain: 0.22, ringRatio: 3.01, ringGain: 0.18, beatHz: 0.65, decayMul: 0.86, lpHz: 4200 },
      sakura_crystal: { humGain: 0.24, singGain: 0.42, midRatio: 2.000, midGain: 0.18, ringRatio: 2.50, ringGain: 0.12, beatHz: 0.55, decayMul: 1.24, lpHz: 3400 },
      lotus_gold: { humGain: 0.34, singGain: 0.38, midRatio: 1.852, midGain: 0.24, ringRatio: 2.89, ringGain: 0.22, beatHz: 1.08, decayMul: 1.22, lpHz: 3400 },
      talavera_clay: { humGain: 0.26, singGain: 0.36, midRatio: 1.78, midGain: 0.16, ringRatio: 2.64, ringGain: 0.12, beatHz: 0.85, decayMul: 0.82, lpHz: 2600 },
      velvet_chime: { humGain: 0.24, singGain: 0.38, midRatio: 2.000, midGain: 0.24, ringRatio: 2.99, ringGain: 0.22, beatHz: 0.80, decayMul: 1.14, lpHz: 4400 },
      tibetan_bass: { humGain: 0.42, singGain: 0.36, midRatio: 1.88, midGain: 0.18, ringRatio: 2.74, ringGain: 0.12, beatHz: 0.62, decayMul: 1.32, lpHz: 2100 },
    };

    const p = presets[profile] || presets.brass_temple;
    const baseDecay = Math.max(2.0, Math.min(9.5, durationSec * p.decayMul));
    const vol = (softSleep ? 0.42 : 0.78) * velocity;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(softSleep ? Math.min(1450, p.lpHz) : p.lpHz, now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(fSing * 1.5, 850), now + baseDecay);
    lp.Q.value = 0.6;
    lp.connect(dest);

    // Rich quiet-temple reverb send for floating 3D bronze tail
    if (this.roomSend) {
      const send = ctx.createGain();
      send.gain.value = softSleep ? 0.32 : 0.45;
      lp.connect(send);
      send.connect(this.roomSend);
    }

    // Mode 1: Deep Warm Foundation Hum (~186 Hz for Do) — SLOW BLOOM (peaks ~0.35s) & longest 5.5s+ sustain!
    const oscHumA = ctx.createOscillator();
    oscHumA.type = 'sine';
    oscHumA.frequency.setValueAtTime(fHum, now);
    const oscHumB = ctx.createOscillator();
    oscHumB.type = 'sine';
    oscHumB.frequency.setValueAtTime(fHum + p.beatHz * 0.65, now);

    const gHum = ctx.createGain();
    gHum.gain.setValueAtTime(0.0004, now);
    gHum.gain.linearRampToValueAtTime(p.humGain * vol, now + Math.min(0.36, baseDecay * 0.14));
    gHum.gain.exponentialRampToValueAtTime(0.0004, now + baseDecay * 1.08);

    oscHumA.connect(gHum);
    oscHumB.connect(gHum);
    gHum.connect(lp);
    oscHumA.start(now);
    oscHumB.start(now);
    oscHumA.stop(now + baseDecay * 1.12);
    oscHumB.stop(now + baseDecay * 1.12);

    // Mode 2: Primary Singing Centerpiece (exact musical pitch fSing — twin detuned for hypnotic slow shimmer!)
    const oscSingA = ctx.createOscillator();
    oscSingA.type = 'sine';
    oscSingA.frequency.setValueAtTime(fSing, now);
    const oscSingB = ctx.createOscillator();
    oscSingB.type = 'sine';
    oscSingB.frequency.setValueAtTime(fSing + p.beatHz, now);

    const gSing = ctx.createGain();
    gSing.gain.setValueAtTime(0.0005, now);
    gSing.gain.linearRampToValueAtTime(p.singGain * vol, now + (softSleep ? 0.12 : 0.055));
    gSing.gain.exponentialRampToValueAtTime(0.0004, now + baseDecay);

    oscSingA.connect(gSing);
    oscSingB.connect(gSing);
    gSing.connect(lp);
    oscSingA.start(now);
    oscSingB.start(now);
    oscSingA.stop(now + baseDecay + 0.08);
    oscSingB.stop(now + baseDecay + 0.08);

    // Mode 3: Warm Bronze Mid-Shimmer (1.860x — e.g. ~973 Hz for Do, decays smoothly over ~65% of sustain)
    const oscMidA = ctx.createOscillator();
    oscMidA.type = 'sine';
    oscMidA.frequency.setValueAtTime(fSing * p.midRatio, now);
    const oscMidB = ctx.createOscillator();
    oscMidB.type = 'sine';
    oscMidB.frequency.setValueAtTime(fSing * p.midRatio + p.beatHz * 1.45, now);

    const gMid = ctx.createGain();
    gMid.gain.setValueAtTime(0.0004, now);
    gMid.gain.linearRampToValueAtTime(p.midGain * vol * (softSleep ? 0.5 : 1.0), now + 0.032);
    gMid.gain.exponentialRampToValueAtTime(0.0004, now + baseDecay * 0.62);

    oscMidA.connect(gMid);
    oscMidB.connect(gMid);
    gMid.connect(lp);
    oscMidA.start(now);
    oscMidB.start(now);
    oscMidA.stop(now + baseDecay * 0.66);
    oscMidB.stop(now + baseDecay * 0.66);

    // Mode 4: Initial Mallet-Kiss High Ring (2.903x — brightest right at strike, melts silkily in ~1.4s!)
    const fRing = Math.min(3400, fSing * p.ringRatio);
    const oscRing = ctx.createOscillator();
    oscRing.type = 'sine';
    oscRing.frequency.setValueAtTime(fRing, now);

    const gRing = ctx.createGain();
    gRing.gain.setValueAtTime(0.0004, now);
    gRing.gain.linearRampToValueAtTime(p.ringGain * vol * (softSleep ? 0.25 : 1.0), now + 0.007);
    gRing.gain.exponentialRampToValueAtTime(0.0004, now + Math.min(1.65, baseDecay * 0.30));

    oscRing.connect(gRing);
    gRing.connect(lp);
    oscRing.start(now);
    oscRing.stop(now + Math.min(1.75, baseDecay * 0.34));

    // Soft padded wooden/suede striker rim thump (warm low-mid, zero metallic click!)
    const bufLen = Math.floor(ctx.sampleRate * 0.016);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = Math.min(1650, fSing * 2.1);
    nf.Q.value = 3.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime((softSleep ? 0.04 : 0.11) * velocity, now);
    ng.gain.exponentialRampToValueAtTime(0.0006, now + 0.016);
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(lp);
    noise.start(now);
  }

  // Preview an Alms Bowl's real acoustic timbre
  playBowlScalePreview(profile = 'brass_temple') {
    if (!this.soundOn) return;
    this.playAlmsBowlNote(profile, null, { velocity: 0.92 });
  }

  // Soft realistic bioacoustic cat purr + gentle "mrrp" trill when petting
  playPurr() {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (!this._shortPurrBuffer) {
      this._shortPurrBuffer = createShortPetPurrBuffer(ctx);
    }

    const src = ctx.createBufferSource();
    src.buffer = this._shortPurrBuffer;
    src.playbackRate.value = 0.94 + Math.random() * 0.12;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.42, now + 0.08);
    g.gain.setValueAtTime(0.40, now + 1.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.38);
    src.connect(g);
    g.connect(this.masterGain);
    src.start(now);

    // Subtle soft vocal-tract feline greeting trill ("mrrp") — formant-filtered, never a bare sine beep!
    const trill = ctx.createOscillator();
    trill.type = 'sawtooth';
    const f0 = 420 + Math.random() * 55;
    trill.frequency.setValueAtTime(f0, now + 0.06);
    trill.frequency.exponentialRampToValueAtTime(f0 * 1.48, now + 0.24);
    const vib = ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.value = 28;
    const vibG = ctx.createGain();
    vibG.gain.value = 26;
    vib.connect(vibG);
    vibG.connect(trill.frequency);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(920, now + 0.06);
    formant.frequency.exponentialRampToValueAtTime(1450, now + 0.24);
    formant.Q.value = 2.8;

    const mg = ctx.createGain();
    mg.gain.setValueAtTime(0.0005, now + 0.06);
    mg.gain.linearRampToValueAtTime(0.048, now + 0.12);
    mg.gain.exponentialRampToValueAtTime(0.0004, now + 0.27);

    trill.connect(formant);
    formant.connect(mg);
    mg.connect(this.masterGain);
    trill.start(now + 0.06);
    vib.start(now + 0.06);
    trill.stop(now + 0.29);
    vib.stop(now + 0.29);
  }

  // Joyful pentatonic chime on unlocking items or drawing fortune slips
  playChime(notes = [523.25, 659.25, 783.99, 1046.5]) {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.65);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  startRain() {
    if (this.rainNodes) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Seamless pink-ish gentle rain loop
    const seconds = 2.5;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      out[i] = (b0 + b1 + b2 + white * 0.012) * 0.45;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 0.55;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.6);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.rainNodes = { src, gain };

    // Occasional soft distant wind chime
    this.chimeTimer = window.setInterval(() => {
      if (!this.soundOn || !this.ambientOn) return;
      if (Math.random() < 0.45) {
        const pentatonic = [587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
        const f = pentatonic[Math.floor(Math.random() * pentatonic.length)];
        this.playSoftWindChime(f);
      }
    }, 3600);
  }

  playSoftWindChime(freq) {
    if (!this.ctx || !this.soundOn) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 1.8);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.85);
  }

  stopRain() {
    if (this.chimeTimer) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.rainNodes && this.ctx) {
      const { src, gain } = this.rainNodes;
      try {
        gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
        setTimeout(() => {
          try {
            src.stop();
          } catch {}
        }, 350);
      } catch {}
    }
    this.rainNodes = null;
  }
}
