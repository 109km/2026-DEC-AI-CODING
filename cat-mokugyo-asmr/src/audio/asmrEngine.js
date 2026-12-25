import {
  createGentleLeafShakeBuffer,
  createRealisticCatPurrBuffer,
  createRealisticFireBuffer,
  createRealisticOceanSurfBuffer,
  createRealisticRainBuffer,
  createRealisticRustleBuffer,
  createRealisticSimmerBuffer,
  createRealisticVinylBuffer,
  createRealisticWaterBuffer,
} from './realisticFoley.js';

// Pure Web Audio Studio-Grade Physically-Modeled Scene Foley & ASMR Engine (0 KB audio assets, Xiaohongshu-safe!)
// Architecture:
//   - Main Lullaby (Sleep Mode): Equipped Wooden Fish + Long-Sustain Alms Bowl at a slow sleepy pace (32 -> 22 BPM).
//   - 13 Unmistakable Per-Scene Soundscapes: 100% pure non-musical environmental foley (ZERO competing background
//     music, keyboards, or melodies!) so the Wooden Fish & Alms Bowl are always the sole musical voices.

import { SCENE_ASMR_PROFILES, getSceneAsmrProfile } from '../data/sceneAsmrProfiles.js';
export { SCENE_ASMR_PROFILES, getSceneAsmrProfile };
import { asmrFoleyMethods } from './foleyEvents.js';

export class AsmrSleepEngine {
  constructor(soundEngine, { onFishPulse, onBowlPulse, onDeepSleep } = {}) {
    this.soundEngine = soundEngine;
    this.onFishPulse = onFishPulse;
    this.onBowlPulse = onBowlPulse;
    this.onDeepSleep = onDeepSleep;
    if (this.soundEngine) {
      this.soundEngine.onSampleDecoded = (key) => {
        if ((key === 'foley:fire_hearth' || key === 'foley:indoor_fireplace') && this.ambientActive) {
          this._syncSceneLayers({ rebuildFire: true });
        } else if (key === 'foley:grandfather_clock' && this.ambientActive) {
          this._syncSceneLayers({ rebuildClock: true });
          this._rebuildClockLoops();
        } else if (key === 'foley:palace_window_rain' && this.ambientActive) {
          this._syncSceneLayers({ rebuildWindowRain: true });
        } else if (key === 'foley:highway_cars' && this.ambientActive) {
          this._syncSceneLayers({ rebuildHighway: true });
        } else if (key === 'foley:camp_kettle' && this.ambientActive) {
          this._syncSceneLayers({ rebuildKettle: true });
        } else if (key === 'foley:palm_leaves' && this.ambientActive) {
          this._syncSceneLayers({ rebuildPalm: true });
        } else if (key === 'foley:lagoon_waves' && this.ambientActive) {
          this._syncSceneLayers({ rebuildWaves: true });
        } else if (key === 'foley:penguins' && this.ambientActive) {
          this._syncSceneLayers({ rebuildPenguins: true });
        }
      };
    }

    this.active = false;
    this.ambientActive = false;
    this.rhythmActive = false;
    this.busGain = null;
    this.instrumentGain = null;
    this.noiseBuffer = null;
    this.brownBuffer = null;
    this.foleyCache = new Map();

    // Active continuous audio node groups for the current scene's unique layers
    this.layerGroups = new Map();
    this.eventTimers = [];
    this.clockTimers = [];
    this.welcomeTimer = null;
    this._stopSeq = 0;
    this.clockParity = 0;

    // Shared Wooden Fish + Alms Bowl sleep scheduler (gradually eases 1.0x -> 0.9x @3m -> 0.8x @10m -> 0.7x @30m+)
    this.fishTimer = null;
    this.fishEnabled = true;
    this.fishVolume = 1.0;
    this.fishBpm = 54;
    this.fishSlowDown = true;
    this.effectiveBpm = 54;
    this.sleepStartMs = 0;
    this.fishProfile = 'camphor';
    this.fishNoteIndex = 0;

    // Alms Bowl gentle bedtime chimes woven into the shared cadence
    this.bowlEnabled = true;
    this.bowlVolume = 1.0;
    this.bowlProfile = 'brass_temple';
    this.bowlEvery = 12;
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;
    this.inDeepSleep = false;

    // Active scene & its per-layer volumes
    this.sceneId = 'home';
    this.catId = 'mikan';
    this.sceneLayerVolumes = {}; // { [sceneId]: { [layerId]: 0..1 } }

    // Master fade multiplier (for smooth sleep timer fade-out)
    this.fadeMultiplier = 1.0;
  }

  _ensureCtx() {
    const ctx = this.soundEngine.ensureContext();
    if (!ctx) return null;

    if (!this.busGain) {
      this.busGain = ctx.createGain();
      this.busGain.gain.value = 0.0001;
      // Connect ambient ASMR directly to output so loud bowl/fish strikes never duck or pump the soundscape
      this.busGain.connect(ctx.destination);
    }

    if (!this.instrumentGain) {
      // Routes Sleep Mode instruments straight into SoundEngine.masterGain at unity (1.0)
      // so loudness & room reverb balance are 1:1 identical to Wake-Up Mode, while still fading cleanly on sleep timer end.
      this.instrumentGain = ctx.createGain();
      this.instrumentGain.gain.value = 1.0;
      this.instrumentGain.connect(this.soundEngine.masterGain || this.soundEngine.compressor || ctx.destination);
    }

    return ctx;
  }

  // Lazily synthesize the 4s pink/brown stereo noise loops (~3 MB) ONLY when scene ambient is active
  _ensureAmbientBuffers(ctx) {
    if (!ctx) return;
    if (!this.noiseBuffer) {
      const xf = Math.floor(ctx.sampleRate * 0.16);
      const len = Math.floor(ctx.sampleRate * 4.0);
      const rawLen = len + xf;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const tmp = new Float32Array(rawLen);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
        for (let i = 0; i < rawLen; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          b3 = 0.1848 * w;
          tmp[i] = (b0 + b1 + b2 + b3) * 0.12;
        }
        const out = buf.getChannelData(ch);
        for (let i = 0; i < xf; i++) {
          const s = 0.5 - 0.5 * Math.cos((i / xf) * Math.PI);
          out[i] = tmp[i] * Math.sin(s * Math.PI * 0.5) + tmp[len + i] * Math.cos(s * Math.PI * 0.5);
        }
        for (let i = xf; i < len; i++) out[i] = tmp[i];
      }
      this.noiseBuffer = buf;
    }

    if (!this.brownBuffer) {
      const xf = Math.floor(ctx.sampleRate * 0.20);
      const len = Math.floor(ctx.sampleRate * 4.0);
      const rawLen = len + xf;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const tmp = new Float32Array(rawLen);
        let last = 0;
        for (let i = 0; i < rawLen; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          tmp[i] = last * 2.6;
        }
        const out = buf.getChannelData(ch);
        for (let i = 0; i < xf; i++) {
          const s = 0.5 - 0.5 * Math.cos((i / xf) * Math.PI);
          out[i] = tmp[i] * Math.sin(s * Math.PI * 0.5) + tmp[len + i] * Math.cos(s * Math.PI * 0.5);
        }
        for (let i = xf; i < len; i++) out[i] = tmp[i];
      }
      this.brownBuffer = buf;
    }
  }

  _clearWelcomeTimer() {
    if (this.welcomeTimer) {
      clearTimeout(this.welcomeTimer);
      this.welcomeTimer = null;
    }
  }

  _getLayerVol(layer) {
    const map = this.sceneLayerVolumes?.[this.sceneId];
    if (map && typeof map[layer.id] === 'number') {
      return Math.max(0, Math.min(1, map[layer.id]));
    }
    return layer.defaultVol ?? 0.45;
  }

  setAmbientActive(on, config = {}) {
    const prevScene = this.sceneId;
    this.syncConfig(config);
    if (on) {
      this._stopSeq += 1;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      this._ensureAmbientBuffers(ctx);
      const wasActive = this.ambientActive;
      this.ambientActive = true;
      this.active = true;
      const now = ctx.currentTime;
      const targetMaster = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
      this.busGain.gain.cancelScheduledValues(now);
      this.busGain.gain.setTargetAtTime(Math.max(0.0001, targetMaster), now, 0.25);
      this._syncSceneLayers({ forceRebuild: true });
      this._rebuildClockLoops();
      if (this.eventTimers.length === 0) {
        this._startEventLoops();
      }
      if (!wasActive || prevScene !== this.sceneId) {
        this._playSceneWelcomeSignature();
      }
    } else {
      this.ambientActive = false;
      this._clearWelcomeTimer();
      this._clearEventLoops();
      this._clearClockLoops();
      const oldLayers = Array.from(this.layerGroups.values());
      this.layerGroups.clear();
      oldLayers.forEach((g) => this._disposeGroup(g));
      this.foleyCache.clear();
      this.noiseBuffer = null;
      this.brownBuffer = null;
      this.soundEngine.evictFoleyBuffers?.();
      if (!this.rhythmActive) {
        this.active = false;
        const ctx = this.soundEngine.ctx;
        if (this.busGain && ctx) {
          const now = ctx.currentTime;
          this.busGain.gain.cancelScheduledValues(now);
          this.busGain.gain.setTargetAtTime(0.0001, now, 0.18);
        }
      }
    }
  }

  start(config = {}) {
    this._stopSeq += 1;
    const prevScene = this.sceneId;
    const wasAmbientActive = this.ambientActive;
    const hadRunningLayers = this.layerGroups.size > 0;
    this.syncConfig(config);
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const wantAmbient = typeof config.ambientOn === 'boolean' ? config.ambientOn : wasAmbientActive;
    const sameSceneAlreadyPlaying = wasAmbientActive && hadRunningLayers && prevScene === this.sceneId;

    this.active = true;
    this.ambientActive = wantAmbient;
    this.rhythmActive = true;
    this.fadeMultiplier = 1.0;
    this.sleepStartMs = Date.now();
    this.effectiveBpm = this.getEffectiveBpm();
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;
    this.inDeepSleep = false;

    const now = ctx.currentTime;
    const targetMaster = this.soundEngine.soundOn ? 0.95 : 0.0001;
    this.busGain.gain.cancelScheduledValues(now);
    this.busGain.gain.setTargetAtTime(targetMaster, now, 0.25);
    if (this.instrumentGain) {
      this.instrumentGain.gain.cancelScheduledValues(now);
      this.instrumentGain.gain.setValueAtTime(1.0, now);
    }

    if (wantAmbient) {
      this._ensureAmbientBuffers(ctx);
      // Preserve the already-playing scene soundscape untouched when entering Sleep Mode (no restart, no welcome chime!)
      if (!sameSceneAlreadyPlaying) {
        this._syncSceneLayers({ forceRebuild: true });
        this._rebuildClockLoops();
        if (this.eventTimers.length === 0) {
          this._startEventLoops();
        }
      }
    } else if (wasAmbientActive || hadRunningLayers) {
      this._clearWelcomeTimer();
      this._clearEventLoops();
      this._clearClockLoops();
      const oldLayers = Array.from(this.layerGroups.values());
      this.layerGroups.clear();
      oldLayers.forEach((g) => this._disposeGroup(g));
    }

    this._scheduleNextSleepBeat(true);
  }

  stop({ keepAmbient = false } = {}) {
    this.rhythmActive = false;
    this.inDeepSleep = false;
    this.sleepStartMs = 0;
    this._clearFishTimer();

    if (keepAmbient && this.ambientActive) {
      this.fadeMultiplier = 1.0;
      const ctx = this.soundEngine.ctx;
      if (this.busGain && ctx) {
        const target = this.soundEngine.soundOn ? 0.95 : 0.0001;
        this.busGain.gain.cancelScheduledValues(ctx.currentTime);
        this.busGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
      }
      if (this.instrumentGain && ctx) {
        this.instrumentGain.gain.cancelScheduledValues(ctx.currentTime);
        this.instrumentGain.gain.setTargetAtTime(1.0, ctx.currentTime, 0.08);
      }
      return;
    }

    this.active = false;
    this.ambientActive = false;
    this._clearWelcomeTimer();
    this._clearEventLoops();
    this._clearClockLoops();

    const ctx = this.soundEngine.ctx;
    if (this.busGain && ctx) {
      const now = ctx.currentTime;
      this.busGain.gain.cancelScheduledValues(now);
      this.busGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    if (this.instrumentGain && ctx) {
      const now = ctx.currentTime;
      this.instrumentGain.gain.cancelScheduledValues(now);
      this.instrumentGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }

    const oldLayers = Array.from(this.layerGroups.values());
    this.layerGroups.clear();
    const stopSeq = ++this._stopSeq;

    setTimeout(() => {
      oldLayers.forEach((g) => this._disposeGroup(g));
      if (stopSeq === this._stopSeq && !this.ambientActive) {
        this.foleyCache.clear();
        this.noiseBuffer = null;
        this.brownBuffer = null;
        this.soundEngine.evictFoleyBuffers?.();
      }
    }, 450);
  }

  setFadeMultiplier(mult) {
    this.fadeMultiplier = Math.max(0.0001, Math.min(1, mult));
    const ctx = this.soundEngine.ctx;
    if (this.active && ctx) {
      if (this.busGain) {
        const target = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
        this.busGain.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.25);
      }
      if (this.instrumentGain) {
        this.instrumentGain.gain.setTargetAtTime(Math.max(0.0001, this.fadeMultiplier), ctx.currentTime, 0.25);
      }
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
      this._playSoftSleepMokugyo(1.0);
    }
    this.onFishPulse?.();
  }

  triggerManualSoftBowl() {
    const ctx = this._ensureCtx();
    if (!ctx || !this.soundEngine.soundOn) return;
    if (this.bowlVolume > 0.01) {
      this._playSoftSleepBowl(0.95);
    }
    this.onBowlPulse?.();
  }

  syncConfig({
    sceneId,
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
    sceneLayerVolumes,
  } = {}) {
    const sceneChanged = sceneId && sceneId !== this.sceneId;
    const catChanged = catId && catId !== this.catId;
    const bpmChanged = typeof fishBpm === 'number' && fishBpm !== this.fishBpm;
    const bowlRateChanged = typeof bowlEvery === 'number' && Math.max(2, Math.min(24, bowlEvery)) !== this.bowlEvery;
    const instrumentToggleChanged =
      (typeof fishEnabled === 'boolean' && fishEnabled !== this.fishEnabled) ||
      (typeof bowlEnabled === 'boolean' && bowlEnabled !== this.bowlEnabled);

    if (sceneChanged) {
      // Release previous scene's synthesized stereo foley buffers & heavy decoded foley MP3s immediately!
      this.foleyCache.clear();
      this.soundEngine.evictFoleyBuffers?.();
    }
    if (sceneId) this.sceneId = sceneId;
    if (catId) this.catId = catId;
    if (fishProfile) this.fishProfile = fishProfile;
    if (typeof fishNoteIndex === 'number') this.fishNoteIndex = fishNoteIndex;
    if (typeof fishEnabled === 'boolean') this.fishEnabled = fishEnabled;
    if (typeof fishVolume === 'number') this.fishVolume = fishVolume;
    if (typeof fishBpm === 'number') {
      this.fishBpm = Math.max(20, Math.min(60, fishBpm));
      this.effectiveBpm = this.getEffectiveBpm();
    }
    if (typeof fishSlowDown === 'boolean') {
      this.fishSlowDown = fishSlowDown;
      this.effectiveBpm = this.getEffectiveBpm();
    }
    if (bowlProfile) this.bowlProfile = bowlProfile;
    if (typeof bowlEnabled === 'boolean') this.bowlEnabled = bowlEnabled;
    if (typeof bowlVolume === 'number') this.bowlVolume = bowlVolume;
    if (typeof bowlEvery === 'number') this.bowlEvery = Math.max(2, Math.min(24, bowlEvery));
    if (sceneLayerVolumes) {
      this.sceneLayerVolumes = sceneLayerVolumes;
    }

    if (!this.active) return;

    if (this.ambientActive) {
      this._syncSceneLayers({ forceRebuild: sceneChanged, rebuildPurr: catChanged });
      if (sceneChanged) {
        this._rebuildClockLoops();
        this._playSceneWelcomeSignature();
      }
    }

    if (this.rhythmActive) {
      const anyRhythm = this.fishEnabled || this.bowlEnabled;
      if (bpmChanged || bowlRateChanged || instrumentToggleChanged || !anyRhythm) {
        this._clearFishTimer();
        this.fishBeatsSinceBowl = 0;
        if (anyRhythm) this._scheduleNextSleepBeat(false);
      } else if (anyRhythm && !this.fishTimer) {
        this._scheduleNextSleepBeat(false);
      }
    }
  }

  // Play an immediate gentle signature sound (~250ms in) so the player instantly recognizes the scene by ear!
  _playSceneWelcomeSignature() {
    this._clearWelcomeTimer();
    this.welcomeTimer = window.setTimeout(() => {
      this.welcomeTimer = null;
      if (!this.ambientActive || !this.soundEngine.soundOn) return;
      const prof = getSceneAsmrProfile(this.sceneId);
      for (const layer of prof.layers) {
        const vol = this._getLayerVol(layer);
        if (vol <= 0.04) continue;
        const s = layer.synth || {};
        if (s.kind === 'scuba_breath') {
          this._playScubaBreath(vol * (s.breathGain || 0.42));
          break;
        }
        if (s.kind === 'tea_pour') {
          this._playTeaPour(vol * (s.pourGain || 0.28));
          break;
        }
        if (s.kind === 'wood_creak') {
          this._playWoodCreak(vol * (s.creakGain || 0.24));
          break;
        }
        if (s.kind === 'sand_cascade') {
          this._playSandCascade(vol * (s.cascadeGain || 0.24));
          break;
        }
        if (s.kind === 'pen_pages') {
          this._playPenAndPage(s.style || 'fountain', vol * (s.pageGain || 0.26));
          break;
        }
        if (s.kind === 'highway_pass' && !this.soundEngine.sampleBuffers?.has('foley:highway_cars')) {
          this._playHighwayPassBy(vol * (s.passGain || 0.30));
          break;
        }
        if (s.bambooRate) {
          this._playBambooClack(vol * (s.bambooGain || 0.30));
          break;
        }
        if (s.kind === 'chimes') {
          this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.085), s.chimeDecay || 1.8, false, s.material || 'bronze');
          break;
        }
      }
    }, 280);
  }

  // ==================== SHARED-RATE SLEEP SCHEDULER (1.0x -> 0.9x @3m -> 0.8x @10m -> 0.7x @30m+) ====================
  _getSleepElapsedSec() {
    if (!this.rhythmActive || !this.sleepStartMs) return 0;
    return Math.max(0, (Date.now() - this.sleepStartMs) / 1000);
  }

  // Smooth piecewise time curve:
  //   0 min -> 1.00x | 3 min -> 0.90x | 10 min -> 0.80x | 30 min -> 0.70x | 30+ min -> hold steady at 0.70x
  getSleepRateMultiplier(elapsedSec = this._getSleepElapsedSec()) {
    if (!this.fishSlowDown) return 1.0;
    const mins = Math.max(0, elapsedSec / 60);
    if (mins < 3) return 1.0 - 0.1 * (mins / 3);
    if (mins < 10) return 0.9 - 0.1 * ((mins - 3) / 7);
    if (mins < 30) return 0.8 - 0.1 * ((mins - 10) / 20);
    return 0.7;
  }

  getEffectiveBpm(elapsedSec = this._getSleepElapsedSec()) {
    const baseBpm = Math.max(20, Math.min(60, Number(this.fishBpm) || 54));
    const mult = this.getSleepRateMultiplier(elapsedSec);
    return Math.max(12, Math.min(60, baseBpm * mult));
  }

  _clearFishTimer() {
    if (this.fishTimer) {
      clearTimeout(this.fishTimer);
      this.fishTimer = null;
    }
  }

  _scheduleNextSleepBeat(isFirst = false, customDelayMs = null) {
    this._clearFishTimer();
    if (!this.rhythmActive || (!this.fishEnabled && !this.bowlEnabled)) return;

    const rateMult = this.getSleepRateMultiplier();
    const bpm = this.getEffectiveBpm();
    this.effectiveBpm = bpm;
    const baseMs = (60 / bpm) * 1000;
    const jitter = 1 + (Math.random() - 0.5) * 0.05;
    const delayMs =
      customDelayMs !== null
        ? customDelayMs
        : isFirst
          ? 750
          : Math.round(baseMs * jitter);

    this.fishTimer = window.setTimeout(() => {
      if (!this.rhythmActive || (!this.fishEnabled && !this.bowlEnabled)) return;

      const curMult = this.getSleepRateMultiplier();
      const curBpm = this.getEffectiveBpm();
      this.effectiveBpm = curBpm;
      const curBaseMs = (60 / curBpm) * 1000;
      let nextDelayMs = null;

      if (!this.fishEnabled && this.bowlEnabled) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(0.94);
          this.onBowlPulse?.();
        }
        // Solo Alms Bowl slows down cleanly with the exact same 1.0x -> 0.9x -> 0.8x -> 0.7x multiplier
        const baseBowlMs = Math.max(4000, Math.min(30000, this.bowlEvery * 1000));
        nextDelayMs = Math.round(baseBowlMs / Math.max(0.7, curMult));
      } else if (this.bowlEnabled && (isFirst || this.fishBeatsSinceBowl >= this.bowlEvery)) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(isFirst ? 0.92 : 0.95);
          this.onBowlPulse?.();
        }
        this.fishBeatsSinceBowl = 0;
        const bowlPauseMul = isFirst ? 2.6 : 2.4;
        nextDelayMs = Math.max(2200, Math.min(6400, Math.round(curBaseMs * bowlPauseMul)));
      } else {
        const mod = this.breathParity % 4;
        const breathVel = mod === 0 ? 0.94 : mod === 2 ? 0.88 : mod === 1 ? 0.84 : 0.82;
        this.breathParity += 1;
        if (this.soundEngine.soundOn && this.fishVolume > 0.01) {
          this._playSoftSleepMokugyo(breathVel);
          this.onFishPulse?.();
        }
        this.fishBeatsSinceBowl += 1;
      }

      this._scheduleNextSleepBeat(false, nextDelayMs);
    }, delayMs);
  }

  _playSoftSleepMokugyo(baseVel = 1.0) {
    if (!this.soundEngine.ctx || !this.instrumentGain) return;
    const vol = Math.max(0, Math.min(1, this.fishVolume));
    if (vol <= 0.01) return;
    // Exact same Wooden Fish loudness & acoustic path as Wake-Up Mode (100% slider = 1:1 parity)
    this.soundEngine.playRealMokugyo(this.fishProfile, {
      velocity: baseVel * vol,
      softSleep: false,
      targetNode: this.instrumentGain,
    });
  }

  _playSoftSleepBowl(baseVel = 0.95) {
    if (!this.soundEngine.ctx || !this.instrumentGain) return;
    const vol = Math.max(0, Math.min(1, this.bowlVolume));
    if (vol <= 0.01) return;
    // Exact same Alms Bowl loudness & acoustic path as Wake-Up Mode (100% slider = 1:1 parity)
    this.soundEngine.playAlmsBowlNote(this.bowlProfile, null, {
      durationSec: 9.0,
      velocity: baseVel * vol,
      softSleep: false,
      targetNode: this.instrumentGain,
    });
  }

  // ==================== CONTINUOUS BEDS (STRICTLY WHISPER-QUIET — ZERO LOUD WIND!) ====================
  _syncSceneLayers({
    forceRebuild = false,
    rebuildPurr = false,
    rebuildFire = false,
    rebuildClock = false,
    rebuildWindowRain = false,
    rebuildHighway = false,
    rebuildKettle = false,
    rebuildPalm = false,
    rebuildWaves = false,
    rebuildPenguins = false,
  } = {}) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    const prof = getSceneAsmrProfile(this.sceneId);
    const validKeys = new Set(prof.layers.map((l) => `${this.sceneId}:${l.id}`));

    for (const [key, grp] of this.layerGroups.entries()) {
      if (
        forceRebuild ||
        !validKeys.has(key) ||
        (rebuildPurr && grp.kind === 'cat_purr') ||
        (rebuildFire && grp.kind === 'hearth') ||
        (rebuildClock && grp.kind === 'clock') ||
        (rebuildWindowRain && grp.kind === 'palace_window_rain') ||
        (rebuildHighway && grp.kind === 'highway_pass') ||
        (rebuildKettle && grp.kind === 'camp_kettle') ||
        (rebuildPalm && grp.kind === 'palm_fronds') ||
        (rebuildWaves && grp.kind === 'ocean_surf') ||
        (rebuildPenguins && grp.kind === 'penguins')
      ) {
        this._disposeGroup(grp);
        this.layerGroups.delete(key);
      }
    }

    for (const layer of prof.layers) {
      const key = `${this.sceneId}:${layer.id}`;
      const vol = this._getLayerVol(layer);
      const scale = layer.synth?.scale ?? 0;

      // Pure event-driven layers (scale === 0) need ZERO continuous noise bed!
      if (vol <= 0.005 || scale <= 0.001) {
        if (this.layerGroups.has(key)) {
          this._disposeGroup(this.layerGroups.get(key));
          this.layerGroups.delete(key);
        }
        continue;
      }

      if (!this.layerGroups.has(key)) {
        const built = this._buildLayerNode(layer, vol);
        if (built) this.layerGroups.set(key, built);
      } else {
        const grp = this.layerGroups.get(key);
        grp.gain.gain.setTargetAtTime(vol * grp.scale, ctx.currentTime, 0.14);
      }
    }
  }

  _getFoleyBuffer(key, builder) {
    if (this.foleyCache.has(key)) return this.foleyCache.get(key);
    const ctx = this.soundEngine.ctx;
    if (!ctx) return null;
    const buf = builder(ctx);
    this.foleyCache.set(key, buf);
    return buf;
  }

  _buildLayerNode(layer, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return null;

    const s = layer.synth || {};
    const kind = s.kind || 'rain';
    const scale = s.scale ?? 0.18;
    const nodes = [];
    const gain = ctx.createGain();

    if (kind === 'cat_purr') {
      // Bioacoustic living cat purr buffer (asymmetric inhale/exhale glottal pulse trains + chest/throat/nasal formants)
      const buf = this._getFoleyBuffer(`purr:${this.catId}`, (c) => createRealisticCatPurrBuffer(c, this.catId));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 1.2);
      nodes.push(src);
    } else if (kind === 'hearth') {
      // REAL recorded wood fire loops: stone-enclosed indoor fireplace (CC0 22s) OR outdoor campfire/hearth (18s)
      const variant = s.fireVariant || 'hearth';
      const isIndoor = variant === 'indoor_hearth';
      const foleyKey = isIndoor ? 'foley:indoor_fireplace' : 'foley:fire_hearth';
      const realFireBuf = this.soundEngine.sampleBuffers?.get(foleyKey);
      if (realFireBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realFireBuf;
        src.loop = true;
        src.playbackRate.value = variant === 'campfire' ? 0.94 : variant === 'candle' ? 1.14 : 1.0;

        if (variant === 'candle') {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 620;
          const cg = ctx.createGain();
          cg.gain.value = 0.62;
          src.connect(hp);
          hp.connect(cg);
          cg.connect(gain);
        } else if (variant === 'campfire') {
          const warm = ctx.createBiquadFilter();
          warm.type = 'lowshelf';
          warm.frequency.value = 220;
          warm.gain.value = 3.2;
          const boost = ctx.createGain();
          boost.gain.value = 1.25;
          src.connect(warm);
          warm.connect(boost);
          boost.connect(gain);
        } else if (isIndoor) {
          const boost = ctx.createGain();
          boost.gain.value = 1.18;
          src.connect(boost);
          boost.connect(gain);
        } else {
          const boost = ctx.createGain();
          boost.gain.value = 1.15;
          src.connect(boost);
          boost.connect(gain);
        }
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        // Trigger decode if raw bytes arrived; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.(foleyKey);
        const buf = this._getFoleyBuffer(`fire:${variant}`, (c) => createRealisticFireBuffer(c, isIndoor ? 'hearth' : variant));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else if (kind === 'clock') {
      // REAL recorded antique mahogany grandfather clock pendulum tick-tock (16.000s exact 8-cycle loop!)
      const realClockBuf = this.soundEngine.sampleBuffers?.get('foley:grandfather_clock');
      if (realClockBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realClockBuf;
        src.loop = true;
        src.playbackRate.value = s.clockRate || 1.0;
        const boost = ctx.createGain();
        boost.gain.value = 1.15;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.floor(Math.random() * 6) * 2.0);
        nodes.push(src);
      } else {
        // Trigger decode; fallback synthetic pendulum timer runs in _rebuildClockLoops until decoded (no noise bed!)
        this.soundEngine._decodeSampleKey?.('foley:grandfather_clock');
        return null;
      }
    } else if (kind === 'palace_window_rain') {
      // REAL recorded CC0 interior rain tapping on glass windowpanes (20.0s seamless stereo loop!)
      const realWinRainBuf = this.soundEngine.sampleBuffers?.get('foley:palace_window_rain');
      if (realWinRainBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realWinRainBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.12;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        this.soundEngine._decodeSampleKey?.('foley:palace_window_rain');
        const buf = this._getFoleyBuffer('rain:glass', (c) => createRealisticRainBuffer(c, 'glass'));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else if (kind === 'rain' || kind === 'thunder') {
      // Sample-accurate raindrop patter with dual phase-drifting voices (zero loop seam or repetition!)
      const surface = s.surface || 'glass';
      const buf = this._getFoleyBuffer(`rain:${surface}`, (c) => createRealisticRainBuffer(c, surface));
      const voiceSpecs = [
        { rate: 1.0, vol: 0.74, offset: Math.random() * 2.0 },
        { rate: 0.94, vol: 0.66, offset: (buf.duration * 0.52 + Math.random() * 1.2) % buf.duration },
      ];
      voiceSpecs.forEach((vs) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = vs.rate;
        const vg = ctx.createGain();
        vg.gain.value = vs.vol;
        src.connect(vg);
        vg.connect(gain);
        src.start(ctx.currentTime, vs.offset);
        nodes.push(src);
      });
    } else if (kind === 'ocean_surf') {
      // REAL field-recorded CC0 gentle waves washing softly onto a sandbar (24s seamless stereo loop!)
      const realWaveBuf = this.soundEngine.sampleBuffers?.get('foley:lagoon_waves');
      if (realWaveBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realWaveBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.25;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        // Trigger decode right away; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.('foley:lagoon_waves');
        const buf = this._getFoleyBuffer('ocean:gentle_lagoon', (c) => createRealisticOceanSurfBuffer(c));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 3.0);
        nodes.push(src);
      }
    } else if (kind === 'palm_fronds') {
      // REAL field-recorded CC0 palm leaves rustling softly (17.5s seamless equal-power crossfaded stereo loop!)
      const realPalmBuf = this.soundEngine.sampleBuffers?.get('foley:palm_leaves');
      if (realPalmBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realPalmBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.25;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 4.0);
        nodes.push(src);
      } else {
        // Trigger decode right away; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.('foley:palm_leaves');
        const buf = this._getFoleyBuffer('leaves:gentle_shake', (c) => createGentleLeafShakeBuffer(c));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else if (kind === 'water_brook' || kind === 'water_lap') {
      // Minnaert micro-bubble brook & organic wave lap with dual phase-drifting voices (100% seamless infinite flow!)
      const mode = kind === 'water_brook' ? 'brook' : 'lap';
      const buf = this._getFoleyBuffer(`water:${mode}`, (c) => createRealisticWaterBuffer(c, mode));
      const voiceSpecs = [
        { rate: 1.0, vol: 0.74, offset: Math.random() * 2.0 },
        { rate: mode === 'brook' ? 0.92 : 0.89, vol: 0.64, offset: (buf.duration * 0.47 + Math.random() * 1.5) % buf.duration },
      ];
      voiceSpecs.forEach((vs) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = vs.rate;
        const vg = ctx.createGain();
        vg.gain.value = vs.vol;
        src.connect(vg);
        vg.connect(gain);
        src.start(ctx.currentTime, vs.offset);
        nodes.push(src);
      });
    } else if (kind === 'highway_pass') {
      // REAL field-recorded Public Domain passing highway cars (18s seamless equal-power crossfaded stereo!)
      const realCarBuf = this.soundEngine.sampleBuffers?.get('foley:highway_cars');
      if (realCarBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realCarBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.15;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        // Trigger decode if raw bytes arrived; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.('foley:highway_cars');
      }
    } else if (kind === 'penguins') {
      // REAL field-recorded CC0 Antarctic penguin colony calls at Gourdin Island (15.2s seamless stereo loop!)
      const realPenguinBuf = this.soundEngine.sampleBuffers?.get('foley:penguins');
      if (realPenguinBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realPenguinBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 0.95;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 4.0);
        nodes.push(src);
      } else {
        // Trigger decode right away; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.('foley:penguins');
        return null;
      }
    } else if (kind === 'camp_kettle') {
      // REAL recorded Public Domain bubbling cast-iron camp kettle simmer (7.4s seamless stereo loop!)
      const realKettleBuf = this.soundEngine.sampleBuffers?.get('foley:camp_kettle');
      if (realKettleBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realKettleBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.05;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 3.0);
        nodes.push(src);
      } else {
        this.soundEngine._decodeSampleKey?.('foley:camp_kettle');
        const buf = this._getFoleyBuffer('simmer:1650', (c) => createRealisticSimmerBuffer(c, 1650));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else if (kind === 'vinyl') {
      // Authentic 33 1/3 RPM vinyl dust ticks & subtle turntable warmth
      const buf = this._getFoleyBuffer('vinyl:33', (c) => createRealisticVinylBuffer(c));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'cup_clink') {
      // Simmering kettle / espresso micro-bubbles & gentle steam
      const cf = Math.round(s.steamFreq || 2200);
      const buf = this._getFoleyBuffer(`simmer:${cf}`, (c) => createRealisticSimmerBuffer(c, cf));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'sand_whisper') {
      // Continuous silky sand drift (for Golden Sand Whisper) OR gentle intermittent rustle (palm / papel picado)
      const cf = Math.round(s.freq || 1650);
      const isCont = Boolean(s.continuous);
      const buf = this._getFoleyBuffer(`rustle:${cf}:${isCont ? 'cont' : 'gust'}`, (c) =>
        createRealisticRustleBuffer(c, cf, { continuous: isCont })
      );
      if (isCont) {
        // Dual phase-drifting stereo voices so Golden Sand Whisper flows continuously without any pause or loop feel!
        const voiceSpecs = [
          { rate: 1.0, vol: 0.74, offset: Math.random() * 2.5 },
          { rate: 0.91, vol: 0.68, offset: (buf.duration * 0.48 + Math.random() * 1.5) % buf.duration },
        ];
        voiceSpecs.forEach((vs) => {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.playbackRate.value = vs.rate;
          const vg = ctx.createGain();
          vg.gain.value = vs.vol;
          src.connect(vg);
          vg.connect(gain);
          src.start(ctx.currentTime, vs.offset);
          nodes.push(src);
        });
      } else {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = s.freq || 960;
      filter.Q.value = s.q || 0.9;
      src.connect(filter);
      filter.connect(gain);
      src.start();
      nodes.push(src);
    }

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(vol * scale, ctx.currentTime, 0.30);
    gain.connect(this.busGain);
    return { gain, nodes, scale, kind };
  }

  // ==================== RHYTHMIC CLOCK PENDULUM LOOPS (HOME & VERSAILLES) ====================
  _clearClockLoops() {
    this.clockTimers.forEach((id) => clearInterval(id));
    this.clockTimers = [];
  }

  _rebuildClockLoops() {
    this._clearClockLoops();
    if (!this.ambientActive) return;
    const hasRealClock = Boolean(this.soundEngine.sampleBuffers?.has('foley:grandfather_clock'));
    const prof = getSceneAsmrProfile(this.sceneId);
    for (const layer of prof.layers) {
      const s = layer.synth || {};
      if (s.kind === 'clock' && !hasRealClock) {
        const id = window.setInterval(() => {
          if (!this.ambientActive || !this.soundEngine.soundOn) return;
          if (this.soundEngine.sampleBuffers?.has('foley:grandfather_clock')) return;
          const vol = this._getLayerVol(layer);
          if (vol <= 0.02) return;
          const isTick = this.clockParity % 2 === 0;
          this.clockParity += 1;
          this._playClockTick(isTick ? s.tickFreq : s.tockFreq, s.bodyFreq || 420, vol * (s.scale || 0.24), isTick);
        }, s.intervalMs || 1000);
        this.clockTimers.push(id);
      } else if (s.kind === 'scuba_breath') {
        const id = window.setInterval(() => {
          if (!this.ambientActive || !this.soundEngine.soundOn) return;
          const vol = this._getLayerVol(layer);
          if (vol <= 0.02) return;
          this._playScubaBreath(vol * (s.breathGain || 0.42));
        }, s.intervalMs || 5400);
        this.clockTimers.push(id);
      }
    }
  }

  // ==================== SIGNATURE FOLEY & MUSICAL EVENT LOOPS ====================
  _clearEventLoops() {
    this.eventTimers.forEach((id) => clearInterval(id));
    this.eventTimers = [];
  }

  _startEventLoops() {
    this._clearEventLoops();

    // 1) Organic nature & indoor foley: raindrops, crickets, frogs, porcelain cup clinks, occasional dry log pops (~1.35s)
    // (Continuous fireplace crackles & vinyl dust run natively inside their sample-accurate stereo buffers!)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.03) continue;
          const s = layer.synth || {};
          const fireFoleyKey = s.fireVariant === 'indoor_hearth' ? 'foley:indoor_fireplace' : 'foley:fire_hearth';
          if (s.logPopRate && !this.soundEngine.sampleBuffers?.has(fireFoleyKey) && Math.random() < s.logPopRate) {
            // Only synthesize extra pops when the real studio fire recording is unavailable
            const jitterMs = Math.floor(Math.random() * 950);
            window.setTimeout(() => {
              if (this.ambientActive && this.soundEngine.soundOn) {
                this._playWoodLogPop(vol * (s.logPopGain || 0.26));
              }
            }, jitterMs);
          }
          if (s.dripRate && Math.random() < s.dripRate) {
            const jitterMs = Math.floor(Math.random() * 750);
            window.setTimeout(() => {
              if (this.ambientActive && this.soundEngine.soundOn) {
                this._playWaterDrop(vol * (s.dripGain || 0.11));
              }
            }, jitterMs);
          }
          if (s.cricketRate && Math.random() < s.cricketRate) {
            this._playNightCricket(vol * (s.cricketGain || 0.08), s.cricketFreq || 4250);
          }
          if (s.frogRate && Math.random() < s.frogRate * 0.45) {
            this._playFrogCroak(vol * (s.frogGain || 0.14));
          }
          if (s.kind === 'reef_bubbles' && Math.random() < (s.bubbleRate || 0.78)) {
            this._playReefMicroBubbles(vol * (s.bubbleGain || 0.16));
          }
          if (s.clinkRate && Math.random() < s.clinkRate * 0.42) {
            this._playPorcelainClink(s.clinkFreq || 2150, vol * (s.clinkGain || 0.14));
          }
        }
      }, 1350)
    );

    // 2) Pure non-musical environmental scene foley: tea pour, boat creak, sand cascade, pen/pages, highway pass, bamboo, birds, owl, thunder (~2.85s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.03) continue;
          const s = layer.synth || {};
          if (s.kind === 'fish_swim' && Math.random() < (s.swimRate || 0.64)) {
            this._playFishSwim(vol * (s.swimGain || 0.34));
          }
          if (s.kind === 'tea_pour' && Math.random() < (s.pourRate || 0.44)) {
            this._playTeaPour(vol * (s.pourGain || 0.28));
          }
          if (s.kind === 'wood_creak' && Math.random() < (s.creakRate || 0.46)) {
            this._playWoodCreak(vol * (s.creakGain || 0.24));
          }
          if (s.kind === 'sand_cascade' && Math.random() < (s.cascadeRate || 0.48)) {
            this._playSandCascade(vol * (s.cascadeGain || 0.24));
          }
          if (s.kind === 'pen_pages' && Math.random() < (s.pageRate || 0.50)) {
            this._playPenAndPage(s.style || 'fountain', vol * (s.pageGain || 0.26));
          }
          if (s.kind === 'highway_pass' && !this.soundEngine.sampleBuffers?.has('foley:highway_cars') && Math.random() < (s.passRate || 0.42)) {
            this._playHighwayPassBy(vol * (s.passGain || 0.30));
          }
          if (s.kind === 'penguins' && !this.soundEngine.sampleBuffers?.has('foley:penguins') && Math.random() < (s.callRate || 0.36)) {
            this._playPenguinCall(vol * (s.callGain || 0.16));
          }
          if (s.chimeRate && Math.random() < s.chimeRate) {
            this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.085), s.chimeDecay || 1.8, false, s.material || 'bronze');
          }
          if (s.bambooRate && Math.random() < s.bambooRate) {
            this._playBambooClack(vol * (s.bambooGain || 0.30));
          }
          if (s.birdRate && Math.random() < s.birdRate) {
            this._playBirdCall(s.birdStyle || 'valley', vol * (s.birdGain || 0.11));
          }
          if (s.owlRate && Math.random() < s.owlRate) {
            this._playOwlHoot(s.owlFreq || 360, vol * (s.owlGain || 0.14));
          }
          if (s.thunderRate && Math.random() < s.thunderRate) {
            this._playDistantThunder(vol * (s.thunderGain || 0.34));
          }
        }
      }, 2850)
    );
  }

  _disposeGroup(group) {
    if (!group) return;
    const ctx = this.soundEngine.ctx;
    if (group.gain && ctx) {
      try {
        group.gain.gain.cancelScheduledValues(ctx.currentTime);
        group.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      } catch {
        // Ignore already-closed context
      }
    }
    setTimeout(() => {
      (group.nodes || []).forEach((n) => {
        try {
          n.stop?.();
        } catch {
          // Already stopped
        }
        try {
          n.disconnect?.();
        } catch {
          // Already disconnected
        }
      });
      try {
        group.gain?.disconnect?.();
      } catch {
        // Ignore
      }
    }, 380);
  }
}

Object.assign(AsmrSleepEngine.prototype, asmrFoleyMethods);
