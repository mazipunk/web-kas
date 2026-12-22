'use client';

import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { useFinance } from './FinanceProvider';
import { AIEntryWorkspace } from './AIEntryWorkspace';

export function QuickAddModal() {
  const { isQuickAddOpen, quickAddTab, closeQuickAdd } = useFinance();

  if (!isQuickAddOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      onClick={closeQuickAdd}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Catat Keuangan dengan AI
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ketik kalimat alami, scan struk, atau isi manual
              </p>
            </div>
          </div>
          <button
            onClick={closeQuickAdd}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <AIEntryWorkspace
          key={quickAddTab}
          initialTab={quickAddTab}
          onSuccess={closeQuickAdd}
        />
      </div>
    </div>
  );
}
