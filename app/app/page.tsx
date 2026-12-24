'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Sparkles,
  ArrowRight,
  HeartPulse,
  Bot,
  Camera,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useFinance } from '@/components/FinanceProvider';
import {
  calculateHealthScore,
  calculateKPIs,
  getCashflowSeries,
  getCategoryBreakdown,
} from '@/lib/financeAnalytics';
import { formatCompactRupiah, formatDateID, formatRupiah } from '@/lib/format';
import { CATEGORY_COLORS } from '@/lib/seedData';

export default function DashboardPage() {
  const { isHydrated, transactions, budgets, settings, openQuickAdd } = useFinance();

  if (!isHydrated) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  const kpis = calculateKPIs(transactions);
  const cashflow = getCashflowSeries(transactions);
  const breakdown = getCategoryBreakdown(transactions);
  const health = calculateHealthScore(transactions, budgets);
  const recentTx = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const healthColorClasses = {
    emerald: {
      badge: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300',
      bar: 'bg-emerald-500',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    amber: {
      badge: 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300',
      bar: 'bg-amber-500',
      text: 'text-amber-600 dark:text-amber-400',
    },
    rose: {
      badge: 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300',
      bar: 'bg-rose-500',
      text: 'text-rose-600 dark:text-rose-400',
    },
  }[health.color];

  return (
    <div className="space-y-6">
      {/* Greeting & Quick AI Actions */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 p-5 sm:p-6 text-white shadow-lg shadow-indigo-500/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-indigo-100 text-xs sm:text-sm font-medium">
            Halo, {settings.profileName}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
            Ringkasan Keuangan Cerdas Anda
          </h2>
          <p className="text-indigo-100/90 text-xs sm:text-sm mt-1">
            Catat pengeluaran cukup dengan kalimat sehari-hari atau scan struk belanja.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => openQuickAdd('nl')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs sm:text-sm font-semibold shadow-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Input Bahasa Alami
          </button>
          <button
            onClick={() => openQuickAdd('ocr')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs sm:text-sm font-semibold backdrop-blur-xs transition-colors"
          >
            <Camera className="w-4 h-4" />
            Scan Struk
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Saldo
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-3">
            {formatRupiah(kpis.totalBalance)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Akumulasi seluruh transaksi
          </p>
        </div>

        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pemasukan (Bulan Ini)
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-3">
            {formatRupiah(kpis.monthlyIncome)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gaji, bonus & pendapatan lain
          </p>
        </div>

        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pengeluaran (Bulan Ini)
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-3">
            {formatRupiah(kpis.monthlyExpense)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Bulan lalu: {formatRupiah(kpis.prevMonthExpense)}
          </p>
        </div>

        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Rasio Tabungan
            </span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-3">
            {kpis.savingsRate}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {kpis.savingsRate >= 20 ? 'Di atas target ideal 20%' : 'Target ideal minimal 20%'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cashflow Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Arus Kas 6 Bulan Terakhir
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Perbandingan pemasukan vs pengeluaran bulanan
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Pemasukan
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Pengeluaran
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashflow} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactRupiah(Number(v))}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  formatter={(value, name) => [
                    formatRupiah(Number(value ?? 0)),
                    name === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.2)',
                    backgroundColor: settings.theme === 'dark' ? '#0f172a' : '#ffffff',
                    color: settings.theme === 'dark' ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="pemasukan" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="pengeluaran" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut */}
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Distribusi Pengeluaran
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Berdasarkan kategori bulan ini
            </p>
          </div>

          {breakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400 py-12">
              Belum ada pengeluaran bulan ini
            </div>
          ) : (
            <>
              <div className="h-52 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {breakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatRupiah(Number(value ?? 0))}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(148,163,184,0.2)',
                        backgroundColor: settings.theme === 'dark' ? '#0f172a' : '#ffffff',
                        color: settings.theme === 'dark' ? '#f8fafc' : '#0f172a',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2 max-h-36 overflow-y-auto pr-1">
                {breakdown.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-slate-700 dark:text-slate-300">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-white ml-2 shrink-0">
                      {item.percentage}% ({formatCompactRupiah(item.value)})
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Health Score + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Financial Health Score */}
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Skor Kesehatan Keuangan AI
                </h3>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${healthColorClasses.badge}`}>
                {health.label}
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className={`text-4xl font-extrabold ${healthColorClasses.text}`}>
                {health.score}
              </span>
              <span className="text-sm text-slate-400 font-medium">/ 100</span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${healthColorClasses.bar}`}
                style={{ width: `${health.score}%` }}
              />
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Insight Otomatis
              </p>
              {health.insights.map((insight, idx) => (
                <div
                  key={idx}
                  className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800"
                >
                  {insight}
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/app/asisten"
            className="mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors"
          >
            <Bot className="w-4 h-4" />
            Konsultasi dengan Asisten AI
          </Link>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Transaksi Terbaru
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                5 aktivitas keuangan terakhir Anda
              </p>
            </div>
            <Link
              href="/app/transaksi"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Lihat Semua
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTx.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Belum ada transaksi. Klik &quot;+ Catat via AI&quot; untuk memulai!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-3">Deskripsi</th>
                    <th className="pb-3 px-3">Kategori</th>
                    <th className="pb-3 px-3 hidden sm:table-cell">Metode</th>
                    <th className="pb-3 px-3 hidden md:table-cell">Tanggal</th>
                    <th className="pb-3 pl-3 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                  {recentTx.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-100">
                        <div className="truncate max-w-[180px] sm:max-w-[240px]">
                          {tx.description}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: CATEGORY_COLORS[tx.category] ?? '#64748b' }}
                          />
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400 hidden sm:table-cell whitespace-nowrap">
                        {tx.paymentMethod}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400 hidden md:table-cell whitespace-nowrap">
                        {formatDateID(tx.date)}
                      </td>
                      <td
                        className={`py-3 pl-3 text-right font-semibold whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatRupiah(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
