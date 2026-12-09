/**
 * High-resolution procedural album artwork generator for the iPod Classic LCD.
 * Includes the signature pointillist starry-sky mosaic cover ("DAY & AGE" style
 * from the reference image) plus 7 distinct illustrated covers + custom-track art.
 */

const cache = new Map<string, HTMLCanvasElement>();

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getAlbumArtwork(artKey: string, size = 320): HTMLCanvasElement {
  const cacheKey = `${artKey}:${size}`;
  const existing = cache.get(cacheKey);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  switch (artKey) {
    case 'day-and-age':
      drawDayAndAgeMosaic(ctx, size);
      break;
    case 'midnight-drive':
      drawMidnightDrive(ctx, size);
      break;
    case 'tokyo-rain':
      drawTokyoRain(ctx, size);
      break;
    case 'golden-hour':
      drawGoldenHour(ctx, size);
      break;
    case 'french-touch':
      drawFrenchTouch(ctx, size);
      break;
    case 'orbital-drift':
      drawOrbitalDrift(ctx, size);
      break;
    case 'velvet-rhodes':
      drawVelvetRhodes(ctx, size);
      break;
    case 'pixel-arcade':
      drawPixelArcade(ctx, size);
      break;
    default:
      drawCustomVinyl(ctx, size, artKey);
      break;
  }

  cache.set(cacheKey, canvas);
  return canvas;
}

/**
 * Signature mosaic pointillist starry sky & horizon cover inspired directly
 * by the user's reference photo!
 */
function drawDayAndAgeMosaic(ctx: CanvasRenderingContext2D, s: number) {
  const rand = seededRand(20081124);

  // Deep cosmic sky gradient base
  const sky = ctx.createLinearGradient(0, 0, 0, s);
  sky.addColorStop(0.0, '#101438');
  sky.addColorStop(0.28, '#38307a');
  sky.addColorStop(0.55, '#a865b5');
  sky.addColorStop(0.72, '#f2d9e4');
  sky.addColorStop(0.76, '#2a1214');
  sky.addColorStop(1.0, '#8d321c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s);

  const cx = s * 0.48;
  const cy = s * 0.29;
  const moonR = s * 0.16;

  // Pointillist concentric mosaic tiles across the entire canvas
  const step = Math.max(4, Math.floor(s / 52));
  for (let y = 0; y < s; y += step) {
    for (let x = 0; x < s; x += step) {
      const px = x + (rand() - 0.5) * step * 0.65;
      const py = y + (rand() - 0.5) * step * 0.65;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.hypot(dx, dy);

      const ridgeY = s * 0.72 + Math.sin(px * 0.045) * s * 0.028 + Math.cos(px * 0.11) * s * 0.016;
      const r = step * (0.38 + rand() * 0.22);

      let color: string;
      if (py > ridgeY) {
        // Warm autumn/desert pebble foreground (amber, crimson, dark umber, gold)
        const depth = (py - ridgeY) / (s - ridgeY);
        const pick = rand();
        if (depth < 0.25 && pick < 0.55) color = '#1e0d12';
        else if (pick < 0.28) color = '#e9c548';
        else if (pick < 0.56) color = '#c9492a';
        else if (pick < 0.78) color = '#7e2226';
        else color = '#f0a650';
      } else if (dist < moonR) {
        // Glowing white/pearl mosaic sun/moon
        color = rand() < 0.7 ? '#fbf8f4' : '#e6dcf0';
      } else if (dist < moonR * 1.9) {
        // Lavender / periwinkle halo
        const t = (dist - moonR) / (moonR * 0.9);
        color = rand() < 0.5 ? (t < 0.5 ? '#c6b0e8' : '#7a68b8') : '#9c86d4';
      } else if (py > s * 0.56) {
        // Horizon blush pink & pearl mist
        color = rand() < 0.45 ? '#f4dce6' : rand() < 0.75 ? '#d98cc4' : '#b268b8';
      } else {
        // Starry indigo & cobalt night sky tiles
        const pick = rand();
        if (pick > 0.96) color = '#ffffff';
        else if (pick > 0.7) color = '#4c4696';
        else if (pick > 0.35) color = '#262562';
        else color = '#141540';
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(12, 8, 24, 0.32)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Crisp glowing title typography echoing the reference cover
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(30, 10, 50, 0.55)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(255, 244, 252, 0.94)';
  ctx.font = `900 ${Math.round(s * 0.14)}px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillText('LIGHTS', s * 0.5, s * 0.50);

  ctx.font = `600 ${Math.round(s * 0.056)}px "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = 'rgba(255, 248, 250, 0.92)';
  ctx.fillText('DAY & AGE', s * 0.5, s * 0.625);
  ctx.restore();
}

function drawMidnightDrive(ctx: CanvasRenderingContext2D, s: number) {
  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, '#09071a');
  g.addColorStop(0.45, '#2b1055');
  g.addColorStop(0.62, '#d53f8c');
  g.addColorStop(0.64, '#120826');
  g.addColorStop(1, '#050410');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Retro sliced neon sun
  const sunG = ctx.createLinearGradient(0, s * 0.22, 0, s * 0.62);
  sunG.addColorStop(0, '#fff275');
  sunG.addColorStop(0.5, '#ff7b54');
  sunG.addColorStop(1, '#ff2e93');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.45, s * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal scanline slices across lower half of sun
  ctx.fillStyle = '#240d44';
  for (let i = 0; i < 6; i++) {
    const y = s * (0.46 + i * 0.032);
    ctx.fillRect(s * 0.24, y, s * 0.52, s * (0.008 + i * 0.003));
  }

  // Perspective neon cyan grid floor
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 1.4;
  const horizon = s * 0.64;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(s * 0.5 + i * s * 0.035, horizon);
    ctx.lineTo(s * 0.5 + i * s * 0.22, s);
    ctx.stroke();
  }
  for (let i = 1; i <= 7; i++) {
    const t = Math.pow(i / 7, 1.8);
    const y = horizon + t * (s - horizon);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(s * 0.075)}px "Helvetica Neue", sans-serif`;
  ctx.fillText('MIDNIGHT DRIVE', s * 0.5, s * 0.14);
}

function drawTokyoRain(ctx: CanvasRenderingContext2D, s: number) {
  const rand = seededRand(404);
  const g = ctx.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, '#0d1b2a');
  g.addColorStop(0.6, '#1b3a4b');
  g.addColorStop(1, '#09111a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Bokeh neon reflections
  const bokehColors = ['rgba(255,95,126,0.45)', 'rgba(84,214,255,0.42)', 'rgba(255,214,102,0.42)', 'rgba(182,126,255,0.35)'];
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = bokehColors[i % bokehColors.length];
    ctx.beginPath();
    ctx.arc(rand() * s, rand() * s * 0.85, s * (0.03 + rand() * 0.075), 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal rain streaks
  ctx.strokeStyle = 'rgba(215, 240, 255, 0.28)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 90; i++) {
    const x = rand() * s;
    const y = rand() * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - s * 0.025, y + s * 0.09);
    ctx.stroke();
  }

  // Japanese-inspired minimal framing box
  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = 2;
  ctx.strokeRect(s * 0.14, s * 0.34, s * 0.72, s * 0.32);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(s * 0.085)}px "Helvetica Neue", sans-serif`;
  ctx.fillText('TOKYO RAIN', s * 0.5, s * 0.49);
  ctx.font = `400 ${Math.round(s * 0.042)}px "Helvetica Neue", sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillText('KURO & TAPE · 2:14 AM', s * 0.5, s * 0.58);
}

function drawGoldenHour(ctx: CanvasRenderingContext2D, s: number) {
  const g = ctx.createLinearGradient(0, 0, s * 0.4, s);
  g.addColorStop(0, '#ffecd2');
  g.addColorStop(0.42, '#fcb69f');
  g.addColorStop(0.72, '#e07a5f');
  g.addColorStop(1, '#3d405b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Warm sun disc
  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.arc(s * 0.65, s * 0.38, s * 0.17, 0, Math.PI * 2);
  ctx.fill();

  // Layered coastal hills
  ctx.fillStyle = '#8b5e6b';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.quadraticCurveTo(s * 0.35, s * 0.55, s, s * 0.68);
  ctx.lineTo(s, s);
  ctx.lineTo(0, s);
  ctx.fill();

  ctx.fillStyle = '#2b2d42';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.80);
  ctx.quadraticCurveTo(s * 0.65, s * 0.66, s, s * 0.82);
  ctx.lineTo(s, s);
  ctx.lineTo(0, s);
  ctx.fill();

  // Polaroid subtle border
  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  ctx.lineWidth = s * 0.045;
  ctx.strokeRect(s * 0.022, s * 0.022, s * 0.956, s * 0.956);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = `700 ${Math.round(s * 0.08)}px Georgia, serif`;
  ctx.fillText('Golden', s * 0.11, s * 0.22);
  ctx.fillText('Hour', s * 0.11, s * 0.31);
}

function drawFrenchTouch(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#0c0d12';
  ctx.fillRect(0, 0, s, s);

  // Chromatic disco equalizer bands
  const cols = ['#ff3b6b', '#ff9f1c', '#ffe66d', '#2ec4b6', '#4cc9f0', '#9b5de5'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[i];
    ctx.fillRect(s * (0.12 + i * 0.13), s * 0.22, s * 0.10, s * 0.56);
  }
  // Glossy black diagonal sheen
  const sheen = ctx.createLinearGradient(0, 0, s, s);
  sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
  sheen.addColorStop(0.48, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(0.5, 'rgba(0,0,0,0.35)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.15)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, s, s);

  ctx.fillStyle = '#0c0d12';
  ctx.fillRect(s * 0.10, s * 0.41, s * 0.80, s * 0.18);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `800 italic ${Math.round(s * 0.082)}px "Helvetica Neue", sans-serif`;
  ctx.fillText('DISCOVERY', s * 0.5, s * 0.525);
}

function drawOrbitalDrift(ctx: CanvasRenderingContext2D, s: number) {
  const g = ctx.createRadialGradient(s * 0.35, s * 0.35, s * 0.05, s * 0.5, s * 0.5, s * 0.78);
  g.addColorStop(0, '#1e3c72');
  g.addColorStop(0.55, '#0f172a');
  g.addColorStop(1, '#020617');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Concentric orbital rings
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.38)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 5; i++) {
    ctx.beginPath();
    ctx.ellipse(s * 0.5, s * 0.52, s * (0.14 + i * 0.075), s * (0.06 + i * 0.032), -0.32, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glowing planet sphere
  const pg = ctx.createRadialGradient(s * 0.44, s * 0.44, s * 0.02, s * 0.5, s * 0.52, s * 0.17);
  pg.addColorStop(0, '#e0f2fe');
  pg.addColorStop(0.5, '#38bdf8');
  pg.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.52, s * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.font = `300 ${Math.round(s * 0.064)}px "Helvetica Neue", sans-serif`;
  ctx.fillText('O R B I T A L', s * 0.5, s * 0.16);
}

function drawVelvetRhodes(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#1b1412';
  ctx.fillRect(0, 0, s, s);

  // Classic Blue Note / Jazz modernist geometry
  ctx.fillStyle = '#c97b36';
  ctx.fillRect(s * 0.08, s * 0.08, s * 0.56, s * 0.84);
  ctx.fillStyle = '#255c99';
  ctx.beginPath();
  ctx.arc(s * 0.68, s * 0.56, s * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e8cf';
  ctx.fillRect(s * 0.16, s * 0.64, s * 0.68, s * 0.035);

  ctx.fillStyle = '#f8f4ec';
  ctx.textAlign = 'left';
  ctx.font = `800 ${Math.round(s * 0.095)}px "Helvetica Neue", sans-serif`;
  ctx.fillText('VELVET', s * 0.13, s * 0.26);
  ctx.fillText('TRIO', s * 0.13, s * 0.37);
  ctx.font = `500 ${Math.round(s * 0.044)}px "Helvetica Neue", sans-serif`;
  ctx.fillStyle = '#1b1412';
  ctx.fillText('LATE NIGHT RHODES', s * 0.13, s * 0.45);
}

function drawPixelArcade(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = '#141129';
  ctx.fillRect(0, 0, s, s);

  // Crisp 8-bit pixel mosaic heart / cartridge star
  const grid = 16;
  const cell = s / grid;
  const palette = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
  const rand = seededRand(8080);
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const dx = Math.abs(x - 7.5);
      const dy = Math.abs(y - 7.5);
      if (dx + dy < 5.2) {
        ctx.fillStyle = palette[(x + y) % palette.length];
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      } else if (rand() > 0.86) {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(x * cell + cell * 0.35, y * cell + cell * 0.35, cell * 0.3, cell * 0.3);
      }
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(s * 0.068)}px monospace`;
  ctx.fillText('POCKET 8-BIT', s * 0.5, s * 0.88);
}

function drawCustomVinyl(ctx: CanvasRenderingContext2D, s: number, label: string) {
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#2a2d38');
  g.addColorStop(1, '#111318');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Vinyl grooves
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  for (let r = s * 0.18; r < s * 0.44; r += s * 0.028) {
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.5, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3b8df8';
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.5, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111318';
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.5, s * 0.025, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `600 ${Math.round(s * 0.052)}px "Helvetica Neue", sans-serif`;
  ctx.fillText(label.slice(0, 16), s * 0.5, s * 0.90);
}
