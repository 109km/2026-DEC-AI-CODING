import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Path,
  Shape,
  ShapeGeometry,
  BoxGeometry,
  LatheGeometry,
  Vector2,
} from 'three';
import { DIMS } from './dims';

interface Pt2 {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

/**
 * Sample a rounded rectangle perimeter counter-clockwise with exact outward normals.
 * `hw`, `hh` are half-width / half-height, `r` is corner radius.
 */
function sampleRoundedRect(hw: number, hh: number, r: number, cornerSegs = 28, edgeSegs = 12): Pt2[] {
  const pts: Pt2[] = [];
  const ix = Math.max(0.001, hw - r);
  const iy = Math.max(0.001, hh - r);

  const corners = [
    { cx: ix, cy: iy, a0: 0, a1: Math.PI * 0.5 },             // TR
    { cx: -ix, cy: iy, a0: Math.PI * 0.5, a1: Math.PI },      // TL
    { cx: -ix, cy: -iy, a0: Math.PI, a1: Math.PI * 1.5 },     // BL
    { cx: ix, cy: -iy, a0: Math.PI * 1.5, a1: Math.PI * 2 },  // BR
  ];

  for (let c = 0; c < 4; c++) {
    const { cx, cy, a0, a1 } = corners[c];
    for (let i = 0; i < cornerSegs; i++) {
      const t = i / cornerSegs;
      const a = a0 + (a1 - a0) * t;
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      pts.push({ x: cx + nx * r, y: cy + ny * r, nx, ny });
    }
    // Straight edge connecting end of corner c to start of corner (c+1)%4
    const next = corners[(c + 1) % 4];
    const ex0 = cx + Math.cos(a1) * r;
    const ey0 = cy + Math.sin(a1) * r;
    const ex1 = next.cx + Math.cos(next.a0) * r;
    const ey1 = next.cy + Math.sin(next.a0) * r;
    const enx = Math.cos(a1);
    const eny = Math.sin(a1);
    for (let i = 0; i < edgeSegs; i++) {
      const t = i / edgeSegs;
      pts.push({
        x: ex0 + (ex1 - ex0) * t,
        y: ey0 + (ey1 - ey0) * t,
        nx: enx,
        ny: eny,
      });
    }
  }
  return pts;
}

/**
 * Helper: add rounded rectangle contour to a THREE.Shape or THREE.Path.
 */
function traceRoundedRect(target: Shape | Path, cx: number, cy: number, w: number, h: number, r: number, ccw: boolean) {
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw - 0.001, hh - 0.001);
  const segs = 20;

  const corners = ccw
    ? [
        { x: cx + hw - cr, y: cy + hh - cr, a0: 0, a1: Math.PI * 0.5 },
        { x: cx - hw + cr, y: cy + hh - cr, a0: Math.PI * 0.5, a1: Math.PI },
        { x: cx - hw + cr, y: cy - hh + cr, a0: Math.PI, a1: Math.PI * 1.5 },
        { x: cx + hw - cr, y: cy - hh + cr, a0: Math.PI * 1.5, a1: Math.PI * 2 },
      ]
    : [
        { x: cx + hw - cr, y: cy + hh - cr, a0: Math.PI * 0.5, a1: 0 },
        { x: cx + hw - cr, y: cy - hh + cr, a0: Math.PI * 2, a1: Math.PI * 1.5 },
        { x: cx - hw + cr, y: cy - hh + cr, a0: Math.PI * 1.5, a1: Math.PI },
        { x: cx - hw + cr, y: cy + hh - cr, a0: Math.PI, a1: Math.PI * 0.5 },
      ];

  let started = false;
  for (const c of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = c.a0 + (c.a1 - c.a0) * (i / segs);
      const px = c.x + Math.cos(a) * cr;
      const py = c.y + Math.sin(a) * cr;
      if (!started) {
        target.moveTo(px, py);
        started = true;
      } else {
        target.lineTo(px, py);
      }
    }
  }
  target.closePath();
}

/**
 * Helper: attach a vec4 `bake` attribute (ao, curvature, seam, extra) to a BufferGeometry.
 */
function attachBake(geo: BufferGeometry, ao = 1, curv = 0, seam = 0, extra = 0) {
  const count = geo.attributes.position.count;
  const arr = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    arr[i * 4 + 0] = ao;
    arr[i * 4 + 1] = curv;
    arr[i * 4 + 2] = seam;
    arr[i * 4 + 3] = extra;
  }
  geo.setAttribute('bake', new BufferAttribute(arr, 4));
}

/**
 * Merge multiple compatible non-indexed/indexed BufferGeometries with position, normal, uv, bake.
 */
function mergeGeos(geos: BufferGeometry[]): BufferGeometry {
  let totalVerts = 0;
  const unpacked = geos.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g.clone();
    if (!ng.attributes.normal) ng.computeVertexNormals();
    if (!ng.attributes.uv) {
      const uv = new Float32Array(ng.attributes.position.count * 2);
      ng.setAttribute('uv', new BufferAttribute(uv, 2));
    }
    if (!ng.attributes.bake) attachBake(ng);
    totalVerts += ng.attributes.position.count;
    return ng;
  });

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const bake = new Float32Array(totalVerts * 4);

  let vOffset = 0;
  for (const g of unpacked) {
    const count = g.attributes.position.count;
    pos.set(g.attributes.position.array as Float32Array, vOffset * 3);
    norm.set(g.attributes.normal.array as Float32Array, vOffset * 3);
    uv.set(g.attributes.uv.array as Float32Array, vOffset * 2);
    bake.set(g.attributes.bake.array as Float32Array, vOffset * 4);
    vOffset += count;
    g.dispose();
  }

  const out = new BufferGeometry();
  out.setAttribute('position', new BufferAttribute(pos, 3));
  out.setAttribute('normal', new BufferAttribute(norm, 3));
  out.setAttribute('uv', new BufferAttribute(uv, 2));
  out.setAttribute('bake', new BufferAttribute(bake, 4));
  return out;
}

/**
 * Build a smooth lofted perimeter ring from a 2D rounded-rect base contour and a 1D cross-section profile.
 * profile: array of { dr, z, nr, nz, curv, ao, seam }
 *   dr = outward radial offset from inner base contour
 *   z  = z position
 *   nr, nz = exact unit normal components in (radial, z) plane
 */
function buildLoftRing(
  basePts: Pt2[],
  profile: Array<{ dr: number; z: number; nr: number; nz: number; curv: number; ao: number; seam?: number }>,
  flipWinding = false
): BufferGeometry {
  const N = basePts.length;
  const M = profile.length;
  const positions = new Float32Array(N * M * 3);
  const normals = new Float32Array(N * M * 3);
  const uvs = new Float32Array(N * M * 2);
  const bakes = new Float32Array(N * M * 4);

  for (let j = 0; j < M; j++) {
    const p = profile[j];
    const vCoord = j / Math.max(1, M - 1);
    for (let i = 0; i < N; i++) {
      const b = basePts[i];
      const idx = j * N + i;
      positions[idx * 3 + 0] = b.x + b.nx * p.dr;
      positions[idx * 3 + 1] = b.y + b.ny * p.dr;
      positions[idx * 3 + 2] = p.z;

      const nl = Math.hypot(p.nr, p.nz) || 1;
      const nr = p.nr / nl;
      const nz = p.nz / nl;
      normals[idx * 3 + 0] = b.nx * nr;
      normals[idx * 3 + 1] = b.ny * nr;
      normals[idx * 3 + 2] = nz;

      uvs[idx * 2 + 0] = i / N;
      uvs[idx * 2 + 1] = vCoord;

      bakes[idx * 4 + 0] = p.ao;
      bakes[idx * 4 + 1] = p.curv;
      bakes[idx * 4 + 2] = p.seam ?? 0;
      bakes[idx * 4 + 3] = 0;
    }
  }

  const indices: number[] = [];
  for (let j = 0; j < M - 1; j++) {
    for (let i = 0; i < N; i++) {
      const i1 = (i + 1) % N;
      const a = j * N + i;
      const b = j * N + i1;
      const c = (j + 1) * N + i1;
      const d = (j + 1) * N + i;
      if (!flipWinding) {
        indices.push(a, d, b, b, d, c);
      } else {
        indices.push(a, b, d, b, c, d);
      }
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(positions, 3));
  geo.setAttribute('normal', new BufferAttribute(normals, 3));
  geo.setAttribute('uv', new BufferAttribute(uvs, 2));
  geo.setAttribute('bake', new BufferAttribute(bakes, 4));
  geo.setIndex(indices);
  return geo;
}

/**
 * 1. Anodized Aluminum Front Shell:
 * - Flat front face with exact cutouts for screen bezel & Click Wheel
 * - Smooth super-curved anodized perimeter roll down to parting seam (Z_SEAM)
 * - Inward machined chamfer walls for the screen recess & Click Wheel pocket
 */
export function buildFrontShell(): BufferGeometry {
  const flatHW = DIMS.HW - DIMS.FRONT_ROLL;
  const flatHH = DIMS.HH - DIMS.FRONT_ROLL;
  const flatR = DIMS.CORNER_R - DIMS.FRONT_ROLL;

  // A) Flat front plate with 2 holes (screen window + click wheel)
  const plateShape = new Shape();
  traceRoundedRect(plateShape, 0, 0, flatHW * 2, flatHH * 2, flatR, true);

  const screenHole = new Path();
  traceRoundedRect(
    screenHole,
    0,
    DIMS.SCREEN_CY,
    DIMS.SCREEN_OUTER_W,
    DIMS.SCREEN_OUTER_H,
    DIMS.SCREEN_OUTER_R,
    false
  );
  plateShape.holes.push(screenHole);

  const wheelHole = new Path();
  const wSegs = 96;
  for (let i = 0; i < wSegs; i++) {
    const a = -((i / wSegs) * Math.PI * 2); // clockwise hole
    const x = Math.cos(a) * DIMS.WHEEL_RECESS_R;
    const y = DIMS.WHEEL_CY + Math.sin(a) * DIMS.WHEEL_RECESS_R;
    if (i === 0) wheelHole.moveTo(x, y);
    else wheelHole.lineTo(x, y);
  }
  wheelHole.closePath();
  plateShape.holes.push(wheelHole);

  const flatGeo = new ShapeGeometry(plateShape, 1);
  flatGeo.translate(0, 0, DIMS.Z_FRONT);
  // Set exact +Z normals & bake
  const fCount = flatGeo.attributes.position.count;
  const fNorm = new Float32Array(fCount * 3);
  for (let i = 0; i < fCount; i++) {
    fNorm[i * 3 + 2] = 1;
  }
  flatGeo.setAttribute('normal', new BufferAttribute(fNorm, 3));
  attachBake(flatGeo, 1.0, 0.0, 0.0, 0.0);

  // B) Smooth pillowed anodized perimeter roll from flat edge (Z_FRONT) down to parting line (Z_SEAM)
  const baseOuter = sampleRoundedRect(flatHW, flatHH, flatR, 24, 10);
  const rollSteps = 18;
  const dzTotal = DIMS.Z_FRONT - DIMS.Z_SEAM;
  const drTotal = DIMS.FRONT_ROLL;

  // Use a smooth superellipse-inspired profile: gentle curve near front face, steeper into side seam
  const rollProfile: Array<{ dr: number; z: number; nr: number; nz: number; curv: number; ao: number; seam?: number }> = [];
  for (let s = 0; s <= rollSteps; s++) {
    const t = s / rollSteps;
    const theta = t * Math.PI * 0.5;
    // Slight squircle bias (p = 2.15) for authentic Apple anodized edge roll
    const c = Math.cos(theta);
    const sn = Math.sin(theta);
    const dr = drTotal * Math.pow(sn, 0.92);
    const z = DIMS.Z_SEAM + dzTotal * Math.pow(c, 0.88);
    // Numerical tangent along profile for exact smooth normal
    const eps = 0.002;
    const th0 = Math.max(0, theta - eps);
    const th1 = Math.min(Math.PI * 0.5, theta + eps);
    const ddr = drTotal * (Math.pow(Math.sin(th1), 0.92) - Math.pow(Math.sin(th0), 0.92));
    const ddz = dzTotal * (Math.pow(Math.cos(th1), 0.88) - Math.pow(Math.cos(th0), 0.88));
    // Tangent is (ddr, ddz) going outward and downward; outward normal is (-ddz, ddr)
    const nr = -ddz;
    const nz = ddr;
    const curv = Math.sin(theta * 2) * 0.85; // highest curvature along the beveled shoulder
    const seam = t > 0.92 ? (t - 0.92) / 0.08 : 0;
    const ao = 1.0 - seam * 0.25;
    rollProfile.push({ dr, z, nr, nz, curv, ao, seam });
  }
  // Add tiny inward step at parting line for realistic microscopic seam shadow
  rollProfile.push({ dr: drTotal - 0.014, z: DIMS.Z_SEAM - 0.008, nr: 0.4, nz: -0.92, curv: 0.1, ao: 0.32, seam: 1.0 });

  const rollGeo = buildLoftRing(baseOuter, rollProfile, false);

  // C) Machined inward chamfer wall around the Screen cutout
  const screenBase = sampleRoundedRect(
    DIMS.SCREEN_OUTER_W / 2,
    DIMS.SCREEN_OUTER_H / 2,
    DIMS.SCREEN_OUTER_R,
    14,
    6
  ).map((p) => ({ ...p, y: p.y + DIMS.SCREEN_CY }));

  const screenWallProfile = [
    { dr: 0.0, z: DIMS.Z_FRONT, nr: 0, nz: 1, curv: 0.65, ao: 0.96 },
    { dr: -0.012, z: DIMS.Z_FRONT - 0.008, nr: -0.7, nz: 0.7, curv: 0.85, ao: 0.86 },
    { dr: -0.018, z: DIMS.Z_LENS - 0.02, nr: -1, nz: 0.1, curv: 0.2, ao: 0.42 },
  ];
  const screenWallGeo = buildLoftRing(screenBase, screenWallProfile, true);

  // D) Machined inward recess wall around the Click Wheel pocket
  const wheelWallPts: Pt2[] = [];
  for (let i = 0; i < wSegs; i++) {
    const a = (i / wSegs) * Math.PI * 2;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    wheelWallPts.push({
      x: nx * DIMS.WHEEL_RECESS_R,
      y: DIMS.WHEEL_CY + ny * DIMS.WHEEL_RECESS_R,
      nx,
      ny,
    });
  }
  const wheelWallProfile = [
    { dr: 0.0, z: DIMS.Z_FRONT, nr: 0, nz: 1, curv: 0.55, ao: 0.95 },
    { dr: -0.010, z: DIMS.Z_FRONT - 0.010, nr: -0.75, nz: 0.66, curv: 0.75, ao: 0.78 },
    { dr: -0.012, z: DIMS.Z_WHEEL - 0.20, nr: -1, nz: 0, curv: 0.1, ao: 0.22 },
  ];
  const wheelWallGeo = buildLoftRing(wheelWallPts, wheelWallProfile, true);

  return mergeGeos([flatGeo, rollGeo, screenWallGeo, wheelWallGeo]);
}

/**
 * 2. Mirror-Polished Stainless Steel Back Shell:
 * - Starts right at the parting seam (Z_SEAM), curves smoothly into the rounded pillowed chrome back (Z_BACK)
 */
export function buildBackShell(): BufferGeometry {
  const flatHW = DIMS.HW - DIMS.BACK_ROLL;
  const flatHH = DIMS.HH - DIMS.BACK_ROLL;
  const flatR = Math.max(0.18, DIMS.CORNER_R - DIMS.BACK_ROLL);

  // Flat central mirror back plate (slightly crowned in Z via smooth radial dome)
  const backShape = new Shape();
  traceRoundedRect(backShape, 0, 0, flatHW * 2, flatHH * 2, flatR, false);
  const backFlat = new ShapeGeometry(backShape, 1);
  // Flip triangle winding so it faces -Z
  const idx = backFlat.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      idx.setX(i + 1, c);
      idx.setX(i + 2, b);
    }
  }
  backFlat.translate(0, 0, DIMS.Z_BACK);
  const count = backFlat.attributes.position.count;
  const norm = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) norm[i * 3 + 2] = -1;
  backFlat.setAttribute('normal', new BufferAttribute(norm, 3));
  attachBake(backFlat, 1.0, 0.0, 0.0, 0.0);

  // Smooth rounded mirror side-to-back curve from parting seam down to Z_BACK
  const baseBack = sampleRoundedRect(flatHW, flatHH, flatR, 24, 10);
  const steps = 20;
  const dzTotal = DIMS.Z_SEAM - DIMS.Z_BACK; // positive span ~0.665 cm
  const drTotal = DIMS.BACK_ROLL;            // 0.48 cm

  const profile: Array<{ dr: number; z: number; nr: number; nz: number; curv: number; ao: number; seam?: number }> = [];
  // Tiny dark seam lip meeting front shell
  profile.push({ dr: drTotal - 0.014, z: DIMS.Z_SEAM - 0.008, nr: 0.3, nz: 0.95, curv: 0.1, ao: 0.35, seam: 1.0 });

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const theta = t * Math.PI * 0.5;
    // t=0 is side seam (dr=drTotal, z=Z_SEAM); t=1 is flat back edge (dr=0, z=Z_BACK)
    const dr = drTotal * Math.pow(Math.cos(theta), 0.85);
    const z = DIMS.Z_SEAM - dzTotal * Math.pow(Math.sin(theta), 0.90);

    const eps = 0.002;
    const th0 = Math.max(0, theta - eps);
    const th1 = Math.min(Math.PI * 0.5, theta + eps);
    const ddr = drTotal * (Math.pow(Math.cos(th1), 0.85) - Math.pow(Math.cos(th0), 0.85));
    const ddz = -dzTotal * (Math.pow(Math.sin(th1), 0.90) - Math.pow(Math.sin(th0), 0.90));
    // Tangent goes inward (ddr < 0) and backward (ddz < 0); outward normal is (-ddz, ddr) -> (+, -)
    const nr = -ddz;
    const nz = ddr;
    const curv = Math.sin(theta * 2) * 0.8;
    const seam = t < 0.06 ? (0.06 - t) / 0.06 : 0;
    const ao = 1.0 - seam * 0.25;
    profile.push({ dr, z, nr, nz, curv, ao, seam });
  }

  const backRoll = buildLoftRing(baseBack, profile, false);

  return mergeGeos([backFlat, backRoll]);
}

/**
 * 3. Matte Polycarbonate Click Wheel Ring (centered at origin so it can tilt smoothly on button press!)
 */
export function buildClickWheel(): BufferGeometry {
  const segs = 96;
  const rOut = DIMS.WHEEL_OUTER_R;
  const rIn = DIMS.WHEEL_INNER_R;
  const bevel = 0.022;
  const depth = 0.075;

  // Lathe profile around Y, then rotate X +90 deg so axis is +Z.
  // Note: r decreasing across the front face yields +Z outward normals.
  const pts: Vector2[] = [
    new Vector2(rOut, -depth),
    new Vector2(rOut, -bevel * 0.5),
    new Vector2(rOut - bevel * 0.4, 0),
    new Vector2(rOut - bevel, 0.004),
    new Vector2((rIn + rOut) * 0.5, 0.006),
    new Vector2(rIn + bevel, 0.004),
    new Vector2(rIn + bevel * 0.4, 0),
    new Vector2(rIn, -bevel * 0.5),
    new Vector2(rIn, -depth),
  ];

  const geo = new LatheGeometry(pts, segs);
  geo.rotateX(Math.PI * 0.5);
  geo.computeVertexNormals();
  attachBake(geo, 1.0, 0.15, 0.0, 0.0);
  return geo;
}

/**
 * 4. Concave Anodized Center Select Button (centered at origin for physical press depression)
 */
export function buildCenterButton(): BufferGeometry {
  const segs = 72;
  const r = DIMS.CENTER_R;
  const dish = DIMS.CENTER_DISH;
  const bevel = 0.025;
  const steps = 16;

  // Smooth concave dish profile: ordered from outer edge down to r=0 so normals point +Z
  const pts: Vector2[] = [
    new Vector2(r, -0.08),
    new Vector2(r, -0.014),
    new Vector2(r - bevel * 0.35, 0.001),
  ];
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const rad = t * (r - bevel);
    // Smooth parabolic dish
    const z = -dish * (1 - t * t) + 0.004;
    pts.push(new Vector2(rad, z));
  }

  const geo = new LatheGeometry(pts, segs);
  geo.rotateX(Math.PI * 0.5);
  geo.computeVertexNormals();

  // Compute curvature bake: highest at rim bevel
  const pos = geo.attributes.position;
  const bake = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const rad = Math.hypot(x, y);
    const rim = Math.max(0, Math.min(1, (rad - (r - bevel * 2)) / (bevel * 2)));
    const ao = z < -0.01 ? 0.5 : 1.0 - rim * 0.12;
    bake[i * 4 + 0] = ao;
    bake[i * 4 + 1] = rim * 0.7;
    bake[i * 4 + 2] = 0;
    bake[i * 4 + 3] = 0;
  }
  geo.setAttribute('bake', new BufferAttribute(bake, 4));
  return geo;
}

/**
 * 5. Black Screen Mask (sits directly behind glass lens, framing the 4:3 active LCD)
 */
export function buildScreenMask(): BufferGeometry {
  const shape = new Shape();
  traceRoundedRect(shape, 0, DIMS.SCREEN_CY, DIMS.SCREEN_OUTER_W - 0.012, DIMS.SCREEN_OUTER_H - 0.012, DIMS.SCREEN_OUTER_R - 0.008, true);

  const lcdHole = new Path();
  traceRoundedRect(lcdHole, 0, DIMS.SCREEN_CY, DIMS.LCD_W, DIMS.LCD_H, 0.025, false);
  shape.holes.push(lcdHole);

  const geo = new ShapeGeometry(shape, 1);
  geo.translate(0, 0, DIMS.Z_MASK);
  attachBake(geo, 1.0, 0.0, 0.0, 0.0);
  return geo;
}

/**
 * 6. Cover Glass Lens over the LCD
 */
export function buildGlassLens(): BufferGeometry {
  const shape = new Shape();
  traceRoundedRect(shape, 0, DIMS.SCREEN_CY, DIMS.SCREEN_OUTER_W - 0.01, DIMS.SCREEN_OUTER_H - 0.01, DIMS.SCREEN_OUTER_R - 0.006, true);
  const geo = new ShapeGeometry(shape, 1);
  geo.translate(0, 0, DIMS.Z_LENS);
  // Normalize UVs to [0,1] across the lens
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2 + 0] = (pos.getX(i) / DIMS.SCREEN_OUTER_W) + 0.5;
    uv[i * 2 + 1] = ((pos.getY(i) - DIMS.SCREEN_CY) / DIMS.SCREEN_OUTER_H) + 0.5;
  }
  geo.setAttribute('uv', new BufferAttribute(uv, 2));
  attachBake(geo, 1.0, 0.0, 0.0, 0.0);
  return geo;
}

/**
 * 7. Active 4:3 LCD Plane (slightly recessed behind glass for authentic optical parallax)
 */
export function buildLcdPlane(): BufferGeometry {
  const hw = DIMS.LCD_W / 2 + 0.01;
  const hh = DIMS.LCD_H / 2 + 0.01;
  const cy = DIMS.SCREEN_CY;
  const z = DIMS.Z_LCD;

  const positions = new Float32Array([
    -hw, cy - hh, z,
     hw, cy - hh, z,
     hw, cy + hh, z,
    -hw, cy + hh, z,
  ]);
  const normals = new Float32Array([
    0, 0, 1,
    0, 0, 1,
    0, 0, 1,
    0, 0, 1,
  ]);
  const uvs = new Float32Array([
    0, 0,
    1, 0,
    1, 1,
    0, 1,
  ]);

  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(positions, 3));
  geo.setAttribute('normal', new BufferAttribute(normals, 3));
  geo.setAttribute('uv', new BufferAttribute(uvs, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  attachBake(geo, 1.0, 0.0, 0.0, 0.0);
  return geo;
}

/**
 * 8. Hardware edge details: Top Hold Switch, Top 3.5mm Headphone Jack, Bottom 30-pin Dock Connector
 */
export function buildHardwareDetails() {
  // Hold switch dark slot on top edge (y = HH - 0.01)
  const holdSlot = new BoxGeometry(DIMS.HOLD_W, 0.06, DIMS.HOLD_D);
  holdSlot.translate(DIMS.HOLD_X, DIMS.HH - 0.025, 0.0);
  attachBake(holdSlot, 0.4, 0, 0, 0);

  // Hold switch slider knob (metallic, shifted left when unlocked)
  const holdKnob = new BoxGeometry(DIMS.HOLD_W * 0.54, 0.075, DIMS.HOLD_D * 0.78);
  holdKnob.translate(DIMS.HOLD_X - DIMS.HOLD_W * 0.18, DIMS.HH - 0.005, 0.0);
  attachBake(holdKnob, 0.9, 0.4, 0, 0);

  // Hold switch tiny orange accent indicator (visible when locked)
  const holdOrange = new BoxGeometry(DIMS.HOLD_W * 0.34, 0.025, DIMS.HOLD_D * 0.65);
  holdOrange.translate(DIMS.HOLD_X + DIMS.HOLD_W * 0.22, DIMS.HH - 0.012, 0.0);
  attachBake(holdOrange, 0.9, 0, 0, 0);

  // 3.5mm Headphone jack ring & bore on top edge
  const jackRing = new CylinderGeometry(DIMS.JACK_R + 0.045, DIMS.JACK_R + 0.045, 0.04, 32);
  jackRing.translate(DIMS.JACK_X, DIMS.HH - 0.016, -0.02);
  attachBake(jackRing, 0.85, 0.5, 0, 0);

  const jackHole = new CylinderGeometry(DIMS.JACK_R, DIMS.JACK_R, 0.06, 32);
  jackHole.translate(DIMS.JACK_X, DIMS.HH - 0.006, -0.02);
  attachBake(jackHole, 0.15, 0, 0, 0);

  // Bottom 30-pin dock connector recessed housing + interior contact tongue
  const dockSlot = new BoxGeometry(DIMS.DOCK_W, 0.05, DIMS.DOCK_D);
  dockSlot.translate(0, -DIMS.HH + 0.018, -0.02);
  attachBake(dockSlot, 0.25, 0, 0, 0);

  const dockTongue = new BoxGeometry(DIMS.DOCK_W * 0.84, 0.035, DIMS.DOCK_D * 0.36);
  dockTongue.translate(0, -DIMS.HH + 0.006, -0.02);
  attachBake(dockTongue, 0.75, 0.2, 0, 0);

  // Dark inner backing seated deep behind the Click Wheel cavity so tilting never clips it
  const wheelBackplate = new CylinderGeometry(DIMS.WHEEL_RECESS_R + 0.04, DIMS.WHEEL_RECESS_R + 0.04, 0.04, 48);
  wheelBackplate.rotateX(Math.PI * 0.5);
  wheelBackplate.translate(0, DIMS.WHEEL_CY, DIMS.Z_WHEEL - 0.22);
  attachBake(wheelBackplate, 0.1, 0, 0, 0);

  return {
    holdSlot,
    holdKnob,
    holdOrange,
    jackRing,
    jackHole,
    dockSlot,
    dockTongue,
    wheelBackplate,
  };
}
