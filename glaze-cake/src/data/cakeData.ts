export type LayerCategory = 'sponge' | 'cream' | 'compote' | 'crunch' | 'ganache';
export type LayerDiameter = 'sm' | 'md' | 'lg';
export type LayerThickness = 'thin' | 'classic' | 'tall';
export type LayerFinish = 'naked' | 'smooth' | 'ribbed' | 'glossy' | 'pressed';
export type LayerDrip =
  | 'none'
  | 'dark-ganache'
  | 'salted-caramel'
  | 'cherry-ruby'
  | 'ube-velvet'
  | 'pistachio-silk'
  | 'pastel-glaze';
export type LayerGarnish =
  | 'none'
  | 'piped-pearls'
  | 'berry-rim'
  | 'nut-scatter'
  | 'gold-leaf'
  | 'cookie-shards';

export type CakeCrown =
  | 'rosettes-cherries'
  | 'pistachio-dome'
  | 'bruleed-bananas'
  | 'cloud-swirl'
  | 'ube-coconut'
  | 'cookie-crown'
  | 'gold-macarons';

export type CakeStand = 'glass' | 'marble' | 'ceramic' | 'obsidian';
export type SweetnessLevel = 'less' | 'classic' | 'indulgent';
export type CakeViewMode = 'whole' | 'slice' | 'exploded';
export type MenuCategory = 'All' | 'Fruit' | 'Nut' | 'Cream' | 'Cocoa';

export interface FoodMaterial {
  id: string;
  name: string;
  shortName: string;
  category: LayerCategory;
  color: string;
  secondaryColor: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  priceDelta: number;
  note: string;
}

export interface CakeLayerConfig {
  id: string;
  category: LayerCategory;
  materialId: string;
  diameter: LayerDiameter;
  thickness: LayerThickness;
  finish: LayerFinish;
  drip: LayerDrip;
  garnish: LayerGarnish;
}

export interface CakeTheme {
  id: string;
  index: string;
  subtitle: string;
  name: string;
  watermark: string;
  tagline: string;
  description: string;
  tags: string[];
  menuCategory: Exclude<MenuCategory, 'All'>;
  basePrice: number;
  // Color world tokens
  bgPrimary: string;
  bgRadial: string;
  bgDeep: string;
  textPrimary: string;
  textMuted: string;
  accentBg: string;
  accentText: string;
  panelBg: string;
  panelBorder: string;
  pillBg: string;
  pillActiveBg: string;
  pillActiveText: string;
  dripColor: string;
  isDark: boolean;
  // Floating ingredient visual style
  floatingKind: 'cherry' | 'pistachio' | 'banana' | 'cloud' | 'ube' | 'cocoa';
  // Default cake recipe
  defaultCrown: CakeCrown;
  defaultStand: CakeStand;
  defaultSweetness: SweetnessLevel;
  defaultLayers: Omit<CakeLayerConfig, 'id'>[];
}

export interface IngredientStory {
  id: string;
  index: string;
  title: string;
  description: string;
  bgColor: string;
  textColor: string;
  materialId: string;
  category: LayerCategory;
  kind: 'cherry' | 'pistachio' | 'banana' | 'cloud' | 'ube' | 'cocoa';
}

export const MAX_LAYERS = 9;
export const MIN_LAYERS = 1;

export const LAYER_CATEGORIES: { id: LayerCategory; label: string; desc: string }[] = [
  { id: 'sponge', label: 'Sponge', desc: 'Airy baked crumb' },
  { id: 'cream', label: 'Cream', desc: 'Whipped mousse & silk' },
  { id: 'compote', label: 'Jam', desc: 'Glossy fruit & curd' },
  { id: 'crunch', label: 'Crunch', desc: 'Biscuit & praline base' },
  { id: 'ganache', label: 'Ganache', desc: 'Dense truffle & glaze' },
];

export const DIAMETER_OPTIONS: { id: LayerDiameter; label: string; inches: string; radius: number; priceDelta: number }[] = [
  { id: 'sm', label: '4" Petite', inches: '4"', radius: 0.72, priceDelta: 0 },
  { id: 'md', label: '6" Classic', inches: '6"', radius: 0.92, priceDelta: 2.5 },
  { id: 'lg', label: '8" Grand', inches: '8"', radius: 1.12, priceDelta: 5.0 },
];

export const THICKNESS_OPTIONS: { id: LayerThickness; label: string; height: number; mm: string; priceDelta: number }[] = [
  { id: 'thin', label: 'Thin', height: 0.16, mm: '16mm', priceDelta: 0 },
  { id: 'classic', label: 'Classic', height: 0.25, mm: '26mm', priceDelta: 1.5 },
  { id: 'tall', label: 'Tall', height: 0.36, mm: '38mm', priceDelta: 3.0 },
];

export const FINISH_OPTIONS: { id: LayerFinish; label: string; priceDelta: number }[] = [
  { id: 'naked', label: 'Naked', priceDelta: 0 },
  { id: 'smooth', label: 'Smooth', priceDelta: 1.0 },
  { id: 'ribbed', label: 'Combed', priceDelta: 1.5 },
  { id: 'glossy', label: 'Mirror', priceDelta: 2.0 },
  { id: 'pressed', label: 'Pressed', priceDelta: 1.8 },
];

export const DRIP_OPTIONS: { id: LayerDrip; label: string; color: string; priceDelta: number }[] = [
  { id: 'none', label: 'None', color: 'transparent', priceDelta: 0 },
  { id: 'dark-ganache', label: 'Dark Fudge', color: '#1F1112', priceDelta: 1.5 },
  { id: 'salted-caramel', label: 'Toffee', color: '#C57B27', priceDelta: 1.5 },
  { id: 'cherry-ruby', label: 'Ruby Cherry', color: '#7D1226', priceDelta: 1.5 },
  { id: 'pistachio-silk', label: 'Pistachio', color: '#86A35B', priceDelta: 1.8 },
  { id: 'ube-velvet', label: 'Ube Halaya', color: '#582C96', priceDelta: 1.8 },
  { id: 'pastel-glaze', label: 'Sky Glaze', color: '#A5C9EC', priceDelta: 1.5 },
];

export const GARNISH_OPTIONS: { id: LayerGarnish; label: string; priceDelta: number }[] = [
  { id: 'none', label: 'Clean', priceDelta: 0 },
  { id: 'piped-pearls', label: 'Cream Pearls', priceDelta: 1.2 },
  { id: 'berry-rim', label: 'Berry Rim', priceDelta: 2.2 },
  { id: 'nut-scatter', label: 'Crushed Nuts', priceDelta: 1.8 },
  { id: 'gold-leaf', label: '24k Gold', priceDelta: 3.5 },
  { id: 'cookie-shards', label: 'Cookie Shards', priceDelta: 1.6 },
];

export const CROWN_OPTIONS: { id: CakeCrown; label: string; priceDelta: number }[] = [
  { id: 'rosettes-cherries', label: 'Whipped Rosettes & Cherries', priceDelta: 4.0 },
  { id: 'pistachio-dome', label: 'Roasted Pistachio Crown', priceDelta: 4.5 },
  { id: 'bruleed-bananas', label: 'Brûléed Banana Coins', priceDelta: 4.0 },
  { id: 'cloud-swirl', label: 'Pastel Meringue Cloud', priceDelta: 3.5 },
  { id: 'ube-coconut', label: 'Ube Swirls & Toasted Coconut', priceDelta: 4.5 },
  { id: 'cookie-crown', label: 'Dark Cocoa Cookie Halves', priceDelta: 4.0 },
  { id: 'gold-macarons', label: 'Patisserie Macaron Ring', priceDelta: 6.5 },
];

export const STAND_OPTIONS: { id: CakeStand; label: string }[] = [
  { id: 'glass', label: 'Fluted Glass' },
  { id: 'marble', label: 'Carrara' },
  { id: 'ceramic', label: 'Stoneware' },
  { id: 'obsidian', label: 'Obsidian' },
];

export const SWEETNESS_NOTES: Record<SweetnessLevel, string> = {
  less: 'Less sweet: lets dark cacao, toasted nuts, and tart fruit lead every forkful.',
  classic: 'Classic balance: patisserie-calibrated crumb, velvet cream, and clean finish.',
  indulgent: 'Indulgent: lush syrup-soaked sponge with glossy double-reduced glaze.',
};

export const FOOD_MATERIALS: FoodMaterial[] = [
  // Sponges
  {
    id: 'red-velvet',
    name: 'Crimson Red Velvet',
    shortName: 'Red Velvet',
    category: 'sponge',
    color: '#8C1E2E',
    secondaryColor: '#691220',
    roughness: 0.88,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 4.5,
    note: 'Buttermilk cocoa crumb tinted with roasted beet reduction.',
  },
  {
    id: 'bronte-pistachio',
    name: 'Bronte Pistachio Sponge',
    shortName: 'Pistachio',
    category: 'sponge',
    color: '#93AF69',
    secondaryColor: '#6D8847',
    roughness: 0.86,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 5.5,
    note: 'Stone-ground Sicilian pistachios folded into almond sponge.',
  },
  {
    id: 'caramel-banana',
    name: 'Freckled Banana Sponge',
    shortName: 'Banana',
    category: 'sponge',
    color: '#D8B064',
    secondaryColor: '#A87D38',
    roughness: 0.86,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 4.5,
    note: 'Counter-ripened bananas browned with muscovado butter.',
  },
  {
    id: 'madagascar-vanilla',
    name: 'Madagascar Vanilla Chiffon',
    shortName: 'Vanilla Bean',
    category: 'sponge',
    color: '#F4E7C8',
    secondaryColor: '#DECBA2',
    roughness: 0.84,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 4.0,
    note: 'Featherlight chiffon speckled with whole split vanilla pods.',
  },
  {
    id: 'ube-chiffon',
    name: 'Purple Yam Chiffon',
    shortName: 'Ube Chiffon',
    category: 'sponge',
    color: '#7D54BD',
    secondaryColor: '#5B3494',
    roughness: 0.85,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 5.0,
    note: 'Velvety purple yam sponge steamed and baked tender.',
  },
  {
    id: 'valrhona-cacao',
    name: 'Valrhona 70% Dark Sponge',
    shortName: 'Dark Cacao',
    category: 'sponge',
    color: '#2B1B18',
    secondaryColor: '#190E0C',
    roughness: 0.88,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 5.0,
    note: 'Black-cocoa espresso sponge with deep fudge crumb.',
  },
  {
    id: 'uji-matcha',
    name: 'Ceremonial Uji Matcha',
    shortName: 'Uji Matcha',
    category: 'sponge',
    color: '#63844A',
    secondaryColor: '#486434',
    roughness: 0.87,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 5.5,
    note: 'First-harvest Kyoto green tea chiffon with delicate bitterness.',
  },

  // Creams & Mousses
  {
    id: 'whipped-mascarpone',
    name: 'Whipped Mascarpone',
    shortName: 'Mascarpone',
    category: 'cream',
    color: '#FAF3E6',
    secondaryColor: '#EFE4D0',
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.12,
    priceDelta: 3.5,
    note: 'Cold-whipped Lombard mascarpone with cultured cream.',
  },
  {
    id: 'pistachio-cremeux',
    name: 'Pistachio Silk Cremeux',
    shortName: 'Pistachio Silk',
    category: 'cream',
    color: '#BDD098',
    secondaryColor: '#98B26E',
    roughness: 0.38,
    metalness: 0.0,
    clearcoat: 0.15,
    priceDelta: 4.5,
    note: 'White chocolate whipped with house-roasted pistachio butter.',
  },
  {
    id: 'cotton-berry-cream',
    name: 'Cloud Berry Chantilly',
    shortName: 'Cloud Cream',
    category: 'cream',
    color: '#F4BFD4',
    secondaryColor: '#A9CBEE',
    roughness: 0.4,
    metalness: 0.0,
    clearcoat: 0.14,
    priceDelta: 4.0,
    note: 'Marbled vanilla sky-blue and strawberry blush chantilly.',
  },
  {
    id: 'coconut-chantilly',
    name: 'Toasted Coconut Cream',
    shortName: 'Coconut Cream',
    category: 'cream',
    color: '#F2ECE2',
    secondaryColor: '#DCD2C1',
    roughness: 0.44,
    metalness: 0.0,
    clearcoat: 0.1,
    priceDelta: 4.0,
    note: 'Infused coconut milk whipped light with condensed cream.',
  },
  {
    id: 'malted-cream',
    name: 'Malted Milk Mousse',
    shortName: 'Malted Mousse',
    category: 'cream',
    color: '#DFD2C0',
    secondaryColor: '#B8A68E',
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.12,
    priceDelta: 4.0,
    note: 'Toasted barley malt folded through cold double cream.',
  },

  // Compotes & Curds
  {
    id: 'dark-cherry-compote',
    name: 'Dark Sweet Cherry Compote',
    shortName: 'Cherry Compote',
    category: 'compote',
    color: '#6A0E22',
    secondaryColor: '#450613',
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.85,
    priceDelta: 4.0,
    note: 'Hand-pitted Bing cherries simmered with Kirsch and lemon peel.',
  },
  {
    id: 'strawberry-coulis',
    name: 'Wild Strawberry Coulis',
    shortName: 'Berry Coulis',
    category: 'compote',
    color: '#D44266',
    secondaryColor: '#A32245',
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.8,
    priceDelta: 3.8,
    note: 'Sun-ripened Mara des Bois berries reduced to ruby ribbons.',
  },
  {
    id: 'yuzu-lemon-curd',
    name: 'Yuzu Citrus Curd',
    shortName: 'Yuzu Curd',
    category: 'compote',
    color: '#F1CB4B',
    secondaryColor: '#D6A826',
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.65,
    priceDelta: 4.2,
    note: 'Silky aromatic Japanese yuzu custard with bright acidity.',
  },

  // Crunches & Crusts
  {
    id: 'biscoff-crumb',
    name: 'Spiced Biscuit Crust',
    shortName: 'Biscuit Crust',
    category: 'crunch',
    color: '#BC7E42',
    secondaryColor: '#8B5523',
    roughness: 0.94,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 3.5,
    note: 'Brown-butter caramelized biscuit crumbs pressed crisp.',
  },
  {
    id: 'hazelnut-feuilletine',
    name: 'Praline Feuilletine',
    shortName: 'Feuilletine',
    category: 'crunch',
    color: '#A16E3C',
    secondaryColor: '#734922',
    roughness: 0.9,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 4.5,
    note: 'Shattered crepe dentelle bound in roasted Piedmont praline.',
  },
  {
    id: 'cocoa-cookie-crush',
    name: 'Dark Cocoa Cookie Base',
    shortName: 'Cocoa Cookie',
    category: 'crunch',
    color: '#21191C',
    secondaryColor: '#120D0F',
    roughness: 0.92,
    metalness: 0.0,
    clearcoat: 0.0,
    priceDelta: 3.8,
    note: 'House-baked black cocoa wafers snapped into sea-salt crunch.',
  },

  // Ganaches & Halayas
  {
    id: 'obsidian-ganache',
    name: 'Blackout Dark Ganache',
    shortName: 'Dark Ganache',
    category: 'ganache',
    color: '#1A0F11',
    secondaryColor: '#0D0708',
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.92,
    priceDelta: 4.8,
    note: 'Single-origin 70% dark chocolate emulsified glossy.',
  },
  {
    id: 'burnt-butter-toffee',
    name: 'Burnt-Butter Toffee',
    shortName: 'Burnt Toffee',
    category: 'ganache',
    color: '#C67B26',
    secondaryColor: '#8E4E10',
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.88,
    priceDelta: 4.5,
    note: 'Amber salted caramel cooked dark to the edge of smoke.',
  },
  {
    id: 'ube-halaya',
    name: 'Velvet Ube Halaya',
    shortName: 'Ube Halaya',
    category: 'ganache',
    color: '#572D94',
    secondaryColor: '#3B196C',
    roughness: 0.24,
    metalness: 0.03,
    clearcoat: 0.68,
    priceDelta: 4.8,
    note: 'Purple yam cooked down slowly for hours with coconut butter.',
  },
];

export const MATERIAL_BY_ID: Record<string, FoodMaterial> = Object.fromEntries(
  FOOD_MATERIALS.map((m) => [m.id, m])
);

export const CAKE_THEMES: CakeTheme[] = [
  {
    id: 'cherry-velvet',
    index: '01',
    subtitle: 'DARK CHERRY & RED VELVET TOWER',
    name: 'Cherry Velvet',
    watermark: 'CHERRY',
    tagline: 'RUBY DEEP. CRUMB SOFT.',
    description:
      'Dark Bing cherries pitted by hand and folded between crimson velvet sponge, whipped mascarpone, and glossy Kirsch glaze.',
    tags: ['DARK CHERRY', 'MASCARPONE', 'RED VELVET'],
    menuCategory: 'Fruit',
    basePrice: 46,
    bgPrimary: '#862534',
    bgRadial: '#A83546',
    bgDeep: '#5C1520',
    textPrimary: '#FFF5F4',
    textMuted: 'rgba(255, 240, 238, 0.78)',
    accentBg: '#F9ECE4',
    accentText: '#490E18',
    panelBg: 'rgba(65, 13, 22, 0.42)',
    panelBorder: 'rgba(255, 230, 225, 0.22)',
    pillBg: 'rgba(255, 255, 255, 0.11)',
    pillActiveBg: '#FBF1EA',
    pillActiveText: '#490E18',
    dripColor: '#691825',
    isDark: true,
    floatingKind: 'cherry',
    defaultCrown: 'rosettes-cherries',
    defaultStand: 'ceramic',
    defaultSweetness: 'classic',
    defaultLayers: [
      { category: 'sponge', materialId: 'red-velvet', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'compote', materialId: 'dark-cherry-compote', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'valrhona-cacao', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'red-velvet', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'cherry-ruby', garnish: 'none' },
    ],
  },
  {
    id: 'pistachio-silk',
    index: '02',
    subtitle: 'ROASTED BRONTE PISTACHIO LAYER CAKE',
    name: 'Pistachio Silk',
    watermark: 'PISTACHIO',
    tagline: 'SLOW-ROASTED. FAST GONE.',
    description:
      'Sicilian pistachios roasted low and ground into emerald cremeux, layered over tender nut sponge and praline feuilletine crunch.',
    tags: ['PISTACHIO', 'WHITE CHOC', 'SEA SALT'],
    menuCategory: 'Nut',
    basePrice: 52,
    bgPrimary: '#A5B783',
    bgRadial: '#C2D1A5',
    bgDeep: '#7C905B',
    textPrimary: '#1E2714',
    textMuted: 'rgba(30, 39, 20, 0.74)',
    accentBg: '#232F16',
    accentText: '#F4F7EC',
    panelBg: 'rgba(245, 249, 235, 0.36)',
    panelBorder: 'rgba(35, 47, 22, 0.18)',
    pillBg: 'rgba(35, 47, 22, 0.08)',
    pillActiveBg: '#232F16',
    pillActiveText: '#F4F7EC',
    dripColor: '#8CA169',
    isDark: false,
    floatingKind: 'pistachio',
    defaultCrown: 'pistachio-dome',
    defaultStand: 'glass',
    defaultSweetness: 'less',
    defaultLayers: [
      { category: 'crunch', materialId: 'hazelnut-feuilletine', diameter: 'md', thickness: 'thin', finish: 'pressed', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'bronte-pistachio', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'smooth', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'bronte-pistachio', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'pistachio-cremeux', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'bronte-pistachio', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'pistachio-silk', garnish: 'none' },
    ],
  },
  {
    id: 'banoffee-hour',
    index: '03',
    subtitle: 'BANANA TOFFEE LAYER CAKE',
    name: 'Banoffee Hour',
    watermark: 'BANOFFEE',
    tagline: 'THE GOLDEN HOUR, BAKED.',
    description:
      'Freckled bananas and burnt-butter toffee layered over spiced biscuit crust, finished with mascarpone ribbons and brûléed coins.',
    tags: ['BRÛLÉED BANANA', 'BURNT TOFFEE', 'BISCUIT BASE'],
    menuCategory: 'Fruit',
    basePrice: 48,
    bgPrimary: '#E3C665',
    bgRadial: '#F2DD8E',
    bgDeep: '#C5A23E',
    textPrimary: '#2D210A',
    textMuted: 'rgba(45, 33, 10, 0.74)',
    accentBg: '#3D2B10',
    accentText: '#FDF6E2',
    panelBg: 'rgba(255, 247, 214, 0.34)',
    panelBorder: 'rgba(61, 43, 16, 0.18)',
    pillBg: 'rgba(61, 43, 16, 0.08)',
    pillActiveBg: '#3D2B10',
    pillActiveText: '#FDF6E2',
    dripColor: '#D4B34C',
    isDark: false,
    floatingKind: 'banana',
    defaultCrown: 'bruleed-bananas',
    defaultStand: 'ceramic',
    defaultSweetness: 'classic',
    defaultLayers: [
      { category: 'crunch', materialId: 'biscoff-crumb', diameter: 'md', thickness: 'classic', finish: 'pressed', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'caramel-banana', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'caramel-banana', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'caramel-banana', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'salted-caramel', garnish: 'none' },
    ],
  },
  {
    id: 'cotton-cloud',
    index: '04',
    subtitle: 'VANILLA BEAN & BERRY CHIFFON CAKE',
    name: 'Cotton Cloud',
    watermark: 'CLOUD',
    tagline: 'SOFT SKY. WILD BERRY.',
    description:
      'Featherlight Madagascar vanilla chiffon swirled in sky-blue and blush mascarpone chantilly over a bright wild strawberry coulis.',
    tags: ['VANILLA BEAN', 'BERRY COULIS', 'CHANTILLY'],
    menuCategory: 'Cream',
    basePrice: 46,
    bgPrimary: '#A5C7EB',
    bgRadial: '#C7E0F8',
    bgDeep: '#84AEDD',
    textPrimary: '#1A2D46',
    textMuted: 'rgba(26, 45, 70, 0.72)',
    accentBg: '#E46D9E',
    accentText: '#FFFFFF',
    panelBg: 'rgba(255, 255, 255, 0.36)',
    panelBorder: 'rgba(26, 45, 70, 0.14)',
    pillBg: 'rgba(26, 45, 70, 0.08)',
    pillActiveBg: '#E46D9E',
    pillActiveText: '#FFFFFF',
    dripColor: '#8FB8E3',
    isDark: false,
    floatingKind: 'cloud',
    defaultCrown: 'cloud-swirl',
    defaultStand: 'ceramic',
    defaultSweetness: 'classic',
    defaultLayers: [
      { category: 'sponge', materialId: 'madagascar-vanilla', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'compote', materialId: 'strawberry-coulis', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'cotton-berry-cream', diameter: 'md', thickness: 'classic', finish: 'smooth', drip: 'none', garnish: 'none' },
      { category: 'compote', materialId: 'strawberry-coulis', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'madagascar-vanilla', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'cotton-berry-cream', diameter: 'md', thickness: 'thin', finish: 'smooth', drip: 'pastel-glaze', garnish: 'none' },
    ],
  },
  {
    id: 'ube-moon',
    index: '05',
    subtitle: 'PURPLE YAM & COCONUT LAYER CAKE',
    name: 'Ube Moon',
    watermark: 'UBE',
    tagline: 'VIOLET, VELVET, RARE.',
    description:
      'Slow-cooked ube halaya layered through cloud-soft purple yam chiffon and toasted coconut chantilly with glossy violet glaze.',
    tags: ['UBE HALAYA', 'COCONUT CREAM', 'CHIFFON'],
    menuCategory: 'Cream',
    basePrice: 50,
    bgPrimary: '#653F9C',
    bgRadial: '#865CC2',
    bgDeep: '#452473',
    textPrimary: '#FBF7FF',
    textMuted: 'rgba(246, 238, 255, 0.78)',
    accentBg: '#F6EFFD',
    accentText: '#3A1B66',
    panelBg: 'rgba(42, 18, 78, 0.44)',
    panelBorder: 'rgba(242, 230, 255, 0.22)',
    pillBg: 'rgba(255, 255, 255, 0.12)',
    pillActiveBg: '#F6EFFD',
    pillActiveText: '#3A1B66',
    dripColor: '#502C85',
    isDark: true,
    floatingKind: 'ube',
    defaultCrown: 'ube-coconut',
    defaultStand: 'marble',
    defaultSweetness: 'classic',
    defaultLayers: [
      { category: 'crunch', materialId: 'biscoff-crumb', diameter: 'md', thickness: 'thin', finish: 'pressed', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'ube-chiffon', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'coconut-chantilly', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'ganache', materialId: 'ube-halaya', diameter: 'md', thickness: 'thin', finish: 'smooth', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'ube-chiffon', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'coconut-chantilly', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'ube-velvet', garnish: 'none' },
    ],
  },
  {
    id: 'blackout-malt',
    index: '06',
    subtitle: 'NINE-LAYER DARK CACAO GRAND TOWER',
    name: 'Blackout Malt',
    watermark: 'BLACKOUT',
    tagline: 'LIGHTS OUT. FORKS IN.',
    description:
      'Our flagship nine-layer showstopper: dark Valrhona sponge, malted mousse, praline crunch, and mirror-gloss obsidian ganache.',
    tags: ['9 LAYERS', 'VALRHONA 70%', 'MALTED MOUSSE'],
    menuCategory: 'Cocoa',
    basePrice: 68,
    bgPrimary: '#131012',
    bgRadial: '#272025',
    bgDeep: '#090708',
    textPrimary: '#F7F1E7',
    textMuted: 'rgba(247, 241, 231, 0.72)',
    accentBg: '#F5EDE0',
    accentText: '#141012',
    panelBg: 'rgba(28, 23, 27, 0.72)',
    panelBorder: 'rgba(245, 237, 224, 0.18)',
    pillBg: 'rgba(245, 237, 224, 0.1)',
    pillActiveBg: '#F5EDE0',
    pillActiveText: '#141012',
    dripColor: '#131012',
    isDark: true,
    floatingKind: 'cocoa',
    defaultCrown: 'cookie-crown',
    defaultStand: 'obsidian',
    defaultSweetness: 'indulgent',
    defaultLayers: [
      { category: 'crunch', materialId: 'cocoa-cookie-crush', diameter: 'md', thickness: 'thin', finish: 'pressed', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'valrhona-cacao', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'malted-cream', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'valrhona-cacao', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'crunch', materialId: 'hazelnut-feuilletine', diameter: 'md', thickness: 'thin', finish: 'pressed', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'whipped-mascarpone', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'sponge', materialId: 'valrhona-cacao', diameter: 'md', thickness: 'classic', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'cream', materialId: 'malted-cream', diameter: 'md', thickness: 'thin', finish: 'naked', drip: 'none', garnish: 'none' },
      { category: 'ganache', materialId: 'obsidian-ganache', diameter: 'md', thickness: 'thin', finish: 'glossy', drip: 'dark-ganache', garnish: 'none' },
    ],
  },
];

export const INGREDIENT_STORIES: IngredientStory[] = [
  {
    id: 'ing-cherry',
    index: '01',
    title: 'DARK SWEET CHERRIES',
    description: 'Picked dark, pitted by hand, simmered into ruby compote.',
    bgColor: '#7C202E',
    textColor: '#FFF4F2',
    materialId: 'dark-cherry-compote',
    category: 'compote',
    kind: 'cherry',
  },
  {
    id: 'ing-pistachio',
    index: '02',
    title: 'ROASTED PISTACHIOS',
    description: 'Roasted low and slow, stone-ground into emerald butter.',
    bgColor: '#A8BC86',
    textColor: '#1E2714',
    materialId: 'bronte-pistachio',
    category: 'sponge',
    kind: 'pistachio',
  },
  {
    id: 'ing-banana',
    index: '03',
    title: 'FRECKLED BANANAS',
    description: 'Ripened on the counter, caramelized in burnt butter.',
    bgColor: '#E6C865',
    textColor: '#2B200B',
    materialId: 'caramel-banana',
    category: 'sponge',
    kind: 'banana',
  },
  {
    id: 'ing-cream',
    index: '04',
    title: 'WHIPPED MASCARPONE',
    description: 'Cold-whipped to soft ribbons, never stabilized from a tub.',
    bgColor: '#A6C8EB',
    textColor: '#182C44',
    materialId: 'cotton-berry-cream',
    category: 'cream',
    kind: 'cloud',
  },
  {
    id: 'ing-ube',
    index: '05',
    title: 'PURPLE YAM HALAYA',
    description: 'Cooked down for hours with coconut cream into velvet ube.',
    bgColor: '#66409E',
    textColor: '#FAF5FF',
    materialId: 'ube-halaya',
    category: 'ganache',
    kind: 'ube',
  },
  {
    id: 'ing-cocoa',
    index: '06',
    title: 'VALRHONA DARK COCOA',
    description: 'Baked dark in-house, tempered glossy for every layer.',
    bgColor: '#151216',
    textColor: '#F6EFE6',
    materialId: 'valrhona-cacao',
    category: 'sponge',
    kind: 'cocoa',
  },
];

export function createLayerId(): string {
  return `layer-${Math.random().toString(36).slice(2, 9)}`;
}

export function hydrateThemeLayers(theme: CakeTheme): CakeLayerConfig[] {
  return theme.defaultLayers.map((layer) => ({
    ...layer,
    id: createLayerId(),
  }));
}

export function calculateCakePrice(
  layers: CakeLayerConfig[],
  crown: CakeCrown
): number {
  const baseCraft = 16;
  const layersCost = layers.reduce((sum, l) => {
    const mat = MATERIAL_BY_ID[l.materialId];
    const diam = DIAMETER_OPTIONS.find((d) => d.id === l.diameter);
    const thick = THICKNESS_OPTIONS.find((t) => t.id === l.thickness);
    const fin = FINISH_OPTIONS.find((f) => f.id === l.finish);
    const drp = DRIP_OPTIONS.find((d) => d.id === l.drip);
    const gar = GARNISH_OPTIONS.find((g) => g.id === l.garnish);
    return (
      sum +
      (mat?.priceDelta ?? 4) +
      (diam?.priceDelta ?? 0) +
      (thick?.priceDelta ?? 0) +
      (fin?.priceDelta ?? 0) +
      (drp?.priceDelta ?? 0) +
      (gar?.priceDelta ?? 0)
    );
  }, 0);
  const crownCost = CROWN_OPTIONS.find((c) => c.id === crown)?.priceDelta ?? 4;
  return Math.round((baseCraft + layersCost + crownCost) * 2) / 2;
}
