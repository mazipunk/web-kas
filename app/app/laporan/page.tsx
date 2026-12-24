'use client';

import React, { useState } from 'react';
import { Printer, FileBarChart2 } from 'lucide-react';
import { useFinance } from '@/components/FinanceProvider';
import { getCategoryBreakdown } from '@/lib/financeAnalytics';
import {
  formatDateID,
  formatRupiah,
  getCurrentMonthKey,
  getLast6Months,
  getMonthNameID,
} from '@/lib/format';

export default function LaporanPage() {
  const { isHydrated, transactions, settings } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState('');

  if (!isHydrated) {
    return <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  const months = getLast6Months();
  const activeMonth = selectedMonth || getCurrentMonthKey();

  const monthTx = transactions
    .filter((t) => t.date.startsWith(activeMonth))
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalIncome = monthTx
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = monthTx
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const netCashflow = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.round((netCashflow / totalIncome) * 100) : 0;

  const breakdown = getCategoryBreakdown(transactions, activeMonth);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileBarChart2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Laporan Keuangan Bulanan
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ringkasan siap cetak atau simpan sebagai PDF
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={activeMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium outline-none"
          >
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {getMonthNameID(m.key)}
              </option>
            ))}
          </select>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="print-container rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5 gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Smart Vin AI • Laporan Resmi
            </p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Periode {getMonthNameID(activeMonth)}
            </h3>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 sm:text-right">
            <p className="font-semibold text-slate-700 dark:text-slate-200">
              Pemilik: {settings.profileName}
            </p>
            <p>Dicetak: {formatDateID(new Date().toISOString().slice(0, 10))}</p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Total Pemasukan</p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {formatRupiah(totalIncome)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Total Pengeluaran</p>
            <p className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-1">
              {formatRupiah(totalExpense)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Arus Kas Bersih</p>
            <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">
              {formatRupiah(netCashflow)}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500">Rasio Tabungan</p>
            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-1">
              {savingsRate}%
            </p>
          </div>
        </div>

        {/* Category Breakdown Table */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Rincian Pengeluaran per Kategori
          </h4>
          {breakdown.length === 0 ? (
            <p className="text-xs text-slate-400">Tidak ada pengeluaran pada periode ini.</p>
          ) : (
            <div className="space-y-2">
              {breakdown.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between text-sm py-2 border-b border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.name}</span>
                  </div>
                  <div className="font-semibold">
                    {formatRupiah(cat.value)}{' '}
                    <span className="text-xs text-slate-400 font-normal">
                      ({cat.percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transaction List */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Daftar Transaksi ({monthTx.length})
          </h4>
          {monthTx.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada transaksi pada periode ini.</p>
          ) : (
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Tanggal</th>
                  <th className="py-2 px-3">Deskripsi</th>
                  <th className="py-2 px-3">Kategori</th>
                  <th className="py-2 pl-3 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {monthTx.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">
                      {formatDateID(tx.date)}
                    </td>
                    <td className="py-2 px-3 font-medium">{tx.description}</td>
                    <td className="py-2 px-3 text-slate-500">{tx.category}</td>
                    <td
                      className={`py-2 pl-3 text-right font-semibold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatRupiah(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
