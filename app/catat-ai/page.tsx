'use client';

import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { AIEntryWorkspace } from '@/components/AIEntryWorkspace';
import { useFinance } from '@/components/FinanceProvider';
import { formatDateID, formatRupiah } from '@/lib/format';

export default function CatatAIPage() {
  const { transactions, isHydrated } = useFinance();

  const recentAI = transactions
    .filter((t) => t.source === 'ai-text' || t.source === 'ai-ocr')
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Pencatatan Keuangan Berbasis AI
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih metode input: Bahasa Alami, Scan Struk OCR, atau Input Manual
            </p>
          </div>
        </div>

        <AIEntryWorkspace initialTab="nl" />
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Tips Input Bahasa Alami
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Anda bisa menggabungkan beberapa transaksi sekaligus dengan kata{' '}
                <strong>&quot;dan&quot;</strong> atau tanda koma.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Gunakan singkatan umum seperti <strong>25rb</strong>, <strong>1.5jt</strong>,{' '}
                <strong>qris</strong>, <strong>cash</strong>, atau <strong>transfer</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Sertakan kata <strong>kemarin</strong> jika transaksi terjadi kemarin.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Terakhir Dicatat via AI
          </h3>
          {!isHydrated ? (
            <p className="text-xs text-slate-400">Memuat...</p>
          ) : recentAI.length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada transaksi dari AI.</p>
          ) : (
            <div className="space-y-2.5">
              {recentAI.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {tx.description}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {tx.category} • {formatDateID(tx.date)}
                    </p>
                  </div>
                  <span
                    className={`font-bold shrink-0 ${
                      tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {formatRupiah(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
