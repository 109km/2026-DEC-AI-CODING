// Surface tire audio (gravel/dirt crunch, deep mud churn, river splash, wet asphalt hiss)
// plus ambient valley rain patter (naturally muffled inside the Jeep cabin and silenced in tunnels).
import { clamp } from '../../core/math.js';
import { ramp } from '../spatial.js';

export function createSurfaceAudio(graph) {
  const { buffers, buses, filter, gain, loop } = graph;

  // 1. Tire surface texture loop -> rolling bus
  const tireGain = gain(0, buses.rolling);
  const tireBP = filter('bandpass', 1000, 0.85, tireGain);
  loop(buffers.roarA, tireBP, { offset: 0.7 });

  // 2. Water / wet-road bright spray hiss -> rolling bus
  const splashGain = gain(0, buses.rolling);
  const splashBP = filter('bandpass', 2100, 0.65, splashGain);
  loop(buffers.hiss, splashBP, { offset: 1.9 });

  // 3. Ambient rain patter (body + crisp droplets) -> wind/ambience bus (muffled in cabin & tunnels!)
  const rainGain = gain(0, buses.wind);
  const rainBright = filter('bandpass', 2600, 0.55, rainGain);
  const rainBody = filter('lowpass', 520, 0.7, rainGain);
  loop(buffers.hiss, rainBright, { offset: 3.1 });
  loop(buffers.windB, rainBody, { offset: 1.3 });

  return {
    update(S) {
      const now = S.now;
      const tau = S.tau;
      const absV = Math.abs(S.v);
      const surf = S.surfaceId ?? 'asphalt';
      const rain = S.rain ?? 0;
      const wet = S.wetness ?? 0;
      const spd = clamp(absV / 22, 0, 1.2);

      // Surface-specific tire acoustics
      let tGain = 0, tFreq = 1000, tQ = 0.85;
      let sGain = 0, sFreq = 2100;
      if (absV > 0.6) {
        if (surf === 'dirt') {
          tGain = 0.22 * spd; tFreq = 980 + spd * 520; tQ = 0.75;
        } else if (surf === 'mud') {
          tGain = 0.30 * Math.min(1, absV / 10); tFreq = 380 + spd * 240; tQ = 1.45;
          sGain = 0.08 * Math.min(1, absV / 12); sFreq = 1450;
        } else if (surf === 'water') {
          tGain = 0.16 * Math.min(1, absV / 10); tFreq = 540; tQ = 0.9;
          sGain = 0.28 * Math.min(1.2, absV / 9); sFreq = 2200 + spd * 700;
        } else if (surf === 'rock') {
          tGain = 0.18 * spd; tFreq = 1350 + spd * 420; tQ = 1.05;
        } else if (surf === 'grass') {
          tGain = 0.11 * spd; tFreq = 1280 + spd * 300; tQ = 0.7;
        } else if (wet > 0.18) {
          // Wet asphalt road spray hiss
          sGain = 0.16 * wet * spd; sFreq = 2400 + spd * 600;
        }
      }

      ramp(tireGain.gain, tGain, now, tau);
      ramp(tireBP.frequency, tFreq, now, tau);
      ramp(tireBP.Q, tQ, now, tau);
      ramp(splashGain.gain, sGain, now, tau);
      ramp(splashBP.frequency, sFreq, now, tau);

      // Ambient rain patter (quiet inside stone tunnels; softer & warmer inside driver's cabin)
      const outsideRain = rain * (1 - clamp(S.tunnel * 1.4, 0, 1));
      const rLevel = outsideRain > 0.02 ? (0.06 + outsideRain * 0.22) * (S.interior ? 0.62 : 1.0) : 0;
      ramp(rainGain.gain, rLevel, now, tau * 1.5);
    },
  };
}
