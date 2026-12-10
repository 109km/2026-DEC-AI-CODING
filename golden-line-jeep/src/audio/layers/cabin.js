// Inside the Jeep Wrangler cabin: warm enclosed road hum and gentle wind hush around the upright
// windshield and hardtop seals.
import { ramp } from '../spatial.js';

export function createCabin(graph) {
  const { buffers } = graph;
  const room = graph.gain(0, graph.buses.cabin);

  const bed = (buffer, type, frequency, q, offset, rate = 1) => {
    const gain = graph.gain(0, room);
    const tone = graph.filter(type, frequency, q, gain);
    graph.loop(buffer, tone, offset, rate);
    return gain;
  };
  const floor = bed(buffers.rumble, 'lowpass', 155, 0.85, 2.2, 1.05);
  const seep = bed(buffers.hiss, 'bandpass', 1200, 0.6, 2.9);
  const hush = bed(buffers.windB, 'lowpass', 460, 0.7, 8.2);

  function update(S) {
    ramp(room.gain, S.interior ? 1 : 0, S.now, S.tau < 0.05 ? S.tau : 0.03);
    const v18 = Math.min(1.7, S.v / 18);
    const speed = v18 ** 1.15;
    const bore = 1 + 0.35 * S.tunnel;
    ramp(floor.gain, 0.18 * speed * bore, S.now, 0.12);
    ramp(seep.gain, (0.012 + 0.026 * speed * speed) * (1 + 0.6 * S.tunnel), S.now, 0.2);
    ramp(hush.gain, 0.035 + 0.03 * speed, S.now, 0.25);
  }

  return { update, onJoint() {} };
}
