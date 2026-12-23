// Procedural high-craft textures for Maldives Lagoon Beach:
// - True 3-tone Maldives lagoon bathymetry (glassy aqua shallows -> glowing turquoise -> reef foam -> deep sapphire)
// - Sculpted sunlit coral sand, weathered teak boardwalk planks, layered palm thatch,
//   striped resort umbrella, rattan mat, tropical sky dome & "MALDIVES" driftwood resort signpost.
import * as THREE from 'three';
import { makeCachedCanvasTexture } from './worldHelpers.js';

export function getMaldivesSkyTexture() {
  return makeCachedCanvasTexture('mv_beach_sky_v3', 128, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#0f6ec9');
    g.addColorStop(0.20, '#1f94e3');
    g.addColorStop(0.38, '#4ec4f2');
    g.addColorStop(0.475, '#9be8f8');
    g.addColorStop(0.505, '#c8f5fc'); // Crisp sunlit tropical sea horizon
    g.addColorStop(0.54, '#187cc2');
    g.addColorStop(0.68, '#094b8c');
    g.addColorStop(1.0, '#052a5c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Soft distant trade-wind cirrus wisps near upper horizon
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * (0.37 + i * 0.017), w * 0.62, 3 + i * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/**
 * Iconic Maldives Real Crystal-Turquoise Lagoon Bathymetry Map:
 * - Immediate shallows around sandbar: luminous translucent crystal aqua with sunlit sand shoals
 * - Mid lagoon (under overwater villas): vivid jewel-tone Maldives turquoise with organic reef mottling
 * - Outer coral-reef drop-off: delicate organic white foam reef line
 * - Deep Indian Ocean horizon: rich sunlit tropical azure-cobalt (never dull grey!)
 */
export function getMaldivesLagoonColorTexture() {
  return makeCachedCanvasTexture('mv_lagoon_bathymetry_v3', 1024, 1024, (ctx, S) => {
    const cx = S / 2;
    const cy = S / 2;

    // 1. Vibrant, true-to-life sunlit Maldives depth gradient mapped to the 64-unit ocean disk
    const g = ctx.createRadialGradient(cx, cy, S * 0.03, cx, cy, S * 0.50);
    g.addColorStop(0.0, '#9cfcf2');   // Crystal glassy shallows right over white coral sand
    g.addColorStop(0.11, '#4df0e6');  // Bright translucent shallow aqua-mint
    g.addColorStop(0.22, '#12d2df');  // Electric luminous Maldives lagoon turquoise
    g.addColorStop(0.34, '#08b2d0');  // Rich mid-lagoon jewel turquoise
    g.addColorStop(0.43, '#068dc4');  // Approaching coral reef wall
    g.addColorStop(0.47, '#066db8');  // Reef drop-off into open Indian Ocean
    g.addColorStop(0.66, '#085ab0');  // Vibrant sunlit deep tropical azure-cobalt
    g.addColorStop(0.88, '#1b78c8');  // Horizon sunlit marine blue
    g.addColorStop(1.0, '#58b8e6');   // Seamless luminous tropical sea-horizon blend
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);

    // 2. Natural underwater sand-shoal light patches & coral-reef depth mottling
    let seed = 887;
    const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

    for (let i = 0; i < 64; i++) {
      const a = rand() * Math.PI * 2;
      const dist = S * (0.09 + rand() * 0.30);
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist;
      const rx = 20 + rand() * 58;
      const ry = 12 + rand() * 34;
      const isDeepCoral = rand() > 0.52;
      const pg = ctx.createRadialGradient(px, py, 2, px, py, rx);
      if (isDeepCoral) {
        pg.addColorStop(0.0, 'rgba(4, 118, 152, 0.34)');
        pg.addColorStop(1.0, 'rgba(4, 118, 152, 0.0)');
      } else {
        pg.addColorStop(0.0, 'rgba(138, 255, 246, 0.38)');
        pg.addColorStop(1.0, 'rgba(138, 255, 246, 0.0)');
      }
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rand() * Math.PI);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Organic sunlit wave-crest highlights & shallow water ripples
    for (let i = 0; i < 520; i++) {
      const a = rand() * Math.PI * 2;
      const d = S * (0.08 + rand() * 0.38);
      const sx = cx + Math.cos(a) * d;
      const sy = cy + Math.sin(a) * d;
      const len = 10 + rand() * 28;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(210, 255, 255, 0.20)' : 'rgba(6, 130, 168, 0.16)';
      ctx.fillRect(sx - len * 0.5, sy, len, 1.8);
    }

    // 4. Delicate outer coral-reef white-foam drop-off arc separating lagoon & deep blue ocean
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 254, 255, 0.46)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const wobble = 1 + Math.sin(a * 5) * 0.026 + Math.cos(a * 9 + 1.2) * 0.015;
      const r = S * 0.238 * wobble;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  });
}

/** Delicate animated translucent turquoise-white sunlit water sparkle & shallow caustic overlay */
export function getLagoonSparkleTexture() {
  return makeCachedCanvasTexture(
    'mv_lagoon_sparkle_v1',
    512,
    512,
    (ctx, S) => {
      ctx.clearRect(0, 0, S, S);
      let s = 317;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);

      // Soft undulating sunlit caustic web lines
      ctx.strokeStyle = 'rgba(180, 255, 252, 0.32)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 28; i++) {
        const cx = rand() * S;
        const cy = rand() * S;
        const rx = 18 + rand() * 44;
        const ry = 8 + rand() * 18;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rand() * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crisp horizontal wave-glint sun sparkles
      for (let i = 0; i < 160; i++) {
        const x = rand() * S;
        const y = rand() * S;
        const w = 8 + rand() * 24;
        ctx.fillStyle = 'rgba(245, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.ellipse(x, y, w * 0.5, 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { repeat: [8, 8] }
  );
}

export function getCoralSandTexture() {
  return makeCachedCanvasTexture(
    'mv_coral_sand_v2',
    512,
    512,
    (ctx, S) => {
      // Luminous sugar-white Maldivian coral sand
      ctx.fillStyle = '#fcf6e8';
      ctx.fillRect(0, 0, S, S);
      // Soft wind-sculpted fine sand ripples
      for (let y = 0; y < S; y += 16) {
        ctx.strokeStyle = 'rgba(222, 200, 166, 0.30)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let x = 0; x <= S; x += 16) {
          const wy = y + Math.sin((x / S) * Math.PI * 4) * 3.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
      let s = 109;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < 3200; i++) {
        ctx.fillStyle = rand() > 0.42 ? 'rgba(255, 254, 250, 0.62)' : 'rgba(210, 186, 152, 0.26)';
        ctx.fillRect(rand() * S, rand() * S, 2, 2);
      }
    },
    { repeat: [5, 5] }
  );
}

export function getBeachMatTexture() {
  return makeCachedCanvasTexture('mv_beach_rattan_mat_v2', 512, 512, (ctx, S) => {
    const cx = S / 2;
    const cy = S / 2;
    ctx.fillStyle = '#edd8b4';
    ctx.fillRect(0, 0, S, S);
    for (let r = 14; r < S * 0.49; r += 8) {
      ctx.strokeStyle = r % 16 === 6 ? 'rgba(182, 142, 92, 0.36)' : 'rgba(255, 249, 236, 0.48)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Crisp Maldivian lagoon-blue & coral resort border bands
    ctx.strokeStyle = '#18b8c8';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f28268';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.40, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, S * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

export function getThatchRoofTexture() {
  return makeCachedCanvasTexture(
    'mv_thatch_roof_v2',
    512,
    512,
    (ctx, S) => {
      const g = ctx.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0.0, '#cfa05c');
      g.addColorStop(0.55, '#b68342');
      g.addColorStop(1.0, '#8d5f2c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);

      // Horizontal overlapping palm-thatch tiers
      for (let y = 32; y < S; y += 44) {
        ctx.fillStyle = 'rgba(72, 44, 18, 0.28)';
        ctx.fillRect(0, y, S, 7);
      }

      // Hundreds of crisp woven straw/palm-frond thatch strands
      let s = 57;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < 1600; i++) {
        const x = rand() * S;
        const y = rand() * S;
        ctx.strokeStyle = rand() > 0.48 ? 'rgba(244, 212, 148, 0.56)' : 'rgba(116, 76, 34, 0.54)';
        ctx.lineWidth = 1.4 + rand() * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rand() - 0.5) * 4, y + 18 + rand() * 24);
        ctx.stroke();
      }
    },
    { repeat: [4, 2] }
  );
}

export function getTeakPlankTexture() {
  return makeCachedCanvasTexture(
    'mv_teak_planks_v2',
    256,
    256,
    (ctx, S) => {
      ctx.fillStyle = '#c89e6c';
      ctx.fillRect(0, 0, S, S);
      for (let y = 0; y < S; y += 32) {
        const shade = (y % 64 === 0) ? 'rgba(155, 112, 66, 0.16)' : 'rgba(245, 224, 192, 0.14)';
        ctx.fillStyle = shade;
        ctx.fillRect(0, y, S, 30);
        ctx.fillStyle = 'rgba(84, 54, 28, 0.45)';
        ctx.fillRect(0, y + 30, S, 2);
      }
    },
    { repeat: [2, 2] }
  );
}

export function getSunGlowTexture() {
  return makeCachedCanvasTexture('mv_sun_glow_v2', 256, 256, (ctx, S) => {
    const g = ctx.createRadialGradient(S / 2, S / 2, 6, S / 2, S / 2, S / 2);
    g.addColorStop(0.0, 'rgba(255, 254, 240, 1.0)');
    g.addColorStop(0.20, 'rgba(255, 245, 200, 0.72)');
    g.addColorStop(0.55, 'rgba(255, 230, 165, 0.20)');
    g.addColorStop(1.0, 'rgba(255, 224, 155, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  });
}

/** Weathered driftwood beach signpost board texture (e.g. "MALDIVES", "WATER VILLAS", "LAGOON") */
export function getResortSignBoardTexture(text, bgHex = '#e6c89a', textHex = '#1b5d72') {
  return makeCachedCanvasTexture(`mv_sign_${text}`, 256, 64, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle sun-bleached wood grain lines
    ctx.strokeStyle = 'rgba(120, 86, 48, 0.22)';
    ctx.lineWidth = 2;
    for (let y = 8; y < h; y += 11) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + ((y % 22 === 8) ? 2 : -2));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = textHex;
    ctx.font = 'bold 30px "Fredoka", "Rounded Mplus 1c", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
  });
}
