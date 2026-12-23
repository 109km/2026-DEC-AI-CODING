// 7-Cat Mokugyo Band stage construction, seating, hit-testing, and animation.
// Mixed onto DioramaScene.prototype.
import * as THREE from 'three';
import { createCatRig } from './catBuilder.js';
import { createMokugyoRig } from './mokugyoBuilder.js';
import { createAlmsBowlRig } from './bowlBuilder.js';
import { disposeObject3D } from './disposeUtils.js';

export const bandStageMethods = {
  setBandSongPlaying(playing) {
    this.bandSongPlaying = !!playing;
  },

  createBandRiser() {
    const riser = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xc28a58, roughness: 0.64, metalness: 0.03 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x7b4f2e, roughness: 0.72, metalness: 0.04 });
    const runnerMat = new THREE.MeshStandardMaterial({ color: 0xf4e5c8, roughness: 0.9, metalness: 0.0 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x729d79, roughness: 0.85, metalness: 0.0 });

    const centerW = 3.46;
    const depth = 1.66;
    const endR = depth / 2;
    const height = 0.34;
    const riserZ = -1.00;

    const addPill = (w, h, r, y, mat, cast = false) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, r * 2), mat);
      box.position.set(0, y, riserZ);
      box.receiveShadow = true;
      box.castShadow = cast;
      riser.add(box);
      for (const side of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat);
        cap.position.set(side * (w / 2), y, riserZ);
        cap.receiveShadow = true;
        cap.castShadow = cast;
        riser.add(cap);
      }
    };

    // Lower walnut base lip + warm honey-oak choir riser deck + cozy woven runner mat
    addPill(centerW + 0.04, 0.07, endR + 0.04, 0.045, trimMat, false);
    addPill(centerW, height, endR, 0.02 + height / 2, deckMat, true);
    addPill(centerW - 0.08, 0.02, endR - 0.10, 0.02 + height + 0.01, runnerMat, false);
    addPill(centerW - 0.14, 0.022, endR - 0.16, 0.02 + height + 0.011, stripeMat, false);
    addPill(centerW - 0.22, 0.024, endR - 0.22, 0.02 + height + 0.012, runnerMat, false);

    return riser;
  },

  ensureBandStage(
    cats,
    fishSkins = [],
    bowlSkins = [],
    seatOrder = [0, 1, 2, 4, 3, 5, 6],
    equippedHat = 'none',
    unlockedHats = []
  ) {
    if (!cats || cats.length < 7) return;

    if (!this.bandBuilt) {
      this.bandBuilt = true;
      const bandColors = [0xf3a04b, 0x7cb06d, 0x6fc2ad, 0xf59db6, 0xe59542, 0xdca24c, 0xf4c752];
      const hatPool = unlockedHats.filter((h) => h !== 'none');

      // Cozy tiered wooden choir riser under the 3 larger back-row cats (Sol, La, Ti)
      this.bandRiser = this.createBandRiser();
      this.bandGroup.add(this.bandRiser);

      // Two staggered rows:
      // - Front row (slots 0..3: Do, Re, Mi, Fa): 4 smaller cats on the main stage
      // - Back row  (slots 4..6: Sol, La, Ti):    3 larger cats elevated on the wooden riser in the front-row gaps
      const seatLayout = [
        { x: -2.30, y: 0.04, z: 0.92, rotY: 0.20 },  // 0: Do (front left)
        { x: -0.78, y: 0.04, z: 0.74, rotY: 0.07 },  // 1: Re (front mid-left)
        { x: 0.78, y: 0.04, z: 0.74, rotY: -0.07 },  // 2: Mi (front mid-right)
        { x: 2.30, y: 0.04, z: 0.92, rotY: -0.20 },  // 3: Fa (front right)
        { x: -1.54, y: 0.38, z: -1.16, rotY: 0.13 }, // 4: Sol (back left)
        { x: 0.0, y: 0.38, z: -1.28, rotY: 0.0 },    // 5: La (back center - grandest giant!)
        { x: 1.54, y: 0.38, z: -1.16, rotY: -0.13 }, // 6: Ti (back right)
      ];

      for (let idx = 0; idx < 7; idx++) {
        const slotGroup = new THREE.Group();
        const layout = seatLayout[idx];

        slotGroup.position.set(layout.x, layout.y, layout.z);
        slotGroup.rotation.y = layout.rotY;
        slotGroup.userData.bandNoteIndex = idx;

        const catIdx = seatOrder[idx] ?? idx;
        const catCfg = cats[catIdx] || cats[idx];
        const catHat =
          idx === 0
            ? equippedHat
            : hatPool.length > 0
              ? hatPool[idx % hatPool.length]
              : 'none';

        const catRig = createCatRig(catCfg, catHat);
        catRig.setScubaGear?.(this.isUnderwaterScene);
        catRig.root.scale.multiplyScalar(0.68);
        catRig.root.position.set(0, 0, -0.18);
        catRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
        });
        slotGroup.add(catRig.root);

        // Right instrument (+X): Each slot's fixed-scale Wooden Fish (Do..Ti)
        const fishCfg = fishSkins[idx] || fishSkins[0] || { id: 'camphor', colors: { accent: 0xe6ad6d } };
        const fishScale = 0.50 - idx * 0.012;
        const fishRig = createMokugyoRig(fishCfg, { scale: fishScale });
        fishRig.root.position.set(0.30, 0, 0.58);
        fishRig.root.rotation.y = -0.22;
        fishRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
          obj.userData.bandInstrument = 'fish';
        });
        slotGroup.add(fishRig.root);

        // Left instrument (-X): Each slot's fixed-scale Alms Bowl / Singing Bowl (Do..Ti)
        const bowlCfg = bowlSkins[idx] || bowlSkins[0] || { id: 'brass_temple', colors: { accent: 0xffdc7a } };
        const bowlScale = 0.50 - idx * 0.012;
        const bowlRig = createAlmsBowlRig(bowlCfg, { scale: bowlScale });
        bowlRig.root.position.set(-0.30, 0, 0.57);
        bowlRig.root.rotation.y = 0.20;
        bowlRig.root.traverse((obj) => {
          obj.userData.bandNoteIndex = idx;
          obj.userData.bandInstrument = 'bowl';
        });
        slotGroup.add(bowlRig.root);

        // Glowing note stage ring spanning cleanly beneath both instruments
        const ringMat = new THREE.MeshBasicMaterial({
          color: bandColors[idx],
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const padRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.50, 32), ringMat);
        padRing.rotation.x = -Math.PI / 2;
        padRing.position.set(0, 0.03, 0.58);
        padRing.userData.bandNoteIndex = idx;
        slotGroup.add(padRing);

        this.bandGroup.add(slotGroup);
        this.bandMembers.push({
          noteIndex: idx,
          catIdx,
          catCfg,
          fishCfg,
          bowlCfg,
          slotGroup,
          catRig,
          fishRig,
          bowlRig,
          fishScale,
          padRing,
          ringMat,
          baseColor: bandColors[idx],
          bonkAnim: 1,
          bowlAnim: 1,
          fishSquash: 0,
          bowlRingPulse: 0,
          knockTimer: 0,
          glowPulse: 0,
          blinkTimer: 1.5 + idx * 0.6,
          isBlinking: false,
        });
      }
    } else {
      this.syncBandSeats(cats, seatOrder, equippedHat, unlockedHats);
    }
  },

  syncBandSeats(cats, seatOrder = [0, 1, 2, 4, 3, 5, 6], equippedHat = 'none', unlockedHats = []) {
    if (!this.bandBuilt || !cats || cats.length < 7) return;
    const hatPool = unlockedHats.filter((h) => h !== 'none');
    this.bandMembers.forEach((m, idx) => {
      const nextCatIdx = seatOrder[idx] ?? idx;
      if (m.catIdx === nextCatIdx) return;
      const nextCatCfg = cats[nextCatIdx] || cats[idx];
      const nextHat =
        idx === 0
          ? equippedHat
          : hatPool.length > 0
            ? hatPool[idx % hatPool.length]
            : 'none';
      m.slotGroup.remove(m.catRig.root);
      disposeObject3D(m.catRig.root);
      const nextCatRig = createCatRig(nextCatCfg, nextHat);
      nextCatRig.setScubaGear?.(this.isUnderwaterScene);
      nextCatRig.root.scale.multiplyScalar(0.68);
      nextCatRig.root.position.set(0, 0, -0.18);
      nextCatRig.root.traverse((obj) => {
        obj.userData.bandNoteIndex = idx;
      });
      nextCatRig.bodyPivot.scale.set(0.9, 1.14, 0.9);
      m.slotGroup.add(nextCatRig.root);
      m.catRig = nextCatRig;
      m.catCfg = nextCatCfg;
      m.catIdx = nextCatIdx;
    });
  },

  syncBandHats(equippedHat, unlockedHats = []) {
    if (!this.bandBuilt) return;
    const hatPool = unlockedHats.filter((h) => h !== 'none');
    this.bandMembers.forEach((m, idx) => {
      const nextHat =
        idx === 0
          ? equippedHat
          : hatPool.length > 0
            ? hatPool[idx % hatPool.length]
            : 'none';
      m.catRig.setHat(nextHat);
    });
  },

  triggerBandBonk(noteIndex, { instrument = 'fish', colorHex = null, withSakura = false } = {}) {
    const member = this.bandMembers[noteIndex];
    if (!member) return;
    const hitFish = instrument === 'fish' || instrument === 'both';
    const hitBowl = instrument === 'bowl' || instrument === 'both';

    if (hitFish) {
      member.bonkAnim = 0;
      member.fishSquash = 1.0;
    }
    if (hitBowl) {
      member.bowlAnim = 0;
      member.bowlRingPulse = 1.0;
    }
    member.knockTimer = 0.42;
    member.glowPulse = 1.0;
    member.catRig.bodyPivot.scale.set(1.10, 0.90, 1.10);

    const targetRig = hitBowl && !hitFish && member.bowlRig ? member.bowlRig : member.fishRig;
    targetRig.root.getWorldPosition(this._vfxOrigin);
    this._vfxOrigin.y += 0.46;
    const fxColor = colorHex ?? (hitBowl && !hitFish ? member.bowlRig?.accentColor : null) ?? member.baseColor;
    this.shrine.triggerRipple(fxColor, this._vfxOrigin);
    this.shrine.spawnTapBurst(this._vfxOrigin, { isStarry: hitBowl || noteIndex === 2 || noteIndex === 6, withPetals: withSakura });
  },

  getBandCatScreenPosition(noteIndex, instrument = 'fish') {
    const member = this.bandMembers[noteIndex];
    if (!member) return this.getMokugyoScreenPosition();
    const targetRig = instrument === 'bowl' && member.bowlRig ? member.bowlRig : member.fishRig;
    targetRig.root.getWorldPosition(this._projPos);
    this._projPos.y += 0.72;
    this._projPos.project(this.camera);
    const rect = this._getCanvasRect();
    return {
      x: (this._projPos.x * 0.5 + 0.5) * rect.width + rect.left,
      y: (-this._projPos.y * 0.5 + 0.5) * rect.height + rect.top,
    };
  },

  hitTestBandMember(clientX, clientY) {
    if (this.mode !== 'band' || !this.bandBuilt) return null;
    const rect = this._getCanvasRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObject(this.bandGroup, true);
    for (const h of hits) {
      let obj = h.object;
      let inst = null;
      while (obj) {
        if (!inst && obj.userData?.bandInstrument) {
          inst = obj.userData.bandInstrument;
        }
        if (typeof obj.userData?.bandNoteIndex === 'number') {
          return { noteIndex: obj.userData.bandNoteIndex, instrument: inst };
        }
        obj = obj.parent;
      }
    }
    return null;
  },

  updateBandMembers(dt) {
    const grooveSpeed = this.bandSongPlaying ? 6.2 : 2.3;
    const grooveAmp = this.bandSongPlaying ? 0.085 : 0.04;

    for (const m of this.bandMembers) {
      const {
        catRig,
        fishRig,
        bowlRig,
        ringMat,
        padRing,
        noteIndex,
      } = m;
      const {
        bodyPivot,
        headPivot,
        rightPawPivot,
        leftPawPivot,
        malletGroup,
        malletHoldAnchor,
        bowlMalletGroup,
        bowlMalletHoldAnchor,
        tailPivot,
        tailMidPivot,
        tailTipPivot,
        openEyesGroup,
        happyEyesGroup,
        sitSleepEyesGroup,
        sleepEyesGroup,
        knockExprGroup,
        knockUsesOpenEyes,
        petExprGroup,
        hatAnchor,
        snoozeBubble,
      } = catRig;

      if (snoozeBubble) snoozeBubble.visible = false;
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
      if (sleepEyesGroup) sleepEyesGroup.visible = false;
      if (petExprGroup) petExprGroup.visible = false;

      const phase = noteIndex * 0.55;
      const breath = Math.sin(this.elapsed * 2.5 + phase) * 0.022;
      bodyPivot.scale.x = THREE.MathUtils.lerp(bodyPivot.scale.x, 1 + breath * 0.6, dt * 10);
      bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, 1 - breath * 0.7, dt * 10);
      bodyPivot.scale.z = THREE.MathUtils.lerp(bodyPivot.scale.z, 1 + breath * 0.6, dt * 10);

      let bonkNod = 0;
      const fishActive = m.bonkAnim < 1;
      const bowlActive = m.bowlAnim < 1;
      let targetPitch = 0;
      let targetRoll = Math.sin(this.elapsed * grooveSpeed + phase) * grooveAmp * 0.5;

      if (fishActive) {
        m.bonkAnim = Math.min(1, m.bonkAnim + dt * 6.5);
        const strike = Math.sin(m.bonkAnim * Math.PI);
        targetPitch += 0.14 * strike;
        targetRoll = (noteIndex % 2 === 0 ? 1 : -1) * 0.07 * strike;
        rightPawPivot.rotation.x = -0.14 + strike * 0.34;
        rightPawPivot.rotation.z = -strike * 0.08;
        bonkNod = Math.max(bonkNod, strike * 0.16);
      } else {
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(
          rightPawPivot.rotation.x,
          -0.14 + Math.sin(this.elapsed * grooveSpeed + phase) * 0.04,
          dt * 9
        );
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0, dt * 9);
      }

      if (bowlActive) {
        m.bowlAnim = Math.min(1, m.bowlAnim + dt * 5.2);
        const strike = Math.sin(m.bowlAnim * Math.PI);
        targetPitch += 0.12 * strike;
        targetRoll = -0.07 * strike;
        leftPawPivot.rotation.x = -0.14 + strike * 0.34;
        leftPawPivot.rotation.z = strike * 0.08;
        bonkNod = Math.max(bonkNod, strike * 0.15);
      } else {
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(
          leftPawPivot.rotation.x,
          -0.14 + Math.sin(this.elapsed * grooveSpeed + phase + 0.8) * 0.04,
          dt * 9
        );
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 9);
      }

      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, targetPitch, dt * (fishActive || bowlActive ? 16 : 8));
      bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, targetRoll, dt * (fishActive || bowlActive ? 14 : 8));

      // Keep BOTH mallets held smoothly in right paw (fish) & left paw (alms bowl)
      catRig.root.updateMatrixWorld(true);
      this._rootInvMat.copy(catRig.root.matrixWorld).invert();
      catRig.root.getWorldQuaternion(this._rootWorldQuatInv).invert();

      malletHoldAnchor.getWorldPosition(this._holdWorldPos);
      malletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
      this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
      this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
      malletGroup.position.copy(this._holdLocalPos);
      malletGroup.quaternion.copy(this._holdLocalQuat);

      if (bowlMalletGroup && bowlMalletHoldAnchor) {
        bowlMalletHoldAnchor.getWorldPosition(this._holdWorldPos);
        bowlMalletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
        this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
        this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
        bowlMalletGroup.position.copy(this._holdLocalPos);
        bowlMalletGroup.quaternion.copy(this._holdLocalQuat);
      }

      // Rhythmic head bob + tail wag
      headPivot.rotation.z = THREE.MathUtils.lerp(
        headPivot.rotation.z,
        Math.sin(this.elapsed * grooveSpeed + phase) * grooveAmp,
        dt * 10
      );
      headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0.04 + bonkNod, dt * 14);
      tailPivot.rotation.y = Math.sin(this.elapsed * 3.0 + phase) * 0.24;
      if (tailMidPivot) tailMidPivot.rotation.y = Math.sin(this.elapsed * 3.0 + phase - 0.6) * 0.28;
      if (tailTipPivot) tailTipPivot.rotation.y = Math.sin(this.elapsed * 3.0 + phase - 1.2) * 0.34;

      hatAnchor.children.forEach((hatGrp) => {
        if (typeof hatGrp.userData.hatUpdate === 'function') hatGrp.userData.hatUpdate(this.elapsed + phase);
      });
      catRig.updateScuba?.(this.elapsed + phase, false);

      // Expressions + blink
      if (m.knockTimer > 0 && knockExprGroup) {
        m.knockTimer -= dt;
        openEyesGroup.visible = !!knockUsesOpenEyes;
        happyEyesGroup.visible = false;
        knockExprGroup.visible = true;
      } else {
        if (knockExprGroup) knockExprGroup.visible = false;
        m.blinkTimer -= dt;
        if (m.blinkTimer <= 0) {
          m.isBlinking = !m.isBlinking;
          m.blinkTimer = m.isBlinking ? 0.11 : 2.4 + Math.random() * 2.4;
        }
        openEyesGroup.visible = !m.isBlinking;
        happyEyesGroup.visible = m.isBlinking;
      }

      // Fish squash, Alms Bowl harmonic shimmer & pad ring pulse
      if (m.fishSquash > 0.001) {
        m.fishSquash = Math.max(0, m.fishSquash - dt * 5.6);
        const s = Math.sin(m.fishSquash * Math.PI);
        fishRig.fishPivot.scale.set(1 + s * 0.18, 1 - s * 0.24, 1 + s * 0.18);
        fishRig.bodyMat.emissiveIntensity = s * 0.48;
      } else {
        fishRig.fishPivot.scale.set(1, 1, 1);
        fishRig.bodyMat.emissiveIntensity = 0;
      }

      if (bowlRig) {
        if (m.bowlRingPulse > 0.001) {
          m.bowlRingPulse = Math.max(0, m.bowlRingPulse - dt * 1.25);
          const p = m.bowlRingPulse;
          const vib = Math.sin(this.elapsed * 42 + phase) * 0.025 * p;
          bowlRig.bowlPivot.scale.set(1 + vib, 1 - vib * 0.6, 1 - vib);
          bowlRig.rimMat.emissiveIntensity = 0.05 + p * 0.95;
          const rise = 1 - p;
          bowlRig.haloRing.position.y = 0.455 + rise * 0.34;
          bowlRig.haloRing.scale.setScalar(1 + rise * 0.72);
          bowlRig.haloMat.opacity = Math.sin(p * Math.PI) * 0.62;
        } else {
          bowlRig.bowlPivot.scale.set(1, 1, 1);
          bowlRig.rimMat.emissiveIntensity = 0.05;
          bowlRig.haloMat.opacity = 0;
        }
      }

      if (m.glowPulse > 0.001) {
        m.glowPulse = Math.max(0, m.glowPulse - dt * 2.8);
        padRing.scale.setScalar(1 + m.glowPulse * 0.45);
        ringMat.opacity = 0.24 + m.glowPulse * 0.68;
      } else {
        padRing.scale.setScalar(1);
        ringMat.opacity = 0.22;
      }
    }
  }
};
