// River crossings, five distinct architectural styles:
// - suspension: monumental twin-tower steel suspension bridge spanning a huge 150 m+ grand river!
// - stone:      low stone bridge of segmental arches with pointed cutwaters
// - girder:     riveted plate-girder bridge with hog-backed iron girders on stone piers
// - truss:      overhead riveted steel Pratt lattice-truss bridge with entrance lamps
// - timber:     covered heritage timber barn/trestle bridge with pitched shingle roof & hanging lanterns
import { hashFloat } from '../core/rng.js';
import { KIND } from './materials.js';
import { builtWriter, paint, setHorizon } from './buildkit.js';
import { writeLamp } from './station.js';
import { createBridgeContext, writeArchBay, writeCornice, writeDeck, writePillar, DECK, STRING_BOTTOM } from './bridgekit.js';

export function* buildRiverBridge({ helpers, materials }, seg, emit) {
  const { track, terrain } = helpers;
  const [a, b] = terrain.bridgeSpan(seg);
  const features = terrain.features(seg);
  const sA = track.sOfZ(a) - 0.6, sB = track.sOfZ(b) + 0.6;
  const zRef = Math.round((a + b) / 2);
  const style = seg.bridgeStyle || (hashFloat(seg.index, 77) < 0.55 ? 'stone' : 'girder');
  const stone = style === 'stone';
  const kit = createBridgeContext(helpers, zRef, stone ? 0.55 + hashFloat(seg.seed, 5) * 0.4 : 0.35, sA - 4, sB + 4);
  const rand = (i, k) => hashFloat(i, k, seg.seed & 0xffff);
  const waterAt = (s) => features.level - kit.frame(s).y;
  const w = kit.makeWriter();
  yield;

  /** A pier standing in the stream with pointed noses to part the current, upstream and down. */
  function pier(s, thickness, halfWidth, top, { noses = true } = {}) {
    const bed = Math.min(kit.ground(s, -halfWidth), kit.ground(s, halfWidth), kit.ground(s, 0)) - 1.2;
    const bottom = Math.min(bed, waterAt(s) - 2.2);
    const water = waterAt(s);
    const ring = (y, grow) => ({ s0: s - thickness / 2 - grow, s1: s + thickness / 2 + grow, d0: -halfWidth - grow * 0.4, d1: halfWidth + grow * 0.4, y });
    kit.block(w, ring(top, 0), ring(bottom, 0.28), { ledge: top, base: water - 0.2 }, { bottom: true, top: true });
    kit.block(w, ring(top + 0.08, 0.16), ring(top - 0.24, 0.16), { ledge: top + 0.1, base: water - 0.2, part: 2 });
    if (!noses) return;
    const capY = Math.min(top - 0.35, water + 1.35);
    for (const sign of [-1, 1]) {
      const nose = (y, grow) => [s, sign * (halfWidth + 2.1 + grow), y];
      for (const dir of [-1, 1]) {
        const t = thickness / 2 + 0.06;
        const c = [[s + dir * (t + 0.24), sign * halfWidth, bottom], nose(bottom, 0.35), nose(capY, 0), [s + dir * t, sign * halfWidth, capY]];
        const n0 = kit.along(s, dir), n1 = kit.side(s, sign);
        const n = [n0[0] * 0.8 + n1[0] * 0.6, 0, n0[2] * 0.8 + n1[2] * 0.6];
        kit.face(w, c, n, { ledge: capY, base: water - 0.25 });
        kit.face(w, [[s + dir * t, sign * halfWidth, capY], nose(capY, 0), [s, sign * halfWidth, capY + 0.95], [s + dir * 0.04, sign * halfWidth, capY + 0.95]],
          [n[0] * 0.65, 0.76, n[2] * 0.65], { ledge: capY + 1, base: water - 0.25, part: 2 });
      }
    }
  }

  /** Bank seat with splayed wing walls where the bridge meets the embankment. */
  function abutment(end, dir, halfWidth) {
    const s0 = end - dir * 1.2, s1 = end + dir * 2.6;
    const lo = Math.min(kit.ground(s0, 0), kit.ground(s0, -9), kit.ground(s0, 9), waterAt(end)) - 1.6;
    kit.block(w, { s0: Math.min(s0, s1), s1: Math.max(s0, s1), d0: -halfWidth - 0.15, d1: halfWidth + 0.15, y: STRING_BOTTOM - 0.02 },
      { s0: Math.min(s0, s1), s1: Math.max(s0, s1), d0: -halfWidth - 0.45, d1: halfWidth + 0.45, y: lo }, { ledge: STRING_BOTTOM, base: waterAt(end) - 0.2 }, { bottom: true, top: true });
    for (const sign of [-1, 1]) {
      const reach = 6.5;
      const from = [s1 - dir * 1.4, sign * (halfWidth + 0.1)], to = [s1 - dir * 4.4, sign * (halfWidth + reach)];
      const yFrom = STRING_BOTTOM + 0.05, yTo = Math.max(waterAt(end) + 0.8, kit.ground(to[0], to[1]) + 0.35);
      const t = 0.7;
      const quad = (c, n, opts) => kit.face(w, c, n, opts);
      const n = kit.along(from[0], -dir);
      quad([[from[0], from[1], lo], [to[0], to[1], lo], [to[0], to[1], yTo], [from[0], from[1], yFrom]], n, { ledge: yFrom, base: waterAt(end) - 0.2 });
      quad([[from[0] + dir * t, from[1], lo], [to[0] + dir * t, to[1], lo], [to[0] + dir * t, to[1], yTo], [from[0] + dir * t, from[1], yFrom]], kit.along(from[0], dir), { ledge: yFrom });
      quad([[from[0] - dir * 0.12, from[1], yFrom + 0.2], [to[0] - dir * 0.12, to[1], yTo + 0.2], [to[0] + dir * (t + 0.12), to[1], yTo + 0.2], [from[0] + dir * (t + 0.12), from[1], yFrom + 0.2]], [0, 1, 0], { part: 2, ledge: yFrom + 0.2 });
      quad([[from[0] - dir * 0.12, from[1], yFrom - 0.1], [to[0] - dir * 0.12, to[1], yTo - 0.1], [to[0] - dir * 0.12, to[1], yTo + 0.2], [from[0] - dir * 0.12, from[1], yFrom + 0.2]], n, { part: 2, ledge: yFrom + 0.3 });
      quad([[to[0], to[1], lo], [to[0] + dir * t, to[1], lo], [to[0] + dir * t, to[1], yTo + 0.2], [to[0], to[1], yTo + 0.2]], kit.side(to[0], sign), { ledge: yTo });
    }
  }

  const length = sB - sA;
  if (stone) {
    const HALF = 5.20;
    const spans = Math.max(2, Math.round(length / 15.5));
    const bay = length / spans;
    const PIER = 2.0;
    const halfSpan = (bay - PIER) / 2;
    const crown = -1.68;
    let rise = 0;
    for (let i = 0; i < spans; i++) rise = Math.max(rise, Math.min(halfSpan * 0.55, crown - waterAt(sA + (i + 0.5) * bay) - 0.45));
    rise = Math.max(1.4, rise);
    for (let i = 0; i < spans; i++) {
      writeArchBay(kit, w, {
        sa: sA + i * bay, sb: sA + (i + 1) * bay, halfWidth: HALF, crown, rise, halfSpan, ring: 0.55,
        base: (s) => waterAt(s) - 0.2, segments: 18, voussoir: 0.44, seed: i * 13 + 2, rand,
      });
      yield;
    }
    for (let i = 1; i < spans; i++) {
      pier(sA + i * bay, PIER, HALF, crown - rise);
      // pilaster and parapet refuge over each pier
      for (const sign of [-1, 1]) {
        const s = sA + i * bay;
        const rect = (grow, y) => ({ s0: s - 0.75 - grow, s1: s + 0.75 + grow, d0: sign * (HALF - 0.05), d1: sign * (HALF + 0.3 + grow), y });
        kit.block(w, rect(0, 0.3), rect(0, crown - rise), { ledge: STRING_BOTTOM, base: waterAt(s) - 0.2 }, { bottom: true });
        kit.block(w, rect(0.12, 0.5), rect(0.12, 0.3), { ledge: 0.5, part: 2 });
      }
    }
    writeCornice(kit, w, sA - 2.6, sB + 2.6, HALF, 2.6);
    writeDeck(kit, w, sA - 2.6, sB + 2.6, HALF, 5);
    abutment(sA, -1, HALF);
    abutment(sB, 1, HALF);
    for (const [s, dir] of [[sA, -1], [sB, 1]]) for (const sign of [-1, 1]) writePillar(kit, w, s + dir * 3.1, sign * (HALF - 0.1), 0.95, 0.75);
    yield;
    emit(w.geometry(), materials.masonry, zRef, { cast: true, name: 'stone-river-bridge' });
    return;
  }

  // ---------------------------------------------------------------- monumental grand river suspension bridge
  if (style === 'suspension' || seg.river?.grand) {
    const HALF = 5.45;
    const TOWER_H = 26.8;
    const SEAT = -2.65;
    const sT1 = sA + length * 0.27;
    const sT2 = sA + length * 0.73;

    // Massive river caisson piers under both suspension towers + monumental stone anchor abutments
    pier(sT1, 4.4, HALF + 1.15, SEAT);
    pier(sT2, 4.4, HALF + 1.15, SEAT);
    abutment(sA, -1, HALF + 0.35);
    abutment(sB, 1, HALF + 0.35);
    // Heavy stone cable anchorage pylons at both ends
    for (const [s, dir] of [[sA, -1], [sB, 1]]) {
      for (const sign of [-1, 1]) {
        writePillar(kit, w, s + dir * 2.6, sign * (HALF + 0.15), 2.25, 2.2);
      }
    }
    writeDeck(kit, w, sA - 3.6, sA, HALF - 0.15, 3);
    writeDeck(kit, w, sB, sB + 3.6, HALF - 0.15, 3);
    yield;
    emit(w.geometry(), materials.masonry, zRef, { cast: true, name: 'grand-suspension-piers' });

    const steel = builtWriter();
    const mid = kit.frame((sA + sB) / 2);
    setHorizon(steel, helpers.horizonTan(mid.x, mid.y + 8, mid.z));
    // Heritage Crimson-Oxide (Golden Gate / Forth vibe) or Slate-Teal steel
    const towerHex = hashFloat(seg.seed, 37) < 0.65 ? 0x8e2c22 : 0x25444a;
    const cableHex = 0x32363a;
    const bar = (s0, s1, d0, d1, y0, y1) => steel.hexa(
      [kit.P(s0, d0, y0), kit.P(s1, d0, y0), kit.P(s1, d1, y0), kit.P(s0, d1, y0)],
      [kit.P(s0, d0, y1), kit.P(s1, d0, y1), kit.P(s1, d1, y1), kit.P(s0, d1, y1)],
    );

    // 1. Twin Monumental Art-Deco Stepped Steel Towers (26.8 m tall, > 9.5 m portal clearance!)
    for (const st of [sT1, sT2]) {
      paint(steel, KIND.IRON, towerHex);
      for (const sign of [-1, 1]) {
        const d = sign * (HALF + 0.18);
        // Three stepped tapering tower tiers from pier seat to saddle crown
        bar(st - 1.15, st + 1.15, d - 0.68, d + 0.68, SEAT, 8.8);
        bar(st - 0.92, st + 0.92, d - 0.56, d + 0.56, 8.8, 17.8);
        bar(st - 0.72, st + 0.72, d - 0.46, d + 0.46, 17.8, TOWER_H);
        // Cable saddle housing + tapered Art-Deco crown finial
        paint(steel, KIND.IRON, 0x28292b);
        bar(st - 0.95, st + 0.95, d - 0.54, d + 0.54, TOWER_H, TOWER_H + 0.65);
        paint(steel, KIND.IRON, towerHex);
        bar(st - 0.52, st + 0.52, d - 0.34, d + 0.34, TOWER_H + 0.65, TOWER_H + 1.45);
      }
      // Three monumental overhead portal cross-struts + diagonal steel X-bracing between the upper tiers
      for (const [y0, y1] of [[9.8, 11.4], [17.4, 19.0], [24.6, 26.2]]) {
        bar(st - 0.65, st + 0.65, -HALF, HALF, y0, y1);
      }
      // X-bracing in the two upper tower bays above the roadway portal
      for (const [ya, yb] of [[11.3, 17.5], [18.9, 24.7]]) {
        steel.beam(kit.P(st, -HALF + 0.2, ya), kit.P(st, HALF - 0.2, yb), 0.34, 0.34);
        steel.beam(kit.P(st, HALF - 0.2, ya), kit.P(st, -HALF + 0.2, yb), 0.34, 0.34);
      }
      // Portal corner knee braces (keeps full 9.2 m height clear in center!)
      for (const sign of [-1, 1]) {
        steel.beam(kit.P(st, sign * HALF, 8.2), kit.P(st, sign * (HALF - 1.5), 9.9), 0.28, 0.32);
      }
      yield;
    }

    // 2. True Parabolic Catenary Main Suspension Cables & Vertical Suspender Hangers
    const sStart = sA - 2.4, sEnd = sB + 2.4;
    const sagMid = 3.2; // lowest cable point at center of main span (clears deck & guardrails cleanly)
    const cableY = (s) => {
      if (s <= sT1) {
        const u = Math.max(0, Math.min(1, (s - sStart) / Math.max(1, sT1 - sStart)));
        return 1.8 + (TOWER_H - 1.8) * (u * u * 0.72 + u * 0.28);
      }
      if (s >= sT2) {
        const u = Math.max(0, Math.min(1, (sEnd - s) / Math.max(1, sEnd - sT2)));
        return 1.8 + (TOWER_H - 1.8) * (u * u * 0.72 + u * 0.28);
      }
      const u = ((s - sT1) / Math.max(1, sT2 - sT1)) * 2 - 1; // -1..1 across main span
      return sagMid + (TOWER_H - sagMid) * (u * u);
    };
    const cableSteps = Math.max(24, Math.round((sEnd - sStart) / 4.2));
    const cStep = (sEnd - sStart) / cableSteps;
    for (const sign of [-1, 1]) {
      const d = sign * (HALF + 0.18);
      paint(steel, KIND.IRON, cableHex);
      for (let k = 0; k < cableSteps; k++) {
        const sa = sStart + k * cStep, sb = sStart + (k + 1) * cStep;
        steel.beam(kit.P(sa, d, cableY(sa)), kit.P(sb, d, cableY(sb)), 0.36, 0.36);
      }
      // Vertical steel suspender cables hanging from the main catenary to the deck truss every ~4.6 m
      for (let s = sA + 3.0; s < sB - 2.5; s += 4.6) {
        if (Math.abs(s - sT1) < 2.2 || Math.abs(s - sT2) < 2.2) continue;
        const cy = cableY(s);
        if (cy > 1.8) steel.beam(kit.P(s, d, 0.95), kit.P(s, d, cy), 0.08, 0.08);
      }
      yield;
    }

    // 3. Riveted Under-Deck Stiffening Truss, Open Scenic Guardrails & Deck Plate
    const deckPanels = Math.max(16, Math.round(length / 5.2));
    const pLen = length / deckPanels;
    const BOT = -2.55;
    for (let k = 0; k < deckPanels; k++) {
      const s0 = sA + k * pLen, s1 = sA + (k + 1) * pLen;
      for (const sign of [-1, 1]) {
        const d = sign * (HALF - 0.12);
        paint(steel, KIND.IRON, towerHex);
        bar(s0, s1, d - 0.22, d + 0.22, DECK - 0.32, DECK + 0.10);
        bar(s0, s1, d - 0.22, d + 0.22, BOT, BOT + 0.28);
        // Open scenic double guardrail so the huge river vista shines through!
        bar(s0, s1, d - 0.08, d + 0.08, 1.02, 1.14);
        bar(s0, s1, d - 0.06, d + 0.06, 0.52, 0.60);
        bar(s0 - 0.11, s0 + 0.11, d - 0.14, d + 0.14, BOT + 0.22, 1.12);
        steel.beam(kit.P(s0, d, k % 2 ? BOT + 0.22 : DECK - 0.25), kit.P(s1, d, k % 2 ? DECK - 0.25 : BOT + 0.22), 0.15, 0.16);
      }
      paint(steel, KIND.IRON, 0x26282a);
      bar(s0 - 0.10, s0 + 0.10, -HALF, HALF, -1.65, DECK - 0.08);
      paint(steel, KIND.TIMBER, 0x3e3730);
      bar(s0, s1, -HALF + 0.08, HALF - 0.08, DECK - 0.10, DECK);
      if (k % 8 === 7) yield;
    }

    // 4. Twin Rows of Heritage Cast-Iron Gas Lamps Lining the Entire Grand Bridge Deck!
    for (let s = sA + 6; s <= sB - 6; s += 24) {
      if (Math.abs(s - sT1) < 3.5 || Math.abs(s - sT2) < 3.5) continue;
      for (const sign of [-1, 1]) {
        const [lx, ly, lz] = kit.P(s, sign * (HALF - 0.12), 1.14);
        writeLamp(steel, lx, ly, lz, 2.85);
      }
    }
    emit(steel.geometry(), materials.built, zRef, { cast: true, name: 'grand-suspension-bridge' });
    return;
  }

  // ---------------------------------------------------------------- overhead steel Pratt truss bridge
  if (style === 'truss') {
    const spans = Math.max(1, Math.round(length / 26));
    const bay = length / spans;
    const HALF = 5.30;
    const TOP_H = 5.85;
    const seat = -1.95;
    for (let i = 1; i < spans; i++) pier(sA + i * bay, 2.5, 5.65, seat - 0.12);
    abutment(sA, -1, 5.55);
    abutment(sB, 1, 5.55);
    for (const [s, dir] of [[sA, -1], [sB, 1]]) for (const sign of [-1, 1]) writePillar(kit, w, s + dir * 2.1, sign * 5.70, 1.15, 1.05);
    writeDeck(kit, w, sA - 2.6, sA, 5.20, 3);
    writeDeck(kit, w, sB, sB + 2.6, 5.20, 3);
    yield;
    emit(w.geometry(), materials.masonry, zRef, { cast: true, name: 'truss-piers' });

    const iron = builtWriter();
    const mid = kit.frame((sA + sB) / 2);
    setHorizon(iron, helpers.horizonTan(mid.x, mid.y + 3, mid.z));
    const paintHex = hashFloat(seg.seed, 19) < 0.5 ? 0x264434 : 0x763226;
    const bar = (s0, s1, d0, d1, y0, y1) => iron.hexa(
      [kit.P(s0, d0, y0), kit.P(s1, d0, y0), kit.P(s1, d1, y0), kit.P(s0, d1, y0)],
      [kit.P(s0, d0, y1), kit.P(s1, d0, y1), kit.P(s1, d1, y1), kit.P(s0, d1, y1)],
    );
    for (let i = 0; i < spans; i++) {
      const s0 = sA + i * bay + 0.25, s1 = sA + (i + 1) * bay - 0.25;
      const panels = Math.max(4, Math.round((s1 - s0) / 4.4));
      const pLen = (s1 - s0) / panels;
      for (const sign of [-1, 1]) {
        const d = sign * HALF;
        paint(iron, KIND.IRON, paintHex);
        // Bottom chord along deck & raised top truss chord (inclined end portals at k=0 and k=panels)
        bar(s0, s1, d - 0.24, d + 0.24, -1.25, DECK + 0.14);
        bar(s0 + pLen, s1 - pLen, d - 0.22, d + 0.22, TOP_H - 0.34, TOP_H);
        // Slanted heavy steel portal end-posts rising from abutments to top chord
        iron.beam(kit.P(s0, d, DECK + 0.05), kit.P(s0 + pLen, d, TOP_H - 0.16), 0.36, 0.38);
        iron.beam(kit.P(s1, d, DECK + 0.05), kit.P(s1 - pLen, d, TOP_H - 0.16), 0.36, 0.38);
        // Mid guard rail along side
        bar(s0, s1, d - 0.10, d + 0.10, 0.92, 1.08);
        // Verticals & Pratt diagonal X-bracing
        for (let k = 1; k < panels; k++) {
          const sk = s0 + k * pLen;
          bar(sk - 0.13, sk + 0.13, d - 0.18, d + 0.18, DECK, TOP_H - 0.18);
          if (k < panels - 1) {
            const sn = s0 + (k + 1) * pLen;
            iron.beam(kit.P(sk, d, DECK + 0.12), kit.P(sn, d, TOP_H - 0.22), 0.15, 0.16);
            iron.beam(kit.P(sk, d, TOP_H - 0.22), kit.P(sn, d, DECK + 0.12), 0.12, 0.13);
          }
        }
      }
      // Overhead portal beams & top wind-bracing X-struts (clear height 5.5 m!)
      paint(iron, KIND.IRON, paintHex);
      for (let k = 1; k < panels; k++) {
        const sk = s0 + k * pLen;
        bar(sk - 0.14, sk + 0.14, -HALF, HALF, TOP_H - 0.30, TOP_H);
        // Corner knee braces at portal entrances
        if (k === 1 || k === panels - 1) {
          for (const sign of [-1, 1]) {
            iron.beam(kit.P(sk, sign * HALF, TOP_H - 1.25), kit.P(sk, sign * (HALF - 1.15), TOP_H - 0.15), 0.14, 0.16);
          }
        }
        if (k < panels - 1) {
          const sn = s0 + (k + 1) * pLen;
          iron.beam(kit.P(sk, -HALF + 0.1, TOP_H - 0.14), kit.P(sn, HALF - 0.1, TOP_H - 0.14), 0.10, 0.12);
          iron.beam(kit.P(sk, HALF - 0.1, TOP_H - 0.14), kit.P(sn, -HALF + 0.1, TOP_H - 0.14), 0.10, 0.12);
        }
      }
      // Under-deck cross girders & deck surface
      paint(iron, KIND.IRON, 0x262826);
      for (let s = s0 + 0.4; s < s1; s += 2.6) bar(s - 0.09, s + 0.09, -HALF, HALF, -1.45, DECK - 0.06);
      paint(iron, KIND.TIMBER, 0x42382c);
      bar(s0 - 0.25, s1 + 0.25, -HALF + 0.08, HALF - 0.08, DECK - 0.08, DECK);
      yield;
    }
    // Heritage entrance gas lamps flanking both portals
    for (const s of [sA - 1.6, sB + 1.6]) {
      for (const sign of [-1, 1]) {
        const [lx, ly, lz] = kit.P(s, sign * 5.65, 1.05);
        writeLamp(iron, lx, ly, lz, 2.7);
      }
    }
    emit(iron.geometry(), materials.built, zRef, { cast: true, name: 'steel-truss-bridge' });
    return;
  }

  // ---------------------------------------------------------------- covered timber barn / trestle bridge
  if (style === 'timber') {
    const spans = Math.max(2, Math.round(length / 17));
    const bay = length / spans;
    const HALF = 5.25;
    const EAVES = 4.95;
    const RIDGE = 6.95;
    const seat = -1.85;
    for (let i = 1; i < spans; i++) pier(sA + i * bay, 2.2, 5.55, seat - 0.1);
    abutment(sA, -1, 5.45);
    abutment(sB, 1, 5.45);
    writeDeck(kit, w, sA - 2.6, sA, 5.20, 3);
    writeDeck(kit, w, sB, sB + 2.6, 5.20, 3);
    yield;
    emit(w.geometry(), materials.masonry, zRef, { cast: true, name: 'timber-bridge-piers' });

    const wood = builtWriter();
    const mid = kit.frame((sA + sB) / 2);
    setHorizon(wood, helpers.horizonTan(mid.x, mid.y + 3, mid.z));
    const bar = (s0, s1, d0, d1, y0, y1) => wood.hexa(
      [kit.P(s0, d0, y0), kit.P(s1, d0, y0), kit.P(s1, d1, y0), kit.P(s0, d1, y0)],
      [kit.P(s0, d0, y1), kit.P(s1, d0, y1), kit.P(s1, d1, y1), kit.P(s0, d1, y1)],
    );
    const WALL_COL = hashFloat(seg.seed, 29) < 0.5 ? 0x6f3224 : 0x5f4630; // classic heritage barn-red or oiled cedar
    const ROOF_COL = 0x454a52;
    const step = 3.2;
    const count = Math.max(4, Math.round(length / step));
    const ds = length / count;

    for (let k = 0; k < count; k++) {
      const s0 = sA + k * ds, s1 = sA + (k + 1) * ds;
      // Heavy oiled-oak under-deck stringers & plank deck
      paint(wood, KIND.TIMBER, 0x3f3021);
      bar(s0, s1, -HALF + 0.08, HALF - 0.08, DECK - 0.14, DECK);
      bar(s0, s1, -HALF + 0.1, -HALF + 0.55, -1.45, DECK - 0.14);
      bar(s0, s1, HALF - 0.55, HALF - 0.1, -1.45, DECK - 0.14);
      bar(s0 - 0.05, s0 + 0.25, -HALF, HALF, -1.45, DECK - 0.12);

      // Lower wainscot side wall (0..1.35 m), open panoramic scenic timber-lattice window (1.35..3.75 m), upper frieze (3.75..EAVES)
      for (const sign of [-1, 1]) {
        const d = sign * HALF;
        paint(wood, KIND.TIMBER, WALL_COL);
        bar(s0, s1, d - 0.14, d + 0.14, DECK - 0.10, 1.38);
        bar(s0, s1, d - 0.14, d + 0.14, 3.85, EAVES);
        // Heavy vertical oak posts & diagonal Howe timber truss bracing through the window bays
        paint(wood, KIND.TIMBER, 0x443222);
        bar(s0 - 0.13, s0 + 0.13, d - 0.18, d + 0.18, DECK - 0.10, EAVES);
        wood.beam(kit.P(s0, d, 1.38), kit.P(s1, d, 3.85), 0.13, 0.14);
        wood.beam(kit.P(s0, d, 3.85), kit.P(s1, d, 1.38), 0.11, 0.12);
      }
      // Overhead tie-beam & king-post roof truss
      paint(wood, KIND.TIMBER, 0x4a3726);
      bar(s0 - 0.12, s0 + 0.12, -HALF, HALF, EAVES - 0.24, EAVES);
      wood.beam(kit.P(s0, 0, EAVES - 0.10), kit.P(s0, 0, RIDGE - 0.12), 0.16, 0.16);
      for (const sign of [-1, 1]) {
        wood.beam(kit.P(s0, sign * HALF, EAVES - 0.95), kit.P(s0, sign * (HALF - 0.95), EAVES - 0.12), 0.13, 0.14);
      }

      // Pitched shingle gable roof slopes (with generous overhang beyond walls)
      paint(wood, KIND.SLATE, ROOF_COL);
      for (const sign of [-1, 1]) {
        const eaveD = sign * (HALF + 0.72);
        const eaveY = EAVES - 0.26;
        const n = [sign * 0.34, 0.94, 0];
        const a0 = kit.P(s0, 0, RIDGE), a1 = kit.P(s1, 0, RIDGE);
        const b1 = kit.P(s1, eaveD, eaveY), b0 = kit.P(s0, eaveD, eaveY);
        if (sign > 0) wood.quad(a0, a1, b1, b0, n);
        else wood.quad(b0, b1, a1, a0, n);
        // Underside roof sheathing so interior looks crisp driving through!
        const a0i = kit.P(s0, 0, RIDGE - 0.16), a1i = kit.P(s1, 0, RIDGE - 0.16);
        const b1i = kit.P(s1, eaveD, eaveY - 0.16), b0i = kit.P(s0, eaveD, eaveY - 0.16);
        if (sign > 0) wood.quad(b0i, b1i, a1i, a0i, [-n[0], -n[1], 0]);
        else wood.quad(a0i, a1i, b1i, b0i, [-n[0], -n[1], 0]);
      }

      // Hanging glowing carriage lantern inside every 3rd bay!
      if (k % 3 === 1) {
        const sm = (s0 + s1) * 0.5;
        paint(wood, KIND.IRON, 0x1e2020);
        wood.beam(kit.P(sm, 0, EAVES - 0.15), kit.P(sm, 0, EAVES - 0.65), 0.03, 0.03);
        paint(wood, KIND.LAMP, 0xe8d098);
        const [lx, ly, lz] = kit.P(sm, 0, EAVES - 0.92);
        wood.cube(lx, ly, lz, 0.24, 0.34, 0.24);
      }
      if (k % 5 === 4) yield;
    }
    // End gable pediments & heavy timber portal trim at sA and sB (leaving full 5.0 m clear portal opening!)
    for (const [endS, dir] of [[sA, -1], [sB, 1]]) {
      paint(wood, KIND.TIMBER, WALL_COL);
      const pL = kit.P(endS, -HALF - 0.35, EAVES - 0.1);
      const pR = kit.P(endS, HALF + 0.35, EAVES - 0.1);
      const pT = kit.P(endS, 0, RIDGE);
      const n = kit.along(endS, dir);
      wood.poly(dir > 0 ? [pL, pR, pT] : [pR, pL, pT], n);
      paint(wood, KIND.WHITE, 0xe2dac4);
      wood.beam(pL, pT, 0.16, 0.22);
      wood.beam(pR, pT, 0.16, 0.22);
      wood.beam(kit.P(endS, -HALF, EAVES - 0.12), kit.P(endS, HALF, EAVES - 0.12), 0.18, 0.24);
    }
    emit(wood.geometry(), materials.built, zRef, { cast: true, name: 'covered-timber-bridge' });
    return;
  }

  // ---------------------------------------------------------------- riveted plate girders
  const spans = Math.max(2, Math.round(length / 19));
  const bay = length / spans;
  const HALF = 5.25;
  const seat = -2.35;
  for (let i = 1; i < spans; i++) pier(sA + i * bay, 2.4, 5.55, seat - 0.12);
  abutment(sA, -1, 5.40);
  abutment(sB, 1, 5.40);
  for (const [s, dir] of [[sA, -1], [sB, 1]]) for (const sign of [-1, 1]) writePillar(kit, w, s + dir * 1.9, sign * 5.65, 1.05, 1.05);
  writeDeck(kit, w, sA - 2.4, sA, 5.20, 3);
  writeDeck(kit, w, sB, sB + 2.4, 5.20, 3);
  yield;
  emit(w.geometry(), materials.masonry, zRef, { cast: true, name: 'girder-piers' });

  const iron = builtWriter();
  const mid = kit.frame((sA + sB) / 2);
  setHorizon(iron, helpers.horizonTan(mid.x, mid.y, mid.z));
  const paintHex = hashFloat(seg.seed, 9) < 0.5 ? 0x6e3a2c : 0x3f4d4a;
  /** hexahedron from two cross sections [(d, y) x4] at stations s0 and s1 */
  const bar = (s0, s1, d0, d1, y0, y1, y0b = y0, y1b = y1) => iron.hexa(
    [kit.P(s0, d0, y0), kit.P(s1, d0, y0b), kit.P(s1, d1, y0b), kit.P(s0, d1, y0)],
    [kit.P(s0, d0, y1), kit.P(s1, d0, y1b), kit.P(s1, d1, y1b), kit.P(s0, d1, y1)],
  );
  const BOTTOM = -2.28;
  for (let i = 0; i < spans; i++) {
    const s0 = sA + i * bay + 0.18, s1 = sA + (i + 1) * bay - 0.18;
    const top = (t) => 0.36 + 0.62 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.15 - 0.075)));
    const N = 16;
    for (const sign of [-1, 1]) {
      const d = sign * HALF;
      for (let k = 0; k < N; k++) {
        const t0 = k / N, t1 = (k + 1) / N;
        const p = s0 + (s1 - s0) * t0, q = s0 + (s1 - s0) * t1;
        paint(iron, KIND.IRON, paintHex);
        bar(p, q, d - 0.035, d + 0.035, BOTTOM, top(t0), BOTTOM, top(t1));                                  // web
        bar(p, q, d - 0.24, d + 0.24, top(t0) - 0.03, top(t0) + 0.07, top(t1) - 0.03, top(t1) + 0.07);      // top flange
        bar(p, q, d - 0.24, d + 0.24, BOTTOM - 0.1, BOTTOM + 0.02);                                         // bottom flange
        // rivet rows along both flanges, outer face
        paint(iron, KIND.RUST, 0x5a3426);
        for (let r = 0; r < 7; r++) {
          const u = (r + 0.5) / 7, s = p + (q - p) * u;
          const y = top(t0 + (t1 - t0) * u);
          for (const yy of [y - 0.13, BOTTOM + 0.13]) {
            iron.cube(...kit.P(s, d + sign * 0.048, yy), 0.05, 0.05, 0.05, { side0: true });
          }
        }
      }
      for (let k = 0; k <= N; k++) {
        const t = k / N, s = s0 + (s1 - s0) * t;
        paint(iron, KIND.IRON, paintHex);
        bar(s - 0.045, s + 0.045, d + sign * 0.03, d + sign * 0.21, BOTTOM, top(t) - 0.02);                // stiffener
        bar(s - 0.045, s + 0.045, d - sign * 0.2, d - sign * 0.03, BOTTOM, top(t) - 0.02);
        paint(iron, KIND.RUST, 0x5a3426);
        for (let y = BOTTOM + 0.35; y < top(t) - 0.25; y += 0.21) iron.cube(...kit.P(s, d + sign * 0.222, y), 0.04, 0.045, 0.045);
      }
      paint(iron, KIND.IRON, 0x23231f);
      for (const s of [s0 + 0.25, s1 - 0.25]) bar(s - 0.3, s + 0.3, d - 0.3, d + 0.3, seat - 0.02, BOTTOM - 0.1);   // bearings
      yield;
    }
    // cross girders, rail bearers and the diagonal bracing seen from below
    for (let s = s0 + 0.4; s < s1; s += 2.4) {
      paint(iron, KIND.IRON, 0x2d2c28);
      bar(s - 0.09, s + 0.09, -HALF, HALF, -1.75, DECK - 0.06);
      const e = Math.min(s1 - 0.4, s + 2.4);
      iron.beam(kit.P(s, -HALF + 0.1, -2.1), kit.P(e, HALF - 0.1, -2.1), 0.1, 0.05);
      iron.beam(kit.P(s, HALF - 0.1, -2.1), kit.P(e, -HALF + 0.1, -2.1), 0.1, 0.05);
    }
    for (const d of [-2.05, 0, 2.05]) { paint(iron, KIND.IRON, 0x2d2c28); bar(s0, s1, d - 0.08, d + 0.08, -1.5, DECK - 0.06); }
    paint(iron, KIND.TIMBER, 0x40362a);
    bar(s0 - 0.18, s1 + 0.18, -HALF + 0.05, HALF - 0.05, DECK - 0.07, DECK);
    yield;
  }
  emit(iron.geometry(), materials.built, zRef, { cast: true, name: 'plate-girders' });
}
