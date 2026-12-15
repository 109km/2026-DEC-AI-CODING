// Cozy rhythm sequencer for the 7-Cat Wooden Fish Band auto-play concerts

export class BandSequencer {
  constructor({ onNote, onStop } = {}) {
    this.onNote = onNote;
    this.onStop = onStop;
    this.song = null;
    this.playing = false;
    this.tempoScale = 1.0;
    this.currentStep = 0;
    this.stepTimer = null;
  }

  setSong(song) {
    const wasPlaying = this.playing;
    this.stop(false);
    this.song = song;
    this.currentStep = 0;
    if (wasPlaying && song) {
      this.play();
    }
  }

  setTempoScale(scale) {
    this.tempoScale = Math.max(0.5, Math.min(1.6, scale || 1.0));
    if (this.playing) {
      this._scheduleNext();
    }
  }

  play() {
    if (!this.song) return;
    if (this.playing) return;
    this.playing = true;
    this._fireCurrentStep();
    this._scheduleNext();
  }

  pause() {
    this.playing = false;
    if (this.stepTimer) {
      clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
  }

  stop(notify = true) {
    this.pause();
    this.currentStep = 0;
    if (notify) this.onStop?.();
  }

  _stepDurationMs() {
    const bpm = (this.song?.bpm || 112) * this.tempoScale;
    // 1 step = 1 eighth note (half a beat)
    return Math.max(95, Math.round((60000 / bpm) / 2));
  }

  _fireCurrentStep() {
    if (!this.song) return;
    const step = this.currentStep;
    const stepSec = this._stepDurationMs() / 1000;
    const matching = this.song.notes.filter(([s]) => s === step);
    for (const entry of matching) {
      const noteIdx = entry[1];
      const octave = entry[2] ?? 0;
      const durSteps = entry[3] ?? 2;
      const durationSec = Math.max(0.32, Math.min(1.05, durSteps * stepSec * 1.15));
      // Subtle musical downbeat accent on beat 1 (step % 8 === 0)
      const velocity = step % 8 === 0 ? 0.96 : 0.84;
      this.onNote?.(noteIdx, { step, octave, durationSec, velocity, song: this.song });
    }
  }

  _scheduleNext() {
    if (this.stepTimer) clearTimeout(this.stepTimer);
    if (!this.playing || !this.song) return;
    this.stepTimer = window.setTimeout(() => {
      if (!this.playing || !this.song) return;
      this.currentStep = (this.currentStep + 1) % (this.song.totalSteps || 64);
      this._fireCurrentStep();
      this._scheduleNext();
    }, this._stepDurationMs());
  }
}
