import { Pencil, Plus } from 'lucide-react';
import { getCategoryMeta } from '../data/categories';
import type { CalendarCell, CategoryId, CategoryMeta, Transaction } from '../types/finance';
import {
  formatCompactRupiah,
  formatIndonesianDate,
  formatMonthLabel,
  formatRupiah,
  formatSpendingTypeLabel,
} from '../utils/financeAnalytics';
import { CategoryIcon } from './CategoryIcon';

interface SpendingCalendarProps {
  activeMonth: string;
  cells: CalendarCell[];
  categoryMap: Record<CategoryId, CategoryMeta>;
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
  onAddForDate: (dateKey: string) => void;
  onEditTransaction: (tx: Transaction) => void;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getIntensityClasses(intensity: 0 | 1 | 2 | 3 | 4, isSelected: boolean): string {
  if (isSelected) {
    return 'bg-teal-600 dark:bg-teal-500 text-white dark:text-slate-950 border-teal-600 dark:border-teal-400';
  }
  switch (intensity) {
    case 4:
      return 'bg-teal-100/90 dark:bg-teal-900/50 border-teal-200 dark:border-teal-800 text-slate-900 dark:text-slate-50 hover:border-teal-400 dark:hover:border-teal-600';
    case 3:
      return 'bg-teal-50/90 dark:bg-teal-950/60 border-teal-200/70 dark:border-teal-900/70 text-slate-900 dark:text-slate-50 hover:border-teal-400 dark:hover:border-teal-700';
    case 2:
      return 'bg-slate-50 dark:bg-[#192430] border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-teal-400/70 dark:hover:border-teal-700';
    case 1:
      return 'bg-white dark:bg-[#141D26] border-slate-200/70 dark:border-slate-800/90 text-slate-800 dark:text-slate-100 hover:border-teal-400/70 dark:hover:border-teal-700';
    default:
      return 'bg-white/60 dark:bg-[#111922]/60 border-slate-100 dark:border-slate-800/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700';
  }
}

export function SpendingCalendar({
  activeMonth,
  cells,
  categoryMap,
  selectedDateKey,
  onSelectDate,
  onAddForDate,
  onEditTransaction,
}: SpendingCalendarProps) {
  const selectedCell =
    cells.find((c) => c.isCurrentMonth && c.dateKey === selectedDateKey) ??
    cells.find((c) => c.isCurrentMonth && c.totalAmount > 0) ??
    cells.find((c) => c.isCurrentMonth) ??
    null;

  return (
    <section
      aria-labelledby="calendar-heading"
      className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <h2
          id="calendar-heading"
          className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50"
        >
          Kalender Pengeluaran · {formatMonthLabel(activeMonth)}
        </h2>

        {/* Compact color intensity legend */}
        <div
          aria-hidden="true"
          className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 shrink-0"
        >
          <span>Ringan</span>
          <span className="w-2.5 h-2.5 rounded-xs bg-white dark:bg-[#141D26] border border-slate-200 dark:border-slate-700" />
          <span className="w-2.5 h-2.5 rounded-xs bg-slate-100 dark:bg-[#192430] border border-slate-200 dark:border-slate-700" />
          <span className="w-2.5 h-2.5 rounded-xs bg-teal-50 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800" />
          <span className="w-2.5 h-2.5 rounded-xs bg-teal-200/80 dark:bg-teal-800/70 border border-teal-300 dark:border-teal-700" />
          <span>Tinggi</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Calendar Grid */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          <div
            data-testid="spending-calendar-grid"
            className="grid grid-cols-7 gap-1"
          >
            {cells.map((cell) => {
              if (!cell.isCurrentMonth) {
                return (
                  <div
                    key={cell.dateKey}
                    aria-hidden="true"
                    className="min-h-[38px] sm:min-h-[44px] rounded-md p-1 bg-slate-50/50 dark:bg-[#0F161E]/40 text-slate-300 dark:text-slate-700 text-[10px] tabular-nums select-none"
                  >
                    {cell.dayNumber}
                  </div>
                );
              }

              const isSelected = selectedCell?.dateKey === cell.dateKey;
              const compactAmount = formatCompactRupiah(cell.totalAmount);

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => onSelectDate(cell.dateKey)}
                  aria-label={`Tanggal ${formatIndonesianDate(cell.dateKey)}, total ${formatRupiah(cell.totalAmount)}, ${cell.transactionCount} transaksi`}
                  aria-pressed={isSelected}
                  className={`min-h-[38px] sm:min-h-[44px] rounded-md border p-1 flex flex-col justify-between text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${getIntensityClasses(
                    cell.intensity,
                    isSelected
                  )}`}
                >
                  <div className="flex items-center justify-between gap-0.5 w-full">
                    <span className="text-[10px] sm:text-[11px] font-semibold tabular-nums leading-none">
                      {cell.dayNumber}
                    </span>
                    {cell.transactionCount > 0 && (
                      <span
                        className={`hidden sm:inline text-[9px] tabular-nums leading-none ${
                          isSelected
                            ? 'text-teal-50 dark:text-slate-900/80'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {cell.transactionCount}x
                      </span>
                    )}
                  </div>

                  <div className="w-full">
                    {cell.totalAmount > 0 ? (
                      <span
                        className={`block text-[9px] sm:text-[10px] font-semibold tabular-nums tracking-tight leading-tight whitespace-nowrap ${
                          isSelected
                            ? 'text-white dark:text-slate-950'
                            : 'text-teal-700 dark:text-teal-300'
                        }`}
                      >
                        {compactAmount}
                      </span>
                    ) : (
                      <span
                        className={`block text-[9px] leading-tight ${
                          isSelected
                            ? 'text-teal-100 dark:text-slate-800'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      >
                        —
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details Panel */}
        <div
          data-testid="calendar-day-detail"
          className="lg:col-span-4 lg:border-l lg:border-slate-100 lg:dark:border-slate-800/80 lg:pl-3 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800/80"
        >
          {selectedCell ? (
            <div>
              <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800/80">
                <h3 className="font-display text-xs sm:text-[13px] font-bold text-slate-900 dark:text-slate-50">
                  {formatIndonesianDate(selectedCell.dateKey)}
                </h3>
                <p className="font-display text-xs sm:text-[13px] font-bold text-teal-700 dark:text-teal-300 tabular-nums">
                  {formatRupiah(selectedCell.totalAmount)}
                </p>
              </div>

              {selectedCell.transactions.length === 0 ? (
                <div className="py-5 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tidak ada pengeluaran di tanggal ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => onAddForDate(selectedCell.dateKey)}
                    className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>Catat di tanggal ini</span>
                  </button>
                </div>
              ) : (
                <div className="mt-1.5">
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[210px] overflow-y-auto pr-0.5">
                    {selectedCell.transactions.map((tx) => {
                      const meta = getCategoryMeta(tx.category, categoryMap);
                      return (
                        <li key={tx.id} className="py-0.5">
                          <button
                            type="button"
                            onClick={() => onEditTransaction(tx)}
                            aria-label={`Edit transaksi ${tx.title}`}
                            className="group w-full text-left p-1.5 -mx-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <span
                                className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${meta.iconBgClass} ${meta.iconTextClass}`}
                              >
                                <CategoryIcon category={tx.category} iconKey={meta.iconKey} className="w-3 h-3" />
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-800 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-snug">
                                  <span>{tx.title}</span>
                                  <Pencil
                                    className="inline-block w-2.5 h-2.5 ml-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity align-middle"
                                    aria-hidden="true"
                                  />
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                                  {tx.merchant} · {formatSpendingTypeLabel(tx.type)}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap shrink-0">
                              {formatRupiah(tx.amount)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onAddForDate(selectedCell.dateKey)}
                    className="mt-2 w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>Tambah pengeluaran tanggal {selectedCell.dayNumber}</span>
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
