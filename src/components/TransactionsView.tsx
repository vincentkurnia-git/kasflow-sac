import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getCategoryMeta } from '../data/categories';
import type {
  CategoryId,
  CategoryMeta,
  SpendingType,
  Transaction,
  TransactionSortOption,
} from '../types/finance';
import {
  TRANSACTIONS_PER_PAGE,
  filterAndPaginateTransactions,
  formatIndonesianDate,
  formatMonthLabel,
  formatRupiah,
  formatSpendingTypeLabel,
  getAvailableMerchants,
} from '../utils/financeAnalytics';
import { CategoryIcon } from './CategoryIcon';

interface TransactionsViewProps {
  activeMonth: string;
  monthTransactions: Transaction[];
  categories: CategoryMeta[];
  categoryMap: Record<CategoryId, CategoryMeta>;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  typeFilter: 'semua' | SpendingType;
  onTypeFilterChange: (type: 'semua' | SpendingType) => void;
  categoryFilter: 'semua' | CategoryId;
  onCategoryFilterChange: (cat: 'semua' | CategoryId) => void;
  merchantFilter: string;
  onMerchantFilterChange: (merchant: string) => void;
  currentPage: number;
  onPageChange: (page: number) => void;
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export function TransactionsView({
  activeMonth,
  monthTransactions,
  categories,
  categoryMap,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  merchantFilter,
  onMerchantFilterChange,
  currentPage,
  onPageChange,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionsViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showDetailFilters, setShowDetailFilters] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [sortBy, setSortBy] = useState<TransactionSortOption>('date_desc');

  // Reset date range bounds when switching active month
  useEffect(() => {
    setDateFrom('');
    setDateTo('');
  }, [activeMonth]);

  // Auto-open detail filter panel when navigating here with a pre-selected category or merchant
  useEffect(() => {
    if (categoryFilter !== 'semua' || merchantFilter !== 'semua') {
      setShowDetailFilters(true);
    }
  }, [categoryFilter, merchantFilter]);

  const availableMerchants = useMemo(
    () => getAvailableMerchants(monthTransactions),
    [monthTransactions]
  );

  // Month bounds for date inputs (YYYY-MM-01 to YYYY-MM-lastDay)
  const { monthMinDate, monthMaxDate } = useMemo(() => {
    const [yStr, mStr] = activeMonth.split('-');
    const y = Number(yStr);
    const m = Number(mStr);
    if (!y || !m) return { monthMinDate: undefined, monthMaxDate: undefined };
    const lastDay = new Date(y, m, 0).getDate();
    return {
      monthMinDate: `${yStr}-${mStr}-01`,
      monthMaxDate: `${yStr}-${mStr}-${String(lastDay).padStart(2, '0')}`,
    };
  }, [activeMonth]);

  const paginated = filterAndPaginateTransactions(monthTransactions, {
    searchQuery,
    typeFilter,
    categoryFilter,
    merchantFilter,
    dateFrom,
    dateTo,
    minAmount,
    maxAmount,
    sortBy,
    page: currentPage,
    pageSize: TRANSACTIONS_PER_PAGE,
    categories,
  });

  const detailFilterCount = [
    categoryFilter !== 'semua',
    merchantFilter !== 'semua',
    dateFrom !== '' || dateTo !== '',
    minAmount.trim() !== '' || maxAmount.trim() !== '',
    sortBy !== 'date_desc',
  ].filter(Boolean).length;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'semua' ||
    detailFilterCount > 0;

  const handleResetFilters = () => {
    onSearchChange('');
    onTypeFilterChange('semua');
    onCategoryFilterChange('semua');
    onMerchantFilterChange('semua');
    setDateFrom('');
    setDateTo('');
    setMinAmount('');
    setMaxAmount('');
    setSortBy('date_desc');
    onPageChange(1);
  };

  const pageNumbers = Array.from({ length: paginated.totalPages }, (_, i) => i + 1);

  return (
    <section
      aria-labelledby="all-transactions-heading"
      className="rounded-xl bg-white dark:bg-[#141D26] border border-slate-200/80 dark:border-slate-800 overflow-hidden"
    >
      <h2 id="all-transactions-heading" className="sr-only">
        Semua Transaksi · {formatMonthLabel(activeMonth)}
      </h2>

      {/* Compact Top Toolbar */}
      <div className="p-3 sm:p-3.5 border-b border-slate-100 dark:border-slate-800/90 space-y-2">
        {/* Row 1: Search + Segmented Type Filter + Detail Filter Toggle */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-1.5 sm:gap-2">
          <div className="relative flex-1 min-w-0 order-1">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                onPageChange(1);
              }}
              placeholder="Cari pengeluaran, merchant, kategori, catatan..."
              aria-label="Cari transaksi"
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0F161E] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onPageChange(1);
                }}
                aria-label="Hapus kata kunci pencarian"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowDetailFilters((prev) => !prev)}
            aria-expanded={showDetailFilters}
            aria-controls="detail-filters-panel"
            aria-label={`Filter Detail${detailFilterCount > 0 ? ` (${detailFilterCount})` : ''}`}
            className={`order-2 lg:order-3 inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showDetailFilters || detailFilterCount > 0
                ? 'border-teal-300 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0F161E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
            <span className="sm:hidden">
              Filter{detailFilterCount > 0 ? ` (${detailFilterCount})` : ''}
            </span>
            <span className="hidden sm:inline">
              Filter Detail{detailFilterCount > 0 ? ` (${detailFilterCount})` : ''}
            </span>
          </button>

          {/* Segmented Type Filter */}
          <div
            role="group"
            aria-label="Filter jenis pengeluaran"
            className="order-3 lg:order-2 flex items-center w-full sm:w-auto p-0.5 rounded-lg bg-slate-100 dark:bg-[#0F161E] border border-slate-200/70 dark:border-slate-800 shrink-0"
          >
            {(
              [
                { value: 'semua', label: 'Semua' },
                { value: 'kebutuhan', label: 'Kebutuhan' },
                { value: 'keinginan', label: 'Keinginan' },
                { value: 'belum_ditentukan', label: 'Belum Dipilih' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onTypeFilterChange(opt.value);
                  onPageChange(1);
                }}
                aria-pressed={typeFilter === opt.value}
                className={`flex-auto sm:flex-none text-center px-1.5 sm:px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === opt.value
                    ? 'bg-white dark:bg-[#1D2A38] text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Compact Detailed Multi-Criteria Filter Panel */}
        {showDetailFilters && (
          <div
            id="detail-filters-panel"
            data-testid="detail-filters-panel"
            className="rounded-lg bg-slate-50/80 dark:bg-[#0F161E]/80 p-2 sm:p-2.5 border border-slate-100 dark:border-slate-800/80"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-1.5 sm:gap-2">
              {/* Kategori */}
              <div className="min-w-0">
                <label
                  htmlFor="filter-category"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Kategori
                </label>
                <select
                  id="filter-category"
                  aria-label="Filter kategori transaksi"
                  value={categoryFilter}
                  onChange={(e) => {
                    onCategoryFilterChange(e.target.value as 'semua' | CategoryId);
                    onPageChange(1);
                  }}
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 cursor-pointer"
                >
                  <option value="semua">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Merchant */}
              <div className="min-w-0">
                <label
                  htmlFor="filter-merchant"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Merchant
                </label>
                <select
                  id="filter-merchant"
                  aria-label="Filter merchant"
                  value={merchantFilter}
                  onChange={(e) => {
                    onMerchantFilterChange(e.target.value);
                    onPageChange(1);
                  }}
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 cursor-pointer"
                >
                  <option value="semua">Semua Merchant</option>
                  {availableMerchants.map((merchant) => (
                    <option key={merchant} value={merchant}>
                      {merchant}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dari Tanggal */}
              <div>
                <label
                  htmlFor="filter-date-from"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Dari Tanggal
                </label>
                <input
                  id="filter-date-from"
                  type="date"
                  min={monthMinDate}
                  max={monthMaxDate}
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    onPageChange(1);
                  }}
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
                />
              </div>

              {/* Sampai Tanggal */}
              <div>
                <label
                  htmlFor="filter-date-to"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Sampai Tanggal
                </label>
                <input
                  id="filter-date-to"
                  type="date"
                  min={dateFrom || monthMinDate}
                  max={monthMaxDate}
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    onPageChange(1);
                  }}
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
                />
              </div>

              {/* Nominal Min */}
              <div>
                <label
                  htmlFor="filter-min-amount"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Min (Rp)
                </label>
                <input
                  id="filter-min-amount"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="10000"
                  value={minAmount}
                  onChange={(e) => {
                    setMinAmount(e.target.value);
                    onPageChange(1);
                  }}
                  placeholder="50000"
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
                />
              </div>

              {/* Nominal Max */}
              <div>
                <label
                  htmlFor="filter-max-amount"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Maks (Rp)
                </label>
                <input
                  id="filter-max-amount"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="10000"
                  value={maxAmount}
                  onChange={(e) => {
                    setMaxAmount(e.target.value);
                    onPageChange(1);
                  }}
                  placeholder="500000"
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
                />
              </div>

              {/* Urutkan */}
              <div className="col-span-2 md:col-span-2 xl:col-span-1">
                <label
                  htmlFor="filter-sort"
                  className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5"
                >
                  Urutkan
                </label>
                <select
                  id="filter-sort"
                  aria-label="Urutkan transaksi"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as TransactionSortOption);
                    onPageChange(1);
                  }}
                  className="w-full px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500 cursor-pointer"
                >
                  <option value="date_desc">Terbaru</option>
                  <option value="date_asc">Terlama</option>
                  <option value="amount_desc">Terbesar</option>
                  <option value="amount_asc">Terkecil</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Slim Stats & Reset Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <p data-testid="transactions-filter-summary">
            {paginated.totalItems > 0 ? (
              <>
                Menampilkan{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-100">
                  {paginated.startIndex}–{paginated.endIndex}
                </strong>{' '}
                dari {paginated.totalItems} transaksi · Total{' '}
                <strong className="font-semibold text-teal-700 dark:text-teal-300">
                  {formatRupiah(paginated.filteredTotalAmount)}
                </strong>
              </>
            ) : (
              'Belum ada transaksi yang sesuai dengan filter.'
            )}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {paginated.items.length === 0 ? (
        <div className="py-10 px-4 text-center">
          <p className="font-display text-sm font-semibold text-slate-800 dark:text-slate-100">
            {hasActiveFilters
              ? 'Transaksi tidak ditemukan'
              : `Belum ada transaksi di ${formatMonthLabel(activeMonth)}`}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {hasActiveFilters
              ? 'Coba longgarkan filter tanggal, nominal, merchant, atau kata kunci pencarian.'
              : 'Mulai catat pengeluaran harian Anda agar laporan bulanan langsung terisi.'}
          </p>
          <div className="mt-3.5 flex items-center justify-center">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 transition-colors cursor-pointer"
              >
                Reset Semua Filter
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAddModal}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 transition-colors cursor-pointer"
              >
                Catat Transaksi Pertama
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Compact Desktop & Tablet Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/90 text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-[#111922]/50">
                  <th className="py-2 pl-3.5 pr-2 whitespace-nowrap">Tanggal</th>
                  <th className="py-2 px-2">Transaksi & Merchant</th>
                  <th className="py-2 px-2 whitespace-nowrap">Kategori</th>
                  <th className="py-2 px-2 whitespace-nowrap">Jenis</th>
                  <th className="py-2 px-2 text-right whitespace-nowrap">Nominal</th>
                  <th className="py-2 pl-2 pr-3.5 text-right whitespace-nowrap">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="transactions-table-body"
                className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs"
              >
                {paginated.items.map((tx) => {
                  const catMeta = getCategoryMeta(tx.category, categoryMap);
                  const isConfirming = confirmDeleteId === tx.id;
                  const typeColorClass =
                    tx.type === 'kebutuhan'
                      ? 'text-teal-700 dark:text-teal-300'
                      : tx.type === 'keinginan'
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-slate-500 dark:text-slate-400 italic';

                  return (
                    <tr
                      key={tx.id}
                      onClick={() => {
                        if (!isConfirming) onEditTransaction(tx);
                      }}
                      className="group hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-1.5 pl-3.5 pr-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap align-middle">
                        {formatIndonesianDate(tx.date)}
                      </td>
                      <td className="py-1.5 px-2 align-middle">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditTransaction(tx);
                          }}
                          className="text-left block w-full focus-visible:outline-none focus-visible:underline cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-snug">
                            <span>{tx.title}</span>
                            <span className="font-normal text-slate-500 dark:text-slate-400">
                              {' '}
                              · {tx.merchant}
                            </span>
                          </p>
                          {tx.note && (
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight mt-0.5">
                              {tx.note}
                            </p>
                          )}
                        </button>
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap align-middle">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          <span
                            className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${catMeta.iconBgClass} ${catMeta.iconTextClass}`}
                          >
                            <CategoryIcon category={tx.category} iconKey={catMeta.iconKey} className="w-3 h-3" />
                          </span>
                          <span className="hidden lg:inline">{catMeta.label}</span>
                          <span className="lg:hidden">{catMeta.shortLabel}</span>
                        </span>
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap align-middle">
                        <span className={`text-[11px] font-semibold ${typeColorClass}`}>
                          {formatSpendingTypeLabel(tx.type)}
                        </span>
                      </td>
                      <td className="py-1.5 px-2 text-right text-xs font-semibold text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap align-middle">
                        {formatRupiah(tx.amount)}
                      </td>
                      <td
                        className="py-1.5 pl-2 pr-3.5 text-right whitespace-nowrap align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isConfirming ? (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteTransaction(tx.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-0.5 text-[11px] font-semibold rounded bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-0.5 text-[11px] font-medium rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
                            >
                              Batal
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onEditTransaction(tx)}
                              aria-label={`Edit transaksi ${tx.title}`}
                              className="p-1 rounded-md text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tx.id)}
                              aria-label={`Hapus transaksi ${tx.title}`}
                              className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Compact 2-Line Mobile Card List View */}
          <ul
            data-testid="transactions-mobile-list"
            className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80"
          >
            {paginated.items.map((tx) => {
              const catMeta = getCategoryMeta(tx.category, categoryMap);
              const isConfirming = confirmDeleteId === tx.id;
              const typeColorClass =
                tx.type === 'kebutuhan'
                  ? 'text-teal-700 dark:text-teal-300'
                  : tx.type === 'keinginan'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-slate-500 dark:text-slate-400 italic';

              return (
                <li key={tx.id} className="px-3 py-2 flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onEditTransaction(tx)}
                    aria-label={`Edit transaksi ${tx.title}`}
                    className="flex items-start gap-2 min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 rounded-md"
                  >
                    <span
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${catMeta.iconBgClass} ${catMeta.iconTextClass}`}
                    >
                      <CategoryIcon category={tx.category} iconKey={catMeta.iconKey} className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                        {tx.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {tx.merchant} · {formatIndonesianDate(tx.date)} ·{' '}
                        <span className={`font-semibold ${typeColorClass}`}>
                          {formatSpendingTypeLabel(tx.type)}
                        </span>{' '}
                        · {catMeta.shortLabel}
                      </p>
                    </div>
                  </button>

                  <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-50 tabular-nums whitespace-nowrap">
                      {formatRupiah(tx.amount)}
                    </span>
                    {isConfirming ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteTransaction(tx.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-rose-600 text-white"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-1 py-0.5 text-[10px] text-slate-500"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(tx)}
                          aria-label={`Edit transaksi ${tx.title}`}
                          className="p-0.5 text-slate-400 hover:text-teal-700 dark:hover:text-teal-300"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(tx.id)}
                          aria-label={`Hapus transaksi ${tx.title}`}
                          className="p-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Compact Pagination Footer */}
          <div className="px-3 sm:px-3.5 py-2 border-t border-slate-100 dark:border-slate-800/90 flex flex-col sm:flex-row items-center justify-between gap-2 bg-slate-50/40 dark:bg-[#111922]/40">
            <p
              data-testid="pagination-summary"
              className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums"
            >
              Halaman <strong className="text-slate-800 dark:text-slate-100">{paginated.currentPage}</strong>/{paginated.totalPages} ·{' '}
              {paginated.startIndex}–{paginated.endIndex} dari {paginated.totalItems} transaksi
            </p>

            <nav
              aria-label="Navigasi halaman transaksi"
              className="flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => onPageChange(paginated.currentPage - 1)}
                disabled={paginated.currentPage <= 1}
                className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>

              <div className="flex items-center gap-0.5">
                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onPageChange(num)}
                    aria-label={`Halaman ${num}`}
                    aria-current={num === paginated.currentPage ? 'page' : undefined}
                    className={`w-7 h-7 text-[11px] font-semibold rounded-lg tabular-nums transition-colors cursor-pointer ${
                      num === paginated.currentPage
                        ? 'bg-teal-600 dark:bg-teal-400 text-white dark:text-slate-950'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onPageChange(paginated.currentPage + 1)}
                disabled={paginated.currentPage >= paginated.totalPages}
                className="inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16202B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </>
      )}
    </section>
  );
}
