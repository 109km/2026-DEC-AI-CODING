export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number; // seconds
  bpm: number;
  artKey: string;
  // Relative or blob MP3/audio file URL
  audioUrl?: string;
  // Optional fallback synth preset if an offloaded media file is unavailable offline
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

/**
 * 14 real studio-recorded royalty-free tracks (popular & iconic tracks first).
 * Music: Kevin MacLeod (incompetech.com) — Licensed under Creative Commons: By Attribution 4.0.
 */
export const BUILTIN_TRACKS: Track[] = [
  {
    id: 'km-carefree',
    title: 'Carefree',
    artist: 'Kevin MacLeod',
    album: 'Day & Age · Acoustic',
    genre: 'Acoustic Pop',
    duration: 205,
    bpm: 120,
    artKey: 'day-and-age',
    audioUrl: './audio/carefree.mp3',
    synthPreset: 'golden-hour',
  },
  {
    id: 'km-wallpaper',
    title: 'Wallpaper',
    artist: 'Kevin MacLeod',
    album: 'Electric Pop',
    genre: 'Synth Pop',
    duration: 220,
    bpm: 126,
    artKey: 'wallpaper',
    audioUrl: './audio/wallpaper.mp3',
    synthPreset: 'day-and-age',
  },
  {
    id: 'km-gymnopedie',
    title: 'Gymnopédie No. 1',
    artist: 'Erik Satie · K. MacLeod',
    album: 'Classical Piano',
    genre: 'Solo Piano',
    duration: 187,
    bpm: 74,
    artKey: 'gymnopedie',
    audioUrl: './audio/gymnopedie-no-1.mp3',
    synthPreset: 'orbital-drift',
  },
  {
    id: 'km-chill-wave',
    title: 'Chill Wave',
    artist: 'Kevin MacLeod',
    album: 'Midnight Drive',
    genre: 'Chill Synth',
    duration: 240,
    bpm: 108,
    artKey: 'midnight-drive',
    audioUrl: './audio/chill-wave.mp3',
    synthPreset: 'midnight-drive',
  },
  {
    id: 'km-bossa',
    title: 'Bossa Antigua',
    artist: 'Kevin MacLeod',
    album: 'Rio Acoustic',
    genre: 'Bossa Nova',
    duration: 283,
    bpm: 118,
    artKey: 'bossa-antigua',
    audioUrl: './audio/bossa-antigua.mp3',
    synthPreset: 'golden-hour',
  },
  {
    id: 'km-apero',
    title: 'Apero Hour',
    artist: 'Kevin MacLeod',
    album: 'Parisian Cafe',
    genre: 'Cafe Jazz',
    duration: 283,
    bpm: 102,
    artKey: 'apero-hour',
    audioUrl: './audio/apero-hour.mp3',
    synthPreset: 'velvet-rhodes',
  },
  {
    id: 'km-airport',
    title: 'Airport Lounge',
    artist: 'Kevin MacLeod',
    album: 'Terminal Chill',
    genre: 'Lounge Jazz',
    duration: 308,
    bpm: 94,
    artKey: 'airport-lounge',
    audioUrl: './audio/airport-lounge.mp3',
    synthPreset: 'tokyo-rain',
  },
  {
    id: 'km-george',
    title: 'George Street Shuffle',
    artist: 'Kevin MacLeod',
    album: 'Vintage Swing',
    genre: 'Swing Jazz',
    duration: 268,
    bpm: 116,
    artKey: 'george-street',
    audioUrl: './audio/george-street-shuffle.mp3',
    synthPreset: 'velvet-rhodes',
  },
  {
    id: 'km-backbay',
    title: 'Backbay Lounge',
    artist: 'Kevin MacLeod',
    album: 'Midnight Jazz',
    genre: 'Smooth Jazz',
    duration: 266,
    bpm: 92,
    artKey: 'backbay-lounge',
    audioUrl: './audio/backbay-lounge.mp3',
    synthPreset: 'velvet-rhodes',
  },
  {
    id: 'km-forecast',
    title: 'Local Forecast (Slower)',
    artist: 'Kevin MacLeod',
    album: 'Broadcast Lounge',
    genre: 'Ambient Jazz',
    duration: 200,
    bpm: 86,
    artKey: 'local-forecast',
    audioUrl: './audio/local-forecast.mp3',
    synthPreset: 'tokyo-rain',
  },
  {
    id: 'km-space-jazz',
    title: 'Space Jazz',
    artist: 'Kevin MacLeod',
    album: 'Cosmic Grooves',
    genre: 'Space Jazz',
    duration: 369,
    bpm: 104,
    artKey: 'space-jazz',
    audioUrl: './audio/space-jazz.mp3',
    synthPreset: 'orbital-drift',
  },
  {
    id: 'km-jazz-brunch',
    title: 'Jazz Brunch',
    artist: 'Kevin MacLeod',
    album: 'Sunday Cafe',
    genre: 'Electric Jazz',
    duration: 323,
    bpm: 112,
    artKey: 'jazz-brunch',
    audioUrl: './audio/jazz-brunch.mp3',
    synthPreset: 'velvet-rhodes',
  },
  {
    id: 'km-cipher',
    title: 'Cipher',
    artist: 'Kevin MacLeod',
    album: 'Digital Pulse',
    genre: 'Electronic',
    duration: 231,
    bpm: 120,
    artKey: 'cipher2',
    audioUrl: './audio/cipher2.mp3',
    synthPreset: 'french-touch',
  },
  {
    id: 'km-venus',
    title: 'Vibing Over Venus',
    artist: 'Kevin MacLeod',
    album: 'Pastel Orbit',
    genre: 'Chill Lo-Fi',
    duration: 411,
    bpm: 96,
    artKey: 'vibing-over-venus',
    audioUrl: './audio/vibing-over-venus.mp3',
    synthPreset: 'midnight-drive',
  },
];
