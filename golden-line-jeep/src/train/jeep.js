// Museum-grade procedural 3D Jeep Wrangler Unlimited JL Rubicon built with geo.js.
// Local frame: y = 0 at tire contact patch, +Z forward, +Y up, +X left (sun side).
// Uses sculpted tumblehome body surfaces, rounded-corner window mouldings with black rubber seals,
// kinked 7-slot Wrangler JL grille with stadium cutouts, curved molded fenders + inner wheel liners,
// helical coil springs, BFGoodrich-style 34" off-road tires, 2D canvas decals/gauges, and baked AO.
import * as THREE from 'three/webgpu';
import {
  Bucket, Part, box, slab, cyl, lathe, rodBetween, tube, torus, sphere,
  extrude, surface, polygon, roundedRect, ellipsePts, moulding,
} from './geo.js';
import { lin } from '../core/math.js';
import { WHEEL_RADIUS, TRACK_HALF_W, JEEP_ANCHORS } from './consist.js';

const PAINT_LAYOUT = {
  uv: [2, [-1, 1]],
  color: [3, [0.1, 0.1, 0.1]],
  surf: [4, [0.4, 0, 0, 0]], // roughness, metalness, glow, clearcoat
  panel: [4, [0, 0, 0, 0]],
};

const LENS_LAYOUT = {
  color: [3, [1, 1, 1]],
};

function makeStyle(hex, rough, metal, clearcoat = 0, ao = 1, glow = 0) {
  return {
    uv: [-1, ao],
    color: lin(hex),
    surf: [rough, metal, glow, clearcoat],
    panel: [0, 0, 0, 0],
  };
}

/** Style that maps a [u0, v0, u1, v1] canvas decal rect onto a Part whose local u,v run 0..1. */
function decalStyle(rect, baseHex, rough = 0.28, metal = 0.12, clearcoat = 0.75) {
  const [u0, v0, u1, v1] = rect;
  return {
    uv: (_x, _y, _z, _nx, _ny, _nz, u, v) => [u0 + (u1 - u0) * u, v0 + (v1 - v0) * v],
    color: lin(baseHex),
    surf: [rough, metal, 0, clearcoat],
    panel: [0, 0, 0, 0],
  };
}

// Heritage Expedition Olive clearcoat + Vintage Limestone Cream Safari Hardtop + warm oiled teak & brass accents
// Harmonized with The Golden Line's warm golden-hour English countryside aesthetic.
const BODY_GREEN = (ao = 1) => makeStyle(0x2d4a35, 0.22, 0.26, 0.88, ao);
const BODY_DARK = (ao = 0.88) => makeStyle(0x1f3526, 0.34, 0.20, 0.58, ao);
const SAFARI_ROOF = (ao = 1) => makeStyle(0xd6cab2, 0.56, 0.04, 0.22, ao);
const HARDTOP = (ao = 1) => makeStyle(0x232528, 0.84, 0.03, 0.0, ao);
const SEAL_RUBBER = (ao = 0.9) => makeStyle(0x161719, 0.88, 0.01, 0.0, ao);
const TRIM_BLACK = (ao = 1) => makeStyle(0x212326, 0.68, 0.08, 0.04, ao);
const STEEL_BLACK = (ao = 1) => makeStyle(0x2a2c2f, 0.42, 0.66, 0.08, ao);
const CHASSIS = (ao = 0.62) => makeStyle(0x1f2023, 0.74, 0.44, 0.0, ao);
const RUBBER = (ao = 1) => makeStyle(0x242527, 0.90, 0.0, 0.0, ao);
const RIM_GUNMETAL = (ao = 1) => makeStyle(0x4d5157, 0.26, 0.84, 0.26, ao);
const CHROME = (ao = 1) => makeStyle(0xd8dde2, 0.14, 0.94, 0.36, ao);
const BRASS_TRIM = (ao = 1) => makeStyle(0xc6984c, 0.28, 0.86, 0.24, ao);
const ALUM_SKID = (ao = 0.9) => makeStyle(0xa2a6aa, 0.36, 0.82, 0.10, ao);
const RUBICON_RED = (ao = 1) => makeStyle(0xa82e24, 0.30, 0.22, 0.62, ao);
const TEAK_WOOD = (ao = 1) => makeStyle(0x6d4726, 0.68, 0.02, 0.10, ao);
const CANVAS_TAN = (ao = 1) => makeStyle(0xa8926d, 0.90, 0.0, 0.0, ao);
const RECOVERY_SAND = (ao = 1) => makeStyle(0xb8965c, 0.72, 0.04, 0.04, ao);
const LEATHER_TAN = (ao = 1) => makeStyle(0x965e36, 0.66, 0.0, 0.06, ao);
const LEATHER_DARK = (ao = 0.9) => makeStyle(0x693f23, 0.74, 0.0, 0.04, ao);
const CABIN_DARK = (ao = 0.9) => makeStyle(0x2b2c2f, 0.78, 0.04, 0.02, ao);
const CABIN_CARPET = (ao = 0.72) => makeStyle(0x1c1d1f, 0.95, 0.0, 0.0, ao);
const AMBER_REFLECTOR = (ao = 1) => makeStyle(0xd67c1a, 0.22, 0.12, 0.68, ao);
const TAIL_HOUSING = (ao = 1) => makeStyle(0x7c1814, 0.24, 0.08, 0.72, ao);

/** Quad with explicit normal and 0..1 UVs (for decals & windows). */
function quadPart(a, b, c, d, normal) {
  const p = new Part();
  const [nx, ny, nz] = normal;
  p.vert(...a, nx, ny, nz, 0, 0);
  p.vert(...b, nx, ny, nz, 1, 0);
  p.vert(...c, nx, ny, nz, 1, 1);
  p.vert(...d, nx, ny, nz, 0, 1);
  p.quad(0, 1, 2, 3);
  return p;
}

/** Helical coil spring along Y, centred at (cx, y0..y1, cz). */
function coilSpring(cx, y0, y1, cz, R, wireR, turns = 5.5) {
  const pts = [];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = t * Math.PI * 2 * turns;
    pts.push([cx + Math.cos(a) * R, y0 + (y1 - y0) * t, cz + Math.sin(a) * R]);
  }
  return tube(pts, wireR, 6, N, false);
}

/**
 * Baked per-vertex geometric ambient occlusion for the Jeep (same principle as occlusion.js):
 * darkens undersides, deep wheel wells, inner frame rails, and lower footwells so the vehicle
 * carries real physical weight and never looks uniformly flat.
 */
function occludeJeep(geometry) {
  const p = geometry.attributes.position.array;
  const n = geometry.attributes.normal.array;
  const uv = geometry.attributes.uv.array;
  const soft = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  for (let i = 0, k = 0; i < p.length; i += 3, k += 2) {
    if (uv[k] >= 0) continue; // decal vertices keep their UV untouched
    const x = p[i], y = p[i + 1], z = p[i + 2];
    const ny = n[i + 1];
    const ax = Math.abs(x);
    let ao = 1.0;
    // Undercarriage & low chassis shade
    const low = soft(0.56, 0.24, y);
    ao *= 1 - low * (0.28 + 0.36 * soft(0.92, 0.42, ax));
    if (ny < -0.45 && y < 0.95) ao *= 0.68;
    // Wheel-well cavity pockets around front (+1.46) and rear (-1.46) axles
    for (const az of [1.46, -1.46]) {
      const distW = Math.hypot(y - 0.43, z - az);
      const inWell = soft(0.66, 0.45, distW) * soft(0.95, 0.62, ax);
      ao *= 1 - inWell * 0.42;
    }
    // Lower cabin footwell subtle shade
    if (ax < 0.72 && z > -2.0 && z < 0.75 && y > 0.44 && y < 0.95) {
      ao *= 0.72 + 0.28 * soft(0.48, 0.95, y);
    }
    uv[k + 1] = Math.max(0.24, uv[k + 1] * ao);
  }
  geometry.attributes.uv.needsUpdate = true;
  return geometry;
}

/** Build a single museum-grade 34" BFGoodrich-style all-terrain wheel centred at (0, 0, 0), axle along X. */
function buildWheelGeometry() {
  const b = new Bucket(PAINT_LAYOUT);
  const R = WHEEL_RADIUS; // 0.43
  const rimR = 0.232;
  const halfW = 0.150;

  // Smooth anatomical tire carcass with realistic bead seat, rounded sidewall bulge & shoulder chamfer
  const tireProfile = [
    [rimR - 0.008, -halfW * 0.78],
    [rimR + 0.015, -halfW * 0.92],
    [rimR + 0.055, -halfW * 1.01],
    [rimR + 0.105, -halfW * 1.04],
    [R - 0.068, -halfW * 1.01],
    [R - 0.032, -halfW * 0.93],
    [R - 0.012, -halfW * 0.80],
    [R - 0.006, -halfW * 0.40],
    [R - 0.006, halfW * 0.40],
    [R - 0.012, halfW * 0.80],
    [R - 0.032, halfW * 0.93],
    [R - 0.068, halfW * 1.01],
    [rimR + 0.105, halfW * 1.04],
    [rimR + 0.055, halfW * 1.01],
    [rimR + 0.015, halfW * 0.92],
    [rimR - 0.008, halfW * 0.78],
  ];
  b.add(lathe(tireProfile, 36, { crease: 0.75 }).rz(-Math.PI / 2), RUBBER(0.95));

  // Raised sidewall protection rib on both faces
  for (const s of [-1, 1]) {
    b.add(torus(rimR + 0.088, 0.007, 6, 32).ry(Math.PI / 2).at(s * (halfW * 1.02), 0, 0), RUBBER(0.92));
  }

  // 32 interlocking off-road shoulder & centre tread blocks + aggressive sidewall bite lugs
  const lugs = 30;
  for (let i = 0; i < lugs; i++) {
    const a = (i / lugs) * Math.PI * 2;
    const alt = i % 2;
    for (const side of [-1, 1]) {
      const ang = a + (side > 0 ? 0 : Math.PI / lugs);
      // Outer shoulder block angled slightly like KO2 tread
      const block = box(0.084, 0.022, 0.058, 0.006, 1)
        .ry(side * 0.16)
        .at(side * (halfW * 0.65), R - 0.005, 0)
        .rx(ang);
      b.add(block, RUBBER(0.86));
      // Alternating scalloped sidewall armor lug
      const sideLug = box(0.022, alt ? 0.058 : 0.040, 0.036, 0.005, 1)
        .at(side * (halfW * 0.98), R - (alt ? 0.052 : 0.044), 0)
        .rx(ang);
      b.add(sideLug, RUBBER(0.90));
    }
    // Interlocking center S-block
    const mid = box(0.088, 0.020, 0.054, 0.005, 1)
      .ry(alt ? 0.22 : -0.22)
      .at(alt ? 0.020 : -0.020, R - 0.004, 0)
      .rx(a + 0.04);
    b.add(mid, RUBBER(0.84));
  }

  // Deep-dish Rubicon alloy wheel barrel
  const rimProfile = [
    [rimR, -halfW * 0.78],
    [rimR - 0.024, -halfW * 0.78],
    [rimR - 0.030, -halfW * 0.15],
    [rimR - 0.030, halfW * 0.60],
    [rimR - 0.012, halfW * 0.78],
    [rimR + 0.015, halfW * 0.80],
    [rimR + 0.015, halfW * 0.68],
    [rimR - 0.004, halfW * 0.66],
  ];
  b.add(lathe(rimProfile, 32, { crease: 0.55 }).rz(-Math.PI / 2), RIM_GUNMETAL(0.95));

  // Machined warm-brass expedition beadlock ring with 18 stainless hex bolts on outward (+X) face
  b.add(torus(rimR - 0.003, 0.014, 8, 32).ry(Math.PI / 2).at(halfW * 0.75, 0, 0), BRASS_TRIM(1.0));
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    b.add(cyl(0.0055, 0.014, 6, 'x').at(halfW * 0.81, Math.cos(a) * (rimR - 0.003), Math.sin(a) * (rimR - 0.003)), CHROME(0.94));
  }

  // Sculpted 5-spoke split-Y Rubicon alloy face + recessed brass-ringed center cap + 5 chrome lug nuts
  b.add(cyl(0.074, 0.078, 20, 'x').at(halfW * 0.30, 0, 0), RIM_GUNMETAL(0.92));
  b.add(cyl(0.040, 0.026, 18, 'x').at(halfW * 0.58, 0, 0), TRIM_BLACK(0.96));
  b.add(torus(0.034, 0.0045, 6, 18).ry(Math.PI / 2).at(halfW * 0.65, 0, 0), BRASS_TRIM(1.0));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    // Main concave spoke pair (split-Y look)
    for (const s of [-1, 1]) {
      const sp = box(0.030, rimR - 0.056, 0.028, 0.006, 1)
        .rx(s * 0.14)
        .rz(-0.08)
        .at(halfW * 0.48, (rimR + 0.045) * 0.5, s * 0.022)
        .rx(a);
      b.add(sp, RIM_GUNMETAL(0.98));
      const face = box(0.010, rimR - 0.075, 0.014, 0.003, 1)
        .rx(s * 0.14)
        .rz(-0.08)
        .at(halfW * 0.59, (rimR + 0.05) * 0.5, s * 0.022)
        .rx(a);
      b.add(face, CHROME(0.96));
    }
    // Lug nut in recessed lug pocket
    const la = a + Math.PI / 5;
    b.add(cyl(0.011, 0.024, 6, 'x').at(halfW * 0.55, Math.cos(la) * 0.056, Math.sin(la) * 0.056), CHROME(0.96));
  }

  // Ventilated cross-drilled cast-iron brake rotor disc + rotor hat + brass valve stem
  b.add(cyl(0.168, 0.022, 24, 'x').at(-0.024, 0, 0), CHROME(0.60));
  for (let i = 0; i < 6; i++) {
    const sa = (i / 6) * Math.PI * 2;
    b.add(box(0.025, 0.048, 0.008, 0.002, 1).rx(0.28).at(-0.024, 0.132, 0).rx(sa), CHASSIS(0.45));
  }
  b.add(cyl(0.095, 0.045, 16, 'x').at(-0.01, 0, 0), STEEL_BLACK(0.75));
  // Brass tire inflation valve stem & cap tucked inside rim barrel
  b.add(cyl(0.0045, 0.026, 6, 'y').rz(0.35).at(halfW * 0.60, rimR - 0.028, 0), BRASS_TRIM(0.95));
  b.add(cyl(0.0055, 0.008, 6, 'y').rz(0.35).at(halfW * 0.605, rimR - 0.040, 0), TRIM_BLACK(0.95));

  return b.build();
}

/** Build the sculpted 3-spoke Jeep Wrangler steering wheel (centred at JEEP_ANCHORS.steeringPivot). */
function buildSteeringWheelGeometry() {
  const b = new Bucket(PAINT_LAYOUT);
  const R = 0.184;
  // Leather-wrapped contoured rim with thumb bolsters at 10 & 2
  b.add(torus(R, 0.0185, 12, 36), TRIM_BLACK(0.96));
  for (const ang of [0.35, Math.PI - 0.35]) {
    b.add(sphere(0.022, 10, 8).scale(1.1, 1.3, 1.0).at(Math.cos(ang) * R, Math.sin(ang) * R, 0), TRIM_BLACK(0.96));
  }
  // Centre horn pad + brushed-silver Jeep trim bezel
  b.add(cyl(0.068, 0.042, 22, 'z').at(0, 0, -0.012), TRIM_BLACK(0.95));
  b.add(torus(0.058, 0.0045, 6, 22).at(0, 0, -0.032), CHROME(0.95));
  b.add(box(0.046, 0.015, 0.008, 0.002, 1).at(0, 0, -0.035), CHROME(1.0));
  // 3 contoured spokes with cruise/audio button clusters & silver lower Y-bezel
  for (const angle of [0.06, Math.PI - 0.06, -Math.PI / 2]) {
    const cx = Math.cos(angle) * (R * 0.52);
    const cy = Math.sin(angle) * (R * 0.52);
    b.add(box(R * 0.85, 0.036, 0.024, 0.007, 1).rz(angle).at(cx, cy, -0.004), TRIM_BLACK(0.92));
    b.add(box(R * 0.68, 0.014, 0.010, 0.003, 1).rz(angle).at(cx, cy, -0.016), CHROME(0.88));
  }
  // Steering column shroud + turn-signal & wiper stalks
  b.add(cyl(0.046, 0.16, 16, 'z').at(0, 0, 0.068), TRIM_BLACK(0.78));
  for (const s of [-1, 1]) {
    b.add(rodBetween([s * 0.04, 0.01, 0.045], [s * 0.145, 0.035, 0.032], 0.007, 6), TRIM_BLACK(0.9));
  }
  return b.build();
}

/**
 * Curved automotive side profile X(y): authentic Wrangler JL gentle tumblehome & lower rocker tuck.
 * Returns half-width at height y (y in [0.46, 1.80]).
 */
function bodyHalfX(y) {
  if (y < 0.62) {
    // Lower rocker curves gently inward beneath doors
    const t = Math.max(0, (0.62 - y) / 0.16);
    return 0.835 - t * t * 0.042;
  }
  if (y <= 1.18) {
    // Subtle convex automotive belly bulge peaking around y = 0.96
    const u = (y - 0.62) / 0.56;
    return 0.835 + Math.sin(u * Math.PI) * 0.024 - Math.max(0, u - 0.72) * 0.035;
  }
  // Cabin tumblehome: windows & pillars lean gracefully inward up to the hardtop roof (0.822 -> 0.745)
  const u = Math.min(1, (y - 1.18) / 0.64);
  return 0.822 - u * 0.077;
}

/** Build the complete realistic Jeep Wrangler JL Rubicon. */
export function buildJeep(jeepTextures) {
  const body = new Bucket(PAINT_LAYOUT);
  const headLenses = new Bucket(LENS_LAYOUT);
  const tailLenses = new Bucket(LENS_LAYOUT);
  const glass = new Part();
  const rect = jeepTextures.decals.rects;

  // =========================================================================
  // 1. LADDER CHASSIS, DANA 44 SOLID AXLES, HELICAL COIL SPRINGS & FOX SHOCKS
  // =========================================================================
  body.pair(slab(0.35, 0.45, 0.34, 0.46, -2.18, 2.26, 0.012, 1), CHASSIS(0.6));
  body.add(slab(-0.44, 0.44, 0.34, 0.45, -0.58, 0.68, 0.015, 1), CHASSIS(0.55));
  body.add(slab(-0.42, 0.42, 0.36, 0.46, -1.98, -1.52, 0.015, 1), CHASSIS(0.55));
  // Brushed-aluminum stamped Rubicon front bash/skid plate with cooling ribs
  body.add(box(0.86, 0.032, 0.56, 0.010, 2).rx(0.42).at(0, 0.44, 2.08), ALUM_SKID(0.86));
  for (const sx of [-0.26, -0.09, 0.09, 0.26]) {
    body.add(box(0.04, 0.018, 0.40, 0.005, 1).rx(0.42).at(sx, 0.43, 2.09), STEEL_BLACK(0.75));
  }

  // Front & rear Dana 44 solid axles with ribbed diff covers, helical coil springs, red Fox shocks & steering linkage
  for (const [az, diffX] of [[1.46, -0.14], [-1.46, 0.06]]) {
    body.add(cyl(0.046, TRACK_HALF_W * 1.92, 14, 'x').at(0, WHEEL_RADIUS, az), CHASSIS(0.65));
    body.add(sphere(0.118, 14, 12).scale(1.0, 1.0, 1.15).at(diffX, WHEEL_RADIUS, az), CHASSIS(0.7));
    // Red anodized Dana 44 differential cover accent
    body.add(sphere(0.098, 12, 10).scale(0.95, 0.95, 0.42).at(diffX, WHEEL_RADIUS, az + (az > 0 ? 0.095 : -0.095)), RUBICON_RED(0.82));
    // Real helical coil springs + Fox piggyback red shocks on both sides!
    for (const s of [-1, 1]) {
      body.add(coilSpring(s * 0.48, WHEEL_RADIUS + 0.05, WHEEL_RADIUS + 0.36, az, 0.052, 0.0095, 5.5), STEEL_BLACK(0.85));
      const sz = az + (az > 0 ? -0.08 : 0.08);
      body.add(cyl(0.025, 0.24, 10, 'y').at(s * 0.56, WHEEL_RADIUS + 0.24, sz), RUBICON_RED(0.94));
      body.add(cyl(0.013, 0.18, 8, 'y').at(s * 0.56, WHEEL_RADIUS + 0.11, sz), CHROME(0.90));
      // Lower control arms tying axle back to ladder frame
      body.add(rodBetween([s * 0.52, WHEEL_RADIUS - 0.03, az], [s * 0.42, 0.40, az > 0 ? 0.65 : -0.65], 0.022, 8), STEEL_BLACK(0.7));
    }
    // Red Brembo-style brake calipers visible behind alloy spokes
    body.pair(box(0.056, 0.12, 0.086, 0.012, 1).at(TRACK_HALF_W - 0.078, WHEEL_RADIUS + 0.055, az + (az > 0 ? -0.115 : 0.115)), RUBICON_RED(0.96));
  }
  // Front steering tie rod & track bar (visible right beneath the front bumper!)
  body.add(rodBetween([-0.68, WHEEL_RADIUS + 0.04, 1.56], [0.68, WHEEL_RADIUS + 0.04, 1.56], 0.018, 8), STEEL_BLACK(0.82));
  body.add(rodBetween([-0.55, WHEEL_RADIUS + 0.08, 1.60], [0.42, 0.60, 1.58], 0.016, 8), STEEL_BLACK(0.82));
  // Driveshafts, stainless transverse muffler canister, rear sway bar & dual-wall chrome exhaust tailpipe
  body.add(rodBetween([0, 0.44, 0.15], [-0.14, WHEEL_RADIUS, 1.46], 0.032, 8), CHASSIS(0.6));
  body.add(rodBetween([0, 0.44, -0.15], [0.06, WHEEL_RADIUS, -1.46], 0.032, 8), CHASSIS(0.6));
  // Transverse brushed-stainless rear muffler + exhaust hanger straps (visible under rear bumper!)
  body.add(cyl(0.072, 0.54, 14, 'x').at(-0.08, 0.37, -1.96), ALUM_SKID(0.78));
  body.add(rodBetween([-0.55, WHEEL_RADIUS + 0.06, -1.56], [0.55, WHEEL_RADIUS + 0.06, -1.56], 0.015, 8), STEEL_BLACK(0.80));
  body.add(cyl(0.044, 0.56, 14, 'z').at(-0.56, 0.37, -1.98), CHROME(0.86));
  body.add(torus(0.044, 0.006, 6, 14).at(-0.56, 0.37, -2.26), CHROME(0.94));
  body.add(cyl(0.035, 0.06, 14, 'z').at(-0.56, 0.37, -2.25), CHASSIS(0.25));

  // =========================================================================
  // 2. SCULPTED AUTOMOTIVE BODY TUB, CURVED DOORS, INNER WHEEL WELLS & ROCK RAILS
  // =========================================================================
  // Interior floor pan & rear cargo deck
  body.add(slab(-0.76, 0.76, 0.45, 0.50, -2.14, 0.78, 0.01, 1), CABIN_CARPET(0.75));
  // Inner firewall / engine bay tub (kept inside |x| <= 0.56 for steered front wheel clearance)
  body.add(slab(-0.56, 0.56, 0.48, 1.18, 0.78, 2.16, 0.02, 1), CHASSIS(0.65));

  // Inner black molded plastic wheel-well splash liners (eliminates any see-through gap over all 4 tires!)
  for (const [az, innerX, outerX, topY] of [[1.46, 0.55, 0.96, 0.95], [-1.46, 0.58, 0.96, 0.94]]) {
    const liner = surface((u, v) => {
      const a = -0.15 + u * (Math.PI + 0.3); // sweeps over wheel arch
      const r = 0.50;
      const x = innerX + (outerX - innerX) * v;
      return [x, Math.min(topY, 0.43 + Math.sin(a) * r), az + Math.cos(a) * r];
    }, 18, 3, (_x, y, z) => [0, -(y - 0.43), -(z - az)]);
    body.pair(liner, SEAL_RUBBER(0.55));
    // Inner vertical backing bulkhead inside wheel arch
    body.pair(slab(innerX - 0.02, innerX + 0.02, 0.44, topY, az - 0.52, az + 0.52), SEAL_RUBBER(0.50));
  }

  // Sculpted curved door & body side flanks (z = -0.96 .. +0.77, y = 0.46 .. 1.18) with automotive tumblehome & shoulder crease!
  const doorSkinX = (y) => bodyHalfX(y) - Math.exp(-(((y - 1.08) / 0.028) ** 2)) * 0.010;
  const doorSkin = surface((u, v) => {
    const z = -0.96 + u * 1.73;
    const y = 0.46 + v * 0.72;
    return [doorSkinX(y), y, z];
  }, 16, 12, () => [1, 0, 0]);
  body.pair(doorSkin, BODY_GREEN(1.0));
  // Door thickness backing (inner door panel shell)
  body.pair(slab(0.71, 0.77, 0.48, 1.17, -0.96, 0.77, 0.015, 1), CABIN_DARK(0.82));
  // Beltline upper windowsill ledge
  body.pair(slab(0.71, 0.822, 1.155, 1.188, -0.96, 0.77, 0.012, 1), BODY_GREEN(0.98));

  // Rear quarter sculpted flanks above & behind rear wheel arch (z = -2.18 .. -0.96)
  const rearUpperSkin = surface((u, v) => {
    const z = -2.18 + u * 1.22;
    const y = 0.94 + v * 0.24;
    const crease = Math.exp(-(((y - 1.08) / 0.028) ** 2)) * 0.010;
    return [bodyHalfX(y) - crease, y, z];
  }, 12, 6, () => [1, 0, 0]);
  body.pair(rearUpperSkin, BODY_GREEN(1.0));
  // Rear corner flank behind rear tire (z = -2.18 .. -1.94, y = 0.48 .. 0.96)
  const rearTailSkin = surface((u, v) => {
    const z = -2.18 + u * 0.24;
    const y = 0.48 + v * 0.48;
    return [bodyHalfX(y), y, z];
  }, 4, 8, () => [1, 0, 0]);
  body.pair(rearTailSkin, BODY_GREEN(1.0));
  // Solid backing behind rear quarters
  body.pair(slab(0.71, 0.80, 0.94, 1.18, -2.18, -0.95, 0.015, 1), BODY_GREEN(0.95));
  body.pair(slab(0.71, 0.80, 0.48, 0.96, -2.18, -1.94, 0.015, 1), BODY_GREEN(0.95));

  // Sculpted Rear Tailgate with heavy-duty cast reinforcement hinge plate, Torx bolts & perimeter shut-line
  body.add(slab(-0.825, 0.825, 0.48, 1.18, -2.20, -2.08, 0.028, 2), BODY_GREEN(1.0));
  // Recessed tailgate perimeter shut-line seam
  body.add(box(0.008, 0.66, 0.010, 0.002, 1).at(0.755, 0.83, -2.202), SEAL_RUBBER(0.45));
  body.add(box(0.008, 0.66, 0.010, 0.002, 1).at(-0.755, 0.83, -2.202), SEAL_RUBBER(0.45));
  // Heavy-duty cast reinforcement tailgate hinges on right side (-X, authentic Wrangler swing-gate!)
  body.add(box(0.18, 0.42, 0.022, 0.008, 1).at(-0.66, 0.87, -2.206), STEEL_BLACK(0.92));
  for (const hy of [0.72, 1.02]) {
    body.add(box(0.155, 0.060, 0.040, 0.010, 1).at(-0.68, hy, -2.208), STEEL_BLACK(0.95));
    body.add(cyl(0.015, 0.066, 10, 'y').at(-0.755, hy, -2.216), STEEL_BLACK(0.95));
    for (const bx of [-0.62, -0.70]) {
      body.add(cyl(0.007, 0.012, 6, 'z').at(bx, hy, -2.226), CHROME(0.92));
    }
  }
  // Contoured tailgate latch handle with recessed finger pocket & lock cylinder on left (+X)
  body.add(box(0.145, 0.072, 0.022, 0.008, 1).at(0.64, 0.98, -2.202), SEAL_RUBBER(0.75));
  body.add(box(0.125, 0.048, 0.042, 0.010, 1).at(0.64, 0.98, -2.212), TRIM_BLACK(0.95));
  body.add(cyl(0.009, 0.014, 8, 'z').at(0.59, 0.98, -2.230), CHROME(0.92));
  // Brushed-silver "Jeep" decal badge on tailgate left
  body.add(quadPart(
    [0.72, 0.80, -2.212], [0.54, 0.80, -2.212],
    [0.54, 0.865, -2.212], [0.72, 0.865, -2.212],
    [0, 0, -1],
  ), decalStyle(rect.jeepBadge, 0x2d4a35, 0.22, 0.26, 0.88));

  // Heavy-duty black steel rock sliders / rub rails with tubular side step bar & mounting gussets
  body.pair(slab(0.77, 0.92, 0.355, 0.435, -0.94, 0.88, 0.022, 2), STEEL_BLACK(0.90));
  body.pair(cyl(0.028, 1.78, 12, 'z').at(0.945, 0.385, -0.03), STEEL_BLACK(0.92));
  for (const gz of [-0.72, 0.0, 0.72]) {
    body.pair(box(0.12, 0.045, 0.065, 0.008, 1).at(0.86, 0.385, gz), STEEL_BLACK(0.88));
  }

  // Smoothly sculpted front cowl & fender cheeks (z = +0.77 .. +1.05), seamlessly matching doorSkin at z=0.77 and hood width at top!
  const cowlX = (y, z) => {
    const tz = Math.max(0, Math.min(1, (z - 0.77) / 0.28));
    const base = y <= 1.18 ? doorSkinX(y) : 0.822 - ((y - 1.18) / 0.04) * 0.047;
    const taper = tz * (0.048 + Math.max(0, y - 1.00) * 0.14);
    return base - taper;
  };
  // Upper sculpted cowl & fender cheek (y = 0.86 .. 1.22)
  body.pair(surface((u, v) => {
    const z = 0.77 + u * 0.28;
    const y = 0.86 + v * 0.36;
    return [cowlX(y, z), y, z];
  }, 8, 10, () => [1, 0, 0]), BODY_GREEN(1.0));
  // Lower sill skin between front door shut-line & front wheel arch (z = 0.77 .. 0.94, y = 0.46 .. 0.87)
  body.pair(surface((u, v) => {
    const z = 0.77 + u * 0.17;
    const y = 0.46 + v * 0.41;
    return [cowlX(y, z), y, z];
  }, 4, 8, () => [1, 0, 0]), BODY_GREEN(1.0));
  // Solid inner cowl backing
  body.pair(slab(0.62, 0.74, 0.86, 1.20, 0.76, 1.04, 0.015, 1), BODY_GREEN(0.92));
  // Black fender side air vent gill flush on sculpted cheek behind front wheel arch
  body.pair(box(0.020, 0.14, 0.085, 0.006, 1).at(cowlX(0.95, 0.94) - 0.002, 0.95, 0.94), TRIM_BLACK(0.92));
  // Circular metallic "TRAIL RATED 4x4" decal badge hugged cleanly onto smooth cowl cheek (+0.005 m proud, 100% unclipped)
  for (const s of [-1, 1]) {
    const bz0 = 0.805, bz1 = 0.885, by0 = 1.035, by1 = 1.115;
    const x00 = s * (cowlX(by0, bz0) + 0.005), x10 = s * (cowlX(by0, bz1) + 0.005);
    const x11 = s * (cowlX(by1, bz1) + 0.005), x01 = s * (cowlX(by1, bz0) + 0.005);
    const badge = s > 0
      ? quadPart([x10, by0, bz1], [x00, by0, bz0], [x01, by1, bz0], [x11, by1, bz1], [1, 0, 0])
      : quadPart([x00, by0, bz0], [x10, by0, bz1], [x11, by1, bz1], [x01, by1, bz0], [-1, 0, 0]);
    body.add(badge, decalStyle(rect.trailRated, 0x2d4a35, 0.22, 0.26, 0.88));
  }
  // Cowl top panel & recessed louvered wiper cowl grille (width matched neatly to hood & A-pillars)
  body.add(slab(-0.775, 0.775, 1.16, 1.232, 0.76, 0.92, 0.018, 2), BODY_GREEN(1.0));
  body.add(slab(-0.65, 0.65, 1.222, 1.246, 0.78, 0.89, 0.006, 1), TRIM_BLACK(0.90));

  // Authentic exposed Wrangler door hinges (body-colored straps + stainless pins), recessed handles & flush curved panel gaps
  for (const hz of [0.72, -0.26]) {
    for (const hy of [0.68, 1.01]) {
      body.pair(box(0.028, 0.048, 0.092, 0.010, 1).at(doorSkinX(hy) + 0.008, hy, hz), BODY_DARK(0.95));
      body.pair(cyl(0.011, 0.056, 8, 'y').at(doorSkinX(hy) + 0.020, hy, hz + 0.032), STEEL_BLACK(0.95));
    }
  }
  // Recessed exterior door handles with push-button cylinders
  for (const dz of [-0.04, -0.86]) {
    body.pair(box(0.032, 0.046, 0.148, 0.012, 1).at(doorSkinX(1.04) + 0.010, 1.04, dz), TRIM_BLACK(0.95));
    body.pair(cyl(0.009, 0.016, 8, 'x').at(doorSkinX(1.04) + 0.024, 1.04, dz - 0.048), CHROME(0.90));
  }
  // Flush curved vertical door shut-lines following doorSkinX(y) exactly (zero protruding corners!)
  for (const [sz, yStart] of [[0.765, 0.48], [-0.185, 0.48], [-1.035, 0.96]]) {
    const gap = surface((u, v) => {
      const z = sz - 0.0035 + u * 0.007;
      const y = yStart + v * (1.165 - yStart);
      return [doorSkinX(y) + 0.0028, y, z];
    }, 2, 12, () => [1, 0, 0]);
    body.pair(gap, SEAL_RUBBER(0.45));
  }
  // Rear-left recessed fuel filler door (iconic black Wrangler Rubicon circular aluminum fuel cap!)
  body.add(cyl(0.088, 0.022, 18, 'x').at(bodyHalfX(0.99) + 0.004, 0.99, -1.86), TRIM_BLACK(0.94));
  body.add(torus(0.072, 0.006, 6, 18).ry(Math.PI / 2).at(bodyHalfX(0.99) + 0.016, 0.99, -1.86), STEEL_BLACK(0.95));

  // =========================================================================
  // 3. SCULPTED UNIFIED CLAMSHELL RUBICON HOOD & KINKED 7-SLOT WRANGLER JL GRILLE
  // =========================================================================
  // Single seamless clamshell hood surface: smooth crowned top -> rounded shoulder rollover -> flush side skirts (zero side seam!)
  const hoodHalfW = (v) => 0.775 - v * 0.075;
  const hood = surface((u, v) => {
    const s = u * 2 - 1;
    const absS = Math.abs(s);
    const signS = s < 0 ? -1 : 1;
    const z = 0.84 + v * 1.40;
    const hw = hoodHalfW(v);
    const noseDrop = v > 0.86 ? Math.pow((v - 0.86) / 0.14, 2) * 0.052 : 0;
    const topY = 1.242 - v * 0.048 - noseDrop;
    const r = 0.068; // smooth quarter-circle shoulder rollover radius
    const skirtBottom = 0.985;
    let x, y;
    if (absS <= 0.70) {
      const frac = absS / 0.70;
      x = signS * frac * (hw - r);
      y = topY + (1 - frac * frac) * 0.032;
    } else if (absS <= 0.86) {
      const th = ((absS - 0.70) / 0.16) * (Math.PI / 2);
      x = signS * (hw - r + Math.sin(th) * r);
      y = topY - (1 - Math.cos(th)) * r;
    } else {
      const t = (absS - 0.86) / 0.14;
      x = signS * (hw - t * 0.005);
      y = (topY - r) - t * ((topY - r) - skirtBottom);
    }
    return [x, y, z];
  }, 34, 20, () => [0, 1, 0]);
  body.add(hood, BODY_GREEN(1.0));

  // Raised sculpted Rubicon power dome + recessed louvered hood vents + "RUBICON" hood decals!
  const domeShape = [
    [-0.39, 0.98], [0.39, 0.98],
    [0.27, 2.08], [-0.27, 2.08],
  ];
  const dome = extrude(domeShape, 0.058, { bevel: 0.022, bevelSeg: 2 })
    .rx(Math.PI / 2)
    .warp((x, y, z) => {
      const t = Math.max(0, Math.min(1, (z - 0.98) / 1.10));
      return [x, y + 1.258 - t * 0.042, z];
    });
  body.add(dome, BODY_GREEN(1.0));
  // Twin Rubicon recessed black hood heat-extractor vents with angled slats
  for (const s of [-1, 1]) {
    body.add(box(0.145, 0.024, 0.30, 0.008, 1).ry(s * 0.09).rx(0.035).at(s * 0.24, 1.268, 1.48), TRIM_BLACK(0.92));
    for (let k = 0; k < 4; k++) {
      body.add(box(0.11, 0.012, 0.022, 0.003, 1).ry(s * 0.09).at(s * 0.24, 1.280, 1.38 + k * 0.065), STEEL_BLACK(0.88));
    }
  }
  // Crisp "RUBICON" red-outlined hood side decals hugging the smooth vertical clamshell hood flanks!
  for (const s of [-1, 1]) {
    const z0 = 1.24, z1 = 1.88;
    const v0 = (z0 - 0.84) / 1.40, v1 = (z1 - 0.84) / 1.40;
    const x0 = s * (hoodHalfW(v0) + 0.004);
    const x1 = s * (hoodHalfW(v1) + 0.004);
    const y0 = 1.078, y1 = 1.148;
    const q = s > 0
      ? quadPart([x1, y0, z1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z1], [1, 0.04, 0])
      : quadPart([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [-1, 0.04, 0]);
    body.add(q, decalStyle(rect.rubicon, 0x2d4a35, 0.22, 0.26, 0.88));
  }

  // Articulated 2-piece Jeep hood latches, 4 bolted hood hinges & windshield rest loops
  body.pair(box(0.034, 0.105, 0.044, 0.010, 1).at(0.715, 1.07, 1.98), TRIM_BLACK(0.96));
  body.pair(cyl(0.010, 0.052, 8, 'z').at(0.735, 1.08, 1.98), STEEL_BLACK(0.94));
  body.pair(box(0.048, 0.024, 0.065, 0.006, 1).at(0.32, 1.27, 0.96), TRIM_BLACK(0.95));
  body.pair(box(0.048, 0.022, 0.088, 0.006, 1).at(0.56, 1.248, 0.86), BODY_DARK(0.94));
  // Flexible black whip radio antenna on right cowl
  body.add(cyl(0.0045, 0.68, 6, 'y').at(-0.79, 1.56, 0.87), TRIM_BLACK(0.92));

  // ICONIC KINKED WRANGLER JL 7-SLOT GRILLE (z = +2.22, swept smoothly back at top!)
  // Deep dark radiator honeycomb mesh + dual cooling fan rings behind the 7 slots
  body.add(slab(-0.56, 0.56, 0.70, 1.14, 2.13, 2.18, 0.01, 1), CHASSIS(0.45));
  for (const fx of [-0.21, 0.21]) {
    body.add(torus(0.16, 0.012, 6, 18).at(fx, 0.92, 2.182), STEEL_BLACK(0.55));
    body.add(cyl(0.038, 0.02, 10, 'z').at(fx, 0.92, 2.184), STEEL_BLACK(0.60));
  }
  for (let gx = -0.44; gx <= 0.44; gx += 0.045) {
    body.add(cyl(0.004, 0.40, 4, 'y').at(gx, 0.92, 2.188), STEEL_BLACK(0.55));
  }
  for (let gy = 0.74; gy <= 1.10; gy += 0.055) {
    body.add(cyl(0.0035, 0.88, 4, 'x').at(0, gy, 2.188), STEEL_BLACK(0.50));
  }
  // Cut 7 rounded-stadium vertical slots cleanly out of the sculpted grille plate using polygon(outer, holes)!
  const grilleOuter = roundedRect(0, 0.935, 1.40, 0.48, 0.065, 6);
  const slotHoles = [];
  for (let i = 0; i < 7; i++) {
    const sx = -0.36 + i * 0.12;
    slotHoles.push(roundedRect(sx, 0.925, 0.074, 0.34, 0.032, 5).reverse());
  }
  // Kinked JL grille projection Z(y): vertical lower half, gently raked back above y = 1.00 into the hood!
  const grilleZ = (y) => 2.255 - Math.max(0, y - 0.99) * 0.19 - Math.max(0, 0.74 - y) * 0.10;
  const grilleFront = polygon(grilleOuter, slotHoles, (x, y) => [x, y, grilleZ(y)], [0, 0.08, 0.996]);
  grilleFront.computeNormals();
  body.add(grilleFront, BODY_GREEN(1.0));
  // Moulded outer lip returning grille depth cleanly back into the nose
  body.add(moulding(
    (o) => roundedRect(0, 0.935, 1.40 + o * 2, 0.48 + o * 2, 0.065 + Math.max(0, o), 6),
    [[0, 0], [0.008, -0.02], [0.008, -0.095]],
    (x, y, h) => [x, y, grilleZ(y) + h],
    [0, 0, 1],
  ), BODY_GREEN(0.95));
  // Satin-black recessed bezel surround inside each of the 7 stadium slots!
  for (let i = 0; i < 7; i++) {
    const sx = -0.36 + i * 0.12;
    body.add(moulding(
      (o) => roundedRect(sx, 0.925, 0.074 + o * 2, 0.34 + o * 2, 0.032, 5),
      [[0.006, 0.005], [0, 0.002], [0, -0.048]],
      (x, y, h) => [x, y, grilleZ(y) + h],
      [0, 0, 1],
    ), TRIM_BLACK(0.88));
  }
  // Brushed-silver "Jeep" decal emblem centered above the 7 slots!
  body.add(quadPart(
    [-0.095, 1.115, grilleZ(1.115) + 0.004], [0.095, 1.115, grilleZ(1.115) + 0.004],
    [0.095, 1.178, grilleZ(1.178) + 0.004], [-0.095, 1.178, grilleZ(1.178) + 0.004],
    [0, 0.15, 0.988],
  ), decalStyle(rect.jeepBadge, 0x2d4a35, 0.22, 0.26, 0.88));

  // Deeply recessed multi-element LED round Jeep headlights (chrome parabolic bowl + projector + glowing LED halo ring)
  for (const side of [-1, 1]) {
    const hx = side * 0.545, hy = 0.94, hz = 2.255;
    // Outer black recessed bucket + chrome trim ring
    body.add(torus(0.112, 0.015, 10, 28).at(hx, hy, hz + 0.006), TRIM_BLACK(0.96));
    body.add(torus(0.100, 0.011, 8, 28).at(hx, hy, hz + 0.010), CHROME(0.98));
    // Parabolic chrome reflector dish recessed behind the lens
    const dish = lathe([[0.028, -0.055], [0.068, -0.035], [0.098, 0.004]], 24, { crease: 0.8 }).rx(Math.PI / 2).at(hx, hy, hz);
    body.add(dish, CHROME(0.92));
    // Inner projector lens bulb + bright LED halo ring
    headLenses.add(sphere(0.036, 14, 10).scale(1, 1, 0.55).at(hx, hy, hz - 0.018), { color: [4.6, 3.8, 2.6] });
    headLenses.add(torus(0.088, 0.0075, 8, 28).at(hx, hy, hz + 0.012), { color: [4.0, 3.4, 2.4] });
    // Lower amber turn indicator bezel
    body.add(cyl(0.042, 0.022, 18, 'z').at(side * 0.56, 0.76, hz + 0.002), TRIM_BLACK(0.95));
    headLenses.add(cyl(0.033, 0.014, 18, 'z').at(side * 0.56, 0.76, hz + 0.012), { color: [2.8, 1.15, 0.14] });
  }

  // =========================================================================
  // 4. SCULPTED CURVED WRANGLER HIGH-CLEARANCE FENDER FLARES + LED DRL BARS
  // =========================================================================
  // Smooth multi-point curved front fender flare sweeping cleanly over the 34" front tire
  const buildFlare = (archPts, xInner, xOuter, lipDrop) => {
    const p = surface((u, v) => {
      const k = u * (archPts.length - 1);
      const i = Math.min(archPts.length - 2, Math.floor(k));
      const f = k - i;
      const z = archPts[i][0] + (archPts[i + 1][0] - archPts[i][0]) * f;
      const y = archPts[i][1] + (archPts[i + 1][1] - archPts[i][1]) * f;
      // v = 0 at body attachment, 0.78 at outer crown, 1.0 at downward-turned outer bevel lip
      const out = v < 0.78 ? v / 0.78 : 1.0;
      const drop = v < 0.78 ? Math.pow(out, 2) * 0.025 : 0.025 + ((v - 0.78) / 0.22) * lipDrop;
      const x = xInner + (xOuter - xInner) * out;
      return [x, y - drop, z];
    }, 24, 6, () => [0.5, 0.85, 0]);
    return p;
  };
  const frontArch = [
    [0.92, 0.52], [0.96, 0.74], [1.04, 0.94], [1.18, 1.01], [1.46, 1.025],
    [1.76, 1.01], [1.96, 0.96], [2.10, 0.88],
  ];
  body.pair(buildFlare(frontArch, 0.65, 1.01, 0.058), HARDTOP(0.96));
  // Underside thickness of front fender flare
  body.pair(buildFlare(frontArch, 0.65, 0.99, 0.058).at(0, -0.028, 0).flip(), SEAL_RUBBER(0.65));
  // Integrated slim Wrangler JL LED DRL + amber turn bar on front leading face of both front fenders
  body.pair(box(0.24, 0.036, 0.032, 0.008, 1).at(0.84, 0.905, 2.04), TRIM_BLACK(0.95));
  headLenses.add(box(0.11, 0.020, 0.016, 0.004, 1).at(0.79, 0.905, 2.058), { color: [3.6, 3.2, 2.6] });
  headLenses.add(box(0.11, 0.020, 0.016, 0.004, 1).at(-0.79, 0.905, 2.058), { color: [3.6, 3.2, 2.6] });
  body.pair(box(0.09, 0.022, 0.020, 0.004, 1).at(0.91, 0.905, 2.055), AMBER_REFLECTOR(1.0));

  // Smooth curved rear fender flare sweeping cleanly over the 34" rear tire
  const rearArch = [
    [-2.04, 0.60], [-1.96, 0.82], [-1.84, 0.98], [-1.64, 1.015], [-1.46, 1.02],
    [-1.26, 1.01], [-1.06, 0.92], [-0.97, 0.72], [-0.93, 0.52],
  ];
  body.pair(buildFlare(rearArch, 0.76, 1.01, 0.055), HARDTOP(0.96));
  body.pair(buildFlare(rearArch, 0.76, 0.99, 0.055).at(0, -0.028, 0).flip(), SEAL_RUBBER(0.65));

  // Exposed stainless fender-flare pocket bolts along front & rear flare arches (classic Rubicon overland hardware!)
  for (const arch of [frontArch, rearArch]) {
    for (let i = 1; i < arch.length - 1; i++) {
      const [bz, by] = arch[i];
      body.pair(cyl(0.0085, 0.016, 6, 'y').rz(-0.22).at(0.96, by - 0.015, bz), CHROME(0.88));
    }
  }

  // Molded heavy rubber expedition mudflaps hanging cleanly behind rear tires (+ small brass mounting rivets)
  body.pair(box(0.28, 0.24, 0.016, 0.004, 1).rx(0.10).at(0.84, 0.36, -1.94), SEAL_RUBBER(0.82));
  body.pair(box(0.26, 0.032, 0.022, 0.004, 1).at(0.84, 0.46, -1.93), STEEL_BLACK(0.90));
  for (const fx of [0.76, 0.84, 0.92]) {
    body.pair(cyl(0.006, 0.026, 6, 'z').at(fx, 0.46, -1.938), BRASS_TRIM(0.94));
  }

  // =========================================================================
  // 5. FACETED RUBICON STEEL BUMPERS, WINCH, TOW HOOKS, TAIL LAMPS & LICENSE PLATES
  // =========================================================================
  // Front Rubicon heavy-duty steel bumper with tapered wings
  body.add(box(1.52, 0.185, 0.21, 0.028, 2).at(0, 0.545, 2.345), STEEL_BLACK(0.96));
  body.pair(box(0.32, 0.165, 0.18, 0.024, 2).ry(0.24).at(0.86, 0.555, 2.285), STEEL_BLACK(0.94));
  // Recessed round fog lamps in beveled housings
  for (const side of [-1, 1]) {
    body.add(torus(0.056, 0.011, 8, 18).at(side * 0.53, 0.545, 2.45), TRIM_BLACK(0.92));
    body.add(cyl(0.052, 0.026, 16, 'z').at(side * 0.53, 0.545, 2.435), CHROME(0.85));
    headLenses.add(cyl(0.044, 0.014, 16, 'z').at(side * 0.53, 0.545, 2.452), { color: [3.4, 2.4, 1.1] });
  }
  // Recessed Warn-style off-road winch spool, aluminum hawse fairlead & red winch hook
  body.add(box(0.30, 0.082, 0.036, 0.008, 1).at(0, 0.56, 2.455), CHROME(0.92));
  body.add(cyl(0.068, 0.34, 14, 'x').at(0, 0.67, 2.31), STEEL_BLACK(0.85));
  body.add(cyl(0.058, 0.22, 14, 'x').at(0, 0.67, 2.31), styleColor(0x5d646d, 0.72, 0.35)); // braided synthetic winch line
  body.add(torus(0.032, 0.011, 6, 12, Math.PI * 1.4).at(0, 0.56, 2.482), RUBICON_RED(0.98));
  // Iconic forged Rubicon red tow hooks + steel gusseted tubular bull bar
  for (const side of [-1, 1]) {
    body.add(torus(0.042, 0.016, 8, 16, Math.PI * 1.45).ry(Math.PI / 2).rz(0.3).at(side * 0.36, 0.665, 2.385), RUBICON_RED(1.0));
  }
  body.add(tube([
    [-0.47, 0.635, 2.36], [-0.41, 0.96, 2.445], [-0.25, 1.055, 2.455],
    [0.25, 1.055, 2.455], [0.41, 0.96, 2.445], [0.47, 0.635, 2.36],
  ], 0.028, 12, 28, false), STEEL_BLACK(0.96));
  // Front license plate mounted neatly below winch fairlead
  body.add(quadPart(
    [-0.145, 0.445, 2.456], [0.145, 0.445, 2.456],
    [0.145, 0.585, 2.456], [-0.145, 0.585, 2.456],
    [0, 0, 1],
  ), decalStyle(rect.plate, 0xefe8d5, 0.35, 0.1, 0.4));

  // Rear heavy-duty steel bumper with non-slip ribbed step pad, dual red D-ring shackles, 2" hitch + wiring plug, sensors & illuminated plate!
  body.add(box(1.90, 0.175, 0.20, 0.028, 2).at(0, 0.535, -2.27), STEEL_BLACK(0.96));
  // Ribbed top bumper step pad
  body.add(box(0.88, 0.016, 0.145, 0.005, 1).at(0, 0.625, -2.27), TRIM_BLACK(0.92));
  for (let rx = -0.36; rx <= 0.36; rx += 0.08) {
    body.add(box(0.018, 0.010, 0.125, 0.002, 1).at(rx, 0.634, -2.27), STEEL_BLACK(0.88));
  }
  // 2" tow hitch receiver + safety-chain loops + 7-pin trailer socket
  body.add(box(0.095, 0.095, 0.09, 0.010, 1).at(0, 0.44, -2.35), STEEL_BLACK(0.85));
  body.add(box(0.064, 0.064, 0.02, 0.004, 1).at(0, 0.44, -2.392), CHASSIS(0.35));
  body.pair(box(0.055, 0.016, 0.042, 0.004, 1).at(0.075, 0.425, -2.35), STEEL_BLACK(0.85));
  body.add(cyl(0.022, 0.036, 10, 'z').at(-0.15, 0.465, -2.36), TRIM_BLACK(0.90));
  // Dual forged Rubicon red D-ring recovery shackles in bolted steel clevis tabs (left & right!)
  for (const side of [-1, 1]) {
    body.add(box(0.048, 0.082, 0.068, 0.008, 1).at(side * 0.44, 0.535, -2.368), STEEL_BLACK(0.94));
    body.add(torus(0.042, 0.014, 8, 16, Math.PI * 1.45).ry(Math.PI / 2).at(side * 0.44, 0.525, -2.392), RUBICON_RED(1.0));
    body.add(cyl(0.012, 0.064, 8, 'x').at(side * 0.44, 0.548, -2.385), CHROME(0.92));
  }
  // 4 recessed rear parking sensor bezels across the steel bumper
  for (const sx of [-0.66, -0.26, 0.26, 0.66]) {
    body.add(cyl(0.014, 0.012, 10, 'z').at(sx, 0.535, -2.370), TRIM_BLACK(0.88));
  }
  // Illuminated rear license plate housing + dual overhead plate lamps + decal ("GL · 1927")
  body.add(box(0.325, 0.178, 0.026, 0.006, 1).at(0.56, 0.695, -2.206), TRIM_BLACK(0.95));
  body.add(box(0.28, 0.028, 0.044, 0.006, 1).at(0.56, 0.788, -2.218), TRIM_BLACK(0.94)); // plate lamp visor hood
  for (const px of [0.49, 0.63]) {
    headLenses.add(box(0.024, 0.008, 0.014, 0.002, 1).at(px, 0.774, -2.226), { color: [1.8, 1.55, 1.15] });
  }
  body.add(quadPart(
    [0.70, 0.622, -2.222], [0.42, 0.622, -2.222],
    [0.42, 0.768, -2.222], [0.70, 0.768, -2.222],
    [0, 0, -1],
  ), decalStyle(rect.plate, 0xefe8d5, 0.35, 0.1, 0.4));

  // Sculpted 3D Jeep Wrangler JL Hourglass LED Tail Lights (recessed housing + glowing C-ring perimeter + white reverse bar + side marker!)
  for (const side of [-1, 1]) {
    const tx = side * 0.84, ty = 0.895, tz = -2.205;
    // Outer beveled satin-black bucket + dark smoked inner cavity
    body.add(box(0.132, 0.248, 0.112, 0.022, 2).at(tx, ty, tz), TRIM_BLACK(0.95));
    body.add(box(0.104, 0.212, 0.032, 0.012, 1).at(tx, ty, tz - 0.044), TAIL_HOUSING(0.88));
    body.add(box(0.064, 0.132, 0.014, 0.005, 1).at(tx, ty, tz - 0.056), CHASSIS(0.45));
    // Sculpted 3D glowing red LED hourglass perimeter (top bar, bottom bar, pinched side bars!)
    tailLenses.add(box(0.088, 0.026, 0.016, 0.005, 1).at(tx, ty + 0.076, tz - 0.059), { color: [3.4, 0.15, 0.07] });
    tailLenses.add(box(0.088, 0.026, 0.016, 0.005, 1).at(tx, ty - 0.076, tz - 0.059), { color: [3.4, 0.15, 0.07] });
    for (const s2 of [-1, 1]) {
      tailLenses.add(box(0.020, 0.062, 0.016, 0.004, 1).rz(s2 * 0.14).at(tx + s2 * 0.033, ty + 0.036, tz - 0.059), { color: [3.1, 0.14, 0.06] });
      tailLenses.add(box(0.020, 0.062, 0.016, 0.004, 1).rz(-s2 * 0.14).at(tx + s2 * 0.033, ty - 0.036, tz - 0.059), { color: [3.1, 0.14, 0.06] });
    }
    // Crisp horizontal white backup lamp strip in the center pinch + outer side red marker reflector
    headLenses.add(box(0.044, 0.026, 0.016, 0.004, 1).at(tx, ty, tz - 0.061), { color: [1.55, 1.50, 1.38] });
    tailLenses.add(box(0.012, 0.140, 0.038, 0.004, 1).at(tx + side * 0.064, ty, tz - 0.016), { color: [2.1, 0.12, 0.06] });
  }

  // =========================================================================
  // 6. ROUNDED-CORNER CABIN PILLARS, RUBBER WINDOW SEALS, MIRRORS & FREEDOM HARDTOP
  // =========================================================================
  // Raked curved windshield frame with rounded glass opening + black ceramic frit rubber seal!
  body.pair(rodBetween([0.79, 1.18, 0.79], [0.735, 1.815, 0.49], 0.046, 12), BODY_GREEN(1.0));
  body.add(box(1.52, 0.082, 0.088, 0.022, 2).rx(-0.42).at(0, 1.82, 0.49), BODY_GREEN(1.0));
  body.add(box(1.60, 0.058, 0.072, 0.016, 2).at(0, 1.188, 0.79), BODY_GREEN(1.0));
  // Molded black rubber gasket around windshield opening
  const wsSeal = moulding(
    (o) => roundedRect(0, 0, 1.38 + o * 2, 0.62 + o * 2, 0.045, 5),
    [[0.026, 0.012], [0, 0.012], [0, -0.018]],
    (x, y, h) => [x, 1.50 + y * 0.90 + h * 0.42, 0.64 - y * 0.44 + h * 0.90],
    [0, 0.42, 0.90],
  );
  body.add(wsSeal, SEAL_RUBBER(0.95));
  // Wiper pivot spindles on cowl (animated wiper arms & blades are mounted separately in train/index.js)
  for (const wx of [0.24, -0.32]) {
    body.add(cyl(0.014, 0.024, 8, 'y').at(wx, 1.225, 0.80), TRIM_BLACK(0.95));
  }

  // Sculpted Jeep wing mirrors with mounting bracket, dual stalk, amber LED turn strip & mirror glass
  for (const side of [-1, 1]) {
    body.add(box(0.045, 0.085, 0.11, 0.010, 1).at(side * 0.825, 1.14, 0.64), TRIM_BLACK(0.94));
    body.add(rodBetween([side * 0.83, 1.155, 0.62], [side * 1.00, 1.205, 0.59], 0.022, 10), TRIM_BLACK(0.96));
    body.add(box(0.118, 0.158, 0.084, 0.024, 2).at(side * 1.03, 1.23, 0.57), TRIM_BLACK(0.96));
    body.add(box(0.095, 0.132, 0.008, 0.003, 1).at(side * 1.03, 1.23, 0.526), CHROME(0.98));
    body.add(box(0.072, 0.016, 0.012, 0.003, 1).at(side * 1.04, 1.23, 0.612), AMBER_REFLECTOR(1.0));
  }

  // Side upper door frames & hardtop rear quarter walls with ROUNDED-CORNER window seals!
  // Helper: lean inward with cabin tumblehome X(y)
  const mapSide = (s) => (z, y, h = 0) => [s * (bodyHalfX(y) + h), y, z];

  for (const s of [-1, 1]) {
    // Upper painted door rail, B-pillar, C-pillar
    body.add(surface((u, v) => {
      const z = -1.08 + u * 1.59;
      const y = 1.74 + v * 0.075;
      return [s * bodyHalfX(y), y, z];
    }, 10, 2, () => [s, 0, 0]), BODY_GREEN(0.98));
    // B-pillar & C-pillar sculpted shells following cabin tumblehome
    for (const [z0, z1, mat] of [[-0.235, -0.125, BODY_GREEN(0.98)], [-1.14, -1.03, SAFARI_ROOF(0.96)]]) {
      body.add(surface((u, v) => {
        const z = z0 + u * (z1 - z0);
        const y = 1.16 + v * 0.64;
        return [s * bodyHalfX(y), y, z];
      }, 2, 6, () => [s, 0, 0]), mat);
      body.add(surface((u, v) => {
        const z = z0 + u * (z1 - z0);
        const y = 1.16 + v * 0.64;
        return [s * (bodyHalfX(y) - 0.055), y, z];
      }, 2, 6, () => [-s, 0, 0]), CABIN_DARK(0.82));
    }
    // Black molded rubber window seals around front door, rear door & rear hardtop cargo windows!
    const winSpecs = [
      { zc: 0.24, w: 0.72, h: 0.54, r: 0.045, topSkew: -0.12 }, // front door window
      { zc: -0.63, w: 0.76, h: 0.54, r: 0.050, topSkew: 0 },   // rear door window
      { zc: -1.59, w: 0.86, h: 0.53, r: 0.065, topSkew: 0.03 }, // rear cargo hardtop window
    ];
    for (const ws of winSpecs) {
      const seal = moulding(
        (o) => roundedRect(0, 0, ws.w + o * 2, ws.h + o * 2, ws.r, 5),
        [[0.024, 0.008], [0, 0.008], [0, -0.025]],
        (dz, dy, h) => {
          const y = 1.46 + dy;
          const z = ws.zc + dz + (dy > 0 ? (dy / (ws.h / 2)) * ws.topSkew : 0);
          return mapSide(s)(z, y, h);
        },
        [s, 0, 0],
      );
      body.add(seal, SEAL_RUBBER(0.92));
    }
  }

  // Rear D-pillars & Heritage Limestone Cream Safari Hardtop roof shell (warm two-tone countryside styling!)
  body.pair(rodBetween([0.81, 1.17, -2.14], [0.735, 1.815, -2.04], 0.058, 12), SAFARI_ROOF(0.96));
  body.pair(slab(0.71, 0.765, 1.73, 1.82, -2.08, -1.06, 0.022, 2), SAFARI_ROOF(0.98));
  body.add(slab(-0.745, 0.745, 1.73, 1.82, -2.10, -1.98, 0.022, 2), SAFARI_ROOF(0.98));
  body.pair(slab(0.74, 0.825, 1.16, 1.225, -2.16, -1.08, 0.014, 1), SAFARI_ROOF(0.96));

  // Smoothly crowned Heritage Cream Safari Hardtop roof panel (rounded transitions into roof rails)
  const roofShell = surface((u, v) => {
    const s = u * 2 - 1;
    const z = -2.07 + v * 2.58;
    const absS = Math.abs(s);
    const edgeDrop = absS > 0.80 ? Math.pow((absS - 0.80) / 0.20, 2) * 0.058 : 0;
    const endDrop = (v < 0.06 ? Math.pow((0.06 - v) / 0.06, 2) : v > 0.94 ? Math.pow((v - 0.94) / 0.06, 2) : 0) * 0.04;
    const crown = (1 - s * s) * 0.028;
    return [s * 0.755, 1.885 + crown - edgeDrop - endDrop, z];
  }, 18, 16, () => [0, 1, 0]);
  body.add(roofShell, SAFARI_ROOF(1.0));
  // Hardtop interior headliner ceiling
  body.add(slab(-0.72, 0.72, 1.79, 1.82, -2.04, 0.48, 0.01, 1), CABIN_DARK(0.78));
  // Contrasting dark-charcoal rain gutter drip rails + Freedom Top seam ribs
  body.pair(slab(0.735, 0.784, 1.785, 1.816, -2.08, 0.50, 0.008, 1), TRIM_BLACK(0.92));
  for (const rz of [-1.74, -1.34, -0.94, -0.54]) {
    body.add(slab(-0.62, 0.62, 1.885, 1.908, rz - 0.065, rz + 0.065, 0.008, 1), SAFARI_ROOF(0.97));
  }

  // Handcrafted Heritage Expedition Safari Roof Basket (tubular steel perimeter + oiled teak slats + overland gear!)
  // Perimeter mounting feet clamping into the roof drip rails
  for (const fz of [-1.86, -1.04, -0.22]) {
    body.pair(box(0.05, 0.075, 0.09, 0.008, 1).at(0.68, 1.915, fz), STEEL_BLACK(0.94));
    body.add(box(1.36, 0.024, 0.046, 0.006, 1).at(0, 1.948, fz), STEEL_BLACK(0.95));
  }
  // Tubular perimeter basket rail sweeping smoothly around the expedition deck
  const basketPts = [
    [-0.64, 2.02, -1.92], [0.64, 2.02, -1.92],
    [0.67, 2.02, -1.86], [0.67, 2.02, -0.18],
    [0.64, 2.02, -0.12], [-0.64, 2.02, -0.12],
    [-0.67, 2.02, -0.18], [-0.67, 2.02, -1.86],
    [-0.64, 2.02, -1.92],
  ];
  body.add(tube(basketPts, 0.017, 8, 44, false), STEEL_BLACK(0.96));
  // Vertical basket stanchions tying rail down to base frame
  for (const sz of [-1.84, -1.30, -0.76, -0.22]) {
    body.pair(cyl(0.012, 0.078, 8, 'y').at(0.66, 1.98, sz), STEEL_BLACK(0.92));
  }
  // 6 warm oiled-teak wood expedition deck slats (echoes Golden Line's timber craft!)
  for (let i = 0; i < 6; i++) {
    const sx = -0.52 + i * 0.208;
    body.add(box(0.145, 0.018, 1.72, 0.004, 1).at(sx, 1.958, -1.02), TEAK_WOOD(0.96));
  }
  // Strapped-down handcrafted overland gear on the safari deck:
  // 1) Ribbed Pelican-style expedition hard trunk (front-left) with structural lid ribs, corner bumpers, stainless latches & leather straps
  body.add(box(0.58, 0.145, 0.46, 0.020, 2).at(0.24, 2.038, -0.56), BODY_DARK(0.94));
  for (let r = -2; r <= 2; r++) {
    body.add(box(0.48, 0.014, 0.032, 0.004, 1).at(0.24, 2.114, -0.56 + r * 0.082), BODY_DARK(0.98));
  }
  for (const lx of [0.06, 0.42]) {
    body.add(box(0.032, 0.158, 0.476, 0.004, 1).at(lx, 2.038, -0.56), LEATHER_DARK(0.95));
    body.add(box(0.044, 0.034, 0.024, 0.004, 1).at(lx, 2.04, -0.794), BRASS_TRIM(0.98));
    body.add(box(0.044, 0.034, 0.024, 0.004, 1).at(lx, 2.04, -0.326), BRASS_TRIM(0.98));
  }
  // 2) Pair of molded sand-tan off-road traction recovery boards (rear-left) with alternating cleats & stainless mounting pins
  for (const bx of [0.16, 0.42]) {
    body.add(box(0.22, 0.038, 0.80, 0.009, 1).at(bx, 1.988, -1.38), RECOVERY_SAND(0.96));
    for (let k = -4; k <= 4; k++) {
      body.add(box(0.165, 0.013, 0.030, 0.003, 1).ry(k % 2 ? 0.12 : -0.12).at(bx, 2.010, -1.38 + k * 0.082), STEEL_BLACK(0.86));
    }
    for (const pz of [-1.62, -1.14]) {
      body.add(cyl(0.012, 0.056, 8, 'y').at(bx, 2.015, pz), CHROME(0.94));
    }
  }
  // 3) Rolled waxed-canvas overland side awning / bedroll strapped along right (-X) rack rail with steel L-brackets & end caps
  body.add(cyl(0.068, 1.56, 16, 'z').at(-0.56, 2.03, -1.04), CANVAS_TAN(0.96));
  for (const ez of [-1.82, -0.26]) {
    body.add(cyl(0.064, 0.014, 16, 'z').at(-0.56, 2.03, ez), LEATHER_DARK(0.94));
  }
  for (const bz of [-1.60, -1.04, -0.48]) {
    body.add(torus(0.071, 0.011, 6, 16).at(-0.56, 2.03, bz), LEATHER_DARK(0.96));
    body.add(box(0.030, 0.026, 0.028, 0.003, 1).at(-0.56, 2.104, bz), BRASS_TRIM(0.98));
    body.add(box(0.09, 0.022, 0.040, 0.004, 1).at(-0.62, 1.97, bz), STEEL_BLACK(0.90));
  }
  // 4) Classic military olive steel Jerry fuel can (rear-center) with 3D X-emboss ribs, triple carry handle & brass spout latch
  body.add(box(0.32, 0.115, 0.44, 0.018, 2).at(-0.22, 2.024, -1.52), BODY_GREEN(0.95));
  body.add(box(0.032, 0.016, 0.30, 0.004, 1).ry(0.68).at(-0.22, 2.084, -1.48), BODY_DARK(0.92));
  body.add(box(0.032, 0.016, 0.30, 0.004, 1).ry(-0.68).at(-0.22, 2.084, -1.48), BODY_DARK(0.92));
  for (const hx of [-0.30, -0.22, -0.14]) {
    body.add(cyl(0.010, 0.085, 8, 'z').at(hx, 2.04, -1.75), STEEL_BLACK(0.92));
  }
  body.add(cyl(0.026, 0.048, 10, 'z').at(-0.28, 2.035, -1.755), BRASS_TRIM(0.98));
  body.add(box(0.34, 0.022, 0.038, 0.004, 1).at(-0.22, 2.086, -1.52), LEATHER_DARK(0.94));

  // 5) Cast-iron Rubicon Red Hi-Lift Expedition Farm Jack clamped along left (+X) roof basket rail!
  body.add(box(0.032, 0.048, 1.24, 0.005, 1).at(0.705, 2.03, -1.04), STEEL_BLACK(0.94));
  // Perforated lifting-pin holes along jack steel beam
  for (let k = -9; k <= 9; k++) {
    body.add(cyl(0.007, 0.036, 6, 'x').at(0.705, 2.03, -1.04 + k * 0.058), CHASSIS(0.35));
  }
  body.add(box(0.072, 0.095, 0.14, 0.012, 1).at(0.715, 2.03, -1.32), RUBICON_RED(0.98)); // jack runner mechanism
  body.add(cyl(0.012, 0.52, 8, 'z').at(0.742, 2.045, -1.00), RUBICON_RED(0.96));       // red tubular jack handle
  body.add(box(0.068, 0.085, 0.045, 0.008, 1).at(0.705, 2.025, -1.66), STEEL_BLACK(0.92)); // steel base foot
  for (const jz of [-1.48, -0.60]) {
    body.add(box(0.055, 0.055, 0.035, 0.006, 1).at(0.68, 2.03, jz), STEEL_BLACK(0.90));
    body.add(cyl(0.012, 0.028, 6, 'x').at(0.73, 2.03, jz), BRASS_TRIM(0.98)); // brass mounting wingnut
  }

  // Rear tailgate glass bolted hinges, dual interior hydraulic gas struts, rear wiper + washer jet, spare hub backup camera & 3rd brake light!
  for (const rx of [-0.46, 0.46]) {
    body.add(box(0.054, 0.062, 0.048, 0.009, 1).at(rx, 1.77, -2.082), TRIM_BLACK(0.95));
    body.add(cyl(0.008, 0.012, 6, 'z').at(rx, 1.77, -2.106), CHROME(0.90));
    // Hydraulic rear-glass gas struts visible inside the rear window corners
    body.add(rodBetween([rx * 1.24, 1.24, -1.96], [rx * 1.24, 1.69, -2.04], 0.011, 8), STEEL_BLACK(0.88));
    body.add(rodBetween([rx * 1.24, 1.24, -1.96], [rx * 1.24, 1.46, -2.00], 0.0065, 6), CHROME(0.90));
  }
  // Roof-edge rear glass washer spray nozzle + articulated rear wiper motor boss, arm & blade
  body.add(box(0.032, 0.020, 0.032, 0.005, 1).at(0, 1.795, -2.09), TRIM_BLACK(0.94));
  body.add(cyl(0.022, 0.032, 10, 'z').at(0.11, 1.24, -2.138), TRIM_BLACK(0.95));
  body.add(rodBetween([0.11, 1.24, -2.148], [-0.26, 1.31, -2.135], 0.008, 6), TRIM_BLACK(0.95));
  body.add(box(0.28, 0.014, 0.016, 0.003, 1).rz(0.18).at(-0.18, 1.295, -2.142), SEAL_RUBBER(0.92));
  // Heavy-duty spare tire carrier hub + center backup camera housing & dark optical lens + high 3rd brake light stalk
  body.add(cyl(0.118, 0.27, 16, 'z').at(0, 1.05, -2.26), STEEL_BLACK(0.86));
  body.add(cyl(0.042, 0.14, 14, 'z').at(0, 1.06, -2.47), TRIM_BLACK(0.94));
  body.add(torus(0.026, 0.005, 6, 14).at(0, 1.06, -2.538), CHROME(0.94));
  body.add(sphere(0.018, 10, 8).scale(1, 1, 0.5).at(0, 1.06, -2.542), CHASSIS(0.25)); // rear backup camera lens!
  body.add(box(0.060, 0.37, 0.052, 0.010, 1).at(0, 1.39, -2.275), STEEL_BLACK(0.92));
  body.add(box(0.195, 0.054, 0.052, 0.010, 1).at(0, 1.558, -2.285), TRIM_BLACK(0.95));
  tailLenses.add(box(0.158, 0.028, 0.016, 0.004, 1).at(0, 1.558, -2.312), { color: [3.4, 0.14, 0.06] });

  // =========================================================================
  // 7. PHOTOREALISTIC WRANGLER JL INTERIOR (with canvas gauges, nav screen & stitched seats!)
  // =========================================================================
  // Sculpted upright Wrangler dashboard + stitched upper brow pad
  body.add(slab(-0.74, 0.74, 0.88, 1.18, 0.56, 0.78, 0.024, 2), CABIN_DARK(0.92));
  body.add(slab(-0.72, 0.72, 0.99, 1.125, 0.542, 0.585, 0.016, 2), BODY_GREEN(0.95));
  // Driver instrument cluster binnacle hood (+X = +0.40)
  body.add(slab(0.18, 0.62, 1.11, 1.215, 0.515, 0.72, 0.028, 2), CABIN_DARK(0.92));
  // Twin recessed analog gauges mapped from our crisp 2D canvas speedometer & tachometer!
  for (const [gx, gRect] of [[0.305, rect.tach], [0.495, rect.speedo]]) {
    body.add(torus(0.055, 0.008, 8, 24).at(gx, 1.122, 0.546), CHROME(0.92));
    const [u0, v0, u1, v1] = gRect;
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, hu = (u1 - u0) / 2, hv = (v1 - v0) / 2;
    const dial = polygon(ellipsePts(0, 0, 0.051, 0.051, 24), [], (a, b) => [gx - a, 1.122 + b, 0.552], [0, 0, -1]);
    body.add(dial, {
      uv: (px, py) => [cu + ((gx - px) / 0.051) * hu, cv + ((py - 1.122) / 0.051) * hv],
      color: [1, 1, 1],
      surf: [0.22, 0.0, -0.35, 0.3], // negative glow lights softly at dusk via materials.paint!
      panel: [0, 0, 0, 0],
    });
  }
  // Centre Uconnect 8.4" touchscreen bezel + live topographic navigation map decal!
  body.add(box(0.255, 0.165, 0.028, 0.010, 1).at(0, 1.072, 0.546), TRIM_BLACK(0.95));
  body.add(quadPart(
    [0.108, 1.005, 0.530], [-0.108, 1.005, 0.530],
    [-0.108, 1.138, 0.530], [0.108, 1.138, 0.530],
    [0, 0, -1],
  ), {
    ...decalStyle(rect.navScreen, 0xffffff, 0.16, 0.0, 0.5),
    surf: [0.16, 0.0, -0.42, 0.5], // glows warmly at dusk & in tunnels!
  });
  // Climate control dials & Rubicon red off-road rocker switches below screen
  for (const kx of [-0.075, 0, 0.075]) {
    body.add(cyl(0.016, 0.020, 12, 'z').at(kx, 0.945, 0.545), TRIM_BLACK(0.95));
    body.add(torus(0.016, 0.003, 6, 12).at(kx, 0.945, 0.535), CHROME(0.90));
  }
  body.add(box(0.11, 0.024, 0.018, 0.004, 1).at(0, 0.895, 0.546), RUBICON_RED(0.95)); // Axle lock / Sway bar toggle

  // 4 sculpted circular Jeep air vents with chrome bezel & directional louver bars
  for (const vx of [-0.62, -0.175, 0.175, 0.62]) {
    body.add(torus(0.038, 0.0065, 8, 20).at(vx, 1.06, 0.542), CHROME(0.92));
    body.add(cyl(0.034, 0.014, 16, 'z').at(vx, 1.06, 0.550), CHASSIS(0.65));
    body.add(box(0.052, 0.006, 0.006, 0.001, 1).at(vx, 1.06, 0.542), TRIM_BLACK(0.90));
  }
  // Classic Wrangler passenger dashboard grab bar
  body.add(tube([[-0.57, 1.05, 0.55], [-0.55, 1.05, 0.475], [-0.25, 1.05, 0.475], [-0.23, 1.05, 0.55]], 0.017, 10, 16, false), TRIM_BLACK(0.96));

  // Driver footwell pedals (gas & brake)
  body.add(box(0.085, 0.055, 0.014, 0.004, 1).rx(-0.5).at(0.41, 0.59, 0.66), STEEL_BLACK(0.85));
  body.add(box(0.045, 0.095, 0.014, 0.004, 1).rx(-0.55).at(0.28, 0.58, 0.68), STEEL_BLACK(0.85));

  // Centre console, leather armrest, twin cupholders, gear shifter, 4x4 transfer lever & handbrake
  body.add(slab(-0.145, 0.145, 0.50, 0.84, -0.38, 0.56, 0.024, 2), CABIN_DARK(0.88));
  body.add(slab(-0.132, 0.132, 0.825, 0.895, -0.35, 0.04, 0.028, 2), LEATHER_TAN(0.95));
  for (const cz of [0.12, 0.22]) body.add(torus(0.038, 0.006, 6, 16).rx(Math.PI / 2).at(-0.04, 0.842, cz), CHROME(0.85));
  // Automatic transmission shifter + 4x4 Hi/Lo transfer case lever + handbrake
  body.add(rodBetween([0.045, 0.80, 0.34], [0.045, 0.995, 0.31], 0.012, 8), CHROME(0.88));
  body.add(box(0.072, 0.036, 0.044, 0.012, 2).at(0.045, 1.01, 0.31), TRIM_BLACK(0.95)); // T-handle shifter
  body.add(rodBetween([-0.055, 0.80, 0.37], [-0.055, 0.935, 0.36], 0.010, 8), CHROME(0.88));
  body.add(sphere(0.023, 10, 8).at(-0.055, 0.95, 0.36), TRIM_BLACK(0.95));
  body.add(rodBetween([0.09, 0.82, -0.05], [0.09, 0.89, 0.14], 0.012, 8), TRIM_BLACK(0.92));

  // Door inner armrests & grab pulls
  body.pair(slab(0.64, 0.72, 0.86, 0.93, -0.96, 0.62, 0.020, 2), LEATHER_DARK(0.88));
  // Rearview mirror & folded sun visors
  body.add(rodBetween([0, 1.79, 0.53], [0, 1.665, 0.54], 0.009, 6), TRIM_BLACK(0.9));
  body.add(box(0.225, 0.058, 0.026, 0.012, 2).at(0, 1.655, 0.53), TRIM_BLACK(0.92));
  body.pair(box(0.36, 0.022, 0.135, 0.008, 1).rx(0.18).at(0.38, 1.765, 0.44), CABIN_DARK(0.86));

  // Body-colored tubular interior Sport Roll Cage + padded overhead speaker soundbar + nylon grab straps
  body.pair(rodBetween([0.67, 1.745, 0.46], [0.67, 1.745, -1.08], 0.036, 12), BODY_GREEN(0.92));
  body.add(cyl(0.036, 1.34, 12, 'x').at(0, 1.745, -0.22), BODY_GREEN(0.92));
  body.add(box(1.18, 0.088, 0.165, 0.028, 2).at(0, 1.735, -0.22), CABIN_DARK(0.86));
  body.add(cyl(0.034, 1.34, 12, 'x').at(0, 1.745, -1.08), BODY_GREEN(0.90));
  body.pair(rodBetween([0.67, 1.745, -1.08], [0.67, 1.18, -1.96], 0.034, 12), BODY_GREEN(0.90));
  // Snug paracord grab straps wrapped tightly around the overhead roll bar (zero air gap)
  body.pair(cyl(0.041, 0.052, 12, 'z').at(0.67, 1.745, 0.24), TRIM_BLACK(0.90));
  body.pair(box(0.028, 0.036, 0.072, 0.008, 1).at(0.67, 1.698, 0.24), TRIM_BLACK(0.92));

  // Sculpted bolstered Cognac Leather Seats with stitched cushion ribs & adjustable headrests
  const addSeat = (sx, sz) => {
    body.add(slab(sx - 0.18, sx + 0.18, 0.50, 0.68, sz - 0.22, sz + 0.22, 0.015, 1), CHASSIS(0.70));
    body.add(box(0.45, 0.125, 0.48, 0.045, 2).at(sx, 0.74, sz + 0.04), LEATHER_TAN(0.95));
    for (const s of [-1, 1]) {
      body.add(box(0.095, 0.155, 0.47, 0.035, 2).at(sx + s * 0.215, 0.785, sz + 0.03), LEATHER_DARK(0.92));
      body.add(box(0.090, 0.54, 0.145, 0.035, 2).rx(-0.23).at(sx + s * 0.215, 1.07, sz - 0.19), LEATHER_DARK(0.94));
    }
    body.add(box(0.44, 0.58, 0.12, 0.045, 2).rx(-0.23).at(sx, 1.07, sz - 0.22), LEATHER_TAN(0.96));
    // Horizontal stitched leather backrest pleats
    for (let k = 0; k < 4; k++) {
      body.add(box(0.30, 0.042, 0.025, 0.012, 1).rx(-0.23).at(sx, 0.89 + k * 0.095, sz - 0.125 - k * 0.022), LEATHER_TAN(0.98));
    }
    for (const px of [-0.072, 0.072]) {
      body.add(cyl(0.008, 0.125, 8, 'y').rx(-0.20).at(sx + px, 1.38, sz - 0.285), CHROME(0.88));
    }
    body.add(box(0.245, 0.19, 0.105, 0.042, 2).rx(-0.16).at(sx, 1.485, sz - 0.295), LEATHER_TAN(0.98));
  };
  addSeat(0.40, -0.02);  // Driver seat
  addSeat(-0.40, -0.02); // Front passenger seat

  // Rear 3-seat folding bench + 2 headrests
  body.add(box(1.30, 0.14, 0.48, 0.045, 2).at(0, 0.77, -0.84), LEATHER_TAN(0.92));
  body.add(box(1.30, 0.56, 0.13, 0.045, 2).rx(-0.22).at(0, 1.08, -1.10), LEATHER_TAN(0.92));
  for (const rx of [-0.42, 0.42]) {
    body.add(box(0.24, 0.18, 0.098, 0.036, 2).rx(-0.18).at(rx, 1.46, -1.17), LEATHER_TAN(0.95));
  }

  // =========================================================================
  // 8. AUTOMOTIVE TINTED REFLECTIVE GLASS (follows cabin tumblehome cleanly)
  // =========================================================================
  const wLen = Math.hypot(0.62, 0.30);
  const wNy = 0.30 / wLen, wNz = 0.62 / wLen;
  glass.append(quadPart(
    [-0.71, 1.20, 0.785], [0.71, 1.20, 0.785],
    [0.68, 1.79, 0.505], [-0.68, 1.79, 0.505],
    [0, wNy, wNz],
  ));
  glass.append(quadPart(
    [0.66, 1.20, -2.13], [-0.66, 1.20, -2.13],
    [-0.64, 1.75, -2.05], [0.64, 1.75, -2.05],
    [0, 0.14, -0.99],
  ));
  for (const side of [-1, 1]) {
    const xBot = side * (bodyHalfX(1.18) - 0.018);
    const xTop = side * (bodyHalfX(1.75) - 0.018);
    const addSidePane = (zFront, zRear, topFrontZ = zFront) => {
      const a = [xBot, 1.18, zRear];
      const b = [xBot, 1.18, zFront];
      const c = [xTop, 1.75, topFrontZ];
      const d = [xTop, 1.75, zRear];
      glass.append(side > 0 ? quadPart(a, b, c, d, [0.99, 0.12, 0]) : quadPart(b, a, d, c, [-0.99, 0.12, 0]));
    };
    addSidePane(0.73, -0.14, 0.49);
    addSidePane(-0.22, -1.04);
    addSidePane(-1.14, -2.04);
  }

  const glassGeo = new THREE.BufferGeometry();
  glassGeo.setAttribute('position', new THREE.Float32BufferAttribute(glass.p, 3));
  glassGeo.setAttribute('normal', new THREE.Float32BufferAttribute(glass.n, 3));
  glassGeo.setAttribute('uv', new THREE.Float32BufferAttribute(glass.t, 2));
  glassGeo.setIndex(glass.i);
  glassGeo.computeBoundingBox();
  glassGeo.computeBoundingSphere();

  return {
    body: occludeJeep(body.build()),
    headLenses: headLenses.build(),
    tailLenses: tailLenses.build(),
    glass: glassGeo,
    wheel: buildWheelGeometry(),
    steeringWheel: buildSteeringWheelGeometry(),
    constants: {
      wheelRadius: WHEEL_RADIUS,
      trackHalfW: TRACK_HALF_W,
      frontAxleZ: 1.46,
      rearAxleZ: -1.46,
      sparePos: [0, 1.06, -2.38],
      steeringPivot: JEEP_ANCHORS.steeringPivot,
    },
  };
}

function styleColor(hex, rough, metal) {
  return makeStyle(hex, rough, metal, 0, 0.85);
}
