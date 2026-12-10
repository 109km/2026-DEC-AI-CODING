// Deterministic town plan with 5 unmistakably distinct architectural styles:
// - market:   Heritage English brick market town with Victorian station, clock tower square & Gothic spire church
// - alpine:   Swiss/Tyrolean timber chalet mountain village with Alpine Lodge, timber highway arches & copper onion-dome chapel
// - adobe:    Southwestern terracotta pueblo & desert mission town with arched trading post, viga roofs & twin-bell Spanish mission
// - frontier: Old-West timber false-front boomtown with boardwalk saloon, overhead timber gantry, windmill tower & white clapboard chapel
// - manor:    Pale-limestone Georgian boulevard town with columned assembly pavilion, village green bandstand & tall townhouses
// Coordinates are (d, z): d = lateral offset from the line (x = X(z) + d). Pure data, shared by terrain, planting and structures.
import { Rng, hash32 } from '../core/rng.js';

export const HOUSE_VARIANTS = 13;

export const TOWN_STYLE_LABELS = {
  market: 'Market Town',
  alpine: 'Alpine Village',
  adobe: 'Adobe Pueblo',
  frontier: 'Frontier Boomtown',
  manor: 'Georgian Manor',
};

const PALETTES = {
  market:   { brick: 0x9c543b, stone: 0xcdbf9d, iron: 0x24402f, trim: 0xdfd3b2, roof: 0x4d545f, wallKind: 'brick' },
  alpine:   { brick: 0x7e502c, stone: 0x9d9382, iron: 0x224432, trim: 0xf0e8d6, roof: 0x3b3f47, wallKind: 'timber' },
  adobe:    { brick: 0xc9764c, stone: 0xd9a87c, iron: 0x287876, trim: 0xe6c8a0, roof: 0xb95f3c, wallKind: 'plaster' },
  frontier: { brick: 0x8b623d, stone: 0x6f5034, iron: 0x6e2a20, trim: 0xe8d9b8, roof: 0x6e4736, wallKind: 'timber' },
  manor:    { brick: 0xe6decb, stone: 0xf4efe2, iron: 0x1f364a, trim: 0xf4efe2, roof: 0x3b424d, wallKind: 'plaster' },
};

export function planTown(seg) {
  const r = new Rng(hash32(seg.seed, 99));
  const zc = seg.town.z;
  const side = seg.side;
  const style = seg.town.style || 'market';
  const palette = PALETTES[style] || PALETTES.market;
  const styleLabel = TOWN_STYLE_LABELS[style] || 'Market Town';

  const isAlpine = style === 'alpine';
  const isAdobe = style === 'adobe';
  const isFrontier = style === 'frontier';
  const isManor = style === 'manor';

  const stationMode = isAlpine ? 'alpine_lodge'
    : isAdobe ? 'adobe_post'
      : isFrontier ? 'saloon_row'
        : isManor ? 'georgian_pavilion'
          : 'station';

  const station = {
    side, zc, mode: stationMode,
    platformLen: isAlpine || isAdobe ? 68 : isFrontier ? 78 : 92,
    platformInner: 4.85,
    platformOuter: 10.0,
    building: { d: side * 14.8, z: zc - (isAlpine || isAdobe ? 2 : 6), length: 24, depth: 7.5 },
    waterTower: { d: -side * 10.2, z: zc + (isFrontier ? 50 : 58) },
    extraTower: null,
    signalBox: { d: -side * 9.0, z: zc - 66 },
    crossingZ: zc + (isAlpine || isAdobe ? 88 : 114),
  };

  let streets;
  let lanes;
  let church;
  let greenBox = null;
  let landmark = null;

  if (isAlpine) {
    // Cozy Swiss/Bavarian chalet village hugging both sides of the valley highway
    streets = [
      { d: side * 28, z0: zc - 145, z1: zc + 145, width: 5.6 },
      { d: -side * 28, z0: zc - 135, z1: zc + 135, width: 5.6 },
      { d: side * 68, z0: zc - 105, z1: zc + 105, width: 5.0 },
    ];
    lanes = [
      { z: station.crossingZ, d0: -side * 86, d1: side * 95, width: 5.2 },
      { z: zc - 84, d0: -side * 72, d1: side * 90, width: 4.6 },
    ];
    church = { d: -side * (62 + r.range(-4, 6)), z: zc + r.range(-22, 20), yaw: r.range(-0.15, 0.15) };
    landmark = { kind: 'alpine_square', d: -side * 20, z: zc + 4, radius: 11, archZ: [zc - 102, zc + 102] };
  } else if (isAdobe) {
    // Sun-baked terracotta pueblo arranged around a broad central mission plaza!
    streets = [
      { d: side * 30, z0: zc - 155, z1: zc + 155, width: 6.2 },
      { d: side * 72, z0: zc - 130, z1: zc + 130, width: 5.4 },
      { d: -side * 34, z0: zc - 135, z1: zc + 135, width: 5.8 },
    ];
    lanes = [
      { z: station.crossingZ, d0: -side * 92, d1: side * 110, width: 5.4 },
      { z: zc - 82, d0: -side * 85, d1: side * 105, width: 5.0 },
      { z: zc + 10, d0: -side * 82, d1: -side * 12, width: 5.2 },
    ];
    greenBox = { d0: -side * 42, d1: -side * 16, z0: zc - 18, z1: zc + 34 };
    church = { d: -side * (66 + r.range(-4, 6)), z: zc + 10, yaw: r.range(-0.08, 0.08) };
    landmark = { kind: 'adobe_plaza', d: -side * 26, z: zc + 10, radius: 11, archZ: [zc - 98, zc + 98] };
  } else if (isFrontier) {
    // Old-West boomtown: wide dusty main avenues lined closely with tall false-front wooden storefronts!
    streets = [
      { d: side * 28, z0: zc - 165, z1: zc + 165, width: 7.4 },
      { d: -side * 28, z0: zc - 155, z1: zc + 155, width: 7.2 },
      { d: side * 72, z0: zc - 125, z1: zc + 125, width: 5.6 },
    ];
    lanes = [
      { z: station.crossingZ, d0: -side * 95, d1: side * 115, width: 6.0 },
      { z: zc - 84, d0: -side * 82, d1: side * 105, width: 5.2 },
    ];
    church = { d: side * (102 + r.range(-5, 6)), z: zc + r.range(-32, 26), yaw: r.range(-0.12, 0.12) };
    landmark = { kind: 'windmill', d: -side * 20, z: zc + 26, radius: 10, archZ: [zc - 102, zc + 102] };
  } else if (isManor) {
    // Aristocratic Georgian boulevard town around an open lamp-lit Village Green with classical stone bandstand!
    streets = [
      { d: side * 34, z0: zc - 165, z1: zc + 165, width: 6.4 },
      { d: side * 86, z0: zc - 145, z1: zc + 145, width: 6.0 },
      { d: -side * 36, z0: zc - 120, z1: zc + 125, width: 5.2 },
    ];
    lanes = [
      { z: station.crossingZ, d0: -side * 95, d1: side * 125, width: 5.5 },
      { z: zc - 58, d0: side * 28, d1: side * 95, width: 5.0 },
      { z: zc + 52, d0: side * 28, d1: side * 95, width: 5.0 },
    ];
    greenBox = { d0: side * 40, d1: side * 80, z0: zc - 50, z1: zc + 44 };
    church = { d: -side * (78 + r.range(-6, 8)), z: zc + r.range(-26, 26), yaw: r.range(-0.12, 0.12) };
    landmark = { kind: 'bandstand', d: side * 60, z: zc - 3, radius: 13, gateZ: [zc - 106, zc + 106] };
  } else {
    // Classic heritage English brick market town with clock tower square
    streets = [
      { d: side * 30, z0: zc - 170, z1: zc + 170, width: 6.5 },
      { d: side * 68, z0: zc - 130, z1: zc + 120, width: 5.5 },
      { d: -side * 34, z0: zc - 95, z1: zc + 130, width: 4.6 },
    ];
    lanes = [
      { z: station.crossingZ, d0: -side * 90, d1: side * 120, width: 5 },
      { z: zc - 74, d0: side * 22, d1: side * 110, width: 4.5 },
    ];
    church = { d: side * (94 + r.range(-6, 8)), z: zc + r.range(-48, 24), yaw: r.range(-0.18, 0.18) };
    landmark = { kind: 'clocktower', d: -side * 20, z: zc + 18, radius: 11 };
  }

  // Strictly curated style prefab pools so EVERY town has an unmistakable architectural skyline!
  // 0:brick 1:render 2:stone 3:wing 4:farmhouse 5:barn
  // 6:alpineChalet 7:alpineLodge 8:adobePueblo 9:adobeHacienda 10:westernStorefront 11:logCabin 12:georgianTownhouse
  const variantPool = isAlpine
    ? [6, 6, 6, 7, 7, 2]
    : isAdobe
      ? [8, 8, 8, 9, 9, 8]
      : isFrontier
        ? [10, 10, 10, 11, 11, 5]
        : isManor
          ? [12, 12, 12, 4, 3, 12]
          : [0, 0, 1, 2, 3, 5];

  const houses = [];
  const inGreen = (d, z) => {
    if (!greenBox) return false;
    const dMin = Math.min(greenBox.d0, greenBox.d1), dMax = Math.max(greenBox.d0, greenBox.d1);
    return d > dMin && d < dMax && z > greenBox.z0 && z < greenBox.z1;
  };
  const clash = (d, z, rad) => {
    if (inGreen(d, z)) return true;
    if (Math.abs(d - station.building.d) < 14.5 && Math.abs(z - station.building.z) < 24) return true;
    if (landmark && Math.hypot(d - landmark.d, z - landmark.z) < rad + landmark.radius) return true;
    if (Math.hypot(d - church.d, z - church.z) < rad + 17) return true;
    for (const l of lanes) {
      const lMin = Math.min(l.d0, l.d1), lMax = Math.max(l.d0, l.d1);
      if (Math.abs(z - l.z) < l.width / 2 + rad * 0.85 && d > lMin - 4 && d < lMax + 4) return true;
    }
    for (const s of streets) if (Math.abs(d - s.d) < s.width / 2 + 3.2 && z > s.z0 - 4 && z < s.z1 + 4) return true;
    for (const h of houses) if (Math.hypot(d - h.d, z - h.z) < rad + h.radius + 1.4) return true;
    return Math.abs(d) < 16.5;
  };

  // Highway-fronting signature buildings on the opposite side of the road so the town's style hits you immediately!
  const heroVar = isAlpine ? 7 : isAdobe ? 9 : isFrontier ? 10 : isManor ? 12 : 0;
  for (const hz of [zc - 38, zc + 52]) {
    const hd = -side * 19.5;
    if (!clash(hd, hz, 6.8)) {
      houses.push({
        d: hd, z: hz, radius: 6.8, variant: heroVar,
        yaw: side > 0 ? Math.PI / 2 : -Math.PI / 2,
        scale: isManor ? 1.06 : 1.02, tint: r.next(),
      });
    }
  }

  // Houses front the streets, then a looser scatter fills the edges.
  const stepRange = isFrontier ? [11.5, 15.5] : isAlpine ? [13, 17.5] : isManor ? [12.5, 16.5] : [11.5, 16];
  for (const s of streets) {
    for (let z = s.z0 + 6; z < s.z1; z += r.range(stepRange[0], stepRange[1])) {
      for (const face of [-1, 1]) {
        if (!r.chance(isAlpine ? 0.80 : 0.85)) continue;
        const variant = r.pick(variantPool);
        const radius = (variant === 4 || variant === 5 || variant === 7 || variant === 9 || variant === 12) ? 7.2 : 5.8;
        const d = s.d + face * (s.width / 2 + r.range(5.4, 8.2));
        const hz = z + r.range(-2, 2);
        if (clash(d, hz, radius)) continue;
        houses.push({
          d, z: hz, radius, variant,
          yaw: (face > 0 ? -Math.PI / 2 : Math.PI / 2) + r.range(-0.07, 0.07),
          scale: r.range(isManor ? 0.96 : 0.90, isManor ? 1.14 : 1.08), tint: r.next(),
        });
      }
    }
  }
  const scatterCount = isAlpine || isAdobe ? 26 : 36;
  for (let i = 0; i < scatterCount; i++) {
    const d = (r.chance(0.55) ? side : -side) * r.range(38, 148);
    const z = zc + r.range(-190, 190);
    const variant = r.pick(variantPool);
    const radius = 7.2;
    if (clash(d, z, radius)) continue;
    houses.push({ d, z, radius, variant, yaw: r.range(0, Math.PI * 2), scale: r.range(0.88, 1.06), tint: r.next() });
  }

  const lamps = [];
  for (let z = zc - station.platformLen / 2 + 8; z <= zc + station.platformLen / 2 - 6; z += 16) {
    lamps.push({ d: side * 8.8, z, kind: 'platform' });
  }
  for (const s of streets) {
    const lampStep = isManor ? 26 : 34;
    for (let z = s.z0 + 10; z < s.z1; z += lampStep) lamps.push({ d: s.d + s.width / 2 + 0.6, z: z + r.range(-3, 3), kind: 'street' });
  }
  // Warm lamps lining the highway approach on the opposite side too
  for (let z = zc - 88; z <= zc + 88; z += 34) {
    if (Math.abs(z - station.crossingZ) < 12) continue;
    lamps.push({ d: -side * 7.8, z, kind: 'street' });
  }
  return { name: seg.town.name, style, styleLabel, palette, zc, side, station, streets, lanes, church, landmark, greenBox, houses, lamps };
}
