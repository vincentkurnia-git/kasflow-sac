import { Pencil, Store, TrendingUp } from 'lucide-react';
import { getCategoryMeta } from '../data/categories';
import type { CategoryId, CategoryMeta, MerchantSummary, Transaction } from '../types/finance';
import {
  formatIndonesianDate,
  formatRupiah,
  formatSpendingTypeLabel,
} from '../utils/financeAnalytics';
import { CategoryIcon } from './CategoryIcon';

interface TopRankingsProps {
  topMerchants: MerchantSummary[];
  topExpenses: Transaction[];
  categoryMap: Record<CategoryId, CategoryMeta>;
  onSearchMerchant: (merchant: string) => void;
  onEditTransaction: (tx: Transaction) => void;
}

export function TopRankings({
  topMerchants,
  topExpenses,
  categoryMap,
  onSearchMerchant,
  onEditTransaction,
}: TopRankingsProps) {
  const maxMerchantAmount = topMerchants[0]?.totalAmount ?? 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
      {/* Top 5 Merchant */}
      <section
        aria-labelledby="top-merchants-heading"
        className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Store className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            <h2
              id="top-merchants-heading"
              className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50"
            >
              Top 5 Merchant
            </h2>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
            Total terbesar
          </span>
        </div>

        {topMerchants.length === 0 ? (
          <p className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada data merchant bulan ini.
          </p>
        ) : (
          <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {topMerchants.map((item, idx) => {
              const catMeta = getCategoryMeta(item.primaryCategory, categoryMap);
              const barWidth = Math.max(
                8,
                Math.round((item.totalAmount / maxMerchantAmount) * 100)
              );

              return (
                <li key={item.merchant} className="py-1.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => onSearchMerchant(item.merchant)}
                    className="w-full text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="w-4 text-[11px] font-display font-bold text-slate-400 dark:text-slate-500 tabular-nums shrink-0 mt-0.5">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-snug">
                            {item.merchant}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight mt-0.5">
                            {item.count}x · {catMeta.shortLabel} ·{' '}
                            {item.percentageOfTotal.toFixed(1).replace('.', ',')}%
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap shrink-0">
                        {formatRupiah(item.totalAmount)}
                      </span>
                    </div>
                    <div className="mt-1 ml-6 h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${barWidth}%` }}
                        className="h-full rounded-full bg-teal-500/80 dark:bg-teal-400/80 transition-all duration-300"
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Top 5 Pengeluaran */}
      <section
        aria-labelledby="top-expenses-heading"
        className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <TrendingUp className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            <h2
              id="top-expenses-heading"
              className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50"
            >
              Top 5 Pengeluaran
            </h2>
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
            Klik untuk edit
          </span>
        </div>

        {topExpenses.length === 0 ? (
          <p className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada pengeluaran tercatat bulan ini.
          </p>
        ) : (
          <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {topExpenses.map((tx, idx) => {
              const catMeta = getCategoryMeta(tx.category, categoryMap);
              return (
                <li key={tx.id} className="py-1 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    aria-label={`Edit transaksi ${tx.title}`}
                    className="group w-full text-left py-1 px-1.5 -mx-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <span className="w-4 text-[11px] font-display font-bold text-slate-400 dark:text-slate-500 tabular-nums shrink-0 mt-0.5">
                        0{idx + 1}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${catMeta.iconBgClass} ${catMeta.iconTextClass}`}
                      >
                        <CategoryIcon category={tx.category} iconKey={catMeta.iconKey} className="w-3 h-3" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-snug">
                          <span>{tx.title}</span>
                          <Pencil
                            className="inline-block w-2.5 h-2.5 ml-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity align-middle"
                            aria-hidden="true"
                          />
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight mt-0.5">
                          {tx.merchant} · {formatIndonesianDate(tx.date)} ·{' '}
                          {formatSpendingTypeLabel(tx.type)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                      {formatRupiah(tx.amount)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
