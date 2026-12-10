// Procedural high-resolution studio PBR textures & softbox environment for the Expedition Garage 3D Showroom.
// Generates vulcanized tire rubber + sidewall lettering, drilled brake rotors, CNC shock threads,
// sandblasted cast aluminum, brushed billet metal, fluted optics lenses, and a warm studio softbox IBL.
import * as THREE from 'three/webgpu';

function makeCanvas(w, h, draw, { srgb = false, repeat = [1, 1], anisotropy = 4 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = anisotropy;
  return t;
}

/** Draw curved text along a circle of radius r centered at (cx, cy). */
function drawArcText(g, text, cx, cy, r, startAngle, stepAngle) {
  for (let i = 0; i < text.length; i++) {
    const a = startAngle + i * stepAngle;
    g.save();
    g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.rotate(a + Math.PI / 2);
    g.fillText(text[i], 0, 0);
    g.restore();
  }
}

/** Procedural 512×512 off-road tire sidewall ring (albedo + raised tread/lettering bump). */
export function createTireSidewallTextures(specLabel = '40×13.5R17', accentGold = false) {
  const drawSidewall = (g, w, h, isBump) => {
    const cx = w / 2, cy = h / 2, R = w * 0.49;
    g.fillStyle = isBump ? '#787878' : '#1f2125';
    g.fillRect(0, 0, w, h);

    // Subtle concentric molded rubber rings & grain
    for (let r = R * 0.56; r < R * 0.96; r += 3) {
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.strokeStyle = isBump ? 'rgba(145,145,145,0.22)' : 'rgba(255,255,255,0.025)';
      g.lineWidth = 1.2;
      g.stroke();
    }

    // Outer shoulder mud-biter scallops molded into sidewall
    const teeth = 28;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      g.fillStyle = isBump ? '#dcdcdc' : '#17191c';
      g.beginPath();
      g.roundRect(R * 0.81, -7, R * 0.16, i % 2 === 0 ? 15 : 11, 3);
      g.fill();
      g.restore();
    }

    // Raised inner protective bead rib
    g.beginPath();
    g.arc(cx, cy, R * 0.62, 0, Math.PI * 2);
    g.strokeStyle = isBump ? '#d4d4d4' : '#2b2e34';
    g.lineWidth = 7;
    g.stroke();

    // Raised radial sipes between lettering bands
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      g.fillStyle = isBump ? '#a6a6a6' : 'rgba(12,13,15,0.45)';
      g.fillRect(R * 0.65, -1, R * 0.12, 2);
      g.restore();
    }

    // Embossed raised sidewall lettering ("GOLDEN LINE EXPEDITION" + size spec!)
    g.font = '800 22px system-ui, "Helvetica Neue", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = isBump ? '#ffffff' : (accentGold ? '#d9b56c' : '#d8dce2');
    drawArcText(g, 'GOLDEN LINE · M/T', cx, cy, R * 0.725, -Math.PI * 0.72, 0.088);
    g.font = '700 18px system-ui, "Helvetica Neue", sans-serif';
    g.fillStyle = isBump ? '#ececec' : (accentGold ? '#c99f54' : '#a6adb8');
    drawArcText(g, specLabel, cx, cy, R * 0.725, Math.PI * 0.34, 0.082);
  };

  return {
    map: makeCanvas(512, 512, (g, w, h) => drawSidewall(g, w, h, false), { srgb: true }),
    bumpMap: makeCanvas(512, 512, (g, w, h) => drawSidewall(g, w, h, true)),
  };
}

/** Procedural 256×256 cross-drilled & slotted cast-iron brake rotor texture. */
export function createBrakeRotorTextures() {
  const drawRotor = (g, w, h, isBump) => {
    const cx = w / 2, cy = h / 2, R = w * 0.48;
    g.fillStyle = isBump ? '#808080' : '#9aa3ad';
    g.fillRect(0, 0, w, h);

    // Concentric machined brake pad wear rings
    for (let r = R * 0.42; r < R; r += 2) {
      const shade = 138 + Math.round(Math.sin(r * 1.9) * 18);
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.strokeStyle = isBump ? `rgb(${shade},${shade},${shade})` : `rgb(${shade + 12},${shade + 14},${shade + 18})`;
      g.lineWidth = 1.4;
      g.stroke();
    }

    // Swept cooling slots + cross-drilled ventilation holes
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      g.strokeStyle = isBump ? '#181818' : '#24282e';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(R * 0.50, -6);
      g.lineTo(R * 0.92, 10);
      g.stroke();
      for (let d = 0; d < 3; d++) {
        g.beginPath();
        g.arc(R * (0.56 + d * 0.14), -16 - d * 3, 3.2, 0, Math.PI * 2);
        g.fillStyle = isBump ? '#101010' : '#14171c';
        g.fill();
      }
      g.restore();
    }

    // Dark recessed rotor hat center
    g.beginPath();
    g.arc(cx, cy, R * 0.42, 0, Math.PI * 2);
    g.fillStyle = isBump ? '#505050' : '#2c3036';
    g.fill();
  };

  return {
    map: makeCanvas(256, 256, (g, w, h) => drawRotor(g, w, h, false), { srgb: true }),
    bumpMap: makeCanvas(256, 256, (g, w, h) => drawRotor(g, w, h, true)),
  };
}

/** Shared industrial micro-detail PBR maps: brushed billet, sandblasted cast metal, ACME shock threads, rubber grain, fluted lens. */
export function createShowroomTextures() {
  const brushed = makeCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const n = Math.sin(y * 37.1) * 0.5 + Math.sin(y * 113.7) * 0.3 + Math.sin(y * 7.3) * 0.2;
      const v = Math.max(40, Math.min(220, Math.round(128 + n * 38)));
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(0, y, w, 1);
    }
  }, { repeat: [2, 2] });

  const castMetal = makeCanvas(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const s1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const s2 = Math.sin((x >> 1) * 39.346 + (y >> 1) * 11.135) * 24634.6345;
        const n = (s1 - Math.floor(s1)) * 0.55 + (s2 - Math.floor(s2)) * 0.45;
        const v = Math.round(84 + n * 88);
        const o = (y * w + x) * 4;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = v;
        img.data[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [3, 3] });

  const shockThread = makeCanvas(128, 256, (g, w, h) => {
    for (let y = 0; y < h; y++) {
      const wave = Math.sin((y / h) * Math.PI * 2 * 44) * 0.5 + 0.5;
      const v = Math.round(35 + wave * 205);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(0, y, w, 1);
    }
  }, { repeat: [1, 2] });

  const rubberGrain = makeCanvas(256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const s = Math.sin(i * 19.37 + (i >> 8) * 91.73) * 43758.5453;
      const v = Math.round(92 + (s - Math.floor(s)) * 74);
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [4, 4] });

  const flutedLens = makeCanvas(256, 128, (g, w, h) => {
    for (let x = 0; x < w; x++) {
      const ridge = Math.sin((x / w) * Math.PI * 2 * 36) * 0.5 + 0.5;
      const v = Math.round(65 + ridge * 170);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, 0, 1, h);
    }
  }, { repeat: [2, 1] });

  const carbonWeave = makeCanvas(128, 128, (g, w, h) => {
    g.fillStyle = '#222428';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        const alt = ((x + y) / 8) % 2 === 0;
        g.fillStyle = alt ? '#363940' : '#1b1d21';
        g.fillRect(x, y, 7, 4);
        g.fillStyle = alt ? '#1b1d21' : '#363940';
        g.fillRect(x, y + 4, 7, 4);
      }
    }
  }, { srgb: true, repeat: [4, 4] });

  // Brushed dark walnut / slate workbench plinth top texture with concentric subtle lathe sheen
  const plinthTop = makeCanvas(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    const rad = g.createRadialGradient(cx, cy, 20, cx, cy, w * 0.5);
    rad.addColorStop(0, '#322820');
    rad.addColorStop(0.55, '#251d17');
    rad.addColorStop(0.88, '#1a1410');
    rad.addColorStop(1, '#120e0b');
    g.fillStyle = rad;
    g.fillRect(0, 0, w, h);
    // Subtle concentric machined turntable grooves
    for (let r = 28; r < w * 0.49; r += 6) {
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.strokeStyle = r % 36 === 0 ? 'rgba(217,181,110,0.14)' : 'rgba(255,244,220,0.03)';
      g.lineWidth = 1;
      g.stroke();
    }
  }, { srgb: true });

  // Embossed engine plaque ("392 HEMI · EXPEDITION" / "3.6L PENTASTAR")
  const makePlaque = (title, sub, bg, fg, border) => makeCanvas(256, 96, (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = border;
    g.lineWidth = 6;
    g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = fg;
    g.font = '900 34px system-ui, Impact, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(title, w / 2, h * 0.40);
    g.font = '700 16px system-ui, sans-serif';
    g.fillStyle = border;
    g.fillText(sub, w / 2, h * 0.74);
  }, { srgb: true });

  return {
    brushed,
    castMetal,
    shockThread,
    rubberGrain,
    flutedLens,
    carbonWeave,
    plinthTop,
    rotor: createBrakeRotorTextures(),
    plaqueHemi: makePlaque('392 HEMI', 'GOLDEN LINE V8', '#181410', '#f5dca4', '#d8a64d'),
    plaqueSC:   makePlaque('SUPERCHARGED', 'TWIN-SCREW 4×4', '#1a1c20', '#eef2f6', '#c82e24'),
    plaqueEcu:  makePlaque('4:1 PRO ECU', 'TORQUE MAP', '#1c1710', '#f5d996', '#d9a44b'),
  };
}

/** High-contrast automotive product-photography softbox studio IBL scene. */
export function buildStudioEnvScene() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x16120e);
  const addSoftbox = (pos, rot, w, h, color) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    );
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    env.add(mesh);
  };
  // Bright overhead warm-white key strip (creates sharp automotive specular horizon line on curves!)
  addSoftbox([0, 5.2, 0.8], [Math.PI / 2, 0, 0], 9.0, 3.6, 0xfff4e0);
  // Secondary narrow highlight strip overhead-back for metallic rim pops
  addSoftbox([0, 4.6, -4.0], [Math.PI * 0.68, 0, 0], 10.0, 1.4, 0xdcecff);
  // Warm golden-hour side key softbox (matches Golden Line palette)
  addSoftbox([5.4, 2.2, 3.2], [0, -Math.PI * 0.36, 0], 4.8, 3.6, 0xffe0b2);
  // Cool slate rim strip on opposite side for crisp edge separation
  addSoftbox([-5.4, 2.0, -2.0], [0, Math.PI * 0.42, 0], 4.6, 3.8, 0xa4c8f0);
  // Low warm oak floor bounce so undersides never go dead black
  addSoftbox([0, -4.0, 0], [-Math.PI / 2, 0, 0], 10.0, 10.0, 0x3b2c1d);
  return env;
}
