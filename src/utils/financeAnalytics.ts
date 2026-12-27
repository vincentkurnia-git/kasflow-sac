import { CATEGORY_LIST, buildCategoryMap, getCategoryMeta } from '../data/categories';
import type {
  CalendarCell,
  CategoryBreakdownItem,
  CategoryId,
  CategoryMeta,
  MerchantSummary,
  MonthlyBarPoint,
  NeedsVsWantsSummary,
  PaginatedTransactions,
  SpendingType,
  Transaction,
  TransactionInput,
  TransactionSortOption,
} from '../types/finance';

export const TRANSACTIONS_PER_PAGE = 25;

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${formatted}`;
}

export function formatCompactRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  if (safe === 0) return '';
  if (safe >= 1_000_000) {
    const jt = safe / 1_000_000;
    const str = jt >= 100 ? jt.toFixed(0) : jt.toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `${str}jt`;
  }
  if (safe >= 1_000) {
    const rb = Math.round(safe / 1_000);
    return `${rb}rb`;
  }
  return `${safe}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIdx = Number(monthStr) - 1;
  if (!yearStr || Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return monthKey;
  }
  return `${MONTH_NAMES_ID[monthIdx]} ${yearStr}`;
}

export function formatShortMonthLabel(monthKey: string): string {
  const [, monthStr] = monthKey.split('-');
  const monthIdx = Number(monthStr) - 1;
  if (Number.isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) {
    return monthKey;
  }
  return MONTH_SHORT_ID[monthIdx];
}

export function formatIndonesianDate(dateStr: string): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (!yearStr || Number.isNaN(monthIdx) || Number.isNaN(day) || monthIdx < 0 || monthIdx > 11) {
    return dateStr;
  }
  return `${day} ${MONTH_SHORT_ID[monthIdx]} ${yearStr}`;
}

export function formatLastUpdatedTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = date.getDate();
  const month = MONTH_SHORT_ID[date.getMonth()];
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${day} ${month}, ${hours}:${minutes}:${seconds}`;
}

export function getMonthKeyFromDate(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function getAvailableMonths(transactions: Transaction[]): string[] {
  const set = new Set<string>();
  for (const tx of transactions) {
    if (tx.date && tx.date.length >= 7) {
      set.add(tx.date.slice(0, 7));
    }
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a)); // newest first
}

export function getPreviousMonthKey(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const prevDate = new Date(y, m - 2, 1);
  const py = prevDate.getFullYear();
  const pm = String(prevDate.getMonth() + 1).padStart(2, '0');
  return `${py}-${pm}`;
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthKey: string
): Transaction[] {
  return transactions
    .filter((tx) => tx.date.startsWith(monthKey))
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.id.localeCompare(a.id);
    });
}

export function formatSpendingTypeLabel(type: SpendingType): string {
  if (type === 'kebutuhan') return 'Kebutuhan';
  if (type === 'keinginan') return 'Keinginan';
  return 'Belum dipilih';
}

export function getUnclassifiedTransactions(
  monthTransactions: Transaction[]
): Transaction[] {
  return monthTransactions.filter((tx) => tx.type === 'belum_ditentukan');
}

export function computeMonthlyBarSeries(
  transactions: Transaction[],
  maxMonths = 6
): MonthlyBarPoint[] {
  const map = new Map<string, MonthlyBarPoint>();

  for (const tx of transactions) {
    const monthKey = getMonthKeyFromDate(tx.date);
    let entry = map.get(monthKey);
    if (!entry) {
      entry = {
        monthKey,
        shortLabel: formatShortMonthLabel(monthKey),
        fullLabel: formatMonthLabel(monthKey),
        totalAmount: 0,
        transactionCount: 0,
        needsAmount: 0,
        wantsAmount: 0,
        unclassifiedAmount: 0,
      };
      map.set(monthKey, entry);
    }
    entry.totalAmount += tx.amount;
    entry.transactionCount += 1;
    if (tx.type === 'kebutuhan') {
      entry.needsAmount += tx.amount;
    } else if (tx.type === 'keinginan') {
      entry.wantsAmount += tx.amount;
    } else {
      entry.unclassifiedAmount += tx.amount;
    }
  }

  return Array.from(map.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .slice(-maxMonths);
}

export function computeCategoryBreakdown(
  monthTransactions: Transaction[],
  categories: CategoryMeta[] = CATEGORY_LIST
): CategoryBreakdownItem[] {
  const total = monthTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const totals = new Map<CategoryId, { amount: number; count: number }>();

  for (const tx of monthTransactions) {
    const current = totals.get(tx.category) ?? { amount: 0, count: 0 };
    current.amount += tx.amount;
    current.count += 1;
    totals.set(tx.category, current);
  }

  const categoryMap = buildCategoryMap(categories);
  const items: CategoryBreakdownItem[] = [];
  for (const [categoryId, entry] of totals.entries()) {
    if (entry.amount <= 0) continue;
    const meta = getCategoryMeta(categoryId, categoryMap);
    items.push({
      category: categoryId,
      label: meta.label,
      amount: entry.amount,
      percentage: total > 0 ? Number(((entry.amount / total) * 100).toFixed(1)) : 0,
      count: entry.count,
    });
  }

  return items.sort((a, b) => b.amount - a.amount);
}

export function computeNeedsVsWants(
  monthTransactions: Transaction[]
): NeedsVsWantsSummary {
  let needsAmount = 0;
  let wantsAmount = 0;
  let unclassifiedAmount = 0;
  let needsCount = 0;
  let wantsCount = 0;
  let unclassifiedCount = 0;

  for (const tx of monthTransactions) {
    if (tx.type === 'kebutuhan') {
      needsAmount += tx.amount;
      needsCount += 1;
    } else if (tx.type === 'keinginan') {
      wantsAmount += tx.amount;
      wantsCount += 1;
    } else {
      unclassifiedAmount += tx.amount;
      unclassifiedCount += 1;
    }
  }

  const totalAmount = needsAmount + wantsAmount + unclassifiedAmount;
  const needsPercentage =
    totalAmount > 0 ? Number(((needsAmount / totalAmount) * 100).toFixed(1)) : 0;
  const wantsPercentage =
    totalAmount > 0 ? Number(((wantsAmount / totalAmount) * 100).toFixed(1)) : 0;
  const unclassifiedPercentage =
    totalAmount > 0
      ? Math.max(0, Number((100 - needsPercentage - wantsPercentage).toFixed(1)))
      : 0;

  return {
    needsAmount,
    wantsAmount,
    unclassifiedAmount,
    needsPercentage,
    wantsPercentage,
    unclassifiedPercentage,
    needsCount,
    wantsCount,
    unclassifiedCount,
    totalAmount,
  };
}

export function computeCalendarDays(
  monthKey: string,
  monthTransactions: Transaction[]
): CalendarCell[] {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr); // 1-12
  if (!year || !month) return [];

  const daysInMonth = new Date(year, month, 0).getDate();
  // Monday-first grid (0 = Senin, ..., 6 = Minggu)
  const firstDayJs = new Date(year, month - 1, 1).getDay();
  const leadingEmpty = (firstDayJs + 6) % 7;

  const byDate = new Map<string, Transaction[]>();
  for (const tx of monthTransactions) {
    const list = byDate.get(tx.date) ?? [];
    list.push(tx);
    byDate.set(tx.date, list);
  }

  const dailyTotals: number[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${yearStr}-${monthStr}-${String(d).padStart(2, '0')}`;
    const list = byDate.get(dateKey) ?? [];
    const sum = list.reduce((acc, tx) => acc + tx.amount, 0);
    if (sum > 0) dailyTotals.push(sum);
  }

  const maxDaily = dailyTotals.length > 0 ? Math.max(...dailyTotals) : 0;

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  const prevMonthDays = new Date(year, month - 1, 0).getDate();
  for (let i = leadingEmpty - 1; i >= 0; i--) {
    const dayNumber = prevMonthDays - i;
    cells.push({
      dateKey: `prev-${dayNumber}`,
      dayNumber,
      isCurrentMonth: false,
      totalAmount: 0,
      transactionCount: 0,
      transactions: [],
      intensity: 0,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${yearStr}-${monthStr}-${String(d).padStart(2, '0')}`;
    const list = byDate.get(dateKey) ?? [];
    const totalAmount = list.reduce((acc, tx) => acc + tx.amount, 0);

    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    if (totalAmount > 0 && maxDaily > 0) {
      const ratio = totalAmount / maxDaily;
      if (ratio >= 0.7) intensity = 4;
      else if (ratio >= 0.35) intensity = 3;
      else if (ratio >= 0.12) intensity = 2;
      else intensity = 1;
    }

    cells.push({
      dateKey,
      dayNumber: d,
      isCurrentMonth: true,
      totalAmount,
      transactionCount: list.length,
      transactions: list,
      intensity,
    });
  }

  // Trailing days to complete the last week row cleanly
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const trailing = 7 - remainder;
    for (let d = 1; d <= trailing; d++) {
      cells.push({
        dateKey: `next-${d}`,
        dayNumber: d,
        isCurrentMonth: false,
        totalAmount: 0,
        transactionCount: 0,
        transactions: [],
        intensity: 0,
      });
    }
  }

  return cells;
}

export function computeTopMerchants(
  monthTransactions: Transaction[],
  limit = 5
): MerchantSummary[] {
  const totalMonth = monthTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const map = new Map<
    string,
    {
      merchant: string;
      totalAmount: number;
      count: number;
      categoryAmounts: Map<CategoryId, number>;
    }
  >();

  for (const tx of monthTransactions) {
    const key = tx.merchant.trim();
    if (!key) continue;
    let entry = map.get(key);
    if (!entry) {
      entry = {
        merchant: key,
        totalAmount: 0,
        count: 0,
        categoryAmounts: new Map(),
      };
      map.set(key, entry);
    }
    entry.totalAmount += tx.amount;
    entry.count += 1;
    entry.categoryAmounts.set(
      tx.category,
      (entry.categoryAmounts.get(tx.category) ?? 0) + tx.amount
    );
  }

  return Array.from(map.values())
    .sort((a, b) => b.totalAmount - a.totalAmount || b.count - a.count)
    .slice(0, limit)
    .map((entry) => {
      let primaryCategory: CategoryId = 'makanan';
      let maxCatAmount = -1;
      for (const [cat, amt] of entry.categoryAmounts.entries()) {
        if (amt > maxCatAmount) {
          maxCatAmount = amt;
          primaryCategory = cat;
        }
      }
      return {
        merchant: entry.merchant,
        totalAmount: entry.totalAmount,
        count: entry.count,
        primaryCategory,
        percentageOfTotal:
          totalMonth > 0
            ? Number(((entry.totalAmount / totalMonth) * 100).toFixed(1))
            : 0,
      };
    });
}

export function computeTopExpenses(
  monthTransactions: Transaction[],
  limit = 5
): Transaction[] {
  return [...monthTransactions]
    .sort((a, b) => b.amount - a.amount || b.date.localeCompare(a.date))
    .slice(0, limit);
}

export function computeMonthComparison(
  allTransactions: Transaction[],
  activeMonthKey: string
): {
  currentTotal: number;
  previousTotal: number;
  deltaAmount: number;
  deltaPercentage: number | null;
  dailyAverage: number;
  activeDaysCount: number;
} {
  const currentTxs = filterTransactionsByMonth(allTransactions, activeMonthKey);
  const prevKey = getPreviousMonthKey(activeMonthKey);
  const prevTxs = filterTransactionsByMonth(allTransactions, prevKey);

  const currentTotal = currentTxs.reduce((sum, tx) => sum + tx.amount, 0);
  const previousTotal = prevTxs.reduce((sum, tx) => sum + tx.amount, 0);
  const deltaAmount = currentTotal - previousTotal;
  const deltaPercentage =
    previousTotal > 0
      ? Number(((deltaAmount / previousTotal) * 100).toFixed(1))
      : null;

  const uniqueDays = new Set(currentTxs.map((tx) => tx.date)).size;
  const dailyAverage = uniqueDays > 0 ? Math.round(currentTotal / uniqueDays) : 0;

  return {
    currentTotal,
    previousTotal,
    deltaAmount,
    deltaPercentage,
    dailyAverage,
    activeDaysCount: uniqueDays,
  };
}

export function getAvailableMerchants(monthTransactions: Transaction[]): string[] {
  const set = new Set<string>();
  for (const tx of monthTransactions) {
    const m = tx.merchant.trim();
    if (m) set.add(m);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
}

export function filterAndPaginateTransactions(
  monthTransactions: Transaction[],
  options: {
    searchQuery?: string;
    typeFilter?: 'semua' | SpendingType;
    categoryFilter?: 'semua' | CategoryId;
    merchantFilter?: string;
    dateFrom?: string;
    dateTo?: string;
    minAmount?: string | number;
    maxAmount?: string | number;
    sortBy?: TransactionSortOption;
    page?: number;
    pageSize?: number;
    categories?: CategoryMeta[];
  }
): PaginatedTransactions {
  const {
    searchQuery = '',
    typeFilter = 'semua',
    categoryFilter = 'semua',
    merchantFilter = 'semua',
    dateFrom = '',
    dateTo = '',
    minAmount = '',
    maxAmount = '',
    sortBy = 'date_desc',
    page = 1,
    pageSize = TRANSACTIONS_PER_PAGE,
    categories = CATEGORY_LIST,
  } = options;

  const categoryMap = buildCategoryMap(categories);
  const q = searchQuery.trim().toLowerCase();

  const parseOptionalAmount = (val: string | number): number | null => {
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    const cleaned = val.replace(/[^\d]/g, '');
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const minAmt = parseOptionalAmount(minAmount);
  const maxAmt = parseOptionalAmount(maxAmount);

  const filtered = monthTransactions.filter((tx) => {
    if (typeFilter !== 'semua' && tx.type !== typeFilter) return false;
    if (categoryFilter !== 'semua' && tx.category !== categoryFilter) return false;
    if (
      merchantFilter !== 'semua' &&
      merchantFilter !== '' &&
      tx.merchant.toLowerCase() !== merchantFilter.toLowerCase()
    ) {
      return false;
    }
    if (dateFrom && tx.date < dateFrom) return false;
    if (dateTo && tx.date > dateTo) return false;
    if (minAmt !== null && tx.amount < minAmt) return false;
    if (maxAmt !== null && tx.amount > maxAmt) return false;

    if (!q) return true;

    const categoryLabel = getCategoryMeta(tx.category, categoryMap).label.toLowerCase();
    const haystack = [
      tx.title,
      tx.merchant,
      categoryLabel,
      tx.type,
      formatSpendingTypeLabel(tx.type),
      tx.note ?? '',
      tx.date,
      String(tx.amount),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'date_asc':
        return a.date !== b.date ? a.date.localeCompare(b.date) : a.id.localeCompare(b.id);
      case 'amount_desc':
        return b.amount !== a.amount ? b.amount - a.amount : b.date.localeCompare(a.date);
      case 'amount_asc':
        return a.amount !== b.amount ? a.amount - b.amount : b.date.localeCompare(a.date);
      case 'date_desc':
      default:
        return b.date !== a.date ? b.date.localeCompare(a.date) : b.id.localeCompare(a.id);
    }
  });

  const filteredTotalAmount = sorted.reduce((sum, tx) => sum + tx.amount, 0);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (currentPage - 1) * pageSize;
  const items = sorted.slice(startIdx, startIdx + pageSize);

  return {
    items,
    totalItems,
    totalPages,
    currentPage,
    pageSize,
    startIndex: totalItems === 0 ? 0 : startIdx + 1,
    endIndex: Math.min(startIdx + pageSize, totalItems),
    filteredTotalAmount,
  };
}

export function validateTransactionInput(
  input: TransactionInput
): { valid: true; parsedAmount: number } | { valid: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.title.trim()) {
    errors.title = 'Nama pengeluaran wajib diisi.';
  }
  if (!input.merchant.trim()) {
    errors.merchant = 'Nama merchant atau toko wajib diisi.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Tanggal transaksi tidak valid.';
  }

  const numericRaw =
    typeof input.amount === 'number'
      ? input.amount
      : Number(String(input.amount).replace(/[^\d]/g, ''));

  if (!Number.isFinite(numericRaw) || numericRaw <= 0) {
    errors.amount = 'Masukkan nominal pengeluaran lebih dari Rp 0.';
  } else if (numericRaw > 1_000_000_000) {
    errors.amount = 'Nominal terlalu besar (maksimal Rp 1.000.000.000).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, parsedAmount: Math.round(numericRaw) };
}
