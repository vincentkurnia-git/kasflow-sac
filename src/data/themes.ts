export type ColorPaletteId = 'teal' | 'ocean' | 'sage' | 'violet' | 'terracotta';

export interface ColorPaletteOption {
  id: ColorPaletteId;
  label: string;
  description: string;
  swatchPrimary: string;
  swatchLight: string;
  swatchSoft: string;
}

export const COLOR_PALETTES: ColorPaletteOption[] = [
  {
    id: 'teal',
    label: 'Tosca Tenang',
    description: 'Bawaan Kasflow yang sejuk & bersih',
    swatchPrimary: '#0D9488',
    swatchLight: '#2DD4BF',
    swatchSoft: '#CCFBF1',
  },
  {
    id: 'ocean',
    label: 'Biru Laut',
    description: 'Profesional & segar dipandang',
    swatchPrimary: '#2563EB',
    swatchLight: '#60A5FA',
    swatchSoft: '#DBEAFE',
  },
  {
    id: 'sage',
    label: 'Hijau Sage',
    description: 'Alami, lembut, dan menenangkan',
    swatchPrimary: '#059669',
    swatchLight: '#34D399',
    swatchSoft: '#D1FAE5',
  },
  {
    id: 'violet',
    label: 'Ungu Lavender',
    description: 'Modern dengan aksen ungu lembut',
    swatchPrimary: '#7C3AED',
    swatchLight: '#A78BFA',
    swatchSoft: '#EDE9FE',
  },
  {
    id: 'terracotta',
    label: 'Koral Hangat',
    description: 'Hangat & ramah untuk catatan harian',
    swatchPrimary: '#E11D48',
    swatchLight: '#FB7185',
    swatchSoft: '#FFE4E6',
  },
];

export const DEFAULT_COLOR_PALETTE: ColorPaletteId = 'teal';

export function isValidColorPalette(value: unknown): value is ColorPaletteId {
  return COLOR_PALETTES.some((p) => p.id === value);
}
