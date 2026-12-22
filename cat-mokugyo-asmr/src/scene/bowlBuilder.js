import * as THREE from 'three';

const bowlTexCache = new Map();
let sharedBowlHaloTex = null;

function getSharedBowlHaloTexture() {
  if (sharedBowlHaloTex) return sharedBowlHaloTex;
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 256;
  haloCanvas.height = 256;
  const hctx = haloCanvas.getContext('2d');
  const hGrad = hctx.createRadialGradient(128, 128, 70, 128, 128, 124);
  hGrad.addColorStop(0.0, 'rgba(246, 224, 168, 0.0)');
  hGrad.addColorStop(0.42, 'rgba(246, 224, 168, 0.08)');
  hGrad.addColorStop(0.62, 'rgba(248, 230, 180, 0.65)');
  hGrad.addColorStop(0.76, 'rgba(240, 212, 148, 0.24)');
  hGrad.addColorStop(1.0, 'rgba(236, 200, 130, 0.0)');
  hctx.fillStyle = hGrad;
  hctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(haloCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { shared: true };
  sharedBowlHaloTex = tex;
  return tex;
}

function getBowlTextures(skinId = 'brass_temple') {
  if (bowlTexCache.has(skinId)) return bowlTexCache.get(skinId);

  const W = 1024;
  const H = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = W;
  colCanvas.height = H;
  const ctx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, W, H);

  let s = 91 + (skinId || 'b').charCodeAt(0) * 31;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  if (skinId === 'brass_temple') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#f5d27b');
    grad.addColorStop(0.28, '#d99e3f');
    grad.addColorStop(0.68, '#ab6e24');
    grad.addColorStop(1.0, '#6e4214');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Fine lathe-turned concentric brass sheen lines
    for (let y = 0; y < H; y += 4) {
      ctx.strokeStyle = y % 8 === 0 ? 'rgba(255, 240, 190, 0.16)' : 'rgba(72, 38, 8, 0.12)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Subtle hand-hammered dimples
    for (let i = 0; i < 240; i++) {
      const x = rand() * W;
      const y = 70 + rand() * (H - 120);
      const r = 8 + rand() * 14;
      const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, r);
      g.addColorStop(0, 'rgba(255, 232, 165, 0.16)');
      g.addColorStop(1, 'rgba(80, 42, 10, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = 'rgba(105, 105, 105, 0.35)';
      bctx.beginPath();
      bctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
      bctx.fill();
    }

    // Engraved double temple bands + lotus petals around belly
    ctx.strokeStyle = 'rgba(68, 34, 6, 0.65)';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 122, W, 16);
    ctx.strokeStyle = '#ffebb0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 130);
    ctx.lineTo(W, 130);
    ctx.stroke();

    const petals = 16;
    for (let i = 0; i < petals; i++) {
      const cx = (i + 0.5) * (W / petals);
      ctx.strokeStyle = 'rgba(74, 38, 8, 0.52)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 26, 265);
      ctx.quadraticCurveTo(cx, 180, cx + 26, 265);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 232, 160, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 20, 262);
      ctx.quadraticCurveTo(cx, 194, cx + 20, 262);
      ctx.stroke();

      bctx.strokeStyle = '#d4d4d4';
      bctx.lineWidth = 3.5;
      bctx.beginPath();
      bctx.moveTo(cx - 24, 264);
      bctx.quadraticCurveTo(cx, 184, cx + 24, 264);
      bctx.stroke();
    }
  } else if (skinId === 'celadon_zen') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#d8f1e6');
    grad.addColorStop(0.35, '#9ed4bf');
    grad.addColorStop(0.78, '#6da895');
    grad.addColorStop(1.0, '#4d7c6d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Delicate Kyoto celadon ice-crackle glaze network
    ctx.strokeStyle = 'rgba(42, 84, 72, 0.22)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 65; i++) {
      let x = rand() * W;
      let y = rand() * H;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let seg = 0; seg < 4; seg++) {
        x += (rand() - 0.5) * 90;
        y += (rand() - 0.5) * 80;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Hand-painted indigo zen circle band
    ctx.fillStyle = 'rgba(45, 75, 102, 0.65)';
    ctx.fillRect(0, 114, W, 14);
    ctx.fillStyle = 'rgba(244, 224, 164, 0.72)';
    ctx.fillRect(0, 128, W, 5);

    // Subtle carved lotus fluting
    for (let i = 0; i < 24; i++) {
      const x = (i / 24) * W;
      bctx.strokeStyle = '#b4b4b4';
      bctx.lineWidth = 6;
      bctx.beginPath();
      bctx.moveTo(x, 160);
      bctx.lineTo(x, 380);
      bctx.stroke();
    }
  } else if (skinId === 'blue_porcelain') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#ffffff');
    grad.addColorStop(0.45, '#f6f8fc');
    grad.addColorStop(0.85, '#e2e9f4');
    grad.addColorStop(1.0, '#cbd6e8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Cobalt Qinghua collar fretwork
    ctx.fillStyle = '#255299';
    ctx.fillRect(0, 102, W, 8);
    ctx.fillRect(0, 134, W, 5);
    for (let x = 0; x < W; x += 32) {
      ctx.strokeStyle = '#255299';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 4, 113, 22, 16);
    }

    // Flowing blue porcelain clouds & lotus blossoms
    const motifs = 10;
    for (let i = 0; i < motifs; i++) {
      const cx = (i + 0.5) * (W / motifs);
      const cy = 225 + (i % 2) * 18;
      ctx.strokeStyle = '#2a5cad';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(42, 92, 173, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();

      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ctx.fillStyle = '#255299';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (skinId === 'sakura_crystal') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#fff4f8');
    grad.addColorStop(0.35, '#ffd4e3');
    grad.addColorStop(0.75, '#f2a4c0');
    grad.addColorStop(1.0, '#d67fa1');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Frosted quartz micro-shimmer
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,212,232,0.22)';
      ctx.fillRect(rand() * W, rand() * H, 4 + rand() * 8, 2);
    }

    // Soft floating sakura blossoms
    for (let i = 0; i < 14; i++) {
      const cx = (i + 0.5) * (W / 14);
      const cy = 180 + (i % 3) * 44;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.fillStyle = 'rgba(255, 250, 253, 0.85)';
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13, 9, 6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f6c86e';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (skinId === 'lotus_gold') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#fff0ad');
    grad.addColorStop(0.32, '#f1c147');
    grad.addColorStop(0.72, '#c88c1e');
    grad.addColorStop(1.0, '#85530c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Lapis & turquoise pharaoh collar
    ctx.fillStyle = '#1e4a7a';
    ctx.fillRect(0, 108, W, 30);
    ctx.fillStyle = '#40b8b0';
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x + 20, 112);
      ctx.lineTo(x + 34, 134);
      ctx.lineTo(x + 6, 134);
      ctx.closePath();
      ctx.fill();
    }
    // Sunburst golden rays
    for (let i = 0; i < 20; i++) {
      const cx = (i + 0.5) * (W / 20);
      ctx.strokeStyle = 'rgba(110, 62, 10, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, 155);
      ctx.lineTo(cx, 330);
      ctx.stroke();

      bctx.strokeStyle = '#d0d0d0';
      bctx.lineWidth = 4;
      bctx.beginPath();
      bctx.moveTo(cx, 155);
      bctx.lineTo(cx, 330);
      bctx.stroke();
    }
  } else if (skinId === 'talavera_clay') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#f49257');
    grad.addColorStop(0.45, '#d66633');
    grad.addColorStop(0.85, '#a8441e');
    grad.addColorStop(1.0, '#782d12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Cream & cobalt Talavera fiesta band
    ctx.fillStyle = '#fff5e0';
    ctx.fillRect(0, 115, W, 110);
    ctx.fillStyle = '#1f4f94';
    ctx.fillRect(0, 115, W, 10);
    ctx.fillRect(0, 215, W, 10);

    for (let i = 0; i < 12; i++) {
      const cx = (i + 0.5) * (W / 12);
      ctx.fillStyle = i % 2 === 0 ? '#f4b528' : '#e0533c';
      ctx.beginPath();
      ctx.arc(cx, 170, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1f4f94';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#fff8e8';
      ctx.beginPath();
      ctx.arc(cx, 170, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (skinId === 'tibetan_bass') {
    // Hand-hammered antique Himalayan bronze singing bowl (Jambati):
    // LatheGeometry UVs: y=0..210 is inner bowl, y=210..265 is rim crown, y=265..512 is OUTER belly & base!
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#ebc472');   // inner floor (warm burnished gold)
    grad.addColorStop(0.24, '#ba873e');  // inner wall (rich hammered bronze)
    grad.addColorStop(0.46, '#d9ab56');  // rim crown (gleaming antique brass)
    grad.addColorStop(0.56, '#9e6f36');  // outer upper shoulder (warm aged bronze)
    grad.addColorStop(0.76, '#7c5226');  // outer mid/lower belly (luminous smoked bronze — never black!)
    grad.addColorStop(1.0, '#5d3b1b');   // outer base (deep warm umber bronze)
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle concentric lathe-burnished sheen rings across both inner & outer walls
    for (let y = 0; y < H; y += 5) {
      ctx.strokeStyle = y % 10 === 0 ? 'rgba(255, 228, 162, 0.12)' : 'rgba(54, 28, 8, 0.10)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Hand-forged hammer dimples across both inner wall & outer belly (catching warm gold highlights!)
    for (let i = 0; i < 460; i++) {
      const x = rand() * W;
      const y = 32 + rand() * (H - 64);
      const r = 7 + rand() * 14;
      const isOuter = y > 256;
      const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, r);
      g.addColorStop(
        0,
        i % 3 === 0
          ? isOuter
            ? 'rgba(242, 198, 114, 0.34)'
            : 'rgba(246, 206, 126, 0.24)'
          : 'rgba(168, 118, 58, 0.24)'
      );
      g.addColorStop(1, 'rgba(56, 30, 10, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = i % 2 === 0 ? 'rgba(84, 84, 84, 0.48)' : 'rgba(158, 158, 158, 0.42)';
      bctx.beginPath();
      bctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
      bctx.fill();
    }

    // Inner-wall engraved gilded Tibetan cloud-dot collar (y = 104..148)
    ctx.fillStyle = 'rgba(238, 196, 108, 0.78)';
    ctx.fillRect(0, 104, W, 5);
    ctx.fillRect(0, 146, W, 5);
    ctx.strokeStyle = 'rgba(245, 210, 128, 0.70)';
    ctx.lineWidth = 2.8;
    const motifs = 18;
    for (let i = 0; i < motifs; i++) {
      const cx = (i + 0.5) * (W / motifs);
      ctx.beginPath();
      ctx.arc(cx, 127, 12, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, 127, 4.5, 0, Math.PI * 2);
      ctx.stroke();

      bctx.strokeStyle = '#dcdcdc';
      bctx.lineWidth = 3.2;
      bctx.beginPath();
      bctx.arc(cx, 127, 12, 0, Math.PI * 2);
      bctx.stroke();
    }

    // Outer-shoulder antique gilded double-ring & cloud-pearl band (y = 276..316)
    ctx.fillStyle = 'rgba(238, 194, 104, 0.84)';
    ctx.fillRect(0, 276, W, 6);
    ctx.fillRect(0, 314, W, 5);
    ctx.strokeStyle = 'rgba(244, 206, 122, 0.76)';
    ctx.lineWidth = 3.0;
    for (let i = 0; i < motifs; i++) {
      const cx = (i + 0.5) * (W / motifs);
      ctx.beginPath();
      ctx.arc(cx, 297, 11, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, 297, 4.5, 0, Math.PI * 2);
      ctx.stroke();

      bctx.strokeStyle = '#e0e0e0';
      bctx.lineWidth = 3.4;
      bctx.beginPath();
      bctx.arc(cx, 297, 11, 0, Math.PI * 2);
      bctx.stroke();
    }

    // Outer-belly burnished-gold Tibetan lotus-petal arches (y = 328..428 — clearly visible on the lower bowl!)
    const petals = 14;
    for (let i = 0; i < petals; i++) {
      const cx = (i + 0.5) * (W / petals);
      // Warm carved shadow outline
      ctx.strokeStyle = 'rgba(58, 32, 12, 0.55)';
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(cx - 32, 424);
      ctx.quadraticCurveTo(cx, 330, cx + 32, 424);
      ctx.stroke();

      // Burnished gold petal rim
      ctx.strokeStyle = 'rgba(236, 190, 102, 0.74)';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx - 28, 420);
      ctx.quadraticCurveTo(cx, 338, cx + 28, 420);
      ctx.stroke();

      // Subtle center lotus jewel
      ctx.fillStyle = 'rgba(242, 200, 112, 0.62)';
      ctx.beginPath();
      ctx.arc(cx, 392, 5.5, 0, Math.PI * 2);
      ctx.fill();

      bctx.strokeStyle = '#d4d4d4';
      bctx.lineWidth = 3.8;
      bctx.beginPath();
      bctx.moveTo(cx - 28, 420);
      bctx.quadraticCurveTo(cx, 338, cx + 28, 420);
      bctx.stroke();
    }
  } else {
    // velvet_chime (Versailles gilded crystal)
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#fff9eb');
    grad.addColorStop(0.32, '#f4ddaa');
    grad.addColorStop(0.70, '#d8b26b');
    grad.addColorStop(1.0, '#9a7436');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Crimson & gold baroque garland band
    ctx.fillStyle = '#8f1f30';
    ctx.fillRect(0, 112, W, 24);
    for (let i = 0; i < 24; i++) {
      const cx = (i + 0.5) * (W / 24);
      ctx.fillStyle = '#fff5d4';
      ctx.beginPath();
      ctx.arc(cx, 124, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fluted vertical crystal ribs
    for (let i = 0; i < 28; i++) {
      const x = (i / 28) * W;
      ctx.strokeStyle = 'rgba(255, 252, 238, 0.35)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, 148);
      ctx.lineTo(x, 380);
      ctx.stroke();

      bctx.strokeStyle = '#dcdcdc';
      bctx.lineWidth = 7;
      bctx.beginPath();
      bctx.moveTo(x, 148);
      bctx.lineTo(x, 380);
      bctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 4;
  map.userData = { shared: true };

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.userData = { shared: true };

  const bundle = { map, bumpMap };
  bowlTexCache.set(skinId, bundle);
  return bundle;
}

/**
 * Builds a tactile, collectible 3D Alms Bowl / Singing Bowl (钵 / 颂钵) on an embroidered silk ring cushion.
 * Features real inner concavity, burnished lip rim, bespoke skin textures, and an expanding harmonic halo on strike.
 */
export function createAlmsBowlRig(bowlConfig, { scale = 1.0 } = {}) {
  const skinId = bowlConfig?.id || 'brass_temple';
  const col = bowlConfig?.colors || {
    main: 0xd99e3f,
    rim: 0xffe49e,
    inner: 0xc28630,
    cushion: 0xb93732,
    trim: 0xf4cc62,
    accent: 0xffdc7a,
  };

  const root = new THREE.Group();
  const isBassBowl = skinId === 'tibetan_bass';
  const sizeMul = isBassBowl ? 1.14 : 1.0;
  root.scale.setScalar(scale * sizeMul);

  // 1) Embroidered Temple Ring Cushion (钵垫)
  const cushionGroup = new THREE.Group();
  const cushionMat = new THREE.MeshStandardMaterial({
    color: col.cushion,
    roughness: 0.86,
    metalness: 0.03,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: col.trim,
    roughness: 0.36,
    metalness: 0.42,
  });

  const cushionRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.088, 16, 36), cushionMat);
  cushionRing.rotation.x = Math.PI / 2;
  cushionRing.scale.set(1, 1, 0.72);
  cushionRing.position.y = 0.068;
  cushionRing.castShadow = true;
  cushionRing.receiveShadow = true;
  cushionGroup.add(cushionRing);

  const cushionCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 28), cushionMat);
  cushionCenter.position.y = 0.035;
  cushionCenter.receiveShadow = true;
  cushionGroup.add(cushionCenter);

  const cushionPiping = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.017, 10, 36), trimMat);
  cushionPiping.rotation.x = Math.PI / 2;
  cushionPiping.position.y = 0.072;
  cushionGroup.add(cushionPiping);

  // Decorative golden knots around cushion (8 temple beads for Himalayan Bass Bowl, 4 knots for standard bowls)
  const knotCount = isBassBowl ? 8 : 4;
  for (let i = 0; i < knotCount; i++) {
    const a = (i / knotCount) * Math.PI * 2 + Math.PI / 4;
    const knot = new THREE.Mesh(new THREE.SphereGeometry(isBassBowl ? 0.026 : 0.032, 10, 8), trimMat);
    knot.position.set(Math.cos(a) * 0.368, 0.055, Math.sin(a) * 0.368);
    cushionGroup.add(knot);
  }
  root.add(cushionGroup);

  // 2) Sculpted Hollow Alms Bowl Body (double-walled LatheGeometry with true interior cavity!)
  const bowlPivot = new THREE.Group();
  bowlPivot.position.y = 0.078;
  root.add(bowlPivot);

  // Profile goes from outer base -> rounded belly -> upper lip -> down inner wall -> inner floor!
  // Himalayan Bass Bowl uses a wider, deeper hand-hammered Jambati sanctuary profile with a thicker rolled bronze lip
  const profile = isBassBowl
    ? [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.22, 0.0),
        new THREE.Vector2(0.32, 0.05),
        new THREE.Vector2(0.405, 0.155),
        new THREE.Vector2(0.435, 0.285),
        new THREE.Vector2(0.422, 0.405),
        new THREE.Vector2(0.405, 0.462), // thick outer lip
        new THREE.Vector2(0.376, 0.472), // broad rounded rim crown
        new THREE.Vector2(0.350, 0.448), // inner lip
        new THREE.Vector2(0.362, 0.325),
        new THREE.Vector2(0.328, 0.195),
        new THREE.Vector2(0.235, 0.092),
        new THREE.Vector2(0.0, 0.072), // inner floor
      ]
    : [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.19, 0.0),
        new THREE.Vector2(0.27, 0.045),
        new THREE.Vector2(0.355, 0.145),
        new THREE.Vector2(0.395, 0.275),
        new THREE.Vector2(0.388, 0.395),
        new THREE.Vector2(0.372, 0.445), // outer lip
        new THREE.Vector2(0.348, 0.452), // rounded rim crown
        new THREE.Vector2(0.326, 0.432), // inner lip
        new THREE.Vector2(0.335, 0.32),
        new THREE.Vector2(0.305, 0.19),
        new THREE.Vector2(0.215, 0.088),
        new THREE.Vector2(0.0, 0.068), // inner floor
      ];

  const { map, bumpMap } = getBowlTextures(skinId);
  const isMetal =
    skinId === 'brass_temple' ||
    skinId === 'lotus_gold' ||
    skinId === 'velvet_chime' ||
    skinId === 'tibetan_bass';
  const isCrystal = skinId === 'sakura_crystal';

  const bowlMat = isCrystal
    ? new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: 0.008,
        roughness: 0.24,
        metalness: 0.05,
        transmission: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map,
        bumpMap,
        bumpScale: isBassBowl ? 0.015 : isMetal ? 0.01 : 0.006,
        roughness: isBassBowl ? 0.38 : isMetal ? 0.26 : 0.22,
        metalness: isBassBowl ? 0.56 : isMetal ? 0.72 : 0.08,
      });

  const bowlMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 44), bowlMat);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  bowlPivot.add(bowlMesh);

  // Gleaming burnished top rim torus for extra specular pop!
  const rimY = isBassBowl ? 0.468 : 0.445;
  const rimRadius = isBassBowl ? 0.382 : 0.355;
  const rimTube = isBassBowl ? 0.022 : 0.016;
  const rimMat = new THREE.MeshStandardMaterial({
    color: col.rim,
    roughness: isMetal ? 0.18 : 0.24,
    metalness: isMetal ? 0.85 : 0.35,
    emissive: new THREE.Color(col.accent),
    emissiveIntensity: 0.05,
  });
  const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(rimRadius, rimTube, 12, 44), rimMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = rimY;
  bowlPivot.add(rimMesh);

  // Subtle decorative inner lotus medallion on the bowl floor
  const floorMedallion = new THREE.Mesh(
    new THREE.RingGeometry(0.04, isBassBowl ? 0.125 : 0.095, 24),
    new THREE.MeshStandardMaterial({
      color: col.rim,
      roughness: 0.3,
      metalness: isMetal ? 0.8 : 0.3,
      side: THREE.DoubleSide,
    })
  );
  floorMedallion.rotation.x = -Math.PI / 2;
  floorMedallion.position.y = isBassBowl ? 0.076 : 0.072;
  bowlPivot.add(floorMedallion);

  // 3) Subtle Translucent Harmonic Sound Halo (shared cached texture — zero per-bowl GPU leak!)
  const haloTex = getSharedBowlHaloTexture();

  const haloMat = new THREE.MeshBasicMaterial({
    color: col.accent,
    map: haloTex,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const haloRing = new THREE.Mesh(new THREE.PlaneGeometry(isBassBowl ? 1.18 : 1.04, isBassBowl ? 1.18 : 1.04), haloMat);
  haloRing.rotation.x = -Math.PI / 2;
  haloRing.position.y = rimY + 0.01;
  haloRing.raycast = () => {};
  bowlPivot.add(haloRing);

  return {
    root,
    bowlPivot,
    rimMat,
    haloRing,
    haloMat,
    rimY: isBassBowl ? 0.472 : 0.452,
    accentColor: col.accent,
  };
}
