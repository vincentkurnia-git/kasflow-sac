import { useState } from 'react';
import type { MonthlyBarPoint } from '../types/finance';
import { formatCompactRupiah, formatRupiah } from '../utils/financeAnalytics';

interface MonthlyBarChartProps {
  data: MonthlyBarPoint[];
  activeMonth: string;
  onSelectMonth: (monthKey: string) => void;
}

export function MonthlyBarChart({
  data,
  activeMonth,
  onSelectMonth,
}: MonthlyBarChartProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const maxAmount = data.reduce((max, d) => Math.max(max, d.totalAmount), 0);
  // Clean rounded upper bound divisible by 3 for crisp Y-axis ticks (e.g. 12jt, 8jt, 4jt, Rp 0)
  const yCeiling =
    maxAmount > 0 ? Math.ceil(maxAmount / 3_000_000) * 3_000_000 : 3_000_000;
  const yTicks = [
    yCeiling,
    Math.round((yCeiling * 2) / 3),
    Math.round(yCeiling / 3),
    0,
  ];

  const focusedPoint =
    data.find((d) => d.monthKey === (hoveredMonth ?? activeMonth)) ??
    data[data.length - 1];

  return (
    <section
      aria-labelledby="monthly-chart-heading"
      className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5 flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 mb-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2
            id="monthly-chart-heading"
            className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50"
          >
            Pengeluaran Per Bulan
          </h2>
          <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-slate-500">
            Klik batang untuk ganti bulan
          </span>
        </div>

        {focusedPoint && (
          <div className="flex items-baseline gap-1.5 shrink-0 tabular-nums">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {focusedPoint.fullLabel} ({focusedPoint.transactionCount}x)
            </span>
            <span className="font-display text-[13px] sm:text-sm font-bold text-slate-900 dark:text-slate-50">
              {formatRupiah(focusedPoint.totalAmount)}
            </span>
          </div>
        )}
      </div>

      {data.length === 0 ? (
        <div className="h-32 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
          Belum ada data pengeluaran bulanan.
        </div>
      ) : (
        <div className="relative flex gap-2 sm:gap-2.5 h-32 sm:h-36 pt-2">
          {/* Y-axis labels */}
          <div
            aria-hidden="true"
            className="flex flex-col justify-between pb-5 text-[10px] text-slate-400 dark:text-slate-500 tabular-nums select-none text-right w-8 sm:w-9 shrink-0"
          >
            {yTicks.map((tick) => (
              <span key={tick}>{tick === 0 ? 'Rp 0' : formatCompactRupiah(tick)}</span>
            ))}
          </div>

          {/* Plot Area */}
          <div className="relative flex-1 flex flex-col justify-end min-w-0">
            {/* Horizontal grid lines */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bottom-5 flex flex-col justify-between pointer-events-none"
            >
              {yTicks.map((tick) => (
                <div
                  key={tick}
                  className="w-full border-t border-dashed border-slate-200/80 dark:border-slate-800/90"
                />
              ))}
            </div>

            {/* Bars */}
            <div className="relative z-10 flex items-end justify-between gap-1.5 sm:gap-2.5 h-full">
              {data.map((point) => {
                const heightPct =
                  yCeiling > 0
                    ? Math.max(8, Math.round((point.totalAmount / yCeiling) * 100))
                    : 0;
                const isSelected = point.monthKey === activeMonth;
                const isHovered = point.monthKey === hoveredMonth;

                return (
                  <button
                    key={point.monthKey}
                    type="button"
                    onClick={() => onSelectMonth(point.monthKey)}
                    onMouseEnter={() => setHoveredMonth(point.monthKey)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    onFocus={() => setHoveredMonth(point.monthKey)}
                    onBlur={() => setHoveredMonth(null)}
                    aria-label={`${point.fullLabel}: ${formatRupiah(point.totalAmount)}`}
                    aria-pressed={isSelected}
                    className="group flex-1 min-w-0 h-full flex flex-col justify-end items-center focus-visible:outline-none cursor-pointer"
                  >
                    <div className="w-full flex-1 flex flex-col justify-end items-center pb-1">
                      <span
                        className={`text-[10px] font-medium tabular-nums mb-0.5 transition-colors whitespace-nowrap tracking-tight ${
                          isSelected || isHovered
                            ? 'text-teal-700 dark:text-teal-300 font-semibold'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {formatCompactRupiah(point.totalAmount)}
                      </span>
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[40px] rounded-t-md transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-teal-500 ${
                          isSelected
                            ? 'bg-teal-600 dark:bg-teal-400'
                            : isHovered
                            ? 'bg-teal-500/60 dark:bg-teal-400/50'
                            : 'bg-slate-200/90 dark:bg-slate-700/75'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[10px] sm:text-[11px] font-medium h-4 flex items-center transition-colors ${
                        isSelected
                          ? 'text-slate-900 dark:text-slate-50 font-semibold'
                          : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                      }`}
                    >
                      {point.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
