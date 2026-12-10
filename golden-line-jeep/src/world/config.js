// World-wide constants shared by every system.
import { deg } from '../core/math.js';

export const SEED = 1927;
export const CHUNK_LEN = 200;            // metres of line per streamed chunk
export const ORIGIN_STEP = 1024;         // floating origin snaps by this; every world-space pattern must tile in a divisor of it
export const START_Z = 1675;             // where the opening shot begins: the lake is already in view
export const LAYOUT_BEGIN_Z = -2000;

// The first view is composed like a film set: standing wheat from the cinders out on the near side; on the
// sun side a strip of wheat, a lane with a broken line of poplars whose long shadows rake back across the
// field, a green crop and a hedge. Lateral figures are metres from the line (+ is the sun side).
export const OPENING_STRETCH = { z0: 1545, z1: 2110, near: -78, lane: 25, green: 38, hedge: 60.5, far: 64 };

// One sun drives sky, light, shadows, haze, water glitter and the baked terrain horizon shadows.
// Azimuth is measured from +Z (direction of travel) toward +X. Only elevation changes over time.
export const SUN_AZIMUTH = deg(38);
export const SUN_DIR_XZ = [Math.sin(SUN_AZIMUTH), Math.cos(SUN_AZIMUTH)];

// Track geometry (metres). Y(z) is the height of the rail head.
export const GAUGE = 1.435;
export const RAIL_HEAD_W = 0.07;
export const RAIL_CENTRE = GAUGE / 2 + RAIL_HEAD_W / 2;
export const SLEEPER_TOP = -0.17;        // relative to rail head
export const BALLAST_TOP = -0.22;
export const FORMATION = -0.78;          // terrain level under the ballast prism

// Tunnel bore cross-section (relative to road plane) — broadened to 11.2 m diameter for two 6x6 trucks side-by-side.
export const TUNNEL_HALF_W = 5.6;
export const TUNNEL_SPRING = 2.6;        // wall height before the semicircular arch starts
export const TUNNEL_CROWN = TUNNEL_SPRING + TUNNEL_HALF_W;
export const TUNNEL_COVER = 11.0;        // natural ground must be this far above the road at the portal
export const PORTAL_HALF_W = 10.4;       // stone facade half-width; terrain quads inside it at the portal are omitted

// Lateral reach of the Golden Line corridor strip on each side of the highway.
export const CORRIDOR_HALF_W = 600;
export const TERRAIN_HALF_W = CORRIDOR_HALF_W;
// Infinite 2D outer wilderness tile dimensions (metres, aligned with CHUNK_LEN).
export const WILD_TILE_W = 200;
export const WILD_FAR_W = 400;

// Ground data window for corridor chunks (±600 m) and 200 m × 200 m 2D grass patches.
export const GROUND_HALF_D = CORRIDOR_HALF_W;
export const GROUND_COL_STEP = 2.5;        // metres laterally (matches terrain mesh resolution)
export const GROUND_COLS = Math.round((2 * GROUND_HALF_D) / GROUND_COL_STEP) + 1; // 481 columns
export const GROUND_CENTER_COL = (GROUND_COLS - 1) >> 1;                          // 240
export const GROUND_ROW_STEP = 2;          // metres along the line
export const GROUND_ROWS = CHUNK_LEN / GROUND_ROW_STEP + 1;                       // 101 rows
export const PATCH_COLS = Math.round(WILD_TILE_W / GROUND_COL_STEP) + 1;          // 81 columns per 200 m 2D patch

export const TREE = { SPRUCE: 0, PINE: 1, OAK: 2, POPLAR: 3, BUSH: 4 };
export const TREE_TYPES = 5;
export const TREE_STRIDE = 8;            // x, y, z (chunk-local), scale, yaw, tint, seed, horizonTan
export const TREE_CELL = 50;

// Spacing of the quarter-mile posts (also read by the trackside camera, which keeps clear of them).
export const MILE_QUARTER = 402.34;
// Telegraph poles along the line. The trackside camera frames one, so it needs the same figure.
export const POLE_SPACING = 46;
