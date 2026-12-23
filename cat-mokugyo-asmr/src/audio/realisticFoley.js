// Physically-Modeled Procedural Foley & Acoustic Buffer Synthesizers
// Zero external audio files (Xiaohongshu minitool safe, 0 KB audio assets).
// Every continuous texture (fire crackle, living cat purr, raindrops, bubbling brook,
// river waves, vinyl crackle, simmering tea, granular rustle) is synthesized at
// sample-accurate resolution into seamless stereo AudioBuffers — eliminating the
// robotic timer clicks and buzzy LFO artifacts of naive Web Audio synthesis.

// Simple deterministic-friendly fast biquad filter helper for offline buffer DSP
function makeBiquad(type, freq, Q, sr) {
  const w0 = (2 * Math.PI * Math.max(15, Math.min(sr * 0.46, freq))) / sr;
  const cos = Math.cos(w0);
  const sin = Math.sin(w0);
  const alpha = sin / (2 * Math.max(0.1, Q));

  let b0, b1, b2, a0, a1, a2;
  if (type === 'lowpass') {
    b0 = (1 - cos) * 0.5;
    b1 = 1 - cos;
    b2 = (1 - cos) * 0.5;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cos) * 0.5;
    b1 = -(1 + cos);
    b2 = (1 + cos) * 0.5;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  } else {
    // bandpass (constant skirt gain / peak normalized)
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cos;
    a2 = 1 - alpha;
  }

  return {
    b0: b0 / a0,
    b1: b1 / a0,
    b2: b2 / a0,
    a1: a1 / a0,
    a2: a2 / a0,
    x1: 0,
    x2: 0,
    y1: 0,
    y2: 0,
    process(x) {
      const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
      this.x2 = this.x1;
      this.x1 = x;
      this.y2 = this.y1;
      this.y1 = y;
      return y;
    },
  };
}

// Exact warm-started, phase-locked overlap-and-trim seamless loop:
// Callers generate `warmSec + loopSec + xfSec` seconds of audio with any periodic modulation
// locked to `loopSec` (NOT the total raw length!). We discard the cold-filter `warmSec` startup,
// then equal-power crossfade the phase-matched tail `[warm + loopLen .. warm + loopLen + xf)`
// smoothly into `[warm .. warm + xf)`, returning an exact `loopLen`-sample buffer where
// sample `loopLen - 1` flows into sample `0` with warmed filters, identical wave phase,
// matched RMS energy, and ZERO click or volume jump!
function makeSeamlessLoop(ctx, rawBuf, xfSec = 0.6, warmSec = 0.35) {
  const sr = rawBuf.sampleRate;
  const fullLen = rawBuf.length;
  const warm = Math.min(Math.floor(sr * warmSec), Math.floor(fullLen * 0.12));
  const xf = Math.min(Math.floor(sr * xfSec), Math.floor((fullLen - warm) * 0.25));
  const outLen = fullLen - warm - xf;
  const outBuf = ctx.createBuffer(rawBuf.numberOfChannels, outLen, sr);
  for (let ch = 0; ch < rawBuf.numberOfChannels; ch++) {
    const src = rawBuf.getChannelData(ch);
    const dst = outBuf.getChannelData(ch);
    for (let i = 0; i < xf; i++) {
      // Smooth S-curve equal-power crossfade (zero slope at both endpoints -> completely inaudible seam!)
      const u = i / xf;
      const smooth = 0.5 - 0.5 * Math.cos(u * Math.PI);
      const a = Math.sin(smooth * Math.PI * 0.5);
      const b = Math.cos(smooth * Math.PI * 0.5);
      dst[i] = src[warm + i] * a + src[warm + outLen + i] * b;
    }
    for (let i = xf; i < outLen; i++) {
      dst[i] = src[warm + i];
    }
  }
  return outBuf;
}

// Soft RMS-aware warm limiter so textures have realistic presence (not crushed by a single outlier spike!)
function softNormalize(buf, targetPeak = 0.78, drive = 1.15) {
  let maxAbs = 0.0001;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]);
      if (a > maxAbs) maxAbs = a;
    }
  }
  const scale = (targetPeak / maxAbs) * drive;
  const normOut = targetPeak / Math.tanh(targetPeak * drive);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      d[i] = Math.tanh(d[i] * scale) * normOut;
    }
  }
  return buf;
}

// RMS-targeted soft saturation for impulsive foley (fire crackle, vinyl) so steady bed & loud pops sit at realistic crest factor (~17-21 dB)
function rmsNormalizeWithLimiter(buf, targetRms = 0.11, ceiling = 0.82) {
  let sumSq = 0;
  let count = 0;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      sumSq += d[i] * d[i];
    }
    count += d.length;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, count));
  const gain = targetRms / Math.max(1e-6, rms);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      const x = d[i] * gain;
      // Transparent linear core below 0.45, smooth warm analog knee up to ceiling
      d[i] = ceiling * Math.tanh(x / ceiling);
    }
  }
  return buf;
}

// ==================== 1. REAL WOOD FIREPLACE / CAMPFIRE / CANDLE ====================
// Physical 4-layer combustion synthesis:
//   (A) Organic lapping flame convection rumble (irregular turbulence, NOT steady noise)
//   (B) Subtle continuous sap micro-sizzle bed (>3.2 kHz sparse micro-impulses)
//   (C) Clustered Hawkes/Poisson dry wood fiber snaps (broadband crisp snap, ZERO tonal ring!)
//   (D) Occasional woody split thud + short hissing sap spit
export function createRealisticFireBuffer(ctx, variant = 'hearth') {
  const sr = ctx.sampleRate;
  const loopSec = variant === 'candle' ? 6.0 : 8.0;
  const warmSec = 0.35;
  const xfSec = 0.65;
  const durSec = warmSec + loopSec + xfSec;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  const isCamp = variant === 'campfire';
  const isCandle = variant === 'candle';

  // (A) Organic Lapping Flame Rumble (slow irregular multi-rate convection turbulence)
  if (!isCandle) {
    const flameLevel = isCamp ? 0.46 : 0.36;
    const lpL = makeBiquad('lowpass', isCamp ? 165 : 138, 0.72, sr);
    const lpR = makeBiquad('lowpass', isCamp ? 160 : 134, 0.72, sr);
    const hpL = makeBiquad('highpass', 38, 0.7, sr);
    const hpR = makeBiquad('highpass', 38, 0.7, sr);
    const midL = makeBiquad('bandpass', 280, 0.85, sr);
    const midR = makeBiquad('bandpass', 295, 0.85, sr);

    // Random-walk flame lick envelope
    let lickEnv = 0.5;
    let lickTarget = 0.5;
    let lickCountdown = 0;
    let flareEnv = 0;
    let flareCountdown = Math.floor(sr * (0.4 + Math.random() * 1.1));

    for (let i = 0; i < len; i++) {
      if (lickCountdown <= 0) {
        lickTarget = 0.22 + Math.random() * 0.78;
        lickCountdown = Math.floor(sr * (0.06 + Math.random() * 0.22));
      }
      lickCountdown--;
      lickEnv += (lickTarget - lickEnv) * (8.0 / sr);

      if (flareCountdown <= 0) {
        flareEnv = 0.45 + Math.random() * 0.55;
        flareCountdown = Math.floor(sr * (0.7 + Math.random() * 2.2));
      }
      flareCountdown--;
      flareEnv *= Math.exp(-3.4 / sr);

      const t = i / sr;
      // Phase-locked to EXACT final loop period `loopSec` so head & tail match seamlessly!
      const draft = 0.74 + 0.26 * Math.sin((2 * Math.PI * t) / loopSec);
      const env = (lickEnv * lickEnv * 0.75 + flareEnv * 0.55) * draft;

      const nL = Math.random() * 2 - 1;
      const nR = Math.random() * 2 - 1;
      const shared = (nL + nR) * 0.5;
      const rumbleL = hpL.process(lpL.process(shared * 0.65 + nL * 0.35));
      const rumbleR = hpR.process(lpR.process(shared * 0.65 + nR * 0.35));
      const lickAirL = midL.process(nL) * flareEnv * 0.22;
      const lickAirR = midR.process(nR) * flareEnv * 0.22;

      L[i] += (rumbleL * env + lickAirL) * flameLevel;
      R[i] += (rumbleR * env + lickAirR) * flameLevel;
    }
  } else {
    // Candle: ultra-soft tiny warm flicker air (barely audible)
    const lp = makeBiquad('lowpass', 110, 0.7, sr);
    let flicker = 0.4;
    for (let i = 0; i < len; i++) {
      if (i % 1400 === 0) flicker = 0.2 + Math.random() * 0.8;
      const v = lp.process(Math.random() * 2 - 1) * flicker * 0.045;
      L[i] += v;
      R[i] += v;
    }
  }

  // (B) Ultra-fine micro-ember sizzle bed (sub-millisecond sparse high-frequency ticks)
  const sizzleCount = Math.floor(durSec * (isCamp ? 150 : isCandle ? 34 : 110));
  for (let s = 0; s < sizzleCount; s++) {
    const start = Math.floor(Math.random() * (len - 256));
    const amp = (0.045 + Math.random() * 0.11) * (isCandle ? 0.65 : 1.0);
    const pan = (Math.random() - 0.5) * 0.7;
    const gL = amp * Math.cos((pan + 1) * 0.25 * Math.PI);
    const gR = amp * Math.sin((pan + 1) * 0.25 * Math.PI);
    const dLen = Math.floor(sr * (0.0005 + Math.random() * 0.0018));
    let prev = 0;
    for (let j = 0; j < dLen && start + j < len; j++) {
      // 1-pole highpass differentiator -> crisp dry micro-tick, ZERO resonant ring!
      const raw = (Math.random() * 2 - 1) * Math.exp(-j / Math.max(1, dLen * 0.32));
      const hp = raw - 0.78 * prev;
      prev = raw;
      L[start + j] += hp * gL;
      R[start + j] += hp * gR;
    }
  }

  // (C) & (D) Clustered dry wood snaps, resin pops, and woody splinters
  // Real wood snaps occur in natural organic clusters (a heated fiber splits -> 2-4 rapid micro-snaps)
  const clusterCount = Math.floor(durSec * (isCamp ? 11.0 : isCandle ? 3.2 : 8.0));
  const addWoodSnap = (pos, strength, pan, withWoodThud, withSapSpit) => {
    const gL = Math.cos((pan + 1) * 0.25 * Math.PI);
    const gR = Math.sin((pan + 1) * 0.25 * Math.PI);
    // Micro-ITD stereo width (±0.25 ms)
    const itd = Math.round(pan * sr * 0.00025);
    const posL = Math.max(0, Math.min(len - 1, pos + (itd > 0 ? itd : 0)));
    const posR = Math.max(0, Math.min(len - 1, pos + (itd < 0 ? -itd : 0)));

    // 1) Crisp dry broadband snap (1.2 - 4.2 ms), high-passed at 2.2-4.8 kHz with gentle Q=0.7 (no ringing!)
    const snapDur = 0.0012 + Math.random() * 0.0032;
    const snapSamples = Math.max(16, Math.floor(sr * snapDur));
    const hpCut = 1800 + Math.random() * 3200;
    const lpCut = 8500 + Math.random() * 5500;
    const hpF = makeBiquad('highpass', hpCut, 0.72, sr);
    const lpF = makeBiquad('lowpass', lpCut, 0.72, sr);
    const polarity = Math.random() < 0.5 ? 1 : -1;

    for (let j = 0; j < snapSamples; j++) {
      // Initial sharp physical crack impulse + noisy fiber tear tail
      const env =
        j < 3
          ? ((j + 1) / 3) * polarity * 0.9
          : (Math.random() * 2 - 1) * Math.exp(-(j - 2) / (snapSamples * 0.26));
      const v = lpF.process(hpF.process(env)) * strength;
      if (posL + j < len) L[posL + j] += v * gL;
      if (posR + j < len) R[posR + j] += v * gR;
    }

    // 2) Woody fiber body crack (damped dry knock at 340 - 760 Hz, 9-16 ms)
    if (withWoodThud && !isCandle) {
      const thudSamples = Math.floor(sr * (0.010 + Math.random() * 0.008));
      const fWood = 340 + Math.random() * 420;
      const thudAmp = strength * (0.28 + Math.random() * 0.22);
      for (let j = 0; j < thudSamples; j++) {
        const t = j / sr;
        const e = Math.exp(-t / 0.0032);
        const body = (Math.sin(2 * Math.PI * fWood * t) + 0.45 * Math.sin(2 * Math.PI * fWood * 1.73 * t)) * e * thudAmp;
        if (posL + j < len) L[posL + j] += body * gL;
        if (posR + j < len) R[posR + j] += body * gR;
      }
    }

    // 3) Brief sap hiss spit (12-30 ms high-band fizz right after pop)
    if (withSapSpit && !isCandle) {
      const spitSamples = Math.floor(sr * (0.014 + Math.random() * 0.022));
      const spHp = makeBiquad('highpass', 4200 + Math.random() * 2200, 0.75, sr);
      const spitAmp = strength * 0.18;
      for (let j = 0; j < spitSamples; j++) {
        const u = j / spitSamples;
        const env = Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * Math.exp(-u * 3.8);
        const v = spHp.process(Math.random() * 2 - 1) * env * spitAmp;
        if (posL + j < len) L[posL + j] += v * gL;
        if (posR + j < len) R[posR + j] += v * gR;
      }
    }
  };

  for (let c = 0; c < clusterCount; c++) {
    const basePos = Math.floor(Math.random() * (len - Math.floor(sr * 0.16)));
    const clusterPan = (Math.random() - 0.5) * 0.95;
    // Heavy-tailed amplitude: many subtle crisp ticks, occasional bold dry log pop!
    const u = Math.random();
    const baseStrength = (0.14 + Math.pow(u, 2.2) * 0.72) * (isCandle ? 0.52 : 1.0);
    const subSnaps = Math.random() < 0.44 ? 2 + Math.floor(Math.random() * 3) : 1;

    for (let k = 0; k < subSnaps; k++) {
      const offset = k === 0 ? 0 : Math.floor(sr * (0.007 + Math.random() * 0.042) * k);
      const s = baseStrength * (k === 0 ? 1.0 : 0.35 + Math.random() * 0.55);
      addWoodSnap(
        basePos + offset,
        s,
        Math.max(-0.75, Math.min(0.75, clusterPan + (Math.random() - 0.5) * 0.15)),
        k === 0 && u > 0.58,
        k === 0 && u > 0.74
      );
    }
  }

  const looped = makeSeamlessLoop(ctx, buf, xfSec, warmSec);
  return rmsNormalizeWithLimiter(looped, isCandle ? 0.045 : isCamp ? 0.125 : 0.105, isCandle ? 0.56 : 0.82);
}

// ==================== 2. REAL LIVING CAT PURR (BIOACOUSTIC MODEL) ====================
// Based on feline purr bioacoustics (Remmers & Gautier / Frazer Sissom / Peters):
//   - Discrete soft laryngeal glottal pulse trains (NOT a sine/triangle oscillator!)
//   - Asymmetric Inhale (faster ~27 Hz, slightly brighter + soft airy nasal intake) vs
//     Exhale (warmer ~23.5 Hz, deeper chest resonance + soft sighing release) + brief natural breath pauses!
//   - Organic inter-pulse timing jitter (±6%) & amplitude flutter so it sounds alive, never mechanical.
//   - Passed through 3 parallel feline vocal-tract formants (Chest F1, Throat F2, Soft Nasal Rasp F3).
export function createRealisticCatPurrBuffer(ctx, catId = 'mikan') {
  const sr = ctx.sampleRate;
  const deepCat = catId === 'mainecoon' || catId === 'maneki';
  const highCat = catId === 'persian' || catId === 'yuki';

  // 3 distinct organic breaths totaling ~10.8s (seamless loop)
  const breaths = [
    { inhaleSec: 1.42, gap1: 0.11, exhaleSec: 1.82, gap2: 0.19, intensity: 1.0 },
    { inhaleSec: 1.54, gap1: 0.13, exhaleSec: 1.94, gap2: 0.22, intensity: 0.94 },
    { inhaleSec: 1.38, gap1: 0.10, exhaleSec: 1.76, gap2: 0.20, intensity: 0.98 },
  ];
  const totalSec = breaths.reduce((acc, b) => acc + b.inhaleSec + b.gap1 + b.exhaleSec + b.gap2, 0);
  const len = Math.floor(sr * totalSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Excitation arrays: glottal impulses + soft breath air
  const glottal = new Float32Array(len);
  const breathNoise = new Float32Array(len);

  const baseInhaleHz = deepCat ? 24.5 : highCat ? 28.5 : 26.8;
  const baseExhaleHz = deepCat ? 21.2 : highCat ? 24.8 : 23.4;

  let cursorSec = 0;
  for (const b of breaths) {
    // --- INHALE PHASE ---
    {
      const startSec = cursorSec;
      const dur = b.inhaleSec;
      let t = 0.025;
      while (t < dur - 0.025) {
        const u = t / dur; // 0..1 across inhale
        // Smooth asymmetric respiratory contour (gentle ramp up, warm plateau, smooth taper)
        const env = Math.sin(Math.pow(u, 0.85) * Math.PI) * b.intensity;
        // Subtle pitch/rate arc during inhale
        const rate = baseInhaleHz * (0.94 + 0.10 * Math.sin(u * Math.PI));
        const pulsePos = Math.floor((startSec + t) * sr);
        const pulseAmp = env * (0.86 + Math.random() * 0.28);
        // Soft glottal puff (~9 ms asymmetric raised-cosine pulse + subtle voice grit)
        const pWidth = Math.floor(sr * (0.0085 + Math.random() * 0.0022));
        for (let j = 0; j < pWidth && pulsePos + j < len; j++) {
          const pu = j / pWidth;
          // Fast glottal close, softer open -> realistic warm pulse spectrum!
          const shape = Math.pow(Math.sin(pu * Math.PI), 1.35) * (1 - 0.35 * pu);
          const grit = 1 + (Math.random() * 2 - 1) * 0.22;
          glottal[pulsePos + j] += shape * grit * pulseAmp;
        }
        // Organic neuromuscular jitter (±6%)
        t += (1 / rate) * (0.94 + Math.random() * 0.12);
      }

      // Soft airy nasal intake synced to inhale (subtly modulated by the purr vibration!)
      const s0 = Math.floor(startSec * sr);
      const s1 = Math.min(len, Math.floor((startSec + dur) * sr));
      for (let i = s0; i < s1; i++) {
        const u = (i - s0) / Math.max(1, s1 - s0);
        const env = Math.sin(u * Math.PI) * b.intensity;
        breathNoise[i] += (Math.random() * 2 - 1) * env * 0.26;
      }
      cursorSec += dur + b.gap1;
    }

    // --- EXHALE PHASE ---
    {
      const startSec = cursorSec;
      const dur = b.exhaleSec;
      let t = 0.03;
      while (t < dur - 0.035) {
        const u = t / dur;
        // Exhale rises a touch quicker and relaxes into a soft tail
        const env = Math.sin(Math.pow(u, 0.72) * Math.PI) * b.intensity * 0.92;
        // Rate gently slows down as the cat relaxes into the exhale
        const rate = baseExhaleHz * (1.03 - 0.11 * u);
        const pulsePos = Math.floor((startSec + t) * sr);
        const pulseAmp = env * (0.85 + Math.random() * 0.30);
        // Slightly broader, softer chesty glottal pulse on exhale (~10.5 ms)
        const pWidth = Math.floor(sr * (0.010 + Math.random() * 0.0025));
        for (let j = 0; j < pWidth && pulsePos + j < len; j++) {
          const pu = j / pWidth;
          const shape = Math.pow(Math.sin(pu * Math.PI), 1.2) * (1 - 0.25 * pu);
          const grit = 1 + (Math.random() * 2 - 1) * 0.16;
          // Negative/warmer coloration difference vs inhale
          glottal[pulsePos + j] += shape * grit * pulseAmp * 0.95;
        }
        t += (1 / rate) * (0.93 + Math.random() * 0.14);
      }

      // Warmer, softer exhalation sigh air
      const s0 = Math.floor(startSec * sr);
      const s1 = Math.min(len, Math.floor((startSec + dur) * sr));
      for (let i = s0; i < s1; i++) {
        const u = (i - s0) / Math.max(1, s1 - s0);
        const env = Math.sin(Math.pow(u, 0.78) * Math.PI) * b.intensity;
        breathNoise[i] += (Math.random() * 2 - 1) * env * 0.16;
      }
      cursorSec += dur + b.gap2;
    }
  }

  // Pass excitation through feline vocal-tract formants (Chest F1 + Throat F2 + Nasal Rasp F3)
  const f1Freq = deepCat ? 68 : highCat ? 96 : 82;
  const f2Freq = deepCat ? 195 : highCat ? 265 : 230;
  const f3Freq = deepCat ? 560 : highCat ? 760 : 660;

  const chestF1 = makeBiquad('bandpass', f1Freq, 1.9, sr);
  const throatF2 = makeBiquad('bandpass', f2Freq, 2.3, sr);
  const raspF3 = makeBiquad('bandpass', f3Freq, 1.6, sr);
  const airBP = makeBiquad('bandpass', deepCat ? 780 : 1020, 1.1, sr);
  const warmLP = makeBiquad('lowpass', deepCat ? 880 : 1120, 0.75, sr);
  const dcBlock = makeBiquad('highpass', 28, 0.7, sr);

  // Subtle stereo intimacy (cat curled slightly off-center + tiny body width)
  const delaySamples = Math.floor(sr * 0.00045);
  for (let i = 0; i < len; i++) {
    const g = glottal[i];
    const b = breathNoise[i];

    // Glottal pulses excite chest + throat + soft velar rasp; breath air passes softly through throat + nose
    const body = chestF1.process(g) * 1.45 + throatF2.process(g) * 0.92 + raspF3.process(g + b * 0.5) * 0.24;
    const air = airBP.process(b) * 0.18;
    const out = dcBlock.process(warmLP.process(body + air));

    L[i] = out;
    R[i] = i >= delaySamples ? L[i - delaySamples] * 0.96 : out * 0.96;
  }

  const looped = makeSeamlessLoop(ctx, buf, 0.16, 0.0);
  return softNormalize(looped, 0.76);
}

// ==================== 3. REAL RAINDROP PATTER BUFFER (GLASS / EAVES / BAMBOO / CAR_ROOF) ====================
// Thousands of tiny broadband droplet micro-impacts over a whisper-soft distant wash
export function createRealisticRainBuffer(ctx, surface = 'glass') {
  const sr = ctx.sampleRate;
  const isCarRoof = surface === 'car_roof';
  const loopSec = isCarRoof ? 10.0 : 8.0;
  const warmSec = 0.35;
  const xfSec = 1.35;
  const durSec = warmSec + loopSec + xfSec;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Whisper-soft distant rain curtain (warm cocooned low-mid pillow for car_roof!)
  const bedFreq = isCarRoof ? 680 : surface === 'bamboo' ? 1250 : surface === 'eaves' ? 1050 : 940;
  const bedL = makeBiquad('bandpass', bedFreq, isCarRoof ? 0.52 : 0.65, sr);
  const bedR = makeBiquad('bandpass', bedFreq * 1.04, isCarRoof ? 0.52 : 0.65, sr);
  const carWarmLpL = isCarRoof ? makeBiquad('lowpass', 1850, 0.7, sr) : null;
  const carWarmLpR = isCarRoof ? makeBiquad('lowpass', 1900, 0.7, sr) : null;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const swell = isCarRoof ? 0.88 + 0.12 * Math.sin((2 * Math.PI * t) / loopSec) : 1.0;
    const nL = bedL.process(Math.random() * 2 - 1) * (isCarRoof ? 0.11 : 0.085) * swell;
    const nR = bedR.process(Math.random() * 2 - 1) * (isCarRoof ? 0.11 : 0.085) * swell;
    L[i] = isCarRoof ? carWarmLpL.process(nL) : nL;
    R[i] = isCarRoof ? carWarmLpR.process(nR) : nR;
  }

  // Individual raindrop impacts (~55-80 drops/sec of varying sizes & stereo positions)
  const dropCount = Math.floor(durSec * (isCarRoof ? 58 : surface === 'eaves' ? 48 : 72));
  for (let d = 0; d < dropCount; d++) {
    const pos = Math.floor(Math.random() * (len - 512));
    const pan = (Math.random() - 0.5) * 1.3;
    const gL = Math.cos((pan + 1) * 0.25 * Math.PI);
    const gR = Math.sin((pan + 1) * 0.25 * Math.PI);
    const size = Math.pow(Math.random(), isCarRoof ? 1.55 : 1.8); // Mostly tiny droplets, comforting plumper pats!
    const amp = (isCarRoof ? 0.08 : 0.09) + size * (isCarRoof ? 0.34 : 0.36);

    // Fast broadband droplet splash/tap
    const dSamples = Math.floor(sr * (0.002 + size * 0.0048));
    const cut = isCarRoof
      ? 1150 + (1 - size) * 1650
      : surface === 'bamboo'
      ? 1600 + (1 - size) * 2400
      : 2100 + (1 - size) * 3200;
    const bp = makeBiquad('bandpass', cut, surface === 'bamboo' ? 2.4 : isCarRoof ? 1.15 : 1.3, sr);
    for (let j = 0; j < dSamples && pos + j < len; j++) {
      const env = Math.exp(-j / Math.max(2, dSamples * 0.30));
      const v = bp.process(Math.random() * 2 - 1) * env * amp;
      L[pos + j] += v * gL;
      R[pos + j] += v * gR;
    }

    // Warm cocooned car-roof / diner-canopy droplet pat resonance (soft non-tonal roof thump, zero bleep!)
    if (isCarRoof && size > 0.48) {
      const fTap = 240 + (1 - size) * 280 + Math.random() * 80;
      const tSamples = Math.floor(sr * (0.008 + size * 0.006));
      const thumpBp = makeBiquad('bandpass', fTap, 1.4, sr);
      for (let j = 0; j < tSamples && pos + j < len; j++) {
        const t = j / sr;
        const env = Math.min(1, j / 10) * Math.exp(-t / (0.0024 + size * 0.0014));
        const v = thumpBp.process(Math.random() * 2 - 1) * env * amp * 0.85;
        L[pos + j] += v * gL;
        R[pos + j] += v * gR;
      }
    } else if (!isCarRoof && size > 0.62) {
      const fTap = surface === 'bamboo' ? 680 + Math.random() * 340 : 480 + Math.random() * 260;
      const tSamples = Math.floor(sr * 0.009);
      for (let j = 0; j < tSamples && pos + j < len; j++) {
        const t = j / sr;
        const v = Math.sin(2 * Math.PI * fTap * t) * Math.exp(-t / 0.0024) * amp * 0.26;
        L[pos + j] += v * gL;
        R[pos + j] += v * gR;
      }
    }
  }

  // Final velvety warmth roll-off for car_roof so it never fatigues ears even overnight
  if (isCarRoof) {
    const finLpL = makeBiquad('lowpass', 3400, 0.7, sr);
    const finLpR = makeBiquad('lowpass', 3400, 0.7, sr);
    for (let i = 0; i < len; i++) {
      L[i] = finLpL.process(L[i]);
      R[i] = finLpR.process(R[i]);
    }
  }

  const looped = makeSeamlessLoop(ctx, buf, xfSec, warmSec);
  return softNormalize(looped, 0.72);
}

// ==================== 4. REAL BUBBLING BROOK & GENTLE RIVER WATER LAPS ====================
// True Minnaert micro-bubble pops (the actual physics of babbling water!) + phase-locked wave flow
// Long 12s seamless loop with 1.8s S-curve equal-power crossfade & warm-started filters -> ZERO loop jump!
export function createRealisticWaterBuffer(ctx, mode = 'brook') {
  const sr = ctx.sampleRate;
  const isBrook = mode === 'brook';
  const loopSec = isBrook ? 12.0 : 12.0;
  const warmSec = 0.45;
  const xfSec = 1.80;
  const durSec = warmSec + loopSec + xfSec;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Soft underlying water body wash with organic wave swell locked to EXACT `loopSec` period!
  const lpL = makeBiquad('lowpass', isBrook ? 820 : 460, 0.72, sr);
  const lpR = makeBiquad('lowpass', isBrook ? 860 : 490, 0.72, sr);
  const hpL = makeBiquad('highpass', 95, 0.7, sr);
  const hpR = makeBiquad('highpass', 95, 0.7, sr);

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    // Exact integer harmonics of `loopSec` -> phase, amplitude & slope at `warm + loopSec` === `warm`!
    const w1 = Math.sin((2 * Math.PI * t) / loopSec);
    const w2 = Math.sin((4 * Math.PI * t) / loopSec + 1.3);
    const w3 = Math.sin((6 * Math.PI * t) / loopSec + 2.7);
    const swell = isBrook
      ? 0.78 + 0.13 * w1 + 0.07 * w2 + 0.03 * w3
      : 0.46 + 0.28 * Math.pow(0.5 + 0.5 * w1, 1.5) + 0.18 * Math.pow(0.5 + 0.5 * w2, 1.8) + 0.08 * w3;

    const nL = Math.random() * 2 - 1;
    const nR = Math.random() * 2 - 1;
    const baseGain = isBrook ? 0.12 : 0.21;
    L[i] += hpL.process(lpL.process(nL)) * swell * baseGain;
    R[i] += hpR.process(lpR.process(nR)) * swell * baseGain;
  }

  // Minnaert air-bubble pops: tiny rapid damped upward-gliding sinusoids (7-24 ms)
  const bubbleCount = Math.floor(durSec * (isBrook ? 46 : 18));
  for (let b = 0; b < bubbleCount; b++) {
    const pos = Math.floor(Math.random() * (len - Math.floor(sr * 0.04)));
    // Couple river lap bubbles to exact `loopSec` wave crests!
    const tPos = pos / sr;
    const lapWeight = isBrook ? 1.0 : 0.42 + 0.58 * Math.pow(0.5 + 0.5 * Math.sin((2 * Math.PI * tPos) / loopSec), 1.4);
    const f0 = isBrook ? 550 + Math.random() * 1950 : 380 + Math.random() * 1150;
    const bDur = 0.008 + Math.random() * 0.017;
    const bSamples = Math.floor(sr * bDur);
    const amp = (0.04 + Math.random() * 0.14) * lapWeight;
    const pan = (Math.random() - 0.5) * 1.1;
    const gL = Math.cos((pan + 1) * 0.25 * Math.PI);
    const gR = Math.sin((pan + 1) * 0.25 * Math.PI);

    let phase = 0;
    for (let j = 0; j < bSamples && pos + j < len; j++) {
      const u = j / bSamples;
      const instF = f0 * (1 + 0.32 * u * u);
      phase += (2 * Math.PI * instF) / sr;
      const env = Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) * Math.exp(-u * 4.2);
      const v = Math.sin(phase) * env * amp;
      L[pos + j] += v * gL;
      R[pos + j] += v * gR;
    }
  }

  const looped = makeSeamlessLoop(ctx, buf, xfSec, warmSec);
  return softNormalize(looped, 0.72);
}

// ==================== 5. WARM VINTAGE VINYL CRACKLE & SURFACE DUST ====================
// Subtle, authentic warm turntable stylus dust & soft organic pops (zero loud wind/rumble!)
export function createRealisticVinylBuffer(ctx) {
  const sr = ctx.sampleRate;
  const loopSec = 9.0; // 5 exact revolutions at 33.33 RPM!
  const warmSec = 0.35;
  const xfSec = 0.75;
  const durSec = warmSec + loopSec + xfSec;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  // Ultra-soft warm turntable groove whisper (650 - 3200 Hz, gentle & non-fatiguing)
  const hp = makeBiquad('highpass', 650, 0.7, sr);
  const lp = makeBiquad('lowpass', 3200, 0.75, sr);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const rev = 0.86 + 0.14 * Math.sin(2 * Math.PI * (5 / loopSec) * t);
    const hiss = lp.process(hp.process(Math.random() * 2 - 1)) * 0.028 * rev;
    L[i] = hiss;
    R[i] = hiss * 0.96;
  }

  // Organic sparse warm micro-dust ticks (~18/sec) + occasional mellow cabinet-filtered pops (~2.5/sec)
  const dustCount = Math.floor(durSec * 22);
  for (let d = 0; d < dustCount; d++) {
    const pos = Math.floor(Math.random() * (len - 128));
    const isPop = Math.random() < 0.16;
    const amp = isPop ? 0.16 + Math.random() * 0.22 : 0.03 + Math.random() * 0.08;
    const sign = Math.random() < 0.5 ? 1 : -1;
    const dLen = isPop ? Math.floor(sr * 0.0022) : Math.floor(sr * 0.00085);
    const pan = (Math.random() - 0.5) * 0.65;
    const gL = Math.cos((pan + 1) * 0.25 * Math.PI);
    const gR = Math.sin((pan + 1) * 0.25 * Math.PI);
    for (let j = 0; j < dLen && pos + j < len; j++) {
      const u = j / Math.max(1, dLen);
      const env = Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) * Math.exp(-u * 4.8);
      const wave = sign * Math.cos(u * Math.PI * (isPop ? 2.2 : 1.6)) * env;
      L[pos + j] += wave * amp * gL;
      R[pos + j] += wave * amp * gR;
    }
  }

  const looped = makeSeamlessLoop(ctx, buf, xfSec, warmSec);
  return rmsNormalizeWithLimiter(looped, 0.052, 0.62);
}

// ==================== 6. REAL SIMMERING TEA KETTLE / ESPRESSO STEAM ====================
export function createRealisticSimmerBuffer(ctx, centerFreq = 2200) {
  const sr = ctx.sampleRate;
  const loopSec = 8.0;
  const warmSec = 0.35;
  const xfSec = 1.25;
  const durSec = warmSec + loopSec + xfSec;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  const bpL = makeBiquad('bandpass', centerFreq, 1.3, sr);
  const bpR = makeBiquad('bandpass', centerFreq * 1.05, 1.3, sr);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const breathe = 0.80 + 0.20 * Math.sin((2 * Math.PI * t) / loopSec);
    L[i] = bpL.process(Math.random() * 2 - 1) * 0.075 * breathe;
    R[i] = bpR.process(Math.random() * 2 - 1) * 0.075 * breathe;
  }

  // Gentle soft kettle simmer micro-bubbles (warm low-mid pops 260-720 Hz)
  const bubs = Math.floor(durSec * 22);
  for (let b = 0; b < bubs; b++) {
    const pos = Math.floor(Math.random() * (len - Math.floor(sr * 0.03)));
    const f0 = 260 + Math.random() * 480;
    const bSamples = Math.floor(sr * (0.008 + Math.random() * 0.012));
    const amp = 0.06 + Math.random() * 0.14;
    let ph = 0;
    for (let j = 0; j < bSamples && pos + j < len; j++) {
      const u = j / bSamples;
      ph += (2 * Math.PI * f0 * (1 + 0.24 * u)) / sr;
      const v = Math.sin(ph) * Math.sin(Math.min(1, u * 4) * Math.PI * 0.5) * Math.exp(-u * 4.0) * amp;
      L[pos + j] += v * 0.9;
      R[pos + j] += v * 0.85;
    }
  }

  const looped = makeSeamlessLoop(ctx, buf, xfSec, warmSec);
  return softNormalize(looped, 0.55);
}

// ==================== 7. REAL ORGANIC RUSTLE (SAND / PALM FRONDS / PAPEL PICADO) ====================
// Intermittent gentle swishes with quiet breathing pauses — never steady wind hiss!
export function createRealisticRustleBuffer(ctx, centerFreq = 1650, { continuous = false } = {}) {
  const sr = ctx.sampleRate;
  const loopSec = continuous ? 10.0 : 9.0;
  const warmSec = 0.35;
  const xfSec = continuous ? 1.6 : 1.35;
  const durSec = warmSec + loopSec + xfSec;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  const bp1 = makeBiquad('bandpass', centerFreq, continuous ? 1.15 : 1.5, sr);
  const bp2 = makeBiquad('bandpass', centerFreq * (continuous ? 1.28 : 1.42), continuous ? 1.35 : 1.9, sr);
  const hpAirL = makeBiquad('highpass', 3200, 0.7, sr);
  const hpAirR = makeBiquad('highpass', 3400, 0.7, sr);

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let env;
    if (continuous) {
      // Continuous unbroken silky sand drift (gently breathes between 0.52 and 1.0, never drops to silence!)
      const b1 = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / loopSec);
      const b2 = 0.5 + 0.5 * Math.sin((4 * Math.PI * t) / loopSec + 1.15);
      env = 0.54 + b1 * 0.30 + b2 * 0.16;
    } else {
      // 2 soft organic swells per `loopSec` with genuinely quiet pauses in between (phase-locked!)
      const s1 = Math.max(0, Math.sin((2 * Math.PI * t) / loopSec));
      const s2 = Math.max(0, Math.sin((4 * Math.PI * t) / loopSec + 0.9));
      env = Math.pow(s1, 2.4) * 0.72 + Math.pow(s2, 3.2) * 0.45;
    }
    const n1 = Math.random() * 2 - 1;
    const n2 = Math.random() * 2 - 1;
    const bedL = bp1.process(n1) * 0.22 + (continuous ? hpAirL.process(n1) * 0.055 : 0);
    const bedR = bp2.process(n2) * 0.22 + (continuous ? hpAirR.process(n2) * 0.055 : 0);
    L[i] = bedL * env;
    R[i] = bedR * env;
  }

  // Tiny soft granular quartz-sand micro-ticks (spread smoothly across the full loop when continuous!)
  const grains = Math.floor(durSec * (continuous ? 120 : 36));
  for (let g = 0; g < grains; g++) {
    const pos = Math.floor(Math.random() * (len - 128));
    const t = pos / sr;
    const env = continuous
      ? 0.58 + 0.42 * (0.5 + 0.5 * Math.sin((2 * Math.PI * t) / loopSec))
      : Math.pow(Math.max(0, Math.sin((2 * Math.PI * t) / loopSec)), 1.6);
    if (!continuous && env < 0.15) continue;
    const amp = (continuous ? 0.028 + Math.random() * 0.065 : 0.04 + Math.random() * 0.10) * env;
    const gLen = Math.floor(sr * (continuous ? 0.0011 : 0.0014));
    const pan = (Math.random() - 0.5) * 0.9;
    const gL = Math.cos((pan + 1) * 0.25 * Math.PI);
    const gR = Math.sin((pan + 1) * 0.25 * Math.PI);
    let prev = 0;
    for (let j = 0; j < gLen && pos + j < len; j++) {
      const r = (Math.random() * 2 - 1) * Math.exp(-j / Math.max(1, gLen * 0.35));
      const v = (r - 0.72 * prev) * amp;
      prev = r;
      L[pos + j] += v * gL;
      R[pos + j] += v * gR;
    }
  }

  const looped = makeSeamlessLoop(ctx, buf, xfSec, warmSec);
  return softNormalize(looped, continuous ? 0.44 : 0.50);
}

// ==================== 8. PHYSICAL KARPLUS-STRONG PLUCKED STRINGS ====================
// Real waveguide string synthesis for Guitar, Koto, Guqin, Oud, and Harp!
export function createKarplusPluckBuffer(ctx, freq, timbre = 'guitar') {
  const sr = ctx.sampleRate;
  const durSec =
    timbre === 'guqin' ? 3.0 : timbre === 'harp' ? 2.6 : timbre === 'guitar' ? 2.1 : timbre === 'koto' ? 1.9 : 1.6;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);

  const synthString = (f, gain, decayCoeff, brightness, pluckPos, slideIn = false) => {
    const delayF = Math.max(8, sr / Math.max(55, f));
    const N = Math.ceil(delayF) + 2;
    const ring = new Float32Array(N);

    // Filtered pluck excitation (comb-filtered at pluckPos for authentic finger/plectrum tone!)
    const excLP = makeBiquad('lowpass', Math.min(sr * 0.42, f * brightness), 0.75, sr);
    const combOff = Math.max(1, Math.round(delayF * pluckPos));
    const rawExc = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      rawExc[i] = excLP.process(Math.random() * 2 - 1);
    }
    for (let i = 0; i < N; i++) {
      // Plucked string comb notches give immediate acoustic string realism!
      const c = i >= combOff ? rawExc[i] - 0.72 * rawExc[i - combOff] : rawExc[i];
      ring[i] = c * 0.85;
    }

    let writeIdx = 0;
    let prevOut = 0;
    const dampA = timbre === 'koto' ? 0.56 : timbre === 'oud' ? 0.52 : timbre === 'guqin' ? 0.36 : 0.44;

    for (let i = 0; i < len; i++) {
      // Optional subtle silk-string pitch slide at attack for Guqin!
      const curF = slideIn && i < sr * 0.085 ? f * (0.982 + 0.018 * (i / (sr * 0.085))) : f;
      const curDelay = Math.max(4, Math.min(N - 1.05, sr / curF));
      let readPos = writeIdx - curDelay;
      while (readPos < 0) readPos += N;
      const i0 = Math.floor(readPos) % N;
      const i1 = (i0 + 1) % N;
      const frac = readPos - Math.floor(readPos);
      const sample = ring[i0] * (1 - frac) + ring[i1] * frac;

      // 1-pole string bridge damping filter
      const filtered = (dampA * sample + (1 - dampA) * prevOut) * decayCoeff;
      prevOut = filtered;
      ring[writeIdx] = filtered;
      writeIdx = (writeIdx + 1) % N;

      // Smooth fade at very end
      const tailEnv = i > len - 1200 ? (len - i) / 1200 : 1;
      out[i] += sample * gain * tailEnv;
    }
  };

  if (timbre === 'oud') {
    // Authentic double-course Oud unison strings (slightly detuned pair!)
    synthString(freq, 0.56, 0.9942, 6.5, 0.16, false);
    synthString(freq * 1.0032, 0.46, 0.9938, 5.8, 0.19, false);
  } else if (timbre === 'koto') {
    // Crisp Japanese ivory-tsume Koto pluck (bright attack near bridge)
    synthString(freq, 0.92, 0.9958, 9.5, 0.12, false);
  } else if (timbre === 'guqin') {
    // Deep warm silk-string Guqin with subtle upward slide
    synthString(freq, 0.96, 0.9974, 4.2, 0.28, true);
  } else if (timbre === 'harp') {
    // Pure crystalline concert/baroque Harp (plucked near string center)
    synthString(freq, 0.92, 0.9968, 5.5, 0.36, false);
  } else {
    // Warm nylon acoustic Guitar
    synthString(freq, 0.94, 0.9960, 4.8, 0.22, false);
  }

  // Gentle wooden soundboard body resonance (eliminates any thin/metallic Karplus edge)
  const bodyFreq = timbre === 'guqin' ? 210 : timbre === 'oud' ? 290 : timbre === 'koto' ? 420 : 250;
  const bodyBP = makeBiquad('bandpass', bodyFreq, 1.4, sr);
  const warmLP = makeBiquad('lowpass', timbre === 'koto' ? 4200 : 3200, 0.72, sr);
  for (let i = 0; i < len; i++) {
    const s = out[i];
    out[i] = warmLP.process(s + bodyBP.process(s) * 0.28);
  }

  return softNormalize(buf, 0.76);
}

// ==================== 9. SHORT REALISTIC PET PURR + SOFT TRILL (FOR soundEngine.playPurr) ====================
export function createShortPetPurrBuffer(ctx) {
  const sr = ctx.sampleRate;
  const durSec = 1.35;
  const len = Math.floor(sr * durSec);
  const buf = ctx.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);

  const glottal = new Float32Array(len);
  const air = new Float32Array(len);

  // One cozy inhale (0.02..0.62s) + soft relaxed exhale (0.68..1.30s)
  const phases = [
    { start: 0.02, dur: 0.58, rate: 27.2, airAmt: 0.24, pMs: 0.0088 },
    { start: 0.68, dur: 0.62, rate: 23.6, airAmt: 0.14, pMs: 0.0102 },
  ];
  for (const ph of phases) {
    let t = 0.015;
    while (t < ph.dur - 0.015) {
      const u = t / ph.dur;
      const env = Math.sin(u * Math.PI);
      const pos = Math.floor((ph.start + t) * sr);
      const pw = Math.floor(sr * ph.pMs);
      const amp = env * (0.88 + Math.random() * 0.24);
      for (let j = 0; j < pw && pos + j < len; j++) {
        const pu = j / pw;
        glottal[pos + j] += Math.pow(Math.sin(pu * Math.PI), 1.3) * (1 - 0.3 * pu) * amp;
      }
      t += (1 / ph.rate) * (0.94 + Math.random() * 0.12);
    }
    const s0 = Math.floor(ph.start * sr);
    const s1 = Math.min(len, Math.floor((ph.start + ph.dur) * sr));
    for (let i = s0; i < s1; i++) {
      const u = (i - s0) / Math.max(1, s1 - s0);
      air[i] += (Math.random() * 2 - 1) * Math.sin(u * Math.PI) * ph.airAmt;
    }
  }

  const f1 = makeBiquad('bandpass', 84, 1.9, sr);
  const f2 = makeBiquad('bandpass', 235, 2.3, sr);
  const f3 = makeBiquad('bandpass', 670, 1.6, sr);
  const airBP = makeBiquad('bandpass', 980, 1.1, sr);
  const lp = makeBiquad('lowpass', 1100, 0.75, sr);
  const hp = makeBiquad('highpass', 30, 0.7, sr);

  for (let i = 0; i < len; i++) {
    const g = glottal[i];
    const b = air[i];
    out[i] = hp.process(lp.process(f1.process(g) * 1.4 + f2.process(g) * 0.9 + f3.process(g + b * 0.5) * 0.24 + airBP.process(b) * 0.16));
  }

  return softNormalize(buf, 0.75);
}

// ==================== 10. GENTLE SMALL LAGOON WAVELETS WASHING SOFTLY ONTO CORAL SAND ====================
export function createRealisticOceanSurfBuffer(ctx) {
  const sr = ctx.sampleRate;
  const loopSec = 14.0;
  const warmSec = 0.4;
  const xfSec = 0.8;
  const fullLen = Math.floor(sr * (warmSec + loopSec + xfSec));
  const raw = ctx.createBuffer(2, fullLen, sr);

  // Two tiny, unhurried lagoon wavelets per 14s cycle (~7s apart) with calm open pauses between washes!
  for (let ch = 0; ch < 2; ch++) {
    const out = raw.getChannelData(ch);
    const phaseShift = ch === 0 ? 0.0 : 0.42; // Gentle diagonal glide along the curved shoreline
    const softLapLP = makeBiquad('lowpass', 360, 0.72, sr);
    const washBP = makeBiquad('bandpass', 780, 0.68, sr);
    const sandSwishBP = makeBiquad('bandpass', 1650, 0.72, sr);
    const softTopLP = makeBiquad('lowpass', 2400, 0.70, sr);
    const cleanHP = makeBiquad('highpass', 115, 0.70, sr); // Remove heavy deep-ocean surf boom!

    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < fullLen; i++) {
      const t = (i / sr) - warmSec;
      const white = Math.random() * 2 - 1;
      // Silky, delicate pink texture (light water sheet on smooth sand, zero heavy bass roar)
      b0 = 0.996 * b0 + white * 0.029;
      b1 = 0.984 * b1 + white * 0.032;
      b2 = 0.945 * b2 + white * 0.048;
      const pink = (b0 + b1 + b2 + white * 0.015) * 1.4;

      // Exact 2 small wavelets per 14s loop (each ~7s cycle):
      //   0.00..0.24: gentle tiny wash rolling onto wet sand
      //   0.24..0.60: soft silky thin-sheet retreat across coral sand
      //   0.60..1.00: calm, nearly silent glassy lagoon lull before the next small wave
      const u = (((t + phaseShift) / (loopSec * 0.5)) % 1 + 1) % 1;
      let washEnv = 0;
      let swishEnv = 0;
      if (u < 0.24) {
        const r = u / 0.24;
        washEnv = Math.pow(0.5 - 0.5 * Math.cos(r * Math.PI), 1.2);
        swishEnv = Math.pow(washEnv, 1.45);
      } else if (u < 0.62) {
        const d = (u - 0.24) / 0.38;
        washEnv = Math.pow(0.5 + 0.5 * Math.cos(d * Math.PI), 1.55);
        // Subtle delicate sandy "retreat hiss" lingering softly as the shallow sheet pulls back
        swishEnv = Math.pow(0.5 + 0.5 * Math.cos(d * Math.PI), 1.15) * 0.88;
      }

      // Tiny calm water-line floor so silence between wavelets feels natural, never dead digital mute
      const bed = 0.035 + 0.015 * Math.sin((t / loopSec) * Math.PI * 4);
      const gentleLap = softLapLP.process(pink) * (bed + 0.42 * washEnv);
      const shallowWash = washBP.process(pink) * (bed * 0.6 + 0.78 * washEnv);
      const sandRetreat = softTopLP.process(sandSwishBP.process(pink)) * (bed * 0.35 + 0.62 * swishEnv);

      out[i] = cleanHP.process(gentleLap + shallowWash + sandRetreat);
    }
  }

  return softNormalize(makeSeamlessLoop(ctx, raw, xfSec, warmSec), 0.56);
}

// ==================== 11. LIGHTLY SHAKING PALM CANOPY LEAVES ====================
export function createGentleLeafShakeBuffer(ctx) {
  const sr = ctx.sampleRate;
  const loopSec = 14.0;
  const warmSec = 0.25;
  const xfSec = 0.7;
  const fullLen = Math.floor(sr * (warmSec + loopSec + xfSec));
  const raw = ctx.createBuffer(2, fullLen, sr);

  // Deterministic PRNG for dense, feathery canopy micro-flutters
  let seed = 733;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const leftEx = new Float32Array(fullLen);
  const rightEx = new Float32Array(fullLen);

  // Smooth periodic canopy breeze swell (gentle undulating shimmer — never jarring dead-silence -> rub!)
  const canopySwell = (tSec, chPhase) => {
    const w1 = 0.5 + 0.5 * Math.sin(((tSec + chPhase) / loopSec) * Math.PI * 2 * 2); // 2 slow swells / 14s
    const w2 = 0.5 + 0.5 * Math.sin(((tSec * 1.0 + chPhase * 1.4) / loopSec) * Math.PI * 2 * 3 + 1.1);
    return 0.22 + 0.78 * Math.pow(w1 * 0.62 + w2 * 0.38, 1.35);
  };

  // Scatter ~2,400 ultra-fine wispy leaf-tip flutter grains (5-16 ms) across the full stereo canopy!
  // Short, light, overlapping micro-flutters across both ears sound like hundreds of leaves trembling lightly,
  // instead of a single leaf rubbing.
  const totalGrains = 2400;
  for (let g = 0; g < totalGrains; g++) {
    const tLoop = rand() * loopSec;
    const gDurSec = 0.0055 + rand() * 0.0115; // Delicate 5.5–17 ms tiny leaf-tip quiver
    const gLen = Math.max(16, Math.floor(sr * gDurSec));
    const pan = (rand() - 0.5) * 1.7; // Wide stereo overhead palm canopy
    const lWeight = Math.cos(((Math.max(-1, Math.min(1, pan)) + 1) * Math.PI) / 4);
    const rWeight = Math.sin(((Math.max(-1, Math.min(1, pan)) + 1) * Math.PI) / 4);
    const amp = (0.35 + rand() * 0.65) * canopySwell(tLoop, pan * 0.8);

    // Stamp grain into main loop + mirror early grains into crossfade tail for an inaudible seam
    const stamps = [warmSec + tLoop];
    if (tLoop < xfSec + 0.2) stamps.push(warmSec + tLoop + loopSec);

    for (const st of stamps) {
      const startIdx = Math.floor(st * sr);
      if (startIdx < 0 || startIdx + gLen >= fullLen) continue;
      for (let i = 0; i < gLen; i++) {
        const u = i / gLen;
        const win = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
        const s = (rand() * 2 - 1) * win * amp;
        leftEx[startIdx + i] += s * lWeight;
        rightEx[startIdx + i] += s * rWeight;
      }
    }
  }

  // Airy high-canopy leaf-shimmer EQ:
  // Steep highpass @ 2900 Hz removes the mid-band "rubbing/scratching" friction (1.5-2.6 kHz)
  // and keeps only delicate, sunlit trembling leaf-tip shimmer (2.9-8.2 kHz)!
  for (let ch = 0; ch < 2; ch++) {
    const src = ch === 0 ? leftEx : rightEx;
    const out = raw.getChannelData(ch);
    const hp1 = makeBiquad('highpass', 2900, 0.68, sr);
    const hp2 = makeBiquad('highpass', 2900, 0.68, sr);
    const lp1 = makeBiquad('lowpass', 8200, 0.65, sr);
    const lp2 = makeBiquad('lowpass', 6400, 0.62, sr);
    for (let i = 0; i < fullLen; i++) {
      const s = hp2.process(hp1.process(src[i]));
      out[i] = lp1.process(s) * 0.62 + lp2.process(s) * 0.38;
    }
  }

  return softNormalize(makeSeamlessLoop(ctx, raw, xfSec, warmSec), 0.38);
}
