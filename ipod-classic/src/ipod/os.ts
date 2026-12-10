import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import { getFinishPreset, IPOD_FINISHES } from '../device/finishes';
import { getAlbumArtwork } from './artwork';
import type { Track } from './library';

export type EqPreset = 'Flat' | 'Bass Boost' | 'Acoustic' | 'Electronic' | 'Late Night';
export type RepeatMode = 'All' | 'One' | 'Off';
export type FinishOption = string;
export type BackdropOption = 'ivory' | 'peach' | 'slate' | 'obsidian';

export interface IpodSettings {
  finish: FinishOption;
  customHex?: string;
  backdrop: BackdropOption;
  eq: EqPreset;
  shuffle: boolean;
  repeat: RepeatMode;
  clicker: boolean;
  backlight: number; // 1.0 | 0.78 | 0.55
}

export interface PlayerSnapshot {
  tracks: Track[];
  currentIndex: number;
  playing: boolean;
  elapsed: number;
  duration: number;
  volume: number; // 0..1
}

type ScreenId =
  | 'home'
  | 'music'
  | 'songs'
  | 'albums'
  | 'coverflow'
  | 'nowplaying'
  | 'settings'
  | 'about'
  | 'photos'
  | 'videos'
  | 'podcasts';

interface MenuEntry {
  label: string;
  value?: string;
  chevron?: boolean;
  artKey?: string;
  onSelect: () => void;
}

interface NavState {
  screen: ScreenId;
  selectedIndex: number;
  scrollOffset: number;
}

const W = 640; // 2x hi-res backing canvas for crisp 320x240 LCD sampling
const H = 480;
const TOP_H = 44;
const ROW_H = 48;
const VISIBLE_ROWS = 8;

const EQ_LIST: EqPreset[] = ['Flat', 'Bass Boost', 'Acoustic', 'Electronic', 'Late Night'];
const REPEAT_LIST: RepeatMode[] = ['All', 'One', 'Off'];
const BACKDROP_LIST: BackdropOption[] = ['ivory', 'peach', 'slate', 'obsidian'];
const BACKLIGHT_LIST = [1.0, 0.78, 0.58];

/** Chrome 61-safe rounded rectangle path helper (avoids CanvasRenderingContext2D.roundRect). */
function traceRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
  ctx.lineTo(x + rad, y + h);
  ctx.arcTo(x, y + h, x, y + h - rad, rad);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.closePath();
}

export class IpodOS {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: CanvasTexture;

  private stack: NavState[] = [{ screen: 'home', selectedIndex: 0, scrollOffset: 0 }];
  private prevCanvas: HTMLCanvasElement;
  private prevCtx: CanvasRenderingContext2D;
  private slideT = 1; // 0..1 transition
  private slideDir = 1; // +1 push right->left, -1 pop left->right

  private coverFlowPos = 0;
  private coverFlowTarget = 0;
  private volumeOverlayTimer = 0;
  private dirty = true;
  private lastDrawMs = 0;

  readonly settings: IpodSettings = {
    finish: 'space-gray',
    backdrop: 'ivory',
    eq: 'Flat',
    shuffle: false,
    repeat: 'All',
    clicker: true,
    backlight: 1.0,
  };

  constructor(
    private readonly getPlayer: () => PlayerSnapshot,
    private readonly actions: {
      playTrack: (index: number) => void;
      togglePlay: () => void;
      nextTrack: () => void;
      prevTrack: () => void;
      setVolume: (v: number) => void;
      shuffleAndPlay: () => void;
      onSettingsChange: (s: IpodSettings) => void;
    }
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d')!;

    this.prevCanvas = document.createElement('canvas');
    this.prevCanvas.width = W;
    this.prevCanvas.height = H;
    this.prevCtx = this.prevCanvas.getContext('2d')!;

    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.minFilter = LinearFilter;
    this.texture.magFilter = LinearFilter;
    this.texture.generateMipmaps = false;

    this.render(0);
  }

  get current(): NavState {
    return this.stack[this.stack.length - 1];
  }

  markDirty() {
    this.dirty = true;
  }

  private captureForSlide(dir: number) {
    this.prevCtx.clearRect(0, 0, W, H);
    this.prevCtx.drawImage(this.canvas, 0, 0);
    this.slideT = 0;
    this.slideDir = dir;
  }

  private push(screen: ScreenId, selectedIndex = 0) {
    this.captureForSlide(1);
    this.stack.push({ screen, selectedIndex, scrollOffset: 0 });
    if (screen === 'coverflow') {
      const idx = this.getPlayer().currentIndex;
      this.coverFlowPos = idx;
      this.coverFlowTarget = idx;
    }
    this.dirty = true;
  }

  openNowPlaying() {
    if (this.current.screen !== 'nowplaying') {
      this.push('nowplaying');
    }
    this.dirty = true;
  }

  menuBack() {
    if (this.stack.length > 1) {
      this.captureForSlide(-1);
      this.stack.pop();
      this.dirty = true;
    }
  }

  scroll(deltaSteps: number) {
    if (deltaSteps === 0) return;
    const st = this.current;
    const player = this.getPlayer();

    if (st.screen === 'nowplaying') {
      const nextVol = Math.max(0, Math.min(1, player.volume + deltaSteps * 0.045));
      this.actions.setVolume(nextVol);
      this.volumeOverlayTimer = 1.8;
      this.dirty = true;
      return;
    }

    if (st.screen === 'coverflow') {
      const maxIdx = Math.max(0, player.tracks.length - 1);
      this.coverFlowTarget = Math.max(0, Math.min(maxIdx, this.coverFlowTarget + deltaSteps));
      st.selectedIndex = this.coverFlowTarget;
      this.dirty = true;
      return;
    }

    const entries = this.getMenuEntries(st.screen);
    if (entries.length === 0) return;
    st.selectedIndex = Math.max(0, Math.min(entries.length - 1, st.selectedIndex + deltaSteps));
    if (st.selectedIndex < st.scrollOffset) st.scrollOffset = st.selectedIndex;
    if (st.selectedIndex >= st.scrollOffset + VISIBLE_ROWS) {
      st.scrollOffset = st.selectedIndex - VISIBLE_ROWS + 1;
    }
    this.dirty = true;
  }

  select() {
    const st = this.current;
    if (st.screen === 'nowplaying') {
      this.actions.togglePlay();
      this.dirty = true;
      return;
    }
    if (st.screen === 'coverflow') {
      this.actions.playTrack(st.selectedIndex);
      this.push('nowplaying');
      return;
    }
    if (st.screen === 'about' || st.screen === 'photos' || st.screen === 'videos' || st.screen === 'podcasts') {
      this.menuBack();
      return;
    }
    const entries = this.getMenuEntries(st.screen);
    const item = entries[st.selectedIndex];
    if (item) {
      item.onSelect();
      this.dirty = true;
    }
  }

  private getMenuEntries(screen: ScreenId): MenuEntry[] {
    const player = this.getPlayer();
    const curTrack = player.tracks[player.currentIndex] ?? player.tracks[0];

    if (screen === 'home') {
      return [
        { label: 'Music', chevron: true, artKey: curTrack?.artKey ?? 'day-and-age', onSelect: () => this.push('music') },
        { label: 'Videos', chevron: true, onSelect: () => this.push('videos') },
        { label: 'Photos', chevron: true, onSelect: () => this.push('photos') },
        { label: 'Podcasts', chevron: true, onSelect: () => this.push('podcasts') },
        { label: 'Extras', chevron: true, onSelect: () => this.push('about') },
        { label: 'Settings', chevron: true, onSelect: () => this.push('settings') },
        {
          label: 'Shuffle Songs',
          chevron: false,
          artKey: curTrack?.artKey ?? 'day-and-age',
          onSelect: () => {
            this.actions.shuffleAndPlay();
            this.push('nowplaying');
          },
        },
        {
          label: 'Now Playing',
          chevron: true,
          artKey: curTrack?.artKey ?? 'day-and-age',
          onSelect: () => this.push('nowplaying'),
        },
      ];
    }

    if (screen === 'music') {
      return [
        { label: 'Cover Flow', chevron: true, artKey: curTrack?.artKey, onSelect: () => this.push('coverflow', player.currentIndex) },
        { label: 'Songs', chevron: true, artKey: curTrack?.artKey, onSelect: () => this.push('songs', player.currentIndex) },
        { label: 'Albums', chevron: true, artKey: curTrack?.artKey, onSelect: () => this.push('albums', player.currentIndex) },
        {
          label: 'Shuffle All',
          chevron: false,
          artKey: curTrack?.artKey,
          onSelect: () => {
            this.actions.shuffleAndPlay();
            this.push('nowplaying');
          },
        },
        { label: 'Now Playing', chevron: true, artKey: curTrack?.artKey, onSelect: () => this.push('nowplaying') },
      ];
    }

    if (screen === 'songs') {
      return player.tracks.map((t, i) => ({
        label: t.title,
        chevron: i === player.currentIndex,
        artKey: t.artKey,
        onSelect: () => {
          this.actions.playTrack(i);
          this.push('nowplaying');
        },
      }));
    }

    if (screen === 'albums') {
      return player.tracks.map((t, i) => ({
        label: t.album,
        chevron: true,
        artKey: t.artKey,
        onSelect: () => {
          this.actions.playTrack(i);
          this.push('nowplaying');
        },
      }));
    }

    if (screen === 'settings') {
      const s = this.settings;
      const finishLabel = s.finish === 'custom' ? 'Custom' : getFinishPreset(s.finish).label;
      return [
        {
          label: 'Shell Color',
          value: finishLabel,
          onSelect: () => {
            const curIdx = IPOD_FINISHES.findIndex((f) => f.id === s.finish);
            const next = IPOD_FINISHES[(curIdx + 1) % IPOD_FINISHES.length];
            s.finish = next.id;
            s.customHex = undefined;
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'Studio Paper',
          value: s.backdrop === 'ivory' ? 'Ivory' : s.backdrop === 'peach' ? 'Peach' : s.backdrop === 'slate' ? 'Slate' : 'Obsidian',
          onSelect: () => {
            const idx = (BACKDROP_LIST.indexOf(s.backdrop) + 1) % BACKDROP_LIST.length;
            s.backdrop = BACKDROP_LIST[idx];
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'EQ',
          value: s.eq,
          onSelect: () => {
            const idx = (EQ_LIST.indexOf(s.eq) + 1) % EQ_LIST.length;
            s.eq = EQ_LIST[idx];
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'Shuffle',
          value: s.shuffle ? 'Songs' : 'Off',
          onSelect: () => {
            s.shuffle = !s.shuffle;
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'Repeat',
          value: s.repeat,
          onSelect: () => {
            const idx = (REPEAT_LIST.indexOf(s.repeat) + 1) % REPEAT_LIST.length;
            s.repeat = REPEAT_LIST[idx];
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'Clicker',
          value: s.clicker ? 'On' : 'Off',
          onSelect: () => {
            s.clicker = !s.clicker;
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'Backlight',
          value: `${Math.round(s.backlight * 100)}%`,
          onSelect: () => {
            const idx = (BACKLIGHT_LIST.indexOf(s.backlight) + 1) % BACKLIGHT_LIST.length;
            s.backlight = BACKLIGHT_LIST[idx];
            this.actions.onSettingsChange(s);
          },
        },
        {
          label: 'About',
          chevron: true,
          onSelect: () => this.push('about'),
        },
      ];
    }

    return [];
  }

  /**
   * Update animations and redraw canvas when needed. Returns true if texture updated.
   */
  render(dt: number): boolean {
    const player = this.getPlayer();
    let animating = false;

    if (this.slideT < 1) {
      this.slideT = Math.min(1, this.slideT + dt * 5.8);
      animating = true;
    }

    if (this.volumeOverlayTimer > 0) {
      this.volumeOverlayTimer = Math.max(0, this.volumeOverlayTimer - dt);
      animating = true;
    }

    if (this.current.screen === 'coverflow') {
      const diff = this.coverFlowTarget - this.coverFlowPos;
      if (Math.abs(diff) > 0.002) {
        this.coverFlowPos += diff * Math.min(1, dt * 11);
        animating = true;
      } else {
        this.coverFlowPos = this.coverFlowTarget;
      }
    }

    const now = performance.now();
    // Redraw Now Playing ~10 fps while playing so progress bar & timer tick smoothly
    const liveTick = this.current.screen === 'nowplaying' && player.playing && now - this.lastDrawMs > 100;

    if (!this.dirty && !animating && !liveTick) return false;
    this.dirty = false;
    this.lastDrawMs = now;

    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // Draw current screen content (with smooth horizontal slide if transitioning)
    if (this.slideT < 1) {
      const ease = 1 - Math.pow(1 - this.slideT, 3);
      const shift = Math.round(W * (1 - ease)) * this.slideDir;
      ctx.drawImage(this.prevCanvas, shift - W * this.slideDir, 0);
      ctx.save();
      ctx.translate(shift, 0);
      this.drawCurrentScreen(ctx, player);
      ctx.restore();
    } else {
      this.drawCurrentScreen(ctx, player);
    }

    ctx.restore();
    this.texture.needsUpdate = true;
    return true;
  }

  private drawCurrentScreen(ctx: CanvasRenderingContext2D, player: PlayerSnapshot) {
    const st = this.current;
    const titleMap: Record<ScreenId, string> = {
      home: 'iPod',
      music: 'Music',
      songs: 'Songs',
      albums: 'Albums',
      coverflow: 'Cover Flow',
      nowplaying: 'Now Playing',
      settings: 'Settings',
      about: 'About',
      photos: 'Photos',
      videos: 'Videos',
      podcasts: 'Podcasts',
    };

    if (st.screen === 'home' || st.screen === 'music' || st.screen === 'albums') {
      this.drawSplitMenu(ctx, titleMap[st.screen], st, player);
    } else if (st.screen === 'songs' || st.screen === 'settings') {
      this.drawFullMenu(ctx, titleMap[st.screen], st, player);
    } else if (st.screen === 'nowplaying') {
      this.drawNowPlaying(ctx, player);
    } else if (st.screen === 'coverflow') {
      this.drawCoverFlow(ctx, player);
    } else if (st.screen === 'about') {
      this.drawAbout(ctx, player);
    } else {
      this.drawGalleryPreview(ctx, titleMap[st.screen], st.screen, player);
    }
  }

  /**
   * Classic glossy silver-gray top header bar with Title, Blue Play/Pause icon & 3D Green Battery.
   */
  private drawTopBar(ctx: CanvasRenderingContext2D, title: string, player: PlayerSnapshot, width = W) {
    const g = ctx.createLinearGradient(0, 0, 0, TOP_H);
    g.addColorStop(0, '#fcfdfd');
    g.addColorStop(0.48, '#e1e5ea');
    g.addColorStop(0.52, '#cfd5dc');
    g.addColorStop(1, '#bcc4ce');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, TOP_H);

    // Subtle bottom divider
    ctx.fillStyle = '#8b939d';
    ctx.fillRect(0, TOP_H - 2, width, 2);

    // Title text
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 14, TOP_H / 2 + 1);
    ctx.fillStyle = '#111316';
    ctx.fillText(title, 14, TOP_H / 2);

    // Status icons on right of header
    const batX = width - 58;
    const batY = 12;
    const batW = 42;
    const batH = 20;

    // Play or Pause indicator (iconic iPod metallic blue)
    const playX = batX - 30;
    const playY = 13;
    ctx.save();
    if (player.playing) {
      const pg = ctx.createLinearGradient(playX, playY, playX, playY + 18);
      pg.addColorStop(0, '#62b2ff');
      pg.addColorStop(1, '#1964d4');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#104496';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(playX, playY);
      ctx.lineTo(playX + 16, playY + 9);
      ctx.lineTo(playX, playY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#5a6572';
      ctx.fillRect(playX, playY + 1, 5, 16);
      ctx.fillRect(playX + 8, playY + 1, 5, 16);
    }
    ctx.restore();

    // Glossy 3D green battery icon
    ctx.fillStyle = '#6c737d';
    ctx.fillRect(batX - 2, batY - 2, batW + 4, batH + 4);
    ctx.fillRect(batX + batW + 2, batY + 5, 4, batH - 10);

    ctx.fillStyle = '#d4d8dd';
    ctx.fillRect(batX, batY, batW, batH);

    const bg = ctx.createLinearGradient(0, batY, 0, batY + batH);
    bg.addColorStop(0, '#96f279');
    bg.addColorStop(0.45, '#4ed43b');
    bg.addColorStop(0.55, '#2bb220');
    bg.addColorStop(1, '#4be03d');
    ctx.fillStyle = bg;
    ctx.fillRect(batX + 2, batY + 2, Math.round((batW - 4) * 0.88), batH - 4);

    // Top specular glass highlight inside battery
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(batX + 2, batY + 2, Math.round((batW - 4) * 0.88), 5);
  }

  /**
   * Iconic 50/50 Split-Screen iPod Classic Home / Music / Albums view matching the user's photo!
   */
  private drawSplitMenu(ctx: CanvasRenderingContext2D, title: string, st: NavState, player: PlayerSnapshot) {
    const halfW = W / 2;

    // Left panel white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, halfW, H);

    // Top bar spans left half (exact match to reference photo where album art fills full right half!)
    this.drawTopBar(ctx, title, player, halfW);

    const entries = this.getMenuEntries(st.screen);
    const listY = TOP_H;
    const rowH = Math.floor((H - TOP_H) / VISIBLE_ROWS);

    for (let i = 0; i < VISIBLE_ROWS; i++) {
      const idx = st.scrollOffset + i;
      if (idx >= entries.length) break;
      const item = entries[idx];
      const y = listY + i * rowH;
      const selected = idx === st.selectedIndex;

      if (selected) {
        const bg = ctx.createLinearGradient(0, y, 0, y + rowH);
        bg.addColorStop(0, '#6dbaff');
        bg.addColorStop(0.48, '#3687f0');
        bg.addColorStop(0.52, '#1f6ee0');
        bg.addColorStop(1, '#2f82ee');
        ctx.fillStyle = bg;
        ctx.fillRect(0, y, halfW, rowH);
      }

      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = selected ? '#ffffff' : '#111214';
      const maxChars = 17;
      const text = item.label.length > maxChars ? item.label.slice(0, maxChars - 1) + '…' : item.label;
      ctx.fillText(text, 16, y + rowH / 2 + 1);

      if (selected && item.chevron !== false) {
        // Crisp white '>' chevron
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(halfW - 26, y + rowH / 2 - 8);
        ctx.lineTo(halfW - 16, y + rowH / 2);
        ctx.lineTo(halfW - 26, y + rowH / 2 + 8);
        ctx.stroke();
      }
    }

    // Right 50% full-height visual showcase
    ctx.save();
    ctx.beginPath();
    ctx.rect(halfW, 0, halfW, H);
    ctx.clip();

    const active = entries[st.selectedIndex];
    const curTrack = player.tracks[player.currentIndex] ?? player.tracks[0];
    const artKey = active?.artKey ?? curTrack?.artKey ?? 'day-and-age';

    if (st.screen === 'home' && st.selectedIndex === 5) {
      // Settings icon preview on right half
      this.drawSplitFeatureCard(ctx, halfW, '#e9edf2', '#b9c4d1', 'Settings', '160GB Classic');
    } else if (st.screen === 'home' && st.selectedIndex === 4) {
      this.drawSplitFeatureCard(ctx, halfW, '#eef3f9', '#c2d3e8', 'Extras', 'Clock · About');
    } else {
      // Full-bleed crisp album cover scaled to fill right half (exact reference photo style!)
      const art = getAlbumArtwork(artKey, 360);
      const scale = H / art.height;
      const drawW = art.width * scale;
      ctx.drawImage(art, halfW - (drawW - halfW) * 0.5, 0, drawW, H);
    }

    // Subtle vertical inner shadow along the split seam
    const seam = ctx.createLinearGradient(halfW, 0, halfW + 14, 0);
    seam.addColorStop(0, 'rgba(0,0,0,0.26)');
    seam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = seam;
    ctx.fillRect(halfW, 0, 14, H);
    ctx.restore();
  }

  private drawSplitFeatureCard(
    ctx: CanvasRenderingContext2D,
    x0: number,
    topCol: string,
    botCol: string,
    heading: string,
    sub: string
  ) {
    const g = ctx.createLinearGradient(x0, 0, x0, H);
    g.addColorStop(0, topCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, W - x0, H);

    const cx = x0 + (W - x0) * 0.5;
    const cy = H * 0.44;
    // Metallic brushed disc icon
    const dg = ctx.createLinearGradient(cx - 64, cy - 64, cx + 64, cy + 64);
    dg.addColorStop(0, '#ffffff');
    dg.addColorStop(0.5, '#8a95a5');
    dg.addColorStop(1, '#4c5664');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dce2ea';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f242c';
    ctx.textAlign = 'center';
    ctx.font = '700 24px -apple-system, sans-serif';
    ctx.fillText(heading, cx, H * 0.70);
    ctx.fillStyle = '#4e5866';
    ctx.font = '500 18px -apple-system, sans-serif';
    ctx.fillText(sub, cx, H * 0.77);
  }

  private drawFullMenu(ctx: CanvasRenderingContext2D, title: string, st: NavState, player: PlayerSnapshot) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    this.drawTopBar(ctx, title, player, W);

    const entries = this.getMenuEntries(st.screen);
    const hasScroll = entries.length > VISIBLE_ROWS;
    const contentW = hasScroll ? W - 20 : W;
    const rowH = Math.floor((H - TOP_H) / VISIBLE_ROWS);

    for (let i = 0; i < VISIBLE_ROWS; i++) {
      const idx = st.scrollOffset + i;
      if (idx >= entries.length) break;
      const item = entries[idx];
      const y = TOP_H + i * rowH;
      const selected = idx === st.selectedIndex;

      if (selected) {
        const bg = ctx.createLinearGradient(0, y, 0, y + rowH);
        bg.addColorStop(0, '#6dbaff');
        bg.addColorStop(0.48, '#3687f0');
        bg.addColorStop(0.52, '#1f6ee0');
        bg.addColorStop(1, '#2f82ee');
        ctx.fillStyle = bg;
        ctx.fillRect(0, y, contentW, rowH);
      } else if (i > 0) {
        ctx.fillStyle = '#eceef1';
        ctx.fillRect(14, y, contentW - 28, 1);
      }

      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = selected ? '#ffffff' : '#111214';
      ctx.fillText(item.label, 18, y + rowH / 2 + 1);

      // Right-aligned setting value or playing speaker icon
      if (item.value) {
        ctx.textAlign = 'right';
        ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
        ctx.fillStyle = selected ? '#eaf4ff' : '#5b6572';
        ctx.fillText(item.value, contentW - 20, y + rowH / 2 + 1);
      } else if (st.screen === 'songs' && idx === player.currentIndex) {
        // Mini speaker/playing glyph
        ctx.fillStyle = selected ? '#ffffff' : '#1f6ee0';
        ctx.beginPath();
        ctx.moveTo(contentW - 36, y + rowH / 2 - 8);
        ctx.lineTo(contentW - 20, y + rowH / 2);
        ctx.lineTo(contentW - 36, y + rowH / 2 + 8);
        ctx.closePath();
        ctx.fill();
      } else if (selected && item.chevron) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(contentW - 26, y + rowH / 2 - 8);
        ctx.lineTo(contentW - 16, y + rowH / 2);
        ctx.lineTo(contentW - 26, y + rowH / 2 + 8);
        ctx.stroke();
      }
    }

    // Classic iPod right scrollbar
    if (hasScroll) {
      ctx.fillStyle = '#eef1f5';
      ctx.fillRect(W - 18, TOP_H, 18, H - TOP_H);
      ctx.fillStyle = '#cdd3db';
      ctx.fillRect(W - 18, TOP_H, 1, H - TOP_H);
      const trackH = H - TOP_H - 12;
      const thumbH = Math.max(44, (VISIBLE_ROWS / entries.length) * trackH);
      const maxScroll = Math.max(1, entries.length - VISIBLE_ROWS);
      const thumbY = TOP_H + 6 + (st.scrollOffset / maxScroll) * (trackH - thumbH);
      const tg = ctx.createLinearGradient(W - 15, 0, W - 3, 0);
      tg.addColorStop(0, '#89c4ff');
      tg.addColorStop(1, '#2676e6');
      ctx.fillStyle = tg;
      traceRoundRect(ctx, W - 15, thumbY, 12, thumbH, 6);
      ctx.fill();
    }
  }

  /**
   * Iconic iPod Classic Now Playing screen with reflected perspective album cover,
   * metadata, glossy Aqua progress scrubber, and dynamic Volume overlay!
   */
  private drawNowPlaying(ctx: CanvasRenderingContext2D, player: PlayerSnapshot) {
    const bg = ctx.createLinearGradient(0, TOP_H, 0, H);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.75, '#f6f8fb');
    bg.addColorStop(1, '#e6ebf2');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    this.drawTopBar(ctx, 'Now Playing', player, W);

    const track = player.tracks[player.currentIndex] ?? player.tracks[0];
    if (!track) return;

    // Track count top-left ("1 of 8")
    ctx.fillStyle = '#4e5662';
    ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${player.currentIndex + 1} of ${player.tracks.length}`, 22, TOP_H + 24);

    // Shuffle / Repeat tiny pills top-right
    let rx = W - 22;
    ctx.textAlign = 'right';
    ctx.font = '600 15px -apple-system, sans-serif';
    if (this.settings.repeat !== 'Off') {
      ctx.fillStyle = '#2575e6';
      ctx.fillText(this.settings.repeat === 'One' ? 'RPT 1' : 'RPT', rx, TOP_H + 24);
      rx -= 58;
    }
    if (this.settings.shuffle) {
      ctx.fillStyle = '#2575e6';
      ctx.fillText('SHUF', rx, TOP_H + 24);
    }

    // Left: Crisp album cover + glossy floor reflection
    const art = getAlbumArtwork(track.artKey, 300);
    const artSize = 216;
    const artX = 28;
    const artY = TOP_H + 48;

    // Subtle reflection below album cover
    ctx.save();
    ctx.translate(artX, artY + artSize + 2);
    ctx.scale(1, -0.34);
    ctx.globalAlpha = 0.28;
    ctx.drawImage(art, 0, 0, artSize, artSize);
    ctx.restore();

    const fadeG = ctx.createLinearGradient(0, artY + artSize, 0, artY + artSize + 72);
    fadeG.addColorStop(0, 'rgba(246,248,251,0.15)');
    fadeG.addColorStop(1, 'rgba(240,244,249,1.0)');
    ctx.fillStyle = fadeG;
    ctx.fillRect(artX - 2, artY + artSize, artSize + 4, 76);

    // Crisp drop shadow + album art frame
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(art, artX, artY, artSize, artSize);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(artX, artY, artSize, artSize);

    // Right: Track Title, Artist, Album & subtle live playback bars
    const metaX = artX + artSize + 26;
    const metaW = W - metaX - 24;
    ctx.textAlign = 'left';

    ctx.fillStyle = '#111216';
    ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.fillText(this.truncateText(ctx, track.title, metaW), metaX, artY + 58);

    ctx.fillStyle = '#3b424d';
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.fillText(this.truncateText(ctx, track.artist, metaW), metaX, artY + 98);

    ctx.fillStyle = '#6c7582';
    ctx.font = '500 19px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    ctx.fillText(this.truncateText(ctx, track.album, metaW), metaX, artY + 132);

    // Genre & EQ subtle tag
    ctx.fillStyle = '#8b94a0';
    ctx.font = '500 15px -apple-system, sans-serif';
    ctx.fillText(`${track.genre}  ·  EQ: ${this.settings.eq}`, metaX, artY + 168);

    // Subtle animated audio level bars when playing
    const tNow = performance.now() * 0.008;
    for (let b = 0; b < 5; b++) {
      const h = player.playing
        ? 5 + Math.abs(Math.sin(tNow * (1.2 + b * 0.35) + b * 1.4)) * 18
        : 4;
      ctx.fillStyle = player.playing ? '#2c80ee' : '#b7c0cc';
      ctx.fillRect(metaX + b * 11, artY + 210 - h, 7, h);
    }

    // Bottom bar: Volume bar (when scrolling wheel) OR glossy Aqua Progress Scrubber
    const barY = H - 64;
    const barX = 96;
    const barW = W - 192;
    const barH = 18;

    if (this.volumeOverlayTimer > 0) {
      // Volume bar mode
      ctx.fillStyle = '#4e5662';
      ctx.font = '700 17px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('VOL', barX - 16, barY + barH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.fillText(`${Math.round(player.volume * 100)}%`, barX + barW + 16, barY + barH / 2 + 1);

      this.drawAquaBar(ctx, barX, barY, barW, barH, player.volume, '#47c96b', '#1f9e42');
    } else {
      const dur = Math.max(1, player.duration || track.duration);
      const frac = Math.max(0, Math.min(1, player.elapsed / dur));

      ctx.fillStyle = '#2c313a';
      ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(this.formatTime(player.elapsed), barX - 16, barY + barH / 2 + 1);
      ctx.textAlign = 'left';
      ctx.fillText('-' + this.formatTime(Math.max(0, dur - player.elapsed)), barX + barW + 16, barY + barH / 2 + 1);

      this.drawAquaBar(ctx, barX, barY, barW, barH, frac, '#64b8ff', '#1c68dc');
    }
  }

  private drawAquaBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    frac: number,
    cTop: string,
    cBot: string
  ) {
    // Recessed glassy track
    const tg = ctx.createLinearGradient(0, y, 0, y + h);
    tg.addColorStop(0, '#c8cfd8');
    tg.addColorStop(0.5, '#e8ecf2');
    tg.addColorStop(1, '#f7f9fc');
    ctx.fillStyle = tg;
    traceRoundRect(ctx, x, y, w, h, 4);
    ctx.fill();

    // Fill bar
    const fw = Math.max(0, Math.round(w * frac));
    if (fw > 2) {
      const fg = ctx.createLinearGradient(0, y, 0, y + h);
      fg.addColorStop(0, cTop);
      fg.addColorStop(0.48, cBot);
      fg.addColorStop(1, cTop);
      ctx.fillStyle = fg;
      traceRoundRect(ctx, x, y, fw, h, 4);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(x + 2, y + 2, Math.max(0, fw - 4), 5);
    }

    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.5;
    traceRoundRect(ctx, x, y, w, h, 4);
    ctx.stroke();
  }

  /**
   * Authentic iPod Classic Cover Flow horizontal carousel with glossy floor reflections!
   */
  private drawCoverFlow(ctx: CanvasRenderingContext2D, player: PlayerSnapshot) {
    const bg = ctx.createLinearGradient(0, TOP_H, 0, H);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.66, '#f2f5f9');
    bg.addColorStop(0.68, '#d9e0ea');
    bg.addColorStop(1, '#ffffff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    this.drawTopBar(ctx, 'Cover Flow', player, W);

    const tracks = player.tracks;
    if (tracks.length === 0) return;

    // Sort indices from outer to center so center album draws on top
    const order = tracks
      .map((_, i) => i)
      .sort((a, b) => Math.abs(b - this.coverFlowPos) - Math.abs(a - this.coverFlowPos));

    const centerX = W * 0.5;
    const baseY = H * 0.45;
    const baseSize = 204;

    for (const i of order) {
      const d = i - this.coverFlowPos;
      if (Math.abs(d) > 3.5) continue;
      const absD = Math.abs(d);
      const sign = Math.sign(d);

      const scale = Math.max(0.62, 1 - absD * 0.16);
      const squeezeX = absD < 0.2 ? 1 - absD * 0.6 : Math.max(0.46, 0.78 - absD * 0.08);
      const x = centerX + sign * (Math.min(1, absD) * 145 + Math.max(0, absD - 1) * 76);
      const w = baseSize * scale * squeezeX;
      const h = baseSize * scale;
      const y = baseY - h * 0.5;

      const art = getAlbumArtwork(tracks[i].artKey, 256);

      // Reflection
      ctx.save();
      ctx.translate(x - w * 0.5, y + h + 3);
      ctx.scale(1, -0.32);
      ctx.globalAlpha = Math.max(0.06, 0.24 - absD * 0.06);
      ctx.drawImage(art, 0, 0, w, h);
      ctx.restore();

      // Main cover
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(art, x - w * 0.5, y, w, h);
      ctx.restore();

      // Side cover shading for 3D depth
      if (absD > 0.15) {
        ctx.fillStyle = `rgba(12, 18, 28, ${Math.min(0.42, absD * 0.16)})`;
        ctx.fillRect(x - w * 0.5, y, w, h);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - w * 0.5, y, w, h);
    }

    const sel = tracks[Math.round(this.coverFlowTarget)] ?? tracks[0];
    ctx.fillStyle = '#14161a';
    ctx.textAlign = 'center';
    ctx.font = '700 22px -apple-system, sans-serif';
    ctx.fillText(sel.album, W * 0.5, H - 62);
    ctx.fillStyle = '#5c6572';
    ctx.font = '500 18px -apple-system, sans-serif';
    ctx.fillText(`${sel.artist} — ${sel.title}`, W * 0.5, H - 34);
  }

  private drawAbout(ctx: CanvasRenderingContext2D, player: PlayerSnapshot) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    this.drawTopBar(ctx, 'About', player, W);

    const rows: Array<[string, string]> = [
      ['Name', 'iPod Classic'],
      ['Songs', `${player.tracks.length}`],
      ['Capacity', '148.8 GB'],
      ['Available', '147.9 GB'],
      ['Version', '2.0.4 WebGL'],
      ['Model', 'MC297LL (6th/7th Gen)'],
      ['Music Credits', 'Kevin MacLeod (CC BY 4.0)'],
    ];

    rows.forEach(([k, v], i) => {
      const y = TOP_H + 34 + i * 54;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#14161a';
      ctx.font = '700 22px -apple-system, sans-serif';
      ctx.fillText(k, 24, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#5b6470';
      ctx.font = '500 21px -apple-system, sans-serif';
      ctx.fillText(v, W - 24, y);

      ctx.fillStyle = '#eceef2';
      ctx.fillRect(20, y + 26, W - 40, 1);
    });
  }

  private drawGalleryPreview(ctx: CanvasRenderingContext2D, title: string, screen: ScreenId, player: PlayerSnapshot) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    this.drawTopBar(ctx, title, player, W);

    if (screen === 'photos') {
      const keys = ['day-and-age', 'golden-hour', 'tokyo-rain', 'midnight-drive', 'orbital-drift', 'velvet-rhodes'];
      keys.forEach((k, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const art = getAlbumArtwork(k, 180);
        ctx.drawImage(art, 28 + col * 198, TOP_H + 26 + row * 198, 182, 182);
      });
    } else {
      ctx.fillStyle = '#3c4450';
      ctx.textAlign = 'center';
      ctx.font = '700 24px -apple-system, sans-serif';
      ctx.fillText(`No ${title} Synced`, W * 0.5, H * 0.48);
      ctx.fillStyle = '#7b8491';
      ctx.font = '500 18px -apple-system, sans-serif';
      ctx.fillText('Press MENU to return · Drop audio files to play', W * 0.5, H * 0.56);
    }
  }

  private formatTime(sec: number): string {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  }

  private truncateText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
    if (ctx.measureText(text).width <= maxW) return text;
    let t = text;
    while (t.length > 2 && ctx.measureText(t + '…').width > maxW) {
      t = t.slice(0, -1);
    }
    return t + '…';
  }
}
