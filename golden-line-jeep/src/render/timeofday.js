// Continuous 24-hour day/night cycle: Midnight -> Pre-dawn -> Misty Dawn -> Sunrise -> Morning ->
// Midday -> Afternoon -> Golden Hour -> Sunset -> Dusk -> Blue Hour -> Starry Night -> Midnight.
// Every lighting, sky, haze, star, and lamp parameter interpolates smoothly modulo 24 hours.
import * as THREE from 'three/webgpu';
import { clamp, lerp, smoothstep } from '../core/math.js';

const COLOR_KEYS = [
  'sunColor', 'skyZenith', 'skyMid', 'skyHorizonSun', 'skyHorizonAway', 'skyGlow',
  'fogSun', 'fogAway', 'hemiSky', 'hemiGround', 'cloudLit', 'cloudShade',
];

// Full 24-hour periodic keyframes (hour in 0..24; hour 24 wraps identically to hour 0).
const KEYS = [
  { // 00:00 Midnight — deep starry sky & cool silver-blue moonlight
    hour: 0.0, sunElevation: -18.0, sunIntensity: 0.28, hemiIntensity: 0.94, groundFill: 1.0, fogDensity: 0.00017, valleyDensity: 0.0014,
    exposure: 1.84, lamps: 1.0, cloudAmount: 0.36, glow: 0.14, stars: 1.0,
    sunColor: 0x8094d6, skyZenith: 0x0b142e, skyMid: 0x19274c, skyHorizonSun: 0x2b365a, skyHorizonAway: 0x1c2848, skyGlow: 0x303c62,
    fogSun: 0x242c48, fogAway: 0x1b243f, hemiSky: 0x3b4f86, hemiGround: 0x171a28, cloudLit: 0x363e5c, cloudShade: 0x151c33,
  },
  { // 04:00 Pre-dawn — cold indigo hush before first light
    hour: 4.0, sunElevation: -10.5, sunIntensity: 0.34, hemiIntensity: 1.04, groundFill: 1.0, fogDensity: 0.00019, valleyDensity: 0.0019,
    exposure: 1.78, lamps: 1.0, cloudAmount: 0.42, glow: 0.26, stars: 0.78,
    sunColor: 0x8e9ed8, skyZenith: 0x13224a, skyMid: 0x293b6e, skyHorizonSun: 0x5c5378, skyHorizonAway: 0x2d3d6a, skyGlow: 0x6b567a,
    fogSun: 0x454464, fogAway: 0x2b395c, hemiSky: 0x4d629e, hemiGround: 0x1f2232, cloudLit: 0x584f72, cloudShade: 0x212a4a,
  },
  { // 05:20 Dawn — rosy lavender-peach horizon & thick morning valley mist
    hour: 5.33, sunElevation: -2.2, sunIntensity: 0.76, hemiIntensity: 1.24, groundFill: 0.98, fogDensity: 0.00023, valleyDensity: 0.0028,
    exposure: 1.54, lamps: 0.80, cloudAmount: 0.48, glow: 0.92, stars: 0.14,
    sunColor: 0xff8c66, skyZenith: 0x2d487d, skyMid: 0x6c75a6, skyHorizonSun: 0xf09c7e, skyHorizonAway: 0x7a7fa8, skyGlow: 0xf68c64,
    fogSun: 0xc88c82, fogAway: 0x73799b, hemiSky: 0x8294c8, hemiGround: 0x4a3d42, cloudLit: 0xf4a088, cloudShade: 0x4b5176,
  },
  { // 06:20 Sunrise — luminous rose-gold sun breaking over misty meadows
    hour: 6.33, sunElevation: 2.8, sunIntensity: 3.4, hemiIntensity: 1.44, groundFill: 0.90, fogDensity: 0.00022, valleyDensity: 0.0026,
    exposure: 1.34, lamps: 0.22, cloudAmount: 0.48, glow: 1.20, stars: 0.0,
    sunColor: 0xff9d5c, skyZenith: 0x4a6fa0, skyMid: 0xa2a8b8, skyHorizonSun: 0xffb680, skyHorizonAway: 0xb5a6b4, skyGlow: 0xffa060,
    fogSun: 0xe6a27c, fogAway: 0x9c98ae, hemiSky: 0xb2b6d2, hemiGround: 0x866246, cloudLit: 0xffb886, cloudShade: 0x736c88,
  },
  { // 08:30 Morning — crisp blue English countryside sky & warm sunlit fields
    hour: 8.5, sunElevation: 19.0, sunIntensity: 5.9, hemiIntensity: 1.48, groundFill: 0.78, fogDensity: 0.00017, valleyDensity: 0.0014,
    exposure: 1.16, lamps: 0.0, cloudAmount: 0.44, glow: 0.85, stars: 0.0,
    sunColor: 0xffe4bd, skyZenith: 0x3e74b8, skyMid: 0x99bddb, skyHorizonSun: 0xf4e4cb, skyHorizonAway: 0xd8e2ea, skyGlow: 0xffd9a8,
    fogSun: 0xe2d9ca, fogAway: 0xc2d0dc, hemiSky: 0xbcd4ee, hemiGround: 0x9e845c, cloudLit: 0xfff4e2, cloudShade: 0x93a2b4,
  },
  { // 12:30 Midday — bright high summer sun, vibrant cerulean sky & white cumulus
    hour: 12.5, sunElevation: 48.0, sunIntensity: 6.4, hemiIntensity: 1.56, groundFill: 0.74, fogDensity: 0.00014, valleyDensity: 0.0008,
    exposure: 1.06, lamps: 0.0, cloudAmount: 0.40, glow: 0.55, stars: 0.0,
    sunColor: 0xfff5e4, skyZenith: 0x2d68b2, skyMid: 0x8ab8e0, skyHorizonSun: 0xebf0f5, skyHorizonAway: 0xd8e6f2, skyGlow: 0xfff2dc,
    fogSun: 0xdbe3ec, fogAway: 0xc6d6e6, hemiSky: 0xc4ddf6, hemiGround: 0x9c8864, cloudLit: 0xffffff, cloudShade: 0x98a8bc,
  },
  { // 15:30 Afternoon — warm sunlit sky beginning to soften toward evening
    hour: 15.5, sunElevation: 31.0, sunIntensity: 6.1, hemiIntensity: 1.48, groundFill: 0.78, fogDensity: 0.00016, valleyDensity: 0.0012,
    exposure: 1.14, lamps: 0.0, cloudAmount: 0.44, glow: 0.80, stars: 0.0,
    sunColor: 0xffe6c2, skyZenith: 0x3f75b6, skyMid: 0x9bbbd4, skyHorizonSun: 0xf6e2c2, skyHorizonAway: 0xdce0e4, skyGlow: 0xffd49a,
    fogSun: 0xe4d2b6, fogAway: 0xc4ccd4, hemiSky: 0xc0d2e8, hemiGround: 0xa2865a, cloudLit: 0xfff0d8, cloudShade: 0x98a0b0,
  },
  { // 18:15 Golden Hour — signature Golden Line warm amber low sun
    hour: 18.25, sunElevation: 12.0, sunIntensity: 5.8, hemiIntensity: 1.42, groundFill: 0.80, fogDensity: 0.00019, valleyDensity: 0.0017,
    exposure: 1.22, lamps: 0.0, cloudAmount: 0.46, glow: 1.0, stars: 0.0,
    sunColor: 0xffcc8e, skyZenith: 0x5882b4, skyMid: 0xb2bcc6, skyHorizonSun: 0xf8d2a0, skyHorizonAway: 0xe8d2b6, skyGlow: 0xffc27c,
    fogSun: 0xedc394, fogAway: 0xcab9ae, hemiSky: 0xc2cbe2, hemiGround: 0xa88456, cloudLit: 0xffe4be, cloudShade: 0x9c9ba8,
  },
  { // 18:55 Late Golden Hour
    hour: 18.92, sunElevation: 7.0, sunIntensity: 5.4, hemiIntensity: 1.32, groundFill: 0.82, fogDensity: 0.00021, valleyDensity: 0.0021,
    exposure: 1.26, lamps: 0.0, cloudAmount: 0.48, glow: 1.15, stars: 0.0,
    sunColor: 0xffb368, skyZenith: 0x4e72a6, skyMid: 0x9fa8bd, skyHorizonSun: 0xffc482, skyHorizonAway: 0xccb5b1, skyGlow: 0xffad5c,
    fogSun: 0xeea670, fogAway: 0xaba7b6, hemiSky: 0xa4b8e0, hemiGround: 0x8f6948, cloudLit: 0xffc894, cloudShade: 0x89829a,
  },
  { // 19:25 Sunset — glowing orange-gold sun touching the distant ridges
    hour: 19.42, sunElevation: 2.2, sunIntensity: 3.3, hemiIntensity: 1.46, groundFill: 0.92, fogDensity: 0.00022, valleyDensity: 0.0022,
    exposure: 1.36, lamps: 0.30, cloudAmount: 0.50, glow: 1.25, stars: 0.0,
    sunColor: 0xff8440, skyZenith: 0x45628d, skyMid: 0x9698a0, skyHorizonSun: 0xff9650, skyHorizonAway: 0x9e8ba8, skyGlow: 0xff843c,
    fogSun: 0xdc835c, fogAway: 0x8680a0, hemiSky: 0xa69cc2, hemiGround: 0x855538, cloudLit: 0xff9662, cloudShade: 0x655b80,
  },
  { // 20:00 Dusk — crimson-indigo horizon, first stars & lamps glowing on
    hour: 20.0, sunElevation: -1.0, sunIntensity: 0.78, hemiIntensity: 1.24, groundFill: 1.0, fogDensity: 0.00022, valleyDensity: 0.0020,
    exposure: 1.50, lamps: 0.78, cloudAmount: 0.50, glow: 0.90, stars: 0.08,
    sunColor: 0xff7652, skyZenith: 0x2b4172, skyMid: 0x5c6698, skyHorizonSun: 0xee845a, skyHorizonAway: 0x6a709b, skyGlow: 0xf67246,
    fogSun: 0xa86f72, fogAway: 0x5d658a, hemiSky: 0x7686c0, hemiGround: 0x413642, cloudLit: 0xee8676, cloudShade: 0x41476b,
  },
  { // 20:45 Blue Hour — deep cobalt twilight
    hour: 20.75, sunElevation: -4.2, sunIntensity: 0.42, hemiIntensity: 1.18, groundFill: 1.0, fogDensity: 0.00020, valleyDensity: 0.0017,
    exposure: 1.66, lamps: 1.0, cloudAmount: 0.46, glow: 0.55, stars: 0.44,
    sunColor: 0x989ede, skyZenith: 0x1b2d59, skyMid: 0x384a80, skyHorizonSun: 0xa86e7c, skyHorizonAway: 0x40507e, skyGlow: 0xbc6664,
    fogSun: 0x665674, fogAway: 0x394772, hemiSky: 0x5e74b6, hemiGround: 0x282736, cloudLit: 0x926c88, cloudShade: 0x2c375b,
  },
  { // 22:00 Night — starry sky, deep indigo haze
    hour: 22.0, sunElevation: -10.5, sunIntensity: 0.34, hemiIntensity: 1.04, groundFill: 1.0, fogDensity: 0.00018, valleyDensity: 0.0015,
    exposure: 1.80, lamps: 1.0, cloudAmount: 0.40, glow: 0.24, stars: 0.88,
    sunColor: 0x8a9ad8, skyZenith: 0x111f45, skyMid: 0x26376a, skyHorizonSun: 0x66587c, skyHorizonAway: 0x2c3c6b, skyGlow: 0x6a5378,
    fogSun: 0x42405e, fogAway: 0x29375c, hemiSky: 0x4a60a2, hemiGround: 0x1e2030, cloudLit: 0x524a6f, cloudShade: 0x20294a,
  },
  { // 24:00 Wrap seam identical to 00:00 Midnight for zero-pop periodic looping
    hour: 24.0, sunElevation: -18.0, sunIntensity: 0.28, hemiIntensity: 0.94, groundFill: 1.0, fogDensity: 0.00017, valleyDensity: 0.0014,
    exposure: 1.84, lamps: 1.0, cloudAmount: 0.36, glow: 0.14, stars: 1.0,
    sunColor: 0x8094d6, skyZenith: 0x0b142e, skyMid: 0x19274c, skyHorizonSun: 0x2b365a, skyHorizonAway: 0x1c2848, skyGlow: 0x303c62,
    fogSun: 0x242c48, fogAway: 0x1b243f, hemiSky: 0x3b4f86, hemiGround: 0x171a28, cloudLit: 0x363e5c, cloudShade: 0x151c33,
  },
];

const NUMBER_KEYS = Object.keys(KEYS[0]).filter((k) => k !== 'hour' && !COLOR_KEYS.includes(k));

// Full 24-hour cycle completes in 14400 real seconds (4 real hours = 10 real minutes per in-game hour, 1 game minute per 10 real seconds).
export const DAY_SECONDS = 14400;

export const TIME_PRESETS = [
  { hour: 6.33,  label: '06:20 · Sunrise' },
  { hour: 9.0,   label: '09:00 · Morning' },
  { hour: 12.5,  label: '12:30 · Midday' },
  { hour: 18.25, label: '18:15 · Golden hour' },
  { hour: 19.42, label: '19:25 · Sunset' },
  { hour: 22.5,  label: '22:30 · Starry night' },
];

const wrap24 = (h) => ((h % 24) + 24) % 24;

export function createTimeOfDay({ startHour = 18.25, speed = 1 } = {}) {
  const linear = KEYS.map((k) => {
    const out = { ...k };
    for (const name of COLOR_KEYS) out[name] = new THREE.Color(k[name]); // THREE.Color stores linear RGB
    return out;
  });
  const state = { hour: wrap24(startHour), params: {} };
  for (const name of COLOR_KEYS) state.params[name] = new THREE.Color();

  function evaluate(hour) {
    const h = wrap24(hour);
    let i = 0;
    while (i < linear.length - 2 && h > linear[i + 1].hour) i++;
    const a = linear[i], b = linear[i + 1];
    const u = clamp((h - a.hour) / Math.max(1e-5, b.hour - a.hour), 0, 1);
    const f = smoothstep(0, 1, u);
    const mixF = lerp(u, f, 0.35);
    for (const name of NUMBER_KEYS) state.params[name] = lerp(a[name], b[name], mixF);
    for (const name of COLOR_KEYS) state.params[name].copy(a[name]).lerp(b[name], mixF);
    state.params.hour = h;
    // Normalized 0..1 daylight->twilight->night index for birds, ambience crickets, smoke & dust motes:
    // 0.0 at high sun (>= 14°), ~0.46 at sunset/sunrise (2°), 1.0 in deep night (<= -6°).
    const el = state.params.sunElevation;
    state.params.t = clamp(1 - smoothstep(-6.5, 14.0, el), 0, 1);
  }
  evaluate(state.hour);

  return {
    params: state.params,
    get hour() { return state.hour; },
    get t() { return state.params.t; },
    setHour(h) { state.hour = wrap24(h); evaluate(state.hour); },
    /** Accepts either 0..1 fraction of the 24-hour day (0.25 = 06:00, 0.5 = 12:00, 0.75 = 18:00) or hour > 1. */
    set(v) {
      const h = v > 1 ? v : v * 24;
      state.hour = wrap24(h);
      evaluate(state.hour);
    },
    cyclePreset() {
      // Jump to the next scenic preset ahead of the current hour (at least +0.6 h forward)
      const h = state.hour;
      let next = TIME_PRESETS.find((p) => p.hour > h + 0.55);
      if (!next) next = TIME_PRESETS[0];
      state.hour = next.hour;
      evaluate(state.hour);
      return next;
    },
    speed,
    update(dt) {
      if (dt <= 0 || this.speed === 0) return;
      state.hour = wrap24(state.hour + (dt * this.speed * 24) / DAY_SECONDS);
      evaluate(state.hour);
    },
    get wantsNewDay() { return false; },
    newDay() { state.hour = 6.33; evaluate(state.hour); },
  };
}
