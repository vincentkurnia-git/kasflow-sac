import { CheckCircle2, Heart, HelpCircle, Pencil, ShieldCheck } from 'lucide-react';
import { getCategoryMeta } from '../data/categories';
import type { CategoryId, CategoryMeta, Transaction } from '../types/finance';
import { formatIndonesianDate, formatRupiah } from '../utils/financeAnalytics';
import { CategoryIcon } from './CategoryIcon';

interface PendingReviewCardProps {
  transactions: Transaction[];
  categoryMap: Record<CategoryId, CategoryMeta>;
  onClassify: (tx: Transaction, type: 'kebutuhan' | 'keinginan') => void;
  onEditTransaction: (tx: Transaction) => void;
}

export function PendingReviewCard({
  transactions,
  categoryMap,
  onClassify,
  onEditTransaction,
}: PendingReviewCardProps) {
  const totalUnclassified = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <section
      id="perlu-dipilih"
      data-testid="pending-review-section"
      aria-labelledby="pending-review-heading"
      className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {transactions.length > 0 ? (
            <HelpCircle className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0"
              aria-hidden="true"
            />
          )}
          <h2
            id="pending-review-heading"
            className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50 leading-snug"
          >
            Perlu Dipilih: Kebutuhan atau Keinginan
          </h2>
        </div>

        {transactions.length > 0 && (
          <p
            data-testid="pending-review-count"
            className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums shrink-0"
          >
            {transactions.length} belum dipilih · {formatRupiah(totalUnclassified)}
          </p>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="py-2 px-2.5 rounded-lg bg-slate-50/70 dark:bg-[#111922] text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
          <CheckCircle2
            className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0"
            aria-hidden="true"
          />
          <span>Rapi! Tidak ada transaksi abu-abu yang tersisa di bulan ini.</span>
        </div>
      ) : (
        <ul
          data-testid="pending-review-list"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1.5 sm:gap-2"
        >
          {transactions.map((tx) => {
            const catMeta = getCategoryMeta(tx.category, categoryMap);
            return (
              <li
                key={tx.id}
                className="p-2 rounded-lg bg-slate-50/70 dark:bg-[#111922]/75 border border-slate-100 dark:border-slate-800/80 flex flex-col justify-between gap-1.5"
              >
                {/* Row 1: Icon + Clickable Title + Amount */}
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    aria-label={`Edit transaksi ${tx.title}`}
                    className="group flex items-start gap-2 min-w-0 flex-1 text-left rounded-md hover:text-teal-700 dark:hover:text-teal-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${catMeta.iconBgClass} ${catMeta.iconTextClass}`}
                    >
                      <CategoryIcon category={tx.category} iconKey={catMeta.iconKey} className="w-3 h-3" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-snug">
                        <span>{tx.title}</span>
                        <Pencil
                          className="inline-block w-2.5 h-2.5 ml-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity align-middle"
                          aria-hidden="true"
                        />
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight mt-0.5">
                        {tx.merchant} · {formatIndonesianDate(tx.date)}
                      </p>
                    </div>
                  </button>

                  <span className="text-xs font-bold text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap shrink-0">
                    {formatRupiah(tx.amount)}
                  </span>
                </div>

                {/* Row 2: One-click classification buttons */}
                <div className="flex items-center justify-end gap-1.5 pl-8">
                  <button
                    type="button"
                    onClick={() => onClassify(tx, 'kebutuhan')}
                    aria-label={`Tandai ${tx.title} sebagai Kebutuhan`}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-teal-200 dark:border-teal-800/80 bg-teal-50/70 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 hover:bg-teal-600 hover:text-white hover:border-teal-600 dark:hover:bg-teal-400 dark:hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                  >
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    <span>Kebutuhan</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onClassify(tx, 'keinginan')}
                    aria-label={`Tandai ${tx.title} sebagai Keinginan`}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-600 hover:text-white hover:border-amber-600 dark:hover:bg-amber-400 dark:hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <Heart className="w-3 h-3" aria-hidden="true" />
                    <span>Keinginan</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
