// Pure Web Audio Studio-Grade Procedural Scene Foley & ASMR Soundscape Engine (0 KB audio assets, Xiaohongshu-safe!)
// Architecture:
//   - Main Lullaby (Sleep Mode): Equipped Wooden Fish + Long-Sustain Alms Bowl at a slow sleepy pace (32 -> 22 BPM).
//   - 13 Unmistakable Per-Scene Soundscapes: Every single scene has 4 distinct, immediately recognizable
//     foley & gentle tonal signatures (clocks, bamboo shishi-odoshi, koto, guqin, bronze bells, desert oud,
//     nylon guitar, wooden marimba, lo-fi diner Rhodes, campfire crackles + owl, Parisian café piano + cups,
//     baroque chamber harp + grandfather clock) with whisper-soft rain/air floors and ZERO overpowering wind roar!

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
        synth: { kind: 'cat_purr', scale: 0.34 },
      },
      {
        id: 'wall_clock',
        emoji: '🕰️',
        name: { en: 'Wooden Wall Clock', zh: '木钟滴答' },
        desc: { en: 'Gentle 60 BPM vintage home pendulum tick-tock', zh: '复古木质挂钟舒缓轻柔的滴答声' },
        defaultVol: 0.56,
        synth: { kind: 'clock', intervalMs: 1000, tickFreq: 1320, tockFreq: 1060, scale: 0.22 },
      },
      {
        id: 'cozy_hearth',
        emoji: '🔥',
        name: { en: 'Fireplace Crackles', zh: '壁炉噼啪' },
        desc: { en: 'Crisp indoor wood pops with a whisper-soft ember bed', zh: '清脆温暖的壁炉木柴爆裂声' },
        defaultVol: 0.52,
        synth: { kind: 'hearth', freq: 170, scale: 0.08, crackleRate: 0.58, crackleFreq: 1550, crackleGain: 0.42 },
      },
      {
        id: 'window_rain',
        emoji: '🌧️',
        name: { en: 'Window Raindrops', zh: '窗棂细雨' },
        desc: { en: 'Delicate raindrops tapping glass (soft, never loud)', zh: '轻柔敲击玻璃窗的细密雨滴声' },
        defaultVol: 0.40,
        synth: { kind: 'rain', freq: 920, q: 0.7, scale: 0.09, dripRate: 0.56, dripGain: 0.16 },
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
        synth: { kind: 'water_brook', freq: 1280, q: 1.4, lfoRate: 0.28, lfoDepth: 220, scale: 0.075, dripRate: 0.48, dripGain: 0.14, bambooRate: 0.65, bambooGain: 0.34 },
      },
      {
        id: 'furin_chimes',
        emoji: '🎐',
        name: { en: 'Kyoto Glass Wind Chimes', zh: '玻璃风铃' },
        desc: { en: 'Sparkling Japanese pentatonic glass furin bells', zh: '清澈透亮的日式玻璃风铃轻鸣' },
        defaultVol: 0.64,
        synth: { kind: 'chimes', scale: 0, chimeRate: 0.72, chimeGain: 0.13, chimeDecay: 2.2, chimeCluster: true, chimeNotes: [1046.5, 1174.66, 1318.5, 1567.98, 1760.0] },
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
        defaultVol: 0.36,
        synth: { kind: 'rain', freq: 1040, q: 0.75, scale: 0.07, dripRate: 0.64, dripGain: 0.17 },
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
        synth: { kind: 'water_lap', freq: 560, q: 0.85, lfoRate: 0.24, lfoDepth: 200, scale: 0.095, dripRate: 0.56, dripGain: 0.16 },
      },
      {
        id: 'lantern_bells',
        emoji: '🏮',
        name: { en: 'Festival Brass Bells', zh: '花灯清铃' },
        desc: { en: 'Warm tiny shrine bells tinkling beside paper lanterns', zh: '樱花灯笼旁清甜晃动的祭典铜铃' },
        defaultVol: 0.46,
        synth: { kind: 'chimes', scale: 0, chimeRate: 0.58, chimeGain: 0.11, chimeDecay: 1.7, chimeNotes: [783.99, 880.0, 1046.5, 1318.5] },
      },
      {
        id: 'river_frogs',
        emoji: '🐸',
        name: { en: 'Riverside Frogs & Crickets', zh: '河畔蛙虫' },
        desc: { en: 'Peaceful spring evening frogs & soft riverbank crickets', zh: '春夜水岸间舒缓起伏的蛙声与虫鸣' },
        defaultVol: 0.48,
        synth: { kind: 'frog_crickets', frogRate: 0.44, frogGain: 0.13, cricketRate: 0.52, cricketGain: 0.065, cricketFreq: 3650 },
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
        synth: { kind: 'cup_clink', steamFreq: 2250, scale: 0.055, clinkRate: 0.45, clinkGain: 0.13, clinkFreq: 2150 },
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
        synth: { kind: 'rain', freq: 1120, q: 0.72, scale: 0.075, dripRate: 0.60, dripGain: 0.16 },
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
        synth: { kind: 'chimes', scale: 0, chimeRate: 0.66, chimeGain: 0.14, chimeDecay: 3.1, chimeCluster: true, chimeNotes: [392.0, 440.0, 523.25, 587.33, 659.25] },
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
        synth: { kind: 'hearth', freq: 210, scale: 0.055, crackleRate: 0.46, crackleFreq: 1750, crackleGain: 0.34 },
      },
      {
        id: 'stone_drips',
        emoji: '🌧️',
        name: { en: 'Courtyard Stone Drips', zh: '青石檐滴' },
        desc: { en: 'Sparse peaceful droplets falling onto quiet flagstones', zh: '深院青石阶上清疏安静的滴水声' },
        defaultVol: 0.36,
        synth: { kind: 'rain', freq: 880, q: 0.8, scale: 0.06, dripRate: 0.54, dripGain: 0.16 },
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
        synth: { kind: 'hearth', freq: 185, scale: 0.075, crackleRate: 0.56, crackleFreq: 1420, crackleGain: 0.42 },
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
        defaultVol: 0.30,
        synth: { kind: 'sand_whisper', freq: 2100, q: 1.4, lfoRate: 0.16, lfoDepth: 320, scale: 0.065 },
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
        synth: { kind: 'water_lap', freq: 490, q: 0.85, lfoRate: 0.18, lfoDepth: 170, scale: 0.09, dripRate: 0.48, dripGain: 0.15 },
      },
      {
        id: 'oasis_frogs',
        emoji: '🐸',
        name: { en: 'Oasis Frogs & Crickets', zh: '绿洲蛙虫' },
        desc: { en: 'Rhythmic warm twilight chorus along the palm shoreline', zh: '棕榈水岸边清脆舒缓的夏夜蛙鸣与虫吟' },
        defaultVol: 0.56,
        synth: { kind: 'frog_crickets', frogRate: 0.50, frogGain: 0.14, cricketRate: 0.62, cricketGain: 0.075, cricketFreq: 3500 },
      },
      {
        id: 'palm_whisper',
        emoji: '🌴',
        name: { en: 'Palm Leaf Swish', zh: '棕榈轻摇' },
        desc: { en: 'Feather-light desert breeze rustling palm fronds', zh: '轻拂棕榈叶梢的柔和夜风' },
        defaultVol: 0.28,
        synth: { kind: 'sand_whisper', freq: 1250, q: 1.2, lfoRate: 0.12, lfoDepth: 220, scale: 0.06 },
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
        synth: { kind: 'water_lap', freq: 580, q: 0.8, lfoRate: 0.22, lfoDepth: 190, scale: 0.09, dripRate: 0.52, dripGain: 0.15 },
      },
      {
        id: 'mission_bells',
        emoji: '🔔',
        name: { en: 'Distant Plaza Bells', zh: '老城远钟' },
        desc: { en: 'Warm nostalgic bronze bell chimes across the twilight town', zh: '老城广场傍晚悠扬飘来的温柔钟鸣' },
        defaultVol: 0.44,
        synth: { kind: 'chimes', scale: 0, chimeRate: 0.44, chimeGain: 0.12, chimeDecay: 3.4, chimeNotes: [329.63, 392.0, 440.0, 523.25] },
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
        synth: { kind: 'frog_crickets', frogRate: 0, cricketRate: 0.74, cricketGain: 0.085, cricketFreq: 3850 },
      },
      {
        id: 'altar_candles',
        emoji: '🕯️',
        name: { en: 'Altar Candlelight', zh: '烛火微光' },
        desc: { en: 'Cozy popping beeswax candles around marigold petals', zh: '金色花瓣旁温暖轻爆的蜂蜡烛火声' },
        defaultVol: 0.48,
        synth: { kind: 'hearth', freq: 205, scale: 0.06, crackleRate: 0.48, crackleFreq: 1620, crackleGain: 0.36 },
      },
      {
        id: 'papel_picado',
        emoji: '🎐',
        name: { en: 'Papel Picado Flutter', zh: '剪纸轻摇' },
        desc: { en: 'Soft papery banners fluttering overhead in warm air', zh: '头顶彩色剪纸旗轻柔沙沙摇曳' },
        defaultVol: 0.30,
        synth: { kind: 'sand_whisper', freq: 1680, q: 1.3, lfoRate: 0.22, lfoDepth: 280, scale: 0.065 },
      },
    ],
  },
  usa_diner: {
    emoji: '🪩',
    name: { en: 'Route 66 Neon Diner', zh: '66号公路霓虹' },
    desc: { en: 'Lo-fi diner Rhodes piano, vintage vinyl crackle, coffee cups & distant thunder', zh: '复古电钢和弦、黑胶噼啪、咖啡杯轻碰与远方闷雷' },
    layers: [
      {
        id: 'diner_rhodes',
        emoji: '🎹',
        name: { en: 'Late-Night Lo-Fi Rhodes', zh: '深夜复古电钢' },
        desc: { en: 'Warm dusty jazz seventh chords drifting from the jukebox', zh: '复古点唱机流淌出的慵懒爵士电钢慢和弦' },
        defaultVol: 0.66,
        synth: { kind: 'rhodes', rate: 0.56, gain: 0.14 },
      },
      {
        id: 'diner_vinyl',
        emoji: '📻',
        name: { en: 'Jukebox Vinyl Crackle', zh: '黑胶唱片噼啪' },
        desc: { en: 'Crisp nostalgic analog record pops & soft turntable warmth', zh: '真实治愈的黑胶唱片细碎爆音与模拟暖噪' },
        defaultVol: 0.62,
        synth: { kind: 'vinyl', freq: 1850, q: 0.9, scale: 0.055, vinylRate: 0.68, vinylGain: 0.32 },
      },
      {
        id: 'diner_coffee',
        emoji: '☕',
        name: { en: 'Coffee Mug & Simmer', zh: '咖啡杯与微沸' },
        desc: { en: 'Cozy ceramic diner mug clinks & quiet coffee pot steam', zh: '深夜餐吧清脆的瓷杯轻碰与微弱咖啡壶蒸汽' },
        defaultVol: 0.48,
        synth: { kind: 'cup_clink', steamFreq: 2150, scale: 0.05, clinkRate: 0.46, clinkGain: 0.13, clinkFreq: 1880 },
      },
      {
        id: 'desert_thunder',
        emoji: '🌩️',
        name: { en: 'Distant Mesa Thunder', zh: '公路远雷与雨' },
        desc: { en: 'Soft rolling desert thunder & light neon-window rain', zh: '遥远公路天际温柔滚过的闷雷与窗外微雨' },
        defaultVol: 0.52,
        synth: { kind: 'thunder', scale: 0.06, thunderRate: 0.44, thunderGain: 0.30, dripRate: 0.44, dripGain: 0.13 },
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
        synth: { kind: 'hearth', freq: 185, scale: 0.09, crackleRate: 0.68, crackleFreq: 1360, crackleGain: 0.46 },
      },
      {
        id: 'canyon_owl_crickets',
        emoji: '🦉',
        name: { en: 'Canyon Owl & Crickets', zh: '峡谷夜鸮虫鸣' },
        desc: { en: 'Echoing desert owl hoots & crisp Milky Way crickets', zh: '红岩峡谷间的悠远夜鸮啼叫与清脆夏夜虫鸣' },
        defaultVol: 0.60,
        synth: { kind: 'owl_crickets', owlRate: 0.42, owlGain: 0.14, owlFreq: 340, cricketRate: 0.64, cricketGain: 0.08, cricketFreq: 3950 },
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
        synth: { kind: 'cat_purr', scale: 0.32 },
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
        synth: { kind: 'cup_clink', steamFreq: 2450, scale: 0.055, clinkRate: 0.52, clinkGain: 0.14, clinkFreq: 2450 },
      },
      {
        id: 'paris_vinyl',
        emoji: '📻',
        name: { en: 'Bistro Vinyl Warmth', zh: '法式黑胶底噪' },
        desc: { en: 'Cozy analog turntable pops inside the candlelit café', zh: '老唱片机轻转时的细腻暖噪与轻爆音' },
        defaultVol: 0.48,
        synth: { kind: 'vinyl', freq: 1620, q: 0.85, scale: 0.05, vinylRate: 0.58, vinylGain: 0.28 },
      },
      {
        id: 'awning_rain',
        emoji: '🌧️',
        name: { en: 'Café Awning Raindrops', zh: '露台雨篷雨滴' },
        desc: { en: 'Light crisp raindrops pattering on the striped awning', zh: '轻快细碎的巴黎小雨敲打咖啡馆雨篷' },
        defaultVol: 0.42,
        synth: { kind: 'rain', freq: 1050, q: 0.72, scale: 0.08, dripRate: 0.62, dripGain: 0.17 },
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
        synth: { kind: 'clock', intervalMs: 1250, tickFreq: 860, tockFreq: 680, scale: 0.25 },
      },
      {
        id: 'marble_fireplace',
        emoji: '🔥',
        name: { en: 'Marble Fireplace', zh: '大理石壁炉' },
        desc: { en: 'Rich aristocratic hearth logs crackling softly in candlelight', zh: '大理石壁炉中深沉温暖的炉火木柴噼啪声' },
        defaultVol: 0.50,
        synth: { kind: 'hearth', freq: 175, scale: 0.075, crackleRate: 0.50, crackleFreq: 1380, crackleGain: 0.38 },
      },
      {
        id: 'chandelier_crystal',
        emoji: '✨',
        name: { en: 'Crystal Chandelier Tinkle', zh: '水晶吊灯清响' },
        desc: { en: 'Delicate glassy high harmonics sparkling from tall chandeliers', zh: '高悬水晶吊灯微颤时清灵细碎的琉璃声' },
        defaultVol: 0.44,
        synth: { kind: 'chimes', scale: 0, chimeRate: 0.54, chimeGain: 0.10, chimeDecay: 2.0, chimeCluster: true, chimeNotes: [1318.5, 1567.98, 1760.0, 2093.0] },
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
        if (s.kind === 'rhodes') {
          this._playRhodesChord(vol * (s.gain || 0.14));
          break;
        }
        if (s.kind === 'chimes') {
          this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.12), s.chimeDecay || 2.2, s.chimeCluster);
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

  _buildLayerNode(layer, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return null;

    const s = layer.synth || {};
    const kind = s.kind || 'rain';
    const scale = s.scale ?? 0.08;
    const nodes = [];
    const gain = ctx.createGain();

    if (kind === 'cat_purr') {
      const deepCat = this.catId === 'mainecoon' || this.catId === 'maneki';
      const carrierFreq = deepCat ? 44 : this.catId === 'persian' ? 58 : 50;
      const rattleFreq = deepCat ? 22 : 26;

      const carrier = ctx.createOscillator();
      carrier.type = 'triangle';
      carrier.frequency.value = carrierFreq;

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.value = carrierFreq * 0.5;
      const subGain = ctx.createGain();
      subGain.gain.value = 0.5;
      sub.connect(subGain);

      const flutter = ctx.createOscillator();
      flutter.type = 'sine';
      flutter.frequency.value = rattleFreq;
      const flutterDepth = ctx.createGain();
      flutterDepth.gain.value = 0.36;
      const flutterAmp = ctx.createGain();
      flutterAmp.gain.value = 0.58;
      flutter.connect(flutterDepth);
      flutterDepth.connect(flutterAmp.gain);

      const breathLfo = ctx.createOscillator();
      breathLfo.type = 'sine';
      breathLfo.frequency.value = 0.25;
      const breathDepth = ctx.createGain();
      breathDepth.gain.value = 0.42;
      const breathAmp = ctx.createGain();
      breathAmp.gain.value = 0.54;
      breathLfo.connect(breathDepth);
      breathDepth.connect(breathAmp.gain);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = deepCat ? 165 : 210;

      carrier.connect(lp);
      subGain.connect(lp);
      lp.connect(flutterAmp);
      flutterAmp.connect(breathAmp);
      breathAmp.connect(gain);

      carrier.start();
      sub.start();
      flutter.start();
      breathLfo.start();
      nodes.push(carrier, sub, flutter, breathLfo);
    } else if (kind === 'harmonic_pad') {
      // Warm meditative temple fifth drone (zero wind hiss!)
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
    } else if (kind === 'hearth' || kind === 'thunder') {
      // Tiny whisper-low warm bed so crackles & distant thunder shine cleanly
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = s.freq || 165;
      src.connect(lp);
      lp.connect(gain);
      src.start();
      nodes.push(src);
    } else {
      // Whisper-light textured bed (rain, water_lap, water_brook, sand_whisper, cup_clink steam, vinyl floor)
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === 'water_lap' ? 'lowpass' : 'bandpass';
      filter.frequency.value = s.steamFreq || s.freq || 960;
      filter.Q.value = s.q || 0.9;

      if (s.lfoRate) {
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = s.lfoRate;
        const lg = ctx.createGain();
        lg.gain.value = s.lfoDepth || 180;
        lfo.connect(lg);
        lg.connect(filter.frequency);
        lfo.start();
        nodes.push(lfo);
      }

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
          this._playClockTick(isTick ? s.tickFreq : s.tockFreq, vol * (s.scale || 0.22), isTick);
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

    // 1) Crisp micro-foley: fireplace crackles & vinyl pops (~200ms)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.02) continue;
          const s = layer.synth || {};
          if (s.crackleRate && Math.random() < s.crackleRate) {
            this._playCrackle(vol * (s.crackleGain || 0.38), (s.crackleFreq || 1450) + Math.random() * 2000, 0.019);
          }
          if (s.vinylRate && Math.random() < s.vinylRate) {
            this._playCrackle(vol * (s.vinylGain || 0.28), 2700 + Math.random() * 3400, 0.007);
          }
        }
      }, 200)
    );

    // 2) Distinct nature & indoor foley: raindrops, crickets, frogs, porcelain cup clinks (~1.25s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.03) continue;
          const s = layer.synth || {};
          if (s.dripRate && Math.random() < s.dripRate) {
            this._playWaterDrop(vol * (s.dripGain || 0.15));
          }
          if (s.cricketRate && Math.random() < s.cricketRate) {
            this._playNightCricket(vol * (s.cricketGain || 0.075), s.cricketFreq || 3750);
          }
          if (s.frogRate && Math.random() < s.frogRate * 0.45) {
            this._playFrogCroak(vol * (s.frogGain || 0.13));
          }
          if (s.clinkRate && Math.random() < s.clinkRate * 0.42) {
            this._playPorcelainClink(s.clinkFreq || 2150, vol * (s.clinkGain || 0.13));
          }
        }
      }, 1250)
    );

    // 3) Recognizable scene signatures: koto/guqin/oud/guitar/marimba/harp/piano, Rhodes, chimes, bamboo, birds, owl, thunder (~2.8s)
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
          if (s.kind === 'rhodes' && Math.random() < (s.rate || 0.52)) {
            this._playRhodesChord(vol * (s.gain || 0.14));
          }
          if (s.chimeRate && Math.random() < s.chimeRate) {
            this._playChimeEvent(s.chimeNotes, vol * (s.chimeGain || 0.12), s.chimeDecay || 2.3, s.chimeCluster);
          }
          if (s.bambooRate && Math.random() < s.bambooRate) {
            this._playBambooClack(vol * (s.bambooGain || 0.32));
          }
          if (s.birdRate && Math.random() < s.birdRate) {
            this._playBirdCall(s.birdStyle || 'valley', vol * (s.birdGain || 0.11));
          }
          if (s.owlRate && Math.random() < s.owlRate) {
            this._playOwlHoot(s.owlFreq || 360, vol * (s.owlGain || 0.14));
          }
          if (s.thunderRate && Math.random() < s.thunderRate) {
            this._playDistantThunder(vol * (s.thunderGain || 0.28));
          }
        }
      }, 2800)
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

  // ==================== STUDIO FOLEY & MUSICAL SYNTHESIZERS ====================
  _playClockTick(freq, vol, isTick) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.022);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 5.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol * (isTick ? 1.0 : 0.78), now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 0.042);
    osc.connect(bp);
    bp.connect(g);
    this._connectStereo(g, isTick ? -0.18 : 0.18);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  _playPorcelainClink(baseFreq, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.9;
    const hits = Math.random() < 0.45 ? 2 : 1;
    for (let h = 0; h < hits; h++) {
      const t = now + h * 0.14;
      const f = baseFreq * (0.94 + Math.random() * 0.14);
      [1, 2.32].forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f * ratio;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0004, t);
        g.gain.linearRampToValueAtTime(vol * (idx === 0 ? 1.0 : 0.42), t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0003, t + (idx === 0 ? 0.24 : 0.10));
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    }
  }

  _playPluckedPhrase(timbre = 'harp', notes = [261.63, 329.63, 392.0], vol = 0.16) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !notes?.length) return;
    const now = ctx.currentTime;
    const count = timbre === 'guqin' ? 1 + (Math.random() < 0.45 ? 1 : 0) : 2 + Math.floor(Math.random() * 2);
    const stepSec = timbre === 'harp' ? 0.22 : timbre === 'guqin' ? 0.65 : timbre === 'marimba' ? 0.30 : 0.36;
    const baseIdx = Math.floor(Math.random() * notes.length);
    const pan = (Math.random() - 0.5) * 0.8;

    for (let i = 0; i < count; i++) {
      const idx = Math.max(0, Math.min(notes.length - 1, baseIdx + (Math.random() < 0.65 ? i : -i)));
      const freq = notes[idx];
      const t = now + i * stepSec;
      this._playSinglePluck(timbre, freq, vol * (1 - i * 0.12), t, pan + i * 0.08);
    }
  }

  _playSinglePluck(timbre, freq, vol, t, pan) {
    const ctx = this.soundEngine.ctx;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';

    let decay = 1.9;
    if (timbre === 'guqin') {
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.985, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.09); // Signature Guqin silk-string slide!
      osc2.frequency.value = freq * 2.0;
      lp.frequency.setValueAtTime(freq * 4.2, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 2.4);
      decay = 2.8;
    } else if (timbre === 'koto') {
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 2.004;
      lp.frequency.setValueAtTime(freq * 5.0, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 1.5);
      decay = 1.8;
    } else if (timbre === 'oud') {
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 1.003; // Double-course warm oud unison!
      lp.frequency.setValueAtTime(freq * 4.0, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.3, t + 1.2);
      decay = 1.45;
    } else if (timbre === 'marimba') {
      osc.type = 'sine';
      osc2.type = 'sine';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 4.0; // Signature wooden marimba 4x overtone!
      lp.frequency.setValueAtTime(freq * 5.0, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.8, t + 0.35);
      decay = 0.65;
    } else if (timbre === 'guitar') {
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 2.0;
      lp.frequency.setValueAtTime(freq * 3.8, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.3, t + 1.6);
      decay = 1.9;
    } else if (timbre === 'piano') {
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 2.002;
      lp.frequency.setValueAtTime(freq * 4.5, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.5, t + 2.0);
      decay = 2.2;
    } else {
      // Baroque / Oasis Harp
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.value = freq;
      osc2.frequency.value = freq * 2.0;
      lp.frequency.setValueAtTime(freq * 5.2, t);
      lp.frequency.exponentialRampToValueAtTime(freq * 1.6, t + 2.2);
      decay = 2.5;
    }

    const g2 = ctx.createGain();
    g2.gain.value = timbre === 'marimba' ? 0.24 : 0.32;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0003, t + decay);

    osc.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    lp.connect(g);
    this._connectStereo(g, pan, true);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + decay + 0.08);
    osc2.stop(t + decay + 0.08);
  }

  _playRhodesChord(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    // Dusty warm Route 66 late-night Major-7 / Minor-9 voicings
    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [196.0, 246.94, 293.66, 349.23], // G7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
    ];
    const chord = chords[Math.floor(Math.random() * chords.length)];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1250;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 3.2);

    lp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 0.4, true);

    chord.forEach((f, i) => {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const tine = ctx.createOscillator();
      tine.type = 'triangle';
      tine.frequency.value = f * 2.002;
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.22, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(lp);
      tine.connect(tg);
      tg.connect(lp);
      osc.start(t);
      tine.start(t);
      osc.stop(now + 3.3);
      tine.stop(now + 0.6);
    });
  }

  _playChimeEvent(notes, vol, decay = 2.3, cluster = false) {
    const list = notes || [587.33, 659.25, 880.0, 1046.5];
    const count = cluster ? 2 + Math.floor(Math.random() * 2) : 1;
    const now = this.soundEngine.ctx?.currentTime;
    if (now === undefined) return;
    const basePan = (Math.random() - 0.5) * 0.9;
    for (let i = 0; i < count; i++) {
      const f = list[Math.floor(Math.random() * list.length)];
      this._playWhisperChime(f, vol * (1 - i * 0.18), decay, now + i * (0.14 + Math.random() * 0.12), basePan + i * 0.1);
    }
  }

  _playWhisperChime(freq, vol, decay = 2.4, startTime = null, pan = null) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = startTime ?? ctx.currentTime;
    const p = pan ?? (Math.random() - 0.5) * 1.1;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = freq * 2.756; // Real metallic/glass bell partial!
    const ovGain = ctx.createGain();
    ovGain.gain.value = 0.20;
    overtone.connect(ovGain);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0003, now + decay);

    osc.connect(g);
    ovGain.connect(g);
    this._connectStereo(g, p, true);
    osc.start(now);
    overtone.start(now);
    osc.stop(now + decay + 0.08);
    overtone.stop(now + decay + 0.08);
  }

  _playCrackle(vol, freq, dur) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const len = Math.max(64, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.value = vol * (0.55 + Math.random() * 0.85);
    src.connect(bp);
    bp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.1);
    src.start(now);
  }

  _playWaterDrop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const fStart = 620 + Math.random() * 540;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fStart * 1.72, now + 0.06);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.095);
    osc.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.2, true);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  _playNightCricket(vol, centerFreq = 3750) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.25;
    const baseF = centerFreq + (Math.random() - 0.5) * 320;
    const chirps = 3 + Math.floor(Math.random() * 2);
    for (let i = 0; i < chirps; i++) {
      const t = now + i * 0.088;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseF;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.062);
      osc.connect(g);
      this._connectStereo(g, pan);
      osc.start(t);
      osc.stop(t + 0.072);
    }
  }

  _playFrogCroak(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const base = 185 + Math.random() * 45;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.24;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.38, t + 0.12);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 540;
      bp.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.16);
      osc.connect(bp);
      bp.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      osc.stop(t + 0.18);
    }
  }

  _playOwlHoot(baseFreq = 360, vol = 0.14) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.0;
    // Classic gentle "hoo... hoo-hooo"
    const pattern = [
      { dt: 0, dur: 0.28, f: baseFreq },
      { dt: 0.42, dur: 0.52, f: baseFreq * 0.92 },
    ];
    pattern.forEach(({ dt, dur, f }) => {
      const t = now + dt;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 1.03, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0003, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
      osc.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  }

  _playBambooClack(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 0.85;
    // Double hollow bamboo shishi-odoshi: primary tip knock + tiny bounce!
    [
      { dt: 0, gain: 1.0, f: 560 },
      { dt: 0.14, gain: 0.35, f: 610 },
    ].forEach(({ dt, gain: gm, f }) => {
      const t = now + dt;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.055);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f * 0.88;
      bp.Q.value = 7.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(vol * gm, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.18);
      osc.connect(bp);
      bp.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(t);
      osc.stop(t + 0.21);
    });
  }

  _playDistantThunder(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain || !this.brownBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.brownBuffer;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(115, now);
    lp.frequency.exponentialRampToValueAtTime(48, now + 3.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 3.4);
    src.connect(lp);
    lp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 0.8);
    src.start(now);
    src.stop(now + 3.5);
  }

  _playBirdCall(style = 'valley', vol = 0.11) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    if (style === 'warbler') {
      // Japanese Uguisu (Ho-hokekyo) gentle 2-part mountain call
      const notes = [
        { dt: 0, dur: 0.36, f0: 1480, f1: 1520 },
        { dt: 0.44, dur: 0.14, f0: 2150, f1: 1850 },
        { dt: 0.62, dur: 0.20, f0: 2350, f1: 1920 },
      ];
      notes.forEach(({ dt, dur, f0, f1 }) => {
        const t = now + dt;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0003, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0003, t + dur);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      });
    } else if (style === 'tropical') {
      // Two bright cheerful rising chirps
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.22;
        const f0 = 1850 + i * 240;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.32, t + 0.14);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0003, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0003, t + 0.17);
        osc.connect(g);
        this._connectStereo(g, pan, true);
        osc.start(t);
        osc.stop(t + 0.20);
      }
    } else {
      // Valley misty songbird glide
      const f0 = 1520 + Math.random() * 260;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.24, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.90, now + 0.44);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0003, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0003, now + 0.48);
      osc.connect(g);
      this._connectStereo(g, pan, true);
      osc.start(now);
      osc.stop(now + 0.52);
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
