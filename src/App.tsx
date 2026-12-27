import { CheckCircle2, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AddTransactionModal } from './components/AddTransactionModal';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { CategoryModal } from './components/CategoryModal';
import { Header, type ActiveTab } from './components/Header';
import { MonthlyBarChart } from './components/MonthlyBarChart';
import { NeedsVsWantsCard } from './components/NeedsVsWantsCard';
import { PendingReviewCard } from './components/PendingReviewCard';
import { SpendingCalendar } from './components/SpendingCalendar';
import { SummaryCards } from './components/SummaryCards';
import { TopRankings } from './components/TopRankings';
import { TransactionsView } from './components/TransactionsView';
import { COLOR_PALETTES, type ColorPaletteId } from './data/themes';
import { useKasflowData } from './hooks/useKasflowData';
import type { CategoryId, CustomCategoryInput, SpendingType, Transaction } from './types/finance';
import {
  computeCalendarDays,
  computeCategoryBreakdown,
  computeMonthComparison,
  computeMonthlyBarSeries,
  computeNeedsVsWants,
  computeTopExpenses,
  computeTopMerchants,
  filterTransactionsByMonth,
  formatMonthLabel,
  formatRupiah,
  getAvailableMonths,
  getUnclassifiedTransactions,
} from './utils/financeAnalytics';

export default function App() {
  const {
    transactions,
    categories,
    customCategories,
    categoryMap,
    activeMonth,
    setActiveMonth,
    lastUpdated,
    isUpdating,
    isDark,
    toggleDarkMode,
    colorPalette,
    setColorPalette,
    triggerRealtimeUpdate,
    addTransaction,
    updateTransaction,
    classifyTransaction,
    deleteTransaction,
    addCategory,
    deleteCategory,
  } = useKasflowData();

  const [activeTab, setActiveTab] = useState<ActiveTab>('ringkasan');
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'semua' | SpendingType>('semua');
  const [categoryFilter, setCategoryFilter] = useState<'semua' | CategoryId>('semua');
  const [merchantFilter, setMerchantFilter] = useState<string>('semua');
  const [currentPage, setCurrentPage] = useState(1);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState(`${activeMonth}-27`);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setFeedbackNotice(message);
    window.setTimeout(() => {
      setFeedbackNotice((current) => (current === message ? null : current));
    }, 4500);
  };

  const availableMonths = useMemo(() => {
    const months = getAvailableMonths(transactions);
    if (!months.includes(activeMonth)) {
      return [activeMonth, ...months].sort((a, b) => b.localeCompare(a));
    }
    return months;
  }, [transactions, activeMonth]);

  const monthTransactions = useMemo(
    () => filterTransactionsByMonth(transactions, activeMonth),
    [transactions, activeMonth]
  );

  const monthlyBarSeries = useMemo(
    () => computeMonthlyBarSeries(transactions, 6),
    [transactions]
  );

  const comparison = useMemo(
    () => computeMonthComparison(transactions, activeMonth),
    [transactions, activeMonth]
  );

  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(monthTransactions, categories),
    [monthTransactions, categories]
  );

  const categoryUsageCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tx of transactions) {
      counts[tx.category] = (counts[tx.category] ?? 0) + 1;
    }
    return counts;
  }, [transactions]);

  const needsVsWants = useMemo(
    () => computeNeedsVsWants(monthTransactions),
    [monthTransactions]
  );

  const calendarCells = useMemo(
    () => computeCalendarDays(activeMonth, monthTransactions),
    [activeMonth, monthTransactions]
  );

  const topMerchants = useMemo(
    () => computeTopMerchants(monthTransactions, 5),
    [monthTransactions]
  );

  const topExpenses = useMemo(
    () => computeTopExpenses(monthTransactions, 5),
    [monthTransactions]
  );

  const unclassifiedTransactions = useMemo(
    () => getUnclassifiedTransactions(monthTransactions),
    [monthTransactions]
  );

  const handleMonthChange = (monthKey: string) => {
    setActiveMonth(monthKey);
    setSelectedDateKey(null);
    setMerchantFilter('semua');
    setCurrentPage(1);
  };

  const handleRealtimeUpdate = async () => {
    const result = await triggerRealtimeUpdate();
    if (result.addedTransaction) {
      showNotice(
        `Data diperbarui realtime · Transaksi email masuk: ${result.addedTransaction.title} (${formatRupiah(
          result.addedTransaction.amount
        )})`
      );
      setSelectedDateKey(result.addedTransaction.date);
    } else {
      showNotice('Data berhasil disinkronkan · Semua transaksi bulan ini sudah paling mutakhir.');
    }
  };

  const handleSelectColorPalette = (palette: ColorPaletteId) => {
    setColorPalette(palette);
    const meta = COLOR_PALETTES.find((p) => p.id === palette);
    if (meta) {
      showNotice(`Tema warna diganti ke "${meta.label}".`);
    }
  };

  const handleAddCategory = (input: CustomCategoryInput) => {
    const result = addCategory(input);
    if (result.ok) {
      showNotice(`Kategori "${result.category.label}" berhasil ditambahkan.`);
    }
    return result;
  };

  const handleDeleteCategory = (id: string) => {
    const target = customCategories.find((c) => c.id === id);
    const result = deleteCategory(id);
    if (result.ok) {
      if (categoryFilter === id) {
        setCategoryFilter('semua');
      }
      showNotice(`Kategori "${target?.label ?? ''}" berhasil dihapus.`);
    }
    return result;
  };

  const openAddModalForDate = (dateKey?: string) => {
    const fallbackDate = `${activeMonth}-15`;
    setEditingTransaction(null);
    setModalDefaultDate(dateKey ?? monthTransactions[0]?.date ?? fallbackDate);
    setIsAddModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setModalDefaultDate(tx.date);
    setIsAddModalOpen(true);
  };

  const handleClassifyPending = (tx: Transaction, nextType: 'kebutuhan' | 'keinginan') => {
    classifyTransaction(tx.id, nextType);
    showNotice(
      `"${tx.title}" ditandai sebagai ${nextType === 'kebutuhan' ? 'Kebutuhan' : 'Keinginan'}.`
    );
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectCategoryFromSummary = (category: CategoryId) => {
    setCategoryFilter(category);
    setTypeFilter('semua');
    setMerchantFilter('semua');
    setSearchQuery('');
    setCurrentPage(1);
    handleTabChange('transaksi');
  };

  const handleSelectTypeFromSummary = (type: SpendingType) => {
    setTypeFilter(type);
    setCategoryFilter('semua');
    setMerchantFilter('semua');
    setSearchQuery('');
    setCurrentPage(1);
    handleTabChange('transaksi');
  };

  const handleSearchMerchantFromSummary = (merchant: string) => {
    setMerchantFilter(merchant);
    setSearchQuery('');
    setTypeFilter('semua');
    setCategoryFilter('semua');
    setCurrentPage(1);
    handleTabChange('transaksi');
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col kasflow-page-bg text-[#17212B] dark:text-[#EAF0F6] transition-colors duration-200"
    >
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        activeMonth={activeMonth}
        availableMonths={availableMonths}
        onMonthChange={handleMonthChange}
        lastUpdated={lastUpdated}
        isUpdating={isUpdating}
        onRealtimeUpdate={handleRealtimeUpdate}
        isDark={isDark}
        onToggleDarkMode={toggleDarkMode}
        colorPalette={colorPalette}
        onSelectColorPalette={handleSelectColorPalette}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 space-y-2.5 sm:space-y-3">
        {/* Realtime Update / Action Feedback Banner */}
        {feedbackNotice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200/80 dark:border-teal-800/80 px-3 py-2 flex items-center gap-2 text-xs text-teal-900 dark:text-teal-200"
          >
            <CheckCircle2
              className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0"
              aria-hidden="true"
            />
            <span>{feedbackNotice}</span>
          </div>
        )}

        {/* Compact Page Intro Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
              <span>
                {activeTab === 'ringkasan' ? 'Ringkasan Keuangan' : 'Daftar Transaksi'}
              </span>
              <span
                aria-hidden="true"
                className="mx-1.5 text-slate-300 dark:text-slate-600 font-normal"
              >
                ·
              </span>
              <span className="text-teal-700 dark:text-teal-300 whitespace-nowrap">
                {formatMonthLabel(activeMonth)}
              </span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => openAddModalForDate()}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold leading-snug rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#141D26] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span className="hidden sm:inline">
              {activeTab === 'ringkasan' ? 'Catat Pengeluaran' : 'Catat Transaksi'}
            </span>
            <span className="sm:hidden">Catat</span>
          </button>
        </div>

        {activeTab === 'ringkasan' ? (
          <div className="space-y-2.5 sm:space-y-3">
            {/* KPI Summary Row */}
            <SummaryCards
              activeMonth={activeMonth}
              currentTotal={comparison.currentTotal}
              previousTotal={comparison.previousTotal}
              deltaPercentage={comparison.deltaPercentage}
              dailyAverage={comparison.dailyAverage}
              activeDaysCount={comparison.activeDaysCount}
              transactionCount={monthTransactions.length}
              needsVsWants={needsVsWants}
              onViewAllTransactions={() => handleTabChange('transaksi')}
            />

            {/* Row 2: Monthly Bar Chart + Needs vs Wants */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
              <div className="lg:col-span-7 flex flex-col [&>section]:flex-1">
                <MonthlyBarChart
                  data={monthlyBarSeries}
                  activeMonth={activeMonth}
                  onSelectMonth={handleMonthChange}
                />
              </div>
              <div className="lg:col-span-5 flex flex-col [&>section]:flex-1">
                <NeedsVsWantsCard
                  summary={needsVsWants}
                  onSelectType={handleSelectTypeFromSummary}
                />
              </div>
            </div>

            {/* Row 3: Pending Review for Ambiguous (Abu-abu) Transactions */}
            <PendingReviewCard
              transactions={unclassifiedTransactions}
              categoryMap={categoryMap}
              onClassify={handleClassifyPending}
              onEditTransaction={openEditModal}
            />

            {/* Row 4: Compact 4-col Category Breakdown */}
            <CategoryBreakdown
              items={categoryBreakdown}
              categoryMap={categoryMap}
              onSelectCategory={handleSelectCategoryFromSummary}
              onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
            />

            {/* Row 5: Compact Spending Calendar with Daily Amounts */}
            <SpendingCalendar
              activeMonth={activeMonth}
              cells={calendarCells}
              categoryMap={categoryMap}
              selectedDateKey={selectedDateKey}
              onSelectDate={setSelectedDateKey}
              onAddForDate={(dateKey) => openAddModalForDate(dateKey)}
              onEditTransaction={openEditModal}
            />

            {/* Row 6: Top 5 Merchant & Top 5 Pengeluaran */}
            <TopRankings
              topMerchants={topMerchants}
              topExpenses={topExpenses}
              categoryMap={categoryMap}
              onSearchMerchant={handleSearchMerchantFromSummary}
              onEditTransaction={openEditModal}
            />
          </div>
        ) : (
          <TransactionsView
            activeMonth={activeMonth}
            monthTransactions={monthTransactions}
            categories={categories}
            categoryMap={categoryMap}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            merchantFilter={merchantFilter}
            onMerchantFilterChange={setMerchantFilter}
            currentPage={currentPage}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAddModal={() => openAddModalForDate()}
            onEditTransaction={openEditModal}
            onDeleteTransaction={(id) => {
              deleteTransaction(id);
              showNotice('Transaksi berhasil dihapus dari laporan.');
            }}
          />
        )}
      </main>

      <footer className="mt-4 border-t border-slate-200/70 dark:border-slate-800/80 py-3">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
          <p>Kasflow · Laporan keuangan pribadi yang simpel dan transparan.</p>
          <p>Data tersimpan otomatis di perangkat Anda.</p>
        </div>
      </footer>

      <AddTransactionModal
        isOpen={isAddModalOpen}
        defaultDate={modalDefaultDate}
        editingTransaction={editingTransaction}
        categories={categories}
        categoryMap={categoryMap}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTransaction(null);
        }}
        onAddCategory={handleAddCategory}
        onDelete={(id) => {
          deleteTransaction(id);
          showNotice('Transaksi berhasil dihapus dari laporan.');
        }}
        onSubmit={(input, editingId) => {
          if (editingId) {
            const result = updateTransaction(editingId, input);
            if (result.ok) {
              setSelectedDateKey(result.transaction.date);
              showNotice(
                `Perubahan pada "${result.transaction.title}" (${formatRupiah(
                  result.transaction.amount
                )}) berhasil disimpan.`
              );
              return { ok: true };
            }
            return { ok: false, errors: result.errors };
          }

          const result = addTransaction(input);
          if (result.ok) {
            setSelectedDateKey(result.transaction.date);
            setCurrentPage(1);
            showNotice(
              `Pengeluaran "${result.transaction.title}" (${formatRupiah(
                result.transaction.amount
              )}) berhasil dicatat.`
            );
            return { ok: true };
          }
          return { ok: false, errors: result.errors };
        }}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        customCategories={customCategories}
        categoryUsageCounts={categoryUsageCounts}
        onClose={() => setIsCategoryModalOpen(false)}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />
    </div>
  );
}
