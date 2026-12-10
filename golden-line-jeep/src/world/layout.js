// The endless line organized into 5 cohesive 2-town continental macro-regions:
//   0. Golden Pastoral Heartland  (wheatfields, mirror lakes, grasslands, viaduct -> Market & Manor towns)
//   1. High Alpine Peaks          (snowpass, mountain passes, pinewoods, alpine tunnels -> Alpine chalet valley towns)
//   2. Red-Rock Canyonlands       (monument badlands mesas, red-rock canyon, 42 m hydroelectric dam -> Adobe Pueblo towns)
//   3. Coastal Cliffs & Estuary   (ocean sea-cliffs & lighthouse headland, coastal downs, grand suspension bridge -> Manor & Market towns)
//   4. Frontier Timberlands       (flooded marsh timber causeway, deep ancient forest, timber rivers -> Frontier Boomtowns)
// Every two towns share a cohesive natural landscape before the world transitions into a brand-new region!
import { Rng, hash32 } from '../core/rng.js';
import { LAYOUT_BEGIN_Z } from './config.js';

export const SEG = {
  FIELDS: 'fields', GRASSLAND: 'grassland', FOREST: 'forest', LAKE: 'lake', PINE: 'pine',
  MOUNTAIN: 'mountain', SNOWPASS: 'snowpass', CANYON: 'canyon', BADLANDS: 'badlands',
  DAM: 'dam', COAST: 'coast', MARSH: 'marsh', TUNNEL: 'tunnel', VIADUCT: 'viaduct',
  TOWN: 'town', RIVER: 'river',
};

export const MACRO_REGIONS = [
  { id: 'heartland',   label: 'Golden Pastoral Heartland' },
  { id: 'alpine_peaks', label: 'High Alpine Peaks' },
  { id: 'canyonlands', label: 'Red-Rock Canyonlands' },
  { id: 'coastal',     label: 'Coastal Cliffs & Estuary' },
  { id: 'timberlands', label: 'Frontier Timberlands & Marsh' },
];

const LENGTHS = {
  fields: [520, 720], grassland: [740, 960], forest: [680, 900], lake: [640, 820],
  pine: [520, 720], mountain: [920, 1080], snowpass: [920, 1080], canyon: [880, 1020],
  badlands: [820, 980], dam: [780, 880], coast: [940, 1120], marsh: [820, 980],
  tunnel: [620, 740], viaduct: [760, 880], town: [620, 690], river: [480, 740],
};

// Opening region 0 (Golden Pastoral Heartland, 2 towns) preserves the classic opening stretch at START_Z = 1675!
const OPENING = [
  ['fields', 2600, { region: 'heartland' }],
  ['fields', 620, { region: 'heartland' }],
  ['lake', 840, { region: 'heartland' }],
  ['viaduct', 820, { region: 'heartland' }],
  ['town', 640, { region: 'heartland', style: 'market' }],
  ['grassland', 820, { region: 'heartland' }],
  ['river', 500, { region: 'heartland', grand: false }],
  ['fields', 620, { region: 'heartland' }],
  ['town', 650, { region: 'heartland', style: 'manor' }],
];

// Each subsequent chapter spans 2 cohesive towns (~4.5..5.5 km) with its own distinct terrain & architecture!
const CHAPTER_TEMPLATES = [
  // Chapter 0: Golden Pastoral Heartland (2 towns)
  {
    region: 'heartland',
    seq: [
      ['grassland'], ['lake'], ['viaduct'], ['town', { style: 'market' }],
      ['fields'], ['river', { grand: false }], ['forest'], ['town', { style: 'manor' }],
    ],
  },
  // Chapter 1: High Alpine Peaks (2 towns)
  {
    region: 'alpine_peaks',
    seq: [
      ['pine'], ['mountain'], ['town', { style: 'alpine', inValley: true }],
      ['tunnel', { tunnelStyle: 'timber_gallery' }], ['lake'], ['snowpass'], ['town', { style: 'alpine', inValley: true }],
    ],
  },
  // Chapter 2: Red-Rock Canyonlands & Grand Dam (2 towns)
  {
    region: 'canyonlands',
    seq: [
      ['badlands'], ['canyon'], ['dam'], ['town', { style: 'adobe' }],
      ['badlands'], ['canyon'], ['town', { style: 'adobe' }],
    ],
  },
  // Chapter 3: Coastal Cliffs & Grand Estuary (2 towns)
  {
    region: 'coastal',
    seq: [
      ['grassland'], ['coast'], ['town', { style: 'manor' }],
      ['river', { grand: true }], ['coast'], ['town', { style: 'market' }],
    ],
  },
  // Chapter 4: Frontier Timberlands & Misty Marsh (2 towns)
  {
    region: 'timberlands',
    seq: [
      ['forest'], ['marsh'], ['town', { style: 'frontier' }],
      ['pine'], ['river', { grand: false, bridgeStyle: 'timber' }], ['marsh'], ['town', { style: 'frontier' }],
    ],
  },
];

const NAMES_A = ['Ash', 'Elm', 'Mill', 'Kings', 'Alder', 'Raven', 'Stone', 'Otter', 'Hollin', 'Brack', 'Wick', 'Thorn', 'Marl', 'Fern', 'Gold', 'Harrow', 'Linden', 'Cray', 'Wren', 'Birch'];
const NAMES_B = ['ford', 'combe', 'bury', 'wick', 'stead', 'ley', 'brook', 'mere', 'holt', 'by', 'dale', 'worth', 'field', 'gate', 'moor', 'thorpe'];
const NAMES_C = ['', '', '', ' Halt', ' Junction', ' Road', ' Vale', ' St. Anne'];

const VIADUCT_STYLES = ['masonry', 'lantern', 'truss', 'brick'];
const BRIDGE_STYLES = ['truss', 'stone', 'timber', 'girder'];
const TUNNEL_STYLES = ['classic', 'castellated', 'timber_gallery'];

export function createLayout(seed) {
  const segments = [];
  const rng = new Rng(hash32(seed, 77));
  let nextZ = LAYOUT_BEGIN_Z;
  let queue = [];
  let chapterIdx = 1; // Chapter 0 (heartland) is played in OPENING; immediately advance to Chapter 1 (alpine_peaks)!
  let lastType = null;
  let viaductSeq = 0;
  let riverSeq = 0;
  let tunnelSeq = 0;
  const townNames = new Set();

  function makeName(r) {
    for (let i = 0; i < 20; i++) {
      const n = r.pick(NAMES_A) + r.pick(NAMES_B) + r.pick(NAMES_C);
      if (!townNames.has(n)) { townNames.add(n); return n; }
    }
    return r.pick(NAMES_A) + r.pick(NAMES_B);
  }

  function enqueueNextChapter() {
    const tpl = CHAPTER_TEMPLATES[chapterIdx % CHAPTER_TEMPLATES.length];
    chapterIdx++;
    for (const entry of tpl.seq) {
      const [type, extra] = entry;
      queue.push([type, { region: tpl.region, ...(extra || {}) }]);
    }
  }

  function push(type, length, extra = null) {
    const index = segments.length;
    const r = new Rng(hash32(seed, 1000 + index, type.length * 131 + type.charCodeAt(0)));
    const z0 = nextZ;
    const z1 = z0 + length;
    const zc = (z0 + z1) / 2;
    const region = extra?.region || 'heartland';
    const seg = { index, type, region, z0, z1, zc, length, side: r.sign(), seed: hash32(seed, index, 4242) };
    if (type === 'lake') {
      if (index === 2) seg.side = 1;
      seg.lake = {
        z: zc + r.range(-40, 60), offset: r.range(190, 260), rx: r.range(120, 165), rz: r.range(230, Math.min(320, length * 0.4)),
      };
    } else if (type === 'viaduct') {
      seg.viaductStyle = VIADUCT_STYLES[viaductSeq++ % VIADUCT_STYLES.length];
      seg.valley = { z: zc + r.range(-20, 20), half: r.range(205, 245), depth: r.range(48, 64), phase: r.range(0, 6.283), amp: r.range(45, 85) };
    } else if (type === 'tunnel') {
      seg.tunnelStyle = extra?.tunnelStyle || TUNNEL_STYLES[tunnelSeq++ % TUNNEL_STYLES.length];
      seg.ridge = { z: zc + r.range(-25, 25), half: r.range(190, 230), height: r.range(46, 62), phase: r.range(0, 6.283) };
    } else if (type === 'mountain' || type === 'snowpass') {
      seg.mountain = {
        z: zc,
        half: length * 0.47,
        climb: r.range(36, 48),
        curveAmp: r.range(0.24, 0.34),
        cliffSide: r.sign(),
        snowy: type === 'snowpass',
      };
    } else if (type === 'canyon') {
      seg.canyon = {
        z: zc,
        half: length * 0.47,
        wallH: r.range(50, 66),
        floorHalfW: r.range(18, 25),
        curveAmp: r.range(0.18, 0.28),
      };
    } else if (type === 'badlands') {
      seg.badlands = {
        z: zc,
        half: length * 0.47,
        mesaH: r.range(38, 56),
        curveAmp: r.range(0.10, 0.18),
      };
    } else if (type === 'dam') {
      seg.dam = {
        z: zc + r.range(-16, 16),
        half: r.range(150, 175),
        depth: r.range(40, 46),
        resSide: r.sign(),
        phase: r.range(0, 6.283),
        amp: r.range(26, 48),
      };
    } else if (type === 'coast') {
      seg.coast = {
        z: zc,
        half: length * 0.47,
        seaSide: r.sign(),            // +1 or -1: open sparkling ocean bay side!
        cliffDrop: r.range(11.5, 14.5),
        headlandZ: zc + r.range(-85, 85), // rocky promontory for the tall Coastal Lighthouse!
      };
    } else if (type === 'marsh') {
      seg.marsh = {
        z: zc,
        half: length * 0.45,
        spanHalf: r.range(92, 114),   // ~185..228 m low timber trestle causeway over flooded marsh!
        phase: r.range(0, 6.283),
      };
    } else if (type === 'river') {
      const grand = extra?.grand !== undefined ? !!extra.grand : (riverSeq % 2 === 1);
      if (grand) {
        seg.bridgeStyle = 'suspension';
        riverSeq++;
        seg.river = {
          z: zc + r.range(-25, 25), width: r.range(64, 78), phase: r.range(0, 6.283),
          amp: r.range(50, 85), skew: r.range(-0.14, 0.14), grand: true,
        };
      } else {
        seg.bridgeStyle = extra?.bridgeStyle || BRIDGE_STYLES[riverSeq++ % BRIDGE_STYLES.length];
        seg.river = { z: zc + r.range(-50, 50), width: r.range(13, 19), phase: r.range(0, 6.283), amp: r.range(35, 70), skew: r.range(-0.25, 0.25), grand: false };
      }
    } else if (type === 'town') {
      const inValley = extra?.inValley !== undefined ? !!extra.inValley : (lastType === 'mountain' || lastType === 'snowpass');
      const style = extra?.style || 'market';
      seg.town = { z: zc, name: makeName(r), style, inValley };
    }
    segments.push(seg);
    nextZ = z1;
    lastType = type;
  }

  function generateNext() {
    if (segments.length < OPENING.length) {
      const [type, len, extra] = OPENING[segments.length];
      push(type, len, extra);
      return;
    }
    if (!queue.length) enqueueNextChapter();
    const [type, extra] = queue.shift();
    const [a, b] = LENGTHS[type];
    let len = Math.round(rng.range(a, b));
    if (type === 'river' && extra?.grand) len = Math.max(len, 760);
    push(type, len, extra);
  }

  function ensure(z) {
    while (nextZ <= z) generateNext();
  }

  function indexAt(z) {
    ensure(z + 1);
    let lo = 0, hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (segments[mid].z0 <= z) lo = mid; else hi = mid - 1;
    }
    return lo;
  }

  return {
    segments,
    ensure,
    segmentAt(z) { return segments[indexAt(z)]; },
    /** All segments overlapping [a, b]. */
    inRange(a, b) {
      ensure(b + 1);
      const out = [];
      for (let i = indexAt(Math.max(a, LAYOUT_BEGIN_Z)); i < segments.length && segments[i].z0 <= b; i++) out.push(segments[i]);
      return out;
    },
    /** First segment of `type` whose centre is beyond z. */
    nextOfType(type, z) {
      let i = indexAt(z);
      for (;;) {
        if (i >= segments.length) generateNext();
        const s = segments[i];
        if (s.type === type && s.zc > z) return s;
        i++;
      }
    },
  };
}
