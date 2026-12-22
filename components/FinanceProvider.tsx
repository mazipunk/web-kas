'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Budget,
  ChatMessage,
  CustomCategory,
  SavingsGoal,
  Transaction,
  UserSettings,
} from '@/types/finance';
import {
  createSeedBudgets,
  createSeedGoals,
  createSeedTransactions,
  DEFAULT_SETTINGS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '@/lib/seedData';
import { getCurrentMonthKey } from '@/lib/format';

export type AIModalTab = 'nl' | 'ocr' | 'manual';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface FinanceContextValue {
  isHydrated: boolean;
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  settings: UserSettings;
  chatMessages: ChatMessage[];
  allExpenseCategories: string[];
  allIncomeCategories: string[];

  // Quick Add Modal
  isQuickAddOpen: boolean;
  quickAddTab: AIModalTab;
  openQuickAdd: (tab?: AIModalTab) => void;
  closeQuickAdd: () => void;

  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Transactions CRUD
  addTransactions: (items: Omit<Transaction, 'id' | 'createdAt'>[]) => void;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Budgets CRUD
  upsertBudget: (category: string, limit: number, month?: string) => void;
  deleteBudget: (id: string) => void;

  // Goals CRUD
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  contributeGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;

  // Settings & Categories
  updateSettings: (patch: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  addCustomCategory: (cat: Omit<CustomCategory, 'id'>) => void;
  deleteCustomCategory: (id: string) => void;
  resetDemoData: () => void;

  // Chat
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChatMessages: () => void;
}

const STORAGE_KEYS = {
  transactions: 'smartfin_transactions_v1',
  budgets: 'smartfin_budgets_v1',
  goals: 'smartfin_goals_v1',
  settings: 'smartfin_settings_v1',
  chat: 'smartfin_chat_v1',
};

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'welcome-1',
    role: 'assistant',
    content:
      'Halo! Saya **SmartFin AI Advisor**. Saya terhubung langsung dengan data transaksi, anggaran, dan target tabungan Anda secara *real-time*.\n\nCoba tanyakan:\n- *"Berapa total pengeluaran saya untuk makan bulan ini?"*\n- *"Apakah keuangan saya sehat?"*\n- *"Beri saran cara menghemat 20% bulan depan berdasarkan transaksi saya."*',
    timestamp: new Date().toISOString(),
    engine: 'mock',
  },
];

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<AIModalTab>('nl');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Load from localStorage once on mount
  useEffect(() => {
    try {
      const rawTx = localStorage.getItem(STORAGE_KEYS.transactions);
      const rawBudgets = localStorage.getItem(STORAGE_KEYS.budgets);
      const rawGoals = localStorage.getItem(STORAGE_KEYS.goals);
      const rawSettings = localStorage.getItem(STORAGE_KEYS.settings);
      const rawChat = localStorage.getItem(STORAGE_KEYS.chat);

      setTransactions(rawTx ? JSON.parse(rawTx) : createSeedTransactions());
      setBudgets(rawBudgets ? JSON.parse(rawBudgets) : createSeedBudgets());
      setGoals(rawGoals ? JSON.parse(rawGoals) : createSeedGoals());
      setSettings(rawSettings ? { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } : DEFAULT_SETTINGS);
      setChatMessages(rawChat ? JSON.parse(rawChat) : INITIAL_CHAT);
    } catch {
      setTransactions(createSeedTransactions());
      setBudgets(createSeedBudgets());
      setGoals(createSeedGoals());
      setSettings(DEFAULT_SETTINGS);
      setChatMessages(INITIAL_CHAT);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist changes
  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
  }, [budgets, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
  }, [goals, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(chatMessages));
  }, [chatMessages, isHydrated]);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openQuickAdd = useCallback((tab: AIModalTab = 'nl') => {
    setQuickAddTab(tab);
    setIsQuickAddOpen(true);
  }, []);

  const closeQuickAdd = useCallback(() => {
    setIsQuickAddOpen(false);
  }, []);

  const addTransactions = useCallback(
    (items: Omit<Transaction, 'id' | 'createdAt'>[]) => {
      const now = new Date().toISOString();
      const created: Transaction[] = items.map((item, idx) => ({
        ...item,
        id: `tx-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
      }));
      setTransactions((prev) => [...created, ...prev]);
      showToast(
        created.length > 1
          ? `${created.length} transaksi berhasil disimpan`
          : 'Transaksi berhasil disimpan',
        'success'
      );
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    (id: string, patch: Partial<Transaction>) => {
      setTransactions((prev) => prev.map((tx) => (tx.id === id ? { ...tx, ...patch } : tx)));
      showToast('Transaksi berhasil diperbarui', 'success');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      showToast('Transaksi berhasil dihapus', 'info');
    },
    [showToast]
  );

  const upsertBudget = useCallback(
    (category: string, limit: number, month = getCurrentMonthKey()) => {
      setBudgets((prev) => {
        const idx = prev.findIndex((b) => b.category === category && b.month === month);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], limit };
          return copy;
        }
        return [
          ...prev,
          { id: `b-${Date.now()}`, category, limit, month },
        ];
      });
      showToast(`Anggaran "${category}" berhasil disimpan`, 'success');
    },
    [showToast]
  );

  const deleteBudget = useCallback(
    (id: string) => {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      showToast('Anggaran dihapus', 'info');
    },
    [showToast]
  );

  const addGoal = useCallback(
    (goal: Omit<SavingsGoal, 'id'>) => {
      setGoals((prev) => [...prev, { ...goal, id: `goal-${Date.now()}` }]);
      showToast(`Target "${goal.name}" berhasil dibuat`, 'success');
    },
    [showToast]
  );

  const contributeGoal = useCallback(
    (id: string, amount: number) => {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === id ? { ...g, currentAmount: Math.min(g.targetAmount * 2, g.currentAmount + amount) } : g
        )
      );
      showToast('Setoran tabungan berhasil ditambahkan', 'success');
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      showToast('Target tabungan dihapus', 'info');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      showToast('Pengaturan disimpan', 'success');
    },
    [showToast]
  );

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const addCustomCategory = useCallback(
    (cat: Omit<CustomCategory, 'id'>) => {
      setSettings((prev) => ({
        ...prev,
        customCategories: [
          ...prev.customCategories,
          { ...cat, id: `cat-${Date.now()}` },
        ],
      }));
      showToast(`Kategori "${cat.name}" ditambahkan`, 'success');
    },
    [showToast]
  );

  const deleteCustomCategory = useCallback(
    (id: string) => {
      setSettings((prev) => ({
        ...prev,
        customCategories: prev.customCategories.filter((c) => c.id !== id),
      }));
      showToast('Kategori kustom dihapus', 'info');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const seedTx = createSeedTransactions();
    const seedB = createSeedBudgets();
    const seedG = createSeedGoals();
    setTransactions(seedTx);
    setBudgets(seedB);
    setGoals(seedG);
    setChatMessages(INITIAL_CHAT);
    showToast('Data demo berhasil di-reset ke kondisi awal', 'info');
  }, [showToast]);

  const addChatMessage = useCallback((msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    setChatMessages((prev) => [
      ...prev,
      {
        ...msg,
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, []);

  const clearChatMessages = useCallback(() => {
    setChatMessages(INITIAL_CHAT);
  }, []);

  const allExpenseCategories = [
    ...EXPENSE_CATEGORIES,
    ...settings.customCategories.filter((c) => c.type === 'expense').map((c) => c.name),
  ];

  const allIncomeCategories = [
    ...INCOME_CATEGORIES,
    ...settings.customCategories.filter((c) => c.type === 'income').map((c) => c.name),
  ];

  return (
    <FinanceContext.Provider
      value={{
        isHydrated,
        transactions,
        budgets,
        goals,
        settings,
        chatMessages,
        allExpenseCategories,
        allIncomeCategories,
        isQuickAddOpen,
        quickAddTab,
        openQuickAdd,
        closeQuickAdd,
        toasts,
        showToast,
        dismissToast,
        addTransactions,
        updateTransaction,
        deleteTransaction,
        upsertBudget,
        deleteBudget,
        addGoal,
        contributeGoal,
        deleteGoal,
        updateSettings,
        toggleTheme,
        addCustomCategory,
        deleteCustomCategory,
        resetDemoData,
        addChatMessage,
        clearChatMessages,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used inside FinanceProvider');
  }
  return ctx;
}
