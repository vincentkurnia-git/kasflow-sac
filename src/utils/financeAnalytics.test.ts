import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORY_LIST, createCustomCategory } from '../data/categories';
import { COLOR_PALETTES, isValidColorPalette } from '../data/themes';
import { buildInitialTransactions } from '../data/seedTransactions';
import {
  TRANSACTIONS_PER_PAGE,
  computeCalendarDays,
  computeCategoryBreakdown,
  computeMonthComparison,
  computeMonthlyBarSeries,
  computeNeedsVsWants,
  computeTopExpenses,
  computeTopMerchants,
  filterAndPaginateTransactions,
  filterTransactionsByMonth,
  formatCompactRupiah,
  formatMonthLabel,
  formatRupiah,
  validateTransactionInput,
} from './financeAnalytics';
import type { Transaction } from '../types/finance';

const sampleTransactions: Transaction[] = [
  {
    id: 't1',
    date: '2026-12-01',
    title: 'Sewa Kos',
    merchant: 'Kos Melati',
    category: 'tempat_tinggal',
    type: 'kebutuhan',
    amount: 1500000,
  },
  {
    id: 't2',
    date: '2026-12-01',
    title: 'Kopi Pagi',
    merchant: 'Kopi Kenangan',
    category: 'makanan',
    type: 'keinginan',
    amount: 30000,
  },
  {
    id: 't3',
    date: '2026-12-05',
    title: 'Belanja Dapur',
    merchant: 'Superindo',
    category: 'belanja_harian',
    type: 'kebutuhan',
    amount: 250000,
  },
  {
    id: 't4',
    date: '2026-12-10',
    title: 'Kopi Sore',
    merchant: 'Kopi Kenangan',
    category: 'makanan',
    type: 'keinginan',
    amount: 45000,
  },
  {
    id: 't5',
    date: '2026-11-15',
    title: 'Tagihan Listrik',
    merchant: 'PLN Mobile',
    category: 'tagihan',
    type: 'kebutuhan',
    amount: 300000,
  },
];

test('currency formatting produces clean Indonesian Rupiah strings', () => {
  assert.equal(formatRupiah(1500000), 'Rp 1.500.000');
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatCompactRupiah(0), '');
  assert.equal(formatCompactRupiah(85000), '85rb');
  assert.equal(formatCompactRupiah(1250000), '1,3jt');
  assert.equal(formatCompactRupiah(2000000), '2jt');
  assert.equal(formatCompactRupiah(10680990), '10,7jt');
});

test('month label formatting returns Indonesian month names', () => {
  assert.equal(formatMonthLabel('2026-12'), 'Desember 2026');
  assert.equal(formatMonthLabel('2026-07'), 'Juli 2026');
});

test('needs vs wants calculation sums amounts and percentages to 100%', () => {
  const dec = filterTransactionsByMonth(sampleTransactions, '2026-12');
  const summary = computeNeedsVsWants(dec);
  assert.equal(summary.needsAmount, 1750000);
  assert.equal(summary.wantsAmount, 75000);
  assert.equal(summary.unclassifiedAmount, 0);
  assert.equal(summary.totalAmount, 1825000);
  assert.equal(summary.needsCount, 2);
  assert.equal(summary.wantsCount, 2);
  assert.equal(
    Number(
      (
        summary.needsPercentage +
        summary.wantsPercentage +
        summary.unclassifiedPercentage
      ).toFixed(1)
    ),
    100
  );
});

test('unclassified transactions are tracked separately until user chooses', () => {
  const mixed: Transaction[] = [
    ...sampleTransactions,
    {
      id: 't-gray',
      date: '2026-12-12',
      title: 'Belanja Campuran',
      merchant: 'Tokopedia',
      category: 'hiburan',
      type: 'belum_ditentukan',
      amount: 175000,
    },
  ];
  const dec = filterTransactionsByMonth(mixed, '2026-12');
  const summary = computeNeedsVsWants(dec);
  assert.equal(summary.unclassifiedAmount, 175000);
  assert.equal(summary.unclassifiedCount, 1);
  assert.equal(summary.totalAmount, 2000000);
  assert.equal(
    Number(
      (
        summary.needsPercentage +
        summary.wantsPercentage +
        summary.unclassifiedPercentage
      ).toFixed(1)
    ),
    100
  );

  const filtered = filterAndPaginateTransactions(dec, {
    typeFilter: 'belum_ditentukan',
    page: 1,
  });
  assert.equal(filtered.totalItems, 1);
  assert.equal(filtered.items[0].id, 't-gray');
});

test('category breakdown sorts descending and computes accurate percentages', () => {
  const dec = filterTransactionsByMonth(sampleTransactions, '2026-12');
  const breakdown = computeCategoryBreakdown(dec);
  assert.equal(breakdown.length, 3);
  assert.equal(breakdown[0].category, 'tempat_tinggal');
  assert.equal(breakdown[0].amount, 1500000);
  assert.equal(breakdown[1].category, 'belanja_harian');
  assert.equal(breakdown[2].category, 'makanan');
  assert.equal(breakdown[2].count, 2);
});

test('calendar builder produces full 7-column weeks and aggregates same-day totals', () => {
  const dec = filterTransactionsByMonth(sampleTransactions, '2026-12');
  const cells = computeCalendarDays('2026-12', dec);
  assert.equal(cells.length % 7, 0);
  const dec1 = cells.find((c) => c.dateKey === '2026-12-01');
  assert.ok(dec1);
  assert.equal(dec1.isCurrentMonth, true);
  assert.equal(dec1.totalAmount, 1530000);
  assert.equal(dec1.transactionCount, 2);
  const dec2 = cells.find((c) => c.dateKey === '2026-12-02');
  assert.ok(dec2);
  assert.equal(dec2.totalAmount, 0);
});

test('top 5 merchants and top 5 expenses rank correctly on full seed data', () => {
  const seed = buildInitialTransactions();
  const dec = filterTransactionsByMonth(seed, '2026-12');
  assert.ok(dec.length >= 50, 'December seed data should exceed 2 full pages');

  const topMerchants = computeTopMerchants(dec, 5);
  assert.equal(topMerchants.length, 5);
  for (let i = 1; i < topMerchants.length; i++) {
    assert.ok(topMerchants[i - 1].totalAmount >= topMerchants[i].totalAmount);
  }

  const topExpenses = computeTopExpenses(dec, 5);
  assert.equal(topExpenses.length, 5);
  assert.equal(topExpenses[0].title, 'Sewa Apartemen Bulanan');
  for (let i = 1; i < topExpenses.length; i++) {
    assert.ok(topExpenses[i - 1].amount >= topExpenses[i].amount);
  }
});

test('monthly bar series returns chronological months and month comparison calculates deltas', () => {
  const seed = buildInitialTransactions();
  const series = computeMonthlyBarSeries(seed, 6);
  assert.equal(series.length, 6);
  assert.equal(series[0].monthKey, '2026-07');
  assert.equal(series[5].monthKey, '2026-12');

  const comparison = computeMonthComparison(seed, '2026-12');
  assert.ok(comparison.currentTotal > 0);
  assert.ok(comparison.previousTotal > 0);
  assert.equal(comparison.deltaAmount, comparison.currentTotal - comparison.previousTotal);
});

test('pagination strictly caps at 25 transactions per page and filters by search query', () => {
  const seed = buildInitialTransactions();
  const dec = filterTransactionsByMonth(seed, '2026-12');

  const page1 = filterAndPaginateTransactions(dec, { page: 1 });
  assert.equal(page1.pageSize, 25);
  assert.equal(TRANSACTIONS_PER_PAGE, 25);
  assert.equal(page1.items.length, 25);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 25);
  assert.equal(page1.totalPages, Math.ceil(dec.length / 25));

  const page2 = filterAndPaginateTransactions(dec, { page: 2 });
  assert.equal(page2.items.length, 25);
  assert.equal(page2.startIndex, 26);

  const searchKopi = filterAndPaginateTransactions(dec, { searchQuery: 'Kopi', page: 1 });
  assert.ok(searchKopi.totalItems > 0);
  assert.ok(searchKopi.totalItems < dec.length);
  for (const item of searchKopi.items) {
    const matches =
      item.title.toLowerCase().includes('kopi') ||
      item.merchant.toLowerCase().includes('kopi');
    assert.ok(matches);
  }
});

test('detailed filters narrow by category, merchant, date range, amount bounds, and sort order', () => {
  const seed = buildInitialTransactions();
  const dec = filterTransactionsByMonth(seed, '2026-12');

  const highGrocery = filterAndPaginateTransactions(dec, {
    categoryFilter: 'belanja_harian',
    minAmount: 200000,
    sortBy: 'amount_desc',
    page: 1,
  });
  assert.ok(highGrocery.totalItems > 0);
  assert.equal(
    highGrocery.filteredTotalAmount,
    highGrocery.items.reduce((sum, tx) => sum + tx.amount, 0)
  );
  for (let i = 0; i < highGrocery.items.length; i++) {
    assert.equal(highGrocery.items[i].category, 'belanja_harian');
    assert.ok(highGrocery.items[i].amount >= 200000);
    if (i > 0) {
      assert.ok(highGrocery.items[i - 1].amount >= highGrocery.items[i].amount);
    }
  }

  const superindoFirstHalf = filterAndPaginateTransactions(dec, {
    merchantFilter: 'Superindo',
    dateFrom: '2026-12-01',
    dateTo: '2026-12-15',
    maxAmount: 350000,
    sortBy: 'date_asc',
    page: 1,
  });
  assert.ok(superindoFirstHalf.totalItems > 0);
  for (let i = 0; i < superindoFirstHalf.items.length; i++) {
    const item = superindoFirstHalf.items[i];
    assert.equal(item.merchant, 'Superindo');
    assert.ok(item.date >= '2026-12-01' && item.date <= '2026-12-15');
    assert.ok(item.amount <= 350000);
    if (i > 0) {
      assert.ok(superindoFirstHalf.items[i - 1].date <= item.date);
    }
  }
});

test('transaction input validation rejects empty fields and invalid amounts', () => {
  const bad = validateTransactionInput({
    date: '2026-12-27',
    title: '   ',
    merchant: '',
    category: 'makanan',
    type: 'kebutuhan',
    amount: '0',
  });
  assert.equal(bad.valid, false);
  if (!bad.valid) {
    assert.ok(bad.errors.title);
    assert.ok(bad.errors.merchant);
    assert.ok(bad.errors.amount);
  }

  const good = validateTransactionInput({
    date: '2026-12-27',
    title: 'Makan Siang',
    merchant: 'Warung Padang',
    category: 'makanan',
    type: 'kebutuhan',
    amount: '45.000',
  });
  assert.equal(good.valid, true);
  if (good.valid) {
    assert.equal(good.parsedAmount, 45000);
  }
});

test('custom category creation validates names, rejects duplicates, and integrates with analytics', () => {
  const tooShort = createCustomCategory(
    { label: 'A', defaultType: 'keinginan', iconKey: 'gift', colorKey: 'violet' },
    CATEGORY_LIST
  );
  assert.equal(tooShort.ok, false);

  const duplicate = createCustomCategory(
    { label: 'makanan & minuman', defaultType: 'kebutuhan', iconKey: 'coffee', colorKey: 'teal' },
    CATEGORY_LIST
  );
  assert.equal(duplicate.ok, false);

  const created = createCustomCategory(
    {
      label: 'Donasi & Amal',
      defaultType: 'keinginan',
      iconKey: 'gift',
      colorKey: 'violet',
    },
    CATEGORY_LIST
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;

  assert.equal(created.category.label, 'Donasi & Amal');
  assert.equal(created.category.isCustom, true);
  assert.equal(created.category.iconKey, 'gift');

  const allCategories = [...CATEGORY_LIST, created.category];
  const withCustomTx: Transaction[] = [
    ...filterTransactionsByMonth(sampleTransactions, '2026-12'),
    {
      id: 't-custom-1',
      date: '2026-12-20',
      title: 'Santunan Akhir Tahun',
      merchant: 'Kitabisa',
      category: created.category.id,
      type: 'keinginan',
      amount: 175000,
    },
  ];

  const breakdown = computeCategoryBreakdown(withCustomTx, allCategories);
  const customItem = breakdown.find((b) => b.category === created.category.id);
  assert.ok(customItem);
  assert.equal(customItem.label, 'Donasi & Amal');
  assert.equal(customItem.amount, 175000);

  const searchByCustomLabel = filterAndPaginateTransactions(withCustomTx, {
    searchQuery: 'donasi',
    categories: allCategories,
  });
  assert.equal(searchByCustomLabel.totalItems, 1);
  assert.equal(searchByCustomLabel.items[0].id, 't-custom-1');
});

test('color palette options validate cleanly', () => {
  assert.ok(COLOR_PALETTES.length >= 5);
  for (const p of COLOR_PALETTES) {
    assert.equal(isValidColorPalette(p.id), true);
  }
  assert.equal(isValidColorPalette('neon_invalid'), false);
});
