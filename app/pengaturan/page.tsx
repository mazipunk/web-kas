'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  KeyRound,
  Sun,
  Moon,
  Tag,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useFinance } from '@/components/FinanceProvider';
import { testGeminiConnection } from '@/services/aiService';
import { TransactionType } from '@/types/finance';

export default function PengaturanPage() {
  const {
    isHydrated,
    settings,
    updateSettings,
    toggleTheme,
    addCustomCategory,
    deleteCustomCategory,
    resetDemoData,
  } = useFinance();

  const [profileName, setProfileName] = useState(settings.profileName);
  const [apiKey, setApiKey] = useState(settings.geminiApiKey);
  const [testingAI, setTestingAI] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<TransactionType>('expense');

  useEffect(() => {
    if (isHydrated) {
      setProfileName(settings.profileName);
      setApiKey(settings.geminiApiKey);
    }
  }, [isHydrated, settings.profileName, settings.geminiApiKey]);

  if (!isHydrated) {
    return <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    updateSettings({ profileName: profileName.trim() });
  };

  const handleSaveAndTestAI = async (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ geminiApiKey: apiKey.trim() });
    setTestingAI(true);
    setTestResult(null);
    try {
      const res = await testGeminiConnection(apiKey.trim());
      setTestResult(res.message);
    } finally {
      setTestingAI(false);
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCustomCategory({
      name: newCatName.trim(),
      type: newCatType,
      color: '#6366f1',
    });
    setNewCatName('');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Profile & Theme */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Profil & Tampilan
          </h2>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            placeholder="Nama Anda"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
          >
            Simpan Nama
          </button>
        </form>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Mode Tampilan
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih tema terang atau gelap sesuai kenyamanan Anda
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                Mode Terang
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                Mode Gelap
              </>
            )}
          </button>
        </div>
      </div>

      {/* Gemini API Configuration */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Integrasi Google Gemini AI (Opsional)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kosongkan untuk menggunakan Smart Mock AI Engine bawaan secara instan.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveAndTestAI} className="space-y-3">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Masukkan GEMINI_API_KEY (opsional)..."
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm font-mono outline-none"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Atau atur via variabel <code>GEMINI_API_KEY</code> di <code>.env.local</code>
            </span>
            <button
              type="submit"
              disabled={testingAI}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
            >
              {testingAI ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Simpan & Uji Koneksi
            </button>
          </div>
          {testResult && (
            <p className="text-xs p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {testResult}
            </p>
          )}
        </form>
      </div>

      {/* Custom Categories */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <Tag className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Kategori Kustom
          </h2>
        </div>

        <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Nama kategori baru (misal: Pendidikan)"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm outline-none"
          />
          <select
            value={newCatType}
            onChange={(e) => setNewCatType(e.target.value as TransactionType)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm outline-none"
          >
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </form>

        {settings.customCategories.length === 0 ? (
          <p className="text-xs text-slate-400">Belum ada kategori kustom.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {settings.customCategories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium"
              >
                <span>{cat.name}</span>
                <span className="text-[10px] text-slate-400">
                  ({cat.type === 'income' ? 'Masuk' : 'Keluar'})
                </span>
                <button
                  onClick={() => deleteCustomCategory(cat.id)}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Reset Demo Data */}
      <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-rose-900 dark:text-rose-200">
            Reset Data Demo
          </h3>
          <p className="text-xs text-rose-700 dark:text-rose-300/80 mt-0.5">
            Mengembalikan seluruh transaksi, anggaran, dan target tabungan ke data demo awal.
          </p>
        </div>
        <button
          onClick={resetDemoData}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold shrink-0 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
