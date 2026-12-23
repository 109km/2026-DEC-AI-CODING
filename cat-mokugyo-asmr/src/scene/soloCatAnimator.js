// Solo & Sleep Mode cat animation state machine, mallet contact-IK solver, eyes, and instrument recoil.
// Mixed onto DioramaScene.prototype.
import * as THREE from 'three';

const FISH_ROT_COS = Math.cos(0.22);
const FISH_ROT_SIN = Math.sin(0.22);

export const soloCatAnimatorMethods = {
  // Exact world-space top-shell Y of the equipped Wooden Fish at (wx, wz), preventing mallet pass-through!
  _getWoodenFishSurfaceY(wx, wz) {
    const scale = this.mokugyoRig?.root?.scale?.x ?? 0.88;
    const cx = this.mokugyoRig?.root?.position?.x ?? 0.50;
    const cz = this.mokugyoRig?.root?.position?.z ?? 0.90;
    const squash = this.mokugyoRig?.fishPivot?.scale?.y ?? 1.0;
    const cy = 0.04 + 0.46 * scale * squash;
    const rx = 0.5568 * scale;
    const ry = 0.4128 * scale * squash;
    const rz = 0.4608 * scale;
    // Rotate (wx - cx, wz - cz) by +0.22 rad (inverse of fish root rotation.y = -0.22)
    const dx = wx - cx;
    const dz = wz - cz;
    const lx = dx * FISH_ROT_COS - dz * FISH_ROT_SIN;
    const lz = dx * FISH_ROT_SIN + dz * FISH_ROT_COS;
    const r2 = (lx / rx) * (lx / rx) + (lz / rz) * (lz / rz);
    if (r2 >= 0.96) {
      return cy + ry * 0.20;
    }
    return cy + ry * Math.sqrt(1 - r2);
  },

  // Exact world-space upper rim Y of the equipped Alms Bowl (scales cleanly with bowl size)
  _getAlmsBowlRimY() {
    const scale = this.bowlRig?.root?.scale?.x ?? 0.88;
    const bob = this.bowlRig?.bowlPivot?.position?.y ?? 0.078;
    const rimY = this.bowlRig?.rimY ?? 0.452;
    return 0.04 + (bob + rimY) * scale;
  },

  // Zero-GC 10-step binary search for the exact paw pitch (rotation.x) where tipAnchor kisses the instrument surface!
  _solveContactPawRx(pawPivot, tipAnchor, getTargetY, pawZ = 0, loInit = -0.36, hiInit = 0.62) {
    if (!this.catRig || !tipAnchor) return 0.12;
    const savedX = pawPivot.rotation.x;
    const savedY = pawPivot.rotation.y;
    const savedZ = pawPivot.rotation.z;
    let lo = loInit;
    let hi = hiInit;
    pawPivot.rotation.y = 0;
    pawPivot.rotation.z = pawZ;
    this.catRig.root.updateMatrixWorld(true);
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) * 0.5;
      pawPivot.rotation.x = mid;
      pawPivot.updateMatrixWorld(true);
      tipAnchor.getWorldPosition(this._tipWorldPos);
      const targetY = getTargetY(this._tipWorldPos.x, this._tipWorldPos.z);
      if (this._tipWorldPos.y > targetY) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    pawPivot.rotation.set(savedX, savedY, savedZ);
    return (lo + hi) * 0.5;
  },

  _updateSoloCat(dt, inSleepMode, lie, sleepBreathEnv) {
    const {
      bodyPivot,
      headPivot,
      rightPawPivot,
      leftPawPivot,
      malletGroup,
      malletHoldAnchor,
      malletAsideAnchor,
      fishBeaterTip,
      bowlMalletGroup,
      bowlMalletHoldAnchor,
      bowlMalletAsideAnchor,
      bowlStrikerTip,
      beaterWorldRadius,
      bowlTipWorldRadius,
      tailPivot,
      tailMidPivot,
      tailTipPivot,
      footPivots,
      earPivots,
      hatAnchor,
      blepTongue,
      ahogePivot,
      snoozeBubble,
    } = this.catRig;

    // Progressive sleepy yawn arc in Sleep Mode (cute slow stretch & yawn while drowsy, then deep peaceful breathing!)
    const sleepDepth = inSleepMode ? Math.min(1, this.sleepElapsed / 180) : 0;
    const isDeepSleep = inSleepMode && (this.stickState === 'aside' || !this.sleepFishActive);
    let yawnLift = 0;
    if (inSleepMode && !isDeepSleep) {
      if (this.sleepYawnAnim < 1) {
        this.sleepYawnAnim = Math.min(1, this.sleepYawnAnim + dt / 2.6);
        yawnLift = Math.sin(this.sleepYawnAnim * Math.PI);
      } else {
        this.sleepYawnTimer -= dt;
        if (this.sleepYawnTimer <= 0 && this.sleepBonkAnim >= 0.85 && this.sleepBowlAnim >= 0.85) {
          this.sleepYawnAnim = 0;
          this.sleepYawnTimer = 22 + Math.random() * 14;
        }
      }
    } else {
      this.sleepYawnAnim = 1;
    }

    // In Sleep Mode, sync chest rise-and-fall directly to the soothing 10-second golden breathing halo!
    // When lying down (Cat Studio `sleep_lie`), apply exact tummy-down sploot breathing & body squash!
    const lieBreath = (sleepBreathEnv - 0.5) * 2.0; // -1..+1 matching Cat Studio Math.sin(t * 1.25)
    const breath = inSleepMode
      ? (sleepBreathEnv - 0.5) * 0.068
      : Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5)) * 0.026;
    const yawnStretch = yawnLift * 0.055;
    const petFlat = Math.sin(this.petSquish * Math.PI) * 0.11;
    const seatedSx = 1 + breath * 0.65 - yawnStretch * 0.5 + petFlat;
    const seatedSy = 1 - breath * 0.75 + yawnStretch - petFlat;
    const seatedSz = 1 + breath * 0.65 - yawnStretch * 0.4 + petFlat;
    const lieSx = 1.06 + lieBreath * 0.034;
    const lieSy = 0.94 - lieBreath * 0.022;
    const lieSz = 1.06 + lieBreath * 0.034;
    bodyPivot.scale.x = THREE.MathUtils.lerp(bodyPivot.scale.x, THREE.MathUtils.lerp(seatedSx, lieSx, lie), dt * 9);
    bodyPivot.scale.y = THREE.MathUtils.lerp(bodyPivot.scale.y, THREE.MathUtils.lerp(seatedSy, lieSy, lie), dt * 9);
    bodyPivot.scale.z = THREE.MathUtils.lerp(bodyPivot.scale.z, THREE.MathUtils.lerp(seatedSz, lieSz, lie), dt * 9);

    // Cat Studio `sleep_lie` tummy-down placement: keep the bowl & wooden fish stationary and slide the cat smoothly back so its face stays centered in the exact right position behind both instruments!
    const catScaleNow = this.catRig.root.scale.x || 1.0;
    const lieBackShift = 0.88 + Math.max(0, catScaleNow - 1.0) * 1.15;
    this.catRig.root.position.x = THREE.MathUtils.lerp(this.catRig.root.position.x, 0, dt * 4.5);
    this.catRig.root.position.z = THREE.MathUtils.lerp(this.catRig.root.position.z, -0.34 - lieBackShift * lie, dt * 4.5);
    this.catRig.root.rotation.y = THREE.MathUtils.lerp(this.catRig.root.rotation.y, 0, dt * 4.5);
    const lieBodyY = 0.56 + lieBreath * 0.012;
    bodyPivot.position.x = THREE.MathUtils.lerp(bodyPivot.position.x, 0, dt * 6);
    bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, THREE.MathUtils.lerp(0.14, lieBodyY, lie), dt * 6);
    bodyPivot.position.z = THREE.MathUtils.lerp(bodyPivot.position.z, -0.44 * lie, dt * 6);

    let bonkNod = 0;
    let catchHopY = 0;

    if (this.stickState === 'puttingDown') {
      // Gently reach down to the front-right cushion edge and set the stick aside before napping!
      this.stickPhaseTime += dt;
      const p = Math.min(1, this.stickPhaseTime / 0.56);
      const reach = Math.sin(Math.min(1, p * 1.45) * (Math.PI / 2));
      rightPawPivot.rotation.x = THREE.MathUtils.lerp(rightPawPivot.rotation.x, 0.56 * reach, dt * 10);
      rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, 0.24 * reach, dt * 10);
      rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, -0.16 * reach, dt * 10);
      leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, 0, dt * 6);
      leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 6);
      leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 6);

      // Release stick smoothly onto the cushion during second half of reach
      if (p > 0.45) {
        this.stickRestBlend = Math.min(1, (p - 0.45) / 0.45);
      }
      if (p >= 1) {
        this.stickState = 'aside';
        this.stickRestBlend = 1;
      }
    } else if (this.stickState === 'aside') {
      // Sleeping peacefully: mallets rest aside on cushion; transitions cleanly into Cat Studio `sleep_lie` tummy-down nap after countdown!
      this.stickRestBlend = 1;
      const sleepBreath = inSleepMode ? (sleepBreathEnv - 0.5) * 0.06 : Math.sin(this.elapsed * 1.5) * 0.03;

      // Cat Studio `sleep_lie`: belly flat down (bodyRot.x = 1.40)
      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 1.40 * lie, dt * 4.5);
      bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, 0, dt * 4.5);
      bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0, dt * 4.5);

      // Front paws stretched forward underneath the resting chin (exact Cat Studio `sleep_lie` delta from seated armInner bind pose!)
      const rRx = THREE.MathUtils.lerp(0.52 + sleepBreath, -1.16, lie);
      const rRy = THREE.MathUtils.lerp(-0.22, 0, lie);
      const rRz = THREE.MathUtils.lerp(0.12, 0.04, lie);
      rightPawPivot.rotation.x = THREE.MathUtils.lerp(rightPawPivot.rotation.x, rRx, dt * 5);
      rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, rRy, dt * 5);
      rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, rRz, dt * 5);

      const lRx = THREE.MathUtils.lerp(0.06 + sleepBreath, -1.22, lie);
      const lRy = THREE.MathUtils.lerp(0.14, 0, lie);
      const lRz = THREE.MathUtils.lerp(-0.06, -0.04, lie);
      leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, lRx, dt * 5);
      leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, lRy, dt * 5);
      leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, lRz, dt * 5);
    } else if (this.stickState === 'catching') {
      // Waking up: swiftly reach down to the cushion, CATCH the stick, and lift it up ready to bonk!
      this.stickPhaseTime += dt;
      const totalDur = 0.52;
      const t = Math.min(1, this.stickPhaseTime / totalDur);

      if (t < 0.44) {
        // Phase 1: Reach down & right straight toward the stick on the cushion
        const u = t / 0.44;
        const ease = 1 - Math.pow(1 - u, 2);
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(0.52, 0.62, ease);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(-0.22, 0.28, ease);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(0.12, -0.2, ease);
        // Left paw gives a cute startled mini-lift!
        leftPawPivot.rotation.x = -Math.sin(u * Math.PI) * 0.32;
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 12);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 12);
        this.stickRestBlend = 1;
      } else {
        // Phase 2: Grab & swiftly lift the caught stick back up into poised stance!
        const u = (t - 0.44) / 0.56;
        const ease = 1 - Math.pow(1 - u, 3);
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(0.62, -0.16, ease);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(0.28, 0, ease);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(-0.2, 0, ease);
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(leftPawPivot.rotation.x, 0, dt * 12);
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, 0, dt * 12);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 12);

        // Smooth brisk hand-off from cushion into paw + cute little catch arc
        this.stickRestBlend = Math.max(0, 1 - u * 2.8);
        catchHopY = Math.sin(Math.min(1, u * 1.4) * Math.PI) * 0.1;
        bonkNod = -Math.sin(u * Math.PI) * 0.1;
      }

      if (t >= 1) {
        this.stickState = 'held';
        this.stickRestBlend = 0;
        const queued = this.pendingBonkOpts;
        this.pendingBonkOpts = null;
        if (queued) {
          if (queued.instrument === 'bowl') {
            this.performBowlStrike(queued);
          } else {
            this.performBonkMotion(queued);
          }
        }
      }
    } else {
      // Dual-instrument holding stance: Right Paw knocks Wooden Fish, Left Paw knocks Alms Bowl!
      this.stickRestBlend = 0;
      const fishActive = this.bonkAnim < 1;
      const bowlActive = this.bowlAnim < 1;
      const sleepFishNow = this.mode === 'sleep' && this.sleepBonkAnim < 1;
      const sleepBowlNow = this.mode === 'sleep' && this.sleepBowlAnim < 1;

      let targetPitch = 0;
      let targetYaw = 0;
      let targetRoll = 0;

      // Ready poise sits ~24-29cm above the instruments and angled outward (+Y/-Y) so it NEVER blocks the cat's face!
      // Lift poise slightly higher for oversized Giant Hall wooden fish so the beater clears the taller crown cleanly
      const fishScaleNow = this.mokugyoRig?.root?.scale?.x ?? 0.88;
      const giantLift = Math.max(0, (fishScaleNow - 0.88) * 0.72);
      const fishPoiseRx = (this.mode === 'sleep' ? -0.22 : -0.26) - giantLift;
      const fishPoiseRy = 0.08;
      const bowlPoiseRx = this.mode === 'sleep' ? -0.22 : -0.26;
      const bowlPoiseRy = -0.06;

      // Pure sound-locked percussion strike: crisp downward tap straight to exact contact (0 -> 1 at u=0.22),
      // then smooth lift back up to poised ready height (1 -> 0 by u=1.0)!
      const computeStrike = (u) =>
        u < 0.22
          ? Math.sin((u / 0.22) * (Math.PI / 2))
          : Math.cos(((u - 0.22) / 0.78) * (Math.PI / 2));

      let fishStrike = 0;
      let fishStrikeZ = 0;
      let bowlStrike = 0;
      let bowlStrikeZ = 0;

      // Right Paw: Wooden Fish strike (awake or drowsy sleep knock)
      if (fishActive) {
        this.bonkAnim = Math.min(1, this.bonkAnim + dt * 3.1);
        const strike = computeStrike(this.bonkAnim);
        const catId = this.currentCatConfig?.id || 'mikan';

        let p = 0.08 * strike;
        let y = 0.06 * strike;
        let r = 0.02 * strike;
        let nodMul = 1.0;

        if (catId === 'mikan') {
          p = 0.14 * strike;
          nodMul = 1.2;
        } else if (catId === 'mochi') {
          p = 0.07 * strike;
          r = 0.08 * strike;
        } else if (catId === 'kuro') {
          p = 0.04 * strike;
          y = 0.12 * strike;
          nodMul = 0.55;
        } else if (catId === 'yuki') {
          p = 0.12 * strike;
          nodMul = 1.1;
        } else if (catId === 'maneki') {
          p = 0.08 * strike;
          r = 0.06 * strike;
        }

        targetPitch += p;
        targetYaw += y;
        targetRoll += r;
        fishStrike = strike;
        fishStrikeZ = -strike * 0.05;
        bonkNod = Math.max(bonkNod, strike * 0.14 * nodMul);
      } else if (sleepFishNow) {
        this.sleepBonkAnim = Math.min(1, this.sleepBonkAnim + dt * 1.75);
        const strike = computeStrike(this.sleepBonkAnim);
        targetPitch += 0.075 * strike;
        targetYaw += 0.025 * strike;
        fishStrike = strike;
        fishStrikeZ = -strike * 0.04;
        bonkNod = Math.max(bonkNod, strike * 0.09);
      }

      // Left Paw: Alms Bowl strike (awake serene bell-strike or drowsy sleep chime)
      if (bowlActive) {
        this.bowlAnim = Math.min(1, this.bowlAnim + dt * 2.65);
        const strike = computeStrike(this.bowlAnim);
        targetPitch += 0.09 * strike;
        targetYaw -= 0.08 * strike;
        targetRoll -= 0.05 * strike;
        bowlStrike = strike;
        bowlStrikeZ = strike * 0.05;
        bonkNod = Math.max(bonkNod, strike * 0.13);
      } else if (sleepBowlNow) {
        this.sleepBowlAnim = Math.min(1, this.sleepBowlAnim + dt * 1.45);
        const strike = computeStrike(this.sleepBowlAnim);
        targetPitch += 0.07 * strike;
        targetYaw -= 0.04 * strike;
        bowlStrike = strike;
        bowlStrikeZ = strike * 0.04;
        bonkNod = Math.max(bonkNod, strike * 0.095);
      }

      // Update bodyPivot FIRST so exact contact solver sees the true live body tilt (zero wooden-fish pass-through!)
      const bodyLerp = fishActive || bowlActive ? 10 : 8;
      bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, targetPitch, dt * bodyLerp);
      bodyPivot.rotation.y = THREE.MathUtils.lerp(bodyPivot.rotation.y, targetYaw, dt * bodyLerp);
      bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, targetRoll, dt * bodyLerp);

      if (fishStrike > 0.001) {
        const contactRx = this._solveContactPawRx(
          rightPawPivot,
          fishBeaterTip,
          (wx, wz) => this._getWoodenFishSurfaceY(wx, wz) + (beaterWorldRadius ?? 0.118) - 0.008,
          fishStrikeZ,
          -0.78,
          0.42
        );
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(fishPoiseRx, contactRx, fishStrike);
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(fishPoiseRy, 0, fishStrike);
        rightPawPivot.rotation.z = fishStrikeZ;
      } else {
        rightPawPivot.rotation.x = THREE.MathUtils.lerp(
          rightPawPivot.rotation.x,
          fishPoiseRx + Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5)) * 0.035,
          dt * 8
        );
        rightPawPivot.rotation.y = THREE.MathUtils.lerp(rightPawPivot.rotation.y, fishPoiseRy, dt * 8);
        rightPawPivot.rotation.z = THREE.MathUtils.lerp(rightPawPivot.rotation.z, 0, dt * 8);
      }

      if (bowlStrike > 0.001) {
        const bowlTargetY = this._getAlmsBowlRimY() + (bowlTipWorldRadius ?? 0.063) - 0.006;
        const contactRx = this._solveContactPawRx(
          leftPawPivot,
          bowlStrikerTip,
          () => bowlTargetY,
          bowlStrikeZ,
          -0.28,
          0.62
        );
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(bowlPoiseRx, contactRx, bowlStrike);
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(bowlPoiseRy, 0, bowlStrike);
        leftPawPivot.rotation.z = bowlStrikeZ;
      } else {
        const leftPetWiggle = this.petExprTimer > 0 && !this.isSleeping ? Math.sin(this.elapsed * 9.5) * 0.12 : 0;
        leftPawPivot.rotation.x = THREE.MathUtils.lerp(
          leftPawPivot.rotation.x,
          bowlPoiseRx + Math.sin(this.elapsed * (this.isSleeping ? 1.5 : 2.5) + 0.9) * 0.035 + leftPetWiggle,
          dt * 8
        );
        leftPawPivot.rotation.y = THREE.MathUtils.lerp(leftPawPivot.rotation.y, bowlPoiseRy, dt * 8);
        leftPawPivot.rotation.z = THREE.MathUtils.lerp(leftPawPivot.rotation.z, 0, dt * 8);
      }
    }

    // Sync BOTH mallets seamlessly between paw hold anchors and cushion aside anchors!
    this.catRig.root.updateMatrixWorld(true);
    this._rootInvMat.copy(this.catRig.root.matrixWorld).invert();
    this.catRig.root.getWorldQuaternion(this._rootWorldQuatInv).invert();

    malletHoldAnchor.getWorldPosition(this._holdWorldPos);
    malletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
    this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
    this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
    malletGroup.position.lerpVectors(this._holdLocalPos, malletAsideAnchor.position, this.stickRestBlend);
    malletGroup.position.y += catchHopY;
    malletGroup.quaternion.slerpQuaternions(
      this._holdLocalQuat,
      malletAsideAnchor.quaternion,
      this.stickRestBlend
    );

    if (bowlMalletGroup && bowlMalletHoldAnchor && bowlMalletAsideAnchor) {
      bowlMalletHoldAnchor.getWorldPosition(this._holdWorldPos);
      bowlMalletHoldAnchor.getWorldQuaternion(this._holdWorldQuat);
      this._holdLocalPos.copy(this._holdWorldPos).applyMatrix4(this._rootInvMat);
      this._holdLocalQuat.copy(this._rootWorldQuatInv).multiply(this._holdWorldQuat);
      bowlMalletGroup.position.lerpVectors(this._holdLocalPos, bowlMalletAsideAnchor.position, this.stickRestBlend);
      bowlMalletGroup.position.y += catchHopY;
      bowlMalletGroup.quaternion.slerpQuaternions(
        this._holdLocalQuat,
        bowlMalletAsideAnchor.quaternion,
        this.stickRestBlend
      );
    }

    // Curious silly head tilt sway (leans progressively deeper forward as cat drifts off, or Cat Studio `sleep_lie` chin-on-paws nap!)
    const isPetting = this.petExprTimer > 0 && !this.isSleeping;
    const petRub = isPetting ? Math.sin(this.elapsed * 3.8) : 0;
    const sleepHeadLean = isDeepSleep ? 0.27 : 0.17 + sleepDepth * 0.08;
    const baseCuriousTilt = this.isSleeping
      ? Math.sin(this.elapsed * (inSleepMode ? 0.62 : 1.3)) * (isDeepSleep ? 0.09 : 0.13)
      : isPetting
        ? petRub * 0.16
        : Math.sin(this.elapsed * 1.6) * 0.085;
    // Exact Cat Studio `sleep_lie` head pose: chin resting peacefully on stretched front paws, tilted softly sideways!
    const lieHeadX = -1.24 + lieBreath * 0.045;
    const lieHeadY = 0.08;
    const lieHeadZ = 0.18 + Math.sin(this.elapsed * 0.65) * 0.04;
    headPivot.rotation.z = THREE.MathUtils.lerp(headPivot.rotation.z, THREE.MathUtils.lerp(baseCuriousTilt, lieHeadZ, lie), dt * (lie > 0.05 ? 5 : 10));
    headPivot.rotation.y = THREE.MathUtils.lerp(headPivot.rotation.y, THREE.MathUtils.lerp(isPetting ? petRub * 0.15 : 0, lieHeadY, lie), dt * (lie > 0.05 ? 5 : 10));
    const baseHeadX =
      (this.isSleeping ? sleepHeadLean - yawnLift * 0.28 + (sleepBreathEnv - 0.5) * 0.045 : isPetting ? -0.04 + Math.abs(petRub) * 0.07 : 0.04) +
      bonkNod +
      (this.happyTimer > 0 ? Math.sin(this.elapsed * 10) * 0.035 : 0);
    headPivot.rotation.x = THREE.MathUtils.lerp(
      headPivot.rotation.x,
      THREE.MathUtils.lerp(baseHeadX, lieHeadX, lie),
      dt * (inSleepMode ? 6 : 12)
    );

    // Smoothly tuck tongue inside mouth when awake, gentle blep when asleep (curls slightly wider during a cute yawn!)
    const targetTongue = this.isSleeping ? (yawnLift > 0.08 ? 1.25 : 1) : 0;
    this.tongueOut = THREE.MathUtils.lerp(this.tongueOut, targetTongue, Math.min(1, dt * (this.isSleeping ? 4.5 : 14)));
    blepTongue.visible = this.tongueOut > 0.04;
    if (blepTongue.visible) {
      const breatheWiggle = Math.sin(this.elapsed * (inSleepMode ? 1.2 : 2.4)) * 0.06 * this.tongueOut;
      blepTongue.position.y = THREE.MathUtils.lerp(-0.155, -0.238, Math.min(1, this.tongueOut));
      blepTongue.position.z = THREE.MathUtils.lerp(0.49, 0.585, Math.min(1, this.tongueOut));
      blepTongue.scale.set(
        0.88 + yawnLift * 0.22,
        THREE.MathUtils.lerp(0.42, 1.38, Math.min(1, this.tongueOut)) + yawnLift * 0.28 + breatheWiggle,
        0.48
      );
      blepTongue.rotation.z = Math.sin(this.elapsed * (inSleepMode ? 1.0 : 2.0)) * 0.06 * Math.min(1, this.tongueOut);
    }

    // Boingy little cowlick hair tuft (呆毛)!
    if (ahogePivot.visible) {
      const boing = Math.sin(this.ahogeSpring * Math.PI * 3) * this.ahogeSpring * 0.42;
      ahogePivot.rotation.z = Math.sin(this.elapsed * (inSleepMode ? 1.2 : 3.1)) * (inSleepMode ? 0.04 : 0.09) + boing;
      ahogePivot.rotation.x = bonkNod * 0.6;
    }

    // Happy kicking hind toe-bean feet when petted, or Cat Studio `sleep_lie` splooted comfortably along the cushion/floor!
    if (footPivots) {
      footPivots.forEach((f, idx) => {
        const kick =
          this.petSquish > 0.04
            ? Math.sin(this.elapsed * 16 + idx * Math.PI) * 0.24
            : Math.sin(this.elapsed * (inSleepMode ? 0.7 : 2.1) + idx * Math.PI) * (inSleepMode ? 0.015 : 0.03);
        // Undo seated -1.42 legGrp tilt to reach Cat Studio's -0.18 splooted-back hind legs!
        f.rotation.x = THREE.MathUtils.lerp(f.rotation.x, THREE.MathUtils.lerp(kick, 1.24, lie), dt * 6);
        f.rotation.z = THREE.MathUtils.lerp(f.rotation.z, 0, dt * 6);
      });
    }

    // Brisk lively tail wag when awake, slow sleepy sway in Sleep Mode, or exact Cat Studio `sleep_lie` tail curl around the right side!
    const tailSpeed = inSleepMode ? (isDeepSleep ? 0.45 : 0.85) : 2.8;
    const tailAmp = inSleepMode ? (isDeepSleep ? 0.08 : 0.14) : 0.24;
    const tailBaseY = Math.sin(this.elapsed * tailSpeed) * tailAmp;
    const tailBaseZ = Math.cos(this.elapsed * (tailSpeed * 0.75)) * (inSleepMode ? 0.025 : 0.06);
    const isManekiNow = this.currentCatConfig?.id === 'maneki';
    const tailRestZ = isManekiNow ? -0.52 : -0.43;
    const tipTwitch = Math.sin(this.elapsed * 1.1) * 0.05;
    tailPivot.position.x = THREE.MathUtils.lerp(tailPivot.position.x, (isManekiNow ? 0.14 : 0.06) * lie, dt * 6);
    tailPivot.position.y = THREE.MathUtils.lerp(tailPivot.position.y, 0.18 - 0.14 * lie, dt * 6);
    tailPivot.position.z = THREE.MathUtils.lerp(tailPivot.position.z, tailRestZ + (isManekiNow ? 0.28 : 0.22) * lie, dt * 6);
    const tScale = THREE.MathUtils.lerp(1.0, 1.14, lie);
    tailPivot.scale.setScalar(THREE.MathUtils.lerp(tailPivot.scale.x, tScale, dt * 6));
    tailPivot.rotation.x = THREE.MathUtils.lerp(tailPivot.rotation.x, -1.812 * lie, dt * 6);
    tailPivot.rotation.y = THREE.MathUtils.lerp(tailPivot.rotation.y, THREE.MathUtils.lerp(tailBaseY, -1.046, lie), dt * 6);
    tailPivot.rotation.z = THREE.MathUtils.lerp(tailPivot.rotation.z, THREE.MathUtils.lerp(tailBaseZ, -2.087, lie), dt * 6);
    if (tailMidPivot) {
      const midBaseY = Math.sin(this.elapsed * tailSpeed - 0.65) * (tailAmp * 1.25);
      tailMidPivot.rotation.x = THREE.MathUtils.lerp(tailMidPivot.rotation.x, -0.133 * lie, dt * 6);
      tailMidPivot.rotation.y = THREE.MathUtils.lerp(tailMidPivot.rotation.y, THREE.MathUtils.lerp(midBaseY, 0.101, lie), dt * 6);
      tailMidPivot.rotation.z = THREE.MathUtils.lerp(tailMidPivot.rotation.z, (0.141 + tipTwitch * 0.4) * lie, dt * 6);
    }
    if (tailTipPivot) {
      const tipBaseY = Math.sin(this.elapsed * tailSpeed - 1.3) * (tailAmp * 1.5);
      tailTipPivot.rotation.x = THREE.MathUtils.lerp(tailTipPivot.rotation.x, 0.394 * lie, dt * 6);
      tailTipPivot.rotation.y = THREE.MathUtils.lerp(tailTipPivot.rotation.y, THREE.MathUtils.lerp(tipBaseY, -0.003 + tipTwitch, lie), dt * 6);
      tailTipPivot.rotation.z = THREE.MathUtils.lerp(tailTipPivot.rotation.z, -0.114 * lie, dt * 6);
    }

    // Playful ear bounce preserving each cat's unique sculpted ear tilt (relaxes & flattens cleanly in Cat Studio `sleep_lie`!)
    earPivots.forEach((ear, i) => {
      const baseZ = ear.userData.baseTiltZ ?? (i === 0 ? 0.36 : -0.36);
      const asym = i === 0 ? 0.34 : -0.26;
      const twitch = !inSleepMode && Math.sin(this.elapsed * 1.1 + i * 3.2) > 0.965 ? (i === 0 ? 0.16 : -0.16) : 0;
      const sleepDroop = this.isSleeping ? (i === 0 ? 0.16 + sleepDepth * 0.08 : -(0.16 + sleepDepth * 0.08)) : 0;
      const lieEarDroop = i === 0 ? 0.24 : -0.24;
      const finalSleepDroop = THREE.MathUtils.lerp(sleepDroop, lieEarDroop, lie);
      const petDroop = isPetting ? (i === 0 ? 0.22 : -0.22) + petRub * 0.04 : 0;
      ear.rotation.z = THREE.MathUtils.lerp(ear.rotation.z, baseZ + bonkNod * asym + twitch + finalSleepDroop + petDroop, dt * 14);
      ear.rotation.x = THREE.MathUtils.lerp(ear.rotation.x, 0.12 * lie, dt * 10);
    });

    hatAnchor.children.forEach((hatGrp) => {
      if (typeof hatGrp.userData.hatUpdate === 'function') {
        hatGrp.userData.hatUpdate(this.elapsed);
      }
      hatGrp.children.forEach((child) => {
        if (child.userData.isHalo) {
          child.position.y = 0.34 + Math.sin(this.elapsed * 2.8) * 0.04;
          child.rotation.y = this.elapsed * 0.7;
        }
      });
    });

    // Soft translucent snooze bubble synced cleanly to the 10s sleep breath cycle in Sleep Mode!
    // Hidden underwater when scuba regulator bubbles are active instead.
    snoozeBubble.visible = this.isSleeping && yawnLift < 0.15 && !this.isUnderwaterScene;
    if (snoozeBubble.visible) {
      const bubbleScale = inSleepMode ? 0.68 + sleepBreathEnv * 0.56 : 0.75 + Math.sin(this.elapsed * 1.6) * 0.32;
      snoozeBubble.scale.setScalar(bubbleScale);
    }

    this.catRig.updateScuba?.(this.elapsed, this.isSleeping || inSleepMode);
    this._updateCatEyes(dt, this.catRig);
  },

  _updateCatEyes(dt, catRig) {
    const {
      openEyesGroup,
      happyEyesGroup,
      sitSleepEyesGroup,
      sleepEyesGroup,
      knockExprGroup,
      knockUsesOpenEyes,
      petExprGroup,
      petUsesOpenEyes,
      blushMat,
    } = catRig;

    const showSleepEyes = this.isSleeping || this.mode === 'sleep' || this.sleepLyingBlend > 0.05;
    if (showSleepEyes) {
      const isLyingAsleep = this.sleepLying || this.sleepLyingBlend > 0.35;
      openEyesGroup.visible = false;
      happyEyesGroup.visible = false;
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = !isLyingAsleep;
      sleepEyesGroup.visible = isLyingAsleep || !sitSleepEyesGroup;
      if (knockExprGroup) knockExprGroup.visible = false;
      if (petExprGroup) petExprGroup.visible = false;
      if (blushMat) blushMat.opacity = 0.56;
    } else if (this.knockExprTimer > 0 && knockExprGroup) {
      this.knockExprTimer -= dt;
      openEyesGroup.visible = !!knockUsesOpenEyes;
      happyEyesGroup.visible = false;
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
      sleepEyesGroup.visible = false;
      knockExprGroup.visible = true;
      if (petExprGroup) petExprGroup.visible = false;
      if (blushMat) blushMat.opacity = 0.84;
    } else if (this.petExprTimer > 0 && petExprGroup) {
      this.petExprTimer -= dt;
      if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - dt);
      openEyesGroup.visible = !!petUsesOpenEyes;
      happyEyesGroup.visible = false;
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
      sleepEyesGroup.visible = false;
      if (knockExprGroup) knockExprGroup.visible = false;
      petExprGroup.visible = true;
      if (blushMat) blushMat.opacity = 0.86;
    } else if (this.happyTimer > 0) {
      this.happyTimer -= dt;
      openEyesGroup.visible = false;
      happyEyesGroup.visible = true;
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
      sleepEyesGroup.visible = false;
      if (knockExprGroup) knockExprGroup.visible = false;
      if (petExprGroup) petExprGroup.visible = false;
      if (blushMat) blushMat.opacity = 0.82;
    } else {
      if (sitSleepEyesGroup) sitSleepEyesGroup.visible = false;
      sleepEyesGroup.visible = false;
      if (knockExprGroup) knockExprGroup.visible = false;
      if (petExprGroup) petExprGroup.visible = false;
      if (blushMat) blushMat.opacity = 0.56;
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.isBlinking = !this.isBlinking;
        this.blinkTimer = this.isBlinking ? 0.12 : 2.5 + Math.random() * 2.2;
      }
      openEyesGroup.visible = !this.isBlinking;
      happyEyesGroup.visible = this.isBlinking;
    }
  },

  _updateInstrumentRecoil(dt) {
    if (this.mode !== 'solo' && this.mode !== 'sleep') return;

    if (this.mokugyoRig) {
      if (this.fishSquash > 0.001) {
        this.fishSquash = Math.max(0, this.fishSquash - dt * 2.8);
        const t = 1 - this.fishSquash;
        const env = Math.exp(-t * 5.6);
        const bounce = Math.sin(t * Math.PI * 2.2) * env;
        const glow = Math.pow(this.fishSquash, 1.8);
        this.mokugyoRig.fishPivot.scale.set(1 + bounce * 0.085, 1 - bounce * 0.11, 1 + bounce * 0.085);
        this.mokugyoRig.fishPivot.rotation.z = bounce * 0.032;
        this.mokugyoRig.bodyMat.emissiveIntensity = glow * (this.mode === 'sleep' ? 0.06 : 0.11);
      } else {
        this.mokugyoRig.fishPivot.scale.set(1, 1, 1);
        this.mokugyoRig.fishPivot.rotation.z = 0;
        this.mokugyoRig.bodyMat.emissiveIntensity = 0;
      }
    }

    if (this.bowlRig) {
      if (this.bowlRingPulse > 0.001) {
        this.bowlRingPulse = Math.max(0, this.bowlRingPulse - dt * 0.155);
        const p = this.bowlRingPulse;
        const vibAmp = Math.pow(p, 3.0);
        const vib = (Math.sin(this.elapsed * 40) * 0.014 + Math.sin(this.elapsed * 16) * 0.005) * vibAmp;
        this.bowlRig.bowlPivot.scale.set(1 + vib, 1 - vib * 0.55, 1 - vib);
        const breathe = 0.86 + 0.14 * Math.sin(this.elapsed * 4.0);
        this.bowlRig.rimMat.emissiveIntensity = 0.04 + p * (this.mode === 'sleep' ? 0.16 : 0.24) * breathe;
        const haloP = Math.max(0, (p - 0.52) / 0.48);
        const rise = 1 - haloP;
        this.bowlRig.haloRing.position.y = 0.455 + rise * 0.34;
        this.bowlRig.haloRing.scale.setScalar(0.96 + rise * 0.72);
        this.bowlRig.haloRing.rotation.z = this.elapsed * 0.28;
        this.bowlRig.haloMat.opacity = haloP > 0 ? Math.sin(haloP * Math.PI) * (this.mode === 'sleep' ? 0.18 : 0.28) : 0;
      } else {
        this.bowlRig.bowlPivot.scale.set(1, 1, 1);
        this.bowlRig.rimMat.emissiveIntensity = 0.04;
        this.bowlRig.haloMat.opacity = 0;
      }
    }
  }
};
