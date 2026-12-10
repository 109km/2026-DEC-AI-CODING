// The one water material. Every lake, river and valley river shares it.
//
// Per pixel: three layers of wind ripples (two of them carried along by the current), drifting wind patches
// that break the mirror into streaks, a reflection (the planar mirror for the one water body that matters,
// the analytic sky for the rest), Fresnel, a depth-tinted body that lets the bed show through the shallows,
// and the sun's glitter path. Output is premultiplied: reflection + body + glitter, over the lit lake bed.
//
// The reflection already contains the haze along its whole mirrored path, so material.fog is off and only
// the light coming out of the water itself is fogged by hand.
import * as THREE from 'three/webgpu';
import {
  Fn, If, vec2, vec3, vec4, float, uniform, attribute, texture, positionWorld, cameraPosition, screenUV,
  cameraProjectionMatrix, dot, normalize, length, mix, smoothstep, max, min, pow, exp, abs, sqrt, reflect,
  floor, fract, log2, hash, uint, select, screenSize, sin, clamp,
} from 'three/tsl';
import { SUN_DIR_XZ } from '../world/config.js';

/**
 * Ripple layers. uv = (a·x + b·z, a·z − b·x) / size with integer a, b and power-of-two size: a rotated tile
 * that still repeats exactly every 1024 m along z. RMS slopes are given for glassy and for wind-ruffled water.
 */
export const LAYERS = [
  { a: 1, b: 2, size: 8, calm: 0.0040, windy: 0.066, stream: 0.010, wind: [0.06, 0.17] },    // 3.6 m tile
  { a: 3, b: 2, size: 32, calm: 0.0054, windy: 0.036, stream: 0.008, wind: [0.17, 0.25] },   // 8.9 m tile
  { a: -1, b: 3, size: 64, calm: 0.0038, windy: 0.011, stream: 0.002, wind: [-0.06, 0.44] }, // 20 m tile
];
export const FLOW_SPEED = 0.55;     // m/s along rivers
export const FLOW_PERIOD = 7;       // seconds per half of the two-phase flow map

export function createWaterMaterial({ ctx, ripples, reflection, uniforms }) {
  const { atmosphere, textures, horizonVisibility, g } = ctx;
  const u = atmosphere.uniforms;
  const aWater = attribute('aWater', 'vec4');     // depth, flow x, flow z, horizon tangent toward the sun
  const aFade = attribute('aFade', 'float');
  const noise = texture(textures.noise);
  const ripple = texture(ripples);

  const planar = uniform(0).onObjectUpdate(({ object }) => object.userData.planar ?? 0);

  // Tunables kept as uniforms so the look can be balanced live from the console.
  const look = {
    shallow: g(new THREE.Color().setRGB(0.092, 0.066, 0.027)),
    deep: g(new THREE.Color().setRGB(0.0095, 0.022, 0.027)),
    extinction: g(1.75),      // murky farmland water: the bed fades out by about a metre
    bed: g(0.74),             // light the wet bed loses going in and out through the surface
    glitter: g(1.0),
    f0: g(0.068),
  };

  const layerUV = (xz, layer) => vec2(
    xz.x.mul(layer.a).add(xz.y.mul(layer.b)),
    xz.y.mul(layer.a).sub(xz.x.mul(layer.b)),
  ).div(layer.size);

  /**
   * Glints: a world grid of facets, each flashing on its own clock. Mean value 1, so it only redistributes
   * the glitter's energy. The cell size follows the pixel footprint (two octaves, cross-faded), which keeps
   * the sparkle grainy from two metres to half a kilometre without ever turning into noise.
   */
  const facets = (xz, size) => {
    const cell = floor(xz.div(size));
    const id = uint(cell.x.add(32768)).mul(uint(73856093)).bitXor(uint(cell.y.add(32768)).mul(uint(19349663)));
    const own = hash(id);
    const tick = uint(floor(uniforms.twinkle.mul(own.mul(0.7).add(0.65)).add(own.mul(9))));
    return pow(max(hash(id.add(tick.mul(uint(2654435761)))), 1e-4), 7).mul(8);
  };
  const glints = (xz, dist) => {
    const lod = log2(max(dist.mul(0.0021), 0.085));
    const low = floor(lod);
    const size = pow(float(2), low);
    return mix(facets(xz, size), facets(xz.add(17.3), size.mul(2)), fract(lod));
  };

  const shade = Fn(() => {
    const world = positionWorld;
    const xz = world.xz.toVar();
    const toCamera = cameraPosition.sub(world).toVar();
    const dist = max(length(toCamera), 0.001).toVar();
    const V = toCamera.div(dist).toVar();
    const depth = aWater.x.toVar();
    const flow = aWater.yz;
    const stream = smoothstep(0.45, 0.9, length(flow)).toVar();

    // ---------------------------------------------------------- wind patches
    // Long thin streaks lying along the wind (roughly with the line, so lake views see them side-on as the
    // horizontal bands real lakes show), broken up by two finer fields. All periodic in 1024 m of z.
    const streakUV = vec2(xz.x.add(xz.y.mul(3)).div(1024), xz.x.mul(3).sub(xz.y).div(256));
    const s1 = noise.sample(streakUV.sub(uniforms.windA)).r;
    const s2 = noise.sample(vec2(xz.x.add(xz.y.mul(2)).div(1024), xz.x.mul(2).sub(xz.y).div(128)).sub(uniforms.windB)).g;
    const s3 = noise.sample(vec2(xz.x.add(xz.y.mul(2)), xz.y.sub(xz.x.mul(2))).div(256).sub(uniforms.windC)).g;
    const gust = s1.mul(0.5).add(s2.mul(0.34)).add(s3.mul(0.16));
    const wind = smoothstep(0.52, 0.69, gust)
      .mul(smoothstep(0.2, 2.6, depth))                 // the shallow lee of a bank stays glassy
      .mul(float(1).sub(stream.mul(0.6)))
      .toVar();

    // ---------------------------------------------------------- ripples
    const phase = uniforms.flowPhase;
    const wA = float(1).sub(abs(phase.x.mul(2).sub(1)));
    const wB = float(1).sub(wA);
    const norm = sqrt(wA.mul(wA).add(wB.mul(wB)));
    const offA = flow.mul(phase.x.sub(0.5).mul(FLOW_SPEED * FLOW_PERIOD));
    const offB = flow.mul(phase.y.sub(0.5).mul(FLOW_SPEED * FLOW_PERIOD));

    const slope = vec2(0, 0).toVar();       // resolved surface slope (dh/dx, dh/dz)
    const lost = float(0).toVar();          // slope variance (per axis) that is too fine to resolve

    // How many metres of water one pixel covers along the view. At grazing angles this is far longer than
    // the ripples (beyond what the anisotropic filter can follow), and resolved slopes would turn into
    // speckle: each layer hands its slopes over to roughness as the footprint passes its wavelength.
    const footprint = dist.mul(2).div(cameraProjectionMatrix.element(1).y.mul(screenSize.y))
      .div(max(V.y, 0.006)).toVar();

    LAYERS.forEach((layer, index) => {
      const m = Math.hypot(layer.a, layer.b);
      const eu = vec2(layer.a / m, layer.b / m);
      const ev = vec2(-layer.b / m, layer.a / m);
      const drift = uniforms.drift[index];
      const amp = mix(float(layer.calm), float(layer.windy), wind).add(stream.mul(layer.stream)).toVar();
      let local, variance;
      if (index < 2) {
        const a = ripple.sample(layerUV(xz.sub(offA), layer).sub(drift)).toVar();
        const b = ripple.sample(layerUV(xz.sub(offB), layer).sub(drift).add(vec2(0.37, 0.61))).toVar();
        local = a.xy.mul(wA).add(b.xy.mul(wB)).div(norm).toVar();
        variance = max(a.z.add(a.w).sub(dot(a.xy, a.xy)), 0).mul(wA)
          .add(max(b.z.add(b.w).sub(dot(b.xy, b.xy)), 0).mul(wB));
      } else {
        const a = ripple.sample(layerUV(xz, layer).sub(drift)).toVar();
        local = a.xy;
        variance = max(a.z.add(a.w).sub(dot(a.xy, a.xy)), 0);
      }
      const wavelength = layer.size / m / 5;      // where most of the layer's slope energy sits
      const keep = mix(float(1), float(0.28), smoothstep(wavelength * 1.4, wavelength * 9, footprint)).toVar();
      slope.addAssign(eu.mul(local.x).add(ev.mul(local.y)).mul(amp).mul(keep));
      lost.addAssign(variance.add(dot(local, local).mul(float(1).sub(keep.mul(keep)))).mul(amp).mul(amp).mul(0.5));
    });

    // Capillary roughness too fine to ever resolve: barely any on glassy water, plenty under a gust.
    const micro = mix(float(0.0045), float(0.036), wind);
    const sigma2 = lost.add(micro.mul(micro)).toVar();

    // ---------------------------------------------------------- physical vehicle Kelvin V-wake, concentric ripples & lacy foam
    const vehFoam = float(0).toVar();
    const wakeChurn = float(0).toVar();
    const wakeOn = uniforms.vehWake.x;
    If(wakeOn.greaterThan(0.002), () => {
      const rel = xz.sub(uniforms.vehPos.xy).toVar();
      const relDist = length(rel).toVar();
      If(relDist.lessThan(36.0), () => {
        const fwd = uniforms.vehPos.zw;
        const rgt = vec2(fwd.y, fwd.x.negate());
        const along = dot(rel, fwd).toVar();          // + ahead of nose, - behind tail
        const across = dot(rel, rgt).toVar();         // ± lateral from centerline
        const absAcross = abs(across).toVar();
        const signAcross = select(across.greaterThanEqual(0), float(1), float(-1));
        const hw = uniforms.vehWake.z;                // outer wheel/fender half-width (1.02 standard, 1.48 Monster)
        const hullMinZ = uniforms.vehHull.x;          // rear bumper (-2.30 standard, -3.86 6×6)
        const hullMaxZ = uniforms.vehHull.y;          // front bumper (+2.32)
        const hullCenterZ = hullMinZ.add(hullMaxZ).mul(0.5);
        const hullHalfL = hullMaxZ.sub(hullMinZ).mul(0.5);
        const spd = uniforms.vehWake.y;
        const spdNorm = clamp(spd.div(9.5), 0.0, 1.35).toVar();
        const wTime = uniforms.vehWake.w;
        const distFade = smoothstep(35.0, 14.0, relDist).mul(wakeOn).toVar();

        // Signed exterior distance outside the full vehicle+tire footprint: strictly 0 inside the car so ripples/foam NEVER clip through the model!
        const boxDx = absAcross.sub(hw.add(0.08));
        const boxDz = abs(along.sub(hullCenterZ)).sub(hullHalfL.add(0.08));
        const hullOutsideDist = length(vec2(max(boxDx, 0.0), max(boxDz, 0.0))).add(min(max(boxDx, boxDz), 0.0));
        const outMask = smoothstep(0.0, 0.34, hullOutsideDist).toVar();

        // 1. Concentric expanding ripples around the tires/hull (strictly outside the hull envelope!)
        const rHull = length(vec2(across.div(hw.mul(1.24)), along.sub(hullCenterZ).div(hullHalfL.add(0.55)))).toVar();
        const ringEnv = smoothstep(0.85, 1.15, rHull).mul(exp(max(rHull.sub(1.02), 0).mul(-0.92))).mul(outMask);
        const ringWave = sin(rHull.mul(13.5).sub(wTime.mul(6.2)));
        const ringDir = normalize(rel.add(vec2(0.0001, 0)));
        const ringAmp = float(0.055).add(spdNorm.mul(0.085));
        slope.addAssign(ringDir.mul(ringWave.mul(ringEnv).mul(ringAmp).mul(distFade)));

        // 2. True Kelvin V-wake divergent wave trains peeling cleanly off the outer bow/flanks (~19.5° wedge angle!)
        const behind = max(hullMaxZ.sub(0.35).sub(along), 0).toVar();
        const aftBehind = max(hullMinZ.sub(0.05).sub(along), 0).toVar();
        const armX = hw.mul(1.16).add(behind.mul(0.355)).toVar();
        const dArm = absAcross.sub(armX).toVar();
        const armWidth = float(0.54).add(behind.mul(0.115));
        const armEnv = exp(dArm.mul(dArm).div(armWidth.mul(armWidth).mul(-2.0))).mul(outMask).toVar();
        const trailFade = smoothstep(0.0, 1.3, behind).mul(exp(behind.mul(-0.082))).mul(distFade).toVar();
        const aftFade = smoothstep(0.0, 0.85, aftBehind).mul(exp(aftBehind.mul(-0.14))).mul(distFade).toVar();
        const vPhase = dArm.mul(3.4).sub(behind.mul(0.42)).sub(wTime.mul(6.8));
        const vWave = sin(vPhase).toVar();
        const armNormDir = normalize(rgt.mul(signAcross).sub(fwd.mul(0.34)));
        const vSlopeAmp = float(0.13).mul(spdNorm.add(0.12));
        slope.addAssign(armNormDir.mul(vWave.mul(armEnv).mul(trailFade).mul(vSlopeAmp)));

        // Secondary transverse stern waves trailing cleanly behind the tailgate
        const inWedge = smoothstep(armX.add(0.45), armX.sub(0.45), absAcross).mul(aftFade).mul(outMask);
        const sternWave = sin(aftBehind.mul(2.35).sub(wTime.mul(5.8)).add(absAcross.mul(0.55)));
        slope.addAssign(fwd.mul(sternWave.mul(inWedge).mul(0.065).mul(spdNorm)));

        // Turbulent wake micro-roughness breaks reflected trees/sky realistically inside the wash
        const washTurb = inWedge.mul(exp(aftBehind.mul(-0.10))).mul(spdNorm.add(0.15)).toVar();
        sigma2.addAssign(washTurb.mul(0.0024).add(armEnv.mul(trailFade).mul(0.0018).mul(spdNorm)));
        wakeChurn.assign(clamp(washTurb.mul(1.1).add(armEnv.mul(trailFade).mul(0.8)), 0.0, 1.0));

        // 3. Organic lacy seafoam along breaking V-crests & churned tire wash (strictly outside vehicle & tires!)
        const fN1 = noise.sample(xz.mul(0.34).add(vec2(wTime.mul(0.025), wTime.mul(-0.018)))).r;
        const fN2 = noise.sample(xz.mul(1.12).sub(vec2(wTime.mul(0.045), wTime.mul(0.032)))).g;
        const fN3 = noise.sample(xz.mul(2.85).add(vec2(wTime.mul(-0.06), wTime.mul(0.05)))).b;
        const lace = smoothstep(0.36, 0.78, fN1.mul(0.48).add(fN2.mul(0.38)).add(fN3.mul(0.28))).toVar();
        const fineBubbles = smoothstep(0.42, 0.82, fN2.mul(0.55).add(fN3.mul(0.55)));

        const crestFoam = armEnv.mul(trailFade).mul(smoothstep(0.05, 0.85, vWave)).mul(lace).mul(0.42).mul(spdNorm);
        // Twin churned tire foam ribbons trailing cleanly behind the rear bumper
        const trackDist = abs(absAcross.sub(hw.mul(0.84)));
        const tireRibbon = exp(trackDist.mul(trackDist).div(float(0.34).add(aftBehind.mul(0.055)).mul(-2.0)))
          .mul(aftFade).mul(outMask);
        const washFoam = tireRibbon.mul(lace.mul(0.7).add(fineBubbles.mul(0.3))).mul(0.46).mul(spdNorm);
        const bowFroth = smoothstep(1.26, 1.04, rHull).mul(smoothstep(0.92, 1.06, rHull)).mul(fineBubbles).mul(0.26).mul(spdNorm.add(0.15)).mul(distFade).mul(outMask);

        vehFoam.assign(clamp(crestFoam.add(washFoam).add(bowFroth), 0.0, 0.68).mul(outMask));
      });
    });

    const sigma = sqrt(sigma2).toVar();

    const N = normalize(vec3(slope.x.negate(), 1, slope.y.negate())).toVar();
    const NdotV = max(dot(N, V), 0).toVar();
    const ahead = normalize(V.xz.negate().add(vec2(0.00001, 0))).toVar();   // horizontal, camera → water
    const slopeAhead = dot(slope, ahead);
    const slopeRight = dot(slope, vec2(ahead.y.negate(), ahead.x));
    const sinGraze = max(V.y, 0.002).toVar();

    const air = atmosphere.aerialAt(world).toVar();     // rgb haze colour, a = transmittance

    // ---------------------------------------------------------- reflection
    const mirrored = vec3(0).toVar();
    If(planar.greaterThan(0.001), () => {
      // Tilting the surface by t turns the reflected ray by 2t up/down, but only 2t·sin(graze) sideways:
      // that anisotropy is what drags reflections into long vertical smears on real water.
      const p00 = cameraProjectionMatrix.element(0).x.mul(0.5);
      const p11 = cameraProjectionMatrix.element(1).y.mul(0.5);
      // Ruffled water shows mostly the facets that lean toward the eye, which mirror the higher, bluer sky.
      // Cap vertical tap spread inside churned wake so 4 discrete taps never ghost into horizontal stripes behind the bumper.
      const lift = slopeAhead.mul(1.7).add(max(sigma.sub(0.008), 0).mul(0.75));
      const floorAngle = sinGraze.mul(-0.7);           // a reflected ray never dives back into the water
      const spread = min(sigma.mul(1.6), float(0.045));
      const sx = screenUV.x.add(slopeRight.mul(-1.7).mul(sinGraze).mul(p00)).clamp(0.0015, 0.9985);
      const tap = (offset) => {
        const angle = max(lift.add(spread.mul(offset)), floorAngle);
        const uvNode = vec2(float(1).sub(sx), screenUV.y.add(angle.mul(p11)).clamp(0.0015, 0.9985));
        const sampled = reflection.node.sample(uvNode).level(float(0)).rgb.toVar();
        // The shared sky returns NaN in a hairline straight opposite the sun (see the guard below): keep such
        // texels out of the water and out of bloom. (Filtered neighbours only go away with a fix in the sky.)
        return select(sampled.x.add(sampled.y).greaterThanEqual(0), min(sampled, vec3(5.5)), air.rgb);
      };
      mirrored.addAssign(
        tap(-1.35).mul(0.17).add(tap(-0.45).mul(0.33)).add(tap(0.45).mul(0.33)).add(tap(1.35).mul(0.17)).mul(planar),
      );
      // Churned frothy wake breaks up mirror reflections naturally instead of ghosting the rear bumper.
      const wakeSky = u.mid.mul(0.75).add(u.horizonAway.mul(0.25));
      mirrored.assign(mix(mirrored, wakeSky, wakeChurn.mul(0.62)));
    });
    If(planar.lessThan(0.999), () => {
      const bounced = reflect(V.negate(), N).toVar();
      const rd = normalize(vec3(bounced.x, abs(bounced.y).add(max(sigma.sub(0.008), 0).mul(1.2)).add(0.004), bounced.z)).toVar();
      // Keep clear of the exact anti-solar azimuth, where the shared sky function's pow() can return NaN.
      const against = dot(normalize(rd.xz), vec2(SUN_DIR_XZ[0], SUN_DIR_XZ[1]));
      rd.assign(select(against.lessThan(-0.9999), normalize(rd.add(vec3(SUN_DIR_XZ[1] * 0.03, 0, -SUN_DIR_XZ[0] * 0.03))), rd));
      const sky = atmosphere.skyReflect(rd).toVar();
      // Without the mirror, stand in for the far bank: grazing rays end in dark woods and hills.
      const skyline = noise.sample(rd.xz.mul(1.9).add(vec2(0.21, 0.63))).g.mul(0.07);
      const bank = smoothstep(skyline.add(0.006), skyline.sub(0.012), rd.y);
      sky.assign(mix(sky, atmosphere.hazeColor(rd).mul(vec3(0.34, 0.33, 0.30)), bank.mul(0.8)));
      mirrored.addAssign(sky.mul(float(1).sub(planar)));
    });

    // ---------------------------------------------------------- Fresnel
    // Rough water never presents a truly grazing face, so its mirror weakens and the gust reads darker.
    const cosine = max(NdotV, sigma.mul(1.15)).min(1);
    // The floor is lifted above water's physical 2 %: seen from a viaduct or a drone, the water still has to
    // carry enough sky to read as water through the haze, as it does in graded film footage.
    const fresnel = mix(look.f0, float(1), pow(max(float(1).sub(cosine), 1e-4), 5)).toVar();

    // ---------------------------------------------------------- the water body
    const deep = max(depth, 0).toVar();
    const clouding = noise.sample(xz.div(64)).g.sub(0.5);
    const tint = mix(look.shallow, look.deep, float(1).sub(exp(deep.mul(-1.15))))
      .mul(clouding.mul(0.3).add(1));
    const sunSeen = horizonVisibility(aWater.w, atmosphere).toVar();
    const sunLight = u.sunColor.mul(u.sunIntensity).toVar();
    const irradiance = u.mid.mul(0.72).add(u.zenith.mul(0.38)).add(u.horizonAway.mul(0.18))
      .add(sunLight.mul(max(u.sunDir.y, 0).mul(0.6).add(0.025)).mul(sunSeen).mul(u.sunVisible));
    const body = tint.mul(irradiance);
    const cosRefracted = sqrt(max(float(1).sub(float(1).sub(NdotV.mul(NdotV)).div(1.769)), 1e-4));
    const through = exp(deep.div(cosRefracted).mul(look.extinction).negate()).toVar();   // how much of the bed shows

    const bodySeen = mix(air.rgb, body, air.a);

    // ---------------------------------------------------------- sun glitter
    const H = normalize(V.add(u.sunDir)).toVar();
    const hy = max(H.y, 0.05);
    const needed = vec2(H.x.negate(), H.z.negate()).div(hy);   // slope that would mirror the sun into the eye
    const miss = needed.sub(slope);
    const spreadVar = sigma2.add(0.0034 * 0.0034).toVar();
    const density = exp(dot(miss, miss).div(spreadVar.mul(-2))).div(spreadVar.mul(Math.PI * 2));
    const fh = float(0.022).add(pow(max(float(1).sub(max(dot(V, H), 0)), 1e-4), 5).mul(0.978));
    // A second, much wider lobe stands for the steep little facets of passing cat's-paws: it draws the long
    // soft path that runs from under the sun toward the eye.
    const wideVar = sigma2.add(wind.mul(0.0016)).add(0.0021);
    const wide = exp(dot(miss, miss).div(wideVar.mul(-2))).div(wideVar.mul(Math.PI * 2))
      .mul(mix(float(0.19), float(0.07), stream))       // sheltered running water keeps a tighter path
      .mul(smoothstep(0.38, 0.62, gust).mul(1.2).add(0.4));   // patchy, so the path's edges fray
    const lobe = density.add(wide).mul(fh).div(max(NdotV, 0.09).mul(4).mul(pow(hy, 4)));
    // Individual facets flash on and off; a soft sheen remains underneath.
    const facet = glints(xz, dist);
    const sunUp = smoothstep(-0.008, 0.028, u.sunDir.y);
    const sheen = sunLight.mul(lobe.mul(sunSeen).mul(sunUp).mul(u.sunVisible).mul(look.glitter).mul(0.5)).toVar();
    // Limit the smooth sheen first (keeping its hue), then let single facets flare above it into the bloom.
    const peak = max(sheen.x, max(sheen.y, sheen.z)).toVar();
    // Grain only where the glitter really is: out in the faint fringe it would read as noise or gravel.
    const sparkle = mix(float(1), facet.mul(0.92).add(0.08), smoothstep(0.12, 1.1, peak));
    const raw = sheen.mul(min(float(1), float(2.1).div(max(peak, 0.0001)))).mul(sparkle);
    // Broken dashes of light laid in a column under the sun, from the near water to the far shore. The
    // rough surface holds countless facets tilted just enough to catch it; here they come in torn rows.
    const heading = max(dot(ahead, vec2(SUN_DIR_XZ[0], SUN_DIR_XZ[1])), 1e-4);
    const column = pow(heading, 260).mul(0.75).add(pow(heading, 38).mul(0.25));
    const tilt = max(u.sunDir.y.sub(sinGraze), 0).mul(0.5);             // facet slope needed to mirror the sun
    const reachable = exp(tilt.mul(tilt).div(-2 * 0.062 * 0.062));
    const torn = noise.sample(vec2(xz.x.div(8), xz.y.div(4)).add(uniforms.windC.mul(3))).b
      .mul(noise.sample(vec2(xz.x.add(xz.y).div(32), xz.y.sub(xz.x).div(16)).sub(uniforms.windB.mul(2))).g);
    const dashes = smoothstep(0.28, 0.46, torn).mul(facet.mul(0.5).add(0.5));
    const path = sunLight.mul(column.mul(reachable).mul(dashes).mul(sunSeen).mul(sunUp).mul(u.sunVisible).mul(look.glitter).mul(0.85));
    const glitter = min(raw.add(path), vec3(22));

    // ---------------------------------------------------------- shore
    // Zero exactly where the visible ground meets the surface, with a slightly ragged edge.
    const ragged = noise.sample(xz.div(8)).g.sub(0.5);
    const shore = smoothstep(0.012, 0.2, depth.add(ragged.mul(0.1).mul(smoothstep(0.0, 0.12, depth)))).mul(aFade).toVar();

    const alpha = float(1).sub(float(1).sub(fresnel).mul(through).mul(look.bed));
    const waterLight = mirrored.mul(fresnel).add(bodySeen.mul(float(1).sub(fresnel)).mul(float(1).sub(through)))
      .add(glitter.mul(air.a));
    // Watertight vehicle body-tub displacement: strictly matches the solid cabin + hood + 6×6 pickup bed
    // (±0.80 m) so water never enters the interior/bed while still flowing naturally beneath wide Monster axles & bumpers.
    const hRel = xz.sub(uniforms.vehPos.xy);
    const hFwd = uniforms.vehPos.zw;
    const hRgt = vec2(hFwd.y, hFwd.x.negate());
    const hAlong = dot(hRel, hFwd);
    const hAcross = abs(dot(hRel, hRgt));
    const hoodTaper = smoothstep(1.05, 2.12, hAlong).mul(0.11);
    const tubHalfW = float(0.80).sub(hoodTaper);
    const waterAboveBase = world.y.sub(uniforms.vehHull.w);
    const inHull = hAcross.lessThan(tubHalfW)
      .and(hAlong.greaterThan(uniforms.vehHull.x.add(0.24)))
      .and(hAlong.lessThan(uniforms.vehHull.y.sub(0.20)))
      .and(waterAboveBase.greaterThan(0.0))
      .and(waterAboveBase.lessThan(2.5));
    inHull.discard();

    // Natural scene-lit frothy seafoam (tinted by sky + sun irradiance, fogged with aerial perspective!)
    const foamColor = mix(air.rgb, irradiance.mul(vec3(0.44, 0.48, 0.50)), air.a);
    const light = mix(waterLight, foamColor, vehFoam);
    const finalAlpha = max(alpha, vehFoam.mul(0.85));
    return vec4(light.mul(shore), finalAlpha.mul(shore));
  });

  const material = new THREE.MeshBasicNodeMaterial();
  material.name = 'water';
  material.fragmentNode = shade();
  material.fog = false;
  material.transparent = true;
  material.depthWrite = true;
  material.blending = THREE.CustomBlending;
  material.blendEquation = THREE.AddEquation;
  material.blendSrc = THREE.OneFactor;
  material.blendDst = THREE.OneMinusSrcAlphaFactor;
  material.userData.look = look;
  return material;
}
