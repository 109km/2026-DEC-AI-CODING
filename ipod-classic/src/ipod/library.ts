export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number; // seconds
  bpm: number;
  artKey: string;
  // Optional user-dropped audio file URL
  audioUrl?: string;
  // Synth preset key for built-in Web Audio sequencer
  synthPreset?:
    | 'day-and-age'
    | 'midnight-drive'
    | 'tokyo-rain'
    | 'golden-hour'
    | 'french-touch'
    | 'orbital-drift'
    | 'velvet-rhodes'
    | 'pixel-arcade';
}

export const BUILTIN_TRACKS: Track[] = [
  {
    id: 't1',
    title: 'Spaceman',
    artist: 'The Desert Lights',
    album: 'Day & Age',
    genre: 'Indie Synth',
    duration: 224,
    bpm: 126,
    artKey: 'day-and-age',
    synthPreset: 'day-and-age',
  },
  {
    id: 't2',
    title: 'Neon Boulevard',
    artist: 'Chrome Horizons',
    album: 'Midnight Drive',
    genre: 'Synthwave',
    duration: 212,
    bpm: 112,
    artKey: 'midnight-drive',
    synthPreset: 'midnight-drive',
  },
  {
    id: 't3',
    title: 'Shibuya 2:14 AM',
    artist: 'Kuro & Tape',
    album: 'Tokyo Rain',
    genre: 'Lo-Fi Beats',
    duration: 186,
    bpm: 84,
    artKey: 'tokyo-rain',
    synthPreset: 'tokyo-rain',
  },
  {
    id: 't4',
    title: 'Coastline Polaroid',
    artist: 'Sunlit Stereo',
    album: 'Golden Hour',
    genre: 'Indie Pop',
    duration: 198,
    bpm: 104,
    artKey: 'golden-hour',
    synthPreset: 'golden-hour',
  },
  {
    id: 't5',
    title: 'Aerodynamic Groove',
    artist: 'Maison Filter',
    album: 'Discovery Club',
    genre: 'French House',
    duration: 236,
    bpm: 122,
    artKey: 'french-touch',
    synthPreset: 'french-touch',
  },
  {
    id: 't6',
    title: 'Lagrange Point',
    artist: 'Aether Signals',
    album: 'Orbital Drift',
    genre: 'Ambient',
    duration: 254,
    bpm: 76,
    artKey: 'orbital-drift',
    synthPreset: 'orbital-drift',
  },
  {
    id: 't7',
    title: 'Blue Note Espresso',
    artist: 'The Velvet Trio',
    album: 'Late Night Rhodes',
    genre: 'Nu-Jazz',
    duration: 205,
    bpm: 94,
    artKey: 'velvet-rhodes',
    synthPreset: 'velvet-rhodes',
  },
  {
    id: 't8',
    title: 'Starlight Cartridge',
    artist: 'Bitshift Boy',
    album: 'Pocket Symphony',
    genre: 'Chiptune',
    duration: 172,
    bpm: 134,
    artKey: 'pixel-arcade',
    synthPreset: 'pixel-arcade',
  },
];
