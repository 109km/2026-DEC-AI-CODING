import { getNoteByFishId, getScaleFrequency } from '../data/worldSongs.js';

// Zero-latency Web Audio procedural synthesizer for cozy wooden fish, musical scales, singing bowl, purr, and temple rain.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.soundOn = true;
    this.ambientOn = false;
    this.rainNodes = null;
    this.chimeTimer = null;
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
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSoundOn(on) {
    this.soundOn = on;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(on ? 0.85 : 0, this.ctx.currentTime, 0.03);
    }
    if (!on) {
      this.stopRain();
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

  // Artisanal marimba-mokugyo note: cohesive, crystal-pure pitch across all 7 wooden fish with subtle material color!
  playMokugyoNote(
    profile = 'camphor',
    noteIndex = null,
    { octave = 0, durationSec = 0.52, overtone = false, velocity = 1.0 } = {}
  ) {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const resolvedIdx = typeof noteIndex === 'number' ? noteIndex : getNoteByFishId(profile).index;
    const freq = getScaleFrequency(resolvedIdx, octave);

    // Cohesive wooden-marimba voice family: exact pitch, balanced loudness, subtle material color (no pitch-boing or dissonant harmonics!)
    const tonePresets = {
      camphor: { warmth: 1850, octGain: 0.16, clickHz: 1500, clickGain: 0.22, decayMul: 1.0 },
      bamboo: { warmth: 2450, octGain: 0.20, clickHz: 2150, clickGain: 0.25, decayMul: 0.88 },
      jade: { warmth: 2800, octGain: 0.22, clickHz: 2400, clickGain: 0.18, decayMul: 1.15, bell: 0.06 },
      sakura: { warmth: 2600, octGain: 0.21, clickHz: 1950, clickGain: 0.18, decayMul: 1.10, bell: 0.05 },
      taiyaki: { warmth: 1750, octGain: 0.15, clickHz: 1350, clickGain: 0.21, decayMul: 0.96 },
      sandstone: { warmth: 2050, octGain: 0.18, clickHz: 1680, clickGain: 0.22, decayMul: 1.04 },
      jazz_brass: { warmth: 2700, octGain: 0.22, clickHz: 2050, clickGain: 0.17, decayMul: 1.14, bell: 0.05 },
    };

    const p = tonePresets[profile] || tonePresets.camphor;
    const decay = Math.max(0.28, Math.min(1.05, durationSec * p.decayMul));
    const vol = 0.88 * velocity;

    // Warm low-pass shaping filter so triangle harmonics stay silky like rosewood marimba
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(5200, freq * 3.6 + p.warmth * 0.45), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 520), now + decay * 0.85);
    lp.Q.value = 0.7;
    lp.connect(this.masterGain);

    // 1) Pure sine core (100% locked to exact musical pitch)
    const oscCore = ctx.createOscillator();
    oscCore.type = 'sine';
    oscCore.frequency.setValueAtTime(freq, now);

    const gCore = ctx.createGain();
    gCore.gain.setValueAtTime(0.0008, now);
    gCore.gain.linearRampToValueAtTime(0.42 * vol, now + 0.005);
    gCore.gain.exponentialRampToValueAtTime(0.0008, now + decay);

    oscCore.connect(gCore);
    gCore.connect(lp);
    oscCore.start(now);
    oscCore.stop(now + decay + 0.04);

    // 2) Soft wooden triangle body with micro-attack punch (0.7% pitch settle in 6ms — tactile, never out of tune!)
    const oscWood = ctx.createOscillator();
    oscWood.type = 'triangle';
    oscWood.frequency.setValueAtTime(freq * 1.007, now);
    oscWood.frequency.exponentialRampToValueAtTime(freq, now + 0.007);

    const gWood = ctx.createGain();
    gWood.gain.setValueAtTime(0.0008, now);
    gWood.gain.linearRampToValueAtTime(0.20 * vol, now + 0.004);
    gWood.gain.exponentialRampToValueAtTime(0.0008, now + decay * 0.62);

    oscWood.connect(gWood);
    gWood.connect(lp);
    oscWood.start(now);
    oscWood.stop(now + decay * 0.68);

    // 3) Clean octave harmonic (2x — natural marimba resonance, always consonant!)
    const oscOct = ctx.createOscillator();
    oscOct.type = 'sine';
    oscOct.frequency.setValueAtTime(freq * 2.0, now);

    const gOct = ctx.createGain();
    gOct.gain.setValueAtTime(0.0008, now);
    gOct.gain.linearRampToValueAtTime(p.octGain * vol, now + 0.004);
    gOct.gain.exponentialRampToValueAtTime(0.0008, now + decay * 0.42);

    oscOct.connect(gOct);
    gOct.connect(lp);
    oscOct.start(now);
    oscOct.stop(now + decay * 0.48);

    // 4) Soft wooden mallet "tok" transient (short crisp knock so it still feels unmistakably like a wooden fish!)
    const bufLen = Math.floor(ctx.sampleRate * 0.014);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = p.clickHz;
    nf.Q.value = 3.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(p.clickGain * velocity, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
    noise.connect(nf);
    nf.connect(ng);
    ng.connect(this.masterGain);
    noise.start(now);

    // 5) Subtle crystalline shimmer on jade / sakura / brass (pure 3x octave-fifth whisper, very gentle!)
    if (p.bell) {
      const sh = ctx.createOscillator();
      sh.type = 'sine';
      sh.frequency.setValueAtTime(freq * 2.0, now);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0006, now);
      sg.gain.linearRampToValueAtTime(p.bell * vol, now + 0.01);
      sg.gain.exponentialRampToValueAtTime(0.0005, now + decay * 1.15);
      sh.connect(sg);
      sg.connect(this.masterGain);
      sh.start(now);
      sh.stop(now + decay * 1.2);
    }

    // 6) Tiny subtle shimmer when a singing-bowl cat plays (soft & balanced, never overpowering!)
    if (overtone) {
      const bowl = ctx.createOscillator();
      bowl.type = 'sine';
      bowl.frequency.setValueAtTime(freq * 2.0, now);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0005, now);
      bg.gain.linearRampToValueAtTime(0.025 * velocity, now + 0.018);
      bg.gain.exponentialRampToValueAtTime(0.0004, now + decay * 1.1);
      bowl.connect(bg);
      bg.connect(this.masterGain);
      bowl.start(now);
      bowl.stop(now + decay * 1.15);
    }
  }

  // Preview a wooden fish's fixed musical note + material timbre
  playScalePreview(profile = 'camphor') {
    if (!this.soundOn) return;
    const fixed = getNoteByFishId(profile);
    this.playMokugyoNote(profile, fixed.index, { velocity: 0.92 });
  }

  // Soft warm cat purr when petting
  playPurr() {
    if (!this.soundOn) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const dur = 0.65;

    const carrier = ctx.createOscillator();
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(56, now);
    carrier.frequency.linearRampToValueAtTime(64, now + dur * 0.5);
    carrier.frequency.linearRampToValueAtTime(52, now + dur);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 24;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.14;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.24, now + 0.12);
    amp.gain.setValueAtTime(0.22, now + dur - 0.18);
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 220;

    lfo.connect(lfoGain);
    lfoGain.connect(amp.gain);
    carrier.connect(lp);
    lp.connect(amp);
    amp.connect(this.masterGain);

    carrier.start(now);
    lfo.start(now);
    carrier.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);

    // Cute tiny happy chirp at end
    const meow = ctx.createOscillator();
    meow.type = 'sine';
    meow.frequency.setValueAtTime(640, now + 0.08);
    meow.frequency.exponentialRampToValueAtTime(860, now + 0.22);
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(0.001, now + 0.08);
    mg.gain.linearRampToValueAtTime(0.06, now + 0.13);
    mg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    meow.connect(mg);
    mg.connect(this.masterGain);
    meow.start(now + 0.08);
    meow.stop(now + 0.28);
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
