export interface IpodFinishPreset {
  id: string;
  label: string;
  swatch: string;      // CSS swatch preview hex
  shellHex: string;    // Anodized aluminum base color
  roughness: number;   // Satin anodized roughness
  wheelLight: boolean; // false = matte black wheel, true = classic matte white wheel
}

export const IPOD_FINISHES: IpodFinishPreset[] = [
  {
    id: 'space-gray',
    label: 'Space Gray',
    swatch: '#575a60',
    shellHex: '#84868a', // linear ~0.23, matches dark anodized Space Gray
    roughness: 0.40,
    wheelLight: false,
  },
  {
    id: 'silver',
    label: 'Silver',
    swatch: '#cfd3d9',
    shellHex: '#dcdfe4',
    roughness: 0.32,
    wheelLight: true,
  },
  {
    id: 'obsidian',
    label: 'Black',
    swatch: '#222428',
    shellHex: '#43454a',
    roughness: 0.41,
    wheelLight: false,
  },
  {
    id: 'product-red',
    label: 'Red',
    swatch: '#c42b33',
    shellHex: '#c8343b',
    roughness: 0.36,
    wheelLight: false,
  },
  {
    id: 'cobalt-blue',
    label: 'Blue',
    swatch: '#2e68ab',
    shellHex: '#3f7cc2',
    roughness: 0.36,
    wheelLight: true,
  },
  {
    id: 'sage-green',
    label: 'Green',
    swatch: '#4e9168',
    shellHex: '#63a67c',
    roughness: 0.36,
    wheelLight: true,
  },
  {
    id: 'champagne-gold',
    label: 'Gold',
    swatch: '#c4a66a',
    shellHex: '#d2b478',
    roughness: 0.34,
    wheelLight: true,
  },
];

export function getFinishPreset(id: string): IpodFinishPreset {
  return IPOD_FINISHES.find((f) => f.id === id) ?? IPOD_FINISHES[0];
}
