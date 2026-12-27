import { Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CATEGORY_COLOR_PRESETS,
  CUSTOM_ICON_OPTIONS,
} from '../data/categories';
import type {
  CategoryColorKey,
  CategoryIconKey,
  CategoryMeta,
  CustomCategoryInput,
  SpendingType,
} from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface CategoryModalProps {
  isOpen: boolean;
  customCategories: CategoryMeta[];
  categoryUsageCounts: Record<string, number>;
  onClose: () => void;
  onAddCategory: (
    input: CustomCategoryInput
  ) => { ok: true; category: CategoryMeta } | { ok: false; error: string };
  onDeleteCategory: (id: string) => { ok: true } | { ok: false; error: string };
}

export function CategoryModal({
  isOpen,
  customCategories,
  categoryUsageCounts,
  onClose,
  onAddCategory,
  onDeleteCategory,
}: CategoryModalProps) {
  const [label, setLabel] = useState('');
  const [defaultType, setDefaultType] = useState<SpendingType>('kebutuhan');
  const [iconKey, setIconKey] = useState<CategoryIconKey>('tag');
  const [colorKey, setColorKey] = useState<CategoryColorKey>('violet');
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setLabel('');
    setDefaultType('kebutuhan');
    setIconKey('tag');
    setColorKey('violet');
    setError(null);
    setDeleteError(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeColorPreset =
    CATEGORY_COLOR_PRESETS.find((c) => c.key === colorKey) ?? CATEGORY_COLOR_PRESETS[6];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);
    const result = onAddCategory({
      label,
      defaultType,
      iconKey,
      colorKey,
    });
    if (result.ok) {
      setLabel('');
      setError(null);
    } else {
      setError(result.error);
    }
  };

  const handleDelete = (id: string) => {
    setError(null);
    const result = onDeleteCategory(id);
    if (!result.ok) {
      setDeleteError(result.error);
    } else {
      setDeleteError(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#141D26] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <div>
            <h2
              id="category-modal-title"
              className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50"
            >
              Tambah Kategori Manual
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Buat kategori sendiri jika belum tersedia di daftar bawaan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela kategori"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-4 space-y-3">
          {/* Nama Kategori + Live Preview */}
          <div>
            <label
              htmlFor="custom-category-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Nama Kategori
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${activeColorPreset.iconBgClass} ${activeColorPreset.iconTextClass}`}
                aria-hidden="true"
              >
                <CategoryIcon iconKey={iconKey} className="w-4 h-4" />
              </span>
              <input
                id="custom-category-name"
                type="text"
                value={label}
                onChange={(e) => {
                  setLabel(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Contoh: Donasi, Hewan Peliharaan, Hobi"
                maxLength={32}
                className="flex-1 min-w-0 px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              />
            </div>
            {error && (
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}
          </div>

          {/* Jenis Bawaan */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Jenis Bawaan
            </span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-[#0F161E] border border-slate-200/70 dark:border-slate-800">
              {(
                [
                  { value: 'kebutuhan', label: 'Kebutuhan' },
                  { value: 'keinginan', label: 'Keinginan' },
                  { value: 'belum_ditentukan', label: 'Belum Dipilih' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDefaultType(opt.value)}
                  aria-pressed={defaultType === opt.value}
                  className={`py-1.5 px-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    defaultType === opt.value
                      ? 'bg-white dark:bg-[#1D2A38] text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pilih Ikon */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Pilih Ikon
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {CUSTOM_ICON_OPTIONS.map((opt) => {
                const selected = iconKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIconKey(opt.key)}
                    title={opt.label}
                    aria-label={`Pilih ikon ${opt.label}`}
                    aria-pressed={selected}
                    className={`h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                      selected
                        ? `${activeColorPreset.iconBgClass} ${activeColorPreset.iconTextClass} border-teal-500/60 dark:border-teal-400/60`
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-[#0F161E] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <CategoryIcon iconKey={opt.key} className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pilih Warna */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Pilih Warna
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORY_COLOR_PRESETS.map((preset) => {
                const selected = colorKey === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => setColorKey(preset.key)}
                    aria-label={`Pilih warna ${preset.label}`}
                    aria-pressed={selected}
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-teal-600 dark:ring-teal-400 dark:ring-offset-[#141D26] scale-105'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full ${preset.dotClass}`} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Selesai
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simpan Kategori</span>
            </button>
          </div>
        </form>

        {/* Daftar Kategori Manual yang Sudah Ditambahkan */}
        {customCategories.length > 0 && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Kategori Manual Anda ({customCategories.length})
              </h3>
            </div>

            {deleteError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1.5 rounded-lg border border-rose-200/70 dark:border-rose-900/70">
                {deleteError}
              </p>
            )}

            <ul className="space-y-1 max-h-40 overflow-y-auto pr-0.5">
              {customCategories.map((cat) => {
                const count = categoryUsageCounts[cat.id] ?? 0;
                return (
                  <li
                    key={cat.id}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-slate-50/70 dark:bg-[#0F161E]/80 border border-slate-100 dark:border-slate-800/80"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${cat.iconBgClass} ${cat.iconTextClass}`}
                      >
                        <CategoryIcon category={cat.id} iconKey={cat.iconKey} className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight truncate">
                          {cat.label}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {count} transaksi
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      aria-label={`Hapus kategori ${cat.label}`}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
