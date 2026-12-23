// Physically-modeled one-shot Web Audio foley & musical event synthesizers.
// Mixed onto AsmrSleepEngine.prototype; expects `this.soundEngine`, `this.busGain`,
// `this.noiseBuffer`, and `this.brownBuffer`.

export const asmrFoleyMethods = {
  _connectStereo(node, panVal, withReverb = false) {
    const ctx = this.soundEngine.ctx;
    let out = node;
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.7, Math.min(0.7, panVal));
      node.connect(panner);
      out = panner;
    }
    out.connect(this.busGain);
    if (withReverb && this.soundEngine.roomSend) {
      const send = ctx.createGain();
      send.gain.value = 0.26;
      out.connect(send);
      send.connect(this.soundEngine.roomSend);
    }
  },

  // ==================== PHYSICALLY-MODELED FOLEY & MUSICAL SYNTHESIZERS ====================

  // Helper: brief broadband dry micro-transient impulse (used for mechanical clicks, ceramic taps, wood snaps, stone strikes)
  _spawnDryImpulse(t, durSec, hpFreq, lpFreq, gainVal, pan, withReverb = false) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const len = Math.max(24, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / Math.max(2, len * 0.22));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = hpFreq;
    hp.Q.value = 0.7;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = lpFreq;
    lp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = gainVal;
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    this._connectStereo(g, pan, withReverb);
    src.start(t);
  },

  // Real wooden mechanical clock: anchor-escapement double-click + damped hardwood cabinet resonance
  _playClockTick(freq, bodyFreq, vol, isTick) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = isTick ? -0.14 : 0.14;
    const gainScale = vol * (isTick ? 1.0 : 0.80);

    // 1) Primary pallet release click + secondary 9ms escape-tooth lock click
    this._spawnDryImpulse(now, 0.0045, 1400, 7200, gainScale * 0.72, pan);
    this._spawnDryImpulse(now + 0.0095, 0.0035, 1800, 7600, gainScale * 0.34, pan);

    // 2) Short damped wooden cabinet modes (zero pitch-sweep synth blip!)
    const modes = [
      { f: freq, a: 0.42, d: 0.022 },
      { f: bodyFreq * (isTick ? 1.06 : 0.94), a: 0.52, d: 0.036 },
    ];
    modes.forEach(({ f, a, d }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, now);
      g.gain.linearRampToValueAtTime(gainScale * a, now + 0.0018);
      g.gain.exponentialRampToValueAtTime(0.0003, now + d);
      osc.connect(g);
      this._connectStereo(g, pan);
      osc.start(now);
      osc.stop(now + d + 0.01);
    });
  },

  // Real porcelain/ceramic teacup clink: crisp ceramic contact tap + 3 short-decay inharmonic rim modes
  _playPorcelainClink(baseFreq, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.85;
    const hits = Math.random() < 0.45 ? 2 : 1;

    for (let h = 0; h < hits; h++) {
      const t = now + h * (0.095 + Math.random() * 0.05);
      const hitGain = vol * (h === 0 ? 1.0 : 0.52);
      const f = baseFreq * (0.95 + Math.random() * 0.10);

      // Crisp 1.8 ms hard-ceramic contact click
      this._spawnDryImpulse(t, 0.0022, 3200, 11000, hitGain * 0.65, pan, true);

      // 3 authentic porcelain rim modes with realistic ceramic damping (short, crisp — not a long metal bell!)
      [
        { ratio: 1.0, amp: 0.65, dec: 0.115 },
        { ratio: 2.54, amp: 0.34, dec: 0.068 },
        { ratio: 4.08, amp: 0.16, dec: 0.036 },
      ].forEach(({ ratio, amp, dec }) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f * ratio;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(hitGain * amp, t + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0003, t + dec);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + dec + 0.02);
      });
    }
  },

  // Hot oolong tea pouring into a celadon teacup: rising cup-cavity resonance + rapid Minnaert micro-bubbles!
  _playTeaPour(vol = 0.28) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const dur = 1.9 + Math.random() * 0.8;
    const pan = (Math.random() - 0.5) * 0.65;

    // 1) Continuous liquid stream with rising teacup air-column resonance (480 -> 1320 Hz as cup fills!)
    const stream = ctx.createBufferSource();
    stream.buffer = this.noiseBuffer;
    stream.loop = true;

    const cavity = ctx.createBiquadFilter();
    cavity.type = 'bandpass';
    cavity.frequency.setValueAtTime(480 + Math.random() * 60, now);
    cavity.frequency.exponentialRampToValueAtTime(1280 + Math.random() * 140, now + dur);
    cavity.Q.value = 3.6;

    const splash = ctx.createBiquadFilter();
    splash.type = 'bandpass';
    splash.frequency.value = 2850;
    splash.Q.value = 1.2;

    const gCav = ctx.createGain();
    gCav.gain.setValueAtTime(0.0004, now);
    gCav.gain.linearRampToValueAtTime(vol * 0.55, now + 0.18);
    gCav.gain.setValueAtTime(vol * 0.48, now + dur - 0.24);
    gCav.gain.exponentialRampToValueAtTime(0.0004, now + dur);

    const gSpl = ctx.createGain();
    gSpl.gain.setValueAtTime(0.0004, now);
    gSpl.gain.linearRampToValueAtTime(vol * 0.22, now + 0.15);
    gSpl.gain.exponentialRampToValueAtTime(0.0004, now + dur);

    stream.connect(cavity);
    stream.connect(splash);
    cavity.connect(gCav);
    splash.connect(gSpl);
    this._connectStereo(gCav, pan, true);
    this._connectStereo(gSpl, pan, true);
    stream.start(now, Math.random() * 2.0);
    stream.stop(now + dur + 0.08);

    // 2) Tiny rapid pouring bubbles rising in pitch as the cup fills
    const bubCount = 16 + Math.floor(Math.random() * 10);
    for (let i = 0; i < bubCount; i++) {
      const u = i / bubCount;
      const t = now + 0.08 + u * (dur - 0.18) + (Math.random() - 0.5) * 0.04;
      const f0 = (560 + u * 860) * (0.85 + Math.random() * 0.30);
      const bDur = 0.014 + Math.random() * 0.012;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.32, t + bDur);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0003, t);
      bg.gain.linearRampToValueAtTime(vol * (0.14 + Math.random() * 0.16), t + 0.003);
      bg.gain.exponentialRampToValueAtTime(0.0003, t + bDur + 0.006);
      osc.connect(bg);
      this._connectStereo(bg, pan + (Math.random() - 0.5) * 0.12, true);
      osc.start(t);
      osc.stop(t + bDur + 0.012);
    }
  },

  // Real wooden riverboat hull creak: stick-slip pulse train slowing down through cedar plank formants + soft oar dip
  _playWoodCreak(vol = 0.24) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const sr = ctx.sampleRate;
    const pan = (Math.random() - 0.5) * 0.8;
    const dur = 0.42 + Math.random() * 0.34;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);

    // Stick-slip cedar wood creak pulses (starts faster ~34 Hz, slows organically to ~14 Hz as plank settles)
    let t = 0.01;
    const startRate = 28 + Math.random() * 14;
    const endRate = 11 + Math.random() * 6;
    while (t < dur - 0.02) {
      const u = t / dur;
      const env = Math.sin(u * Math.PI) * (0.65 + Math.random() * 0.35);
      const pos = Math.floor(t * sr);
      const pw = Math.floor(sr * 0.0045);
      for (let j = 0; j < pw && pos + j < len; j++) {
        const pu = j / pw;
        d[pos + j] += Math.sin(pu * Math.PI) * (1 - 0.55 * pu) * env;
      }
      const curRate = startRate * (1 - u) + endRate * u;
      t += (1 / curRate) * (0.88 + Math.random() * 0.24);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 215 + Math.random() * 55;
    f1.Q.value = 4.2;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 580 + Math.random() * 140;
    f2.Q.value = 3.8;

    const g1 = ctx.createGain();
    g1.gain.value = vol * 1.45;
    const g2 = ctx.createGain();
    g2.gain.value = vol * 0.65;

    src.connect(f1);
    src.connect(f2);
    f1.connect(g1);
    f2.connect(g2);
    this._connectStereo(g1, pan, true);
    this._connectStereo(g2, pan, true);
    src.start(now);
  },

  // Real fine dry desert sand cascading down ancient sandstone (crisp ASMR granular stream)
  _playSandCascade(vol = 0.24) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const sr = ctx.sampleRate;
    const pan = (Math.random() - 0.5) * 0.9;
    const dur = 1.5 + Math.random() * 0.9;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);

    // Dense micro-grain impacts shaped by a smooth pouring swell
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const swell = Math.sin(u * Math.PI);
      const grainMask = Math.random() < 0.28 + 0.35 * swell ? Math.pow(Math.random(), 1.6) : 0.08;
      const raw = (Math.random() * 2 - 1) * grainMask * swell;
      // 1-pole highpass differentiator -> silky crisp dry sand grains
      d[i] = (raw - 0.72 * prev) * 0.85;
      prev = raw;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.linearRampToValueAtTime(4800, now + dur * 0.5);
    bp.frequency.linearRampToValueAtTime(3100, now + dur);
    bp.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.value = vol * 0.65;
    src.connect(bp);
    bp.connect(g);
    this._connectStereo(g, pan, true);
    src.start(now);
  },

  // Real ASMR fountain pen / parchment page turn (zero music — cozy café & antique salon ambience!)
  _playPenAndPage(style = 'fountain', vol = 0.26) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.7;

    // 42% chance of a crisp book/sketchbook page turn; 58% chance of rhythmic pen/quill writing strokes
    if (Math.random() < 0.44) {
      const dur = style === 'parchment' ? 0.46 : 0.34;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const baseF = style === 'parchment' ? 1150 : 1550;
      bp.frequency.setValueAtTime(baseF, now);
      bp.frequency.exponentialRampToValueAtTime(baseF * 1.95, now + dur * 0.48);
      bp.frequency.exponentialRampToValueAtTime(baseF * 0.85, now + dur);
      bp.Q.value = 1.3;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, now);
      g.gain.linearRampToValueAtTime(vol * 0.58, now + dur * 0.28);
      g.gain.linearRampToValueAtTime(vol * 0.72, now + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0004, now + dur);

      src.connect(bp);
      bp.connect(g);
      this._connectStereo(g, pan, true);
      src.start(now, Math.random() * 2.0);
      src.stop(now + dur + 0.05);

      // Soft paper settle pat at the end of the turn
      this._spawnDryImpulse(now + dur * 0.86, 0.012, 480, 2600, vol * 0.28, pan + 0.12, true);
    } else {
      // 4-6 delicate organic handwriting strokes on paper
      const strokes = 4 + Math.floor(Math.random() * 3);
      let cursor = now;
      for (let i = 0; i < strokes; i++) {
        const sDur = 0.075 + Math.random() * 0.09;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime((style === 'parchment' ? 2100 : 2850) + Math.random() * 900, cursor);
        bp.Q.value = 2.1;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0003, cursor);
        g.gain.linearRampToValueAtTime(vol * (0.28 + Math.random() * 0.16), cursor + sDur * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0003, cursor + sDur);

        src.connect(bp);
        bp.connect(g);
        this._connectStereo(g, pan + (i - 2) * 0.03, true);
        src.start(cursor, Math.random() * 2.0);
        src.stop(cursor + sDur + 0.03);
        cursor += sDur + 0.045 + Math.random() * 0.07;
      }
    }
  },

  // Distant midnight Route 66 cruiser passing outside the diner window (stereo Doppler tire roll + muted low engine hum)
  _playHighwayPassBy(vol = 0.30) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.noiseBuffer || !this.brownBuffer) return;
    const now = ctx.currentTime;
    const dur = 4.2 + Math.random() * 1.4;
    const peakT = dur * 0.46;
    const dir = Math.random() < 0.5 ? 1 : -1;

    // Shared stereo Doppler panner sweeping smoothly across the diner window
    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.0004, now);
    outGain.gain.linearRampToValueAtTime(vol, now + peakT);
    outGain.gain.exponentialRampToValueAtTime(0.0004, now + dur);

    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.68 * dir, now);
      panner.pan.linearRampToValueAtTime(0.68 * dir, now + dur);
      outGain.connect(panner);
      panner.connect(this.busGain);
    } else {
      outGain.connect(this.busGain);
    }

    // 1) Muted tire-on-asphalt whisper with natural Doppler downward pitch glide (heard through diner glass)
    const tireSrc = ctx.createBufferSource();
    tireSrc.buffer = this.noiseBuffer;
    tireSrc.loop = true;
    const tireBp = ctx.createBiquadFilter();
    tireBp.type = 'bandpass';
    tireBp.frequency.setValueAtTime(640, now);
    tireBp.frequency.exponentialRampToValueAtTime(490, now + peakT);
    tireBp.frequency.exponentialRampToValueAtTime(310, now + dur);
    tireBp.Q.value = 1.1;
    const tireG = ctx.createGain();
    tireG.gain.value = 0.58;
    tireSrc.connect(tireBp);
    tireBp.connect(tireG);
    tireG.connect(outGain);
    tireSrc.start(now, Math.random() * 2.0);
    tireSrc.stop(now + dur + 0.1);

    // 2) Warm distant cruiser low-end body rumble (Doppler 125 Hz -> 72 Hz, zero harsh buzz)
    const engSrc = ctx.createBufferSource();
    engSrc.buffer = this.brownBuffer;
    engSrc.loop = true;
    const engLp = ctx.createBiquadFilter();
    engLp.type = 'lowpass';
    engLp.frequency.setValueAtTime(125, now);
    engLp.frequency.exponentialRampToValueAtTime(98, now + peakT);
    engLp.frequency.exponentialRampToValueAtTime(68, now + dur);
    const engG = ctx.createGain();
    engG.gain.value = 0.72;
    engSrc.connect(engLp);
    engLp.connect(engG);
    engG.connect(outGain);
    engSrc.start(now, Math.random() * 2.0);
    engSrc.stop(now + dur + 0.1);
  },

  _playChimeEvent(notes, vol, decay = 2.0, cluster = false, material = 'bronze') {
    const list = notes || [980, 1180];
    const count = cluster ? 2 : 1;
    const now = this.soundEngine.ctx?.currentTime;
    if (now === undefined) return;
    const basePan = (Math.random() - 0.5) * 0.9;
    for (let i = 0; i < count; i++) {
      // Natural ±4% physical bell pitch variation so breeze chimes never sound like a musical melody
      const f = list[Math.floor(Math.random() * list.length)] * (0.96 + Math.random() * 0.08);
      this._playWhisperChime(f, vol * (1 - i * 0.25), decay, now + i * (0.18 + Math.random() * 0.14), basePan + i * 0.1, material);
    }
  },

  _playWhisperChime(freq, vol, decay = 2.4, startTime = null, pan = null, material = 'bronze') {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = startTime ?? ctx.currentTime;
    const p = pan ?? (Math.random() - 0.5) * 1.1;

    // Tiny soft glass/metal clapper tap at attack
    this._spawnDryImpulse(now, 0.0025, material === 'glass' ? 4200 : 2200, 11000, vol * 0.28, p, true);

    const partials =
      material === 'glass'
        ? [
            { r: 1.0, a: 0.78, d: decay },
            { r: 2.38, a: 0.24, d: decay * 0.55 },
            { r: 4.15, a: 0.09, d: decay * 0.28 },
          ]
        : [
            { r: 1.0, a: 0.78, d: decay },
            { r: 2.756, a: 0.24, d: decay * 0.58 },
            { r: 5.404, a: 0.08, d: decay * 0.26 },
          ];

    partials.forEach(({ r, a, d }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * r;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, now);
      g.gain.linearRampToValueAtTime(vol * a, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0003, now + d);
      osc.connect(g);
      this._connectStereo(g, p, true);
      osc.start(now);
      osc.stop(now + d + 0.06);
    });
  },

  // Occasional dry wood log crack / resin split (supplements the continuous 4-layer fire buffer)
  // Uses broadband highpass impulse + damped wood body thud (ZERO tonal bandpass ring!)
  _playWoodLogPop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.9;

    // 1) Sharp dry fiber snap (2-3.8 ms broadband highpass)
    this._spawnDryImpulse(now, 0.0026 + Math.random() * 0.0018, 2200 + Math.random() * 2000, 11500, vol * 0.85, pan);

    // 2) Short dull wooden body thud underneath (360-680 Hz, 12 ms decay)
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const fWood = 360 + Math.random() * 320;
    osc.frequency.setValueAtTime(fWood, now);
    osc.frequency.exponentialRampToValueAtTime(fWood * 0.72, now + 0.012);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol * 0.26, now + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 0.016);
    osc.connect(g);
    this._connectStereo(g, pan);
    osc.start(now);
    osc.stop(now + 0.022);

    // 3) 45% chance of a tiny secondary splinter snap 18-55 ms later
    if (Math.random() < 0.45) {
      this._spawnDryImpulse(now + 0.018 + Math.random() * 0.036, 0.0018, 2800, 12000, vol * 0.45, pan + 0.08);
    }
  },

  // Real physical Minnaert water drop: tiny 2ms splash tap + fast 22ms damped bubble resonance (zero cartoon slow bloop!)
  _playWaterDrop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;

    // 1) Microscopic water-surface impact splash (2.5 ms)
    this._spawnDryImpulse(now, 0.0025, 2400, 9000, vol * 0.34, pan, true);

    // 2) Fast true Minnaert air-cavity bubble plink (18-28 ms)
    const fStart = 920 + Math.random() * 880;
    const dur = 0.020 + Math.random() * 0.014;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, now + 0.002);
    osc.frequency.exponentialRampToValueAtTime(fStart * 1.34, now + 0.002 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now + 0.002);
    g.gain.linearRampToValueAtTime(vol * 0.72, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 0.002 + dur + 0.012);
    osc.connect(g);
    this._connectStereo(g, pan, true);
    osc.start(now + 0.002);
    osc.stop(now + 0.002 + dur + 0.02);
  },

  // Real evening cricket: wing-stridulation 48Hz pulse-train AM on 4.1-4.5 kHz carrier + subtle 2nd harmonic!
  _playNightCricket(vol, centerFreq = 4250) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.25;
    const baseF = centerFreq + (Math.random() - 0.5) * 280;
    const chirps = 3 + Math.floor(Math.random() * 2);
    const stridRate = 45 + Math.random() * 8; // Real Gryllus wing-tooth rub rate (~48 Hz)!

    for (let i = 0; i < chirps; i++) {
      const t = now + i * 0.095;
      const chirpDur = 0.068;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseF;
      const h2 = ctx.createOscillator();
      h2.type = 'sine';
      h2.frequency.value = baseF * 2.0;
      const h2g = ctx.createGain();
      h2g.gain.value = 0.14;

      // Rapid 48Hz stridulation amplitude pulses inside each chirp!
      const amOsc = ctx.createOscillator();
      amOsc.type = 'sine';
      amOsc.frequency.value = stridRate;
      const amDepth = ctx.createGain();
      amDepth.gain.value = 0.48;
      const amAmp = ctx.createGain();
      amAmp.gain.value = 0.52;
      amOsc.connect(amDepth);
      amDepth.connect(amAmp.gain);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0004, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.008);
      env.gain.setValueAtTime(vol * 0.9, t + chirpDur - 0.015);
      env.gain.exponentialRampToValueAtTime(0.0004, t + chirpDur);

      osc.connect(amAmp);
      h2.connect(h2g);
      h2g.connect(amAmp);
      amAmp.connect(env);
      this._connectStereo(env, pan, true);

      osc.start(t);
      h2.start(t);
      amOsc.start(t);
      osc.stop(t + chirpDur + 0.01);
      h2.stop(t + chirpDur + 0.01);
      amOsc.stop(t + chirpDur + 0.01);
    }
  },

  // Real pond frog: 34 Hz vocal-sac pulse-click train through dual resonant vocal-sac formants (480Hz + 1120Hz)
  _playFrogCroak(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const sr = ctx.sampleRate;
    const croaks = Math.random() < 0.7 ? 2 : 1;

    for (let c = 0; c < croaks; c++) {
      const t0 = now + c * 0.27;
      const dur = 0.16 + Math.random() * 0.04;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);

      // Pulse train of vocal-cord flaps at ~32-40 Hz (slight rise)
      const pulseHz = 31 + Math.random() * 8;
      let t = 0.008;
      while (t < dur - 0.012) {
        const u = t / dur;
        const env = Math.sin(u * Math.PI);
        const pos = Math.floor(t * sr);
        const pw = Math.floor(sr * 0.006);
        for (let j = 0; j < pw && pos + j < len; j++) {
          const pu = j / pw;
          d[pos + j] += Math.sin(pu * Math.PI) * (1 - 0.4 * pu) * env;
        }
        t += 1 / (pulseHz * (0.92 + 0.24 * u));
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Dual resonant frog vocal-sac formants
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(440 + Math.random() * 60, t0);
      f1.frequency.exponentialRampToValueAtTime(580 + Math.random() * 70, t0 + dur);
      f1.Q.value = 5.2;

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 1120 + Math.random() * 140;
      f2.Q.value = 4.5;

      const g1 = ctx.createGain();
      g1.gain.value = vol * 2.2;
      const g2 = ctx.createGain();
      g2.gain.value = vol * 0.85;

      src.connect(f1);
      src.connect(f2);
      f1.connect(g1);
      f2.connect(g2);
      this._connectStereo(g1, pan, true);
      this._connectStereo(g2, pan, true);
      src.start(t0);
    }
  },

  // Real night owl: hollow fundamental + subtle breathy air turbulence + natural attack scoop & soft vocal tremor
  _playOwlHoot(baseFreq = 360, vol = 0.14) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.0;

    // Classic gentle "hoo... hoo-hooo"
    const pattern = [
      { dt: 0, dur: 0.30, f: baseFreq },
      { dt: 0.46, dur: 0.58, f: baseFreq * 0.91 },
    ];
    pattern.forEach(({ dt, dur, f }) => {
      const t = now + dt;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      // Natural breathy scoop up into note, then gentle downward sigh
      osc.frequency.setValueAtTime(f * 0.94, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.02, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(f * 0.95, t + dur);

      // Gentle 5.5 Hz organic vocal tremor
      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 5.5;
      const vibG = ctx.createGain();
      vibG.gain.value = 3.5;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0003, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.065);
      g.gain.setValueAtTime(vol * 0.85, t + dur * 0.62);
      g.gain.exponentialRampToValueAtTime(0.0003, t + dur);

      osc.connect(g);
      this._connectStereo(g, pan, true);

      // Breathy air turbulence through owl's syrinx (makes it sound genuinely alive, not a flute synth!)
      if (this.noiseBuffer) {
        const air = ctx.createBufferSource();
        air.buffer = this.noiseBuffer;
        air.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = f * 1.6;
        bp.Q.value = 3.2;
        const ag = ctx.createGain();
        ag.gain.setValueAtTime(0.0002, t);
        ag.gain.linearRampToValueAtTime(vol * 0.34, t + 0.06);
        ag.gain.exponentialRampToValueAtTime(0.0002, t + dur);
        air.connect(bp);
        bp.connect(ag);
        this._connectStereo(ag, pan, true);
        air.start(t);
        air.stop(t + dur + 0.04);
      }

      osc.start(t);
      vib.start(t);
      osc.stop(t + dur + 0.05);
      vib.stop(t + dur + 0.05);
    });
  },

  // Real Kyoto bamboo shishi-odoshi: dry wood-on-stone contact transient + 3 hollow cylindrical bamboo tube modes + bounce
  _playBambooClack(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.85;

    [
      { dt: 0, gm: 1.0, scaleF: 1.0 },
      { dt: 0.135, gm: 0.34, scaleF: 1.05 },
    ].forEach(({ dt, gm, scaleF }) => {
      const t = now + dt;
      const gHit = vol * gm;

      // 1) Crisp bamboo-on-wet-stone contact click (2.8 ms)
      this._spawnDryImpulse(t, 0.0032, 950, 5600, gHit * 0.62, pan, true);

      // 2) Three hollow cylindrical bamboo tube resonant modes
      [
        { f: 485 * scaleF, amp: 0.78, dec: 0.135 },
        { f: 1120 * scaleF, amp: 0.42, dec: 0.085 },
        { f: 1860 * scaleF, amp: 0.16, dec: 0.045 },
      ].forEach(({ f, amp, dec }) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * 1.03, t);
        osc.frequency.exponentialRampToValueAtTime(f, t + 0.015);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(gHit * amp, t + 0.0022);
        g.gain.exponentialRampToValueAtTime(0.0003, t + dec);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + dec + 0.02);
      });
    });
  },

  // Real distant rolling thunder: multi-echo canyon/cloud rumble surges with organic amplitude roughness
  _playDistantThunder(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.brownBuffer) return;
    const now = ctx.currentTime;
    const basePan = (Math.random() - 0.5) * 0.7;

    // 3 overlapping rolling echoes at staggered times, panning slightly across the horizon
    const rolls = [
      { dt: 0.0, peakT: 0.32, dur: 2.6, f0: 145, f1: 58, gain: 0.85, pan: basePan },
      { dt: 0.78, peakT: 0.45, dur: 3.1, f0: 112, f1: 46, gain: 1.0, pan: basePan * 0.4 },
      { dt: 1.75, peakT: 0.65, dur: 3.4, f0: 84, f1: 38, gain: 0.62, pan: -basePan * 0.6 },
    ];
    rolls.forEach(({ dt, peakT, dur, f0, f1, gain: gm, pan }) => {
      const t = now + dt;
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(f0, t);
      lp.frequency.exponentialRampToValueAtTime(f1, t + dur);

      // Rough cloud-scatter flutter (~4.5 Hz)
      const rough = ctx.createOscillator();
      rough.type = 'sine';
      rough.frequency.value = 3.8 + Math.random() * 2.4;
      const rg = ctx.createGain();
      rg.gain.value = 0.24;
      const ramp = ctx.createGain();
      ramp.gain.value = 0.76;
      rough.connect(rg);
      rg.connect(ramp.gain);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol * gm, t + peakT);
      g.gain.exponentialRampToValueAtTime(0.0004, t + dur);

      src.connect(lp);
      lp.connect(ramp);
      ramp.connect(g);
      this._connectStereo(g, pan);
      src.start(t, Math.random() * 2.0);
      rough.start(t);
      src.stop(t + dur + 0.1);
      rough.stop(t + dur + 0.1);
    });
  },

  // Real syrinx birdsong: smooth S-curve glides + subtle rapid FM vibrato + soft 2nd harmonic (never a bare sine beep!)
  _playBirdCall(style = 'valley', vol = 0.11) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;

    const playSyllable = (t, dur, fStart, fMid, fEnd, vibHz, vibDepth, amp) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(fMid, t + dur * 0.42);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

      // Soft 2nd syrinx harmonic for natural brightness
      const h2 = ctx.createOscillator();
      h2.type = 'sine';
      h2.frequency.setValueAtTime(fStart * 2, t);
      h2.frequency.exponentialRampToValueAtTime(fMid * 2, t + dur * 0.42);
      h2.frequency.exponentialRampToValueAtTime(fEnd * 2, t + dur);
      const h2g = ctx.createGain();
      h2g.gain.value = 0.11;

      if (vibHz > 0) {
        const vib = ctx.createOscillator();
        vib.type = 'sine';
        vib.frequency.value = vibHz;
        const vg = ctx.createGain();
        vg.gain.value = vibDepth;
        vib.connect(vg);
        vg.connect(osc.frequency);
        vib.start(t);
        vib.stop(t + dur + 0.04);
      }

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0003, t);
      g.gain.linearRampToValueAtTime(amp, t + Math.min(0.04, dur * 0.25));
      g.gain.setValueAtTime(amp * 0.85, t + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0003, t + dur);

      osc.connect(g);
      h2.connect(h2g);
      h2g.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      h2.start(t);
      osc.stop(t + dur + 0.04);
      h2.stop(t + dur + 0.04);
    };

    if (style === 'warbler') {
      // Authentic Japanese Uguisu ("Hooo... hokekyo!") with delicate syrinx vibrato
      playSyllable(now, 0.36, 1520, 1580, 1540, 12, 18, vol * 0.82);
      playSyllable(now + 0.44, 0.12, 2320, 2060, 1860, 26, 35, vol);
      playSyllable(now + 0.59, 0.19, 2520, 2240, 1920, 30, 48, vol * 0.92);
    } else if (style === 'island') {
      // 5 distinct tropical island & coastal bird species (never repeats the same bird twice in a row!)
      const speciesCount = 5;
      let pick = Math.floor(Math.random() * speciesCount);
      if (pick === this._lastIslandBird) pick = (pick + 1 + Math.floor(Math.random() * (speciesCount - 1))) % speciesCount;
      this._lastIslandBird = pick;
      const pitchJitter = 0.94 + Math.random() * 0.12;

      if (pick === 0) {
        // 1) Distant Coastal Tern / Gentle Gull glide across the lagoon
        const f = 1320 * pitchJitter;
        playSyllable(now, 0.44, f * 0.92, f * 1.24, f * 0.78, 8, 16, vol * 0.78);
        if (Math.random() < 0.55) {
          playSyllable(now + 0.56, 0.34, f * 0.88, f * 1.12, f * 0.74, 7, 14, vol * 0.62);
        }
      } else if (pick === 1) {
        // 2) Tropical Sunbird sparkling 3-note ascending trill
        const f = 2120 * pitchJitter;
        playSyllable(now, 0.13, f * 0.88, f * 1.14, f * 1.04, 28, 42, vol * 0.85);
        playSyllable(now + 0.17, 0.14, f * 1.0, f * 1.26, f * 1.15, 32, 48, vol * 0.92);
        playSyllable(now + 0.36, 0.17, f * 0.96, f * 1.18, f * 0.92, 26, 36, vol * 0.78);
      } else if (pick === 2) {
        // 3) Warm Island Spotted Dove soft soothing "coo-cooo-coo"
        const f = 540 * pitchJitter;
        playSyllable(now, 0.24, f * 0.94, f * 1.06, f * 0.96, 6, 8, vol * 0.74);
        playSyllable(now + 0.30, 0.42, f * 1.02, f * 1.14, f * 0.92, 5, 10, vol * 0.82);
        playSyllable(now + 0.78, 0.28, f * 0.96, f * 1.02, f * 0.88, 5, 7, vol * 0.65);
      } else if (pick === 3) {
        // 4) Melodic Paradise Myna / Island Whistler playful two-phrase whistle
        const f = 1480 * pitchJitter;
        playSyllable(now, 0.22, f * 0.86, f * 1.28, f * 1.22, 10, 14, vol * 0.88);
        playSyllable(now + 0.32, 0.26, f * 1.18, f * 0.92, f * 0.84, 12, 16, vol * 0.82);
      } else {
        // 5) Tiny Tropical White-eye / Finch lively 4-chirp staccato chatter
        const f = 2680 * pitchJitter;
        const notes = [0.95, 1.12, 1.02, 1.20];
        notes.forEach((mult, idx) => {
          playSyllable(now + idx * 0.11, 0.085, f * mult * 0.92, f * mult * 1.08, f * mult * 0.96, 34, 46, vol * (0.72 + (idx % 2) * 0.14));
        });
      }
    } else if (style === 'tropical') {
      // Two bright rising garden songbird trills
      playSyllable(now, 0.15, 1820, 2380, 2220, 28, 42, vol * 0.9);
      playSyllable(now + 0.21, 0.17, 2080, 2760, 2580, 32, 52, vol);
    } else {
      // Jiangnan misty valley thrush call
      const f0 = 1580 + Math.random() * 240;
      playSyllable(now, 0.38, f0, f0 * 1.28, f0 * 0.92, 18, 28, vol);
      if (Math.random() < 0.65) {
        playSyllable(now + 0.46, 0.22, f0 * 1.15, f0 * 1.38, f0 * 1.06, 24, 34, vol * 0.8);
      }
    }
  },

  // Realistic calm scuba diver breathing cycle (~5.4s):
  //   1) Soft muffled regulator inhale draw (0.0–1.25s)
  //   2) Brief tranquil pause (1.25–1.75s)
  //   3) Rolling buoyant cluster of Minnaert underwater exhaust bubbles + low water rumble (1.75–3.45s)
  //   4) Peaceful underwater stillness before the next breath
  _playScubaBreath(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime + 0.04;

    // 1) Gentle muffled regulator inhale (submerged low-mid air draw, never windy/harsh)
    if (this.brownBuffer) {
      const inh = ctx.createBufferSource();
      inh.buffer = this.brownBuffer;
      inh.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340, now);
      bp.frequency.linearRampToValueAtTime(480, now + 0.65);
      bp.frequency.linearRampToValueAtTime(320, now + 1.25);
      bp.Q.value = 1.8;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 820;
      const ig = ctx.createGain();
      ig.gain.setValueAtTime(0.0002, now);
      ig.gain.linearRampToValueAtTime(vol * 0.20, now + 0.38);
      ig.gain.setValueAtTime(vol * 0.18, now + 0.88);
      ig.gain.exponentialRampToValueAtTime(0.0002, now + 1.28);

      inh.connect(bp);
      bp.connect(lp);
      lp.connect(ig);
      this._connectStereo(ig, 0, false);
      inh.start(now, Math.random() * 1.5);
      inh.stop(now + 1.32);
    }

    // 2) Authentic underwater scuba exhale bubble plume (starts after brief calm hold at +1.72s)
    const exStart = now + 1.72;
    const exDur = 1.62;

    // Low muffled underwater turbulence cushion beneath the rising bubble stream
    if (this.brownBuffer) {
      const rum = ctx.createBufferSource();
      rum.buffer = this.brownBuffer;
      rum.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, exStart);
      lp.frequency.linearRampToValueAtTime(380, exStart + 0.45);
      lp.frequency.linearRampToValueAtTime(210, exStart + exDur);
      lp.Q.value = 0.9;
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.0002, exStart);
      rg.gain.linearRampToValueAtTime(vol * 0.34, exStart + 0.24);
      rg.gain.setValueAtTime(vol * 0.28, exStart + exDur * 0.62);
      rg.gain.exponentialRampToValueAtTime(0.0002, exStart + exDur + 0.14);

      rum.connect(lp);
      lp.connect(rg);
      this._connectStereo(rg, (Math.random() - 0.5) * 0.16, true);
      rum.start(exStart, Math.random() * 1.8);
      rum.stop(exStart + exDur + 0.18);
    }

    // 18–22 physically-modeled Minnaert rising scuba air bubbles (larger deep bubbles first -> smaller trailing bubbles)
    const bubbleCount = 18 + Math.floor(Math.random() * 5);
    for (let i = 0; i < bubbleCount; i++) {
      const frac = i / Math.max(1, bubbleCount - 1);
      // Organic timing: denser in the first 60% of exhale, gently trailing off
      const offset = Math.pow(frac, 1.12) * exDur + (Math.random() - 0.5) * 0.065;
      const t = Math.max(exStart, exStart + offset);
      // Larger deeper bubbles (~165-340 Hz) early, lighter medium bubbles (~320-660 Hz) as plume rises
      const f0 = (165 + frac * 240) + Math.random() * (145 + frac * 120);
      const bDur = 0.055 + (1 - frac * 0.45) * 0.058 + Math.random() * 0.025;
      const envScale = Math.sin(Math.min(1, frac / 0.18) * (Math.PI / 2)) * (1 - frac * 0.48);
      const amp = vol * (0.14 + Math.random() * 0.12) * Math.max(0.28, envScale);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * (1.38 + Math.random() * 0.22), t + bDur);

      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0002, t);
      bg.gain.linearRampToValueAtTime(amp, t + 0.007);
      bg.gain.exponentialRampToValueAtTime(0.0002, t + bDur);

      const side = i % 2 === 0 ? -1 : 1;
      const pan = side * (0.16 + Math.random() * 0.28);
      osc.connect(bg);
      this._connectStereo(bg, pan, true);
      osc.start(t);
      osc.stop(t + bDur + 0.02);
    }
  },

  // Wind-free Coral Reef Micro-Bubbles: delicate crisp miniature Minnaert underwater bubble pops
  // sparkling gently across the stereo coral reef (ZERO continuous wind/noise hiss!)
  _playReefMicroBubbles(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const count = 3 + Math.floor(Math.random() * 4);

    for (let i = 0; i < count; i++) {
      const t = now + i * (0.14 + Math.random() * 0.18) + Math.random() * 0.12;
      // High-clarity miniature rising bubble resonance (Minnaert chirp)
      const f0 = 780 + Math.random() * 1280;
      const dur = 0.024 + Math.random() * 0.028;
      const amp = vol * (0.20 + Math.random() * 0.18);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * (1.34 + Math.random() * 0.22), t + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0002, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0002, t + dur);

      const pan = (Math.random() - 0.5) * 1.15;
      osc.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      osc.stop(t + dur + 0.015);
    }
  },

  // Light Underwater Fish Swimming: gentle submerged water-displacement swishes & tail-fin flicks
  // panning smoothly across stereo as small tropical fish glide past the reef
  _playFishSwim(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.brownBuffer) return;
    const now = ctx.currentTime + 0.02;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const startPan = -dir * (0.45 + Math.random() * 0.20);
    const endPan = dir * (0.35 + Math.random() * 0.25);

    // 2 to 3 gentle rhythmic tail-fin water swishes gliding past
    const strokes = 2 + (Math.random() < 0.5 ? 1 : 0);
    for (let i = 0; i < strokes; i++) {
      const t = now + i * (0.24 + Math.random() * 0.08);
      const dur = 0.24 + Math.random() * 0.10;
      const frac = i / Math.max(1, strokes - 1);
      const panVal = startPan + (endPan - startPan) * frac;

      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;

      // Submerged silky bandpass + strict underwater lowpass cap (zero airy wind hiss!)
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const baseF = 185 + Math.random() * 75;
      bp.frequency.setValueAtTime(baseF, t);
      bp.frequency.exponentialRampToValueAtTime(baseF * 1.95, t + dur * 0.42);
      bp.frequency.exponentialRampToValueAtTime(baseF * 0.88, t + dur);
      bp.Q.value = 1.5;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 640;

      const g = ctx.createGain();
      const peak = vol * (0.48 - i * 0.08);
      g.gain.setValueAtTime(0.0002, t);
      g.gain.linearRampToValueAtTime(peak, t + dur * 0.34);
      g.gain.exponentialRampToValueAtTime(0.0002, t + dur);

      src.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      this._connectStereo(g, panVal, true);
      src.start(t, Math.random() * 2.0);
      src.stop(t + dur + 0.03);
    }

    // 1–2 delicate tiny wake bubbles stirred behind the fish's tail fin
    const wakeCount = 1 + (Math.random() < 0.55 ? 1 : 0);
    for (let k = 0; k < wakeCount; k++) {
      const bt = now + 0.18 + k * 0.16 + Math.random() * 0.08;
      const f0 = 460 + Math.random() * 340;
      const bDur = 0.035 + Math.random() * 0.022;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, bt);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.42, bt + bDur);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0002, bt);
      bg.gain.linearRampToValueAtTime(vol * 0.11, bt + 0.005);
      bg.gain.exponentialRampToValueAtTime(0.0002, bt + bDur);
      osc.connect(bg);
      this._connectStereo(bg, endPan * 0.7, true);
      osc.start(bt);
      osc.stop(bt + bDur + 0.015);
    }
  },

  // Gentle synthesized distant penguin call fallback (used in offline XHS builds where fetch() is disabled)
  _playPenguinCall(vol = 0.16) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime + 0.02;
    const pan = (Math.random() - 0.5) * 0.9;
    const syllables = 2 + (Math.random() < 0.55 ? 1 : 0);
    const baseF = 330 + Math.random() * 90;

    for (let i = 0; i < syllables; i++) {
      const t = now + i * (0.24 + Math.random() * 0.07);
      const dur = 0.14 + Math.random() * 0.07;

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseF * (0.94 + i * 0.05), t);
      osc.frequency.linearRampToValueAtTime(baseF * (1.12 + i * 0.04), t + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.86, t + dur);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150 + Math.random() * 280;
      bp.Q.value = 2.6;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2800;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0002, t);
      g.gain.linearRampToValueAtTime(vol * (0.85 - i * 0.12), t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0002, t + dur);

      osc.connect(bp);
      bp.connect(lp);
      lp.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }
  },
};
