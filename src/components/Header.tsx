import { Calendar, Check, ChevronDown, Moon, Palette, RefreshCw, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { COLOR_PALETTES, type ColorPaletteId } from '../data/themes';
import {
  formatLastUpdatedTime,
  formatMonthLabel,
  formatShortMonthLabel,
} from '../utils/financeAnalytics';

export type ActiveTab = 'ringkasan' | 'transaksi';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  activeMonth: string;
  availableMonths: string[];
  onMonthChange: (monthKey: string) => void;
  lastUpdated: Date;
  isUpdating: boolean;
  onRealtimeUpdate: () => void;
  isDark: boolean;
  onToggleDarkMode: () => void;
  colorPalette: ColorPaletteId;
  onSelectColorPalette: (palette: ColorPaletteId) => void;
}

export function Header({
  activeTab,
  onTabChange,
  activeMonth,
  availableMonths,
  onMonthChange,
  lastUpdated,
  isUpdating,
  onRealtimeUpdate,
  isDark,
  onToggleDarkMode,
  colorPalette,
  onSelectColorPalette,
}: HeaderProps) {
  const formattedUpdateTime = formatLastUpdatedTime(lastUpdated);
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const paletteMenuRef = useRef<HTMLDivElement>(null);

  const activePaletteMeta =
    COLOR_PALETTES.find((p) => p.id === colorPalette) ?? COLOR_PALETTES[0];

  useEffect(() => {
    if (!paletteMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        paletteMenuRef.current &&
        !paletteMenuRef.current.contains(e.target as Node)
      ) {
        setPaletteMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaletteMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [paletteMenuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/95 dark:bg-[#111922]/95 backdrop-blur-md">
      {/* Main compact bar: 44px on mobile, 48px on sm+ (single-row for all tablets & PC >= 640px) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 h-11 sm:h-12 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand + Single-row Nav (visible from sm: 640px+) */}
        <div className="flex items-center gap-3 md:gap-5 lg:gap-6 h-full min-w-0">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('ringkasan');
            }}
            className="flex items-center gap-2 text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-lg"
          >
            <span className="w-7 h-7 rounded-lg bg-teal-600 dark:bg-teal-500 flex items-center justify-center text-white dark:text-slate-950 shadow-xs shrink-0 transition-colors">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 17l5-5 4 3 7-8" />
                <path d="M16 7h4v4" />
              </svg>
            </span>
            <span className="font-display text-sm sm:text-[15px] font-bold tracking-tight leading-snug">
              Kasflow
            </span>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden sm:flex items-center gap-3 md:gap-4 lg:gap-5 h-full"
          >
            <button
              type="button"
              onClick={() => onTabChange('ringkasan')}
              aria-current={activeTab === 'ringkasan' ? 'page' : undefined}
              className={`relative h-full inline-flex items-center px-0.5 text-xs md:text-[13px] font-medium leading-snug transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-teal-600 dark:focus-visible:text-teal-300 ${
                activeTab === 'ringkasan'
                  ? 'text-teal-700 dark:text-teal-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="md:hidden">Ringkasan</span>
              <span className="hidden md:inline">Ringkasan Utama</span>
              {activeTab === 'ringkasan' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-600 dark:bg-teal-400 rounded-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onTabChange('transaksi')}
              aria-current={activeTab === 'transaksi' ? 'page' : undefined}
              className={`relative h-full inline-flex items-center px-0.5 text-xs md:text-[13px] font-medium leading-snug transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:text-teal-600 dark:focus-visible:text-teal-300 ${
                activeTab === 'transaksi'
                  ? 'text-teal-700 dark:text-teal-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="md:hidden">Transaksi</span>
              <span className="hidden md:inline">Semua Transaksi</span>
              {activeTab === 'transaksi' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-600 dark:bg-teal-400 rounded-full" />
              )}
            </button>
          </nav>
        </div>

        {/* Right: Timestamp (xl+), Month Filter (sm+), Update, Color Palette, Dark Mode */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            data-testid="last-updated-desktop"
            className="hidden xl:inline-block text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap mr-1 leading-snug"
          >
            Diperbarui {formattedUpdateTime}
          </span>

          {/* Desktop & Tablet Month Filter (sm+: 640px+) with custom chevron so text never clips */}
          <div className="hidden sm:flex items-center relative">
            <Calendar
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 pointer-events-none absolute left-2.5"
              aria-hidden="true"
            />
            <select
              aria-label="Filter bulan laporan"
              value={activeMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="appearance-none pl-7 pr-7 py-1 h-8 text-xs font-medium leading-snug rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#16202B] text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              {availableMonths.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {formatMonthLabel(monthKey)}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 pointer-events-none absolute right-2"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={onRealtimeUpdate}
            disabled={isUpdating}
            title={`Perbarui data · Terakhir ${formattedUpdateTime}`}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 h-8 text-xs font-semibold leading-snug rounded-lg bg-teal-600 hover:bg-teal-700 active:bg-teal-800 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 transition-colors disabled:opacity-70 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111922]"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 shrink-0 ${isUpdating ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isUpdating ? 'Sync...' : 'Update'}</span>
          </button>

          {/* Color Palette Selector */}
          <div ref={paletteMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setPaletteMenuOpen((prev) => !prev)}
              aria-label={`Pilih tema warna (aktif: ${activePaletteMeta.label})`}
              aria-expanded={paletteMenuOpen}
              aria-haspopup="menu"
              title={`Tema warna: ${activePaletteMeta.label}`}
              className={`relative inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                paletteMenuOpen
                  ? 'border-teal-400 dark:border-teal-500 bg-teal-50/70 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300'
                  : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202B] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <Palette className="w-4 h-4" aria-hidden="true" />
              <span
                aria-hidden="true"
                style={{ backgroundColor: activePaletteMeta.swatchPrimary }}
                className="absolute bottom-1 right-1 w-2 h-2 rounded-full ring-1 ring-white dark:ring-[#16202B]"
              />
            </button>

            {paletteMenuOpen && (
              <div
                role="menu"
                aria-label="Pilihan tema warna"
                data-testid="palette-menu"
                className="absolute right-0 mt-1.5 w-56 max-w-[calc(100vw-1.5rem)] rounded-xl bg-white dark:bg-[#141D26] border border-slate-200 dark:border-slate-800 shadow-lg p-1.5 z-50"
              >
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500 leading-snug">
                  Tema Warna
                </p>
                <div className="space-y-0.5">
                  {COLOR_PALETTES.map((palette) => {
                    const isActive = palette.id === colorPalette;
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isActive}
                        onClick={() => {
                          onSelectColorPalette(palette.id);
                          setPaletteMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-teal-50/80 dark:bg-teal-950/50 text-slate-900 dark:text-slate-50'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="inline-flex items-center -space-x-1 shrink-0"
                          >
                            <span
                              style={{ backgroundColor: palette.swatchPrimary }}
                              className="w-4 h-4 rounded-full ring-1 ring-white dark:ring-[#141D26]"
                            />
                            <span
                              style={{ backgroundColor: palette.swatchLight }}
                              className="w-3.5 h-3.5 rounded-full ring-1 ring-white dark:ring-[#141D26]"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold leading-snug">
                              {palette.label}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                              {palette.description}
                            </p>
                          </div>
                        </div>
                        {isActive && (
                          <Check
                            className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16202B] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Compact mobile-only sub-bar (< 640px): single clean row for tabs + month select */}
      <div className="sm:hidden border-t border-slate-100 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-3 py-1.5 flex items-center justify-between gap-2">
          {/* Mobile Navigation Tabs */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-[#16202B] shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('ringkasan')}
              className={`px-2.5 py-1 text-[11px] font-semibold leading-snug rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'ringkasan'
                  ? 'bg-white dark:bg-[#22303F] text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Ringkasan
            </button>
            <button
              type="button"
              onClick={() => onTabChange('transaksi')}
              className={`px-2.5 py-1 text-[11px] font-semibold leading-snug rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'transaksi'
                  ? 'bg-white dark:bg-[#22303F] text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span className="min-[390px]:hidden">Transaksi</span>
              <span className="hidden min-[390px]:inline">Semua Transaksi</span>
            </button>
          </div>

          {/* Mobile Month Filter with custom chevron */}
          <div className="flex items-center relative shrink-0">
            <Calendar
              className="w-3 h-3 text-slate-400 dark:text-slate-500 pointer-events-none absolute left-2"
              aria-hidden="true"
            />
            <select
              aria-label="Filter bulan laporan (mobile)"
              value={activeMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="appearance-none pl-6 pr-6 py-1 h-7 text-[11px] font-medium leading-snug rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#16202B] text-slate-800 dark:text-slate-100 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            >
              {availableMonths.map((monthKey) => (
                <option key={monthKey} value={monthKey}>
                  {`${formatShortMonthLabel(monthKey)} ${monthKey.slice(0, 4)}`}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3 h-3 text-slate-400 dark:text-slate-500 pointer-events-none absolute right-1.5"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
