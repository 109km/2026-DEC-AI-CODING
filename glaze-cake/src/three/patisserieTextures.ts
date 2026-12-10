import * as THREE from 'three';
import type { FoodMaterial, LayerFinish } from '../data/cakeData';

export interface PBRFoodTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const pbrCache = new Map<string, PBRFoodTextureSet>();
const specialTexCache = new Map<string, THREE.CanvasTexture>();

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) || 1337;
}

function hexToRgb(hex: string): [number, number, number] {
  const c = new THREE.Color(hex);
  return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

/**
 * Converts a grayscale heightmap canvas into a crisp tangent-space NormalMap
 * using a Sobel filter so studio key/rim lights catch every crumb cavity,
 * spatula groove, toasted wafer edge, and poured-ganache ripple.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const normCanvas = document.createElement('canvas');
  normCanvas.width = w;
  normCanvas.height = h;
  const nCtx = normCanvas.getContext('2d')!;
  const dst = nCtx.createImageData(w, h);
  const out = dst.data;

  const sample = (x: number, y: number) => {
    const wx = (x + w) % w;
    const wy = (y + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      out[idx] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  nCtx.putImageData(dst, 0, 0);
  const tex = new THREE.CanvasTexture(normCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export function getPatisserieTextures(
  material: FoodMaterial,
  finish: LayerFinish,
  isInterior = false
): PBRFoodTextureSet {
  const effectiveFinish = isInterior ? 'naked' : finish;
  const key = `${material.id}:${effectiveFinish}:${isInterior ? 'in' : 'out'}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const isSponge = material.category === 'sponge' && (effectiveFinish === 'naked' || isInterior);
  const isCrunch = material.category === 'crunch' || effectiveFinish === 'pressed';
  const isRibbed = effectiveFinish === 'ribbed' && !isInterior;
  const isCompote = material.category === 'compote';
  const isGanache = material.category === 'ganache' || effectiveFinish === 'glossy';
  const isMarbled = material.id === 'cotton-berry-cream';

  // High-resolution 1024px maps for rich cellular sponge & crunchy biscuit detail; 512px for silky creams/glazes
  const size = isSponge || isCrunch ? 768 : 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const rand = seededRand(hashStr(key));
  const baseRgb = hexToRgb(material.color);
  const darkRgb = hexToRgb(material.secondaryColor);
  const lightRgb: [number, number, number] = [
    Math.min(255, baseRgb[0] + 34),
    Math.min(255, baseRgb[1] + 28),
    Math.min(255, baseRgb[2] + 22),
  ];

  // Base fill
  ctx.fillStyle = material.color;
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#8C8C8C';
  hCtx.fillRect(0, 0, size, size);

  const baseRoughVal = Math.round(THREE.MathUtils.clamp(material.roughness, 0.06, 0.96) * 255);
  rCtx.fillStyle = `rgb(${baseRoughVal},${baseRoughVal},${baseRoughVal})`;
  rCtx.fillRect(0, 0, size, size);

  let normalStrength = 2.0;

  if (isMarbled) {
    // Organic silky buttercream marbling with delicate pastel ribbons
    for (let i = 0; i < 26; i++) {
      const y = (i / 26) * size;
      const grad = ctx.createLinearGradient(0, y, size, y + 58);
      grad.addColorStop(0, i % 2 === 0 ? '#A8CBEF' : '#F4BCD3');
      grad.addColorStop(0.45, i % 2 === 0 ? '#FBF0F4' : '#CEE2F8');
      grad.addColorStop(1, i % 2 === 0 ? '#A8CBEF' : '#F4BCD3');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 20) {
        const wave = Math.sin((x / size) * Math.PI * 2 + i * 0.62) * 20;
        ctx.lineTo(x, y + wave);
      }
      ctx.lineTo(size, y + 44);
      ctx.lineTo(0, y + 44);
      ctx.closePath();
      ctx.fill();
    }
  }

  if (isSponge) {
    normalStrength = 4.8;
    const scaleFactor = size / 512;

    // 1. Soft organic baked crumb cloud variation
    for (let i = 0; i < 280; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = (16 + rand() * 48) * scaleFactor;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      const tone = rand() > 0.48 ? darkRgb : lightRgb;
      g.addColorStop(0, `rgba(${tone[0]},${tone[1]},${tone[2]},0.18)`);
      g.addColorStop(1, `rgba(${tone[0]},${tone[1]},${tone[2]},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }

    // 2. Micro flour-grain cellular crumb weave
    for (let i = 0; i < 8200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = (0.7 + rand() * 1.9) * scaleFactor;
      const t = rand();
      ctx.fillStyle =
        t < 0.46
          ? mixRgb(baseRgb, darkRgb, 0.58)
          : mixRgb(baseRgb, lightRgb, 0.62);
      ctx.globalAlpha = 0.34;
      ctx.fillRect(x, y, r * 1.35, r);

      const hv = t < 0.46 ? 88 : 196;
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.globalAlpha = 0.38;
      hCtx.fillRect(x, y, r * 1.35, r * 1.2);
    }

    // 3. Open bakery air cavities with dark shadowed interior & warm bright crumb rim
    for (let i = 0; i < 1950; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = (1.1 + Math.pow(rand(), 2.05) * 5.8) * scaleFactor;
      const ry = rx * (0.58 + rand() * 0.62);
      const ang = rand() * Math.PI;

      // Bright soft upper rim catching key light
      ctx.save();
      ctx.translate(x, y - 0.9 * scaleFactor);
      ctx.rotate(ang);
      ctx.fillStyle = mixRgb(baseRgb, lightRgb, 0.8);
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.18, ry * 1.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Deep cellular pocket
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = mixRgb(darkRgb, [14, 7, 5], 0.62);
      ctx.globalAlpha = 0.56 + rand() * 0.34;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Height depression
      hCtx.save();
      hCtx.translate(x, y);
      hCtx.rotate(ang);
      const depth = Math.round(14 + rand() * 34);
      hCtx.fillStyle = `rgb(${depth},${depth},${depth})`;
      hCtx.globalAlpha = 0.9;
      hCtx.beginPath();
      hCtx.ellipse(0, 0, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.restore();

      // Roughness: deep pores are ultra-matte, moist crumb bridges slightly softer
      rCtx.fillStyle = 'rgb(248,248,248)';
      rCtx.globalAlpha = 0.55;
      rCtx.beginPath();
      rCtx.arc(x, y, rx, 0, Math.PI * 2);
      rCtx.fill();
    }

    // 4. Flavor-authentic real bakery inclusions
    if (material.id === 'madagascar-vanilla' || material.id === 'caramel-banana') {
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = material.id === 'caramel-banana' ? '#512B0E' : '#28180E';
        ctx.globalAlpha = 0.62;
        ctx.beginPath();
        ctx.arc(rand() * size, rand() * size, (0.7 + rand() * 1.3) * scaleFactor, 0, Math.PI * 2);
        ctx.fill();
      }
      if (material.id === 'caramel-banana') {
        // Dark moist caramelized banana streaks
        for (let i = 0; i < 95; i++) {
          ctx.fillStyle = 'rgba(92, 48, 14, 0.35)';
          ctx.beginPath();
          ctx.ellipse(
            rand() * size,
            rand() * size,
            (4 + rand() * 10) * scaleFactor,
            (1.2 + rand() * 2.5) * scaleFactor,
            rand() * Math.PI,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    } else if (material.id === 'bronte-pistachio') {
      for (let i = 0; i < 540; i++) {
        ctx.fillStyle = rand() > 0.3 ? '#52782C' : '#C9AC6F';
        ctx.globalAlpha = 0.6;
        ctx.fillRect(
          rand() * size,
          rand() * size,
          (2.2 + rand() * 3.4) * scaleFactor,
          (1.8 + rand() * 2.6) * scaleFactor
        );
      }
    }

    ctx.globalAlpha = 1;
    hCtx.globalAlpha = 1;
    rCtx.globalAlpha = 1;
  } else if (isCrunch) {
    normalStrength = 5.8;
    const scaleFactor = size / 512;

    // Pressed butter-toasted biscuit, roasted praline & cookie rubble clusters
    for (let i = 0; i < 5800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = (2.4 + rand() * 8.5) * scaleFactor;
      const h = (2.0 + rand() * 6.5) * scaleFactor;
      const ang = rand() * Math.PI;
      const tone = rand();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle =
        tone < 0.3
          ? mixRgb(darkRgb, [18, 10, 8], 0.5)
          : tone < 0.72
          ? material.color
          : mixRgb(lightRgb, [242, 218, 178], 0.52);
      ctx.globalAlpha = 0.86;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 2.2 * scaleFactor);
      ctx.fill();
      ctx.restore();

      const hv = tone < 0.32 ? 32 : tone < 0.7 ? 150 : 244;
      hCtx.save();
      hCtx.translate(x, y);
      hCtx.rotate(ang);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.globalAlpha = 0.88;
      hCtx.fillRect(-w / 2, -h / 2, w, h);
      hCtx.restore();

      // Butter-bound glistening sugar crystals mixed with matte biscuit chunks
      const rv = tone > 0.84 ? 108 : 236;
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.globalAlpha = 0.6;
      rCtx.fillRect(x, y, w, h);
    }
    ctx.globalAlpha = 1;
    hCtx.globalAlpha = 1;
    rCtx.globalAlpha = 1;
  } else if (isRibbed) {
    normalStrength = 3.6;
    const grooveCount = 10;
    const step = size / grooveCount;
    for (let i = 0; i < grooveCount; i++) {
      const y = i * step;
      const g = ctx.createLinearGradient(0, y, 0, y + step);
      g.addColorStop(0, 'rgba(255,255,255,0.13)');
      g.addColorStop(0.45, 'rgba(255,255,255,0)');
      g.addColorStop(0.84, 'rgba(0,0,0,0.13)');
      g.addColorStop(1, 'rgba(255,255,255,0.09)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, size, step);

      const hg = hCtx.createLinearGradient(0, y, 0, y + step);
      hg.addColorStop(0, '#F2F2F2');
      hg.addColorStop(0.45, '#B6B6B6');
      hg.addColorStop(0.82, '#242424');
      hg.addColorStop(1, '#EBEBEB');
      hCtx.fillStyle = hg;
      hCtx.fillRect(0, y, size, step);
    }
    // Delicate patisserie comb striations + buttery sheen variation
    for (let i = 0; i < 620; i++) {
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5 ? '#FFFFFF' : material.secondaryColor;
      ctx.globalAlpha = 0.045;
      ctx.fillRect(0, y, size, 1 + rand() * 1.8);

      const rv = 68 + Math.round(rand() * 48);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.globalAlpha = 0.35;
      rCtx.fillRect(0, y, size, 1.5 + rand() * 3.5);
    }
    ctx.globalAlpha = 1;
    rCtx.globalAlpha = 1;
  } else if (isCompote) {
    normalStrength = 2.9;
    // Translucent ruby/amber fruit preserve with macerated fruit pulp chunks & tiny seeds
    for (let i = 0; i < 160; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 8 + rand() * 32;
      const g = ctx.createRadialGradient(x, y, 1, x, y, rad);
      g.addColorStop(0, `rgba(${darkRgb[0]},${darkRgb[1]},${darkRgb[2]},0.65)`);
      g.addColorStop(1, `rgba(${darkRgb[0]},${darkRgb[1]},${darkRgb[2]},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

      const hg = hCtx.createRadialGradient(x, y, 1, x, y, rad * 0.72);
      hg.addColorStop(0, 'rgba(235,235,235,0.5)');
      hg.addColorStop(1, 'rgba(128,128,128,0)');
      hCtx.fillStyle = hg;
      hCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Suspended glistening berry seeds / citrus zest flecks
    for (let i = 0; i < 240; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = material.id === 'yuzu-lemon-curd' ? '#E4B118' : '#F2D2A8';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.ellipse(x, y, 1.5, 0.85, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Soft glistening pectin jam roughness
    rCtx.fillStyle = 'rgb(58,58,58)';
    rCtx.fillRect(0, 0, size, size);
  } else if (isGanache) {
    // True tempered mirror chocolate / caramel / ube ganache:
    // ZERO wood-grain stripes! Ultra-smooth liquid poured surface tension with subtle organic depth.
    normalStrength = 0.28;
    for (let i = 0; i < 64; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 28 + rand() * 88;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      const tone = rand() > 0.5 ? darkRgb : lightRgb;
      g.addColorStop(0, `rgba(${tone[0]},${tone[1]},${tone[2]},0.06)`);
      g.addColorStop(1, `rgba(${tone[0]},${tone[1]},${tone[2]},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

      const hg = hCtx.createRadialGradient(x, y, 4, x, y, rad);
      const hv = rand() > 0.5 ? 142 : 114;
      hg.addColorStop(0, `rgba(${hv},${hv},${hv},0.22)`);
      hg.addColorStop(1, 'rgba(128,128,128,0)');
      hCtx.fillStyle = hg;
      hCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Soft rich satin-gloss ganache roughness (realistic velvety chocolate/ube/toffee, never car-paint chrome)
    rCtx.fillStyle = 'rgb(64,64,64)';
    rCtx.fillRect(0, 0, size, size);
  } else {
    // Smooth patisserie Swiss meringue buttercream: soft cloudy satin sheen, no wood-grain stripes!
    normalStrength = 1.15;
    for (let i = 0; i < 110; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 22 + rand() * 64;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      const tone = rand() > 0.5 ? lightRgb : darkRgb;
      g.addColorStop(0, `rgba(${tone[0]},${tone[1]},${tone[2]},0.07)`);
      g.addColorStop(1, `rgba(${tone[0]},${tone[1]},${tone[2]},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

      const hg = hCtx.createRadialGradient(x, y, 2, x, y, rad * 0.8);
      const hv = rand() > 0.5 ? 148 : 110;
      hg.addColorStop(0, `rgba(${hv},${hv},${hv},0.28)`);
      hg.addColorStop(1, 'rgba(128,128,128,0)');
      hCtx.fillStyle = hg;
      hCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Delicate whipped air pinholes in real buttercream
    for (let i = 0; i < 140; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.7 + rand() * 1.4;
      ctx.fillStyle = mixRgb(baseRgb, darkRgb, 0.38);
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      hCtx.fillStyle = '#3A3A3A';
      hCtx.globalAlpha = 0.45;
      hCtx.beginPath();
      hCtx.arc(x, y, r, 0, Math.PI * 2);
      hCtx.fill();
    }
    ctx.globalAlpha = 1;
    hCtx.globalAlpha = 1;
    rCtx.fillStyle = 'rgb(156,156,156)';
    rCtx.fillRect(0, 0, size, size);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, normalStrength);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 8;

  const result = { map, normalMap, roughnessMap };
  pbrCache.set(key, result);
  return result;
}

/**
 * Generates a realistic caramelized brûléed banana coin top texture
 * (creamy radial banana seed core + glassy blistered amber-mahogany torched sugar crust).
 */
export function getBananaBruleeTexture(): THREE.CanvasTexture {
  const cached = specialTexCache.get('banana-brulee');
  if (cached) return cached;

  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(90210);

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, cx);
  grad.addColorStop(0, '#EED078');
  grad.addColorStop(0.42, '#C8781C');
  grad.addColorStop(0.75, '#8A3908');
  grad.addColorStop(0.91, '#3D1503');
  grad.addColorStop(1, '#EAD694');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Banana 3-lobe seed star faintly visible through amber sugar
  ctx.strokeStyle = 'rgba(72, 34, 8, 0.34)';
  ctx.lineWidth = 8;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96);
    ctx.stroke();
  }

  // Caramelized torched sugar blisters & golden micro-bubbles
  for (let i = 0; i < 280; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * (cx - 28);
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist;
    const r = 2.0 + rand() * 8.5;
    ctx.fillStyle = rand() > 0.35 ? 'rgba(54,18,3,0.44)' : 'rgba(255,228,154,0.52)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  specialTexCache.set('banana-brulee', tex);
  return tex;
}

/**
 * Generates an authentic fibrous starchy purple yam (ube) cut-face texture
 * with pale rind halo, deep royal violet pulp, and organic radial starch marbling.
 */
export function getUbeFleshTexture(): THREE.CanvasTexture {
  const cached = specialTexCache.get('ube-flesh');
  if (cached) return cached;

  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(7741);

  const cx = size / 2;
  const cy = size / 2;
  const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, cx);
  g.addColorStop(0, '#A57CE6');
  g.addColorStop(0.55, '#7645BF');
  g.addColorStop(0.84, '#56299A');
  g.addColorStop(0.93, '#E8DFD6');
  g.addColorStop(1, '#5A4446');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Starchy lavender mottling & fine moisture pores
  for (let i = 0; i < 640; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * (cx - 32);
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist;
    const rx = 2 + rand() * 10;
    const ry = 1.5 + rand() * 5;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(220,200,255,0.22)' : 'rgba(54,18,108,0.26)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  specialTexCache.set('ube-flesh', tex);
  return tex;
}

/**
 * Generates a high-relief embossed dark Valrhona cocoa biscuit wafer texture + normal map + roughness map
 * modeled directly after real macro studio photography (warm dark-roast raised relief vs deep matte valleys!).
 */
export function getCocoaCookieMaps(): {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const cachedMap = specialTexCache.get('cocoa-cookie-map-v2');
  const cachedNorm = specialTexCache.get('cocoa-cookie-norm-v2');
  const cachedRough = specialTexCache.get('cocoa-cookie-rough-v2');
  if (cachedMap && cachedNorm && cachedRough) {
    return { map: cachedMap, normalMap: cachedNorm, roughnessMap: cachedRough };
  }

  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const hc = document.createElement('canvas');
  hc.width = size;
  hc.height = size;
  const hCtx = hc.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = size;
  rc.height = size;
  const rCtx = rc.getContext('2d')!;
  const rand = seededRand(3329);

  // Deep roasted Dutch-process cocoa biscuit base
  ctx.fillStyle = '#231918';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#585858';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(225,225,225)';
  rCtx.fillRect(0, 0, size, size);

  // Authentic porous baked biscuit crumb speckles (warm cocoa highlights + deep pores)
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.7 + rand() * 2.1;
    const t = rand();
    ctx.fillStyle = t > 0.65 ? '#3C2D2B' : t > 0.25 ? '#1B1312' : '#0F0A0A';
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x, y, r, r);

    const hv = t > 0.6 ? 156 : 52;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.globalAlpha = 0.45;
    hCtx.fillRect(x, y, r, r);
  }
  ctx.globalAlpha = 1;
  hCtx.globalAlpha = 1;

  // High-relief embossed patisserie cookie molding (matching real studio cookie geometry!)
  const cx = size / 2;
  const cy = size / 2;

  const drawRelief = (targetCtx: CanvasRenderingContext2D, color: string, lineScale: number) => {
    targetCtx.strokeStyle = color;
    targetCtx.fillStyle = color;

    // Outer scalloped ridge ring
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * size * 0.42;
      const y1 = cy + Math.sin(a) * size * 0.42;
      const x2 = cx + Math.cos(a) * size * 0.485;
      const y2 = cy + Math.sin(a) * size * 0.485;
      targetCtx.lineWidth = 6 * lineScale;
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      targetCtx.moveTo(x1, y1);
      targetCtx.lineTo(x2, y2);
      targetCtx.stroke();
    }

    // Concentric raised inner border
    targetCtx.lineWidth = 10 * lineScale;
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, size * 0.39, 0, Math.PI * 2);
    targetCtx.stroke();

    // Decorative 12-petal embossed cocoa clover motifs around the face
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const mx = cx + Math.cos(a) * size * 0.295;
      const my = cy + Math.sin(a) * size * 0.295;
      for (let p = 0; p < 4; p++) {
        const pa = a + (p * Math.PI) / 2 + Math.PI / 4;
        const px = mx + Math.cos(pa) * 11;
        const py = my + Math.sin(pa) * 11;
        targetCtx.beginPath();
        targetCtx.arc(px, py, 6.2 * lineScale, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.beginPath();
      targetCtx.arc(mx, my, 4.2 * lineScale, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Central patisserie medallion oval
    targetCtx.lineWidth = 9 * lineScale;
    targetCtx.beginPath();
    targetCtx.ellipse(cx, cy, size * 0.16, size * 0.12, 0, 0, Math.PI * 2);
    targetCtx.stroke();

    targetCtx.lineWidth = 6 * lineScale;
    targetCtx.beginPath();
    targetCtx.moveTo(cx - size * 0.08, cy);
    targetCtx.lineTo(cx + size * 0.08, cy);
    targetCtx.stroke();
  };

  // Paint recessed shadow halo first, then raised warm-dusty cocoa crest!
  drawRelief(ctx, '#120C0B', 1.32);
  drawRelief(ctx, '#40312F', 0.92);

  // Deep embossed heightmap relief
  drawRelief(hCtx, '#242424', 1.3);
  drawRelief(hCtx, '#F0F0F0', 0.92);

  // Subtle baked sheen on raised embossing vs dusty matte valleys
  drawRelief(rCtx, 'rgb(185,185,185)', 0.9);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const normalMap = heightCanvasToNormalTexture(hc, 6.2);
  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.anisotropy = 8;

  specialTexCache.set('cocoa-cookie-map-v2', map);
  specialTexCache.set('cocoa-cookie-norm-v2', normalMap);
  specialTexCache.set('cocoa-cookie-rough-v2', roughnessMap);
  return { map, normalMap, roughnessMap };
}

/**
 * Generates a realistic halved fresh strawberry interior texture (vibrant crimson rim,
 * pale blush-white heart core, and delicate radial vascular streaks).
 */
export function getStrawberryCutTexture(): THREE.CanvasTexture {
  const cached = specialTexCache.get('strawberry-cut');
  if (cached) return cached;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size * 0.52;

  const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.48);
  g.addColorStop(0, '#FFF1EE');
  g.addColorStop(0.28, '#F6B5B8');
  g.addColorStop(0.58, '#DF394B');
  g.addColorStop(0.86, '#B81628');
  g.addColorStop(1, '#8F0C1B');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Subtle pale radial fiber lines
  ctx.strokeStyle = 'rgba(255,235,232,0.34)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  specialTexCache.set('strawberry-cut', tex);
  return tex;
}

/**
 * Generates a real vanilla-bean-flecked cream filling texture for cookies & whipped swirls.
 */
export function getVanillaBeanCreamTexture(): THREE.CanvasTexture {
  const cached = specialTexCache.get('vanilla-bean-cream');
  if (cached) return cached;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(8123);

  ctx.fillStyle = '#F7F1E4';
  ctx.fillRect(0, 0, size, size);

  // Soft buttery cream texture
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 24;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,253,248,0.35)' : 'rgba(225,212,188,0.22)');
    g.addColorStop(1, 'rgba(247,241,228,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Authentic Madagascar vanilla pod flecks
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = '#2B1B12';
    ctx.globalAlpha = 0.58;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 0.7 + rand() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  specialTexCache.set('vanilla-bean-cream', tex);
  return tex;
}

/**
 * Generates realistic Carrara marble veining texture for the marble pedestal.
 */
export function getMarbleTexture(): THREE.CanvasTexture {
  const cached = specialTexCache.get('carrara-marble');
  if (cached) return cached;

  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(4411);

  ctx.fillStyle = '#F5F2EC';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 48; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 40 + rand() * 130;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(182,178,172,0.16)');
    g.addColorStop(1, 'rgba(182,178,172,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let v = 0; v < 18; v++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      y += 16;
      x += (rand() - 0.42) * 26;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 4 === 0 ? 'rgba(170,148,118,0.22)' : 'rgba(130,132,140,0.18)';
    ctx.lineWidth = 0.7 + rand() * 2.0;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  specialTexCache.set('carrara-marble', tex);
  return tex;
}

/**
 * Generates a soft radial contact shadow disc texture for grounding the cake on the platter
 * and the pedestal on the studio cyclorama.
 */
export function getSoftShadowTexture(): THREE.CanvasTexture {
  const cached = specialTexCache.get('soft-radial-shadow');
  if (cached) return cached;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, half * 0.08, half, half, half);
  g.addColorStop(0, 'rgba(14, 9, 6, 0.56)');
  g.addColorStop(0.5, 'rgba(14, 9, 6, 0.3)');
  g.addColorStop(0.78, 'rgba(14, 9, 6, 0.09)');
  g.addColorStop(1, 'rgba(14, 9, 6, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  specialTexCache.set('soft-radial-shadow', tex);
  return tex;
}

/**
 * Builds a feathered photographic softbox scrim texture (bright smooth studio silk core
 * rolling off seamlessly into dark edges — the signature of Apple product photography!).
 */
function createSoftboxScrimTexture(
  coreHex: string,
  edgeHex: string,
  horizontalGradient = false
): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  if (horizontalGradient) {
    // Classic Apple feathered gradient strip light (bright razor edge fading smoothly across!)
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.12, coreHex);
    g.addColorStop(0.42, edgeHex);
    g.addColorStop(0.92, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 18, w, h - 36);
  } else {
    // Soft feathered overhead / window silk scrim
    const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.06, w / 2, h / 2, w * 0.48);
    g.addColorStop(0, coreHex);
    g.addColorStop(0.55, edgeHex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Apple Product-Photography Studio Cyclorama HDR Environment:
 * - Feathered overhead butterfly silk scrim (smooth top-edge highlight rolloff)
 * - Tall left key feathered gradient strip scrim (produces liquid specular ribbons on glaze, cherries & glass!)
 * - Crisp cool-white right rim blade for edge separation on dark chocolate & cocoa
 * - Deep black velvet negative-fill flags adjacent to key scrims for rich chiaroscuro contrast
 * - Warm studio sweep bounce floor underneath
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#121013');

  const overheadTex = createSoftboxScrimTexture('#FFFBF4', '#C4B8A8', false);
  const keyStripTex = createSoftboxScrimTexture('#FFFFFF', '#B8AA98', true);
  const rimStripTex = createSoftboxScrimTexture('#F0F5FF', '#7B8CA8', true);

  // 1. Soft overhead diffused silk diffuser (natural bakery daylight, zero harsh white mirror blowout!)
  const topSilk = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({
      map: overheadTex,
      color: new THREE.Color(1.35, 1.31, 1.25),
      transparent: true,
    })
  );
  topSilk.position.set(0, 8.6, 1.4);
  topSilk.rotation.x = Math.PI / 2;
  envScene.add(topSilk);

  // 2. Soft feathered left window scrim
  const leftScrim = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 13.0),
    new THREE.MeshBasicMaterial({
      map: keyStripTex,
      color: new THREE.Color(1.65, 1.58, 1.48),
      transparent: true,
    })
  );
  leftScrim.position.set(-7.8, 2.4, 4.6);
  leftScrim.lookAt(0, 0.5, 0);
  envScene.add(leftScrim);

  // 3. Gentle front-left bounce card
  const frontFill = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 8.5),
    new THREE.MeshBasicMaterial({
      map: overheadTex,
      color: new THREE.Color(0.82, 0.8, 0.78),
      transparent: true,
    })
  );
  frontFill.position.set(-3.2, 1.5, 8.2);
  frontFill.lookAt(0, 0.4, 0);
  envScene.add(frontFill);

  // 4. Subtle right studio rim strip
  const rightRim = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 12.0),
    new THREE.MeshBasicMaterial({
      map: rimStripTex,
      color: new THREE.Color(1.35, 1.38, 1.52),
      transparent: true,
    })
  );
  rightRim.position.set(7.4, 3.0, -3.4);
  rightRim.lookAt(0, 0.5, 0);
  envScene.add(rightRim);

  // 5. Soft rear-top hairline kicker
  const kicker = new THREE.Mesh(
    new THREE.PlaneGeometry(9.0, 3.2),
    new THREE.MeshBasicMaterial({
      map: overheadTex,
      color: new THREE.Color(1.15, 1.1, 1.02),
      transparent: true,
    })
  );
  kicker.position.set(0, 5.6, -7.2);
  kicker.lookAt(0, 0.8, 0);
  envScene.add(kicker);

  // 6. Soft negative-fill card for gentle tonal roll-off
  const negMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.055, 0.06) });
  const negRight = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 10), negMat);
  negRight.position.set(6.0, 0.8, 5.2);
  negRight.lookAt(0, 0.4, 0);
  envScene.add(negRight);

  // 7. Warm linen bounce floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.5, 0.44) })
  );
  floor.position.set(0, -5.2, 0);
  floor.rotation.x = -Math.PI / 2;
  envScene.add(floor);

  // Higher PMREM blur (0.09) diffuses speculars like real soft bakery daylight instead of sharp mirrors!
  const envRT = pmrem.fromScene(envScene, 0.09);
  overheadTex.dispose();
  keyStripTex.dispose();
  rimStripTex.dispose();
  pmrem.dispose();
  return envRT.texture;
}
