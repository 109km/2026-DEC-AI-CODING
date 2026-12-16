import * as THREE from 'three';
import { makeMat, makeEmissiveMat, makeCachedCanvasTexture } from './worldHelpers.js';

// ==================== HIGH-CRAFT PROCEDURAL PBR TEXTURES ====================

export function getWaterRippleBumpTexture() {
  return makeCachedCanvasTexture(
    'water_ripple_bump',
    512,
    512,
    (ctx, S) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, S, S);
      // Multi-frequency gentle wave height ridges for realistic shimmering water bump!
      for (let y = 0; y < S; y += 8) {
        for (let x = 0; x < S; x += 16) {
          const wave =
            Math.sin((x / S) * Math.PI * 6 + Math.sin((y / S) * Math.PI * 4) * 1.6) * 0.5 +
            Math.cos((y / S) * Math.PI * 10 + (x / S) * Math.PI * 4) * 0.5;
          const v = Math.floor(128 + wave * 54);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 16, 8);
        }
      }
      // Fine specular wave crests
      let s = 19;
      const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(235,235,235,0.22)' : 'rgba(50,50,50,0.20)';
        ctx.fillRect(rand() * S, rand() * S, 18 + rand() * 34, 3);
      }
    },
    { repeat: [12, 12] }
  );
}

export function createAnimatedWaterMaterial(colorHex, { emissiveHex = 0x000000, emissiveIntensity = 0.0, roughness = 0.14 } = {}) {
  const bump = getWaterRippleBumpTexture().clone();
  bump.needsUpdate = true;
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(14, 14);
  const mat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: emissiveHex,
    emissiveIntensity,
    roughness,
    metalness: 0.16,
    clearcoat: 0.96,
    clearcoatRoughness: 0.12,
    bumpMap: bump,
    bumpScale: 0.14,
  });
  return {
    material: mat,
    update(t) {
      bump.offset.x = t * 0.025;
      bump.offset.y = Math.sin(t * 0.18) * 0.06 + t * 0.014;
    },
  };
}

export function getVersaillesBoiserieTexture() {
  return makeCachedCanvasTexture(
    'versailles_boiserie',
    512,
    512,
    (ctx, S) => {
      // Cream marble wall base
      ctx.fillStyle = '#f5ede0';
      ctx.fillRect(0, 0, S, S);
      // Warm marble veining
      ctx.strokeStyle = 'rgba(195, 178, 152, 0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 42);
        ctx.bezierCurveTo(S * 0.3, i * 42 + 24, S * 0.7, i * 42 - 18, S, i * 42 + 12);
        ctx.stroke();
      }
      // Ornate gilded Baroque double-framed wall molding panels!
      const drawGoldPanel = (x, y, w, h) => {
        ctx.strokeStyle = '#d4a63a';
        ctx.lineWidth = 10;
        ctx.strokeRect(x, y, w, h);
        ctx.strokeStyle = '#ffe588';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
        // Corner gold rosettes
        ctx.fillStyle = '#e5b84b';
        for (const [rx, ry] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      drawGoldPanel(28, 34, S - 56, 290);
      drawGoldPanel(28, 354, S - 56, 128);
      // Center Baroque golden sunburst medallion
      ctx.fillStyle = '#e5b84b';
      ctx.beginPath();
      ctx.arc(S / 2, 178, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(S / 2, 178, 12, 0, Math.PI * 2);
      ctx.fill();
    },
    { repeat: [4, 1] }
  );
}

export function getVersaillesCeilingFrescoTexture() {
  return makeCachedCanvasTexture('versailles_fresco', 512, 512, (ctx, S) => {
    const g = ctx.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, S * 0.6);
    g.addColorStop(0.0, '#fff2c2');
    g.addColorStop(0.42, '#c7dced');
    g.addColorStop(0.72, '#8da9c4');
    g.addColorStop(1.0, '#5a4332');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    // Soft Baroque painted ceiling clouds
    ctx.fillStyle = 'rgba(255, 246, 224, 0.55)';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(S / 2 + Math.cos(a) * 145, S / 2 + Math.sin(a) * 145, 42 + (i % 3) * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ornate gilded coffered border
    ctx.strokeStyle = '#e6ba4c';
    ctx.lineWidth = 22;
    ctx.strokeRect(16, 16, S - 32, S - 32);
    ctx.strokeStyle = '#ffe994';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, S - 72, S - 72);
  });
}

export function getTrajineraFolkPanelTexture() {
  return makeCachedCanvasTexture('trajinera_folk_panel', 512, 128, (ctx, W, H) => {
    ctx.fillStyle = '#1e5aa3';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd147';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, H - 14, W, 14);
    ctx.fillStyle = '#e03a4c';
    ctx.fillRect(0, 18, W, 10);
    ctx.fillRect(0, H - 28, W, 10);
    // Painted folk-art marigold & turquoise floral vine along boat hull!
    for (let x = 40; x < W; x += 80) {
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.arc(x, H / 2, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5488';
      ctx.beginPath();
      ctx.arc(x, H / 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38d4c8';
      ctx.beginPath();
      ctx.ellipse(x + 40, H / 2, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getRoute66ShieldTexture() {
  return makeCachedCanvasTexture('route66_shield', 256, 256, (ctx, S) => {
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = '#1b1a22';
    ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, S - 24, S - 24);
    ctx.fillStyle = '#1b1a22';
    ctx.fillRect(18, 72, S - 36, 8);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillText('HISTORIC', S / 2, 46);
    ctx.font = '900 42px system-ui, sans-serif';
    ctx.fillText('US ROUTE', S / 2, 106);
    ctx.font = '900 104px Georgia, serif';
    ctx.fillText('66', S / 2, 184);
  });
}

export function getMilkyWayTexture() {
  return makeCachedCanvasTexture('milky_way_band', 1024, 256, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, 'rgba(85, 115, 200, 0)');
    g.addColorStop(0.28, 'rgba(135, 155, 235, 0.22)');
    g.addColorStop(0.50, 'rgba(235, 215, 255, 0.42)');
    g.addColorStop(0.72, 'rgba(140, 145, 225, 0.20)');
    g.addColorStop(1.0, 'rgba(85, 115, 200, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    let s = 313;
    const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
    for (let i = 0; i < 650; i++) {
      const x = rand() * W;
      const y = H * 0.12 + rand() * H * 0.76;
      const r = 0.7 + rand() * 2.2;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(255, 248, 224, 0.85)' : 'rgba(180, 220, 255, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

// ==================== HIGH-CRAFT SCULPTED NATURE, ARCHITECTURE & STORYTELLING PROP BUILDERS ====================

/**
 * Stylized Japanese / Chinese layered Pine Tree (lush deep-emerald tiered cloud pads).
 */
export function buildDetailedPineTree({ scale = 1.0, dark = false } = {}) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  const barkMat = makeMat(dark ? 0x33221c : 0x5c3c28, { roughness: 0.9 });
  const leafA = makeMat(dark ? 0x1b3c34 : 0x2f6344, { roughness: 0.82 });
  const leafB = makeMat(dark ? 0x244d42 : 0x3f7a52, { roughness: 0.80 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.22, 2.6, 8), barkMat);
  trunk.position.y = 1.3;
  grp.add(trunk);

  [
    [0, 2.95, 0, 1.05, 0.45, leafB],
    [-0.68, 2.35, 0.15, 0.92, 0.42, leafA],
    [0.72, 2.20, -0.12, 0.95, 0.42, leafA],
    [0.0, 1.85, 0.42, 0.85, 0.38, leafB],
  ].forEach(([x, y, z, r, sy, mat]) => {
    const pad = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
    pad.scale.set(1.32, sy, 1.15);
    pad.position.set(x, y, z);
    grp.add(pad);
  });
  return grp;
}

/**
 * Graceful Asian Weeping Willow Tree with cascading emerald willow curtains!
 */
export function buildWeepingWillowTree({ scale = 1.0 } = {}) {
  const grp = new THREE.Group();
  grp.scale.setScalar(scale);
  const barkMat = makeMat(0x5c4330, { roughness: 0.9 });
  const canopyMat = makeMat(0x5f9c62, { roughness: 0.78 });
  const strandMat = makeMat(0x78b86e, { roughness: 0.72 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 2.8, 8), barkMat);
  trunk.position.y = 1.4;
  trunk.rotation.z = 0.12;
  grp.add(trunk);

  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 1), canopyMat);
  crown.scale.set(1.25, 0.68, 1.15);
  crown.position.set(0.2, 3.0, 0);
  grp.add(crown);

  const strands = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rad = 0.85 + (i % 3) * 0.25;
    const h = 1.6 + (i % 3) * 0.45;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.015, h, 5), strandMat);
    st.position.set(0.2 + Math.cos(a) * rad, 2.75 - h / 2, Math.sin(a) * rad);
    st.userData = { phase: i * 0.7 };
    grp.add(st);
    strands.push(st);
  }
  grp.userData.strands = strands;
  return grp;
}

/**
 * Soft angled golden Volumetric Sunbeam Light Shafts streaming across sunlit worlds!
 */
export function buildVolumetricSunbeams({ color = 0xffe49c, opacity = 0.11, count = 4 } = {}) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < count; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.2 + (i % 2) * 1.4, 24), mat);
    beam.position.set(-5.5 + i * 3.8, 3.5, -14 - i * 1.8);
    beam.rotation.z = -0.32 + i * 0.14;
    grp.add(beam);
  }
  return grp;
}

/**
 * Luminous Diagonal Milky Way Galaxy Ribbon arcing across night skies!
 */
export function buildMilkyWayBand({ y = 7.8, z = -26.5, tiltZ = 0.34, opacity = 0.72 } = {}) {
  const mat = new THREE.MeshBasicMaterial({
    map: getMilkyWayTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const band = new THREE.Mesh(new THREE.PlaneGeometry(42, 9.5), mat);
  band.position.set(0, y, z);
  band.rotation.z = tiltZ;
  return band;
}

/**
 * Sculpted Multi-Fold Pleated Royal Velvet Curtain with Golden Tieback & Scalloped Pelmet!
 */
export function buildSculptedVelvetCurtain({ height = 7.2, width = 1.15, velvetMat, goldMat } = {}) {
  const grp = new THREE.Group();
  // Overlapping lush fluted velvet folds (zero gaps between pleats!)
  const folds = 9;
  const rTop = (width / folds) * 0.92;
  const rWaist = rTop * 0.62;
  const rBot = rTop * 1.15;
  for (let f = 0; f < folds; f++) {
    const t = f / (folds - 1) - 0.5; // -0.5 .. +0.5
    const fxTop = t * (width * 0.88);
    const fxWaist = t * (width * 0.56);
    const fxBot = t * (width * 0.96);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rWaist, height * 0.56, 8), velvetMat);
    upper.position.set((fxTop + fxWaist) * 0.5, height * 0.72, Math.sin(f * 1.4) * 0.05);
    upper.rotation.z = -(fxTop - fxWaist) / (height * 0.56);
    grp.add(upper);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(rWaist, rBot, height * 0.44, 8), velvetMat);
    lower.position.set((fxWaist + fxBot) * 0.5, height * 0.22, Math.sin(f * 1.4) * 0.06);
    lower.rotation.z = -(fxWaist - fxBot) / (height * 0.44);
    grp.add(lower);
  }
  // Ornate golden braided tieback cord at gathered waist
  const tie = new THREE.Mesh(new THREE.TorusGeometry(width * 0.34, 0.052, 8, 20), goldMat);
  tie.rotation.x = Math.PI / 2;
  tie.scale.set(1.0, 0.55, 1.0);
  tie.position.set(0, height * 0.44, 0.02);
  grp.add(tie);
  // Scalloped gold-trimmed velvet header pelmet
  const pelmet = new THREE.Mesh(new THREE.BoxGeometry(width * 1.12, 0.42, 0.36), velvetMat);
  pelmet.position.set(0, height - 0.15, 0.06);
  grp.add(pelmet);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(width * 1.16, 0.08, 0.40), goldMat);
  trim.position.set(0, height - 0.36, 0.06);
  grp.add(trim);
  return grp;
}

/**
 * Ornate Multi-Arm Versailles Crystal & Gold Chandelier with curved brass branches & flickering candles!
 */
export function buildDetailedChandelier(goldMat, crystalMat) {
  const cg = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.0, 8), goldMat);
  chain.position.y = 1.5;
  cg.add(chain);

  // Sculpted central crystal & brass baluster core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.15, 10), goldMat);
  core.position.y = 0.22;
  cg.add(core);
  const midOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), crystalMat);
  midOrb.position.y = 0.08;
  cg.add(midOrb);

  // Two tiers of curved brass candle arms + wax candles + faceted crystal drops!
  const waxMat = makeMat(0xfff5e0, { roughness: 0.7 });
  [[0.92, -0.04, 10], [0.54, 0.46, 6]].forEach(([rad, ty, cnt]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 8, 28), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ty;
    cg.add(ring);
    for (let k = 0; k < cnt; k++) {
      const a = (k / cnt) * Math.PI * 2;
      const cx = Math.cos(a) * rad;
      const cz = Math.sin(a) * rad;
      // Brass radial arm
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, rad, 6), goldMat);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = -a;
      arm.position.set(cx * 0.5, ty, cz * 0.5);
      cg.add(arm);
      // Tapered wax candle + bright flame
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.20, 6), waxMat);
      candle.position.set(cx, ty + 0.11, cz);
      cg.add(candle);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), crystalMat);
      flame.scale.set(0.7, 1.5, 0.7);
      flame.position.set(cx, ty + 0.26, cz);
      cg.add(flame);
      // Hanging faceted crystal teardrop beneath each arm!
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), crystalMat);
      prism.scale.set(0.75, 1.4, 0.75);
      prism.position.set(cx * 0.86, ty - 0.14, cz * 0.86);
      cg.add(prism);
    }
  });
  const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
  drop.scale.set(0.85, 1.35, 0.85);
  drop.position.y = -0.45;
  cg.add(drop);
  return cg;
}

/**
 * Cozy Asian Tea Tray & Ceramic Teapot storytelling prop for boats / rafts / shrines!
 */
export function buildCozyTeaTrayProp({ porcelainBlue = false } = {}) {
  const grp = new THREE.Group();
  const trayMat = makeMat(0x4a291a, { roughness: 0.6 });
  const potMat = porcelainBlue
    ? makeMat(0xf5f7fa, { roughness: 0.25, metalness: 0.08 })
    : makeMat(0x8c3a2b, { roughness: 0.45 });
  const trimMat = porcelainBlue ? makeMat(0x285ea8, { roughness: 0.35 }) : makeMat(0xd9a84c, { roughness: 0.35 });

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.62), trayMat);
  tray.position.y = 0.03;
  grp.add(tray);

  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), potMat);
  pot.scale.set(1.05, 0.88, 1.05);
  pot.position.set(-0.14, 0.20, 0);
  grp.add(pot);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 14), trimMat);
  band.rotation.x = Math.PI / 2;
  band.position.set(-0.14, 0.21, 0);
  grp.add(band);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), trimMat);
  lid.position.set(-0.14, 0.35, 0);
  grp.add(lid);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.18, 6), potMat);
  spout.position.set(0.04, 0.24, 0);
  spout.rotation.z = -0.85;
  grp.add(spout);

  // Two tiny tea cups
  for (const [cx, cz] of [[0.22, -0.12], [0.24, 0.14]]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.09, 10), potMat);
    cup.position.set(cx, 0.105, cz);
    grp.add(cup);
    const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 10), makeMat(0x7cb85e));
    tea.position.set(cx, 0.145, cz);
    grp.add(tea);
  }
  return grp;
}

/**
 * Parisian Bistro Table with Croissant, Espresso Cup & Woven Bistro Chair!
 */
export function buildParisianBistroSet({ side = 1 } = {}) {
  const grp = new THREE.Group();
  const ironMat = makeMat(0x232930, { roughness: 0.42, metalness: 0.72 });
  const marbleMat = makeMat(0xfff8ee, { roughness: 0.36 });
  const brassMat = makeMat(0xdcb450, { roughness: 0.3, metalness: 0.76 });
  const wickerMat = makeMat(0xc99c62, { roughness: 0.82 });
  const croissantMat = makeMat(0xd98a38, { roughness: 0.65 });

  // Bistro table with gilded rim
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.22, 0.82, 10), ironMat);
  stand.position.y = 0.41;
  grp.add(stand);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 18), marbleMat);
  top.position.y = 0.84;
  grp.add(top);
  const brassRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 6, 22), brassMat);
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.84;
  grp.add(brassRim);

  // Espresso cup + saucer + tiny golden croissant on plate!
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.02, 12), marbleMat);
  saucer.position.set(0.12, 0.88, 0.08);
  grp.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.09, 10), makeMat(0x9c2839));
  cup.position.set(0.12, 0.93, 0.08);
  grp.add(cup);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.02, 12), marbleMat);
  plate.position.set(-0.14, 0.88, -0.06);
  grp.add(plate);
  const croissant = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.036, 8, 12, Math.PI * 1.15), croissantMat);
  croissant.rotation.x = Math.PI / 2;
  croissant.position.set(-0.14, 0.91, -0.06);
  grp.add(croissant);

  // Charming woven Parisian bistro chair tucked beside table
  const chair = new THREE.Group();
  chair.position.set(side * 0.42, 0, -0.45);
  chair.rotation.y = side * -0.55;
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 14), wickerMat);
  seat.position.y = 0.46;
  chair.add(seat);
  const back = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 14, Math.PI), ironMat);
  back.position.set(0, 0.72, -0.18);
  chair.add(back);
  for (const [lx, lz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 6), ironMat);
    leg.position.set(lx, 0.23, lz);
    chair.add(leg);
  }
  grp.add(chair);
  return grp;
}

/**
 * Detailed Stone-Ringed Roaring Multi-Tongue Campfire with glowing ember bed!
 */
export function buildDetailedCampfire() {
  const grp = new THREE.Group();
  const stoneMat = makeMat(0x6b564e, { roughness: 0.94, flatShading: true });
  const logMat = makeMat(0x4a2918, { roughness: 0.92 });
  const emberMat = makeEmissiveMat(0xff6b1a, 0xff3b08, 1.1, 0.5);
  const flameA = makeEmissiveMat(0xff8c2b, 0xff5212, 1.15, 0.3);
  const flameB = makeEmissiveMat(0xfff0a3, 0xffd24d, 1.25, 0.25);

  // Circle of 10 river stones around the fire pit
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + (i % 2) * 0.04, 0), stoneMat);
    st.scale.set(1.2, 0.72, 1.0);
    st.position.set(Math.cos(a) * 0.66, 0.09, Math.sin(a) * 0.66);
    grp.add(st);
  }
  // Glowing hot coal bed
  const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.10, 12), emberMat);
  coals.position.y = 0.05;
  grp.add(coals);

  // Stacked tipi campfire logs
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.95, 8), logMat);
    log.position.set(Math.cos(a) * 0.22, 0.22, Math.sin(a) * 0.22);
    log.rotation.z = Math.cos(a) * 0.62;
    log.rotation.x = -Math.sin(a) * 0.62;
    grp.add(log);
  }

  // Multi-tongue dancing flames!
  const flames = [];
  [
    [0, 0.56, 0, 0.34, 0.96, flameA],
    [-0.18, 0.44, 0.12, 0.22, 0.68, flameA],
    [0.18, 0.42, -0.10, 0.20, 0.62, flameA],
    [0, 0.42, 0.04, 0.20, 0.64, flameB],
  ].forEach(([fx, fy, fz, r, h, mat], idx) => {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat);
    fl.position.set(fx, fy, fz);
    fl.userData = { baseY: fy, phase: idx * 1.4 };
    grp.add(fl);
    flames.push(fl);
  });

  return {
    root: grp,
    update(t) {
      flames.forEach((f, idx) => {
        const s = 0.88 + Math.sin(t * (9.5 + idx * 1.8) + f.userData.phase) * 0.16;
        f.scale.set(s, 0.92 + Math.cos(t * (8.0 + idx * 2.1) + f.userData.phase) * 0.22, s);
      });
    },
  };
}
