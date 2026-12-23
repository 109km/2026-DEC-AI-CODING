// Fixed 7-note musical scale: each of the 7 Wooden Fish owns ONE fixed note (Do..Ti)!
// Frequencies computed from C4 = 261.6256 Hz using equal temperament: f = C4 * 2^((semitone + octave * 12) / 12)

const C4_HZ = 261.6256;

export function semitoneToHz(semitone) {
  return C4_HZ * Math.pow(2, semitone / 12);
}

// Fixed order of the 7 Wooden Fish & 7 Alms Bowls on the Band Stage (left to right: Do -> Ti)
export const BAND_SCALE_NOTES = [
  { index: 0, fishId: 'camphor', bowlId: 'brass_temple', label: 'Do', noteName: 'C4', semitone: 0, color: '#f3a04b' },
  { index: 1, fishId: 'bamboo', bowlId: 'celadon_zen', label: 'Re', noteName: 'D4', semitone: 2, color: '#7cb06d' },
  { index: 2, fishId: 'jade', bowlId: 'blue_porcelain', label: 'Mi', noteName: 'E4', semitone: 4, color: '#6fc2ad' },
  { index: 3, fishId: 'sakura', bowlId: 'sakura_crystal', label: 'Fa', noteName: 'F4', semitone: 5, color: '#f59db6' },
  { index: 4, fishId: 'taiyaki', bowlId: 'lotus_gold', label: 'Sol', noteName: 'G4', semitone: 7, color: '#e59542' },
  { index: 5, fishId: 'sandstone', bowlId: 'talavera_clay', label: 'La', noteName: 'A4', semitone: 9, color: '#dca24c' },
  { index: 6, fishId: 'jazz_brass', bowlId: 'velvet_chime', label: 'Ti', noteName: 'B4', semitone: 11, color: '#f4c752' },
];

export function getNoteByIndex(noteIndex) {
  const idx = ((noteIndex % 7) + 7) % 7;
  return BAND_SCALE_NOTES[idx];
}

export function getNoteByFishId(fishId) {
  return BAND_SCALE_NOTES.find((n) => n.fishId === fishId) || BAND_SCALE_NOTES[0];
}

export function getNoteByBowlId(bowlId) {
  return BAND_SCALE_NOTES.find((n) => n.bowlId === bowlId) || BAND_SCALE_NOTES[0];
}

export function getScaleFrequency(noteIndex, octave = 0) {
  const note = getNoteByIndex(noteIndex);
  return semitoneToHz(note.semitone + octave * 12);
}

export function formatNoteLabel(noteIndex, octave = 0) {
  const base = getNoteByIndex(noteIndex).label;
  if (octave > 0) return `${base}'`;
  if (octave < 0) return `${base},`;
  return base;
}

// Each song note: [step, noteIndex (0..6 = Do..Ti), octave (-1|0|+1, default 0), durSteps (default 2)]
// 1 step = 1 eighth-note
export const BAND_SONGS = [
  {
    id: 'twinkle_zen',
    sceneId: 'jp_shrine',
    countryId: 'japan',
    emoji: '⭐',
    bpm: 108,
    title: { en: 'Twinkle Little Star', zh: '一闪一闪小星星' },
    subtitle: { en: 'Classic Do–Ti lullaby', zh: '经典治愈七音摇篮曲' },
    notes: [
      [0, 0, 0, 2], [2, 0, 0, 2], [4, 4, 0, 2], [6, 4, 0, 2], [8, 5, 0, 2], [10, 5, 0, 2], [12, 4, 0, 4],
      [16, 3, 0, 2], [18, 3, 0, 2], [20, 2, 0, 2], [22, 2, 0, 2], [24, 1, 0, 2], [26, 1, 0, 2], [28, 0, 0, 4],
      [32, 4, 0, 2], [34, 4, 0, 2], [36, 3, 0, 2], [38, 3, 0, 2], [40, 2, 0, 2], [42, 2, 0, 2], [44, 1, 0, 4],
      [48, 4, 0, 2], [50, 4, 0, 2], [52, 3, 0, 2], [54, 3, 0, 2], [56, 2, 0, 2], [58, 2, 0, 2], [60, 1, 0, 4],
      [64, 0, 0, 2], [66, 0, 0, 2], [68, 4, 0, 2], [70, 4, 0, 2], [72, 5, 0, 2], [74, 5, 0, 2], [76, 4, 0, 4],
      [80, 3, 0, 2], [82, 3, 0, 2], [84, 2, 0, 2], [86, 2, 0, 2], [88, 1, 0, 2], [90, 1, 0, 2], [92, 0, 0, 4],
    ],
    totalSteps: 96,
  },
  {
    id: 'sakura_breeze',
    sceneId: 'jp_shrine',
    countryId: 'japan',
    emoji: '🌸',
    bpm: 94,
    title: { en: 'Sakura Sakura', zh: '樱花谣' },
    subtitle: { en: 'Authentic Kyoto koto melody', zh: '经典京都樱花古韵' },
    // Real Sakura Sakura in A-minor (white keys): A A B | A A B | A B C5 B A B A F | E C E F E E C B3 | A A B | A A B | E F B A F E
    notes: [
      [0, 5, 0, 2], [2, 5, 0, 2], [4, 6, 0, 4],
      [8, 5, 0, 2], [10, 5, 0, 2], [12, 6, 0, 4],
      [16, 5, 0, 2], [18, 6, 0, 2], [20, 0, 1, 2], [22, 6, 0, 2], [24, 5, 0, 2], [26, 6, 0, 1], [27, 5, 0, 1], [28, 3, 0, 4],
      [32, 2, 0, 2], [34, 0, 0, 2], [36, 2, 0, 2], [38, 3, 0, 2], [40, 2, 0, 2], [42, 2, 0, 1], [43, 0, 0, 1], [44, 6, -1, 4],
      [48, 5, 0, 2], [50, 5, 0, 2], [52, 6, 0, 4],
      [56, 5, 0, 2], [58, 5, 0, 2], [60, 6, 0, 4],
      [64, 2, 0, 2], [66, 3, 0, 2], [68, 6, 0, 1], [69, 5, 0, 1], [70, 3, 0, 2], [72, 2, 0, 6],
    ],
    totalSteps: 80,
  },
  {
    id: 'matsuri_dance',
    sceneId: 'jp_festival',
    countryId: 'japan',
    emoji: '🏮',
    bpm: 118,
    title: { en: 'Lantern Matsuri Beat', zh: '夏日祭典竹木舞' },
    subtitle: { en: 'Festive temple rhythm', zh: '欢快庙会五声节奏' },
    notes: [
      [0, 1, 0, 2], [2, 2, 0, 1], [3, 4, 0, 1], [4, 5, 0, 2], [6, 4, 0, 2],
      [8, 2, 0, 2], [10, 4, 0, 1], [11, 2, 0, 1], [12, 1, 0, 4],
      [16, 4, 0, 2], [18, 5, 0, 1], [19, 0, 1, 1], [20, 1, 1, 2], [22, 0, 1, 2],
      [24, 5, 0, 2], [26, 4, 0, 2], [28, 2, 0, 4],
      [32, 0, 1, 2], [34, 5, 0, 1], [35, 4, 0, 1], [36, 5, 0, 2], [38, 4, 0, 2],
      [40, 2, 0, 2], [42, 4, 0, 1], [43, 2, 0, 1], [44, 1, 0, 4],
    ],
    totalSteps: 48,
  },
  {
    id: 'cn_jasmine',
    sceneId: 'cn_teahouse',
    countryId: 'china',
    emoji: '🫖',
    bpm: 96,
    title: { en: 'Mo Li Hua (Jasmine)', zh: '茉莉花' },
    subtitle: { en: 'Jiangnan tea pavilion classic', zh: '江南茶亭经典名曲' },
    // Authentic Mo Li Hua with high C5 (0, +1) & D5 (1, +1)!
    notes: [
      [0, 2, 0, 2], [2, 2, 0, 1], [3, 4, 0, 1], [4, 5, 0, 1], [5, 0, 1, 1], [6, 0, 1, 1], [7, 5, 0, 1],
      [8, 4, 0, 2], [10, 4, 0, 1], [11, 5, 0, 1], [12, 4, 0, 4],
      [16, 2, 0, 2], [18, 2, 0, 1], [19, 4, 0, 1], [20, 5, 0, 1], [21, 0, 1, 1], [22, 0, 1, 1], [23, 5, 0, 1],
      [24, 4, 0, 2], [26, 4, 0, 1], [27, 5, 0, 1], [28, 4, 0, 4],
      [32, 4, 0, 2], [34, 4, 0, 2], [36, 4, 0, 2], [38, 2, 0, 1], [39, 4, 0, 1],
      [40, 5, 0, 2], [42, 5, 0, 2], [44, 4, 0, 4],
      [48, 2, 0, 2], [50, 1, 0, 1], [51, 2, 0, 1], [52, 4, 0, 2], [54, 2, 0, 1], [55, 1, 0, 1],
      [56, 0, 0, 2], [58, 1, 0, 2], [60, 0, 0, 4],
    ],
    totalSteps: 64,
  },
  {
    id: 'cn_lantern_moon',
    sceneId: 'cn_lantern',
    countryId: 'china',
    emoji: '🐯',
    bpm: 112,
    title: { en: 'Clouds Chasing Moon', zh: '彩云追月' },
    subtitle: { en: 'Festive red-lantern stroll', zh: '喜庆红灯笼漫步曲' },
    notes: [
      [0, 4, -1, 2], [2, 0, 0, 2], [4, 1, 0, 2], [6, 2, 0, 2], [8, 4, 0, 3], [11, 2, 0, 1], [12, 1, 0, 4],
      [16, 2, 0, 2], [18, 4, 0, 2], [20, 5, 0, 2], [22, 0, 1, 2], [24, 5, 0, 3], [27, 4, 0, 1], [28, 2, 0, 4],
      [32, 4, 0, 2], [34, 5, 0, 1], [35, 0, 1, 1], [36, 1, 1, 2], [38, 0, 1, 2], [40, 5, 0, 2], [42, 4, 0, 2], [44, 2, 0, 4],
      [48, 4, 0, 2], [50, 2, 0, 1], [51, 1, 0, 1], [52, 2, 0, 2], [54, 1, 0, 2], [56, 0, 0, 6],
    ],
    totalSteps: 64,
  },
  {
    id: 'eg_caravan',
    sceneId: 'eg_temple',
    countryId: 'egypt',
    emoji: '🪲',
    bpm: 108,
    title: { en: 'Golden Desert Caravan', zh: '金色沙漠商队' },
    subtitle: { en: 'Sun Temple twilight groove', zh: '太阳神殿异域律动' },
    // Clean E Phrygian motif (E4 F4 G4 A4 B4 C5)
    notes: [
      [0, 2, 0, 2], [2, 3, 0, 1], [3, 2, 0, 1], [4, 5, 0, 2], [6, 4, 0, 2], [8, 3, 0, 2], [10, 2, 0, 4],
      [16, 2, 0, 2], [18, 3, 0, 1], [19, 4, 0, 1], [20, 5, 0, 2], [22, 6, 0, 2], [24, 0, 1, 2], [26, 6, 0, 2], [28, 5, 0, 4],
      [32, 6, 0, 2], [34, 5, 0, 1], [35, 4, 0, 1], [36, 3, 0, 2], [38, 4, 0, 2], [40, 3, 0, 2], [42, 2, 0, 6],
    ],
    totalSteps: 48,
  },
  {
    id: 'eg_nile_moon',
    sceneId: 'eg_oasis',
    countryId: 'egypt',
    emoji: '🌙',
    bpm: 90,
    title: { en: 'Nile Starlight Lullaby', zh: '尼罗河星光夜曲' },
    subtitle: { en: 'Shimmering desert oasis', zh: '宁静绿洲星河' },
    notes: [
      [0, 5, 0, 3], [3, 6, 0, 1], [4, 0, 1, 2], [6, 6, 0, 2], [8, 5, 0, 4],
      [12, 3, 0, 2], [14, 2, 0, 2], [16, 3, 0, 2], [18, 5, 0, 2], [20, 4, 0, 4],
      [24, 5, 0, 2], [26, 3, 0, 2], [28, 2, 0, 6],
    ],
    totalSteps: 36,
  },
  {
    id: 'mx_fiesta',
    sceneId: 'mx_plaza',
    countryId: 'mexico',
    emoji: '🌵',
    bpm: 128,
    title: { en: 'Talavera Sun Fiesta', zh: '彩陶阳光嘉年华' },
    subtitle: { en: 'Bouncy Mexican plaza dance', zh: '阳光仙人掌欢快舞曲' },
    // Authentic La Cucaracha with C5(0, +1) & D5(1, +1)!
    notes: [
      [0, 0, 0, 1], [1, 0, 0, 1], [2, 0, 0, 1], [3, 3, 0, 3], [6, 5, 0, 2],
      [8, 0, 0, 1], [9, 0, 0, 1], [10, 0, 0, 1], [11, 3, 0, 3], [14, 5, 0, 4],
      [18, 3, 0, 2], [20, 3, 0, 1], [21, 2, 0, 1], [22, 2, 0, 1], [23, 1, 0, 1], [24, 1, 0, 1], [25, 0, 0, 5],
      [30, 0, 0, 1], [31, 0, 0, 1], [32, 0, 0, 1], [33, 2, 0, 3], [36, 4, 0, 2],
      [38, 0, 0, 1], [39, 0, 0, 1], [40, 0, 0, 1], [41, 2, 0, 3], [44, 4, 0, 4],
      [48, 0, 1, 1], [49, 1, 1, 1], [50, 0, 1, 1], [51, 6, 0, 1], [52, 5, 0, 1], [53, 4, 0, 1], [54, 3, 0, 6],
    ],
    totalSteps: 62,
  },
  {
    id: 'mx_marigold',
    sceneId: 'mx_fiesta',
    countryId: 'mexico',
    emoji: '🪅',
    bpm: 112,
    title: { en: 'Marigold Serenade', zh: '万寿菊花灯小夜曲' },
    subtitle: { en: 'Warm candlelight waltz', zh: '暖光摇曳圆舞' },
    // Cielito Lindo inspired bright major waltz
    notes: [
      [0, 0, 1, 2], [2, 0, 1, 2], [4, 5, 0, 2], [6, 6, 0, 2], [8, 4, 0, 4],
      [12, 0, 1, 2], [14, 0, 1, 2], [16, 5, 0, 2], [18, 6, 0, 2], [20, 4, 0, 4],
      [24, 3, 0, 2], [26, 2, 0, 2], [28, 1, 0, 2], [30, 2, 0, 2], [32, 0, 0, 6],
    ],
    totalSteps: 40,
  },
  {
    id: 'usa_boogie',
    sceneId: 'usa_diner',
    countryId: 'usa',
    emoji: '🍩',
    bpm: 122,
    title: { en: 'Jukebox Jingle Swing', zh: '点唱机铃儿响叮当' },
    subtitle: { en: 'Cheerful retro diner tune', zh: '欢快复古餐厅旋律' },
    notes: [
      [0, 2, 0, 2], [2, 2, 0, 2], [4, 2, 0, 4],
      [8, 2, 0, 2], [10, 2, 0, 2], [12, 2, 0, 4],
      [16, 2, 0, 2], [18, 4, 0, 2], [20, 0, 0, 3], [23, 1, 0, 1], [24, 2, 0, 6],
      [32, 3, 0, 2], [34, 3, 0, 2], [36, 3, 0, 3], [39, 3, 0, 1],
      [40, 3, 0, 2], [42, 2, 0, 2], [44, 2, 0, 2], [46, 2, 0, 1], [47, 2, 0, 1],
      [48, 2, 0, 2], [50, 1, 0, 2], [52, 1, 0, 2], [54, 2, 0, 2], [56, 1, 0, 4], [60, 4, 0, 4],
      [64, 2, 0, 2], [66, 2, 0, 2], [68, 2, 0, 4],
      [72, 2, 0, 2], [74, 2, 0, 2], [76, 2, 0, 4],
      [80, 2, 0, 2], [82, 4, 0, 2], [84, 0, 0, 3], [87, 1, 0, 1], [88, 2, 0, 6],
      [96, 3, 0, 2], [98, 3, 0, 2], [100, 3, 0, 3], [103, 3, 0, 1],
      [104, 3, 0, 2], [106, 2, 0, 2], [108, 2, 0, 2], [110, 2, 0, 1], [111, 2, 0, 1],
      [112, 4, 0, 2], [114, 4, 0, 2], [116, 3, 0, 2], [118, 1, 0, 2], [120, 0, 0, 6],
    ],
    totalSteps: 128,
  },
  {
    id: 'usa_campfire',
    sceneId: 'usa_canyon',
    countryId: 'usa',
    emoji: '🤠',
    bpm: 112,
    title: { en: 'Oh! Canyon Campfire', zh: '哦！苏珊娜篝火民谣' },
    subtitle: { en: 'Classic cowboy campfire folk', zh: '西部牛仔星空民谣' },
    notes: [
      [0, 0, 0, 1], [1, 1, 0, 1], [2, 2, 0, 2], [4, 4, 0, 2], [6, 4, 0, 3], [9, 5, 0, 1],
      [10, 4, 0, 2], [12, 2, 0, 2], [14, 0, 0, 3], [17, 1, 0, 1], [18, 2, 0, 2], [20, 2, 0, 2],
      [22, 1, 0, 2], [24, 0, 0, 2], [26, 1, 0, 6],
      [32, 0, 0, 1], [33, 1, 0, 1], [34, 2, 0, 2], [36, 4, 0, 2], [38, 4, 0, 3], [41, 5, 0, 1],
      [42, 4, 0, 2], [44, 2, 0, 2], [46, 0, 0, 3], [49, 1, 0, 1], [50, 2, 0, 2], [52, 2, 0, 2],
      [54, 1, 0, 2], [56, 1, 0, 2], [58, 0, 0, 6],
    ],
    totalSteps: 64,
  },
  {
    id: 'eu_waltz',
    sceneId: 'eu_cafe',
    countryId: 'europe',
    emoji: '🥐',
    bpm: 112,
    title: { en: 'Frère Jacques Café', zh: '巴黎露台两只老虎' },
    subtitle: { en: 'Playful Parisian morning bell', zh: '法式香榭欢快小调' },
    // True Frère Jacques with low G3 (4, -1) on "Ding dang dong"!
    notes: [
      [0, 0, 0, 2], [2, 1, 0, 2], [4, 2, 0, 2], [6, 0, 0, 2],
      [8, 0, 0, 2], [10, 1, 0, 2], [12, 2, 0, 2], [14, 0, 0, 2],
      [16, 2, 0, 2], [18, 3, 0, 2], [20, 4, 0, 4],
      [24, 2, 0, 2], [26, 3, 0, 2], [28, 4, 0, 4],
      [32, 4, 0, 1], [33, 5, 0, 1], [34, 4, 0, 1], [35, 3, 0, 1], [36, 2, 0, 2], [38, 0, 0, 2],
      [40, 4, 0, 1], [41, 5, 0, 1], [42, 4, 0, 1], [43, 3, 0, 1], [44, 2, 0, 2], [46, 0, 0, 2],
      [48, 0, 0, 2], [50, 4, -1, 2], [52, 0, 0, 4],
      [56, 0, 0, 2], [58, 4, -1, 2], [60, 0, 0, 4],
    ],
    totalSteps: 64,
  },
  {
    id: 'eu_royal',
    sceneId: 'eu_palace',
    countryId: 'europe',
    emoji: '👑',
    bpm: 114,
    title: { en: 'Royal Ode to Joy', zh: '皇家欢乐颂' },
    subtitle: { en: 'Classical palace music box', zh: '经典宫廷八音盒' },
    notes: [
      [0, 2, 0, 2], [2, 2, 0, 2], [4, 3, 0, 2], [6, 4, 0, 2], [8, 4, 0, 2], [10, 3, 0, 2], [12, 2, 0, 2], [14, 1, 0, 2],
      [16, 0, 0, 2], [18, 0, 0, 2], [20, 1, 0, 2], [22, 2, 0, 2], [24, 2, 0, 3], [27, 1, 0, 1], [28, 1, 0, 4],
      [32, 2, 0, 2], [34, 2, 0, 2], [36, 3, 0, 2], [38, 4, 0, 2], [40, 4, 0, 2], [42, 3, 0, 2], [44, 2, 0, 2], [46, 1, 0, 2],
      [48, 0, 0, 2], [50, 0, 0, 2], [52, 1, 0, 2], [54, 2, 0, 2], [56, 1, 0, 3], [59, 0, 0, 1], [60, 0, 0, 4],
      [64, 1, 0, 2], [66, 1, 0, 2], [68, 2, 0, 2], [70, 0, 0, 2],
      [72, 1, 0, 2], [74, 2, 0, 1], [75, 3, 0, 1], [76, 2, 0, 2], [78, 0, 0, 2],
      [80, 1, 0, 2], [82, 2, 0, 1], [83, 3, 0, 1], [84, 2, 0, 2], [86, 1, 0, 2],
      [88, 0, 0, 2], [90, 1, 0, 2], [92, 4, -1, 4],
      [96, 2, 0, 2], [98, 2, 0, 2], [100, 3, 0, 2], [102, 4, 0, 2], [104, 4, 0, 2], [106, 3, 0, 2], [108, 2, 0, 2], [110, 1, 0, 2],
      [112, 0, 0, 2], [114, 0, 0, 2], [116, 1, 0, 2], [118, 2, 0, 2], [120, 1, 0, 3], [123, 0, 0, 1], [124, 0, 0, 4],
    ],
    totalSteps: 128,
  },
  {
    id: 'mv_lagoon_breeze',
    sceneId: 'mv_beach',
    countryId: 'maldives',
    emoji: '🏝️',
    bpm: 104,
    title: { en: 'Lagoon Palm Lullaby', zh: '椰风泻湖小调' },
    subtitle: { en: 'Sunny island marimba bounce', zh: '阳光海滩轻快木琴旋律' },
    notes: [
      [0, 0, 0, 2], [2, 2, 0, 2], [4, 4, 0, 2], [6, 5, 0, 2], [8, 4, 0, 4], [12, 2, 0, 4],
      [16, 3, 0, 2], [18, 2, 0, 2], [20, 1, 0, 2], [22, 0, 0, 2], [24, 1, 0, 4], [28, 4, 0, 4],
      [32, 0, 1, 2], [34, 5, 0, 2], [36, 4, 0, 2], [38, 2, 0, 2], [40, 3, 0, 2], [42, 4, 0, 2], [44, 2, 0, 4],
      [48, 1, 0, 2], [50, 2, 0, 2], [52, 4, 0, 2], [54, 1, 0, 2], [56, 0, 0, 8],
    ],
    totalSteps: 64,
  },
  {
    id: 'mv_coral_waltz',
    sceneId: 'mv_submarine',
    countryId: 'maldives',
    emoji: '🤿',
    bpm: 92,
    title: { en: 'Coral Reef Waltz', zh: '海底珊瑚圆舞曲' },
    subtitle: { en: 'Dreamy underwater bubble melody', zh: '梦幻水下气泡华尔兹' },
    notes: [
      [0, 2, 0, 3], [3, 4, 0, 3], [6, 0, 1, 6],
      [12, 6, 0, 3], [15, 5, 0, 3], [18, 4, 0, 6],
      [24, 3, 0, 3], [27, 4, 0, 3], [30, 5, 0, 3], [33, 4, 0, 3],
      [36, 2, 0, 6], [42, 1, 0, 6],
      [48, 0, 0, 3], [51, 2, 0, 3], [54, 4, 0, 3], [57, 5, 0, 3],
      [60, 4, 0, 6], [66, 0, 0, 6],
    ],
    totalSteps: 72,
  },
  {
    id: 'sp_penguin_march',
    sceneId: 'sp_glacier',
    countryId: 'antarctica',
    emoji: '🐧',
    bpm: 106,
    title: { en: 'Penguin Waddle Polka', zh: '企鹅摇摆冰原曲' },
    subtitle: { en: 'Cheerful icy-bay wooden fish bounce', zh: '欢快俏皮的南极小企鹅步调' },
    notes: [
      [0, 0, 0, 2], [2, 2, 0, 2], [4, 4, 0, 2], [6, 2, 0, 2],
      [8, 5, 0, 2], [10, 4, 0, 2], [12, 2, 0, 4],
      [16, 3, 0, 2], [18, 1, 0, 2], [20, 4, 0, 2], [22, 2, 0, 2],
      [24, 1, 0, 2], [26, 2, 0, 2], [28, 0, 0, 4],
      [32, 4, 0, 2], [34, 5, 0, 2], [36, 0, 1, 2], [38, 5, 0, 2],
      [40, 4, 0, 2], [42, 2, 0, 2], [44, 1, 0, 4],
      [48, 0, 0, 2], [50, 2, 0, 2], [52, 4, 0, 2], [54, 1, 0, 2],
      [56, 0, 0, 8],
    ],
    totalSteps: 64,
  },
  {
    id: 'sp_aurora_lullaby',
    sceneId: 'sp_aurora',
    countryId: 'antarctica',
    emoji: '🌌',
    bpm: 88,
    title: { en: 'Southern Lights Lullaby', zh: '南极光摇篮曲' },
    subtitle: { en: 'Serene starlit aurora music box', zh: '静谧星夜极光八音盒旋律' },
    notes: [
      [0, 4, 0, 3], [3, 2, 0, 3], [6, 0, 0, 6],
      [12, 1, 0, 3], [15, 2, 0, 3], [18, 4, 0, 6],
      [24, 5, 0, 3], [27, 0, 1, 3], [30, 5, 0, 3], [33, 4, 0, 3],
      [36, 2, 0, 6], [42, 1, 0, 6],
      [48, 0, 0, 3], [51, 2, 0, 3], [54, 4, 0, 3], [57, 2, 0, 3],
      [60, 1, 0, 3], [63, 2, 0, 3], [66, 0, 0, 6],
    ],
    totalSteps: 72,
  },
];
