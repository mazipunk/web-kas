import { Budget, CustomCategory, SavingsGoal, Transaction, UserSettings } from '@/types/finance';
import { getCurrentMonthKey, getMonthKeyOffset } from './format';

export const EXPENSE_CATEGORIES = [
  'Makanan & Minuman',
  'Transportasi',
  'Tagihan & Utilitas',
  'Belanja',
  'Hiburan',
  'Kesehatan',
  'Lainnya',
] as const;

export const INCOME_CATEGORIES = [
  'Gaji & Bonus',
  'Bisnis & Freelance',
  'Investasi',
  'Lainnya',
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  'Makanan & Minuman': '#f97316',
  Transportasi: '#3b82f6',
  'Tagihan & Utilitas': '#8b5cf6',
  Belanja: '#ec4899',
  Hiburan: '#eab308',
  Kesehatan: '#10b981',
  'Gaji & Bonus': '#059669',
  'Bisnis & Freelance': '#0ea5e9',
  Investasi: '#6366f1',
  Lainnya: '#64748b',
};

export const PAYMENT_METHODS = [
  'QRIS',
  'Tunai',
  'Transfer Bank',
  'E-Wallet',
  'Kartu Debit',
  'Kartu Kredit',
] as const;

function dateInMonth(monthOffset: number, day: number): string {
  const monthKey = getMonthKeyOffset(monthOffset);
  const [y, m] = monthKey.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  const clamped = Math.min(day, maxDay);
  return `${monthKey}-${String(clamped).padStart(2, '0')}`;
}

export function createSeedTransactions(): Transaction[] {
  const nowDay = new Date().getDate();
  const safeDay = (d: number) => Math.min(d, nowDay);

  const items: Omit<Transaction, 'id' | 'createdAt'>[] = [
    // Bulan ini (offset 0)
    {
      type: 'income',
      amount: 12500000,
      category: 'Gaji & Bonus',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(0, 1),
      description: 'Gaji Bulanan PT Teknologi Nusantara',
      notes: 'Gaji pokok + tunjangan',
      source: 'manual',
    },
    {
      type: 'income',
      amount: 2750000,
      category: 'Bisnis & Freelance',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(0, safeDay(6)),
      description: 'Proyek Desain UI Landing Page',
      notes: 'Pembayaran termin lunas',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 850000,
      category: 'Tagihan & Utilitas',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(0, safeDay(3)),
      description: 'Tagihan Listrik PLN & Internet Biznet',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 185000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(0, safeDay(4)),
      description: 'Belanja Groceries & Buah Segar',
      source: 'ai-ocr',
    },
    {
      type: 'expense',
      amount: 42000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(0, safeDay(7)),
      description: 'Kopi Kenangan & Roti Bakar',
      source: 'ai-text',
    },
    {
      type: 'expense',
      amount: 165000,
      category: 'Transportasi',
      paymentMethod: 'E-Wallet',
      date: dateInMonth(0, safeDay(9)),
      description: 'Top Up E-Money & GoRide Mingguan',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 480000,
      category: 'Belanja',
      paymentMethod: 'E-Wallet',
      date: dateInMonth(0, safeDay(11)),
      description: 'Kebutuhan Rumah Tangga Tokopedia',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 245000,
      category: 'Kesehatan',
      paymentMethod: 'Kartu Debit',
      date: dateInMonth(0, safeDay(13)),
      description: 'Vitamin & Cek Kesehatan Apotek K24',
      source: 'ai-ocr',
    },
    {
      type: 'expense',
      amount: 175000,
      category: 'Hiburan',
      paymentMethod: 'QRIS',
      date: dateInMonth(0, safeDay(15)),
      description: 'Tiket Bioskop XXI & Langganan Spotify',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 95000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(0, safeDay(18)),
      description: 'Makan Siang Sate Khas Senayan',
      source: 'ai-text',
    },
    {
      type: 'expense',
      amount: 68000,
      category: 'Transportasi',
      paymentMethod: 'Tunai',
      date: dateInMonth(0, safeDay(20)),
      description: 'Parkir & Bensin Pertamax',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 112000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(0, safeDay(21)),
      description: 'Makan Malam Ramen & Ocha',
      source: 'ai-text',
    },

    // Bulan -1
    {
      type: 'income',
      amount: 12500000,
      category: 'Gaji & Bonus',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-1, 1),
      description: 'Gaji Bulanan PT Teknologi Nusantara',
      source: 'manual',
    },
    {
      type: 'income',
      amount: 1500000,
      category: 'Investasi',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-1, 14),
      description: 'Dividen Reksa Dana & Saham',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 820000,
      category: 'Tagihan & Utilitas',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-1, 4),
      description: 'Listrik, Air PDAM & Paket Data',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 1150000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(-1, 12),
      description: 'Kuliner & Belanja Bahan Masak',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 540000,
      category: 'Transportasi',
      paymentMethod: 'E-Wallet',
      date: dateInMonth(-1, 16),
      description: 'Transportasi Harian & Tol',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 790000,
      category: 'Belanja',
      paymentMethod: 'Kartu Kredit',
      date: dateInMonth(-1, 22),
      description: 'Sepatu Lari & Perlengkapan Kerja',
      source: 'manual',
    },

    // Bulan -2
    {
      type: 'income',
      amount: 12000000,
      category: 'Gaji & Bonus',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-2, 1),
      description: 'Gaji Bulanan',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 790000,
      category: 'Tagihan & Utilitas',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-2, 5),
      description: 'Tagihan Internet & Listrik',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 1320000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(-2, 15),
      description: 'Makan Harian & Kopi',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 620000,
      category: 'Hiburan',
      paymentMethod: 'E-Wallet',
      date: dateInMonth(-2, 24),
      description: 'Konser Musik & Streaming',
      source: 'manual',
    },

    // Bulan -3
    {
      type: 'income',
      amount: 12000000,
      category: 'Gaji & Bonus',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-3, 1),
      description: 'Gaji Bulanan',
      source: 'manual',
    },
    {
      type: 'income',
      amount: 3200000,
      category: 'Bisnis & Freelance',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-3, 18),
      description: 'Konsultasi Sistem Web',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 1450000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(-3, 11),
      description: 'Konsumsi Bulanan & Traktir Tim',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 1100000,
      category: 'Belanja',
      paymentMethod: 'Kartu Debit',
      date: dateInMonth(-3, 20),
      description: 'Monitor Kerja & Aksesoris Meja',
      source: 'manual',
    },

    // Bulan -4
    {
      type: 'income',
      amount: 11500000,
      category: 'Gaji & Bonus',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-4, 1),
      description: 'Gaji Bulanan',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 810000,
      category: 'Tagihan & Utilitas',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-4, 6),
      description: 'Tagihan Rutin Bulanan',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 1180000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(-4, 17),
      description: 'Belanja Harian & Kafe',
      source: 'manual',
    },

    // Bulan -5
    {
      type: 'income',
      amount: 11500000,
      category: 'Gaji & Bonus',
      paymentMethod: 'Transfer Bank',
      date: dateInMonth(-5, 1),
      description: 'Gaji Bulanan',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 950000,
      category: 'Kesehatan',
      paymentMethod: 'Kartu Debit',
      date: dateInMonth(-5, 10),
      description: 'Perawatan Gigi & Medical Checkup',
      source: 'manual',
    },
    {
      type: 'expense',
      amount: 1050000,
      category: 'Makanan & Minuman',
      paymentMethod: 'QRIS',
      date: dateInMonth(-5, 19),
      description: 'Makan Siang & Belanja Dapur',
      source: 'manual',
    },
  ];

  return items.map((item, idx) => ({
    ...item,
    id: `seed-tx-${idx + 1}`,
    createdAt: new Date(Date.now() - idx * 3600_000).toISOString(),
  }));
}

export function createSeedBudgets(): Budget[] {
  const month = getCurrentMonthKey();
  return [
    { id: 'b-1', category: 'Makanan & Minuman', limit: 1500000, month },
    { id: 'b-2', category: 'Transportasi', limit: 600000, month },
    { id: 'b-3', category: 'Tagihan & Utilitas', limit: 1000000, month },
    { id: 'b-4', category: 'Belanja', limit: 500000, month },
    { id: 'b-5', category: 'Hiburan', limit: 400000, month },
    { id: 'b-6', category: 'Kesehatan', limit: 500000, month },
  ];
}

export function createSeedGoals(): SavingsGoal[] {
  const nextYear = new Date().getFullYear() + 1;
  return [
    {
      id: 'g-1',
      name: 'Dana Darurat 6 Bulan',
      targetAmount: 30000000,
      currentAmount: 18500000,
      deadline: `${nextYear}-10-01`,
      monthlyContribution: 2000000,
      color: '#10b981',
    },
    {
      id: 'g-2',
      name: 'Upgrade Laptop Kerja',
      targetAmount: 18000000,
      currentAmount: 11200000,
      deadline: `${nextYear}-06-15`,
      monthlyContribution: 1500000,
      color: '#3b82f6',
    },
    {
      id: 'g-3',
      name: 'Liburan Keluarga ke Bali',
      targetAmount: 12000000,
      currentAmount: 4800000,
      deadline: `${nextYear}-12-20`,
      monthlyContribution: 1000000,
      color: '#8b5cf6',
    },
  ];
}

export const DEFAULT_CUSTOM_CATEGORIES: CustomCategory[] = [];

export const DEFAULT_SETTINGS: UserSettings = {
  profileName: 'Andi Pratama',
  theme: 'light',
  geminiApiKey: '',
  customCategories: DEFAULT_CUSTOM_CATEGORIES,
};
