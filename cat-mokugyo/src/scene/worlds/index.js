import {
  buildKyotoZenShrineWorld,
  buildSakuraMatsuriWorld,
  buildJiangnanTeaPavilionWorld,
  buildCrimsonLanternStreetWorld,
} from './asiaWorlds.js';
import {
  buildGoldenSunTempleWorld,
  buildStarryNileOasisWorld,
  buildTalaveraSunPlazaWorld,
  buildMarigoldNightWorld,
} from './ancientAmericasWorlds.js';
import { buildRoute66DinerWorld } from './route66World.js';
import {
  buildStarlightCanyonWorld,
  buildParisCafeWorld,
  buildRoyalPalaceSalonWorld,
} from './westernWorlds.js';

const WORLD_BUILDERS = {
  jp_shrine: buildKyotoZenShrineWorld,
  jp_festival: buildSakuraMatsuriWorld,
  cn_teahouse: buildJiangnanTeaPavilionWorld,
  cn_lantern: buildCrimsonLanternStreetWorld,
  eg_temple: buildGoldenSunTempleWorld,
  eg_oasis: buildStarryNileOasisWorld,
  mx_plaza: buildTalaveraSunPlazaWorld,
  mx_fiesta: buildMarigoldNightWorld,
  usa_diner: buildRoute66DinerWorld,
  usa_canyon: buildStarlightCanyonWorld,
  eu_cafe: buildParisCafeWorld,
  eu_palace: buildRoyalPalaceSalonWorld,
};

export function buildWorldScene(surroundStyle = 'jp_shrine') {
  const builder = WORLD_BUILDERS[surroundStyle] || buildKyotoZenShrineWorld;
  return builder();
}
