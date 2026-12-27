import { Heart, HelpCircle, ShieldCheck } from 'lucide-react';
import type { NeedsVsWantsSummary, SpendingType } from '../types/finance';
import { formatRupiah } from '../utils/financeAnalytics';

interface NeedsVsWantsCardProps {
  summary: NeedsVsWantsSummary;
  onSelectType: (type: SpendingType) => void;
}

export function NeedsVsWantsCard({ summary, onSelectType }: NeedsVsWantsCardProps) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const needsDash = (summary.needsPercentage / 100) * circumference;
  const wantsDash = (summary.wantsPercentage / 100) * circumference;
  const unclassifiedDash = Math.max(0, circumference - needsDash - wantsDash);

  const isHealthy = summary.wantsPercentage <= 35;

  return (
    <section
      aria-labelledby="needs-wants-heading"
      className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 p-3 sm:p-3.5 flex flex-col justify-between"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="needs-wants-heading"
          className="font-display text-[13px] sm:text-sm font-semibold text-slate-900 dark:text-slate-50"
        >
          Kebutuhan vs Keinginan
        </h2>
        <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
          Klik baris untuk detail
        </span>
      </div>

      {summary.totalAmount === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Belum ada transaksi pada bulan ini.
        </div>
      ) : (
        <div className="my-2 flex flex-row items-center gap-3">
          {/* Clean SVG Donut (Needs + Wants + Gray Unclassified) */}
          <div className="relative w-[84px] h-[84px] sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 144 144"
              className="w-full h-full -rotate-90"
              role="img"
              aria-label={`Kebutuhan ${summary.needsPercentage} persen, Keinginan ${summary.wantsPercentage} persen, Belum dipilih ${summary.unclassifiedPercentage} persen`}
            >
              <circle
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                strokeWidth="16"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              {unclassifiedDash > 0 && (
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  strokeWidth="16"
                  strokeDasharray={`${unclassifiedDash} ${circumference}`}
                  strokeDashoffset={-(needsDash + wantsDash)}
                  strokeLinecap="butt"
                  className="stroke-slate-300 dark:stroke-slate-600 transition-all duration-300"
                />
              )}
              {wantsDash > 0 && (
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  strokeWidth="16"
                  strokeDasharray={`${wantsDash} ${circumference}`}
                  strokeDashoffset={-needsDash}
                  strokeLinecap="butt"
                  className="stroke-amber-500 dark:stroke-amber-400 transition-all duration-300"
                />
              )}
              {needsDash > 0 && (
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  strokeWidth="16"
                  strokeDasharray={`${needsDash} ${circumference}`}
                  strokeDashoffset={0}
                  strokeLinecap="butt"
                  className="stroke-teal-600 dark:stroke-teal-400 transition-all duration-300"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-1.5">
              <span className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-50 tabular-nums leading-tight">
                {summary.needsPercentage.toFixed(1).replace('.', ',')}%
              </span>
              <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                Kebutuhan
              </span>
            </div>
          </div>

          {/* Compact Interactive Breakdown Rows */}
          <div className="flex-1 min-w-0 space-y-0.5">
            <button
              type="button"
              onClick={() => onSelectType('kebutuhan')}
              className="w-full text-left px-1.5 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span className="w-5 h-5 rounded-md bg-teal-500/10 dark:bg-teal-400/15 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <span>Kebutuhan</span>
                </span>
                <span className="font-display text-xs font-bold text-teal-700 dark:text-teal-300 tabular-nums shrink-0">
                  {summary.needsPercentage.toFixed(1).replace('.', ',')}%
                </span>
              </div>
              <div className="pl-6 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {formatRupiah(summary.needsAmount)}
                </span>
                <span>{summary.needsCount}x</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectType('keinginan')}
              className="w-full text-left px-1.5 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span className="w-5 h-5 rounded-md bg-amber-500/10 dark:bg-amber-400/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                    <Heart className="w-3 h-3" aria-hidden="true" />
                  </span>
                  <span>Keinginan</span>
                </span>
                <span className="font-display text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums shrink-0">
                  {summary.wantsPercentage.toFixed(1).replace('.', ',')}%
                </span>
              </div>
              <div className="pl-6 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {formatRupiah(summary.wantsAmount)}
                </span>
                <span>{summary.wantsCount}x</span>
              </div>
            </button>

            {summary.unclassifiedCount > 0 && (
              <button
                type="button"
                onClick={() => onSelectType('belum_ditentukan')}
                className="w-full text-left px-1.5 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <span className="w-5 h-5 rounded-md bg-slate-200/70 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                      <HelpCircle className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span>Belum Dipilih</span>
                  </span>
                  <span className="font-display text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                    {summary.unclassifiedPercentage.toFixed(1).replace('.', ',')}%
                  </span>
                </div>
                <div className="pl-6 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums leading-tight">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {formatRupiah(summary.unclassifiedAmount)}
                  </span>
                  <span>{summary.unclassifiedCount}x</span>
                </div>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact single-line guidance */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
        {summary.totalAmount === 0 ? (
          <span>Catat pengeluaran pertama Anda untuk melihat rasio ini.</span>
        ) : summary.unclassifiedCount > 0 ? (
          <span>
            <strong className="font-semibold text-slate-800 dark:text-slate-200">
              {summary.unclassifiedCount} abu-abu:
            </strong>{' '}
            Pilih jenisnya di bawah agar rasio lebih akurat.
          </span>
        ) : isHealthy ? (
          <span>
            <strong className="font-semibold text-teal-700 dark:text-teal-300">
              Seimbang:
            </strong>{' '}
            Keinginan di bawah 35% total belanja bulan ini.
          </span>
        ) : (
          <span>
            <strong className="font-semibold text-amber-700 dark:text-amber-300">
              Perlu dicek:
            </strong>{' '}
            Keinginan melewati 35% total bulan ini.
          </span>
        )}
      </div>
    </section>
  );
}
