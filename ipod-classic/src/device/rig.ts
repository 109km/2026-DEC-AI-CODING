const TAU = Math.PI * 2;
const PITCH_MAX = 0.88;

/**
 * 240Hz substepped damped spring inspection rig (inspired by Pocketling's rig.ts).
 * Handles drag/fling rotation, gentle pointer lean, subtle idle hover sway,
 * flip-to-back mode, and tactile Click Wheel / Center Button depression springs.
 */
export class DeviceRig {
  yaw = 0;
  pitch = 0;
  private vy = 0;
  private vp = 0;
  ty = 0;
  tp = 0;
  private tvy = 0;
  private tvp = 0;
  dragging = false;
  flippedToBack = false;
  idle = 10;
  leanX = 0;
  leanY = 0;
  private lx = 0;
  private ly = 0;
  private t = 0;

  // Physical Click Wheel tilt (radians) and Center Button press depth (cm)
  wheelTiltX = 0;
  wheelTiltY = 0;
  private targetWheelX = 0;
  private targetWheelY = 0;
  centerPress = 0;
  private targetCenterPress = 0;

  readonly out = { yaw: 0, pitch: 0, roll: 0 };

  grab() {
    this.dragging = true;
    this.tvy = 0;
    this.tvp = 0;
    this.idle = 0;
  }

  drag(dYaw: number, dPitch: number) {
    this.ty += dYaw;
    this.tp = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, this.tp + dPitch));
    this.idle = 0;
  }

  release(vYaw: number, vPitch: number) {
    this.dragging = false;
    this.tvy = Math.max(-22, Math.min(22, vYaw));
    this.tvp = Math.max(-8, Math.min(8, vPitch));
    this.idle = 0;
    // Automatically detect if user rotated to inspect the back side
    const normYaw = ((this.ty % TAU) + TAU) % TAU;
    this.flippedToBack = normYaw > Math.PI * 0.5 && normYaw < Math.PI * 1.5;
  }

  toggleFlip() {
    this.flippedToBack = !this.flippedToBack;
    this.tvy = 0;
    this.tvp = 0;
    const baseTurn = Math.round(this.ty / TAU) * TAU;
    this.ty = this.flippedToBack ? baseTurn + Math.PI : baseTurn;
    this.tp = 0;
    this.idle = 0;
  }

  resetView() {
    this.flippedToBack = false;
    this.tvy = 0;
    this.tvp = 0;
    this.ty = Math.round(this.ty / TAU) * TAU;
    this.tp = 0;
    this.idle = 10;
  }

  kick(yawVel: number, pitchVel: number) {
    this.vy += yawVel;
    this.vp += pitchVel;
  }

  pressWheel(zone: 'top' | 'bottom' | 'left' | 'right' | 'center' | null) {
    this.targetWheelX = 0;
    this.targetWheelY = 0;
    this.targetCenterPress = 0;
    // Authentic short-travel tactile Click Wheel depression (~0.35mm at rim, zero clipping)
    if (zone === 'top') {
      this.targetWheelX = -0.017;
      this.kick(0, -0.22);
    } else if (zone === 'bottom') {
      this.targetWheelX = 0.017;
      this.kick(0, 0.22);
    } else if (zone === 'left') {
      this.targetWheelY = -0.017;
      this.kick(-0.22, 0);
    } else if (zone === 'right') {
      this.targetWheelY = 0.017;
      this.kick(0.22, 0);
    } else if (zone === 'center') {
      this.targetCenterPress = 0.022;
      this.kick(0, 0.14);
    }
  }

  update(dt: number) {
    const safeDt = Math.min(dt, 0.05);
    this.t += safeDt;

    if (!this.dragging) {
      this.idle += safeDt;
      this.ty += this.tvy * safeDt;
      this.tp += this.tvp * safeDt;
      const fr = Math.exp(-safeDt * 3.0);
      this.tvy *= fr;
      this.tvp *= fr;
      if (this.tp > PITCH_MAX) {
        this.tp = PITCH_MAX;
        this.tvp = 0;
      } else if (this.tp < -PITCH_MAX) {
        this.tp = -PITCH_MAX;
        this.tvp = 0;
      }

      // Gently settle back toward either front (0) or back (PI) after 2.4s idle
      if (this.idle > 2.4) {
        const k = 1 - Math.exp(-safeDt * 2.4 * Math.min(1, (this.idle - 2.4) * 1.4));
        const nearestTurn = Math.round((this.ty - (this.flippedToBack ? Math.PI : 0)) / TAU) * TAU;
        const home = nearestTurn + (this.flippedToBack ? Math.PI : 0);
        this.ty += (home - this.ty) * k;
        this.tp += (0 - this.tp) * k;
      }
    }

    // 240Hz spring integration for silk-smooth inertia
    const steps = Math.max(1, Math.ceil(safeDt / (1 / 240)));
    const h = safeDt / steps;
    const stiff = 165;
    const damp = 18.5;
    for (let i = 0; i < steps; i++) {
      const ay = (this.ty - this.yaw) * stiff - this.vy * damp;
      const ap = (this.tp - this.pitch) * stiff - this.vp * damp;
      this.vy += ay * h;
      this.vp += ap * h;
      this.yaw += this.vy * h;
      this.pitch += this.vp * h;
    }

    // Subtle pointer lean & living studio breath
    const lk = 1 - Math.exp(-safeDt * 7.0);
    this.lx += (this.leanX - this.lx) * lk;
    this.ly += (this.leanY - this.ly) * lk;

    const swayY = Math.sin(this.t * 0.72) * 0.022;
    const swayP = Math.sin(this.t * 0.51 + 1.3) * 0.014;
    const swayR = Math.sin(this.t * 0.42 + 0.5) * 0.008;

    this.out.yaw = this.yaw + this.lx * 0.075 + swayY;
    this.out.pitch = this.pitch + this.ly * 0.055 + swayP;
    this.out.roll = swayR - this.lx * 0.015;

    // Tactile Click Wheel / Center Button springs
    const bk = 1 - Math.exp(-safeDt * 26);
    this.wheelTiltX += (this.targetWheelX - this.wheelTiltX) * bk;
    this.wheelTiltY += (this.targetWheelY - this.wheelTiltY) * bk;
    this.centerPress += (this.targetCenterPress - this.centerPress) * bk;
  }
}
