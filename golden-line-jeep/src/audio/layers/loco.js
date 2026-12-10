// Jeep Wrangler 3.6L V6 4x4 engine voice: smooth multi-harmonic internal combustion purr with
// simulated automatic gear shifts, throttle/grade load warmth, Doppler shift and tunnel resonance.
import { Vector3 } from 'three/webgpu';
import { JEEP_ANCHORS } from '../../train/consist.js';
import { relate, attenuate, airCutoff, occlusionCutoff, dopplerFactor, ramp } from '../spatial.js';

export function createLoco(graph, { consist }) {
  const { audio, buffers } = graph;
  const bus = graph.buses.loco;

  const pan = graph.panner(bus);
  const tone = graph.filter('lowpass', 1800, 0.7, pan);
  const level = graph.gain(0, tone);

  // V6 firing harmonics: 3 firing strokes per crank revolution (fundamental + 1.5x + 2x warmth)
  const makeOsc = (type, freq, gainVal, filterHz) => {
    const g = graph.gain(gainVal, level);
    const f = graph.filter('lowpass', filterHz, 0.9, g);
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(f);
    osc.start(0);
    return { osc, gain: g, filter: f };
  };

  const primary = makeOsc('sawtooth', 52, 0.22, 340);
  const sub = makeOsc('triangle', 26, 0.28, 180);
  const harmonic = makeOsc('sawtooth', 104, 0.08, 620);

  // Warm exhaust & intake rumble texture from the shared low rumble loop
  const exhaustGain = graph.gain(0, level);
  const exhaustFilter = graph.filter('bandpass', 130, 1.4, exhaustGain);
  const exhaustLoop = graph.loop(buffers.rumble, exhaustFilter, 0.6, 1.0);

  const rel = {};
  const anchor = new Vector3();
  const state = { effort: 0.45, doppler: 1, rpm: 900 };

  /** Map vehicle speed (m/s) across a smooth 6-speed automatic gearbox to engine RPM (750..3600). */
  function rpmForSpeed(v, effort) {
    const kmh = v * 3.6;
    if (kmh < 2) return 760 + effort * 120;
    const gear = kmh < 24 ? 1 : kmh < 46 ? 2 : kmh < 72 ? 3 : kmh < 102 ? 4 : 5;
    const ratios = [0, 3.8, 2.45, 1.72, 1.26, 0.94];
    const base = 780 + kmh * 26 * ratios[gear];
    return Math.max(820, Math.min(3800, base + effort * 260));
  }

  function update(S) {
    const targetEffort = Math.max(0.15, Math.min(1, 0.38 + S.accel * 0.16 + S.grade * 18 + (S.v / 36) * 0.25));
    state.effort += (targetEffort - state.effort) * (S.fresh ? 1 : 1 - Math.exp(-S.dt / 0.35));

    const targetRpm = rpmForSpeed(S.v, state.effort);
    state.rpm += (targetRpm - state.rpm) * (S.fresh ? 1 : 1 - Math.exp(-S.dt / 0.25));

    consist.localToWorld(0, ...JEEP_ANCHORS.engine, anchor);
    relate(S.listener, anchor.x, anchor.y, anchor.z, rel);
    const L = S.listener;
    const f = consist.vehicles[0].forward;
    state.doppler = S.interior ? 1 : dopplerFactor(-((f.x * S.v - L.vx) * rel.ux + (f.y * S.v - L.vy) * rel.uy + (f.z * S.v - L.vz) * rel.uz));

    // V6 firing frequency = (RPM / 60) * 3
    const firingHz = (state.rpm / 60) * 3 * state.doppler;
    ramp(primary.osc.frequency, firingHz, S.now, 0.05);
    ramp(sub.osc.frequency, firingHz * 0.5, S.now, 0.05);
    ramp(harmonic.osc.frequency, firingHz * 1.5, S.now, 0.05);
    ramp(primary.filter.frequency, 240 + state.effort * 340 + (state.rpm / 3800) * 260, S.now, 0.08);
    ramp(exhaustFilter.frequency, 85 + (state.rpm / 3800) * 140, S.now, 0.1);
    ramp(exhaustLoop.playbackRate, (0.75 + (state.rpm / 3800) * 0.85) * state.doppler, S.now, 0.08);

    const idleMix = S.v < 0.2 ? 0.55 : 0.72 + 0.42 * state.effort;
    const distGain = S.interior ? 0.26 : attenuate(rel.d, 13, 1.35) * 0.85 + 0.012;
    const gain = distGain * idleMix * S.hidden[0] * (1 + 0.32 * S.tunnel);
    const cutoff = Math.min(occlusionCutoff(S.hidden[0]), airCutoff(rel.d, rel.front, 30, 520) * (0.45 + 0.55 * state.effort));

    ramp(level.gain, gain, S.now, S.tau);
    ramp(exhaustGain.gain, 0.42 + 0.35 * state.effort, S.now, 0.1);
    ramp(tone.frequency, Math.max(420, S.interior ? 760 : cutoff), S.now, S.tau);
    ramp(pan.pan, S.interior ? rel.pan * 0.35 : rel.pan, S.now, S.tau);
  }

  return {
    update,
    reset() {},
    cancel() {},
    requeue() {},
    state,
    get scheduled() { return 0; },
  };
}
