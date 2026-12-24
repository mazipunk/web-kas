'use client';

import React, { useState } from 'react';
import {
  Plus,
  Target,
  PiggyBank,
  Trash2,
  TrendingUp,
  Calendar,
  X,
} from 'lucide-react';
import { useFinance } from '@/components/FinanceProvider';
import { formatDateID, formatRupiah, getCurrentMonthKey } from '@/lib/format';

export default function AnggaranPage() {
  const {
    isHydrated,
    transactions,
    budgets,
    goals,
    allExpenseCategories,
    upsertBudget,
    deleteBudget,
    addGoal,
    contributeGoal,
    deleteGoal,
  } = useFinance();

  // Budget form state
  const [budgetCategory, setBudgetCategory] = useState(
    allExpenseCategories[0] || 'Makanan & Minuman'
  );
  const [budgetLimit, setBudgetLimit] = useState('');

  // Goal modal state
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalMonthly, setGoalMonthly] = useState('1000000');
  const [goalDeadline, setGoalDeadline] = useState('');

  // Contribute modal state
  const [contributingGoalId, setContributingGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('500000');

  if (!isHydrated) {
    return <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  const currentMonth = getCurrentMonthKey();

  const monthBudgets = budgets.filter((b) => b.month === currentMonth);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = Number(budgetLimit.replace(/\D/g, ''));
    if (!limit || limit <= 0) return;
    upsertBudget(budgetCategory, limit, currentMonth);
    setBudgetLimit('');
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(goalTarget.replace(/\D/g, ''));
    const current = Number(goalCurrent.replace(/\D/g, '')) || 0;
    const monthly = Number(goalMonthly.replace(/\D/g, '')) || 500000;
    if (!goalName.trim() || !target) return;

    addGoal({
      name: goalName.trim(),
      targetAmount: target,
      currentAmount: current,
      monthlyContribution: monthly,
      deadline: goalDeadline,
      color: '#6366f1',
    });
    setGoalName('');
    setGoalTarget('');
    setGoalCurrent('');
    setIsGoalModalOpen(false);
  };

  const handleConfirmDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributingGoalId) return;
    const amount = Number(depositAmount.replace(/\D/g, ''));
    if (!amount || amount <= 0) return;
    contributeGoal(contributingGoalId, amount);
    setContributingGoalId(null);
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: MONTHLY BUDGETING */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Batas Anggaran Bulanan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pantau pengeluaran per kategori agar tetap sesuai rencana
            </p>
          </div>
        </div>

        {/* Add/Update Budget Form */}
        <form
          onSubmit={handleSaveBudget}
          className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shadow-xs"
        >
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Kategori Pengeluaran
            </label>
            <select
              value={budgetCategory}
              onChange={(e) => setBudgetCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm outline-none"
            >
              {allExpenseCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-500 mb-1">
              Batas Maksimal (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={
                budgetLimit
                  ? new Intl.NumberFormat('id-ID').format(
                      Number(budgetLimit.replace(/\D/g, '')) || 0
                    )
                  : ''
              }
              onChange={(e) => setBudgetLimit(e.target.value.replace(/\D/g, ''))}
              placeholder="1.500.000"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm font-semibold outline-none"
              required
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Atur Anggaran
          </button>
        </form>

        {/* Budget Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {monthBudgets.map((b) => {
            const spent = transactions
              .filter(
                (t) =>
                  t.type === 'expense' &&
                  t.date.startsWith(currentMonth) &&
                  t.category === b.category
              )
              .reduce((sum, t) => sum + t.amount, 0);

            const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
            const barWidth = Math.min(100, pct);
            const isDanger = pct > 95;
            const isWarning = pct >= 75 && pct <= 95;

            const barColor = isDanger
              ? 'bg-rose-500'
              : isWarning
              ? 'bg-amber-500'
              : 'bg-emerald-500';
            const badgeColor = isDanger
              ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
              : isWarning
              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
              : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300';

            return (
              <div
                key={b.id}
                className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {b.category}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Terpakai {formatRupiah(spent)} dari {formatRupiah(b.limit)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
                      {pct}%
                    </span>
                    <button
                      onClick={() => deleteBudget(b.id)}
                      className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                      title="Hapus anggaran"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {spent > b.limit
                    ? `Melebihi anggaran sebesar ${formatRupiah(spent - b.limit)}`
                    : `Sisa anggaran: ${formatRupiah(b.limit - spent)}`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: SAVINGS GOALS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Target Keuangan & Tabungan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Wujudkan impian finansial dengan pelacakan setoran rutin
            </p>
          </div>
          <button
            onClick={() => setIsGoalModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Buat Target Baru
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);
            const monthsNeeded =
              remaining === 0
                ? 0
                : g.monthlyContribution > 0
                ? Math.ceil(remaining / g.monthlyContribution)
                : null;

            return (
              <div
                key={g.id}
                className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <PiggyBank className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                          {g.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Target: {formatDateID(g.deadline)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteGoal(g.id)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                      title="Hapus target"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between text-xs mb-1.5">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatRupiah(g.currentAmount)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        dari {formatRupiah(g.targetAmount)} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {monthsNeeded === 0
                      ? 'Target sudah tercapai!'
                      : monthsNeeded !== null
                      ? `Estimasi tercapai dalam ~${monthsNeeded} bulan (setoran ${formatRupiah(
                          g.monthlyContribution
                        )}/bln)`
                      : 'Atur setoran bulanan untuk estimasi'}
                  </p>
                </div>

                <button
                  onClick={() => setContributingGoalId(g.id)}
                  className="w-full py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold transition-colors"
                >
                  + Tambah Setoran
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Create Goal Modal */}
      {isGoalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setIsGoalModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Buat Target Tabungan</h3>
              <button onClick={() => setIsGoalModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateGoal} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-slate-500">Nama Target *</label>
                <input
                  type="text"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="Contoh: Dana Darurat Rp10 Juta"
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-500">Target Nominal (Rp) *</label>
                  <input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="10000000"
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500">Saldo Awal (Rp)</label>
                  <input
                    type="number"
                    value={goalCurrent}
                    onChange={(e) => setGoalCurrent(e.target.value)}
                    placeholder="0"
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-500">Rencana Setoran/Bln</label>
                  <input
                    type="number"
                    value={goalMonthly}
                    onChange={(e) => setGoalMonthly(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500">Target Tanggal</label>
                  <input
                    type="date"
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsGoalModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
                >
                  Simpan Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributingGoalId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setContributingGoalId(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-3">Tambah Setoran Tabungan</h3>
            <form onSubmit={handleConfirmDeposit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-500">Nominal Setoran (Rp)</label>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setContributingGoalId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  Setor Sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
