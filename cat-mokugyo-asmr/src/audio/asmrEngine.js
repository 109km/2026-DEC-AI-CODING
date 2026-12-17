import {
  createKarplusPluckBuffer,
  createRealisticCatPurrBuffer,
  createRealisticFireBuffer,
  createRealisticRainBuffer,
  createRealisticRustleBuffer,
  createRealisticSimmerBuffer,
  createRealisticVinylBuffer,
  createRealisticWaterBuffer,
} from './realisticFoley.js';

// Pure Web Audio Studio-Grade Physically-Modeled Scene Foley & ASMR Engine (0 KB audio assets, Xiaohongshu-safe!)
// Architecture:
//   - Main Lullaby (Sleep Mode): Equipped Wooden Fish + Long-Sustain Alms Bowl at a slow sleepy pace (32 -> 22 BPM).
//   - 13 Unmistakable Per-Scene Soundscapes: Every sound uses realistic physical modeling (bioacoustic laryngeal
//     cat purr, 4-layer wood combustion fireplace, Karplus-Strong plucked strings, Minnaert rain/brook bubbles,
//     anchor-escapement wooden clocks, 48Hz wing-stridulation crickets, vocal-sac pond frogs, breathy night owls).

export const SCENE_ASMR_PROFILES = {
  home: {
    emoji: '🏠',
    name: { en: 'Cozy Cat Home', zh: '猫猫温馨小屋' },
    desc: { en: 'Purring cat, wooden wall clock, crackling fireplace & soft window drops', zh: '猫咪呼噜、木质挂钟滴答、壁炉噼啪与轻柔窗雨' },
    layers: [
      {
        id: 'cat_purr',
        emoji: '🐱',
        name: { en: 'Cat Purr', zh: '猫咪呼噜' },
        desc: { en: 'Warm, rhythmic breathing purr right beside you', zh: '耳畔温柔规律的猫咪呼噜声' },
        defaultVol: 0.65,
        synth: { kind: 'cat_purr', scale: 0.42 },
      },
      {
        id: 'wall_clock',
        emoji: '🕰️',
        name: { en: 'Wooden Wall Clock', zh: '木钟滴答' },
        desc: { en: 'Gentle 60 BPM vintage home pendulum tick-tock', zh: '复古木质挂钟舒缓轻柔的滴答声' },
        defaultVol: 0.56,
        synth: { kind: 'clock', intervalMs: 1000, tickFreq: 1180, tockFreq: 920, bodyFreq: 440, scale: 0.24 },
      },
      {
        id: 'cozy_hearth',
        emoji: '🔥',
        name: { en: 'Fireplace Crackles', zh: '壁炉噼啪' },
        desc: { en: 'Crisp indoor wood pops with a whisper-soft ember bed', zh: '清脆温暖的壁炉木柴爆裂声' },
        defaultVol: 0.56,
        synth: { kind: 'hearth', fireVariant: 'hearth', scale: 0.36, logPopRate: 0.24, logPopGain: 0.28 },
      },
      {
        id: 'window_rain',
        emoji: '🌧️',
        name: { en: 'Window Raindrops', zh: '窗棂细雨' },
        desc: { en: 'Delicate raindrops tapping glass (soft, never loud)', zh: '轻柔敲击玻璃窗的细密雨滴声' },
        defaultVol: 0.42,
        synth: { kind: 'rain', surface: 'glass', scale: 0.19, dripRate: 0.42, dripGain: 0.11 },
      },
    ],
  },
  jp_shrine: {
    emoji: '⛩️',
    name: { en: 'Kyoto Zen Temple', zh: '京都古禅寺' },
    desc: { en: 'Bamboo shishi-odoshi clack, Kyoto furin chimes, bush warbler & eave drips', zh: '鹿威竹筒敲石、玻璃风铃、山林莺啼与古寺檐滴' },
    layers: [
      {
        id: 'shishi_odoshi',
        emoji: '🎋',
        name: { en: 'Bamboo Shishi-Odoshi', zh: '鹿威竹泉' },
        desc: { en: 'Iconic hollow bamboo water-clack & stone basin trickle', zh: '京都禅院标志性的空灵竹筒叩石与石钵流水' },
        defaultVol: 0.72,
        synth: { kind: 'water_brook', scale: 0.23, dripRate: 0.32, dripGain: 0.10, bambooRate: 0.65, bambooGain: 0.30 },
      },
      {
        id: 'furin_chimes',
        emoji: '🎐',
        name: { en: 'Kyoto Glass Wind Chimes', zh: '玻璃风铃' },
        desc: { en: 'Sparkling Japanese pentatonic glass furin bells', zh: '清澈透亮的日式玻璃风铃轻鸣' },
        defaultVol: 0.64,
        synth: { kind: 'chimes', material: 'glass', scale: 0, chimeRate: 0.72, chimeGain: 0.13, chimeDecay: 2.2, chimeCluster: true, chimeNotes: [1046.5, 1174.66, 1318.5, 1567.98, 1760.0] },
      },
      {
        id: 'zen_warbler',
        emoji: '🐦',
        name: { en: 'Japanese Bush Warbler', zh: '古寺山莺' },
        desc: { en: 'Gentle distant mountain warbler singing in cedar mist', zh: '幽静山林中偶闻的清脆莺啼' },
        defaultVol: 0.52,
        synth: { kind: 'bird', birdStyle: 'warbler', birdRate: 0.48, birdGain: 0.11 },
      },
      {
        id: 'eave_drops',
        emoji: '🌧️',
        name: { en: 'Temple Eave Drips', zh: '古寺檐滴' },
        desc: { en: 'Quiet water drops falling from wooden shrine eaves', zh: '木质古檐滴落的清净雨滴' },
        defaultVol: 0.38,
        synth: { kind: 'rain', surface: 'eaves', scale: 0.15, dripRate: 0.54, dripGain: 0.12 },
      },
    ],
  },
  jp_festival: {
    emoji: '🌸',
    name: { en: 'Lantern Sakura River', zh: '樱花灯笼祭' },
    desc: { en: 'Japanese koto plucks, wooden boat oar ripples, lantern bells & night frogs', zh: '古筝樱花拨弦、画舫桨声、花灯小铃与河畔蛙鸣' },
    layers: [
      {
        id: 'koto_plucks',
        emoji: '🎶',
        name: { en: 'Sakura Koto Strings', zh: '夜樱古筝' },
        desc: { en: 'Delicate Japanese Hirajoshi-scale koto plucks across the river', zh: '河面飘来的柔美日式平调子古筝拨弦' },
        defaultVol: 0.66,
        synth: { kind: 'plucked', timbre: 'koto', rate: 0.68, gain: 0.15, notes: [293.66, 329.63, 349.23, 440.0, 466.16, 587.33, 659.25] },
      },
      {
        id: 'boat_oar',
        emoji: '🚣',
        name: { en: 'River Boat & Oar', zh: '画舫水桨' },
        desc: { en: 'Gentle rhythmic wooden oar splashes & lantern-lit ripples', zh: '木舟慢划夜河的温柔水波与桨声' },
        defaultVol: 0.58,
        synth: { kind: 'water_lap', scale: 0.24, dripRate: 0.36, dripGain: 0.10 },
      },
      {
        id: 'lantern_bells',
        emoji: '🏮',
        name: { en: 'Festival Brass Bells', zh: '花灯清铃' },
        desc: { en: 'Warm tiny shrine bells tinkling beside paper lanterns', zh: '樱花灯笼旁清甜晃动的祭典铜铃' },
        defaultVol: 0.46,
        synth: { kind: 'chimes', material: 'bronze', scale: 0, chimeRate: 0.58, chimeGain: 0.11, chimeDecay: 1.7, chimeNotes: [783.99, 880.0, 1046.5, 1318.5] },
      },
      {
        id: 'river_frogs',
        emoji: '🐸',
        name: { en: 'Riverside Frogs & Crickets', zh: '河畔蛙虫' },
        desc: { en: 'Peaceful spring evening frogs & soft riverbank crickets', zh: '春夜水岸间舒缓起伏的蛙声与虫鸣' },
        defaultVol: 0.48,
        synth: { kind: 'frog_crickets', frogRate: 0.44, frogGain: 0.14, cricketRate: 0.52, cricketGain: 0.075, cricketFreq: 4200 },
      },
    ],
  },
  cn_teahouse: {
    emoji: '🏞️',
    name: { en: 'Jiangnan Misty Lake', zh: '江南青花茶亭' },
    desc: { en: 'Serene Guqin harmonics, bubbling tea kettle, lake birdsong & bamboo rain', zh: '幽远古琴泛音、烹茶微沸、烟雨清啼与竹篷细雨' },
    layers: [
      {
        id: 'guqin_strings',
        emoji: '🎵',
        name: { en: 'Jiangnan Guqin', zh: '江南古琴' },
        desc: { en: 'Deep meditative Chinese pentatonic Guqin notes & harmonics', zh: '空灵深远的古琴散音与清越泛音' },
        defaultVol: 0.68,
        synth: { kind: 'plucked', timbre: 'guqin', rate: 0.64, gain: 0.18, notes: [196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25] },
      },
      {
        id: 'oolong_tea',
        emoji: '🍵',
        name: { en: 'Tea Pour & Porcelain', zh: '烹茶盏响' },
        desc: { en: 'Soft simmering teapot & gentle celadon teacup clinks', zh: '细密煮茶声与清脆青花茶盏轻碰' },
        defaultVol: 0.54,
        synth: { kind: 'cup_clink', steamFreq: 2150, scale: 0.15, clinkRate: 0.45, clinkGain: 0.14, clinkFreq: 2150 },
      },
      {
        id: 'lake_birdsong',
        emoji: '🐦',
        name: { en: 'Misty Valley Birds', zh: '烟雨画眉' },
        desc: { en: 'Graceful distant songbirds echoing across misty karst peaks', zh: '漓江烟雨间悠扬婉转的山鸟清鸣' },
        defaultVol: 0.52,
        synth: { kind: 'bird', birdStyle: 'valley', birdRate: 0.52, birdGain: 0.11 },
      },
      {
        id: 'canopy_rain',
        emoji: '🌧️',
        name: { en: 'Bamboo Canopy Rain', zh: '乌篷细雨' },
        desc: { en: 'Fine raindrops pattering gently on a bamboo raft awning', zh: '细雨轻点乌篷竹顶的温润水滴声' },
        defaultVol: 0.42,
        synth: { kind: 'rain', surface: 'bamboo', scale: 0.18, dripRate: 0.44, dripGain: 0.11 },
      },
    ],
  },
  cn_lantern: {
    emoji: '🏮',
    name: { en: 'Imperial Lantern Courtyard', zh: '金檐宫灯夜' },
    desc: { en: 'Bronze eave bells, midnight courtyard owl, lantern candle & stone drips', zh: '飞檐铜铃、子夜林鸮、宫灯烛火与青石雨滴' },
    layers: [
      {
        id: 'bronze_eave_bells',
        emoji: '🔔',
        name: { en: 'Copper Eave Bells', zh: '檐角铜铃' },
        desc: { en: 'Resonant low Chinese bronze bells swaying on palace corners', zh: '红墙金檐四角悠然低鸣的古铜惊鸟铃' },
        defaultVol: 0.70,
        synth: { kind: 'chimes', material: 'bronze', scale: 0, chimeRate: 0.66, chimeGain: 0.14, chimeDecay: 3.1, chimeCluster: true, chimeNotes: [392.0, 440.0, 523.25, 587.33, 659.25] },
      },
      {
        id: 'midnight_owl',
        emoji: '🦉',
        name: { en: 'Courtyard Night Owl', zh: '古松夜鸮' },
        desc: { en: 'Calm hollow owl calls from ancient cypress trees at midnight', zh: '子夜古松间沉静悠远的猫头鹰轻啼' },
        defaultVol: 0.58,
        synth: { kind: 'owl', owlRate: 0.42, owlGain: 0.14, owlFreq: 375 },
      },
      {
        id: 'lantern_candle',
        emoji: '🕯️',
        name: { en: 'Silk Lantern Candle', zh: '宫灯烛火' },
        desc: { en: 'Soft warm candlelight crackles inside red palace lanterns', zh: '红绸宫灯内柔和噼啪的暖烛微响' },
        defaultVol: 0.48,
        synth: { kind: 'hearth', fireVariant: 'candle', scale: 0.28 },
      },
      {
        id: 'stone_drips',
        emoji: '🌧️',
        name: { en: 'Courtyard Stone Drips', zh: '青石檐滴' },
        desc: { en: 'Sparse peaceful droplets falling onto quiet flagstones', zh: '深院青石阶上清疏安静的滴水声' },
        defaultVol: 0.36,
        synth: { kind: 'rain', surface: 'eaves', scale: 0.13, dripRate: 0.46, dripGain: 0.11 },
      },
    ],
  },
  eg_temple: {
    emoji: '🏜️',
    name: { en: 'Giza Pyramid Sanctuary', zh: '吉萨金字塔圣殿' },
    desc: { en: 'Desert Hijaz oud plucks, crackling braziers, golden sand shimmer & temple drone', zh: '沙漠乌德琴、圣殿火盆噼啪、金沙轻流与神殿和声' },
    layers: [
      {
        id: 'desert_oud',
        emoji: '🎵',
        name: { en: 'Desert Oud Strings', zh: '沙漠乌德琴' },
        desc: { en: 'Unmistakable warm Hijaz-scale plucked desert melodies', zh: '充满古埃及韵味的希贾兹调式乌德琴拨弦' },
        defaultVol: 0.70,
        synth: { kind: 'plucked', timbre: 'oud', rate: 0.66, gain: 0.17, notes: [220.0, 233.08, 277.18, 293.66, 329.63, 349.23, 415.30, 440.0] },
      },
      {
        id: 'temple_braziers',
        emoji: '🔥',
        name: { en: 'Sanctuary Braziers', zh: '圣殿火盆' },
        desc: { en: 'Warm crackling oil-bowl flames illuminating sandstone pillars', zh: '金字塔殿堂青铜火盆清晰温暖的火焰噼啪' },
        defaultVol: 0.60,
        synth: { kind: 'hearth', fireVariant: 'hearth', scale: 0.36, logPopRate: 0.22, logPopGain: 0.26 },
      },
      {
        id: 'sacred_drone',
        emoji: '🌌',
        name: { en: 'Temple Fifth Resonance', zh: '神殿圣音' },
        desc: { en: 'Soft warm harmonic fifth hum echoing in the stone sanctuary', zh: '砂岩神殿中沉静庄严的五度暖和声' },
        defaultVol: 0.44,
        synth: { kind: 'harmonic_pad', f1: 110.0, f2: 164.81, scale: 0.12 },
      },
      {
        id: 'drifting_sand',
        emoji: '✨',
        name: { en: 'Golden Sand Whisper', zh: '流沙轻响' },
        desc: { en: 'Delicate silky sand grains shifting softly (whisper-light)', zh: '微风拂过金沙表层的细腻轻沙声' },
        defaultVol: 0.32,
        synth: { kind: 'sand_whisper', freq: 2100, scale: 0.17 },
      },
    ],
  },
  eg_oasis: {
    emoji: '🌙',
    name: { en: 'Starry Nile Oasis', zh: '尼罗星夜绿洲' },
    desc: { en: 'Arabian starlight harp, Nile water laps, oasis frogs & warm night crickets', zh: '星夜竖琴、尼罗河波、绿洲蛙鸣与沙岸夜虫' },
    layers: [
      {
        id: 'oasis_harp',
        emoji: '✨',
        name: { en: 'Starlit Oasis Harp', zh: '星夜绿洲竖琴' },
        desc: { en: 'Dreamy shimmering desert-night harp arpeggios', zh: '尼罗星空下空灵流淌的竖琴泛音' },
        defaultVol: 0.64,
        synth: { kind: 'plucked', timbre: 'harp', rate: 0.64, gain: 0.14, notes: [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 587.33] },
      },
      {
        id: 'nile_ripples',
        emoji: '🌊',
        name: { en: 'Nile River Waves', zh: '尼罗水波' },
        desc: { en: 'Slow calm river swells lapping gently against reed banks', zh: '温柔拍打芦苇水岸的尼罗河夜波' },
        defaultVol: 0.56,
        synth: { kind: 'water_lap', scale: 0.24, dripRate: 0.32, dripGain: 0.10 },
      },
      {
        id: 'oasis_frogs',
        emoji: '🐸',
        name: { en: 'Oasis Frogs & Crickets', zh: '绿洲蛙虫' },
        desc: { en: 'Rhythmic warm twilight chorus along the palm shoreline', zh: '棕榈水岸边清脆舒缓的夏夜蛙鸣与虫吟' },
        defaultVol: 0.56,
        synth: { kind: 'frog_crickets', frogRate: 0.50, frogGain: 0.14, cricketRate: 0.62, cricketGain: 0.08, cricketFreq: 4100 },
      },
      {
        id: 'palm_whisper',
        emoji: '🌴',
        name: { en: 'Palm Leaf Swish', zh: '棕榈轻摇' },
        desc: { en: 'Feather-light desert breeze rustling palm fronds', zh: '轻拂棕榈叶梢的柔和夜风' },
        defaultVol: 0.30,
        synth: { kind: 'sand_whisper', freq: 1250, scale: 0.16 },
      },
    ],
  },
  mx_plaza: {
    emoji: '🛶',
    name: { en: 'Xochimilco Fiesta Canal', zh: '霍奇米尔科花船' },
    desc: { en: 'Warm nylon guitar, canal boat ripples, distant mission bells & garden birds', zh: '尼龙吉他拨弦、运河水波、远城钟声与花田鸟鸣' },
    layers: [
      {
        id: 'nylon_guitar',
        emoji: '🎸',
        name: { en: 'Canal Nylon Guitar', zh: '花船尼龙吉他' },
        desc: { en: 'Warm sleepy Mexican acoustic guitar arpeggio plucks', zh: '彩绘花船上温暖惬意的拉丁吉他慢拨' },
        defaultVol: 0.68,
        synth: { kind: 'plucked', timbre: 'guitar', rate: 0.72, gain: 0.17, notes: [196.0, 246.94, 293.66, 329.63, 392.0, 493.88, 587.33] },
      },
      {
        id: 'canal_ripples',
        emoji: '🛶',
        name: { en: 'Canal Water & Oar', zh: '运河桨波' },
        desc: { en: 'Gentle flower-boat ripples and soft canal splashes', zh: '划过水上花园运河的清澈细浪声' },
        defaultVol: 0.54,
        synth: { kind: 'water_lap', scale: 0.23, dripRate: 0.36, dripGain: 0.10 },
      },
      {
        id: 'mission_bells',
        emoji: '🔔',
        name: { en: 'Distant Plaza Bells', zh: '老城远钟' },
        desc: { en: 'Warm nostalgic bronze bell chimes across the twilight town', zh: '老城广场傍晚悠扬飘来的温柔钟鸣' },
        defaultVol: 0.44,
        synth: { kind: 'chimes', material: 'bronze', scale: 0, chimeRate: 0.44, chimeGain: 0.12, chimeDecay: 3.4, chimeNotes: [329.63, 392.0, 440.0, 523.25] },
      },
      {
        id: 'chinampa_birds',
        emoji: '🐦',
        name: { en: 'Floating Garden Birds', zh: '花田雀鸣' },
        desc: { en: 'Cheerful gentle dusk songbirds nesting in willow banks', zh: '运河花田柳树间清甜灵动的鸟啼' },
        defaultVol: 0.46,
        synth: { kind: 'bird', birdStyle: 'tropical', birdRate: 0.54, birdGain: 0.11 },
      },
    ],
  },
  mx_fiesta: {
    emoji: '🌼',
    name: { en: 'Marigold Dusk Fiesta', zh: '万寿菊花夜' },
    desc: { en: 'Warm wooden marimba, twilight crickets, altar candles & papel picado', zh: '温暖木琴、暮色虫鸣、万寿菊烛火与彩纸轻摇' },
    layers: [
      {
        id: 'fiesta_marimba',
        emoji: '🎵',
        name: { en: 'Wooden Marimba', zh: '温暖木琴' },
        desc: { en: 'Mellow woody Mexican marimba notes glowing in dusk light', zh: '圆润柔和的墨西哥木质马林巴慢板音符' },
        defaultVol: 0.68,
        synth: { kind: 'plucked', timbre: 'marimba', rate: 0.72, gain: 0.18, notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33] },
      },
      {
        id: 'fiesta_crickets',
        emoji: '🦗',
        name: { en: 'Dusk Plaza Crickets', zh: '花夜虫鸣' },
        desc: { en: 'Vivid peaceful chorus of warm evening crickets', zh: '万寿菊花海间清脆欢快的夏夜虫鸣' },
        defaultVol: 0.60,
        synth: { kind: 'frog_crickets', frogRate: 0, cricketRate: 0.74, cricketGain: 0.085, cricketFreq: 4320 },
      },
      {
        id: 'altar_candles',
        emoji: '🕯️',
        name: { en: 'Altar Candlelight', zh: '烛火微光' },
        desc: { en: 'Cozy popping beeswax candles around marigold petals', zh: '金色花瓣旁温暖轻爆的蜂蜡烛火声' },
        defaultVol: 0.48,
        synth: { kind: 'hearth', fireVariant: 'candle', scale: 0.28 },
      },
      {
        id: 'papel_picado',
        emoji: '🎐',
        name: { en: 'Papel Picado Flutter', zh: '剪纸轻摇' },
        desc: { en: 'Soft papery banners fluttering overhead in warm air', zh: '头顶彩色剪纸旗轻柔沙沙摇曳' },
        defaultVol: 0.32,
        synth: { kind: 'sand_whisper', freq: 1680, scale: 0.16 },
      },
    ],
  },
  usa_diner: {
    emoji: '🪩',
    name: { en: 'Route 66 Neon Diner', zh: '66号公路霓虹' },
    desc: { en: 'Passing Route 66 cars, vintage vinyl crackle, coffee cups & distant thunder', zh: '66号公路夜车、黑胶噼啪、咖啡杯轻碰与远方闷雷' },
    layers: [
      {
        id: 'diner_highway',
        emoji: '🚗',
        name: { en: 'Highway Night Cruisers', zh: '公路夜车驶过' },
        desc: { en: 'Distant midnight cars gliding softly past the neon diner', zh: '窗外66号公路偶尔温柔驶过的远方夜车声' },
        defaultVol: 0.58,
        synth: { kind: 'highway_pass', scale: 0, passRate: 0.42, passGain: 0.30 },
      },
      {
        id: 'diner_vinyl',
        emoji: '📻',
        name: { en: 'Jukebox Vinyl Crackle', zh: '黑胶唱片噼啪' },
        desc: { en: 'Crisp nostalgic analog record pops & soft turntable warmth', zh: '真实治愈的黑胶唱片细碎爆音与模拟暖噪' },
        defaultVol: 0.62,
        synth: { kind: 'vinyl', scale: 0.24 },
      },
      {
        id: 'diner_coffee',
        emoji: '☕',
        name: { en: 'Coffee Mug & Simmer', zh: '咖啡杯与微沸' },
        desc: { en: 'Cozy ceramic diner mug clinks & quiet coffee pot steam', zh: '深夜餐吧清脆的瓷杯轻碰与微弱咖啡壶蒸汽' },
        defaultVol: 0.48,
        synth: { kind: 'cup_clink', steamFreq: 2150, scale: 0.14, clinkRate: 0.46, clinkGain: 0.14, clinkFreq: 1880 },
      },
      {
        id: 'desert_thunder',
        emoji: '🌩️',
        name: { en: 'Distant Mesa Thunder', zh: '公路远雷与雨' },
        desc: { en: 'Soft rolling desert thunder & light neon-window rain', zh: '遥远公路天际温柔滚过的闷雷与窗外微雨' },
        defaultVol: 0.52,
        synth: { kind: 'thunder', surface: 'glass', scale: 0.12, thunderRate: 0.44, thunderGain: 0.34, dripRate: 0.32, dripGain: 0.09 },
      },
    ],
  },
  usa_canyon: {
    emoji: '🌌',
    name: { en: 'Starlight Canyon Camp', zh: '星光峡谷营地' },
    desc: { en: 'Crackling campfire logs, canyon owl & crickets, campfire guitar & cat purr', zh: '峡谷篝火噼啪、夜鸮虫鸣、营地吉他与猫呼噜' },
    layers: [
      {
        id: 'canyon_campfire',
        emoji: '🔥',
        name: { en: 'Canyon Campfire', zh: '峡谷木柴篝火' },
        desc: { en: 'Rich, vivid crackling cedar logs & popping sparks', zh: '清晰温暖的营地干柴噼啪爆裂与火星声' },
        defaultVol: 0.72,
        synth: { kind: 'hearth', fireVariant: 'campfire', scale: 0.42, logPopRate: 0.34, logPopGain: 0.32 },
      },
      {
        id: 'canyon_owl_crickets',
        emoji: '🦉',
        name: { en: 'Canyon Owl & Crickets', zh: '峡谷夜鸮虫鸣' },
        desc: { en: 'Echoing desert owl hoots & crisp Milky Way crickets', zh: '红岩峡谷间的悠远夜鸮啼叫与清脆夏夜虫鸣' },
        defaultVol: 0.60,
        synth: { kind: 'owl_crickets', owlRate: 0.42, owlGain: 0.14, owlFreq: 340, cricketRate: 0.64, cricketGain: 0.08, cricketFreq: 4380 },
      },
      {
        id: 'camp_guitar',
        emoji: '🎸',
        name: { en: 'Fireside Acoustic Guitar', zh: '篝火民谣吉他' },
        desc: { en: 'Slow dreamy Americana open-chord guitar plucks by the fire', zh: '篝火旁缓慢温柔的乡村民谣吉他分解和弦' },
        defaultVol: 0.54,
        synth: { kind: 'plucked', timbre: 'guitar', rate: 0.58, gain: 0.15, notes: [164.81, 220.0, 246.94, 329.63, 392.0, 440.0] },
      },
      {
        id: 'camp_cat_purr',
        emoji: '🐱',
        name: { en: 'Fireside Cat Purr', zh: '营地猫呼噜' },
        desc: { en: 'Sleepy companion cat purring warmly beside the embers', zh: '依偎在篝火暖意旁的猫咪安稳呼噜声' },
        defaultVol: 0.48,
        synth: { kind: 'cat_purr', scale: 0.40 },
      },
    ],
  },
  eu_cafe: {
    emoji: '🥐',
    name: { en: 'Montmartre Rainy Café', zh: '蒙马特雨夜咖啡馆' },
    desc: { en: 'Parisian café piano, porcelain cup clinks, French vinyl & awning raindrops', zh: '巴黎夜雨钢琴、瓷杯轻碰、法式黑胶与雨篷水滴' },
    layers: [
      {
        id: 'paris_piano',
        emoji: '🎹',
        name: { en: 'Parisian Café Piano', zh: '巴黎夜色钢琴' },
        desc: { en: 'Soft romantic Montmartre music-box piano waltz notes', zh: '蒙马特咖啡馆中温柔流淌的法式慢板钢琴' },
        defaultVol: 0.66,
        synth: { kind: 'plucked', timbre: 'piano', rate: 0.68, gain: 0.16, notes: [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99] },
      },
      {
        id: 'cafe_cups',
        emoji: '☕',
        name: { en: 'Porcelain Cups & Steam', zh: '瓷杯与浓缩蒸汽' },
        desc: { en: 'Delicate espresso saucer clinks & soft bistro steam murmur', zh: '清脆雅致的咖啡杯碟轻响与微弱浓缩蒸汽' },
        defaultVol: 0.56,
        synth: { kind: 'cup_clink', steamFreq: 2450, scale: 0.14, clinkRate: 0.52, clinkGain: 0.14, clinkFreq: 2450 },
      },
      {
        id: 'paris_vinyl',
        emoji: '📻',
        name: { en: 'Bistro Vinyl Warmth', zh: '法式黑胶底噪' },
        desc: { en: 'Cozy analog turntable pops inside the candlelit café', zh: '老唱片机轻转时的细腻暖噪与轻爆音' },
        defaultVol: 0.48,
        synth: { kind: 'vinyl', scale: 0.21 },
      },
      {
        id: 'awning_rain',
        emoji: '🌧️',
        name: { en: 'Café Awning Raindrops', zh: '露台雨篷雨滴' },
        desc: { en: 'Light crisp raindrops pattering on the striped awning', zh: '轻快细碎的巴黎小雨敲打咖啡馆雨篷' },
        defaultVol: 0.42,
        synth: { kind: 'rain', surface: 'eaves', scale: 0.18, dripRate: 0.46, dripGain: 0.11 },
      },
    ],
  },
  eu_palace: {
    emoji: '👑',
    name: { en: 'Royal Velvet Salon', zh: '凡尔赛丝绒镜厅' },
    desc: { en: 'Baroque chamber harp, ornate grandfather clock, marble hearth & crystal chimes', zh: '巴洛克宫廷竖琴、古董座钟、大理石壁炉与水晶吊灯' },
    layers: [
      {
        id: 'baroque_harp',
        emoji: '🎻',
        name: { en: 'Baroque Chamber Harp', zh: '宫廷巴洛克竖琴' },
        desc: { en: 'Crystalline royal harp arpeggios resonating in the mirror hall', zh: '凡尔赛镜厅中优雅清澈的宫廷竖琴分解音' },
        defaultVol: 0.68,
        synth: { kind: 'plucked', timbre: 'harp', rate: 0.68, gain: 0.16, notes: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25, 783.99] },
      },
      {
        id: 'grandfather_clock',
        emoji: '🕰️',
        name: { en: 'Palace Grandfather Clock', zh: '古董落地座钟' },
        desc: { en: 'Deep, stately slow pendulum tick-tock in a quiet velvet salon', zh: '沉稳浑厚的宫廷古董座钟慢摆滴答声' },
        defaultVol: 0.60,
        synth: { kind: 'clock', intervalMs: 1250, tickFreq: 760, tockFreq: 600, bodyFreq: 290, scale: 0.28 },
      },
      {
        id: 'marble_fireplace',
        emoji: '🔥',
        name: { en: 'Marble Fireplace', zh: '大理石壁炉' },
        desc: { en: 'Rich aristocratic hearth logs crackling softly in candlelight', zh: '大理石壁炉中深沉温暖的炉火木柴噼啪声' },
        defaultVol: 0.52,
        synth: { kind: 'hearth', fireVariant: 'hearth', scale: 0.34, logPopRate: 0.22, logPopGain: 0.25 },
      },
      {
        id: 'chandelier_crystal',
        emoji: '✨',
        name: { en: 'Crystal Chandelier Tinkle', zh: '水晶吊灯清响' },
        desc: { en: 'Delicate glassy high harmonics sparkling from tall chandeliers', zh: '高悬水晶吊灯微颤时清灵细碎的琉璃声' },
        defaultVol: 0.44,
        synth: { kind: 'chimes', material: 'glass', scale: 0, chimeRate: 0.54, chimeGain: 0.10, chimeDecay: 2.0, chimeCluster: true, chimeNotes: [1318.5, 1567.98, 1760.0, 2093.0] },
      },
    ],
  },
};

export function getSceneAsmrProfile(sceneId) {
  return SCENE_ASMR_PROFILES[sceneId] || SCENE_ASMR_PROFILES.home;
}

export class AsmrSleepEngine {
  constructor(soundEngine, { onFishPulse, onBowlPulse } = {}) {
    this.soundEngine = soundEngine;
    this.onFishPulse = onFishPulse;
    this.onBowlPulse = onBowlPulse;

    this.active = false;
    this.ambientActive = false;
    this.rhythmActive = false;
    this.busGain = null;
    this.noiseBuffer = null;
    this.brownBuffer = null;
    this.foleyCache = new Map();
    this.pluckCache = new Map();

    // Active continuous audio node groups for the current scene's unique layers
    this.layerGroups = new Map();
    this.eventTimers = [];
    this.clockTimers = [];
    this.clockParity = 0;

    // Slow lullaby Wooden Fish + Alms Bowl sleep scheduler
    this.fishTimer = null;
    this.fishEnabled = true;
    this.fishVolume = 0.50;
    this.fishBpm = 32;
    this.fishSlowDown = true;
    this.effectiveBpm = 32;
    this.fishProfile = 'camphor';
    this.fishNoteIndex = 0;

    // Alms Bowl gentle bedtime chimes woven into the slow sleep cadence
    this.bowlEnabled = true;
    this.bowlVolume = 0.56;
    this.bowlProfile = 'brass_temple';
    this.bowlEvery = 6;
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;

    // Active scene & its per-layer volumes
    this.sceneId = 'home';
    this.catId = 'mikan';
    this.sceneLayerVolumes = {}; // { [sceneId]: { [layerId]: 0..1 } }

    // Master fade multiplier (for smooth sleep timer fade-out)
    this.fadeMultiplier = 1.0;
  }

  _ensureCtx() {
    const ctx = this.soundEngine.ensureContext();
    if (!ctx) return null;

    if (!this.busGain) {
      this.busGain = ctx.createGain();
      this.busGain.gain.value = 0.0001;
      this.busGain.connect(this.soundEngine.compressor || ctx.destination);
    }

    if (!this.noiseBuffer) {
      const len = Math.floor(ctx.sampleRate * 4.0);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          b3 = 0.1848 * w;
          out[i] = (b0 + b1 + b2 + b3) * 0.12;
        }
        const xf = Math.floor(ctx.sampleRate * 0.08);
        for (let i = 0; i < xf; i++) {
          const t = i / xf;
          out[i] = out[i] * t + out[len - xf + i] * (1 - t);
        }
      }
      this.noiseBuffer = buf;
    }

    if (!this.brownBuffer) {
      const len = Math.floor(ctx.sampleRate * 4.0);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = buf.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          out[i] = last * 2.6;
        }
        const xf = Math.floor(ctx.sampleRate * 0.1);
        for (let i = 0; i < xf; i++) {
          const t = i / xf;
          out[i] = out[i] * t + out[len - xf + i] * (1 - t);
        }
      }
      this.brownBuffer = buf;
    }

    return ctx;
  }

  _getLayerVol(layer) {
    const map = this.sceneLayerVolumes?.[this.sceneId];
    if (map && typeof map[layer.id] === 'number') {
      return Math.max(0, Math.min(1, map[layer.id]));
    }
    return layer.defaultVol ?? 0.45;
  }

  setAmbientActive(on, config = {}) {
    const prevScene = this.sceneId;
    this.syncConfig(config);
    if (on) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const wasActive = this.ambientActive;
      this.ambientActive = true;
      this.active = true;
      const now = ctx.currentTime;
      const targetMaster = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
      this.busGain.gain.cancelScheduledValues(now);
      this.busGain.gain.setTargetAtTime(Math.max(0.0001, targetMaster), now, 0.25);
      this._syncSceneLayers({ forceRebuild: true });
      this._rebuildClockLoops();
      if (this.eventTimers.length === 0) {
        this._startEventLoops();
      }
      if (!wasActive || prevScene !== this.sceneId) {
        this._playSceneWelcomeSignature();
      }
    } else {
      this.ambientActive = false;
      this._clearEventLoops();
      this._clearClockLoops();
      const oldLayers = Array.from(this.layerGroups.values());
      this.layerGroups.clear();
      oldLayers.forEach((g) => this._disposeGroup(g));
      if (!this.rhythmActive) {
        this.active = false;
        const ctx = this.soundEngine.ctx;
        if (this.busGain && ctx) {
          const now = ctx.currentTime;
          this.busGain.gain.cancelScheduledValues(now);
          this.busGain.gain.setTargetAtTime(0.0001, now, 0.18);
        }
      }
    }
  }

  start(config = {}) {
    this.syncConfig(config);
    const ctx = this._ensureCtx();
    if (!ctx) return;

    this.active = true;
    this.ambientActive = true;
    this.rhythmActive = true;
    this.fadeMultiplier = 1.0;
    this.effectiveBpm = this.fishBpm;
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;

    const now = ctx.currentTime;
    const targetMaster = this.soundEngine.soundOn ? 0.95 : 0.0001;
    this.busGain.gain.cancelScheduledValues(now);
    this.busGain.gain.setTargetAtTime(targetMaster, now, 0.35);

    this._syncSceneLayers({ forceRebuild: true });
    this._rebuildClockLoops();
    this._startEventLoops();
    this._playSceneWelcomeSignature();
    this._scheduleNextSleepBeat(true);
  }

  stop({ keepAmbient = false } = {}) {
    this.rhythmActive = false;
    this._clearFishTimer();

    if (keepAmbient && this.ambientActive) {
      this.fadeMultiplier = 1.0;
      const ctx = this.soundEngine.ctx;
      if (this.busGain && ctx) {
        const target = this.soundEngine.soundOn ? 0.95 : 0.0001;
        this.busGain.gain.cancelScheduledValues(ctx.currentTime);
        this.busGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
      }
      return;
    }

    this.active = false;
    this.ambientActive = false;
    this._clearEventLoops();
    this._clearClockLoops();

    const ctx = this.soundEngine.ctx;
    if (this.busGain && ctx) {
      const now = ctx.currentTime;
      this.busGain.gain.cancelScheduledValues(now);
      this.busGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }

    const oldLayers = Array.from(this.layerGroups.values());
    this.layerGroups.clear();

    setTimeout(() => {
      oldLayers.forEach((g) => this._disposeGroup(g));
    }, 450);
  }

  setFadeMultiplier(mult) {
    this.fadeMultiplier = Math.max(0.0001, Math.min(1, mult));
    const ctx = this.soundEngine.ctx;
    if (this.active && this.busGain && ctx) {
      const target = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
      this.busGain.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.25);
    }
  }

  syncSoundEnabled(on) {
    const ctx = this.soundEngine.ctx;
    if (!this.active || !this.busGain || !ctx) return;
    this.busGain.gain.setTargetAtTime(on ? 0.95 * this.fadeMultiplier : 0.0001, ctx.currentTime, 0.08);
  }

  triggerManualSoftKnock() {
    const ctx = this._ensureCtx();
    if (!ctx || !this.soundEngine.soundOn) return;
    if (this.fishVolume > 0.01) {
      this._playSoftSleepMokugyo(0.84);
    }
    this.onFishPulse?.();
  }

  triggerManualSoftBowl() {
    const ctx = this._ensureCtx();
    if (!ctx || !this.soundEngine.soundOn) return;
    if (this.bowlVolume > 0.01) {
      this._playSoftSleepBowl(0.88);
    }
    this.onBowlPulse?.();
  }

  syncConfig({
    sceneId,
    catId,
    fishProfile,
    fishNoteIndex,
    fishEnabled,
    fishVolume,
    fishBpm,
    fishSlowDown,
    bowlProfile,
    bowlEnabled,
    bowlVolume,
    bowlEvery,
    sceneLayerVolumes,
  } = {}) {
    const sceneChanged = sceneId && sceneId !== this.sceneId;
    const catChanged = catId && catId !== this.catId;
    const bpmChanged = typeof fishBpm === 'number' && fishBpm !== this.fishBpm;
    const instrumentToggleChanged =
      (typeof fishEnabled === 'boolean' && fishEnabled !== this.fishEnabled) ||
      (typeof bowlEnabled === 'boolean' && bowlEnabled !== this.bowlEnabled);

    if (sceneId) this.sceneId = sceneId;
    if (catId) this.catId = catId;
    if (fishProfile) this.fishProfile = fishProfile;
    if (typeof fishNoteIndex === 'number') this.fishNoteIndex = fishNoteIndex;
    if (typeof fishEnabled === 'boolean') this.fishEnabled = fishEnabled;
    if (typeof fishVolume === 'number') this.fishVolume = fishVolume;
    if (typeof fishBpm === 'number') {
      this.fishBpm = fishBpm;
      if (bpmChanged) this.effectiveBpm = fishBpm;
    }
    if (typeof fishSlowDown === 'boolean') this.fishSlowDown = fishSlowDown;
    if (bowlProfile) this.bowlProfile = bowlProfile;
    if (typeof bowlEnabled === 'boolean') this.bowlEnabled = bowlEnabled;
    if (typeof bowlVolume === 'number') this.bowlVolume = bowlVolume;
    if (typeof bowlEvery === 'number') this.bowlEvery = Math.max(3, Math.min(16, bowlEvery));
    if (sceneLayerVolumes) {
      this.sceneLayerVolumes = sceneLayerVolumes;
    }

    if (!this.active) return;

    if (this.ambientActive) {
      this._syncSceneLayers({ forceRebuild: sceneChanged, rebuildPurr: catChanged });
      if (sceneChanged) {
        this._rebuildClockLoops();
        this._playSceneWelcomeSignature();
      }
    }

    if (this.rhythmActive) {
      const anyRhythm = this.fishEnabled || this.bowlEnabled;
      if (bpmChanged || instrumentToggleChanged || !anyRhythm) {
        this._clearFishTimer();
        this.fishBeatsSinceBowl = 0;
        if (anyRhythm) this._scheduleNextSleepBeat(false);
      } else if (anyRhythm && !this.fishTimer) {
        this._scheduleNextSleepBeat(false);
      }
    }
  }

  // Play an immediate gentle signature sound (~250ms in) so the player instantly recognizes the scene by ear!
  _playSceneWelcomeSignature() {
    window.setTimeout(() => {
      if (!this.ambientActive || !this.soundEngine.soundOn) return;
      const prof = getSceneAsmrProfile(this.sceneId);
      for (const layer of prof.layers) {
        const vol = this._getLayerVol(layer);
        if (vol <= 0.04) continue;
        const s = layer.synth || {};
        if (s.kind === 'plucked') {
          this._playPluckedPhrase(s.timbre, s.notes, vol * (s.gain || 0.16));
          break;
        }
        if (s.kind === 'highway_pass') {
          this._playHighwayPassBy(vol * (s.passGain || 0.30));
          break;
        }
        if (s.kind === 'chimes') {
          this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.12), s.chimeDecay || 2.2, s.chimeCluster, s.material || 'bronze');
          break;
        }
        if (s.bambooRate) {
          this._playBambooClack(vol * (s.bambooGain || 0.30));
          break;
        }
      }
    }, 280);
  }

  // ==================== SLOW LULLABY WOODEN FISH + ALMS BOWL SCHEDULER ====================
  _clearFishTimer() {
    if (this.fishTimer) {
      clearTimeout(this.fishTimer);
      this.fishTimer = null;
    }
  }

  _scheduleNextSleepBeat(isFirst = false, customDelayMs = null) {
    this._clearFishTimer();
    if (!this.rhythmActive || (!this.fishEnabled && !this.bowlEnabled)) return;

    const bpm = Math.max(20, Math.min(56, this.effectiveBpm));
    const baseMs = (60 / bpm) * 1000;
    const jitter = 1 + (Math.random() - 0.5) * 0.06;
    const delayMs =
      customDelayMs !== null
        ? customDelayMs
        : isFirst
          ? 750
          : Math.round(baseMs * jitter);

    this.fishTimer = window.setTimeout(() => {
      if (!this.rhythmActive || (!this.fishEnabled && !this.bowlEnabled)) return;

      const curBpm = Math.max(20, Math.min(56, this.effectiveBpm));
      const curBaseMs = (60 / curBpm) * 1000;
      let nextDelayMs = null;

      if (!this.fishEnabled && this.bowlEnabled) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(0.84);
          this.onBowlPulse?.();
        }
        nextDelayMs = Math.max(10500, Math.round(curBaseMs * 5.6));
      } else if (this.bowlEnabled && (isFirst || this.fishBeatsSinceBowl >= this.bowlEvery)) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(isFirst ? 0.86 : 0.80);
          this.onBowlPulse?.();
        }
        this.fishBeatsSinceBowl = 0;
        nextDelayMs = Math.max(isFirst ? 4400 : 4000, Math.round(curBaseMs * (isFirst ? 2.35 : 2.2)));
      } else {
        const breathVel = this.breathParity % 2 === 0 ? 0.84 : 0.70;
        this.breathParity += 1;
        if (this.soundEngine.soundOn && this.fishVolume > 0.01) {
          this._playSoftSleepMokugyo(breathVel);
          this.onFishPulse?.();
        }
        this.fishBeatsSinceBowl += 1;
      }

      if (this.fishSlowDown && this.effectiveBpm > 22) {
        this.effectiveBpm = Math.max(22, this.effectiveBpm - 0.14);
      }

      this._scheduleNextSleepBeat(false, nextDelayMs);
    }, delayMs);
  }

  _playSoftSleepMokugyo(breathVel = 0.78) {
    if (!this.soundEngine.ctx || !this.busGain) return;
    this.soundEngine.playRealMokugyo(this.fishProfile, {
      velocity: this.fishVolume * breathVel,
      softSleep: true,
      targetNode: this.busGain,
    });
  }

  _playSoftSleepBowl(velScale = 0.82) {
    if (!this.soundEngine.ctx || !this.busGain) return;
    this.soundEngine.playAlmsBowlNote(this.bowlProfile, null, {
      durationSec: 9.0,
      velocity: this.bowlVolume * velScale,
      softSleep: true,
      targetNode: this.busGain,
    });
  }

  // ==================== CONTINUOUS BEDS (STRICTLY WHISPER-QUIET — ZERO LOUD WIND!) ====================
  _syncSceneLayers({ forceRebuild = false, rebuildPurr = false } = {}) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    const prof = getSceneAsmrProfile(this.sceneId);
    const validKeys = new Set(prof.layers.map((l) => `${this.sceneId}:${l.id}`));

    for (const [key, grp] of this.layerGroups.entries()) {
      if (forceRebuild || !validKeys.has(key) || (rebuildPurr && grp.kind === 'cat_purr')) {
        this._disposeGroup(grp);
        this.layerGroups.delete(key);
      }
    }

    for (const layer of prof.layers) {
      const key = `${this.sceneId}:${layer.id}`;
      const vol = this._getLayerVol(layer);
      const scale = layer.synth?.scale ?? 0;

      // Pure event-driven layers (scale === 0) need ZERO continuous noise bed!
      if (vol <= 0.005 || scale <= 0.001) {
        if (this.layerGroups.has(key)) {
          this._disposeGroup(this.layerGroups.get(key));
          this.layerGroups.delete(key);
        }
        continue;
      }

      if (!this.layerGroups.has(key)) {
        const built = this._buildLayerNode(layer, vol);
        if (built) this.layerGroups.set(key, built);
      } else {
        const grp = this.layerGroups.get(key);
        grp.gain.gain.setTargetAtTime(vol * grp.scale, ctx.currentTime, 0.14);
      }
    }
  }

  _getFoleyBuffer(key, builder) {
    if (this.foleyCache.has(key)) return this.foleyCache.get(key);
    const ctx = this.soundEngine.ctx;
    if (!ctx) return null;
    const buf = builder(ctx);
    this.foleyCache.set(key, buf);
    return buf;
  }

  _buildLayerNode(layer, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return null;

    const s = layer.synth || {};
    const kind = s.kind || 'rain';
    const scale = s.scale ?? 0.18;
    const nodes = [];
    const gain = ctx.createGain();

    if (kind === 'cat_purr') {
      // Bioacoustic living cat purr buffer (asymmetric inhale/exhale glottal pulse trains + chest/throat/nasal formants)
      const buf = this._getFoleyBuffer(`purr:${this.catId}`, (c) => createRealisticCatPurrBuffer(c, this.catId));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 1.2);
      nodes.push(src);
    } else if (kind === 'hearth') {
      // 4-layer physically modeled wood combustion buffer (organic flame licks + micro-sizzle + clustered dry wood snaps)
      const variant = s.fireVariant || 'hearth';
      const buf = this._getFoleyBuffer(`fire:${variant}`, (c) => createRealisticFireBuffer(c, variant));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'rain' || kind === 'thunder') {
      // Sample-accurate raindrop patter impacts (NOT flat bandpass noise!)
      const surface = s.surface || 'glass';
      const buf = this._getFoleyBuffer(`rain:${surface}`, (c) => createRealisticRainBuffer(c, surface));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 1.8);
      nodes.push(src);
    } else if (kind === 'water_brook' || kind === 'water_lap') {
      // Minnaert micro-bubble brook & organic wave lap buffer
      const mode = kind === 'water_brook' ? 'brook' : 'lap';
      const buf = this._getFoleyBuffer(`water:${mode}`, (c) => createRealisticWaterBuffer(c, mode));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'vinyl') {
      // Authentic 33 1/3 RPM vinyl dust ticks & subtle turntable warmth
      const buf = this._getFoleyBuffer('vinyl:33', (c) => createRealisticVinylBuffer(c));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'cup_clink') {
      // Simmering kettle / espresso micro-bubbles & gentle steam
      const cf = Math.round(s.steamFreq || 2200);
      const buf = this._getFoleyBuffer(`simmer:${cf}`, (c) => createRealisticSimmerBuffer(c, cf));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'sand_whisper') {
      // Organic intermittent granular rustle with silent gaps (zero steady wind hiss!)
      const cf = Math.round(s.freq || 1650);
      const buf = this._getFoleyBuffer(`rustle:${cf}`, (c) => createRealisticRustleBuffer(c, cf));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain);
      src.start(ctx.currentTime, Math.random() * 2.0);
      nodes.push(src);
    } else if (kind === 'harmonic_pad') {
      // Warm meditative temple fifth drone
      const o1 = ctx.createOscillator();
      o1.type = 'sine';
      o1.frequency.value = s.f1 || 110;
      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.value = s.f2 || 164.81;
      const o3 = ctx.createOscillator();
      o3.type = 'sine';
      o3.frequency.value = (s.f1 || 110) * 2.003;

      const g2 = ctx.createGain();
      g2.gain.value = 0.55;
      const g3 = ctx.createGain();
      g3.gain.value = 0.25;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12;
      const lg = ctx.createGain();
      lg.gain.value = 0.22;
      const amp = ctx.createGain();
      amp.gain.value = 0.72;
      lfo.connect(lg);
      lg.connect(amp.gain);

      o1.connect(amp);
      o2.connect(g2);
      g2.connect(amp);
      o3.connect(g3);
      g3.connect(amp);
      amp.connect(gain);

      o1.start();
      o2.start();
      o3.start();
      lfo.start();
      nodes.push(o1, o2, o3, lfo);
    } else {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = s.freq || 960;
      filter.Q.value = s.q || 0.9;
      src.connect(filter);
      filter.connect(gain);
      src.start();
      nodes.push(src);
    }

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(vol * scale, ctx.currentTime, 0.30);
    gain.connect(this.busGain);
    return { gain, nodes, scale, kind };
  }

  // ==================== RHYTHMIC CLOCK PENDULUM LOOPS (HOME & VERSAILLES) ====================
  _clearClockLoops() {
    this.clockTimers.forEach((id) => clearInterval(id));
    this.clockTimers = [];
  }

  _rebuildClockLoops() {
    this._clearClockLoops();
    if (!this.ambientActive) return;
    const prof = getSceneAsmrProfile(this.sceneId);
    for (const layer of prof.layers) {
      if (layer.synth?.kind === 'clock') {
        const s = layer.synth;
        const id = window.setInterval(() => {
          if (!this.ambientActive || !this.soundEngine.soundOn) return;
          const vol = this._getLayerVol(layer);
          if (vol <= 0.02) return;
          const isTick = this.clockParity % 2 === 0;
          this.clockParity += 1;
          this._playClockTick(isTick ? s.tickFreq : s.tockFreq, s.bodyFreq || 420, vol * (s.scale || 0.24), isTick);
        }, s.intervalMs || 1000);
        this.clockTimers.push(id);
      }
    }
  }

  // ==================== SIGNATURE FOLEY & MUSICAL EVENT LOOPS ====================
  _clearEventLoops() {
    this.eventTimers.forEach((id) => clearInterval(id));
    this.eventTimers = [];
  }

  _startEventLoops() {
    this._clearEventLoops();

    // 1) Organic nature & indoor foley: raindrops, crickets, frogs, porcelain cup clinks, occasional dry log pops (~1.35s)
    // (Continuous fireplace crackles & vinyl dust run natively inside their sample-accurate stereo buffers!)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.03) continue;
          const s = layer.synth || {};
          if (s.logPopRate && Math.random() < s.logPopRate) {
            // Random sub-second offset so occasional dry log cracks never feel quantized to a grid!
            const jitterMs = Math.floor(Math.random() * 950);
            window.setTimeout(() => {
              if (this.ambientActive && this.soundEngine.soundOn) {
                this._playWoodLogPop(vol * (s.logPopGain || 0.26));
              }
            }, jitterMs);
          }
          if (s.dripRate && Math.random() < s.dripRate) {
            const jitterMs = Math.floor(Math.random() * 750);
            window.setTimeout(() => {
              if (this.ambientActive && this.soundEngine.soundOn) {
                this._playWaterDrop(vol * (s.dripGain || 0.11));
              }
            }, jitterMs);
          }
          if (s.cricketRate && Math.random() < s.cricketRate) {
            this._playNightCricket(vol * (s.cricketGain || 0.08), s.cricketFreq || 4250);
          }
          if (s.frogRate && Math.random() < s.frogRate * 0.45) {
            this._playFrogCroak(vol * (s.frogGain || 0.14));
          }
          if (s.clinkRate && Math.random() < s.clinkRate * 0.42) {
            this._playPorcelainClink(s.clinkFreq || 2150, vol * (s.clinkGain || 0.14));
          }
        }
      }, 1350)
    );

    // 2) Recognizable scene signatures: koto/guqin/oud/guitar/marimba/harp/piano, Rhodes, chimes, bamboo, birds, owl, thunder (~2.85s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.03) continue;
          const s = layer.synth || {};
          if (s.kind === 'plucked' && Math.random() < (s.rate || 0.65)) {
            this._playPluckedPhrase(s.timbre, s.notes, vol * (s.gain || 0.16));
          }
          if (s.kind === 'highway_pass' && Math.random() < (s.passRate || 0.42)) {
            this._playHighwayPassBy(vol * (s.passGain || 0.30));
          }
          if (s.chimeRate && Math.random() < s.chimeRate) {
            this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.12), s.chimeDecay || 2.3, s.chimeCluster, s.material || 'bronze');
          }
          if (s.bambooRate && Math.random() < s.bambooRate) {
            this._playBambooClack(vol * (s.bambooGain || 0.30));
          }
          if (s.birdRate && Math.random() < s.birdRate) {
            this._playBirdCall(s.birdStyle || 'valley', vol * (s.birdGain || 0.11));
          }
          if (s.owlRate && Math.random() < s.owlRate) {
            this._playOwlHoot(s.owlFreq || 360, vol * (s.owlGain || 0.14));
          }
          if (s.thunderRate && Math.random() < s.thunderRate) {
            this._playDistantThunder(vol * (s.thunderGain || 0.34));
          }
        }
      }, 2850)
    );
  }

  _connectStereo(node, panVal, withReverb = false) {
    const ctx = this.soundEngine.ctx;
    let out = node;
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.7, Math.min(0.7, panVal));
      node.connect(panner);
      out = panner;
    }
    out.connect(this.busGain);
    if (withReverb && this.soundEngine.roomSend) {
      const send = ctx.createGain();
      send.gain.value = 0.26;
      out.connect(send);
      send.connect(this.soundEngine.roomSend);
    }
  }

  // ==================== PHYSICALLY-MODELED FOLEY & MUSICAL SYNTHESIZERS ====================

  // Helper: brief broadband dry micro-transient impulse (used for mechanical clicks, ceramic taps, wood snaps, stone strikes)
  _spawnDryImpulse(t, durSec, hpFreq, lpFreq, gainVal, pan, withReverb = false) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const len = Math.max(24, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / Math.max(2, len * 0.22));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = hpFreq;
    hp.Q.value = 0.7;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = lpFreq;
    lp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = gainVal;
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    this._connectStereo(g, pan, withReverb);
    src.start(t);
  }

  // Real wooden mechanical clock: anchor-escapement double-click + damped hardwood cabinet resonance
  _playClockTick(freq, bodyFreq, vol, isTick) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = isTick ? -0.14 : 0.14;
    const gainScale = vol * (isTick ? 1.0 : 0.80);

    // 1) Primary pallet release click + secondary 9ms escape-tooth lock click
    this._spawnDryImpulse(now, 0.0045, 1400, 7200, gainScale * 0.72, pan);
    this._spawnDryImpulse(now + 0.0095, 0.0035, 1800, 7600, gainScale * 0.34, pan);

    // 2) Short damped wooden cabinet modes (zero pitch-sweep synth blip!)
    const modes = [
      { f: freq, a: 0.42, d: 0.022 },
      { f: bodyFreq * (isTick ? 1.06 : 0.94), a: 0.52, d: 0.036 },
    ];
    modes.forEach(({ f, a, d }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, now);
      g.gain.linearRampToValueAtTime(gainScale * a, now + 0.0018);
      g.gain.exponentialRampToValueAtTime(0.0003, now + d);
      osc.connect(g);
      this._connectStereo(g, pan);
      osc.start(now);
      osc.stop(now + d + 0.01);
    });
  }

  // Real porcelain/ceramic teacup clink: crisp ceramic contact tap + 3 short-decay inharmonic rim modes
  _playPorcelainClink(baseFreq, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.85;
    const hits = Math.random() < 0.45 ? 2 : 1;

    for (let h = 0; h < hits; h++) {
      const t = now + h * (0.095 + Math.random() * 0.05);
      const hitGain = vol * (h === 0 ? 1.0 : 0.52);
      const f = baseFreq * (0.95 + Math.random() * 0.10);

      // Crisp 1.8 ms hard-ceramic contact click
      this._spawnDryImpulse(t, 0.0022, 3200, 11000, hitGain * 0.65, pan, true);

      // 3 authentic porcelain rim modes with realistic ceramic damping (short, crisp — not a long metal bell!)
      [
        { ratio: 1.0, amp: 0.65, dec: 0.115 },
        { ratio: 2.54, amp: 0.34, dec: 0.068 },
        { ratio: 4.08, amp: 0.16, dec: 0.036 },
      ].forEach(({ ratio, amp, dec }) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f * ratio;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(hitGain * amp, t + 0.0018);
        g.gain.exponentialRampToValueAtTime(0.0003, t + dec);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + dec + 0.02);
      });
    }
  }

  _playPluckedPhrase(timbre = 'harp', notes = [261.63, 329.63, 392.0], vol = 0.16) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !notes?.length) return;
    const now = ctx.currentTime;
    const count = timbre === 'guqin' ? 1 + (Math.random() < 0.45 ? 1 : 0) : 2 + Math.floor(Math.random() * 2);
    const stepSec = timbre === 'harp' ? 0.23 : timbre === 'guqin' ? 0.68 : timbre === 'marimba' ? 0.30 : 0.36;
    const baseIdx = Math.floor(Math.random() * notes.length);
    const pan = (Math.random() - 0.5) * 0.78;

    for (let i = 0; i < count; i++) {
      const idx = Math.max(0, Math.min(notes.length - 1, baseIdx + (Math.random() < 0.65 ? i : -i)));
      const freq = notes[idx];
      const t = now + i * stepSec;
      this._playSinglePluck(timbre, freq, vol * (1 - i * 0.12), t, pan + i * 0.08);
    }
  }

  _playSinglePluck(timbre, freq, vol, t, pan) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    // Karplus-Strong physical waveguide strings for Koto, Guqin, Oud, Guitar, and Harp!
    if (timbre === 'koto' || timbre === 'guqin' || timbre === 'oud' || timbre === 'guitar' || timbre === 'harp') {
      const key = `${timbre}:${Math.round(freq * 10)}`;
      let buf = this.pluckCache.get(key);
      if (!buf) {
        buf = createKarplusPluckBuffer(ctx, freq, timbre);
        if (this.pluckCache.size > 96) this.pluckCache.clear();
        this.pluckCache.set(key, buf);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      // Subtle organic pitch/velocity micro-variation
      src.playbackRate.value = 0.9985 + Math.random() * 0.003;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol * 0.95, t);
      src.connect(g);
      this._connectStereo(g, pan, true);
      src.start(t);
      return;
    }

    if (timbre === 'marimba') {
      // Realistic rubber-mallet rosewood bar: soft mallet thump + tuned fundamental + fast-decaying 4x arch overtone
      this._spawnDryImpulse(t, 0.008, 180, 1400, vol * 0.42, pan, true);
      [
        { ratio: 1.0, amp: 0.92, dec: 0.58 },
        { ratio: 3.98, amp: 0.24, dec: 0.15 },
        { ratio: 9.2, amp: 0.06, dec: 0.045 },
      ].forEach(({ ratio, amp, dec }) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq * ratio;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(vol * amp, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0003, t + dec);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + dec + 0.03);
      });
      return;
    }

    // Warm felt-hammer upright Parisian piano: soft hammer thump + 4 piano partials with realistic inharmonicity & decay
    this._spawnDryImpulse(t, 0.010, 140, 1100, vol * 0.26, pan, true);
    const partials = [
      { ratio: 1.0, amp: 0.72, dec: 2.3 },
      { ratio: 2.0014, amp: 0.34, dec: 1.45 },
      { ratio: 3.004, amp: 0.15, dec: 0.85 },
      { ratio: 4.009, amp: 0.06, dec: 0.42 },
    ];
    partials.forEach(({ ratio, amp, dec }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * ratio;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol * amp, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0003, t + dec);
      osc.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      osc.stop(t + dec + 0.04);
    });
  }

  // Distant midnight Route 66 cruiser passing outside the diner window (stereo Doppler tire roll + muted low engine hum)
  _playHighwayPassBy(vol = 0.30) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.noiseBuffer || !this.brownBuffer) return;
    const now = ctx.currentTime;
    const dur = 4.2 + Math.random() * 1.4;
    const peakT = dur * 0.46;
    const dir = Math.random() < 0.5 ? 1 : -1;

    // Shared stereo Doppler panner sweeping smoothly across the diner window
    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.0004, now);
    outGain.gain.linearRampToValueAtTime(vol, now + peakT);
    outGain.gain.exponentialRampToValueAtTime(0.0004, now + dur);

    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(-0.68 * dir, now);
      panner.pan.linearRampToValueAtTime(0.68 * dir, now + dur);
      outGain.connect(panner);
      panner.connect(this.busGain);
    } else {
      outGain.connect(this.busGain);
    }

    // 1) Muted tire-on-asphalt whisper with natural Doppler downward pitch glide (heard through diner glass)
    const tireSrc = ctx.createBufferSource();
    tireSrc.buffer = this.noiseBuffer;
    tireSrc.loop = true;
    const tireBp = ctx.createBiquadFilter();
    tireBp.type = 'bandpass';
    tireBp.frequency.setValueAtTime(640, now);
    tireBp.frequency.exponentialRampToValueAtTime(490, now + peakT);
    tireBp.frequency.exponentialRampToValueAtTime(310, now + dur);
    tireBp.Q.value = 1.1;
    const tireG = ctx.createGain();
    tireG.gain.value = 0.58;
    tireSrc.connect(tireBp);
    tireBp.connect(tireG);
    tireG.connect(outGain);
    tireSrc.start(now, Math.random() * 2.0);
    tireSrc.stop(now + dur + 0.1);

    // 2) Warm distant cruiser low-end body rumble (Doppler 125 Hz -> 72 Hz, zero harsh buzz)
    const engSrc = ctx.createBufferSource();
    engSrc.buffer = this.brownBuffer;
    engSrc.loop = true;
    const engLp = ctx.createBiquadFilter();
    engLp.type = 'lowpass';
    engLp.frequency.setValueAtTime(125, now);
    engLp.frequency.exponentialRampToValueAtTime(98, now + peakT);
    engLp.frequency.exponentialRampToValueAtTime(68, now + dur);
    const engG = ctx.createGain();
    engG.gain.value = 0.72;
    engSrc.connect(engLp);
    engLp.connect(engG);
    engG.connect(outGain);
    engSrc.start(now, Math.random() * 2.0);
    engSrc.stop(now + dur + 0.1);
  }

  _playChimeEvent(notes, vol, decay = 2.3, cluster = false, material = 'bronze') {
    const list = notes || [587.33, 659.25, 880.0, 1046.5];
    const count = cluster ? 2 + Math.floor(Math.random() * 2) : 1;
    const now = this.soundEngine.ctx?.currentTime;
    if (now === undefined) return;
    const basePan = (Math.random() - 0.5) * 0.9;
    for (let i = 0; i < count; i++) {
      const f = list[Math.floor(Math.random() * list.length)];
      this._playWhisperChime(f, vol * (1 - i * 0.18), decay, now + i * (0.14 + Math.random() * 0.14), basePan + i * 0.1, material);
    }
  }

  _playWhisperChime(freq, vol, decay = 2.4, startTime = null, pan = null, material = 'bronze') {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = startTime ?? ctx.currentTime;
    const p = pan ?? (Math.random() - 0.5) * 1.1;

    // Tiny soft glass/metal clapper tap at attack
    this._spawnDryImpulse(now, 0.0025, material === 'glass' ? 4200 : 2200, 11000, vol * 0.28, p, true);

    const partials =
      material === 'glass'
        ? [
            { r: 1.0, a: 0.78, d: decay },
            { r: 2.38, a: 0.24, d: decay * 0.55 },
            { r: 4.15, a: 0.09, d: decay * 0.28 },
          ]
        : [
            { r: 1.0, a: 0.78, d: decay },
            { r: 2.756, a: 0.24, d: decay * 0.58 },
            { r: 5.404, a: 0.08, d: decay * 0.26 },
          ];

    partials.forEach(({ r, a, d }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * r;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, now);
      g.gain.linearRampToValueAtTime(vol * a, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0003, now + d);
      osc.connect(g);
      this._connectStereo(g, p, true);
      osc.start(now);
      osc.stop(now + d + 0.06);
    });
  }

  // Occasional dry wood log crack / resin split (supplements the continuous 4-layer fire buffer)
  // Uses broadband highpass impulse + damped wood body thud (ZERO tonal bandpass ring!)
  _playWoodLogPop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.9;

    // 1) Sharp dry fiber snap (2-3.8 ms broadband highpass)
    this._spawnDryImpulse(now, 0.0026 + Math.random() * 0.0018, 2200 + Math.random() * 2000, 11500, vol * 0.85, pan);

    // 2) Short dull wooden body thud underneath (360-680 Hz, 12 ms decay)
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const fWood = 360 + Math.random() * 320;
    osc.frequency.setValueAtTime(fWood, now);
    osc.frequency.exponentialRampToValueAtTime(fWood * 0.72, now + 0.012);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol * 0.26, now + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 0.016);
    osc.connect(g);
    this._connectStereo(g, pan);
    osc.start(now);
    osc.stop(now + 0.022);

    // 3) 45% chance of a tiny secondary splinter snap 18-55 ms later
    if (Math.random() < 0.45) {
      this._spawnDryImpulse(now + 0.018 + Math.random() * 0.036, 0.0018, 2800, 12000, vol * 0.45, pan + 0.08);
    }
  }

  // Real physical Minnaert water drop: tiny 2ms splash tap + fast 22ms damped bubble resonance (zero cartoon slow bloop!)
  _playWaterDrop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;

    // 1) Microscopic water-surface impact splash (2.5 ms)
    this._spawnDryImpulse(now, 0.0025, 2400, 9000, vol * 0.34, pan, true);

    // 2) Fast true Minnaert air-cavity bubble plink (18-28 ms)
    const fStart = 920 + Math.random() * 880;
    const dur = 0.020 + Math.random() * 0.014;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, now + 0.002);
    osc.frequency.exponentialRampToValueAtTime(fStart * 1.34, now + 0.002 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now + 0.002);
    g.gain.linearRampToValueAtTime(vol * 0.72, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 0.002 + dur + 0.012);
    osc.connect(g);
    this._connectStereo(g, pan, true);
    osc.start(now + 0.002);
    osc.stop(now + 0.002 + dur + 0.02);
  }

  // Real evening cricket: wing-stridulation 48Hz pulse-train AM on 4.1-4.5 kHz carrier + subtle 2nd harmonic!
  _playNightCricket(vol, centerFreq = 4250) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.25;
    const baseF = centerFreq + (Math.random() - 0.5) * 280;
    const chirps = 3 + Math.floor(Math.random() * 2);
    const stridRate = 45 + Math.random() * 8; // Real Gryllus wing-tooth rub rate (~48 Hz)!

    for (let i = 0; i < chirps; i++) {
      const t = now + i * 0.095;
      const chirpDur = 0.068;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseF;
      const h2 = ctx.createOscillator();
      h2.type = 'sine';
      h2.frequency.value = baseF * 2.0;
      const h2g = ctx.createGain();
      h2g.gain.value = 0.14;

      // Rapid 48Hz stridulation amplitude pulses inside each chirp!
      const amOsc = ctx.createOscillator();
      amOsc.type = 'sine';
      amOsc.frequency.value = stridRate;
      const amDepth = ctx.createGain();
      amDepth.gain.value = 0.48;
      const amAmp = ctx.createGain();
      amAmp.gain.value = 0.52;
      amOsc.connect(amDepth);
      amDepth.connect(amAmp.gain);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0004, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.008);
      env.gain.setValueAtTime(vol * 0.9, t + chirpDur - 0.015);
      env.gain.exponentialRampToValueAtTime(0.0004, t + chirpDur);

      osc.connect(amAmp);
      h2.connect(h2g);
      h2g.connect(amAmp);
      amAmp.connect(env);
      this._connectStereo(env, pan, true);

      osc.start(t);
      h2.start(t);
      amOsc.start(t);
      osc.stop(t + chirpDur + 0.01);
      h2.stop(t + chirpDur + 0.01);
      amOsc.stop(t + chirpDur + 0.01);
    }
  }

  // Real pond frog: 34 Hz vocal-sac pulse-click train through dual resonant vocal-sac formants (480Hz + 1120Hz)
  _playFrogCroak(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const sr = ctx.sampleRate;
    const croaks = Math.random() < 0.7 ? 2 : 1;

    for (let c = 0; c < croaks; c++) {
      const t0 = now + c * 0.27;
      const dur = 0.16 + Math.random() * 0.04;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);

      // Pulse train of vocal-cord flaps at ~32-40 Hz (slight rise)
      const pulseHz = 31 + Math.random() * 8;
      let t = 0.008;
      while (t < dur - 0.012) {
        const u = t / dur;
        const env = Math.sin(u * Math.PI);
        const pos = Math.floor(t * sr);
        const pw = Math.floor(sr * 0.006);
        for (let j = 0; j < pw && pos + j < len; j++) {
          const pu = j / pw;
          d[pos + j] += Math.sin(pu * Math.PI) * (1 - 0.4 * pu) * env;
        }
        t += 1 / (pulseHz * (0.92 + 0.24 * u));
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Dual resonant frog vocal-sac formants
      const f1 = ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(440 + Math.random() * 60, t0);
      f1.frequency.exponentialRampToValueAtTime(580 + Math.random() * 70, t0 + dur);
      f1.Q.value = 5.2;

      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 1120 + Math.random() * 140;
      f2.Q.value = 4.5;

      const g1 = ctx.createGain();
      g1.gain.value = vol * 2.2;
      const g2 = ctx.createGain();
      g2.gain.value = vol * 0.85;

      src.connect(f1);
      src.connect(f2);
      f1.connect(g1);
      f2.connect(g2);
      this._connectStereo(g1, pan, true);
      this._connectStereo(g2, pan, true);
      src.start(t0);
    }
  }

  // Real night owl: hollow fundamental + subtle breathy air turbulence + natural attack scoop & soft vocal tremor
  _playOwlHoot(baseFreq = 360, vol = 0.14) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.0;

    // Classic gentle "hoo... hoo-hooo"
    const pattern = [
      { dt: 0, dur: 0.30, f: baseFreq },
      { dt: 0.46, dur: 0.58, f: baseFreq * 0.91 },
    ];
    pattern.forEach(({ dt, dur, f }) => {
      const t = now + dt;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      // Natural breathy scoop up into note, then gentle downward sigh
      osc.frequency.setValueAtTime(f * 0.94, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.02, t + 0.055);
      osc.frequency.exponentialRampToValueAtTime(f * 0.95, t + dur);

      // Gentle 5.5 Hz organic vocal tremor
      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 5.5;
      const vibG = ctx.createGain();
      vibG.gain.value = 3.5;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0003, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.065);
      g.gain.setValueAtTime(vol * 0.85, t + dur * 0.62);
      g.gain.exponentialRampToValueAtTime(0.0003, t + dur);

      osc.connect(g);
      this._connectStereo(g, pan, true);

      // Breathy air turbulence through owl's syrinx (makes it sound genuinely alive, not a flute synth!)
      if (this.noiseBuffer) {
        const air = ctx.createBufferSource();
        air.buffer = this.noiseBuffer;
        air.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = f * 1.6;
        bp.Q.value = 3.2;
        const ag = ctx.createGain();
        ag.gain.setValueAtTime(0.0002, t);
        ag.gain.linearRampToValueAtTime(vol * 0.34, t + 0.06);
        ag.gain.exponentialRampToValueAtTime(0.0002, t + dur);
        air.connect(bp);
        bp.connect(ag);
        this._connectStereo(ag, pan, true);
        air.start(t);
        air.stop(t + dur + 0.04);
      }

      osc.start(t);
      vib.start(t);
      osc.stop(t + dur + 0.05);
      vib.stop(t + dur + 0.05);
    });
  }

  // Real Kyoto bamboo shishi-odoshi: dry wood-on-stone contact transient + 3 hollow cylindrical bamboo tube modes + bounce
  _playBambooClack(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.85;

    [
      { dt: 0, gm: 1.0, scaleF: 1.0 },
      { dt: 0.135, gm: 0.34, scaleF: 1.05 },
    ].forEach(({ dt, gm, scaleF }) => {
      const t = now + dt;
      const gHit = vol * gm;

      // 1) Crisp bamboo-on-wet-stone contact click (2.8 ms)
      this._spawnDryImpulse(t, 0.0032, 950, 5600, gHit * 0.62, pan, true);

      // 2) Three hollow cylindrical bamboo tube resonant modes
      [
        { f: 485 * scaleF, amp: 0.78, dec: 0.135 },
        { f: 1120 * scaleF, amp: 0.42, dec: 0.085 },
        { f: 1860 * scaleF, amp: 0.16, dec: 0.045 },
      ].forEach(({ f, amp, dec }) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * 1.03, t);
        osc.frequency.exponentialRampToValueAtTime(f, t + 0.015);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(gHit * amp, t + 0.0022);
        g.gain.exponentialRampToValueAtTime(0.0003, t + dec);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + dec + 0.02);
      });
    });
  }

  // Real distant rolling thunder: multi-echo canyon/cloud rumble surges with organic amplitude roughness
  _playDistantThunder(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.brownBuffer) return;
    const now = ctx.currentTime;
    const basePan = (Math.random() - 0.5) * 0.7;

    // 3 overlapping rolling echoes at staggered times, panning slightly across the horizon
    const rolls = [
      { dt: 0.0, peakT: 0.32, dur: 2.6, f0: 145, f1: 58, gain: 0.85, pan: basePan },
      { dt: 0.78, peakT: 0.45, dur: 3.1, f0: 112, f1: 46, gain: 1.0, pan: basePan * 0.4 },
      { dt: 1.75, peakT: 0.65, dur: 3.4, f0: 84, f1: 38, gain: 0.62, pan: -basePan * 0.6 },
    ];
    rolls.forEach(({ dt, peakT, dur, f0, f1, gain: gm, pan }) => {
      const t = now + dt;
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(f0, t);
      lp.frequency.exponentialRampToValueAtTime(f1, t + dur);

      // Rough cloud-scatter flutter (~4.5 Hz)
      const rough = ctx.createOscillator();
      rough.type = 'sine';
      rough.frequency.value = 3.8 + Math.random() * 2.4;
      const rg = ctx.createGain();
      rg.gain.value = 0.24;
      const ramp = ctx.createGain();
      ramp.gain.value = 0.76;
      rough.connect(rg);
      rg.connect(ramp.gain);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol * gm, t + peakT);
      g.gain.exponentialRampToValueAtTime(0.0004, t + dur);

      src.connect(lp);
      lp.connect(ramp);
      ramp.connect(g);
      this._connectStereo(g, pan);
      src.start(t, Math.random() * 2.0);
      rough.start(t);
      src.stop(t + dur + 0.1);
      rough.stop(t + dur + 0.1);
    });
  }

  // Real syrinx birdsong: smooth S-curve glides + subtle rapid FM vibrato + soft 2nd harmonic (never a bare sine beep!)
  _playBirdCall(style = 'valley', vol = 0.11) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;

    const playSyllable = (t, dur, fStart, fMid, fEnd, vibHz, vibDepth, amp) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(fMid, t + dur * 0.42);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

      // Soft 2nd syrinx harmonic for natural brightness
      const h2 = ctx.createOscillator();
      h2.type = 'sine';
      h2.frequency.setValueAtTime(fStart * 2, t);
      h2.frequency.exponentialRampToValueAtTime(fMid * 2, t + dur * 0.42);
      h2.frequency.exponentialRampToValueAtTime(fEnd * 2, t + dur);
      const h2g = ctx.createGain();
      h2g.gain.value = 0.11;

      if (vibHz > 0) {
        const vib = ctx.createOscillator();
        vib.type = 'sine';
        vib.frequency.value = vibHz;
        const vg = ctx.createGain();
        vg.gain.value = vibDepth;
        vib.connect(vg);
        vg.connect(osc.frequency);
        vib.start(t);
        vib.stop(t + dur + 0.04);
      }

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0003, t);
      g.gain.linearRampToValueAtTime(amp, t + Math.min(0.04, dur * 0.25));
      g.gain.setValueAtTime(amp * 0.85, t + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0003, t + dur);

      osc.connect(g);
      h2.connect(h2g);
      h2g.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      h2.start(t);
      osc.stop(t + dur + 0.04);
      h2.stop(t + dur + 0.04);
    };

    if (style === 'warbler') {
      // Authentic Japanese Uguisu ("Hooo... hokekyo!") with delicate syrinx vibrato
      playSyllable(now, 0.36, 1520, 1580, 1540, 12, 18, vol * 0.82);
      playSyllable(now + 0.44, 0.12, 2320, 2060, 1860, 26, 35, vol);
      playSyllable(now + 0.59, 0.19, 2520, 2240, 1920, 30, 48, vol * 0.92);
    } else if (style === 'tropical') {
      // Two bright rising garden songbird trills
      playSyllable(now, 0.15, 1820, 2380, 2220, 28, 42, vol * 0.9);
      playSyllable(now + 0.21, 0.17, 2080, 2760, 2580, 32, 52, vol);
    } else {
      // Jiangnan misty valley thrush call
      const f0 = 1580 + Math.random() * 240;
      playSyllable(now, 0.38, f0, f0 * 1.28, f0 * 0.92, 18, 28, vol);
      if (Math.random() < 0.65) {
        playSyllable(now + 0.46, 0.22, f0 * 1.15, f0 * 1.38, f0 * 1.06, 24, 34, vol * 0.8);
      }
    }
  }

  _disposeGroup(group) {
    if (!group) return;
    const ctx = this.soundEngine.ctx;
    if (group.gain && ctx) {
      try {
        group.gain.gain.cancelScheduledValues(ctx.currentTime);
        group.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      } catch {
        // Ignore already-closed context
      }
    }
    setTimeout(() => {
      (group.nodes || []).forEach((n) => {
        try {
          n.stop?.();
        } catch {
          // Already stopped
        }
        try {
          n.disconnect?.();
        } catch {
          // Already disconnected
        }
      });
      try {
        group.gain?.disconnect?.();
      } catch {
        // Ignore
      }
    }, 380);
  }
}
