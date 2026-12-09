/**
 * Authentic iPod Classic piezoelectric Click Wheel tick + tactile dome button sound.
 */
export class ClickerAudio {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Iconic crisp piezo "tick" emitted on every Click Wheel scroll detent.
   */
  tick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Short filtered noise burst + high piezo ping
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    const jitter = 0.96 + Math.random() * 0.08;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(3400 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(1150 * jitter, now + 0.007);

    filter.type = 'bandpass';
    filter.frequency.value = 2600 * jitter;
    filter.Q.value = 2.4;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.0012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.012);
  }

  /**
   * Tactile mechanical dome switch click when pressing MENU, Prev, Next, Play, or Center.
   */
  buttonPress() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.016);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.0018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.024);

    // Subtle crisp top snap
    this.tick();
  }
}
