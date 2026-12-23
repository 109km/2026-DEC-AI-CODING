/**
 * Calm Buddhist Temple Liturgical Percussion Rhythm (静心慢板 · 木鱼与长音颂钵和谐板眼)
 *
 * Harmonized meditative cadence where the slow, breath-paced wooden fish (~53.5 BPM)
 * matches the deep 8–10.5s bronze resonance of the Alms Bowl:
 *   1. 起磬 (Opening Bowl):   1 solemn Alms Bowl strike, blooming freely for 4.2s before wood enters
 *   2. 起鱼 (Qi-Yu, 3 beats): 3 unhurried gathering knocks smoothly settling into calm pulse (1550 -> 1350 -> 1200 ms)
 *   3. 静心正行 (慢板念诵):    16 calm, breath-paced wooden fish knocks (1120 ms / ~53.5 BPM, soft 4-beat breathing)
 *   4. 煞板收尾 (Sha-Ban):    3 gracefully widening closing knocks (1320 -> 1560 -> 1250 ms)
 *   5. 收磬止静 (Closing):    1 solemn Alms Bowl strike + 6.8s tranquil stillness as the 8–10.5s ring dissolves,
 *                             then seamlessly begins the next Qi-Yu verse.
 */

function buildLiturgicalCycle({
  includeOpeningBowl = false,
  fishEnabled = true,
  fishBpm = 54,
  bowlEnabled = true,
  bowlEvery = 12,
} = {}) {
  const steps = [];
  const bpm = Math.max(20, Math.min(60, Number(fishBpm) || 54));
  const steadyMs = Math.round(60000 / bpm);
  const count = Math.max(2, Math.min(24, Math.round(Number(bowlEvery) || 12)));

  // Solo Alms Bowl mode (Wooden Fish turned off)
  if (!fishEnabled && bowlEnabled) {
    const bowlGapMs = Math.max(4000, Math.min(30000, count * 1000));
    steps.push({ instrument: 'bowl', velocity: 0.94, delayAfterMs: bowlGapMs, phase: 'solo_bowl' });
    return steps;
  }

  // Solo Wooden Fish mode (Alms Bowl turned off)
  if (fishEnabled && !bowlEnabled) {
    for (let i = 0; i < 8; i++) {
      const mod = i % 4;
      const velocity = mod === 0 ? 0.94 : mod === 2 ? 0.88 : mod === 1 ? 0.84 : 0.82;
      steps.push({ instrument: 'fish', velocity, delayAfterMs: steadyMs, phase: 'steady' });
    }
    return steps;
  }

  // Both off -> idle
  if (!fishEnabled && !bowlEnabled) {
    return steps;
  }

  // 1. 起磬 — Opening Invocation Bowl (only on the very first verse when Auto-Chant begins)
  if (includeOpeningBowl) {
    const openPause = Math.max(1600, Math.min(4200, Math.round(steadyMs * 2.8)));
    steps.push({ instrument: 'bowl', velocity: 0.92, delayAfterMs: openPause, phase: 'opening_bowl' });
  }

  // 2. 起鱼 + 静心正行 + 煞板 — Total `count` wooden fish knocks smoothly matched to player's BPM & bowl rate
  if (count >= 8) {
    // Graceful temple opening (2 knocks) -> steady core (count - 4 knocks) -> widening closing (2 knocks)
    steps.push({ instrument: 'fish', velocity: 0.78, delayAfterMs: Math.round(steadyMs * 1.25), phase: 'qiyu' });
    steps.push({ instrument: 'fish', velocity: 0.86, delayAfterMs: Math.round(steadyMs * 1.1), phase: 'qiyu' });
    const coreCount = count - 4;
    for (let i = 0; i < coreCount; i++) {
      const mod = i % 4;
      const velocity = mod === 0 ? 0.94 : mod === 2 ? 0.88 : mod === 1 ? 0.84 : 0.82;
      steps.push({ instrument: 'fish', velocity, delayAfterMs: steadyMs, phase: 'steady' });
    }
    steps.push({ instrument: 'fish', velocity: 0.86, delayAfterMs: Math.round(steadyMs * 1.15), phase: 'shaban' });
    steps.push({ instrument: 'fish', velocity: 0.80, delayAfterMs: Math.round(steadyMs * 1.1), phase: 'shaban' });
  } else {
    for (let i = 0; i < count; i++) {
      const mod = i % 2;
      const velocity = mod === 0 ? 0.92 : 0.84;
      steps.push({ instrument: 'fish', velocity, delayAfterMs: steadyMs, phase: 'steady' });
    }
  }

  // 3. 收磬止静 — Closing Alms Bowl with natural breathing sustain scaled smoothly to tempo
  const closingPause = Math.max(2200, Math.min(6400, Math.round(steadyMs * (count >= 8 ? 3.8 : 2.6))));
  steps.push({ instrument: 'bowl', velocity: 0.95, delayAfterMs: closingPause, phase: 'closing_bowl' });

  return steps;
}

export class MonkRhythmSequencer {
  constructor({ onStrike }) {
    this.onStrike = onStrike;
    this.running = false;
    this.timer = null;
    this.steps = [];
    this.cursor = 0;
    this.cycleIndex = 0;
    this.config = {
      fishEnabled: true,
      fishBpm: 54,
      bowlEnabled: true,
      bowlEvery: 12,
    };
  }

  setConfig(patch = {}) {
    const prev = this.config;
    const next = {
      fishEnabled: patch.fishEnabled !== undefined ? Boolean(patch.fishEnabled) : prev.fishEnabled,
      fishBpm: patch.fishBpm !== undefined ? Math.max(20, Math.min(60, Number(patch.fishBpm) || 54)) : prev.fishBpm,
      bowlEnabled: patch.bowlEnabled !== undefined ? Boolean(patch.bowlEnabled) : prev.bowlEnabled,
      bowlEvery: patch.bowlEvery !== undefined ? Math.max(2, Math.min(24, Number(patch.bowlEvery) || 12)) : prev.bowlEvery,
    };
    const changed =
      next.fishEnabled !== prev.fishEnabled ||
      next.fishBpm !== prev.fishBpm ||
      next.bowlEnabled !== prev.bowlEnabled ||
      next.bowlEvery !== prev.bowlEvery;
    this.config = next;
    if (!changed || !this.running) return;

    // Live-apply updated rate cleanly on the next beat without jarring double-knocks
    this.steps = buildLiturgicalCycle({ ...this.config, includeOpeningBowl: false });
    this.cursor = 0;
    if (this.steps.length === 0) {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    } else if (!this.timer) {
      this.timer = window.setTimeout(() => this._tick(), 260);
    }
  }

  start() {
    this.stop();
    this.running = true;
    this.cycleIndex = 0;
    this.steps = buildLiturgicalCycle({ ...this.config, includeOpeningBowl: true });
    this.cursor = 0;
    if (this.steps.length === 0) return;
    // Brief poised breath before the monk strikes the opening Alms Bowl / Wooden Fish
    this.timer = window.setTimeout(() => this._tick(), 180);
  }

  stop() {
    this.running = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  _tick() {
    if (!this.running) return;
    if (this.steps.length === 0) return;
    if (this.cursor >= this.steps.length) {
      this.cycleIndex += 1;
      // Subsequent cycles flow naturally from the closing bowl straight into the next verse
      this.steps = buildLiturgicalCycle({ ...this.config, includeOpeningBowl: false });
      this.cursor = 0;
      if (this.steps.length === 0) return;
    }

    const step = this.steps[this.cursor++];
    this.onStrike?.(step);

    // Subtle organic wrist feel (±18ms on steady knocks, poised exactness on bowls)
    const jitter = step.phase === 'steady' ? Math.round((Math.random() - 0.5) * 36) : 0;
    const waitMs = Math.max(380, step.delayAfterMs + jitter);
    this.timer = window.setTimeout(() => this._tick(), waitMs);
  }
}
