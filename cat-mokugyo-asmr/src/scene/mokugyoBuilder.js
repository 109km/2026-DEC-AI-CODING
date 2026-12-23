import * as THREE from 'three';
import { getFishTextures, getWovenMatTexture } from './mokugyoTextures.js';

function buildCustomFishBase(root, skinId, trimHex) {
  const goldMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.32, metalness: 0.62 });

  if (skinId === 'cypress_bass') {
    // Natural thick tree-ring cedar-bark slab + braided moss-green Zen cord ring!
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.92 });
    const ringWoodMat = new THREE.MeshStandardMaterial({ color: 0xc2935c, roughness: 0.72 });
    const mossCordMat = new THREE.MeshStandardMaterial({ color: 0x4b6e50, roughness: 0.84 });

    const slabGeo = new THREE.CylinderGeometry(0.60, 0.62, 0.068, 20);
    const sPos = slabGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const x = sPos.getX(i);
      const z = sPos.getZ(i);
      const a = Math.atan2(z, x);
      const organic = 1 + Math.sin(a * 3) * 0.05 + Math.cos(a * 5 + 1.2) * 0.03;
      sPos.setX(i, x * organic * 1.06);
      sPos.setZ(i, z * organic * 0.92);
    }
    slabGeo.computeVertexNormals();
    const slab = new THREE.Mesh(slabGeo, barkMat);
    slab.position.y = 0.034;
    slab.castShadow = true;
    slab.receiveShadow = true;
    root.add(slab);

    const topFace = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.012, 24), ringWoodMat);
    topFace.scale.set(1.06, 1, 0.92);
    topFace.position.y = 0.068;
    topFace.receiveShadow = true;
    root.add(topFace);

    const mossRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.038, 12, 36), mossCordMat);
    mossRing.rotation.x = Math.PI / 2;
    mossRing.scale.set(1.08, 0.94, 1);
    mossRing.position.y = 0.095;
    mossRing.castShadow = true;
    root.add(mossRing);
    return 0.125;
  }

  if (skinId === 'ebony') {
    // 12-petal sculpted antique-bronze & moss-velvet sacred lotus pedestal!
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x9b7438, roughness: 0.34, metalness: 0.72 });
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x2d3b2c, roughness: 0.85 });

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.055, 24), bronzeMat);
    foot.position.y = 0.028;
    foot.castShadow = true;
    foot.receiveShadow = true;
    root.add(foot);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.075, 24), velvetMat);
    cup.position.y = 0.09;
    cup.receiveShadow = true;
    root.add(cup);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bronzeMat);
      petal.scale.set(1.15, 0.44, 0.68);
      petal.position.set(Math.cos(a) * 0.44, 0.095, Math.sin(a) * 0.44);
      petal.rotation.y = -a;
      petal.rotation.z = 0.34;
      petal.castShadow = true;
      root.add(petal);
    }
    return 0.145;
  }

  if (skinId === 'giant_temple') {
    // Monumental 4-legged carved vermilion-lacquer & brass temple altar frame cradling a circular crimson bolster!
    const lacquerMat = new THREE.MeshStandardMaterial({ color: 0x6b1814, roughness: 0.34, metalness: 0.12 });
    const crimsonPadMat = new THREE.MeshStandardMaterial({ color: 0xa62620, roughness: 0.72, metalness: 0.05 });

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.036, 12, 36), lacquerMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.036;
    baseRing.castShadow = true;
    baseRing.receiveShadow = true;
    root.add(baseRing);

    const upperRing = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.032, 12, 36), lacquerMat);
    upperRing.rotation.x = Math.PI / 2;
    upperRing.position.y = 0.135;
    upperRing.castShadow = true;
    root.add(upperRing);

    // 4 carved curved temple altar legs with brass feet
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.14, 10), lacquerMat);
      leg.position.set(Math.cos(a) * 0.51, 0.08, Math.sin(a) * 0.51);
      leg.rotation.z = -Math.cos(a) * 0.14;
      leg.rotation.x = Math.sin(a) * 0.14;
      leg.castShadow = true;
      root.add(leg);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), goldMat);
      cap.position.set(Math.cos(a) * 0.53, 0.03, Math.sin(a) * 0.53);
      root.add(cap);
    }

    // Thick circular imperial crimson padded bolster ring
    const bolster = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.078, 16, 40), crimsonPadMat);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.y = 0.175;
    bolster.castShadow = true;
    bolster.receiveShadow = true;
    root.add(bolster);

    const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.012, 8, 40), goldMat);
    brassTrim.rotation.x = Math.PI / 2;
    brassTrim.position.y = 0.148;
    root.add(brassTrim);
    return 0.185;
  }

  if (skinId === 'camphor') {
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xc93b2b, roughness: 0.72, metalness: 0.06 });
    const geo = new THREE.BoxGeometry(0.98, 0.19, 0.98, 16, 6, 16);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const nx = x / 0.49;
      const nz = z / 0.49;
      const edge = Math.min(1, Math.max(Math.abs(nx), Math.abs(nz)));
      const puff = Math.cos(Math.min(1, Math.hypot(nx * 0.72, nz * 0.72)) * Math.PI * 0.5);
      const centerDip = Math.exp(-((x * x + z * z) / 0.11)) * 0.045;
      const pinch = 1.0 - Math.pow(edge, 2.2) * 0.56;
      const newY = y * pinch + (y > 0 ? puff * 0.065 - centerDip : 0);
      pos.setXYZ(i, x * (1 + 0.04 * (1 - edge)), newY, z * (1 + 0.04 * (1 - edge)));
    }
    geo.computeVertexNormals();
    const pillow = new THREE.Mesh(geo, pillowMat);
    pillow.position.y = 0.095;
    pillow.rotation.y = Math.PI * 0.08;
    pillow.castShadow = true;
    pillow.receiveShadow = true;
    root.add(pillow);

    const cornerPts = [
      new THREE.Vector3(-0.49, 0.095, -0.49),
      new THREE.Vector3(0.49, 0.095, -0.49),
      new THREE.Vector3(0.49, 0.095, 0.49),
      new THREE.Vector3(-0.49, 0.095, 0.49),
    ];
    const trimGrp = new THREE.Group();
    trimGrp.rotation.y = Math.PI * 0.08;
    const edgeCurve = new THREE.CatmullRomCurve3(cornerPts, true, 'catmullrom', 0.18);
    const piping = new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 44, 0.017, 8, true), goldMat);
    trimGrp.add(piping);

    cornerPts.forEach((pt) => {
      const tassel = new THREE.Group();
      tassel.position.set(pt.x * 1.04, 0.085, pt.z * 1.04);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), goldMat);
      const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.085, 10), goldMat);
      skirt.position.y = -0.045;
      tassel.add(knot, skirt);
      trimGrp.add(tassel);
    });
    root.add(trimGrp);
    return 0.16;
  }

  if (skinId === 'bamboo') {
    const tatamiMat = new THREE.MeshStandardMaterial({ map: getWovenMatTexture('tatami'), roughness: 0.86, metalness: 0.02 });
    const clothRimMat = new THREE.MeshStandardMaterial({ color: 0x6f9460, roughness: 0.82 });

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.57, 0.052, 40), tatamiMat);
    disc.position.y = 0.026;
    disc.castShadow = true;
    disc.receiveShadow = true;
    root.add(disc);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.036, 12, 42), clothRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.032;
    rim.castShadow = true;
    rim.receiveShadow = true;
    root.add(rim);
    return 0.095;
  }

  if (skinId === 'jade' || skinId === 'sakura') {
    const petalCount = 8;
    const cushionMat = new THREE.MeshStandardMaterial({
      color: skinId === 'jade' ? 0x34468c : 0x9b4860,
      roughness: skinId === 'jade' ? 0.56 : 0.78,
      metalness: skinId === 'jade' ? 0.14 : 0.04,
    });

    const centerPad = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.11, 24), cushionMat);
    centerPad.position.y = 0.055;
    centerPad.receiveShadow = true;
    root.add(centerPad);

    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), cushionMat);
      petal.scale.set(1.25, 0.46, 0.88);
      petal.position.set(Math.cos(a) * 0.37, 0.088, Math.sin(a) * 0.37);
      petal.rotation.y = -a;
      petal.castShadow = true;
      petal.receiveShadow = true;
      root.add(petal);

      const pipe = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.012, 8, 18, Math.PI * 1.1), goldMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.rotation.z = -a - Math.PI * 0.55;
      pipe.scale.set(1.22, 0.88, 1.0);
      pipe.position.set(Math.cos(a) * 0.38, 0.092, Math.sin(a) * 0.38);
      root.add(pipe);
    }
    return 0.145;
  }

  const trayMat = new THREE.MeshStandardMaterial({ map: getWovenMatTexture('bamboo_tray'), roughness: 0.78 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x7c9758, roughness: 0.72 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xdcc792, roughness: 0.78 });
  const washiMat = new THREE.MeshStandardMaterial({ color: 0xf7eed8, roughness: 0.90, side: THREE.DoubleSide });

  const trayDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.56, 0.042, 40), trayMat);
  trayDisc.position.y = 0.022;
  trayDisc.castShadow = true;
  trayDisc.receiveShadow = true;
  root.add(trayDisc);

  const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.036, 12, 44), rimMat);
  trayRim.rotation.x = Math.PI / 2;
  trayRim.position.y = 0.044;
  trayRim.castShadow = true;
  root.add(trayRim);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 12), tieMat);
    tie.position.set(Math.cos(a) * 0.585, 0.044, Math.sin(a) * 0.585);
    tie.rotation.y = -a;
    root.add(tie);
  }

  const paperGeo = new THREE.PlaneGeometry(0.84, 0.84, 12, 12);
  paperGeo.rotateX(-Math.PI / 2);
  const pPos = paperGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const z = pPos.getZ(i);
    const r = Math.hypot(x, z);
    const curl = Math.max(0, r - 0.25) * 0.095 + Math.sin(x * 9 + z * 7) * 0.007;
    pPos.setY(i, curl);
  }
  paperGeo.computeVertexNormals();
  const washi = new THREE.Mesh(paperGeo, washiMat);
  washi.position.y = 0.048;
  washi.rotation.y = 0.36;
  washi.receiveShadow = true;
  root.add(washi);
  return 0.095;
}

function addCustomFishEyes(fishPivot, skinId, bodyMat, slotMat, goldMat) {
  for (const zSide of [1, -1]) {
    if (skinId === 'cypress_bass') {
      // Minimalist tranquil carved Zen closed-meditation crescent arches
      const zenArc = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.015, 8, 20, Math.PI * 0.76), slotMat);
      zenArc.position.set(0.32, 0.44, zSide * 0.355);
      zenArc.rotation.y = zSide > 0 ? 0.46 : Math.PI - 0.46;
      zenArc.rotation.z = Math.PI + 0.36;
      fishPivot.add(zenArc);
    } else if (skinId === 'ebony') {
      // Luminous inlaid antique-gold ring eyes + tiny meditative gold brow dot
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.24, 0.47, zSide * 0.395);
      eyeGrp.rotation.y = zSide > 0 ? 0.52 : Math.PI - 0.52;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 22), goldMat);
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), slotMat);
      center.scale.set(1.0, 1.0, 0.55);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), goldMat);
      dot.position.set(0, 0.085, 0.006);
      eyeGrp.add(ring, center, dot);
      fishPivot.add(eyeGrp);
    } else if (skinId === 'giant_temple') {
      // Clean smooth hand-carved mahogany wood above the mouth slit (no eye protrusion)
    } else if (skinId === 'camphor') {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.28, 0.455, zSide * 0.375);
      eyeGrp.rotation.y = zSide > 0 ? 0.48 : Math.PI - 0.48;

      const socket = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 8, 18), slotMat);
      socket.scale.set(1.25, 0.85, 0.65);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), bodyMat);
      orb.scale.set(1.12, 0.82, 0.55);
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.015, 8, 16, Math.PI * 0.9), bodyMat);
      brow.position.set(-0.005, 0.022, 0.01);
      brow.rotation.z = 0.14;
      eyeGrp.add(socket, orb, brow);
      fishPivot.add(eyeGrp);
    } else if (skinId === 'bamboo') {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.015, 8, 18, Math.PI * 0.82), slotMat);
      arc.position.set(0.24, 0.46, zSide * 0.395);
      arc.rotation.y = zSide > 0 ? 0.46 : Math.PI - 0.46;
      arc.rotation.z = Math.PI + 0.28;
      fishPivot.add(arc);
    } else if (skinId === 'jade') {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.28, 0.455, zSide * 0.378);
      eyeGrp.rotation.y = zSide > 0 ? 0.50 : Math.PI - 0.50;

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 8, 18), goldMat);
      rim.scale.set(1.22, 0.88, 0.7);
      const cabochon = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), bodyMat);
      cabochon.scale.set(1.08, 0.84, 0.62);
      eyeGrp.add(rim, cabochon);
      fishPivot.add(eyeGrp);
    } else if (skinId === 'sakura') {
      const eyeGrp = new THREE.Group();
      eyeGrp.position.set(0.28, 0.445, zSide * 0.382);
      eyeGrp.rotation.y = zSide > 0 ? 0.50 : Math.PI - 0.50;

      const lid = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 8, 18), bodyMat);
      lid.scale.set(1.22, 0.86, 0.68);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), bodyMat);
      orb.scale.set(1.08, 0.82, 0.62);
      orb.position.z = 0.008;
      eyeGrp.add(lid, orb);
      fishPivot.add(eyeGrp);
    } else {
      const smileEye = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 18, Math.PI * 0.88), slotMat);
      smileEye.position.set(0.26, 0.445, zSide * 0.39);
      smileEye.rotation.y = zSide > 0 ? 0.48 : Math.PI - 0.48;
      smileEye.rotation.z = 0.18;
      fishPivot.add(smileEye);
    }
  }
}

function addCustomFishCraftDetails(fishPivot, skinId, bodyMat, slotMat, goldMat) {
  if (skinId === 'cypress_bass') {
    // Aged Cypress (千年古柏木鱼 · Kyoto Zen Wabi-Sabi Hinoki Craft):
    // Clean minimalist organic Japanese Zen form — NO protruding handle, NO sharp needles!
    // Smooth flush folded hinoki wood tail + calm carved Karesansui (Zen wave) horizontal side reliefs!
    const hinokiMat = new THREE.MeshStandardMaterial({ color: 0x764827, roughness: 0.68 });
    const mossAccentMat = new THREE.MeshStandardMaterial({ color: 0x4f7450, roughness: 0.78 });

    // Smooth flush carved wooden tail fold hugging the rear curve organically
    for (const zSide of [-1, 1]) {
      const tailFold = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), hinokiMat);
      tailFold.scale.set(1.35, 0.95, 0.42);
      tailFold.position.set(-0.56, 0.35, zSide * 0.045);
      tailFold.rotation.y = zSide * 0.18;
      tailFold.castShadow = true;
      fishPivot.add(tailFold);
    }

    // Soft rounded mossy Zen pebble accent tucked cleanly on the rear shoulder (zero sharp cones!)
    const mossKnot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), mossAccentMat);
    mossKnot.scale.set(1.3, 0.55, 1.0);
    mossKnot.position.set(-0.49, 0.47, 0.04);
    fishPivot.add(mossKnot);

    // Serene Karesansui (Zen raked-sand wave) smooth carved side grooves
    for (const zSide of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.32 - i * 0.04, 0.014, 10, 24, Math.PI * 0.55), slotMat);
        rib.position.set(-0.04 + i * 0.03, 0.31 - i * 0.055, zSide * 0.355);
        rib.rotation.x = Math.PI / 2;
        rib.rotation.z = zSide > 0 ? -Math.PI * 0.28 : Math.PI * 0.72;
        fishPivot.add(rib);
      }
    }
    return;
  }

  if (skinId === 'ebony') {
    // Ancient Ebony (乌木沉香鱼 · Jiangnan Literati Incense & Mala-Bead Craft):
    // Rounded sculptural obsidian-ebony incense orb with smooth golden Mala prayer beads along the spine
    // and a compact flush lotus-bud rear clasp (NO sharp spikes, NO protruding large hoop!)
    const ebonyTailMat = new THREE.MeshStandardMaterial({ color: 0x1e1919, roughness: 0.40, metalness: 0.08 });
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xc99c4a, roughness: 0.28, metalness: 0.78 });

    // Compact flush carved ebony lotus-bud tail clasp hugging the rear orb tightly
    const budBody = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 14), ebonyTailMat);
    budBody.scale.set(1.18, 0.92, 0.78);
    budBody.position.set(-0.50, 0.35, 0);
    budBody.castShadow = true;
    fishPivot.add(budBody);

    const budCollar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.015, 10, 22), bronzeMat);
    budCollar.rotation.y = Math.PI / 2;
    budCollar.position.set(-0.46, 0.35, 0);
    fishPivot.add(budCollar);

    const budPearl = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 12), bronzeMat);
    budPearl.position.set(-0.60, 0.35, 0);
    fishPivot.add(budPearl);

    // Smooth rounded Mala prayer-bead garland (7 polished spherical antique-bronze beads nestled flush along the spine — zero spikes!)
    for (let i = 0; i < 7; i++) {
      const a = 0.38 + i * 0.22;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), bronzeMat);
      bead.position.set(-Math.cos(a) * 0.46, 0.36 + Math.sin(a) * 0.455, 0);
      fishPivot.add(bead);
    }

    // Twin inlaid golden crescent moon cheek accents
    for (const zSide of [-1, 1]) {
      const moon = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 18, Math.PI * 1.15), bronzeMat);
      moon.position.set(-0.08, 0.38, zSide * 0.465);
      moon.rotation.y = zSide > 0 ? 0.18 : Math.PI - 0.18;
      moon.rotation.z = 0.65;
      fishPivot.add(moon);
    }
    return;
  }

  if (skinId === 'giant_temple') {
    // Grand Hall Giant Fish (大雄宝殿巨木鱼 · Monumental Chinese Monastery Hall Drum-Fish):
    // NO protruding handle (real giant hall mokugyo are self-contained monumental carved drums!) & NO sharp spikes!
    // Features flush-carved golden lotus-pearl medallion recessed on the rear curve, smooth rounded golden temple wave bosses along the spine, and brass acoustic collars!
    const giantWoodMat = new THREE.MeshStandardMaterial({ color: 0x6e2612, roughness: 0.32, metalness: 0.08 });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe07a,
      emissive: new THREE.Color(0x6b4308),
      emissiveIntensity: 0.30,
      roughness: 0.16,
      metalness: 0.86,
      clearcoat: 0.72,
    });

    // Flush-recessed imperial golden pearl medallion hugged cleanly by smooth carved rear wood lips (zero protruding handle!)
    const rearMedallion = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 18), pearlMat);
    rearMedallion.scale.set(0.65, 1.0, 1.0);
    rearMedallion.position.set(-0.54, 0.36, 0);
    fishPivot.add(rearMedallion);

    const rearFrame = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 10, 26), goldMat);
    rearFrame.rotation.y = Math.PI / 2;
    rearFrame.position.set(-0.52, 0.36, 0);
    fishPivot.add(rearFrame);

    // Smooth rounded flush-carved temple carp-tail wave scrolls hugging the rear cheeks closely
    for (const zSide of [-1, 1]) {
      const cheekScroll = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 10, 20, Math.PI * 0.85), giantWoodMat);
      cheekScroll.position.set(-0.42, 0.36, zSide * 0.18);
      cheekScroll.rotation.y = zSide > 0 ? 0.55 : Math.PI - 0.55;
      cheekScroll.rotation.z = Math.PI * 0.55;
      fishPivot.add(cheekScroll);
    }

    // Smooth rounded temple wave bosses along the dorsal ridge (graceful dome relief, ZERO sharp spikes!)
    for (let i = 0; i < 6; i++) {
      const a = 0.36 + i * 0.23;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), i % 2 === 0 ? goldMat : giantWoodMat);
      dome.scale.set(1.35, 0.55, 0.85);
      dome.position.set(-Math.cos(a) * 0.50, 0.38 + Math.sin(a) * 0.445, 0);
      dome.rotation.z = Math.PI * 0.5 - a;
      fishPivot.add(dome);
    }

    // Gilded acoustic sound-hole brass rings flanking the mouth slit
    for (const pos of [
      [-0.22, 0.31, 0.45],
      [0.43, 0.31, 0.31],
    ]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.014, 8, 20), goldMat);
      ring.position.set(pos[0], pos[1], pos[2]);
      ring.rotation.y = pos[0] > 0 ? 0.58 : -0.35;
      fishPivot.add(ring);
    }
    return;
  }

  if (skinId === 'camphor') {
    const dragonWoodMat = new THREE.MeshStandardMaterial({ color: 0x94451c, roughness: 0.42, metalness: 0.06 });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7d46e,
      emissive: new THREE.Color(0x5a3806),
      emissiveIntensity: 0.28,
      roughness: 0.18,
      metalness: 0.86,
      clearcoat: 0.65,
    });

    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.128, 22, 18), pearlMat);
    pearl.position.set(-0.62, 0.34, 0.02);
    pearl.castShadow = true;
    fishPivot.add(pearl);

    for (const ySide of [1, -1]) {
      const crestCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0.34 + ySide * 0.24, 0),
        new THREE.Vector3(-0.54, 0.34 + ySide * 0.21, 0),
        new THREE.Vector3(-0.67, 0.34 + ySide * 0.145, 0),
        new THREE.Vector3(-0.74, 0.34 + ySide * 0.10, 0),
      ]);
      const neck = new THREE.Mesh(new THREE.TubeGeometry(crestCurve, 18, 0.068, 12, false), dragonWoodMat);
      neck.castShadow = true;
      fishPivot.add(neck);

      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), dragonWoodMat);
      snout.scale.set(1.25, 0.78, 1.05);
      snout.position.set(-0.73, 0.34 + ySide * 0.115, 0);
      snout.castShadow = true;
      fishPivot.add(snout);

      for (const zSide of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.11, 8), dragonWoodMat);
        horn.position.set(-0.58, 0.34 + ySide * 0.255, zSide * 0.042);
        horn.rotation.z = ySide > 0 ? -0.78 : Math.PI + 0.78;
        horn.rotation.x = zSide * 0.28;
        fishPivot.add(horn);

        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.042, 6, 8), goldMat);
        brow.position.set(-0.66, 0.34 + ySide * 0.145, zSide * 0.056);
        brow.rotation.z = Math.PI / 2 - ySide * 0.25;
        fishPivot.add(brow);
      }
    }
    return;
  }

  if (skinId === 'bamboo') {
    const bambooMat = new THREE.MeshStandardMaterial({ color: 0x7cb35d, roughness: 0.40, metalness: 0.03 });
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xd9e8a8, roughness: 0.56 });
    const leafMat = new THREE.MeshPhysicalMaterial({ color: 0x5ca444, roughness: 0.32, clearcoat: 0.45 });
    const redCordMat = new THREE.MeshStandardMaterial({ color: 0xc93a32, roughness: 0.62 });
    const creamCordMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd4, roughness: 0.68 });

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.34, 0),
      new THREE.Vector3(-0.64, 0.52, 0),
      new THREE.Vector3(-0.50, 0.80, 0),
      new THREE.Vector3(-0.22, 0.69, 0),
    ]);
    const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 26, 0.068, 14, false), bambooMat);
    archMesh.castShadow = true;
    fishPivot.add(archMesh);

    for (const t of [0.22, 0.52, 0.80]) {
      const pt = archCurve.getPointAt(t);
      const tan = archCurve.getTangentAt(t);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 18), nodeMat);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      fishPivot.add(ring);
    }

    const knotGrp = new THREE.Group();
    knotGrp.position.set(-0.24, 0.72, 0.04);
    knotGrp.rotation.set(0.15, 0.25, -0.32);

    const collarCord = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.017, 8, 18), redCordMat);
    collarCord.rotation.x = Math.PI / 2;
    const collarCream = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.012, 8, 18), creamCordMat);
    collarCream.rotation.x = Math.PI / 2;
    collarCream.position.y = 0.016;
    knotGrp.add(collarCord, collarCream);

    for (const side of [-1, 1]) {
      const loopR = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 18), redCordMat);
      loopR.scale.set(1.35, 0.78, 0.75);
      loopR.position.set(side * 0.085, 0.045, 0.055);
      loopR.rotation.z = -side * 0.35;
      const loopC = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.010, 8, 16), creamCordMat);
      loopC.scale.set(1.35, 0.78, 0.75);
      loopC.position.set(side * 0.085, 0.045, 0.065);
      loopC.rotation.z = -side * 0.35;

      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.14, 8), side < 0 ? redCordMat : creamCordMat);
      tail.position.set(side * 0.055, -0.055, 0.08);
      tail.rotation.z = side * 0.42;
      tail.rotation.x = 0.28;
      knotGrp.add(loopR, loopC, tail);
    }
    const centerKnot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), redCordMat);
    centerKnot.position.set(0, 0.035, 0.068);
    knotGrp.add(centerKnot);
    fishPivot.add(knotGrp);

    const leafCluster = new THREE.Group();
    leafCluster.position.set(-0.56, 0.54, 0.06);
    const leafSpecs = [
      { rotZ: 0.32, rotY: 0.18, len: 0.28, y: 0.03 },
      { rotZ: 0.82, rotY: 0.04, len: 0.32, y: 0.0 },
      { rotZ: 1.32, rotY: -0.14, len: 0.25, y: -0.02 },
    ];
    leafSpecs.forEach((ls, idx) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), leafMat);
      leaf.scale.set(ls.len / 0.112, 0.54, 0.18);
      const pivot = new THREE.Group();
      pivot.rotation.set(0.16, ls.rotY, ls.rotZ);
      leaf.position.set(-ls.len * 0.52, ls.y, 0);
      leaf.castShadow = true;
      pivot.add(leaf);
      if (idx === 1) {
        const dew = new THREE.Mesh(
          new THREE.SphereGeometry(0.020, 12, 10),
          new THREE.MeshPhysicalMaterial({ color: 0xeaffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.90 })
        );
        dew.scale.set(1.15, 1.0, 0.72);
        dew.position.set(-ls.len * 0.56, ls.y + 0.004, 0.018);
        pivot.add(dew);
      }
      leafCluster.add(pivot);
    });
    fishPivot.add(leafCluster);
    return;
  }

  if (skinId === 'jade') {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.30, 0),
      new THREE.Vector3(-0.66, 0.42, 0),
      new THREE.Vector3(-0.74, 0.62, 0),
      new THREE.Vector3(-0.58, 0.72, 0),
      new THREE.Vector3(-0.47, 0.62, 0),
    ]);
    const ruyiTail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 26, 0.072, 14, false), bodyMat);
    ruyiTail.castShadow = true;
    fishPivot.add(ruyiTail);

    [
      [-0.76, 0.63, 0, 0.078],
      [-0.69, 0.71, 0, 0.086],
      [-0.58, 0.73, 0, 0.074],
      [-0.47, 0.62, 0, 0.068],
    ].forEach(([x, y, z, r]) => {
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), bodyMat);
      lobe.scale.set(1.0, 1.0, 0.76);
      lobe.position.set(x, y, z);
      lobe.castShadow = true;
      fishPivot.add(lobe);
    });

    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb6282a, roughness: 0.65 });
    const cordLoop = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.013, 8, 18), crimsonMat);
    cordLoop.position.set(-0.62, 0.41, 0);
    cordLoop.rotation.y = Math.PI / 2;
    cordLoop.rotation.x = 0.45;
    fishPivot.add(cordLoop);

    const tasselGrp = new THREE.Group();
    tasselGrp.position.set(-0.67, 0.37, 0.055);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), goldMat);
    bead.position.y = -0.055;
    const cordLine = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6), crimsonMat);
    cordLine.position.y = -0.025;
    const tasselSkirt = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.145, 12), crimsonMat);
    tasselSkirt.position.y = -0.145;
    tasselGrp.add(cordLine, bead, tasselSkirt);
    fishPivot.add(tasselGrp);

    const petalCount = 14;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const lotusPetal = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), bodyMat);
      lotusPetal.scale.set(0.95, 1.15, 0.52);
      lotusPetal.position.set(Math.cos(a) * 0.48, 0.135, Math.sin(a) * 0.40);
      lotusPetal.rotation.y = -a + Math.PI / 2;
      lotusPetal.rotation.x = -0.22;
      lotusPetal.castShadow = true;
      fishPivot.add(lotusPetal);
    }
    return;
  }

  if (skinId === 'sakura') {
    const curlCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.28, 0),
      new THREE.Vector3(-0.66, 0.42, 0),
      new THREE.Vector3(-0.68, 0.64, 0),
      new THREE.Vector3(-0.52, 0.70, 0),
      new THREE.Vector3(-0.44, 0.58, 0),
      new THREE.Vector3(-0.52, 0.52, 0),
    ]);
    const curlMesh = new THREE.Mesh(new THREE.TubeGeometry(curlCurve, 28, 0.056, 14, false), bodyMat);
    curlMesh.castShadow = true;
    fishPivot.add(curlMesh);

    const curlTip = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), goldMat);
    curlTip.position.set(-0.52, 0.52, 0);
    fishPivot.add(curlTip);

    const goldAccentCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.69, 0.46, 0.02),
      new THREE.Vector3(-0.71, 0.65, 0.02),
      new THREE.Vector3(-0.54, 0.73, 0.02),
      new THREE.Vector3(-0.45, 0.60, 0.02),
    ]);
    const goldEdge = new THREE.Mesh(new THREE.TubeGeometry(goldAccentCurve, 18, 0.011, 8, false), goldMat);
    fishPivot.add(goldEdge);

    const blossomGrp = new THREE.Group();
    blossomGrp.position.set(-0.22, 0.56, 0.34);
    blossomGrp.rotation.set(0.42, -0.45, 0.16);

    const petalWhiteMat = new THREE.MeshPhysicalMaterial({ color: 0xfff5f8, roughness: 0.18, clearcoat: 0.92 });
    const petalPinkMat = new THREE.MeshPhysicalMaterial({ color: 0xf4a8be, roughness: 0.22, clearcoat: 0.88 });

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), petalWhiteMat);
      petal.scale.set(1.22, 0.34, 0.78);
      petal.position.set(Math.cos(a) * 0.088, 0, Math.sin(a) * 0.088);
      petal.rotation.y = -a;
      petal.castShadow = true;
      blossomGrp.add(petal);

      const st = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), goldMat);
      st.position.set(Math.cos(a + 0.3) * 0.036, 0.028, Math.sin(a + 0.3) * 0.036);
      blossomGrp.add(st);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), petalPinkMat);
    core.scale.set(1.0, 0.6, 1.0);
    core.position.y = 0.012;
    blossomGrp.add(core);

    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), petalPinkMat);
    bud.scale.set(0.85, 1.32, 0.85);
    bud.position.set(0.145, 0.02, -0.095);
    bud.rotation.z = -0.58;
    blossomGrp.add(bud);

    for (const ang of [2.4, 3.6]) {
      const gLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), goldMat);
      gLeaf.scale.set(1.38, 0.22, 0.62);
      gLeaf.position.set(Math.cos(ang) * 0.135, -0.015, Math.sin(ang) * 0.135);
      gLeaf.rotation.y = -ang;
      blossomGrp.add(gLeaf);
    }
    fishPivot.add(blossomGrp);
    return;
  }

  const pastryMat = new THREE.MeshStandardMaterial({ color: 0xd48234, roughness: 0.56, metalness: 0.02 });
  const crustEdgeMat = new THREE.MeshStandardMaterial({ color: 0xb6601e, roughness: 0.62 });

  const tailGrp = new THREE.Group();
  tailGrp.position.set(-0.56, 0.35, 0);
  for (const ySide of [1, -1]) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), pastryMat);
    lobe.scale.set(1.35, 0.62, 0.36);
    lobe.position.set(-0.14, ySide * 0.125, 0);
    lobe.rotation.z = -ySide * 0.52;
    lobe.castShadow = true;
    tailGrp.add(lobe);
  }
  const tailMid = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), crustEdgeMat);
  tailMid.scale.set(1.05, 0.82, 0.42);
  tailMid.position.set(-0.04, 0, 0);
  tailGrp.add(tailMid);
  fishPivot.add(tailGrp);

  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.088 - t * 0.01, 14, 10), pastryMat);
    bump.scale.set(1.05, 0.92, 0.34);
    bump.position.set(-0.34 + t * 0.30, 0.69 + Math.sin(t * Math.PI) * 0.075, 0);
    bump.castShadow = true;
    fishPivot.add(bump);
  }

  for (const zSide of [1, -1]) {
    const pFin = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), pastryMat);
    pFin.scale.set(1.32, 0.68, 0.28);
    pFin.position.set(-0.14, 0.25, zSide * 0.45);
    pFin.rotation.set(zSide * 0.16, zSide * 0.22, 0.22);
    pFin.castShadow = true;
    fishPivot.add(pFin);
  }

  const ankoMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b151f,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const mochiMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff9f2,
    roughness: 0.32,
    clearcoat: 0.45,
  });

  for (let i = 0; i < 12; i++) {
    const a = 0.62 + (i / 11) * 1.18;
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.046 + (i % 3) * 0.009, 12, 10), ankoMat);
    bean.scale.set(1.16, 0.82, 1.06);
    bean.position.set(
      0.02 + Math.cos(a) * 0.525,
      0.295 + (i % 2 === 0 ? 0.016 : -0.014),
      0.02 + Math.sin(a) * 0.455
    );
    fishPivot.add(bean);
  }

  const mochiBite = new THREE.Mesh(new THREE.SphereGeometry(0.074, 16, 12), mochiMat);
  mochiBite.scale.set(1.18, 0.78, 0.96);
  mochiBite.position.set(0.24, 0.285, 0.435);
  fishPivot.add(mochiBite);
}

export function createMokugyoRig(fishConfig, { scale = 1.0 } = {}) {
  const root = new THREE.Group();
  const skinId = fishConfig.id || 'camphor';
  const sizeMul = skinId === 'giant_temple' ? 1.32 : skinId === 'ebony' ? 1.06 : 1.0;
  if (scale * sizeMul !== 1.0) root.scale.setScalar(scale * sizeMul);
  const c = fishConfig.colors;

  const trimHex =
    skinId === 'camphor'
      ? 0xe8be58
      : skinId === 'bamboo'
        ? 0x6f9460
        : skinId === 'jade'
          ? 0xe6c36a
          : skinId === 'sakura'
            ? 0xe8be62
            : skinId === 'sandstone'
              ? 0xf4cf68
              : skinId === 'jazz_brass'
                ? 0x5cc7bd
                : skinId === 'ebony' || skinId === 'giant_temple' || skinId === 'cypress_bass'
                  ? (c?.trim ?? 0xe8be58)
                  : 0xf6ebd2;
  const darkHex =
    skinId === 'camphor'
      ? 0x2c1106
      : skinId === 'bamboo'
        ? 0x24421e
        : skinId === 'jade'
          ? 0x204d42
          : skinId === 'sakura'
            ? 0x7b3d50
            : skinId === 'sandstone'
              ? 0x5e3b14
              : skinId === 'jazz_brass'
                ? 0x4f340e
                : skinId === 'ebony' || skinId === 'giant_temple' || skinId === 'cypress_bass'
                  ? (c?.dark ?? 0x241008)
                  : 0x5c290c;

  const baseSkinId = skinId === 'sandstone' || skinId === 'jazz_brass' ? 'camphor' : skinId;
  const seatY = buildCustomFishBase(root, baseSkinId, trimHex);

  const fishPivot = new THREE.Group();
  fishPivot.position.set(0, seatY, 0);
  root.add(fishPivot);

  const { map: woodTex, bumpMap } = getFishTextures(skinId);
  const isGlossy = skinId === 'jade' || skinId === 'sakura' || skinId === 'jazz_brass' || skinId === 'giant_temple';
  const bumpScale = skinId === 'jade' ? 0.012 : skinId === 'sakura' ? 0.010 : 0.024;

  const bodyMat = isGlossy
    ? new THREE.MeshPhysicalMaterial({
        map: woodTex,
        bumpMap,
        bumpScale,
        roughness:
          skinId === 'jazz_brass'
            ? 0.22
            : skinId === 'giant_temple'
              ? 0.28
              : skinId === 'jade'
                ? 0.14
                : 0.16,
        metalness: skinId === 'jazz_brass' ? 0.58 : 0.04,
        clearcoat: skinId === 'giant_temple' ? 0.65 : 0.96,
        clearcoatRoughness: skinId === 'giant_temple' ? 0.20 : 0.08,
        emissive: new THREE.Color(c.accent),
        emissiveIntensity: 0.0,
      })
    : new THREE.MeshStandardMaterial({
        map: woodTex,
        bumpMap,
        bumpScale,
        roughness: skinId === 'sandstone' ? 0.68 : skinId === 'taiyaki' ? 0.56 : skinId === 'bamboo' ? 0.40 : 0.36,
        metalness: 0.05,
        emissive: new THREE.Color(c.accent),
        emissiveIntensity: 0.0,
      });

  const slotMat = new THREE.MeshStandardMaterial({ color: darkHex, roughness: 0.92 });
  const goldMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.28, metalness: 0.72 });

  const bodyCenterY = 0.34 + (0.16 - seatY) * 0.55;
  const mainBody = new THREE.Mesh(new THREE.SphereGeometry(0.48, 36, 28), bodyMat);
  // Distinct body silhouette proportions for each wooden fish family!
  const bodyScale =
    skinId === 'cypress_bass'
      ? [1.28, 0.78, 0.86] // Long, low-slung organic Zen mountain block
      : skinId === 'ebony'
        ? [1.04, 0.98, 1.02] // Tall, rounded sculptural obsidian drum orb
        : skinId === 'giant_temple'
          ? [1.18, 0.94, 1.04] // Massive deep-bellied monastery main-hall dome
          : [1.16, 0.86, 0.96];
  mainBody.scale.set(bodyScale[0], bodyScale[1], bodyScale[2]);
  mainBody.position.set(0, bodyCenterY, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  fishPivot.add(mainBody);

  const detailShift = new THREE.Group();
  detailShift.position.y = bodyCenterY - 0.34;
  fishPivot.add(detailShift);

  const sxRatio = bodyScale[0] / 1.16;
  const szRatio = bodyScale[2] / 0.96;

  const slot = new THREE.Mesh(new THREE.TorusGeometry(0.455, 0.044, 12, 28, Math.PI * 0.72), slotMat);
  slot.scale.set(1.14 * sxRatio, 0.94 * szRatio, 0.86);
  slot.rotation.x = Math.PI / 2;
  slot.rotation.z = Math.PI * 0.14;
  slot.position.set(0.02, 0.30, 0.015);
  detailShift.add(slot);

  const holeGeo = new THREE.SphereGeometry(0.076, 16, 14);
  const holeL = new THREE.Mesh(holeGeo, slotMat);
  holeL.scale.set(1.0, 1.0, 0.62);
  holeL.position.set(-0.22 * sxRatio, 0.30, 0.41 * szRatio);
  detailShift.add(holeL);

  const holeR = new THREE.Mesh(holeGeo, slotMat);
  holeR.scale.set(1.0, 1.0, 0.62);
  holeR.position.set(0.42 * sxRatio, 0.30, 0.28 * szRatio);
  detailShift.add(holeR);

  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 10, 28, Math.PI * 0.76), bodyMat);
  lip.scale.set(1.13 * sxRatio, 0.94 * szRatio, 0.86);
  lip.rotation.x = Math.PI / 2;
  lip.rotation.z = Math.PI * 0.12;
  lip.position.set(0.02, 0.235, 0.015);
  detailShift.add(lip);

  addCustomFishEyes(detailShift, baseSkinId, bodyMat, slotMat, goldMat);
  addCustomFishCraftDetails(detailShift, baseSkinId, bodyMat, slotMat, goldMat);

  return { root, fishPivot, bodyMat, accentColor: c?.accent || 0xffd57e };
}
