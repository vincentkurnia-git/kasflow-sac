import type {
  CategoryColorKey,
  CategoryIconKey,
  CategoryId,
  CategoryMeta,
  CustomCategoryInput,
} from '../types/finance';

export interface CategoryColorPreset {
  key: CategoryColorKey;
  label: string;
  accentHex: string;
  barClass: string;
  iconBgClass: string;
  iconTextClass: string;
  dotClass: string;
}

export const CATEGORY_COLOR_PRESETS: CategoryColorPreset[] = [
  {
    key: 'teal',
    label: 'Tosca',
    accentHex: '#0891B2',
    barClass: 'bg-cyan-500 dark:bg-cyan-400',
    iconBgClass: 'bg-cyan-500/10 dark:bg-cyan-400/15',
    iconTextClass: 'text-cyan-700 dark:text-cyan-300',
    dotClass: 'bg-cyan-500',
  },
  {
    key: 'blue',
    label: 'Biru',
    accentHex: '#2563EB',
    barClass: 'bg-blue-500 dark:bg-blue-400',
    iconBgClass: 'bg-blue-500/10 dark:bg-blue-400/15',
    iconTextClass: 'text-blue-700 dark:text-blue-300',
    dotClass: 'bg-blue-500',
  },
  {
    key: 'emerald',
    label: 'Hijau',
    accentHex: '#059669',
    barClass: 'bg-emerald-500 dark:bg-emerald-400',
    iconBgClass: 'bg-emerald-500/10 dark:bg-emerald-400/15',
    iconTextClass: 'text-emerald-700 dark:text-emerald-300',
    dotClass: 'bg-emerald-500',
  },
  {
    key: 'amber',
    label: 'Kuning',
    accentHex: '#D97706',
    barClass: 'bg-amber-500 dark:bg-amber-400',
    iconBgClass: 'bg-amber-500/10 dark:bg-amber-400/15',
    iconTextClass: 'text-amber-700 dark:text-amber-300',
    dotClass: 'bg-amber-500',
  },
  {
    key: 'orange',
    label: 'Oranye',
    accentHex: '#EA580C',
    barClass: 'bg-orange-500 dark:bg-orange-400',
    iconBgClass: 'bg-orange-500/10 dark:bg-orange-400/15',
    iconTextClass: 'text-orange-700 dark:text-orange-300',
    dotClass: 'bg-orange-500',
  },
  {
    key: 'rose',
    label: 'Merah Muda',
    accentHex: '#E11D48',
    barClass: 'bg-rose-500 dark:bg-rose-400',
    iconBgClass: 'bg-rose-500/10 dark:bg-rose-400/15',
    iconTextClass: 'text-rose-700 dark:text-rose-300',
    dotClass: 'bg-rose-500',
  },
  {
    key: 'violet',
    label: 'Ungu',
    accentHex: '#7C3AED',
    barClass: 'bg-violet-500 dark:bg-violet-400',
    iconBgClass: 'bg-violet-500/10 dark:bg-violet-400/15',
    iconTextClass: 'text-violet-700 dark:text-violet-300',
    dotClass: 'bg-violet-500',
  },
  {
    key: 'slate',
    label: 'Abu-abu',
    accentHex: '#475569',
    barClass: 'bg-slate-500 dark:bg-slate-400',
    iconBgClass: 'bg-slate-500/10 dark:bg-slate-400/15',
    iconTextClass: 'text-slate-700 dark:text-slate-300',
    dotClass: 'bg-slate-500',
  },
];

export const CUSTOM_ICON_OPTIONS: { key: CategoryIconKey; label: string }[] = [
  { key: 'tag', label: 'Umum' },
  { key: 'gift', label: 'Hadiah / Donasi' },
  { key: 'paw_print', label: 'Hewan Peliharaan' },
  { key: 'plane', label: 'Liburan / Travel' },
  { key: 'shirt', label: 'Pakaian / Fashion' },
  { key: 'smartphone', label: 'Gadget / Pulsa' },
  { key: 'briefcase', label: 'Kerja / Bisnis' },
  { key: 'coffee', label: 'Ngopi / Jajan' },
  { key: 'piggy_bank', label: 'Tabungan / Investasi' },
  { key: 'sparkles', label: 'Perawatan / Hobi' },
];

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    id: 'makanan',
    label: 'Makanan & Minuman',
    shortLabel: 'Makanan',
    defaultType: 'kebutuhan',
    iconKey: 'utensils',
    colorKey: 'teal',
    accentHex: '#0D9488',
    barClass: 'bg-teal-500 dark:bg-teal-400',
    iconBgClass: 'bg-teal-500/10 dark:bg-teal-400/15',
    iconTextClass: 'text-teal-700 dark:text-teal-300',
  },
  {
    id: 'tempat_tinggal',
    label: 'Tempat Tinggal',
    shortLabel: 'Hunian',
    defaultType: 'kebutuhan',
    iconKey: 'home',
    colorKey: 'blue',
    accentHex: '#2563EB',
    barClass: 'bg-blue-500 dark:bg-blue-400',
    iconBgClass: 'bg-blue-500/10 dark:bg-blue-400/15',
    iconTextClass: 'text-blue-700 dark:text-blue-300',
  },
  {
    id: 'belanja_harian',
    label: 'Belanja Harian',
    shortLabel: 'Belanja',
    defaultType: 'kebutuhan',
    iconKey: 'shopping_bag',
    colorKey: 'emerald',
    accentHex: '#059669',
    barClass: 'bg-emerald-500 dark:bg-emerald-400',
    iconBgClass: 'bg-emerald-500/10 dark:bg-emerald-400/15',
    iconTextClass: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'tagihan',
    label: 'Tagihan & Utilitas',
    shortLabel: 'Tagihan',
    defaultType: 'kebutuhan',
    iconKey: 'receipt',
    colorKey: 'amber',
    accentHex: '#D97706',
    barClass: 'bg-amber-500 dark:bg-amber-400',
    iconBgClass: 'bg-amber-500/10 dark:bg-amber-400/15',
    iconTextClass: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'transportasi',
    label: 'Transportasi',
    shortLabel: 'Transport',
    defaultType: 'kebutuhan',
    iconKey: 'car',
    colorKey: 'sky',
    accentHex: '#0284C7',
    barClass: 'bg-sky-500 dark:bg-sky-400',
    iconBgClass: 'bg-sky-500/10 dark:bg-sky-400/15',
    iconTextClass: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'hiburan',
    label: 'Hiburan & Gaya Hidup',
    shortLabel: 'Hiburan',
    defaultType: 'keinginan',
    iconKey: 'film',
    colorKey: 'orange',
    accentHex: '#EA580C',
    barClass: 'bg-orange-500 dark:bg-orange-400',
    iconBgClass: 'bg-orange-500/10 dark:bg-orange-400/15',
    iconTextClass: 'text-orange-700 dark:text-orange-300',
  },
  {
    id: 'kesehatan',
    label: 'Kesehatan',
    shortLabel: 'Kesehatan',
    defaultType: 'kebutuhan',
    iconKey: 'heart_pulse',
    colorKey: 'rose',
    accentHex: '#E11D48',
    barClass: 'bg-rose-500 dark:bg-rose-400',
    iconBgClass: 'bg-rose-500/10 dark:bg-rose-400/15',
    iconTextClass: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'pendidikan',
    label: 'Pendidikan & Buku',
    shortLabel: 'Pendidikan',
    defaultType: 'kebutuhan',
    iconKey: 'book_open',
    colorKey: 'indigo',
    accentHex: '#4F46E5',
    barClass: 'bg-indigo-500 dark:bg-indigo-400',
    iconBgClass: 'bg-indigo-500/10 dark:bg-indigo-400/15',
    iconTextClass: 'text-indigo-700 dark:text-indigo-300',
  },
];

export const FALLBACK_CATEGORY_META: CategoryMeta = {
  id: 'lainnya',
  label: 'Lainnya',
  shortLabel: 'Lainnya',
  defaultType: 'belum_ditentukan',
  iconKey: 'tag',
  colorKey: 'slate',
  accentHex: '#475569',
  barClass: 'bg-slate-500 dark:bg-slate-400',
  iconBgClass: 'bg-slate-500/10 dark:bg-slate-400/15',
  iconTextClass: 'text-slate-700 dark:text-slate-300',
};

export function buildCategoryMap(categories: CategoryMeta[]): Record<CategoryId, CategoryMeta> {
  return categories.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<CategoryId, CategoryMeta>
  );
}

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = buildCategoryMap(CATEGORY_LIST);

export function getCategoryMeta(
  categoryId: CategoryId,
  categoryMap: Record<CategoryId, CategoryMeta> = CATEGORY_MAP
): CategoryMeta {
  return categoryMap[categoryId] ?? CATEGORY_MAP[categoryId] ?? FALLBACK_CATEGORY_META;
}

function buildShortLabel(label: string): string {
  const trimmed = label.trim();
  if (trimmed.length <= 12) return trimmed;
  const firstWord = trimmed.split(/\s+/)[0] ?? trimmed;
  if (firstWord.length >= 3 && firstWord.length <= 12) return firstWord;
  return trimmed.slice(0, 11).trim();
}

function slugifyCategoryName(label: string): string {
  const slug = label
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '_')
    .slice(0, 24);
  return slug || 'kategori';
}

export function createCustomCategory(
  input: CustomCategoryInput,
  existingCategories: CategoryMeta[]
): { ok: true; category: CategoryMeta } | { ok: false; error: string } {
  const trimmedLabel = input.label.trim().replace(/\s+/g, ' ');
  if (trimmedLabel.length < 2) {
    return { ok: false, error: 'Nama kategori minimal 2 karakter.' };
  }
  if (trimmedLabel.length > 32) {
    return { ok: false, error: 'Nama kategori maksimal 32 karakter.' };
  }

  const normalized = trimmedLabel.toLowerCase();
  const isDuplicate = existingCategories.some(
    (cat) => cat.label.trim().toLowerCase() === normalized
  );
  if (isDuplicate) {
    return { ok: false, error: `Kategori "${trimmedLabel}" sudah ada.` };
  }

  const preset =
    CATEGORY_COLOR_PRESETS.find((p) => p.key === input.colorKey) ?? CATEGORY_COLOR_PRESETS[6];

  const baseId = `custom_${slugifyCategoryName(trimmedLabel)}`;
  let id = baseId;
  let suffix = 2;
  const existingIds = new Set(existingCategories.map((c) => c.id));
  while (existingIds.has(id)) {
    id = `${baseId}_${suffix}`;
    suffix += 1;
  }

  const category: CategoryMeta = {
    id,
    label: trimmedLabel,
    shortLabel: buildShortLabel(trimmedLabel),
    defaultType: input.defaultType,
    iconKey: input.iconKey,
    colorKey: preset.key,
    accentHex: preset.accentHex,
    barClass: preset.barClass,
    iconBgClass: preset.iconBgClass,
    iconTextClass: preset.iconTextClass,
    isCustom: true,
  };

  return { ok: true, category };
}
