import * as THREE from 'three';

const floorTexCache = new Map();

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.04,
    ...opts,
  });
}

// ==================== 12 CULTURAL SCENE FLOOR TEXTURES ====================

export function getSceneFloorTexture(floorStyle = 'tatami') {
  if (floorTexCache.has(floorStyle)) return floorTexCache.get(floorStyle);

  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  if (floorStyle === 'home_wood') {
    // Cozy Home sanctuary: warm honey plank veranda surrounding a soft woven circular rug!
    ctx.fillStyle = '#c99768';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? 'rgba(130, 82, 42, 0.16)' : 'rgba(255, 238, 210, 0.14)';
      ctx.fillRect(0, y, S, 30);
      ctx.fillStyle = 'rgba(98, 58, 28, 0.28)';
      ctx.fillRect(0, y + 30, S, 2);
    }
    // Soft woven cream-sage cozy cat rug in the center
    ctx.fillStyle = '#f2e6cf';
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 168, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f9c74';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 156, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e5b869';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 144, 0, Math.PI * 2);
    ctx.stroke();
  } else if (floorStyle === 'tatami') {
    ctx.fillStyle = '#dfd0a5';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(176, 152, 98, 0.32)' : 'rgba(255, 248, 224, 0.28)';
      ctx.fillRect(0, y, S, 2);
    }
    for (let x = 0; x < S; x += 18) {
      ctx.fillStyle = 'rgba(150, 128, 82, 0.08)';
      ctx.fillRect(x, 0, 2, S);
    }
    ctx.fillStyle = '#5c7c58';
    ctx.fillRect(0, 248, S, 16);
    ctx.fillStyle = '#d9be76';
    for (let x = 8; x < S; x += 24) ctx.fillRect(x, 253, 8, 6);
  } else if (floorStyle === 'festival_wood') {
    ctx.fillStyle = '#9c5b3e';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 36) {
      ctx.fillStyle = y % 72 === 0 ? 'rgba(110, 50, 28, 0.25)' : 'rgba(255, 210, 170, 0.10)';
      ctx.fillRect(0, y, S, 34);
      ctx.fillStyle = 'rgba(60, 24, 14, 0.45)';
      ctx.fillRect(0, y + 34, S, 2);
    }
    // Scattered festive sakura petals on deck
    ctx.fillStyle = 'rgba(255, 198, 218, 0.72)';
    for (let i = 0; i < 28; i++) {
      const px = ((i * 89 + 41) % 440) + 36;
      const py = ((i * 137 + 23) % 440) + 36;
      ctx.beginPath();
      ctx.ellipse(px, py, 7, 4, i * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (floorStyle === 'courtyard_stone') {
    ctx.fillStyle = '#a8b8b3';
    ctx.fillRect(0, 0, S, S);
    const tile = 64;
    for (let y = 0; y < S; y += tile) {
      for (let x = 0; x < S; x += tile) {
        const shade = ((x / tile + y / tile) % 2 === 0) ? '#b8c8c2' : '#9eb0aa';
        ctx.fillStyle = shade;
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      }
    }
    // Delicate blue-and-white porcelain border ring
    ctx.strokeStyle = '#3c6896';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 214, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60, 104, 150, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 198, 0, Math.PI * 2);
    ctx.stroke();
  } else if (floorStyle === 'lacquer_wood') {
    ctx.fillStyle = '#99332a';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? 'rgba(130, 32, 24, 0.35)' : 'rgba(240, 160, 110, 0.08)';
      ctx.fillRect(0, y, S, 30);
    }
    ctx.strokeStyle = '#e8ba54';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 212, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 192, 0, Math.PI * 2);
    ctx.stroke();
  } else if (floorStyle === 'sandstone') {
    ctx.fillStyle = '#e6c483';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 64) {
      const off = (y / 64) % 2 === 0 ? 0 : 32;
      for (let x = -32; x < S; x += 64) {
        ctx.fillStyle = (x + y) % 128 === 0 ? '#edd093' : '#dbb572';
        ctx.fillRect(x + off + 2, y + 2, 60, 60);
      }
    }
    ctx.strokeStyle = '#2c5f94';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 206, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f2c85b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 194, 0, Math.PI * 2);
    ctx.stroke();
  } else if (floorStyle === 'oasis_tile') {
    ctx.fillStyle = '#d6c8a6';
    ctx.fillRect(0, 0, S, S);
    // Turquoise central oasis mosaic
    const g = ctx.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, 185);
    g.addColorStop(0, '#4bb3c4');
    g.addColorStop(0.75, '#2f8299');
    g.addColorStop(1, '#d6c8a6');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 185, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8c466';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 188, 0, Math.PI * 2);
    ctx.stroke();
  } else if (floorStyle === 'talavera_tile') {
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(0, 0, S, S);
    const tile = 64;
    for (let y = 0; y < S; y += tile) {
      for (let x = 0; x < S; x += tile) {
        const isBlue = ((x / tile + y / tile) % 2 === 0);
        ctx.fillStyle = isBlue ? '#f8f2e4' : '#e6d3b3';
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        ctx.fillStyle = isBlue ? '#2a65a8' : '#d46838';
        ctx.beginPath();
        ctx.arc(x + tile / 2, y + tile / 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2be42';
        ctx.beginPath();
        ctx.arc(x + tile / 2, y + tile / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (floorStyle === 'fiesta_clay') {
    ctx.fillStyle = '#cc7a54';
    ctx.fillRect(0, 0, S, S);
    const tile = 64;
    for (let y = 0; y < S; y += tile) {
      for (let x = 0; x < S; x += tile) {
        ctx.fillStyle = (x + y) % 128 === 0 ? '#d88860' : '#be6e48';
        ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
      }
    }
    // Marigold petal ring
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#ffb52e' : '#ff8c24';
      ctx.beginPath();
      ctx.arc(S / 2 + Math.cos(a) * 198, S / 2 + Math.sin(a) * 198, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (floorStyle === 'diner_checker') {
    const tile = 64;
    for (let y = 0; y < S; y += tile) {
      for (let x = 0; x < S; x += tile) {
        const dark = ((x / tile + y / tile) % 2 === 0);
        ctx.fillStyle = dark ? '#355c63' : '#fff7e8';
        ctx.fillRect(x, y, tile, tile);
      }
    }
    ctx.strokeStyle = '#e04f62';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 214, 0, Math.PI * 2);
    ctx.stroke();
  } else if (floorStyle === 'canyon_wood') {
    ctx.fillStyle = '#b86842';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 34) {
      ctx.fillStyle = y % 68 === 0 ? '#c7754c' : '#a65b38';
      ctx.fillRect(0, y + 2, S, 30);
    }
    // Woven southwestern rug strip in center
    ctx.fillStyle = '#2d6e78';
    ctx.fillRect(88, 176, 336, 160);
    ctx.fillStyle = '#e8aa46';
    ctx.fillRect(88, 192, 336, 14);
    ctx.fillRect(88, 306, 336, 14);
    ctx.fillStyle = '#d44c3c';
    ctx.fillRect(88, 224, 336, 64);
  } else if (floorStyle === 'paris_stone') {
    ctx.fillStyle = '#c8c0b6';
    ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 36) {
      const off = (y / 36) % 2 === 0 ? 0 : 24;
      for (let x = -24; x < S; x += 48) {
        ctx.fillStyle = (x + y) % 96 === 0 ? '#d4ccc2' : '#bdb4a8';
        ctx.beginPath();
        ctx.roundRect(x + off + 3, y + 3, 42, 30, 6);
        ctx.fill();
      }
    }
  } else if (floorStyle === 'royal_carpet') {
    ctx.fillStyle = '#f2eadb';
    ctx.fillRect(0, 0, S, S);
    // Crimson velvet circular rug with gold brocade border
    ctx.fillStyle = '#99263c';
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 204, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ebc45c';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 186, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, 168, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  floorTexCache.set(floorStyle, tex);
  return tex;
}

// ==================== 12 CULTURAL SCENE BACKDROPS ====================

export function buildCulturalBackdrop(backdropStyle, sharedPaperMat) {
  const group = new THREE.Group();
  group.position.set(0, 0.05, -1.62);

  if (backdropStyle === 'home_veranda') {
    // Cozy Home Cat Sanctuary: warm gabled timber porch with soft sunlit window & dangling wind chime!
    const timberMat = makeMat(0x8c5633, { roughness: 0.64 });
    const roofMat = makeMat(0x5c4338, { roughness: 0.72 });
    const creamWall = makeMat(0xfff4e2, { roughness: 0.85 });
    const windowGlow = new THREE.MeshStandardMaterial({
      color: 0xfff8e6,
      emissive: 0xffd28e,
      emissiveIntensity: 0.34,
      roughness: 0.85,
    });

    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.72, 0.14), creamWall);
    wall.position.set(0, 0.86, 0);
    wall.receiveShadow = true;
    wall.castShadow = true;
    group.add(wall);

    // Timber posts & beams
    [-1.24, 1.24].forEach((x) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.92, 0.22), timberMat);
      post.position.set(x, 0.96, 0.04);
      post.castShadow = true;
      group.add(post);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.26), timberMat);
    lintel.position.set(0, 1.82, 0.05);
    group.add(lintel);

    // Cozy sloped Japanese-cottage eaves roof
    const eaves = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.14, 0.78), roofMat);
    eaves.position.set(0, 2.04, 0.22);
    eaves.rotation.x = 0.22;
    eaves.castShadow = true;
    group.add(eaves);

    // Warm round cottage window with wooden lattice
    const winFrame = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 12, 32), timberMat);
    winFrame.position.set(0, 1.04, 0.08);
    group.add(winFrame);
    const winPane = new THREE.Mesh(new THREE.CircleGeometry(0.44, 28), windowGlow);
    winPane.position.set(0, 1.04, 0.08);
    group.add(winPane);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.035, 0.04), timberMat);
    barH.position.set(0, 1.04, 0.09);
    group.add(barH);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.86, 0.04), timberMat);
    barV.position.set(0, 1.04, 0.09);
    group.add(barV);

    // Cute cat-ear crest on top of the home gable!
    [-0.16, 0.16].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), timberMat);
      ear.position.set(x, 2.22, 0.08);
      ear.rotation.z = x < 0 ? 0.18 : -0.18;
      group.add(ear);
    });
    return group;
  }

  if (backdropStyle === 'shoji') {
    const frameMat = makeMat(0x8a5533, { roughness: 0.62 });
    [
      { x: -1.02, z: 0.22, rotY: 0.42 },
      { x: 0, z: 0, rotY: 0 },
      { x: 1.02, z: 0.22, rotY: -0.42 },
    ].forEach((cfg) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(cfg.x, 0.92, cfg.z);
      pGroup.rotation.y = cfg.rotY;

      const paper = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.72, 0.03), sharedPaperMat);
      paper.receiveShadow = true;
      paper.castShadow = true;
      pGroup.add(paper);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.065, 0.06), frameMat);
      topBar.position.y = 0.88;
      pGroup.add(topBar);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.12, 0.06), frameMat);
      botBar.position.y = -0.84;
      pGroup.add(botBar);
      [-0.49, 0.49].forEach((sx) => {
        const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.78, 0.06), frameMat);
        sideBar.position.x = sx;
        pGroup.add(sideBar);
      });
      for (let r = -1; r <= 2; r++) {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.025, 0.042), frameMat);
        hBar.position.y = r * 0.34 - 0.12;
        pGroup.add(hBar);
      }
      [-0.17, 0.17].forEach((vx) => {
        const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.66, 0.042), frameMat);
        vBar.position.x = vx;
        pGroup.add(vBar);
      });
      group.add(pGroup);
    });
    return group;
  }

  if (backdropStyle === 'torii_gate') {
    const redMat = makeMat(0xc8372d, { roughness: 0.48 });
    const darkMat = makeMat(0x2d2424, { roughness: 0.65 });
    const goldMat = makeMat(0xf0c75e, { roughness: 0.3, metalness: 0.65 });
    [-0.92, 0.92].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 2.0, 16), redMat);
      pillar.position.set(x, 1.0, 0);
      pillar.castShadow = true;
      group.add(pillar);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.24, 16), darkMat);
      foot.position.set(x, 0.12, 0);
      group.add(foot);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 0.22), redMat);
    topBeam.position.set(0, 1.98, 0);
    topBeam.castShadow = true;
    group.add(topBeam);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.08, 0.26), darkMat);
    cap.position.set(0, 2.09, 0);
    group.add(cap);
    const subBeam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.11, 0.14), redMat);
    subBeam.position.set(0, 1.62, 0);
    group.add(subBeam);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.08), darkMat);
    plaque.position.set(0, 1.80, 0.06);
    group.add(plaque);
    const plaqueTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.30, 0.09), goldMat);
    plaqueTrim.position.set(0, 1.80, 0.065);
    group.add(plaqueTrim);
    // Hanging festival mini lanterns
    [-0.56, 0.56].forEach((x) => {
      const l = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xffd2a6, emissive: 0xff7744, emissiveIntensity: 0.7, roughness: 0.6 })
      );
      l.scale.set(0.9, 1.2, 0.9);
      l.position.set(x, 1.36, 0.04);
      group.add(l);
    });
    return group;
  }

  if (backdropStyle === 'moon_gate') {
    const wallMat = makeMat(0xeef2ee, { roughness: 0.85 });
    const tileMat = makeMat(0x4a5d61, { roughness: 0.68 });
    const woodMat = makeMat(0x6e4730, { roughness: 0.64 });

    // Circular moon-gate stone arch ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.16, 16, 40, Math.PI * 1.15), wallMat);
    ring.position.set(0, 0.92, 0);
    ring.rotation.z = -Math.PI * 0.075;
    ring.castShadow = true;
    group.add(ring);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.04, 10, 40, Math.PI * 1.15), woodMat);
    innerRim.position.set(0, 0.92, 0.02);
    innerRim.rotation.z = -Math.PI * 0.075;
    group.add(innerRim);

    // Side garden walls & grey tiled roof caps
    [-1.28, 1.28].forEach((x) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.48, 0.16), wallMat);
      wall.position.set(x, 0.74, 0.04);
      wall.castShadow = true;
      group.add(wall);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.28), tileMat);
      roof.position.set(x, 1.52, 0.04);
      group.add(roof);
    });
    const topRoof = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 0.30), tileMat);
    topRoof.position.set(0, 2.12, 0);
    group.add(topRoof);
    return group;
  }

  if (backdropStyle === 'lantern_arch') {
    const redMat = makeMat(0xb52922, { roughness: 0.45 });
    const goldMat = makeMat(0xf2c652, { roughness: 0.28, metalness: 0.68 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xff5a3c,
      emissive: 0xff5c28,
      emissiveIntensity: 0.75,
      roughness: 0.52,
    });
    [-1.12, 1.12].forEach((x) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 2.0, 14), redMat);
      col.position.set(x, 1.0, 0);
      group.add(col);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.18), redMat);
    beam.position.set(0, 1.92, 0);
    group.add(beam);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.07, 0.24), goldMat);
    trim.position.set(0, 2.04, 0);
    group.add(trim);
    [-0.65, 0, 0.65].forEach((x, idx) => {
      const lan = new THREE.Mesh(new THREE.SphereGeometry(idx === 1 ? 0.20 : 0.16, 16, 14), glowMat);
      lan.scale.set(1.1, 0.85, 1.1);
      lan.position.set(x, idx === 1 ? 1.56 : 1.62, 0.06);
      group.add(lan);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), goldMat);
      cap.position.set(x, idx === 1 ? 1.74 : 1.76, 0.06);
      group.add(cap);
    });
    return group;
  }

  if (backdropStyle === 'pyramid_arch') {
    const sandMat = makeMat(0xdbb068, { roughness: 0.82 });
    const lapisMat = makeMat(0x285a8f, { roughness: 0.55 });
    const goldMat = makeMat(0xf5ca54, { roughness: 0.26, metalness: 0.74 });
    [-0.95, 0.95].forEach((x) => {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.85, 4), sandMat);
      pylon.rotation.y = Math.PI / 4;
      pylon.position.set(x, 0.92, 0);
      pylon.castShadow = true;
      group.add(pylon);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.28, 0.34), sandMat);
    lintel.position.set(0, 1.86, 0);
    group.add(lintel);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.36), lapisMat);
    band.position.set(0, 1.86, 0);
    group.add(band);
    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd559, emissive: 0xffaa2b, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.6 })
    );
    sunDisc.scale.set(1, 1, 0.45);
    sunDisc.position.set(0, 2.02, 0.08);
    group.add(sunDisc);
    // Golden wings flanking sun disc
    [-0.45, 0.45].forEach((x) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.08), goldMat);
      wing.position.set(x, 2.0, 0.06);
      wing.rotation.z = x < 0 ? 0.12 : -0.12;
      group.add(wing);
    });
    return group;
  }

  if (backdropStyle === 'oasis_palms') {
    const trunkMat = makeMat(0x8a5e3b, { roughness: 0.85 });
    const leafMat = makeMat(0x4e8c52, { roughness: 0.65 });
    const colMat = makeMat(0xd6c198, { roughness: 0.78 });
    [-1.12, 1.12].forEach((x, sideIdx) => {
      const side = sideIdx === 0 ? -1 : 1;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.9, 10), trunkMat);
      trunk.position.set(x, 0.95, 0);
      trunk.rotation.z = -side * 0.14;
      group.add(trunk);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), leafMat);
        frond.scale.set(1.9, 0.16, 0.55);
        frond.position.set(x + side * 0.14 + Math.cos(a) * 0.35, 1.88, Math.sin(a) * 0.35);
        frond.rotation.y = -a;
        frond.rotation.z = -0.35;
        group.add(frond);
      }
    });
    // Low desert limestone wall with glowing starlight moon crescent
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 0.18), colMat);
    wall.position.set(0, 0.38, 0.06);
    group.add(wall);
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.055, 10, 24, Math.PI * 1.35),
      new THREE.MeshStandardMaterial({ color: 0xffe484, emissive: 0xffc64d, emissiveIntensity: 0.7 })
    );
    moon.position.set(0, 1.75, 0);
    moon.rotation.z = 0.6;
    group.add(moon);
    return group;
  }

  if (backdropStyle === 'adobe_arch') {
    const adobeMat = makeMat(0xdc8858, { roughness: 0.85 });
    const blueMat = makeMat(0x2a66a8, { roughness: 0.5 });
    const yellowMat = makeMat(0xf4be42, { roughness: 0.55 });
    [-1.08, 1.08].forEach((x) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.75, 0.24), adobeMat);
      wall.position.set(x, 0.88, 0);
      wall.castShadow = true;
      group.add(wall);
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.18, 14, 28, Math.PI), adobeMat);
    arch.position.set(0, 1.15, 0);
    group.add(arch);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 10, 28, Math.PI), blueMat);
    trim.position.set(0, 1.15, 0.16);
    group.add(trim);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), yellowMat);
    sun.scale.set(1, 1, 0.4);
    sun.position.set(0, 1.98, 0.14);
    group.add(sun);
    return group;
  }

  if (backdropStyle === 'papel_picado') {
    const postMat = makeMat(0x7c4529, { roughness: 0.72 });
    [-1.28, 1.28].forEach((x) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.05, 10), postMat);
      p.position.set(x, 1.02, 0);
      group.add(p);
    });
    const colors = [0xf25260, 0xffb830, 0x38b6a8, 0x9b5de5, 0xff7538, 0x4cc9f0];
    colors.forEach((col, i) => {
      const t = i / (colors.length - 1);
      const x = THREE.MathUtils.lerp(-1.0, 1.0, t);
      const sag = Math.sin(t * Math.PI) * 0.22;
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.36, 0.025),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.22, roughness: 0.65 })
      );
      flag.position.set(x, 1.78 - sag, 0.04);
      flag.rotation.z = (t - 0.5) * 0.18;
      group.add(flag);
    });
    return group;
  }

  if (backdropStyle === 'diner_neon') {
    const chromeMat = makeMat(0xdce6eb, { roughness: 0.2, metalness: 0.85 });
    const tealMat = makeMat(0x45b5b0, { roughness: 0.45 });
    const neonPink = new THREE.MeshStandardMaterial({
      color: 0xff6b9d,
      emissive: 0xff4585,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    const neonCyan = new THREE.MeshStandardMaterial({
      color: 0x73f2eb,
      emissive: 0x3ce0d8,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.62, 0.14), tealMat);
    signBoard.position.set(0, 1.66, 0);
    group.add(signBoard);
    const neonTop = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.07, 0.17), neonPink);
    neonTop.position.set(0, 1.98, 0.02);
    group.add(neonTop);
    const neonBot = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.07, 0.17), neonCyan);
    neonBot.position.set(0, 1.34, 0.02);
    group.add(neonBot);
    [-1.02, 1.02].forEach((x) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.65, 12), chromeMat);
      pole.position.set(x, 0.82, 0);
      group.add(pole);
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), neonPink);
    star.scale.set(1, 1, 0.4);
    star.position.set(0, 1.66, 0.12);
    group.add(star);
    return group;
  }

  if (backdropStyle === 'canyon_mesa') {
    const rockA = makeMat(0xb85838, { roughness: 0.88 });
    const rockB = makeMat(0x964228, { roughness: 0.9 });
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 1.35, 7), rockA);
    m1.position.set(-0.85, 0.68, 0);
    group.add(m1);
    const m2 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.98, 1.68, 7), rockB);
    m2.position.set(0.25, 0.84, -0.1);
    group.add(m2);
    const m3 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 1.05, 7), rockA);
    m3.position.set(1.08, 0.52, 0.08);
    group.add(m3);
    return group;
  }

  if (backdropStyle === 'cafe_awning') {
    const creamMat = makeMat(0xfff5e4, { roughness: 0.72 });
    const berryMat = makeMat(0xb8384a, { roughness: 0.68 });
    const ironMat = makeMat(0x2f3338, { roughness: 0.42, metalness: 0.72 });
    [-1.16, 1.16].forEach((x) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.95, 10), ironMat);
      post.position.set(x, 0.98, 0);
      group.add(post);
    });
    // Striped Parisian café awning canopy
    for (let i = 0; i < 7; i++) {
      const x = -1.08 + i * 0.36;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.72), i % 2 === 0 ? berryMat : creamMat);
      stripe.position.set(x, 1.88, 0.22);
      stripe.rotation.x = 0.28;
      group.add(stripe);
      const scallop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14), i % 2 === 0 ? berryMat : creamMat);
      scallop.rotation.x = Math.PI / 2;
      scallop.position.set(x, 1.72, 0.54);
      group.add(scallop);
    }
    return group;
  }

  // royal_curtain
  const velvetMat = makeMat(0x8f1f36, { roughness: 0.76 });
  const goldMat = makeMat(0xf0c75e, { roughness: 0.26, metalness: 0.78 });
  const marbleMat = makeMat(0xf4efe6, { roughness: 0.32 });
  [-1.08, 1.08].forEach((x) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.0, 16), marbleMat);
    col.position.set(x, 1.0, 0);
    group.add(col);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.85, 14), velvetMat);
    drape.position.set(x * 0.84, 0.92, 0.08);
    group.add(drape);
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.12, 14, 32, Math.PI), goldMat);
  arch.position.set(0, 1.32, 0.04);
  group.add(arch);
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
  crest.position.set(0, 2.42, 0.06);
  group.add(crest);
  return group;
}

// ==================== 5 DELUXE CULTURAL DECOR PROPS (HIGH-CRAFT TOY-CLAY STANDARD!) ====================

const extraDecorTexCache = new Map();

function getPalaceSilkLanternTexture() {
  if (extraDecorTexCache.has('palace_lantern')) return extraDecorTexCache.get('palace_lantern');
  const W = 512;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#c82022');
  g.addColorStop(0.45, '#ef3c2d');
  g.addColorStop(0.75, '#e02824');
  g.addColorStop(1.0, '#aa181c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Vertical bamboo lantern ribs
  ctx.strokeStyle = 'rgba(110, 14, 14, 0.35)';
  ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // Auspicious gold brocade borders & cloud swirls
  ctx.fillStyle = '#f5ca5c';
  ctx.fillRect(0, 14, W, 10);
  ctx.fillRect(0, H - 24, W, 10);

  // Twin gold circular medallions with "福" (Fortune)
  for (const cx of [128, 384]) {
    ctx.fillStyle = '#f6cb5a';
    ctx.beginPath();
    ctx.arc(cx, H / 2, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c41e22';
    ctx.beginPath();
    ctx.arc(cx, H / 2, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe285';
    ctx.font = 'bold 58px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('福', cx, H / 2 + 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  extraDecorTexCache.set('palace_lantern', tex);
  return tex;
}

function getEgyptMosaicTexture() {
  if (extraDecorTexCache.has('egypt_mosaic')) return extraDecorTexCache.get('egypt_mosaic');
  const W = 512;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#e4c994';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#20528f';
  ctx.fillRect(0, 16, W, 38);
  ctx.fillStyle = '#f0c452';
  ctx.fillRect(0, 10, W, 6);
  ctx.fillRect(0, 54, W, 6);

  // Repeating turquoise & gold lotus diamond tiles
  for (let x = 16; x < W; x += 32) {
    ctx.fillStyle = '#3ec6c0';
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x + 10, 35);
    ctx.lineTo(x, 48);
    ctx.lineTo(x - 10, 35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#b9965c';
  for (let x = 0; x < W; x += 48) {
    ctx.fillRect(x, 70, 2, 54);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  extraDecorTexCache.set('egypt_mosaic', tex);
  return tex;
}

function getSerapeRunnerTexture() {
  if (extraDecorTexCache.has('serape_runner')) return extraDecorTexCache.get('serape_runner');
  const W = 256;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const stripes = [
    [0, 36, '#c82d4c'],
    [36, 22, '#f5a824'],
    [58, 28, '#209992'],
    [86, 20, '#783ca8'],
    [106, 44, '#e64258'],
    [150, 20, '#783ca8'],
    [170, 28, '#209992'],
    [198, 22, '#f5a824'],
    [220, 36, '#c82d4c'],
  ];
  stripes.forEach(([y, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, y, W, h);
  });
  ctx.strokeStyle = '#fff5d8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const yy = 128 + (x % 32 === 0 ? -10 : 10);
    if (x === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  extraDecorTexCache.set('serape_runner', tex);
  return tex;
}

function getNavajoHearthRugTexture() {
  if (extraDecorTexCache.has('navajo_hearth')) return extraDecorTexCache.get('navajo_hearth');
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#b44830';
  ctx.fillRect(0, 0, S, S);
  [
    [14, '#f2d9aa'],
    [28, '#2a6872'],
    [40, '#e5a342'],
    [52, '#9e3b28'],
  ].forEach(([ins, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(ins, ins, S - ins * 2, S - ins * 2);
  });

  // Woven center geometric diamond
  ctx.fillStyle = '#f2d9aa';
  ctx.beginPath();
  ctx.moveTo(128, 72);
  ctx.lineTo(184, 128);
  ctx.lineTo(128, 184);
  ctx.lineTo(72, 128);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  extraDecorTexCache.set('navajo_hearth', tex);
  return tex;
}

function getHarpSoundboardTexture() {
  if (extraDecorTexCache.has('harp_board')) return extraDecorTexCache.get('harp_board');
  const W = 128;
  const H = 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.0, '#ebd4a2');
  g.addColorStop(0.5, '#fff0cc');
  g.addColorStop(1.0, '#e2c58e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#c8922d';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  // Delicate baroque vine scroll down the soundboard center
  ctx.strokeStyle = '#b88022';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 24);
  for (let y = 36; y <= 232; y += 28) {
    ctx.quadraticCurveTo(y % 56 === 0 ? 94 : 34, y - 14, 64, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  extraDecorTexCache.set('harp_board', tex);
  return tex;
}

// 11. DELUXE CHINESE SILK PALACE LANTERN PAVILION ARCH (红绸宫灯架)
export function buildCnLanternArchDecor(scale = 0.92) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const lacquerMat = new THREE.MeshPhysicalMaterial({
    color: 0x8d1f1d,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.85,
  });
  const darkBaseMat = makeMat(0x4b1a18, { roughness: 0.45 });
  const roofTileMat = makeMat(0xc48b28, { roughness: 0.36, metalness: 0.42 });
  const goldMat = makeMat(0xf5cb5c, { roughness: 0.24, metalness: 0.78 });
  const tasselMat = makeMat(0xdc2c2b, { roughness: 0.65 });
  const lanMat = new THREE.MeshStandardMaterial({
    map: getPalaceSilkLanternTexture(),
    emissive: new THREE.Color(0xff5224),
    emissiveIntensity: 0.58,
    roughness: 0.42,
  });

  // Stepped carved dark-rosewood & vermilion plinth base
  const baseLower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.42), darkBaseMat);
  baseLower.position.y = 0.04;
  baseLower.castShadow = true;
  baseLower.receiveShadow = true;
  root.add(baseLower);

  const baseUpper = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.06, 0.32), lacquerMat);
  baseUpper.position.y = 0.11;
  root.add(baseUpper);

  // Twin carved palace columns with gilded collars & base drums
  for (const sx of [-0.34, 0.34]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.08, 14), goldMat);
    drum.position.set(sx, 0.18, 0);
    root.add(drum);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.02, 14), lacquerMat);
    col.position.set(sx, 0.69, 0);
    col.castShadow = true;
    root.add(col);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 16), goldMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(sx, 1.14, 0);
    root.add(collar);
  }

  // Ornate lattice crossbeam + golden imperial roof eaves curving upward at both ends!
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.09), lacquerMat);
  beam.position.set(0, 1.16, 0);
  root.add(beam);

  const beamGold = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.105), goldMat);
  beamGold.position.set(0, 1.16, 0);
  root.add(beamGold);

  // Swept upturned golden imperial roof canopy
  const roofCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 1.38, 0),
    new THREE.Vector3(-0.32, 1.29, 0),
    new THREE.Vector3(0.0, 1.32, 0),
    new THREE.Vector3(0.32, 1.29, 0),
    new THREE.Vector3(0.56, 1.38, 0),
  ]);
  const roofRidge = new THREE.Mesh(new THREE.TubeGeometry(roofCurve, 22, 0.045, 10, false), roofTileMat);
  roofRidge.castShadow = true;
  root.add(roofRidge);

  const roofSlope = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.28), roofTileMat);
  roofSlope.position.set(0, 1.26, 0);
  root.add(roofSlope);

  // Golden imperial roof-peak orb finial
  const peakOrb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), goldMat);
  peakOrb.position.set(0, 1.39, 0);
  root.add(peakOrb);

  // Hanging hand-painted ribbed crimson-and-gold silk palace lantern!
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 1.12, 0);

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), goldMat);
  cord.position.y = -0.07;
  swingPivot.add(cord);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.055, 16), goldMat);
  topCap.position.y = -0.16;
  swingPivot.add(topCap);

  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 16), lanMat);
  globe.scale.set(1.06, 0.92, 1.06);
  globe.position.y = -0.37;
  globe.castShadow = true;
  swingPivot.add(globe);

  const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.088, 0.055, 16), goldMat);
  botCap.position.y = -0.57;
  swingPivot.add(botCap);

  // Sculpted auspicious Chinese knot + swaying crimson-and-gold silk tassel!
  const knot = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), tasselMat);
  knot.scale.set(1.1, 1.2, 0.45);
  knot.position.y = -0.65;
  swingPivot.add(knot);

  const tasselCap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), goldMat);
  tasselCap.position.y = -0.71;
  swingPivot.add(tasselCap);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 12), tasselMat);
  tassel.position.y = -0.80;
  swingPivot.add(tassel);

  root.add(swingPivot);

  return {
    root,
    update(t) {
      swingPivot.rotation.z = Math.sin(t * 1.9) * 0.075;
      lanMat.emissiveIntensity = 0.54 + Math.sin(t * 2.4) * 0.08;
    },
  };
}

// 12. DELUXE TWO-TIER NILE LOTUS PEDESTAL FOUNTAIN (尼罗金莲水泉)
export function buildOasisFountainDecor(scale = 0.94) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const sandMat = makeMat(0xe2c794, { roughness: 0.7 });
  const mosaicMat = new THREE.MeshStandardMaterial({
    map: getEgyptMosaicTexture(),
    roughness: 0.48,
    metalness: 0.12,
  });
  const lapisMat = makeMat(0x215592, { roughness: 0.36, metalness: 0.2 });
  const goldMat = makeMat(0xf4ca58, { roughness: 0.22, metalness: 0.8 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x4ad6e6,
    emissive: 0x1e90a8,
    emissiveIntensity: 0.42,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const jetMat = new THREE.MeshPhysicalMaterial({
    color: 0xb8f8ff,
    emissive: 0x5ae4f0,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.72,
    roughness: 0.06,
  });

  // Stepped octagonal sandstone plinth base
  const stepBase = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.08, 8), sandMat);
  stepBase.position.y = 0.04;
  stepBase.castShadow = true;
  stepBase.receiveShadow = true;
  root.add(stepBase);

  // Lower carved mosaic basin wall (with open recessed water pool!)
  const lowerWall = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.44, 0.26, 8), mosaicMat);
  lowerWall.position.y = 0.21;
  lowerWall.castShadow = true;
  root.add(lowerWall);

  const lowerRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.036, 10, 24), lapisMat);
  lowerRim.rotation.x = Math.PI / 2;
  lowerRim.position.y = 0.34;
  root.add(lowerRim);

  const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.015, 8, 24), goldMat);
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = 0.345;
  root.add(goldRing);

  const lowerPool = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 20), waterMat);
  lowerPool.position.y = 0.32;
  root.add(lowerPool);

  // Sculpted LatheGeometry fluted central sandstone & gold pedestal rising to Tier 2!
  const pedPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.12, 0.14),
    new THREE.Vector2(0.09, 0.32),
    new THREE.Vector2(0.14, 0.42),
    new THREE.Vector2(0.24, 0.48),
    new THREE.Vector2(0.26, 0.56),
    new THREE.Vector2(0.21, 0.56),
    new THREE.Vector2(0.19, 0.50),
    new THREE.Vector2(0.0, 0.48),
  ];
  const pedMesh = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 16), sandMat);
  pedMesh.position.y = 0.28;
  pedMesh.castShadow = true;
  root.add(pedMesh);

  const upperRim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 20), goldMat);
  upperRim.rotation.x = Math.PI / 2;
  upperRim.position.y = 0.84;
  root.add(upperRim);

  const upperPool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18), waterMat);
  upperPool.position.y = 0.82;
  root.add(upperPool);

  // Sculpted multi-petal Golden Nile Lotus Crown at the fountain summit!
  const lotusGrp = new THREE.Group();
  lotusGrp.position.y = 0.84;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), goldMat);
    petal.scale.set(0.55, 1.35, 0.32);
    petal.position.set(Math.cos(a) * 0.075, 0.055, Math.sin(a) * 0.075);
    petal.rotation.y = -a + Math.PI / 2;
    petal.rotation.x = 0.55;
    lotusGrp.add(petal);
  }
  const lotusGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), jetMat);
  lotusGem.position.y = 0.13;
  lotusGrp.add(lotusGem);
  root.add(lotusGrp);

  // Four graceful arching translucent water jets cascading from Tier 2 into the lower pool!
  const jets = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.06, 0.94, Math.sin(a) * 0.06),
      new THREE.Vector3(Math.cos(a) * 0.22, 1.04, Math.sin(a) * 0.22),
      new THREE.Vector3(Math.cos(a) * 0.34, 0.72, Math.sin(a) * 0.34),
      new THREE.Vector3(Math.cos(a) * 0.36, 0.33, Math.sin(a) * 0.36),
    ]);
    const jet = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.015, 6, false), jetMat);
    root.add(jet);
    jets.push(jet);
  }

  // Animated shimmering concentric water ripple ring on the lower pool
  const rippleMat = new THREE.MeshBasicMaterial({ color: 0xdcfcff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.27, 24), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.345;
  root.add(ripple);

  return {
    root,
    update(t) {
      lotusGrp.rotation.y = t * 0.45;
      lotusGem.position.y = 0.13 + Math.sin(t * 3.0) * 0.02;
      const p = (t * 0.7) % 1;
      ripple.scale.setScalar(0.75 + p * 0.75);
      rippleMat.opacity = (1 - p) * 0.55;
    },
  };
}

// 13. DELUXE 2-TIER MEXICAN MARIGOLD OFRENDA ALTAR (万寿菊花烛台)
export function buildMarigoldAltarDecor(scale = 0.94) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const woodMat = makeMat(0x7c4128, { roughness: 0.72 });
  const runnerMat = new THREE.MeshStandardMaterial({ map: getSerapeRunnerTexture(), roughness: 0.78 });
  const waxMat = makeMat(0xfff5e0, { roughness: 0.52 });
  const brassMat = makeMat(0xe8b948, { roughness: 0.28, metalness: 0.72 });
  const marigoldA = makeMat(0xff9c1c, { roughness: 0.58 });
  const marigoldB = makeMat(0xffbd2e, { roughness: 0.56 });
  const breadMat = makeMat(0xc9823c, { roughness: 0.68 });
  const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0xff9224 });
  const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff39e });

  // Tier 1: Carved wooden altar tabletop box + colorful embroidered Mexican serape runner drape!
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.64), woodMat);
  tier1.position.y = 0.08;
  tier1.castShadow = true;
  tier1.receiveShadow = true;
  root.add(tier1);

  const runnerTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.172, 0.66), runnerMat);
  runnerTop.position.y = 0.082;
  root.add(runnerTop);

  // Tier 2: Raised back Ofrenda altar shelf
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.18, 0.30), woodMat);
  tier2.position.set(0, 0.25, -0.14);
  tier2.castShadow = true;
  root.add(tier2);

  const runnerTier2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.19, 0.32), runnerMat);
  runnerTier2.position.set(0, 0.252, -0.14);
  root.add(runnerTier2);

  // Helper to build a ruffled multi-petal sculpted Marigold blossom!
  const addMarigoldBloom = (x, y, z, r = 0.068) => {
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 10, 8), marigoldA);
    bg.add(core);
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(r * 0.52, 8, 6), p % 2 === 0 ? marigoldB : marigoldA);
      pet.position.set(Math.cos(a) * r * 0.58, 0.01, Math.sin(a) * r * 0.58);
      bg.add(pet);
    }
    root.add(bg);
  };

  // Sculpted marigold garland bordering both altar tiers!
  [
    [-0.38, 0.20, 0.24, 0.068],
    [-0.24, 0.20, 0.27, 0.062],
    [0.24, 0.20, 0.27, 0.062],
    [0.38, 0.20, 0.24, 0.068],
    [-0.36, 0.20, 0.05, 0.064],
    [0.36, 0.20, 0.05, 0.064],
    [-0.30, 0.38, -0.02, 0.06],
    [0.30, 0.38, -0.02, 0.06],
  ].forEach(([mx, my, mz, mr]) => addMarigoldBloom(mx, my, mz, mr));

  // Five warm glowing altar pillar candles in brass saucer holders!
  const flames = [];
  [
    [-0.18, 0.34, -0.14, 0.24],
    [0.0, 0.34, -0.16, 0.34],
    [0.18, 0.34, -0.14, 0.22],
    [-0.28, 0.16, 0.14, 0.17],
    [0.28, 0.16, 0.14, 0.15],
  ].forEach(([x, baseY, z, h]) => {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.048, 0.03, 12), brassMat);
    holder.position.set(x, baseY + 0.015, z);
    root.add(holder);

    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, h, 12), waxMat);
    candle.position.set(x, baseY + 0.03 + h / 2, z);
    candle.castShadow = true;
    root.add(candle);

    const fGrp = new THREE.Group();
    fGrp.position.set(x, baseY + 0.03 + h + 0.042, z);
    const fOut = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), flameOuterMat);
    fOut.scale.set(0.75, 1.55, 0.75);
    const fIn = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), flameCoreMat);
    fIn.scale.set(0.7, 1.35, 0.7);
    fIn.position.y = -0.01;
    fGrp.add(fOut, fIn);
    root.add(fGrp);
    flames.push(fGrp);
  });

  // Cute traditional Pan de Muerto sweet loaf on a tiny cobalt Talavera dish at front-center!
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.03, 14), makeMat(0x2255a4, { roughness: 0.35 }));
  dish.position.set(0, 0.18, 0.16);
  root.add(dish);
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.10, 14, 10), breadMat);
  loaf.scale.set(1.1, 0.62, 1.1);
  loaf.position.set(0, 0.22, 0.16);
  root.add(loaf);
  const loafTop = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), breadMat);
  loafTop.position.set(0, 0.285, 0.16);
  root.add(loafTop);

  // Miniature festive Papel Picado banner arching neatly behind the Ofrenda (compact height so props behind stay clear!)
  for (const px of [-0.36, 0.36]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.50, 8), woodMat);
    post.position.set(px, 0.56, -0.25);
    root.add(post);
  }
  const flagCols = [0xf24b6b, 0xffb82c, 0x26b8ae, 0x9b5de5, 0xff6b35];
  flagCols.forEach((col, i) => {
    const t = i / (flagCols.length - 1);
    const fx = THREE.MathUtils.lerp(-0.28, 0.28, t);
    const sag = Math.sin(t * Math.PI) * 0.06;
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.105, 0.11, 0.012),
      makeMat(col, { emissive: col, emissiveIntensity: 0.18, roughness: 0.6 })
    );
    flag.position.set(fx, 0.75 - sag, -0.25);
    root.add(flag);
  });

  return {
    root,
    update(t) {
      flames.forEach((f, idx) => {
        f.scale.set(
          1 + Math.sin(t * 7 + idx * 1.9) * 0.08,
          1 + Math.sin(t * 10 + idx * 2.3) * 0.22,
          1 + Math.cos(t * 8 + idx * 1.7) * 0.08
        );
      });
    },
  };
}

// 14. DELUXE COZY CANYON HEARTH CAMPFIRE (峡谷小篝火 — safely set on a stone hearth & Navajo rug!)
export function buildCampfireDecor(scale = 0.96) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const rugMat = new THREE.MeshStandardMaterial({ map: getNavajoHearthRugTexture(), roughness: 0.9 });
  const hearthMat = makeMat(0x6e625c, { roughness: 0.9 });
  const stoneMatA = makeMat(0x9a897d, { roughness: 0.88 });
  const stoneMatB = makeMat(0x7c6f68, { roughness: 0.9 });
  const logMat = makeMat(0x5c341f, { roughness: 0.88 });
  const coalMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1a,
    emissive: 0xff4400,
    emissiveIntensity: 1.25,
    roughness: 0.6,
  });
  const flameRed = new THREE.MeshBasicMaterial({ color: 0xff561c });
  const flameAmber = new THREE.MeshBasicMaterial({ color: 0xff9f24 });
  const flameGold = new THREE.MeshBasicMaterial({ color: 0xfff08a });

  // Woven Southwestern mini Navajo hearth rug + sculpted beveled stone hearth tray (makes it cozy indoors!)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.022, 0.94), rugMat);
  rug.position.y = 0.011;
  rug.receiveShadow = true;
  root.add(rug);

  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 12), hearthMat);
  hearth.position.y = 0.05;
  hearth.castShadow = true;
  hearth.receiveShadow = true;
  root.add(hearth);

  // Ring of 10 sculpted desert river cobbles framing the glowing ember bed
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.082, 1), i % 2 === 0 ? stoneMatA : stoneMatB);
    stone.scale.set(1.15, 0.72, 1.0);
    stone.position.set(Math.cos(a) * 0.34, 0.11, Math.sin(a) * 0.34);
    stone.rotation.y = a;
    stone.castShadow = true;
    root.add(stone);
  }

  // Pulsing bed of glowing hot embers & coals
  const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.045, 14), coalMat);
  coals.position.y = 0.095;
  root.add(coals);

  // Five crossed split campfire logs piled warmly over the glowing coals
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.25;
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.48, 8), logMat);
    log.rotation.z = Math.PI / 2 - 0.36;
    log.rotation.y = a;
    log.position.set(Math.cos(a) * 0.08, 0.16, Math.sin(a) * 0.08);
    log.castShadow = true;
    root.add(log);
  }

  // Soft glowing spherical hearth core + sculpted organic teardrop multi-tongue campfire flames!
  const glowHeart = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), flameAmber);
  glowHeart.scale.set(1.15, 0.78, 1.15);
  glowHeart.position.y = 0.17;
  root.add(glowHeart);

  const makeFlameTongue = (r, h, mat) => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(r * 0.92, h * 0.15),
      new THREE.Vector2(r * 1.04, h * 0.38),
      new THREE.Vector2(r * 0.72, h * 0.68),
      new THREE.Vector2(r * 0.3, h * 0.9),
      new THREE.Vector2(0.0, h),
    ];
    return new THREE.Mesh(new THREE.LatheGeometry(pts, 14), mat);
  };

  const tongues = [];
  [
    [0.0, 0.11, 0.0, 0.145, 0.44, flameRed, 0],
    [-0.08, 0.12, 0.05, 0.095, 0.33, flameAmber, 1.3],
    [0.09, 0.12, -0.04, 0.09, 0.30, flameAmber, 2.5],
    [0.0, 0.12, 0.02, 0.085, 0.28, flameGold, 3.8],
  ].forEach(([fx, fy, fz, r, h, mat, phase]) => {
    const fl = makeFlameTongue(r, h, mat);
    fl.position.set(fx, fy, fz);
    fl.userData = { phase };
    root.add(fl);
    tongues.push(fl);
  });

  // Rising tiny glowing campfire ember sparks
  const sparks = [];
  for (let i = 0; i < 5; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), flameGold);
    sp.userData = { a: (i / 5) * Math.PI * 2, off: i * 0.2 };
    root.add(sp);
    sparks.push(sp);
  }

  // Cute speckled turquoise enamel camping mug & toasted marshmallow skewer resting beside the fire!
  const mugMat = makeMat(0x368c94, { roughness: 0.32, metalness: 0.18 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.12, 14), mugMat);
  mug.position.set(0.38, 0.085, 0.32);
  mug.castShadow = true;
  root.add(mug);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 8, 14, Math.PI), mugMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.45, 0.085, 0.32);
  root.add(mugHandle);

  // Toasted marshmallow stick propped cleanly over the edge
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.44, 6), logMat);
  stick.position.set(-0.26, 0.24, 0.22);
  stick.rotation.set(0.18, 0.35, -0.78);
  root.add(stick);
  const mallow = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.068, 12), makeMat(0xfff1dc, { roughness: 0.65 }));
  mallow.position.set(-0.11, 0.36, 0.14);
  mallow.rotation.set(0.18, 0.35, -0.78);
  root.add(mallow);

  return {
    root,
    update(t) {
      coalMat.emissiveIntensity = 1.15 + Math.sin(t * 5.5) * 0.25;
      tongues.forEach((fl) => {
        const p = fl.userData.phase;
        fl.scale.set(1 + Math.sin(t * 8 + p) * 0.09, 1 + Math.cos(t * 11 + p) * 0.18, 1 + Math.sin(t * 7 + p) * 0.09);
        fl.rotation.z = Math.sin(t * 6.5 + p) * 0.08;
      });
      sparks.forEach((sp) => {
        const u = (t * 0.55 + sp.userData.off) % 1;
        const r = 0.06 + u * 0.14;
        sp.position.set(Math.cos(sp.userData.a + u * 2.4) * r, 0.24 + u * 0.52, Math.sin(sp.userData.a + u * 2.4) * r);
        sp.scale.setScalar(1 - u * 0.85);
      });
    },
  };
}

// 15. DELUXE VERSAILLES GILDED BAROQUE PARLOR HARP (鎏金宫廷竖琴 — FIXED GROUNDED ORIENTATION!)
export function buildRoyalHarpDecor(scale = 0.96) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5cc5c,
    emissive: 0x704a0c,
    emissiveIntensity: 0.14,
    roughness: 0.2,
    metalness: 0.84,
  });
  const velvetMat = makeMat(0x961f38, { roughness: 0.78 });
  const boardMat = new THREE.MeshStandardMaterial({ map: getHarpSoundboardTexture(), roughness: 0.42 });
  const stringMat = makeMat(0xfff5d8, { roughness: 0.2, metalness: 0.55 });
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffe88c });

  // Plush octagonal Versailles crimson-velvet dais with gold braided piping & 4 gilded bun feet!
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.12, 8), velvetMat);
  dais.position.y = 0.09;
  dais.castShadow = true;
  dais.receiveShadow = true;
  root.add(dais);

  const daisRimTop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 10, 24), goldMat);
  daisRimTop.rotation.x = Math.PI / 2;
  daisRimTop.position.y = 0.15;
  root.add(daisRimTop);

  const daisRimBot = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.022, 10, 24), goldMat);
  daisRimBot.rotation.x = Math.PI / 2;
  daisRimBot.position.y = 0.04;
  root.add(daisRimBot);

  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + Math.PI / 4;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), goldMat);
    foot.scale.set(1.1, 0.75, 1.1);
    foot.position.set(Math.cos(a) * 0.36, 0.028, Math.sin(a) * 0.36);
    root.add(foot);
  }

  // Sculpted golden pedal box sitting squarely on the velvet dais
  const pedalBox = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.10, 12), goldMat);
  pedalBox.position.set(0.02, 0.20, 0);
  root.add(pedalBox);

  // Fluted sculpted Baroque vertical column (LatheGeometry with ornate rings & crowned finial!)
  const colPts = [
    new THREE.Vector2(0.055, 0.0),
    new THREE.Vector2(0.062, 0.06),
    new THREE.Vector2(0.038, 0.12),
    new THREE.Vector2(0.036, 0.76),
    new THREE.Vector2(0.058, 0.84),
    new THREE.Vector2(0.072, 0.92),
    new THREE.Vector2(0.048, 0.99),
    new THREE.Vector2(0.0, 1.04),
  ];
  const pillar = new THREE.Mesh(new THREE.LatheGeometry(colPts, 14), goldMat);
  pillar.position.set(-0.22, 0.22, 0);
  pillar.castShadow = true;
  root.add(pillar);

  // Tapered painted spruce & gold-framed soundboard angling smoothly from pedal box up to the neck!
  const soundbox = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.115, 0.96, 12), boardMat);
  soundbox.scale.set(0.75, 1, 1.25);
  soundbox.position.set(0.16, 0.64, 0);
  soundbox.rotation.z = 0.24;
  soundbox.castShadow = true;
  root.add(soundbox);

  // Gilded Baroque side trim ribs along the soundboard
  for (const sz of [-0.085, 0.085]) {
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.96, 8), goldMat);
    rib.position.set(0.16, 0.64, sz);
    rib.rotation.z = 0.24;
    root.add(rib);
  }

  // Sweeping S-curved carved Baroque golden harmonic neck (TubeGeometry!)
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 1.14, 0),
    new THREE.Vector3(-0.08, 1.24, 0),
    new THREE.Vector3(0.08, 1.12, 0),
    new THREE.Vector3(0.24, 1.06, 0),
    new THREE.Vector3(0.28, 1.09, 0),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.042, 10, false), goldMat);
  neck.castShadow = true;
  root.add(neck);

  // Sculpted golden Baroque scroll volute at the front crown of the pillar!
  const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.02, 10, 20), goldMat);
  scroll.position.set(-0.22, 1.19, 0);
  root.add(scroll);

  // 11 graduated shimmering golden harp strings connecting the S-curved neck down to the soundboard!
  for (let i = 0; i < 11; i++) {
    const u = i / 10;
    const x = THREE.MathUtils.lerp(-0.16, 0.21, u);
    const topY = 1.16 - u * 0.11 + Math.sin(u * Math.PI) * 0.04;
    const botY = 0.26 + u * 0.62;
    const len = Math.max(0.12, topY - botY);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, len, 5), stringMat);
    str.position.set(x, botY + len / 2, 0);
    root.add(str);
  }

  // Gentle floating golden musical sparkles (NO awkward plinth rotation!)
  const sparkles = [];
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), sparkleMat);
    sp.userData = { phase: i * 2.1, baseX: -0.06 + i * 0.1 };
    root.add(sp);
    sparkles.push(sp);
  }

  return {
    root,
    update(t) {
      sparkles.forEach((sp) => {
        const u = (t * 0.35 + sp.userData.phase) % 1;
        sp.position.set(
          sp.userData.baseX + Math.sin(t * 2 + sp.userData.phase) * 0.05,
          0.62 + u * 0.56,
          0.1 + Math.cos(t * 1.8 + sp.userData.phase) * 0.04
        );
        sp.rotation.y = t * 2.2;
        sp.scale.setScalar(Math.sin(u * Math.PI) * 1.0);
      });
    },
  };
}


// ==================== FULL-VIEW 3D SURROUND ENVIRONMENTS (HOME + 12 CULTURAL SCENES) ====================

function addSoftClouds(group, color = 0xffffff, opacity = 0.72, yBase = 2.8) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.92, transparent: true, opacity });
  const clouds = [];
  const placements = [
    [-6.6, yBase + 0.35, -10.8, 1.2],
    [6.4, yBase + 0.55, -11.4, 1.3],
    [-2.5, yBase + 0.75, -12.6, 1.05],
    [2.8, yBase + 0.25, -11.8, 1.0],
  ];
  placements.forEach(([x, y, z, s], i) => {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    cg.scale.setScalar(s);
    [
      [0, 0, 0, 0.72],
      [-0.62, -0.1, 0.08, 0.52],
      [0.64, -0.12, -0.05, 0.55],
    ].forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      puff.scale.set(1.25, 0.72, 0.85);
      puff.position.set(px, py, pz);
      cg.add(puff);
    });
    cg.userData = { baseX: x, phase: i * 1.4 };
    group.add(cg);
    clouds.push(cg);
  });
  return clouds;
}

function addStarfield(group, count = 42, color = 0xfff3c4) {
  const geo = new THREE.OctahedronGeometry(0.06, 0);
  const mat = new THREE.MeshBasicMaterial({ color });
  const stars = [];
  let s = 131;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const st = new THREE.Mesh(geo, mat);
    const angle = (rand() - 0.5) * Math.PI * 1.15;
    const dist = 9.5 + rand() * 5.5;
    st.position.set(Math.sin(angle) * dist, 2.2 + rand() * 5.2, -Math.cos(angle) * dist);
    st.userData = { phase: rand() * Math.PI * 2, baseScale: 0.55 + rand() * 0.9 };
    group.add(st);
    stars.push(st);
  }
  return stars;
}

export function buildSceneSurroundings(surroundStyle = 'home') {
  const group = new THREE.Group();
  const animItems = [];

  if (surroundStyle === 'home') {
    // Cozy warm hill meadow & floating stepping stones around your Home Cat Sanctuary!
    const meadow = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x9ab87d, { roughness: 0.94 })
    );
    meadow.position.y = -0.68;
    meadow.receiveShadow = true;
    group.add(meadow);

    // Rolling soft pastel garden hills in the distance
    const hillMatA = makeMat(0x88ab72, { roughness: 0.92 });
    const hillMatB = makeMat(0x789c68, { roughness: 0.92 });
    [
      [-5.6, -0.5, -7.2, 4.4, 2.0, 2.6, hillMatA],
      [5.4, -0.5, -7.6, 4.8, 2.3, 2.8, hillMatA],
      [0.4, -0.5, -9.8, 6.2, 2.9, 3.2, hillMatB],
    ].forEach(([x, y, z, sx, sy, sz, m]) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), m);
      h.scale.set(sx, sy, sz);
      h.position.set(x, y, z);
      group.add(h);
    });

    // Cute garden bushes & warm stepping stones around the porch
    const bushMat = makeMat(0x6d9960, { roughness: 0.85 });
    const stoneMat = makeMat(0xd4cbb8, { roughness: 0.85 });
    [
      [-3.4, -0.15, -1.6, 0.8],
      [3.5, -0.15, -1.4, 0.88],
      [-3.9, -0.2, 1.1, 0.65],
      [3.8, -0.2, 1.0, 0.72],
    ].forEach(([x, y, z, r]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), bushMat);
      b.scale.set(1.2, 0.78, 1.05);
      b.position.set(x, y, z);
      group.add(b);
    });
    for (let i = 0; i < 4; i++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.36 - i * 0.03, 0.39 - i * 0.03, 0.08, 12), stoneMat);
      st.position.set((i % 2 === 0 ? -0.22 : 0.22), -0.49, 2.95 + i * 0.82);
      group.add(st);
    }

    const clouds = addSoftClouds(group, 0xfffaf0, 0.8, 3.5);
    animItems.push((t) => {
      clouds.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.14 + c.userData.phase) * 0.65;
      });
    });
  } else if (surroundStyle === 'jp_shrine') {
    // Kyoto Zen Temple: moss garden, distant 5-tier pagoda, sakura trees & misty mountains!
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x88a676, { roughness: 0.94 })
    );
    ground.position.y = -0.68;
    group.add(ground);

    // Distant blue-jade Kyoto mountains
    const mtnMat = makeMat(0x7898a3, { roughness: 0.94 });
    [
      [-6.5, -0.4, -9.8, 5.2, 3.4, 3.0],
      [5.8, -0.4, -10.2, 5.6, 3.8, 3.2],
      [0.2, -0.4, -11.8, 7.0, 4.2, 3.5],
    ].forEach(([x, y, z, sx, sy, sz]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1.5, 6), mtnMat);
      m.scale.set(sx, sy, sz);
      m.position.set(x, y + sy * 0.5, z);
      group.add(m);
    });

    // Iconic Kyoto 5-story pagoda on left horizon
    const pagGrp = new THREE.Group();
    pagGrp.position.set(-4.6, -0.5, -6.2);
    const pRed = makeMat(0xb83c32, { roughness: 0.6 });
    const pRoof = makeMat(0x3a3b42, { roughness: 0.7 });
    for (let i = 0; i < 4; i++) {
      const s = 1 - i * 0.16;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.9 * s, 0.45, 0.9 * s), pRed);
      body.position.y = 0.35 + i * 0.62;
      pagGrp.add(body);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05 * s, 0.32, 4), pRoof);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 0.66 + i * 0.62;
      pagGrp.add(roof);
    }
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.75, 8), makeMat(0xe8c45a, { metalness: 0.6 }));
    spire.position.y = 3.05;
    pagGrp.add(spire);
    group.add(pagGrp);

    // Full sakura trees flanking the shrine!
    const trunkMat = makeMat(0x6e4736, { roughness: 0.85 });
    const pinkA = makeMat(0xffbfd4, { roughness: 0.75 });
    const pinkB = makeMat(0xffd9e6, { roughness: 0.75 });
    [
      [4.2, -0.5, -4.6, 1.15],
      [-4.2, -0.5, -2.2, 0.95],
      [4.5, -0.5, 0.4, 0.9],
    ].forEach(([x, y, z, s]) => {
      const tg = new THREE.Group();
      tg.position.set(x, y, z);
      tg.scale.setScalar(s);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.9, 10), trunkMat);
      tr.position.y = 0.95;
      tg.add(tr);
      [
        [0, 2.2, 0, 1.15, pinkA],
        [-0.7, 1.9, 0.2, 0.85, pinkB],
        [0.72, 1.95, -0.15, 0.9, pinkB],
      ].forEach(([cx, cy, cz, r, mat]) => {
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
        canopy.scale.set(1.15, 0.82, 1.05);
        canopy.position.set(cx, cy, cz);
        tg.add(canopy);
      });
      group.add(tg);
    });

    const clouds = addSoftClouds(group, 0xfff5f8, 0.78, 3.6);
    animItems.push((t) => {
      clouds.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.14 + c.userData.phase) * 0.6;
      });
    });
  } else if (surroundStyle === 'jp_festival') {
    // Twilight Sakura Matsuri: festival lantern sea, starburst fireworks & dark river reflections!
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x2a243d, { roughness: 0.75 })
    );
    ground.position.y = -0.68;
    group.add(ground);

    const stars = addStarfield(group, 38, 0xffe6ba);

    // Overhead glowing strings of matsuri lanterns arranged behind/around the sides (never blocking the cat!)
    const lanternColors = [0xff6b52, 0xffd266, 0xff8fab];
    const lanterns = [];
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i / 9) * Math.PI; // Rear semicircle (-x -> -z -> +x)
      const rad = 4.9 + (i % 2) * 0.9;
      const col = lanternColors[i % lanternColors.length];
      const lan = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 10),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.95 })
      );
      lan.scale.set(0.88, 1.22, 0.88);
      lan.position.set(Math.cos(a) * rad, 2.25 + (i % 3) * 0.45, Math.sin(a) * rad - 0.6);
      lan.userData = { baseY: lan.position.y, phase: i * 0.7 };
      group.add(lan);
      lanterns.push(lan);
    }

    // Two pastel firework bursts in the night sky!
    const fwGroups = [];
    [
      [-3.8, 3.8, -7.8, 0xff9ec2],
      [4.1, 4.1, -8.2, 0xffe078],
    ].forEach(([x, y, z, col], idx) => {
      const fg = new THREE.Group();
      fg.position.set(x, y, z);
      const fm = new THREE.MeshBasicMaterial({ color: col });
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.01, 0.75, 5), fm);
        ray.position.set(Math.cos(ang) * 0.55, Math.sin(ang) * 0.55, 0);
        ray.rotation.z = ang - Math.PI / 2;
        fg.add(ray);
      }
      fg.userData = { phase: idx * 2.2 };
      group.add(fg);
      fwGroups.push(fg);
    });

    animItems.push((t) => {
      lanterns.forEach((l) => {
        l.position.y = l.userData.baseY + Math.sin(t * 1.6 + l.userData.phase) * 0.12;
      });
      fwGroups.forEach((fg) => {
        const pulse = 0.72 + Math.sin(t * 1.8 + fg.userData.phase) * 0.28;
        fg.scale.setScalar(pulse);
        fg.rotation.z = t * 0.12;
      });
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 3 + st.userData.phase) * 0.3)));
    });
  } else if (surroundStyle === 'cn_teahouse') {
    // Jiangnan Misty Tea Pavilion: serene jade lake, karst Guilin mountain peaks & swaying bamboo grove!
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x6ea8a6, roughness: 0.22, clearcoat: 0.75 })
    );
    water.position.y = -0.68;
    group.add(water);

    // Ink-wash Guilin karst mountains on the horizon!
    const peakMatA = makeMat(0x6e8f94, { roughness: 0.92 });
    const peakMatB = makeMat(0x88a8ab, { roughness: 0.92 });
    [
      [-6.8, -0.5, -8.8, 2.2, 4.4, 2.2, peakMatA],
      [-3.8, -0.5, -10.5, 2.6, 5.2, 2.6, peakMatB],
      [4.2, -0.5, -9.8, 2.5, 4.8, 2.5, peakMatA],
      [7.2, -0.5, -8.4, 2.1, 3.8, 2.1, peakMatB],
    ].forEach(([x, y, z, sx, sy, sz, m]) => {
      const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.15, 1, 10), m);
      peak.scale.set(sx, sy, sz);
      peak.position.set(x, y + sy * 0.5, z);
      group.add(peak);
    });

    // Tall bamboo groves framing left & right
    const bamMat = makeMat(0x5d945c, { roughness: 0.55 });
    const leafMat = makeMat(0x76b06b, { roughness: 0.65 });
    const stalks = [];
    [
      [-4.1, -2.5], [-4.6, -1.6], [-3.8, -3.4],
      [4.1, -2.4], [4.7, -1.5], [3.9, -3.5],
    ].forEach(([x, z], i) => {
      const sg = new THREE.Group();
      sg.position.set(x, -0.5, z);
      const h = 3.8 + (i % 3) * 0.75;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, h, 8), bamMat);
      pole.position.y = h / 2;
      sg.add(pole);
      for (let k = 0; k < 3; k++) {
        const lf = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), leafMat);
        lf.scale.set(1.8, 0.22, 0.5);
        lf.position.set((k % 2 === 0 ? 0.35 : -0.35), h * (0.58 + k * 0.16), 0);
        lf.rotation.z = k % 2 === 0 ? 0.35 : -0.35;
        sg.add(lf);
      }
      sg.userData = { phase: i * 0.9 };
      group.add(sg);
      stalks.push(sg);
    });

    const clouds = addSoftClouds(group, 0xf2faf8, 0.65, 3.4);
    animItems.push((t) => {
      stalks.forEach((st) => {
        st.rotation.z = Math.sin(t * 1.1 + st.userData.phase) * 0.045;
      });
      clouds.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.12 + c.userData.phase) * 0.5;
      });
    });
  } else if (surroundStyle === 'cn_lantern') {
    // Crimson Lantern Street: warm evening flagstones + floating Kongming golden sky lanterns!
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x4a2324, { roughness: 0.82 })
    );
    ground.position.y = -0.68;
    group.add(ground);

    const stars = addStarfield(group, 30, 0xffe09c);
    const skyLanterns = [];
    const skyLanMat = new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: 0xff7b29,
      emissiveIntensity: 1.0,
      roughness: 0.4,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const dist = 4.6 + (i % 3) * 2.1;
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.34, 8), skyLanMat);
      l.position.set(Math.cos(a) * dist, 1.4 + (i % 5) * 0.85, Math.sin(a) * dist - 2.0);
      l.userData = { baseY: l.position.y, phase: i * 0.8 };
      group.add(l);
      skyLanterns.push(l);
    }

    animItems.push((t) => {
      skyLanterns.forEach((l) => {
        l.position.y = l.userData.baseY + Math.sin(t * 0.9 + l.userData.phase) * 0.26;
      });
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.5 + st.userData.phase) * 0.3)));
    });
  } else if (surroundStyle === 'eg_temple') {
    // Golden Sun Temple: endless desert dunes + TWO iconic Great Pyramids + blazing golden sun!
    const sand = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0xe6be75, { roughness: 0.94 })
    );
    sand.position.y = -0.68;
    group.add(sand);

    const pyrMatA = makeMat(0xd9a759, { roughness: 0.85 });
    const pyrMatB = makeMat(0xc9964a, { roughness: 0.86 });
    const pyr1 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3.8, 4), pyrMatA);
    pyr1.rotation.y = Math.PI / 4;
    pyr1.position.set(-4.8, 1.2, -9.2);
    group.add(pyr1);

    const pyr2 = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.8, 4), pyrMatB);
    pyr2.rotation.y = Math.PI / 4 + 0.15;
    pyr2.position.set(4.9, 0.7, -8.8);
    group.add(pyr2);

    // Warm desert dunes
    const duneMat = makeMat(0xdeb266, { roughness: 0.94 });
    [
      [-5.2, -0.55, -4.8, 4.2, 0.95, 2.2],
      [5.5, -0.55, -4.2, 4.4, 1.05, 2.4],
    ].forEach(([x, y, z, sx, sy, sz]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), duneMat);
      d.scale.set(sx, sy, sz);
      d.position.set(x, y, z);
      group.add(d);
    });

    // Huge golden sun hovering above the horizon!
    const bigSun = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 22, 18),
      new THREE.MeshBasicMaterial({ color: 0xffe594 })
    );
    bigSun.position.set(0.4, 3.6, -12.5);
    group.add(bigSun);
  } else if (surroundStyle === 'eg_oasis') {
    // Starry Nile Oasis: shimmering turquoise oasis waters, tall silhouetted palms & desert stars!
    const nile = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x1e5c73, roughness: 0.18, clearcoat: 0.9 })
    );
    nile.position.y = -0.68;
    group.add(nile);

    const stars = addStarfield(group, 50, 0xfff3c4);
    const trunkMat = makeMat(0x5c3e2b, { roughness: 0.85 });
    const leafMat = makeMat(0x2e6b4d, { roughness: 0.75 });
    [
      [-4.6, -4.5], [4.8, -4.2], [-5.2, -1.2], [5.1, -1.0],
    ].forEach(([x, z]) => {
      const pg = new THREE.Group();
      pg.position.set(x, -0.55, z);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 3.4, 8), trunkMat);
      tr.position.y = 1.7;
      tr.rotation.z = x < 0 ? -0.14 : 0.14;
      pg.add(tr);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fr = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), leafMat);
        fr.scale.set(2.1, 0.18, 0.55);
        fr.position.set(Math.cos(a) * 0.65, 3.35, Math.sin(a) * 0.65);
        fr.rotation.y = -a;
        fr.rotation.z = -0.35;
        pg.add(fr);
      }
      group.add(pg);
    });

    animItems.push((t) => {
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.68 + Math.sin(t * 2.8 + st.userData.phase) * 0.32)));
    });
  } else if (surroundStyle === 'mx_plaza') {
    // Talavera Sun Plaza: terracotta desert terrain, iconic saguaro cacti & sunny clouds!
    const earth = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0xd99262, { roughness: 0.92 })
    );
    earth.position.y = -0.68;
    group.add(earth);

    const cacMat = makeMat(0x4b8f56, { roughness: 0.72 });
    const bloomMat = makeMat(0xff6b8b, { roughness: 0.5 });
    [
      [-4.4, -3.6, 1.1], [4.5, -3.4, 1.2], [-5.2, -0.4, 0.9], [5.0, -0.2, 0.95],
    ].forEach(([x, z, s]) => {
      const cg = new THREE.Group();
      cg.position.set(x, -0.55, z);
      cg.scale.setScalar(s);
      const main = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.8, 8, 12), cacMat);
      main.position.y = 1.1;
      cg.add(main);
      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.7, 6, 10), cacMat);
      armL.position.set(-0.42, 1.25, 0);
      armL.rotation.z = 0.55;
      cg.add(armL);
      const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.65, 6, 10), cacMat);
      armR.position.set(0.42, 1.48, 0);
      armR.rotation.z = -0.55;
      cg.add(armR);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bloomMat);
      fl.position.y = 2.24;
      cg.add(fl);
      group.add(cg);
    });

    const clouds = addSoftClouds(group, 0xffffff, 0.85, 3.8);
    animItems.push((t) => {
      clouds.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.15 + c.userData.phase) * 0.6;
      });
    });
  } else if (surroundStyle === 'mx_fiesta') {
    // Marigold Night Courtyard: warm glowing candle pillars & festive violet night stars!
    const earth = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x522a33, { roughness: 0.88 })
    );
    earth.position.y = -0.68;
    group.add(earth);

    const stars = addStarfield(group, 42, 0xffdf85);
    const glowOrbMat = new THREE.MeshStandardMaterial({
      color: 0xffa62b,
      emissive: 0xff7b1c,
      emissiveIntensity: 1.0,
    });
    const orbs = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), glowOrbMat);
      orb.position.set(Math.cos(a) * 4.4, 0.4 + (i % 3) * 0.45, Math.sin(a) * 4.2 - 1.0);
      orb.userData = { baseY: orb.position.y, phase: i * 0.9 };
      group.add(orb);
      orbs.push(orb);
    }
    animItems.push((t) => {
      orbs.forEach((o) => (o.position.y = o.userData.baseY + Math.sin(t * 2.1 + o.userData.phase) * 0.12));
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.8 + st.userData.phase) * 0.3)));
    });
  } else if (surroundStyle === 'usa_diner') {
    // Route 66 Neon Diner: retro synthwave desert dusk, glowing sunset disc & neon sign towers!
    const road = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x3a2e4d, { roughness: 0.82 })
    );
    road.position.y = -0.68;
    group.add(road);

    const retroSun = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 22, 18),
      new THREE.MeshBasicMaterial({ color: 0xff9b7a })
    );
    retroSun.position.set(0, 2.8, -12.5);
    group.add(retroSun);

    const neonCyan = new THREE.MeshStandardMaterial({ color: 0x5ef2eb, emissive: 0x3ce0d8, emissiveIntensity: 0.95 });
    const neonPink = new THREE.MeshStandardMaterial({ color: 0xff6b9d, emissive: 0xff4585, emissiveIntensity: 0.95 });
    const chrome = makeMat(0xdce6eb, { roughness: 0.25, metalness: 0.8 });
    [-4.8, 4.8].forEach((x, idx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.6, 10), chrome);
      pole.position.set(x, 1.25, -4.8);
      group.add(pole);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 24), idx === 0 ? neonCyan : neonPink);
      ring.position.set(x, 3.1, -4.8);
      group.add(ring);
    });
    const stars = addStarfield(group, 34, 0xffe4f0);
    animItems.push((t) => {
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.5 + st.userData.phase) * 0.3)));
    });
  } else if (surroundStyle === 'usa_canyon') {
    // Starlight Canyon Camp: towering Monument Valley red-rock buttes under a deep starry sky!
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x6e3628, { roughness: 0.94 })
    );
    floor.position.y = -0.68;
    group.add(floor);

    const butteA = makeMat(0x8f402a, { roughness: 0.92 });
    const butteB = makeMat(0x733220, { roughness: 0.94 });
    [
      [-6.5, -0.5, -8.5, 2.4, 4.2, 2.2, butteA],
      [-2.2, -0.5, -10.8, 3.0, 5.0, 2.6, butteB],
      [3.2, -0.5, -10.2, 2.8, 4.6, 2.4, butteA],
      [6.8, -0.5, -8.0, 2.2, 3.8, 2.0, butteB],
    ].forEach(([x, y, z, sx, sy, sz, m]) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.05, 1, 7), m);
      b.scale.set(sx, sy, sz);
      b.position.set(x, y + sy * 0.5, z);
      group.add(b);
    });
    const stars = addStarfield(group, 52, 0xfff1c9);
    animItems.push((t) => {
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.65 + Math.sin(t * 3 + st.userData.phase) * 0.35)));
    });
  } else if (surroundStyle === 'eu_cafe') {
    // Montmartre Café Terrace: Paris cobblestone plaza, glowing miniature Eiffel Tower & vintage street lamps!
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0xb8afa4, { roughness: 0.9 })
    );
    plaza.position.y = -0.68;
    group.add(plaza);

    // Charming stylized Eiffel Tower rising softly on the horizon!
    const towerGrp = new THREE.Group();
    towerGrp.position.set(4.4, -0.55, -8.6);
    const ironMat = makeMat(0x6e5d54, { roughness: 0.55, metalness: 0.45 });
    const base = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.2, 4), ironMat);
    base.rotation.y = Math.PI / 4;
    base.position.y = 1.1;
    towerGrp.add(base);
    const mid = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.4, 4), ironMat);
    mid.rotation.y = Math.PI / 4;
    mid.position.y = 2.8;
    towerGrp.add(mid);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.1, 4), ironMat);
    tip.rotation.y = Math.PI / 4;
    tip.position.y = 4.65;
    towerGrp.add(tip);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe494 })
    );
    beacon.position.y = 5.75;
    towerGrp.add(beacon);
    group.add(towerGrp);

    // Vintage Parisian wrought-iron street lamps flanking the terrace
    const lampPostMat = makeMat(0x2f343a, { roughness: 0.45, metalness: 0.7 });
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffc65c, emissiveIntensity: 0.9 });
    [-4.3, 4.3].forEach((x) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.0, 10), lampPostMat);
      post.position.set(x, 0.95, -2.4);
      group.add(post);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), bulbMat);
      globe.position.set(x, 2.55, -2.4);
      group.add(globe);
    });

    const clouds = addSoftClouds(group, 0xfff8f0, 0.82, 3.9);
    animItems.push((t) => {
      clouds.forEach((c) => {
        c.position.x = c.userData.baseX + Math.sin(t * 0.14 + c.userData.phase) * 0.55;
      });
    });
  } else if (surroundStyle === 'eu_palace') {
    // Royal Velvet Salon: grand marble floor, flanking gilded columns & floating golden crystal chandeliers!
    const marble = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 30, 0.3, 48),
      makeMat(0x521c2c, { roughness: 0.55 })
    );
    marble.position.y = -0.68;
    group.add(marble);

    const colMat = makeMat(0xf2e9dc, { roughness: 0.35 });
    const goldMat = makeMat(0xf0c75e, { roughness: 0.25, metalness: 0.78 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xfff6cf,
      emissive: 0xffd266,
      emissiveIntensity: 0.95,
    });
    [-4.8, 4.8, -5.8, 5.8].forEach((x, idx) => {
      const z = idx < 2 ? -4.2 : -1.2;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.4, 14), colMat);
      col.position.set(x, 1.65, z);
      group.add(col);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.24, 14), goldMat);
      cap.position.set(x, 3.85, z);
      group.add(cap);
    });

    // Two floating golden chandeliers!
    const chandies = [];
    [-2.8, 2.8].forEach((x, idx) => {
      const cg = new THREE.Group();
      cg.position.set(x, 3.25, -3.2);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 24), goldMat);
      ring.rotation.x = Math.PI / 2;
      cg.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), crystalMat);
        c.position.set(Math.cos(a) * 0.55, 0.14, Math.sin(a) * 0.55);
        cg.add(c);
      }
      cg.userData = { baseY: 3.25, phase: idx * 1.5 };
      group.add(cg);
      chandies.push(cg);
    });

    const stars = addStarfield(group, 28, 0xffe49c);
    animItems.push((t) => {
      chandies.forEach((c) => {
        c.position.y = c.userData.baseY + Math.sin(t * 1.1 + c.userData.phase) * 0.08;
        c.rotation.y = t * 0.18;
      });
      stars.forEach((st) => st.scale.setScalar(st.userData.baseScale * (0.7 + Math.sin(t * 2.4 + st.userData.phase) * 0.3)));
    });
  }

  return {
    root: group,
    update(elapsed) {
      for (const fn of animItems) fn(elapsed);
    },
  };
}


// ==================== SPACIOUS REAL 3D COZY CAT HOME ROOM ====================

let roomFloorTexCache = null;
function getRoomHardwoodTexture() {
  if (roomFloorTexCache) return roomFloorTexCache;
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#d3a273';
  ctx.fillRect(0, 0, S, S);

  const plankH = 32;
  for (let row = 0; row < S / plankH; row++) {
    const y = row * plankH;
    const toneShift = (row % 3 === 0 ? 8 : row % 3 === 1 ? -6 : 2);
    ctx.fillStyle = `rgb(${212 + toneShift}, ${163 + toneShift}, ${114 + toneShift})`;
    ctx.fillRect(0, y, S, plankH - 2);

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(130, 78, 38, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y + 10);
    ctx.bezierCurveTo(S * 0.35, y + 6, S * 0.65, y + 15, S, y + 9);
    ctx.stroke();

    // Horizontal plank seam
    ctx.fillStyle = 'rgba(110, 66, 32, 0.28)';
    ctx.fillRect(0, y + plankH - 2, S, 2);

    // Staggered vertical plank joint
    const jointX = ((row * 173 + 90) % (S - 40)) + 20;
    ctx.fillRect(jointX, y, 2, plankH);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2.5);
  roomFloorTexCache = tex;
  return tex;
}

let roomRugTexCache = null;
function getCozyRugTexture() {
  if (roomRugTexCache) return roomRugTexCache;
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f6ebd6';
  ctx.fillRect(0, 0, S, S);

  // Subtle woven concentric texture
  for (let r = 24; r < 245; r += 16) {
    ctx.strokeStyle = r % 32 === 0 ? 'rgba(186, 154, 112, 0.22)' : 'rgba(255, 252, 244, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sage & warm ochre borders
  ctx.strokeStyle = '#6f9c76';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#e5b864';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 204, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  roomRugTexCache = tex;
  return tex;
}

export function buildHomeRoom() {
  const group = new THREE.Group();

  const W = 11.4; // spacious left-to-right width for all 15 world decorations!
  const D = 8.4;  // generous front-to-back depth
  const H = 5.4;  // warm tall ceiling height
  const backZ = -3.4;
  const frontZ = backZ + D; // +5.0
  const centerZ = (backZ + frontZ) / 2; // +0.8

  const floorMat = new THREE.MeshStandardMaterial({
    map: getRoomHardwoodTexture(),
    roughness: 0.72,
    metalness: 0.02,
  });
  const wallMat = makeMat(0xfff4e2, { roughness: 0.88 });
  const wainscotMat = makeMat(0xdfbf97, { roughness: 0.74 });
  const oakMat = makeMat(0x9a643b, { roughness: 0.62 });
  const darkOakMat = makeMat(0x6e4427, { roughness: 0.68 });
  const curtainMat = makeMat(0xf5d6b8, { roughness: 0.86 });
  const sageMat = makeMat(0x749e78, { roughness: 0.78 });

  // 1. Hardwood Floor Slab + Cozy Architectural Base
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.28, D), floorMat);
  floor.position.set(0, -0.14, centerZ);
  floor.receiveShadow = true;
  group.add(floor);

  const floorTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.22, 0.14, D + 0.22), darkOakMat);
  floorTrim.position.set(0, -0.32, centerZ);
  group.add(floorTrim);

  // 2. Large Plush Woven Center Rug beneath the Cat & Wooden Fish!
  const rugMat = new THREE.MeshStandardMaterial({
    map: getCozyRugTexture(),
    roughness: 0.94,
  });
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.18, 2.22, 0.035, 48), rugMat);
  rug.position.set(0, 0.018, 0.22);
  rug.receiveShadow = true;
  group.add(rug);

  // 3. Back Wall with Real Cutout Window Opening (left, right, below, above window!)
  const winW = 3.1;
  const winH = 2.2;
  const winBotY = 1.65;
  const winTopY = winBotY + winH; // 3.85
  const sideSpan = (W - winW) / 2; // 4.15

  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, H, 0.26), wallMat);
  backWallLeft.position.set(-(winW / 2 + sideSpan / 2), H / 2, backZ);
  backWallLeft.receiveShadow = true;
  group.add(backWallLeft);

  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(sideSpan, H, 0.26), wallMat);
  backWallRight.position.set(winW / 2 + sideSpan / 2, H / 2, backZ);
  backWallRight.receiveShadow = true;
  group.add(backWallRight);

  const backWallBelow = new THREE.Mesh(new THREE.BoxGeometry(winW, winBotY, 0.26), wallMat);
  backWallBelow.position.set(0, winBotY / 2, backZ);
  backWallBelow.receiveShadow = true;
  group.add(backWallBelow);

  const backWallAbove = new THREE.Mesh(new THREE.BoxGeometry(winW, H - winTopY, 0.26), wallMat);
  backWallAbove.position.set(0, winTopY + (H - winTopY) / 2, backZ);
  backWallAbove.receiveShadow = true;
  group.add(backWallAbove);

  // Warm Wainscoting & Chair Rail across Back Wall (recessed cleanly from side walls to avoid corner z-fighting)
  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(W - 0.30, 1.24, 0.06), wainscotMat);
  backWainscot.position.set(0, 0.625, backZ + 0.16);
  backWainscot.receiveShadow = true;
  group.add(backWainscot);

  const backRail = new THREE.Mesh(new THREE.BoxGeometry(W - 0.28, 0.09, 0.11), oakMat);
  backRail.position.set(0, 1.275, backZ + 0.18);
  group.add(backRail);

  const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(W - 0.28, 0.18, 0.10), oakMat);
  backBaseboard.position.set(0, 0.095, backZ + 0.18);
  group.add(backBaseboard);

  // 4. Sunlit Window Frame, Sill, Mullions, Sheer Curtains & Pastel Sky View Outside!
  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(winW + 0.6, winH + 0.6),
    new THREE.MeshBasicMaterial({ color: 0xcbe8fa })
  );
  skyPane.position.set(0, winBotY + winH / 2, backZ - 0.55);
  group.add(skyPane);

  // Soft sun & drifting fluffy clouds visible through the room's window!
  const outSun = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff0a8 })
  );
  outSun.position.set(0.85, winBotY + 1.55, backZ - 0.48);
  group.add(outSun);

  const winCloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const winCloudA = new THREE.Group();
  [
    [0, 0, 0.28], [-0.24, -0.05, 0.20], [0.24, -0.04, 0.22],
  ].forEach(([cx, cy, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), winCloudMat);
    p.scale.set(1.2, 0.72, 0.4);
    p.position.set(cx, cy, 0);
    winCloudA.add(p);
  });
  winCloudA.position.set(-0.65, winBotY + 1.35, backZ - 0.42);
  group.add(winCloudA);

  // Window exterior rolling green hill visible at bottom of window
  const outHill = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0x99c282 })
  );
  outHill.scale.set(1.6, 0.45, 0.25);
  outHill.position.set(-0.2, winBotY + 0.05, backZ - 0.45);
  group.add(outHill);

  // Wooden window frame & crossbars
  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.36, 0.12, 0.36), oakMat);
  sill.position.set(0, winBotY - 0.02, backZ + 0.16);
  sill.castShadow = true;
  group.add(sill);

  const winTopFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.34, 0.12, 0.32), oakMat);
  winTopFrame.position.set(0, winTopY + 0.04, backZ + 0.13);
  group.add(winTopFrame);

  [-winW / 2, winW / 2].forEach((x) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, winH + 0.08, 0.26), oakMat);
    side.position.set(x, winBotY + winH / 2, backZ + 0.12);
    group.add(side);
  });
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH, 0.10), oakMat);
  mullionV.position.set(0, winBotY + winH / 2, backZ + 0.08);
  group.add(mullionV);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.06, 0.10), oakMat);
  mullionH.position.set(0, winBotY + winH * 0.48, backZ + 0.08);
  group.add(mullionH);

  // Curtain rod & soft draped curtains framing the window
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, winW + 1.05, 10), darkOakMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, winTopY + 0.22, backZ + 0.24);
  group.add(rod);
  [-1, 1].forEach((side) => {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, winH + 0.55, 12), curtainMat);
    curtain.scale.set(1.0, 1.0, 0.42);
    curtain.position.set(side * (winW / 2 + 0.22), winBotY + winH / 2 - 0.06, backZ + 0.24);
    curtain.castShadow = true;
    group.add(curtain);
  });

  // Tiny potted succulent on the sunlit window sill!
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.14, 12), makeMat(0xd47852));
  pot.position.set(0.95, winBotY + 0.11, backZ + 0.22);
  group.add(pot);
  const plant = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), sageMat);
  plant.scale.set(1.1, 0.85, 1.1);
  plant.position.set(0.95, winBotY + 0.22, backZ + 0.22);
  group.add(plant);

  // 5. Left & Right Cozy Room Walls with Wainscoting, Shelves & Framed Art
  [-1, 1].forEach((side) => {
    const wallX = side * (W / 2);
    const sideWallH = H - 0.04;
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, sideWallH, D - 0.04), wallMat);
    sideWall.position.set(wallX, sideWallH / 2, centerZ + 0.02);
    sideWall.receiveShadow = true;
    group.add(sideWall);

    const sideWainscot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.24, D - 0.30), wainscotMat);
    sideWainscot.position.set(wallX - side * 0.16, 0.625, centerZ + 0.06);
    sideWainscot.receiveShadow = true;
    group.add(sideWainscot);

    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, D - 0.26), oakMat);
    sideRail.position.set(wallX - side * 0.18, 1.27, centerZ + 0.06);
    group.add(sideRail);

    const sideBase = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, D - 0.26), oakMat);
    sideBase.position.set(wallX - side * 0.18, 0.09, centerZ + 0.06);
    group.add(sideBase);

    // Timber corner pillar tucked cleanly between floor & top ceiling beams
    const postH = H - 0.18;
    const cornerPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, postH, 0.24), oakMat);
    cornerPost.position.set(wallX - side * 0.15, postH / 2 + 0.01, backZ + 0.15);
    group.add(cornerPost);

    // Top cornice beam cleanly capping the full top edge of the side wall (no coplanar z-fighting!)
    const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, D + 0.04), oakMat);
    sideBeam.position.set(wallX - side * 0.02, H - 0.07, centerZ);
    group.add(sideBeam);
  });

  // Back top ceiling beam cleanly capping the back wall & corners (slightly proud of side beams to avoid corner z-fighting)
  const backBeam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.38, 0.26, 0.38), oakMat);
  backBeam.position.set(0, H - 0.06, backZ + 0.03);
  group.add(backBeam);

  // Back-left wall floating wooden souvenir shelf with tiny cozy books!
  const shelfL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.34), oakMat);
  shelfL.position.set(-3.45, 2.75, backZ + 0.28);
  shelfL.castShadow = true;
  group.add(shelfL);
  [
    [-3.95, 0xd65b4a, 0.28], [-3.78, 0x5c9678, 0.34], [-3.62, 0xe8b64d, 0.24],
  ].forEach(([bx, col, bh]) => {
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.11, bh, 0.22), makeMat(col, { roughness: 0.72 }));
    book.position.set(bx, 2.79 + bh / 2, backZ + 0.28);
    group.add(book);
  });

  // Back-right wall framed travel postcard / world art print!
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.12, 0.07), oakMat);
  frameOuter.position.set(3.45, 2.85, backZ + 0.17);
  group.add(frameOuter);
  const frameArt = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.94, 0.08), makeMat(0xdfeee8, { roughness: 0.85 }));
  frameArt.position.set(3.45, 2.85, backZ + 0.175);
  group.add(frameArt);
  const artSun = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), new THREE.MeshBasicMaterial({ color: 0xf4a259 }));
  artSun.position.set(3.75, 3.05, backZ + 0.225);
  group.add(artSun);
  const artHill = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.42, 4), makeMat(0x6e9c7a));
  artHill.scale.set(1.2, 1.0, 0.12);
  artHill.position.set(3.25, 2.62, backZ + 0.22);
  group.add(artHill);

  // Soft warm sunlit floor patch streaming diagonally from the window
  const sunPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.6),
    new THREE.MeshBasicMaterial({ color: 0xfff5d4, transparent: true, opacity: 0.18, depthWrite: false })
  );
  sunPatch.rotation.x = -Math.PI / 2;
  sunPatch.position.set(0.15, 0.04, -1.25);
  group.add(sunPatch);

  return {
    root: group,
    update(elapsed) {
      winCloudA.position.x = -0.65 + Math.sin(elapsed * 0.22) * 0.42;
    },
  };
}
