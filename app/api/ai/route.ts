import { NextRequest, NextResponse } from 'next/server';
import {
  mockChatAdvisor,
  mockParseNaturalLanguage,
  mockParseReceipt,
} from '@/services/aiService';
import { getTodayISO } from '@/lib/format';

const GEMINI_MODEL = 'gemini-2.5-flash';

async function callGemini(
  apiKey: string,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>,
  jsonMode = false
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const body: Record<string, unknown> = {
    contents: [{ role: 'user', parts }],
  };

  if (jsonMode) {
    body.generationConfig = {
      responseMimeType: 'application/json',
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');
  return text as string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;
    const apiKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();

    if (action === 'test-connection') {
      if (!apiKey) {
        return NextResponse.json({
          ok: true,
          engine: 'mock',
          message:
            'GEMINI_API_KEY belum diisi. Smart Mock AI Engine aktif dan siap digunakan.',
        });
      }
      try {
        await callGemini(apiKey, [{ text: 'Balas dengan kata: OK' }]);
        return NextResponse.json({
          ok: true,
          engine: 'gemini',
          message: 'Koneksi Google Gemini API berhasil diverifikasi!',
        });
      } catch (err) {
        return NextResponse.json({
          ok: false,
          engine: 'mock',
          message: `Koneksi Gemini gagal (${err instanceof Error ? err.message : 'Error'}). Fallback ke Smart Mock AI.`,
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
          const raw = await callGemini(apiKey, [{ text: prompt }], true);
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return NextResponse.json({ items: parsed, engine: 'gemini' });
          }
        } catch {
          // Fall through to mock
        }
      }
      return NextResponse.json({
        items: mockParseNaturalLanguage(text),
        engine: 'mock',
      });
    }

    if (action === 'parse-receipt') {
      const fileName: string = body.fileName || 'struk.jpg';
      const mimeType: string = body.mimeType || 'image/jpeg';
      const imageBase64: string = body.imageBase64 || '';

      if (apiKey && imageBase64.includes(',')) {
        try {
          const base64Only = imageBase64.split(',')[1];
          const today = getTodayISO();
          const prompt = `Baca struk/nota belanja ini dan ekstrak datanya dalam JSON.
Tanggal default jika tidak terlihat: ${today}.
Format JSON:
{
  "merchant": "Nama Toko",
  "rawText": "Ringkasan teks struk yang terbaca",
  "items": [
    {
      "type": "expense",
      "amount": number,
      "category": "Makanan & Minuman" | "Transportasi" | "Tagihan & Utilitas" | "Belanja" | "Hiburan" | "Kesehatan" | "Lainnya",
      "paymentMethod": "QRIS" | "Tunai" | "Transfer Bank" | "E-Wallet" | "Kartu Debit" | "Kartu Kredit",
      "date": "YYYY-MM-DD",
      "description": "Ringkasan belanja di toko",
      "notes": "Hasil scan struk Gemini Vision",
      "confidence": 0.95
    }
  ]
}`;
          const raw = await callGemini(
            apiKey,
            [
              { text: prompt },
              { inlineData: { mimeType, data: base64Only } },
            ],
            true
          );
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.items)) {
            return NextResponse.json({ ...parsed, engine: 'gemini' });
          }
        } catch {
          // Fall through to mock
        }
      }

      return NextResponse.json(mockParseReceipt(fileName));
    }

    if (action === 'chat') {
      const question: string = body.question || '';
      const summary = body.contextSummary;

      if (apiKey && summary) {
        try {
          const prompt = `Kamu adalah SmartFin AI Advisor, asisten keuangan pribadi profesional yang berbicara dalam Bahasa Indonesia yang ramah, ringkas, dan berbasis data nyata pengguna.
Format nominal uang selalu dalam Rupiah seperti Rp1.250.000.

Data keuangan pengguna saat ini (JSON):
${JSON.stringify(summary)}

Pertanyaan pengguna: "${question}"

Jawab secara akurat berdasarkan data di atas. Gunakan markdown (bold dan bullet points) agar mudah dibaca.`;
          const reply = await callGemini(apiKey, [{ text: prompt }], false);
          return NextResponse.json({ reply, engine: 'gemini' });
        } catch {
          // Fall through to mock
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
