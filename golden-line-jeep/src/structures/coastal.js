// Regional hero structures:
// - buildCoast: 24 m red-and-white striped Coastal Lighthouse, Keeper's Cottage & cliffside headland wall
// - buildMarsh: Low weathered Timber Trestle Causeway skimming above the flooded cypress/pine marsh
import { KIND } from './materials.js';
import { builtWriter, paint, setHorizon, wallFrame, window_, door, walls, gableRoof, chimney } from './buildkit.js';
import { writeLamp } from './station.js';
import { createBridgeContext, writeDeck, DECK } from './bridgekit.js';

const DEG = Math.PI / 180;

export function* buildCoast({ helpers, materials }, seg, emit) {
  const { track, terrain } = helpers;
  const f = terrain.features(seg);
  const zRef = Math.round(f.zc);
  const hx = f.headlandX;
  const hz = f.headlandZ;
  const hy = terrain.height(hx, hz);

  const w = builtWriter();
  setHorizon(w, helpers.horizonTan(hx, hy + 12, hz));

  // 1. 24 m Tall Red-and-White Striped Coastal Lighthouse perched on the rocky headland!
  const yaw = f.seaSide > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  w.at(hx, hy, hz - zRef, yaw);
  // Heavy octagonal granite foundation plinth anchored deep into the headland rock
  paint(w, KIND.ASHLAR, 0x7e786e);
  w.cylinder(0, -3.5, 0, 4.6, 4.1, 4.6, 8, { smooth: false });
  paint(w, KIND.COPING, 0xb8b0a0);
  w.cylinder(0, 1.1, 0, 4.25, 4.25, 0.35, 8, { smooth: false });

  // Alternating white & crimson-red tapered masonry lighthouse shaft (5 bold maritime bands!)
  const bands = [
    [1.45, 5.2, 3.35, 3.02, 0xf2ede0],
    [5.2, 9.0, 3.02, 2.72, 0xa22820],
    [9.0, 12.8, 2.72, 2.44, 0xf2ede0],
    [12.8, 16.4, 2.44, 2.18, 0xa22820],
    [16.4, 19.6, 2.18, 1.98, 0xf2ede0],
  ];
  for (const [y0, y1, r0, r1, col] of bands) {
    paint(w, KIND.PLASTER, col);
    w.cylinder(0, y0, 0, r0, r1, y1 - y0, 12, { smooth: false });
  }
  // Flush recessed maritime windows seated cleanly on the tapered lighthouse shaft!
  const shaftR = (y) => 3.35 + ((1.98 - 3.35) * (y - 1.45)) / (19.6 - 1.45);
  for (const wy of [4.2, 8.8, 13.4, 17.5]) {
    const r = shaftR(wy + 0.45);
    for (const dir of [-1, 1]) {
      const wf = wallFrame(0, 0, dir * (r - 0.04), dir > 0 ? 0 : Math.PI);
      window_(w, wf, 0, wy, 0.62, 0.92, { id: 10 + Math.round(wy), style: 'small', stone: 0xd8d0c0, frame: 0x20262c });
    }
  }
  // Stone-arched maritime entrance doorway facing the keeper's cottage
  const lhDoorF = wallFrame(0, 0, -shaftR(1.6) + 0.06, Math.PI);
  door(w, lhDoorF, 0, 1.45, 1.05, 2.05, { id: 9, colour: 0x9c261e, fanlight: false, stone: 0xd8d0c0 });
  // Cantilevered stone gallery deck supported by 12 carved corbel brackets + slender open iron walkway railing!
  paint(w, KIND.COPING, 0xded7c8);
  w.cylinder(0, 19.55, 0, 2.02, 2.75, 0.65, 12, { smooth: false });
  w.cylinder(0, 20.2, 0, 2.78, 2.78, 0.25, 12, { smooth: false });
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    w.beam([Math.cos(a) * 1.98, 18.95, Math.sin(a) * 1.98], [Math.cos(a) * 2.66, 20.15, Math.sin(a) * 2.66], 0.16, 0.22);
  }
  paint(w, KIND.IRON, 0x1e2226);
  for (let k = 0; k < 12; k++) {
    const a0 = (k / 12) * Math.PI * 2;
    const a1 = ((k + 1) / 12) * Math.PI * 2;
    const x0 = Math.cos(a0) * 2.64, z0 = Math.sin(a0) * 2.64;
    const x1 = Math.cos(a1) * 2.64, z1 = Math.sin(a1) * 2.64;
    w.beam([x0, 20.42, z0], [x0, 21.45, z0], 0.065);
    w.beam([x0, 21.42, z0], [x1, 21.42, z1], 0.065);
    w.beam([x0, 20.92, z0], [x1, 20.92, z1], 0.045);
  }
  // Authentic crimson murette base + reflective helical-glazed glass lantern room + inner brass Fresnel optic + domed copper cupola!
  paint(w, KIND.IRON, 0x9c261e);
  w.cylinder(0, 20.45, 0, 1.78, 1.78, 0.92, 12, { smooth: false });
  paint(w, KIND.GLASS, 0x2c4252);
  w.cylinder(0, 21.37, 0, 1.54, 1.54, 2.25, 12, { smooth: false });
  // Helical diagonal iron glazing astragals around the maritime lantern glass
  paint(w, KIND.IRON, 0x1c2024);
  for (let k = 0; k < 12; k++) {
    const a0 = (k / 12) * Math.PI * 2;
    const a1 = ((k + 1.5) / 12) * Math.PI * 2;
    w.beam([Math.cos(a0) * 1.58, 21.35, Math.sin(a0) * 1.58], [Math.cos(a1) * 1.58, 23.62, Math.sin(a1) * 1.58], 0.055);
    w.beam([Math.cos(a1) * 1.58, 21.35, Math.sin(a1) * 1.58], [Math.cos(a0) * 1.58, 23.62, Math.sin(a0) * 1.58], 0.055);
  }
  // Smooth 3-tier domed red-copper roof + brass storm ventilator ball & lightning rod!
  paint(w, KIND.IRON, 0x9c261e);
  w.cylinder(0, 23.58, 0, 1.88, 1.62, 0.58, 12, { smooth: false });
  w.cylinder(0, 24.16, 0, 1.62, 0.94, 0.68, 12, { smooth: false });
  w.cylinder(0, 24.84, 0, 0.94, 0.14, 0.68, 12, { smooth: false });
  paint(w, KIND.RUST, 0xd4a438);
  w.cylinder(0, 25.5, 0, 0.28, 0.28, 0.44, 10);
  w.beam([0, 25.85, 0], [0, 27.2, 0], 0.065);

  // 2. Whitewashed Stone Lighthouse Keeper's Cottage tucked beside the tower!
  const cx = 0, cz = -8.6;
  paint(w, KIND.PLASTER, 0xeee8da);
  walls(w, cx, cz, 7.6, 5.2, -1.6, 3.4);
  paint(w, KIND.ASHLAR, 0x7e786e);
  w.box(cx - 3.9, -2.5, cz - 2.7, cx + 3.9, 0.45, cz + 2.7, { bottom: true });
  const cf = wallFrame(cx, 0, cz + 2.6, 0);
  const cb = wallFrame(cx, 0, cz - 2.6, Math.PI);
  door(w, cf, 0, 0.15, 1.05, 2.0, { id: 1, colour: 0x9c261e, fanlight: false, hood: true });
  for (const u of [-2.2, 2.2]) {
    window_(w, cf, u, 0.9, 1.05, 1.25, { id: u > 0 ? 2 : 3, frame: 0x1e3848 });
    window_(w, cb, u, 0.9, 1.05, 1.25, { id: u > 0 ? 4 : 5, frame: 0x1e3848 });
  }
  window_(w, wallFrame(cx + 3.8, 0, cz, Math.PI / 2), 0, 0.95, 0.95, 1.2, { id: 6, style: 'small', frame: 0x1e3848 });
  const ridge = gableRoof(w, {
    cx, cz, sx: 7.6, sz: 5.2, eaves: 3.4, pitch: 38 * DEG,
    kind: KIND.SLATE, colour: 0x383e48, over: 0.35, verge: 0.3,
    gable: { kind: KIND.PLASTER, colour: 0xeee8da },
  });
  chimney(w, cx - 3.1, ridge, cz, { along: 'z', width: 0.9, height: 1.15, pots: 2, brick: 0x944834 });
  w.pop();
  yield;

  // 3. Coastal cliffside weathered timber safety posts along the ocean edge of the highway
  const z0 = f.zc - f.half * 0.85, z1 = f.zc + f.half * 0.85;
  paint(w, KIND.TIMBER, 0x6f5a42);
  for (let z = z0; z <= z1; z += 14) {
    if (Math.abs(z - f.headlandZ) < 12) continue;
    const px = track.X(z) + f.seaSide * 5.65;
    const py = terrain.height(px, z);
    w.box(px - 0.12, py - 0.5, z - zRef - 0.12, px + 0.12, py + 0.92, z - zRef + 0.12);
  }
  yield;
  emit(w.geometry(), materials.built, zRef, { cast: true, name: 'coastal-lighthouse' });
}

export function* buildMarsh({ helpers, materials }, seg, emit) {
  const { track, terrain } = helpers;
  const [zA, zB] = terrain.bridgeSpan(seg);
  const f = terrain.features(seg);
  const sA = track.sOfZ(zA) - 1.2;
  const sB = track.sOfZ(zB) + 1.2;
  const length = Math.max(40, sB - sA);
  const zRef = Math.round((zA + zB) / 2);
  const HALF = 5.35;

  const kit = createBridgeContext(helpers, zRef, 0.42, sA - 4, sB + 4);
  const wm = kit.makeWriter();
  writeDeck(kit, wm, sA - 2.4, sB + 2.4, HALF - 0.1, 4);
  yield;
  emit(wm.geometry(), materials.masonry, zRef, { cast: true, name: 'marsh-deck' });

  const w = builtWriter();
  const mid = kit.frame((sA + sB) * 0.5);
  setHorizon(w, helpers.horizonTan(mid.x, mid.y + 2, mid.z));

  const TIMBER_DARK = 0x4b3826;
  const TIMBER_MID = 0x664d34;
  const TIMBER_WET = 0x35291d;
  const IRON = 0x26282a;
  const bar = (s0, s1, d0, d1, y0, y1) => w.hexa(
    [kit.P(s0, d0, y0), kit.P(s1, d0, y0), kit.P(s1, d1, y0), kit.P(s0, d1, y0)],
    [kit.P(s0, d0, y1), kit.P(s1, d0, y1), kit.P(s1, d1, y1), kit.P(s0, d1, y1)],
  );

  // 1. Driven Timber Trestle Pile Bents & Diagonal Sway Bracing every ~8.5 m across the misty marsh!
  const bents = Math.max(8, Math.round(length / 8.5));
  const step = length / bents;
  const deckRel = DECK;
  for (let i = 0; i <= bents; i++) {
    const s = sA + i * step;
    const bedRel = Math.min(kit.ground(s, 0), f.level - kit.frame(s).y - 2.2) - 1.6;
    // Transverse heavy timber pile cap beam under the road deck
    paint(w, KIND.TIMBER, TIMBER_DARK);
    bar(s - 0.34, s + 0.34, -HALF - 0.45, HALF + 0.45, deckRel - 0.65, deckRel - 0.05);
    // 4 heavy vertical timber piles + 2 outer angled batter piles driven into the marsh bed!
    paint(w, KIND.TIMBER, TIMBER_WET);
    for (const d of [-4.6, -1.6, 1.6, 4.6]) {
      w.beam(kit.P(s, d, bedRel), kit.P(s, d, deckRel - 0.55), 0.36, 0.36);
    }
    w.beam(kit.P(s, -HALF - 0.85, bedRel), kit.P(s, -HALF + 0.15, deckRel - 0.55), 0.34, 0.34);
    w.beam(kit.P(s, HALF + 0.85, bedRel), kit.P(s, HALF - 0.15, deckRel - 0.55), 0.34, 0.34);
    // Cross X-bracing between the outer piles above the marsh waterline
    const braceBot = Math.max(bedRel + 0.8, f.level - kit.frame(s).y - 0.3);
    paint(w, KIND.TIMBER, TIMBER_MID);
    w.beam(kit.P(s, -4.6, braceBot), kit.P(s, 4.6, deckRel - 0.65), 0.2, 0.16);
    w.beam(kit.P(s, 4.6, braceBot), kit.P(s, -4.6, deckRel - 0.65), 0.2, 0.16);
    if (i % 6 === 5) yield;
  }

  // 2. Longitudinal Heavy Timber Deck Stringers, Curbs & Rustic Double Timber Guardrails!
  const panels = Math.max(14, Math.round(length / 6.0));
  const pStep = length / panels;
  for (let i = 0; i < panels; i++) {
    const s0 = sA + i * pStep, s1 = sA + (i + 1) * pStep;
    for (const sign of [-1, 1]) {
      const d = sign * (HALF - 0.08);
      paint(w, KIND.TIMBER, TIMBER_DARK);
      bar(s0, s1, d - 0.24, d + 0.24, deckRel - 0.25, 0.16); // timber wheel curb
      paint(w, KIND.TIMBER, TIMBER_MID);
      bar(s0, s1, d - 0.09, d + 0.09, 0.94, 1.08);           // top rail
      bar(s0, s1, d - 0.07, d + 0.07, 0.48, 0.58);           // mid rail
      bar(s0 - 0.11, s0 + 0.11, d - 0.14, d + 0.14, -0.35, 1.16); // rail post
    }
    if (i % 8 === 7) yield;
  }

  // 3. Warm Frontier Lantern Posts lining both sides of the marsh causeway!
  for (let s = sA + 8; s <= sB - 8; s += 26) {
    for (const sign of [-1, 1]) {
      const [lx, ly, lz] = kit.P(s, sign * (HALF - 0.08), 1.12);
      writeLamp(w, lx, ly, lz, 2.75);
    }
  }
  paint(w, KIND.IRON, IRON);
  yield;
  emit(w.geometry(), materials.built, zRef, { cast: true, name: 'marsh-causeway' });
}
