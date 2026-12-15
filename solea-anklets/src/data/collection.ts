export interface AnkletItem {
  id: string;
  index: number;
  name: string;
  shortName: string;
  positionLabel: string;
  description: string;
  metal: string;
  stones: string;
  viewLabel: string;
  price: number;
  priceFormatted: string;
  /** Exact flat RGB hex assigned in map_segments.png */
  segmentHex: string;
  segmentRgb: [number, number, number];
  /** Preferred editorial panel side in Macro detail mode */
  detailAlign: 'left' | 'right';
  /** Exact normalized centroid [x, y] of this anklet on the 16:9 hero plate */
  heroAnchor: [number, number];
  /** Exact normalized anchor [x, y] used when solo_i.webp was cropped */
  soloAnchor: [number, number];
  /** Asset paths (relative to public/) */
  assets: {
    layerDay: string;
    shadowDay: string;
    layerEvening: string;
    shadowEvening: string;
    thumb: string;
    soloHD: string;
    soloHDEve: string;
  };
}

export const ANKLET_COLLECTION: AnkletItem[] = [
  {
    id: 'paperclip-link',
    index: 0,
    name: 'Atelier Pavé Link Anklet',
    shortName: 'Pavé Link',
    positionLabel: 'Upper Ankle',
    description:
      'Elongated 18k yellow gold paperclip links micro-set with brilliant pavé diamonds that articulate cleanly with every step.',
    metal: '18k Yellow Gold',
    stones: '1.15 ct Pavé Diamonds, F-VS1',
    viewLabel: '4K Zoom · Live Relight',
    price: 2850,
    priceFormatted: '$2,850',
    segmentHex: '#FF2A55',
    segmentRgb: [255, 42, 85],
    detailAlign: 'right',
    heroAnchor: [0.2847, 0.5128],
    soloAnchor: [0.3397, 0.5128],
    assets: {
      layerDay: './assets/layers/item_1_day.webp?v=bvlgari4',
      shadowDay: './assets/layers/shadow_1_day.webp?v=bvlgari4',
      layerEvening: './assets/layers/item_1_evening.webp?v=bvlgari4',
      shadowEvening: './assets/layers/shadow_1_evening.webp?v=bvlgari4',
      thumb: './assets/thumbs/thumb_1.webp?v=bvlgari4',
      soloHD: './assets/zoom/solo_1.avif?v=tier2',
      soloHDEve: './assets/zoom/solo_1_evening.avif?v=tier2',
    },
  },
  {
    id: 'solitaire-station',
    index: 1,
    name: 'Solitaire Station Anklet',
    shortName: 'Solitaire Station',
    positionLabel: 'Upper-Mid Ankle',
    description:
      'Fine hand-drawn yellow gold cable chain punctuated by floating bezel-set round brilliant diamonds engineered to catch low light.',
    metal: '18k Yellow Gold',
    stones: '0.72 ct Bezel Solitaires, E-VVS2',
    viewLabel: '4K Zoom · Live Relight',
    price: 2150,
    priceFormatted: '$2,150',
    segmentHex: '#FFAA00',
    segmentRgb: [255, 170, 0],
    detailAlign: 'right',
    heroAnchor: [0.3308, 0.5424],
    soloAnchor: [0.3858, 0.5424],
    assets: {
      layerDay: './assets/layers/item_2_day.webp?v=bvlgari4',
      shadowDay: './assets/layers/shadow_2_day.webp?v=bvlgari4',
      layerEvening: './assets/layers/item_2_evening.webp?v=bvlgari4',
      shadowEvening: './assets/layers/shadow_2_evening.webp?v=bvlgari4',
      thumb: './assets/thumbs/thumb_2.webp?v=bvlgari4',
      soloHD: './assets/zoom/solo_2.avif?v=tier2',
      soloHDEve: './assets/zoom/solo_2_evening.avif?v=tier2',
    },
  },
  {
    id: 'collar-pave-bangle',
    index: 2,
    name: 'Collar Pavé Ankle Cuff',
    shortName: 'Collar Cuff',
    positionLabel: 'Mid Ankle',
    description:
      'Mirror-polished solid gold oval hinged ankle cuff secured by a central cylindrical diamond-set collar clasp.',
    metal: '18k Yellow Gold',
    stones: '0.38 ct Collar Pavé, F-G VS1',
    viewLabel: '4K Zoom · Live Relight',
    price: 3600,
    priceFormatted: '$3,600',
    segmentHex: '#00D964',
    segmentRgb: [0, 217, 100],
    detailAlign: 'right',
    heroAnchor: [0.3756, 0.55],
    soloAnchor: [0.4306, 0.55],
    assets: {
      layerDay: './assets/layers/item_3_day.webp?v=bvlgari4',
      shadowDay: './assets/layers/shadow_3_day.webp?v=bvlgari4',
      layerEvening: './assets/layers/item_3_evening.webp?v=bvlgari4',
      shadowEvening: './assets/layers/shadow_3_evening.webp?v=bvlgari4',
      thumb: './assets/thumbs/thumb_3.webp?v=bvlgari4',
      soloHD: './assets/zoom/solo_3.avif?v=tier2',
      soloHDEve: './assets/zoom/solo_3_evening.avif?v=tier2',
    },
  },
  {
    id: 'eternity-tennis',
    index: 3,
    name: 'Rivière Diamond Tennis Anklet',
    shortName: 'Tennis Anklet',
    positionLabel: 'Lower-Mid Ankle',
    description:
      'Unbroken ribbon of matched round brilliant diamonds set in low-profile platinum four-prong baskets for fluid movement.',
    metal: 'Platinum 950',
    stones: '2.80 ct Round Brilliants, F-VS1',
    viewLabel: '4K Zoom · Live Relight',
    price: 5400,
    priceFormatted: '$5,400',
    segmentHex: '#00C8FF',
    segmentRgb: [0, 200, 255],
    detailAlign: 'right',
    heroAnchor: [0.4199, 0.5792],
    soloAnchor: [0.3649, 0.5792],
    assets: {
      layerDay: './assets/layers/item_4_day.webp?v=bvlgari4',
      shadowDay: './assets/layers/shadow_4_day.webp?v=bvlgari4',
      layerEvening: './assets/layers/item_4_evening.webp?v=bvlgari4',
      shadowEvening: './assets/layers/shadow_4_evening.webp?v=bvlgari4',
      thumb: './assets/thumbs/thumb_4.webp?v=bvlgari4',
      soloHD: './assets/zoom/solo_4.avif?v=tier2',
      soloHDEve: './assets/zoom/solo_4_evening.avif?v=tier2',
    },
  },
  {
    id: 'akoya-pearl-drop',
    index: 4,
    name: 'Lune Akoya Pearl Anklet',
    shortName: 'Pearl Drop',
    positionLabel: 'Ankle Bone',
    description:
      'Silk-fine 18k rose gold box chain traced with miniature Japanese Akoya pearls and a delicate pear-cut diamond drop.',
    metal: '18k Rose Gold',
    stones: '3.5 mm Akoya Pearls & 0.18 ct Pear Diamond',
    viewLabel: '4K Zoom · Live Relight',
    price: 1850,
    priceFormatted: '$1,850',
    segmentHex: '#B64CFF',
    segmentRgb: [182, 76, 255],
    detailAlign: 'right',
    heroAnchor: [0.462, 0.61],
    soloAnchor: [0.4416, 0.625],
    assets: {
      layerDay: './assets/layers/item_5_day.webp?v=bvlgari4',
      shadowDay: './assets/layers/shadow_5_day.webp?v=bvlgari4',
      layerEvening: './assets/layers/item_5_evening.webp?v=bvlgari4',
      shadowEvening: './assets/layers/shadow_5_evening.webp?v=bvlgari4',
      thumb: './assets/thumbs/thumb_5.webp?v=bvlgari4',
      soloHD: './assets/zoom/solo_5.avif?v=tier2',
      soloHDEve: './assets/zoom/solo_5_evening.avif?v=tier2',
    },
  },
  {
    id: 'marquise-instep-drape',
    index: 5,
    name: 'Marquise Vine Instep Anklet',
    shortName: 'Instep Drape',
    positionLabel: 'Lower Ankle & Arch',
    description:
      'Sculptural barefoot chain draping lightly from the ankle down the arch with east-west marquise diamonds resting against the skin.',
    metal: '18k Yellow Gold',
    stones: '0.95 ct Marquise Brilliants, F-VVS2',
    viewLabel: '4K Zoom · Live Relight',
    price: 3250,
    priceFormatted: '$3,250',
    segmentHex: '#FF4FD8',
    segmentRgb: [255, 79, 216],
    detailAlign: 'right',
    heroAnchor: [0.5807, 0.625],
    soloAnchor: [0.5257, 0.625],
    assets: {
      layerDay: './assets/layers/item_6_day.webp?v=bvlgari4',
      shadowDay: './assets/layers/shadow_6_day.webp?v=bvlgari4',
      layerEvening: './assets/layers/item_6_evening.webp?v=bvlgari4',
      shadowEvening: './assets/layers/shadow_6_evening.webp?v=bvlgari4',
      thumb: './assets/thumbs/thumb_6.webp?v=bvlgari4',
      soloHD: './assets/zoom/solo_6.avif?v=tier2',
      soloHDEve: './assets/zoom/solo_6_evening.avif?v=tier2',
    },
  },
];

export const SURFACE_SEGMENTS = {
  skin: { name: 'Skin', hex: '#2B6CB0', rgb: [43, 108, 176] as [number, number, number] },
  travertine: { name: 'Travertine', hex: '#553C9A', rgb: [85, 60, 154] as [number, number, number] },
  plaster: { name: 'Lime Plaster', hex: '#000000', rgb: [0, 0, 0] as [number, number, number] },
};

export const HERO_ASSETS = {
  bareDay: './assets/hero/bare_day.avif?v=tier2',
  bareEvening: './assets/hero/bare_evening.avif?v=tier2',
  mapNormals: './assets/maps/map_normals.webp?v=tier2',
  mapNormalsBare: './assets/maps/map_normals_bare.webp?v=bvlgari13',
  mapDepth: './assets/maps/map_depth.webp?v=tier2',
  mapDepthSmooth: './assets/maps/map_depth_smooth.webp?v=tier2',
  mapSegments: './assets/maps/map_segments.png?v=bvlgari4',
  mapSparkle: './assets/maps/map_sparkle.webp?v=tier2',
};
