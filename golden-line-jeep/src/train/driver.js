// Sculpted, realistic animated driver seated in the Jeep Wrangler's driver's seat (+X = +0.40).
// Built using the same organic Catmull-Rom limb() lofter as the original locomotive crew, with:
//   - seated denim legs & leather boots resting on the floor & accelerator pedal
//   - weathered canvas field jacket over henley shirt, rolled forearms, hands gripping the steering wheel
//   - sculpted head (jaw, nose, ears, hair) + gold-rimmed aviator sunglasses reflecting the golden hour
//   - split into lower/torso, head (tracks road curves), and articulated arms/hands (follow steering wheel!)
import { Bucket, cyl, sphere, torus, rodBetween, box } from './geo.js';
import { limb } from './cab.js';
import { lin } from '../core/math.js';
import { JEEP_ANCHORS } from './consist.js';

const PAINT_LAYOUT = {
  uv: [2, [-1, 1]],
  color: [3, [0.1, 0.1, 0.1]],
  surf: [4, [0.6, 0, 0, 0]],
  panel: [4, [0, 0, 0, 0]],
};

const style = (hex, rough, metal = 0, clearcoat = 0, ao = 1) => ({
  uv: [-1, ao],
  color: lin(hex),
  surf: [rough, metal, 0, clearcoat],
  panel: [0, 0, 0, 0],
});

const JACKET = style(0x36414a, 0.86, 0.0, 0.0, 0.96);      // heritage slate-charcoal waxed field jacket
const JACKET_COLLAR = style(0x242c33, 0.90, 0.0, 0.0, 0.94);
const SHIRT = style(0xd4cbb8, 0.90, 0.0, 0.0, 0.96);       // warm cream henley collar underneath
const DENIM = style(0x253447, 0.92, 0.0, 0.0, 0.88);       // dark indigo jeans
const BOOT = style(0x3b2618, 0.65, 0.0, 0.06, 0.84);       // leather hiking boots
const SKIN = style(0xd29972, 0.58, 0.0, 0.0, 0.99);        // clean warm sunlit skin
const HAIR = style(0x261a12, 0.86, 0.0, 0.0, 0.95);        // neatly styled dark-brown hair
const GLASSES_LENS = style(0x11181e, 0.05, 0.82, 0.98, 1.0); // glossy reflective aviator lenses
const GLASSES_FRAME = style(0xd8b66c, 0.18, 0.95, 0.25, 1.0); // fine gold wire aviator frames
const WATCH_STEEL = style(0xa8b0b8, 0.20, 0.92, 0.3, 1.0);
const WATCH_FACE = style(0x161c24, 0.12, 0.2, 0.9, 1.0);

const ellipsoid = (rx, ry, rz, w = 18, h = 14) => sphere(1, w, h).scale(rx, ry, rz);

export const DRIVER_HEAD_PIVOT = [0.40, 1.37, -0.10];
export const DRIVER_TORSO_PIVOT = [0.40, 0.84, -0.08];

/** Build sculpted driver meshes: legs (static), torso (gentle breath/lean), head (looks into curves). */
export function buildDriver() {
  const cx = 0.40; // driver seat centre (+X is left-hand drive)
  const [sx, sy, sz] = JEEP_ANCHORS.steeringPivot; // [0.40, 1.15, 0.44]

  // ------------------------------------------------------------------ 1. Seated lower body (legs & boots)
  const legs = new Bucket(PAINT_LAYOUT);
  const hips = [[cx + 0.095, 0.83, -0.05], [cx - 0.095, 0.83, -0.05]];
  const knees = [[cx + 0.115, 0.85, 0.34], [cx - 0.105, 0.84, 0.36]];
  const ankles = [[cx + 0.125, 0.56, 0.52], [cx - 0.085, 0.56, 0.56]];
  legs.add(limb([hips[0], hips[1]], [0.112, 0.112], { right: [0, 1, 0], deep: 0.96, seg: 14 }), DENIM);
  for (const s of [0, 1]) {
    const hip = hips[s], knee = knees[s], ankle = ankles[s];
    const thighMid = [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2 + 0.01, (hip[2] + knee[2]) / 2];
    legs.add(limb([hip, thighMid, knee], [0.092, 0.082, 0.064], { right: [1, 0, 0], seg: 14 }), DENIM);
    const calfMid = [knee[0] * 0.55 + ankle[0] * 0.45, knee[1] * 0.55 + ankle[1] * 0.45, knee[2] * 0.55 + ankle[2] * 0.45];
    legs.add(limb([knee, calfMid, ankle], [0.066, 0.064, 0.048], { right: [1, 0, 0], seg: 14 }), DENIM);
    legs.add(limb([[ankle[0], ankle[1] + 0.02, ankle[2]], [ankle[0], 0.525, ankle[2] + 0.02]], [0.052, 0.054], { right: [1, 0, 0] }), BOOT);
    legs.add(limb([[ankle[0], 0.52, ankle[2] - 0.02], [ankle[0] - (s ? 0.02 : -0.01), 0.535, ankle[2] + 0.14]], [0.052, 0.044], { right: [1, 0, 0], deep: 0.78 }), BOOT);
  }

  // ------------------------------------------------------------------ 2. Torso & arms (in torso-pivot local space)
  const torso = new Bucket(PAINT_LAYOUT);
  const T = (x, y, z) => [x - DRIVER_TORSO_PIVOT[0], y - DRIVER_TORSO_PIVOT[1], z - DRIVER_TORSO_PIVOT[2]];
  const hipMid = T(cx, 0.84, -0.07);
  const waist = T(cx, 0.99, -0.10);
  const chest = T(cx, 1.18, -0.12);
  const upper = T(cx, 1.30, -0.11);
  const shL = T(cx + 0.185, 1.27, -0.11);
  const shR = T(cx - 0.185, 1.27, -0.11);

  // Sculpted tailored field jacket torso & shoulders
  torso.add(limb([hipMid, waist, chest, upper], [0.142, 0.136, 0.168, 0.126], { right: [1, 0, 0], wide: 1.14, deep: 0.70, seg: 20 }), JACKET);
  torso.add(limb([shL, upper, shR], [0.072, 0.094, 0.072], { right: [0, 1, 0], deep: 0.84, seg: 16 }), JACKET);
  // Crisp crew-neck cream undershirt ring right at throat + tailored stand-up field jacket collar
  torso.add(torus(0.052, 0.015, 10, 22).rx(Math.PI / 2).at(...T(cx, 1.320, -0.100)), SHIRT);
  torso.add(torus(0.064, 0.018, 10, 24).rx(Math.PI / 2).at(...T(cx, 1.322, -0.108)), JACKET_COLLAR);
  // Diagonal 3-point seatbelt strap hugging the chest naturally from left shoulder to right hip
  torso.add(limb([
    T(cx + 0.155, 1.31, -0.11),
    T(cx + 0.085, 1.21, 0.006),
    T(cx - 0.025, 1.06, 0.008),
    T(cx - 0.135, 0.90, -0.020),
  ], [0.022, 0.023, 0.023, 0.021], { right: [1, 0, 0], wide: 1.35, deep: 0.22, seg: 10 }), style(0x181a1d, 0.80, 0, 0, 0.92));

  // Natural slightly bent arms reaching smoothly from shoulders to hands on the steering wheel (10 & 2)
  const elL = T(cx + 0.242, 1.045, 0.105);
  const elR = T(cx - 0.232, 1.045, 0.105);
  const handL = T(sx + 0.162, sy + 0.055, sz - 0.045);
  const handR = T(sx - 0.162, sy + 0.055, sz - 0.045);

  const lerp3 = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  for (const [sh, el, hand, side] of [[shL, elL, handL, 1], [shR, elR, handR, -1]]) {
    const midU = lerp3(sh, el, 0.5);
    torso.add(limb([sh, midU, el], [0.064, 0.055, 0.048], { right: [1, 0, 0], seg: 14 }), JACKET);
    // Rolled field-jacket sleeve cuff
    const cuff = lerp3(el, hand, 0.52);
    const cuffBand = lerp3(el, hand, 0.56);
    const wristA = lerp3(el, hand, 0.82);
    const wristB = lerp3(el, hand, 0.89);
    torso.add(limb([el, cuff], [0.048, 0.044], { right: [1, 0, 0], seg: 14 }), JACKET);
    torso.add(limb([cuff, cuffBand], [0.047, 0.046], { right: [1, 0, 0], seg: 14 }), JACKET_COLLAR);
    // Seamless continuous forearm -> wrist -> palm (zero wrist seam!)
    torso.add(limb([cuff, wristA, wristB, hand], [0.039, 0.030, 0.028, 0.029], { right: [1, 0, 0], seg: 14 }), SKIN);
    // Steel diver watch snugly wrapped along the left wrist axis
    if (side > 0) {
      torso.add(limb([wristA, wristB], [0.032, 0.032], { right: [1, 0, 0], seg: 14 }), WATCH_STEEL);
      const wMid = lerp3(wristA, wristB, 0.5);
      torso.add(cyl(0.013, 0.006, 14, 'y').at(wMid[0] + 0.004, wMid[1] + 0.027, wMid[2]), WATCH_STEEL);
      torso.add(cyl(0.010, 0.007, 14, 'y').at(wMid[0] + 0.004, wMid[1] + 0.028, wMid[2]), WATCH_FACE);
    }
    // Sculpted hand, curled fingers & thumb gripping steering wheel rim naturally
    torso.add(ellipsoid(0.032, 0.034, 0.040, 14, 10).at(hand[0], hand[1], hand[2]), SKIN);
    torso.add(ellipsoid(0.028, 0.022, 0.022, 12, 8).at(hand[0] + side * 0.006, hand[1] + 0.012, hand[2] + 0.026), SKIN);
    torso.add(rodBetween(hand, [hand[0] - side * 0.022, hand[1] + 0.024, hand[2] + 0.014], 0.011, 8), SKIN);
  }

  // ------------------------------------------------------------------ 3. Sculpted Head + Sleek Aviator Sunglasses
  const head = new Bucket(PAINT_LAYOUT);
  // Natural sculpted neck rising from collar pivot
  head.add(limb([[0, -0.055, -0.012], [0, 0.018, 0.0], [0, 0.082, 0.012]], [0.058, 0.046, 0.045], { right: [1, 0, 0], seg: 16 }), SKIN);
  const hx = 0, hy = 0.126, hz = 0.020;

  // Chiseled adult cranium, tapered jawline & subtle brow/cheek structure
  head.add(ellipsoid(0.077, 0.102, 0.094, 24, 18).at(hx, hy, hz), SKIN);
  head.add(ellipsoid(0.056, 0.054, 0.068, 18, 14).at(hx, hy - 0.053, hz + 0.014), SKIN); // tapered jaw/chin
  head.add(ellipsoid(0.026, 0.018, 0.024, 12, 8).at(hx, hy - 0.082, hz + 0.044), SKIN);  // chin point
  // Sculpted nose bridge & tip
  head.add(limb([[hx, hy + 0.014, hz + 0.082], [hx, hy - 0.015, hz + 0.100], [hx, hy - 0.024, hz + 0.092]], [0.0085, 0.0115, 0.0095], { right: [1, 0, 0], seg: 10 }), SKIN);
  // Ears tucked neatly on sides
  for (const s of [-1, 1]) {
    head.add(ellipsoid(0.011, 0.025, 0.017, 10, 8).at(hx + s * 0.077, hy - 0.006, hz - 0.006), SKIN);
  }

  // Natural layered short hair (clean occipital taper, side-swept top volume, tidy sideburns)
  head.add(ellipsoid(0.081, 0.072, 0.094, 22, 16).at(hx, hy + 0.032, hz - 0.015), HAIR);
  head.add(ellipsoid(0.070, 0.034, 0.064, 16, 12).rx(-0.14).rz(-0.08).at(hx - 0.006, hy + 0.076, hz + 0.024), HAIR);
  head.add(ellipsoid(0.079, 0.052, 0.052, 18, 12).at(hx, hy - 0.004, hz - 0.052), HAIR);
  for (const s of [-1, 1]) {
    head.add(ellipsoid(0.010, 0.026, 0.016, 8, 6).at(hx + s * 0.074, hy + 0.008, hz + 0.012), HAIR); // sideburns
    head.add(box(0.024, 0.0055, 0.008, 0.002, 1).rz(s * -0.08).at(hx + s * 0.030, hy + 0.025, hz + 0.084), HAIR); // subtle brows
  }

  // Sleek Classic Gold-Wire Aviator Sunglasses (cleanly proud of brow & cheekbones, zero skin clipping!)
  for (const s of [-1, 1]) {
    const gx = hx + s * 0.033, gy = hy + 0.007, gz = hz + 0.095;
    head.add(ellipsoid(0.025, 0.0165, 0.0045, 16, 10).ry(s * -0.18).at(gx, gy, gz), GLASSES_LENS);
    head.add(torus(0.025, 0.0024, 6, 20).scale(1.0, 0.68, 1.0).ry(s * -0.18).at(gx, gy, gz + 0.0015), GLASSES_FRAME);
    // Fine gold temple arm curving back cleanly over the ear
    head.add(rodBetween([hx + s * 0.056, gy + 0.006, gz - 0.006], [hx + s * 0.078, gy + 0.004, hz - 0.006], 0.0022, 6), GLASSES_FRAME);
  }
  // Classic double gold aviator brow bar & nose bridge
  head.add(rodBetween([hx - 0.020, hy + 0.019, hz + 0.098], [hx + 0.020, hy + 0.019, hz + 0.098], 0.0022, 6), GLASSES_FRAME);
  head.add(rodBetween([hx - 0.011, hy + 0.010, hz + 0.099], [hx + 0.011, hy + 0.010, hz + 0.099], 0.0020, 6), GLASSES_FRAME);

  return {
    legs: legs.build(),
    torso: torso.build(),
    head: head.build(),
  };
}
