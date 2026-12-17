// Pure Web Audio procedural ASMR & Sleep Companion Synthesizer (0 KB audio assets, Xiaohongshu-safe!)
// Architecture:
//   - Main Lullaby: Equipped Wooden Fish + Long-Sustain Alms Bowl played at a slow, sleepy breathing pace (32 -> 22 BPM).
//   - Scene-Exclusive ASMR Soundscapes: All 13 scenes each have 4 unique, bespoke ambient sound layers
//     that the player can individually mix (0% - 100%) per scene.

export const SCENE_ASMR_PROFILES = {
  home: {
    emoji: '🏠',
    name: { en: 'Cozy Cat Home', zh: '猫猫温馨小屋' },
    desc: { en: 'Rain on the window, purring cat, warm hearth & tea', zh: '窗外微雨、猫咪呼噜、壁炉暖火与煮茶声' },
    layers: [
      {
        id: 'window_rain',
        emoji: '🌧️',
        name: { en: 'Window Rain', zh: '窗外微雨' },
        desc: { en: 'Soft raindrops tapping the Home window glass', zh: '细雨轻敲小屋玻璃窗' },
        defaultVol: 0.62,
        synth: { kind: 'rain', freq: 760, q: 0.48, scale: 0.40, dripRate: 0.36 },
      },
      {
        id: 'cat_purr',
        emoji: '🐱',
        name: { en: 'Cat Purr', zh: '猫咪呼噜' },
        desc: { en: 'Warm breathing purr of your companion cat', zh: '身边猫猫温柔绵长的呼噜声' },
        defaultVol: 0.54,
        synth: { kind: 'cat_purr', scale: 0.25 },
      },
      {
        id: 'cozy_hearth',
        emoji: '🔥',
        name: { en: 'Warm Hearth', zh: '壁炉微火' },
        desc: { en: 'Gentle wooden embers crackling softly indoors', zh: '室内炉火轻柔噼啪作响' },
        defaultVol: 0.32,
        synth: { kind: 'hearth', freq: 200, scale: 0.34, crackleRate: 0.34, crackleFreq: 1450 },
      },
      {
        id: 'kettle_steam',
        emoji: '🍵',
        name: { en: 'Simmering Kettle', zh: '煮茶微沸' },
        desc: { en: 'Quiet murmur of a warm iron tea kettle', zh: '炉上铁壶细密温润的沸水声' },
        defaultVol: 0.18,
        synth: { kind: 'steam', freq: 2350, q: 0.85, scale: 0.20 },
      },
    ],
  },
  jp_shrine: {
    emoji: '⛩️',
    name: { en: 'Kyoto Zen Temple', zh: '京都古禅寺' },
    desc: { en: 'Cedar eave rain, bamboo water basin, wind chimes & pine breeze', zh: '古寺檐雨、鹿威竹泉、清脆风铃与杉林松风' },
    layers: [
      {
        id: 'eave_rain',
        emoji: '🌧️',
        name: { en: 'Cedar Eave Rain', zh: '古寺檐雨' },
        desc: { en: 'Steady rain falling from wooden shrine eaves', zh: '顺着古寺木檐滴落的绵绵细雨' },
        defaultVol: 0.58,
        synth: { kind: 'rain', freq: 860, q: 0.52, scale: 0.40, dripRate: 0.48 },
      },
      {
        id: 'shishi_odoshi',
        emoji: '🎋',
        name: { en: 'Bamboo Basin & Brook', zh: '鹿威竹泉' },
        desc: { en: 'Trickling stone water basin with hollow bamboo clacks', zh: '石钵潺潺流水与清脆竹筒敲石声' },
        defaultVol: 0.48,
        synth: { kind: 'water_brook', freq: 1120, q: 1.05, lfoRate: 0.22, lfoDepth: 240, scale: 0.32, dripRate: 0.30, bambooRate: 0.24 },
      },
      {
        id: 'furin_chimes',
        emoji: '🎐',
        name: { en: 'Temple Wind Chimes', zh: '檐下风铃' },
        desc: { en: 'Whisper-soft Kyoto glass furin chimes in the mist', zh: '山间雾气中轻轻摇曳的玻璃风铃' },
        defaultVol: 0.34,
        synth: { kind: 'chimes', freq: 560, q: 1.4, lfoRate: 0.11, lfoDepth: 160, scale: 0.22, chimeRate: 0.48, chimeNotes: [587.33, 659.25, 880.0, 1046.5, 1174.66] },
      },
      {
        id: 'cedar_breeze',
        emoji: '🌲',
        name: { en: 'Cedar Mountain Wind', zh: '杉林松风' },
        desc: { en: 'Low misty wind drifting through ancient cypress trees', zh: '拂过古老杉树林的深沉清风' },
        defaultVol: 0.30,
        synth: { kind: 'wind', freq: 340, q: 0.9, lfoRate: 0.08, lfoDepth: 110, scale: 0.36 },
      },
    ],
  },
  jp_festival: {
    emoji: '🌸',
    name: { en: 'Lantern Sakura River', zh: '樱花灯笼祭' },
    desc: { en: 'River boat ripples, sakura breeze, lantern bells & night crickets', zh: '画舫河水、夜樱微风、花灯轻铃与河畔虫鸣' },
    layers: [
      {
        id: 'river_hull',
        emoji: '🚣',
        name: { en: 'River Hull Lapping', zh: '画舫水波' },
        desc: { en: 'Gentle lantern-lit river ripples against the wooden boat', zh: '温柔拍打木船船舷的灯影河水' },
        defaultVol: 0.60,
        synth: { kind: 'water_lap', freq: 510, q: 0.72, lfoRate: 0.16, lfoDepth: 185, scale: 0.40, dripRate: 0.26 },
      },
      {
        id: 'sakura_breeze',
        emoji: '🌸',
        name: { en: 'Night Sakura Breeze', zh: '夜樱微风' },
        desc: { en: 'Silky spring air carrying falling cherry blossom petals', zh: '吹落漫天樱瓣的柔和春夜微风' },
        defaultVol: 0.42,
        synth: { kind: 'sand_whisper', freq: 920, q: 0.9, lfoRate: 0.13, lfoDepth: 260, scale: 0.26 },
      },
      {
        id: 'lantern_bells',
        emoji: '🏮',
        name: { en: 'Paper Lantern Bells', zh: '花灯清铃' },
        desc: { en: 'Warm delicate festival bells swaying across the water', zh: '水面花灯随风轻晃的清甜小铃' },
        defaultVol: 0.30,
        synth: { kind: 'chimes', freq: 620, q: 1.5, lfoRate: 0.12, lfoDepth: 140, scale: 0.18, chimeRate: 0.44, chimeNotes: [523.25, 659.25, 783.99, 987.77, 1318.5] },
      },
      {
        id: 'river_crickets',
        emoji: '🦗',
        name: { en: 'Riverside Crickets', zh: '河畔虫鸣' },
        desc: { en: 'Calm evening insects singing along the mossy bank', zh: '河岸草丛间悠然起伏的夜虫声' },
        defaultVol: 0.28,
        synth: { kind: 'crickets', freq: 380, q: 0.9, scale: 0.16, cricketRate: 0.48, cricketFreq: 3750 },
      },
    ],
  },
  cn_teahouse: {
    emoji: '🏞️',
    name: { en: 'Jiangnan Misty Lake', zh: '江南青花茶亭' },
    desc: { en: 'Bamboo raft rain, lake ripples, oolong kettle & misty valley', zh: '乌篷细雨、竹筏水声、烹茶微沸与远山烟雾' },
    layers: [
      {
        id: 'canopy_drizzle',
        emoji: '🌧️',
        name: { en: 'Misty Lake Drizzle', zh: '烟雨落篷' },
        desc: { en: 'Fine Jiangnan drizzle pattering on the bamboo awning', zh: '细密烟雨轻轻落在竹篷顶上' },
        defaultVol: 0.60,
        synth: { kind: 'rain', freq: 980, q: 0.46, scale: 0.38, dripRate: 0.44 },
      },
      {
        id: 'raft_ripples',
        emoji: '🚣',
        name: { en: 'Bamboo Raft Ripples', zh: '竹筏水声' },
        desc: { en: 'Emerald river water gently rocking beneath bamboo poles', zh: '碧绿江水在竹筏下轻轻荡漾' },
        defaultVol: 0.48,
        synth: { kind: 'water_lap', freq: 470, q: 0.68, lfoRate: 0.14, lfoDepth: 165, scale: 0.38, dripRate: 0.22 },
      },
      {
        id: 'oolong_kettle',
        emoji: '🍵',
        name: { en: 'Pouring Oolong & Kettle', zh: '烹茶沸水' },
        desc: { en: 'Soft simmering charcoal kettle beside the celadon teapot', zh: '青花茶壶旁炭火小炉的温润水沸' },
        defaultVol: 0.34,
        synth: { kind: 'steam', freq: 2200, q: 0.82, scale: 0.22 },
      },
      {
        id: 'mountain_mist',
        emoji: '🐦',
        name: { en: 'Misty Valley & Birds', zh: '远山薄雾' },
        desc: { en: 'Airy karst mountain mist with rare distant songbirds', zh: '空灵山谷薄雾与偶闻的远山清啼' },
        defaultVol: 0.26,
        synth: { kind: 'mist_birds', freq: 520, q: 0.8, scale: 0.22, birdRate: 0.28 },
      },
    ],
  },
  cn_lantern: {
    emoji: '🏮',
    name: { en: 'Imperial Lantern Courtyard', zh: '金檐宫灯夜' },
    desc: { en: 'Glazed-tile wind, bronze eave bells, incense stillness & stone rain', zh: '宫檐夜风、檐角铜铃、沉香静谧与青石细雨' },
    layers: [
      {
        id: 'palace_breeze',
        emoji: '🌬️',
        name: { en: 'Midnight Eaves Wind', zh: '宫檐夜风' },
        desc: { en: 'Slow noble night breeze sweeping across golden roof tiles', zh: '拂过金色琉璃瓦的沉静子夜清风' },
        defaultVol: 0.56,
        synth: { kind: 'wind', freq: 410, q: 1.05, lfoRate: 0.085, lfoDepth: 135, scale: 0.40 },
      },
      {
        id: 'bronze_eave_bells',
        emoji: '🔔',
        name: { en: 'Copper Eave Bells', zh: '檐角铜铃' },
        desc: { en: 'Deep pentatonic copper bells chiming from courtyard corners', zh: '飞檐四角随风轻鸣的古朴铜铃' },
        defaultVol: 0.42,
        synth: { kind: 'chimes', freq: 480, q: 1.35, lfoRate: 0.09, lfoDepth: 130, scale: 0.20, chimeRate: 0.42, chimeNotes: [392.0, 440.0, 523.25, 587.33, 659.25] },
      },
      {
        id: 'incense_stillness',
        emoji: '🪔',
        name: { en: 'Sandalwood Hall Air', zh: '沉香静谧' },
        desc: { en: 'Warm velvety pink stillness inside the lantern courtyard', zh: '如沉香萦绕般温柔包裹的静谧粉红噪' },
        defaultVol: 0.36,
        synth: { kind: 'chamber_hum', freq: 440, scale: 0.32 },
      },
      {
        id: 'courtyard_rain',
        emoji: '🌧️',
        name: { en: 'Courtyard Stone Rain', zh: '青石细雨' },
        desc: { en: 'Quiet night shower glistening on ancient stone paving', zh: '洒落在庭院青石板上的细碎夜雨' },
        defaultVol: 0.22,
        synth: { kind: 'rain', freq: 720, q: 0.5, scale: 0.34, dripRate: 0.28 },
      },
    ],
  },
  eg_temple: {
    emoji: '🏜️',
    name: { en: 'Giza Pyramid Sanctuary', zh: '吉萨金字塔圣殿' },
    desc: { en: 'Desert dune wind, drifting fine sand, temple braziers & stone hum', zh: '沙漠暖风、流沙沙沙、圣殿火盆与古殿低鸣' },
    layers: [
      {
        id: 'dune_wind',
        emoji: '🏜️',
        name: { en: 'Warm Desert Wind', zh: '沙漠暖风' },
        desc: { en: 'Deep brown-noise wind rolling smoothly over Giza dunes', zh: '掠过吉萨沙丘的低沉宽广暖风' },
        defaultVol: 0.62,
        synth: { kind: 'wind', freq: 295, q: 0.85, lfoRate: 0.075, lfoDepth: 95, scale: 0.44 },
      },
      {
        id: 'drifting_sand',
        emoji: '✨',
        name: { en: 'Drifting Fine Sand', zh: '流沙沙沙' },
        desc: { en: 'Silky high-filtered whisper of golden sand grains shifting', zh: '细腻金沙随风轻滑的沙沙低语' },
        defaultVol: 0.40,
        synth: { kind: 'sand_whisper', freq: 1750, q: 1.15, lfoRate: 0.14, lfoDepth: 340, scale: 0.22 },
      },
      {
        id: 'temple_braziers',
        emoji: '🔥',
        name: { en: 'Sanctuary Braziers', zh: '圣殿火盆' },
        desc: { en: 'Warm flickering fire bowls illuminating carved sandstone', zh: '温暖摇曳、轻声爆裂的圣殿青铜火盆' },
        defaultVol: 0.36,
        synth: { kind: 'hearth', freq: 195, scale: 0.34, crackleRate: 0.36, crackleFreq: 1350 },
      },
      {
        id: 'stone_chamber',
        emoji: '🌌',
        name: { en: 'Sacred Stone Hum', zh: '古殿低鸣' },
        desc: { en: 'Deep tranquil acoustic stillness of massive sandstone halls', zh: '巨石古殿内部沉稳包裹的低频静谧' },
        defaultVol: 0.28,
        synth: { kind: 'chamber_hum', freq: 240, scale: 0.36 },
      },
    ],
  },
  eg_oasis: {
    emoji: '🌙',
    name: { en: 'Starry Nile Oasis', zh: '尼罗星夜绿洲' },
    desc: { en: 'Nile river ripples, palm leaf rustle, oasis crickets & starry air', zh: '尼罗水波、棕榈夜风、绿洲夜虫与星夜清寂' },
    layers: [
      {
        id: 'nile_ripples',
        emoji: '🌊',
        name: { en: 'Nile River Ripples', zh: '尼罗水波' },
        desc: { en: 'Slow calm river water lapping starlit reed banks', zh: '星空下轻柔拍岸的尼罗河水声' },
        defaultVol: 0.60,
        synth: { kind: 'water_lap', freq: 450, q: 0.78, lfoRate: 0.13, lfoDepth: 165, scale: 0.42, dripRate: 0.24 },
      },
      {
        id: 'palm_fronds',
        emoji: '🌴',
        name: { en: 'Palm Frond Rustle', zh: '棕榈夜风' },
        desc: { en: 'Warm desert breeze gently swaying tall oasis palms', zh: '轻拂高大棕榈叶片的温暖绿洲晚风' },
        defaultVol: 0.42,
        synth: { kind: 'sand_whisper', freq: 1080, q: 0.95, lfoRate: 0.11, lfoDepth: 280, scale: 0.26 },
      },
      {
        id: 'oasis_crickets',
        emoji: '🦗',
        name: { en: 'Oasis Night Crickets', zh: '绿洲夜虫' },
        desc: { en: 'Soft twilight insects singing near the lantern shore', zh: '绿洲水岸草木间清浅起伏的虫鸣' },
        defaultVol: 0.32,
        synth: { kind: 'crickets', freq: 350, q: 0.9, scale: 0.16, cricketRate: 0.46, cricketFreq: 3550 },
      },
      {
        id: 'starry_air',
        emoji: '✨',
        name: { en: 'Starry Night Air', zh: '星夜清寂' },
        desc: { en: 'Cool velvety midnight stillness under desert stars', zh: '繁星穹顶下澄澈安静的夜空粉红噪' },
        defaultVol: 0.26,
        synth: { kind: 'chamber_hum', freq: 390, scale: 0.28 },
      },
    ],
  },
  mx_plaza: {
    emoji: '🛶',
    name: { en: 'Xochimilco Fiesta Canal', zh: '霍奇米尔科花船' },
    desc: { en: 'Canal boat ripples, garden breeze, distant plaza chimes & lantern warmth', zh: '运河轻波、花田晚风、远巷轻铃与彩灯暖火' },
    layers: [
      {
        id: 'canal_ripples',
        emoji: '🛶',
        name: { en: 'Canal Boat Ripples', zh: '运河轻波' },
        desc: { en: 'Warm canal water gliding past a painted flower boat', zh: '彩绘花船轻划宁静运河的柔和细浪' },
        defaultVol: 0.60,
        synth: { kind: 'water_lap', freq: 540, q: 0.66, lfoRate: 0.17, lfoDepth: 190, scale: 0.40, dripRate: 0.30 },
      },
      {
        id: 'garden_breeze',
        emoji: '🍃',
        name: { en: 'Floating Garden Breeze', zh: '花田晚风' },
        desc: { en: 'Soft warm evening wind rustling willow & marigold banks', zh: '穿过水上花田与柳梢的轻柔晚风' },
        defaultVol: 0.40,
        synth: { kind: 'sand_whisper', freq: 860, q: 0.88, lfoRate: 0.12, lfoDepth: 230, scale: 0.26 },
      },
      {
        id: 'plaza_chimes',
        emoji: '🔔',
        name: { en: 'Distant Plaza Chimes', zh: '远巷轻铃' },
        desc: { en: 'Warm nostalgic bells drifting softly from the canal town', zh: '从远处老城广场飘来的温柔钟铃余音' },
        defaultVol: 0.28,
        synth: { kind: 'chimes', freq: 520, q: 1.4, lfoRate: 0.10, lfoDepth: 140, scale: 0.18, chimeRate: 0.40, chimeNotes: [440.0, 554.37, 659.25, 880.0, 1108.73] },
      },
      {
        id: 'boat_lantern_fire',
        emoji: '🕯️',
        name: { en: 'Warm Lantern Glow', zh: '彩灯暖火' },
        desc: { en: 'Cozy flickering candle warmth inside hanging boat lanterns', zh: '船头灯笼中轻轻跃动的温暖烛火声' },
        defaultVol: 0.24,
        synth: { kind: 'hearth', freq: 230, scale: 0.28, crackleRate: 0.28, crackleFreq: 1650 },
      },
    ],
  },
  mx_fiesta: {
    emoji: '🌼',
    name: { en: 'Marigold Dusk Fiesta', zh: '万寿菊花夜' },
    desc: { en: 'Warm dusk crickets, marigold candles, evening breeze & papel picado', zh: '花夜虫鸣、烛火微光、暮色暖风与剪纸轻摇' },
    layers: [
      {
        id: 'fiesta_crickets',
        emoji: '🦗',
        name: { en: 'Marigold Night Crickets', zh: '花夜虫鸣' },
        desc: { en: 'Rich peaceful chorus of twilight crickets across the plaza', zh: '温暖花夜中此起彼伏的宁静虫鸣' },
        defaultVol: 0.56,
        synth: { kind: 'crickets', freq: 370, q: 0.92, scale: 0.22, cricketRate: 0.58, cricketFreq: 3820 },
      },
      {
        id: 'altar_candles',
        emoji: '🕯️',
        name: { en: 'Marigold Altar Candles', zh: '烛火微光' },
        desc: { en: 'Soft glowing beeswax candles & warm terracotta hearth', zh: '金色花海旁温柔跳动的蜡烛与暖意' },
        defaultVol: 0.44,
        synth: { kind: 'hearth', freq: 215, scale: 0.34, crackleRate: 0.36, crackleFreq: 1550 },
      },
      {
        id: 'dusk_breeze',
        emoji: '🌬️',
        name: { en: 'Desert Dusk Breeze', zh: '暮色暖风' },
        desc: { en: 'Velvety warm breeze swirling softly through flower petals', zh: '带着万寿菊芬芳的柔软暮色微风' },
        defaultVol: 0.36,
        synth: { kind: 'wind', freq: 350, q: 0.95, lfoRate: 0.095, lfoDepth: 115, scale: 0.36 },
      },
      {
        id: 'papel_picado',
        emoji: '🎐',
        name: { en: 'Papel Picado Flutter', zh: '剪纸轻摇' },
        desc: { en: 'Delicate papery banners fluttering overhead in the breeze', zh: '夜风中沙沙轻舞的彩色剪纸旗声' },
        defaultVol: 0.26,
        synth: { kind: 'sand_whisper', freq: 1480, q: 1.05, lfoRate: 0.18, lfoDepth: 320, scale: 0.20 },
      },
    ],
  },
  usa_diner: {
    emoji: '🪩',
    name: { en: 'Route 66 Neon Diner', zh: '66号公路霓虹' },
    desc: { en: 'Highway night rain, jukebox vinyl crackle, coffee pot & distant thunder', zh: '公路夜雨、黑胶唱片噪、咖啡壶微沸与远方闷雷' },
    layers: [
      {
        id: 'highway_rain',
        emoji: '🌧️',
        name: { en: 'Highway Blacktop Rain', zh: '公路夜雨' },
        desc: { en: 'Steady soothing rain falling on neon-lit desert asphalt', zh: '洒落在66号公路与霓虹窗外的宁静夜雨' },
        defaultVol: 0.58,
        synth: { kind: 'rain', freq: 690, q: 0.52, scale: 0.40, dripRate: 0.32 },
      },
      {
        id: 'diner_vinyl',
        emoji: '📻',
        name: { en: 'Jukebox Vinyl Crackle', zh: '黑胶唱片噪' },
        desc: { en: 'Warm nostalgic analog vinyl hiss & soft dust ticks', zh: '复古点唱机温暖治愈的黑胶底噪与轻爆音' },
        defaultVol: 0.48,
        synth: { kind: 'vinyl', freq: 1680, q: 0.72, scale: 0.24, vinylRate: 0.48 },
      },
      {
        id: 'coffee_simmer',
        emoji: '☕',
        name: { en: 'Coffee Pot Simmer', zh: '咖啡壶微沸' },
        desc: { en: 'Quiet late-night steam murmur behind the chrome counter', zh: '深夜复古餐吧吧台轻柔的咖啡微沸声' },
        defaultVol: 0.30,
        synth: { kind: 'steam', freq: 2100, q: 0.85, scale: 0.20 },
      },
      {
        id: 'desert_thunder',
        emoji: '🌩️',
        name: { en: 'Distant Desert Thunder', zh: '远方闷雷' },
        desc: { en: 'Ultra-soft low rolling thunder far across the mesa', zh: '遥远沙漠天际隐约传来的温柔低沉雷声' },
        defaultVol: 0.28,
        synth: { kind: 'thunder', freq: 145, scale: 0.30, thunderRate: 0.26 },
      },
    ],
  },
  usa_canyon: {
    emoji: '🌌',
    name: { en: 'Starlight Canyon Camp', zh: '星光峡谷营地' },
    desc: { en: 'Canyon campfire, red-rock night wind, starlight crickets & camp cat purr', zh: '峡谷篝火、峡谷夜风、星空虫鸣与营地猫呼噜' },
    layers: [
      {
        id: 'canyon_campfire',
        emoji: '🔥',
        name: { en: 'Canyon Campfire', zh: '峡谷篝火' },
        desc: { en: 'Warm crackling cedar logs & glowing sparks under the stars', zh: '星空下噼啪作响、温暖治愈的营地木柴篝火' },
        defaultVol: 0.62,
        synth: { kind: 'hearth', freq: 210, scale: 0.38, crackleRate: 0.44, crackleFreq: 1380 },
      },
      {
        id: 'canyon_wind',
        emoji: '🌌',
        name: { en: 'Deep Canyon Wind', zh: '峡谷夜风' },
        desc: { en: 'Low soothing breeze echoing gently between red-rock walls', zh: '穿梭在红岩峡谷间的深沉低回夜风' },
        defaultVol: 0.46,
        synth: { kind: 'wind', freq: 315, q: 0.98, lfoRate: 0.08, lfoDepth: 110, scale: 0.38 },
      },
      {
        id: 'canyon_crickets',
        emoji: '🦗',
        name: { en: 'Starlight Crickets', zh: '星空虫鸣' },
        desc: { en: 'Crisp desert crickets chirping beneath the Milky Way', zh: '银河下清脆安静的荒野夏夜虫鸣' },
        defaultVol: 0.34,
        synth: { kind: 'crickets', freq: 340, q: 0.95, scale: 0.16, cricketRate: 0.50, cricketFreq: 3900 },
      },
      {
        id: 'camp_cat_purr',
        emoji: '🐱',
        name: { en: 'Fireside Cat Purr', zh: '营地猫呼噜' },
        desc: { en: 'Sleepy cat purring contentedly beside the warm campfire', zh: '蜷缩在篝火旁安稳打盹的猫咪呼噜声' },
        defaultVol: 0.38,
        synth: { kind: 'cat_purr', scale: 0.24 },
      },
    ],
  },
  eu_cafe: {
    emoji: '🥐',
    name: { en: 'Montmartre Rainy Café', zh: '蒙马特雨夜咖啡馆' },
    desc: { en: 'Café awning rain, espresso steam, French vinyl & Parisian evening air', zh: '露台细雨、咖啡蒸汽、黑胶暖噪与巴黎晚风' },
    layers: [
      {
        id: 'awning_rain',
        emoji: '🌧️',
        name: { en: 'Café Awning Rain', zh: '露台细雨' },
        desc: { en: 'Crisp Parisian raindrops pattering on the striped awning', zh: '细密巴黎小雨敲打咖啡馆条纹雨篷' },
        defaultVol: 0.62,
        synth: { kind: 'rain', freq: 890, q: 0.46, scale: 0.40, dripRate: 0.48 },
      },
      {
        id: 'espresso_steam',
        emoji: '☕',
        name: { en: 'Espresso Steam Murmur', zh: '咖啡蒸汽' },
        desc: { en: 'Creamy warm hiss of an evening café espresso machine', zh: '暖黄咖啡吧台温柔绵密的蒸汽低鸣' },
        defaultVol: 0.36,
        synth: { kind: 'steam', freq: 2450, q: 0.8, scale: 0.20 },
      },
      {
        id: 'paris_vinyl',
        emoji: '📻',
        name: { en: 'French Vinyl Warmth', zh: '黑胶暖噪' },
        desc: { en: 'Soft analog turntable crackle inside the cozy bistro', zh: '老唱片机旋转时温暖细腻的沙沙噪点' },
        defaultVol: 0.42,
        synth: { kind: 'vinyl', freq: 1580, q: 0.72, scale: 0.24, vinylRate: 0.44 },
      },
      {
        id: 'paris_breeze',
        emoji: '🌬️',
        name: { en: 'Cobblestone Dusk Air', zh: '巴黎晚风' },
        desc: { en: 'Quiet evening air drifting softly down Montmartre lane', zh: '拂过石板小巷与路灯的温柔晚风' },
        defaultVol: 0.26,
        synth: { kind: 'wind', freq: 440, q: 0.85, lfoRate: 0.09, lfoDepth: 120, scale: 0.32 },
      },
    ],
  },
  eu_palace: {
    emoji: '👑',
    name: { en: 'Royal Velvet Salon', zh: '凡尔赛丝绒镜厅' },
    desc: { en: 'Rain on tall glass, marble fireplace, crystal chandelier air & velvet hall', zh: '宫窗微雨、大理石壁炉、水晶吊灯微颤与丝绒静谧' },
    layers: [
      {
        id: 'tall_glass_rain',
        emoji: '🌧️',
        name: { en: 'Rain on Tall Glass', zh: '宫窗微雨' },
        desc: { en: 'Muffled, plush rain outside tall golden palace windows', zh: '高大鎏金宫窗外沉静柔和的细雨声' },
        defaultVol: 0.56,
        synth: { kind: 'rain', freq: 520, q: 0.56, scale: 0.38, dripRate: 0.22 },
      },
      {
        id: 'marble_fireplace',
        emoji: '🔥',
        name: { en: 'Marble Fireplace', zh: '大理石壁炉' },
        desc: { en: 'Deep aristocratic hearth fire glowing in the mirror salon', zh: '镜厅大理石壁炉中深沉温暖的炉火噼啪' },
        defaultVol: 0.48,
        synth: { kind: 'hearth', freq: 185, scale: 0.36, crackleRate: 0.36, crackleFreq: 1320 },
      },
      {
        id: 'chandelier_shimmer',
        emoji: '✨',
        name: { en: 'Crystal Chandelier Air', zh: '水晶吊灯微颤' },
        desc: { en: 'Delicate glassy high-harmonic whispers in candlelight', zh: '烛光微风下水晶吊灯偶发的清灵微响' },
        defaultVol: 0.26,
        synth: { kind: 'chimes', freq: 720, q: 1.5, lfoRate: 0.08, lfoDepth: 110, scale: 0.14, chimeRate: 0.36, chimeNotes: [1046.5, 1174.66, 1318.5, 1567.98, 1760.0] },
      },
      {
        id: 'velvet_hall',
        emoji: '🎻',
        name: { en: 'Quiet Velvet Hall', zh: '丝绒大厅静谧' },
        desc: { en: 'Plush low-frequency silence wrapping the royal chamber', zh: '红丝绒帷幕包裹下的深邃安神静谧' },
        defaultVol: 0.38,
        synth: { kind: 'chamber_hum', freq: 290, scale: 0.34 },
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
      // 4-second seamless pink noise buffer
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
      // 4-second seamless deep brown noise buffer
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
    return layer.defaultVol ?? 0.4;
  }

  setAmbientActive(on, config = {}) {
    this.syncConfig(config);
    if (on) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      this.ambientActive = true;
      this.active = true;
      const now = ctx.currentTime;
      const targetMaster = this.soundEngine.soundOn ? 0.95 * this.fadeMultiplier : 0.0001;
      this.busGain.gain.cancelScheduledValues(now);
      this.busGain.gain.setTargetAtTime(Math.max(0.0001, targetMaster), now, 0.28);
      this._syncSceneLayers({ forceRebuild: true });
      if (this.eventTimers.length === 0) {
        this._startEventLoops();
      }
    } else {
      this.ambientActive = false;
      this._clearEventLoops();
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
    this._startEventLoops();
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

  // ==================== SCENE-EXCLUSIVE MULTI-LAYER SOUNDSCAPES ====================
  _syncSceneLayers({ forceRebuild = false, rebuildPurr = false } = {}) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;

    const prof = getSceneAsmrProfile(this.sceneId);
    const validKeys = new Set(prof.layers.map((l) => `${this.sceneId}:${l.id}`));

    // Smoothly fade out & dispose any layers belonging to a previous scene
    for (const [key, grp] of this.layerGroups.entries()) {
      if (forceRebuild || !validKeys.has(key) || (rebuildPurr && grp.kind === 'cat_purr')) {
        this._disposeGroup(grp);
        this.layerGroups.delete(key);
      }
    }

    for (const layer of prof.layers) {
      const key = `${this.sceneId}:${layer.id}`;
      const vol = this._getLayerVol(layer);

      if (vol <= 0.005) {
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
    const scale = s.scale ?? 0.34;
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
      subGain.gain.value = 0.45;
      sub.connect(subGain);

      const flutter = ctx.createOscillator();
      flutter.type = 'sine';
      flutter.frequency.value = rattleFreq;
      const flutterDepth = ctx.createGain();
      flutterDepth.gain.value = 0.32;
      const flutterAmp = ctx.createGain();
      flutterAmp.gain.value = 0.55;
      flutter.connect(flutterDepth);
      flutterDepth.connect(flutterAmp.gain);

      const breathLfo = ctx.createOscillator();
      breathLfo.type = 'sine';
      breathLfo.frequency.value = 0.25;
      const breathDepth = ctx.createGain();
      breathDepth.gain.value = 0.38;
      const breathAmp = ctx.createGain();
      breathAmp.gain.value = 0.52;
      breathLfo.connect(breathDepth);
      breathDepth.connect(breathAmp.gain);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = deepCat ? 155 : 195;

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
    } else if (kind === 'hearth') {
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = s.freq || 205;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.34;
      const lg = ctx.createGain();
      lg.gain.value = 45;
      lfo.connect(lg);
      lg.connect(lp.frequency);
      src.connect(lp);
      lp.connect(gain);
      src.start();
      lfo.start();
      nodes.push(src, lfo);
    } else if (kind === 'wind' || kind === 'chamber_hum' || kind === 'thunder') {
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = s.freq || 340;
      lp.Q.value = s.q || 0.7;
      if (s.lfoRate) {
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = s.lfoRate;
        const lg = ctx.createGain();
        lg.gain.value = s.lfoDepth || 105;
        lfo.connect(lg);
        lg.connect(lp.frequency);
        lfo.start();
        nodes.push(lfo);
      }
      src.connect(lp);
      lp.connect(gain);
      src.start();
      nodes.push(src);
    } else {
      // rain, water_lap, water_brook, sand_whisper, steam, vinyl, chimes, crickets, mist_birds
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === 'water_lap' || kind === 'crickets' ? 'lowpass' : 'bandpass';
      filter.frequency.value = s.freq || 780;
      filter.Q.value = s.q || 0.65;

      if (s.lfoRate) {
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = s.lfoRate;
        const lg = ctx.createGain();
        lg.gain.value = s.lfoDepth || 160;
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
    gain.gain.setTargetAtTime(vol * scale, ctx.currentTime, 0.35);
    gain.connect(this.busGain);
    return { gain, nodes, scale, kind };
  }

  // ==================== STEREO ORGANIC TEXTURE EVENTS DRIVEN BY ACTIVE SCENE LAYERS ====================
  _clearEventLoops() {
    this.eventTimers.forEach((id) => clearInterval(id));
    this.eventTimers = [];
  }

  _startEventLoops() {
    this._clearEventLoops();

    // 1) Fast micro-textures: fireplace crackles & vinyl dust pops (~220ms)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.02) continue;
          const s = layer.synth || {};
          if (s.crackleRate && Math.random() < s.crackleRate) {
            this._playCrackle(vol * 0.28, (s.crackleFreq || 1400) + Math.random() * 2100, 0.017);
          }
          if (s.vinylRate && Math.random() < s.vinylRate) {
            this._playCrackle(vol * 0.16, 2600 + Math.random() * 3200, 0.007);
          }
        }
      }, 220)
    );

    // 2) Medium nature textures: rain drips, water drops, night crickets (~1.4s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.04) continue;
          const s = layer.synth || {};
          if (s.dripRate && Math.random() < s.dripRate) {
            this._playWaterDrop(vol * 0.095);
          }
          if (s.cricketRate && Math.random() < s.cricketRate) {
            this._playNightCricket(vol * 0.048, s.cricketFreq || 3700);
          }
        }
      }, 1450)
    );

    // 3) Rare atmospheric accents: wind chimes, bamboo shishi-odoshi, distant thunder, mist songbird (~5.2s)
    this.eventTimers.push(
      window.setInterval(() => {
        if (!this.ambientActive || !this.soundEngine.soundOn) return;
        const prof = getSceneAsmrProfile(this.sceneId);
        for (const layer of prof.layers) {
          const vol = this._getLayerVol(layer);
          if (vol <= 0.04) continue;
          const s = layer.synth || {};
          if (s.chimeRate && Math.random() < s.chimeRate) {
            const notes = s.chimeNotes || [523.25, 587.33, 659.25, 783.99, 880.0];
            const f = notes[Math.floor(Math.random() * notes.length)];
            this._playWhisperChime(f, vol * 0.072);
          }
          if (s.bambooRate && Math.random() < s.bambooRate) {
            this._playBambooClack(vol * 0.16);
          }
          if (s.thunderRate && Math.random() < s.thunderRate) {
            this._playDistantThunder(vol * 0.24);
          }
          if (s.birdRate && Math.random() < s.birdRate) {
            this._playDistantMistBird(vol * 0.045);
          }
        }
      }, 5200)
    );
  }

  _connectStereo(node, panVal) {
    const ctx = this.soundEngine.ctx;
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.7, Math.min(0.7, panVal));
      node.connect(panner);
      panner.connect(this.busGain);
    } else {
      node.connect(this.busGain);
    }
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
    g.gain.value = vol * (0.5 + Math.random() * 0.8);
    src.connect(bp);
    bp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.1);
    src.start(now);
  }

  _playWaterDrop(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const fStart = 580 + Math.random() * 520;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fStart * 1.65, now + 0.065);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.09);
    osc.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 1.2);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  _playNightCricket(vol, centerFreq = 3700) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.25;
    const baseF = centerFreq + (Math.random() - 0.5) * 380;
    const chirps = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < chirps; i++) {
      const t = now + i * 0.095;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseF;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0004, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0004, t + 0.065);
      osc.connect(g);
      this._connectStereo(g, pan);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  _playWhisperChime(freq, vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = freq * 2.01;
    const ovGain = ctx.createGain();
    ovGain.gain.value = 0.22;
    overtone.connect(ovGain);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 2.8);

    osc.connect(g);
    ovGain.connect(g);
    this._connectStereo(g, pan);
    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.9);
    overtone.stop(now + 2.9);
  }

  _playBambooClack(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 460;
    bp.Q.value = 6.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 0.16);
    osc.connect(bp);
    bp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 0.9);
    osc.start(now);
    osc.stop(now + 0.18);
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
    lp.frequency.setValueAtTime(120, now);
    lp.frequency.exponentialRampToValueAtTime(52, now + 3.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0004, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.65);
    g.gain.exponentialRampToValueAtTime(0.0004, now + 3.6);
    src.connect(lp);
    lp.connect(g);
    this._connectStereo(g, (Math.random() - 0.5) * 0.8);
    src.start(now);
    src.stop(now + 3.7);
  }

  _playDistantMistBird(vol) {
    const ctx = this.soundEngine.ctx;
    if (!ctx || !this.busGain) return;
    const now = ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.1;
    const f0 = 1380 + Math.random() * 240;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.18, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.92, now + 0.42);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0003, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0003, now + 0.48);
    osc.connect(g);
    this._connectStereo(g, pan);
    osc.start(now);
    osc.stop(now + 0.52);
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
