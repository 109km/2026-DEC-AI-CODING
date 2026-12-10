// Expedition progression: biome materials, 5 terrain-focused upgrade tracks, live capabilities, and localStorage auto-save.
export const FOG_CELL = 160; // metres per fog-of-war map discovery cell

const SAVE_KEY = 'golden-line-jeep-save-v1';

export const MATERIALS = {
  scrap: { id: 'scrap', name: 'Scrap Parts', short: 'Scrap', color: '#e8b864', biome: 'Fields, Dirt Trails & Towns' },
  ore:   { id: 'ore',   name: 'River Ore',   short: 'Ore',   color: '#6ec4d8', biome: 'Rivers, Mud Basins & Valleys' },
  relic: { id: 'relic', name: 'Alpine Relic', short: 'Relic', color: '#f6dc88', biome: 'Steep Ridges & Mountain Peaks' },
  apex:  { id: 'apex',  name: 'Apex Core',   short: 'Apex',  color: '#f28cff', biome: 'Hard-to-Reach Apex Vaults (Islands, Summits, Mires)' },
};

export const APEX_UPGRADES = [
  {
    id: 'monster',
    name: 'Monster Truck Chassis',
    tag: '66" BKT TIRES · ROCKWELL',
    desc: 'Equips 66" chevron monster tires, Rockwell 2.5-ton planetary solid axles, helical coilovers, drop-steps, side-exit headers, +0.65 m wading & mud crush.',
    reqTracks: ['tires', 'lift'],
    cost: { apex: 1 },
  },
  {
    id: 'sixbysix',
    name: '6×6 Expedition Leviathan',
    tag: '6-WHEEL DRIVE · FLOAT',
    desc: 'Extends the chassis into a real 6×6 pickup with a 3rd driven solid axle, armored overland bed, chase rack & Sherp-style high-flotation lake crossing.',
    reqTracks: ['snorkel', 'tires'],
    cost: { apex: 1 },
  },
  {
    id: 'exocage',
    name: 'Exo-Cage & Twin-Turbo',
    tag: 'PRESS B · 165 KM/H',
    desc: 'Full 360° tubular Baja exo-roll-cage, sculpted twin hood turbo scoops & rear dust-light bar. Unlocks Twin-Turbo Overdrive (B) for blistering climbs.',
    reqTracks: ['powertrain', 'lift'],
    cost: { apex: 1 },
  },
  {
    id: 'stinger',
    name: 'Stinger Armor & 68m Grapple',
    tag: '68M WINCH · 2× REEL',
    desc: 'Stubby crawler stinger bullbar, low amber LED bar, outboard fog pods & recessed brass winch. Extends Winch (E) to 68 m at 2× reel speed.',
    reqTracks: ['lift', 'lightbar'],
    cost: { apex: 1 },
  },
  {
    id: 'legend',
    name: 'Golden Line 1927 Legend',
    tag: 'BAJA GOLD SPEC · 900M',
    desc: 'Gold forged beadlock wheels, twin vertical brass exhaust stacks, steel limb-riser cables, bolted hood armor, Baja chase lightbar & rock lights.',
    reqTracks: ['tires', 'lift', 'powertrain', 'snorkel', 'lightbar'],
    cost: { apex: 2 },
  },
];
export const APEX_BY_ID = Object.fromEntries(APEX_UPGRADES.map((a) => [a.id, a]));

export const PAINT_PRESETS = [
  { id: 'sarge',   name: 'Sarge Green',     hex: '#2d4a35', swatch: '#35583f' },
  { id: 'mojave',  name: 'Mojave Sand',     hex: '#a89068', swatch: '#baa278' },
  { id: 'hydro',   name: 'Hydro Blue',      hex: '#205688', swatch: '#2b6da8' },
  { id: 'fire',    name: 'Firecracker Red', hex: '#9c221e', swatch: '#be2c27' },
  { id: 'anvil',   name: 'Anvil Slate',     hex: '#48545c', swatch: '#5e6d78' },
  { id: 'bronze',  name: 'Heritage Bronze', hex: '#6e4e2e', swatch: '#8b653d' },
];

export const ROOF_PRESETS = [
  { id: 'ivory',    name: 'Classic Ivory',  hex: '#dcd6c4', swatch: '#e4decb' },
  { id: 'charcoal', name: 'Matte Charcoal', hex: '#282b2f', swatch: '#363a40' },
  { id: 'tan',      name: 'Safari Canvas',  hex: '#9e8c6c', swatch: '#b29f7d' },
  { id: 'match',    name: 'Body-Matched',   hex: null,      swatch: 'linear-gradient(135deg,#35583f,#8b653d)' },
];

export const UPGRADES = [
  {
    id: 'tires',
    name: 'Off-Road Tires',
    visual: 'Larger 35"–40" knobbly mud tires',
    levels: [
      { title: 'Stock 33" All-Terrain', desc: 'Balanced highway & light trail grip', cost: null },
      { title: '35" Mud-Terrain', desc: '+18% mud grip, +10% rock grip · taller tires', cost: { scrap: 3 } },
      { title: '37" Rock-Crawler', desc: '+36% mud grip, +22% rock grip · wide stance', cost: { scrap: 5, ore: 3 } },
      { title: '40" Expedition Bogger', desc: '+55% mud grip, +34% rock grip · unstoppable in deep bogs', cost: { scrap: 6, ore: 5, relic: 2 } },
    ],
  },
  {
    id: 'lift',
    name: 'Suspension Lift',
    visual: 'Higher lifted stance & coil springs',
    levels: [
      { title: 'Stock Rubicon Coils', desc: 'Factory off-road clearance', cost: null },
      { title: '2" Trail Lift', desc: '+10 cm ride height · steeper ridge clearance', cost: { scrap: 3 } },
      { title: '4" Long-Arm Lift', desc: '+20 cm ride height · visible heavy-duty lift coils', cost: { scrap: 4, ore: 3 } },
      { title: '6" Expedition Portal Lift', desc: '+30 cm ride height · tackles extreme rocky switchbacks', cost: { scrap: 5, ore: 4, relic: 3 } },
    ],
  },
  {
    id: 'powertrain',
    name: 'Powertrain & 4L',
    visual: 'Enhanced crawl torque & speed',
    levels: [
      { title: 'Stock 3.6L V6', desc: 'Standard 4H highway & 4L crawl torque', cost: null },
      { title: 'Tuned ECU & 4:1 Transfer', desc: '+18% hill-climb power & +8 km/h top speed', cost: { scrap: 4 } },
      { title: 'Supercharged V6 + Lockers', desc: '+35% climb power & +15 km/h top speed', cost: { scrap: 5, ore: 4 } },
      { title: 'Hemi 392 Expedition Build', desc: '+55% climb power & +23 km/h top speed', cost: { scrap: 6, ore: 5, relic: 3 } },
    ],
  },
  {
    id: 'snorkel',
    name: 'Raised Snorkel',
    visual: 'A-pillar intake mounted on Jeep',
    levels: [
      { title: 'Factory Intake', desc: 'Safe water fording up to 0.45 m', cost: null },
      { title: 'A-Pillar Trail Snorkel', desc: 'Ford rivers & shallows up to 0.78 m · visible snorkel', cost: { scrap: 3, ore: 3 } },
      { title: 'Sealed Deep-Ford Snorkel', desc: 'Hood-deep crossings up to 1.05 m · cyclone roof head', cost: { scrap: 4, ore: 5, relic: 2 } },
    ],
  },
  {
    id: 'lightbar',
    name: 'Lightbar & Scanner',
    visual: 'Roof LED bar (L) + wider radar',
    levels: [
      { title: 'Stock Headlights', desc: '180 m minimap material radar', cost: null },
      { title: 'Roof LED Lightbar + Radar', desc: '320 m radar · press L to toggle roof LED lightbar', cost: { scrap: 3, ore: 2 } },
      { title: 'Expedition Array + Scanner', desc: '500 m radar · high-output night floodlight', cost: { scrap: 4, ore: 4, relic: 2 } },
    ],
  },
];

export const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

export function createProgression() {
  const listeners = new Set();

  const data = {
    materials: { scrap: 0, ore: 0, relic: 0, apex: 0 },
    levels: { tires: 0, lift: 0, powertrain: 0, snorkel: 0, lightbar: 0 },
    apexUnlocked: new Set(),
    apexEquipped: new Set(),
    vaults: new Set(),
    collected: new Set(),
    viewpoints: new Set(),
    towns: new Set(),
    explored: new Set(),          // "fx,fz" fog-of-war cells (160 m × 160 m)
    discoveredRegions: new Set(), // "rx,rz" named 2D wilderness regions
    highBeam: false,
    lightbarOn: false,
    savedPose: null, // { x, z, yaw }
    style: { paint: 'sarge', roof: 'ivory', plate: 'GL · 1927' },
    stats: {
      distanceKm: 0,
      offroadKm: 0,
      maxElevM: 0,
      deepestFordM: 0,
      contractsDone: 0,
    },
  };

  function computeCapabilities() {
    const lv = data.levels;
    const isMonster    = data.apexEquipped.has('monster');
    const isSixBySix   = data.apexEquipped.has('sixbysix');
    const isAmphibious = isSixBySix;
    const hasExocage   = data.apexEquipped.has('exocage');
    const hasStinger   = data.apexEquipped.has('stinger');
    const isLegend     = data.apexEquipped.has('legend');
    const baseTireScale = [1.0, 1.08, 1.16, 1.24][lv.tires] ?? 1.0;
    const baseTireWidth = [1.0, 1.12, 1.24, 1.36][lv.tires] ?? 1.0;
    const baseLift      = [0, 0.10, 0.20, 0.30][lv.lift] ?? 0;
    const baseFord      = [0.45, 0.78, 1.05][lv.snorkel] ?? 0.45;
    return {
      mudGripBonus: ([0, 0.18, 0.36, 0.55][lv.tires] ?? 0) + (isMonster ? 0.38 : 0) + (isSixBySix ? 0.30 : 0) + (isLegend ? 0.20 : 0),
      rockGripBonus: ([0, 0.10, 0.22, 0.34][lv.tires] ?? 0) + ([0, 0.08, 0.16, 0.25][lv.lift] ?? 0) + (isMonster ? 0.32 : 0) + (isSixBySix ? 0.24 : 0) + (hasExocage ? 0.22 : 0),
      climbPowerBonus: ([0, 0.18, 0.35, 0.55][lv.powertrain] ?? 0) + (isMonster ? 0.35 : 0) + (isSixBySix ? 0.25 : 0) + (hasExocage ? 0.28 : 0),
      topSpeedBonus: ([0, 3.2, 6.2, 9.2][lv.powertrain] ?? 0) + (hasExocage ? 4.5 : 0) + (isLegend ? 3.5 : 0),
      maxFordDepth: isSixBySix ? 99.0 : (baseFord + (isMonster ? 0.65 : 0)),
      maxClimbSlope: 1.18 + ([0, 0.12, 0.24, 0.38][lv.lift] ?? 0) + ([0, 0.04, 0.09, 0.14][lv.tires] ?? 0)
        + (isMonster ? 0.45 : 0) + (isSixBySix ? 0.28 : 0) + (hasExocage ? 0.38 : 0),
      radarRadius: isLegend ? 900 : ([180, 320, 500][lv.lightbar] ?? 180),
      winchRange: hasStinger ? 68 : 29,
      winchSpeed: hasStinger ? 10.6 : 5.4,
      // 3D Visual parameters applied directly to the Jeep mesh
      tireLevel: lv.tires,
      liftLevel: lv.lift,
      powertrainLevel: lv.powertrain,
      tireScale: isMonster ? 1.62 : baseTireScale,
      tireWidthScale: isMonster ? 1.72 : baseTireWidth,
      trackExtra: isMonster ? 0.25 : 0,
      liftHeight: isMonster ? (0.48 + baseLift * 0.35) : baseLift,
      snorkelLevel: lv.snorkel,
      lightbarLevel: lv.lightbar,
      highBeam: data.highBeam,
      lightbarOn: lv.lightbar > 0 && data.lightbarOn,
      // Apex Evolution flags
      isMonster,
      isSixBySix,
      isAmphibious,
      hasExocage,
      hasStinger,
      isLegend,
    };
  }

  let capabilities = computeCapabilities();

  function notify(reason = 'change') {
    capabilities = computeCapabilities();
    for (const fn of listeners) fn(reason, api);
  }

  function save(pose = null) {
    if (pose) data.savedPose = pose;
    try {
      const payload = {
        v: 1,
        materials: data.materials,
        levels: data.levels,
        apexUnlocked: [...data.apexUnlocked],
        apexEquipped: [...data.apexEquipped],
        vaults: [...data.vaults],
        collected: [...data.collected],
        viewpoints: [...data.viewpoints],
        towns: [...data.towns],
        explored: [...data.explored],
        discoveredRegions: [...data.discoveredRegions],
        highBeam: data.highBeam,
        lightbarOn: data.lightbarOn,
        pose: data.savedPose,
        style: data.style,
        stats: data.stats,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {}
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const p = JSON.parse(raw);
      if (!p || p.v !== 1) return false;
      for (const k of ['scrap', 'ore', 'relic', 'apex']) {
        if (typeof p.materials?.[k] === 'number') data.materials[k] = Math.max(0, Math.floor(p.materials[k]));
      }
      for (const u of UPGRADES) {
        const v = p.levels?.[u.id];
        if (typeof v === 'number') data.levels[u.id] = Math.max(0, Math.min(u.levels.length - 1, Math.floor(v)));
      }
      const mapApex = (id) => (id === 'amphibious' ? 'sixbysix' : id);
      if (Array.isArray(p.apexUnlocked)) p.apexUnlocked.forEach((raw) => { const id = mapApex(raw); if (APEX_BY_ID[id]) data.apexUnlocked.add(id); });
      if (Array.isArray(p.apexEquipped)) p.apexEquipped.forEach((raw) => { const id = mapApex(raw); if (APEX_BY_ID[id] && data.apexUnlocked.has(id)) data.apexEquipped.add(id); });
      if (Array.isArray(p.vaults)) p.vaults.forEach((id) => data.vaults.add(id));
      if (Array.isArray(p.collected)) p.collected.forEach((id) => data.collected.add(id));
      if (Array.isArray(p.viewpoints)) p.viewpoints.forEach((id) => data.viewpoints.add(id));
      if (Array.isArray(p.towns)) p.towns.forEach((id) => data.towns.add(id));
      if (Array.isArray(p.explored)) p.explored.forEach((k) => data.explored.add(k));
      if (Array.isArray(p.discoveredRegions)) p.discoveredRegions.forEach((k) => data.discoveredRegions.add(k));
      data.highBeam = !!p.highBeam;
      data.lightbarOn = !!p.lightbarOn;
      if (p.pose && Number.isFinite(p.pose.x) && Number.isFinite(p.pose.z)) {
        data.savedPose = { x: p.pose.x, z: p.pose.z, yaw: p.pose.yaw || 0 };
      }
      if (p.style && typeof p.style === 'object') {
        if (PAINT_PRESETS.some((c) => c.id === p.style.paint)) data.style.paint = p.style.paint;
        if (ROOF_PRESETS.some((r) => r.id === p.style.roof)) data.style.roof = p.style.roof;
        if (typeof p.style.plate === 'string' && p.style.plate.trim()) data.style.plate = p.style.plate.trim().slice(0, 10);
      }
      if (p.stats && typeof p.stats === 'object') {
        for (const k of ['distanceKm', 'offroadKm', 'maxElevM', 'deepestFordM', 'contractsDone']) {
          if (typeof p.stats[k] === 'number' && Number.isFinite(p.stats[k])) data.stats[k] = Math.max(0, p.stats[k]);
        }
      }
      capabilities = computeCapabilities();
      return true;
    } catch {
      return false;
    }
  }

  function canAfford(cost) {
    if (!cost) return false;
    for (const [k, need] of Object.entries(cost)) {
      if ((data.materials[k] ?? 0) < need) return false;
    }
    return true;
  }

  function canUpgrade(id) {
    const def = UPGRADE_BY_ID[id];
    if (!def) return false;
    const lv = data.levels[id] ?? 0;
    const next = def.levels[lv + 1];
    return !!next && canAfford(next.cost);
  }

  const SHORT_TRACK = {
    tires: 'Tires', lift: 'Lift', powertrain: 'Powertrain', snorkel: 'Snorkel', lightbar: 'Scanner',
  };

  function checkApexReqs(id) {
    const def = APEX_BY_ID[id];
    const reqs = def?.reqTracks ?? [];
    const parts = reqs.map((tid) => {
      const u = UPGRADE_BY_ID[tid];
      const maxLv = u ? u.levels.length - 1 : 2;
      const lv = data.levels[tid] ?? 0;
      return { id: tid, label: SHORT_TRACK[tid] ?? tid, lv, maxLv, ok: lv >= maxLv };
    });
    const met = parts.every((p) => p.ok);
    return { met, parts };
  }

  function canUnlockApex(id) {
    const def = APEX_BY_ID[id];
    return !!(def && !data.apexUnlocked.has(id) && canAfford(def.cost) && checkApexReqs(id).met);
  }

  function hasAnyAffordable() {
    return UPGRADES.some((u) => canUpgrade(u.id)) || APEX_UPGRADES.some((a) => canUnlockApex(a.id));
  }

  function unlockApex(id) {
    const def = APEX_BY_ID[id];
    if (!def || data.apexUnlocked.has(id) || !canAfford(def.cost) || !checkApexReqs(id).met) return null;
    for (const [k, need] of Object.entries(def.cost)) data.materials[k] -= need;
    data.apexUnlocked.add(id);
    data.apexEquipped.add(id);
    notify('apex');
    save();
    return def;
  }

  function toggleApex(id) {
    if (!data.apexUnlocked.has(id)) return false;
    if (data.apexEquipped.has(id)) data.apexEquipped.delete(id);
    else data.apexEquipped.add(id);
    notify('apex');
    save();
    return data.apexEquipped.has(id);
  }

  function isTrackMaxed(id) {
    const def = UPGRADE_BY_ID[id];
    if (!def) return false;
    return (data.levels[id] ?? 0) >= def.levels.length - 1;
  }

  function maxedTrackCount() {
    let n = 0;
    for (const u of UPGRADES) if (isTrackMaxed(u.id)) n++;
    return n;
  }

  /**
   * Verify whether the player satisfies an Apex Vault's strict 2-MAX regular upgrade requirement.
   * Every Apex Vault demands at least 2 specific regular upgrades maxed out!
   */
  function checkVaultReqs(reqTracks = []) {
    const parts = reqTracks.map((id) => {
      const def = UPGRADE_BY_ID[id];
      const maxLv = def ? def.levels.length - 1 : 2;
      const lv = data.levels[id] ?? 0;
      const ok = lv >= maxLv;
      return { id, label: SHORT_TRACK[id] ?? id, lv, maxLv, ok };
    });
    const unlocked = parts.length >= 2 && parts.every((p) => p.ok);
    const summary = parts.map((p) => `${p.label} ${p.ok ? 'MAX ✓' : `Lv ${p.lv}/${p.maxLv}`}`).join(' · ');
    const shortReq = parts.map((p) => `${p.label} MAX`).join(' + ');
    return { unlocked, parts, summary, shortReq };
  }

  function claimVault(id, reward = { apex: 1 }) {
    if (data.vaults.has(id)) return false;
    data.vaults.add(id);
    for (const [k, amt] of Object.entries(reward)) {
      if (k in data.materials) data.materials[k] += amt;
    }
    notify('vault');
    save();
    return true;
  }

  function installUpgrade(id) {
    const def = UPGRADE_BY_ID[id];
    if (!def) return null;
    const lv = data.levels[id] ?? 0;
    const next = def.levels[lv + 1];
    if (!next || !canAfford(next.cost)) return null;
    for (const [k, need] of Object.entries(next.cost)) data.materials[k] -= need;
    data.levels[id] = lv + 1;
    // Automatically switch high beam + roof lightbar on when first installed so the player sees it immediately!
    if (id === 'lightbar' && data.levels[id] === 1) {
      data.highBeam = true;
      data.lightbarOn = true;
    }
    notify('upgrade');
    save();
    return { id, level: data.levels[id], spec: next };
  }

  function addMaterial(kind, amount = 1, nodeId = null) {
    if (!(kind in data.materials)) return false;
    if (nodeId && data.collected.has(nodeId)) return false;
    if (nodeId) data.collected.add(nodeId);
    data.materials[kind] += amount;
    notify('collect');
    save();
    return true;
  }

  function discoverViewpoint(id, reward) {
    if (data.viewpoints.has(id)) return false;
    data.viewpoints.add(id);
    if (reward) {
      for (const [k, amt] of Object.entries(reward)) {
        if (k in data.materials) data.materials[k] += amt;
      }
    }
    notify('viewpoint');
    save();
    return true;
  }

  function discoverTown(segIndex) {
    if (data.towns.has(segIndex)) return false;
    data.towns.add(segIndex);
    notify('town');
    save();
    return true;
  }

  /**
   * Cycle vehicle headlight / distance-light mode:
   * - Stock Jeep (lightbar Lv 0): 'low' (Auto Dipped) <-> 'high' (High Beam / Distance Light)
   * - Upgraded Jeep (lightbar Lv >= 1): 'low' -> 'high' -> 'led' (High Beam + Roof LED Lightbar) -> 'low'
   */
  function cycleLights() {
    if (data.levels.lightbar <= 0) {
      data.highBeam = !data.highBeam;
      data.lightbarOn = false;
    } else if (!data.highBeam && !data.lightbarOn) {
      data.highBeam = true;
      data.lightbarOn = false;
    } else if (data.highBeam && !data.lightbarOn) {
      data.highBeam = true;
      data.lightbarOn = true;
    } else {
      data.highBeam = false;
      data.lightbarOn = false;
    }
    notify('lights');
    save();
    return lightMode();
  }

  function lightMode() {
    if (data.levels.lightbar > 0 && data.lightbarOn) return 'led';
    return data.highBeam ? 'high' : 'low';
  }

  function toggleLightbar() {
    return cycleLights();
  }

  function setStyle(patch = {}) {
    let changed = false;
    if (patch.paint && PAINT_PRESETS.some((c) => c.id === patch.paint) && data.style.paint !== patch.paint) {
      data.style.paint = patch.paint;
      changed = true;
    }
    if (patch.roof && ROOF_PRESETS.some((r) => r.id === patch.roof) && data.style.roof !== patch.roof) {
      data.style.roof = patch.roof;
      changed = true;
    }
    if (typeof patch.plate === 'string') {
      const clean = (patch.plate.trim() || 'GL · 1927').toUpperCase().slice(0, 10);
      if (data.style.plate !== clean) {
        data.style.plate = clean;
        changed = true;
      }
    }
    if (changed) {
      notify('style');
      save();
    }
    return data.style;
  }

  function resolveStyleColors() {
    const paint = PAINT_PRESETS.find((c) => c.id === data.style.paint) ?? PAINT_PRESETS[0];
    const roof = ROOF_PRESETS.find((r) => r.id === data.style.roof) ?? ROOF_PRESETS[0];
    return {
      paintHex: paint.hex,
      roofHex: roof.hex ?? paint.hex,
      plate: data.style.plate,
    };
  }

  function recordTelemetry({ distM = 0, offroad = false, elevM = 0, fordDepthM = 0 } = {}) {
    if (distM > 0 && distM < 50) {
      data.stats.distanceKm += distM / 1000;
      if (offroad) data.stats.offroadKm += distM / 1000;
    }
    if (elevM > data.stats.maxElevM) data.stats.maxElevM = elevM;
    if (fordDepthM > data.stats.deepestFordM) data.stats.deepestFordM = fordDepthM;
  }

  function recordContractDone(reward = {}) {
    data.stats.contractsDone += 1;
    for (const [k, amt] of Object.entries(reward)) {
      if (k in data.materials) data.materials[k] += amt;
    }
    notify('contract');
    save();
  }

  let lastFogSaveAt = 0;
  function revealArea(wx, wz, radius = 340) {
    const rCells = Math.ceil(radius / FOG_CELL);
    const cx0 = Math.floor(wx / FOG_CELL);
    const cz0 = Math.floor(wz / FOG_CELL);
    const r2 = radius * radius;
    let added = 0;
    for (let dx = -rCells; dx <= rCells; dx++) {
      for (let dz = -rCells; dz <= rCells; dz++) {
        const mx = (cx0 + dx + 0.5) * FOG_CELL;
        const mz = (cz0 + dz + 0.5) * FOG_CELL;
        if ((mx - wx) * (mx - wx) + (mz - wz) * (mz - wz) > r2) continue;
        const key = `${cx0 + dx},${cz0 + dz}`;
        if (!data.explored.has(key)) {
          data.explored.add(key);
          added++;
        }
      }
    }
    if (added > 0 && performance.now() - lastFogSaveAt > 12000) {
      lastFogSaveAt = performance.now();
      save();
    }
    return added;
  }

  function isExplored(wx, wz) {
    return data.explored.has(`${Math.floor(wx / FOG_CELL)},${Math.floor(wz / FOG_CELL)}`);
  }

  function discoverRegion(regionKey) {
    if (!regionKey || regionKey === 'corridor' || data.discoveredRegions.has(regionKey)) return false;
    data.discoveredRegions.add(regionKey);
    notify('region');
    save();
    return true;
  }

  function exploredKm2() {
    return (data.explored.size * FOG_CELL * FOG_CELL) / 1e6;
  }

  function reset() {
    data.materials = { scrap: 0, ore: 0, relic: 0, apex: 0 };
    data.levels = { tires: 0, lift: 0, powertrain: 0, snorkel: 0, lightbar: 0 };
    data.apexUnlocked.clear();
    data.apexEquipped.clear();
    data.vaults.clear();
    data.collected.clear();
    data.viewpoints.clear();
    data.towns.clear();
    data.explored.clear();
    data.discoveredRegions.clear();
    data.highBeam = false;
    data.lightbarOn = false;
    data.savedPose = null;
    data.style = { paint: 'sarge', roof: 'ivory', plate: 'GL · 1927' };
    data.stats = {
      distanceKm: 0, offroadKm: 0, maxElevM: 0, deepestFordM: 0, contractsDone: 0,
    };
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    notify('reset');
  }

  const loaded = load();

  const api = {
    get materials() { return data.materials; },
    get levels() { return data.levels; },
    get apexUnlocked() { return data.apexUnlocked; },
    get apexEquipped() { return data.apexEquipped; },
    get vaults() { return data.vaults; },
    get collected() { return data.collected; },
    get viewpoints() { return data.viewpoints; },
    get towns() { return data.towns; },
    get explored() { return data.explored; },
    get discoveredRegions() { return data.discoveredRegions; },
    get style() { return data.style; },
    get stats() { return data.stats; },
    get capabilities() { return capabilities; },
    get savedPose() { return data.savedPose; },
    get loadedFromSave() { return loaded; },
    canAfford,
    canUpgrade,
    hasAnyAffordable,
    installUpgrade,
    unlockApex,
    toggleApex,
    isApexUnlocked: (id) => data.apexUnlocked.has(id),
    isApexEquipped: (id) => data.apexEquipped.has(id),
    checkApexReqs,
    canUnlockApex,
    isTrackMaxed,
    maxedTrackCount,
    checkVaultReqs,
    claimVault,
    addMaterial,
    discoverViewpoint,
    discoverTown,
    revealArea,
    isExplored,
    discoverRegion,
    exploredKm2,
    cycleLights,
    lightMode,
    toggleLightbar,
    setStyle,
    resolveStyleColors,
    recordTelemetry,
    recordContractDone,
    save,
    reset,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  return api;
}
