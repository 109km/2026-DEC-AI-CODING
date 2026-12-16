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

function buildLiturgicalCycle({ includeOpeningBowl = false } = {}) {
  const steps = [];

  // 1. 起磬 — Opening Invocation Bowl (only on the very first verse when Auto-Chant begins)
  if (includeOpeningBowl) {
    steps.push({ instrument: 'bowl', velocity: 0.92, delayAfterMs: 4200, phase: 'opening_bowl' });
  }

  // 2. 起鱼 — 3 unhurried wooden fish knocks emerging softly from the bronze ring
  steps.push({ instrument: 'fish', velocity: 0.76, delayAfterMs: 1550, phase: 'qiyu' });
  steps.push({ instrument: 'fish', velocity: 0.84, delayAfterMs: 1350, phase: 'qiyu' });
  steps.push({ instrument: 'fish', velocity: 0.90, delayAfterMs: 1200, phase: 'qiyu' });

  // 3. 静心正行 — 16 calm breath-paced wooden fish knocks (~53.5 BPM, matching the serene bowl tempo)
  for (let i = 0; i < 16; i++) {
    const mod = i % 4;
    const velocity = mod === 0 ? 0.94 : mod === 2 ? 0.88 : mod === 1 ? 0.84 : 0.82;
    steps.push({ instrument: 'fish', velocity, delayAfterMs: 1120, phase: 'steady' });
  }

  // 4. 煞板收尾 — Traditional closing deceleration (3 widening knocks preparing for stillness)
  steps.push({ instrument: 'fish', velocity: 0.88, delayAfterMs: 1320, phase: 'shaban' });
  steps.push({ instrument: 'fish', velocity: 0.82, delayAfterMs: 1560, phase: 'shaban' });
  steps.push({ instrument: 'fish', velocity: 0.78, delayAfterMs: 1250, phase: 'shaban' });

  // 5. 收磬止静 — Solemn closing Alms Bowl + 6.8s stillness letting the 8–10.5s bronze ring dissolve naturally
  steps.push({ instrument: 'bowl', velocity: 0.95, delayAfterMs: 6800, phase: 'closing_bowl' });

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
  }

  start() {
    this.stop();
    this.running = true;
    this.cycleIndex = 0;
    this.steps = buildLiturgicalCycle({ includeOpeningBowl: true });
    this.cursor = 0;
    // Brief poised breath before the monk strikes the opening Alms Bowl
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
    if (this.cursor >= this.steps.length) {
      this.cycleIndex += 1;
      // Subsequent cycles flow naturally from the closing bowl straight into 起鱼 (no double bowl!)
      this.steps = buildLiturgicalCycle({ includeOpeningBowl: false });
      this.cursor = 0;
    }

    const step = this.steps[this.cursor++];
    this.onStrike?.(step);

    // Subtle organic wrist feel (±22ms on calm steady knocks, poised exactness on bowls)
    const jitter = step.phase === 'steady' ? Math.round((Math.random() - 0.5) * 44) : 0;
    const waitMs = Math.max(400, step.delayAfterMs + jitter);
    this.timer = window.setTimeout(() => this._tick(), waitMs);
  }
}
