// The five cinematic rigs and the driver's view. Each one knows when the world suits it (`fits`), where to send
// the train if it does not (`place`), and how to move while it is on screen (`create(...).update`).
// All positions are true world coordinates; the cameraman applies the floating origin.
import * as THREE from 'three/webgpu';
import { clamp, lerp, smoothstep, smootherstep } from '../core/math.js';
import { CAMERA_COACH, COACH, LANE_OFFSET, VEHICLE_SPECS } from '../train/consist.js';
import { TUNNEL_CROWN, MILE_QUARTER, POLE_SPACING } from '../world/config.js';
import { hashFloat } from '../core/rng.js';

const f = {};
const p = new THREE.Vector3();

export function createShots({ world, consist }) {
  const { track, terrain, layout, noise } = world;

  const lineAt = (s) => terrain.lineStateAt(track.zOfS(s));

  function inTunnelBetween(s0, s1, step = 24) {
    for (let s = s0; s <= s1; s += step) if (lineAt(s).tunnel) return true;
    return lineAt(s1).tunnel;
  }

  /** True when no ground rises into the sight line. */
  function lineClear(from, to, margin = 1.2, samples = 26) {
    for (let i = 1; i < samples; i++) {
      const t = i / samples;
      const x = lerp(from.x, to.x, t), y = lerp(from.y, to.y, t), z = lerp(from.z, to.z, t);
      if (terrain.height(x, z, false) > y - margin * (1 - t)) return false;
    }
    return true;
  }

  /** Extra height needed to clear a forest canopy at (x, z). */
  function canopyAt(z) {
    const b = terrain.biomeAt(z);
    return Math.max(b.pine, b.tunnel * 0.8) * 13;
  }

  function nextSegment(type, z, accept) {
    let from = z;
    for (let i = 0; i < 6; i++) {
      const seg = layout.nextOfType(type, from);
      if (!accept || accept(seg)) return seg;
      from = seg.zc + 1;
    }
    return null;
  }

  // ---------------------------------------------------------------- rear-45° interactive driving chase camera (default)
  // Rides 45° behind the Jeep on the rear-right quarter with full 360° WoW-style left-drag orbit & wheel zoom.
  const chase = {
    id: 'chase', label: 'Rear 45° chase', minTime: 1e9, maxTime: 1e9,
    fits: () => true,
    place: (c) => c.sFront,
    create() {
      const flatFwd = new THREE.Vector3(0, 0, 1);
      const camFwd = new THREE.Vector3(0, 0, 1);
      const camRight = new THREE.Vector3(1, 0, 0);
      const camPos = new THREE.Vector3();
      const camAim = new THREE.Vector3();
      const up = new THREE.Vector3(0, 1, 0);
      let primed = false;
      let tunnelBlend = 0;
      let smoothFov = 44;
      let smoothY = 0;
      let smoothDown = 0;
      const BASE_AZ = -0.768; // ~-44° rear-right quarter
      const BASE_EL = 0.235;  // ~13.5° elevation
      return {
        look: { yaw: Math.PI, pitch: 0.72 },
        orbit: { minPitch: -0.19, maxPitch: 0.85 },
        update(ctx, dt, _t, out, orbit = { yaw: 0, pitch: 0, zoom: 1, dragging: false }) {
          const v = consist.vehicles[0];
          flatFwd.set(v.forward.x, 0, v.forward.z);
          if (flatFwd.lengthSq() > 1e-6) flatFwd.normalize();
          else flatFwd.set(0, 0, 1);

          const nearBore = v.inTunnel || (Math.abs(v.laneOffset) < 4.6 && (terrain.lineStateAt(v.position.z + 12).tunnel || terrain.lineStateAt(v.position.z - 12).tunnel));
          const inBore = nearBore ? 1 : 0;
          const k = primed && dt > 0 ? 1 - Math.exp(-dt * 7) : 1;
          tunnelBlend += (inBore - tunnelBlend) * k;

          // Detect downhill slope (both vehicle nose-down pitch and terrain dropping ahead over a crest)
          const aheadDist = 9.0;
          const aheadGroundY = tunnelBlend < 0.5
            ? consist.groundHeightAt(v.position.x + flatFwd.x * aheadDist, v.position.z + flatFwd.z * aheadDist, false, v.position.y)
            : v.position.y;
          const lookDown = (v.position.y - aheadGroundY) / aheadDist;
          const vehDown = Math.max(0, -v.forward.y);
          const rawDown = tunnelBlend < 0.5 ? clamp(Math.max(vehDown, lookDown * 0.88), 0, 0.75) : 0;

          if (!primed || dt === 0) {
            camFwd.copy(flatFwd);
            smoothY = v.position.y;
            smoothDown = rawDown;
          } else {
            camFwd.lerp(flatFwd, 1 - Math.exp(-dt * 5.2)).normalize();
            smoothY += (v.position.y - smoothY) * (1 - Math.exp(-dt * 14));
            smoothDown += (rawDown - smoothDown) * (1 - Math.exp(-dt * 4.6));
          }
          camRight.crossVectors(up, camFwd).normalize(); // +X is left, -X is right

          const baseAz = lerp(BASE_AZ, -0.24, tunnelBlend);
          const az = baseAz + (orbit?.yaw ?? 0);
          const downhillEl = smoothDown * 0.54 * (1 - tunnelBlend);
          const el = clamp(lerp(BASE_EL, 0.19, tunnelBlend) + downhillEl + (orbit?.pitch ?? 0), 0.04, 1.15);
          const monsterBoost = (v.isMonster ? 1.16 : 1.0) * (v.isSixBySix ? 1.12 : 1.0);
          const dist = lerp(8.35 * monsterBoost * (1 + smoothDown * 0.16), 5.6, tunnelBlend) * (orbit?.zoom ?? 1);
          const horiz = dist * Math.cos(el);

          // Anchor directly to v.position XZ (zero trailing lag at high speed!) with smooth Y suspension filter
          const pivotY = smoothY + 1.12 + (v.liftY || 0) * 0.72;
          const desiredPos = p.set(v.position.x, pivotY + dist * Math.sin(el), v.position.z)
            .addScaledVector(camFwd, -horiz * Math.cos(az))
            .addScaledVector(camRight, horiz * Math.sin(az));

          if (tunnelBlend < 0.5) {
            const groundClear = 1.05 + smoothDown * 1.55;
            const ground = consist.groundHeightAt(desiredPos.x, desiredPos.z, false, v.position.y) + groundClear;
            if (desiredPos.y < ground) desiredPos.y = ground;
          } else {
            // Keep camera cleanly inside the masonry tunnel bore even during manual orbit
            const cx = track.X(desiredPos.z);
            const relX = clamp(desiredPos.x - cx, -4.15, 4.15);
            desiredPos.x = cx + relX;
            const archTop = track.Y(desiredPos.z) + 3.0 + Math.sqrt(Math.max(0.25, 4.55 * 4.55 - relX * relX)) - 0.45;
            if (desiredPos.y > archTop) desiredPos.y = archTop;
            const floorMin = track.Y(desiredPos.z) + 0.85;
            if (desiredPos.y < floorMin) desiredPos.y = floorMin;
          }

          // When looking straight ahead from behind, lead the aim down the road (and downslope on descents!); when orbiting, center on the Jeep.
          const aheadWeight = Math.max(0, Math.cos(orbit?.yaw ?? 0));
          const aimAhead = lerp(5.2, 7.0, tunnelBlend) * aheadWeight;
          const aimDrop = tunnelBlend < 0.5 ? Math.min(aimAhead * smoothDown * 0.72, 3.8) : 0;
          const desiredAim = out.target.set(v.position.x, pivotY - aimDrop, v.position.z)
            .addScaledVector(camFwd, aimAhead);

          camPos.copy(desiredPos);
          camAim.copy(desiredAim);
          primed = true;

          // Dynamic speed-responsive FOV so road flow matches displayed km/h naturally
          const speedRatio = clamp(Math.abs(ctx.speed ?? 0) / 51, 0, 1);
          const targetFov = lerp(45, 58, Math.pow(speedRatio, 0.85));
          smoothFov = dt > 0 ? smoothFov + (targetFov - smoothFov) * (1 - Math.exp(-dt * 5.5)) : targetFov;

          out.position.copy(camPos);
          out.target.copy(camAim);
          out.fov = smoothFov;
          out.near = 0.25;
        },
      };
    },
  };

  // ---------------------------------------------------------------- rear-top chase camera (straight behind & above roof)
  // Elevated third-person driving view directly behind and above the Jeep with full 360° WoW-style left-drag orbit & zoom.
  const rearTop = {
    id: 'rearTop', label: 'Rear top view', minTime: 1e9, maxTime: 1e9,
    fits: () => true,
    place: (c) => c.sFront,
    create() {
      const flatFwd = new THREE.Vector3(0, 0, 1);
      const camFwd = new THREE.Vector3(0, 0, 1);
      const camRight = new THREE.Vector3(1, 0, 0);
      const camPos = new THREE.Vector3();
      const camAim = new THREE.Vector3();
      const up = new THREE.Vector3(0, 1, 0);
      let primed = false;
      let tunnelBlend = 0;
      let smoothFov = 48;
      let smoothY = 0;
      let smoothDown = 0;
      const BASE_EL = 0.405; // ~23.2° elevated behind roof
      return {
        look: { yaw: Math.PI, pitch: 0.72 },
        orbit: { minPitch: -0.34, maxPitch: 0.75 },
        update(ctx, dt, _t, out, orbit = { yaw: 0, pitch: 0, zoom: 1, dragging: false }) {
          const v = consist.vehicles[0];
          flatFwd.set(v.forward.x, 0, v.forward.z);
          if (flatFwd.lengthSq() > 1e-6) flatFwd.normalize();
          else flatFwd.set(0, 0, 1);

          const nearBore = v.inTunnel || (Math.abs(v.laneOffset) < 4.6 && (terrain.lineStateAt(v.position.z + 12).tunnel || terrain.lineStateAt(v.position.z - 12).tunnel));
          const inBore = nearBore ? 1 : 0;
          const k = primed && dt > 0 ? 1 - Math.exp(-dt * 7) : 1;
          tunnelBlend += (inBore - tunnelBlend) * k;

          // Detect downhill slope (vehicle pitch + forward terrain crest lookahead)
          const aheadDist = 10.5;
          const aheadGroundY = tunnelBlend < 0.5
            ? consist.groundHeightAt(v.position.x + flatFwd.x * aheadDist, v.position.z + flatFwd.z * aheadDist, false, v.position.y)
            : v.position.y;
          const lookDown = (v.position.y - aheadGroundY) / aheadDist;
          const vehDown = Math.max(0, -v.forward.y);
          const rawDown = tunnelBlend < 0.5 ? clamp(Math.max(vehDown, lookDown * 0.88), 0, 0.75) : 0;

          if (!primed || dt === 0) {
            camFwd.copy(flatFwd);
            smoothY = v.position.y;
            smoothDown = rawDown;
          } else {
            camFwd.lerp(flatFwd, 1 - Math.exp(-dt * 5.4)).normalize();
            smoothY += (v.position.y - smoothY) * (1 - Math.exp(-dt * 14));
            smoothDown += (rawDown - smoothDown) * (1 - Math.exp(-dt * 4.6));
          }
          camRight.crossVectors(up, camFwd).normalize();

          const az = orbit?.yaw ?? 0;
          const downhillEl = smoothDown * 0.44 * (1 - tunnelBlend);
          const el = clamp(lerp(BASE_EL, 0.25, tunnelBlend) + downhillEl + (orbit?.pitch ?? 0), 0.05, 1.20);
          const monsterBoost = (v.isMonster ? 1.14 : 1.0) * (v.isSixBySix ? 1.10 : 1.0);
          const dist = lerp(13.3 * monsterBoost * (1 + smoothDown * 0.12), 7.8, tunnelBlend) * (orbit?.zoom ?? 1);
          const horiz = dist * Math.cos(el);

          // Anchor directly to v.position XZ (eliminates trailing camera lag that pulled the tail down at speed!)
          const pivotY = smoothY + 1.15 + (v.liftY || 0) * 0.72;
          const desiredPos = p.set(v.position.x, pivotY + dist * Math.sin(el), v.position.z)
            .addScaledVector(camFwd, -horiz * Math.cos(az))
            .addScaledVector(camRight, horiz * Math.sin(az));

          if (tunnelBlend < 0.5) {
            const groundClear = 1.25 + smoothDown * 1.45;
            const ground = consist.groundHeightAt(desiredPos.x, desiredPos.z, false, v.position.y) + groundClear;
            if (desiredPos.y < ground) desiredPos.y = ground;
          } else {
            const cx = track.X(desiredPos.z);
            const relX = clamp(desiredPos.x - cx, -4.15, 4.15);
            desiredPos.x = cx + relX;
            const archTop = track.Y(desiredPos.z) + 3.0 + Math.sqrt(Math.max(0.25, 4.55 * 4.55 - relX * relX)) - 0.45;
            if (desiredPos.y > archTop) desiredPos.y = archTop;
            const floorMin = track.Y(desiredPos.z) + 0.95;
            if (desiredPos.y < floorMin) desiredPos.y = floorMin;
          }

          const aheadWeight = Math.max(0, Math.cos(az));
          const aimAhead = lerp(7.8, 7.2, tunnelBlend) * aheadWeight;
          const aimDrop = tunnelBlend < 0.5 ? Math.min(aimAhead * smoothDown * 0.68, 4.5) : 0;
          const desiredAim = out.target.set(v.position.x, pivotY - aimDrop, v.position.z)
            .addScaledVector(camFwd, aimAhead);

          camPos.copy(desiredPos);
          camAim.copy(desiredAim);
          primed = true;

          // Smooth speed-responsive FOV so 40..130 km/h feels crisp and true-to-speed
          const speedRatio = clamp(Math.abs(ctx.speed ?? 0) / 51, 0, 1);
          const targetFov = lerp(47, 60, Math.pow(speedRatio, 0.85));
          smoothFov = dt > 0 ? smoothFov + (targetFov - smoothFov) * (1 - Math.exp(-dt * 5.5)) : targetFov;

          out.position.copy(camPos);
          out.target.copy(camAim);
          out.fov = smoothFov;
          out.near = 0.25;
        },
      };
    },
  };

  // ---------------------------------------------------------------- drone chase
  // Two ways of flying. A composed take (`place` given: the opening) rides behind the Jeep and holds it
  // and the horizon on chosen marks. Every other take chases from the front quarter, 30 to 45 degrees off
  // square and drifting about that angle, so the road runs diagonally across the frame with the Jeep
  // nearest, on a third, and the country sweeping away behind it.
  const CHASE_ANCHOR = 2.3;                  // metres behind the front bumper: mid-Jeep
  const drone = {
    id: 'drone', label: 'Drone chase', minTime: 7, maxTime: 10,
    fits: (c) => !inTunnelBetween(c.sFront - 40, c.sFront + c.speed * 10 + 45),
    place(c) {
      for (let s = c.sFront + 260; s < c.sFront + 6000; s += 70) if (drone.fits({ sFront: s, speed: c.speed })) return s;
      return null;
    },
    create(c, rng, opts = {}) {
      const side = opts.side ?? (rng.chance(0.7) ? -1 : 1);   // -1 is the shadow side: long shadows come toward the lens
      const place = opts.place ?? null;                       // [jeep x, horizon y] at the start and end of the move
      // composed take: where the lens rides, as metres behind the Jeep's front, sideways and up
      const back = opts.back ?? 2.3;
      const lat = [opts.lat0 ?? 7.6, opts.lat1 ?? 6.8];
      const up = [opts.up0 ?? 2.1, opts.up1 ?? 1.9];
      const along = [opts.along0 ?? -6.8, opts.along1 ?? -8.0];
      // chase: angle off square (degrees), distance, height as a share of the distance, the Jeep's mark
      const swing = [opts.yaw0 ?? rng.range(30, 42), 0];
      swing[1] = opts.yaw1 ?? clamp(swing[0] + rng.range(-6, 6), 28, 44);
      const reach = [opts.dist0 ?? rng.range(12.5, 17.5), 0];
      reach[1] = opts.dist1 ?? reach[0] * rng.range(0.9, 1.08);
      const rise = opts.rise ?? rng.range(0.18, 0.26);
      const markX = opts.markX ?? rng.range(0.60, 0.66);
      const markY = opts.markY ?? rng.range(0.59, 0.65);
      const fov = opts.fov ?? rng.range(32, 37);
      const seed = rng.range(0, 100);
      const clear = opts.clear ?? 3.2;       // lowest the lens may ride over the ground
      const crop = opts.crop ?? 0;           // composed take: crop this tall must never hide the tires
      const sight = opts.sight ?? 2.0;       // how well the ground must clear the line of sight
      const aim = new THREE.Vector3();
      let lift = null;
      const z0 = track.zOfS(c.sFront);
      const clearPoles = opts.clearPoles ?? (place ? null : [z0 - 320, z0 + c.speed * 12 + 160]);
      return {
        look: { yaw: Math.PI, pitch: 0.9 },
        clearPoles,
        update(ctx, dt, t, out) {
          const u = 0.5 - 0.5 * Math.cos(Math.PI * clamp(t / 11, 0, 1));
          const drift = Math.max(0, t - 11);
          const retire = place ? smoothstep(0, 14, drift) : 0;
          if (place) {
            const a = lerp(along[0], along[1], u) + 5 * Math.sin(drift * 0.07) - 5 * retire;
            const l = lerp(lat[0], lat[1], u) + 1.5 * Math.sin(drift * 0.053) + 3.5 * retire;
            const h = lerp(up[0], up[1], u) + 0.6 * Math.sin(drift * 0.041) + 2.8 * retire;
            consist.pointAlong(ctx.sFront, back - a, LANE_OFFSET + side * l, h, out.position);
            consist.pointAlong(ctx.sFront, 2.3, LANE_OFFSET, 1.05, out.target);
          } else {
            // Flown in the Jeep's own frame, so the angle holds however the road bends.
            const wave = 3.5 * Math.sin(t * 0.19 + seed) * smoothstep(0, 3, t);
            const off = (clamp(lerp(swing[0], swing[1], u) + wave, 28, 45) * Math.PI) / 180;
            const dist = lerp(reach[0], reach[1], u) + 2.2 * Math.sin(drift * 0.057);
            track.frameAt(ctx.sFront - CHASE_ANCHOR, f);
            const flat = Math.hypot(f.tx, f.tz) || 1;
            const ahead = dist * Math.sin(off), abeam = side * dist * Math.cos(off);
            const jx = f.x + f.sx * LANE_OFFSET, jz = f.z + f.sz * LANE_OFFSET;
            out.target.set(jx, f.y + 1.15, jz);
            out.position.set(
              jx + (f.tx / flat) * ahead + f.sx * abeam,
              f.y + 1.15 + dist * rise + 0.7 * Math.sin(drift * 0.043),
              jz + (f.tz / flat) * ahead + f.sz * abeam,
            );
          }
          const sway = place ? 0.35 : 0.85;
          out.position.x += 0.18 * sway * noise.noise1(t * 0.31, seed);
          out.position.y += 0.14 * sway * noise.noise1(t * 0.27, seed + 1);

          // Stay above ground and canopy, and rise until the Jeep is actually visible.
          const floor = terrain.height(out.position.x, out.position.z, false) + clear + canopyAt(out.position.z);
          let need = Math.max(0, floor - out.position.y);
          if (crop > 0 && retire < 1) {
            consist.pointAlong(ctx.sFront, 2.3, LANE_OFFSET, 0.35, p);
            let over = 0;
            for (let i = 3; i <= 14; i++) {
              const s = i / 18;
              const top = terrain.height(lerp(out.position.x, p.x, s), lerp(out.position.z, p.z, s), false) + crop;
              over = Math.max(over, (top - p.y * s) / (1 - s) - out.position.y);
            }
            need = Math.max(need, Math.min(over, 2.0) * (1 - retire));
          }
          p.copy(out.position); p.y += need;
          for (let i = 0; i < 7 && !lineClear(p, out.target, sight, 18); i++) { p.y += 4; need += 4; }
          lift = lift === null ? need : lift + (need - lift) * (1 - Math.exp(-dt * (need > lift ? 2.4 : 0.7)));
          out.position.y += lift;

          // Turn the lens so the Jeep lands on its mark.
          const tanV = Math.tan((fov * Math.PI) / 360), tanH = tanV * (16 / 9);
          const ex = place ? lerp(place[0], place[2], u) : side < 0 ? markX : 1 - markX;
          aim.subVectors(out.target, out.position);
          const yaw = Math.atan2(aim.x, aim.z) + Math.atan((ex * 2 - 1) * tanH);   // +yaw turns the lens left
          const level = Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
          let pitch;
          if (place) {
            const hz = lerp(place[1], place[3], u);
            pitch = lerp(Math.atan((hz * 2 - 1) * tanV), level + Math.atan((2 * 0.62 - 1) * tanV), retire);
          } else {
            pitch = level + Math.atan((2 * markY - 1) * tanV);
          }
          out.target.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
            .multiplyScalar(40).add(out.position);
          out.fov = fov;
          out.near = 0.4;
        },
      };
    },
  };

  // ---------------------------------------------------------------- beside the rails
  function tracksideSpot(s) {
    const z = track.zOfS(s);
    for (let dz = -26; dz <= 26; dz += 13) {
      const st = terrain.lineStateAt(z + dz);
      if (st.tunnel || st.bridge) return null;
    }
    // A post right under the lens would loom over the whole frame.
    if (Math.abs(s - Math.round(s / MILE_QUARTER) * MILE_QUARTER) < 7) return null;
    track.frameAt(s, f);
    const options = [];
    for (const side of [-1, 1]) {
      const x = f.x + f.sx * side * 4.3, zz = f.z + f.sz * side * 4.3;
      const ground = terrain.height(x, zz);
      const level = terrain.waterLevelAt(x, zz);
      if (ground > f.y + 0.15 || ground < f.y - 2.6 || (level !== null && ground < level + 0.2)) continue;
      // Not inside a station platform, and not standing on the level crossing.
      const station = terrain.townInfluence(x, zz)?.plan.station;
      if (station) {
        if (Math.sign(x - track.X(zz)) === station.side && Math.abs(zz - station.zc) < station.platformLen / 2 + 8) continue;
        if (Math.abs(zz - station.crossingZ) < 6) continue;
      }
      // The approach has to be visible too.
      const from = new THREE.Vector3(x, Math.max(ground + 0.7, f.y - 0.1), zz);
      const to = consist.pointAlong(s - 45, 0, 0, 2.4);
      if (!lineClear(from, to, 0.5, 20)) continue;
      options.push({ side, ground, town: terrain.townInfluence(x, zz) ? 1 : 0 });
    }
    return options.length ? options : null;
  }

  // The camera sets up a little way beyond a telegraph pole, so that one stands near in the frame, clear
  // of the engine, with its insulators and the wires swinging away from it. Poles stand every POLE_SPACING
  // metres (structures/lineside.js uses the same spacing and jitter).
  const POLE_AHEAD = 17;
  function besidePole(s) {
    const z = track.zOfS(s);
    const nearest = Math.round((z - POLE_AHEAD) / POLE_SPACING);
    for (const k of [nearest, nearest + 1, nearest - 1]) {
      const spot = track.sOfZ(k * POLE_SPACING + (hashFloat(k, 301) - 0.5) * 4 + POLE_AHEAD);
      // never so much closer than asked that the engine is upon the camera as soon as the shot opens
      if (spot - s > -30 && spot - s < POLE_SPACING && tracksideSpot(spot)) return spot;
    }
    return s;
  }

  const trackside = {
    id: 'trackside', label: 'Beside the rails', minTime: 7.2, maxTime: 9,
    lead: (speed) => Math.max(9, speed) * 3.0 + 8,
    /** Where the camera will stand for a train whose front is at sFront now. */
    spotFor: (sFront, speed) => besidePole(sFront + trackside.lead(speed)),
    fits: (c) => c.speed > 3 && !!tracksideSpot(c.sFront + trackside.lead(c.speed)),
    place(c) {
      for (let s = c.sFront + 300; s < c.sFront + 6000; s += 45) if (trackside.fits({ sFront: s, speed: c.speed })) return s;
      return null;
    },
    create(c, rng) {
      let spot = trackside.spotFor(c.sFront, c.speed);
      let choice, height, lateral;
      const seed = rng.range(0, 100);
      const target = new THREE.Vector3();
      const aim = new THREE.Vector3();
      let primed = false;
      function arm(s) {
        spot = s;
        const options = tracksideSpot(s) || [{ side: -1, ground: track.Y(track.zOfS(s)) - 0.8 }];
        choice = options.find((o) => o.side === -1 && rng.chance(0.72)) || rng.pick(options);
        track.frameAt(s, f);
        height = Math.max(choice.ground - f.y + 0.55, -0.22) + rng.range(0, 0.55);
        lateral = rng.range(3.7, 4.5);
        primed = false;
      }
      arm(spot);
      return {
        look: { yaw: Math.PI, pitch: 0.7 },
        /** Manual mode: once the train is well past, set up again further down the line. */
        rearm(ctx) {
          if (ctx.sFront - consist.length > spot + 55) {
            const s = trackside.spotFor(ctx.sFront, ctx.speed);
            if (tracksideSpot(s)) { arm(s); return true; }
          }
          return false;
        },
        update(ctx, dt, t, out) {
          consist.pointAlong(spot, 0, choice.side * lateral, height, out.position);
          const gap = spot - ctx.sFront;                  // metres until the Jeep draws level
          const w = smoothstep(14, -8, gap);
          consist.pointAlong(ctx.sFront, 1.5, LANE_OFFSET, 1.15, aim);
          consist.pointAlong(ctx.sFront, 2.8, LANE_OFFSET, 1.05, p);
          aim.lerp(p, w);
          if (!primed) { target.copy(aim); primed = true; }
          target.lerp(aim, 1 - Math.exp(-dt * 11));
          out.target.copy(target);

          // Subtle roadside breeze & ground tremor as the Jeep speeds past.
          const abreast = smoothstep(18, 2, gap) * smoothstep(consist.length + 14, consist.length - 4, -gap);
          const amp = abreast * Math.min(1, ctx.speed / 18) * (0.4 + 0.6 * smoothstep(10, 0, Math.abs(gap)));
          out.position.x += 0.006 * amp * noise.noise1(t * 23, seed);
          out.position.y += 0.008 * amp * noise.noise1(t * 27, seed + 1);
          out.target.x += 0.02 * amp * noise.noise1(t * 19, seed + 2);
          out.target.y += 0.022 * amp * noise.noise1(t * 21, seed + 3);
          out.roll = 0.003 * amp * noise.noise1(t * 17, seed + 4);
          out.fov = lerp(34, 48, w);
          out.near = 0.15;
        },
      };
    },
  };

  // ---------------------------------------------------------------- the viaduct, seen small in a big valley
  function viaductNear(s) {
    const z = track.zOfS(s);
    for (const seg of layout.inRange(z - 700, z + 700)) {
      if (seg.type !== 'viaduct') continue;
      const [a, b] = terrain.bridgeSpan(seg);
      const s0 = track.sOfZ(a), s1 = track.sOfZ(b);
      if (s > s0 + 45 && s < s1 + 35) return { seg, s0, s1, a, b };
    }
    return null;
  }

  const bridge = {
    id: 'bridge', label: 'Viaduct', minTime: 7.5, maxTime: 10,
    fits: (c) => !!viaductNear(c.sFront),
    entry: (s0) => s0 + 120,
    place(c) {
      const z = track.zOfS(c.sFront);
      const seg = nextSegment('viaduct', z, (q) => track.sOfZ(terrain.bridgeSpan(q)[0]) + 120 > c.sFront + 60);
      return seg ? bridge.entry(track.sOfZ(terrain.bridgeSpan(seg)[0])) : null;
    },
    /** Arc position at which a natural cut to this shot should happen, if one is coming up. */
    naturalStart(c) {
      const z = track.zOfS(c.sFront);
      for (const seg of layout.inRange(z, z + 900)) {
        if (seg.type !== 'viaduct') continue;
        const s = bridge.entry(track.sOfZ(terrain.bridgeSpan(seg)[0]));
        if (s > c.sFront) return s;
      }
      return null;
    },
    create(c, rng) {
      const hit = viaductNear(c.sFront) || viaductNear(bridge.entry(track.sOfZ(terrain.bridgeSpan(layout.nextOfType('viaduct', track.zOfS(c.sFront)))[0])));
      const v = terrain.features(hit.seg);
      const [a, b] = [hit.a, hit.b];
      const mid = (a + b) / 2;
      const deck = [0.12, 0.32, 0.5, 0.68, 0.88].map((t) => {
        const z = lerp(a, b, t);
        return new THREE.Vector3(track.X(z), track.Y(z) - 3, z);
      });
      // Scout the valley for a viewpoint that sees the whole span, and from which the train on the deck
      // stands clear against the sky and the haze rather than against a dark wooded hillside.
      const rise = new THREE.Vector3();
      const openBehind = (from, d) => {
        rise.subVectors(d, from);
        rise.y += 6;                       // the coaches, a little above the parapet
        const run = Math.hypot(rise.x, rise.z);
        for (let t = 120; t < 2000; t += 130) {
          const k = 1 + t / run;
          if (terrain.natural(from.x + rise.x * k, from.z + rise.z * k, false) > from.y + rise.y * k - 4) return false;
        }
        return true;
      };
      let best = null;
      for (const side of [-1, 1]) {
        for (const dz of [-190, -125, -70, 70, 125, 190]) {
          for (const lat of [255, 320, 395]) {
            const x = track.X(mid) + side * lat, z = mid + dz;
            const ground = terrain.height(x, z, false);
            const y = Math.max(v.floorY + 24 + 18 * rng.next(), ground + 9);
            const pos = new THREE.Vector3(x, y, z);
            let seen = 0, open = 0;
            for (const d of deck) {
              if (!lineClear(pos, d, 4, 30)) continue;
              seen++;
              if (openBehind(pos, d)) open++;
            }
            const score = seen * 3 + open * 1.1 - Math.max(0, y - v.deckY - 8) * 0.08 + (side === -1 ? 1.4 : 0.4) + rng.next() * 1.6 - Math.abs(lat - 320) * 0.004;
            if (!best || score > best.score) best = { score, pos, side };
          }
        }
      }
      const target = new THREE.Vector3(track.X(mid), v.floorY + v.depth * 0.68, mid);
      const dist = best.pos.distanceTo(target);
      const hfov = 2 * Math.atan(((b - a) * 0.68) / dist);
      const fov = clamp((2 * Math.atan(Math.tan(hfov / 2) / (16 / 9)) * 180) / Math.PI, 25, 44);
      const toTarget = target.clone().sub(best.pos).normalize();
      const right = new THREE.Vector3().crossVectors(toTarget, new THREE.Vector3(0, 1, 0)).normalize();
      const drift = rng.sign();
      return {
        look: { yaw: Math.PI, pitch: 0.7 },
        span: hit,
        update(ctx, dt, t, out) {
          const u = smootherstep(0, 1, t / 13);
          out.position.copy(best.pos).addScaledVector(toTarget, 26 * u).addScaledVector(right, drift * 16 * u);
          out.position.y += 2.5 * u;
          out.target.copy(target);
          out.fov = fov - 2.5 * u;
          out.near = 1.5;
        },
      };
    },
  };

  // ---------------------------------------------------------------- passenger seat inside the Jeep
  const interior = {
    id: 'interior', label: 'Passenger seat', minTime: 6.5, maxTime: 9.5,
    fits: (c) => !inTunnelBetween(c.sFront - 20, c.sFront + c.speed * 8),
    place(c) {
      for (let s = c.sFront + 260; s < c.sFront + 6000; s += 70) if (interior.fits({ sFront: s, speed: c.speed })) return s;
      return null;
    },
    create(c, rng, opts = {}) {
      const variant = opts.variant ?? (rng.chance(0.55) ? 0 : 1);
      const eye = new THREE.Vector3(), aim = new THREE.Vector3();
      const q = new THREE.Quaternion();
      return {
        look: { yaw: 2.3, pitch: 0.75 },
        interior: true,
        update(ctx, dt, t, out) {
          const u = smootherstep(0, 1, t / 11);
          const breathe = Math.sin(t * 0.55) * 0.009;
          if (variant === 0) {
            // Front passenger seat looking diagonally across the steering wheel, grab handle, hood and sunlit countryside.
            eye.set(-0.38 + 0.03 * u, 1.42 + breathe, -0.04 - 0.03 * u);
            aim.set(0.32 - 0.05 * u, 1.24 + breathe * 0.5, 2.6);
          } else {
            // Rear centre seat between the two front headrests: both leather seats frame the dashboard & golden road ahead.
            eye.set(0.02 - 0.04 * u, 1.46 + breathe, -0.68 + 0.05 * u);
            aim.set(0.18 - 0.05 * u, 1.25 + breathe * 0.5, 2.8);
          }
          consist.localToWorld(CAMERA_COACH, eye.x, eye.y, eye.z, out.position);
          consist.localToWorld(CAMERA_COACH, aim.x, aim.y, aim.z, out.target);
          q.copy(consist.vehicles[CAMERA_COACH].quaternion);
          out.up.set(0, 1, 0).applyQuaternion(q);
          out.fov = variant === 0 ? 58 : 54;
          out.near = 0.04;
        },
      };
    },
  };

  // ---------------------------------------------------------------- out of the dark into the sun
  function tunnelExitNear(s) {
    const z = track.zOfS(s);
    for (const seg of layout.inRange(z - 500, z + 500)) {
      if (seg.type !== 'tunnel') continue;
      const [a, b] = terrain.tunnelSpan(seg);
      const s0 = track.sOfZ(a), s1 = track.sOfZ(b);
      if (s > s0 + 20 && s < s1) return { seg, s0, s1 };
    }
    return null;
  }
  // The shot opens with the engine still this far back in the dark: about two seconds to the mouth.
  const exitLead = (speed) => clamp(speed, 10, 30) * 2.0;

  // The exit shot, keyed to `past`, the metres the engine's front has gone beyond the way out (negative while
  // it is still inside). Keying on distance, not time, makes it hold at any speed. The camera stands low in the
  // cutting on the sun side, so the low sun comes from over its shoulder, and looks back at the portal: first
  // the black mouth and the headlamp coming; then the engine breaks out of it into the sun, its smokebox and
  // flank turning to gold against the dark, while the camera backs away just ahead of it and swings wide.
  //   [past, camera metres beyond the portal, camera lateral (+ = sun side), camera height above rail,
  //    aim metres beyond the portal, aim lateral, aim height, lens]
  const EXIT = [
    [-100, 28.0, 2.2, 1.45, 0, LANE_OFFSET, 1.35, 25],
    [-40, 26.5, 2.25, 1.40, 0, LANE_OFFSET, 1.30, 25],
    [-12, 24.5, 2.40, 1.35, 0, LANE_OFFSET, 1.25, 25],
    [4, 22.0, 2.75, 1.30, 2.5, LANE_OFFSET, 1.20, 26],
    [18, 28.0, 3.2, 1.40, 14, LANE_OFFSET, 1.15, 28],
    [30, 39.0, 3.8, 1.55, 26, LANE_OFFSET, 1.12, 30],
    [46, 54.5, 4.5, 1.75, 42, LANE_OFFSET, 1.10, 32],
    [66, 74.0, 5.4, 1.95, 62, LANE_OFFSET, 1.10, 34],
    [96, 104.0, 6.6, 2.15, 92, LANE_OFFSET, 1.10, 36],
    [140, 148.0, 7.6, 2.35, 136, LANE_OFFSET, 1.10, 37],
    [190, 198.0, 7.6, 2.35, 186, LANE_OFFSET, 1.10, 37],
  ];
  // The eye as the engine comes out: [past, exposure, glare]. Adapted to the dark of the mouth, then dazzled
  // as the sunlit engine and its steam burst out into view, then settling as the eye closes down.
  const EYE = [
    [-100, 1.2, 0.0], [-14, 1.24, 0.05], [6, 1.65, 0.35], [22, 2.85, 1.0], [36, 2.5, 0.92],
    [56, 1.76, 0.55], [84, 1.36, 0.35], [150, 1.1, 0.2],
  ];
  /** Catmull-Rom through uneven keys, so the camera never jerks as it passes one. Writes columns 1.. to out. */
  function keyed(keys, x, out) {
    const last = keys.length - 1;
    const t = clamp(x, keys[0][0], keys[last][0]);
    let i = 0;
    while (i < last - 1 && t > keys[i + 1][0]) i++;
    const p1 = keys[i], p2 = keys[i + 1], p0 = keys[Math.max(0, i - 1)], p3 = keys[Math.min(last, i + 2)];
    const span = p2[0] - p1[0], u = (t - p1[0]) / span, u2 = u * u, u3 = u2 * u;
    for (let c = 1; c < p1.length; c++) {
      const m1 = i > 0 ? ((p2[c] - p0[c]) / (p2[0] - p0[0])) * span : 0;
      const m2 = i < last - 1 ? ((p3[c] - p1[c]) / (p3[0] - p1[0])) * span : p2[c] - p1[c];
      out[c - 1] = (2 * u3 - 3 * u2 + 1) * p1[c] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[c] + (u3 - u2) * m2;
    }
    return out;
  }
  const pose = new Array(7).fill(0);
  const eyeOut = [1, 0];

  /** The bores around arc position s, [in, out], in order. Refreshed only after real travel: nothing per frame. */
  function createBores() {
    const spans = [];
    let centre = -1e9;
    return (s) => {
      if (Math.abs(s - centre) > 300) {
        centre = s;
        spans.length = 0;
        const z = track.zOfS(s);
        for (const seg of layout.inRange(z - 900, z + 900)) {
          if (seg.type !== 'tunnel') continue;
          const [a, b] = terrain.tunnelSpan(seg);
          spans.push([track.sOfZ(a), track.sOfZ(b)]);
        }
        spans.sort((p, q) => p[0] - q[0]);
      }
      return spans;
    };
  }

  const tunnel = {
    id: 'tunnel', label: 'Out of the tunnel', minTime: 8.2, maxTime: 9.6,
    fits(c) {
      const hit = tunnelExitNear(c.sFront);
      if (!hit || c.speed < 3) return false;
      const gap = hit.s1 - c.sFront;
      return gap > exitLead(c.speed) * 0.7 && gap < exitLead(c.speed) * 1.25;
    },
    place(c) {
      const z = track.zOfS(c.sFront);
      const seg = nextSegment('tunnel', z - 200, (q) => track.sOfZ(terrain.tunnelSpan(q)[1]) - exitLead(c.speed) > c.sFront + 60);
      return seg ? track.sOfZ(terrain.tunnelSpan(seg)[1]) - exitLead(c.speed) : null;
    },
    naturalStart(c) {
      const z = track.zOfS(c.sFront);
      for (const seg of layout.inRange(z - 100, z + 900)) {
        if (seg.type !== 'tunnel') continue;
        const s = track.sOfZ(terrain.tunnelSpan(seg)[1]) - exitLead(c.speed);
        if (s > c.sFront) return s;
      }
      return null;
    },
    create(c, rng) {
      const speed = Math.max(8, c.speed);
      const hit = tunnelExitNear(c.sFront) || tunnelExitNear(tunnel.place(c) ?? c.sFront);
      let exitS = hit ? hit.s1 : c.sFront + exitLead(speed);
      const bores = createBores();
      const seed = rng.range(0, 100);
      // The telegraph poles stand on the camera's side here: none from the mouth to well past the take, and past
      // where a take left running (manual mode) crosses back over their line. (A new array for each way out:
      // the lineside notices a change by identity.)
      let clearPoles = null, cleared = null;
      const clearAt = (s) => {
        cleared = s;
        clearPoles = [track.zOfS(s) - 8, track.zOfS(s + 440)];
      };
      clearAt(exitS);
      return {
        look: { yaw: Math.PI, pitch: 0.6 },
        get clearPoles() { return clearPoles; },
        get exitS() { return exitS; },
        /** The eye for this move (main.js): an exposure multiplier, and 0..1 of extra glare off bright things. */
        exposure: 1,
        glare: 0,
        update(ctx, dt, t, out) {
          // Manual mode only: once this way out is long past and the engine nears the next tunnel, the take
          // starts again outside that tunnel's way out (a plain cut; no camera could follow it through the hill).
          for (const [a, b] of bores(ctx.sFront)) {
            if (b > exitS + 1 && ctx.sFront > a - 30 && ctx.sFront < b - 30) { exitS = b; break; }
          }
          if (exitS !== cleared) clearAt(exitS);
          const past = ctx.sFront - exitS;
          keyed(EXIT, past, pose);
          let ahead = pose[0], side = pose[1], high = pose[2], aimAhead = pose[3];
          const aimSide = pose[4], aimHigh = pose[5], lens = pose[6];
          // Waiting long for the engine (manual mode), it creeps in toward the mouth rather than standing dead.
          ahead += clamp(EXIT[0][0] - past, 0, 260) * 0.03;
          // Past the last key (manual mode) the camera runs on beside the engine, then draws in to ride just
          // inside the lineside, high enough to clear parapets, platforms and fences.
          const run = Math.max(0, past - EXIT[EXIT.length - 1][0]);
          if (run > 0) {
            const settle = smootherstep(30, 260, run);
            ahead += run;
            aimAhead += run;
            side = lerp(side, -5.2, settle);
            high = lerp(high, 4.6, settle);
          }
          consist.pointAlong(exitS + ahead, 0, side, high, out.position);
          consist.pointAlong(exitS + aimAhead, 0, aimSide, aimHigh, out.target);

          // a camera held low beside the line: it breathes, and shudders as the engine bears down on it
          const near = smoothstep(34, 9, ahead - past) * smoothstep(-6, 14, past) * Math.min(1, ctx.speed / 18);
          out.position.x += 0.01 * (0.35 + near) * noise.noise1(t * 6.1, seed) + 0.009 * near * noise.noise1(t * 17, seed + 4);
          out.position.y += 0.012 * (0.35 + near) * noise.noise1(t * 7.7, seed + 1) + 0.01 * near * noise.noise1(t * 19, seed + 5);
          out.target.y += 0.025 * (0.3 + near) * noise.noise1(t * 5.3, seed + 2) + 0.026 * near * noise.noise1(t * 15, seed + 6);
          out.roll = 0.0022 * (0.3 + near) * noise.noise1(t * 4.1, seed + 3);

          // never under the turf
          if (!terrain.lineStateAt(out.position.z).tunnel) {
            const floor = terrain.height(out.position.x, out.position.z, false) + 0.7;
            const over = out.position.y - floor;           // a soft floor: eased into, never struck
            if (over < 1.5) out.position.y = floor + Math.log1p(Math.exp(over * 6)) / 6;
          }
          keyed(EYE, past, eyeOut);
          this.exposure = eyeOut[0];
          this.glare = Math.max(0, eyeOut[1]);
          out.fov = lens;
          out.near = 0.3;
        },
      };
    },
  };

  // ---------------------------------------------------------------- the driver's view (C)
  // Seated in the Jeep Wrangler's driver's seat (+X = +0.40 is left-hand drive), looking over the
  // steering wheel, glowing gauges, Rubicon hood and windshield down the golden country road ahead.
  const CAB_EYE = [0.40, 1.43, -0.08];
  const CAB_AIM = [0.34, 1.24, 8.0];
  const cab = {
    id: 'cab', label: "Driver's seat", minTime: 8, maxTime: 10,
    fits: () => true,
    place: (c) => c.sFront,
    create(c, rng) {
      const seed = rng.range(0, 100);
      return {
        look: { yaw: 2.4, pitch: 0.7 },
        interior: true,
        update(ctx, dt, t, out) {
          const pace = Math.min(1, Math.abs(ctx.speed) / 18);
          // Smooth off-road coil suspension undulation and subtle road texture vibration
          const x = pace * (0.008 * noise.noise1(t * 0.9, seed) + 0.0018 * noise.noise1(t * 6.5, seed + 1));
          const y = pace * (0.006 * noise.noise1(t * 1.4, seed + 2) + 0.002 * noise.noise1(t * 11.2, seed + 3))
            + 0.0012 * Math.sin(t * 1.8);
          const liftY = consist.vehicles[0].liftY || 0;
          consist.localToWorld(0, CAB_EYE[0] + x, CAB_EYE[1] + liftY + y, CAB_EYE[2], out.position);
          consist.localToWorld(0, CAB_AIM[0] + x * 0.35, CAB_AIM[1] + liftY + y * 0.35, CAB_AIM[2], out.target);
          out.up.set(0, 1, 0).applyQuaternion(consist.vehicles[0].quaternion);
          out.roll = pace * (0.003 * noise.noise1(t * 0.75, seed + 4));
          out.fov = lerp(60, 68, clamp(Math.abs(ctx.speed ?? 0) / 51, 0, 1));
          out.near = 0.04;
        },
      };
    },
  };

  // ---------------------------------------------------------------- free inspection (tools only, no key)
  const inspect = {
    id: 'inspect', label: 'Inspect', minTime: 1e9, maxTime: 1e9,
    fits: () => true,
    place: (c) => c.sFront,
    create(c, rng, opts = {}) {
      const eye = opts.eye ?? [20, -14, 6];
      const look = opts.target ?? [8, 0, 2.5];
      const q = new THREE.Quaternion();
      return {
        look: { yaw: Math.PI, pitch: 1.4 },
        interior: !!opts.interior,
        update(ctx, dt, t, out) {
          if (opts.space === 'world') {
            out.position.fromArray(eye);
            out.target.fromArray(look);
          } else if (opts.space === 'vehicle') {
            const index = opts.vehicle ?? CAMERA_COACH;
            consist.localToWorld(index, eye[0], eye[1], eye[2], out.position);
            consist.localToWorld(index, look[0], look[1], look[2], out.target);
            q.copy(consist.vehicles[index].quaternion);
            out.up.set(0, 1, 0).applyQuaternion(q);
          } else {
            // 'train' space: [metres behind the front buffer, sideways (+ is the sun side), height above rail]
            consist.pointAlong(ctx.sFront, eye[0], eye[1], eye[2], out.position);
            consist.pointAlong(ctx.sFront, look[0], look[1], look[2], out.target);
          }
          out.fov = opts.fov ?? 40;
          out.near = opts.near ?? 0.1;
        },
      };
    },
  };

  /**
   * How dark a viewer's surroundings are, for the eye: unlike the light reaching the camera it stays at 1
   * right up to the mouth ahead, so the daylight beyond burns out until the camera is itself out in it.
   * Written by insideTunnel().
   */
  const eye = { dark: 0 };

  /** Is a camera at this true position inside a tunnel bore? */
  function insideTunnel(position) {
    eye.dark = 0;
    const state = terrain.lineStateAt(position.z);
    if (!state.tunnel) return 0;
    const dx = Math.abs(position.x - track.X(position.z));
    const dy = position.y - track.Y(position.z);
    if (dx > 6.2 || dy > TUNNEL_CROWN + 0.5) return 0;
    const [a, b] = state.span;
    eye.dark = Math.min(smoothstep(0, 24, position.z - a), smoothstep(-0.6, 1.8, b - position.z));
    return smoothstep(0, 34, Math.min(position.z - a, b - position.z));
  }

  return { list: { chase, rearTop, drone, trackside, bridge, interior, tunnel, cab, inspect }, insideTunnel, eye, lineClear };
}
