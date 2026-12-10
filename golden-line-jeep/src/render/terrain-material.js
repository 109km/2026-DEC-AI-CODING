// Ground: per-vertex albedo broken up by tiling noise, standing-crop lighting for a low sun,
// and the baked hill shadows. All noise tiles divide 1024 m (floating origin safe).
import * as THREE from 'three/webgpu';
import {
  Fn, vec2, vec3, float, attribute, positionWorld, positionView, cameraPosition, normalGeometry, texture,
  mix, smoothstep, max, dot, pow, normalize, length, cos, sin, abs, floor, fract, fwidth, step, transformNormalToView, vertexColor, diffuseColor, time,
} from 'three/tsl';
import { SunlitGroundMaterial } from './groundlight.js';
import { SUN_AZIMUTH } from '../world/config.js';

/** 0 where a distant ridge hides the sun, 1 where it is seen; `horizon` is the baked skyline tangent. */
export function horizonVisibility(horizon, atmosphere) {
  return smoothstep(horizon.sub(0.014), horizon.add(0.03), atmosphere.uniforms.sunTan);
}

export function createTerrainMaterial({ textures, atmosphere }) {
  const u = atmosphere.uniforms;
  const material = new SunlitGroundMaterial({ roughness: 1, metalness: 0 });
  const weights = attribute('aWeights', 'vec4');
  const extra = attribute('aExtra', 'vec4');
  const field = attribute('aField', 'vec2');           // x: how clearly drill rows show, y: their direction
  const noise = texture(textures.noise);
  const slopes = texture(textures.normal);
  const xz = positionWorld.xz;
  const sunFlat = vec3(Math.sin(SUN_AZIMUTH), 0, Math.cos(SUN_AZIMUTH));

  const horizonNode = horizonVisibility(extra.w, atmosphere);
  material.userData.horizonNode = horizonNode;

  // The mesh only knows the cinder edge to about a metre. Break it up per pixel into ragged tongues.
  const ragged = () => smoothstep(0.34, 0.66, extra.x.add(noise.sample(xz.div(4)).g.sub(0.5).mul(0.9))
    .add(noise.sample(xz.div(2)).r.sub(0.5).mul(0.35)).mul(smoothstep(0.02, 0.14, extra.x)));

  const albedo = Fn(() => {
    const grass = weights.x, wheat = weights.y, forest = weights.z, rock = weights.w;
    const cinder = ragged().toVar(), wet = extra.y, road = extra.z;
    const c = vertexColor().rgb.toVar();
    const n2 = noise.sample(xz.div(2));
    const n8 = noise.sample(xz.div(8));
    const n32 = noise.sample(xz.div(32));
    const n256 = noise.sample(xz.div(256));

    // Broad drifts of tone so no field reads as one flat colour. The two turned lattices below break up
    // the repeat of any single tile (all of them still close exactly over 1024 m along the line).
    const turnedA = noise.sample(vec2(xz.x.add(xz.y.mul(2)), xz.x.mul(2).sub(xz.y)).div(512));
    const turnedB = noise.sample(vec2(xz.x.mul(3).sub(xz.y), xz.x.add(xz.y.mul(3))).div(256));
    c.mulAssign(n256.r.sub(0.5).mul(0.42).add(1));
    c.mulAssign(n32.g.sub(0.5).mul(0.22).add(1));
    c.mulAssign(turnedB.g.sub(0.5).mul(0.3).add(1));

    // Grass: tufts and shadowed gaps, with straw showing through in irregular patches.
    const tuft = n8.g.sub(0.5).mul(0.75).add(n2.b.sub(0.5).mul(0.8));
    c.mulAssign(float(1).add(tuft.mul(grass)));
    const strawed = turnedB.r.mul(0.62).add(turnedA.g.mul(0.38));
    c.assign(mix(c, c.mul(vec3(1.34, 1.16, 0.68)), smoothstep(0.5, 0.72, strawed).mul(grass).mul(0.7)));
    // Damp hollows and green regrowth in big soft-edged patches across stubble and turf.
    const green = smoothstep(0.53, 0.72, turnedA.r).mul(max(grass, field.x)).mul(0.55);
    c.assign(mix(c, c.mul(vec3(0.74, 0.9, 0.62)), green));

    // Standing crop: grain in clumps, drawn out along the drills (the field's own way, not the world's: a
    // streak across the rows of cut stubble made a plaid of it).
    const run = mix(vec2(xz.x, xz.y), vec2(xz.y, xz.x.negate()), step(0.5, field.y));
    const drill = noise.sample(run.mul(vec2(1 / 2, 1 / 16))).b;
    c.mulAssign(float(1).add(drill.sub(0.5).mul(wheat).mul(0.55).mul(smoothstep(0.2, 0.6, wheat))));
    c.mulAssign(float(1).add(n8.a.sub(0.5).mul(wheat).mul(0.34)));

    // Drill rows about a metre apart along each field's own direction. The coordinate counts rows, and it
    // moves by whole rows when the floating origin jumps. Rows too fine for the pixels fade to their mean.
    const along = mix(xz.x.mul(4).sub(xz.y).mul(0.25), xz.x.add(xz.y.mul(4)).mul(0.25), step(0.5, field.y)).toVar();
    // Drilled lines run true: they only wander gently. (Bent hard by noise they read as ripples in sand.)
    const row = along.add(n8.g.sub(0.5).mul(0.22)).add(n32.r.sub(0.5).mul(0.55));
    const fine = fwidth(along).toVar();
    const shown = smoothstep(0.46, 0.16, fine).mul(field.x);
    // A row is a string of tufts, not a painted line: clumps of cut stalks with gaps and shade between.
    const clumps = n2.a.sub(0.5).mul(1.5).add(n2.b.sub(0.5).mul(0.9));
    const straw = smoothstep(-0.55, 0.7, cos(row.mul(Math.PI * 2)).add(clumps));
    // The rows thin out, thicken and vanish altogether in places.
    const broken = smoothstep(0.24, 0.72, turnedB.b.mul(0.55).add(n8.r.mul(0.45)));
    c.mulAssign(mix(vec3(1), mix(vec3(0.7, 0.65, 0.58), vec3(1.18, 1.15, 1.08), straw), shown.mul(broken)));
    // The combine leaves a windrow of loose straw every eight rows, pale on top with its own shadow beside
    // it: the straight lines that still show when the single rows are long gone, and where bales get dropped.
    const swathe = row.mul(Math.PI / 4).toVar();
    const wide = smoothstep(2.2, 0.7, fine).mul(field.x);
    // Far off they fade out, or the hills read as ruled with contour lines.
    // No two swaths lie alike: some thick, some thin, a few already gathered up. (The count repeats every
    // thirty-two swaths, which is a whole number of the steps the floating origin takes.)
    const swathIndex = floor(swathe.div(Math.PI * 2).add(0.5)).mod(32);
    const weight = fract(swathIndex.mul(0.381966).add(n32.g.mul(0.35))).mul(1.25).min(1);
    const windrow = broken.mul(0.55).add(0.45).mul(weight).mul(smoothstep(360, 150, positionView.z.negate()))
      .mul(smoothstep(0.035, 0.012, float(1).sub(normalGeometry.y)));
    // A narrow ridge of loose straw, lumpy along its length, with a thinner line of shade against it.
    const heap = smoothstep(0.89, 0.96, cos(swathe).add(n2.b.sub(0.5).mul(0.2))).mul(n2.g.mul(0.9).add(0.55).min(1));
    c.mulAssign(mix(vec3(1), vec3(1.32, 1.28, 1.15), heap.mul(wide).mul(windrow)));
    c.mulAssign(float(1).sub(smoothstep(0.92, 0.985, cos(swathe.add(0.66)).add(n2.b.sub(0.5).mul(0.12))).mul(wide).mul(windrow).mul(0.3)));
    // Clumps of regrowth and bare scuffed soil a few metres across, which carry the grain to the horizon.
    const clump = n32.b.mul(0.45).add(n8.g.mul(0.55));
    c.mulAssign(float(1).add(clump.sub(0.5).mul(field.x).mul(0.6)));
    c.assign(mix(c, vec3(0.19, 0.125, 0.06), smoothstep(0.6, 0.74, clump.mul(0.6).add(n8.r.mul(0.4))).mul(field.x).mul(0.5)));
    // Chaff and bare soil between the stalks: grain that survives well beyond the rows.
    c.mulAssign(float(1).add(n2.a.sub(0.5).mul(field.x).mul(0.45)));
    // Pairs of wheel tracks every sixteen rows, wide enough to stay visible from the air.
    const tram = smoothstep(0.972, 0.996, abs(cos(along.mul(Math.PI / 16)))).mul(field.x)
      .mul(smoothstep(0.9, 0.35, fine)).mul(smoothstep(700, 140, positionView.z.negate()));
    c.mulAssign(float(1).sub(tram.mul(0.2)));

    // Seen from far off at a grazing angle the fine grain above averages away to a bare sheet, so turf and
    // crop also carry tussocks and thin places a few metres across, which still read at half a kilometre.
    const tussock = noise.sample(vec2(xz.x.add(xz.y), xz.y.sub(xz.x)).div(64)).b;
    const thin = noise.sample(vec2(xz.x.mul(2).add(xz.y), xz.y.mul(2).sub(xz.x)).div(128)).g;
    const cover = max(grass, wheat.mul(0.7));
    c.mulAssign(float(1).add(tussock.sub(0.5).mul(cover).mul(0.55)));
    c.assign(mix(c, c.mul(vec3(0.68, 0.66, 0.55)), smoothstep(0.58, 0.74, thin).mul(cover).mul(0.65)));

    // Rough hillsides are a patchwork: rust bracken, dark olive scrub, and rock showing through the turf.
    // Keep bare rock & red-rock cliffs clean of European green bracken/scrub blotches!
    const steep = smoothstep(0.012, 0.085, float(1).sub(normalGeometry.y)).mul(float(1).sub(wheat)).mul(float(1).sub(cinder))
      .mul(float(1).sub(field.x)).mul(float(1).sub(rock.mul(0.92))).toVar();
    const bracken = smoothstep(0.52, 0.66, turnedB.r.mul(0.55).add(tussock.mul(0.45)));
    c.assign(mix(c, vec3(0.17, 0.082, 0.021).mul(n8.g.add(0.5)), bracken.mul(steep).mul(0.85)));
    const scrub = smoothstep(0.55, 0.68, thin.mul(0.5).add(n32.g.mul(0.5)));
    c.assign(mix(c, vec3(0.036, 0.047, 0.013).mul(n8.b.mul(1.4).add(0.35)), scrub.mul(steep).mul(0.85)));
    const outcrop = smoothstep(0.62, 0.76, turnedA.g.mul(0.6).add(turnedB.r.mul(0.4)).add(rock.mul(0.1)));
    c.assign(mix(c, vec3(0.2, 0.18, 0.15).mul(n8.a.mul(1.1).add(0.35)), outcrop.mul(steep).mul(0.8)));

    // Far crop is a deeper gold than the bare vertex colour suggests: out there the eye looks into the
    // standing stalks and their shade, not down on a sheet of straw.
    const away = smoothstep(45, 170, positionView.z.negate());
    // Deepest looking into the sun, where it also has to stand darker than the bright sky behind.
    const into0 = smoothstep(-0.35, 0.55, dot(normalize(positionWorld.xz.sub(cameraPosition.xz).add(vec2(1e-4, 0))), sunFlat.xz));
    c.mulAssign(mix(vec3(1), mix(vec3(0.86, 0.74, 0.52), vec3(0.74, 0.6, 0.37), into0), wheat.mul(away)));
    // Wind lays the standing crop over in long travelling patches: darker where the ears dip, pale and
    // silky where they turn their sides to the sun. Two sizes, drifting at different speeds.
    const blow = vec2(0.86, 0.51).mul(time);
    const gust = noise.sample(vec2(xz.x.add(xz.y.mul(0.5)), xz.y.mul(2).sub(xz.x)).div(64).sub(blow.mul(0.045))).g;
    c.mulAssign(float(1).add(gust.sub(0.5).mul(wheat).mul(0.72)));
    // Grain that holds right out to the horizon: clumps a few metres across with their own shade. (This
    // and the patches below reuse lattices already sampled above: the ground fills much of the screen.)
    c.mulAssign(float(1).add(turnedB.b.sub(0.5).mul(max(wheat, field.x.mul(0.7))).mul(0.55).mul(away)));
    // Scalds and wet corners: great uneven areas of bare earth and rank green that break up a field.
    const scald = n256.g.mul(0.7).add(turnedA.r.mul(0.3));
    const worked = max(field.x, wheat.mul(0.6));
    c.assign(mix(c, c.mul(vec3(0.62, 0.5, 0.38)), smoothstep(0.56, 0.7, scald).mul(worked).mul(0.8)));
    c.assign(mix(c, c.mul(vec3(1.2, 1.18, 1.08)), smoothstep(0.4, 0.26, scald).mul(worked).mul(0.7)));
    // Sprayer wheelings every sixteen metres, and lodged patches where the wind has laid the crop over.
    const lanes = mix(xz.x.mul(4).sub(xz.y).mul(0.25), xz.x.add(xz.y.mul(4)).mul(0.25), step(0.5, field.y));
    const wheelings = smoothstep(0.95, 0.99, abs(cos(lanes.mul(Math.PI / 16)))).mul(wheat).mul(smoothstep(2.4, 0.6, fwidth(lanes)));
    c.mulAssign(float(1).sub(wheelings.mul(0.42)));
    // Strips of the field ripen at different rates, along the way it was drilled.
    // (`lanes` moves by whole turns of this wave when the floating origin jumps)
    const strip = sin(lanes.mul(Math.PI / 32).add(n256.g.mul(7)));
    c.mulAssign(mix(vec3(1), mix(vec3(0.84, 0.86, 0.82), vec3(1.14, 1.1, 1.02), smoothstep(-0.5, 0.5, strip)), wheat.mul(away)));
    const lodged = smoothstep(0.6, 0.76, turnedA.g.mul(0.5).add(n32.r.mul(0.5)));
    c.assign(mix(c, c.mul(vec3(1.2, 1.18, 1.12)), lodged.mul(wheat).mul(0.7)));

    // Woodland floor: leaf litter flecks over dark soil.
    const litter = smoothstep(0.58, 0.82, n2.g).mul(forest);
    c.assign(mix(c, vec3(0.13, 0.072, 0.024), litter.mul(0.6)));
    c.mulAssign(float(1).add(n8.r.sub(0.5).mul(forest).mul(0.7)));

    // Rock: crisp per-pixel world-space triplanar sedimentary strata, rock fissures, sandstone grain & desert varnish!
    const wallBlend = smoothstep(0.25, 0.75, abs(normalGeometry.x));
    const uWall = mix(xz.x, xz.y, wallBlend);
    const yWarp = positionWorld.y.add(n32.r.sub(0.5).mul(2.4)).add(n8.g.sub(0.5).mul(0.45));
    const bedBroad = noise.sample(vec2(uWall.div(48), yWarp.div(7.5))).g;
    const bedFine = noise.sample(vec2(uWall.div(14), yWarp.div(2.2))).r;
    const rockGrain = noise.sample(vec2(uWall.div(3.2), positionWorld.y.div(2.8)));
    const rockMicro = noise.sample(vec2(uWall.div(1.1), positionWorld.y.div(0.95)));
    // Detect warm red-rock / sandstone cliffs so we give them crisp Navajo strata + manganese desert-varnish streaks
    const redRock = smoothstep(1.22, 1.82, c.r.div(max(c.b, float(0.02)))).mul(rock);
    const cliffSteep = smoothstep(0.18, 0.62, float(1).sub(normalGeometry.y));
    // Multi-frequency horizontal sedimentary sandstone bedding lines (sharp at 1 m close-up!)
    const strataMed = sin(yWarp.mul(2.6).add(bedBroad.mul(3.4))).mul(0.5).add(0.5);
    const strataCrisp = sin(yWarp.mul(7.8).add(bedFine.mul(2.8))).mul(0.5).add(0.5);
    const strataSharp = smoothstep(0.28, 0.72, strataMed).mul(0.62).add(smoothstep(0.32, 0.76, strataCrisp).mul(0.38));
    // Vertical fracture cracks & crevice ambient darkening
    const crackA = abs(noise.sample(vec2(uWall.div(9.5), positionWorld.y.div(18))).b.sub(0.5));
    const crackB = abs(rockGrain.b.sub(0.5));
    const fissure = smoothstep(0.085, 0.01, crackA).mul(0.55).add(smoothstep(0.065, 0.008, crackB).mul(0.45));
    // Vertical dark iron/manganese desert-varnish runoff streaks on steep red sandstone walls
    const varnish = smoothstep(0.60, 0.84, noise.sample(vec2(uWall.div(12), positionWorld.y.div(92))).r)
      .mul(cliffSteep).mul(redRock);
    // Apply general rock bedding + crisp micro-grain on all rocks
    const rockShade = bedBroad.mul(0.75).add(0.58)
      .mul(rockGrain.g.sub(0.5).mul(0.42).add(1))
      .mul(rockMicro.a.sub(0.5).mul(0.28).add(1));
    c.assign(mix(c, c.mul(rockShade), rock));
    // Lichen-pale faces only on non-desert grey/alpine rock
    c.assign(mix(c, vec3(0.21, 0.2, 0.17), smoothstep(0.64, 0.86, rockGrain.r).mul(rock).mul(float(1).sub(redRock)).mul(0.38)));
    // Rich mineral sedimentary bands on red-rock cliffs (iron rust -> Navajo terracotta -> pale sandstone seams!)
    const strataTint = mix(vec3(0.66, 0.44, 0.34), vec3(1.26, 1.12, 0.88), strataSharp);
    c.assign(mix(c, c.mul(strataTint), redRock.mul(0.88)));
    // Darken crisp horizontal bedding crevices & vertical rock fissures
    const ledgeCrevice = smoothstep(0.16, 0.02, strataCrisp).mul(0.36).add(fissure.mul(0.46));
    c.mulAssign(float(1).sub(ledgeCrevice.mul(rock).mul(0.78)));
    // Subtle dark manganese desert varnish vertical streaks on steep canyon walls
    c.assign(mix(c, c.mul(vec3(0.42, 0.36, 0.38)), varnish.mul(0.58)));

    // Cinders beside the track and gravel on the roads: two sizes of stone, so it reads as loose grit.
    const pebble = noise.sample(xz.div(4)).a;
    const grit = noise.sample(xz).a;
    c.mulAssign(mix(float(1), pebble.mul(0.7).add(0.7), max(cinder, road.mul(0.45))));
    c.mulAssign(mix(float(1), grit.mul(0.34).add(0.86), cinder));
    // Warm brown dirt has worked in among the grit in places.
    c.assign(mix(c, c.mul(vec3(1.5, 1.14, 0.72)), cinder.mul(smoothstep(0.42, 0.72, n8.g))));
    // Its outer edge is ragged: rusty earth and dead grass work in among the cinders in tongues.
    const toe = extra.x.mul(float(1).sub(extra.x)).mul(4);
    c.assign(mix(c, vec3(0.19, 0.135, 0.065), toe.mul(smoothstep(0.38, 0.68, n2.g)).mul(0.9)));
    // Where the ragged edge bites back into the cinder it shows the dead grass beneath, not cinder colour.
    c.assign(mix(c, vec3(0.17, 0.128, 0.058).mul(n2.b.add(0.5)), max(extra.x.sub(cinder), 0.0).mul(1.4).saturate()));

    // Seen close, the soil between the blades lies in their shade: darker and greener than the turf's
    // colour from afar, so the gaps between tufts read as depth rather than as bare sand.
    const under = max(grass, wheat.mul(0.75)).mul(float(1).sub(cinder)).mul(smoothstep(75, 24, positionView.z.negate()));
    c.mulAssign(mix(vec3(1), vec3(0.6, 0.62, 0.5), under));
    const soil = smoothstep(0.45, 0.9, wheat).mul(float(1).sub(cinder)).mul(smoothstep(96, 34, positionView.z.negate()));
    c.assign(mix(c, vec3(0.055, 0.037, 0.013).mul(n2.b.add(0.55)), soil.mul(0.88)));

    c.mulAssign(float(1).sub(max(wet.mul(0.42), u.wetness.mul(0.24))));
    return c;
  })();
  material.colorNode = albedo;
  material.roughnessNode = float(1).sub(max(extra.y.mul(0.42), u.wetness.mul(0.38)));

  material.normalNode = Fn(() => {
    const near = smoothstep(320, 30, positionView.z.negate());
    const veryNear = smoothstep(140, 12, positionView.z.negate());
    const a = slopes.sample(xz.div(8)).xy.sub(0.5);
    const b = slopes.sample(xz.div(64)).xy.sub(0.5);
    // Broad bumps on bare cinders catch a grazing sun like ripples on water, so they are kept flat.
    const rough = float(0.55).add(weights.w.mul(0.85)).sub(extra.x.mul(0.4));
    const n = normalGeometry.toVar();
    n.addAssign(vec3(a.x, 0, a.y).mul(near).mul(rough).add(vec3(b.x, 0, b.y).mul(rough).mul(0.55)));
    // True 3D side-projected cliff normal relief & crisp horizontal sedimentary rock ledges (catches grazing sun!)
    const wallBlend = smoothstep(0.25, 0.75, abs(normalGeometry.x));
    const uWall = mix(xz.x, xz.y, wallBlend);
    const sCliffA = slopes.sample(vec2(uWall.div(5.5), positionWorld.y.div(3.8))).xy.sub(0.5);
    const sCliffB = slopes.sample(vec2(uWall.div(1.7), positionWorld.y.div(1.25))).xy.sub(0.5);
    const yWarpN = positionWorld.y.add(noise.sample(xz.div(32)).r.sub(0.5).mul(2.4));
    const ledgeSlope = cos(yWarpN.mul(2.6)).mul(0.42).add(cos(yWarpN.mul(7.8)).mul(0.26));
    const rockMask = weights.w.mul(near);
    const bumpX = sCliffA.x.mul(0.95).add(sCliffB.x.mul(0.65).mul(veryNear));
    const bumpY = sCliffA.y.mul(0.95).add(sCliffB.y.mul(0.65).mul(veryNear)).add(ledgeSlope.mul(0.75));
    n.addAssign(vec3(bumpX.mul(float(1).sub(wallBlend)), bumpY, bumpX.mul(wallBlend)).mul(rockMask).mul(0.95));
    // Standing grass and wheat catch a low sun on their sides, so lean the shading toward it.
    const standing = weights.y.mul(0.85).add(weights.x.mul(0.55));
    n.addAssign(sunFlat.mul(standing.mul(0.6)));
    // Guard against zero-length normal on extreme cliff bumps so normalize() can never emit NaN into bloom.
    const nSafe = n.div(max(length(n), float(1e-4)));
    return transformNormalToView(nSafe);
  })();

  // The low sun catches whatever stands up from the ground: blades and stubble over turf and crop, the faces
  // of loose stones on the cinders. Bare rock and woodland floor are left to plain physical shading.
  const standingCover = max(weights.x, weights.y).mul(0.85).add(field.x.mul(0.6)).min(1);
  const stones = noise.sample(xz.div(2)).a.sub(0.5).mul(0.5);
  material.sunlit.lift = mix(float(0.13), float(0.46), standingCover)
    .add(extra.x.mul(stones.add(0.2)))
    .mul(float(1).sub(weights.w)).mul(float(1).sub(weights.z.mul(0.8))).mul(float(1).sub(extra.y.mul(0.6)));
  // Wet shore, mud, and rain-soaked ground keep a real specular sheen.
  material.sunlit.specular = mix(float(0.07), float(1), max(extra.y, u.wetness.mul(0.55)));
  // Looking into the sun, crops and grass glow along their edges. The glow is the sun's own light, so every
  // shadow that falls across the field takes it away.
  const toEye = normalize(cameraPosition.sub(positionWorld).add(vec3(0, 1e-4, 0)));
  const into = pow(max(dot(toEye.negate(), u.sunDir), 1e-4), 5);
  material.sunlit.glow = diffuseColor.rgb.mul(into.mul(weights.y.add(weights.x.mul(0.6))).mul(0.11)).mul(u.sunVisible);

  // Warm light thrown back by the sunlit country all round, so ground in shadow keeps its own colour.
  material.emissiveNode = albedo.mul(u.bounce).mul(0.75);
  material.aoNode = u.groundFill;

  return material;
}
