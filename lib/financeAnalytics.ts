import { Budget, HealthScoreResult, Transaction } from '@/types/finance';
import { CATEGORY_COLORS } from './seedData';
import { getCurrentMonthKey, getLast6Months, getMonthKeyOffset } from './format';

export interface DashboardKPIs {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  savingsRate: number;
  prevMonthExpense: number;
}

export function calculateKPIs(transactions: Transaction[]): DashboardKPIs {
  const currentMonth = getCurrentMonthKey();
  const prevMonth = getMonthKeyOffset(-1);

  let totalIncomeAll = 0;
  let totalExpenseAll = 0;
  let monthlyIncome = 0;
  let monthlyExpense = 0;
  let prevMonthExpense = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncomeAll += tx.amount;
      if (tx.date.startsWith(currentMonth)) {
        monthlyIncome += tx.amount;
      }
    } else {
      totalExpenseAll += tx.amount;
      if (tx.date.startsWith(currentMonth)) {
        monthlyExpense += tx.amount;
      } else if (tx.date.startsWith(prevMonth)) {
        prevMonthExpense += tx.amount;
      }
    }
  }

  const totalBalance = totalIncomeAll - totalExpenseAll;
  const savingsRate =
    monthlyIncome > 0
      ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
      : 0;

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    savingsRate,
    prevMonthExpense,
  };
}

export interface CashflowPoint {
  month: string;
  monthKey: string;
  pemasukan: number;
  pengeluaran: number;
}

export function getCashflowSeries(transactions: Transaction[]): CashflowPoint[] {
  const months = getLast6Months();
  return months.map(({ key, label }) => {
    let pemasukan = 0;
    let pengeluaran = 0;
    for (const tx of transactions) {
      if (tx.date.startsWith(key)) {
        if (tx.type === 'income') pemasukan += tx.amount;
        else pengeluaran += tx.amount;
      }
    }
    return { month: label, monthKey: key, pemasukan, pengeluaran };
  });
}

export interface CategoryBreakdownPoint {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

export function getCategoryBreakdown(
  transactions: Transaction[],
  monthKey = getCurrentMonthKey()
): CategoryBreakdownPoint[] {
  const map = new Map<string, number>();
  let total = 0;

  for (const tx of transactions) {
    if (tx.type === 'expense' && tx.date.startsWith(monthKey)) {
      map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
      total += tx.amount;
    }
  }

  return Array.from(map.entries())
    .map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name] ?? '#64748b',
      percentage: total > 0 ? Math.round((value / total) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);
}

export function calculateHealthScore(
  transactions: Transaction[],
  budgets: Budget[]
): HealthScoreResult {
  const kpis = calculateKPIs(transactions);
  const currentMonth = getCurrentMonthKey();
  const prevMonth = getMonthKeyOffset(-1);

  let score = 50;
  const insights: string[] = [];

  // 1. Savings Rate impact (up to +30 or -20)
  if (kpis.savingsRate >= 30) {
    score += 30;
    insights.push(`Rasio tabungan Anda sangat sehat (${kpis.savingsRate}% dari pemasukan bulan ini).`);
  } else if (kpis.savingsRate >= 15) {
    score += 18;
    insights.push(`Rasio tabungan cukup baik (${kpis.savingsRate}%). Targetkan 25-30% untuk akselerasi aset.`);
  } else if (kpis.savingsRate > 0) {
    score += 6;
    insights.push(`Rasio tabungan masih tipis (${kpis.savingsRate}%). Pertimbangkan memangkas pos non-esensial.`);
  } else if (kpis.monthlyIncome > 0) {
    score -= 20;
    insights.push('Pengeluaran bulan ini melebihi pemasukan. Segera evaluasi arus kas Anda.');
  }

  // 2. Budget adherence (up to +20 or -15)
  const monthBudgets = budgets.filter((b) => b.month === currentMonth);
  let overBudgetCount = 0;
  let nearBudgetCount = 0;

  for (const b of monthBudgets) {
    const spent = transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth) && t.category === b.category)
      .reduce((acc, t) => acc + t.amount, 0);
    const ratio = b.limit > 0 ? spent / b.limit : 0;
    if (ratio > 1) overBudgetCount++;
    else if (ratio >= 0.8) nearBudgetCount++;
  }

  if (monthBudgets.length > 0) {
    if (overBudgetCount === 0 && nearBudgetCount === 0) {
      score += 20;
      insights.push('Seluruh kategori anggaran masih aman di bawah batas 80%.');
    } else if (overBudgetCount > 0) {
      score -= Math.min(15, overBudgetCount * 7);
      insights.push(`${overBudgetCount} kategori anggaran sudah melebihi batas bulan ini.`);
    } else {
      score += 10;
      insights.push(`${nearBudgetCount} kategori mendekati batas anggaran (>80%).`);
    }
  }

  // 3. Category MoM comparison insight (especially Makanan & Minuman)
  const foodThisMonth = transactions
    .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonth) && t.category === 'Makanan & Minuman')
    .reduce((s, t) => s + t.amount, 0);
  const foodPrevMonth = transactions
    .filter((t) => t.type === 'expense' && t.date.startsWith(prevMonth) && t.category === 'Makanan & Minuman')
    .reduce((s, t) => s + t.amount, 0);

  if (foodPrevMonth > 0 && foodThisMonth > 0) {
    const diffPct = Math.round(((foodThisMonth - foodPrevMonth) / foodPrevMonth) * 100);
    if (diffPct > 10) {
      insights.push(`Pengeluaran makanan naik ${diffPct}% dibanding bulan lalu.`);
    } else if (diffPct < -10) {
      insights.push(`Pengeluaran makanan turun ${Math.abs(diffPct)}% dibanding bulan lalu. Pertahankan!`);
    }
  }

  score = Math.max(0, Math.min(100, score));

  let label = 'Perlu Perhatian';
  let color: 'emerald' | 'amber' | 'rose' = 'rose';
  if (score >= 75) {
    label = 'Sangat Sehat';
    color = 'emerald';
  } else if (score >= 55) {
    label = 'Cukup Sehat';
    color = 'amber';
  }

  return { score, label, color, insights: insights.slice(0, 3) };
}
