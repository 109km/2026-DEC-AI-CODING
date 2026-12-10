// Six cottage, house and barn prefabs (built once at load and instanced, each instance taking its own
// render colour, brick batch, roof and paintwork), and the parish church with its spire.
// Local frame: front of the building toward +Z, ground at y = 0, foundations run down to -1.1.
import { KIND } from './materials.js';
import {
  builtWriter, paint, wallFrame, panel, relief, window_, door, walls, quoins, gableRoof, chimney, leanTo,
} from './buildkit.js';

export const HOUSE_COUNT = 13;
const DEG = Math.PI / 180;

function plinth(w, cx, cz, sx, sz, hex = 0x857c6d) {
  paint(w, KIND.ASHLAR, hex);
  w.box(cx - sx / 2 - 0.06, -1.15, cz - sz / 2 - 0.06, cx + sx / 2 + 0.06, 0.3, cz + sz / 2 + 0.06, { bottom: true });
}

const faces = (cx, cz, sx, sz) => ({
  front: wallFrame(cx, 0, cz + sz / 2, 0),
  back: wallFrame(cx, 0, cz - sz / 2, Math.PI),
  right: wallFrame(cx + sx / 2, 0, cz, Math.PI / 2),
  left: wallFrame(cx - sx / 2, 0, cz, -Math.PI / 2),
});

/** Brick two-storey cottage, slate roof, a chimney on each gable. */
function brickCottage(w) {
  const sx = 8, sz = 5.6, eaves = 4.9;
  paint(w, KIND.BRICK, 0x93503a, { mode: 2 });
  walls(w, 0, 0, sx, sz, 0, eaves);
  plinth(w, 0, 0, sx, sz);
  const F = faces(0, 0, sx, sz);
  door(w, F.front, 0, 0.12, 1.05, 2.1, { hood: true, id: 1 });
  let id = 3;
  for (const u of [-2.55, 2.55]) window_(w, F.front, u, 0.85, 1.15, 1.45, { id: id++ });
  for (const u of [-2.55, 0, 2.55]) window_(w, F.front, u, 3.15, 1.05, 1.32, { id: id++ });
  for (const u of [-2.2, 2.2]) { window_(w, F.back, u, 0.9, 1.0, 1.25, { id: id++, style: 'casement' }); window_(w, F.back, u, 3.15, 0.95, 1.2, { id: id++ }); }
  window_(w, F.right, 0.9, 3.2, 0.78, 1.05, { id: id++, style: 'small' });
  window_(w, F.left, -0.9, 1.0, 0.78, 1.05, { id: id++, style: 'small' });
  paint(w, KIND.COPING, 0xbfae8c);
  for (const f of [F.front, F.back]) relief(w, f, -sx / 2, 2.72, sx / 2, 2.86, 0, 0.05);
  const ridge = gableRoof(w, { cx: 0, cz: 0, sx, sz, eaves, pitch: 40 * DEG, gable: { kind: KIND.BRICK, colour: 0x93503a, mode: 2 } });
  for (const x of [-3.55, 3.55]) chimney(w, x, ridge, 0, { along: 'z', width: 0.95, height: 1.25, pots: 3 });
}

/** Low rendered cottage with a steep tiled roof and two dormers. */
function renderCottage(w) {
  const sx = 7.2, sz = 5.4, eaves = 3.05, pitch = 50 * DEG;
  paint(w, KIND.PLASTER, 0xe4dccb, { mode: 1 });
  walls(w, 0, 0, sx, sz, 0, eaves);
  plinth(w, 0, 0, sx, sz, 0x6f675b);
  const F = faces(0, 0, sx, sz);
  door(w, F.front, -0.8, 0.12, 1.0, 1.95, { fanlight: false, hood: true, id: 1 });
  window_(w, F.front, 1.65, 0.95, 1.5, 1.15, { style: 'casement', id: 2, surround: false, frame: 0x2f4a3a });
  window_(w, F.front, -2.65, 0.95, 0.95, 1.1, { style: 'casement', id: 3, surround: false, frame: 0x2f4a3a });
  paint(w, KIND.TIMBER, 0x4a3b2e);
  for (const [u, half] of [[1.65, 0.85], [-2.65, 0.58]]) { relief(w, F.front, u - half, 2.12, u + half, 2.28, 0, 0.1); relief(w, F.front, u - half, 0.8, u + half, 0.93, 0, 0.13); }
  window_(w, F.back, 1.5, 0.95, 1.3, 1.1, { style: 'casement', id: 4 });
  window_(w, F.back, -1.7, 0.95, 1.0, 1.1, { style: 'casement', id: 5 });
  window_(w, F.right, 0, 3.3, 0.8, 0.95, { style: 'small', id: 6 });
  window_(w, F.left, 0.7, 1.0, 0.8, 0.95, { style: 'small', id: 7 });
  const ridge = gableRoof(w, { cx: 0, cz: 0, sx, sz, eaves, pitch, kind: KIND.TILE, colour: 0xa0553a, gable: { kind: KIND.PLASTER, colour: 0xe4dccb, mode: 1 } });
  let id = 8;
  for (const x of [-1.75, 1.75]) {
    const zf = 1.95;
    const y0 = eaves + (sz / 2 - zf) * Math.tan(pitch) - 0.1, y1 = y0 + 1.15;
    paint(w, KIND.PLASTER, 0xe4dccb, { mode: 1 });
    w.box(x - 0.65, y0, zf - 1.25, x + 0.65, y1, zf, { bottom: true, top: true });
    window_(w, wallFrame(x, 0, zf, 0), 0, y0 + 0.2, 0.85, 0.8, { style: 'casement', id: id++, surround: false });
    gableRoof(w, { cx: x, cz: zf - 0.62, sx: 1.3, sz: 1.25, eaves: y1, pitch: 46 * DEG, axis: 'z', over: 0.18, verge: 0.2, kind: KIND.TILE, colour: 0xa0553a, gable: { kind: KIND.PLASTER, colour: 0xe4dccb, mode: 1 }, gutter: false });
  }
  chimney(w, 2.9, ridge, 0, { along: 'z', width: 0.8, height: 0.95, pots: 2, brick: 0x8a4a35 });
}

/** Stone cottage with quoins and a gabled porch. */
function stoneCottage(w) {
  const sx = 7.6, sz = 5.6, eaves = 4.5;
  paint(w, KIND.ASHLAR, 0x9b8f7a);
  walls(w, 0, 0, sx, sz, 0, eaves);
  plinth(w, 0, 0, sx, sz);
  quoins(w, 0, 0, sx, sz, 0.3, eaves - 0.05, 0xc0b296);
  const F = faces(0, 0, sx, sz);
  let id = 3;
  for (const u of [-2.3, 2.3]) window_(w, F.front, u, 0.9, 1.1, 1.4, { id: id++ });
  for (const u of [-2.3, 0, 2.3]) window_(w, F.front, u, 2.95, 1.0, 1.15, { id: id++ });
  for (const u of [-2.0, 2.0]) window_(w, F.back, u, 2.95, 0.95, 1.15, { id: id++ });
  window_(w, F.back, 1.6, 0.9, 1.2, 1.3, { id: id++ });
  window_(w, F.right, 0, 3.0, 0.75, 1.0, { id: id++, style: 'small' });
  // porch
  door(w, F.front, 0, 0.12, 1.0, 2.0, { fanlight: false, id: 1, colour: 0x6d2621 });
  paint(w, KIND.TIMBER, 0x57432f);
  for (const x of [-0.82, 0.82]) w.box(x - 0.07, -0.3, sz / 2 + 1.0, x + 0.07, 2.35, sz / 2 + 1.14);
  paint(w, KIND.ASHLAR, 0x8f8573);
  for (const x of [-0.9, 0.78]) w.box(x, -0.5, sz / 2, x + 0.12, 0.85, sz / 2 + 1.08);
  gableRoof(w, { cx: 0, cz: sz / 2 + 0.6, sx: 1.75, sz: 1.2, eaves: 2.35, pitch: 42 * DEG, axis: 'z', over: 0.16, verge: 0.2, gable: { kind: KIND.PAINT, colour: 0xdcd3bf }, finial: true, gutter: false });
  const ridge = gableRoof(w, { cx: 0, cz: 0, sx, sz, eaves, pitch: 38 * DEG, gable: { kind: KIND.ASHLAR, colour: 0x9b8f7a } });
  for (const x of [-3.3, 3.3]) chimney(w, x, ridge, 0, { along: 'z', width: 0.9, height: 1.05, pots: 2, brick: 0x877d6c });
}

/** L-shaped house: a gabled wing stepping forward, render under tiles. */
function wingHouse(w) {
  const main = { cx: 0, cz: -0.9, sx: 8.2, sz: 5.0, eaves: 4.7 };
  const wing = { cx: -2.15, cz: 2.45, sx: 3.8, sz: 2.4, eaves: 4.7 };
  paint(w, KIND.PLASTER, 0xd9c7a0, { mode: 1 });
  walls(w, main.cx, main.cz, main.sx, main.sz, 0, main.eaves);
  walls(w, wing.cx, wing.cz - 0.4, wing.sx, wing.sz + 0.8, 0, wing.eaves);
  plinth(w, main.cx, main.cz, main.sx, main.sz);
  plinth(w, wing.cx, wing.cz, wing.sx, wing.sz);
  const wf = wallFrame(wing.cx, 0, wing.cz + wing.sz / 2, 0);
  window_(w, wf, 0, 0.85, 1.7, 1.5, { id: 2, style: 'casement' });
  window_(w, wf, 0, 3.0, 1.35, 1.25, { id: 3 });
  const mf = wallFrame(main.cx, 0, main.cz + main.sz / 2, 0);
  door(w, mf, 0.75, 0.12, 1.05, 2.1, { id: 4, hood: true });
  window_(w, mf, 2.85, 0.9, 1.1, 1.4, { id: 6 });
  window_(w, mf, 0.75, 3.1, 0.9, 1.15, { id: 7 });
  window_(w, mf, 2.85, 3.1, 1.05, 1.25, { id: 8 });
  const F = faces(main.cx, main.cz, main.sx, main.sz);
  let id = 9;
  for (const u of [-2.4, 0.2, 2.4]) { window_(w, F.back, u, 3.1, 0.95, 1.2, { id: id++ }); window_(w, F.back, u, 0.9, 0.95, 1.2, { id: id++ }); }
  window_(w, F.right, 0.5, 1.0, 0.85, 1.15, { id: id++, style: 'small' });
  const gable = { kind: KIND.PLASTER, colour: 0xd9c7a0, mode: 1 };
  const ridge = gableRoof(w, { ...main, pitch: 40 * DEG, kind: KIND.TILE, colour: 0x9a5038, gable });
  gableRoof(w, { cx: wing.cx, cz: wing.cz - 1.1, sx: wing.sx, sz: wing.sz + 2.2, eaves: wing.eaves, pitch: 44 * DEG, axis: 'z', over: 0.28, kind: KIND.TILE, colour: 0x9a5038, gable, finial: true });
  chimney(w, 3.4, ridge, main.cz, { along: 'z', width: 0.95, height: 1.2, pots: 3 });
  chimney(w, -0.2, ridge, main.cz, { along: 'x', width: 0.85, height: 1.0, pots: 2 });
}

/** A broad stone farmhouse with a lean-to dairy. */
function farmhouse(w) {
  const sx = 9.6, sz = 6.2, eaves = 5.15;
  paint(w, KIND.ASHLAR, 0xa3967e);
  walls(w, -0.8, 0, sx, sz, 0, eaves);
  plinth(w, -0.8, 0, sx, sz);
  quoins(w, -0.8, 0, sx, sz, 0.3, eaves - 0.05);
  const F = faces(-0.8, 0, sx, sz);
  let id = 3;
  door(w, F.front, 0, 0.14, 1.15, 2.2, { id: 1, colour: 0x233a5e });
  for (const u of [-3.35, -1.75, 1.75, 3.35]) window_(w, F.front, u, 0.9, 1.0, 1.55, { id: id++ });
  for (const u of [-3.35, -1.75, 0, 1.75, 3.35]) window_(w, F.front, u, 3.3, 0.95, 1.35, { id: id++ });
  for (const u of [-3, 0, 3]) { window_(w, F.back, u, 3.3, 0.9, 1.25, { id: id++ }); window_(w, F.back, u, 0.95, 0.9, 1.25, { id: id++ }); }
  window_(w, F.left, 0.9, 3.35, 0.8, 1.15, { id: id++ });
  window_(w, F.left, -0.9, 1.0, 0.8, 1.15, { id: id++ });
  const ridge = gableRoof(w, { cx: -0.8, cz: 0, sx, sz, eaves, pitch: 36 * DEG, gable: { kind: KIND.ASHLAR, colour: 0xa3967e } });
  for (const x of [-5.1, -0.8, 3.5]) chimney(w, x, ridge, 0, { along: 'z', width: 1.0, height: 1.15, pots: 3, brick: 0x8b8070 });
  // dairy
  const x0 = 4.0, x1 = 6.9;
  paint(w, KIND.ASHLAR, 0x948874);
  w.box(x0, -1.1, -2.9, x1, 2.35, 2.2, { bottom: true, top: true });
  for (const z of [-2.9, 2.2]) w.poly([[x0, 2.35, z], [x1, 2.35, z], [x0, 3.45, z]], [0, 0, z > 0 ? 1 : -1]);
  leanTo(w, [x0, 3.5, -3.1], [x0, 3.5, 2.4], [x1 + 0.35, 2.28, 2.4], [x1 + 0.35, 2.28, -3.1]);
  const df = wallFrame(5.45, 0, 2.2, 0);
  door(w, df, -0.55, 0.05, 0.95, 1.9, { id: 30, fanlight: false, colour: 0x3b3028, mode: 0 });
  window_(w, df, 0.75, 1.0, 0.75, 0.75, { id: 31, style: 'small' });
}

/** A weatherboarded barn with tall double doors. */
function barn(w) {
  const sx = 11.4, sz = 6.2, eaves = 3.75;
  paint(w, KIND.TIMBER, 0x5c4331);
  walls(w, 0, 0, sx, sz, 0.75, eaves);
  paint(w, KIND.ASHLAR, 0x8a7f6c);
  w.box(-sx / 2 - 0.1, -1.15, -sz / 2 - 0.1, sx / 2 + 0.1, 0.8, sz / 2 + 0.1, { bottom: true });
  const F = faces(0, 0, sx, sz);
  paint(w, KIND.TIMBER, 0x2f241b);
  panel(w, F.front, -0.35, 0.05, 3.05, 3.25, 0.13);
  paint(w, KIND.PAINT, 0xcfc4ac);
  for (const [a, b, c, d] of [[-0.45, 3.25, 3.15, 3.4], [-0.45, 0.05, -0.33, 3.25], [3.03, 0.05, 3.15, 3.25], [1.31, 0.05, 1.39, 3.25]]) relief(w, F.front, a, b, c, d, 0.1, 0.18);
  paint(w, KIND.IRON, 0x1d1c1b);
  for (const v of [0.55, 2.6]) for (const [a, b] of [[-0.35, 0.85], [1.85, 3.05]]) relief(w, F.front, a, v, b, v + 0.08, 0.13, 0.17);
  paint(w, KIND.TIMBER, 0x33271d);
  relief(w, F.front, -3.75, 0.8, -2.65, 2.65, 0.01, 0.07);
  window_(w, F.front, -4.75, 1.7, 0.7, 0.6, { style: 'small', id: 2, surround: false });
  window_(w, F.front, 4.4, 1.7, 0.7, 0.6, { style: 'small', id: 3, surround: false });
  for (const u of [-3.2, 0, 3.2]) { paint(w, KIND.IRON, 0x15130f); relief(w, F.back, u - 0.09, 1.7, u + 0.09, 2.8, 0, 0.03); }
  gableRoof(w, { cx: 0, cz: 0, sx, sz, eaves, pitch: 40 * DEG, kind: KIND.TILE, colour: 0x8b4a35, over: 0.45, verge: 0.35, barge: 0x4a3a2c, gable: { kind: KIND.TIMBER, colour: 0x5c4331 } });
  paint(w, KIND.TIMBER, 0x31261c);
  relief(w, F.right, -0.65, 3.9, 0.65, 5.05, 0, 0.05);
  // a cart shed along one end
  leanTo(w, [-sx / 2, 3.2, -3.0], [-sx / 2, 3.2, 3.0], [-sx / 2 - 2.6, 2.25, 3.0], [-sx / 2 - 2.6, 2.25, -3.0], { kind: KIND.RUST, colour: 0x7a4a34, mode: 0 });
  paint(w, KIND.TIMBER, 0x4a3827);
  for (const z of [-2.8, 0, 2.8]) w.box(-sx / 2 - 2.45, -0.6, z - 0.07, -sx / 2 - 2.31, 2.3, z + 0.07);
}

/** Helper: Authentic organic Alpine timber flower trough with wrought-iron rail hooks, spilling foliage & tiny matte floret clusters (zero LEGO blocks!). */
function flowerBox(w, cx, y, cz, len = 1.15, alongX = true) {
  const bx = alongX ? len : 0.24, bz = alongX ? 0.24 : len;
  const tx = alongX ? len + 0.08 : 0.34, tz = alongX ? 0.34 : len + 0.08;
  // 1. Tapered slatted wooden planter trough + molded top lip + curved wrought-iron rail brackets
  paint(w, KIND.TIMBER, 0x5c391e);
  w.frustum(cx, y, cz, bx, bz, tx, tz, 0.21);
  paint(w, KIND.TIMBER, 0x4b2e17);
  w.box(cx - tx * 0.52, y + 0.19, cz - tz * 0.52, cx + tx * 0.52, y + 0.23, cz + tz * 0.52);
  paint(w, KIND.IRON, 0x202226);
  for (const s of [-0.34, 0.34]) {
    const ox = alongX ? cx + s * len : cx, oz = alongX ? cz : cz + s * len;
    w.box(ox - 0.025, y + 0.02, oz - tz * 0.55, ox + 0.025, y + 0.26, oz - tz * 0.42);
    w.box(ox - 0.025, y + 0.23, oz - tz * 0.72, ox + 0.025, y + 0.27, oz - tz * 0.42);
  }
  // Dark potting soil inside lip
  paint(w, KIND.GRAVEL, 0x3b2d21);
  w.box(cx - tx * 0.44, y + 0.19, cz - tz * 0.44, cx + tx * 0.44, y + 0.22, cz + tz * 0.44);

  // 2. Organic overlapping botanical foliage tufts & trailing vines spilling over the front edge (matte plaster shading!)
  const greens = [0x2d4a22, 0x3f612a, 0x253e1d, 0x4b6b31];
  const tuftCount = Math.max(6, Math.round(len / 0.18));
  for (let i = 0; i < tuftCount; i++) {
    const u = (i + 0.5) / tuftCount - 0.5;
    const h1 = Math.sin(i * 12.9898 + len * 7.3) * 43758.5453;
    const r1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 78.233 + cx * 3.1) * 24634.6345;
    const r2 = h2 - Math.floor(h2);
    const along = u * len * 0.88 + (r1 - 0.5) * 0.06;
    const cross = (r2 - 0.45) * 0.14;
    const px = cx + (alongX ? along : cross);
    const pz = cz + (alongX ? cross : along);
    const rad = 0.085 + r1 * 0.055;
    const ht = 0.11 + r2 * 0.09;
    paint(w, KIND.PLASTER, greens[i % greens.length]);
    // Tapered organic leaf mound
    w.cylinder(px, y + 0.20, pz, rad, rad * 0.35, ht, 6, { smooth: false, phase: r1 * Math.PI });
    // Trailing ivy / geranium vine sprig spilling naturally over the front lip!
    if (i % 2 === 0) {
      const drop = 0.09 + r2 * 0.11;
      const fx = px + (alongX ? 0 : 0.13);
      const fz = pz + (alongX ? 0.13 : 0);
      w.cylinder(fx, y + 0.20 - drop, fz, rad * 0.25, rad * 0.72, drop + 0.05, 5, { smooth: false, phase: r2 * Math.PI });
    }
  }

  // 3. Delicate scattered multi-petal geranium florets (tiny 4-5 cm matte blossoms at irregular heights — zero cubes!)
  const petals = [0xa8322c, 0xc75652, 0xb83b34, 0xe2d4ba, 0xd48e3c];
  const bloomCount = Math.max(9, Math.round(len / 0.11));
  for (let i = 0; i < bloomCount; i++) {
    const h1 = Math.sin(i * 39.346 + cx * 11.7) * 19341.123;
    const r1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 91.137 + y * 5.9) * 31921.771;
    const r2 = h2 - Math.floor(h2);
    const h3 = Math.sin(i * 17.419 + cz * 9.3) * 15731.419;
    const r3 = h3 - Math.floor(h3);
    const along = ((i + 0.5) / bloomCount - 0.5) * len * 0.86 + (r1 - 0.5) * 0.07;
    const cross = (r2 - 0.36) * 0.22;
    const bx0 = cx + (alongX ? along : cross);
    const bz0 = cz + (alongX ? cross : along);
    const by0 = y + 0.26 + r3 * 0.11 - Math.max(0, cross - 0.06) * 0.8;
    const br = 0.026 + r1 * 0.022;
    paint(w, KIND.PLASTER, petals[i % petals.length]);
    // Soft faceted bud/floret cluster (two tiny overlapping 5-sided cones like real geranium umbels)
    w.cylinder(bx0, by0, bz0, br * 0.45, br, 0.032, 5, { smooth: false, phase: r2 * Math.PI });
    w.cylinder(bx0, by0 + 0.032, bz0, br, br * 0.25, 0.026, 5, { smooth: false, phase: r2 * Math.PI });
  }
}

/** Helper: Turned terracotta desert amphora urn (base -> belly -> neck -> flared lip). */
function terracottaUrn(w, x, y, z, s = 1.0) {
  paint(w, KIND.BRICK, 0xa84b2d);
  w.cylinder(x, y, z, 0.14 * s, 0.26 * s, 0.26 * s, 8);
  w.cylinder(x, y + 0.26 * s, z, 0.26 * s, 0.13 * s, 0.20 * s, 8);
  w.cylinder(x, y + 0.46 * s, z, 0.13 * s, 0.17 * s, 0.11 * s, 8);
}

/** Variant 6: Swiss/Tyrolean timber-and-stone Alpine chalet with Fachwerk bracing, flower boxes & firewood rack. */
function alpineChalet(w) {
  const sx = 8.4, sz = 6.0, eaves = 4.65;
  // Stone ground storey with corner quoins + dark timber upper framing
  paint(w, KIND.ASHLAR, 0x9c9282);
  walls(w, 0, 0, sx, sz, 0, 2.38);
  plinth(w, 0, 0, sx, sz, 0x746c60);
  quoins(w, 0, 0, sx, sz, 0.3, 2.34, 0xbab09c);
  paint(w, KIND.PLASTER, 0xefe7d6);
  walls(w, 0, 0, sx + 0.08, sz + 0.08, 2.38, eaves);
  const F = faces(0, 0, sx, sz);
  // Authentic Fachwerk half-timbering (corner posts, sill beam, diagonal struts on all 4 facades!)
  paint(w, KIND.TIMBER, 0x613b1f);
  w.box(-sx / 2 - 0.12, 2.28, -sz / 2 - 0.12, sx / 2 + 0.12, 2.48, sz / 2 + 0.12);
  w.box(-sx / 2 - 0.12, eaves - 0.16, -sz / 2 - 0.12, sx / 2 + 0.12, eaves + 0.02, sz / 2 + 0.12);
  for (const fx of [-sx / 2 - 0.06, sx / 2 + 0.06]) {
    for (const fz of [-sz / 2 - 0.06, sz / 2 + 0.06]) {
      w.box(fx - 0.11, 2.38, fz - 0.11, fx + 0.11, eaves, fz + 0.11);
    }
  }
  for (const face of [F.front, F.back]) {
    for (const s of [-1, 1]) {
      w.beam(face(s * 3.9, 2.48, 0.08), face(s * 3.15, eaves - 0.16, 0.08), 0.13, 0.08);
      w.beam(face(s * 1.3, 2.48, 0.08), face(s * 1.3, eaves - 0.16, 0.08), 0.12, 0.08);
    }
  }
  for (const face of [F.left, F.right]) {
    for (const s of [-1, 1]) w.beam(face(s * 2.75, 2.48, 0.08), face(s * 1.95, eaves - 0.16, 0.08), 0.13, 0.08);
  }
  // Deep cantilevered upper timber balcony across front facade + carved eaves brackets + geranium flower boxes!
  paint(w, KIND.TIMBER, 0x5c381c);
  w.box(-sx / 2 - 0.12, 2.28, sz / 2, sx / 2 + 0.12, 2.52, sz / 2 + 1.38);
  for (const x of [-3.7, -1.85, 0, 1.85, 3.7]) w.beam([x, 1.55, sz / 2], [x, 2.34, sz / 2 + 1.28], 0.14, 0.15);
  paint(w, KIND.TIMBER, 0x7a4c28);
  w.box(-sx / 2 - 0.12, 3.38, sz / 2 + 1.24, sx / 2 + 0.12, 3.52, sz / 2 + 1.40);
  w.box(-sx / 2 - 0.12, 2.86, sz / 2 + 1.26, sx / 2 + 0.12, 2.98, sz / 2 + 1.36);
  for (let x = -3.9; x <= 3.95; x += 0.38) w.box(x - 0.055, 2.52, sz / 2 + 1.27, x + 0.055, 3.38, sz / 2 + 1.35);
  for (const sxSide of [-sx / 2 - 0.1, sx / 2]) w.box(sxSide, 2.52, sz / 2, sxSide + 0.1, 3.45, sz / 2 + 1.36);
  for (const fx of [-2.6, 0, 2.6]) flowerBox(w, fx, 3.24, sz / 2 + 1.50, 1.35, true);
  // Shuttered windows on ALL 4 facades + arched stone doorway
  door(w, F.front, 0, 0.12, 1.12, 2.08, { id: 1, colour: 0x224432, fanlight: false, hood: true });
  let id = 2;
  for (const u of [-2.45, 2.45]) {
    window_(w, F.front, u, 0.85, 1.12, 1.28, { id: id++, style: 'casement', frame: 0x214232, surround: false });
    window_(w, F.front, u, 2.82, 1.05, 1.22, { id: id++, style: 'casement', frame: 0x214232, surround: false });
    paint(w, KIND.PAINT, 0x204533);
    for (const v of [0.82, 2.80]) {
      relief(w, F.front, u - 0.96, v, u - 0.58, v + 1.30, 0.02, 0.09);
      relief(w, F.front, u + 0.58, v, u + 0.96, v + 1.30, 0.02, 0.09);
    }
    flowerBox(w, u, 0.62, sz / 2 + 0.22, 1.1, true);
  }
  window_(w, F.front, 0, 2.82, 1.05, 1.22, { id: id++, style: 'casement', frame: 0x214232, surround: false });
  for (const u of [-2.2, 2.2]) {
    window_(w, F.back, u, 0.95, 1.05, 1.25, { id: id++, style: 'casement', frame: 0x214232 });
    window_(w, F.back, u, 2.85, 1.0, 1.18, { id: id++, style: 'casement', frame: 0x214232 });
  }
  for (const face of [F.left, F.right]) {
    window_(w, face, 0, 2.85, 1.05, 1.18, { id: id++, style: 'casement', frame: 0x214232, surround: false });
    paint(w, KIND.PAINT, 0x204533);
    relief(w, face, -0.92, 2.82, -0.54, 4.06, 0.02, 0.09);
    relief(w, face, 0.54, 2.82, 0.92, 4.06, 0.02, 0.09);
  }
  window_(w, F.left, -0.6, 0.9, 0.95, 1.15, { id: id++, style: 'small', frame: 0x214232 });
  // Stacked firewood log rack tucked under the right eaves!
  paint(w, KIND.TIMBER, 0x865d38);
  w.box(sx / 2 + 0.05, 0.05, -1.6, sx / 2 + 0.72, 1.35, 1.6);
  paint(w, KIND.TIMBER, 0x54341a);
  for (const z of [-1.62, 1.62]) w.box(sx / 2 + 0.05, 0, z - 0.07, sx / 2 + 0.8, 1.75, z + 0.07);
  leanTo(w, [sx / 2, 1.95, -1.75], [sx / 2, 1.95, 1.75], [sx / 2 + 0.95, 1.55, 1.75], [sx / 2 + 0.95, 1.55, -1.75], { kind: KIND.SLATE, colour: 0x3b3f47, mode: 0 });
  // Wide overhanging steep dark-shingle alpine chalet roof + eaves purlin brackets
  const ridge = gableRoof(w, {
    cx: 0, cz: 0, sx: sx + 0.16, sz: sz + 0.16, eaves, pitch: 33 * DEG,
    kind: KIND.SLATE, colour: 0x3b3f47, over: 1.12, verge: 1.15, barge: 0x5c381c,
    gable: { kind: KIND.TIMBER, colour: 0x7f512d },
  });
  paint(w, KIND.TIMBER, 0x54341a);
  for (const s of [-1, 1]) {
    w.beam([s * (sx / 2 + 0.05), eaves - 0.85, 0], [s * (sx / 2 + 1.05), ridge - 0.4, 0], 0.16, 0.16);
    for (const z of [-sz / 2 + 0.4, sz / 2 - 0.4]) w.beam([s * (sx / 2 + 0.05), eaves - 0.75, z], [s * (sx / 2 + 1.05), eaves - 0.05, z], 0.14, 0.14);
  }
  chimney(w, -2.8, ridge, -0.4, { along: 'z', width: 1.08, height: 1.25, pots: 2, brick: 0x8a8274 });
}

/** Variant 7: Grand 2.5-storey Alpine Timber Gasthof / Ski Lodge with twin balconies, Fachwerk, flower boxes & dormer. */
function alpineLodge(w) {
  const sx = 10.4, sz = 6.8, eaves = 5.65;
  paint(w, KIND.ASHLAR, 0x918878);
  walls(w, 0, 0, sx, sz, 0, 2.5);
  plinth(w, 0, 0, sx, sz, 0x6d6559);
  quoins(w, 0, 0, sx, sz, 0.3, 2.48, 0xb8ae9a);
  paint(w, KIND.PLASTER, 0xf2eadb);
  walls(w, 0, 0, sx + 0.1, sz + 0.1, 2.5, 4.35);
  paint(w, KIND.TIMBER, 0x704523);
  walls(w, 0, 0, sx + 0.22, sz + 0.22, 4.35, eaves);
  const F = faces(0, 0, sx, sz);
  // Half-timbered struts on mid storey
  paint(w, KIND.TIMBER, 0x59361a);
  for (const fx of [-sx / 2 - 0.06, sx / 2 + 0.06]) {
    for (const fz of [-sz / 2 - 0.06, sz / 2 + 0.06]) w.box(fx - 0.11, 2.5, fz - 0.11, fx + 0.11, 4.38, fz + 0.11);
  }
  for (const face of [F.front, F.back]) {
    for (const s of [-1, 1]) w.beam(face(s * 4.9, 2.55, 0.09), face(s * 4.15, 4.3, 0.09), 0.13, 0.08);
  }
  // Twin stacked front timber balconies with diagonal knee braces & colorful geranium flower boxes!
  for (const by of [2.42, 4.30]) {
    paint(w, KIND.TIMBER, 0x5a361a);
    w.box(-sx / 2 - 0.12, by, sz / 2, sx / 2 + 0.12, by + 0.22, sz / 2 + 1.32);
    for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) w.beam([x, by - 0.72, sz / 2], [x, by + 0.08, sz / 2 + 1.24], 0.14, 0.14);
    paint(w, KIND.TIMBER, 0x784a26);
    w.box(-sx / 2 - 0.12, by + 1.04, sz / 2 + 1.18, sx / 2 + 0.12, by + 1.16, sz / 2 + 1.34);
    for (let x = -4.9; x <= 4.95; x += 0.42) w.box(x - 0.055, by + 0.22, sz / 2 + 1.22, x + 0.055, by + 1.04, sz / 2 + 1.30);
    for (const fx of [-3.4, 0, 3.4]) flowerBox(w, fx, by + 0.88, sz / 2 + 1.46, 1.45, true);
  }
  door(w, F.front, 0, 0.12, 1.38, 2.18, { id: 1, colour: 0x5d241c, hood: true });
  let id = 2;
  for (const u of [-3.4, -1.7, 1.7, 3.4]) {
    window_(w, F.front, u, 0.9, 1.0, 1.3, { id: id++, style: 'casement', frame: 0x204533 });
    window_(w, F.front, u, 2.85, 0.95, 1.2, { id: id++, style: 'casement', frame: 0x204533 });
    window_(w, F.back, u, 0.95, 0.95, 1.25, { id: id++, style: 'casement', frame: 0x204533 });
    window_(w, F.back, u, 2.85, 0.95, 1.2, { id: id++, style: 'casement', frame: 0x204533 });
  }
  for (const u of [-2.4, 0, 2.4]) window_(w, F.front, u, 4.58, 0.95, 0.95, { id: id++, style: 'small', frame: 0x204533 });
  for (const face of [F.left, F.right]) {
    for (const u of [-1.4, 1.4]) {
      window_(w, face, u, 0.95, 0.95, 1.2, { id: id++, style: 'casement', frame: 0x204533 });
      window_(w, face, u, 2.85, 0.95, 1.15, { id: id++, style: 'casement', frame: 0x204533 });
    }
  }
  const ridge = gableRoof(w, {
    cx: 0, cz: 0, sx: sx + 0.22, sz: sz + 0.22, eaves, pitch: 34 * DEG,
    kind: KIND.TILE, colour: 0x7b3e2b, over: 1.2, verge: 1.2, barge: 0x543218,
    gable: { kind: KIND.TIMBER, colour: 0x704523 },
  });
  // Central pitched roof dormer overlooking front balconies
  paint(w, KIND.TIMBER, 0x704523);
  w.box(-1.2, eaves + 0.4, 1.5, 1.2, eaves + 1.85, 3.15, { bottom: true, top: true });
  window_(w, wallFrame(0, 0, 3.15, 0), 0, eaves + 0.62, 1.3, 0.95, { id: id++, style: 'casement', frame: 0x204533, surround: false });
  gableRoof(w, { cx: 0, cz: 2.35, sx: 2.4, sz: 1.75, eaves: eaves + 1.85, pitch: 38 * DEG, axis: 'z', kind: KIND.TILE, colour: 0x7b3e2b, over: 0.3, verge: 0.3, gable: { kind: KIND.TIMBER, colour: 0x704523 }, gutter: false });
  chimney(w, 3.6, ridge, 0, { along: 'z', width: 1.12, height: 1.25, pots: 3, brick: 0x8a8274 });
}

/** Variant 8: Stepped Southwestern Terracotta Adobe Pueblo with corner buttresses, canales spouts, horno oven & rooftop ramada! */
function adobePueblo(w) {
  const TERRACOTTA = 0xc7744a;
  const OCHRE = 0xd89969;
  const BASE = 0xa95b37;
  const TURQ = 0x287b78;
  // Weathered darker adobe plinth + main lower flat-roofed mass
  paint(w, KIND.PLASTER, BASE);
  w.box(-4.28, -1.1, -3.08, 4.28, 0.48, 3.08, { bottom: true });
  paint(w, KIND.PLASTER, TERRACOTTA);
  w.box(-4.2, 0.45, -3.0, 4.2, 3.38, 3.0, { top: true });
  // Sculpted battered corner adobe buttresses (breaks the boxy silhouette authentically!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      paint(w, KIND.PLASTER, TERRACOTTA);
      w.hexa(
        [[sx * 4.05 - 0.5, -0.8, sz * 2.85 - 0.5], [sx * 4.05 + 0.5, -0.8, sz * 2.85 - 0.5], [sx * 4.05 + 0.5, -0.8, sz * 2.85 + 0.5], [sx * 4.05 - 0.5, -0.8, sz * 2.85 + 0.5]],
        [[sx * 4.05 - 0.25, 3.25, sz * 2.85 - 0.25], [sx * 4.05 + 0.25, 3.25, sz * 2.85 - 0.25], [sx * 4.05 + 0.25, 3.25, sz * 2.85 + 0.25], [sx * 4.05 - 0.25, 3.25, sz * 2.85 + 0.25]],
      );
    }
  }
  // Stepped parapet walls around lower terrace + terracotta canales rainwater spouts!
  paint(w, KIND.PLASTER, OCHRE);
  for (const [x0, z0, x1, z1] of [[-4.25, 2.72, 4.25, 3.06], [-4.25, -3.06, 4.25, -2.72], [-4.25, -3.06, -3.90, 3.06], [3.90, -3.06, 4.25, 3.06]]) {
    w.box(x0, 3.38, z0, x1, 3.88, z1);
  }
  paint(w, KIND.TIMBER, 0x4b311e);
  for (const cx of [-2.4, 2.4]) w.box(cx - 0.14, 3.32, 3.0, cx + 0.14, 3.52, 3.68); // canales spouts!
  // Upper stepped second-storey adobe volume with battered corner buttresses + rooftop cedar shade pergola!
  paint(w, KIND.PLASTER, OCHRE);
  w.box(-3.5, 3.38, -2.6, 1.6, 6.08, 1.9, { bottom: true, top: true });
  for (const [bx, bz] of [[-3.45, 1.85], [1.55, 1.85], [-3.45, -2.55], [1.55, -2.55]]) {
    w.hexa(
      [[bx - 0.38, 3.38, bz - 0.38], [bx + 0.38, 3.38, bz - 0.38], [bx + 0.38, 3.38, bz + 0.38], [bx - 0.38, 3.38, bz + 0.38]],
      [[bx - 0.20, 6.05, bz - 0.20], [bx + 0.20, 6.05, bz - 0.20], [bx + 0.20, 6.05, bz + 0.20], [bx - 0.20, 6.05, bz + 0.20]],
    );
  }
  paint(w, KIND.PLASTER, TERRACOTTA);
  for (const [x0, z0, x1, z1] of [[-3.56, 1.62, 1.66, 1.96], [-3.56, -2.66, 1.66, -2.32], [-3.56, -2.66, -3.20, 1.96], [1.30, -2.66, 1.66, 1.96]]) {
    w.box(x0, 6.08, z0, x1, 6.50, z1);
  }
  // Rooftop timber shade pergola (ramada) on lower east terrace
  paint(w, KIND.TIMBER, 0x573922);
  for (const pz of [-2.1, 1.5]) w.cylinder(3.6, 3.38, pz, 0.11, 0.1, 2.25, 6);
  w.beam([1.6, 5.58, -2.1], [3.7, 5.58, -2.1], 0.14);
  w.beam([1.6, 5.58, 1.5], [3.7, 5.58, 1.5], 0.14);
  for (let rx = 1.85; rx <= 3.65; rx += 0.36) w.beam([rx, 5.68, -2.2], [rx, 5.68, 1.6], 0.08);
  // Protruding dark-cedar viga roof beams along BOTH tiers!
  paint(w, KIND.TIMBER, 0x4b311e);
  for (let x = -3.4; x <= 3.5; x += 0.95) {
    w.beam([x, 3.12, 2.85], [x, 3.12, 3.58], 0.18, 0.18);
    w.beam([x, 3.12, -2.85], [x, 3.12, -3.58], 0.18, 0.18);
  }
  for (let x = -3.0; x <= 1.2; x += 0.95) {
    w.beam([x, 5.82, 1.75], [x, 5.82, 2.45], 0.16, 0.16);
    w.beam([x, 5.82, -2.45], [x, 5.82, -3.15], 0.16, 0.16);
  }
  // Traditional Pueblo wooden ladder + beehive clay bread oven (horno) & terracotta amphorae by the front wall!
  w.beam([2.45, 0.0, 3.32], [2.15, 4.45, 2.88], 0.09, 0.09);
  w.beam([3.1, 0.0, 3.32], [2.8, 4.45, 2.88], 0.09, 0.09);
  for (let k = 0; k < 8; k++) {
    const t = (k + 0.8) / 8.8;
    w.beam([2.45 - 0.3 * t, 4.45 * t, 3.32 - 0.44 * t], [3.1 - 0.3 * t, 4.45 * t, 3.32 - 0.44 * t], 0.06, 0.06);
  }
  // Beehive adobe horno oven with arched hearth opening & clay pots
  paint(w, KIND.PLASTER, OCHRE);
  w.cylinder(-3.3, 0.0, 3.65, 0.74, 0.64, 0.58, 10);
  w.cylinder(-3.3, 0.58, 3.65, 0.64, 0.34, 0.42, 10);
  w.cylinder(-3.3, 1.00, 3.65, 0.34, 0.12, 0.24, 10);
  paint(w, KIND.PLASTER, TERRACOTTA);
  w.cylinder(-3.3, 0.0, 3.65, 0.78, 0.76, 0.16, 10);
  paint(w, KIND.IRON, 0x221b16);
  const ovenF = wallFrame(-3.3, 0, 4.30, 0);
  w.poly([[-0.22, 0.14], [0.22, 0.14], [0.22, 0.38], [0.14, 0.52], [0, 0.57], [-0.14, 0.52], [-0.22, 0.38]].map(([x, y]) => ovenF(x, y, 0.02)), ovenF.normal);
  terracottaUrn(w, -0.55, 0.0, 3.38, 1.0);
  // Deep recessed turquoise-trimmed door & grilled windows on ALL 4 facades!
  const F = faces(0, 0, 8.4, 6.0);
  door(w, F.front, -1.6, 0.05, 1.15, 2.15, { id: 1, colour: TURQ, fanlight: false, surround: false });
  let id = 2;
  for (const [face, u, v, ww, hh] of [
    [F.front, 0.55, 1.0, 1.15, 1.25], [F.front, -3.05, 1.0, 0.95, 1.18],
    [F.back, -2.2, 1.0, 1.1, 1.2], [F.back, 1.6, 1.0, 1.1, 1.2],
    [F.left, 0, 1.05, 1.05, 1.15], [F.right, 0, 1.05, 1.05, 1.15],
  ]) {
    window_(w, face, u, v, ww, hh, { id: id++, frame: TURQ, surround: false });
    paint(w, KIND.TIMBER, 0x4b311e);
    relief(w, face, u - ww * 0.66, v + hh, u + ww * 0.66, v + hh + 0.18, 0, 0.14);
    relief(w, face, u - ww * 0.58, v - 0.12, u + ww * 0.58, v, 0, 0.16);
    // Wrought-iron reja bars across the window
    paint(w, KIND.IRON, 0x262626);
    for (const dx of [-ww * 0.24, 0, ww * 0.24]) w.beam(face(u + dx, v + 0.05, 0.09), face(u + dx, v + hh - 0.05, 0.09), 0.032);
  }
  const UF = wallFrame(-0.95, 0, 1.9, 0);
  for (const u of [-1.1, 1.0]) {
    window_(w, UF, u, 4.18, 0.95, 1.15, { id: id++, frame: TURQ, surround: false });
    paint(w, KIND.TIMBER, 0x4b311e);
    relief(w, UF, u - 0.64, 5.33, u + 0.64, 5.5, 0, 0.14);
  }
  paint(w, KIND.TIMBER, 0x4b311e);
  relief(w, F.front, -2.4, 2.2, -0.8, 2.4, 0, 0.16);
}

/** Variant 9: Wide Desert Adobe Hacienda with shaded colonnade portal, corbels, latilla ceiling & arched mission parapet. */
function adobeHacienda(w) {
  const STUCCO = 0xdba97c;
  const TERRA = 0xb95f3c;
  const BASE = 0x9f5132;
  const TURQ = 0x267473;
  paint(w, KIND.PLASTER, BASE);
  w.box(-5.26, -1.1, -3.26, 5.26, 0.45, 2.16, { bottom: true });
  paint(w, KIND.PLASTER, STUCCO);
  w.box(-5.2, 0.42, -3.2, 5.2, 3.85, 2.1, { top: true });
  // Parapet coping + sculpted curved Spanish mission espadaña bell gable (zero stacked square stickers!)
  paint(w, KIND.PLASTER, TERRA);
  w.box(-5.26, 3.85, -3.26, 5.26, 4.28, -2.92);
  w.box(-5.26, 3.85, 1.82, 5.26, 4.32, 2.16);
  w.box(-5.26, 3.85, -3.26, -4.92, 4.28, 2.16);
  w.box(4.92, 3.85, -3.26, 5.26, 4.28, 2.16);
  paint(w, KIND.PLASTER, STUCCO);
  // Sloped curved Mission gable shoulders flanking an open bell arch
  for (const s of [-1, 1]) {
    w.hexa(
      [[s * 0.55, 4.30, 1.80], [s * 2.35, 4.30, 1.80], [s * 2.35, 4.30, 2.18], [s * 0.55, 4.30, 2.18]],
      [[s * 0.55, 5.45, 1.80], [s * 1.15, 5.25, 1.80], [s * 1.15, 5.25, 2.18], [s * 0.55, 5.45, 2.18]],
    );
  }
  w.hexa(
    [[-1.15, 5.45, 1.80], [1.15, 5.45, 1.80], [1.15, 5.45, 2.18], [-1.15, 5.45, 2.18]],
    [[-0.65, 5.95, 1.82], [0.65, 5.95, 1.82], [0.65, 5.95, 2.16], [-0.65, 5.95, 2.16]],
  );
  // Hanging dark bronze bell inside the open mission arch + wrought-iron finial cross
  paint(w, KIND.IRON, 0x3a2e22);
  w.beam([-0.6, 5.38, 1.99], [0.6, 5.38, 1.99], 0.08);
  w.cylinder(0, 4.78, 1.99, 0.30, 0.14, 0.54, 8);
  w.beam([0, 5.92, 1.99], [0, 6.65, 1.99], 0.055);
  w.beam([-0.24, 6.38, 1.99], [0.24, 6.38, 1.99], 0.045);
  // Shaded front colonnade portal (4 tapered stucco piers + arched adobe spandrels + carved cedar corbels!)
  paint(w, KIND.PLASTER, STUCCO);
  w.box(-5.25, -0.45, 2.05, 5.25, 0.16, 4.25, { bottom: true }); // flagged adobe veranda floor
  for (const px of [-4.6, -1.6, 1.6, 4.6]) {
    paint(w, KIND.PLASTER, BASE);
    w.frustum(px, 0.14, 3.72, 0.78, 0.68, 0.68, 0.60, 0.45);
    paint(w, KIND.PLASTER, STUCCO);
    w.frustum(px, 0.59, 3.72, 0.66, 0.58, 0.54, 0.48, 2.36);
    // Carved cedar corbel brackets topping each pier
    paint(w, KIND.TIMBER, 0x4b311e);
    w.beam([px - 0.68, 2.92, 3.72], [px + 0.68, 2.92, 3.72], 0.24, 0.22);
    w.beam([px - 0.28, 2.55, 3.72], [px - 0.66, 2.92, 3.72], 0.14, 0.16);
    w.beam([px + 0.28, 2.55, 3.72], [px + 0.66, 2.92, 3.72], 0.14, 0.16);
  }
  // Curved adobe arch haunches spanning the 3 colonnade bays
  paint(w, KIND.PLASTER, STUCCO);
  for (const [xa, xb] of [[-4.35, -1.85], [-1.35, 1.35], [1.85, 4.35]]) {
    w.hexa(
      [[xa, 2.48, 3.48], [xa + 0.52, 2.96, 3.48], [xa + 0.52, 2.96, 3.96], [xa, 2.48, 3.96]],
      [[xa, 3.16, 3.48], [xa + 0.52, 3.16, 3.48], [xa + 0.52, 3.16, 3.96], [xa, 3.16, 3.96]],
    );
    w.hexa(
      [[xb - 0.52, 2.96, 3.48], [xb, 2.48, 3.48], [xb, 2.48, 3.96], [xb - 0.52, 2.96, 3.96]],
      [[xb - 0.52, 3.16, 3.48], [xb, 3.16, 3.48], [xb, 3.16, 3.96], [xb - 0.52, 3.16, 3.96]],
    );
  }
  paint(w, KIND.TIMBER, 0x4f331e);
  w.box(-5.05, 3.0, 3.45, 5.05, 3.24, 4.0);
  for (let x = -4.6; x <= 4.7; x += 0.85) w.beam([x, 3.18, 2.0], [x, 3.18, 4.42], 0.16, 0.16);
  paint(w, KIND.PLASTER, TERRA);
  w.box(-5.15, 3.22, 2.05, 5.15, 3.56, 4.08);
  // Turned terracotta amphorae & slatted wooden bench under the shaded colonnade
  for (const px of [-3.1, 3.1]) terracottaUrn(w, px, 0.16, 3.7, 1.05);
  paint(w, KIND.TIMBER, 0x624026);
  w.box(-4.2, 0.48, 2.35, -2.2, 0.58, 2.82);
  w.box(-4.2, 0.58, 2.32, -2.2, 1.02, 2.40);
  for (const bx of [-4.05, -2.35]) {
    w.box(bx - 0.06, 0.16, 2.36, bx + 0.06, 0.50, 2.80);
  }
  // Front turquoise double doors & reja-grilled windows on ALL 4 facades!
  const F = wallFrame(0, 0, 2.1, 0);
  door(w, F, 0, 0.14, 1.6, 2.28, { id: 1, colour: TURQ, fanlight: false, surround: false });
  let id = 2;
  for (const u of [-3.1, 3.1]) {
    window_(w, F, u, 0.98, 1.25, 1.35, { id: id++, frame: TURQ, surround: false });
    paint(w, KIND.TIMBER, 0x4b311e);
    relief(w, F, u - 0.82, 2.33, u + 0.82, 2.52, 0, 0.15);
  }
  const B = wallFrame(0, 0, -3.2, Math.PI);
  for (const u of [-3.0, 0, 3.0]) {
    window_(w, B, u, 1.0, 1.15, 1.25, { id: id++, frame: TURQ, surround: false });
    paint(w, KIND.TIMBER, 0x4b311e);
    relief(w, B, u - 0.72, 2.25, u + 0.72, 2.42, 0, 0.14);
  }
  for (const face of [wallFrame(-5.2, 0, -0.55, -Math.PI / 2), wallFrame(5.2, 0, -0.55, Math.PI / 2)]) {
    window_(w, face, 0, 1.05, 1.15, 1.22, { id: id++, frame: TURQ, surround: false });
    paint(w, KIND.TIMBER, 0x4b311e);
    relief(w, face, -0.72, 2.27, 0.72, 2.44, 0, 0.14);
  }
}

/** Variant 10: Old-West Timber False-Front Storefront (Saloon / General Store) with dentil cornice, shop windows & porch barrels! */
function westernStorefront(w) {
  const sx = 8.4, sz = 6.2, eaves = 5.45;
  paint(w, KIND.TIMBER, 0x8b623d);
  walls(w, 0, -0.4, sx, sz, 0, eaves);
  plinth(w, 0, -0.4, sx, sz, 0x5c4632);
  // Corner timber trim boards on all 4 vertical edges
  paint(w, KIND.TIMBER, 0x523720);
  for (const cx of [-sx / 2, sx / 2]) {
    for (const cz of [-0.4 - sz / 2, -0.4 + sz / 2]) w.box(cx - 0.12, 0, cz - 0.12, cx + 0.12, eaves, cz + 0.12);
  }
  // Tall stepped Old-West FALSE FRONT parapet with chamfered crown scrolls, dentil molding & timber fascia!
  paint(w, KIND.TIMBER, 0x996d44);
  w.box(-sx / 2, eaves - 0.1, sz / 2 - 0.85, sx / 2, 7.15, sz / 2 - 0.4);
  w.hexa(
    [[-3.65, 7.12, sz / 2 - 0.85], [3.65, 7.12, sz / 2 - 0.85], [3.65, 7.12, sz / 2 - 0.4], [-3.65, 7.12, sz / 2 - 0.4]],
    [[-2.45, 7.95, sz / 2 - 0.85], [2.45, 7.95, sz / 2 - 0.85], [2.45, 7.95, sz / 2 - 0.4], [-2.45, 7.95, sz / 2 - 0.4]],
  );
  paint(w, KIND.TIMBER, 0x4b321c);
  w.box(-sx / 2 - 0.22, 7.05, sz / 2 - 0.94, sx / 2 + 0.22, 7.26, sz / 2 - 0.22);
  w.box(-2.65, 7.88, sz / 2 - 0.94, 2.65, 8.12, sz / 2 - 0.22);
  // Dentil brackets beneath false-front cornice + turned corner finials
  for (let dx = -3.9; dx <= 3.95; dx += 0.65) w.box(dx - 0.08, 6.86, sz / 2 - 0.42, dx + 0.08, 7.06, sz / 2 - 0.26);
  for (const fx of [-sx / 2, sx / 2]) w.cylinder(fx, 7.26, sz / 2 - 0.58, 0.14, 0.04, 0.52, 8);
  // Framed weathered timber fascia signboard with raised mitered dark-wood trim & iron corner straps (zero flat red stickers!)
  paint(w, KIND.TIMBER, 0x623b24);
  w.box(-3.45, 5.74, sz / 2 - 0.42, 3.45, 6.72, sz / 2 - 0.30);
  paint(w, KIND.TIMBER, 0x3b2414);
  w.box(-3.55, 6.64, sz / 2 - 0.42, 3.55, 6.78, sz / 2 - 0.22);
  w.box(-3.55, 5.68, sz / 2 - 0.42, 3.55, 5.82, sz / 2 - 0.22);
  for (const sxB of [-3.48, 3.48]) w.box(sxB - 0.09, 5.68, sz / 2 - 0.42, sxB + 0.09, 6.78, sz / 2 - 0.22);
  paint(w, KIND.IRON, 0x26282a);
  for (const sxB of [-2.4, 2.4]) w.beam([sxB, 6.72, sz / 2 - 0.25], [sxB, 7.08, sz / 2 - 0.25], 0.06, 0.04);
  // Covered wooden boardwalk porch, turned columns with knee braces, upper porch rail, barrels & hitching rail!
  paint(w, KIND.TIMBER, 0x6f5034);
  w.box(-sx / 2 - 0.12, -0.5, sz / 2 - 0.4, sx / 2 + 0.12, 0.30, sz / 2 + 1.9, { bottom: true });
  for (const px of [-3.9, -1.4, 1.4, 3.9]) {
    paint(w, KIND.TIMBER, 0x5c3e24);
    w.box(px - 0.11, 0.28, sz / 2 + 1.56, px + 0.11, 3.16, sz / 2 + 1.78);
    // Decorative porch knee braces
    w.beam([px, 2.55, sz / 2 + 1.66], [px + (px < 0 ? 0.55 : -0.55), 3.12, sz / 2 + 1.66], 0.09, 0.09);
  }
  leanTo(w, [-sx / 2 - 0.14, 3.7, sz / 2 - 0.4], [sx / 2 + 0.14, 3.7, sz / 2 - 0.4],
    [sx / 2 + 0.14, 3.04, sz / 2 + 2.0], [-sx / 2 - 0.14, 3.04, sz / 2 + 2.0],
    { kind: KIND.RUST, colour: 0x6e4736, mode: 0 });
  // Oak whiskey barrels & supply crate sitting on the wooden boardwalk!
  paint(w, KIND.TIMBER, 0x7c5432);
  for (const [bx, bz] of [[3.25, sz / 2 + 0.65], [3.45, sz / 2 + 1.25]]) {
    w.cylinder(bx, 0.3, bz, 0.28, 0.28, 0.78, 8);
    paint(w, KIND.IRON, 0x2a2a2a);
    w.cylinder(bx, 0.45, bz, 0.295, 0.295, 0.06, 8);
    w.cylinder(bx, 0.85, bz, 0.295, 0.295, 0.06, 8);
    paint(w, KIND.TIMBER, 0x7c5432);
  }
  // Slatted nailed supply crate with corner battens & diagonal brace (no plain brown cube)
  paint(w, KIND.TIMBER, 0x7a5634);
  w.box(-3.56, 0.32, sz / 2 + 0.44, -2.88, 0.90, sz / 2 + 1.06);
  paint(w, KIND.TIMBER, 0x51361e);
  for (const cx of [-3.58, -2.86]) w.box(cx - 0.04, 0.30, sz / 2 + 0.41, cx + 0.04, 0.93, sz / 2 + 1.09);
  w.beam([-3.55, 0.34, sz / 2 + 1.08], [-2.89, 0.88, sz / 2 + 1.08], 0.06, 0.04);
  // Hitching rail out front
  paint(w, KIND.TIMBER, 0x573d26);
  for (const hx of [-3.2, -1.6]) w.box(hx - 0.07, -0.2, sz / 2 + 2.38, hx + 0.07, 1.04, sz / 2 + 2.52);
  w.beam([-3.38, 0.98, sz / 2 + 2.45], [-1.42, 0.98, sz / 2 + 2.45], 0.09, 0.09);
  // Multi-pane shopfront windows (`style: 'shop'`) + saloon doors + windows on side & rear walls!
  const F = wallFrame(0, 0, sz / 2 - 0.4, 0);
  door(w, F, 0, 0.30, 1.55, 2.28, { id: 1, colour: 0x5c241b, fanlight: true, surround: false });
  let id = 3;
  for (const u of [-2.55, 2.55]) {
    window_(w, F, u, 0.92, 1.75, 1.72, { id: id++, style: 'shop', surround: false, frame: 0x452d1a });
    window_(w, F, u, 3.88, 1.05, 1.38, { id: id++, surround: false, frame: 0x452d1a });
  }
  window_(w, F, 0, 3.88, 1.05, 1.38, { id: id++, surround: false, frame: 0x452d1a });
  // Back & side walls have real windows & timber trim so buildings never look blank from behind!
  const B = wallFrame(0, 0, -0.4 - sz / 2, Math.PI);
  for (const u of [-2.2, 2.2]) {
    window_(w, B, u, 0.95, 1.05, 1.3, { id: id++, surround: false, frame: 0x452d1a });
    window_(w, B, u, 3.4, 1.0, 1.25, { id: id++, surround: false, frame: 0x452d1a });
  }
  door(w, B, 0, 0.1, 1.0, 2.0, { id: id++, colour: 0x4e2d1e, fanlight: false, surround: false });
  for (const face of [wallFrame(-sx / 2, 0, -0.4, -Math.PI / 2), wallFrame(sx / 2, 0, -0.4, Math.PI / 2)]) {
    for (const u of [-1.2, 1.2]) {
      window_(w, face, u, 0.95, 0.95, 1.25, { id: id++, surround: false, frame: 0x452d1a });
      window_(w, face, u, 3.4, 0.95, 1.2, { id: id++, surround: false, frame: 0x452d1a });
    }
  }
  gableRoof(w, {
    cx: 0, cz: -0.65, sx, sz: sz - 0.5, eaves, pitch: 28 * DEG,
    kind: KIND.RUST, colour: 0x734a38, over: 0.25, verge: 0.25,
    gable: { kind: KIND.TIMBER, colour: 0x8b623d }, gutter: false,
  });
  chimney(w, 2.9, eaves + 1.1, -1.6, { width: 0.8, depth: 0.8, height: 1.3, pots: 1, brick: 0x864632 });
}

/** Variant 11: Rustic Frontier Log Cabin with saddle-notched corners, porch braces, side windows & tapered stone chimney. */
function logCabin(w) {
  const sx = 7.6, sz = 5.4, eaves = 3.25;
  paint(w, KIND.TIMBER, 0x69472b);
  walls(w, 0, 0, sx, sz, 0, eaves);
  plinth(w, 0, 0, sx, sz, 0x625a4e);
  // Projecting saddle-notched corner log ends
  paint(w, KIND.TIMBER, 0x52341d);
  for (let y = 0.45; y < eaves; y += 0.46) {
    for (const sxS of [-1, 1]) {
      for (const szS of [-1, 1]) {
        w.box(sxS * (sx / 2) - 0.32, y - 0.14, szS * (sz / 2) - 0.32, sxS * (sx / 2) + 0.32, y + 0.14, szS * (sz / 2) + 0.32);
      }
    }
  }
  // Covered front timber veranda with stone pier footings, porch railings & knee braces
  paint(w, KIND.TIMBER, 0x5c3e26);
  w.box(-sx / 2, -0.45, sz / 2, sx / 2, 0.28, sz / 2 + 1.62, { bottom: true });
  for (const px of [-3.5, -1.1, 1.1, 3.5]) {
    paint(w, KIND.ASHLAR, 0x7a7164);
    w.box(px - 0.18, -0.4, sz / 2 + 1.25, px + 0.18, 0.32, sz / 2 + 1.62);
    paint(w, KIND.TIMBER, 0x54361f);
    w.box(px - 0.09, 0.28, sz / 2 + 1.36, px + 0.09, 2.58, sz / 2 + 1.52);
    w.beam([px, 2.1, sz / 2 + 1.44], [px + (px < 0 ? 0.45 : -0.45), 2.55, sz / 2 + 1.44], 0.08);
  }
  // Rustic porch railing on left & right bays
  paint(w, KIND.TIMBER, 0x6b482c);
  for (const [x0, x1] of [[-3.5, -1.1], [1.1, 3.5]]) {
    w.beam([x0, 0.98, sz / 2 + 1.44], [x1, 0.98, sz / 2 + 1.44], 0.08);
    w.beam([x0, 0.56, sz / 2 + 1.44], [x1, 0.56, sz / 2 + 1.44], 0.06);
  }
  leanTo(w, [-sx / 2 - 0.24, 3.2, sz / 2], [sx / 2 + 0.24, 3.2, sz / 2],
    [sx / 2 + 0.24, 2.48, sz / 2 + 1.82], [-sx / 2 - 0.24, 2.48, sz / 2 + 1.82],
    { kind: KIND.RUST, colour: 0x7b4e39, mode: 0 });
  const F = faces(0, 0, sx, sz);
  door(w, F.front, 0, 0.24, 1.08, 2.02, { id: 1, colour: 0x452a19, fanlight: false, surround: false });
  let id = 2;
  for (const u of [-2.25, 2.25]) {
    window_(w, F.front, u, 0.95, 1.0, 1.15, { id: id++, style: 'casement', surround: false, frame: 0x3b2414 });
    window_(w, F.back, u, 0.95, 1.0, 1.15, { id: id++, style: 'casement', surround: false, frame: 0x3b2414 });
  }
  window_(w, F.left, 0, 1.0, 1.0, 1.12, { id: id++, style: 'small', surround: false, frame: 0x3b2414 });
  const ridge = gableRoof(w, {
    cx: 0, cz: 0, sx, sz, eaves, pitch: 35 * DEG,
    kind: KIND.RUST, colour: 0x7b4e39, over: 0.45, verge: 0.45, barge: 0x4b311d,
    gable: { kind: KIND.TIMBER, colour: 0x69472b },
  });
  // Tapered river-stone fireplace chimney on right gable + iron stovepipe cap
  paint(w, KIND.ASHLAR, 0x847a6c);
  w.box(sx / 2 - 0.1, -0.9, -0.95, sx / 2 + 1.0, 2.6, 0.95, { bottom: true });
  w.box(sx / 2 - 0.1, 2.6, -0.62, sx / 2 + 0.72, ridge + 1.05, 0.62);
  paint(w, KIND.IRON, 0x262626);
  w.cylinder(sx / 2 + 0.35, ridge + 1.05, 0, 0.2, 0.2, 0.55, 8);
}

/** Variant 12: Tall 3-Storey Warm Bath-Ashlar Georgian Townhouse with pedimented portico, wrought-iron Juliet balconies & dormers! */
function georgianTownhouse(w) {
  const sx = 9.4, sz = 6.2, eaves = 7.3;
  const LIME = 0xdcd3be;   // warm Bath ashlar limestone (never harsh flat white!)
  const TRIM = 0xeee7d6;
  paint(w, KIND.ASHLAR, LIME);
  walls(w, 0, 0, sx, sz, 0, eaves);
  plinth(w, 0, 0, sx, sz, 0xa89f8c);
  quoins(w, 0, 0, sx, sz, 0.36, eaves - 0.05, TRIM);
  // Classical molded stone belt courses, cornice dentils & parapet balustrade
  paint(w, KIND.COPING, TRIM);
  w.box(-sx / 2 - 0.15, 2.66, -sz / 2 - 0.15, sx / 2 + 0.15, 2.88, sz / 2 + 0.15);
  w.box(-sx / 2 - 0.12, 4.98, -sz / 2 - 0.12, sx / 2 + 0.12, 5.14, sz / 2 + 0.12);
  w.box(-sx / 2 - 0.26, eaves - 0.16, -sz / 2 - 0.26, sx / 2 + 0.26, eaves + 0.22, sz / 2 + 0.26);
  w.box(-sx / 2 - 0.12, eaves + 0.22, -sz / 2 - 0.12, sx / 2 + 0.12, eaves + 0.94, sz / 2 + 0.12);
  for (let dx = -4.4; dx <= 4.45; dx += 0.68) w.box(dx - 0.1, eaves - 0.36, sz / 2, dx + 0.1, eaves - 0.16, sz / 2 + 0.18);
  // Symmetrical 3-storey sash windows with carved keystones + wrought-iron Juliet balconies on piano nobile!
  const F = faces(0, 0, sx, sz);
  let id = 2;
  for (const y of [0.9, 3.18, 5.35]) {
    const h = y > 5 ? 1.25 : 1.56;
    for (const u of [-3.1, -1.55, 1.55, 3.1]) {
      window_(w, F.front, u, y, 1.0, h, { id: id++, stone: TRIM });
      if (y > 3.0 && y < 4.0) {
        // Carved stone keystone + black wrought-iron Juliet balcony railing!
        paint(w, KIND.COPING, TRIM);
        relief(w, F.front, u - 0.14, y + h, u + 0.14, y + h + 0.28, 0.02, 0.18);
        paint(w, KIND.IRON, 0x1b2026);
        w.box(u - 0.62, y - 0.04, sz / 2, u + 0.62, y + 0.04, sz / 2 + 0.32);
        w.box(u - 0.62, y + 0.56, sz / 2 + 0.26, u + 0.62, y + 0.62, sz / 2 + 0.32);
        for (const rx of [-0.56, -0.28, 0, 0.28, 0.56]) w.box(u + rx - 0.02, y, sz / 2 + 0.27, u + rx + 0.02, y + 0.58, sz / 2 + 0.31);
      }
    }
    if (y > 2.5) window_(w, F.front, 0, y, 1.0, h, { id: id++, stone: TRIM });
  }
  for (const u of [-2.8, 0, 2.8]) {
    window_(w, F.back, u, 1.0, 1.0, 1.45, { id: id++, stone: TRIM });
    window_(w, F.back, u, 3.25, 1.0, 1.45, { id: id++, stone: TRIM });
    window_(w, F.back, u, 5.4, 0.95, 1.2, { id: id++, stone: TRIM });
  }
  for (const face of [F.left, F.right]) {
    window_(w, face, 0, 3.25, 0.95, 1.35, { id: id++, stone: TRIM });
    window_(w, face, 0, 5.4, 0.9, 1.15, { id: id++, stone: TRIM });
  }
  // Classical columned Georgian front portico with molded capitals, triangular pediment & wrought-iron entry rails!
  door(w, F.front, 0, 0.16, 1.25, 2.3, { id: 1, colour: 0x1d3347, stone: TRIM, fanlight: true });
  paint(w, KIND.COPING, TRIM);
  w.box(-1.42, -0.35, sz / 2, 1.42, 0.22, sz / 2 + 1.42, { bottom: true });
  for (const cx of [-1.08, 1.08]) {
    w.box(cx - 0.22, 0.22, sz / 2 + 0.88, cx + 0.22, 0.44, sz / 2 + 1.32);
    w.cylinder(cx, 0.44, sz / 2 + 1.1, 0.16, 0.14, 2.25, 10);
    w.box(cx - 0.24, 2.66, sz / 2 + 0.88, cx + 0.24, 2.82, sz / 2 + 1.32);
  }
  w.box(-1.46, 2.82, sz / 2, 1.46, 3.12, sz / 2 + 1.38);
  // Classical triangular pediment atop the entry portico
  w.poly([[-1.48, 3.12, sz / 2 + 1.38], [1.48, 3.12, sz / 2 + 1.38], [0, 3.82, sz / 2 + 1.38]], [0, 0, 1]);
  w.quad([-1.52, 3.1, sz / 2 + 1.42], [0, 3.86, sz / 2 + 1.42], [0, 3.86, sz / 2], [-1.52, 3.1, sz / 2], [-0.42, 0.9, 0]);
  w.quad([0, 3.86, sz / 2 + 1.42], [1.52, 3.1, sz / 2 + 1.42], [1.52, 3.1, sz / 2], [0, 3.86, sz / 2], [0.42, 0.9, 0]);
  // Low slate roof + twin attic dormers + twin limestone chimneys
  const ridge = gableRoof(w, {
    cx: 0, cz: 0, sx: sx - 0.3, sz: sz - 0.3, eaves: eaves + 0.55, pitch: 26 * DEG,
    kind: KIND.SLATE, colour: 0x3b424d, over: 0.1, verge: 0.1,
    gable: { kind: KIND.ASHLAR, colour: LIME }, gutter: false,
  });
  for (const dx of [-2.2, 2.2]) {
    paint(w, KIND.ASHLAR, TRIM);
    w.box(dx - 0.65, eaves + 0.7, 1.2, dx + 0.65, eaves + 1.75, 2.45, { bottom: true, top: true });
    window_(w, wallFrame(dx, 0, 2.45, 0), 0, eaves + 0.85, 0.85, 0.78, { id: id++, style: 'small', surround: false });
    gableRoof(w, { cx: dx, cz: 1.82, sx: 1.32, sz: 1.3, eaves: eaves + 1.75, pitch: 38 * DEG, axis: 'z', kind: KIND.SLATE, colour: 0x3b424d, over: 0.15, verge: 0.15, gable: { kind: KIND.ASHLAR, colour: TRIM }, gutter: false });
  }
  for (const cx of [-3.6, 3.6]) chimney(w, cx, ridge, 0, { along: 'z', width: 1.0, height: 1.3, pots: 3, brick: 0xc2b8a0 });
}

export function createHousePrefabs() {
  return [
    brickCottage, renderCottage, stoneCottage, wingHouse, farmhouse, barn,
    alpineChalet, alpineLodge, adobePueblo, adobeHacienda, westernStorefront, logCabin, georgianTownhouse,
  ].map((make) => {
    const w = builtWriter();
    make(w);
    return w.geometry();
  });
}

// ---------------------------------------------------------------------------------------- church
/** A pointed window with tracery and a stone hood. */
function lancet(w, F, u, v, width, height, { id, depth = 0.05, glazed = true }) {
  const half = width / 2;
  const spring = v + height - width * 0.866;
  const pts = [[-half, v], [half, v], [half, spring]];
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * (Math.PI / 3); pts.push([-half + width * Math.cos(a), spring + width * Math.sin(a)]); }
  for (let i = 4; i >= 0; i--) { const a = (i / 5) * (Math.PI / 3); pts.push([half - width * Math.cos(a), spring + width * Math.sin(a)]); }
  if (glazed) paint(w, KIND.GLASS, 0x2c3138, { id });
  else paint(w, KIND.IRON, 0x15130f);            // the dark of the bell chamber
  w.poly(pts.map(([x, y]) => F(u + x, y, depth)), F.normal, pts.map(([x, y]) => [u + x, y]));
  paint(w, KIND.COPING, 0xcbbd9c);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.01) continue;
    w.beam(F(u + p[0], p[1], 0.09), F(u + q[0], q[1], 0.09), 0.17, 0.14);
  }
  w.beam(F(u, v, 0.085), F(u, spring + width * 0.42, 0.085), 0.075, 0.07);
  w.beam(F(u - half, spring, 0.085), F(u + half, spring, 0.085), 0.07, 0.06);
  w.beam(F(u, spring + width * 0.42, 0.085), F(u - half * 0.62, spring + width * 0.62, 0.085), 0.06, 0.06);
  w.beam(F(u, spring + width * 0.42, 0.085), F(u + half * 0.62, spring + width * 0.62, 0.085), 0.06, 0.06);
}

function clockFace(w, F, u, v, r) {
  const disc = (radius, n) => {
    const pts = [];
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push([u + Math.cos(a) * radius, v + Math.sin(a) * radius]); }
    w.poly(pts.map(([x, y]) => F(x, y, n)), F.normal, pts);
  };
  paint(w, KIND.IRON, 0x1c1e22); disc(r * 1.14, 0.05);
  paint(w, KIND.WHITE, 0xeee7d2); disc(r, 0.065);
  paint(w, KIND.IRON, 0x15161a);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    w.beam(F(u + Math.sin(a) * r * 0.74, v + Math.cos(a) * r * 0.74, 0.08), F(u + Math.sin(a) * r * 0.92, v + Math.cos(a) * r * 0.92, 0.08), r * 0.07, 0.02);
  }
  w.beam(F(u, v, 0.09), F(u - r * 0.52, v + r * 0.28, 0.09), r * 0.1, 0.02);
  w.beam(F(u, v, 0.1), F(u + r * 0.12, v - r * 0.76, 0.1), r * 0.065, 0.02);
}
export { clockFace };

/** Written into a merged writer; origin at the centre of the nave floor, tower at the -X end. Yields once. */
export function* writeChurch(w) {
  const stone = 0xa89c85;
  // nave
  paint(w, KIND.ASHLAR, stone);
  walls(w, 2.2, 0, 15.2, 8.6, 0, 5.8);
  plinth(w, 2.2, 0, 15.2, 8.6);
  gableRoof(w, { cx: 2.2, cz: 0, sx: 15.2, sz: 8.6, eaves: 5.8, pitch: 49 * DEG, kind: KIND.TILE, colour: 0x8e4b34, mode: 0, over: 0.4, verge: 0.18, barge: 0xbcae90, gable: { kind: KIND.ASHLAR, colour: stone }, ridge: 0x5c3426 });
  // chancel
  paint(w, KIND.ASHLAR, stone);
  walls(w, 12.4, 0, 5.2, 6.2, 0, 4.7);
  plinth(w, 12.4, 0, 5.2, 6.2);
  gableRoof(w, { cx: 12.4, cz: 0, sx: 5.2, sz: 6.2, eaves: 4.7, pitch: 49 * DEG, kind: KIND.TILE, colour: 0x8e4b34, mode: 0, over: 0.35, verge: 0.2, barge: 0xbcae90, gable: { kind: KIND.ASHLAR, colour: stone }, ridge: 0x5c3426 });
  const east = wallFrame(15.0, 0, 0, Math.PI / 2);
  lancet(w, east, 0, 1.5, 2.1, 4.4, { id: 1 });
  let id = 2;
  for (const s of [1, -1]) {
    const F = wallFrame(2.2, 0, s * 4.3, s > 0 ? 0 : Math.PI);
    for (const x of [-1.2, 1.9, 5.0]) lancet(w, F, (x - 0) * s - (s > 0 ? 0 : 0), 1.5, 1.15, 3.35, { id: id++ });
    // stepped buttresses between the windows
    paint(w, KIND.ASHLAR, 0x9b907b);
    for (const x of [-2.75, 0.35, 3.45, 6.55, 9.6]) {
      const z = s * 4.3;
      w.box(x - 0.32, -0.8, Math.min(z, z + s * 0.85), x + 0.32, 2.9, Math.max(z, z + s * 0.85), { bottom: true });
      w.hexa(
        [[x - 0.32, 2.9, z], [x + 0.32, 2.9, z], [x + 0.32, 2.9, z + s * 0.6], [x - 0.32, 2.9, z + s * 0.6]],
        [[x - 0.32, 5.0, z], [x + 0.32, 5.0, z], [x + 0.32, 4.45, z + s * 0.42], [x - 0.32, 4.45, z + s * 0.42]],
      );
    }
    const C = wallFrame(12.4, 0, s * 3.1, s > 0 ? 0 : Math.PI);
    lancet(w, C, 0, 1.5, 0.9, 2.5, { id: id++ });
  }
  // south porch
  paint(w, KIND.ASHLAR, stone);
  w.box(-4.55, -1.0, 4.3, -1.95, 2.8, 6.5, { bottom: true, top: true });
  gableRoof(w, { cx: -3.25, cz: 5.35, sx: 2.6, sz: 2.35, eaves: 2.8, pitch: 48 * DEG, axis: 'z', over: 0.2, verge: 0.2, kind: KIND.TILE, colour: 0x8e4b34, mode: 0, gable: { kind: KIND.ASHLAR, colour: stone }, gutter: false });
  const porch = wallFrame(-3.25, 0, 6.5, 0);
  paint(w, KIND.TIMBER, 0x3a2a1c);
  w.poly([[-0.75, 0], [0.75, 0], [0.75, 1.65], [0.45, 2.2], [0, 2.45], [-0.45, 2.2], [-0.75, 1.65]].map(([x, y]) => porch(x, y, 0.05)), porch.normal);

  yield;
  // tower: three stages, limewashed, with a clock, louvred belfry, pinnacles and a slated broach spire
  const tx = -8.0, half = 2.75;
  const limewash = 0xdfd6c0;
  paint(w, KIND.PLASTER, limewash);
  walls(w, tx, 0, half * 2, half * 2, 0, 19.4);
  plinth(w, tx, 0, half * 2 + 0.3, half * 2 + 0.3);
  quoins(w, tx, 0, half * 2, half * 2, 0.3, 19.2, 0xbfb092);
  paint(w, KIND.COPING, 0xbdb095);
  for (const y of [7.3, 13.0, 19.2]) {
    w.box(tx - half - 0.2, y, -half - 0.2, tx + half + 0.2, y + 0.24, half + 0.2);
  }
  const towerFaces = faces(tx, 0, half * 2, half * 2);
  for (const [name, F] of Object.entries(towerFaces)) {
    lancet(w, F, 0, 14.0, 1.9, 4.0, { id: 60, glazed: false });
    paint(w, KIND.TIMBER, 0x39322a);
    for (let y = 14.15; y < 16.9; y += 0.34) {
      w.beam(F(-0.88, y, 0.06), F(0.88, y, 0.06), 0.1, 0.17);
    }
    if (name !== 'right') clockFace(w, F, 0, 10.9, 1.02);
    if (name === 'left' || name === 'front') lancet(w, F, 0, name === 'left' ? 2.6 : 3.4, 0.9, 2.7, { id: id++ });
  }
  // parapet and pinnacles
  paint(w, KIND.PLASTER, limewash);
  for (const F of Object.values(faces(tx, 0, half * 2 + 0.1, half * 2 + 0.1))) {
    relief(w, F, -half, 19.44, half, 19.95, -0.3, 0);
    for (const u of [-1.65, 0, 1.65]) relief(w, F, u - 0.42, 19.95, u + 0.42, 20.4, -0.3, 0);
  }
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const x = tx + i * (half - 0.1), z = j * (half - 0.1);
      paint(w, KIND.COPING, 0xc8bb9d);
      w.box(x - 0.28, 19.4, z - 0.28, x + 0.28, 20.8, z + 0.28);
      w.frustum(x, 20.8, z, 0.7, 0.7, 0.02, 0.02, 1.5);
    }
  }
  // spire
  paint(w, KIND.SLATE, 0x474b55);
  w.cylinder(tx, 19.9, 0, 2.55, 0.07, 15.4, 8, { smooth: false, phase: Math.PI / 8, cap: false });
  paint(w, KIND.LEAD, 0x5a5e66);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    w.beam([tx + Math.cos(a) * 2.58, 19.9, Math.sin(a) * 2.58], [tx + Math.cos(a) * 0.08, 35.3, Math.sin(a) * 0.08], 0.1);
  }
  paint(w, KIND.IRON, 0x1c1c1c);
  w.beam([tx, 35.2, 0], [tx, 37.2, 0], 0.07);
  w.beam([tx - 0.55, 36.55, 0], [tx + 0.55, 36.55, 0], 0.06);
  paint(w, KIND.RUST, 0xb38a36);
  w.cylinder(tx, 35.35, 0, 0.2, 0.2, 0.3, 8);
}

/** Alpine Village Chapel: whitewashed stone nave with steep timber porch & verdigris copper onion-dome spire! */
export function* writeAlpineChapel(w) {
  const WHITE = 0xf0e9d8;
  const COPPER = 0x3d7362;
  paint(w, KIND.PLASTER, WHITE);
  walls(w, 1.6, 0, 12.6, 7.6, 0, 5.0);
  plinth(w, 1.6, 0, 12.6, 7.6, 0x8a8275);
  gableRoof(w, {
    cx: 1.6, cz: 0, sx: 12.6, sz: 7.6, eaves: 5.0, pitch: 50 * DEG,
    kind: KIND.SLATE, colour: 0x3a3e46, over: 0.85, verge: 0.75, barge: 0x5c3b1e,
    gable: { kind: KIND.PLASTER, colour: WHITE },
  });
  // Arched alpine nave windows
  let id = 1;
  for (const s of [1, -1]) {
    const F = wallFrame(1.6, 0, s * 3.8, s > 0 ? 0 : Math.PI);
    for (const u of [-3.2, 0, 3.2]) lancet(w, F, u, 1.4, 1.0, 2.75, { id: id++ });
  }
  // Timber entrance porch
  paint(w, KIND.TIMBER, 0x6a4323);
  w.box(7.9, -0.5, -1.8, 10.1, 2.8, 1.8, { bottom: true });
  gableRoof(w, { cx: 9.0, cz: 0, sx: 2.3, sz: 3.8, eaves: 2.8, pitch: 44 * DEG, axis: 'x', kind: KIND.SLATE, colour: 0x3a3e46, over: 0.35, verge: 0.35, gable: { kind: KIND.TIMBER, colour: 0x6a4323 }, gutter: false });
  yield;
  // Tall whitewashed square tower topped with iconic Bavarian verdigris-copper onion dome & slender needle!
  const tx = -6.8, half = 2.4;
  paint(w, KIND.PLASTER, WHITE);
  walls(w, tx, 0, half * 2, half * 2, 0, 16.5);
  plinth(w, tx, 0, half * 2 + 0.2, half * 2 + 0.2, 0x8a8275);
  paint(w, KIND.COPING, 0xd8ceb8);
  w.box(tx - half - 0.18, 16.3, -half - 0.18, tx + half + 0.18, 16.7, half + 0.18);
  for (const F of Object.values(faces(tx, 0, half * 2, half * 2))) {
    clockFace(w, F, 0, 13.6, 0.92);
    lancet(w, F, 0, 9.6, 1.35, 2.7, { id: 20, glazed: false });
  }
  // Octagonal verdigris copper onion dome + lantern + gilded cross
  paint(w, KIND.IRON, COPPER);
  w.cylinder(tx, 16.7, 0, 2.45, 2.85, 2.4, 8, { smooth: false });
  w.cylinder(tx, 19.1, 0, 2.85, 1.15, 2.6, 8, { smooth: false });
  paint(w, KIND.PLASTER, WHITE);
  w.cylinder(tx, 21.7, 0, 1.15, 1.15, 1.8, 8, { smooth: false });
  paint(w, KIND.IRON, COPPER);
  w.cylinder(tx, 23.5, 0, 1.35, 0.08, 7.6, 8, { smooth: false });
  paint(w, KIND.RUST, 0xd4a438);
  w.beam([tx, 30.8, 0], [tx, 33.0, 0], 0.08);
  w.beam([tx - 0.58, 32.2, 0], [tx + 0.58, 32.2, 0], 0.07);
}

/** Spanish Colonial Adobe Mission Church: thick terracotta-cream stucco walls, battered buttresses & twin-bell espadaña! */
export function* writeAdobeMission(w) {
  const STUCCO = 0xe2c49c;
  const TERRA = 0xc56b43;
  const BRONZE = 0x453526;
  // Thick-walled flat-roofed stucco nave with battered buttresses
  paint(w, KIND.PLASTER, STUCCO);
  w.box(-6.0, -1.1, -4.6, 9.6, 7.4, 4.6, { bottom: true, top: true });
  paint(w, KIND.PLASTER, TERRA);
  for (const x of [-4.2, 0.2, 4.6, 8.2]) {
    for (const s of [-1, 1]) {
      w.hexa(
        [[x - 0.65, -0.9, s * 4.5], [x + 0.65, -0.9, s * 4.5], [x + 0.65, -0.9, s * 5.9], [x - 0.65, -0.9, s * 5.9]],
        [[x - 0.55, 6.2, s * 4.5], [x + 0.55, 6.2, s * 4.5], [x + 0.55, 5.4, s * 5.1], [x - 0.55, 5.4, s * 5.1]],
      );
    }
  }
  // Protruding heavy cedar vigas along the mission eaves
  paint(w, KIND.TIMBER, 0x4b311e);
  for (let x = -5.0; x <= 9.0; x += 1.4) {
    w.beam([x, 6.95, 4.4], [x, 6.95, 5.35], 0.2, 0.2);
    w.beam([x, 6.95, -4.4], [x, 6.95, -5.35], 0.2, 0.2);
  }
  yield;
  // Iconic sculpted curved Adobe Mission Front Facade & Twin Tapered Bell Towers at -X end!
  const fx = -6.0;
  paint(w, KIND.PLASTER, STUCCO);
  w.box(fx - 1.4, -1.1, -5.1, fx + 0.4, 9.6, 5.1, { bottom: true, top: true });
  // Twin gently battered adobe bell towers rising on both corners of the front facade
  for (const tz of [-4.1, 4.1]) {
    paint(w, KIND.PLASTER, STUCCO);
    w.frustum(fx - 0.3, -1.1, tz, 3.25, 3.75, 2.82, 3.28, 13.1);
    paint(w, KIND.PLASTER, TERRA);
    w.box(fx - 1.88, 11.95, tz - 1.82, fx + 1.28, 12.52, tz + 1.82);
    // Open arched 4-pier belfry with angled arch haunches & hanging dark bronze mission bells!
    paint(w, KIND.PLASTER, STUCCO);
    for (const dx of [-1.05, 1.05]) {
      for (const dz of [-1.22, 1.22]) {
        w.box(fx - 0.3 + dx - 0.36, 12.52, tz + dz - 0.36, fx - 0.3 + dx + 0.36, 15.55, tz + dz + 0.36);
      }
    }
    // Arched belfry lintel beams & bevelled arch corners
    w.box(fx - 1.72, 15.42, tz - 1.66, fx + 1.12, 16.15, tz + 1.66);
    paint(w, KIND.PLASTER, TERRA);
    w.box(fx - 1.84, 16.12, tz - 1.78, fx + 1.24, 16.46, tz + 1.78);
    // Smooth 3-tier rounded terracotta adobe dome cupola + bronze bell + wrought-iron cross!
    w.cylinder(fx - 0.3, 16.46, tz, 1.38, 1.12, 0.72, 12, { smooth: false });
    w.cylinder(fx - 0.3, 17.18, tz, 1.12, 0.58, 0.72, 12, { smooth: false });
    w.cylinder(fx - 0.3, 17.90, tz, 0.58, 0.10, 0.55, 12, { smooth: false });
    paint(w, KIND.TIMBER, 0x4b311e);
    w.beam([fx - 0.3, 14.85, tz - 1.1], [fx - 0.3, 14.85, tz + 1.1], 0.16);
    paint(w, KIND.IRON, BRONZE);
    w.cylinder(fx - 0.3, 13.65, tz, 0.66, 0.36, 0.72, 10);
    w.cylinder(fx - 0.3, 14.37, tz, 0.36, 0.22, 0.42, 10);
    w.beam([fx - 0.3, 18.4, tz], [fx - 0.3, 20.1, tz], 0.08);
    w.beam([fx - 0.3, 19.5, tz - 0.52], [fx - 0.3, 19.5, tz + 0.52], 0.07);
  }
  // Sculpted sloped Spanish Colonial espadaña gable crest + round choir oculus + recessed wooden double doors!
  paint(w, KIND.PLASTER, STUCCO);
  w.hexa(
    [[fx - 1.45, 9.6, -2.55], [fx + 0.35, 9.6, -2.55], [fx + 0.35, 9.6, 2.55], [fx - 1.45, 9.6, 2.55]],
    [[fx - 1.45, 11.4, -1.65], [fx + 0.35, 11.4, -1.65], [fx + 0.35, 11.4, 1.65], [fx - 1.45, 11.4, 1.65]],
  );
  paint(w, KIND.PLASTER, TERRA);
  w.hexa(
    [[fx - 1.52, 11.4, -1.72], [fx + 0.42, 11.4, -1.72], [fx + 0.42, 11.4, 1.72], [fx - 1.52, 11.4, 1.72]],
    [[fx - 1.52, 12.6, -0.72], [fx + 0.42, 12.6, -0.72], [fx + 0.42, 12.6, 0.72], [fx - 1.52, 12.6, 0.72]],
  );
  paint(w, KIND.IRON, BRONZE);
  w.beam([fx - 0.55, 12.55, 0], [fx - 0.55, 14.2, 0], 0.08);
  w.beam([fx - 0.55, 13.65, -0.48], [fx - 0.55, 13.65, 0.48], 0.065);
  // Circular stained-glass choir rose oculus above the entrance
  const mFront = wallFrame(fx - 1.4, 0, 0, -Math.PI / 2);
  paint(w, KIND.COPING, 0xc8a478);
  const oPts = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; oPts.push(mFront(Math.cos(a) * 1.18, 6.9 + Math.sin(a) * 1.18, 0.06)); }
  w.poly(oPts, mFront.normal);
  paint(w, KIND.GLASS, 0x2a3d4c, { id: 8 });
  const iPts = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; iPts.push(mFront(Math.cos(a) * 0.94, 6.9 + Math.sin(a) * 0.94, 0.09)); }
  w.poly(iPts, mFront.normal);
  paint(w, KIND.TIMBER, 0x4b311e);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI;
    w.beam(mFront(Math.cos(a) * 0.96, 6.9 + Math.sin(a) * 0.96, 0.12), mFront(-Math.cos(a) * 0.96, 6.9 - Math.sin(a) * 0.96, 0.12), 0.07);
  }
  // Recessed heavy cedar double doors with molded arch surround
  door(w, mFront, 0, 0.06, 2.35, 3.35, { id: 1, colour: 0x4a2c18, fanlight: true, stone: 0xc2653f });
}

/** Old-West White Clapboard Frontier Chapel with timber steps & pointed white wooden steeple! */
export function* writeFrontierChapel(w) {
  const WHITE = 0xf2ecdc;
  const ROOF = 0x5c4738;
  paint(w, KIND.WHITE, WHITE);
  walls(w, 0.8, 0, 12.4, 7.2, 0, 4.6);
  plinth(w, 0.8, 0, 12.4, 7.2, 0x73695d);
  gableRoof(w, {
    cx: 0.8, cz: 0, sx: 12.4, sz: 7.2, eaves: 4.6, pitch: 44 * DEG,
    kind: KIND.TIMBER, colour: ROOF, over: 0.4, verge: 0.4, barge: WHITE,
    gable: { kind: KIND.WHITE, colour: WHITE },
  });
  let id = 1;
  for (const s of [1, -1]) {
    const F = wallFrame(0.8, 0, s * 3.6, s > 0 ? 0 : Math.PI);
    for (const u of [-3.6, -1.2, 1.2, 3.6]) window_(w, F, u, 1.15, 1.05, 2.35, { id: id++, surround: false, frame: 0x453529 });
  }
  // Wooden front porch steps & tall double timber doors at -X end
  const front = wallFrame(-5.4, 0, 0, -Math.PI / 2);
  door(w, front, 0, 0.35, 1.55, 2.45, { id: 20, colour: 0x5e281e, fanlight: true, surround: false });
  paint(w, KIND.TIMBER, 0x705136);
  w.box(-7.2, -0.6, -2.1, -5.4, 0.35, 2.1, { bottom: true });
  yield;
  // Crisp white wooden square bell tower with open 4-corner belfry posts, hanging bronze bell & octagonal shingle steeple!
  const bx = -3.8;
  paint(w, KIND.WHITE, WHITE);
  w.box(bx - 1.45, 5.2, -1.45, bx + 1.45, 8.15, 1.45);
  w.box(bx - 1.62, 8.05, -1.62, bx + 1.62, 8.32, 1.62);
  // Open 4-corner belfry chamber with wooden corner columns, balusters & hanging bronze bell (zero black stickers!)
  for (const sxB of [-1.18, 1.18]) {
    for (const szB of [-1.18, 1.18]) {
      w.box(bx + sxB - 0.16, 8.32, szB - 0.16, bx + sxB + 0.16, 10.58, szB + 0.16);
    }
  }
  paint(w, KIND.IRON, 0x453526);
  w.cylinder(bx, 8.85, 0, 0.56, 0.24, 0.85, 10);
  paint(w, KIND.WHITE, WHITE);
  w.box(bx - 1.65, 10.55, -1.65, bx + 1.65, 10.95, 1.65);
  paint(w, KIND.TIMBER, ROOF);
  w.cylinder(bx, 10.95, 0, 1.52, 0.06, 7.8, 8, { smooth: false });
  paint(w, KIND.WHITE, WHITE);
  w.beam([bx, 18.6, 0], [bx, 20.5, 0], 0.07);
  w.beam([bx, 19.8, -0.48], [bx, 19.8, 0.48], 0.06);
}
