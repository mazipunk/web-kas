import {
  AIReceiptResult,
  Budget,
  ParsedTransactionDraft,
  PaymentMethod,
  ReceiptExtractedData,
  SavingsGoal,
  Transaction,
  TransactionType,
} from '@/types/finance';
import { calculateHealthScore, calculateKPIs, getCategoryBreakdown } from '@/lib/financeAnalytics';
import { formatRupiah, getCurrentMonthKey, getTodayISO } from '@/lib/format';
import { buildReceiptDrafts, validateReceiptData } from '@/lib/receiptUtils';

export class ReceiptScanError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = 'ReceiptScanError';
    this.code = code;
  }
}

export interface FinancialContextPayload {
  profileName: string;
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
}

export interface ParseTextResponse {
  items: ParsedTransactionDraft[];
  engine: 'gemini' | 'mock';
}

export interface ChatResponse {
  reply: string;
  engine: 'gemini' | 'mock';
}

// ============================================================================
// SMART MOCK AI ENGINE (Regex & Rule-Based Indonesian NLP)
// ============================================================================

const CATEGORY_RULES: { category: string; keywords: string[] }[] = [
  {
    category: 'Makanan & Minuman',
    keywords: [
      'kopi', 'coffee', 'kenangan', 'starbucks', 'fore', 'janji jiwa', 'makan', 'nasi',
      'sarapan', 'lunch', 'dinner', 'sate', 'bakso', 'mie', 'ayam', 'geprek', 'warteg',
      'resto', 'restoran', 'kafe', 'cafe', 'minum', 'boba', 'teh', 'roti', 'snack',
      'gofood', 'grabfood', 'shopeefood', 'groceries', 'buah', 'sayur', 'susu',
    ],
  },
  {
    category: 'Transportasi',
    keywords: [
      'grab', 'gojek', 'goride', 'gocar', 'maxim', 'taxi', 'taksi', 'bluebird',
      'bensin', 'pertamax', 'pertalite', 'spbu', 'shell', 'parkir', 'tol', 'e-toll',
      'emoney', 'e-money', 'flazz', 'kereta', 'krl', 'mrt', 'lrt', 'bus', 'transjakarta',
      'ojek', 'service motor', 'servis',
    ],
  },
  {
    category: 'Tagihan & Utilitas',
    keywords: [
      'listrik', 'pln', 'token', 'air', 'pdam', 'internet', 'wifi', 'indihome', 'biznet',
      'pulsa', 'paket data', 'telkomsel', 'xl', 'indosat', 'bpjs', 'sewa', 'kos', 'kontrakan',
      'tagihan', 'cicilan', 'pajak',
    ],
  },
  {
    category: 'Belanja',
    keywords: [
      'tokopedia', 'shopee', 'lazada', 'blibli', 'baju', 'celana', 'sepatu', 'tas',
      'belanja', 'alfamart', 'indomaret', 'supermarket', 'hypermart', 'skincare',
      'parfum', 'elektronik', 'keyboard', 'mouse', 'monitor', 'buku',
    ],
  },
  {
    category: 'Hiburan',
    keywords: [
      'bioskop', 'xxi', 'cgv', 'nonton', 'film', 'netflix', 'spotify', 'youtube',
      'game', 'steam', 'valorant', 'mlbb', 'konser', 'tiket', 'liburan', 'hotel', 'wisata',
    ],
  },
  {
    category: 'Kesehatan',
    keywords: [
      'apotek', 'obat', 'vitamin', 'dokter', 'klinik', 'rumah sakit', 'rs', 'halodoc',
      'gigi', 'medical', 'checkup', 'kacamata', 'gym', 'olahraga',
    ],
  },
];

const INCOME_KEYWORDS = [
  'gaji', 'terima', 'dapat', 'pemasukan', 'bonus', 'thr', 'freelance',
  'proyek', 'project', 'dividen', 'bunga', 'cashback', 'refund', 'jual', 'transfer masuk',
];

function detectPaymentMethod(text: string): PaymentMethod {
  const lower = text.toLowerCase();
  if (/\bqris\b/.test(lower)) return 'QRIS';
  if (/\b(cash|tunai|uang pas)\b/.test(lower)) return 'Tunai';
  if (/\b(gopay|ovo|dana|shopeepay|linkaja|e-wallet|ewallet)\b/.test(lower)) return 'E-Wallet';
  if (/\b(debit)\b/.test(lower)) return 'Kartu Debit';
  if (/\b(kredit|credit|cc)\b/.test(lower)) return 'Kartu Kredit';
  if (/\b(transfer|tf|bca|mandiri|bni|bri|bsi|jago|seabank|blu)\b/.test(lower)) return 'Transfer Bank';
  return 'QRIS';
}

function detectDate(text: string): string {
  const lower = text.toLowerCase();
  const base = new Date();
  if (/\bkemarin lusa\b/.test(lower)) {
    base.setDate(base.getDate() - 2);
  } else if (/\bkemarin\b/.test(lower)) {
    base.setDate(base.getDate() - 1);
  }
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseAmountToken(rawNum: string, unit?: string): number {
  let cleaned = rawNum.trim();
  const u = (unit ?? '').toLowerCase();

  // Handle Indonesian thousand separators like 25.000 or 1.250.000
  if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, '');
  } else {
    cleaned = cleaned.replace(',', '.');
  }

  const num = parseFloat(cleaned);
  if (Number.isNaN(num)) return 0;

  if (u === 'rb' || u === 'ribu' || u === 'k') return Math.round(num * 1000);
  if (u === 'jt' || u === 'juta' || u === 'm') return Math.round(num * 1_000_000);
  return Math.round(num);
}

function detectCategory(text: string, type: TransactionType): string {
  const lower = text.toLowerCase();
  if (type === 'income') {
    if (/\b(gaji|bonus|thr)\b/.test(lower)) return 'Gaji & Bonus';
    if (/\b(dividen|saham|reksa|investasi|bunga)\b/.test(lower)) return 'Investasi';
    if (/\b(freelance|proyek|project|klien|jual)\b/.test(lower)) return 'Bisnis & Freelance';
    return 'Lainnya';
  }

  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.category;
    }
  }
  return 'Lainnya';
}

function cleanDescription(clause: string): string {
  const cleaned = clause
    .replace(/\b(tadi pagi|tadi siang|tadi malam|tadi sore|tadi|kemarin lusa|kemarin|hari ini)\b/gi, '')
    .replace(/\b(pakai|pake|via|dengan|menggunakan|lewat)\s+(qris|cash|tunai|gopay|ovo|dana|shopeepay|transfer|bca|mandiri|bni|bri|debit|kredit)\b/gi, '')
    .replace(/(?:rp\.?\s*)?\d+(?:[.,]\d+)?\s*(?:rb|ribu|k|jt|juta|m)?\b/gi, '')
    .replace(/\b(beli|bayar|buat|untuk|terima|dapat|cash|tunai|qris)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Transaksi Harian';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function mockParseNaturalLanguage(input: string): ParsedTransactionDraft[] {
  const trimmed = input.trim();
  if (!trimmed) return [];

  const globalDate = detectDate(trimmed);
  const globalType: TransactionType = INCOME_KEYWORDS.some((kw) =>
    trimmed.toLowerCase().includes(kw)
  )
    ? 'income'
    : 'expense';

  // Split multi-transaction sentences by "dan", ",", ";" when each part has an amount
  const candidateClauses = trimmed
    .split(/\s*(?:,|;|\bdan\b|\bserta\b|\+)\s*/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const amountRegex = /(?:rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta|m)?\b/i;

  const clausesWithAmount = candidateClauses.filter((c) => amountRegex.test(c));
  const targets = clausesWithAmount.length > 0 ? clausesWithAmount : [trimmed];

  const results: ParsedTransactionDraft[] = [];

  for (const clause of targets) {
    const match = clause.match(amountRegex);
    if (!match) continue;
    const amount = parseAmountToken(match[1], match[2]);
    if (amount <= 0) continue;

    const clauseType: TransactionType = INCOME_KEYWORDS.some((kw) =>
      clause.toLowerCase().includes(kw)
    )
      ? 'income'
      : globalType;

    const paymentMethod = detectPaymentMethod(clause) !== 'QRIS'
      ? detectPaymentMethod(clause)
      : detectPaymentMethod(trimmed);

    const category = detectCategory(clause, clauseType);
    const description = cleanDescription(clause);

    results.push({
      type: clauseType,
      amount,
      category,
      paymentMethod,
      date: globalDate,
      description,
      notes: `Diekstrak AI dari: "${clause}"`,
      confidence: 0.92,
    });
  }

  return results;
}

/**
 * DATA SIMULASI KHUSUS TOMBOL "COBA SIMULASI".
 * Dilarang dipanggil sebagai fallback otomatis pada alur upload gambar / kamera asli.
 */
export function getSimulatedReceipt(preset: 'alfamart' | 'kopi' = 'alfamart'): AIReceiptResult {
  const today = getTodayISO();

  const receipt: ReceiptExtractedData =
    preset === 'kopi'
      ? {
          merchant: 'Kopi Kenangan - Grand Indonesia',
          customerName: null,
          date: today,
          time: '14:25',
          receiptNumber: 'KK-88412',
          paymentMethod: 'QRIS',
          category: 'Makanan & Minuman',
          lineItems: [
            { name: 'Kopi Kenangan Mantan (L)', qty: 1, unitPrice: 24000, subtotal: 24000 },
            { name: 'Roti Cokelat', qty: 1, unitPrice: 15000, subtotal: 15000 },
          ],
          subtotal: 39000,
          serviceCharge: 0,
          tax: 0,
          discount: 0,
          otherFees: 0,
          total: 39000,
          paid: 39000,
          change: 0,
          rawText:
            'KOPI KENANGAN\nStruk #KK-88412\n1x Kopi Kenangan Mantan (L)  Rp24.000\n1x Roti Cokelat               Rp15.000\nTotal                        Rp39.000\nPembayaran: QRIS',
          confidence: 0.94,
        }
      : {
          merchant: 'Alfamart Sudirman 042',
          customerName: null,
          date: today,
          time: '19:10',
          receiptNumber: 'ALF-042-8812',
          paymentMethod: 'QRIS',
          category: 'Makanan & Minuman',
          lineItems: [
            { name: 'Air Mineral 1.5L', qty: 2, unitPrice: 6500, subtotal: 13000 },
            { name: 'Beras Premium 5kg', qty: 1, unitPrice: 72500, subtotal: 72500 },
            { name: 'Minyak Goreng 2L', qty: 1, unitPrice: 36500, subtotal: 36500 },
          ],
          subtotal: 122000,
          serviceCharge: 0,
          tax: 0,
          discount: 0,
          otherFees: 0,
          total: 122000,
          paid: 122000,
          change: 0,
          rawText:
            'PT SUMBER ALFARIA TRIJAYA Tbk\nALFAMART SUDIRMAN 042\nAir Mineral 1.5L x2         Rp13.000\nBeras Premium 5kg            Rp72.500\nMinyak Goreng 2L             Rp36.500\n----------------------------\nTOTAL                       Rp122.000\nQRIS BCA                    Rp122.000',
          confidence: 0.95,
        };

  return {
    merchant: receipt.merchant,
    rawText: receipt.rawText,
    items: buildReceiptDrafts(receipt, 'mock'),
    receipt,
    validation: validateReceiptData(receipt),
    engine: 'mock',
  };
}

export function mockChatAdvisor(
  question: string,
  ctx: FinancialContextPayload
): string {
  const q = question.toLowerCase();
  const monthKey = getCurrentMonthKey();
  const kpis = calculateKPIs(ctx.transactions);
  const breakdown = getCategoryBreakdown(ctx.transactions, monthKey);
  const health = calculateHealthScore(ctx.transactions, ctx.budgets);

  // 1. Query specific category spending
  const categoryMap: { match: string[]; category: string; label: string }[] = [
    { match: ['makan', 'minum', 'kopi', 'kuliner', 'food'], category: 'Makanan & Minuman', label: 'Makanan & Minuman' },
    { match: ['transport', 'bensin', 'ojek', 'grab', 'gojek', 'tol'], category: 'Transportasi', label: 'Transportasi' },
    { match: ['tagihan', 'listrik', 'internet', 'air', 'utlitas'], category: 'Tagihan & Utilitas', label: 'Tagihan & Utilitas' },
    { match: ['belanja', 'shopping', 'tokopedia', 'shopee'], category: 'Belanja', label: 'Belanja' },
    { match: ['hiburan', 'nonton', 'bioskop', 'game', 'spotify'], category: 'Hiburan', label: 'Hiburan' },
    { match: ['kesehatan', 'obat', 'dokter', 'apotek'], category: 'Kesehatan', label: 'Kesehatan' },
  ];

  for (const item of categoryMap) {
    if (item.match.some((m) => q.includes(m))) {
      const catTxs = ctx.transactions.filter(
        (t) => t.type === 'expense' && t.date.startsWith(monthKey) && t.category === item.category
      );
      const total = catTxs.reduce((s, t) => s + t.amount, 0);
      const budget = ctx.budgets.find((b) => b.month === monthKey && b.category === item.category);
      let budgetNote = '';
      if (budget && budget.limit > 0) {
        const pct = Math.round((total / budget.limit) * 100);
        budgetNote = `\n\nDari batas anggaran **${formatRupiah(budget.limit)}**, Anda sudah memakai **${pct}%** (${
          pct > 100 ? 'melebihi batas' : pct >= 75 ? 'mendekati batas' : 'masih aman'
        }).`;
      }
      return `Total pengeluaran kategori **${item.label}** bulan ini adalah **${formatRupiah(total)}** dari **${catTxs.length} transaksi**.${budgetNote}`;
    }
  }

  // 2. Financial health check
  if (q.includes('sehat') || q.includes('skor') || q.includes('kondisi') || q.includes('evaluasi')) {
    return `Skor Kesehatan Keuangan Anda saat ini adalah **${health.score}/100 (${health.label})**.\n\n**Ringkasan Bulan Ini:**\n- Pemasukan: **${formatRupiah(kpis.monthlyIncome)}**\n- Pengeluaran: **${formatRupiah(kpis.monthlyExpense)}**\n- Rasio Tabungan: **${kpis.savingsRate}%**\n\n**Insight AI:**\n${health.insights.map((i) => `- ${i}`).join('\n')}`;
  }

  // 3. Saving tips / 20% reduction
  if (q.includes('hemat') || q.includes('saran') || q.includes('tips') || q.includes('20%') || q.includes('kurangi')) {
    const targetSave = Math.round(kpis.monthlyExpense * 0.2);
    const topCats = breakdown.slice(0, 2);
    const topDetails = topCats
      .map((c) => `- **${c.name}** (${formatRupiah(c.value)}, ${c.percentage}% dari pengeluaran): coba pangkas 20% atau sekitar **${formatRupiah(Math.round(c.value * 0.2))}**.`)
      .join('\n');

    return `Untuk menghemat **20%** bulan depan (sekitar **${formatRupiah(targetSave)}** dari pengeluaran bulan ini sebesar ${formatRupiah(kpis.monthlyExpense)}), fokuslah pada pos terbesar Anda:\n\n${topDetails || '- Belum ada pengeluaran tercatat bulan ini.'}\n\n**Langkah Praktis:**\n1. Terapkan aturan *24-hour rule* sebelum transaksi kategori Belanja.\n2. Alokasikan **${formatRupiah(targetSave)}** di awal bulan langsung ke target tabungan Anda.`;
  }

  // 4. Goals / savings
  if (q.includes('target') || q.includes('tabung') || q.includes('goal')) {
    if (ctx.goals.length === 0) {
      return 'Anda belum memiliki target tabungan. Buat target baru di menu **Anggaran & Target** agar saya bisa membantu menghitung estimasi pencapaiannya.';
    }
    const list = ctx.goals
      .map((g) => {
        const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
        return `- **${g.name}**: ${formatRupiah(g.currentAmount)} / ${formatRupiah(g.targetAmount)} (${pct}%)`;
      })
      .join('\n');
    return `Berikut progres target tabungan Anda saat ini:\n\n${list}`;
  }

  // 5. General summary fallback
  const topCat = breakdown[0];
  return `Halo **${ctx.profileName}**! Berikut ringkasan keuangan Anda saat ini:\n\n- **Total Saldo:** ${formatRupiah(kpis.totalBalance)}\n- **Pemasukan Bulan Ini:** ${formatRupiah(kpis.monthlyIncome)}\n- **Pengeluaran Bulan Ini:** ${formatRupiah(kpis.monthlyExpense)}\n- **Rasio Tabungan:** ${kpis.savingsRate}%\n${topCat ? `- **Pengeluaran Terbesar:** ${topCat.name} (${formatRupiah(topCat.value)})` : ''}\n\nAnda bisa bertanya lebih spesifik seperti *"Berapa pengeluaran makan bulan ini?"* atau *"Beri saran cara hemat 20% bulan depan"*.`;
}

// ============================================================================
// CLIENT-SIDE SERVICE FUNCTIONS (Calls /api/ai -> Gemini or Mock fallback)
// ============================================================================

export async function parseNaturalLanguageWithAI(
  text: string,
  apiKey?: string
): Promise<ParseTextResponse> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'parse-text', text, apiKey }),
    });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    if (Array.isArray(data.items) && data.items.length > 0) {
      return { items: data.items, engine: data.engine ?? 'mock' };
    }
  } catch {
    // Fallback to local mock engine
  }
  return {
    items: mockParseNaturalLanguage(text),
    engine: 'mock',
  };
}

function resolveImageMimeType(file: File, base64DataUrl: string): string {
  if (file.type && file.type.startsWith('image/')) {
    return file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  }
  const match = base64DataUrl.match(/^data:(image\/[^;]+);base64,/i);
  if (match && match[1]) {
    const detected = match[1].toLowerCase();
    return detected === 'image/jpg' ? 'image/jpeg' : detected;
  }
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

export async function parseReceiptWithAI(
  file: File,
  base64DataUrl: string,
  apiKey?: string
): Promise<AIReceiptResult> {
  if (!base64DataUrl || !base64DataUrl.includes(',')) {
    throw new ReceiptScanError(
      'Gagal membaca data gambar yang dipilih. Silakan pilih ulang file struk Anda.',
      'INVALID_IMAGE'
    );
  }

  const mimeType = resolveImageMimeType(file, base64DataUrl);

  let res: Response;
  try {
    res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'parse-receipt',
        fileName: file.name,
        mimeType,
        imageBase64: base64DataUrl,
        apiKey,
      }),
    });
  } catch (err) {
    throw new ReceiptScanError(
      `Tidak dapat menghubungi server /api/ai (${
        err instanceof Error ? err.message : 'kesalahan jaringan'
      }). Pastikan server aplikasi sedang berjalan.`,
      'NETWORK_ERROR'
    );
  }

  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {
    throw new ReceiptScanError(
      `Server mengembalikan respons tidak valid (HTTP ${res.status}).`,
      'INVALID_SERVER_RESPONSE'
    );
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : `Gagal memproses gambar struk (HTTP ${res.status}).`;
    const errCode = typeof data.code === 'string' ? data.code : undefined;
    throw new ReceiptScanError(errMsg, errCode);
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new ReceiptScanError(
      'Tidak ada transaksi yang berhasil diekstrak dari gambar struk ini. Pastikan foto struk jelas dan tidak terpotong.',
      'EMPTY_EXTRACTION'
    );
  }

  return data as unknown as AIReceiptResult;
}

export async function askAIAdvisor(
  question: string,
  ctx: FinancialContextPayload,
  apiKey?: string
): Promise<ChatResponse> {
  const kpis = calculateKPIs(ctx.transactions);
  const breakdown = getCategoryBreakdown(ctx.transactions);
  const health = calculateHealthScore(ctx.transactions, ctx.budgets);

  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'chat',
        question,
        apiKey,
        contextSummary: {
          profileName: ctx.profileName,
          kpis,
          health,
          categoryBreakdown: breakdown,
          recentTransactions: ctx.transactions.slice(0, 15),
          budgets: ctx.budgets,
          goals: ctx.goals,
        },
      }),
    });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    if (data.reply) {
      return { reply: data.reply, engine: data.engine ?? 'mock' };
    }
  } catch {
    // Fallback to local mock engine
  }
  return {
    reply: mockChatAdvisor(question, ctx),
    engine: 'mock',
  };
}

export async function testGeminiConnection(apiKey?: string): Promise<{
  ok: boolean;
  engine: 'gemini' | 'mock';
  message: string;
}> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test-connection', apiKey }),
    });
    return await res.json();
  } catch {
    return {
      ok: false,
      engine: 'mock',
      message: 'Gagal menghubungi endpoint /api/ai.',
    };
  }
}
