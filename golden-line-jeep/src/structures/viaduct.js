// The great stone viaduct: semicircular arches on tapering piers that follow the curve of the line and
// reach the valley floor, with voussoir rings, impost and string courses, corbels, pilasters, refuges,
// cutwaters in the river and abutments where it meets the hillsides.
import * as THREE from 'three/webgpu';
import { hashFloat } from '../core/rng.js';
import { KIND } from './materials.js';
import { builtWriter, paint, setHorizon } from './buildkit.js';
import { writeLamp } from './station.js';
import { createBridgeContext, writeArchBay, writeCornice, writeDeck, writePillar, DECK, STRING_BOTTOM } from './bridgekit.js';

const HALF_W = 5.20;
const CROWN = -2.55;
const RING = 0.94;
const BATTER_S = 1 / 25;
const BATTER_D = 1 / 27;

export function viaductBayTarget(seg) {
  const style = seg?.viaductStyle || 'masonry';
  if (style === 'truss') return 31.0;
  if (style === 'brick') return 16.5;
  return 21.4;
}

export function* buildViaduct({ helpers, materials }, seg, emit) {
  const { track, terrain } = helpers;
  const [a, b] = terrain.bridgeSpan(seg);
  const features = terrain.features(seg);
  const sA = track.sOfZ(a), sB = track.sOfZ(b);
  const zRef = Math.round((a + b) / 2);
  const style = seg.viaductStyle || 'masonry';
  const isTruss = style === 'truss';
  const isLantern = style === 'lantern';
  const isBrick = style === 'brick';
  const BAY_TARGET = viaductBayTarget(seg);
  const PIER_T = isTruss ? 3.8 : isBrick ? 2.8 : 3.5;
  const warmth = isTruss ? 0.14 : isBrick ? 0.95 : isLantern ? 0.84 : (0.2 + hashFloat(seg.seed, 3) * 0.55);
  const kit = createBridgeContext(helpers, zRef, warmth, sA - 4, sB + 4);
  const rand = (i, k) => hashFloat(i, k, seg.seed & 0xffff);

  const bays = Math.max(3, Math.round((sB - sA) / BAY_TARGET));
  const bay = (sB - sA) / bays;
  const radius = (bay - PIER_T) / 2;
  const spring = isTruss ? -3.45 : (CROWN - radius);
  const halfT = (y) => PIER_T / 2 + Math.max(0, spring - y) * BATTER_S;
  const halfW = (y) => HALF_W + Math.max(0, spring - y) * BATTER_D;
  const baseAt = (s) => Math.min(-5, kit.ground(s, 0));
  yield;

  let writer = kit.makeWriter();
  let part = 0;
  const flush = () => {
    if (!writer.size) return;
    emit(writer.geometry(), materials.masonry, zRef, { cast: true, name: `viaduct-${part++}` });
    writer = kit.makeWriter();
  };

  for (let i = 0; i <= bays; i++) {
    writePier(i);
    yield;
    if (i < bays && !isTruss) {
      const sa = sA + i * bay;
      writeArchBay(kit, writer, {
        sa, sb: sa + bay, halfWidth: HALF_W, crown: CROWN, rise: radius, halfSpan: radius, ring: RING,
        base: baseAt, segments: 28, voussoir: 0.58, seed: i * 17 + 5, rand,
      });
      writeCorbels(sa, sa + bay);
      yield;
    }
    if (i % 3 === 2 || i === bays) { flush(); yield; }
  }

  if (isTruss) {
    // Wide-span riveted iron lattice deck viaduct on monumental granite piers
    writeAbutment(sA, -1);
    writeAbutment(sB, 1);
    for (const [s, dir] of [[sA, -1], [sB, 1]]) for (const sign of [-1, 1]) writePillar(kit, writer, s + dir * 3.9, sign * (HALF_W - 0.1), 1.15, 0.88);
    flush();

    const iron = builtWriter();
    const mid = kit.frame((sA + sB) / 2);
    setHorizon(iron, helpers.horizonTan(mid.x, mid.y + 4, mid.z));
    const paintHex = hashFloat(seg.seed, 17) < 0.5 ? 0x32403c : 0x6b3226;
    const bar = (s0, s1, d0, d1, y0, y1) => iron.hexa(
      [kit.P(s0, d0, y0), kit.P(s1, d0, y0), kit.P(s1, d1, y0), kit.P(s0, d1, y0)],
      [kit.P(s0, d0, y1), kit.P(s1, d0, y1), kit.P(s1, d1, y1), kit.P(s0, d1, y1)],
    );
    const TRUSS_BOT = -3.35;
    for (let i = 0; i < bays; i++) {
      const s0 = sA + i * bay, s1 = sA + (i + 1) * bay;
      const panels = 6;
      const pLen = (s1 - s0) / panels;
      for (const sign of [-1, 1]) {
        const d = sign * (HALF_W - 0.15);
        paint(iron, KIND.IRON, paintHex);
        // Top & bottom main steel chords + riveted side parapet girder
        bar(s0, s1, d - 0.24, d + 0.24, DECK - 0.34, DECK + 0.08);
        bar(s0, s1, d - 0.24, d + 0.24, TRUSS_BOT, TRUSS_BOT + 0.32);
        // Open steel parapet rail along both sides (clear width 9.7 m)
        bar(s0, s1, d - 0.08, d + 0.08, 0.96, 1.08);
        bar(s0, s1, d - 0.06, d + 0.06, 0.48, 0.56);
        for (let k = 0; k <= panels; k++) {
          const sk = s0 + k * pLen;
          bar(sk - 0.12, sk + 0.12, d - 0.16, d + 0.16, TRUSS_BOT + 0.28, 1.06);
          if (k < panels) {
            const sn = s0 + (k + 1) * pLen;
            const flip = k % 2 === 0;
            iron.beam(kit.P(sk, d, flip ? TRUSS_BOT + 0.28 : DECK - 0.26), kit.P(sn, d, flip ? DECK - 0.26 : TRUSS_BOT + 0.28), 0.16, 0.18);
            iron.beam(kit.P(sk, d, flip ? DECK - 0.26 : TRUSS_BOT + 0.28), kit.P(sn, d, flip ? TRUSS_BOT + 0.28 : DECK - 0.26), 0.10, 0.12);
          }
        }
      }
      // Cross girders & timber-and-steel deck plate
      paint(iron, KIND.IRON, 0x282a29);
      for (let k = 0; k <= panels; k++) {
        const sk = s0 + k * pLen;
        bar(sk - 0.12, sk + 0.12, -HALF_W + 0.1, HALF_W - 0.1, -1.65, DECK - 0.08);
      }
      paint(iron, KIND.TIMBER, 0x3b352e);
      bar(s0, s1, -HALF_W + 0.12, HALF_W - 0.12, DECK - 0.10, DECK);
      yield;
    }
    emit(iron.geometry(), materials.built, zRef, { cast: true, name: 'viaduct-truss' });
  } else {
    // continuous courses, parapets and deck
    const courseStart = sA - 3.4, courseLength = sB - sA + 6.8;
    for (let q = 0; q < 4; q++) {
      writeCornice(kit, writer, courseStart + (courseLength * q) / 4, courseStart + (courseLength * (q + 1)) / 4, HALF_W, 3.2);
      if (q % 2 === 1) flush();
      yield;
    }
    writeDeck(kit, writer, sA - 3.4, sB + 3.4, HALF_W, 6);
    writeAbutment(sA, -1);
    writeAbutment(sB, 1);
    for (const [s, dir] of [[sA, -1], [sB, 1]]) for (const sign of [-1, 1]) writePillar(kit, writer, s + dir * 3.9, sign * (HALF_W - 0.1), 1.05, 0.78);
    flush();

    if (isLantern) {
      // Illuminated heritage promenade viaduct: twin rows of cast-iron gas lamps along both parapets!
      const lamps = builtWriter();
      const mid = kit.frame((sA + sB) / 2);
      setHorizon(lamps, helpers.horizonTan(mid.x, mid.y + 4, mid.z));
      for (let i = 0; i <= bays; i += 2) {
        const p = sA + i * bay;
        for (const sign of [-1, 1]) {
          const [lx, ly, lz] = kit.P(p, sign * (HALF_W - 0.12), 1.08);
          writeLamp(lamps, lx, ly, lz, 2.75);
        }
      }
      emit(lamps.geometry(), materials.built, zRef, { cast: true, name: 'viaduct-lamps' });
    }
  }

  function writeCorbels(sa, sb) {
    const spacing = 0.92;
    const count = Math.floor((sb - sa) / spacing);
    for (let k = 0; k < count; k++) {
      const s = sa + (k + 0.5) * ((sb - sa) / count);
      if (s - sa < 1.5 || sb - s < 1.5) continue;
      for (const sign of [-1, 1]) {
        kit.block(writer,
          { s0: s - 0.15, s1: s + 0.15, d0: sign * (HALF_W - 0.02), d1: sign * (HALF_W + 0.23), y: STRING_BOTTOM + 0.05 },
          { s0: s - 0.15, s1: s + 0.15, d0: sign * (HALF_W - 0.02), d1: sign * (HALF_W + 0.08), y: STRING_BOTTOM - 0.24 },
          { ledge: STRING_BOTTOM, part: 2, base: -200, ao: 0.92 }, { top: true });
      }
    }
  }

  function writePier(i) {
    const p = sA + i * bay;
    // Every fifth pier (or fourth on brick viaducts) is a buttress pier; truss viaducts use clean tapered shafts up to the steel seat.
    const king = !isTruss && (isBrick ? i % 4 === 2 : i % 5 === 2);
    // No two piers weathered alike: some are streaked and sooted dark, some were repointed pale.
    const soot = rand(i, 41) < 0.3 ? 0.3 + rand(i, 42) * 0.35 : rand(i, 43) * 0.16;
    const tone = 0.86 + rand(i, 44) * 0.28;
    // find the ground under the footprint
    let lowest = kit.ground(p, 0), highest = lowest;
    const guess = Math.min(lowest, spring - 1);
    for (const ds of [-1, 1]) {
      for (const dd of [-1, 1]) {
        const g = kit.ground(p + ds * (halfT(guess) + 0.4), dd * (halfW(guess) + 0.4));
        lowest = Math.min(lowest, g); highest = Math.max(highest, g);
      }
    }
    const bottom = Math.min(lowest - 2.2, spring - 2.5);
    const base = Math.min(-5, highest);
    const shaft = (y, grow = 0) => ({ s0: p - halfT(y) - grow, s1: p + halfT(y) + grow, d0: -halfW(y) - grow, d1: halfW(y) + grow, y });
    const capBottom = spring - 0.46;
    kit.block(writer, shaft(capBottom), shaft(bottom), { ledge: capBottom, base, ao: 0.97 * tone, soot },
      { top: true, bottom: true, sOpts: { ledge: capBottom, base, ao: 0.76 * tone, soot } });
    // impost course where the arches spring (or bridge seat cap on truss viaduct)
    kit.block(writer, shaft(spring + 0.04, 0.2), shaft(capBottom, 0.2), { ledge: spring, base, part: 2 });
    kit.block(writer, shaft(capBottom, 0.2), shaft(capBottom - 0.24, 0.02), { ledge: capBottom, base, part: 2, ao: 0.8 }, { top: true, bottom: true });
    if (!isTruss) {
      kit.block(writer, shaft(STRING_BOTTOM), shaft(spring + 0.04), { ledge: STRING_BOTTOM, base, ao: 0.98 * tone, soot: soot * 0.6 }, { top: true, bottom: true, s0: true, s1: true });
    }

    // pilaster strips up both faces; the buttress piers carry a broad stepped buttress and a refuge
    const wide = king ? 4.5 : 1.55;
    const proud = king ? 1.05 : 0.3;
    for (const sign of [-1, 1]) {
      const strip = (y, extra, w = wide) => ({ s0: p - w / 2 - extra * 0.3, s1: p + w / 2 + extra * 0.3, d0: sign * (halfW(y) - 0.05), d1: sign * (halfW(y) + proud + extra), y });
      kit.block(writer, strip(capBottom - 0.2, 0), strip(bottom, king ? 1.15 : 0.45), { ledge: capBottom, base, ao: 1.04 * tone, soot: soot * 0.5 }, { top: true, bottom: true });
      if (king) {
        // a second, deeper stage with a sloped weathering half way down
        const waist = bottom + (capBottom - bottom) * 0.55;
        const stage = (y, extra) => ({ s0: p - wide / 2 - 0.55 - extra * 0.3, s1: p + wide / 2 + 0.55 + extra * 0.3, d0: sign * (halfW(y) - 0.05), d1: sign * (halfW(y) + proud + 0.65 + extra), y });
        kit.block(writer, stage(waist, 0), stage(bottom, 1.1), { ledge: waist, base, ao: 0.98 * tone, soot: soot * 0.4 }, { top: true, bottom: true });
        kit.block(writer, strip(waist + 0.75, 0.04), stage(waist, 0.05), { ledge: waist + 0.8, base, part: 2 }, { bottom: true });
      }
      if (!isTruss) {
        const top = king ? DECK - 0.1 : STRING_BOTTOM;
        kit.block(writer, strip(top, 0), strip(spring + 0.04, 0), { ledge: STRING_BOTTOM, base, ao: 1.02 * tone, soot: soot * 0.5 }, { top: !king, bottom: true });
      }
      if (king) {
        const rect = (grow, y, deep) => ({ s0: p - wide / 2 - grow, s1: p + wide / 2 + grow, d0: sign * (HALF_W - 0.1), d1: sign * (HALF_W + deep + grow), y });
        kit.block(writer, rect(0.2, DECK + 0.1, proud), rect(0.0, DECK - 0.3, proud), { ledge: DECK, base, part: 2 });
        kit.block(writer, rect(0, 0.86, proud), rect(0, DECK + 0.1, proud), { ledge: 0.86, base, ao: tone }, { bottom: true, top: true });
        kit.block(writer, rect(0.18, 1.12, proud), rect(0.18, 0.86, proud), { ledge: 1.12, base, part: 2 });
      }
    }

    // a broad rough footing, then the dressed plinth, where the pier meets the ground
    const footTop = Math.min(highest + 0.75, spring - 3.2);
    if (footTop > bottom + 1) {
      const grow = 1.45 + (king ? 0.8 : 0);
      const ring = (y, g) => ({ s0: p - halfT(y) - g, s1: p + halfT(y) + g, d0: -halfW(y) - g - 0.35, d1: halfW(y) + g + 0.35, y });
      kit.block(writer, ring(footTop, grow), ring(bottom, grow + 0.35), { ledge: footTop, base, part: 0, ao: 0.82, soot: 0.4 }, { top: false, bottom: true });
    }
    const plinthTop = Math.min(highest + 2.3, spring - 1.8);
    if (plinthTop > bottom + 1) {
      const grow = 0.68 + (king ? 0.7 : 0);
      const ring = (y, g) => ({ s0: p - halfT(y) - g, s1: p + halfT(y) + g, d0: -halfW(y) - g - 0.2, d1: halfW(y) + g + 0.2, y });
      kit.block(writer, ring(plinthTop, grow), ring(bottom, grow + 0.15), { ledge: plinthTop, base, part: 0 }, { top: true, bottom: true });
      kit.block(writer, ring(plinthTop + 0.38, 0.12), ring(plinthTop, grow + 0.12), { ledge: plinthTop + 0.4, base, part: 2 }, { bottom: true });
    }

    // piers standing in the river get pointed cutwaters
    const f = kit.frame(p);
    const riverZ = terrain.valleyRiverZ(seg, features, f.x);
    const waterRel = features.level - f.y;
    if (Math.abs(f.z - riverZ) < 19 && highest < waterRel + 1.6) {
      const topY = waterRel + 2.4;
      for (const sign of [-1, 1]) {
        const wTop = halfW(topY) + 0.3, wBot = halfW(bottom) + 0.5;
        const tT = halfT(topY) + 0.25, tB = halfT(bottom) + 0.4;
        const noseTop = [p, sign * (wTop + 2.6), topY], noseBot = [p, sign * (wBot + 3.1), bottom];
        for (const ds of [-1, 1]) {
          const c = [[p + ds * tB, sign * wBot, bottom], noseBot, noseTop, [p + ds * tT, sign * wTop, topY]];
          const n0 = kit.along(p, ds), n1 = kit.side(p, sign);
          const n = [(n0[0] + n1[0]) * 0.707, 0, (n0[2] + n1[2]) * 0.707];
          kit.face(writer, c, n, { ledge: topY, base, ao: 0.95 });
          kit.face(writer, [[p + ds * tT, sign * wTop, topY], noseTop, [p, sign * (wTop - 0.4), topY + 1.3], [p + ds * 0.05, sign * (wTop - 0.4), topY + 1.3]],
            [n[0] * 0.6, 0.8, n[2] * 0.6], { ledge: topY + 1.3, base, part: 2 });
        }
      }
    }
  }

  /** Solid masonry where the bridge runs into the embankment, with splayed shoulders that hold the fill. */
  function writeAbutment(end, dir) {
    const sIn = end - dir * 1.4, sOut = end + dir * 3.2;
    const s0 = Math.min(sIn, sOut), s1 = Math.max(sIn, sOut);
    const reach = 12.5;
    const floor = Math.min(kit.ground(sIn, -reach), kit.ground(sIn, reach), kit.ground(sIn, 0), kit.ground(sIn - dir * 2, 0)) - 2.5;
    const shoulder = (sign) => Math.max(floor + 1.5, Math.min(-3.4, kit.ground(sIn, sign * reach) + 0.9));
    const outline = [[-reach, floor], [-reach, shoulder(-1)], [-HALF_W - 0.5, STRING_BOTTOM - 0.04], [HALF_W + 0.5, STRING_BOTTOM - 0.04], [reach, shoulder(1)], [reach, floor]];
    const face = (s, normal) => {
      for (let i = 0; i < outline.length - 1; i++) {
        const [d0, y0] = outline[i], [d1, y1] = outline[i + 1];
        if (Math.abs(d1 - d0) < 0.01) continue;
        kit.face(writer, [[s, d0, floor], [s, d1, floor], [s, d1, y1], [s, d0, y0]], normal, { ledge: STRING_BOTTOM, base: floor + 2.5 });
      }
    };
    face(sIn, kit.along(sIn, -dir));
    for (let i = 0; i < outline.length - 1; i++) {
      const [d0, y0] = outline[i], [d1, y1] = outline[i + 1];
      let nd = -(y1 - y0), ny = d1 - d0;
      const l = Math.hypot(nd, ny);
      nd /= l; ny /= l;
      const n = kit.side((s0 + s1) / 2, 1);
      const bank = ny > 0.5 && ny < 0.99;
      kit.face(writer, [[s0, d0, y0], [s1, d0, y0], [s1, d1, y1], [s0, d1, y1]], [n[0] * nd, ny, n[2] * nd],
        bank ? { ledge: 90, base: floor + 2.5, part: 4, ao: 0.95 } : { ledge: STRING_BOTTOM, base: floor + 2.5, part: 0 },
        bank ? [[0, d0], [s1 - s0, d0], [s1 - s0, d1], [0, d1]] : null);
    }
    // coping along the sloping shoulders
    for (const sign of [-1, 1]) {
      const from = [sign * (HALF_W + 0.5), STRING_BOTTOM + 0.02], to = [sign * reach, shoulder(sign) + 0.08];
      const e = sIn - dir * 0.18, back = sIn + dir * 0.55;
      kit.face(writer, [[e, from[0], from[1] + 0.16], [back, from[0], from[1] + 0.16], [back, to[0], to[1] + 0.16], [e, to[0], to[1] + 0.16]], [0, 1, 0], { part: 2, ledge: from[1] });
      kit.face(writer, [[back, from[0], from[1] - 0.14], [back, to[0], to[1] - 0.14], [back, to[0], to[1] + 0.16], [back, from[0], from[1] + 0.16]], kit.along(back, dir), { part: 2, ledge: from[1] + 0.2 });
      kit.face(writer, [[e, from[0], from[1] - 0.14], [e, to[0], to[1] - 0.14], [e, to[0], to[1] + 0.16], [e, from[0], from[1] + 0.16]], kit.along(e, -dir), { part: 2, ledge: from[1] + 0.2 });
    }
  }
}
