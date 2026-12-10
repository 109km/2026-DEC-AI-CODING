// The railway centreline. Z is the direction of travel, so the line is a function x = X(z), y = Y(z),
// where Y is the rail head height. Arc length is tabulated so bogies can be placed exactly.
import { smoothstep, lerp } from '../core/math.js';
import { LAYOUT_BEGIN_Z } from './config.js';

const ARC_STEP = 1;
const X_STEP = 2;

export function createTrack(layout, noise) {
  const rawX = (z) => 66 * noise.noise1(z / 1280, 3) + 15 * noise.noise1(z / 540, 8);
  const rawY = (z) => 3.0 * noise.noise1(z / 1750, 12) + 0.9 * noise.noise1(z / 690, 19);

  // Stations are straight and level; viaducts and river bridges are level.
  const flatCache = new Map();
  const binCache = new Map();
  function flatteners(z) {
    const bin = Math.floor(z / 128);
    let list = binCache.get(bin);
    if (!list) {
      list = layout.inRange(bin * 128 - 640, bin * 128 + 770)
        .filter((s) => s.type === 'town' || s.type === 'viaduct' || s.type === 'river' || s.type === 'mountain'
          || s.type === 'snowpass' || s.type === 'canyon' || s.type === 'badlands' || s.type === 'dam'
          || s.type === 'coast' || s.type === 'marsh');
      binCache.set(bin, list);
    }
    return list;
  }
  function anchor(seg) {
    let a = flatCache.get(seg.index);
    if (!a) {
      const zc = seg.type === 'viaduct' ? seg.valley.z
        : seg.type === 'river' ? seg.river.z
        : (seg.type === 'mountain' || seg.type === 'snowpass') ? seg.mountain.z
        : seg.type === 'canyon' ? seg.canyon.z
        : seg.type === 'badlands' ? seg.badlands.z
        : seg.type === 'dam' ? seg.dam.z
        : seg.type === 'coast' ? seg.coast.z
        : seg.type === 'marsh' ? seg.marsh.z
        : seg.town.z;
      // Valley towns nestled beyond a mountain pass sit lower in a sheltered mountain bowl!
      const valleyDip = (seg.type === 'town' && seg.town.inValley) ? -9.5 : 0;
      a = { zc, dx: (rawX(zc + 5) - rawX(zc - 5)) / 10, y: rawY(zc) + valleyDip };
      flatCache.set(seg.index, a);
    }
    return a;
  }

  // Stations, dams & marsh causeways straighten the line; mountain passes, snowpasses & canyons add serpentine curves!
  function blendedSlope(z) {
    let slope = (rawX(z + 2) - rawX(z - 2)) / 4;
    for (const s of flatteners(z)) {
      if (s.type === 'town' || s.type === 'dam' || s.type === 'marsh') {
        const a = anchor(s);
        const w = s.type === 'dam'
          ? smoothstep(300, 130, Math.abs(z - a.zc))
          : s.type === 'marsh'
            ? smoothstep(280, 120, Math.abs(z - a.zc))
            : smoothstep(430, 165, Math.abs(z - a.zc));
        if (w > 0) slope = lerp(slope, a.dx, w);
      } else if (s.type === 'mountain' || s.type === 'snowpass') {
        const m = s.mountain;
        const t = (z - m.z) / m.half;
        if (Math.abs(t) < 1) {
          const env = (1 - t * t) * (1 - t * t);
          slope += m.cliffSide * m.curveAmp * Math.sin(t * Math.PI * 2.0) * env;
        }
      } else if (s.type === 'canyon') {
        const c = s.canyon;
        const t = (z - c.z) / c.half;
        if (Math.abs(t) < 1) {
          const env = (1 - t * t) * (1 - t * t);
          slope += s.side * c.curveAmp * Math.sin(t * Math.PI * 2.0) * env;
        }
      } else if (s.type === 'coast') {
        const c = s.coast;
        const t = (z - c.z) / c.half;
        if (Math.abs(t) < 1) {
          const env = (1 - t * t) * (1 - t * t);
          slope += c.seaSide * 0.16 * Math.sin(t * Math.PI * 1.5) * env;
        }
      }
    }
    return slope;
  }
  const xs = [rawX(LAYOUT_BEGIN_Z)];
  function ensureX(i) {
    while (xs.length <= i) {
      const z = LAYOUT_BEGIN_Z + (xs.length - 1) * X_STEP;
      xs.push(xs[xs.length - 1] + blendedSlope(z + X_STEP / 2) * X_STEP);
    }
  }
  /** Catmull-Rom through the integrated table: smooth position and slope, O(1) lookup. */
  function X(z) {
    const f = Math.max(1, (z - LAYOUT_BEGIN_Z) / X_STEP);
    const i = Math.floor(f);
    ensureX(i + 2);
    const t = f - i;
    const p0 = xs[i - 1], p1 = xs[i], p2 = xs[i + 1], p3 = xs[i + 2];
    return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  }

  function Y(z) {
    let y = rawY(z);
    // Apply level anchors (towns, viaducts, dams, marsh causeways, coastal highway, rivers)
    for (const s of flatteners(z)) {
      if (s.type === 'mountain' || s.type === 'snowpass' || s.type === 'canyon' || s.type === 'badlands') continue;
      const a = anchor(s);
      const reach = s.type === 'viaduct' ? 420
        : (s.type === 'dam' || s.type === 'coast' || s.type === 'marsh') ? 400
        : (s.type === 'river' && s.river?.grand) ? 390
        : 320;
      const w = smoothstep(reach, reach - 170, Math.abs(z - a.zc));
      if (w > 0) y = lerp(y, a.y, w);
    }
    // Mountain Pass & Snowpass Highways: rise smoothly up +36..48 m over an alpine ridge and descend into the valley beyond!
    for (const s of flatteners(z)) {
      if (s.type !== 'mountain' && s.type !== 'snowpass') continue;
      const m = s.mountain;
      const u = Math.abs(z - m.z) / m.half;
      if (u < 1) {
        const bell = (1 - u * u) * (1 - u * u);
        y += m.climb * bell;
      }
    }
    return y;
  }

  const slopeX = (z) => (X(z + 1) - X(z - 1)) / 2;
  const slopeY = (z) => (Y(z + 1) - Y(z - 1)) / 2;

  // arc[i] is the distance along the line at z = LAYOUT_BEGIN_Z + i * ARC_STEP
  const arc = [0];
  let lastX = X(LAYOUT_BEGIN_Z), lastY = Y(LAYOUT_BEGIN_Z);
  function extendArc() {
    const z = LAYOUT_BEGIN_Z + arc.length * ARC_STEP;
    const x = X(z), y = Y(z);
    arc.push(arc[arc.length - 1] + Math.hypot(x - lastX, y - lastY, ARC_STEP));
    lastX = x; lastY = y;
  }

  function sOfZ(z) {
    const f = Math.max(0, (z - LAYOUT_BEGIN_Z) / ARC_STEP);
    const i = Math.floor(f);
    while (arc.length <= i + 1) extendArc();
    return arc[i] + (arc[i + 1] - arc[i]) * (f - i);
  }

  function zOfS(s) {
    while (arc[arc.length - 1] <= s) extendArc();
    let lo = 0, hi = arc.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (arc[mid] <= s) lo = mid; else hi = mid;
    }
    const span = arc[hi] - arc[lo] || 1;
    return LAYOUT_BEGIN_Z + (lo + (s - arc[lo]) / span) * ARC_STEP;
  }

  /** Full frame at arc length s, in true (un-shifted) world coordinates. */
  function frameAt(s, out = {}) {
    const z = zOfS(s);
    const dx = slopeX(z), dy = slopeY(z);
    const len = Math.hypot(dx, dy, 1);
    out.s = s;
    out.x = X(z); out.y = Y(z); out.z = z;
    out.tx = dx / len; out.ty = dy / len; out.tz = 1 / len;   // unit tangent, forward
    const hl = Math.hypot(dx, 1);
    out.sx = 1 / hl; out.sz = -dx / hl;                        // unit horizontal vector toward +x side
    out.heading = Math.atan2(dx, 1);
    const k = (slopeX(z + 6) - slopeX(z - 6)) / 12;
    out.curvature = k / Math.pow(1 + dx * dx, 1.5);
    return out;
  }

  return { X, Y, slopeX, slopeY, sOfZ, zOfS, frameAt };
}
