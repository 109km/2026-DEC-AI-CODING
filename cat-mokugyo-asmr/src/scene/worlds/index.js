/**
 * Lazy on-demand 3D Travel World loader.
 *
 * Each travel world (~660–2,600 lines) is dynamically imported only when the
 * player actually visits that scene, cutting hundreds of KB from initial boot.
 * Vite's web build emits separate per-world chunks; the XHS offline IIFE build
 * inlines them transparently via `inlineDynamicImports`.
 */

const WORLD_LOADERS = {
  jp_shrine: () =>
    import('./kyotoShrineWorld.js').then((m) => m.buildDetailedKyotoZenShrineWorld),
  jp_festival: () =>
    import('./sakuraMatsuriWorld.js').then((m) => m.buildDetailedSakuraMatsuriWorld),
  cn_teahouse: () =>
    import('./jiangnanTeaWorld.js').then((m) => m.buildDetailedJiangnanTeaPavilionWorld),
  cn_lantern: () =>
    import('./crimsonLanternWorld.js').then((m) => m.buildDetailedCrimsonLanternStreetWorld),
  eg_temple: () =>
    import('./gizaPyramidWorld.js').then((m) => m.buildDetailedGoldenSunTempleWorld),
  eg_oasis: () =>
    import('./nileOasisWorld.js').then((m) => m.buildDetailedStarryNileOasisWorld),
  mx_plaza: () =>
    import('./xochimilcoCanalWorld.js').then((m) => m.buildDetailedTalaveraSunPlazaWorld),
  mx_fiesta: () =>
    import('./marigoldFiestaWorld.js').then((m) => m.buildDetailedMarigoldNightWorld),
  usa_diner: () =>
    import('./route66World.js').then((m) => m.buildRoute66DinerWorld),
  usa_canyon: () =>
    import('./starlightCanyonWorld.js').then((m) => m.buildDetailedStarlightCanyonWorld),
  eu_cafe: () =>
    import('./montmartreCafeWorld.js').then((m) => m.buildDetailedParisCafeWorld),
  eu_palace: () =>
    import('./royalPalaceWorld.js').then((m) => m.buildDetailedRoyalPalaceSalonWorld),
  mv_beach: () =>
    import('./maldivesBeachWorld.js').then((m) => m.buildMaldivesBeachWorld),
  mv_submarine: () =>
    import('./maldivesSubmarineWorld.js').then((m) => m.buildMaldivesSubmarineWorld),
  sp_glacier: () =>
    import('./southPoleGlacierWorld.js').then((m) => m.buildSouthPoleGlacierWorld),
  sp_aurora: () =>
    import('./southPoleAuroraWorld.js').then((m) => m.buildSouthPoleAuroraWorld),
};

const builderCache = new Map();

/**
 * Loads (once) and builds the requested 3D world environment.
 * @param {string} surroundStyle
 * @returns {Promise<{ root: import('three').Group, update: (elapsed: number) => void }>}
 */
export async function loadWorldScene(surroundStyle = 'jp_shrine') {
  const key = WORLD_LOADERS[surroundStyle] ? surroundStyle : 'jp_shrine';
  let builder = builderCache.get(key);
  if (!builder) {
    builder = await WORLD_LOADERS[key]();
    builderCache.set(key, builder);
  }
  return builder();
}
