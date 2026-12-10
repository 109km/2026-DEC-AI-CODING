// Procedural 2D canvas decal atlas for the Jeep Wrangler: RUBICON hood stencil, Jeep nose/tail badges,
// Trail Rated emblem, scenic license plate, analog speedometer/tachometer dials, and Uconnect nav screen.
import * as THREE from 'three/webgpu';

const W = 1024, H = 1024;
const RECT_PX = {
  rubicon: [16, 16, 620, 128],
  jeepBadge: [660, 16, 340, 128],
  plate: [16, 176, 480, 240],
  trailRated: [528, 176, 224, 224],
  speedo: [16, 448, 256, 256],
  tach: [288, 448, 256, 256],
  navScreen: [560, 448, 448, 288],
};

const uvRect = ([x, y, w, h]) => [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H];

function drawGauge(g, cx, cy, R, { maxVal, step, label, redStart, needleAngle, subText }) {
  g.save();
  g.translate(cx, cy);
  // Deep dial face
  const bg = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R);
  bg.addColorStop(0, '#181a1f');
  bg.addColorStop(0.82, '#0e1014');
  bg.addColorStop(1, '#07080a');
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fillStyle = bg; g.fill();
  g.lineWidth = 4; g.strokeStyle = '#555b64'; g.stroke();

  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  const ticks = 40;
  for (let i = 0; i <= ticks; i++) {
    const f = i / ticks;
    const a = a0 + (a1 - a0) * f;
    const major = i % 4 === 0;
    const isRed = f >= redStart;
    g.strokeStyle = isRed ? '#e83428' : major ? '#f3efe6' : '#7e8490';
    g.lineWidth = major ? 3.5 : 1.6;
    const r0 = R * (major ? 0.72 : 0.80), r1 = R * 0.89;
    g.beginPath();
    g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    g.stroke();
  }
  // Numbers
  g.fillStyle = '#f2ede2';
  g.font = 'bold 18px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const count = Math.round(maxVal / step);
  for (let i = 0; i <= count; i++) {
    const f = i / count;
    const a = a0 + (a1 - a0) * f;
    g.fillStyle = f >= redStart ? '#ef4436' : '#eee9dc';
    g.fillText(String(i * step), Math.cos(a) * R * 0.56, Math.sin(a) * R * 0.56);
  }
  g.fillStyle = '#9aa1ad';
  g.font = '600 13px system-ui, sans-serif';
  g.fillText(label, 0, R * 0.34);
  if (subText) {
    g.fillStyle = '#e2b866';
    g.font = '600 12px monospace';
    g.fillText(subText, 0, R * 0.54);
  }
  // Needle
  g.save();
  g.rotate(needleAngle);
  g.beginPath();
  g.moveTo(-14, -4); g.lineTo(R * 0.78, 0); g.lineTo(-14, 4); g.closePath();
  g.fillStyle = '#f03e2c'; g.fill();
  g.restore();
  // Hub cap
  g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fillStyle = '#2a2d33'; g.fill();
  g.lineWidth = 2; g.strokeStyle = '#9ea4ad'; g.stroke();
  g.restore();
}

export function createJeepTextures() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.clearRect(0, 0, W, H);

  // 1. RUBICON hood side stencil (heritage satin bronze/brass outline matching Golden Line aesthetic)
  {
    const [x, y, w, h] = RECT_PX.rubicon;
    g.save();
    g.font = '900 88px "Arial Black", Impact, system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const cx = x + w / 2, cy = y + h / 2 + 4;
    g.lineJoin = 'round';
    g.lineWidth = 10; g.strokeStyle = '#d4aa5a'; g.strokeText('RUBICON', cx, cy);
    g.fillStyle = '#181d18'; g.fillText('RUBICON', cx, cy);
    g.restore();
  }

  // 2. Warm brushed-brass Jeep emblem
  {
    const [x, y, w, h] = RECT_PX.jeepBadge;
    g.save();
    g.font = '900 84px "Helvetica Neue", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const cx = x + w / 2, cy = y + h / 2;
    const grad = g.createLinearGradient(0, y + 20, 0, y + h - 20);
    grad.addColorStop(0, '#f5e1b2');
    grad.addColorStop(0.5, '#c79b52');
    grad.addColorStop(1, '#f0d8a0');
    g.lineWidth = 5; g.strokeStyle = '#1b1d1a'; g.strokeText('Jeep', cx, cy);
    g.fillStyle = grad; g.fillText('Jeep', cx, cy);
    g.restore();
  }

  // 3. Scenic Golden-Line license plate (live-editable registration text, default "GL · 1927")
  function drawPlate(plateText = 'GL · 1927') {
    const [x, y, w, h] = RECT_PX.plate;
    const clean = String(plateText || 'GL · 1927').toUpperCase().slice(0, 10);
    g.save();
    g.clearRect(x, y, w, h);
    g.fillStyle = '#efe8d5';
    g.beginPath(); g.roundRect(x + 6, y + 6, w - 12, h - 12, 18); g.fill();
    // Golden-hour top header band
    const hdr = g.createLinearGradient(x, y, x, y + 66);
    hdr.addColorStop(0, '#2a4534'); hdr.addColorStop(1, '#1d3225');
    g.fillStyle = hdr;
    g.beginPath(); g.roundRect(x + 12, y + 12, w - 24, 52, [12, 12, 0, 0]); g.fill();
    g.fillStyle = '#efd28d';
    g.font = '700 26px Georgia, serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('THE GOLDEN LINE', x + w / 2, y + 39);
    // Embossed plate registration (auto-fit font size for longer custom names)
    g.fillStyle = '#18241e';
    const fontSize = clean.length > 8 ? 76 : clean.length > 6 ? 86 : 94;
    g.font = `900 ${fontSize}px "Arial Narrow", Impact, system-ui, sans-serif`;
    g.fillText(clean, x + w / 2, y + 148);
    // Border & corner bolts
    g.lineWidth = 6; g.strokeStyle = '#25392c';
    g.beginPath(); g.roundRect(x + 12, y + 12, w - 24, h - 24, 14); g.stroke();
    for (const [bx, by] of [[x + 38, y + 36], [x + w - 38, y + 36], [x + 38, y + h - 32], [x + w - 38, y + h - 32]]) {
      g.beginPath(); g.arc(bx, by, 7, 0, Math.PI * 2); g.fillStyle = '#8b929a'; g.fill();
    }
    g.restore();
  }
  drawPlate('GL · 1927');

  // 4. Trail Rated 4x4 circular metallic badge
  {
    const [x, y, w, h] = RECT_PX.trailRated;
    const cx = x + w / 2, cy = y + h / 2, R = w * 0.44;
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#1a1d22'; g.fill();
    g.lineWidth = 10; g.strokeStyle = '#cfd6de'; g.stroke();
    g.beginPath(); g.arc(cx, cy, R * 0.72, 0, Math.PI * 2); g.fillStyle = '#c4221b'; g.fill();
    g.fillStyle = '#f5f2ea';
    g.font = '900 28px system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('TRAIL', cx, cy - 16);
    g.fillText('RATED', cx, cy + 16);
    g.font = '700 18px system-ui, sans-serif';
    g.fillText('4×4', cx, cy + 48);
    g.restore();
  }

  // 5 & 6. Analog Speedometer & Tachometer
  {
    const [x, y, w, h] = RECT_PX.speedo;
    drawGauge(g, x + w / 2, y + h / 2, w * 0.46, {
      maxVal: 160, step: 20, label: 'KM/H', redStart: 0.85, needleAngle: Math.PI * 1.32, subText: '4H · 1927 km',
    });
  }
  {
    const [x, y, w, h] = RECT_PX.tach;
    drawGauge(g, x + w / 2, y + h / 2, w * 0.46, {
      maxVal: 7, step: 1, label: 'RPM ×1000', redStart: 0.78, needleAngle: Math.PI * 1.18, subText: '18:37 · 21°C',
    });
  }

  // 7. Uconnect Navigation Map Screen
  {
    const [x, y, w, h] = RECT_PX.navScreen;
    g.save();
    g.fillStyle = '#171d22';
    g.fillRect(x, y, w, h);
    // Warm topographic terrain map background
    const mapG = g.createLinearGradient(x, y, x + w, y + h);
    mapG.addColorStop(0, '#2a342a'); mapG.addColorStop(0.5, '#3b3c2d'); mapG.addColorStop(1, '#26323a');
    g.fillStyle = mapG;
    g.fillRect(x + 10, y + 36, w - 20, h - 72);
    // Contour lines
    g.strokeStyle = 'rgba(218, 195, 140, 0.18)'; g.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.ellipse(x + 110 + i * 28, y + 150, 50 + i * 26, 32 + i * 16, 0.3, 0, Math.PI * 2);
      g.stroke();
    }
    // River on map
    g.strokeStyle = '#4d7ea0'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(x + 40, y + 240); g.bezierCurveTo(x + 160, y + 180, x + 280, y + 200, x + 420, y + 70); g.stroke();
    // Golden highway route line
    g.strokeStyle = '#f2c15a'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(x + w * 0.5, y + h - 42); g.quadraticCurveTo(x + w * 0.44, y + h * 0.52, x + w * 0.56, y + 44); g.stroke();
    // Vehicle chevron cursor
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(x + w * 0.49, y + h * 0.62); g.lineTo(x + w * 0.46, y + h * 0.72); g.lineTo(x + w * 0.52, y + h * 0.72); g.closePath(); g.fill();
    // Top bar & bottom dock
    g.fillStyle = '#111418';
    g.fillRect(x, y, w, 36);
    g.fillRect(x, y + h - 36, w, 36);
    g.fillStyle = '#f0d79a';
    g.font = '600 18px system-ui, sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('GOLDEN LINE HWY · NE', x + 16, y + 19);
    g.textAlign = 'right';
    g.fillStyle = '#cfd6de';
    g.fillText('65 km/h', x + w - 16, y + 19);
    g.textAlign = 'center'; g.fillStyle = '#9aa3ad'; g.font = '600 15px system-ui, sans-serif';
    g.fillText('NAV    MEDIA    OFF-ROAD    CLIMATE', x + w / 2, y + h - 18);
    g.restore();
  }

  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;

  // 8. Seamless 512x512 procedural PBR micro-relief height -> normal map (pebbled fiberglass hardtop,
  // crinkle powder-coated bumpers, rubber grain, metallic clearcoat micro-flake, and weathered canvas/teak).
  function createGrainNormalMap() {
    const N = 256;
    const h = new Float32Array(N * N);
    // Deterministic periodic value noise so edges tile with zero seam
    const hash = (ix, iy, seed) => {
      let n = ((ix & 255) * 374761393 + (iy & 255) * 668265263 + seed * 1442695041) | 0;
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const samplePeriodic = (x, y, freq, seed) => {
      const fx = x * freq, fy = y * freq;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      const tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const x0 = ((ix % freq) + freq) % freq, x1 = (x0 + 1) % freq;
      const y0 = ((iy % freq) + freq) % freq, y1 = (y0 + 1) % freq;
      const a = hash(x0, y0, seed), b = hash(x1, y0, seed);
      const c = hash(x0, y1, seed), d = hash(x1, y1, seed);
      return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    };
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N;
        const n1 = samplePeriodic(u, v, 16, 11) * 0.42;
        const n2 = samplePeriodic(u, v, 32, 29) * 0.34;
        const n3 = samplePeriodic(u, v, 64, 53) * 0.24;
        h[y * N + x] = n1 + n2 + n3;
      }
    }
    const nc = document.createElement('canvas');
    nc.width = N; nc.height = N;
    const ng = nc.getContext('2d');
    const img = ng.createImageData(N, N);
    const strength = 2.6;
    for (let y = 0; y < N; y++) {
      const ym = (y - 1 + N) % N, yp = (y + 1) % N;
      for (let x = 0; x < N; x++) {
        const xm = (x - 1 + N) % N, xp = (x + 1) % N;
        const dx = (h[y * N + xp] - h[y * N + xm]) * strength;
        const dy = (h[yp * N + x] - h[ym * N + x]) * strength;
        const inv = 1 / Math.hypot(dx, dy, 1);
        const o = (y * N + x) * 4;
        img.data[o]     = Math.round((-dx * inv * 0.5 + 0.5) * 255);
        img.data[o + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
        img.data[o + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        img.data[o + 3] = Math.round(h[y * N + x] * 255);
      }
    }
    ng.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(nc);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }

  const grainNormal = createGrainNormalMap();
  const rects = Object.fromEntries(Object.entries(RECT_PX).map(([k, r]) => [k, uvRect(r)]));
  function setPlateText(text) {
    drawPlate(text);
    texture.needsUpdate = true;
  }
  return {
    decals: { texture, rects, nameRowV: 0 },
    grainNormal,
    setPlateText,
  };
}
