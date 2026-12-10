// The soundtrack of the ride, synthesised entirely with Web Audio: no files, no worklets, no module
// workers, so it runs from file://. A classic inline worker renders the samples while the ride loads;
// the AudioContext waits for a first gesture.
import BankWorker from './bank-worker.js?worker&inline';
import { buildBank, IMPULSE_RATE } from './bank.js';
import { createEngine } from './engine.js';

const GESTURE_MS = 120;

function requestBank() {
  return new Promise((resolve) => {
    let worker = null;
    let settled = false;
    const settle = (bank) => {
      settled = true;
      worker?.terminate();
      resolve(bank);
    };
    // If workers are blocked, render in small slices here instead.
    const fallback = () => {
      if (settled) return;
      settled = true;
      worker?.terminate();
      buildBank().then(resolve);
    };
    try {
      worker = new BankWorker();
      worker.onmessage = (event) => settle(event.data);
      worker.onerror = (event) => { event.preventDefault(); fallback(); };
      worker.postMessage('render');
    } catch {
      fallback();
    }
  });
}

export async function create(ctx) {
  const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;

  let bank = null;
  let audio = null;
  let engine = null;
  let wiring = false;
  let muted = false;
  let paused = false;
  let unlockedAt = -Infinity;
  let unavailable = !AudioContextClass;
  let reported = false;
  let sleepTimer = 0;

  const level = () => (muted || paused || document.hidden ? 0 : 1);

  function fail(error) {
    unavailable = true;
    console.warn('[audio] sound is not available:', error.message);
  }

  /**
   * The desk is wired once there are both a context (after a gesture) and a bank. It takes a few short
   * tasks rather than one long one, so the key press that unlocks the sound does not stall the picture.
   */
  function wire() {
    if (wiring || !audio || !bank || unavailable) return;
    wiring = true;
    setTimeout(() => {
      try {
        engine = createEngine(audio, { bank, world: ctx.world, consist: ctx.consist, deferImpulses: true });
        engine.setLevel(level(), 0.4);
        engine.graph.impulseJobs.forEach((job, i) => setTimeout(job, 90 * (i + 1)));
      } catch (error) {
        fail(error);
      }
    }, 30);
  }

  // Not awaited: the picture never waits for the sound.
  if (!unavailable) requestBank().then((result) => { bank = result; wire(); }).catch(fail);

  /** Called on every key press and click; only the first does the real work. */
  function start() {
    if (unavailable) return;
    if (!audio) {
      try {
        audio = new AudioContextClass({ latencyHint: 'interactive', sampleRate: IMPULSE_RATE });
      } catch {
        try {
          audio = new AudioContextClass();
        } catch (error) {
          fail(error);
          return;
        }
      }
      unlockedAt = performance.now();
      wire();
    }
    if (audio.state !== 'running' && !document.hidden && !paused) audio.resume().catch(() => {});
  }

  function syncAudioPower() {
    if (!audio) return;
    clearTimeout(sleepTimer);
    if (document.hidden || paused) {
      engine?.setLevel(0, 0.05);
      sleepTimer = setTimeout(() => {
        if (document.hidden || paused) audio.suspend().catch(() => {});
      }, 280);
    } else {
      audio.resume().catch(() => {});
      engine?.jump();
      engine?.setLevel(level(), 0.22);
    }
  }

  // A hidden tab or pause freezes the picture, so the sound fades out and rests with it.
  document.addEventListener('visibilitychange', syncAudioPower);

  // ---- Lightweight Procedural Expedition SFX (Horn, Winch, Thunder, Chimes) ----
  function canPlaySfx() {
    return audio && !muted && !paused && !document.hidden && audio.state === 'running';
  }

  function playHorn() {
    if (!canPlaySfx()) return;
    const now = audio.currentTime;
    const master = audio.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.18, now + 0.025);
    master.gain.setValueAtTime(0.18, now + 0.24);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    const bp = audio.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(880, now);
    bp.Q.setValueAtTime(1.4, now);
    bp.connect(master);
    master.connect(audio.destination);

    // Classic dual-tone Jeep horn (G4 392 Hz + B4 494 Hz)
    for (const freq of [392, 494]) {
      const osc = audio.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.connect(bp);
      osc.start(now);
      osc.stop(now + 0.36);
    }
  }

  function playWinch(attach = true) {
    if (!canPlaySfx()) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(attach ? 420 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(attach ? 760 : 140, now + 0.09);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    g.connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playThunder() {
    if (!canPlaySfx()) return;
    const now = audio.currentTime;
    const dur = 2.6;
    const len = Math.floor(audio.sampleRate * dur);
    const buf = audio.createBuffer(1, len, audio.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      const env = Math.sin(Math.min(1, t / 0.12) * Math.PI * 0.5) * Math.pow(1 - t, 1.55) * (0.7 + 0.3 * Math.sin(t * 26));
      ch[i] = last * env * 5.2;
    }
    const src = audio.createBufferSource();
    src.buffer = buf;
    const lp = audio.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(145, now);
    const g = audio.createGain();
    g.gain.setValueAtTime(0.32, now);
    src.connect(lp);
    lp.connect(g);
    g.connect(audio.destination);
    src.start(now);
  }

  function playChime(kind = 'gate') {
    if (!canPlaySfx()) return;
    const now = audio.currentTime;
    const notes = kind === 'win' ? [523.25, 659.25, 783.99, 1046.5] : kind === 'contract' ? [440, 554.37, 659.25] : [587.33, 880];
    notes.forEach((freq, idx) => {
      const t0 = now + idx * 0.075;
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
      osc.connect(g);
      g.connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + 0.36);
    });
  }

  function playTurbo() {
    if (!canPlaySfx()) return;
    const now = audio.currentTime;
    // Rising twin-turbo turbine spool whistle + deep exhaust surge
    const whistle = audio.createOscillator();
    const wGain = audio.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(640, now);
    whistle.frequency.exponentialRampToValueAtTime(2480, now + 0.65);
    whistle.frequency.exponentialRampToValueAtTime(1620, now + 1.45);
    wGain.gain.setValueAtTime(0.0001, now);
    wGain.gain.exponentialRampToValueAtTime(0.095, now + 0.14);
    wGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    whistle.connect(wGain);
    wGain.connect(audio.destination);
    whistle.start(now);
    whistle.stop(now + 1.6);

    const growl = audio.createOscillator();
    const gGain = audio.createGain();
    const lp = audio.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(280, now);
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(62, now);
    growl.frequency.exponentialRampToValueAtTime(132, now + 0.75);
    gGain.gain.setValueAtTime(0.0001, now);
    gGain.gain.exponentialRampToValueAtTime(0.16, now + 0.08);
    gGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
    growl.connect(lp);
    lp.connect(gGain);
    gGain.connect(audio.destination);
    growl.start(now);
    growl.stop(now + 1.3);
  }

  return {
    start,
    playHorn,
    playWinch,
    playThunder,
    playChime,
    playTurbo,
    setPaused(on) {
      paused = !!on;
      syncAudioPower();
    },
    update(frame) {
      if (!engine || audio.state !== 'running') return;
      try {
        engine.update(frame);
      } catch (error) {
        // The picture must carry on whatever happens to the sound.
        if (!reported) console.error('[audio]', error);
        reported = true;
      }
    },
    onJump() { engine?.jump(); },
    onCut(id) { engine?.cut(id); },
    toggleMute() {
      // If M was the very first key, the player is asking for sound, not for silence.
      if (!muted && performance.now() - unlockedAt < GESTURE_MS) {
        unlockedAt = -Infinity;
        return false;
      }
      muted = !muted;
      engine?.setLevel(level(), muted ? 0.035 : 0.12);
      return muted;
    },
    /** For capture and test tools. */
    debug: () => ({ audio, engine, bank, muted, unavailable }),
  };
}
