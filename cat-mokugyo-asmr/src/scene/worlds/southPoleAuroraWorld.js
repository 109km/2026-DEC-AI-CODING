// South Pole Aurora Ice Igloo Camp 3D World (`sp_aurora`):
// - Starry Antarctic polar night sky with sweeping animated emerald-cyan-violet Aurora Australis ribbons
// - Cozy warm-illuminated Snow Igloo with arched ice entrance & warm hearth glow spilling on snow
// - Crackling outdoor polar camp firepit, huddling Emperor penguins watching the Southern Lights,
//   frozen aurora-mirror ice pond, moonlit faceted glacier arch & soft falling polar snow
import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  makeCachedCanvasTexture,
  addStarfield,
  addFloatingMotes,
} from './worldHelpers.js';
import {
  getSnowGroundTexture,
  getPolarWoolRugTexture,
  buildEmperorPenguin,
  buildGlacierIceberg,
} from './southPoleShared.js';

function getPolarNightSkyTexture() {
  return makeCachedCanvasTexture('sp_night_sky_v1', 128, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#040a1a');
    g.addColorStop(0.24, '#091834');
    g.addColorStop(0.42, '#102c4e');
    g.addColorStop(0.50, '#184463');
    g.addColorStop(0.65, '#0b223d');
    g.addColorStop(1.0, '#051122');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Vertical shimmering Aurora Australis curtain texture (emerald-mint bottom -> cyan mid -> violet-magenta top) */
function getAuroraCurtainTexture(variant = 0) {
  return makeCachedCanvasTexture(`sp_aurora_curtain_${variant}_v1`, 512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Vertical glowing aurora ray streaks
    const rayCount = 42;
    for (let i = 0; i < rayCount; i++) {
      const x = (i / rayCount) * w;
      const rw = (w / rayCount) * (1.2 + Math.sin(i * 1.7 + variant) * 0.55);
      const strength = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(i * 0.72 + variant * 2.1), 1.4);
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0.0, 'rgba(42, 255, 178, 0.0)');
      g.addColorStop(0.18, `rgba(68, 255, 192, ${(0.78 * strength).toFixed(3)})`);
      g.addColorStop(0.46, `rgba(54, 224, 245, ${(0.56 * strength).toFixed(3)})`);
      g.addColorStop(0.74, `rgba(154, 108, 255, ${(0.40 * strength).toFixed(3)})`);
      g.addColorStop(0.90, `rgba(222, 92, 212, ${(0.20 * strength).toFixed(3)})`);
      g.addColorStop(1.0, 'rgba(180, 70, 220, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, rw, h);
    }
    // Fade left & right edges softly so ribbon ends vanish cleanly into the starry night
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createLinearGradient(0, 0, w, 0);
    mask.addColorStop(0.0, 'rgba(0,0,0,0)');
    mask.addColorStop(0.14, 'rgba(0,0,0,1)');
    mask.addColorStop(0.86, 'rgba(0,0,0,1)');
    mask.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  });
}

function getIglooBlockTexture() {
  return makeCachedCanvasTexture(
    'sp_igloo_blocks_v1',
    512,
    256,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#d8eefc');
      g.addColorStop(0.6, '#b8ddf5');
      g.addColorStop(1.0, '#96c4e6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const rows = 6;
      const rh = h / rows;
      ctx.strokeStyle = 'rgba(72, 122, 168, 0.45)';
      ctx.lineWidth = 3;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const cols = 8;
        const cw = w / cols;
        const off = (r % 2) * (cw * 0.5);
        for (let c = 0; c <= cols; c++) {
          ctx.beginPath();
          ctx.moveTo(c * cw + off, y);
          ctx.lineTo(c * cw + off, y + rh);
          ctx.stroke();
        }
      }
    },
    { repeat: [2, 1] }
  );
}

/** Sweeping curved Aurora Australis sky curtain mesh whose vertices undulate organically in real time */
function buildAuroraRibbon({ radius = 24, arcSpan = 1.65, height = 7.2, yBase = 4.6, variant = 0 } = {}) {
  const segX = 36;
  const segY = 6;
  const geo = new THREE.PlaneGeometry(1, height, segX, segY);
  const pos = geo.attributes.position;
  const basePts = [];
  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) + 0.5; // 0..1 across curtain width
    const vy = pos.getY(i);       // -h/2..+h/2
    const ang = -Math.PI / 2 + (ux - 0.5) * arcSpan;
    const waveR = radius + Math.sin(ux * Math.PI * 3 + variant * 1.4) * 2.2;
    const x = Math.cos(ang) * waveR;
    const z = Math.sin(ang) * waveR;
    const y = yBase + vy + Math.sin(ux * Math.PI * 2 + variant) * 0.65;
    pos.setXYZ(i, x, y, z);
    basePts.push({ x, y, z, ux, vy });
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    map: getAuroraCurtainTexture(variant),
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, geo, pos, basePts, mat, variant };
}

/** Warm-lit cozy Antarctic Snow Igloo with arched tunnel entrance & warm golden glow */
function buildGlowingSnowIgloo() {
  const igloo = new THREE.Group();
  const blockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getIglooBlockTexture(),
    emissive: 0xffb35c,
    emissiveIntensity: 0.22, // Subtle warm inner hearth glow filtering through translucent snow blocks!
    roughness: 0.78,
  });
  const warmGlowMat = makeEmissiveMat(0xfff1cc, 0xffae42, 1.8, 0.3);

  // Main snow dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.55, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), blockMat);
  dome.scale.set(1.06, 0.96, 1.06);
  dome.castShadow = true;
  dome.receiveShadow = true;
  igloo.add(dome);

  // Arched ice-block entrance tunnel
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 1.05, 16, 1, false, 0, Math.PI), blockMat);
  tunnel.rotation.z = Math.PI / 2;
  tunnel.rotation.y = Math.PI / 2;
  tunnel.position.set(0, 0.0, 1.48);
  igloo.add(tunnel);

  // Glowing honey-amber doorway opening + warm snow spill light pool in front
  const doorway = new THREE.Mesh(new THREE.CircleGeometry(0.50, 16, 0, Math.PI), warmGlowMat);
  doorway.position.set(0, 0.02, 1.98);
  igloo.add(doorway);

  const warmPool = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffb858,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  warmPool.rotation.x = -Math.PI / 2;
  warmPool.position.set(0, 0.025, 2.35);
  igloo.add(warmPool);

  return { igloo, warmPool };
}

/** Cozy stone-rimmed polar camp firepit with flickering golden flames */
function buildPolarBrazier() {
  const grp = new THREE.Group();
  const stoneMat = makeMat(0x4c5a6e, { roughness: 0.9 });
  const logMat = makeMat(0x5c3820, { roughness: 0.88 });
  const flameOuter = makeEmissiveMat(0xff9c38, 0xff6e1a, 1.7, 0.3);
  const flameCore = makeEmissiveMat(0xfff4b8, 0xffd252, 2.0, 0.2);

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stoneMat);
    stone.scale.set(1.1, 0.72, 1.0);
    stone.position.set(Math.cos(a) * 0.42, 0.09, Math.sin(a) * 0.42);
    grp.add(stone);
  }
  for (let k = 0; k < 3; k++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.62, 8), logMat);
    log.position.set(0, 0.14, 0);
    log.rotation.set(0.35, (k / 3) * Math.PI, Math.PI / 2 - 0.35);
    grp.add(log);
  }

  const flames = [];
  for (let f = 0; f < 3; f++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14 - f * 0.025, 0.46 - f * 0.08, 8), f === 2 ? flameCore : flameOuter);
    cone.position.set((f - 1) * 0.08, 0.32 + f * 0.03, (f % 2 - 0.5) * 0.06);
    grp.add(cone);
    flames.push({ mesh: cone, phase: f * 2.1, baseY: cone.position.y });
  }

  const fireGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 20),
    new THREE.MeshBasicMaterial({ color: 0xffa642, transparent: true, opacity: 0.25, depthWrite: false })
  );
  fireGlow.rotation.x = -Math.PI / 2;
  fireGlow.position.y = 0.025;
  grp.add(fireGlow);

  return { grp, flames, fireGlow };
}

export function buildSouthPoleAuroraWorld() {
  const root = new THREE.Group();

  // 1. Deep Starry Antarctic Polar Night Sky Dome + Sparkling Starfield
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(66, 30, 18),
    new THREE.MeshBasicMaterial({ map: getPolarNightSkyTexture(), side: THREE.BackSide, fog: false })
  );
  root.add(skyDome);
  addStarfield(root, { count: 240, radius: 54, minY: 4.5, maxY: 36 });

  // 2. Sweeping Animated Aurora Australis (Southern Lights) Ribbons!
  const auroras = [
    buildAuroraRibbon({ radius: 26, arcSpan: 1.75, height: 8.6, yBase: 6.4, variant: 0 }),
    buildAuroraRibbon({ radius: 31, arcSpan: 1.95, height: 9.4, yBase: 7.8, variant: 1 }),
    buildAuroraRibbon({ radius: 22, arcSpan: 1.25, height: 6.6, yBase: 5.5, variant: 2 }),
  ];
  for (const a of auroras) root.add(a.mesh);

  // 3. Frozen Aurora-Reflecting Ice Bay + Moonlit Snow Camp Shelf (flat clean center at y = 0!)
  const mirrorIceMat = new THREE.MeshStandardMaterial({
    color: 0x164468,
    emissive: 0x186e74,
    emissiveIntensity: 0.28,
    roughness: 0.16,
    metalness: 0.08,
    envMapIntensity: 0.08,
    fog: false,
  });
  const frozenSea = new THREE.Mesh(new THREE.CircleGeometry(62, 48), mirrorIceMat);
  frozenSea.rotation.x = -Math.PI / 2;
  frozenSea.position.set(0, -0.22, -6.0);
  root.add(frozenSea);

  // Soft glowing emerald-cyan aurora reflection pool shimmering on the frozen ice bay behind camp
  const auroraReflectMat = new THREE.MeshBasicMaterial({
    color: 0x4bf5c6,
    transparent: true,
    opacity: 0.20,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const auroraReflect = new THREE.Mesh(new THREE.CircleGeometry(14, 32), auroraReflectMat);
  auroraReflect.rotation.x = -Math.PI / 2;
  auroraReflect.scale.set(1.5, 0.75, 1);
  auroraReflect.position.set(0, -0.20, -13.5);
  root.add(auroraReflect);

  const snowMat = makeMat(0xffffff, { map: getSnowGroundTexture(true), roughness: 0.88, metalness: 0.0 });
  const snowBank = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 0.44, 44), snowMat);
  snowBank.scale.set(1.28, 1, 0.94);
  snowBank.position.set(0, -0.22, 0.45);
  snowBank.receiveShadow = true;
  root.add(snowBank);

  // Warm burgundy & cream Nordic winter wool rug right under the cat & instruments!
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.14, 2.17, 0.034, 42),
    makeMat(0xffffff, { map: getPolarWoolRugTexture('night'), roughness: 0.92 })
  );
  rug.position.set(0, 0.017, 0.26);
  rug.receiveShadow = true;
  root.add(rug);

  // 4. Cozy Warm-Lit Snow Igloo + Flickering Polar Camp Brazier + Fairy Lantern Posts
  const { igloo, warmPool } = buildGlowingSnowIgloo();
  igloo.position.set(-3.45, -0.02, -3.45);
  igloo.rotation.y = 0.54;
  igloo.scale.setScalar(0.95);
  root.add(igloo);

  const brazier = buildPolarBrazier();
  brazier.grp.position.set(3.25, 0.0, -2.05);
  root.add(brazier.grp);

  // Warm little polar camp lantern string between two snow-dusted wooden posts
  const postMat = makeMat(0x6b4b32, { roughness: 0.84 });
  const bulbMat = makeEmissiveMat(0xfff5d4, 0xffc660, 1.6, 0.25);
  const p1 = new THREE.Vector3(-1.85, 1.38, -4.1);
  const p2 = new THREE.Vector3(2.35, 1.38, -3.9);
  for (const pt of [p1, p2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.48, 8), postMat);
    post.position.set(pt.x, 0.72, pt.z);
    root.add(post);
  }
  const stringCurve = new THREE.CatmullRomCurve3([
    p1,
    new THREE.Vector3(0.25, 1.02, -4.0),
    p2,
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(stringCurve, 20, 0.012, 6, false), postMat));
  for (let i = 1; i <= 7; i++) {
    const pt = stringCurve.getPointAt(i / 8);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), bulbMat);
    bulb.position.set(pt.x, pt.y - 0.06, pt.z);
    root.add(bulb);
  }

  // 5. Sleepy Huddling Emperor Penguins Watching the Southern Lights
  const penguins = [];
  const pSpecs = [
    { pos: [2.25, 0.0, -2.65], rotY: -0.45, scale: 0.88, isChick: false, phase: 0.5 },
    { pos: [2.75, 0.0, -2.95], rotY: -0.68, scale: 0.62, isChick: true, phase: 1.7 },
    { pos: [-4.25, 0.0, -0.55], rotY: 0.82, scale: 0.86, isChick: false, phase: 2.9 },
  ];
  for (const ps of pSpecs) {
    const p = buildEmperorPenguin({ isChick: ps.isChick, scale: ps.scale });
    p.penguin.position.set(...ps.pos);
    p.penguin.rotation.y = ps.rotY;
    root.add(p.penguin);
    penguins.push({ ...p, phase: ps.phase });
  }

  // 6. Moonlit Faceted Antarctic Glaciers Framing the Aurora Horizon
  const bergSpecs = [
    { pos: [-11.5, -0.25, -15.5], w: 6.2, h: 4.4, d: 4.2, rotY: 0.4 },
    { pos: [-4.5, -0.25, -19.5], w: 6.6, h: 4.8, d: 4.5, rotY: 1.3 },
    { pos: [4.8, -0.25, -19.0], w: 6.8, h: 5.0, d: 4.4, rotY: 2.1 },
    { pos: [12.0, -0.25, -15.0], w: 5.8, h: 4.2, d: 4.0, rotY: 0.9 },
  ];
  for (const bs of bergSpecs) {
    const berg = buildGlacierIceberg({ width: bs.w, height: bs.h, depth: bs.d, isNight: true });
    berg.position.set(...bs.pos);
    berg.rotation.y = bs.rotY;
    root.add(berg);
  }

  // Gently falling feathery polar snowflakes drifting across the aurora night
  const snowflakes = addFloatingMotes(root, {
    count: 52,
    color: 0xe6f8ff,
    spreadX: 9.5,
    minY: 0.3,
    maxY: 6.5,
    zCenter: -2.0,
    zSpread: 9,
    size: 0.045,
  });

  return {
    root,
    update(elapsed) {
      // Undulating luminous Aurora Australis sky ribbons!
      for (const a of auroras) {
        const { pos, basePts, mat, variant } = a;
        for (let i = 0; i < basePts.length; i++) {
          const bp = basePts[i];
          const ripple = Math.sin(elapsed * 0.55 + bp.ux * 7.5 + variant * 1.9) * 1.15;
          const lift = Math.cos(elapsed * 0.38 + bp.ux * 4.2 + variant) * 0.45;
          pos.setXYZ(i, bp.x + ripple * 0.45, bp.y + lift, bp.z + ripple);
        }
        pos.needsUpdate = true;
        mat.opacity = 0.62 + Math.sin(elapsed * 0.48 + variant * 1.6) * 0.18;
      }

      // Shimmering aurora reflection on the frozen ice bay
      auroraReflectMat.opacity = 0.15 + Math.sin(elapsed * 0.6) * 0.07;

      // Cozy flickering hearth & igloo warmth
      const flicker = 0.88 + Math.sin(elapsed * 8.5) * 0.08 + Math.sin(elapsed * 14.2) * 0.04;
      warmPool.material.opacity = 0.22 * flicker;
      brazier.fireGlow.material.opacity = 0.24 * flicker;
      for (const fl of brazier.flames) {
        const s = 0.86 + Math.sin(elapsed * 9.2 + fl.phase) * 0.18;
        fl.mesh.scale.set(1, s, 1);
        fl.mesh.position.y = fl.baseY + (s - 1) * 0.12;
      }

      // Gentle penguin sway & starry sky gaze
      for (const p of penguins) {
        p.penguin.rotation.z = Math.sin(elapsed * 1.4 + p.phase) * 0.045;
        p.headPivot.rotation.x = -0.18 + Math.sin(elapsed * 0.7 + p.phase) * 0.08;
        p.headPivot.rotation.y = Math.sin(elapsed * 0.6 + p.phase) * 0.18;
      }

      // Soft falling polar night snow
      for (const m of snowflakes) {
        const d = m.userData;
        const fall = ((elapsed * (0.38 + d.speed * 0.22) + d.phase) % 6.2);
        m.position.y = 6.5 - fall;
        m.position.x = d.bx + Math.sin(elapsed * 0.75 + d.phase) * 0.55;
        m.rotation.y = elapsed * d.speed;
      }
    },
  };
}
