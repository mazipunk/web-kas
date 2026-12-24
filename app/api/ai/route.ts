import { NextRequest, NextResponse } from 'next/server';
import { mockParseNaturalLanguage } from '@/services/aiService';
import { getTodayISO } from '@/lib/format';
import {
  buildReceiptDrafts,
  sanitizeReceiptData,
  stripMarkdownCodeFences,
  validateReceiptData,
} from '@/lib/receiptUtils';

const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash').trim();
const FALLBACK_GEMINI_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];

interface GeminiErrorDetails {
  status: number;
  message: string;
}

class GeminiAPIError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'GeminiAPIError';
  }
}

function formatGeminiHttpError(status: number, rawBody: string): GeminiErrorDetails {
  let apiMessage = rawBody;
  try {
    const parsed = JSON.parse(rawBody);
    if (parsed?.error?.message) {
      apiMessage = parsed.error.message;
    }
  } catch {
    // Keep raw text
  }

  if (status === 400 && /api key not valid/i.test(apiMessage)) {
    return {
      status: 401,
      message: 'API key Gemini tidak valid. Periksa kembali GEMINI_API_KEY di .env.local atau menu Pengaturan.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      status,
      message: `Akses Gemini API ditolak (${status}): ${apiMessage}`,
    };
  }
  if (status === 429) {
    return {
      status: 429,
      message: 'Kuota/rate limit Gemini API tercapai (429). Coba lagi beberapa saat lagi atau periksa kuota akun Google AI Studio Anda.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    message: `Gemini API gagal (${status}): ${apiMessage}`,
  };
}

function getGeminiEndpoint(model: string): string {
  const encodedModel = encodeURIComponent(model);
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent`;
}

async function callGeminiSingleModel(
  apiKey: string,
  model: string,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  options: { jsonMode?: boolean; temperature?: number } = {}
) {
  const { jsonMode = false, temperature } = options;
  const url = getGeminiEndpoint(model);

  const generationConfig: Record<string, unknown> = {};
  if (jsonMode) {
    generationConfig.responseMimeType = 'application/json';
  }
  if (typeof temperature === 'number') {
    generationConfig.temperature = temperature;
  }

  const body: Record<string, unknown> = {
    contents: [{ role: 'user', parts }],
    ...(Object.keys(generationConfig).length > 0 ? { generationConfig } : {}),
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw new GeminiAPIError(
      503,
      `Gagal terhubung ke server Google Gemini API: ${
        err instanceof Error ? err.message : 'Kesalahan jaringan'
      }`
    );
  }

  if (!response.ok) {
    const errText = await response.text();
    const formatted = formatGeminiHttpError(response.status, errText);
    throw new GeminiAPIError(formatted.status, formatted.message);
  }

  const data = await response.json();
  const blockReason = data?.promptFeedback?.blockReason;
  if (blockReason) {
    throw new GeminiAPIError(422, `Permintaan diblokir oleh filter keamanan Gemini (${blockReason}).`);
  }

  const responseParts: Array<{ text?: string; thought?: boolean }> =
    data?.candidates?.[0]?.content?.parts ?? [];

  const text = responseParts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text ?? '')
    .join('')
    .trim();

  if (!text) {
    throw new GeminiAPIError(502, 'Gemini API mengembalikan respons kosong. Coba unggah foto struk yang lebih jelas.');
  }
  return text;
}

async function callGemini(
  apiKey: string,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  options: { jsonMode?: boolean; temperature?: number } = {}
) {
  const modelsToTry = Array.from(new Set([GEMINI_MODEL, ...FALLBACK_GEMINI_MODELS]));
  let lastError: unknown = null;

  for (const model of modelsToTry) {
    try {
      return await callGeminiSingleModel(apiKey, model, parts, options);
    } catch (err) {
      lastError = err;
      // Only try next active Gemini model if this model ID returned 404 (not found / retired)
      if (err instanceof GeminiAPIError && err.status === 404) {
        continue;
      }
      throw err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new GeminiAPIError(502, 'Tidak ada model Gemini aktif yang merespons.');
}

function extractImagePayload(
  imageBase64: string,
  providedMimeType?: string
): { mimeType: string; data: string } | null {
  const trimmed = imageBase64.trim();
  if (!trimmed) return null;

  const dataUrlMatch = trimmed.match(/^data:([^;]+);base64,([\s\S]+)$/);
  if (dataUrlMatch) {
    const headerMime = dataUrlMatch[1].trim().toLowerCase();
    const cleanMime =
      providedMimeType && providedMimeType.startsWith('image/')
        ? providedMimeType
        : headerMime.startsWith('image/')
        ? headerMime
        : 'image/jpeg';
    const data = dataUrlMatch[2].replace(/\s+/g, '');
    if (!data) return null;
    return { mimeType: cleanMime, data };
  }

  // Fallback if caller already sent raw base64 string without data URL prefix
  const data = trimmed.replace(/\s+/g, '');
  if (!data) return null;
  const cleanMime =
    providedMimeType && providedMimeType.startsWith('image/')
      ? providedMimeType
      : 'image/jpeg';
  return { mimeType: cleanMime, data };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;
    const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();

    if (action === 'test-connection') {
      if (!apiKey) {
        return NextResponse.json({
          ok: false,
          engine: 'mock',
          hasEnvKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
          model: GEMINI_MODEL,
          message:
            'GEMINI_API_KEY belum diisi. Fitur Scan Struk nyata membutuhkan GEMINI_API_KEY di .env.local atau Pengaturan.',
        });
      }
      try {
        await callGemini(apiKey, [{ text: 'Balas dengan kata: OK' }], { temperature: 0 });
        return NextResponse.json({
          ok: true,
          engine: 'gemini',
          hasEnvKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
          model: GEMINI_MODEL,
          message: `Koneksi Google Gemini API (${GEMINI_MODEL}) berhasil diverifikasi!`,
        });
      } catch (err) {
        return NextResponse.json({
          ok: false,
          engine: 'mock',
          hasEnvKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
          model: GEMINI_MODEL,
          message:
            err instanceof Error
              ? err.message
              : 'Koneksi ke Google Gemini API gagal.',
        });
      }
    }

    if (action === 'parse-text') {
      const text: string = body.text || '';
      if (apiKey) {
        try {
          const today = getTodayISO();
          const prompt = `Ekstrak semua transaksi keuangan dari kalimat Bahasa Indonesia berikut menjadi JSON array.
Hari ini tanggal: ${today}.
Kalimat: "${text}"

Kembalikan JSON array dengan skema objek:
[
  {
    "type": "expense" | "income",
    "amount": number (dalam Rupiah penuh, misal 25rb = 25000),
    "category": "Makanan & Minuman" | "Transportasi" | "Tagihan & Utilitas" | "Belanja" | "Hiburan" | "Kesehatan" | "Gaji & Bonus" | "Bisnis & Freelance" | "Investasi" | "Lainnya",
    "paymentMethod": "QRIS" | "Tunai" | "Transfer Bank" | "E-Wallet" | "Kartu Debit" | "Kartu Kredit",
    "date": "YYYY-MM-DD",
    "description": string singkat dan jelas,
    "notes": string opsional,
    "confidence": number antara 0 dan 1
  }
]`;
          const raw = await callGemini(apiKey, [{ text: prompt }], {
            jsonMode: true,
            temperature: 0.1,
          });
          const parsed = JSON.parse(stripMarkdownCodeFences(raw));
          if (Array.isArray(parsed) && parsed.length > 0) {
            return NextResponse.json({ items: parsed, engine: 'gemini' });
          }
        } catch {
          // Fall through to natural language regex parser
        }
      }
      return NextResponse.json({
        items: mockParseNaturalLanguage(text),
        engine: 'mock',
      });
    }

    if (action === 'parse-receipt') {
      // NEVER fall back to mock/dummy receipt data on real upload or camera scan.
      if (!apiKey) {
        return NextResponse.json(
          {
            error:
              'GEMINI_API_KEY belum dikonfigurasi. Tambahkan GEMINI_API_KEY di file .env.local (lalu restart server) atau isi API key di menu Pengaturan agar Scan Struk dapat membaca gambar asli.',
            code: 'MISSING_API_KEY',
          },
          { status: 400 }
        );
      }

      const providedMimeType: string = typeof body.mimeType === 'string' ? body.mimeType : '';
      const imageBase64: string = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
      const imagePayload = extractImagePayload(imageBase64, providedMimeType);

      if (!imagePayload) {
        return NextResponse.json(
          {
            error: 'Gambar struk tidak valid atau kosong. Silakan unggah/foto ulang gambar struk Anda.',
            code: 'INVALID_IMAGE',
          },
          { status: 400 }
        );
      }

      const supportedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
      const normalizedMime = imagePayload.mimeType === 'image/jpg' ? 'image/jpeg' : imagePayload.mimeType;
      if (!supportedMimes.includes(imagePayload.mimeType)) {
        return NextResponse.json(
          {
            error: `Format gambar "${imagePayload.mimeType}" tidak didukung. Gunakan JPG, PNG, atau WEBP.`,
            code: 'UNSUPPORTED_MIME_TYPE',
          },
          { status: 400 }
        );
      }

      const today = getTodayISO();
      const prompt = `Kamu adalah sistem OCR dan ekstraksi struk/nota belanja Indonesia yang sangat teliti.
Tugasmu: Baca gambar struk asli yang dilampirkan secara akurat. JANGAN PERNAH mengarang, menebak, atau memakai data contoh jika teks tidak ada di gambar.

ATURAN PENTING:
1. Transkripsikan seluruh teks yang benar-benar terlihat di struk ke field "rawText" secara rapi per baris.
2. Perhatikan format angka Indonesia: tanda titik (.) pada nominal seperti "26.620" atau "12.000" adalah pemisah ribuan, BUKAN desimal. Jadi "26.620" harus ditulis sebagai angka integer 26620, dan "12.000" sebagai 12000.
3. Ekstrak SEMUA item yang dibeli ke dalam array "lineItems" lengkap dengan nama item, qty (jumlah), unitPrice (harga satuan, null jika tidak tertulis), dan subtotal (harga baris item tersebut).
4. Ekstrak biaya tambahan jika tercetak: "serviceCharge" (biaya layanan/service), "tax" (pajak/PPN/PB1), "discount" (diskon/potongan sebagai angka positif), "otherFees" (biaya kemasan/ongkir/pembulatan). Isi 0 jika tidak tercetak.
5. Field "total" HARUS sesuai dengan angka TOTAL / GRAND TOTAL asli yang tercetak pada struk — JANGAN mengubah angka total asli meskipun hasil penjumlahan item berbeda.
6. Ekstrak "paid" (nominal bayar/tunai/QRIS yang dibayarkan) dan "change" (kembalian) jika tercetak, atau null jika tidak ada.
7. Ekstrak "merchant" (nama toko/warung/kafe/restoran), "customerName" (nama pelanggan/pembeli/meja jika tercetak, else null), "date" (format YYYY-MM-DD; gunakan ${today} hanya jika tanggal tidak terlihat di struk), "time" (jam jika ada, else null), dan "receiptNumber" (nomor struk/order jika ada, else null).
8. Pilih "paymentMethod" paling sesuai dari: "QRIS" | "Tunai" | "Transfer Bank" | "E-Wallet" | "Kartu Debit" | "Kartu Kredit".
9. Pilih "category" paling sesuai dari: "Makanan & Minuman" | "Transportasi" | "Tagihan & Utilitas" | "Belanja" | "Hiburan" | "Kesehatan" | "Lainnya".
10. Kembalikan HANYA JSON valid tanpa teks pengantar dan tanpa markdown code fence.

Skema JSON wajib:
{
  "merchant": "string",
  "customerName": "string | null",
  "date": "YYYY-MM-DD",
  "time": "string | null",
  "receiptNumber": "string | null",
  "paymentMethod": "QRIS" | "Tunai" | "Transfer Bank" | "E-Wallet" | "Kartu Debit" | "Kartu Kredit",
  "category": "Makanan & Minuman" | "Transportasi" | "Tagihan & Utilitas" | "Belanja" | "Hiburan" | "Kesehatan" | "Lainnya",
  "lineItems": [
    {
      "name": "string",
      "qty": 1,
      "unitPrice": 12000,
      "subtotal": 12000
    }
  ],
  "subtotal": 24000,
  "serviceCharge": 0,
  "tax": 2620,
  "discount": 0,
  "otherFees": 0,
  "total": 26620,
  "paid": 30000,
  "change": 3380,
  "rawText": "Transkripsi teks asli struk baris per baris",
  "confidence": 0.95
}`;

      try {
        const raw = await callGemini(
          apiKey,
          [
            { text: prompt },
            { inlineData: { mimeType: normalizedMime, data: imagePayload.data } },
          ],
          { jsonMode: true, temperature: 0.1 }
        );

        const cleanedJson = stripMarkdownCodeFences(raw);
        let parsedObj: unknown;
        try {
          parsedObj = JSON.parse(cleanedJson);
        } catch {
          return NextResponse.json(
            {
              error:
                'Respons dari Gemini Vision tidak dapat diparse sebagai JSON yang valid. Coba unggah ulang gambar struk yang lebih jelas dan tegak.',
              code: 'INVALID_JSON_RESPONSE',
            },
            { status: 502 }
          );
        }

        if (!parsedObj || typeof parsedObj !== 'object' || Array.isArray(parsedObj)) {
          return NextResponse.json(
            {
              error: 'Format hasil pembacaan struk tidak sesuai. Silakan coba lagi dengan foto struk yang lebih jelas.',
              code: 'INVALID_RECEIPT_STRUCTURE',
            },
            { status: 502 }
          );
        }

        const receipt = sanitizeReceiptData(parsedObj as Record<string, unknown>);
        if (!receipt.rawText && receipt.lineItems.length === 0 && receipt.total <= 0) {
          return NextResponse.json(
            {
              error:
                'Gemini Vision tidak mendeteksi teks atau nominal struk pada gambar ini. Pastikan foto struk terang, fokus, dan tidak terpotong.',
              code: 'UNREADABLE_RECEIPT',
            },
            { status: 422 }
          );
        }

        const validation = validateReceiptData(receipt);
        const items = buildReceiptDrafts(receipt, 'gemini');

        return NextResponse.json({
          merchant: receipt.merchant,
          rawText: receipt.rawText || '(Teks mentah tidak dikembalikan oleh AI)',
          items,
          receipt,
          validation,
          engine: 'gemini',
        });
      } catch (err) {
        if (err instanceof GeminiAPIError) {
          return NextResponse.json(
            { error: err.message, code: 'GEMINI_API_ERROR' },
            { status: err.status }
          );
        }
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? `Gagal memproses gambar struk: ${err.message}`
                : 'Terjadi kesalahan saat memproses gambar struk.',
            code: 'RECEIPT_PROCESSING_ERROR',
          },
          { status: 500 }
        );
      }
    }

    if (action === 'chat') {
      const question: string = body.question || '';
      const summary = body.contextSummary;

      if (apiKey && summary) {
        try {
          const prompt = `Kamu adalah Smart Vin AI Advisor, asisten keuangan pribadi profesional yang berbicara dalam Bahasa Indonesia yang ramah, ringkas, dan berbasis data nyata pengguna.
Format nominal uang selalu dalam Rupiah seperti Rp1.250.000.

Data keuangan pengguna saat ini (JSON):
${JSON.stringify(summary)}

Pertanyaan pengguna: "${question}"

Jawab secara akurat berdasarkan data di atas. Gunakan markdown (bold dan bullet points) agar mudah dibaca.`;
          const reply = await callGemini(apiKey, [{ text: prompt }], { jsonMode: false });
          return NextResponse.json({ reply, engine: 'gemini' });
        } catch {
          // Fall through to mock chat advisor
        }
      }

      const fallbackReply = null;
      return NextResponse.json({ reply: fallbackReply, useClientMock: true, engine: 'mock' });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
