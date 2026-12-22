'use client';

import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Camera,
  FileEdit,
  Loader2,
  Upload,
  Check,
  Trash2,
  Wand2,
  Receipt,
  AlertCircle,
} from 'lucide-react';
import { useFinance, AIModalTab } from './FinanceProvider';
import {
  parseNaturalLanguageWithAI,
  parseReceiptWithAI,
} from '@/services/aiService';
import { ParsedTransactionDraft, PaymentMethod, TransactionType } from '@/types/finance';
import { PAYMENT_METHODS } from '@/lib/seedData';
import { formatRupiah, getTodayISO } from '@/lib/format';

interface AIEntryWorkspaceProps {
  initialTab?: AIModalTab;
  onSuccess?: () => void;
}

const SAMPLE_PROMPTS = [
  'Tadi siang beli kopi kenangan 25rb pakai qris dan makan siang 35000 cash',
  'Bayar listrik PLN 350rb via transfer bank kemarin',
  'Terima gaji freelance desain web 2.5jt transfer BCA',
];

export function AIEntryWorkspace({
  initialTab = 'nl',
  onSuccess,
}: AIEntryWorkspaceProps) {
  const {
    addTransactions,
    allExpenseCategories,
    allIncomeCategories,
    settings,
    showToast,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<AIModalTab>(initialTab);

  // Tab 1: Natural Language State
  const [nlText, setNlText] = useState('');
  const [nlLoading, setNlLoading] = useState(false);
  const [nlDrafts, setNlDrafts] = useState<ParsedTransactionDraft[]>([]);
  const [nlEngine, setNlEngine] = useState<'gemini' | 'mock' | null>(null);

  // Tab 2: Receipt OCR State
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [ocrRawText, setOcrRawText] = useState<string>('');
  const [ocrMerchant, setOcrMerchant] = useState<string>('');
  const [ocrDrafts, setOcrDrafts] = useState<ParsedTransactionDraft[]>([]);
  const [ocrEngine, setOcrEngine] = useState<'gemini' | 'mock' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab 3: Manual State
  const [manualType, setManualType] = useState<TransactionType>('expense');
  const [manualAmount, setManualAmount] = useState('');
  const [manualCategory, setManualCategory] = useState(allExpenseCategories[0] || 'Makanan & Minuman');
  const [manualPayment, setManualPayment] = useState<PaymentMethod>('QRIS');
  const [manualDate, setManualDate] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualNotes, setManualNotes] = useState('');

  React.useEffect(() => {
    setManualDate((prev) => prev || getTodayISO());
  }, []);

  // Handlers: Natural Language
  const handleAnalyzeNL = async () => {
    if (!nlText.trim()) {
      showToast('Masukkan deskripsi transaksi terlebih dahulu', 'error');
      return;
    }
    setNlLoading(true);
    try {
      const res = await parseNaturalLanguageWithAI(nlText, settings.geminiApiKey);
      setNlDrafts(res.items);
      setNlEngine(res.engine);
      if (res.items.length === 0) {
        showToast('AI tidak menemukan nominal transaksi. Coba sertakan angka seperti "25rb".', 'error');
      }
    } finally {
      setNlLoading(false);
    }
  };

  const updateDraft = (
    setter: React.Dispatch<React.SetStateAction<ParsedTransactionDraft[]>>,
    index: number,
    patch: Partial<ParsedTransactionDraft>
  ) => {
    setter((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeDraft = (
    setter: React.Dispatch<React.SetStateAction<ParsedTransactionDraft[]>>,
    index: number
  ) => {
    setter((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveDrafts = (
    drafts: ParsedTransactionDraft[],
    source: 'ai-text' | 'ai-ocr',
    resetFn: () => void
  ) => {
    if (drafts.length === 0) return;
    addTransactions(
      drafts.map((d) => ({
        type: d.type,
        amount: d.amount,
        category: d.category,
        paymentMethod: d.paymentMethod,
        date: d.date,
        description: d.description,
        notes: d.notes,
        source,
      }))
    );
    resetFn();
    onSuccess?.();
  };

  // Handlers: Receipt OCR
  const processReceiptFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Harap unggah file gambar (JPG, PNG, WEBP)', 'error');
      return;
    }
    setOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setOcrPreviewUrl(base64);
      try {
        const res = await parseReceiptWithAI(file, base64, settings.geminiApiKey);
        setOcrMerchant(res.merchant);
        setOcrRawText(res.rawText);
        setOcrDrafts(res.items);
        setOcrEngine(res.engine);
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateSampleReceipt = async () => {
    setOcrLoading(true);
    setOcrPreviewUrl(null);
    const fakeFile = new File([''], 'struk-kopi-kenangan.jpg', { type: 'image/jpeg' });
    try {
      const res = await parseReceiptWithAI(fakeFile, '', settings.geminiApiKey);
      setOcrMerchant(res.merchant);
      setOcrRawText(res.rawText);
      setOcrDrafts(res.items);
      setOcrEngine(res.engine);
    } finally {
      setOcrLoading(false);
    }
  };

  // Handlers: Manual
  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(manualAmount.replace(/\D/g, ''));
    if (!numericAmount || numericAmount <= 0) {
      showToast('Nominal harus lebih besar dari Rp0', 'error');
      return;
    }
    if (!manualDesc.trim()) {
      showToast('Deskripsi transaksi wajib diisi', 'error');
      return;
    }
    addTransactions([
      {
        type: manualType,
        amount: numericAmount,
        category: manualCategory,
        paymentMethod: manualPayment,
        date: manualDate,
        description: manualDesc.trim(),
        notes: manualNotes.trim() || undefined,
        source: 'manual',
      },
    ]);
    setManualAmount('');
    setManualDesc('');
    setManualNotes('');
    onSuccess?.();
  };

  const renderDraftPreview = (
    drafts: ParsedTransactionDraft[],
    setter: React.Dispatch<React.SetStateAction<ParsedTransactionDraft[]>>,
    engine: 'gemini' | 'mock' | null,
    source: 'ai-text' | 'ai-ocr',
    onReset: () => void
  ) => {
    if (drafts.length === 0) return null;

    return (
      <div className="mt-5 space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Preview Hasil Ekstraksi AI ({drafts.length} Transaksi)
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              {engine === 'gemini' ? 'Gemini AI' : 'Smart Mock AI'}
            </span>
          </div>
        </div>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {drafts.map((draft, idx) => {
            const cats = draft.type === 'income' ? allIncomeCategories : allExpenseCategories;
            return (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      value={draft.type}
                      onChange={(e) => {
                        const newType = e.target.value as TransactionType;
                        updateDraft(setter, idx, {
                          type: newType,
                          category:
                            newType === 'income'
                              ? allIncomeCategories[0]
                              : allExpenseCategories[0],
                        });
                      }}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                        draft.type === 'income'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      <option value="expense">Pengeluaran</option>
                      <option value="income">Pemasukan</option>
                    </select>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Akurasi {Math.round(draft.confidence * 100)}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDraft(setter, idx)}
                    className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                    title="Hapus item ini"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Deskripsi
                    </label>
                    <input
                      type="text"
                      value={draft.description}
                      onChange={(e) =>
                        updateDraft(setter, idx, { description: e.target.value })
                      }
                      className="mt-0.5 w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Nominal (Rp)
                    </label>
                    <input
                      type="number"
                      value={draft.amount}
                      onChange={(e) =>
                        updateDraft(setter, idx, { amount: Number(e.target.value) || 0 })
                      }
                      className="mt-0.5 w-full px-2.5 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Kategori
                    </label>
                    <select
                      value={draft.category}
                      onChange={(e) =>
                        updateDraft(setter, idx, { category: e.target.value })
                      }
                      className="mt-0.5 w-full px-2.5 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {cats.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Metode
                      </label>
                      <select
                        value={draft.paymentMethod}
                        onChange={(e) =>
                          updateDraft(setter, idx, {
                            paymentMethod: e.target.value as PaymentMethod,
                          })
                        }
                        className="mt-0.5 w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      >
                        {PAYMENT_METHODS.map((pm) => (
                          <option key={pm} value={pm}>
                            {pm}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Tanggal
                      </label>
                      <input
                        type="date"
                        value={draft.date}
                        onChange={(e) =>
                          updateDraft(setter, idx, { date: e.target.value })
                        }
                        className="mt-0.5 w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total:{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {formatRupiah(drafts.reduce((s, d) => s + d.amount, 0))}
            </span>
          </p>
          <button
            type="button"
            onClick={() => handleSaveDrafts(drafts, source, onReset)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Check className="w-4 h-4" />
            Simpan {drafts.length > 1 ? `(${drafts.length} Transaksi)` : 'Transaksi'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setActiveTab('nl')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'nl'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Bahasa Alami</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ocr')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'ocr'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Camera className="w-4 h-4 shrink-0" />
          <span>Scan Struk</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('manual')}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'manual'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <FileEdit className="w-4 h-4 shrink-0" />
          <span>Manual</span>
        </button>
      </div>

      {/* TAB 1: NATURAL LANGUAGE */}
      {activeTab === 'nl' && (
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Ceritakan transaksi Anda dengan bahasa sehari-hari
          </label>
          <textarea
            rows={3}
            value={nlText}
            onChange={(e) => setNlText(e.target.value)}
            placeholder='Contoh: "Tadi siang beli kopi kenangan 25rb pakai qris dan makan siang 35000 cash"'
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
          />

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SAMPLE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setNlText(sample)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors text-left"
              >
                + {sample.slice(0, 48)}...
              </button>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleAnalyzeNL}
              disabled={nlLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-all"
            >
              {nlLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menganalisis dengan AI...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Ekstrak Otomatis
                </>
              )}
            </button>
          </div>

          {renderDraftPreview(nlDrafts, setNlDrafts, nlEngine, 'ai-text', () => {
            setNlText('');
            setNlDrafts([]);
            setNlEngine(null);
          })}
        </div>
      )}

      {/* TAB 2: RECEIPT OCR */}
      {activeTab === 'ocr' && (
        <div>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) processReceiptFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-6 text-center bg-slate-50/60 dark:bg-slate-900/40 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processReceiptFile(file);
              }}
            />
            {ocrLoading ? (
              <div className="flex flex-col items-center gap-2 py-4">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  AI sedang membaca teks & nominal struk...
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Seret & lepas gambar struk di sini, atau klik untuk memilih
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mendukung JPG, PNG, WEBP — otomatis mengekstrak merchant & total belanja
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Belum punya foto struk?
            </span>
            <button
              type="button"
              onClick={handleSimulateSampleReceipt}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              <Receipt className="w-3.5 h-3.5" />
              Coba Simulasi Struk Kopi Kenangan
            </button>
          </div>

          {(ocrRawText || ocrPreviewUrl) && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              {ocrPreviewUrl && (
                <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-900 max-h-40 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ocrPreviewUrl}
                    alt="Preview struk"
                    className="max-h-40 object-contain"
                  />
                </div>
              )}
              <div className={!ocrPreviewUrl ? 'sm:col-span-2' : ''}>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Teks Terbaca ({ocrMerchant}):
                </p>
                <pre className="text-[11px] font-mono text-slate-600 dark:text-slate-300 whitespace-pre-wrap bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 max-h-32 overflow-y-auto">
                  {ocrRawText}
                </pre>
              </div>
            </div>
          )}

          {renderDraftPreview(ocrDrafts, setOcrDrafts, ocrEngine, 'ai-ocr', () => {
            setOcrPreviewUrl(null);
            setOcrRawText('');
            setOcrMerchant('');
            setOcrDrafts([]);
            setOcrEngine(null);
          })}
        </div>
      )}

      {/* TAB 3: MANUAL INPUT */}
      {activeTab === 'manual' && (
        <form onSubmit={handleSaveManual} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setManualType('expense');
                setManualCategory(allExpenseCategories[0] || 'Makanan & Minuman');
              }}
              className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                manualType === 'expense'
                  ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => {
                setManualType('income');
                setManualCategory(allIncomeCategories[0] || 'Gaji & Bonus');
              }}
              className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                manualType === 'income'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Nominal (Rp) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    manualAmount
                      ? new Intl.NumberFormat('id-ID').format(
                          Number(manualAmount.replace(/\D/g, '')) || 0
                        )
                      : ''
                  }
                  onChange={(e) => setManualAmount(e.target.value.replace(/\D/g, ''))}
                  placeholder="25.000"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Kategori
              </label>
              <select
                value={manualCategory}
                onChange={(e) => setManualCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {(manualType === 'income' ? allIncomeCategories : allExpenseCategories).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Metode Pembayaran
              </label>
              <select
                value={manualPayment}
                onChange={(e) => setManualPayment(e.target.value as PaymentMethod)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Deskripsi *
            </label>
            <input
              type="text"
              value={manualDesc}
              onChange={(e) => setManualDesc(e.target.value)}
              placeholder="Contoh: Makan siang bersama tim"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              value={manualNotes}
              onChange={(e) => setManualNotes(e.target.value)}
              placeholder="Tambahan detail..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              Simpan Transaksi
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
