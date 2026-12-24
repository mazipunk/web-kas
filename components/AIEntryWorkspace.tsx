'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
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
  AlertTriangle,
  CheckCircle2,
  Settings,
  RefreshCw,
} from 'lucide-react';
import { useFinance, AIModalTab } from './FinanceProvider';
import {
  getSimulatedReceipt,
  parseNaturalLanguageWithAI,
  parseReceiptWithAI,
  ReceiptScanError,
} from '@/services/aiService';
import {
  ParsedTransactionDraft,
  PaymentMethod,
  ReceiptExtractedData,
  ReceiptValidation,
  TransactionType,
} from '@/types/finance';
import { PAYMENT_METHODS } from '@/lib/seedData';
import { formatDateID, formatRupiah, getTodayISO } from '@/lib/format';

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
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [ocrFileMeta, setOcrFileMeta] = useState<{ name: string; mimeType: string } | null>(null);
  const [ocrRawText, setOcrRawText] = useState<string>('');
  const [ocrMerchant, setOcrMerchant] = useState<string>('');
  const [ocrReceipt, setOcrReceipt] = useState<ReceiptExtractedData | null>(null);
  const [ocrValidation, setOcrValidation] = useState<ReceiptValidation | null>(null);
  const [ocrDrafts, setOcrDrafts] = useState<ParsedTransactionDraft[]>([]);
  const [ocrEngine, setOcrEngine] = useState<'gemini' | 'mock' | null>(null);
  const [ocrError, setOcrError] = useState<{ message: string; code?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const ocrRequestIdRef = useRef(0);

  // Tab 3: Manual State
  const [manualType, setManualType] = useState<TransactionType>('expense');
  const [manualAmount, setManualAmount] = useState('');
  const [manualCategory, setManualCategory] = useState(
    allExpenseCategories[0] || 'Makanan & Minuman'
  );
  const [manualPayment, setManualPayment] = useState<PaymentMethod>('QRIS');
  const [manualDate, setManualDate] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualNotes, setManualNotes] = useState('');

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setManualDate((prev) => prev || getTodayISO());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const resetOcrState = () => {
    setOcrLoading(false);
    setOcrPreviewUrl(null);
    setOcrFileMeta(null);
    setOcrRawText('');
    setOcrMerchant('');
    setOcrReceipt(null);
    setOcrValidation(null);
    setOcrDrafts([]);
    setOcrEngine(null);
    setOcrError(null);
  };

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
        showToast(
          'AI tidak menemukan nominal transaksi. Coba sertakan angka seperti "25rb".',
          'error'
        );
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

  // Handlers: Receipt OCR (Real Gemini Vision — NO automatic mock fallback)
  const processReceiptFile = async (file: File) => {
    const looksLikeImage =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);

    if (!looksLikeImage) {
      const msg = 'Harap unggah file gambar yang valid (JPG, PNG, atau WEBP).';
      setOcrError({ message: msg, code: 'UNSUPPORTED_FILE' });
      showToast(msg, 'error');
      return;
    }

    const requestId = ++ocrRequestIdRef.current;

    // Clear previous OCR data immediately so stale/simulation results never persist
    setOcrLoading(true);
    setOcrError(null);
    setOcrRawText('');
    setOcrMerchant('');
    setOcrReceipt(null);
    setOcrValidation(null);
    setOcrDrafts([]);
    setOcrEngine(null);
    setOcrPreviewUrl(null);
    setOcrFileMeta({
      name: file.name,
      mimeType: file.type || 'image/jpeg',
    });

    const reader = new FileReader();

    reader.onerror = () => {
      if (ocrRequestIdRef.current !== requestId) return;
      const msg = 'Gagal membaca file gambar dari perangkat Anda. Coba pilih gambar lain.';
      setOcrError({ message: msg, code: 'FILE_READ_ERROR' });
      setOcrLoading(false);
      showToast(msg, 'error');
    };

    reader.onload = async () => {
      if (ocrRequestIdRef.current !== requestId) return;
      const base64DataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!base64DataUrl) {
        const msg = 'Data gambar kosong. Silakan unggah ulang foto struk Anda.';
        setOcrError({ message: msg, code: 'EMPTY_IMAGE' });
        setOcrLoading(false);
        return;
      }

      setOcrPreviewUrl(base64DataUrl);

      try {
        const res = await parseReceiptWithAI(file, base64DataUrl, settings.geminiApiKey);
        if (ocrRequestIdRef.current !== requestId) return;

        setOcrMerchant(res.merchant);
        setOcrRawText(res.rawText);
        setOcrReceipt(res.receipt ?? null);
        setOcrValidation(res.validation ?? null);
        setOcrDrafts(res.items);
        setOcrEngine(res.engine);
      } catch (err) {
        if (ocrRequestIdRef.current !== requestId) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat membaca gambar struk dengan Gemini Vision.';
        const code = err instanceof ReceiptScanError ? err.code : undefined;
        setOcrError({ message, code });
        showToast('Gagal membaca struk dengan AI', 'error');
      } finally {
        if (ocrRequestIdRef.current === requestId) {
          setOcrLoading(false);
        }
      }
    };

    // Read full original file directly without downscaling/compression so thermal digits stay sharp
    reader.readAsDataURL(file);
  };

  // Explicit Simulation Handler — ONLY runs when user clicks "Coba Simulasi"
  const handleSimulateSampleReceipt = () => {
    ocrRequestIdRef.current += 1;
    setOcrLoading(false);
    setOcrError(null);
    setOcrPreviewUrl(null);
    setOcrFileMeta(null);

    const simulated = getSimulatedReceipt('alfamart');
    setOcrMerchant(simulated.merchant);
    setOcrRawText(simulated.rawText);
    setOcrReceipt(simulated.receipt ?? null);
    setOcrValidation(simulated.validation ?? null);
    setOcrDrafts(simulated.items);
    setOcrEngine('mock');
    showToast('Menampilkan data contoh simulasi (bukan hasil scan gambar asli)', 'info');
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Form Konfirmasi Transaksi ({drafts.length})
            </span>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                engine === 'gemini'
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
              }`}
            >
              {engine === 'gemini'
                ? source === 'ai-ocr'
                  ? 'Gemini Vision'
                  : 'Gemini AI'
                : source === 'ai-ocr'
                ? 'Mode Simulasi'
                : 'Smart Mock AI'}
            </span>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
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

                <div>
                  <label className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Catatan (dapat diedit)
                  </label>
                  <input
                    type="text"
                    value={draft.notes ?? ''}
                    onChange={(e) =>
                      updateDraft(setter, idx, { notes: e.target.value })
                    }
                    placeholder="Detail item atau catatan tambahan..."
                    className="mt-0.5 w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total yang akan disimpan:{' '}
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

      {/* TAB 2: RECEIPT OCR (GEMINI VISION) */}
      {activeTab === 'ocr' && (
        <div>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDraggingOver(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) processReceiptFile(file);
            }}
            onClick={() => {
              if (!ocrLoading) fileInputRef.current?.click();
            }}
            className={`cursor-pointer border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
              isDraggingOver
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-50/60 dark:bg-slate-900/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) processReceiptFile(file);
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) processReceiptFile(file);
              }}
            />
            {ocrLoading ? (
              <div className="flex flex-col items-center gap-2 py-4">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Gemini Vision sedang membaca gambar struk asli...
                </p>
                {ocrFileMeta && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Memproses {ocrFileMeta.name} ({ocrFileMeta.mimeType})
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Seret & lepas foto struk di sini, atau klik untuk unggah
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mendukung JPG, PNG, WEBP resolusi asli — dibaca langsung oleh Gemini Vision
                </p>
                <div
                  className="pt-1 flex flex-wrap items-center justify-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Pilih File Gambar
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Foto via Kamera
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Explicit Simulation Trigger (Isolated from real upload/camera flow) */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              Belum punya foto struk untuk dicoba?
            </span>
            <button
              type="button"
              disabled={ocrLoading}
              onClick={handleSimulateSampleReceipt}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50 inline-flex items-center gap-1"
            >
              <Receipt className="w-3.5 h-3.5" />
              Coba Simulasi
            </button>
          </div>

          {/* Error Alert (No silent fallback to mock data!) */}
          {ocrError && (
            <div className="mt-4 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    {ocrError.code === 'MISSING_API_KEY'
                      ? 'GEMINI_API_KEY Belum Diisi'
                      : 'Gagal Membaca Gambar Struk'}
                  </p>
                  <p className="text-xs text-rose-800 dark:text-rose-300 leading-relaxed">
                    {ocrError.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pl-7">
                {ocrError.code === 'MISSING_API_KEY' && (
                  <Link
                    href="/app/pengaturan"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Buka Pengaturan API Key
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                >
                  Pilih Gambar Lain
                </button>
              </div>
            </div>
          )}

          {/* Image Preview & Raw OCR Text */}
          {(ocrPreviewUrl || ocrRawText) && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              {ocrPreviewUrl && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Preview Gambar Struk
                    </p>
                    {ocrFileMeta && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                        {ocrFileMeta.name}
                      </span>
                    )}
                  </div>
                  <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-h-60 flex items-center justify-center p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ocrPreviewUrl}
                      alt="Preview struk yang diunggah"
                      className="max-h-56 w-auto object-contain rounded"
                    />
                  </div>
                </div>
              )}

              {ocrRawText && (
                <div className={!ocrPreviewUrl ? 'sm:col-span-2' : ''}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                      Teks Terbaca ({ocrMerchant || 'Struk'})
                    </p>
                    {ocrEngine === 'mock' && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 shrink-0">
                        Data Simulasi
                      </span>
                    )}
                  </div>
                  <pre className="text-[11px] font-mono text-slate-700 dark:text-slate-200 whitespace-pre-wrap bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 max-h-56 overflow-y-auto leading-relaxed">
                    {ocrRawText}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Structured Receipt Details & Arithmetic Validation */}
          {ocrReceipt && (
            <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/80 p-4 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {ocrReceipt.merchant}
                  </h4>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Tanggal: <strong className="text-slate-700 dark:text-slate-200">{formatDateID(ocrReceipt.date)}</strong>
                      {ocrReceipt.time ? ` • ${ocrReceipt.time}` : ''}
                    </span>
                    {ocrReceipt.customerName && (
                      <span>
                        Pelanggan:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {ocrReceipt.customerName}
                        </strong>
                      </span>
                    )}
                    {ocrReceipt.receiptNumber && (
                      <span>
                        No:{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {ocrReceipt.receiptNumber}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  {ocrReceipt.paymentMethod}
                </span>
              </div>

              {/* Line Items Table */}
              {ocrReceipt.lineItems.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="text-left py-1.5 font-semibold">Item</th>
                        <th className="text-center py-1.5 font-semibold w-14">Qty</th>
                        <th className="text-right py-1.5 font-semibold w-28">Harga Satuan</th>
                        <th className="text-right py-1.5 font-semibold w-28">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {ocrReceipt.lineItems.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-1.5 pr-2 text-slate-800 dark:text-slate-100 font-medium">
                            {item.name}
                          </td>
                          <td className="py-1.5 text-center text-slate-600 dark:text-slate-300">
                            {item.qty}
                          </td>
                          <td className="py-1.5 text-right text-slate-600 dark:text-slate-300">
                            {item.unitPrice !== null ? formatRupiah(item.unitPrice) : '—'}
                          </td>
                          <td className="py-1.5 text-right font-semibold text-slate-800 dark:text-slate-100">
                            {formatRupiah(item.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5 space-y-1 text-xs">
                {ocrReceipt.subtotal !== null && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Subtotal</span>
                    <span>{formatRupiah(ocrReceipt.subtotal)}</span>
                  </div>
                )}
                {ocrReceipt.serviceCharge > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Biaya Layanan</span>
                    <span>{formatRupiah(ocrReceipt.serviceCharge)}</span>
                  </div>
                )}
                {ocrReceipt.tax > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Pajak / PPN</span>
                    <span>{formatRupiah(ocrReceipt.tax)}</span>
                  </div>
                )}
                {ocrReceipt.otherFees !== 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Biaya Lain / Pembulatan</span>
                    <span>
                      {ocrReceipt.otherFees < 0
                        ? `-${formatRupiah(Math.abs(ocrReceipt.otherFees))}`
                        : formatRupiah(ocrReceipt.otherFees)}
                    </span>
                  </div>
                )}
                {ocrReceipt.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Diskon / Potongan</span>
                    <span>-{formatRupiah(ocrReceipt.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white pt-1.5 border-t border-slate-200 dark:border-slate-700">
                  <span>Total Struk</span>
                  <span>{formatRupiah(ocrReceipt.total)}</span>
                </div>

                {(ocrReceipt.paid !== null || ocrReceipt.change !== null) && (
                  <div className="pt-1.5 space-y-1 text-slate-600 dark:text-slate-300">
                    {ocrReceipt.paid !== null && (
                      <div className="flex justify-between">
                        <span>Bayar</span>
                        <span>{formatRupiah(ocrReceipt.paid)}</span>
                      </div>
                    )}
                    {ocrReceipt.change !== null && (
                      <div className="flex justify-between">
                        <span>Kembali</span>
                        <span>{formatRupiah(ocrReceipt.change)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Automatic Math Validation Banner */}
              {ocrValidation?.isMismatch ? (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    {ocrValidation.message}
                  </p>
                </div>
              ) : (
                ocrReceipt.lineItems.length > 0 && (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Validasi hitungan otomatis cocok dengan total tercetak di struk.
                    </span>
                  </div>
                )
              )}
            </div>
          )}

          {renderDraftPreview(ocrDrafts, setOcrDrafts, ocrEngine, 'ai-ocr', resetOcrState)}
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
