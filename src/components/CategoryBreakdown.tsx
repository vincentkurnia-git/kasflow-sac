import { ChevronRight, Plus } from 'lucide-react';
import { getCategoryMeta } from '../data/categories';
import type { CategoryBreakdownItem, CategoryId, CategoryMeta } from '../types/finance';
import { formatRupiah } from '../utils/financeAnalytics';
import { CategoryIcon } from './CategoryIcon';

interface CategoryBreakdownProps {
  items: CategoryBreakdownItem[];
  categoryMap: Record<CategoryId, CategoryMeta>;
  onSelectCategory: (category: CategoryId) => void;
  onOpenCategoryModal: () => void;
}

export function CategoryBreakdown({
  items,
  categoryMap,
  onSelectCategory,
  onOpenCategoryModal,
}: CategoryBreakdownProps) {
  return (
    <section
      aria-labelledby="category-breakdown-heading"
      className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2
            id="category-breakdown-heading"
            className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50"
          >
            Kategori Pengeluaran
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {items.length} kategori
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenCategoryModal}
          aria-label="Tambah kategori manual"
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#111922] text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 hover:border-teal-300 dark:hover:border-teal-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
        >
          <Plus className="w-3 h-3" aria-hidden="true" />
          <span>Kategori</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Belum ada pengeluaran tercatat untuk bulan ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2">
          {items.map((item) => {
            const meta = getCategoryMeta(item.category, categoryMap);
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className="group text-left p-2 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#111922]/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${meta.iconBgClass} ${meta.iconTextClass}`}
                    >
                      <CategoryIcon
                        category={item.category}
                        iconKey={meta.iconKey}
                        className="w-3.5 h-3.5"
                      />
                    </span>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight flex items-center gap-0.5 min-w-0">
                      <span>{item.label}</span>
                      <ChevronRight
                        className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        aria-hidden="true"
                      />
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums shrink-0">
                    {item.percentage.toFixed(1).replace('.', ',')}%
                  </span>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-slate-50 whitespace-nowrap">
                    {formatRupiah(item.amount)}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {item.count}x
                  </span>
                </div>

                {/* Slim Progress bar */}
                <div className="mt-1.5 h-1 w-full rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(4, item.percentage)}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
