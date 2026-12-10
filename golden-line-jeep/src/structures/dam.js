// Monumental Hydroelectric Canyon Dam (Hoover / Glen Canyon Art-Deco style):
// - Sweeping battered concrete gravity-arch dam wall anchored deep into red-rock canyon cliffs
// - Straight crest highway deck with Art-Deco parapets, viewing balconies, gateway pylons & crest lamps
// - Twin octagonal Art-Deco intake towers rising out of the high upstream reservoir with walkway bridges
// - Three downstream spillway bays with steel radial Tainter gates, hoist gantries & whitewater cascades
// - Canyon-floor hydroelectric powerhouse turbine hall, steel penstock pipes & switchyard gantries
import { KIND } from './materials.js';
import { builtWriter, paint, setHorizon } from './buildkit.js';
import { writeLamp } from './station.js';
import { createBridgeContext, writeCornice, writeDeck, DECK } from './bridgekit.js';

export function* buildDam({ helpers, materials }, seg, emit) {
  const { track, terrain } = helpers;
  const [zA, zB] = terrain.bridgeSpan(seg);
  const f = terrain.features(seg);
  const sA = track.sOfZ(zA) - 1.5;
  const sB = track.sOfZ(zB) + 1.5;
  const sMid = (sA + sB) * 0.5;
  const length = Math.max(80, sB - sA);
  const zRef = Math.round((zA + zB) / 2);
  const rs = f.resSide; // +1 or -1: upstream reservoir side; -rs: downstream 42 m drop!

  const HALF = 5.45;
  const kit = createBridgeContext(helpers, zRef, 0.32, sA - 28, sB + 28);
  const deckY = kit.frame(sMid).y;
  const resRel = f.level - deckY;           // ~ -3.6 m
  const tailRel = f.tailLevel - deckY;      // ~ -40..46 m
  const floorRel = f.floorY - deckY;        // ~ -40..46 m
  const baseY = floorRel - 6.0;             // deep foundation anchor below canyon bed

  // 1. Roadway deck & subtle cornice in shared masonry material for crisp road integration
  const wm = kit.makeWriter();
  writeDeck(kit, wm, sA - 6, sB + 6, HALF - 0.05, 5);
  writeCornice(kit, wm, sA - 6, sB + 6, HALF, 3.0);
  yield;
  emit(wm.geometry(), materials.masonry, zRef, { cast: true, name: 'dam-deck' });

  // 2. Main concrete dam, Art-Deco towers, spillways, powerhouse & night lamps in built material
  const b = builtWriter();
  const midFrame = kit.frame(sMid);
  setHorizon(b, helpers.horizonTan(midFrame.x, midFrame.y + 4, midFrame.z));

  const CONC_LIGHT = 0xd2c9b8;
  const CONC_MAIN = 0xc2b8a6;
  const CONC_WET = 0x8f887a;
  const CONC_TRIM = 0xe0d8c8;
  const STEEL_DARK = 0x2d3339;
  const STEEL_GATE = 0x3b444c;
  const COPPER_CAP = 0x4b6e64;
  const FOAM_TOP = 0xdcebf0;
  const FOAM_DEEP = 0x9ec5d1;

  /** Helper: axis-aligned box in (s, sd, y) where sd = d * rs (>0 upstream reservoir, <0 downstream). */
  function boxS(s0, s1, sd0, sd1, y0, y1) {
    const sa = Math.min(s0, s1), sb = Math.max(s0, s1);
    const sLo = Math.min(sd0, sd1), sHi = Math.max(sd0, sd1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const d0 = rs > 0 ? sLo : -sHi;
    const d1 = rs > 0 ? sHi : -sLo;
    b.hexa(
      [kit.P(sa, d0, ya), kit.P(sb, d0, ya), kit.P(sb, d1, ya), kit.P(sa, d1, ya)],
      [kit.P(sa, d0, yb), kit.P(sb, d0, yb), kit.P(sb, d1, yb), kit.P(sa, d1, yb)],
    );
  }

  /** Helper: battered prism slice between s0..s1 with top/bottom upstream & downstream sd offsets. */
  function wallSlice(s0, s1, upTop, upBot, dnTop, dnBot, yTop, yBot) {
    const pt = (s, sd, y) => kit.P(s, rs * sd, y);
    if (rs > 0) {
      b.hexa(
        [pt(s0, dnBot, yBot), pt(s1, dnBot, yBot), pt(s1, upBot, yBot), pt(s0, upBot, yBot)],
        [pt(s0, dnTop, yTop), pt(s1, dnTop, yTop), pt(s1, upTop, yTop), pt(s0, upTop, yTop)],
      );
    } else {
      b.hexa(
        [pt(s0, upBot, yBot), pt(s1, upBot, yBot), pt(s1, dnBot, yBot), pt(s0, dnBot, yBot)],
        [pt(s0, upTop, yTop), pt(s1, upTop, yTop), pt(s1, dnTop, yTop), pt(s0, dnTop, yTop)],
      );
    }
  }

  // ---- A. Monumental Battered Concrete Arch-Gravity Dam Wall (buried 24 m into BOTH canyon cliffs!) ----
  const sWall0 = sA - 24;
  const sWall1 = sB + 24;
  const segs = Math.max(18, Math.round((sWall1 - sWall0) / 10));
  const tiers = [
    [DECK - 0.15, -6.5, CONC_LIGHT],
    [-6.5, -16.0, CONC_MAIN],
    [-16.0, -28.0, CONC_MAIN],
    [-28.0, baseY, CONC_WET],
  ];
  // Gentle arch curve below the straight roadway crest: bows subtly toward reservoir at center!
  const archBow = (s, depthFrac) => {
    const u = Math.max(-1, Math.min(1, (s - sMid) / (length * 0.55)));
    return (1 - u * u) * 3.8 * depthFrac;
  };
  const upAt = (s, y) => {
    const frac = Math.max(0, Math.min(1, (DECK - y) / Math.max(1, DECK - floorRel)));
    return 5.45 + 3.2 * frac + archBow(s, frac * 0.45);
  };
  const dnAt = (s, y) => {
    const frac = Math.max(0, Math.min(1, (DECK - y) / Math.max(1, DECK - floorRel)));
    // Sweeping Hoover Dam batter: 5.5 m at crest -> ~21 m thick at canyon floor!
    return -(5.55 + 15.8 * Math.pow(frac, 1.18)) + archBow(s, frac);
  };

  for (let i = 0; i < segs; i++) {
    const sa = sWall0 + ((sWall1 - sWall0) * i) / segs;
    const sb = sWall0 + ((sWall1 - sWall0) * (i + 1)) / segs;
    const sm = (sa + sb) * 0.5;
    for (let t = 0; t < tiers.length; t++) {
      const [yTop, yBot, col] = tiers[t];
      paint(b, KIND.COPING, col);
      wallSlice(sa, sb, upAt(sm, yTop), upAt(sm, yBot), dnAt(sm, yTop), dnAt(sm, yBot), yTop, yBot);
    }
    // Art-Deco vertical concrete buttress rib on downstream face every 2nd bay
    if (i % 2 === 1 && sm > sA + 8 && sm < sB - 8) {
      paint(b, KIND.COPING, CONC_TRIM);
      const ribS0 = sm - 1.15, ribS1 = sm + 1.15;
      wallSlice(ribS0, ribS1, dnAt(sm, DECK - 0.5) + 1.2, dnAt(sm, floorRel) + 1.2, dnAt(sm, DECK - 0.5) - 0.95, dnAt(sm, floorRel) - 1.35, DECK - 0.4, floorRel - 2.0);
    }
    if (i % 6 === 5) yield;
  }

  // ---- B. Art-Deco Roadway Parapets, Overlook Balconies, Gateway Pylons & Crest Lamps ----
  const pSegs = Math.max(16, Math.round((sB - sA + 14) / 8));
  const pS0 = sA - 7, pS1 = sB + 7;
  for (let i = 0; i < pSegs; i++) {
    const sa = pS0 + ((pS1 - pS0) * i) / pSegs;
    const sb = pS0 + ((pS1 - pS0) * (i + 1)) / pSegs;
    for (const sideSign of [-1, 1]) {
      const sdIn = sideSign * 5.05;
      const sdOut = sideSign * 5.65;
      const sdA = Math.min(sdIn, sdOut), sdB = Math.max(sdIn, sdOut);
      paint(b, KIND.COPING, CONC_LIGHT);
      boxS(sa, sb, sdA, sdB, DECK - 0.1, 1.12);
      paint(b, KIND.COPING, CONC_TRIM);
      boxS(sa, sb, sdA - 0.08, sdB + 0.08, 1.12, 1.28);
      // Raised Art-Deco pilaster post at panel joints
      paint(b, KIND.COPING, CONC_TRIM);
      boxS(sa - 0.42, sa + 0.42, sdA - 0.14, sdB + 0.14, DECK - 0.25, 1.48);
    }
  }

  // 4 cantilevered Art-Deco overlook balconies projecting slightly over the reservoir & downstream drop
  for (const frac of [0.32, 0.68]) {
    const so = sA + length * frac;
    for (const sideSign of [-1, 1]) {
      const sdNear = sideSign * 5.45;
      const sdFar = sideSign * 7.65;
      const sdLo = Math.min(sdNear, sdFar), sdHi = Math.max(sdNear, sdFar);
      paint(b, KIND.COPING, CONC_MAIN);
      boxS(so - 3.6, so + 3.6, sdLo, sdHi, -2.4, DECK + 0.06);
      paint(b, KIND.COPING, CONC_TRIM);
      // Balcony parapet rim
      boxS(so - 3.7, so + 3.7, sdFar - sideSign * 0.45, sdFar, DECK, 1.26);
      boxS(so - 3.7, so - 3.25, sdLo, sdHi, DECK, 1.26);
      boxS(so + 3.25, so + 3.7, sdLo, sdHi, DECK, 1.26);
    }
  }

  // Four monumental tapered Art-Deco gateway pylons flanking both ends of the dam crest (chamfered shafts + caged lantern cupolas!)
  for (const [sEnd, dir] of [[sA - 3.5, -1], [sB + 3.5, 1]]) {
    for (const sideSign of [-1, 1]) {
      const sdC = sideSign * 6.55;
      const [px, py, pz] = kit.P(sEnd, rs * sdC, 0);
      const fP = kit.frame(sEnd);
      const yawP = Math.atan2(-fP.sz, fP.sx);
      b.at(px, py, pz, yawP);
      // Tapered concrete pylon base & fluted Art-Deco shaft (zero stacked squares!)
      paint(b, KIND.COPING, CONC_MAIN);
      b.frustum(0, -8.0, 0, 3.2, 4.4, 2.7, 3.6, 12.2);
      paint(b, KIND.COPING, CONC_LIGHT);
      b.frustum(0, 4.2, 0, 2.5, 3.3, 1.9, 2.5, 2.4);
      // Molded cornice collar + octagonal caged iron-and-glass Art-Deco lantern cupola!
      paint(b, KIND.COPING, CONC_TRIM);
      b.cylinder(0, 6.55, 0, 1.45, 1.15, 0.45, 8, { smooth: false });
      paint(b, KIND.GLASS, 0x2a3d4a);
      b.cylinder(0, 7.0, 0, 0.72, 0.72, 1.35, 8, { smooth: false });
      paint(b, KIND.IRON, STEEL_DARK);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        b.beam([Math.cos(a) * 0.76, 7.0, Math.sin(a) * 0.76], [Math.cos(a) * 0.76, 8.4, Math.sin(a) * 0.76], 0.065);
      }
      b.cylinder(0, 8.35, 0, 0.98, 0.08, 0.82, 8, { smooth: false });
      b.beam([0, 9.1, 0], [0, 9.85, 0], 0.06);
      b.pop();
      // Wing retaining wall locking pylon into the red-rock canyon cliff
      paint(b, KIND.COPING, CONC_MAIN);
      boxS(sEnd, sEnd + dir * 10.5, sdC - 1.0, sdC + 1.0, -8.0, 2.2);
    }
  }

  // Warm crest lamp posts lining BOTH sides of the dam highway
  for (let s = sA + 10; s <= sB - 10; s += 20) {
    for (const sign of [-1, 1]) {
      const [lx, ly, lz] = kit.P(s, sign * 5.38, 1.28);
      writeLamp(b, lx, ly, lz, 2.95);
    }
  }
  yield;

  // ---- C. Twin Hoover-Dam Fluted Cylindrical Tapered Art-Deco Intake Towers Standing in the Reservoir! ----
  for (const frac of [0.27, 0.73]) {
    const st = sA + length * frac;
    const sdCenter = 16.5;
    const towerBase = Math.min(resRel - 18.0, floorRel);
    const [tx, ty, tz] = kit.P(st, rs * sdCenter, 0);
    const fT = kit.frame(st);
    const tYaw = Math.atan2(-fT.sz, fT.sx);
    b.at(tx, ty, tz, tYaw);

    // 1. Heavy submerged 12-sided concrete caisson pedestal rising out of the reservoir water
    paint(b, KIND.COPING, CONC_WET);
    b.cylinder(0, towerBase, 0, 4.9, 4.35, (resRel + 1.0) - towerBase, 12, { smooth: false });
    paint(b, KIND.COPING, CONC_TRIM);
    b.cylinder(0, resRel + 0.95, 0, 4.45, 3.85, 0.65, 12, { smooth: false });

    // 2. Tapered 12-sided dark steel intake core + 12 radial tapered Hoover-Dam concrete buttress fins!
    const shaftBot = resRel + 1.4;
    const shaftTop = 9.4;
    paint(b, KIND.IRON, STEEL_GATE);
    b.cylinder(0, shaftBot, 0, 3.32, 2.82, shaftTop - shaftBot, 12, { smooth: false });
    // Horizontal steel trash-rack grille bands ringing the recessed intake slots
    paint(b, KIND.IRON, STEEL_DARK);
    for (let ry = shaftBot + 0.8; ry < shaftTop - 0.5; ry += 1.35) {
      const fracY = (ry - shaftBot) / (shaftTop - shaftBot);
      const rBand = 3.36 + (2.86 - 3.36) * fracY;
      b.cylinder(0, ry, 0, rBand, rBand, 0.14, 12, { smooth: false });
    }
    // 12 radial tapering Art-Deco concrete vertical ribs (authentic Hoover Dam fluted star-tower silhouette!)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = -sa, pz = ca;
      const wBot = 0.34, wTop = 0.25;
      const rInB = 3.05, rOutB = 4.02;
      const rInT = 2.62, rOutT = 3.38;
      paint(b, KIND.COPING, k % 2 === 0 ? CONC_LIGHT : CONC_TRIM);
      b.hexa(
        [
          [ca * rInB - px * wBot, shaftBot, sa * rInB - pz * wBot],
          [ca * rOutB - px * wBot, shaftBot, sa * rOutB - pz * wBot],
          [ca * rOutB + px * wBot, shaftBot, sa * rOutB + pz * wBot],
          [ca * rInB + px * wBot, shaftBot, sa * rInB + pz * wBot],
        ],
        [
          [ca * rInT - px * wTop, shaftTop + 0.55, sa * rInT - pz * wTop],
          [ca * rOutT - px * wTop, shaftTop + 0.55, sa * rOutT - pz * wTop],
          [ca * rOutT + px * wTop, shaftTop + 0.55, sa * rOutT + pz * wTop],
          [ca * rInT + px * wTop, shaftTop + 0.55, sa * rInT + pz * wTop],
        ],
      );
    }
    // Molded horizontal concrete compression rings tying the 12 fins together
    paint(b, KIND.COPING, CONC_TRIM);
    for (const ry of [1.6, 5.2, 8.9]) {
      const fracY = Math.max(0, Math.min(1, (ry - shaftBot) / (shaftTop - shaftBot)));
      const rRing = 3.92 + (3.34 - 3.92) * fracY;
      b.cylinder(0, ry, 0, rRing, rRing, 0.32, 12, { smooth: false });
    }

    // 3. Cantilevered circular Art-Deco observation deck with beveled stone corbel & black wrought-iron railing!
    paint(b, KIND.COPING, CONC_MAIN);
    b.cylinder(0, 9.35, 0, 3.25, 4.18, 0.85, 12, { smooth: false });
    paint(b, KIND.COPING, CONC_TRIM);
    b.cylinder(0, 10.2, 0, 4.24, 4.24, 0.32, 12, { smooth: false });
    paint(b, KIND.IRON, STEEL_DARK);
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * Math.PI * 2;
      const a1 = ((k + 1) / 12) * Math.PI * 2;
      const x0 = Math.cos(a0) * 4.06, z0 = Math.sin(a0) * 4.06;
      const x1 = Math.cos(a1) * 4.06, z1 = Math.sin(a1) * 4.06;
      b.beam([x0, 10.48, z0], [x0, 11.48, z0], 0.075);
      b.beam([x0, 11.44, z0], [x1, 11.44, z1], 0.08);
      b.beam([x0, 10.96, z0], [x1, 10.96, z1], 0.055);
    }

    // 4. Circular mullioned glass observatory cupola + smooth tapered verdigris-copper bell dome & bronze spire!
    paint(b, KIND.COPING, CONC_LIGHT);
    b.cylinder(0, 10.5, 0, 2.75, 2.65, 1.05, 12, { smooth: false });
    paint(b, KIND.GLASS, 0x243440);
    b.cylinder(0, 11.55, 0, 2.48, 2.48, 2.35, 12, { smooth: false });
    paint(b, KIND.IRON, STEEL_DARK);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      b.beam([Math.cos(a) * 2.54, 11.5, Math.sin(a) * 2.54], [Math.cos(a) * 2.54, 13.95, Math.sin(a) * 2.54], 0.085);
    }
    b.cylinder(0, 12.75, 0, 2.56, 2.56, 0.1, 12, { smooth: false });
    // Sculpted multi-tier curved verdigris copper dome + bronze finial spire (zero green cubes!)
    paint(b, KIND.COPING, CONC_TRIM);
    b.cylinder(0, 13.9, 0, 2.78, 2.58, 0.42, 12, { smooth: false });
    paint(b, KIND.IRON, COPPER_CAP);
    b.cylinder(0, 14.32, 0, 2.52, 2.02, 0.95, 12, { smooth: false });
    b.cylinder(0, 15.27, 0, 2.02, 1.08, 1.15, 12, { smooth: false });
    b.cylinder(0, 16.42, 0, 1.08, 0.16, 1.15, 12, { smooth: false });
    paint(b, KIND.RUST, 0xc89a38);
    b.cylinder(0, 17.55, 0, 0.24, 0.24, 0.36, 8);
    b.beam([0, 17.85, 0], [0, 19.6, 0], 0.075);
    b.pop();

    // Concrete pedestrian walkway bridge with open wrought-iron railings connecting the dam crest to the intake tower!
    paint(b, KIND.COPING, CONC_LIGHT);
    boxS(st - 1.75, st + 1.75, 5.4, sdCenter - 3.3, -1.25, DECK + 0.18);
    paint(b, KIND.IRON, STEEL_DARK);
    for (const sSide of [st - 1.62, st + 1.62]) {
      b.beam(kit.P(sSide, rs * 5.5, 1.15), kit.P(sSide, rs * (sdCenter - 3.4), 1.15), 0.08);
      b.beam(kit.P(sSide, rs * 5.5, 0.65), kit.P(sSide, rs * (sdCenter - 3.4), 0.65), 0.06);
      for (let sdP = 6.2; sdP <= sdCenter - 3.6; sdP += 1.6) {
        b.beam(kit.P(sSide, rs * sdP, DECK + 0.15), kit.P(sSide, rs * sdP, 1.18), 0.07);
      }
    }
  }
  yield;

  // ---- D. Three Central Spillway Bays, Radial Tainter Gates & Cascading Whitewater Chutes ----
  const baySpacing = Math.min(20, length * 0.15);
  const bayW = Math.min(12.5, baySpacing * 0.68);
  for (const offset of [-baySpacing, 0, baySpacing]) {
    const sb = sMid + offset;
    const s0 = sb - bayW * 0.5, s1 = sb + bayW * 0.5;
    const gateTopY = -1.9, gateBotY = -6.2;
    const dnGate = dnAt(sb, gateTopY);

    // Concrete spillway training walls framing each cascade chute down the entire downstream dam face!
    for (const side of [-1, 1]) {
      const ws = sb + side * (bayW * 0.5 + 0.85);
      paint(b, KIND.COPING, CONC_TRIM);
      wallSlice(ws - 0.85, ws + 0.85, dnAt(sb, -1.5) + 1.4, dnAt(sb, floorRel) + 1.4, dnAt(sb, -1.5) - 1.6, dnAt(sb, floorRel) - 2.2, -1.4, floorRel - 1.0);
    }

    // Steel radial Tainter floodgate & overhead steel hoist beam
    paint(b, KIND.IRON, STEEL_GATE);
    boxS(s0, s1, dnGate - 1.45, dnGate + 0.35, gateBotY, gateTopY);
    paint(b, KIND.IRON, STEEL_DARK);
    boxS(s0 - 0.3, s1 + 0.3, dnGate - 1.7, dnGate - 0.9, gateTopY - 0.35, gateTopY + 0.35);
    boxS(s0 - 0.3, s1 + 0.3, dnGate - 1.7, dnGate - 0.9, gateBotY, gateBotY + 0.45);

    // Cascading whitewater spillway sheet rushing down the battered concrete chute into the plunge pool!
    const chuteSteps = 5;
    for (let k = 0; k < chuteSteps; k++) {
      const yA = gateBotY - ((gateBotY - (tailRel - 0.4)) * k) / chuteSteps;
      const yB = gateBotY - ((gateBotY - (tailRel - 0.4)) * (k + 1)) / chuteSteps;
      paint(b, KIND.WHITE, k % 2 === 0 ? FOAM_TOP : FOAM_DEEP);
      wallSlice(s0 + 0.45, s1 - 0.45, dnAt(sb, yA) - 0.15, dnAt(sb, yB) - 0.15, dnAt(sb, yA) - 0.95, dnAt(sb, yB) - 1.15, yA, yB);
    }
    // Foaming plunge-pool boil apron at the bottom of the spillway
    const dnFoot = dnAt(sb, tailRel);
    paint(b, KIND.WHITE, FOAM_TOP);
    boxS(s0 - 1.4, s1 + 1.4, dnFoot - 9.5, dnFoot + 0.5, tailRel - 0.45, tailRel + 0.22);
  }
  yield;

  // ---- E. Canyon-Floor Hydroelectric Powerhouse, Giant Steel Penstocks & Switchyard Gantries ----
  const phHalfS = Math.min(34, length * 0.28);
  const dnBase = dnAt(sMid, floorRel);
  const phNear = dnBase + 2.5;
  const phFar = dnBase - 14.5;
  const phBot = floorRel - 3.5;
  const phTop = floorRel + 12.2;

  // Monumental concrete powerhouse turbine hall nestled right against the downstream dam foot
  paint(b, KIND.COPING, CONC_LIGHT);
  boxS(sMid - phHalfS, sMid + phHalfS, phFar, phNear, phBot, phTop);
  paint(b, KIND.COPING, CONC_TRIM);
  boxS(sMid - phHalfS - 0.45, sMid + phHalfS + 0.45, phFar - 0.45, phNear + 0.45, phTop, phTop + 1.15);

  // Tall recessed Art-Deco industrial turbine hall windows (reflective steel-blue glass with iron mullions & warm dusk sconces!)
  const winCount = 7;
  const winSpan = (phHalfS * 1.82) / winCount;
  for (let i = 0; i < winCount; i++) {
    const sw = sMid - phHalfS * 0.91 + (i + 0.5) * winSpan;
    // Vertical concrete pier between windows
    paint(b, KIND.COPING, CONC_TRIM);
    boxS(sw - winSpan * 0.5 - 0.48, sw - winSpan * 0.5 + 0.48, phFar - 0.55, phFar + 0.2, phBot + 2.5, phTop + 0.2);
    // Architectural Art-Deco cast-iron caged wall sconce on each concrete pier
    paint(b, KIND.IRON, STEEL_DARK);
    boxS(sw - winSpan * 0.5 - 0.30, sw - winSpan * 0.5 + 0.30, phFar - 0.78, phFar - 0.44, floorRel + 7.55, floorRel + 7.82);
    boxS(sw - winSpan * 0.5 - 0.28, sw - winSpan * 0.5 + 0.28, phFar - 0.74, phFar - 0.44, floorRel + 6.22, floorRel + 6.45);
    paint(b, KIND.GLASS, 0x3a4a52);
    boxS(sw - winSpan * 0.5 - 0.20, sw - winSpan * 0.5 + 0.20, phFar - 0.70, phFar - 0.46, floorRel + 6.45, floorRel + 7.55);
    paint(b, KIND.IRON, STEEL_DARK);
    boxS(sw - winSpan * 0.5 - 0.05, sw - winSpan * 0.5 + 0.05, phFar - 0.75, phFar - 0.65, floorRel + 6.45, floorRel + 7.55);
    // Reflective dark industrial clerestory glass bay with crisp steel mullion grid
    paint(b, KIND.GLASS, 0x263540);
    boxS(sw - winSpan * 0.34, sw + winSpan * 0.34, phFar - 0.18, phFar + 0.15, floorRel + 3.2, phTop - 1.4);
    paint(b, KIND.IRON, STEEL_DARK);
    // Horizontal transoms & vertical central mullion
    for (const ty of [floorRel + 5.2, floorRel + 7.6, floorRel + 9.8]) {
      boxS(sw - winSpan * 0.36, sw + winSpan * 0.36, phFar - 0.26, phFar - 0.12, ty - 0.14, ty + 0.14);
    }
    boxS(sw - 0.14, sw + 0.14, phFar - 0.26, phFar - 0.12, floorRel + 3.2, phTop - 1.4);
  }

  // 4 giant riveted steel penstock conduits feeding down from the dam wall into the powerhouse roof
  paint(b, KIND.IRON, STEEL_DARK);
  for (const frac of [-0.62, -0.22, 0.22, 0.62]) {
    const sp = sMid + phHalfS * frac;
    const pTop = kit.P(sp, rs * (dnAt(sp, floorRel + 21) + 0.5), floorRel + 21);
    const pBot = kit.P(sp, rs * (phNear - 4.2), phTop - 0.5);
    b.beam(pTop, pBot, 1.95, 1.95);
  }

  // Steel high-voltage switchyard gantry towers along the powerhouse roof
  for (const frac of [-0.72, -0.24, 0.24, 0.72]) {
    // Steel high-voltage switchyard lattice gantry frames with ceramic insulator stacks
    const sg = sMid + phHalfS * frac;
    const sdG = (phNear + phFar) * 0.5;
    paint(b, KIND.IRON, STEEL_GATE);
    b.beam(kit.P(sg, rs * (sdG - 2.4), phTop + 1.0), kit.P(sg, rs * (sdG - 1.8), phTop + 9.0), 0.34, 0.34);
    b.beam(kit.P(sg, rs * (sdG + 2.4), phTop + 1.0), kit.P(sg, rs * (sdG + 1.8), phTop + 9.0), 0.34, 0.34);
    b.beam(kit.P(sg, rs * (sdG - 2.3), phTop + 2.0), kit.P(sg, rs * (sdG + 2.1), phTop + 5.5), 0.16, 0.16);
    b.beam(kit.P(sg, rs * (sdG + 2.3), phTop + 2.0), kit.P(sg, rs * (sdG - 2.1), phTop + 5.5), 0.16, 0.16);
    b.beam(kit.P(sg, rs * (sdG - 2.8), phTop + 8.6), kit.P(sg, rs * (sdG + 2.8), phTop + 8.6), 0.28, 0.34);
    // Ceramic high-voltage insulators hanging beneath the steel crossarm
    paint(b, KIND.COPING, 0xd4cec0);
    for (const offD of [-1.4, 0, 1.4]) {
      const [ix, iy, iz] = kit.P(sg, rs * (sdG + offD), phTop + 7.2);
      b.cylinder(ix, iy, iz, 0.18, 0.12, 1.3, 8);
    }
  }
  yield;

  emit(b.geometry(), materials.built, zRef, { cast: true, name: 'hydroelectric-dam' });
}
