// Grounded Heritage Expedition Material Caches & Scenic Viewpoints:
// - Scrap Parts: Stamped iron military/expedition tool chest, burlap supply sack & wooden lantern stake.
// - River Ore: Waxed-canvas & leather expedition duffle bag, riveted steel sample box & survey tripod pennant.
// - Alpine Relic: Brass-bound oak & wrought-iron heritage trunk on a highland stone cairn & ridge flagstaff.
// - Scenic Viewpoint: Dressed-stone overlook plinth with brass panoramic compass dial, vintage spyglass & pennant.
// Zero floating crystals or sci-fi laser beams — 100% harmonized with The Golden Line's countryside style!
import * as THREE from 'three/webgpu';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { hashFloat } from '../core/rng.js';
import { MATERIALS } from '../game/progression.js';

const PICKUP_RADIUS = 5.2;
const VIEWPOINT_RADIUS = 12.0;
const VISIBLE_RANGE_Z = 210;

const VP_PREFIX = ['Golden', 'Amber', 'Highland', 'Misty', 'Sunlit', 'Cedar', 'Falcon', 'Stone', 'Silver', 'Whispering'];
const VP_SUFFIX = ['Overlook', 'Vista', 'Lookout', 'Point', 'Summit', 'Ridge', 'Bluff', 'Watch'];

const rbox = (w, h, d, r = 0.025, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w * 0.4, h * 0.4, d * 0.4));

/** Procedural weathered surface textures (hammered olive iron, waxed canvas weave, aged oak planks). */
function createPropTextures() {
  const mk = (draw, repeat = [1, 1]) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    draw(c.getContext('2d'), 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    return t;
  };
  // Hammered weathered olive-iron paint with subtle scratches & warm rust edges
  const ironBox = mk((g, w, h) => {
    g.fillStyle = '#3b4338';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (Math.sin(i * 12.9) * 0.5 + 0.5) * w;
      const y = (Math.sin(i * 78.2) * 0.5 + 0.5) * h;
      const r = 1 + (i % 4);
      g.fillStyle = i % 7 === 0 ? 'rgba(130, 82, 46, 0.24)' : i % 3 === 0 ? 'rgba(20, 24, 18, 0.20)' : 'rgba(95, 108, 92, 0.16)';
      g.fillRect(x, y, r * 2, r);
    }
    // Stenciled faint expedition corner bands
    g.strokeStyle = 'rgba(218, 188, 122, 0.28)';
    g.lineWidth = 4;
    g.strokeRect(8, 8, w - 16, h - 16);
  });

  // Heavy waxed canvas weave for expedition duffle bags & supply sacks
  const canvasCloth = mk((g, w, h) => {
    g.fillStyle = '#6f644d';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 === 0 ? 'rgba(255,244,216,0.08)' : 'rgba(22,18,12,0.10)';
      g.fillRect(0, y, w, 1.5);
    }
    for (let x = 0; x < w; x += 3) {
      g.fillStyle = x % 6 === 0 ? 'rgba(255,244,216,0.06)' : 'rgba(22,18,12,0.08)';
      g.fillRect(x, 0, 1.5, h);
    }
  }, [2, 2]);

  // Aged oak wood grain for heritage expedition trunks & timber posts
  const oakWood = mk((g, w, h) => {
    g.fillStyle = '#68472b';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const shade = Math.sin(y * 0.28) * 14 + Math.sin(y * 0.91) * 7;
      g.fillStyle = shade > 0 ? `rgba(195,148,96,${(shade / 110).toFixed(3)})` : `rgba(28,16,8,${(-shade / 85).toFixed(3)})`;
      g.fillRect(0, y, w, 2);
    }
    // Plank seams
    g.fillStyle = 'rgba(20, 12, 6, 0.45)';
    g.fillRect(0, 42, w, 2);
    g.fillRect(0, 86, w, 2);
  });

  return { ironBox, canvasCloth, oakWood };
}

/** Fluttering triangular cloth pennant geometry (pivots along x = 0 flagpole edge). */
function createPennantGeometry(len = 0.72, height = 0.34) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array([
    0, -height * 0.5, 0,
    len * 0.5, -height * 0.26, 0.03,
    len, 0, -0.02,
    len * 0.5,  height * 0.26, 0.03,
    0,  height * 0.5, 0,
  ]);
  const idx = [0, 1, 4, 4, 1, 3, 1, 2, 3];
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export function createExpedition({ scene, world, consist = null, progression, vaultLight = null, isMuted, onNotify }) {
  const { track, terrain, layout, regions } = world;
  const cache = new Map();       // segIndex -> { items: [], viewpoints: [] }
  const wildCache = new Map();   // "rx,rz" -> { items: [], viewpoints: [] }
  const activeMeshes = new Map(); // id -> { node, group, pickupGrp, flag, pulling, pullT, startPos }
  const bursts = [];              // subtle dust/spark pickup bursts

  /** Exact rendered ground elevation at a reward node, never buried under coarse terrain triangles or submerged under water. */
  function seatedY(n) {
    const gy = consist?.groundHeightAt ? consist.groundHeightAt(n.x, n.z, false, n.y) : n.y;
    const wl = terrain.waterLevelAt(n.x, n.z, gy);
    return wl !== null ? Math.max(gy, wl - 0.14) : gy;
  }

  const tex = createPropTextures();

  // ---- Grounded PBR materials harmonized with Golden Line's warm countryside ----
  const matIronOlive  = new THREE.MeshStandardMaterial({ map: tex.ironBox, color: 0xc2cab8, roughness: 0.56, metalness: 0.62 });
  const matIronDark   = new THREE.MeshStandardMaterial({ color: 0x2d3034, roughness: 0.52, metalness: 0.76 });
  const matSteelCase  = new THREE.MeshStandardMaterial({ map: tex.ironBox, color: 0x8ea0aa, roughness: 0.46, metalness: 0.72 });
  const matBrass      = new THREE.MeshStandardMaterial({ color: 0xd0a252, roughness: 0.30, metalness: 0.86 });
  const matOak        = new THREE.MeshStandardMaterial({ map: tex.oakWood, color: 0xd8c4a8, roughness: 0.78, metalness: 0.04 });
  const matTimberPost = new THREE.MeshStandardMaterial({ map: tex.oakWood, color: 0x8d7052, roughness: 0.88, metalness: 0.02 });
  const matCanvasTan  = new THREE.MeshStandardMaterial({ map: tex.canvasCloth, color: 0xd9cbb0, roughness: 0.90, metalness: 0.0 });
  const matCanvasTeal = new THREE.MeshStandardMaterial({ map: tex.canvasCloth, color: 0x7aa4ad, roughness: 0.88, metalness: 0.02 });
  const matLeather    = new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.68, metalness: 0.05 });
  const matRope       = new THREE.MeshStandardMaterial({ color: 0xb79b6c, roughness: 0.92, metalness: 0.0 });
  const matStone      = new THREE.MeshStandardMaterial({ color: 0x80796d, roughness: 0.92, metalness: 0.04 });

  // Warm oil storm-lantern glass (soft golden candle glow — natural landmark day & night!)
  const matLanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b4, emissive: 0xffa838, emissiveIntensity: 2.0, roughness: 0.18, metalness: 0.05,
  });
  // Cloth expedition pennants color-coded gently to match map/HUD icons (Ochre Scrap, Teal Ore, Gold Relic, Sage Discovered)
  const matFlagScrap  = new THREE.MeshStandardMaterial({ color: 0xdca444, roughness: 0.86, side: THREE.DoubleSide });
  const matFlagOre    = new THREE.MeshStandardMaterial({ color: 0x4da0b4, roughness: 0.86, side: THREE.DoubleSide });
  const matFlagRelic  = new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.82, side: THREE.DoubleSide });
  const matFlagVp     = new THREE.MeshStandardMaterial({ color: 0xc84632, roughness: 0.84, side: THREE.DoubleSide });
  const matFlagVpDone = new THREE.MeshStandardMaterial({ color: 0x6f9668, roughness: 0.86, side: THREE.DoubleSide });

  // ---- Shared sculpted geometries ----
  // 1. Scrap Parts: Stamped iron tool chest + lid lip + brass latches + rope coil + burlap sack
  const scrapBoxGeo   = rbox(0.88, 0.44, 0.54, 0.035, 2);
  const scrapLidGeo   = rbox(0.92, 0.11, 0.58, 0.030, 2);
  const strapBandGeo  = rbox(0.065, 0.48, 0.57, 0.012, 1);
  const latchGeo      = rbox(0.08, 0.11, 0.04, 0.010, 1);
  const handleGeo     = new THREE.TorusGeometry(0.075, 0.016, 6, 12, Math.PI);
  const ropeCoilGeo   = new THREE.TorusGeometry(0.16, 0.042, 8, 18);
  ropeCoilGeo.rotateX(Math.PI / 2);
  const sackGeo       = new THREE.SphereGeometry(0.27, 14, 10);
  sackGeo.scale(1.15, 0.82, 0.92);

  // 2. River Ore: Waxed-canvas overland duffle bag + cinched leather straps + steel sample box
  const duffleGeo     = new THREE.CylinderGeometry(0.25, 0.25, 0.86, 18);
  duffleGeo.rotateZ(Math.PI / 2);
  const duffleCapGeo  = new THREE.SphereGeometry(0.25, 14, 10);
  duffleCapGeo.scale(0.55, 1.0, 1.0);
  const cinchRingGeo  = new THREE.TorusGeometry(0.256, 0.022, 8, 20);
  cinchRingGeo.rotateY(Math.PI / 2);
  const sampleBoxGeo  = rbox(0.46, 0.30, 0.34, 0.025, 2);

  // 3. Alpine Relic: Domed brass-bound oak & wrought-iron heritage trunk + stone cairn
  const trunkBaseGeo  = rbox(0.90, 0.44, 0.56, 0.032, 2);
  const trunkDomeGeo  = new THREE.CylinderGeometry(0.275, 0.275, 0.90, 16, 1, false, 0, Math.PI);
  trunkDomeGeo.rotateZ(Math.PI / 2);
  trunkDomeGeo.rotateX(-Math.PI / 2);
  const cairnRockGeo  = new THREE.DodecahedronGeometry(0.32, 1);

  // Shared wooden trail post, hanging storm lantern & cloth pennant
  const postGeo       = new THREE.CylinderGeometry(0.036, 0.048, 2.35, 8);
  const crossArmGeo   = new THREE.CylinderGeometry(0.022, 0.024, 0.42, 8);
  crossArmGeo.rotateZ(Math.PI / 2);
  const lanternCapGeo = new THREE.ConeGeometry(0.115, 0.08, 12);
  const lanternBaseGeo= new THREE.CylinderGeometry(0.085, 0.10, 0.06, 12);
  const lanternGlassGeo = new THREE.CylinderGeometry(0.072, 0.064, 0.16, 12);
  const pennantGeo    = createPennantGeometry(0.76, 0.34);
  const vpPennantGeo  = createPennantGeometry(1.15, 0.46);
  const sparkGeo      = new THREE.OctahedronGeometry(0.09, 0);

  // Viewpoint overlook stone plinth, brass compass dial & vintage spyglass
  const vpBaseGeo     = new THREE.CylinderGeometry(0.52, 0.64, 0.24, 12);
  const vpColGeo      = new THREE.CylinderGeometry(0.32, 0.38, 1.02, 12);
  const vpCapGeo      = new THREE.CylinderGeometry(0.46, 0.40, 0.12, 16);
  const vpDialGeo     = new THREE.CylinderGeometry(0.34, 0.36, 0.04, 24);
  const vpScopeGeo    = new THREE.CylinderGeometry(0.038, 0.056, 0.52, 14);
  vpScopeGeo.rotateX(Math.PI / 2);
  const vpFlagPoleGeo = new THREE.CylinderGeometry(0.035, 0.050, 3.85, 10);

  /** Build a rustic warm-glowing oil storm lantern hanging from (x, y, z). */
  function makeLantern(x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const cap = new THREE.Mesh(lanternCapGeo, matIronDark);
    cap.position.y = 0.10;
    const glass = new THREE.Mesh(lanternGlassGeo, matLanternGlow);
    const base = new THREE.Mesh(lanternBaseGeo, matBrass);
    base.position.y = -0.10;
    g.add(cap, glass, base);
    return g;
  }

  // ---- Subtle Web Audio pickup chime ----
  let audioCtx = null;
  function playChime(kind) {
    if (isMuted?.()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const notes = kind === 'viewpoint'
        ? [392.0, 493.88, 587.33, 783.99]
        : kind === 'relic'
          ? [523.25, 659.25, 783.99, 1046.5]
          : kind === 'ore'
            ? [440.0, 554.37, 659.25]
            : [392.0, 523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === 'viewpoint' || kind === 'relic' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.085, now + idx * 0.065 + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.42);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.46);
      });
    } catch {}
  }

  // ---- Deterministic node generation per segment ----
  function clampDryPoint(x, z, allowShallow = 0.25) {
    const y = terrain.height(x, z, true);
    const wl = terrain.waterLevelAt(x, z);
    if (wl !== null && wl - y > allowShallow) return null;
    return y;
  }

  function nodesFor(seg) {
    let entry = cache.get(seg.index);
    if (entry) return entry;
    const items = [];
    const viewpoints = [];
    const vaults = [];
    const r = (k) => hashFloat(seg.index, k, 4219);
    const trails = terrain.trailsFor(seg);

    const pushItem = (idx, kind, x, z, allowShallow = 0.25) => {
      const y = clampDryPoint(x, z, allowShallow);
      if (y === null) return;
      items.push({ id: `m:${seg.index}:${idx}`, kind, x, y, z, yaw: hashFloat(seg.index, idx, 9137) * Math.PI * 2 });
    };
    const pushVp = (idx, name, x, z, reward) => {
      const y = terrain.height(x, z, true);
      viewpoints.push({ id: `vp:${seg.index}:${idx}`, name, x, y, z, reward, yaw: hashFloat(seg.index, idx, 6421) * Math.PI * 2 });
    };
    const pushVault = (idx, arch, name, reqTracks, x, z, hiddenUntilRadar = false) => {
      const y = terrain.height(x, z, true);
      const req = progression.checkVaultReqs(reqTracks).shortReq;
      vaults.push({
        id: `vx:${seg.index}:${idx}`,
        arch, name, reqTracks, req, x, y, z, hiddenUntilRadar,
        reward: { apex: 1, scrap: 2, relic: 1 },
      });
    };

    const sampleTrail = (tr, frac, latOff = 0) => {
      const pts = tr.points;
      const fi = Math.max(0, Math.min(pts.length - 1, Math.round(frac * (pts.length - 1))));
      return [pts[fi][0] + latOff, pts[fi][1]];
    };

    // Starter expedition around START_Z = 1675 so players discover grounded supply caches right away
    if (seg.z0 <= 1675 && seg.z1 >= 2100) {
      pushItem(1, 'scrap', track.X(1735) + 27, 1735);
      pushItem(2, 'scrap', track.X(1774) + 64, 1774);
      pushItem(3, 'scrap', track.X(1878) + 132, 1878);
      pushItem(4, 'scrap', track.X(1830) - 56, 1830);
      pushItem(5, 'scrap', track.X(1930) - 180, 1930);
      pushItem(6, 'ore',   track.X(1814) + 84, 1814, 0.35);
      pushItem(7, 'ore',   track.X(1952) + 106, 1952, 0.35);
      pushItem(8, 'ore',   track.X(2020) + 114, 2020, 0.85);
      pushItem(9, 'relic', track.X(2122) - 505, 2122);
      pushVp(1, 'Golden Meadow Overlook', track.X(2002) - 242, 2002, { scrap: 2, ore: 1 });
    } else {
      const tr0 = trails[0];
      const vpName = `${VP_PREFIX[seg.index % VP_PREFIX.length]} ${VP_SUFFIX[(seg.index * 3 + 1) % VP_SUFFIX.length]}`;

      if (seg.type === 'fields' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.25, 2));
        pushItem(2, 'scrap', ...sampleTrail(tr0, 0.55, -2));
        pushItem(3, 'scrap', ...sampleTrail(tr0, 0.80, 2));
        const [ox, oz] = sampleTrail(tr0, 0.5, seg.side * 28);
        pushItem(4, 'ore', ox, oz, 0.45);
      } else if (seg.type === 'grassland' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.22));
        pushItem(2, 'scrap', ...sampleTrail(tr0, 0.52));
        pushItem(3, 'ore',   ...sampleTrail(tr0, 0.78), 0.35);
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, `${vpName}`, vx, vz, { scrap: 2, ore: 1 });
      } else if (seg.type === 'forest' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.24));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.48), 0.45);
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.74));
        const [vx, vz] = sampleTrail(tr0, 0.56);
        pushVp(1, `${vpName}`, vx, vz, { scrap: 2, ore: 2 });
      } else if (seg.type === 'mountain' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.22));
        pushItem(2, 'relic', ...sampleTrail(tr0, 0.48));
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.74));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, `${vpName}`, vx, vz, { ore: 1, relic: 2 });
      } else if (seg.type === 'snowpass' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.22));
        pushItem(2, 'relic', ...sampleTrail(tr0, 0.50));
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.76));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, 'Glacier Pass Overlook', vx, vz, { ore: 1, relic: 2 });
      } else if (seg.type === 'badlands' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.24));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.52), 0.35);
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.78));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, 'Monument Butte Overlook', vx, vz, { ore: 2, relic: 1 });
      } else if (seg.type === 'coast' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.24));
        pushItem(2, 'relic', ...sampleTrail(tr0, 0.50));
        pushItem(3, 'scrap', ...sampleTrail(tr0, 0.76));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, 'Lighthouse Headland', vx, vz, { scrap: 2, relic: 2 });
      } else if (seg.type === 'marsh' && tr0) {
        pushItem(1, 'ore',   ...sampleTrail(tr0, 0.25), 0.6);
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.52), 0.85);
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.76));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, 'Cypress Marsh Crossing', vx, vz, { ore: 2, relic: 1 });
      } else if (seg.type === 'canyon' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.22));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.48), 0.35);
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.72));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, 'Redrock Mesa Overlook', vx, vz, { ore: 2, relic: 1 });
      } else if (seg.type === 'dam' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.20));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.46), 0.45);
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.68));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, 'Dam Powerhouse Gorge', vx, vz, { scrap: 2, relic: 2 });
      } else if (seg.type === 'lake' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.22));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.42), 0.4);
        pushItem(3, 'ore',   ...sampleTrail(tr0, 0.62), 0.7);
        pushItem(4, 'scrap', ...sampleTrail(tr0, 0.82));
        const [vx, vz] = sampleTrail(tr0, 0.52);
        pushVp(1, `${vpName}`, vx, vz, { scrap: 2, ore: 2 });
      } else if (seg.type === 'pine' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.22));
        pushItem(2, 'scrap', ...sampleTrail(tr0, 0.48));
        pushItem(3, 'ore',   ...sampleTrail(tr0, 0.66), 0.4);
        pushItem(4, 'scrap', ...sampleTrail(tr0, 0.84));
        const [vx, vz] = sampleTrail(tr0, 0.54);
        pushVp(1, `${vpName}`, vx, vz, { scrap: 2, ore: 1 });
      } else if (seg.type === 'tunnel' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.18));
        pushItem(2, 'relic', ...sampleTrail(tr0, 0.44));
        pushItem(3, 'relic', ...sampleTrail(tr0, 0.68));
        const [vx, vz] = sampleTrail(tr0, 0.52);
        pushVp(1, `${vpName}`, vx, vz, { scrap: 1, relic: 1 });
      } else if (seg.type === 'viaduct' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.20));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.44), 0.55);
        pushItem(3, 'ore',   ...sampleTrail(tr0, 0.58), 0.85);
        pushItem(4, 'relic', ...sampleTrail(tr0, 0.78));
        const [vx, vz] = sampleTrail(tr0, 0.34);
        pushVp(1, `${vpName}`, vx, vz, { ore: 2, relic: 1 });
      } else if (seg.type === 'river' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.25));
        pushItem(2, 'ore',   ...sampleTrail(tr0, 0.50), 0.75);
        pushItem(3, 'ore',   ...sampleTrail(tr0, 0.75), 0.45);
      } else if (seg.type === 'town' && tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.28));
        pushItem(2, 'scrap', ...sampleTrail(tr0, 0.72));
        const [vx, vz] = sampleTrail(tr0, 0.50);
        pushVp(1, `${vpName}`, vx, vz, { scrap: 2, ore: 1 });
      } else if (tr0) {
        pushItem(1, 'scrap', ...sampleTrail(tr0, 0.3 + r(1) * 0.4));
      }
    }

    // ---- Hard-to-Reach Apex Vaults (EVERY Vault demands at least 2 MAXED regular upgrades!) ----
    if (seg.type === 'lake') {
      const f = terrain.features(seg);
      const ix = f.cx - f.side * f.rx * 0.42;
      const iz = f.cz;
      pushVault(1, 'island', 'Sunken Island Apex Vault', ['snorkel', 'tires'], ix, iz, false);
    } else if (seg.type === 'tunnel') {
      const f = terrain.features(seg);
      const midZ = f.zt;
      const rx = track.X(midZ) + (seg.side || 1) * 42;
      pushVault(1, 'summit', 'Alpine Summit Apex Vault', ['lift', 'powertrain'], rx, midZ, false);
    } else if (seg.type === 'viaduct') {
      const f = terrain.features(seg);
      const mx = f.xv + (seg.side || 1) * 58;
      const mz = terrain.valleyRiverZ(seg, f, mx) + (seg.side || 1) * 20;
      pushVault(1, 'mire', 'Viaduct Mire Apex Vault', ['tires', 'snorkel'], mx, mz, false);
    } else if (seg.type === 'pine' && seg.index % 2 === 1) {
      const pz = seg.zc;
      const px = track.X(pz) + (seg.side || -1) * 440;
      pushVault(1, 'mist', 'Backcountry Mist Apex Vault', ['lightbar', 'lift'], px, pz, true);
    }

    entry = { items, viewpoints, vaults };
    cache.set(seg.index, entry);
    return entry;
  }

  /** Cast shadows only from the single largest crate mesh (avoids 24–46 tiny latches/straps rendering into 4 CSM cascades!). */
  function enableCast(obj) {
    let biggest = null;
    let maxVol = 0;
    obj.traverse((m) => {
      if (!m.isMesh || !m.geometry) return;
      m.castShadow = false;
      m.receiveShadow = true;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox;
      if (!bb) return;
      const vol = (bb.max.x - bb.min.x) * (bb.max.y - bb.min.y) * (bb.max.z - bb.min.z);
      if (vol > maxVol) { maxVol = vol; biggest = m; }
    });
    if (biggest) biggest.castShadow = true;
    return obj;
  }

  // ---- Unified Supply-Kit Textures & Shared Parts (Apex = Legendary Red/Blue Airdrop; Scrap/Ore/Relic = Normal Field Kits) ----
  function createSupplyCrateTexture({
    baseHex = '#b8251c', stripeHex = '#e2b238', title = 'APEX SUPPLY', sub = 'CORE · 1927', isApex = true,
  } = {}) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 512, 512);
    // Subtle corrugated horizontal stamped steel ribs
    for (let y = 56; y < 395; y += 38) {
      g.fillStyle = 'rgba(0,0,0,0.20)';
      g.fillRect(18, y, 476, 8);
      g.fillStyle = 'rgba(255,235,210,0.09)';
      g.fillRect(18, y + 8, 476, 5);
    }
    // Dark steel reinforcement frame border & corner rivets
    g.strokeStyle = '#24272c';
    g.lineWidth = 28;
    g.strokeRect(14, 14, 484, 484);
    g.fillStyle = stripeHex;
    for (const rx of [36, 476]) {
      for (const ry of [36, 150, 260, 370, 476]) {
        g.beginPath(); g.arc(rx, ry, 5, 0, Math.PI * 2); g.fill();
      }
    }
    // Bottom diagonal hazard caution stripe
    g.save();
    g.beginPath(); g.rect(28, 412, 456, 62); g.clip();
    g.fillStyle = stripeHex;
    g.fillRect(28, 412, 456, 62);
    g.fillStyle = '#1b1d22';
    for (let x = -40; x < 540; x += 48) {
      g.beginPath();
      g.moveTo(x, 474); g.lineTo(x + 24, 474); g.lineTo(x + 58, 412); g.lineTo(x + 34, 412);
      g.closePath(); g.fill();
    }
    g.restore();
    // Stenciled expedition supply markings
    g.fillStyle = 'rgba(252, 242, 214, 0.92)';
    g.font = 'bold 46px monospace';
    g.textAlign = 'center';
    g.fillText(title, 256, 172);
    g.fillStyle = stripeHex;
    g.font = 'bold 30px monospace';
    g.fillText(sub, 256, 218);
    if (isApex) {
      // Parachute airdrop emblem for legendary Apex supply drop
      g.strokeStyle = 'rgba(252, 238, 200, 0.85)';
      g.lineWidth = 5;
      g.beginPath(); g.arc(256, 306, 42, Math.PI, 0); g.stroke();
      g.beginPath();
      g.moveTo(214, 306); g.lineTo(256, 358);
      g.moveTo(256, 264); g.lineTo(256, 358);
      g.moveTo(298, 306); g.lineTo(256, 358);
      g.stroke();
      g.fillStyle = stripeHex;
      g.fillRect(242, 356, 28, 20);
    } else {
      // Compact stencil supply cross / crate icon for standard field supply kits
      g.strokeStyle = 'rgba(252, 242, 214, 0.78)';
      g.lineWidth = 5;
      g.strokeRect(210, 272, 92, 92);
      g.fillStyle = stripeHex;
      g.fillRect(248, 290, 16, 56);
      g.fillRect(228, 310, 56, 16);
    }
    for (let i = 0; i < 360; i++) {
      const sx = (i * 97) % 512, sy = (i * 53) % 512;
      g.fillStyle = i % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,235,205,0.06)';
      g.fillRect(sx, sy, 4 + (i % 9), 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  function createSmokePuffTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const blobs = [
      [64, 64, 48, 0.72], [46, 56, 32, 0.45], [82, 58, 30, 0.44],
      [58, 80, 32, 0.42], [74, 44, 28, 0.40],
    ];
    for (const [bx, by, br, a] of blobs) {
      const grad = g.createRadialGradient(bx, by, 2, bx, by, br);
      grad.addColorStop(0.0, `rgba(255, 255, 255, ${a})`);
      grad.addColorStop(0.55, `rgba(255, 255, 255, ${a * 0.45})`);
      grad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  }

  function createShineStarTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const core = g.createRadialGradient(64, 64, 1, 64, 64, 42);
    core.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    core.addColorStop(0.24, 'rgba(255, 242, 200, 0.78)');
    core.addColorStop(0.55, 'rgba(255, 224, 150, 0.18)');
    core.addColorStop(1.0, 'rgba(255, 224, 150, 0)');
    g.fillStyle = core;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255, 252, 240, 0.95)';
    for (const rot of [0, Math.PI / 2]) {
      g.save(); g.translate(64, 64); g.rotate(rot);
      g.beginPath();
      g.moveTo(-58, 0); g.quadraticCurveTo(0, -5, 58, 0);
      g.quadraticCurveTo(0, 5, -58, 0);
      g.fill();
      g.restore();
    }
    return new THREE.CanvasTexture(c);
  }

  function createShineVeilTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 128, 0, 0);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    grad.addColorStop(0.16, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 128);
    return new THREE.CanvasTexture(c);
  }

  function createLootRingTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 42, 128, 128, 124);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.06)');
    grad.addColorStop(0.62, 'rgba(255, 255, 255, 0.16)');
    grad.addColorStop(0.76, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.84, 'rgba(255, 255, 255, 0.35)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  const supplyCrateTex = createSupplyCrateTexture({ baseHex: '#b8251c', stripeHex: '#e2b238', title: 'APEX SUPPLY', sub: 'CORE · 1927', isApex: true });
  const smokePuffTex = createSmokePuffTexture();
  const shineStarTex = createShineStarTexture();
  const shineVeilTex = createShineVeilTexture();
  const lootRingTex = createLootRingTexture();

  // Normal-tier supply kit themes (compact field versions of the Apex Supply Drop, color-coded to HUD/map!)
  const NORMAL_KIT_SPEC = {
    scrap: {
      bodyMat: new THREE.MeshStandardMaterial({
        map: createSupplyCrateTexture({ baseHex: '#b85c1e', stripeHex: '#ffd166', title: 'FIELD KIT', sub: 'SCRAP PARTS', isApex: false }),
        roughness: 0.48, metalness: 0.38,
      }),
      tarpMat: new THREE.MeshStandardMaterial({ map: tex.canvasCloth, color: 0x4b3322, roughness: 0.78, metalness: 0.06 }),
      strapMat: new THREE.MeshStandardMaterial({ color: 0xf0a838, roughness: 0.58, metalness: 0.16 }),
      packMat: new THREE.MeshStandardMaterial({ color: 0xffa838, emissive: 0xe67c18, emissiveIntensity: 0.65, roughness: 0.28, metalness: 0.65 }),
      shineHex: 0xffb448,
      beaconHex: 0xff9a28,
    },
    ore: {
      bodyMat: new THREE.MeshStandardMaterial({
        map: createSupplyCrateTexture({ baseHex: '#2c5464', stripeHex: '#56cce0', title: 'SURVEY KIT', sub: 'RIVER ORE', isApex: false }),
        roughness: 0.48, metalness: 0.40,
      }),
      tarpMat: new THREE.MeshStandardMaterial({ map: tex.canvasCloth, color: 0x263f4e, roughness: 0.78, metalness: 0.06 }),
      strapMat: new THREE.MeshStandardMaterial({ color: 0x62b8ca, roughness: 0.62, metalness: 0.14 }),
      packMat: new THREE.MeshStandardMaterial({ color: 0x5ccae0, emissive: 0x2ca8c8, emissiveIntensity: 0.60, roughness: 0.28, metalness: 0.68 }),
      shineHex: 0x68dcf0,
      beaconHex: 0x50d4ee,
    },
    relic: {
      bodyMat: new THREE.MeshStandardMaterial({
        map: createSupplyCrateTexture({ baseHex: '#6c5024', stripeHex: '#ffe078', title: 'RELIC KIT', sub: 'ALPINE · 1927', isApex: false }),
        roughness: 0.44, metalness: 0.46,
      }),
      tarpMat: new THREE.MeshStandardMaterial({ map: tex.canvasCloth, color: 0x3a3428, roughness: 0.78, metalness: 0.06 }),
      strapMat: new THREE.MeshStandardMaterial({ color: 0xeec458, roughness: 0.54, metalness: 0.24 }),
      packMat: new THREE.MeshStandardMaterial({ color: 0xf4cf64, emissive: 0xdca02c, emissiveIntensity: 0.65, roughness: 0.24, metalness: 0.78 }),
      shineHex: 0xffe488,
      beaconHex: 0xffd258,
    },
    viewpoint: {
      bodyMat: new THREE.MeshStandardMaterial({
        map: createSupplyCrateTexture({ baseHex: '#2e5642', stripeHex: '#ffe07d', title: 'VIEWPOINT', sub: 'SURVEY DROP', isApex: true }),
        roughness: 0.44, metalness: 0.42,
      }),
      tarpMat: new THREE.MeshStandardMaterial({ map: tex.canvasCloth, color: 0x243c32, roughness: 0.76, metalness: 0.06 }),
      strapMat: new THREE.MeshStandardMaterial({ color: 0xf0cc64, roughness: 0.54, metalness: 0.22 }),
      packMat: new THREE.MeshStandardMaterial({ color: 0xffe27a, emissive: 0xe6b830, emissiveIntensity: 0.70, roughness: 0.22, metalness: 0.80 }),
      shineHex: 0xffe68a,
      beaconHex: 0xffdc64,
    },
  };

  // Shared cached geometries for compact Normal Supply Kits (keeps hundreds of world drops silky smooth!)
  const nkRunnerGeo = rbox(0.11, 0.08, 1.24, 0.012, 1);
  const nkPlankGeo  = rbox(1.26, 0.04, 0.20, 0.008, 1);
  const nkBoxGeo    = rbox(0.92, 0.68, 0.92, 0.024, 2);
  const nkCornerGeo = rbox(0.09, 0.71, 0.09, 0.012, 1);
  const nkStrapXGeo = rbox(0.06, 0.73, 0.96, 0.006, 1);
  const nkStrapZGeo = rbox(0.96, 0.73, 0.06, 0.006, 1);
  const nkBuckleGeo = rbox(0.08, 0.085, 0.03, 0.006, 1);
  const nkTarpGeo   = rbox(0.98, 0.16, 0.98, 0.036, 2);
  const nkRimGeo    = rbox(1.01, 0.04, 1.01, 0.010, 1);
  const nkBeaconGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.065, 12);
  const nkVeilGeo   = new THREE.CylinderGeometry(0.56, 0.88, 2.35, 16, 1, true);
  const nkRingGeo   = new THREE.PlaneGeometry(2.85, 2.85);

  // Shared cached geometries & materials for distinct 3D mechanical / expedition reward artifacts!
  const artGearHubGeo   = new THREE.CylinderGeometry(0.21, 0.21, 0.08, 16);
  artGearHubGeo.rotateX(Math.PI / 2);
  const artGearToothGeo = rbox(0.068, 0.088, 0.086, 0.010, 1);
  const artGearRingGeo  = new THREE.TorusGeometry(0.115, 0.026, 8, 16);
  const artWrenchBarGeo = rbox(0.54, 0.052, 0.042, 0.010, 1);
  const artWrenchJawGeo = new THREE.TorusGeometry(0.072, 0.022, 6, 12, Math.PI * 1.45);
  const artOreBaseGeo   = new THREE.DodecahedronGeometry(0.18, 0);
  const artCrystalGeo   = new THREE.CylinderGeometry(0.008, 0.068, 0.36, 6);
  const artRingOuterGeo = new THREE.TorusGeometry(0.24, 0.022, 8, 24);
  const artRingInnerGeo = new THREE.TorusGeometry(0.175, 0.018, 8, 20);
  const artCoreOctaGeo  = new THREE.OctahedronGeometry(0.095, 0);
  const artNeedleGeo    = new THREE.ConeGeometry(0.024, 0.28, 6);
  const artScope1Geo    = new THREE.CylinderGeometry(0.082, 0.070, 0.24, 14);
  artScope1Geo.rotateZ(Math.PI / 2);
  const artScope2Geo    = new THREE.CylinderGeometry(0.062, 0.052, 0.24, 14);
  artScope2Geo.rotateZ(Math.PI / 2);
  const artScope3Geo    = new THREE.CylinderGeometry(0.044, 0.036, 0.18, 14);
  artScope3Geo.rotateZ(Math.PI / 2);
  const artLensGeo      = new THREE.CylinderGeometry(0.068, 0.068, 0.025, 14);
  artLensGeo.rotateZ(Math.PI / 2);
  const artTurboScroll  = new THREE.TorusGeometry(0.24, 0.088, 10, 20);
  const artTurboFinGeo  = rbox(0.12, 0.042, 0.16, 0.008, 1);
  const artApexOrbGeo   = new THREE.SphereGeometry(0.145, 14, 10);
  const artApexGyroGeo  = new THREE.TorusGeometry(0.35, 0.024, 8, 28);
  const artApexPipeGeo  = new THREE.CylinderGeometry(0.058, 0.068, 0.32, 10);

  const matArtSteel     = new THREE.MeshStandardMaterial({ color: 0xb8c2cc, roughness: 0.30, metalness: 0.88 });
  const matArtOreRock   = new THREE.MeshStandardMaterial({ color: 0x26313a, roughness: 0.82, metalness: 0.25 });
  const matArtLens      = new THREE.MeshStandardMaterial({ color: 0x8ef2d8, emissive: 0x3ad8a8, emissiveIntensity: 1.4, roughness: 0.12, metalness: 0.35 });
  const matArtApexCore  = new THREE.MeshStandardMaterial({ color: 0xffa8ff, emissive: 0xd94cff, emissiveIntensity: 2.2, roughness: 0.16, metalness: 0.40 });

  /** Build a distinct sculpted 3D mechanical / expedition artifact that rises & spins out of each crate! */
  function buildRewardArtifact(kind, spec) {
    const g = new THREE.Group();
    if (kind === 'scrap') {
      // 1) Precision Brass & Steel Mechanical Spur Gear + Crossed Forged Wrench
      const gear = new THREE.Group();
      gear.add(new THREE.Mesh(artGearHubGeo, spec.packMat));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const tooth = new THREE.Mesh(artGearToothGeo, spec.packMat);
        tooth.position.set(Math.cos(a) * 0.235, Math.sin(a) * 0.235, 0);
        tooth.rotation.z = a;
        gear.add(tooth);
      }
      const collar = new THREE.Mesh(artGearRingGeo, matIronDark);
      collar.position.z = 0.032;
      const collarBack = new THREE.Mesh(artGearRingGeo, matIronDark);
      collarBack.position.z = -0.032;
      const nut = new THREE.Mesh(artCoreOctaGeo, matArtSteel);
      nut.scale.set(0.65, 0.65, 1.15);
      gear.add(collar, collarBack, nut);
      gear.position.set(-0.04, 0.04, 0.03);

      const wrench = new THREE.Group();
      wrench.add(new THREE.Mesh(artWrenchBarGeo, matArtSteel));
      for (const s of [-1, 1]) {
        const jaw = new THREE.Mesh(artWrenchJawGeo, matArtSteel);
        jaw.position.x = s * 0.29;
        jaw.rotation.z = s > 0 ? -Math.PI * 0.72 : Math.PI * 0.28;
        wrench.add(jaw);
      }
      wrench.rotation.z = 0.68;
      wrench.position.set(0.06, -0.04, -0.06);
      g.add(gear, wrench);
    } else if (kind === 'ore') {
      // 2) Glowing Faceted Cyan River-Ore Crystal Cluster sprouting from dark mineral rock
      const base = new THREE.Mesh(artOreBaseGeo, matArtOreRock);
      base.scale.set(1.25, 0.62, 1.15);
      base.position.y = -0.10;
      g.add(base);
      const spires = [
        [0.00, 0.10, 0.00, 0.06, 0.08, 1.25],
        [-0.12, 0.06, 0.06, -0.34, 0.28, 0.96],
        [0.13, 0.05, 0.04, 0.36, -0.22, 0.92],
        [0.02, 0.04, -0.12, -0.26, -0.32, 0.85],
        [-0.08, 0.02, -0.08, 0.42, 0.44, 0.76],
        [0.09, 0.01, 0.11, -0.45, -0.18, 0.72],
      ];
      for (const [x, y, z, rx, rz, sc] of spires) {
        const c = new THREE.Mesh(artCrystalGeo, spec.packMat);
        c.position.set(x, y, z);
        c.rotation.set(rx, x * 4, rz);
        c.scale.set(sc * 0.95, sc, sc * 0.95);
        g.add(c);
      }
    } else if (kind === 'relic') {
      // 3) Antique Golden Gimballed Expedition Astrolabe / Compass Relic
      const r1 = new THREE.Mesh(artRingOuterGeo, spec.packMat);
      const r2 = new THREE.Mesh(artRingOuterGeo, spec.packMat);
      r2.rotation.y = Math.PI / 2;
      const r3 = new THREE.Mesh(artRingInnerGeo, matBrass);
      r3.rotation.x = Math.PI / 2;
      const core = new THREE.Mesh(artCoreOctaGeo, spec.packMat);
      const nTop = new THREE.Mesh(artNeedleGeo, matArtSteel);
      nTop.position.y = 0.14;
      const nBot = new THREE.Mesh(artNeedleGeo, matBrass);
      nBot.rotation.z = Math.PI;
      nBot.position.y = -0.14;
      g.add(r1, r2, r3, core, nTop, nBot);
      g.rotation.z = 0.22;
    } else if (kind === 'viewpoint') {
      // 4) Telescoping 3-Stage Brass Naval Spyglass & Survey Gimbal
      const scope = new THREE.Group();
      const b1 = new THREE.Mesh(artScope1Geo, spec.packMat);
      b1.position.x = 0.16;
      const b2 = new THREE.Mesh(artScope2Geo, matBrass);
      b2.position.x = -0.05;
      const b3 = new THREE.Mesh(artScope3Geo, matArtSteel);
      b3.position.x = -0.22;
      const lens = new THREE.Mesh(artLensGeo, matArtLens);
      lens.position.x = 0.28;
      const ring = new THREE.Mesh(artGearRingGeo, matIronDark);
      ring.rotation.y = Math.PI / 2;
      ring.position.x = 0.04;
      scope.add(b1, b2, b3, lens, ring);
      scope.rotation.z = 0.44;
      const dial = new THREE.Mesh(artRingInnerGeo, spec.packMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.y = -0.14;
      g.add(scope, dial);
    } else {
      // 5) Legendary Apex Core: Twin-Turbo Gyroscopic Reactor Core (dark-titanium scroll + glowing violet orb + dual gold gyros)
      const scroll = new THREE.Mesh(artTurboScroll, matIronDark);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fin = new THREE.Mesh(artTurboFinGeo, matBrass);
        fin.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0);
        fin.rotation.z = a;
        g.add(fin);
      }
      const orb = new THREE.Mesh(artApexOrbGeo, matArtApexCore);
      const gyro1 = new THREE.Mesh(artApexGyroGeo, matGoldCoreCase);
      gyro1.rotation.set(0.65, 0.35, 0);
      const gyro2 = new THREE.Mesh(artApexGyroGeo, matGoldCoreCase);
      gyro2.rotation.set(-0.65, -0.35, Math.PI / 2);
      const pipeL = new THREE.Mesh(artApexPipeGeo, matArtSteel);
      pipeL.position.set(-0.24, -0.18, 0);
      pipeL.rotation.z = 0.65;
      const pipeR = new THREE.Mesh(artApexPipeGeo, matArtSteel);
      pipeR.position.set(0.24, -0.18, 0);
      pipeR.rotation.z = -0.65;
      g.add(scroll, orb, gyro1, gyro2, pipeL, pipeR);
      g.userData.gyro1 = gyro1;
      g.userData.gyro2 = gyro2;
    }
    return g;
  }

  // ---- Build Normal-Tier Grounded Expedition Supply Kit (Compact version of the Apex Supply Drop!) ----
  function buildItemMesh(node) {
    const spec = NORMAL_KIT_SPEC[node.kind] || NORMAL_KIT_SPEC.scrap;
    const group = new THREE.Group();
    group.rotation.y = node.yaw || 0;
    const crateRoot = new THREE.Group();

    // 1) Compact timber skid pallet grounded solidly on the terrain
    for (const rx of [-0.50, 0, 0.50]) {
      const r = new THREE.Mesh(nkRunnerGeo, matTimberPost);
      r.position.set(rx, 0.04, 0);
      crateRoot.add(r);
    }
    for (let i = -2; i <= 2; i++) {
      const p = new THREE.Mesh(nkPlankGeo, matOak);
      p.position.set(0, 0.095, i * 0.24);
      crateRoot.add(p);
    }

    // 2) Reinforced stenciled steel field supply crate + corner guards + straps + side handles
    const box = new THREE.Mesh(nkBoxGeo, spec.bodyMat);
    box.position.y = 0.455;
    crateRoot.add(box);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const corner = new THREE.Mesh(nkCornerGeo, matIronDark);
        corner.position.set(sx * 0.445, 0.455, sz * 0.445);
        crateRoot.add(corner);
      }
    }
    for (const s of [-0.26, 0.26]) {
      const sxMesh = new THREE.Mesh(nkStrapXGeo, spec.strapMat);
      sxMesh.position.set(s, 0.465, 0);
      const szMesh = new THREE.Mesh(nkStrapZGeo, spec.strapMat);
      szMesh.position.set(0, 0.465, s);
      const bkl = new THREE.Mesh(nkBuckleGeo, matBrass);
      bkl.position.set(s, 0.52, 0.485);
      crateRoot.add(sxMesh, szMesh, bkl);
    }
    for (const sx of [-1, 1]) {
      const h = new THREE.Mesh(handleGeo, matIronDark);
      h.scale.setScalar(0.82);
      h.rotation.y = Math.PI / 2;
      h.position.set(sx * 0.475, 0.47, 0);
      crateRoot.add(h);
    }

    // 3) Hinged compact tactical tarp lid + low-profile blinking LED beacon (springs open on pickup!)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.795, -0.47);
    const tarp = new THREE.Mesh(nkTarpGeo, spec.tarpMat);
    tarp.position.set(0, 0.075, 0.47);
    const rim = new THREE.Mesh(nkRimGeo, spec.strapMat);
    rim.position.set(0, 0.008, 0.47);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: spec.beaconHex, emissive: spec.beaconHex, emissiveIntensity: 1.8, roughness: 0.18,
    });
    const beacon = new THREE.Mesh(nkBeaconGeo, beaconMat);
    beacon.position.set(0, 0.185, 0.47);
    lidPivot.add(tarp, rim, beacon);
    crateRoot.add(lidPivot);

    // 4) Distinct sculpted 3D mechanical / expedition artifact that rises & spins out on pickup
    const innerPack = buildRewardArtifact(node.kind, spec);
    innerPack.position.set(0, 0.62, 0);
    innerPack.visible = false;
    crateRoot.add(innerPack);

    // 5) Subtle normal-tier Game-for-Peace supply shine (compact veil, pulsing ground ring & 4 twinkling star glints)
    const veilMat = new THREE.MeshBasicMaterial({
      map: shineVeilTex, color: spec.shineHex, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    });
    const shimmerVeil = new THREE.Mesh(nkVeilGeo, veilMat);
    shimmerVeil.position.y = 1.22;
    shimmerVeil.renderOrder = 2;

    const ringMat = new THREE.MeshBasicMaterial({
      map: lootRingTex, color: spec.shineHex, transparent: true, opacity: 0.44,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const lootRing = new THREE.Mesh(nkRingGeo, ringMat);
    lootRing.rotation.x = -Math.PI / 2;
    lootRing.position.y = 0.06;
    lootRing.renderOrder = 1;

    const glints = [];
    for (let i = 0; i < 4; i++) {
      const gMat = new THREE.SpriteMaterial({
        map: shineStarTex, color: spec.shineHex, transparent: true, opacity: 0.82,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const gs = new THREE.Sprite(gMat);
      gs.renderOrder = 4;
      group.add(gs);
      glints.push({
        sprite: gs, mat: gMat,
        angle: (i / 4) * Math.PI * 2,
        radius: 0.64 + (i % 2) * 0.16,
        speed: 2.0 + (i % 2) * 0.6,
        phase: i * 1.45,
      });
    }

    group.add(crateRoot, shimmerVeil, lootRing);
    enableCast(crateRoot);
    scene.add(group);
    return {
      node, isVp: false, isVault: false, group, crateRoot, lidPivot, innerPack,
      beaconMat, shimmerVeil, lootRing, glints,
      pulling: false, pullT: 0, startPos: new THREE.Vector3(),
    };
  }

  // ---- Build Scenic Viewpoint Supply Drop (unified tactical crate family, 1.15× scale + survey antenna & golden shine!) ----
  function buildViewpointMesh(vp) {
    const entry = buildItemMesh({ ...vp, kind: 'viewpoint' });
    entry.isVp = true;
    entry.crateRoot.scale.setScalar(1.15);
    // Compact radio survey antenna on the hinged lid so viewpoints stand out slightly above standard field kits
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.88, 6), matIronDark);
    antenna.position.set(0.24, 0.52, 0.47);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), entry.beaconMat);
    tip.position.set(0.24, 0.96, 0.47);
    entry.lidPivot.add(antenna, tip);
    entry.shimmerVeil.scale.set(1.18, 1.24, 1.18);
    entry.lootRing.scale.setScalar(1.18);
    return entry;
  }

  function spawnBurst(wx, wy, wz, colorHex, count = 12) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78 });
    const grp = new THREE.Group();
    const parts = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(sparkGeo, mat);
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 1.6 + Math.random() * 2.4;
      const vy = 1.8 + Math.random() * 2.6;
      grp.add(m);
      parts.push({ m, vx: Math.cos(ang) * spd, vy, vz: Math.sin(ang) * spd });
    }
    scene.add(grp);
    bursts.push({ grp, mat, parts, wx, wy, wz, t: 0, dur: 0.62 });
  }

  function rewardText(reward) {
    return Object.entries(reward || {})
      .filter(([, n]) => n > 0)
      .map(([k, n]) => `+${n} ${MATERIALS[k]?.short ?? k}`)
      .join(', ');
  }

  // ---- Build Grounded Expedition Airdrop Supply Drop (Legendary Apex Tier: red/blue strapped airdrop crate,
  // collapsed ripstop parachute & shroud lines, rising red signal-flare smoke plume & crisp golden loot shine!) ----
  const matSupplyBody = new THREE.MeshStandardMaterial({
    map: supplyCrateTex, roughness: 0.48, metalness: 0.38,
  });
  const matSupplyTarp = new THREE.MeshStandardMaterial({
    map: tex.canvasCloth, color: 0x1f4d82, roughness: 0.72, metalness: 0.08,
  });
  const matSupplyStrap = new THREE.MeshStandardMaterial({
    color: 0xe6b442, roughness: 0.58, metalness: 0.16,
  });
  const matChuteWhite = new THREE.MeshStandardMaterial({
    map: tex.canvasCloth, color: 0xe6decb, roughness: 0.86, side: THREE.DoubleSide,
  });
  const matChuteOrange = new THREE.MeshStandardMaterial({
    map: tex.canvasCloth, color: 0xd85828, roughness: 0.84, side: THREE.DoubleSide,
  });
  const matBeaconGlow = new THREE.MeshStandardMaterial({
    color: 0xffe48c, emissive: 0xffb428, emissiveIntensity: 2.8, roughness: 0.15,
  });
  const matFlareBurn = new THREE.MeshStandardMaterial({
    color: 0xff9466, emissive: 0xff3b18, emissiveIntensity: 3.6, roughness: 0.2,
  });
  const matGoldCoreCase = new THREE.MeshStandardMaterial({
    color: 0xe8bc52, emissive: 0xffb832, emissiveIntensity: 0.65, roughness: 0.24, metalness: 0.88,
  });
  const matShineVeil = new THREE.MeshBasicMaterial({
    map: shineVeilTex, color: 0xffdf7e, transparent: true, opacity: 0.44,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
  });
  const matLootRing = new THREE.MeshBasicMaterial({
    map: lootRingTex, color: 0xffd86b, transparent: true, opacity: 0.68,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });

  function makeCordBetween(p0, p1, radius, mat) {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, dir.length(), 5), mat);
    mesh.position.copy(p0).add(p1).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }

  function buildVaultMesh(vault) {
    const group = new THREE.Group();
    const crateRoot = new THREE.Group();

    // 1) Heavy Wooden & Steel Airdrop Skid Pallet grounded cleanly on terrain
    for (const rx of [-0.82, 0, 0.82]) {
      const runner = new THREE.Mesh(rbox(0.18, 0.12, 1.94, 0.015, 1), matTimberPost);
      runner.position.set(rx, 0.06, 0);
      crateRoot.add(runner);
    }
    for (let i = -3; i <= 3; i++) {
      const plank = new THREE.Mesh(rbox(1.98, 0.055, 0.24, 0.010, 1), matOak);
      plank.position.set(0, 0.145, i * 0.275);
      crateRoot.add(plank);
    }
    // Corner tie-down brackets on pallet
    for (const sx of [-0.94, 0.94]) {
      for (const sz of [-0.94, 0.94]) {
        const tie = new THREE.Mesh(rbox(0.14, 0.08, 0.14, 0.012, 1), matIronDark);
        tie.position.set(sx, 0.17, sz);
        crateRoot.add(tie);
      }
    }

    // 2) Iconic Expedition Red Steel Supply Crate (1.46 × 1.06 × 1.46 m) with corner armor, handles & crossed straps
    const crateBox = new THREE.Mesh(rbox(1.44, 1.04, 1.44, 0.032, 2), matSupplyBody);
    crateBox.position.y = 0.69;
    crateRoot.add(crateBox);

    // 4 heavy bolted dark-steel vertical corner bumpers + brass buckles
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const corner = new THREE.Mesh(rbox(0.13, 1.08, 0.13, 0.018, 1), matIronDark);
        corner.position.set(sx * 0.70, 0.69, sz * 0.70);
        crateRoot.add(corner);
      }
    }
    // Crossed heavy golden-tan webbing cargo straps cinching crate to pallet
    for (const s of [-0.40, 0.40]) {
      const strapX = new THREE.Mesh(rbox(0.085, 1.12, 1.50, 0.008, 1), matSupplyStrap);
      strapX.position.set(s, 0.71, 0);
      const strapZ = new THREE.Mesh(rbox(1.50, 1.12, 0.085, 0.008, 1), matSupplyStrap);
      strapZ.position.set(0, 0.71, s);
      const buckle = new THREE.Mesh(rbox(0.11, 0.12, 0.04, 0.008, 1), matBrass);
      buckle.position.set(s, 0.78, 0.75);
      crateRoot.add(strapX, strapZ, buckle);
    }
    // Heavy iron side carry handles
    for (const sx of [-1, 1]) {
      const h = new THREE.Mesh(handleGeo, matIronDark);
      h.rotation.y = Math.PI / 2;
      h.position.set(sx * 0.74, 0.72, 0);
      crateRoot.add(h);
    }

    // 3) Hinged Tactical Blue-Slate Tarp Lid + Homing Strobe Beacon (springs open on pickup!)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.21, -0.73);
    const tarpCap = new THREE.Mesh(rbox(1.54, 0.24, 1.54, 0.055, 2), matSupplyTarp);
    tarpCap.position.set(0, 0.11, 0.73);
    const tarpRim = new THREE.Mesh(rbox(1.58, 0.06, 1.58, 0.015, 1), matSupplyStrap);
    tarpRim.position.set(0, 0.01, 0.73);
    // Tactical homing transponder + stub radio antenna + pulsing golden beacon LED
    const beaconBox = new THREE.Mesh(rbox(0.28, 0.08, 0.24, 0.015, 1), matIronDark);
    beaconBox.position.set(0, 0.25, 0.73);
    const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.095, 14), matBeaconGlow.clone());
    beaconDome.position.set(0, 0.32, 0.73);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.65, 6), matIronDark);
    antenna.position.set(0.10, 0.56, 0.66);
    lidPivot.add(tarpCap, tarpRim, beaconBox, beaconDome, antenna);
    // 4 steel top parachute lifting rings
    for (const sx of [-0.66, 0.66]) {
      for (const sz of [0.08, 1.38]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12), matBrass);
        ring.position.set(sx, 0.24, sz);
        lidPivot.add(ring);
      }
    }
    crateRoot.add(lidPivot);

    // 4) Spinning Twin-Turbo Gyroscopic Apex Power Core tucked inside (rises smoothly out when crate pops open!)
    const coreCase = buildRewardArtifact('apex', null);
    coreCase.position.set(0, 0.92, 0);
    coreCase.scale.setScalar(1.32);
    coreCase.visible = false;
    crateRoot.add(coreCase);

    // 5) Collapsed Ripstop Parachute Canopy + 4 Nylon Shroud Cords draped naturally beside the pallet
    const chuteGrp = new THREE.Group();
    const chuteMounds = [
      [-1.78, 0.20, -0.78, 0.68, 0.26, 0.54, matChuteWhite, 0.25],
      [-2.18, 0.16, -0.32, 0.60, 0.22, 0.48, matChuteOrange, -0.40],
      [-1.56, 0.14, -1.28, 0.56, 0.20, 0.46, matChuteOrange, 0.72],
      [-2.22, 0.13, -1.04, 0.52, 0.18, 0.52, matChuteWhite, -0.15],
    ];
    for (const [cx, cy, cz, sx, sy, sz, mat, ry] of chuteMounds) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat);
      m.scale.set(sx, sy, sz);
      m.position.set(cx, cy, cz);
      m.rotation.y = ry;
      chuteGrp.add(m);
    }
    const chuteGather = new THREE.Vector3(-1.42, 0.24, -0.68);
    for (const [tx, tz] of [[-0.66, -0.65], [0.66, -0.65], [-0.66, 0.65], [0.66, 0.65]]) {
      chuteGrp.add(makeCordBetween(chuteGather, new THREE.Vector3(tx, 1.42, tz), 0.008, matRope));
    }
    crateRoot.add(chuteGrp);

    // 6) Active Signal Smoke Flare Canister beside the pallet + 32 Continuously Overlapping Billowing Red Smoke Puffs!
    const flareX = 1.24, flareZ = 0.92;
    const flareTube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.36, 10), matIronDark);
    flareTube.position.set(flareX, 0.18, flareZ);
    flareTube.rotation.z = -0.18;
    const flareTip = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.07, 10), matFlareBurn);
    flareTip.position.set(flareX + 0.03, 0.36, flareZ);
    crateRoot.add(flareTube, flareTip);
    crateRoot.scale.setScalar(1.22); // Heroic supply crate presence standing cleanly proud of tall grass!

    const smokePuffs = [];
    for (let i = 0; i < 32; i++) {
      const smMat = new THREE.SpriteMaterial({
        map: smokePuffTex,
        color: 0xe6442c,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(smMat);
      sp.renderOrder = 3;
      group.add(sp);
      smokePuffs.push({ sprite: sp, mat: smMat, phase: i / 32, seed: (i * 1.618) % 1 });
    }

    // 7) Signature "Game for Peace" Shining Supply Effects:
    //    - Soft tapering golden shimmer aura hugging the crate
    //    - Crisp pulsing golden loot-ring on the ground around the pallet
    //    - 10 crisp twinkling 4-point golden star glints orbiting & winking around the crate
    //    - Warm golden PointLight illuminating the crate & nearby terrain!
    const shimmerVeil = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.48, 2.95, 22, 1, true), matShineVeil.clone());
    shimmerVeil.position.y = 1.65;
    shimmerVeil.renderOrder = 2;

    const lootRing = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), matLootRing.clone());
    lootRing.rotation.x = -Math.PI / 2;
    lootRing.position.y = 0.08;
    lootRing.renderOrder = 1;

    const glints = [];
    for (let i = 0; i < 10; i++) {
      const gMat = new THREE.SpriteMaterial({
        map: shineStarTex,
        color: 0xffec9e,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const gs = new THREE.Sprite(gMat);
      gs.renderOrder = 4;
      group.add(gs);
      glints.push({
        sprite: gs, mat: gMat,
        angle: (i / 10) * Math.PI * 2,
        radius: 1.05 + (i % 3) * 0.28,
        yBase: 0.55 + (i % 4) * 0.42,
        speed: 2.1 + (i % 3) * 0.65,
        phase: i * 1.17,
      });
    }

    // Warm golden light is provided by the permanent pooled vaultLight (zero mid-drive WebGPU shader recompiles!)
    group.add(crateRoot, shimmerVeil, lootRing);
    enableCast(crateRoot);
    scene.add(group);
    return {
      node: vault, isVault: true, isVp: false, group, crateRoot, lidPivot, coreCase,
      beaconMat: beaconDome.material, shimmerVeil, lootRing,
      smokePuffs, glints, flareX, flareZ,
      pulling: false, pullT: 0, startPos: new THREE.Vector3(), lastHintAt: -100,
    };
  }

  function disposeEntry(entry) {
    scene.remove(entry.group);
    if (entry.beaconMat) entry.beaconMat.dispose();
    if (entry.shimmerVeil?.material) entry.shimmerVeil.material.dispose();
    if (entry.lootRing?.material) entry.lootRing.material.dispose();
    if (entry.smokePuffs) for (const sp of entry.smokePuffs) sp.mat.dispose();
    if (entry.glints) for (const gl of entry.glints) gl.mat.dispose();
    activeMeshes.delete(entry.node.id);
  }

  /** Deterministic 2D wilderness supply caches & scenic viewpoints per macro-region cell `(rx, rz)`. */
  function wildNodesFor(cell) {
    if (!cell || !cell.clearOfCorridor) return { items: [], viewpoints: [] };
    let entry = wildCache.get(cell.key);
    if (entry) return entry;
    const items = [];
    const viewpoints = [];
    const r = (k) => hashFloat(cell.rx * 92821 + cell.rz * 68917, k, 5171);

    // 1 Scenic Viewpoint per 2D wilderness region (fast-travel outpost once discovered!)
    let vpX = cell.cx + (r(1) - 0.5) * 320;
    let vpZ = cell.cz + (r(2) - 0.5) * 320;
    if (cell.peak) {
      // Place overlook on the dramatic upper shoulder of an alpine peak
      const ang = r(3) * Math.PI * 2;
      vpX = cell.peak.cx + Math.cos(ang) * cell.peak.radius * 0.24;
      vpZ = cell.peak.cz + Math.sin(ang) * cell.peak.radius * 0.24;
    } else if (cell.lake) {
      // Place overlook on the scenic bluff overlooking the 2D lake
      const ang = r(4) * Math.PI * 2;
      vpX = cell.lake.cx + Math.cos(ang) * cell.lake.rx * 1.24;
      vpZ = cell.lake.cz + Math.sin(ang) * cell.lake.rz * 1.24;
    }
    const vpY = terrain.height(vpX, vpZ, true);
    const vpWl = terrain.waterLevelAt(vpX, vpZ, vpY);
    if (vpWl === null || vpY > vpWl + 0.4) {
      const reward = cell.biome === 'alpine' ? { relic: 2 } : (cell.biome === 'lake' || cell.biome === 'wetland') ? { ore: 2 } : { scrap: 2 };
      viewpoints.push({
        id: `wvp:${cell.key}`,
        name: `${cell.name} Overlook`,
        x: vpX, y: vpY, z: vpZ,
        reward,
      });
    }

    // 3 Biome-matched supply caches scattered across the region
    const primaryKind = cell.biome === 'alpine' ? 'relic'
      : (cell.biome === 'lake' || cell.biome === 'wetland') ? 'ore' : 'scrap';
    const altKind = cell.biome === 'pine' ? 'relic' : cell.biome === 'moor' ? 'ore' : 'scrap';
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + r(10 + i) * 1.4;
      const dist = 160 + r(20 + i) * 360;
      let ix = cell.cx + Math.cos(ang) * dist;
      let iz = cell.cz + Math.sin(ang) * dist;
      if (cell.lake && Math.hypot((ix - cell.lake.cx) / cell.lake.rx, (iz - cell.lake.cz) / cell.lake.rz) < 1.15) {
        ix = cell.lake.cx + Math.cos(ang) * cell.lake.rx * 1.22;
        iz = cell.lake.cz + Math.sin(ang) * cell.lake.rz * 1.22;
      }
      const iy = terrain.height(ix, iz, true);
      const wl = terrain.waterLevelAt(ix, iz, iy);
      if (wl !== null && iy < wl + 0.15) continue;
      items.push({
        id: `wmat:${cell.key}:${i}`,
        kind: i === 2 ? altKind : primaryKind,
        x: ix, y: iy, z: iz,
      });
    }

    entry = { items, viewpoints };
    wildCache.set(cell.key, entry);
    return entry;
  }

  // ---- Per-frame sync, gentle cloth wind flutter & grounded auto-pickup ----
  function update(frame, vehicle) {
    const vx = vehicle.position.x, vy = vehicle.position.y, vz = vehicle.position.z;
    const t = frame.time;
    const dt = frame.dt;
    const wantedIds = new Set();

    for (const seg of layout.inRange(vz - VISIBLE_RANGE_Z, vz + VISIBLE_RANGE_Z)) {
      const { items, viewpoints, vaults } = nodesFor(seg);
      for (const item of items) {
        if (progression.collected.has(item.id) && !activeMeshes.get(item.id)?.pulling) continue;
        if (Math.hypot(item.x - vx, item.z - vz) > VISIBLE_RANGE_Z + 80) continue;
        wantedIds.add(item.id);
        if (!activeMeshes.has(item.id)) activeMeshes.set(item.id, buildItemMesh(item));
      }
      for (const vp of viewpoints) {
        if (progression.viewpoints.has(vp.id) && !activeMeshes.get(vp.id)?.pulling) continue;
        if (Math.hypot(vp.x - vx, vp.z - vz) > VISIBLE_RANGE_Z + 180) continue;
        wantedIds.add(vp.id);
        if (!activeMeshes.has(vp.id)) activeMeshes.set(vp.id, buildViewpointMesh(vp, false));
      }
      for (const vlt of vaults) {
        if (progression.vaults.has(vlt.id) && !activeMeshes.get(vlt.id)?.pulling) continue;
        if (Math.hypot(vlt.x - vx, vlt.z - vz) > VISIBLE_RANGE_Z + 280) continue;
        wantedIds.add(vlt.id);
        if (!activeMeshes.has(vlt.id)) activeMeshes.set(vlt.id, buildVaultMesh(vlt));
      }
    }

    // Stream 2D wilderness region caches & viewpoints anywhere on the infinite plane!
    if (regions) {
      const rPad = VISIBLE_RANGE_Z + 200;
      for (const cell of regions.cellsInBounds(vx - rPad, vx + rPad, vz - rPad, vz + rPad, 200)) {
        const { items, viewpoints } = wildNodesFor(cell);
        for (const item of items) {
          if (progression.collected.has(item.id) && !activeMeshes.get(item.id)?.pulling) continue;
          if (Math.hypot(item.x - vx, item.z - vz) > VISIBLE_RANGE_Z + 80) continue;
          wantedIds.add(item.id);
          if (!activeMeshes.has(item.id)) activeMeshes.set(item.id, buildItemMesh(item));
        }
        for (const vp of viewpoints) {
          if (progression.viewpoints.has(vp.id) && !activeMeshes.get(vp.id)?.pulling) continue;
          if (Math.hypot(vp.x - vx, vp.z - vz) > VISIBLE_RANGE_Z + 180) continue;
          wantedIds.add(vp.id);
          if (!activeMeshes.has(vp.id)) activeMeshes.set(vp.id, buildViewpointMesh(vp, false));
        }
      }
    }

    for (const [id, entry] of activeMeshes) {
      if (!wantedIds.has(id) && !entry.pulling) disposeEntry(entry);
    }

    let bestVaultDist = 140;
    let bestVaultLight = null;
    for (const entry of activeMeshes.values()) {
      const n = entry.node;
      const ny = seatedY(n);
      // Gentle natural wind flutter on cloth pennants
      if (entry.flag) {
        entry.flag.rotation.y = Math.sin(t * 3.4 + n.x * 0.3) * 0.24 + Math.sin(t * 6.8 + n.z * 0.2) * 0.08;
      }

      if (entry.isVault) {
        if (entry.pulling) {
          entry.pullT += dt / 1.38;
          if (entry.pullT >= 1) {
            disposeEntry(entry);
          } else {
            const p = entry.pullT;
            const openU = Math.min(1, p / 0.26);
            const openEase = 1 - Math.pow(1 - openU, 3);
            entry.group.position.set(n.x - (frame.originX || 0), ny, n.z - frame.originZ);
            // Pop hinged tactical tarp lid open & lift spinning Twin-Turbo Gyroscopic Apex Power Core out!
            entry.lidPivot.rotation.x = -2.05 * openEase;
            entry.coreCase.visible = true;
            entry.coreCase.position.y = 1.05 + openEase * 1.55 + Math.max(0, p - 0.26) * 0.55;
            entry.coreCase.rotation.y = p * 5.8;
            entry.coreCase.scale.setScalar(1.32 * (0.45 + 0.65 * openEase));
            if (entry.coreCase.userData.gyro1) entry.coreCase.userData.gyro1.rotation.z = p * 9.0;
            if (entry.coreCase.userData.gyro2) entry.coreCase.userData.gyro2.rotation.x = -p * 7.5;
            const fadeOut = p > 0.72 ? (1 - (p - 0.72) / 0.28) : 1;
            entry.crateRoot.scale.setScalar(1.22 * Math.max(0.02, fadeOut));
            entry.shimmerVeil.material.opacity = (0.75 * Math.sin(p * Math.PI)) * fadeOut;
            entry.shimmerVeil.scale.set(1 + p * 0.6, 1 + p * 0.8, 1 + p * 0.6);
            entry.lootRing.material.opacity = 0.85 * (1 - p);
            entry.lootRing.scale.setScalar(1 + p * 0.95);
            const vInt = (14.0 * Math.sin(p * Math.PI) + 3.0) * fadeOut;
            const dV = Math.hypot(vx - n.x, vz - n.z);
            if (dV < bestVaultDist) {
              bestVaultDist = dV;
              bestVaultLight = { x: n.x - (frame.originX || 0), y: ny + 1.85, z: n.z - frame.originZ, intensity: vInt };
            }
            for (const sp of entry.smokePuffs) sp.mat.opacity *= Math.max(0, 1 - dt * 5);
            for (const gl of entry.glints) {
              gl.sprite.position.y += dt * 2.4;
              gl.mat.opacity = Math.max(0, 0.95 * (1 - p));
            }
          }
          continue;
        }
        if (progression.vaults.has(n.id)) { disposeEntry(entry); continue; }
        entry.group.position.set(n.x - (frame.originX || 0), ny, n.z - frame.originZ);

        // 1) Rhythmic tactical homing strobe beacon on top of crate
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 5.2 + n.x * 0.1), 3);
        entry.beaconMat.emissiveIntensity = 1.1 + 4.4 * pulse;

        // 2) Continuous billowing red-orange signal flare smoke plume (32 overlapping puffs rising 18 m!)
        for (const sp of entry.smokePuffs) {
          const u = (sp.phase + t * 0.105) % 1;
          const h = 0.48 + u * 18.0;
          const windX = Math.pow(u, 1.35) * 3.8 + Math.sin(t * 0.85 + sp.seed * 6.28 + u * 4.2) * (0.22 + u * 0.72);
          const windZ = Math.pow(u, 1.35) * 1.9 + Math.cos(t * 0.70 + sp.seed * 6.28 + u * 3.6) * (0.18 + u * 0.58);
          sp.sprite.position.set(entry.flareX * 1.22 + windX, h, entry.flareZ * 1.22 + windZ);
          const sz = 1.15 + Math.pow(u, 0.78) * 3.6;
          sp.sprite.scale.set(sz, sz, 1);
          sp.mat.rotation = sp.seed * 6.28 + t * (sp.seed > 0.5 ? 0.28 : -0.24);
          const fadeIn = Math.min(1, u / 0.06);
          const fadeOut = Math.max(0, 1 - Math.max(0, (u - 0.52) / 0.48));
          sp.mat.opacity = 0.64 * fadeIn * fadeOut;
          // Rich crimson-red signal smoke rising into warm sunlit salmon haze
          sp.mat.color.setRGB(
            0.92 - u * 0.14,
            0.20 + u * 0.32,
            0.14 + u * 0.30,
          );
        }

        // 3) Crisp "Game for Peace" golden supply shine: veil shimmer, pulsing ground ring & twinkling star glints!
        entry.shimmerVeil.rotation.y = t * 0.42;
        entry.shimmerVeil.material.opacity = 0.24 + 0.12 * Math.sin(t * 2.6);
        const ringPulse = 0.5 + 0.5 * Math.sin(t * 2.4);
        entry.lootRing.scale.setScalar(0.95 + 0.12 * ringPulse);
        entry.lootRing.material.opacity = 0.56 + 0.28 * ringPulse;
        const vInt = 4.5 + 2.6 * ringPulse;
        const dVL = Math.hypot(vx - n.x, vz - n.z);
        if (dVL < bestVaultDist) {
          bestVaultDist = dVL;
          bestVaultLight = { x: n.x - (frame.originX || 0), y: ny + 1.85, z: n.z - frame.originZ, intensity: vInt };
        }
        for (const gl of entry.glints) {
          const a = gl.angle + t * 0.38;
          const lift = ((t * 0.30 + gl.phase) % 1);
          gl.sprite.position.set(
            Math.cos(a) * gl.radius,
            0.48 + lift * 2.45,
            Math.sin(a) * gl.radius,
          );
          const twinkle = Math.pow(Math.max(0, Math.sin(t * gl.speed + gl.phase)), 1.6);
          const env = Math.sin(lift * Math.PI);
          const s = 0.42 + 0.62 * twinkle * env;
          gl.sprite.scale.set(s, s, 1);
          gl.mat.opacity = 0.98 * twinkle * env;
        }

        const dist = Math.hypot(vx - n.x, vz - n.z);
        if (dist < 8.5 && Math.abs(vy - ny) < 6.5) {
          if (progression.claimVault(n.id, n.reward)) {
            entry.pulling = true;
            entry.pullT = 0;
            entry.startPos.set(n.x, ny, n.z);
            playChime('relic');
            spawnBurst(n.x, ny + 1.5, n.z, '#ffe078', 28);
            onNotify?.(`+1 APEX CORE · ${n.name}! Open Garage (U) → Apex Evolution`, 5.0);
          }
        } else if (dist < 95 && dist > 18 && t - entry.lastHintAt > 26) {
          entry.lastHintAt = t;
          onNotify?.(`${n.name} (${Math.round(dist)} m) · Recommended: ${n.req}`, 4.0);
        }
      } else if (entry.isVp) {
        if (entry.pulling) {
          entry.pullT += dt / 1.05;
          if (entry.pullT >= 1) {
            disposeEntry(entry);
          } else {
            const p = entry.pullT;
            const openU = Math.min(1, p / 0.26);
            const openEase = 1 - Math.pow(1 - openU, 3);
            entry.group.position.set(n.x - (frame.originX || 0), ny, n.z - frame.originZ);
            entry.lidPivot.rotation.x = -2.05 * openEase;
            entry.innerPack.visible = true;
            entry.innerPack.position.y = 0.78 + openEase * 1.26 + Math.max(0, p - 0.26) * 0.40;
            entry.innerPack.rotation.y = p * 5.4;
            entry.innerPack.scale.setScalar(0.45 + 0.72 * openEase);
            const fadeOut = p > 0.74 ? (1 - (p - 0.74) / 0.26) : 1;
            entry.crateRoot.scale.setScalar(1.15 * Math.max(0.02, fadeOut));
            entry.shimmerVeil.material.opacity = 0.52 * Math.sin(p * Math.PI) * fadeOut;
            entry.lootRing.material.opacity = 0.68 * (1 - p);
            entry.lootRing.scale.setScalar(1.18 + p * 0.85);
            for (const gl of entry.glints) {
              gl.sprite.position.y += dt * 2.0;
              gl.mat.opacity = Math.max(0, 0.90 * (1 - p));
            }
          }
          continue;
        }
        if (progression.viewpoints.has(n.id)) {
          disposeEntry(entry);
          continue;
        }
        entry.group.position.set(n.x - (frame.originX || 0), ny, n.z - frame.originZ);
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 4.4 + n.x * 0.25), 3);
        entry.beaconMat.emissiveIntensity = 1.0 + 3.2 * pulse;
        entry.shimmerVeil.rotation.y = t * 0.38;
        entry.shimmerVeil.material.opacity = 0.20 + 0.09 * Math.sin(t * 2.3 + n.z * 0.1);
        const rPulse = 0.5 + 0.5 * Math.sin(t * 2.2 + n.x * 0.15);
        entry.lootRing.scale.setScalar(1.14 + 0.10 * rPulse);
        entry.lootRing.material.opacity = 0.40 + 0.20 * rPulse;
        for (const gl of entry.glints) {
          const a = gl.angle + t * 0.34;
          const lift = ((t * 0.28 + gl.phase) % 1);
          gl.sprite.position.set(Math.cos(a) * gl.radius * 1.15, 0.38 + lift * 1.65, Math.sin(a) * gl.radius * 1.15);
          const twinkle = Math.pow(Math.max(0, Math.sin(t * gl.speed + gl.phase)), 1.8);
          const env = Math.sin(lift * Math.PI);
          const s = 0.28 + 0.40 * twinkle * env;
          gl.sprite.scale.set(s, s, 1);
          gl.mat.opacity = 0.92 * twinkle * env;
        }
        const dist = Math.hypot(vx - n.x, vz - n.z);
        if (dist < VIEWPOINT_RADIUS && Math.abs(vy - ny) < 5.5) {
          if (progression.discoverViewpoint(n.id, n.reward)) {
            entry.pulling = true;
            entry.pullT = 0;
            entry.startPos.set(n.x, ny, n.z);
            playChime('viewpoint');
            spawnBurst(n.x, ny + 1.5, n.z, 0xf2cf82, 16);
            onNotify?.(`Viewpoint · ${n.name} (${rewardText(n.reward)} · Fast Travel unlocked)`, 4.4);
          }
        }
      } else if (entry.pulling) {
        entry.pullT += dt / 1.00;
        if (entry.pullT >= 1) {
          disposeEntry(entry);
        } else {
          const p = entry.pullT;
          const openU = Math.min(1, p / 0.26);
          const openEase = 1 - Math.pow(1 - openU, 3);
          entry.group.position.set(n.x - (frame.originX || 0), ny, n.z - frame.originZ);
          entry.lidPivot.rotation.x = -2.05 * openEase;
          entry.innerPack.visible = true;
          entry.innerPack.position.y = 0.78 + openEase * 1.24 + Math.max(0, p - 0.26) * 0.40;
          entry.innerPack.rotation.y = p * 5.4;
          entry.innerPack.scale.setScalar(0.45 + 0.75 * openEase);
          const fadeOut = p > 0.74 ? (1 - (p - 0.74) / 0.26) : 1;
          entry.crateRoot.scale.setScalar(Math.max(0.02, fadeOut));
          entry.shimmerVeil.material.opacity = 0.48 * Math.sin(p * Math.PI) * fadeOut;
          entry.lootRing.material.opacity = 0.65 * (1 - p);
          entry.lootRing.scale.setScalar(1 + p * 0.72);
          for (const gl of entry.glints) {
            gl.sprite.position.y += dt * 1.8;
            gl.mat.opacity = Math.max(0, 0.85 * (1 - p));
          }
        }
      } else {
        // Seated solidly on the rendered ground/waterline with subtle beacon pulse & twinkling supply shine!
        entry.group.position.set(n.x - (frame.originX || 0), ny, n.z - frame.originZ);
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 4.2 + n.x * 0.25), 3);
        entry.beaconMat.emissiveIntensity = 0.9 + 2.8 * pulse;
        entry.shimmerVeil.rotation.y = t * 0.36;
        entry.shimmerVeil.material.opacity = 0.16 + 0.08 * Math.sin(t * 2.2 + n.z * 0.1);
        const rPulse = 0.5 + 0.5 * Math.sin(t * 2.1 + n.x * 0.15);
        entry.lootRing.scale.setScalar(0.95 + 0.09 * rPulse);
        entry.lootRing.material.opacity = 0.34 + 0.18 * rPulse;
        for (const gl of entry.glints) {
          const a = gl.angle + t * 0.32;
          const lift = ((t * 0.28 + gl.phase) % 1);
          gl.sprite.position.set(Math.cos(a) * gl.radius, 0.32 + lift * 1.38, Math.sin(a) * gl.radius);
          const twinkle = Math.pow(Math.max(0, Math.sin(t * gl.speed + gl.phase)), 1.8);
          const env = Math.sin(lift * Math.PI);
          const s = 0.24 + 0.36 * twinkle * env;
          gl.sprite.scale.set(s, s, 1);
          gl.mat.opacity = 0.88 * twinkle * env;
        }
        const dist = Math.hypot(vx - n.x, vz - n.z);
        if (dist < PICKUP_RADIUS && Math.abs(vy - ny) < 4.5) {
          if (progression.addMaterial(n.kind, 1, n.id)) {
            entry.pulling = true;
            entry.pullT = 0;
            entry.startPos.set(n.x, ny, n.z);
            const info = MATERIALS[n.kind];
            playChime(n.kind);
            spawnBurst(n.x, ny + 0.95, n.z, info.color, 16);
            onNotify?.(`+1 ${info.name}${progression.hasAnyAffordable() ? ' · Upgrade ready (U)' : ''}`, 2.8);
          }
        }
      }
    }

    if (vaultLight) {
      if (bestVaultLight) {
        vaultLight.position.set(bestVaultLight.x, bestVaultLight.y, bestVaultLight.z);
        vaultLight.intensity = bestVaultLight.intensity;
      } else {
        vaultLight.intensity = 0;
      }
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.t += dt;
      if (b.t >= b.dur) {
        scene.remove(b.grp);
        b.mat.dispose();
        bursts.splice(i, 1);
        continue;
      }
      const p = b.t / b.dur;
      b.grp.position.set(b.wx - (frame.originX || 0), b.wy, b.wz - frame.originZ);
      b.mat.opacity = (1 - p) * 0.78;
      for (const s of b.parts) {
        s.m.position.set(s.vx * b.t, s.vy * b.t - 4.2 * b.t * b.t, s.vz * b.t);
        s.m.scale.setScalar(1 - p * 0.8);
      }
    }
  }

  /** Uncollected material caches within `radius` m of (cx, cz) for minimap radar & full map. */
  function getRadarNodes(cx, cz, radius) {
    const out = [];
    for (const seg of layout.inRange(cz - radius - 200, cz + radius + 200)) {
      const { items } = nodesFor(seg);
      for (const item of items) {
        if (progression.collected.has(item.id)) continue;
        if (Math.hypot(item.x - cx, item.z - cz) <= radius) out.push(item);
      }
    }
    if (regions) {
      for (const cell of regions.cellsInBounds(cx - radius, cx + radius, cz - radius, cz + radius, 300)) {
        const { items } = wildNodesFor(cell);
        for (const item of items) {
          if (progression.collected.has(item.id)) continue;
          if (Math.hypot(item.x - cx, item.z - cz) <= radius) out.push(item);
        }
      }
    }
    return out;
  }

  /** Scenic viewpoints within z range [z0, z1] (and optional X bounds [x0, x1]) for minimap & Full Map Fast Travel. */
  function getViewpointsInRange(z0, z1, x0 = -Infinity, x1 = Infinity) {
    const out = [];
    for (const seg of layout.inRange(z0 - 200, z1 + 200)) {
      const { viewpoints } = nodesFor(seg);
      for (const vp of viewpoints) {
        if (vp.z >= z0 && vp.z <= z1 && vp.x >= x0 && vp.x <= x1) {
          out.push({ ...vp, discovered: progression.viewpoints.has(vp.id) });
        }
      }
    }
    if (regions && Number.isFinite(x0) && Number.isFinite(x1)) {
      for (const cell of regions.cellsInBounds(x0, x1, z0, z1, 300)) {
        const { viewpoints } = wildNodesFor(cell);
        for (const vp of viewpoints) {
          if (vp.z >= z0 && vp.z <= z1 && vp.x >= x0 && vp.x <= x1) {
            out.push({ ...vp, discovered: progression.viewpoints.has(vp.id) });
          }
        }
      }
    }
    return out;
  }

  /** Hard-to-reach Apex Vaults within z range [z0, z1] (for minimap & Full Map). */
  function getVaultsInRange(z0, z1, cx = 0, cz = 0, radarR = 180, isLegend = false) {
    const out = [];
    const hasMaxScanner = progression.isTrackMaxed('lightbar') || isLegend;
    for (const seg of layout.inRange(z0 - 200, z1 + 200)) {
      const { vaults } = nodesFor(seg);
      for (const v of vaults) {
        if (progression.vaults.has(v.id)) continue;
        if (v.z < z0 || v.z > z1) continue;
        if (v.hiddenUntilRadar && !hasMaxScanner) continue;
        const check = progression.checkVaultReqs(v.reqTracks);
        out.push({ ...v, unlocked: check.unlocked, reqSummary: check.summary, shortReq: check.shortReq });
      }
    }
    return out;
  }

  return { update, nodesFor, getRadarNodes, getViewpointsInRange, getVaultsInRange };
}
