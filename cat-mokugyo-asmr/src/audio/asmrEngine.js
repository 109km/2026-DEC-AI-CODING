import {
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
//   - 13 Unmistakable Per-Scene Soundscapes: 100% pure non-musical environmental foley (ZERO competing background
//     music, keyboards, or melodies!) so the Wooden Fish & Alms Bowl are always the sole musical voices.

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
        synth: { kind: 'clock', clockRate: 1.12, intervalMs: 1000, tickFreq: 1180, tockFreq: 920, bodyFreq: 440, scale: 0.42 },
      },
      {
        id: 'cozy_hearth',
        emoji: '🔥',
        name: { en: 'Fireplace Crackles', zh: '壁炉噼啪' },
        desc: { en: 'Warm, quiet indoor fireplace embers & soft dry wood pops', zh: '温暖沉静的室内壁炉炭火与轻柔木柴噼啪声' },
        defaultVol: 0.58,
        synth: { kind: 'hearth', fireVariant: 'indoor_hearth', scale: 0.44, logPopRate: 0.24, logPopGain: 0.28 },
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
        defaultVol: 0.44,
        synth: { kind: 'chimes', material: 'glass', scale: 0, chimeRate: 0.34, chimeGain: 0.085, chimeDecay: 1.8, chimeCluster: false, chimeNotes: [1480, 1790, 2140] },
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
    desc: { en: 'Wooden boat hull creaks, river oar ripples, soft shrine wind-bell & night frogs', zh: '画舫木舟轻吱、夜河桨波、微风小铜铃与河畔蛙鸣' },
    layers: [
      {
        id: 'boat_creak',
        emoji: '🪵',
        name: { en: 'Wooden Boat Hull', zh: '木舟船身轻吱' },
        desc: { en: 'Cozy cedar riverboat planks creaking gently on calm water', zh: '木质画舫随夜河水波轻摇的温润木船声' },
        defaultVol: 0.56,
        synth: { kind: 'wood_creak', scale: 0, creakRate: 0.46, creakGain: 0.24 },
      },
      {
        id: 'boat_oar',
        emoji: '🚣',
        name: { en: 'River Boat & Oar', zh: '画舫水桨' },
        desc: { en: 'Gentle rhythmic wooden oar splashes & lantern-lit ripples', zh: '木舟慢划夜河的温柔水波与桨声' },
        defaultVol: 0.62,
        synth: { kind: 'water_lap', scale: 0.25, dripRate: 0.36, dripGain: 0.10 },
      },
      {
        id: 'lantern_bells',
        emoji: '🏮',
        name: { en: 'Lantern Breeze Bell', zh: '花灯风铃' },
        desc: { en: 'Occasional soft brass bell swayed gently by the river breeze', zh: '河风拂过灯笼时偶尔轻响的一声小铜铃' },
        defaultVol: 0.38,
        synth: { kind: 'chimes', material: 'bronze', scale: 0, chimeRate: 0.30, chimeGain: 0.08, chimeDecay: 1.5, chimeCluster: false, chimeNotes: [980, 1180] },
      },
      {
        id: 'river_frogs',
        emoji: '🐸',
        name: { en: 'Riverside Frogs & Crickets', zh: '河畔蛙虫' },
        desc: { en: 'Peaceful spring evening frogs & soft riverbank crickets', zh: '春夜水岸间舒缓起伏的蛙声与虫鸣' },
        defaultVol: 0.52,
        synth: { kind: 'frog_crickets', frogRate: 0.48, frogGain: 0.14, cricketRate: 0.54, cricketGain: 0.075, cricketFreq: 4200 },
      },
    ],
  },
  cn_teahouse: {
    emoji: '🏞️',
    name: { en: 'Jiangnan Misty Lake', zh: '江南青花茶亭' },
    desc: { en: 'Hot tea pouring, simmering teapot & celadon cups, misty birds & bamboo rain', zh: '清泉注茶、煮茶微沸盏响、烟雨山鸟与乌篷细雨' },
    layers: [
      {
        id: 'tea_pour',
        emoji: '🫖',
        name: { en: 'Hot Tea Pouring', zh: '清泉注茶' },
        desc: { en: 'Soothing stream of warm oolong tea filling a celadon cup', zh: '温润乌龙茶水缓缓注入青花茶盏的治愈水声' },
        defaultVol: 0.64,
        synth: { kind: 'tea_pour', scale: 0, pourRate: 0.44, pourGain: 0.28 },
      },
      {
        id: 'oolong_tea',
        emoji: '🍵',
        name: { en: 'Kettle Simmer & Cups', zh: '烹茶盏响' },
        desc: { en: 'Soft simmering teapot & gentle celadon teacup clinks', zh: '细密煮茶声与清脆青花茶盏轻碰' },
        defaultVol: 0.56,
        synth: { kind: 'cup_clink', steamFreq: 2150, scale: 0.16, clinkRate: 0.48, clinkGain: 0.14, clinkFreq: 2150 },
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
        defaultVol: 0.46,
        synth: { kind: 'rain', surface: 'bamboo', scale: 0.19, dripRate: 0.44, dripGain: 0.11 },
      },
    ],
  },
  cn_lantern: {
    emoji: '🏮',
    name: { en: 'Imperial Lantern Courtyard', zh: '金檐宫灯夜' },
    desc: { en: 'Soft bronze eave bell, midnight courtyard owl, lantern candle & stone drips', zh: '飞檐微风铜铃、子夜林鸮、宫灯烛火与青石雨滴' },
    layers: [
      {
        id: 'bronze_eave_bells',
        emoji: '🔔',
        name: { en: 'Copper Eave Bell', zh: '檐角微风铜铃' },
        desc: { en: 'Occasional gentle bronze bell swayed by midnight courtyard air', zh: '红墙金檐四角随夜风偶尔轻响的古铜惊鸟铃' },
        defaultVol: 0.44,
        synth: { kind: 'chimes', material: 'bronze', scale: 0, chimeRate: 0.30, chimeGain: 0.09, chimeDecay: 2.3, chimeCluster: false, chimeNotes: [465, 555] },
      },
      {
        id: 'midnight_owl',
        emoji: '🦉',
        name: { en: 'Courtyard Night Owl', zh: '古松夜鸮' },
        desc: { en: 'Calm hollow owl calls from ancient cypress trees at midnight', zh: '子夜古松间沉静悠远的猫头鹰轻啼' },
        defaultVol: 0.62,
        synth: { kind: 'owl', owlRate: 0.46, owlGain: 0.14, owlFreq: 375 },
      },
      {
        id: 'lantern_candle',
        emoji: '🕯️',
        name: { en: 'Silk Lantern Candle', zh: '宫灯烛火' },
        desc: { en: 'Soft warm candlelight crackles inside red palace lanterns', zh: '红绸宫灯内柔和噼啪的暖烛微响' },
        defaultVol: 0.54,
        synth: { kind: 'hearth', fireVariant: 'candle', scale: 0.30 },
      },
      {
        id: 'stone_drips',
        emoji: '🌧️',
        name: { en: 'Courtyard Stone Drips', zh: '青石檐滴' },
        desc: { en: 'Sparse peaceful droplets falling onto quiet flagstones', zh: '深院青石阶上清疏安静的滴水声' },
        defaultVol: 0.42,
        synth: { kind: 'rain', surface: 'eaves', scale: 0.14, dripRate: 0.48, dripGain: 0.12 },
      },
    ],
  },
  eg_temple: {
    emoji: '🏜️',
    name: { en: 'Giza Pyramid Sanctuary', zh: '吉萨金字塔圣殿' },
    desc: { en: 'Cascading fine desert sand, crackling braziers, cavern drips & drifting sand', zh: '沙漏细沙滑落、圣殿火盆噼啪、石室水滴与流沙轻响' },
    layers: [
      {
        id: 'cascading_sand',
        emoji: '⏳',
        name: { en: 'Cascading Fine Sand', zh: '石阶细沙流淌' },
        desc: { en: 'Crisp ASMR trickle of fine dry desert sand sliding down sandstone', zh: '干燥细腻的金色沙粒轻柔滑过古石阶的沙沙声' },
        defaultVol: 0.64,
        synth: { kind: 'sand_cascade', scale: 0, cascadeRate: 0.48, cascadeGain: 0.24 },
      },
      {
        id: 'temple_braziers',
        emoji: '🔥',
        name: { en: 'Sanctuary Braziers', zh: '圣殿火盆' },
        desc: { en: 'Warm crackling oil-bowl flames illuminating sandstone pillars', zh: '金字塔殿堂青铜火盆清晰温暖的火焰噼啪' },
        defaultVol: 0.64,
        synth: { kind: 'hearth', fireVariant: 'hearth', scale: 0.36, logPopRate: 0.24, logPopGain: 0.26 },
      },
      {
        id: 'desert_crickets',
        emoji: '🦗',
        name: { en: 'Desert Dusk Crickets', zh: '大漠暮虫' },
        desc: { en: 'Quiet dry desert evening insects & echoing chamber drips', zh: '静谧沙漠暮色中的微弱虫鸣与深邃石室水滴' },
        defaultVol: 0.46,
        synth: { kind: 'frog_crickets', frogRate: 0, cricketRate: 0.46, cricketGain: 0.065, cricketFreq: 4450, dripRate: 0.34, dripGain: 0.11 },
      },
      {
        id: 'drifting_sand',
        emoji: '✨',
        name: { en: 'Golden Sand Whisper', zh: '流沙轻响' },
        desc: { en: 'Continuous silky sand grains drifting softly across the dunes', zh: '连绵细腻、轻柔流动的沙漠金沙声' },
        defaultVol: 0.42,
        synth: { kind: 'sand_whisper', freq: 2150, scale: 0.20, continuous: true },
      },
    ],
  },
  eg_oasis: {
    emoji: '🌙',
    name: { en: 'Starry Nile Oasis', zh: '尼罗星夜绿洲' },
    desc: { en: 'Bubbling oasis spring, Nile water laps, frogs & crickets, palm leaf swish', zh: '绿洲清泉涌动、尼罗河波、水岸蛙虫与棕榈轻摇' },
    layers: [
      {
        id: 'oasis_spring',
        emoji: '💧',
        name: { en: 'Oasis Spring Trickle', zh: '绿洲清泉' },
        desc: { en: 'Cool desert spring gently bubbling into the starlit pool', zh: '星空绿洲中清澈汩汩涌出的微凉泉水声' },
        defaultVol: 0.60,
        synth: { kind: 'water_brook', scale: 0.22, dripRate: 0.42, dripGain: 0.11 },
      },
      {
        id: 'nile_ripples',
        emoji: '🌊',
        name: { en: 'Nile River Waves', zh: '尼罗水波' },
        desc: { en: 'Slow calm river swells lapping gently against reed banks', zh: '温柔拍打芦苇水岸的尼罗河夜波' },
        defaultVol: 0.56,
        synth: { kind: 'water_lap', scale: 0.24, dripRate: 0.26, dripGain: 0.09 },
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
        defaultVol: 0.34,
        synth: { kind: 'sand_whisper', freq: 1250, scale: 0.16 },
      },
    ],
  },
  mx_plaza: {
    emoji: '🛶',
    name: { en: 'Xochimilco Fiesta Canal', zh: '霍奇米尔科花船' },
    desc: { en: 'Wooden trajinera boat creak, canal oar ripples, distant bell & garden birds', zh: '彩绘花船木吱、运河桨波、老城远钟与花田鸟鸣' },
    layers: [
      {
        id: 'canal_boat',
        emoji: '🪵',
        name: { en: 'Trajinera Wood Creak', zh: '花船木桨轻吱' },
        desc: { en: 'Warm wooden boat planks & punt pole gliding down the canal', zh: '彩绘木船轻摇与竹篙点水的温润木声' },
        defaultVol: 0.56,
        synth: { kind: 'wood_creak', scale: 0, creakRate: 0.46, creakGain: 0.24 },
      },
      {
        id: 'canal_ripples',
        emoji: '🛶',
        name: { en: 'Canal Water & Oar', zh: '运河桨波' },
        desc: { en: 'Gentle flower-boat ripples and soft canal splashes', zh: '划过水上花园运河的清澈细浪声' },
        defaultVol: 0.60,
        synth: { kind: 'water_lap', scale: 0.24, dripRate: 0.38, dripGain: 0.10 },
      },
      {
        id: 'mission_bells',
        emoji: '🔔',
        name: { en: 'Distant Plaza Bell', zh: '老城远钟' },
        desc: { en: 'Single warm distant church bell across the twilight town', zh: '老城广场傍晚偶尔遥远飘来的一声温柔钟鸣' },
        defaultVol: 0.34,
        synth: { kind: 'chimes', material: 'bronze', scale: 0, chimeRate: 0.24, chimeGain: 0.08, chimeDecay: 2.6, chimeCluster: false, chimeNotes: [348, 415] },
      },
      {
        id: 'chinampa_birds',
        emoji: '🐦',
        name: { en: 'Floating Garden Birds', zh: '花田雀鸣' },
        desc: { en: 'Cheerful gentle dusk songbirds nesting in willow banks', zh: '运河花田柳树间清甜灵动的鸟啼' },
        defaultVol: 0.52,
        synth: { kind: 'bird', birdStyle: 'tropical', birdRate: 0.56, birdGain: 0.11 },
      },
    ],
  },
  mx_fiesta: {
    emoji: '🌼',
    name: { en: 'Marigold Dusk Fiesta', zh: '万寿菊花夜' },
    desc: { en: 'Copal incense ember sizzle, twilight crickets, altar candles & papel picado', zh: '柯巴树脂焚香、暮色虫鸣、万寿菊烛火与彩纸轻摇' },
    layers: [
      {
        id: 'copal_incense',
        emoji: '🪔',
        name: { en: 'Copal Resin Incense', zh: '柯巴炭火焚香' },
        desc: { en: 'Delicate aromatic copal resin sizzling softly on warm charcoal', zh: '祭坛暖炭上树脂轻滋噼啪的温暖焚香微响' },
        defaultVol: 0.62,
        synth: { kind: 'hearth', fireVariant: 'hearth', scale: 0.30, logPopRate: 0.28, logPopGain: 0.22 },
      },
      {
        id: 'fiesta_crickets',
        emoji: '🦗',
        name: { en: 'Dusk Plaza Crickets', zh: '花夜虫鸣' },
        desc: { en: 'Vivid peaceful chorus of warm evening crickets', zh: '万寿菊花海间清脆欢快的夏夜虫鸣' },
        defaultVol: 0.62,
        synth: { kind: 'frog_crickets', frogRate: 0, cricketRate: 0.74, cricketGain: 0.085, cricketFreq: 4320 },
      },
      {
        id: 'altar_candles',
        emoji: '🕯️',
        name: { en: 'Altar Candlelight', zh: '烛火微光' },
        desc: { en: 'Cozy popping beeswax candles around marigold petals', zh: '金色花瓣旁温暖轻爆的蜂蜡烛火声' },
        defaultVol: 0.50,
        synth: { kind: 'hearth', fireVariant: 'candle', scale: 0.28 },
      },
      {
        id: 'papel_picado',
        emoji: '🎐',
        name: { en: 'Papel Picado Flutter', zh: '剪纸轻摇' },
        desc: { en: 'Soft papery banners fluttering overhead in warm air', zh: '头顶彩色剪纸旗轻柔沙沙摇曳' },
        defaultVol: 0.36,
        synth: { kind: 'sand_whisper', freq: 1680, scale: 0.16 },
      },
    ],
  },
  usa_diner: {
    emoji: '🪩',
    name: { en: 'Route 66 Neon Diner', zh: '66号公路霓虹' },
    desc: { en: 'Passing Route 66 cars, cozy diner roof rain, coffee cups & distant mesa thunder', zh: '66号公路夜车、雨打车顶铁篷、咖啡杯微沸与远方闷雷' },
    layers: [
      {
        id: 'diner_highway',
        emoji: '🚗',
        name: { en: 'Highway Night Cruisers', zh: '公路夜车驶过' },
        desc: { en: 'Distant midnight cars gliding softly past the neon diner', zh: '窗外66号公路偶尔温柔驶过的远方夜车声' },
        defaultVol: 0.58,
        synth: { kind: 'highway_pass', scale: 0.34, passRate: 0.42, passGain: 0.30 },
      },
      {
        id: 'diner_car_rain',
        emoji: '🌧️',
        name: { en: 'Car Roof & Diner Rain', zh: '雨打车顶铁篷' },
        desc: { en: 'Warm soothing twilight rain pattering gently on the car & steel diner canopy', zh: '温暖治愈的暮色细雨轻轻敲打在车顶与铁皮雨篷上' },
        defaultVol: 0.66,
        synth: { kind: 'rain', surface: 'car_roof', scale: 0.24 },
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
        name: { en: 'Distant Mesa Thunder', zh: '峡谷远方闷雷' },
        desc: { en: 'Deep slow desert thunder rolling gently beyond the red-rock mesas', zh: '遥远红岩峡谷天际缓慢温柔滚过的低沉闷雷' },
        defaultVol: 0.52,
        synth: { kind: 'thunder', surface: 'glass', scale: 0.04, thunderRate: 0.44, thunderGain: 0.36, dripRate: 0.22, dripGain: 0.07 },
      },
    ],
  },
  usa_canyon: {
    emoji: '🌌',
    name: { en: 'Starlight Canyon Camp', zh: '星光峡谷营地' },
    desc: { en: 'Crackling campfire logs, canyon owl & crickets, mountain creek & simmering camp kettle', zh: '峡谷篝火噼啪、夜鸮虫鸣、山涧溪流与篝火铁壶煮水' },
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
        id: 'canyon_creek',
        emoji: '💧',
        name: { en: 'Starlight Canyon Creek', zh: '峡谷溪流' },
        desc: { en: 'Cool desert mountain stream bubbling softly past the camp', zh: '营地旁静静流淌的清澈山谷溪水声' },
        defaultVol: 0.50,
        synth: { kind: 'water_brook', scale: 0.21, dripRate: 0.28, dripGain: 0.09 },
      },
      {
        id: 'camp_kettle',
        emoji: '🫖',
        name: { en: 'Campfire Kettle Simmer', zh: '篝火铁壶煮水' },
        desc: { en: 'Cast-iron camp kettle gently bubbling & simmering over the embers', zh: '挂在篝火三角架上的铸铁壶咕嘟咕嘟轻沸煮水声' },
        defaultVol: 0.54,
        synth: { kind: 'camp_kettle', scale: 0.34 },
      },
    ],
  },
  eu_cafe: {
    emoji: '🥐',
    name: { en: 'Montmartre Rainy Café', zh: '蒙马特雨夜咖啡馆' },
    desc: { en: 'Fountain pen & sketchbook, porcelain cups, French vinyl & awning raindrops', zh: '钢笔手账翻页、瓷杯浓缩蒸汽、法式黑胶与雨篷水滴' },
    layers: [
      {
        id: 'cafe_journal',
        emoji: '✍️',
        name: { en: 'Fountain Pen & Pages', zh: '钢笔手账翻页' },
        desc: { en: 'Soft nib writing on cream paper & gentle notebook page turns', zh: '咖啡馆木桌上沙沙钢笔书写与轻柔纸张翻页声' },
        defaultVol: 0.62,
        synth: { kind: 'pen_pages', style: 'fountain', scale: 0, pageRate: 0.52, pageGain: 0.28 },
      },
      {
        id: 'cafe_cups',
        emoji: '☕',
        name: { en: 'Porcelain Cups & Steam', zh: '瓷杯与浓缩蒸汽' },
        desc: { en: 'Delicate espresso saucer clinks & soft bistro steam murmur', zh: '清脆雅致的咖啡杯碟轻响与微弱浓缩蒸汽' },
        defaultVol: 0.58,
        synth: { kind: 'cup_clink', steamFreq: 2450, scale: 0.15, clinkRate: 0.52, clinkGain: 0.14, clinkFreq: 2450 },
      },
      {
        id: 'paris_vinyl',
        emoji: '📻',
        name: { en: 'Bistro Vinyl Warmth', zh: '法式黑胶底噪' },
        desc: { en: 'Cozy analog turntable pops inside the candlelit café', zh: '老唱片机轻转时的细腻暖噪与轻爆音' },
        defaultVol: 0.50,
        synth: { kind: 'vinyl', scale: 0.22 },
      },
      {
        id: 'awning_rain',
        emoji: '🌧️',
        name: { en: 'Café Awning Raindrops', zh: '露台雨篷雨滴' },
        desc: { en: 'Light crisp raindrops pattering on the striped awning', zh: '轻快细碎的巴黎小雨敲打咖啡馆雨篷' },
        defaultVol: 0.46,
        synth: { kind: 'rain', surface: 'eaves', scale: 0.19, dripRate: 0.46, dripGain: 0.11 },
      },
    ],
  },
  eu_palace: {
    emoji: '👑',
    name: { en: 'Royal Velvet Salon', zh: '凡尔赛丝绒镜厅' },
    desc: { en: 'Tall window night rain, stately grandfather clock, indoor marble fireplace & crystal glass', zh: '宫窗夜雨轻敲、古董落地座钟、室内大理石壁炉与水晶微响' },
    layers: [
      {
        id: 'palace_window_rain',
        emoji: '🌧️',
        name: { en: 'Tall Window Night Rain', zh: '宫窗夜雨' },
        desc: { en: 'Gentle night raindrops tapping softly on the tall arched palace glass', zh: '夜雨细密轻敲凡尔赛高拱玻璃窗的室内安眠雨声' },
        defaultVol: 0.56,
        synth: { kind: 'palace_window_rain', scale: 0.42 },
      },
      {
        id: 'grandfather_clock',
        emoji: '🕰️',
        name: { en: 'Palace Grandfather Clock', zh: '古董落地座钟' },
        desc: { en: 'Authentic deep mahogany pendulum tick-tock in a quiet velvet salon', zh: '真实沉稳的古董红木落地座钟慢摆滴答声' },
        defaultVol: 0.66,
        synth: { kind: 'clock', clockRate: 0.96, intervalMs: 1050, tickFreq: 760, tockFreq: 600, bodyFreq: 290, scale: 0.48 },
      },
      {
        id: 'marble_fireplace',
        emoji: '🔥',
        name: { en: 'Marble Fireplace', zh: '大理石壁炉' },
        desc: { en: 'Cozy stone-enclosed parlor hearth embers crackling softly indoors', zh: '大理石壁炉膛内低沉温暖的室内炉火与炭火轻爆' },
        defaultVol: 0.60,
        synth: { kind: 'hearth', fireVariant: 'indoor_hearth', scale: 0.46, logPopRate: 0.20, logPopGain: 0.22 },
      },
      {
        id: 'chandelier_crystal',
        emoji: '✨',
        name: { en: 'Crystal Glass Micro-Clink', zh: '水晶吊灯微响' },
        desc: { en: 'Occasional delicate glass crystal touch in warm hall draft', zh: '高悬水晶吊灯微颤时偶尔清灵的一声琉璃轻触' },
        defaultVol: 0.34,
        synth: { kind: 'chimes', material: 'glass', scale: 0, chimeRate: 0.26, chimeGain: 0.065, chimeDecay: 1.5, chimeCluster: false, chimeNotes: [1920, 2340] },
      },
    ],
  },
};

export function getSceneAsmrProfile(sceneId) {
  return SCENE_ASMR_PROFILES[sceneId] || SCENE_ASMR_PROFILES.home;
}

export class AsmrSleepEngine {
  constructor(soundEngine, { onFishPulse, onBowlPulse, onDeepSleep } = {}) {
    this.soundEngine = soundEngine;
    this.onFishPulse = onFishPulse;
    this.onBowlPulse = onBowlPulse;
    this.onDeepSleep = onDeepSleep;
    if (this.soundEngine) {
      this.soundEngine.onSampleDecoded = (key) => {
        if ((key === 'foley:fire_hearth' || key === 'foley:indoor_fireplace') && this.ambientActive) {
          this._syncSceneLayers({ rebuildFire: true });
        } else if (key === 'foley:grandfather_clock' && this.ambientActive) {
          this._syncSceneLayers({ rebuildClock: true });
          this._rebuildClockLoops();
        } else if (key === 'foley:palace_window_rain' && this.ambientActive) {
          this._syncSceneLayers({ rebuildWindowRain: true });
        } else if (key === 'foley:highway_cars' && this.ambientActive) {
          this._syncSceneLayers({ rebuildHighway: true });
        } else if (key === 'foley:camp_kettle' && this.ambientActive) {
          this._syncSceneLayers({ rebuildKettle: true });
        }
      };
    }

    this.active = false;
    this.ambientActive = false;
    this.rhythmActive = false;
    this.busGain = null;
    this.instrumentGain = null;
    this.noiseBuffer = null;
    this.brownBuffer = null;
    this.foleyCache = new Map();
    this.pluckCache = new Map();

    // Active continuous audio node groups for the current scene's unique layers
    this.layerGroups = new Map();
    this.eventTimers = [];
    this.clockTimers = [];
    this.clockParity = 0;

    // Shared Wooden Fish + Alms Bowl sleep scheduler (gradually eases 1.0x -> 0.9x @3m -> 0.8x @10m -> 0.7x @30m+)
    this.fishTimer = null;
    this.fishEnabled = true;
    this.fishVolume = 1.0;
    this.fishBpm = 54;
    this.fishSlowDown = true;
    this.effectiveBpm = 54;
    this.sleepStartMs = 0;
    this.fishProfile = 'camphor';
    this.fishNoteIndex = 0;

    // Alms Bowl gentle bedtime chimes woven into the shared cadence
    this.bowlEnabled = true;
    this.bowlVolume = 1.0;
    this.bowlProfile = 'brass_temple';
    this.bowlEvery = 12;
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;
    this.inDeepSleep = false;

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

    if (!this.instrumentGain) {
      // Routes Sleep Mode instruments straight into SoundEngine.masterGain at unity (1.0)
      // so loudness & room reverb balance are 1:1 identical to Wake-Up Mode, while still fading cleanly on sleep timer end.
      this.instrumentGain = ctx.createGain();
      this.instrumentGain.gain.value = 1.0;
      this.instrumentGain.connect(this.soundEngine.masterGain || this.soundEngine.compressor || ctx.destination);
    }

    if (!this.noiseBuffer) {
      const xf = Math.floor(ctx.sampleRate * 0.16);
      const len = Math.floor(ctx.sampleRate * 4.0);
      const rawLen = len + xf;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const tmp = new Float32Array(rawLen);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
        for (let i = 0; i < rawLen; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          b3 = 0.1848 * w;
          tmp[i] = (b0 + b1 + b2 + b3) * 0.12;
        }
        const out = buf.getChannelData(ch);
        for (let i = 0; i < xf; i++) {
          const s = 0.5 - 0.5 * Math.cos((i / xf) * Math.PI);
          out[i] = tmp[i] * Math.sin(s * Math.PI * 0.5) + tmp[len + i] * Math.cos(s * Math.PI * 0.5);
        }
        for (let i = xf; i < len; i++) out[i] = tmp[i];
      }
      this.noiseBuffer = buf;
    }

    if (!this.brownBuffer) {
      const xf = Math.floor(ctx.sampleRate * 0.20);
      const len = Math.floor(ctx.sampleRate * 4.0);
      const rawLen = len + xf;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const tmp = new Float32Array(rawLen);
        let last = 0;
        for (let i = 0; i < rawLen; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          tmp[i] = last * 2.6;
        }
        const out = buf.getChannelData(ch);
        for (let i = 0; i < xf; i++) {
          const s = 0.5 - 0.5 * Math.cos((i / xf) * Math.PI);
          out[i] = tmp[i] * Math.sin(s * Math.PI * 0.5) + tmp[len + i] * Math.cos(s * Math.PI * 0.5);
        }
        for (let i = xf; i < len; i++) out[i] = tmp[i];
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
      this.foleyCache.clear();
      this.pluckCache.clear();
      this.soundEngine.evictFoleyBuffers?.();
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
    const prevScene = this.sceneId;
    const wasAmbientActive = this.ambientActive;
    const hadRunningLayers = this.layerGroups.size > 0;
    this.syncConfig(config);
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const wantAmbient = typeof config.ambientOn === 'boolean' ? config.ambientOn : wasAmbientActive;
    const sameSceneAlreadyPlaying = wasAmbientActive && hadRunningLayers && prevScene === this.sceneId;

    this.active = true;
    this.ambientActive = wantAmbient;
    this.rhythmActive = true;
    this.fadeMultiplier = 1.0;
    this.sleepStartMs = Date.now();
    this.effectiveBpm = this.getEffectiveBpm();
    this.fishBeatsSinceBowl = 0;
    this.breathParity = 0;
    this.inDeepSleep = false;

    const now = ctx.currentTime;
    const targetMaster = this.soundEngine.soundOn ? 0.95 : 0.0001;
    this.busGain.gain.cancelScheduledValues(now);
    this.busGain.gain.setTargetAtTime(targetMaster, now, 0.25);
    if (this.instrumentGain) {
      this.instrumentGain.gain.cancelScheduledValues(now);
      this.instrumentGain.gain.setValueAtTime(1.0, now);
    }

    if (wantAmbient) {
      // Preserve the already-playing scene soundscape untouched when entering Sleep Mode (no restart, no welcome chime!)
      if (!sameSceneAlreadyPlaying) {
        this._syncSceneLayers({ forceRebuild: true });
        this._rebuildClockLoops();
        if (this.eventTimers.length === 0) {
          this._startEventLoops();
        }
      }
    } else if (wasAmbientActive || hadRunningLayers) {
      this._clearEventLoops();
      this._clearClockLoops();
      const oldLayers = Array.from(this.layerGroups.values());
      this.layerGroups.clear();
      oldLayers.forEach((g) => this._disposeGroup(g));
    }

    this._scheduleNextSleepBeat(true);
  }

  stop({ keepAmbient = false } = {}) {
    this.rhythmActive = false;
    this.inDeepSleep = false;
    this.sleepStartMs = 0;
    this._clearFishTimer();

    if (keepAmbient && this.ambientActive) {
      this.fadeMultiplier = 1.0;
      const ctx = this.soundEngine.ctx;
      if (this.busGain && ctx) {
        const target = this.soundEngine.soundOn ? 0.95 : 0.0001;
        this.busGain.gain.cancelScheduledValues(ctx.currentTime);
        this.busGain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
      }
      if (this.instrumentGain && ctx) {
        this.instrumentGain.gain.cancelScheduledValues(ctx.currentTime);
        this.instrumentGain.gain.setTargetAtTime(1.0, ctx.currentTime, 0.08);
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
    if (this.instrumentGain && ctx) {
      const now = ctx.currentTime;
      this.instrumentGain.gain.cancelScheduledValues(now);
      this.instrumentGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }

    const oldLayers = Array.from(this.layerGroups.values());
    this.layerGroups.clear();

    setTimeout(() => {
      oldLayers.forEach((g) => this._disposeGroup(g));
      if (!this.ambientActive) {
        this.foleyCache.clear();
        this.pluckCache.clear();
        this.soundEngine.evictFoleyBuffers?.();
      }
    }, 450);
  }

  setFadeMultiplier(mult) {
    this.fadeMultiplier = Math.max(0.0001, Math.min(1, mult));
    const ctx = this.soundEngine.ctx;
    if (this.active && ctx) {
      if (this.busGain) {
        const target = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
        this.busGain.gain.setTargetAtTime(Math.max(0.0001, target), ctx.currentTime, 0.25);
      }
      if (this.instrumentGain) {
        this.instrumentGain.gain.setTargetAtTime(Math.max(0.0001, this.fadeMultiplier), ctx.currentTime, 0.25);
      }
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
      this._playSoftSleepMokugyo(1.0);
    }
    this.onFishPulse?.();
  }

  triggerManualSoftBowl() {
    const ctx = this._ensureCtx();
    if (!ctx || !this.soundEngine.soundOn) return;
    if (this.bowlVolume > 0.01) {
      this._playSoftSleepBowl(0.95);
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
    const bowlRateChanged = typeof bowlEvery === 'number' && Math.max(2, Math.min(24, bowlEvery)) !== this.bowlEvery;
    const instrumentToggleChanged =
      (typeof fishEnabled === 'boolean' && fishEnabled !== this.fishEnabled) ||
      (typeof bowlEnabled === 'boolean' && bowlEnabled !== this.bowlEnabled);

    if (sceneChanged) {
      // Release previous scene's synthesized stereo foley buffers & heavy decoded foley MP3s immediately!
      this.foleyCache.clear();
      this.pluckCache.clear();
      this.soundEngine.evictFoleyBuffers?.();
    }
    if (sceneId) this.sceneId = sceneId;
    if (catId) this.catId = catId;
    if (fishProfile) this.fishProfile = fishProfile;
    if (typeof fishNoteIndex === 'number') this.fishNoteIndex = fishNoteIndex;
    if (typeof fishEnabled === 'boolean') this.fishEnabled = fishEnabled;
    if (typeof fishVolume === 'number') this.fishVolume = fishVolume;
    if (typeof fishBpm === 'number') {
      this.fishBpm = Math.max(20, Math.min(90, fishBpm));
      this.effectiveBpm = this.getEffectiveBpm();
    }
    if (typeof fishSlowDown === 'boolean') {
      this.fishSlowDown = fishSlowDown;
      this.effectiveBpm = this.getEffectiveBpm();
    }
    if (bowlProfile) this.bowlProfile = bowlProfile;
    if (typeof bowlEnabled === 'boolean') this.bowlEnabled = bowlEnabled;
    if (typeof bowlVolume === 'number') this.bowlVolume = bowlVolume;
    if (typeof bowlEvery === 'number') this.bowlEvery = Math.max(2, Math.min(24, bowlEvery));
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
      if (bpmChanged || bowlRateChanged || instrumentToggleChanged || !anyRhythm) {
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
        if (s.kind === 'tea_pour') {
          this._playTeaPour(vol * (s.pourGain || 0.28));
          break;
        }
        if (s.kind === 'wood_creak') {
          this._playWoodCreak(vol * (s.creakGain || 0.24));
          break;
        }
        if (s.kind === 'sand_cascade') {
          this._playSandCascade(vol * (s.cascadeGain || 0.24));
          break;
        }
        if (s.kind === 'pen_pages') {
          this._playPenAndPage(s.style || 'fountain', vol * (s.pageGain || 0.26));
          break;
        }
        if (s.kind === 'highway_pass' && !this.soundEngine.sampleBuffers?.has('foley:highway_cars')) {
          this._playHighwayPassBy(vol * (s.passGain || 0.30));
          break;
        }
        if (s.bambooRate) {
          this._playBambooClack(vol * (s.bambooGain || 0.30));
          break;
        }
        if (s.kind === 'chimes') {
          this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.085), s.chimeDecay || 1.8, false, s.material || 'bronze');
          break;
        }
      }
    }, 280);
  }

  // ==================== SHARED-RATE SLEEP SCHEDULER (1.0x -> 0.9x @3m -> 0.8x @10m -> 0.7x @30m+) ====================
  _getSleepElapsedSec() {
    if (!this.rhythmActive || !this.sleepStartMs) return 0;
    return Math.max(0, (Date.now() - this.sleepStartMs) / 1000);
  }

  // Smooth piecewise time curve:
  //   0 min -> 1.00x | 3 min -> 0.90x | 10 min -> 0.80x | 30 min -> 0.70x | 30+ min -> hold steady at 0.70x
  getSleepRateMultiplier(elapsedSec = this._getSleepElapsedSec()) {
    if (!this.fishSlowDown) return 1.0;
    const mins = Math.max(0, elapsedSec / 60);
    if (mins < 3) return 1.0 - 0.1 * (mins / 3);
    if (mins < 10) return 0.9 - 0.1 * ((mins - 3) / 7);
    if (mins < 30) return 0.8 - 0.1 * ((mins - 10) / 20);
    return 0.7;
  }

  getEffectiveBpm(elapsedSec = this._getSleepElapsedSec()) {
    const baseBpm = Math.max(20, Math.min(90, Number(this.fishBpm) || 54));
    const mult = this.getSleepRateMultiplier(elapsedSec);
    return Math.max(12, Math.min(90, baseBpm * mult));
  }

  _clearFishTimer() {
    if (this.fishTimer) {
      clearTimeout(this.fishTimer);
      this.fishTimer = null;
    }
  }

  _scheduleNextSleepBeat(isFirst = false, customDelayMs = null) {
    this._clearFishTimer();
    if (!this.rhythmActive || (!this.fishEnabled && !this.bowlEnabled)) return;

    const rateMult = this.getSleepRateMultiplier();
    const bpm = this.getEffectiveBpm();
    this.effectiveBpm = bpm;
    const baseMs = (60 / bpm) * 1000;
    const jitter = 1 + (Math.random() - 0.5) * 0.05;
    const delayMs =
      customDelayMs !== null
        ? customDelayMs
        : isFirst
          ? 750
          : Math.round(baseMs * jitter);

    this.fishTimer = window.setTimeout(() => {
      if (!this.rhythmActive || (!this.fishEnabled && !this.bowlEnabled)) return;

      const curMult = this.getSleepRateMultiplier();
      const curBpm = this.getEffectiveBpm();
      this.effectiveBpm = curBpm;
      const curBaseMs = (60 / curBpm) * 1000;
      let nextDelayMs = null;

      if (!this.fishEnabled && this.bowlEnabled) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(0.94);
          this.onBowlPulse?.();
        }
        // Solo Alms Bowl slows down cleanly with the exact same 1.0x -> 0.9x -> 0.8x -> 0.7x multiplier
        const baseBowlMs = Math.max(4000, Math.min(30000, this.bowlEvery * 1000));
        nextDelayMs = Math.round(baseBowlMs / Math.max(0.7, curMult));
      } else if (this.bowlEnabled && (isFirst || this.fishBeatsSinceBowl >= this.bowlEvery)) {
        if (this.soundEngine.soundOn && this.bowlVolume > 0.01) {
          this._playSoftSleepBowl(isFirst ? 0.92 : 0.95);
          this.onBowlPulse?.();
        }
        this.fishBeatsSinceBowl = 0;
        const bowlPauseMul = isFirst ? 2.6 : 2.4;
        nextDelayMs = Math.max(2200, Math.min(6400, Math.round(curBaseMs * bowlPauseMul)));
      } else {
        const mod = this.breathParity % 4;
        const breathVel = mod === 0 ? 0.94 : mod === 2 ? 0.88 : mod === 1 ? 0.84 : 0.82;
        this.breathParity += 1;
        if (this.soundEngine.soundOn && this.fishVolume > 0.01) {
          this._playSoftSleepMokugyo(breathVel);
          this.onFishPulse?.();
        }
        this.fishBeatsSinceBowl += 1;
      }

      this._scheduleNextSleepBeat(false, nextDelayMs);
    }, delayMs);
  }

  _playSoftSleepMokugyo(baseVel = 1.0) {
    if (!this.soundEngine.ctx || !this.instrumentGain) return;
    const vol = Math.max(0, Math.min(1, this.fishVolume));
    if (vol <= 0.01) return;
    // Exact same Wooden Fish loudness & acoustic path as Wake-Up Mode (100% slider = 1:1 parity)
    this.soundEngine.playRealMokugyo(this.fishProfile, {
      velocity: baseVel * vol,
      softSleep: false,
      targetNode: this.instrumentGain,
    });
  }

  _playSoftSleepBowl(baseVel = 0.95) {
    if (!this.soundEngine.ctx || !this.instrumentGain) return;
    const vol = Math.max(0, Math.min(1, this.bowlVolume));
    if (vol <= 0.01) return;
    // Exact same Alms Bowl loudness & acoustic path as Wake-Up Mode (100% slider = 1:1 parity)
    this.soundEngine.playAlmsBowlNote(this.bowlProfile, null, {
      durationSec: 9.0,
      velocity: baseVel * vol,
      softSleep: false,
      targetNode: this.instrumentGain,
    });
  }

  // ==================== CONTINUOUS BEDS (STRICTLY WHISPER-QUIET — ZERO LOUD WIND!) ====================
  _syncSceneLayers({
    forceRebuild = false,
    rebuildPurr = false,
    rebuildFire = false,
    rebuildClock = false,
    rebuildWindowRain = false,
    rebuildHighway = false,
    rebuildKettle = false,
  } = {}) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    const prof = getSceneAsmrProfile(this.sceneId);
    const validKeys = new Set(prof.layers.map((l) => `${this.sceneId}:${l.id}`));

    for (const [key, grp] of this.layerGroups.entries()) {
      if (
        forceRebuild ||
        !validKeys.has(key) ||
        (rebuildPurr && grp.kind === 'cat_purr') ||
        (rebuildFire && grp.kind === 'hearth') ||
        (rebuildClock && grp.kind === 'clock') ||
        (rebuildWindowRain && grp.kind === 'palace_window_rain') ||
        (rebuildHighway && grp.kind === 'highway_pass') ||
        (rebuildKettle && grp.kind === 'camp_kettle')
      ) {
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
      // REAL recorded wood fire loops: stone-enclosed indoor fireplace (CC0 22s) OR outdoor campfire/hearth (18s)
      const variant = s.fireVariant || 'hearth';
      const isIndoor = variant === 'indoor_hearth';
      const foleyKey = isIndoor ? 'foley:indoor_fireplace' : 'foley:fire_hearth';
      const realFireBuf = this.soundEngine.sampleBuffers?.get(foleyKey);
      if (realFireBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realFireBuf;
        src.loop = true;
        src.playbackRate.value = variant === 'campfire' ? 0.94 : variant === 'candle' ? 1.14 : 1.0;

        if (variant === 'candle') {
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 620;
          const cg = ctx.createGain();
          cg.gain.value = 0.62;
          src.connect(hp);
          hp.connect(cg);
          cg.connect(gain);
        } else if (variant === 'campfire') {
          const warm = ctx.createBiquadFilter();
          warm.type = 'lowshelf';
          warm.frequency.value = 220;
          warm.gain.value = 3.2;
          const boost = ctx.createGain();
          boost.gain.value = 1.25;
          src.connect(warm);
          warm.connect(boost);
          boost.connect(gain);
        } else if (isIndoor) {
          const boost = ctx.createGain();
          boost.gain.value = 1.18;
          src.connect(boost);
          boost.connect(gain);
        } else {
          const boost = ctx.createGain();
          boost.gain.value = 1.15;
          src.connect(boost);
          boost.connect(gain);
        }
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        // Trigger decode if raw bytes arrived; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.(foleyKey);
        const buf = this._getFoleyBuffer(`fire:${variant}`, (c) => createRealisticFireBuffer(c, isIndoor ? 'hearth' : variant));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else if (kind === 'clock') {
      // REAL recorded antique mahogany grandfather clock pendulum tick-tock (16.000s exact 8-cycle loop!)
      const realClockBuf = this.soundEngine.sampleBuffers?.get('foley:grandfather_clock');
      if (realClockBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realClockBuf;
        src.loop = true;
        src.playbackRate.value = s.clockRate || 1.0;
        const boost = ctx.createGain();
        boost.gain.value = 1.15;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.floor(Math.random() * 6) * 2.0);
        nodes.push(src);
      } else {
        // Trigger decode; fallback synthetic pendulum timer runs in _rebuildClockLoops until decoded (no noise bed!)
        this.soundEngine._decodeSampleKey?.('foley:grandfather_clock');
        return null;
      }
    } else if (kind === 'palace_window_rain') {
      // REAL recorded CC0 interior rain tapping on glass windowpanes (20.0s seamless stereo loop!)
      const realWinRainBuf = this.soundEngine.sampleBuffers?.get('foley:palace_window_rain');
      if (realWinRainBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realWinRainBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.12;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        this.soundEngine._decodeSampleKey?.('foley:palace_window_rain');
        const buf = this._getFoleyBuffer('rain:glass', (c) => createRealisticRainBuffer(c, 'glass'));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
    } else if (kind === 'rain' || kind === 'thunder') {
      // Sample-accurate raindrop patter with dual phase-drifting voices (zero loop seam or repetition!)
      const surface = s.surface || 'glass';
      const buf = this._getFoleyBuffer(`rain:${surface}`, (c) => createRealisticRainBuffer(c, surface));
      const voiceSpecs = [
        { rate: 1.0, vol: 0.74, offset: Math.random() * 2.0 },
        { rate: 0.94, vol: 0.66, offset: (buf.duration * 0.52 + Math.random() * 1.2) % buf.duration },
      ];
      voiceSpecs.forEach((vs) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = vs.rate;
        const vg = ctx.createGain();
        vg.gain.value = vs.vol;
        src.connect(vg);
        vg.connect(gain);
        src.start(ctx.currentTime, vs.offset);
        nodes.push(src);
      });
    } else if (kind === 'water_brook' || kind === 'water_lap') {
      // Minnaert micro-bubble brook & organic wave lap with dual phase-drifting voices (100% seamless infinite flow!)
      const mode = kind === 'water_brook' ? 'brook' : 'lap';
      const buf = this._getFoleyBuffer(`water:${mode}`, (c) => createRealisticWaterBuffer(c, mode));
      const voiceSpecs = [
        { rate: 1.0, vol: 0.74, offset: Math.random() * 2.0 },
        { rate: mode === 'brook' ? 0.92 : 0.89, vol: 0.64, offset: (buf.duration * 0.47 + Math.random() * 1.5) % buf.duration },
      ];
      voiceSpecs.forEach((vs) => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = vs.rate;
        const vg = ctx.createGain();
        vg.gain.value = vs.vol;
        src.connect(vg);
        vg.connect(gain);
        src.start(ctx.currentTime, vs.offset);
        nodes.push(src);
      });
    } else if (kind === 'highway_pass') {
      // REAL field-recorded Public Domain passing highway cars (18s seamless equal-power crossfaded stereo!)
      const realCarBuf = this.soundEngine.sampleBuffers?.get('foley:highway_cars');
      if (realCarBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realCarBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.15;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 6.0);
        nodes.push(src);
      } else {
        // Trigger decode if raw bytes arrived; hot-swaps automatically via onSampleDecoded!
        this.soundEngine._decodeSampleKey?.('foley:highway_cars');
      }
    } else if (kind === 'camp_kettle') {
      // REAL recorded Public Domain bubbling cast-iron camp kettle simmer (7.4s seamless stereo loop!)
      const realKettleBuf = this.soundEngine.sampleBuffers?.get('foley:camp_kettle');
      if (realKettleBuf) {
        const src = ctx.createBufferSource();
        src.buffer = realKettleBuf;
        src.loop = true;
        const boost = ctx.createGain();
        boost.gain.value = 1.05;
        src.connect(boost);
        boost.connect(gain);
        src.start(ctx.currentTime, Math.random() * 3.0);
        nodes.push(src);
      } else {
        this.soundEngine._decodeSampleKey?.('foley:camp_kettle');
        const buf = this._getFoleyBuffer('simmer:1650', (c) => createRealisticSimmerBuffer(c, 1650));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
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
      // Continuous silky sand drift (for Golden Sand Whisper) OR gentle intermittent rustle (palm / papel picado)
      const cf = Math.round(s.freq || 1650);
      const isCont = Boolean(s.continuous);
      const buf = this._getFoleyBuffer(`rustle:${cf}:${isCont ? 'cont' : 'gust'}`, (c) =>
        createRealisticRustleBuffer(c, cf, { continuous: isCont })
      );
      if (isCont) {
        // Dual phase-drifting stereo voices so Golden Sand Whisper flows continuously without any pause or loop feel!
        const voiceSpecs = [
          { rate: 1.0, vol: 0.74, offset: Math.random() * 2.5 },
          { rate: 0.91, vol: 0.68, offset: (buf.duration * 0.48 + Math.random() * 1.5) % buf.duration },
        ];
        voiceSpecs.forEach((vs) => {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          src.playbackRate.value = vs.rate;
          const vg = ctx.createGain();
          vg.gain.value = vs.vol;
          src.connect(vg);
          vg.connect(gain);
          src.start(ctx.currentTime, vs.offset);
          nodes.push(src);
        });
      } else {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(gain);
        src.start(ctx.currentTime, Math.random() * 2.0);
        nodes.push(src);
      }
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
    // When the real recorded grandfather clock loop is decoded, let it drive all clock layers cleanly (no synthetic double-tick!)
    if (this.soundEngine.sampleBuffers?.has('foley:grandfather_clock')) return;
    const prof = getSceneAsmrProfile(this.sceneId);
    for (const layer of prof.layers) {
      if (layer.synth?.kind === 'clock') {
        const s = layer.synth;
        const id = window.setInterval(() => {
          if (!this.ambientActive || !this.soundEngine.soundOn) return;
          if (this.soundEngine.sampleBuffers?.has('foley:grandfather_clock')) return;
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
          const fireFoleyKey = s.fireVariant === 'indoor_hearth' ? 'foley:indoor_fireplace' : 'foley:fire_hearth';
          if (s.logPopRate && !this.soundEngine.sampleBuffers?.has(fireFoleyKey) && Math.random() < s.logPopRate) {
            // Only synthesize extra pops when the real studio fire recording is unavailable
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

    // 2) Pure non-musical environmental scene foley: tea pour, boat creak, sand cascade, pen/pages, highway pass, bamboo, birds, owl, thunder (~2.85s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.03) continue;
          const s = layer.synth || {};
          if (s.kind === 'tea_pour' && Math.random() < (s.pourRate || 0.44)) {
            this._playTeaPour(vol * (s.pourGain || 0.28));
          }
          if (s.kind === 'wood_creak' && Math.random() < (s.creakRate || 0.46)) {
            this._playWoodCreak(vol * (s.creakGain || 0.24));
          }
          if (s.kind === 'sand_cascade' && Math.random() < (s.cascadeRate || 0.48)) {
            this._playSandCascade(vol * (s.cascadeGain || 0.24));
          }
          if (s.kind === 'pen_pages' && Math.random() < (s.pageRate || 0.50)) {
            this._playPenAndPage(s.style || 'fountain', vol * (s.pageGain || 0.26));
          }
          if (s.kind === 'highway_pass' && !this.soundEngine.sampleBuffers?.has('foley:highway_cars') && Math.random() < (s.passRate || 0.42)) {
            this._playHighwayPassBy(vol * (s.passGain || 0.30));
          }
          if (s.chimeRate && Math.random() < s.chimeRate) {
            this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.085), s.chimeDecay || 1.8, false, s.material || 'bronze');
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

  // Hot oolong tea pouring into a celadon teacup: rising cup-cavity resonance + rapid Minnaert micro-bubbles!
  _playTeaPour(vol = 0.28) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const dur = 1.9 + Math.random() * 0.8;
    const pan = (Math.random() - 0.5) * 0.65;

    // 1) Continuous liquid stream with rising teacup air-column resonance (480 -> 1320 Hz as cup fills!)
    const stream = ctx.createBufferSource();
    stream.buffer = this.noiseBuffer;
    stream.loop = true;

    const cavity = ctx.createBiquadFilter();
    cavity.type = 'bandpass';
    cavity.frequency.setValueAtTime(480 + Math.random() * 60, now);
    cavity.frequency.exponentialRampToValueAtTime(1280 + Math.random() * 140, now + dur);
    cavity.Q.value = 3.6;

    const splash = ctx.createBiquadFilter();
    splash.type = 'bandpass';
    splash.frequency.value = 2850;
    splash.Q.value = 1.2;

    const gCav = ctx.createGain();
    gCav.gain.setValueAtTime(0.0004, now);
    gCav.gain.linearRampToValueAtTime(vol * 0.55, now + 0.18);
    gCav.gain.setValueAtTime(vol * 0.48, now + dur - 0.24);
    gCav.gain.exponentialRampToValueAtTime(0.0004, now + dur);

    const gSpl = ctx.createGain();
    gSpl.gain.setValueAtTime(0.0004, now);
    gSpl.gain.linearRampToValueAtTime(vol * 0.22, now + 0.15);
    gSpl.gain.exponentialRampToValueAtTime(0.0004, now + dur);

    stream.connect(cavity);
    stream.connect(splash);
    cavity.connect(gCav);
    splash.connect(gSpl);
    this._connectStereo(gCav, pan, true);
    this._connectStereo(gSpl, pan, true);
    stream.start(now, Math.random() * 2.0);
    stream.stop(now + dur + 0.08);

    // 2) Tiny rapid pouring bubbles rising in pitch as the cup fills
    const bubCount = 16 + Math.floor(Math.random() * 10);
    for (let i = 0; i < bubCount; i++) {
      const u = i / bubCount;
      const t = now + 0.08 + u * (dur - 0.18) + (Math.random() - 0.5) * 0.04;
      const f0 = (560 + u * 860) * (0.85 + Math.random() * 0.30);
      const bDur = 0.014 + Math.random() * 0.012;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.32, t + bDur);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0003, t);
      bg.gain.linearRampToValueAtTime(vol * (0.14 + Math.random() * 0.16), t + 0.003);
      bg.gain.exponentialRampToValueAtTime(0.0003, t + bDur + 0.006);
      osc.connect(bg);
      this._connectStereo(bg, pan + (Math.random() - 0.5) * 0.12, true);
      osc.start(t);
      osc.stop(t + bDur + 0.012);
    }
  }

  // Real wooden riverboat hull creak: stick-slip pulse train slowing down through cedar plank formants + soft oar dip
  _playWoodCreak(vol = 0.24) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const sr = ctx.sampleRate;
    const pan = (Math.random() - 0.5) * 0.8;
    const dur = 0.42 + Math.random() * 0.34;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);

    // Stick-slip cedar wood creak pulses (starts faster ~34 Hz, slows organically to ~14 Hz as plank settles)
    let t = 0.01;
    const startRate = 28 + Math.random() * 14;
    const endRate = 11 + Math.random() * 6;
    while (t < dur - 0.02) {
      const u = t / dur;
      const env = Math.sin(u * Math.PI) * (0.65 + Math.random() * 0.35);
      const pos = Math.floor(t * sr);
      const pw = Math.floor(sr * 0.0045);
      for (let j = 0; j < pw && pos + j < len; j++) {
        const pu = j / pw;
        d[pos + j] += Math.sin(pu * Math.PI) * (1 - 0.55 * pu) * env;
      }
      const curRate = startRate * (1 - u) + endRate * u;
      t += (1 / curRate) * (0.88 + Math.random() * 0.24);
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 215 + Math.random() * 55;
    f1.Q.value = 4.2;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 580 + Math.random() * 140;
    f2.Q.value = 3.8;

    const g1 = ctx.createGain();
    g1.gain.value = vol * 1.45;
    const g2 = ctx.createGain();
    g2.gain.value = vol * 0.65;

    src.connect(f1);
    src.connect(f2);
    f1.connect(g1);
    f2.connect(g2);
    this._connectStereo(g1, pan, true);
    this._connectStereo(g2, pan, true);
    src.start(now);
  }

  // Real fine dry desert sand cascading down ancient sandstone (crisp ASMR granular stream)
  _playSandCascade(vol = 0.24) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const sr = ctx.sampleRate;
    const pan = (Math.random() - 0.5) * 0.9;
    const dur = 1.5 + Math.random() * 0.9;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);

    // Dense micro-grain impacts shaped by a smooth pouring swell
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const swell = Math.sin(u * Math.PI);
      const grainMask = Math.random() < 0.28 + 0.35 * swell ? Math.pow(Math.random(), 1.6) : 0.08;
      const raw = (Math.random() * 2 - 1) * grainMask * swell;
      // 1-pole highpass differentiator -> silky crisp dry sand grains
      d[i] = (raw - 0.72 * prev) * 0.85;
      prev = raw;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.linearRampToValueAtTime(4800, now + dur * 0.5);
    bp.frequency.linearRampToValueAtTime(3100, now + dur);
    bp.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.value = vol * 0.65;
    src.connect(bp);
    bp.connect(g);
    this._connectStereo(g, pan, true);
    src.start(now);
  }

  // Real ASMR fountain pen / parchment page turn (zero music — cozy café & antique salon ambience!)
  _playPenAndPage(style = 'fountain', vol = 0.26) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.7;

    // 42% chance of a crisp book/sketchbook page turn; 58% chance of rhythmic pen/quill writing strokes
    if (Math.random() < 0.44) {
      const dur = style === 'parchment' ? 0.46 : 0.34;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const baseF = style === 'parchment' ? 1150 : 1550;
      bp.frequency.setValueAtTime(baseF, now);
      bp.frequency.exponentialRampToValueAtTime(baseF * 1.95, now + dur * 0.48);
      bp.frequency.exponentialRampToValueAtTime(baseF * 0.85, now + dur);
      bp.Q.value = 1.3;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, now);
      g.gain.linearRampToValueAtTime(vol * 0.58, now + dur * 0.28);
      g.gain.linearRampToValueAtTime(vol * 0.72, now + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0004, now + dur);

      src.connect(bp);
      bp.connect(g);
      this._connectStereo(g, pan, true);
      src.start(now, Math.random() * 2.0);
      src.stop(now + dur + 0.05);

      // Soft paper settle pat at the end of the turn
      this._spawnDryImpulse(now + dur * 0.86, 0.012, 480, 2600, vol * 0.28, pan + 0.12, true);
    } else {
      // 4-6 delicate organic handwriting strokes on paper
      const strokes = 4 + Math.floor(Math.random() * 3);
      let cursor = now;
      for (let i = 0; i < strokes; i++) {
        const sDur = 0.075 + Math.random() * 0.09;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime((style === 'parchment' ? 2100 : 2850) + Math.random() * 900, cursor);
        bp.Q.value = 2.1;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0003, cursor);
        g.gain.linearRampToValueAtTime(vol * (0.28 + Math.random() * 0.16), cursor + sDur * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0003, cursor + sDur);

        src.connect(bp);
        bp.connect(g);
        this._connectStereo(g, pan + (i - 2) * 0.03, true);
        src.start(cursor, Math.random() * 2.0);
        src.stop(cursor + sDur + 0.03);
        cursor += sDur + 0.045 + Math.random() * 0.07;
      }
    }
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

  _playChimeEvent(notes, vol, decay = 2.0, cluster = false, material = 'bronze') {
    const list = notes || [980, 1180];
    const count = cluster ? 2 : 1;
    const now = this.soundEngine.ctx?.currentTime;
    if (now === undefined) return;
    const basePan = (Math.random() - 0.5) * 0.9;
    for (let i = 0; i < count; i++) {
      // Natural ±4% physical bell pitch variation so breeze chimes never sound like a musical melody
      const f = list[Math.floor(Math.random() * list.length)] * (0.96 + Math.random() * 0.08);
      this._playWhisperChime(f, vol * (1 - i * 0.25), decay, now + i * (0.18 + Math.random() * 0.14), basePan + i * 0.1, material);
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
