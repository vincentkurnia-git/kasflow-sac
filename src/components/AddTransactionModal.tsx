import { Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CATEGORY_COLOR_PRESETS,
  CUSTOM_ICON_OPTIONS,
  getCategoryMeta,
} from '../data/categories';
import type {
  CategoryColorKey,
  CategoryIconKey,
  CategoryId,
  CategoryMeta,
  CustomCategoryInput,
  SpendingType,
  Transaction,
  TransactionInput,
} from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface AddTransactionModalProps {
  isOpen: boolean;
  defaultDate: string;
  editingTransaction?: Transaction | null;
  categories: CategoryMeta[];
  categoryMap: Record<CategoryId, CategoryMeta>;
  onClose: () => void;
  onSubmit: (
    input: TransactionInput,
    editingId?: string
  ) => { ok: true } | { ok: false; errors: Record<string, string> };
  onAddCategory: (
    input: CustomCategoryInput
  ) => { ok: true; category: CategoryMeta } | { ok: false; error: string };
  onDelete?: (id: string) => void;
}

export function AddTransactionModal({
  isOpen,
  defaultDate,
  editingTransaction = null,
  categories,
  categoryMap,
  onClose,
  onSubmit,
  onAddCategory,
  onDelete,
}: AddTransactionModalProps) {
  const isEditing = Boolean(editingTransaction);

  const [title, setTitle] = useState('');
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [category, setCategory] = useState<CategoryId>('makanan');
  const [type, setType] = useState<SpendingType>('kebutuhan');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Inline quick-add custom category state
  const [showQuickAddCategory, setShowQuickAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<CategoryIconKey>('tag');
  const [newCatColor, setNewCatColor] = useState<CategoryColorKey>('violet');
  const [newCatError, setNewCatError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setTitle(editingTransaction.title);
      setMerchant(editingTransaction.merchant);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setType(editingTransaction.type);
      setNote(editingTransaction.note ?? '');
    } else {
      setTitle('');
      setMerchant('');
      setAmount('');
      setDate(defaultDate);
      setCategory('makanan');
      setType('kebutuhan');
      setNote('');
    }
    setErrors({});
    setConfirmingDelete(false);
    setShowQuickAddCategory(false);
    setNewCatName('');
    setNewCatIcon('tag');
    setNewCatColor('violet');
    setNewCatError(null);
  }, [isOpen, defaultDate, editingTransaction]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCategoryChange = (nextCategory: CategoryId) => {
    setCategory(nextCategory);
    if (!isEditing) {
      const meta = getCategoryMeta(nextCategory, categoryMap);
      setType(meta.defaultType);
    }
  };

  const handleQuickAddCategory = () => {
    const result = onAddCategory({
      label: newCatName,
      defaultType: type,
      iconKey: newCatIcon,
      colorKey: newCatColor,
    });
    if (result.ok) {
      setCategory(result.category.id);
      setShowQuickAddCategory(false);
      setNewCatName('');
      setNewCatError(null);
    } else {
      setNewCatError(result.error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onSubmit(
      {
        title,
        merchant,
        amount,
        date,
        category,
        type,
        note,
      },
      editingTransaction?.id
    );

    if (result.ok) {
      setErrors({});
      onClose();
    } else {
      setErrors(result.errors);
    }
  };

  const quickColorPreset =
    CATEGORY_COLOR_PRESETS.find((c) => c.key === newCatColor) ?? CATEGORY_COLOR_PRESETS[6];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-tx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#141D26] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2
              id="add-tx-modal-title"
              className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50"
            >
              {isEditing ? 'Edit Transaksi' : 'Catat Pengeluaran Baru'}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEditing
                ? 'Perbarui detail transaksi. Semua grafik dan ringkasan akan ikut diperbarui.'
                : 'Data akan langsung tersimpan dan memperbarui seluruh grafik.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela transaksi"
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-title"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Nama Pengeluaran
              </label>
              <input
                id="tx-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Makan Siang"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              />
              {errors.title && (
                <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-merchant"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Merchant / Tempat
              </label>
              <input
                id="tx-merchant"
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="Contoh: Superindo"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              />
              {errors.merchant && (
                <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                  {errors.merchant}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-amount"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Nominal (Rp)
              </label>
              <input
                id="tx-amount"
                type="number"
                inputMode="numeric"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="50000"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              />
              {errors.amount && (
                <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              />
              {errors.date && (
                <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="tx-category"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Kategori
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickAddCategory((prev) => !prev);
                    setNewCatError(null);
                  }}
                  aria-expanded={showQuickAddCategory}
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300 hover:underline cursor-pointer"
                >
                  {showQuickAddCategory ? (
                    <X className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Plus className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{showQuickAddCategory ? 'Tutup' : 'Kategori Baru'}</span>
                </button>
              </div>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-note"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Catatan Singkat (Opsional)
              </label>
              <input
                id="tx-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Belanja mingguan dapur"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
              />
            </div>
          </div>

          {/* Inline Quick-Add Custom Category Box */}
          {showQuickAddCategory && (
            <div
              data-testid="inline-add-category-box"
              className="rounded-xl bg-slate-50/90 dark:bg-[#0F161E]/90 border border-teal-200/80 dark:border-teal-900/70 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Tambah Kategori Manual
                </p>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Otomatis terpilih setelah disimpan
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${quickColorPreset.iconBgClass} ${quickColorPreset.iconTextClass}`}
                  aria-hidden="true"
                >
                  <CategoryIcon iconKey={newCatIcon} className="w-3.5 h-3.5" />
                </span>
                <input
                  id="inline-new-category-name"
                  type="text"
                  value={newCatName}
                  onChange={(e) => {
                    setNewCatName(e.target.value);
                    if (newCatError) setNewCatError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleQuickAddCategory();
                    }
                  }}
                  placeholder="Nama kategori, mis. Hewan Peliharaan"
                  aria-label="Nama kategori baru"
                  maxLength={32}
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141D26] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
                />
                <button
                  type="button"
                  onClick={handleQuickAddCategory}
                  className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Tambah
                </button>
              </div>

              {newCatError && (
                <p className="text-[11px] text-rose-600 dark:text-rose-400">
                  {newCatError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1 flex-wrap">
                  {CUSTOM_ICON_OPTIONS.slice(0, 8).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setNewCatIcon(opt.key)}
                      title={opt.label}
                      aria-label={`Ikon ${opt.label}`}
                      aria-pressed={newCatIcon === opt.key}
                      className={`w-6 h-6 rounded-md flex items-center justify-center border transition-colors cursor-pointer ${
                        newCatIcon === opt.key
                          ? `${quickColorPreset.iconBgClass} ${quickColorPreset.iconTextClass} border-teal-500/60`
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#141D26] text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <CategoryIcon iconKey={opt.key} className="w-3 h-3" />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {CATEGORY_COLOR_PRESETS.slice(0, 7).map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setNewCatColor(preset.key)}
                      aria-label={`Warna ${preset.label}`}
                      aria-pressed={newCatColor === preset.key}
                      className={`w-4 h-4 rounded-full ${preset.dotClass} cursor-pointer ${
                        newCatColor === preset.key
                          ? 'ring-2 ring-offset-1 ring-teal-600 dark:ring-teal-400 dark:ring-offset-[#0F161E]'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Jenis Pengeluaran
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0F161E] border border-slate-200/70 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setType('kebutuhan')}
                aria-pressed={type === 'kebutuhan'}
                className={`py-1.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  type === 'kebutuhan'
                    ? 'bg-white dark:bg-[#1D2A38] text-teal-700 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Kebutuhan
              </button>
              <button
                type="button"
                onClick={() => setType('keinginan')}
                aria-pressed={type === 'keinginan'}
                className={`py-1.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  type === 'keinginan'
                    ? 'bg-white dark:bg-[#1D2A38] text-amber-700 dark:text-amber-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Keinginan
              </button>
              <button
                type="button"
                onClick={() => setType('belum_ditentukan')}
                aria-pressed={type === 'belum_ditentukan'}
                className={`py-1.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  type === 'belum_ditentukan'
                    ? 'bg-white dark:bg-[#1D2A38] text-slate-800 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Belum Dipilih
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {isEditing && editingTransaction && onDelete ? (
              confirmingDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(editingTransaction.id);
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-3 py-1.5 text-xs font-medium rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-teal-600 hover:bg-teal-700 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isEditing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
