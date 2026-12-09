/**
 * Shared procedural GLSL helpers for photorealistic hardware materials:
 * - Analytical 3D gradient noise with derivatives (bead-blast, micro-grain, smudges)
 * - Fingerprints, skin oil patches, directional & circular micro-scratches, dust specks
 * - Crisp analytical 2D SDF silkscreen icons for the iPod Click Wheel (MENU, Prev, Next, Play/Pause)
 */

export const GLSL_NOISE = /* glsl */ `
vec3 ip_hash3(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 74.7)),
    dot(p, vec3(269.5, 183.3, 246.1)),
    dot(p, vec3(113.5, 271.9, 124.6))
  );
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float ip_hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// 3D gradient noise returning vec4(value, d/dx, d/dy, d/dz)
vec4 ip_noised(vec3 x) {
  vec3 i = floor(x);
  vec3 w = fract(x);
  vec3 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * w * w * (w * (w - 2.0) + 1.0);

  vec3 ga = ip_hash3(i + vec3(0.0, 0.0, 0.0));
  vec3 gb = ip_hash3(i + vec3(1.0, 0.0, 0.0));
  vec3 gc = ip_hash3(i + vec3(0.0, 1.0, 0.0));
  vec3 gd = ip_hash3(i + vec3(1.0, 1.0, 0.0));
  vec3 ge = ip_hash3(i + vec3(0.0, 0.0, 1.0));
  vec3 gf = ip_hash3(i + vec3(1.0, 0.0, 1.0));
  vec3 gg = ip_hash3(i + vec3(0.0, 1.0, 1.0));
  vec3 gh = ip_hash3(i + vec3(1.0, 1.0, 1.0));

  float va = dot(ga, w - vec3(0.0, 0.0, 0.0));
  float vb = dot(gb, w - vec3(1.0, 0.0, 0.0));
  float vc = dot(gc, w - vec3(0.0, 1.0, 0.0));
  float vd = dot(gd, w - vec3(1.0, 1.0, 0.0));
  float ve = dot(ge, w - vec3(0.0, 0.0, 1.0));
  float vf = dot(gf, w - vec3(1.0, 0.0, 1.0));
  float vg = dot(gg, w - vec3(0.0, 1.0, 1.0));
  float vh = dot(gh, w - vec3(1.0, 1.0, 1.0));

  float k0 = va;
  float k1 = vb - va;
  float k2 = vc - va;
  float k3 = ve - va;
  float k4 = va - vb - vc + vd;
  float k5 = va - vc - ve + vg;
  float k6 = va - vb - ve + vf;
  float k7 = -va + vb + vc - vd + ve - vf - vg + vh;

  float val = k0 + k1*u.x + k2*u.y + k3*u.z + k4*u.x*u.y + k5*u.y*u.z + k6*u.z*u.x + k7*u.x*u.y*u.z;
  vec3 grad = ga + (gb-ga)*u.x + (gc-ga)*u.y + (ge-ga)*u.z
            + (ga-gb-gc+gd)*u.x*u.y + (ga-gc-ge+gg)*u.y*u.z + (ga-gb-ge+gf)*u.z*u.x
            + (-ga+gb+gc-gd+ge-gf-gg+gh)*u.x*u.y*u.z
            + du * vec3(
                k1 + k4*u.y + k6*u.z + k7*u.y*u.z,
                k2 + k5*u.z + k4*u.x + k7*u.z*u.x,
                k3 + k6*u.x + k5*u.y + k7*u.x*u.y
              );
  return vec4(val, grad);
}

float ip_fbm(vec3 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 3; i++) {
    s += a * ip_noised(p).x;
    p = p * 2.07 + vec3(13.1, 7.7, 19.3);
    a *= 0.5;
  }
  return s;
}
`;

export const GLSL_WEAR = /* glsl */ `
// Realistic elliptical thumb/finger smudge with subtle ridge pattern
float ip_smudge(vec2 p, vec2 c, float ang, vec2 rad, float ridges) {
  vec2 d = p - c;
  float ca = cos(ang), sa = sin(ang);
  d = vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y) / rad;
  float r2 = dot(d, d);
  float env = exp(-r2 * 2.2);
  float warp = ip_noised(vec3(p * 3.8, 1.2)).x * 0.28;
  float r = length(d + vec2(0.0, warp));
  float ridge = 0.55 + 0.45 * sin(r * ridges * 6.28318);
  return env * mix(0.65, ridge, 0.55);
}

// Fine hair-like scratches in 2D local space (great for brushed/polished stainless back & glass)
float ip_scratches(vec2 p, float density, float seed) {
  float acc = 0.0;
  vec2 q = p * density;
  vec2 id = floor(q);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 cell = id + vec2(float(x), float(y));
      float h = ip_hash21(cell + seed);
      if (h > 0.62) {
        float ang = ip_hash21(cell + seed + 17.3) * 3.14159;
        vec2 o = cell + vec2(ip_hash21(cell + seed + 5.1), ip_hash21(cell + seed + 9.7));
        vec2 d = q - o;
        vec2 dir = vec2(cos(ang), sin(ang));
        float along = dot(d, dir);
        float perp = abs(dot(d, vec2(-dir.y, dir.x)));
        float len = 0.25 + 0.55 * ip_hash21(cell + seed + 31.2);
        float line = smoothstep(0.016, 0.0, perp) * smoothstep(len, len * 0.2, abs(along));
        acc = max(acc, line * (0.4 + 0.6 * ip_hash21(cell + seed + 41.9)));
      }
    }
  }
  return acc;
}

// Microscopic dust specks
float ip_dust(vec2 p, float scale) {
  vec2 q = p * scale;
  vec2 id = floor(q);
  vec2 f = fract(q);
  float h = ip_hash21(id + 71.4);
  if (h < 0.965) return 0.0;
  vec2 o = vec2(ip_hash21(id + 12.3), ip_hash21(id + 29.7)) * 0.7 + 0.15;
  float d = length(f - o);
  return smoothstep(0.08, 0.01, d) * (0.5 + 0.5 * ip_hash21(id + 99.1));
}

// Analytical 2D rounded box SDF for crisp per-pixel crevice AO
float ip_sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
`;

export const GLSL_WHEEL_ICONS = /* glsl */ `
float ip_sdSeg2(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

float ip_sdBox2(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// Right-pointing isosceles triangle centered at origin, half-width hx, half-height hy
float ip_sdTriRight(vec2 p, float hx, float hy) {
  // Vertices: (-hx, -hy), (-hx, +hy), (+hx, 0)
  vec2 a = vec2(-hx, -hy), b = vec2(hx, 0.0), c = vec2(-hx, hy);
  vec2 e0 = b - a, e1 = c - b, e2 = a - c;
  vec2 v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(
    vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
    vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
    vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}

// Crisp geometric stroke glyphs for "MENU" in local cm coordinates
float ip_glyphM(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.088, -0.095), vec2(-0.088, 0.095));
  d = min(d, ip_sdSeg2(p, vec2(-0.088, 0.095), vec2(0.0, -0.055)));
  d = min(d, ip_sdSeg2(p, vec2(0.0, -0.055), vec2(0.088, 0.095)));
  d = min(d, ip_sdSeg2(p, vec2(0.088, 0.095), vec2(0.088, -0.095)));
  return d - 0.020;
}

float ip_glyphE(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.058, -0.095), vec2(-0.058, 0.095));
  d = min(d, ip_sdSeg2(p, vec2(-0.058, 0.095), vec2(0.062, 0.095)));
  d = min(d, ip_sdSeg2(p, vec2(-0.058, 0.004), vec2(0.048, 0.004)));
  d = min(d, ip_sdSeg2(p, vec2(-0.058, -0.095), vec2(0.064, -0.095)));
  return d - 0.020;
}

float ip_glyphN(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.068, -0.095), vec2(-0.068, 0.095));
  d = min(d, ip_sdSeg2(p, vec2(-0.068, 0.095), vec2(0.068, -0.095)));
  d = min(d, ip_sdSeg2(p, vec2(0.068, -0.095), vec2(0.068, 0.095)));
  return d - 0.020;
}

float ip_glyphU(vec2 p) {
  float d = ip_sdSeg2(p, vec2(-0.066, 0.095), vec2(-0.066, -0.030));
  d = min(d, ip_sdSeg2(p, vec2(0.066, 0.095), vec2(0.066, -0.030)));
  // Smooth bottom arc
  vec2 q = p - vec2(0.0, -0.030);
  float arc = (q.y < 0.0) ? abs(length(q) - 0.066) : length(vec2(abs(q.x) - 0.066, q.y));
  d = min(d, arc);
  return d - 0.020;
}

// Returns silkscreen ink alpha [0..1] in Click Wheel local XY (cm)
float ip_wheelIcons(vec2 p, float aa) {
  float d = 1e5;

  // TOP: "MENU" centered at (0, 1.54)
  vec2 pm = p - vec2(0.0, 1.54);
  if (abs(pm.x) < 0.65 && abs(pm.y) < 0.22) {
    d = min(d, ip_glyphM(pm - vec2(-0.315, 0.0)));
    d = min(d, ip_glyphE(pm - vec2(-0.095, 0.0)));
    d = min(d, ip_glyphN(pm - vec2(0.105, 0.0)));
    d = min(d, ip_glyphU(pm - vec2(0.315, 0.0)));
  }

  // RIGHT: Next / Fast-Forward (two right triangles + vertical bar) at (+1.52, 0)
  vec2 pr = p - vec2(1.52, 0.0);
  if (abs(pr.x) < 0.35 && abs(pr.y) < 0.20) {
    d = min(d, ip_sdTriRight(pr - vec2(-0.115, 0.0), 0.078, 0.072));
    d = min(d, ip_sdTriRight(pr - vec2(0.035, 0.0), 0.078, 0.072));
    d = min(d, ip_sdBox2(pr - vec2(0.145, 0.0), vec2(0.020, 0.072)));
  }

  // LEFT: Prev / Rewind (mirror of right) at (-1.52, 0)
  vec2 pl = p - vec2(-1.52, 0.0);
  if (abs(pl.x) < 0.35 && abs(pl.y) < 0.20) {
    vec2 ml = vec2(-pl.x, pl.y);
    d = min(d, ip_sdTriRight(ml - vec2(-0.115, 0.0), 0.078, 0.072));
    d = min(d, ip_sdTriRight(ml - vec2(0.035, 0.0), 0.078, 0.072));
    d = min(d, ip_sdBox2(ml - vec2(0.145, 0.0), vec2(0.020, 0.072)));
  }

  // BOTTOM: Play / Pause (triangle + two vertical pause bars) at (0, -1.54)
  vec2 pb = p - vec2(0.0, -1.54);
  if (abs(pb.x) < 0.35 && abs(pb.y) < 0.20) {
    d = min(d, ip_sdTriRight(pb - vec2(-0.088, 0.0), 0.082, 0.076));
    d = min(d, ip_sdBox2(pb - vec2(0.068, 0.0), vec2(0.022, 0.074)));
    d = min(d, ip_sdBox2(pb - vec2(0.148, 0.0), vec2(0.022, 0.074)));
  }

  return 1.0 - smoothstep(-aa, aa, d);
}
`;
