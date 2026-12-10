import { BUILTIN_TRACKS, type Track } from '../ipod/library';
import type { EqPreset, PlayerSnapshot, RepeatMode } from '../ipod/os';

interface SynthSongConfig {
  bpm: number;
  chords: number[][];     // MIDI note arrays per bar (4 bars)
  bass: number[];         // MIDI bass notes (16 steps)
  lead: number[];         // MIDI lead/arp notes (16 steps, 0 = rest)
  kick: number[];         // 16-step velocity 0..1
  snare: number[];        // 16-step velocity 0..1
  hat: number[];          // 16-step velocity 0..1
  leadWave: OscillatorType;
  padWave: OscillatorType;
  bassWave: OscillatorType;
  cutoff: number;
  swing?: number;
}

const SONGS: Record<NonNullable<Track['synthPreset']>, SynthSongConfig> = {
  'day-and-age': {
    bpm: 126,
    chords: [
      [58, 62, 65, 70], // Bb maj7
      [55, 58, 62, 67], // Gm7
      [60, 63, 67, 70], // Cm7
      [53, 57, 60, 65], // F maj
    ],
    bass: [46, 0, 46, 46, 43, 0, 43, 43, 48, 0, 48, 48, 41, 0, 41, 45],
    lead: [70, 74, 77, 74, 70, 74, 79, 77, 72, 75, 79, 75, 74, 72, 69, 65],
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.5, 0],
    snare: [0, 0, 0, 0, 0.85, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0.3],
    hat: [0.4, 0.25, 0.65, 0.25, 0.4, 0.25, 0.7, 0.3, 0.4, 0.25, 0.65, 0.25, 0.4, 0.35, 0.75, 0.4],
    leadWave: 'sawtooth',
    padWave: 'triangle',
    bassWave: 'sawtooth',
    cutoff: 2400,
  },
  'midnight-drive': {
    bpm: 112,
    chords: [
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64], // Fmaj7
      [48, 55, 60, 64], // C
      [55, 59, 62, 67], // G
    ],
    bass: [45, 45, 45, 45, 41, 41, 41, 41, 36, 36, 36, 36, 43, 43, 43, 43],
    lead: [76, 0, 72, 74, 76, 0, 79, 0, 72, 0, 76, 74, 71, 0, 67, 69],
    kick: [1, 0, 0, 0, 0, 0, 0.7, 0, 1, 0, 0, 0, 0, 0, 0.5, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0.3, 0, 0.55, 0, 0.3, 0, 0.55, 0.2, 0.3, 0, 0.55, 0, 0.3, 0.2, 0.6, 0.2],
    leadWave: 'sawtooth',
    padWave: 'sawtooth',
    bassWave: 'sawtooth',
    cutoff: 1650,
  },
  'tokyo-rain': {
    bpm: 84,
    chords: [
      [53, 57, 60, 64, 67], // Fmaj9
      [52, 55, 59, 62, 67], // Em7
      [50, 53, 57, 60, 64], // Dm9
      [48, 52, 55, 59, 62], // Cmaj9
    ],
    bass: [41, 0, 0, 41, 40, 0, 0, 38, 38, 0, 0, 36, 36, 0, 38, 0],
    lead: [76, 0, 74, 0, 72, 0, 0, 67, 72, 0, 74, 76, 0, 72, 69, 0],
    kick: [0.9, 0, 0, 0, 0, 0, 0.55, 0, 0.85, 0, 0.45, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.75, 0, 0, 0, 0, 0, 0, 0, 0.8, 0, 0, 0.2],
    hat: [0.35, 0.15, 0.45, 0.2, 0.35, 0.15, 0.5, 0.2, 0.35, 0.15, 0.45, 0.2, 0.35, 0.15, 0.5, 0.25],
    leadWave: 'sine',
    padWave: 'triangle',
    bassWave: 'sine',
    cutoff: 1200,
    swing: 0.12,
  },
  'golden-hour': {
    bpm: 104,
    chords: [
      [55, 59, 62, 66], // Gmaj7
      [52, 55, 59, 62], // Em7
      [48, 52, 55, 59], // Cmaj7
      [50, 54, 57, 62], // D
    ],
    bass: [43, 0, 43, 0, 40, 0, 40, 0, 36, 0, 36, 0, 38, 0, 38, 42],
    lead: [74, 71, 67, 71, 74, 76, 74, 71, 72, 71, 67, 64, 66, 69, 74, 0],
    kick: [0.9, 0, 0, 0.4, 0, 0, 0.8, 0, 0.9, 0, 0, 0, 0, 0, 0.5, 0],
    snare: [0, 0, 0, 0, 0.75, 0, 0, 0, 0, 0, 0, 0, 0.75, 0, 0, 0],
    hat: [0.35, 0.2, 0.5, 0.2, 0.35, 0.2, 0.5, 0.2, 0.35, 0.2, 0.5, 0.2, 0.35, 0.2, 0.5, 0.25],
    leadWave: 'triangle',
    padWave: 'sine',
    bassWave: 'triangle',
    cutoff: 2200,
  },
  'french-touch': {
    bpm: 122,
    chords: [
      [56, 60, 63, 67], // Abmaj7
      [58, 62, 65, 68], // Bb7
      [55, 58, 62, 65], // Gm7
      [60, 63, 67, 70], // Cm7
    ],
    bass: [44, 0, 44, 56, 46, 0, 46, 58, 43, 0, 43, 55, 48, 0, 46, 43],
    lead: [75, 0, 79, 75, 77, 0, 74, 0, 74, 77, 79, 0, 82, 79, 75, 0],
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0],
    hat: [0, 0.25, 0.8, 0.25, 0, 0.25, 0.8, 0.25, 0, 0.25, 0.8, 0.25, 0, 0.25, 0.85, 0.3],
    leadWave: 'sawtooth',
    padWave: 'sawtooth',
    bassWave: 'square',
    cutoff: 2600,
  },
  'orbital-drift': {
    bpm: 76,
    chords: [
      [50, 57, 62, 66], // Dadd9
      [47, 54, 59, 66], // Bm7
      [43, 50, 55, 62], // Gmaj7
      [45, 52, 57, 64], // A
    ],
    bass: [38, 0, 0, 0, 35, 0, 0, 0, 31, 0, 0, 0, 33, 0, 0, 0],
    lead: [74, 0, 0, 78, 0, 0, 76, 0, 71, 0, 0, 74, 0, 0, 73, 0],
    kick: [0.55, 0, 0, 0, 0, 0, 0, 0, 0.45, 0, 0, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0, 0, 0],
    hat: [0.15, 0, 0.2, 0, 0.15, 0, 0.25, 0, 0.15, 0, 0.2, 0, 0.15, 0, 0.25, 0],
    leadWave: 'sine',
    padWave: 'sine',
    bassWave: 'sine',
    cutoff: 1300,
  },
  'velvet-rhodes': {
    bpm: 94,
    chords: [
      [52, 55, 59, 62, 66], // Em9
      [57, 60, 64, 67, 71], // Am9
      [50, 54, 57, 60, 64], // D9
      [55, 59, 62, 66, 69], // Gmaj9
    ],
    bass: [40, 0, 0, 43, 45, 0, 0, 48, 38, 0, 0, 42, 43, 0, 45, 47],
    lead: [71, 0, 74, 76, 0, 79, 76, 0, 74, 71, 69, 0, 67, 0, 71, 0],
    kick: [0.8, 0, 0, 0, 0, 0, 0.5, 0, 0.75, 0, 0, 0.35, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0.7, 0, 0, 0.2, 0, 0, 0, 0, 0.7, 0, 0, 0],
    hat: [0.35, 0.15, 0.5, 0.2, 0.35, 0.15, 0.55, 0.2, 0.35, 0.15, 0.5, 0.2, 0.35, 0.2, 0.55, 0.25],
    leadWave: 'triangle',
    padWave: 'sine',
    bassWave: 'triangle',
    cutoff: 1750,
    swing: 0.1,
  },
  'pixel-arcade': {
    bpm: 134,
    chords: [
      [60, 64, 67], // C
      [57, 60, 64], // Am
      [53, 57, 60], // F
      [55, 59, 62], // G
    ],
    bass: [48, 48, 60, 48, 45, 45, 57, 45, 41, 41, 53, 41, 43, 43, 55, 43],
    lead: [72, 76, 79, 84, 81, 79, 76, 72, 77, 81, 84, 81, 79, 76, 74, 79],
    kick: [0.9, 0, 0, 0, 0.9, 0, 0, 0, 0.9, 0, 0, 0, 0.9, 0, 0.5, 0],
    snare: [0, 0, 0, 0, 0.85, 0, 0, 0, 0, 0, 0, 0, 0.85, 0, 0, 0.4],
    hat: [0.4, 0.2, 0.5, 0.2, 0.4, 0.2, 0.5, 0.2, 0.4, 0.2, 0.5, 0.2, 0.4, 0.2, 0.5, 0.3],
    leadWave: 'square',
    padWave: 'triangle',
    bassWave: 'square',
    cutoff: 3200,
  },
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Self-contained Web Audio multi-track synthesizer + real audio file player.
 */
export class MusicPlayer {
  tracks: Track[] = [...BUILTIN_TRACKS];
  currentIndex = 0;
  playing = false;
  volume = 0.72;
  elapsed = 0;
  private cachedAudioDuration = 0;
  private pendingSeekTarget: number | null = null;
  private pendingSeekUntil = 0;
  shuffle = false;
  repeat: RepeatMode = 'All';
  private useAudioFiles: boolean;
  private directAudioElement: boolean;
  private audioBasePath: string | null;
  private audioExtension: string | null;

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowEq: BiquadFilterNode | null = null;
  private highEq: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private audioEl: HTMLAudioElement | null = null;
  private audioSrcNode: MediaElementAudioSourceNode | null = null;
  private activeAudioMode = false;

  private stepTimer: number | null = null;
  private stepIdx = 0;
  private barIdx = 0;
  private lastTickPerf = 0;

  onChange?: () => void;

  constructor(opts?: {
    tracks?: Track[];
    useAudioFiles?: boolean;
    directAudioElement?: boolean;
    audioBasePath?: string;
    audioExtension?: string;
  }) {
    if (opts?.tracks && opts.tracks.length > 0) {
      this.tracks = [...opts.tracks];
    }
    this.useAudioFiles = opts?.useAudioFiles !== false;
    this.directAudioElement = Boolean(opts?.directAudioElement) || window.location.protocol === 'file:';
    this.audioBasePath = opts?.audioBasePath ?? null;
    this.audioExtension = opts?.audioExtension ?? null;
  }

  private ensureAudio() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();

      this.lowEq = this.ctx.createBiquadFilter();
      this.lowEq.type = 'lowshelf';
      this.lowEq.frequency.value = 140;

      this.highEq = this.ctx.createBiquadFilter();
      this.highEq.type = 'highshelf';
      this.highEq.frequency.value = 4200;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.55;

      // Subtle stereo-like slapback delay for warm lush music
      this.delayNode = this.ctx.createDelay(0.6);
      this.delayNode.delayTime.value = 0.24;
      this.delayGain = this.ctx.createGain();
      this.delayGain.gain.value = 0.16;

      this.lowEq.connect(this.highEq);
      this.highEq.connect(this.masterGain);
      this.highEq.connect(this.delayNode);
      this.delayNode.connect(this.delayGain);
      this.delayGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Noise buffer for snare & hi-hat
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 0.4, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  getSnapshot(): PlayerSnapshot {
    const t = this.tracks[this.currentIndex] ?? this.tracks[0];
    const usingEl = this.activeAudioMode && this.audioEl && t?.audioUrl;
    const elDur = usingEl && Number.isFinite(this.audioEl!.duration) && this.audioEl!.duration > 0
      ? this.audioEl!.duration
      : 0;
    if (elDur > 0) this.cachedAudioDuration = elDur;
    const dur = elDur > 0
      ? elDur
      : this.cachedAudioDuration > 0
        ? this.cachedAudioDuration
        : t?.duration ?? 180;
    let el = usingEl ? this.audioEl!.currentTime : this.elapsed;
    if (this.pendingSeekTarget !== null) {
      const now = performance.now();
      const caughtUp =
        usingEl &&
        !this.audioEl!.seeking &&
        Math.abs(this.audioEl!.currentTime - this.pendingSeekTarget) < 1.2;
      if (caughtUp || now > this.pendingSeekUntil) {
        this.pendingSeekTarget = null;
      } else {
        el = this.pendingSeekTarget;
      }
    }
    return {
      tracks: this.tracks,
      currentIndex: this.currentIndex,
      playing: this.playing,
      elapsed: el,
      duration: dur,
      volume: this.volume,
    };
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.55, this.ctx.currentTime, 0.02);
    }
    if (this.audioEl && this.directAudioElement) {
      this.audioEl.volume = this.volume;
    }
    this.onChange?.();
  }

  setEq(preset: EqPreset) {
    this.ensureAudio();
    if (!this.lowEq || !this.highEq || !this.ctx) return;
    const now = this.ctx.currentTime;
    let low = 0;
    let high = 0;
    if (preset === 'Bass Boost') {
      low = 7;
      high = 1;
    } else if (preset === 'Acoustic') {
      low = 2.5;
      high = 4.5;
    } else if (preset === 'Electronic') {
      low = 5.5;
      high = 5.0;
    } else if (preset === 'Late Night') {
      low = 3.0;
      high = -4.0;
    }
    this.lowEq.gain.setTargetAtTime(low, now, 0.04);
    this.highEq.gain.setTargetAtTime(high, now, 0.04);
  }

  addAudioFiles(files: FileList | File[]) {
    const arr = Array.from(files).filter((f) => f.type.startsWith('audio/') || /\.(mp3|wav|m4a|ogg|flac)$/i.test(f.name));
    if (arr.length === 0) return -1;
    const firstNewIdx = this.tracks.length;
    arr.forEach((file, i) => {
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const url = URL.createObjectURL(file);
      this.tracks.push({
        id: `custom-${Date.now()}-${i}`,
        title: cleanName,
        artist: 'Imported Track',
        album: 'My Library',
        genre: 'Local Audio',
        duration: 180,
        bpm: 120,
        artKey: cleanName,
        audioUrl: url,
      });
    });
    this.playTrack(firstNewIdx);
    return firstNewIdx;
  }

  playTrack(index: number) {
    const safeIdx = ((index % this.tracks.length) + this.tracks.length) % this.tracks.length;
    this.stopInternal(false);
    this.currentIndex = safeIdx;
    this.elapsed = 0;
    this.cachedAudioDuration = 0;
    this.pendingSeekTarget = null;
    this.stepIdx = 0;
    this.barIdx = 0;
    this.playing = true;
    this.startCurrent(true);
    this.onChange?.();
  }

  togglePlay() {
    if (this.playing) {
      this.playing = false;
      this.stopInternal(true);
    } else {
      this.playing = true;
      this.startCurrent(false);
    }
    this.onChange?.();
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    this.stopInternal(true);
    this.onChange?.();
  }

  seekTo(seconds: number) {
    const snap = this.getSnapshot();
    const maxT = Math.max(0, snap.duration - 0.25);
    const target = Math.max(0, Math.min(maxT, seconds));
    this.elapsed = target;
    this.pendingSeekTarget = target;
    this.pendingSeekUntil = performance.now() + 900;
    if (this.audioEl) {
      const track = this.tracks[this.currentIndex];
      if (track?.audioUrl) {
        const srcUrl = this.resolveTrackAudioUrl(track.audioUrl);
        const resolved = new URL(srcUrl, window.location.href).href;
        if (this.audioEl.src === resolved && Number.isFinite(target)) {
          const applySeek = () => {
            if (!this.audioEl || this.audioEl.src !== resolved) return;
            const t = this.pendingSeekTarget ?? this.elapsed;
            try {
              this.audioEl.currentTime = t;
            } catch {
              // ignore if audio metadata is not ready yet
            }
          };
          if (this.audioEl.readyState >= 1) {
            applySeek();
          } else {
            this.audioEl.addEventListener('loadedmetadata', applySeek, { once: true });
          }
        }
      }
    }
    this.onChange?.();
  }

  seekBy(deltaSeconds: number) {
    const snap = this.getSnapshot();
    this.seekTo(snap.elapsed + deltaSeconds);
  }

  nextTrack() {
    if (this.shuffle && this.tracks.length > 1) {
      let next = this.currentIndex;
      while (next === this.currentIndex) {
        next = Math.floor(Math.random() * this.tracks.length);
      }
      this.playTrack(next);
      return;
    }
    this.playTrack(this.currentIndex + 1);
  }

  prevTrack() {
    // Authentic iPod behavior: if >3s into song, restart song; otherwise jump to previous
    const snap = this.getSnapshot();
    if (snap.elapsed > 3.5) {
      this.playTrack(this.currentIndex);
    } else {
      this.playTrack(this.currentIndex - 1);
    }
  }

  shuffleAndPlay() {
    this.shuffle = true;
    const idx = Math.floor(Math.random() * this.tracks.length);
    this.playTrack(idx);
  }

  update(dt: number) {
    if (!this.playing) return;
    const track = this.tracks[this.currentIndex];
    if (!track) return;
    if (!this.activeAudioMode) {
      this.elapsed += dt;
      if (this.elapsed >= track.duration) {
        if (this.repeat === 'One') {
          this.playTrack(this.currentIndex);
        } else if (this.repeat === 'All' || this.currentIndex < this.tracks.length - 1) {
          this.nextTrack();
        } else {
          this.playing = false;
          this.stopInternal();
          this.onChange?.();
        }
      }
    }
  }

  private stopInternal(preservePosition = true) {
    if (preservePosition && this.activeAudioMode && this.audioEl) {
      if (Number.isFinite(this.audioEl.currentTime)) {
        this.elapsed = this.audioEl.currentTime;
      }
      if (Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0) {
        this.cachedAudioDuration = this.audioEl.duration;
      }
    }
    this.activeAudioMode = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  private resolveTrackAudioUrl(url: string): string {
    let out = url;
    if (this.audioBasePath && out.indexOf('./audio/') === 0) {
      out = this.audioBasePath + out.slice('./audio/'.length);
    }
    if (this.audioExtension && /\.mp3$/i.test(out)) {
      out = out.replace(/\.mp3$/i, this.audioExtension);
    }
    return out;
  }

  private startCurrent(resetPosition = false) {
    const track = this.tracks[this.currentIndex];
    if (!track) return;

    if (this.useAudioFiles && track.audioUrl) {
      this.activeAudioMode = true;
      const srcUrl = this.resolveTrackAudioUrl(track.audioUrl);
      if (!this.audioEl) {
        this.audioEl = new Audio();
        this.audioEl.preload = 'auto';
        this.audioEl.setAttribute('playsinline', '');
        this.audioEl.addEventListener('ended', () => {
          if (this.repeat === 'One') this.playTrack(this.currentIndex);
          else this.nextTrack();
        });
        this.audioEl.addEventListener('error', () => {
          // Seamless fallback to Web Audio synth if packaged asset is unavailable
          if (this.playing && this.activeAudioMode) {
            this.activeAudioMode = false;
            this.ensureAudio();
            this.startSynthForTrack(this.tracks[this.currentIndex]);
          }
        });
        if (!this.directAudioElement) {
          this.ensureAudio();
          this.audioEl.crossOrigin = 'anonymous';
          if (this.ctx && this.lowEq) {
            this.audioSrcNode = this.ctx.createMediaElementSource(this.audioEl);
            this.audioSrcNode.connect(this.lowEq);
          }
        }
      }
      if (this.directAudioElement) {
        this.audioEl.volume = this.volume;
      } else {
        this.ensureAudio();
      }
      const resolved = new URL(srcUrl, window.location.href).href;
      if (this.audioEl.src !== resolved) {
        const resumeAt = resetPosition ? 0 : this.elapsed;
        this.audioEl.src = srcUrl;
        if (resumeAt > 0.2) {
          const seekOnce = () => {
            if (this.audioEl && this.audioEl.src === resolved) {
              try {
                this.audioEl.currentTime = Math.min(resumeAt, Math.max(0, (this.audioEl.duration || resumeAt) - 0.25));
              } catch {
                // ignore
              }
            }
          };
          this.audioEl.addEventListener('loadedmetadata', seekOnce, { once: true });
        } else {
          this.audioEl.currentTime = 0;
        }
      } else if (resetPosition) {
        this.audioEl.currentTime = 0;
      } else if (Math.abs(this.audioEl.currentTime - this.elapsed) > 0.5) {
        this.audioEl.currentTime = this.elapsed;
      }
      const p = this.audioEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (this.playing && this.activeAudioMode) {
            this.activeAudioMode = false;
            this.ensureAudio();
            this.startSynthForTrack(track);
          }
        });
      }
      return;
    }

    this.ensureAudio();
    this.startSynthForTrack(track);
  }

  private startSynthForTrack(track: Track | undefined) {
    if (!track || !this.ctx || !this.lowEq) return;
    this.activeAudioMode = false;
    const song = SONGS[track.synthPreset ?? 'day-and-age'];
    const stepMs = (60 / song.bpm / 4) * 1000;
    this.lastTickPerf = performance.now();

    const triggerStep = () => {
      if (!this.playing || !this.ctx || !this.lowEq) return;
      const now = this.ctx.currentTime + 0.015;
      const step = this.stepIdx % 16;
      const bar = this.barIdx % song.chords.length;

      // Chord pad on beat 1 of every bar (and gentle re-articulation on step 8)
      if (step === 0 || step === 8) {
        const chord = song.chords[bar];
        const dur = step === 0 ? (60 / song.bpm) * 2.1 : (60 / song.bpm) * 1.8;
        this.playChord(chord, now, dur, song.padWave, song.cutoff * 0.72, step === 0 ? 0.11 : 0.075);
      }

      // Bassline
      const bassNote = song.bass[step];
      if (bassNote > 0) {
        this.playNote(midiToHz(bassNote), now, (60 / song.bpm) * 0.45, song.bassWave, song.cutoff * 0.55, 0.22);
      }

      // Lead / Arp melody (with subtle octave variation on alternating bars)
      const leadNote = song.lead[step];
      if (leadNote > 0) {
        const shift = bar === 2 && step % 4 === 0 ? 12 : 0;
        this.playNote(midiToHz(leadNote + shift), now, (60 / song.bpm) * 0.34, song.leadWave, song.cutoff, 0.12);
      }

      // Drums
      const kVel = song.kick[step];
      if (kVel > 0) this.playKick(now, kVel * 0.42);
      const sVel = song.snare[step];
      if (sVel > 0) this.playSnare(now, sVel * 0.24);
      const hVel = song.hat[step];
      if (hVel > 0) this.playHat(now, hVel * 0.09);

      this.stepIdx++;
      if (this.stepIdx % 16 === 0) this.barIdx++;
      this.lastTickPerf = performance.now();
    };

    triggerStep();
    this.stepTimer = window.setInterval(triggerStep, stepMs);
  }

  private playChord(
    notes: number[],
    time: number,
    dur: number,
    wave: OscillatorType,
    cutoff: number,
    vol: number
  ) {
    if (!this.ctx || !this.lowEq) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, time);
    filter.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol / Math.max(1, notes.length * 0.55), time + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    filter.connect(gain);
    gain.connect(this.lowEq);

    for (const m of notes) {
      const osc = this.ctx.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime(midiToHz(m), time);
      osc.detune.value = (Math.random() - 0.5) * 6;
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.04);
    }
  }

  private playNote(
    freq: number,
    time: number,
    dur: number,
    wave: OscillatorType,
    cutoff: number,
    vol: number
  ) {
    if (!this.ctx || !this.lowEq) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.4, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(220, cutoff * 0.45), time + dur);
    filter.Q.value = 1.6;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.lowEq);

    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private playKick(time: number, vol: number) {
    if (!this.ctx || !this.lowEq) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.lowEq);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playSnare(time: number, vol: number) {
    if (!this.ctx || !this.lowEq || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1100;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.lowEq);
    src.start(time);
    src.stop(time + 0.16);
  }

  private playHat(time: number, vol: number) {
    if (!this.ctx || !this.lowEq || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.lowEq);
    src.start(time);
    src.stop(time + 0.055);
  }
}
