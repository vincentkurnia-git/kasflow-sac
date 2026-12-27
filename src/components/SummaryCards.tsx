import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react';
import type { NeedsVsWantsSummary } from '../types/finance';
import {
  formatRupiah,
  formatShortMonthLabel,
  getPreviousMonthKey,
} from '../utils/financeAnalytics';

interface SummaryCardsProps {
  activeMonth: string;
  currentTotal: number;
  previousTotal: number;
  deltaPercentage: number | null;
  dailyAverage: number;
  activeDaysCount: number;
  transactionCount: number;
  needsVsWants: NeedsVsWantsSummary;
  onViewAllTransactions: () => void;
}

export function SummaryCards({
  activeMonth,
  currentTotal,
  previousTotal,
  deltaPercentage,
  dailyAverage,
  activeDaysCount,
  transactionCount,
  needsVsWants,
  onViewAllTransactions,
}: SummaryCardsProps) {
  const prevKey = getPreviousMonthKey(activeMonth);
  const prevMonthShort = `${formatShortMonthLabel(prevKey)} ${prevKey.slice(0, 4)}`;

  const renderDelta = () => {
    if (deltaPercentage === null || previousTotal === 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
          <Minus className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Belum ada {prevMonthShort}</span>
        </span>
      );
    }

    const isUp = deltaPercentage > 0;
    const isFlat = deltaPercentage === 0;
    const absPct = Math.abs(deltaPercentage).toFixed(1).replace('.', ',');

    if (isFlat) {
      return (
        <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight">
          <Minus className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Sama dr {prevMonthShort}</span>
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums leading-tight ${
          isUp
            ? 'text-amber-700 dark:text-amber-400'
            : 'text-emerald-700 dark:text-emerald-400'
        }`}
      >
        {isUp ? (
          <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
        ) : (
          <ArrowDownRight className="w-3 h-3 shrink-0" aria-hidden="true" />
        )}
        <span>
          {isUp ? `+${absPct}%` : `-${absPct}%`} dr {prevMonthShort}
        </span>
      </span>
    );
  };

  return (
    <section
      aria-label="Ringkasan angka utama"
      className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5"
    >
      {/* Card 1: Total Pengeluaran */}
      <div className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 flex flex-col justify-between gap-0.5 min-w-0">
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
          Total Pengeluaran
        </p>
        <p
          data-testid="kpi-total-spending"
          className="font-display text-[15px] sm:text-base lg:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap mt-0.5"
        >
          {formatRupiah(currentTotal)}
        </p>
        <div className="mt-0.5">{renderDelta()}</div>
      </div>

      {/* Card 2: Rata-rata Harian */}
      <div className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 flex flex-col justify-between gap-0.5 min-w-0">
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
          Rata-rata / Hari Aktif
        </p>
        <p className="font-display text-[15px] sm:text-base lg:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap mt-0.5">
          {formatRupiah(dailyAverage)}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight">
          Di {activeDaysCount} hari bulan ini
        </p>
      </div>

      {/* Card 3: Porsi Kebutuhan vs Keinginan */}
      <div className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 flex flex-col justify-between gap-0.5 min-w-0">
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
          Porsi Kebutuhan
        </p>
        <p className="font-display text-[15px] sm:text-base lg:text-lg font-bold tracking-tight text-teal-700 dark:text-teal-300 tabular-nums whitespace-nowrap mt-0.5">
          {needsVsWants.needsPercentage.toFixed(1).replace('.', ',')}%
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight">
          {needsVsWants.unclassifiedCount > 0
            ? `${needsVsWants.unclassifiedCount} belum dipilih`
            : `Keinginan ${needsVsWants.wantsPercentage.toFixed(1).replace('.', ',')}%`}
        </p>
      </div>

      {/* Card 4: Jumlah Transaksi */}
      <div className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 px-3 py-2.5 flex flex-col justify-between gap-0.5 min-w-0">
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
          Jumlah Transaksi
        </p>
        <p
          data-testid="kpi-tx-count"
          className="font-display text-[15px] sm:text-base lg:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap mt-0.5"
        >
          {transactionCount} transaksi
        </p>
        <button
          type="button"
          onClick={onViewAllTransactions}
          className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 transition-colors cursor-pointer self-start focus-visible:outline-none focus-visible:underline"
        >
          <span>Lihat semua</span>
          <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
