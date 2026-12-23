// South Pole Penguin Bay 3D World (`sp_glacier`):
// - Crisp sunlit Antarctic sky dome + jewel-blue icy polar bay (zero grey RoomEnvironment tint!)
// - Red-and-white striped Ceremonial South Pole marker (90°S) with chrome globe & polar signpost
// - Animated colony of 5 Emperor Penguins + fluffy baby chick swaying & flapping flippers
// - Cozy Antarctic expedition dome tent with warm glowing lantern, towering sunlit glaciers,
//   bobbing ice floes, surfacing whale fluke & glittering diamond-dust snow crystals
import * as THREE from 'three';
import {
  makeMat,
  makeEmissiveMat,
  makeCachedCanvasTexture,
  addFloatingMotes,
} from './worldHelpers.js';
import { getWaterRippleBumpTexture } from './worldDetailBuilders.js';
import {
  getSnowGroundTexture,
  getPolarWoolRugTexture,
  buildEmperorPenguin,
  buildGlacierIceberg,
  buildFloatingIceFloe,
} from './southPoleShared.js';

function getPolarDaySkyTexture() {
  return makeCachedCanvasTexture('sp_day_sky_v1', 128, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#1e6ec4');
    g.addColorStop(0.24, '#4c9ee4');
    g.addColorStop(0.42, '#9ed9f7');
    g.addColorStop(0.495, '#ffebd9'); // Crisp rosy-gold Antarctic low-sun horizon!
    g.addColorStop(0.525, '#c2e8f8');
    g.addColorStop(0.70, '#14589c');
    g.addColorStop(1.0, '#0a2f5e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function getPolarBayWaterTexture() {
  return makeCachedCanvasTexture('sp_bay_water_v1', 512, 512, (ctx, S) => {
    const cx = S / 2;
    const cy = S / 2;
    const g = ctx.createRadialGradient(cx, cy, S * 0.05, cx, cy, S * 0.5);
    g.addColorStop(0.0, '#5ad4ee');
    g.addColorStop(0.22, '#229bd4');
    g.addColorStop(0.48, '#106bb4');
    g.addColorStop(0.80, '#0c4f94');
    g.addColorStop(1.0, '#3a86c6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);

    // Subtle crisp glacial ice-water ripples
    let s = 313;
    const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(215, 248, 255, 0.22)' : 'rgba(8, 54, 108, 0.18)';
      ctx.fillRect(rand() * S, rand() * S, 12 + rand() * 24, 1.8);
    }
  });
}

function getSouthPoleSignTexture(text, bgHex = '#fff7e8', fgHex = '#c83430') {
  return makeCachedCanvasTexture(`sp_sign_${text}`, 256, 64, (ctx, w, h) => {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = fgHex;
    ctx.font = 'bold 28px "Fredoka", "Rounded Mplus 1c", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
  });
}

/** Iconic red-and-white barber-striped Ceremonial South Pole (90°S) marker with chrome mirror globe! */
function buildSouthPoleMarker() {
  const grp = new THREE.Group();
  const redMat = makeMat(0xd93832, { roughness: 0.34 });
  const whiteMat = makeMat(0xffffff, { roughness: 0.38 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    roughness: 0.08,
    metalness: 0.92,
  });

  // Layered snow base mound
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.18, 16), whiteMat);
  mound.position.y = 0.09;
  grp.add(mound);

  // Classic red-and-white striped pole
  const segCount = 8;
  const segH = 0.23;
  for (let i = 0; i < segCount; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.058, segH, 14),
      i % 2 === 0 ? redMat : whiteMat
    );
    seg.position.y = 0.18 + (i + 0.5) * segH;
    seg.castShadow = true;
    grp.add(seg);
  }

  // Mirror-chrome Ceremonial South Pole sphere crowning the pole!
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.175, 20, 16), chromeMat);
  globe.position.y = 0.18 + segCount * segH + 0.15;
  globe.castShadow = true;
  grp.add(globe);

  // Crisp "SOUTH POLE 90°S" wooden expedition board mounted on the pole
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.30, 0.055),
    makeMat(0xffffff, { map: getSouthPoleSignTexture('SOUTH POLE 90°S', '#fff8ec', '#c9332d'), roughness: 0.72 })
  );
  board.position.set(0.12, 1.56, 0.07);
  board.rotation.z = 0.05;
  board.castShadow = true;
  grp.add(board);

  return grp;
}

/** Cozy bright orange-red Antarctic Expedition Dome Tent glowing warmly from inside */
function buildPolarExpeditionTent() {
  const tent = new THREE.Group();
  const shellMat = makeMat(0xe85838, { roughness: 0.68 });
  const trimMat = makeMat(0xffc942, { roughness: 0.62 });
  const glowMat = makeEmissiveMat(0xfff1c4, 0xffb852, 1.45, 0.35);
  const poleMat = makeMat(0x2c3644, { roughness: 0.45, metalness: 0.4 });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), shellMat);
  dome.scale.set(1.12, 0.96, 1.18);
  dome.castShadow = true;
  tent.add(dome);

  // Yellow polar visibility rainfly cap
  const fly = new THREE.Mesh(new THREE.SphereGeometry(1.21, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.28), trimMat);
  fly.scale.set(1.12, 0.96, 1.18);
  fly.position.y = 0.02;
  tent.add(fly);

  // Warm illuminated doorway arch
  const doorGlow = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16, 0, Math.PI), glowMat);
  doorGlow.position.set(0, 0.02, 1.32);
  tent.add(doorGlow);

  // Small fluttering triangular polar expedition pennant flag beside the tent
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.65, 8), poleMat);
  fPole.position.set(-1.35, 0.82, 0.35);
  tent.add(fPole);
  const flag = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.56, 3),
    makeMat(0xffd23f, { roughness: 0.65, side: THREE.DoubleSide })
  );
  flag.rotation.z = -Math.PI / 2;
  flag.position.set(-1.08, 1.48, 0.35);
  tent.add(flag);

  return { tent, flag };
}

/** Graceful whale tail fluke surfacing calmly in the distant icy bay */
function buildWhaleFluke() {
  const grp = new THREE.Group();
  const whaleMat = makeMat(0x1f3652, { roughness: 0.28, metalness: 0.12 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 1.15, 10), whaleMat);
  stem.position.y = 0.45;
  stem.rotation.x = 0.28;
  grp.add(stem);

  for (const side of [-1, 1]) {
    const blade = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), whaleMat);
    blade.scale.set(1.35, 0.16, 0.68);
    blade.position.set(side * 0.55, 0.96, 0.18);
    blade.rotation.set(0.32, side * -0.25, side * 0.22);
    grp.add(blade);
  }
  return grp;
}

export function buildSouthPoleGlacierWorld() {
  const root = new THREE.Group();

  // 1. Crisp Sunlit Antarctic Sky Dome & Low Polar Sun Halo
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(66, 30, 18),
    new THREE.MeshBasicMaterial({ map: getPolarDaySkyTexture(), side: THREE.BackSide, fog: false })
  );
  root.add(skyDome);

  // Soft pale-gold low Antarctic sun disc near horizon
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff7e2, transparent: true, opacity: 0.85, fog: false })
  );
  sunDisc.position.set(-12, 8.8, -46);
  root.add(sunDisc);

  // 2. Crisp Deep-Arctic Jewel-Blue Polar Bay (zero grey RoomEnvironment reflection!)
  const waterBump = getWaterRippleBumpTexture().clone();
  waterBump.needsUpdate = true;
  waterBump.wrapS = THREE.RepeatWrapping;
  waterBump.wrapT = THREE.RepeatWrapping;
  waterBump.repeat.set(15, 15);

  const bayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: getPolarBayWaterTexture(),
    emissive: 0x1068a8,
    emissiveIntensity: 0.20,
    roughness: 0.26,
    metalness: 0.0,
    envMapIntensity: 0.06,
    bumpMap: waterBump,
    bumpScale: 0.09,
    fog: false,
  });
  const bay = new THREE.Mesh(new THREE.CircleGeometry(64, 52), bayMat);
  bay.rotation.x = -Math.PI / 2;
  bay.position.set(0, -0.26, -5.0);
  root.add(bay);

  // 3. Sculpted Powdery Antarctic Ice Shelf / Snow Terrace (flat clean center at y = 0!)
  const iceEdgeMat = makeEmissiveMat(0x9ce2fc, 0x3eaee6, 0.22, 0.34);
  const iceShelf = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.85, 0.44, 42), iceEdgeMat);
  iceShelf.scale.set(1.26, 1, 0.90);
  iceShelf.position.set(0, -0.28, 0.50);
  root.add(iceShelf);

  const snowMat = makeMat(0xffffff, { map: getSnowGroundTexture(false), roughness: 0.88, metalness: 0.0 });
  const snowTop = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 5.25, 0.24, 42), snowMat);
  snowTop.scale.set(1.25, 1, 0.89);
  snowTop.position.set(0, -0.12, 0.50);
  snowTop.receiveShadow = true;
  root.add(snowTop);

  // Cozy round Nordic winter wool rug right beneath the cat, wooden fish & alms bowl!
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(2.14, 2.17, 0.034, 42),
    makeMat(0xffffff, { map: getPolarWoolRugTexture('day'), roughness: 0.92 })
  );
  rug.position.set(0, 0.017, 0.26);
  rug.receiveShadow = true;
  root.add(rug);

  // Sparkling foreground ice crystal clusters framing left & right edges of the snow terrace
  const crystalMat = makeEmissiveMat(0xc4f0ff, 0x52c4f5, 0.28, 0.18);
  for (const [cx, cz, sc] of [[-4.3, 0.8, 0.72], [4.4, 0.65, 0.78], [-4.8, -1.6, 0.95]]) {
    const cGrp = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.18 - k * 0.03, 0.68 - k * 0.12, 5), crystalMat);
      shard.position.set((k - 1) * 0.18, 0.28 - k * 0.04, (k % 2) * 0.12);
      shard.rotation.z = (k - 1) * 0.28;
      cGrp.add(shard);
    }
    cGrp.position.set(cx, -0.04, cz);
    cGrp.scale.setScalar(sc);
    root.add(cGrp);
  }

  // 4. Iconic Ceremonial South Pole Marker (90°S) + Cozy Expedition Tent
  const poleMarker = buildSouthPoleMarker();
  poleMarker.position.set(-2.95, 0.0, -2.05);
  poleMarker.rotation.y = 0.28;
  root.add(poleMarker);

  const expTent = buildPolarExpeditionTent();
  expTent.tent.position.set(3.95, -0.02, -2.55);
  expTent.tent.rotation.y = -0.58;
  expTent.tent.scale.setScalar(0.88);
  root.add(expTent.tent);

  // 5. Adorable Animated Colony of Emperor Penguins + Fluffy Baby Chick!
  const penguins = [];
  const penguinSpecs = [
    { pos: [-3.85, 0.0, -0.65], rotY: 0.72, scale: 0.95, isChick: false, phase: 0.2 },
    { pos: [-2.45, 0.0, -2.85], rotY: 0.35, scale: 0.88, isChick: false, phase: 1.4 },
    { pos: [-1.85, 0.0, -2.65], rotY: 0.18, scale: 0.64, isChick: true, phase: 2.3 },
    { pos: [2.65, 0.0, -2.35], rotY: -0.45, scale: 0.92, isChick: false, phase: 3.1 },
    { pos: [3.55, 0.0, 0.35], rotY: -0.95, scale: 0.86, isChick: false, phase: 4.5 },
  ];
  for (const ps of penguinSpecs) {
    const p = buildEmperorPenguin({ isChick: ps.isChick, scale: ps.scale });
    p.penguin.position.set(...ps.pos);
    p.penguin.rotation.y = ps.rotY;
    root.add(p.penguin);
    penguins.push({ ...p, baseY: ps.pos[1], phase: ps.phase });
  }

  // 6. Floating Bobbing Antarctic Ice Floes (one with a curious little penguin riding on it!)
  const floes = [];
  const floeSpecs = [
    { pos: [-5.6, -0.20, -8.8], r: 1.85, withPenguin: true, phase: 0.4 },
    { pos: [5.4, -0.20, -9.6], r: 2.05, withPenguin: false, phase: 1.9 },
    { pos: [-0.8, -0.20, -11.8], r: 1.75, withPenguin: true, phase: 3.2 },
    { pos: [9.2, -0.20, -14.2], r: 2.3, withPenguin: false, phase: 4.4 },
  ];
  for (const fs of floeSpecs) {
    const floe = buildFloatingIceFloe(fs.r, false);
    floe.position.set(...fs.pos);
    floe.rotation.y = fs.phase;
    if (fs.withPenguin) {
      const p = buildEmperorPenguin({ scale: 0.82 });
      p.penguin.position.set(0, 0.14, 0);
      p.penguin.rotation.y = -fs.phase * 0.5;
      floe.add(p.penguin);
      penguins.push({ ...p, baseY: 0.14, phase: fs.phase + 2.0 });
    }
    root.add(floe);
    floes.push({ mesh: floe, baseY: fs.pos[1], phase: fs.phase });
  }

  // 7. Towering Sculpted Antarctic Glaciers & Tabular Icebergs Ringing the Horizon!
  const bergSpecs = [
    { pos: [-11.5, -0.30, -17.5], w: 6.4, h: 4.6, d: 4.4, rotY: 0.3 },
    { pos: [-4.2, -0.30, -21.0], w: 7.2, h: 5.4, d: 4.8, rotY: 1.1 },
    { pos: [4.6, -0.30, -20.5], w: 6.8, h: 5.0, d: 4.5, rotY: 2.2 },
    { pos: [12.4, -0.30, -17.0], w: 6.0, h: 4.3, d: 4.2, rotY: 0.8 },
    { pos: [-17.5, -0.30, -13.0], w: 5.4, h: 3.8, d: 4.0, rotY: 1.8 },
    { pos: [17.8, -0.30, -13.5], w: 5.8, h: 4.0, d: 4.0, rotY: 2.7 },
  ];
  for (const bs of bergSpecs) {
    const berg = buildGlacierIceberg({ width: bs.w, height: bs.h, depth: bs.d, isNight: false });
    berg.position.set(...bs.pos);
    berg.rotation.y = bs.rotY;
    root.add(berg);
  }

  // Distant surfacing whale fluke gliding calmly in the polar bay
  const whale = buildWhaleFluke();
  whale.position.set(2.4, -0.55, -14.8);
  whale.rotation.y = -0.35;
  root.add(whale);

  // Glittering diamond-dust Antarctic snow crystals drifting gently in the crisp polar sunlight
  const snowMotes = addFloatingMotes(root, {
    count: 42,
    color: 0xffffff,
    spreadX: 9.0,
    minY: 0.4,
    maxY: 6.2,
    zCenter: -2.2,
    zSpread: 9,
    size: 0.044,
  });

  return {
    root,
    update(elapsed) {
      waterBump.offset.x = elapsed * 0.018;
      waterBump.offset.y = Math.sin(elapsed * 0.16) * 0.04 + elapsed * 0.010;

      // Adorable Emperor penguin gentle waddle-sway, head curiosity & flipper flaps!
      for (const p of penguins) {
        p.penguin.rotation.z = Math.sin(elapsed * 1.9 + p.phase) * 0.065;
        p.headPivot.rotation.y = Math.sin(elapsed * 0.9 + p.phase * 1.3) * 0.24;
        const flapBurst = Math.max(0, Math.sin(elapsed * 1.1 + p.phase * 2.1) - 0.55) * 2.2;
        for (const fl of p.flippers) {
          fl.pivot.rotation.z = fl.side * (0.06 + flapBurst * Math.abs(Math.sin(elapsed * 9.0 + p.phase)) * 0.52);
        }
      }

      // Gently bobbing ice floes
      for (const f of floes) {
        f.mesh.position.y = f.baseY + Math.sin(elapsed * 0.95 + f.phase) * 0.055;
        f.mesh.rotation.z = Math.sin(elapsed * 0.75 + f.phase) * 0.028;
      }

      // Expedition flag fluttering softly in crisp polar air
      expTent.flag.rotation.y = Math.sin(elapsed * 4.2) * 0.22;

      // Whale tail slowly rising & dipping back into the arctic bay
      const whaleCycle = Math.sin(elapsed * 0.35);
      whale.position.y = -0.95 + Math.max(0, whaleCycle) * 1.15;
      whale.rotation.x = 0.25 - Math.max(0, whaleCycle) * 0.35;

      // Soft drifting polar diamond-dust snowflakes
      for (const m of snowMotes) {
        const d = m.userData;
        const fall = ((elapsed * (0.35 + d.speed * 0.25) + d.phase) % 5.8);
        m.position.y = 6.2 - fall;
        m.position.x = d.bx + Math.sin(elapsed * 0.8 + d.phase) * 0.45;
        m.rotation.y = elapsed * d.speed;
      }
    },
  };
}
