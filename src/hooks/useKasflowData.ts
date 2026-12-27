import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CATEGORY_LIST,
  buildCategoryMap,
  createCustomCategory,
} from '../data/categories';
import {
  DEFAULT_COLOR_PALETTE,
  isValidColorPalette,
  type ColorPaletteId,
} from '../data/themes';
import {
  DEFAULT_ACTIVE_MONTH,
  REALTIME_INCOMING_QUEUE,
  buildInitialTransactions,
} from '../data/seedTransactions';
import type {
  CategoryMeta,
  CustomCategoryInput,
  SpendingType,
  Transaction,
  TransactionInput,
} from '../types/finance';
import { validateTransactionInput } from '../utils/financeAnalytics';

const STORAGE_TX_KEY = 'kasflow_transactions_v2';
const LEGACY_STORAGE_TX_KEY = 'kasflow_transactions_v1';
const STORAGE_SYNC_IDX_KEY = 'kasflow_sync_cursor_v2';
const STORAGE_UPDATED_KEY = 'kasflow_last_updated_v1';
const STORAGE_THEME_KEY = 'kasflow_theme';
const STORAGE_PALETTE_KEY = 'kasflow_color_palette_v1';
const STORAGE_CUSTOM_CATEGORIES_KEY = 'kasflow_custom_categories_v1';

function loadInitialColorPalette(): ColorPaletteId {
  try {
    const saved = localStorage.getItem(STORAGE_PALETTE_KEY);
    if (isValidColorPalette(saved)) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_COLOR_PALETTE;
}

function loadCustomCategories(): CategoryMeta[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_CATEGORIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CategoryMeta =>
        typeof item?.id === 'string' &&
        typeof item?.label === 'string' &&
        typeof item?.shortLabel === 'string' &&
        typeof item?.iconBgClass === 'string' &&
        typeof item?.iconTextClass === 'string' &&
        typeof item?.barClass === 'string'
    );
  } catch {
    return [];
  }
}

function loadInitialTransactions(): Transaction[] {
  try {
    const rawV2 = localStorage.getItem(STORAGE_TX_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => {
          const { paymentMethod: _removed, ...rest } = item as Transaction & {
            paymentMethod?: string;
          };
          return rest as Transaction;
        });
      }
    }

    // Smooth migration from v1: keep any user-added custom transactions on top of updated v2 seed
    const baseSeed = buildInitialTransactions();
    const rawV1 = localStorage.getItem(LEGACY_STORAGE_TX_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1);
      if (Array.isArray(parsedV1)) {
        const userCreated = (parsedV1 as Transaction[]).filter(
          (tx) => typeof tx?.id === 'string' && tx.id.startsWith('tx-user-')
        );
        if (userCreated.length > 0) {
          return [...userCreated, ...baseSeed];
        }
      }
    }
    return baseSeed;
  } catch {
    // Fallback to deterministic seed data if storage is unavailable
  }
  return buildInitialTransactions();
}

function loadSyncCursor(): number {
  try {
    const raw = localStorage.getItem(STORAGE_SYNC_IDX_KEY);
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 0) return num;
  } catch {
    // ignore
  }
  return 0;
}

function loadLastUpdated(): Date {
  try {
    const raw = localStorage.getItem(STORAGE_UPDATED_KEY);
    if (raw) {
      const d = new Date(raw);
      if (!Number.isNaN(d.getTime())) return d;
    }
  } catch {
    // ignore
  }
  return new Date();
}

function loadInitialDarkMode(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
  } catch {
    return false;
  }
}

export interface UpdateResult {
  addedTransaction: Transaction | null;
  updatedAt: Date;
}

export function useKasflowData() {
  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialTransactions);
  const [customCategories, setCustomCategories] = useState<CategoryMeta[]>(loadCustomCategories);
  const [syncCursor, setSyncCursor] = useState<number>(loadSyncCursor);
  const [lastUpdated, setLastUpdated] = useState<Date>(loadLastUpdated);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [activeMonth, setActiveMonth] = useState<string>(DEFAULT_ACTIVE_MONTH);
  const [isDark, setIsDark] = useState<boolean>(loadInitialDarkMode);
  const [colorPalette, setColorPalette] = useState<ColorPaletteId>(loadInitialColorPalette);

  const categories = useMemo(
    () => [...CATEGORY_LIST, ...customCategories],
    [customCategories]
  );

  const categoryMap = useMemo(() => buildCategoryMap(categories), [categories]);

  // Persist transactions
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TX_KEY, JSON.stringify(transactions));
    } catch {
      // ignore quota issues
    }
  }, [transactions]);

  // Persist custom categories
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_CUSTOM_CATEGORIES_KEY,
        JSON.stringify(customCategories)
      );
    } catch {
      // ignore quota issues
    }
  }, [customCategories]);

  // Persist sync cursor
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SYNC_IDX_KEY, String(syncCursor));
    } catch {
      // ignore
    }
  }, [syncCursor]);

  // Persist last updated timestamp
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UPDATED_KEY, lastUpdated.toISOString());
    } catch {
      // ignore
    }
  }, [lastUpdated]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Sync color palette attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (colorPalette === DEFAULT_COLOR_PALETTE) {
      delete root.dataset.palette;
    } else {
      root.dataset.palette = colorPalette;
    }
    try {
      localStorage.setItem(STORAGE_PALETTE_KEY, colorPalette);
    } catch {
      // ignore
    }
  }, [colorPalette]);

  const toggleDarkMode = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const triggerRealtimeUpdate = useCallback(async (): Promise<UpdateResult> => {
    setIsUpdating(true);
    await new Promise((resolve) => setTimeout(resolve, 380));

    let addedTransaction: Transaction | null = null;
    const now = new Date();

    if (syncCursor < REALTIME_INCOMING_QUEUE.length) {
      const nextTemplate = REALTIME_INCOMING_QUEUE[syncCursor];
      const paddedDay = String(nextTemplate.day).padStart(2, '0');
      const targetMonth = activeMonth || DEFAULT_ACTIVE_MONTH;
      const newTx: Transaction = {
        id: `tx-live-${Date.now()}-${syncCursor}`,
        date: `${targetMonth}-${paddedDay}`,
        title: nextTemplate.title,
        merchant: nextTemplate.merchant,
        category: nextTemplate.category,
        type: nextTemplate.type,
        amount: nextTemplate.amount,
        note: nextTemplate.note,
      };
      addedTransaction = newTx;
      setTransactions((prev) => [newTx, ...prev]);
      setSyncCursor((prev) => prev + 1);
    } else {
      setTransactions((prev) => [...prev]);
    }

    setLastUpdated(now);
    setIsUpdating(false);

    return { addedTransaction, updatedAt: now };
  }, [activeMonth, syncCursor]);

  const addTransaction = useCallback(
    (
      input: TransactionInput
    ): { ok: true; transaction: Transaction } | { ok: false; errors: Record<string, string> } => {
      const validation = validateTransactionInput(input);
      if (!validation.valid) {
        return { ok: false, errors: validation.errors };
      }

      const newTx: Transaction = {
        id: `tx-user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        date: input.date,
        title: input.title.trim(),
        merchant: input.merchant.trim(),
        category: input.category,
        type: input.type,
        amount: validation.parsedAmount,
        note: input.note?.trim() || undefined,
      };

      setTransactions((prev) => [newTx, ...prev]);
      setLastUpdated(new Date());
      setActiveMonth(input.date.slice(0, 7));

      return { ok: true, transaction: newTx };
    },
    []
  );

  const updateTransaction = useCallback(
    (
      id: string,
      input: TransactionInput
    ): { ok: true; transaction: Transaction } | { ok: false; errors: Record<string, string> } => {
      const validation = validateTransactionInput(input);
      if (!validation.valid) {
        return { ok: false, errors: validation.errors };
      }

      const updatedTx: Transaction = {
        id,
        date: input.date,
        title: input.title.trim(),
        merchant: input.merchant.trim(),
        category: input.category,
        type: input.type,
        amount: validation.parsedAmount,
        note: input.note?.trim() || undefined,
      };

      setTransactions((prev) =>
        prev.map((tx) => (tx.id === id ? updatedTx : tx))
      );
      setLastUpdated(new Date());
      setActiveMonth(input.date.slice(0, 7));

      return { ok: true, transaction: updatedTx };
    },
    []
  );

  const classifyTransaction = useCallback((id: string, nextType: SpendingType) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, type: nextType } : tx))
    );
    setLastUpdated(new Date());
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    setLastUpdated(new Date());
  }, []);

  const addCategory = useCallback(
    (
      input: CustomCategoryInput
    ): { ok: true; category: CategoryMeta } | { ok: false; error: string } => {
      const result = createCustomCategory(input, categories);
      if (!result.ok) {
        return result;
      }
      setCustomCategories((prev) => [...prev, result.category]);
      setLastUpdated(new Date());
      return result;
    },
    [categories]
  );

  const deleteCategory = useCallback(
    (id: string): { ok: true } | { ok: false; error: string } => {
      const target = customCategories.find((c) => c.id === id);
      if (!target) {
        return { ok: false, error: 'Kategori bawaan tidak dapat dihapus.' };
      }
      const usageCount = transactions.filter((tx) => tx.category === id).length;
      if (usageCount > 0) {
        return {
          ok: false,
          error: `Kategori "${target.label}" masih dipakai oleh ${usageCount} transaksi. Ubah kategori transaksinya dulu sebelum menghapus.`,
        };
      }
      setCustomCategories((prev) => prev.filter((c) => c.id !== id));
      setLastUpdated(new Date());
      return { ok: true };
    },
    [customCategories, transactions]
  );

  return {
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
  };
}
