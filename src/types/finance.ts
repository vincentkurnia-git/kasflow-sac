export type DefaultCategoryId =
  | 'makanan'
  | 'transportasi'
  | 'tagihan'
  | 'belanja_harian'
  | 'tempat_tinggal'
  | 'hiburan'
  | 'kesehatan'
  | 'pendidikan';

export type CategoryId = string;

export type CategoryIconKey =
  | 'utensils'
  | 'home'
  | 'shopping_bag'
  | 'receipt'
  | 'car'
  | 'film'
  | 'heart_pulse'
  | 'book_open'
  | 'gift'
  | 'paw_print'
  | 'plane'
  | 'shirt'
  | 'smartphone'
  | 'briefcase'
  | 'coffee'
  | 'piggy_bank'
  | 'sparkles'
  | 'tag';

export type CategoryColorKey =
  | 'teal'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'sky'
  | 'orange'
  | 'rose'
  | 'indigo'
  | 'violet'
  | 'slate';

export type SpendingType = 'kebutuhan' | 'keinginan' | 'belum_ditentukan';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  merchant: string;
  category: CategoryId;
  type: SpendingType;
  amount: number; // IDR integer
  note?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  defaultType: SpendingType;
  iconKey: CategoryIconKey;
  colorKey?: CategoryColorKey;
  accentHex: string;
  barClass: string;
  iconBgClass: string;
  iconTextClass: string;
  isCustom?: boolean;
}

export interface CustomCategoryInput {
  label: string;
  defaultType: SpendingType;
  iconKey: CategoryIconKey;
  colorKey: CategoryColorKey;
}

export interface MonthlyBarPoint {
  monthKey: string; // YYYY-MM
  shortLabel: string; // e.g., "Jul"
  fullLabel: string; // e.g., "Juli 2026"
  totalAmount: number;
  transactionCount: number;
  needsAmount: number;
  wantsAmount: number;
  unclassifiedAmount: number;
}

export interface CategoryBreakdownItem {
  category: CategoryId;
  label: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface NeedsVsWantsSummary {
  needsAmount: number;
  wantsAmount: number;
  unclassifiedAmount: number;
  needsPercentage: number;
  wantsPercentage: number;
  unclassifiedPercentage: number;
  needsCount: number;
  wantsCount: number;
  unclassifiedCount: number;
  totalAmount: number;
}

export interface CalendarCell {
  dateKey: string; // YYYY-MM-DD
  dayNumber: number;
  isCurrentMonth: boolean;
  totalAmount: number;
  transactionCount: number;
  transactions: Transaction[];
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface MerchantSummary {
  merchant: string;
  totalAmount: number;
  count: number;
  primaryCategory: CategoryId;
  percentageOfTotal: number;
}

export type TransactionSortOption =
  | 'date_desc'
  | 'date_asc'
  | 'amount_desc'
  | 'amount_asc';

export interface PaginatedTransactions {
  items: Transaction[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  startIndex: number;
  endIndex: number;
  filteredTotalAmount: number;
}

export interface TransactionInput {
  date: string;
  title: string;
  merchant: string;
  category: CategoryId;
  type: SpendingType;
  amount: string | number;
  note?: string;
}
