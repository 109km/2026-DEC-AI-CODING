// Continuous rubber-on-asphalt tire road noise & air rush for the Jeep Wrangler, plus subtle
// resonant hum when crossing stone viaducts and river bridges.
import { relate, attenuate, airCutoff, occlusionCutoff, dopplerFactor, ramp } from '../spatial.js';

export function createRolling(graph, { consist }) {
  const { buffers } = graph;
  const bus = graph.buses.rolling;

  const air = graph.filter('lowpass', 6500, 0.6, bus);
  const level = graph.gain(0, air);
  const centre = graph.panner(level);

  // Low asphalt rumble from chunky all-terrain tires
  const rumbleGain = graph.gain(0, centre);
  const rumbleTone = graph.filter('lowpass', 185, 0.75, rumbleGain);
  const rumble = graph.loop(buffers.rumble, rumbleTone, 0.4);

  // Stone viaduct / bridge hollow road resonance
  const bridgeGain = graph.gain(0, centre);
  const bridgeTone = graph.filter('bandpass', 118, 2.8, bridgeGain);
  graph.loop(buffers.rumble, bridgeTone, 4.9, 1.07);

  // Tire tread on asphalt mid-band hiss & road grain
  const tireGain = graph.gain(0, centre);
  const tireTone = graph.filter('bandpass', 640, 0.65, tireGain);
  const tireLoop = graph.loop(buffers.roarA, tireTone, 0.9);

  // Slipstream air rush over the upright Jeep windshield
  const rushGain = graph.gain(0, centre);
  const rushLP = graph.filter('lowpass', 4200, 0.7, rushGain);
  const rushHP = graph.filter('highpass', 1100, 0.7, rushLP);
  graph.loop(buffers.hiss, rushHP, 1.1);

  const rel = {};

  function update(S) {
    const L = S.listener;
    const v = consist.vehicles[0];
    relate(L, v.position.x, v.position.y + 0.5, v.position.z, rel);
    const hide = S.hidden[0];
    let gain = (attenuate(rel.d, 10, 1.35) * 0.75 + 0.008) * hide;
    let pan = rel.pan;
    let cutoff = Math.min(occlusionCutoff(hide), airCutoff(rel.d, rel.front, 24, 650));
    let doppler = dopplerFactor(-((v.forward.x * S.v - L.vx) * rel.ux + (v.forward.y * S.v - L.vy) * rel.uy + (v.forward.z * S.v - L.vz) * rel.uz));
    if (S.interior) {
      gain = 0.34;
      pan = 0;
      cutoff = 2400;
      doppler = 1;
    }
    gain *= 1 + 0.42 * S.tunnel;

    const v18 = S.v / 18;
    const speed = S.v < 0.3 ? 0 : Math.min(1.5, v18 ** 1.25);
    ramp(level.gain, gain, S.now, S.tau);
    ramp(centre.pan, pan * 0.85, S.now, S.tau);
    ramp(air.frequency, cutoff, S.now, S.tau);

    const moving = S.tau < 0.05 ? S.tau : 0.12;
    ramp(rumbleGain.gain, 0.52 * speed, S.now, moving);
    ramp(rumbleTone.frequency, 110 + 85 * v18, S.now, 0.2);
    ramp(tireGain.gain, 0.34 * speed, S.now, moving);
    ramp(rushGain.gain, 0.045 * speed * speed * (1 + 0.35 * S.tunnel), S.now, moving);
    ramp(bridgeGain.gain, 1.35 * speed * S.bridge, S.now, 0.25);

    const rate = (0.78 + 0.25 * Math.min(2, v18)) * doppler;
    ramp(tireLoop.playbackRate, rate, S.now, 0.08);
    ramp(rumble.playbackRate, (0.86 + 0.16 * Math.min(2, v18)) * doppler, S.now, 0.1);
  }

  return { update };
}
