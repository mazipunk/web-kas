import {
  ParsedTransactionDraft,
  PaymentMethod,
  ReceiptExtractedData,
  ReceiptLineItem,
  ReceiptValidation,
} from '@/types/finance';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/lib/seedData';
import { formatRupiah, getTodayISO } from '@/lib/format';

/**
 * Removes markdown code fences such as ```json ... ``` or ``` ... ```
 * before strict JSON parsing.
 */
export function stripMarkdownCodeFences(raw: string): string {
  let cleaned = raw.trim();

  // Match fenced block anywhere in the response
  const fenceMatch = cleaned.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
    cleaned = cleaned
      .replace(/^```(?:json|JSON)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }

  // Extract outermost JSON object or array if there is surrounding prose
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  const startIdx =
    firstBrace === -1
      ? firstBracket
      : firstBracket === -1
      ? firstBrace
      : Math.min(firstBrace, firstBracket);

  if (startIdx > 0) {
    cleaned = cleaned.slice(startIdx);
  }

  const lastBrace = cleaned.lastIndexOf('}');
  const lastBracket = cleaned.lastIndexOf(']');
  const endIdx = Math.max(lastBrace, lastBracket);
  if (endIdx !== -1 && endIdx < cleaned.length - 1) {
    cleaned = cleaned.slice(0, endIdx + 1);
  }

  return cleaned.trim();
}

/**
 * Safely parses numeric values from JSON or Indonesian currency strings
 * (e.g., "26.620" -> 26620, "Rp 15.000" -> 15000, "15,000" -> 15000).
 */
export function parseMoneyNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.round(value) : null;
  }
  if (typeof value !== 'string') return null;

  let cleaned = value
    .trim()
    .replace(/rp\.?/gi, '')
    .replace(/idr/gi, '')
    .replace(/\s+/g, '');

  if (!cleaned) return null;

  const isNegative = cleaned.startsWith('-');
  cleaned = cleaned.replace(/^[-+]/, '');

  // Handle Indonesian thousand separators like 26.620 or 1.250.000
  if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\./g, '');
  } else if (/^\d{1,3}(,\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/,/g, '');
  } else if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(cleaned)) {
    // e.g. 26.620,00
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(,\d{3})+\.\d{1,2}$/.test(cleaned)) {
    // e.g. 26,620.00
    cleaned = cleaned.replace(/,/g, '');
  } else {
    cleaned = cleaned.replace(',', '.');
  }

  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  const rounded = Math.round(num);
  return isNegative ? -rounded : rounded;
}

export function normalizePaymentMethod(raw: unknown): PaymentMethod {
  if (typeof raw !== 'string') return 'Tunai';
  const trimmed = raw.trim();
  const exact = PAYMENT_METHODS.find(
    (pm) => pm.toLowerCase() === trimmed.toLowerCase()
  );
  if (exact) return exact;

  const lower = trimmed.toLowerCase();
  if (lower.includes('qris') || lower.includes('qr')) return 'QRIS';
  if (lower.includes('tunai') || lower.includes('cash')) return 'Tunai';
  if (lower.includes('debit')) return 'Kartu Debit';
  if (lower.includes('kredit') || lower.includes('credit') || lower.includes('visa') || lower.includes('master')) {
    return 'Kartu Kredit';
  }
  if (
    lower.includes('gopay') ||
    lower.includes('ovo') ||
    lower.includes('dana') ||
    lower.includes('shopeepay') ||
    lower.includes('ewallet') ||
    lower.includes('e-wallet')
  ) {
    return 'E-Wallet';
  }
  if (
    lower.includes('transfer') ||
    lower.includes('bca') ||
    lower.includes('mandiri') ||
    lower.includes('bri') ||
    lower.includes('bni')
  ) {
    return 'Transfer Bank';
  }
  return 'Tunai';
}

export function normalizeExpenseCategory(raw: unknown): string {
  if (typeof raw !== 'string') return 'Belanja';
  const trimmed = raw.trim();
  const exact = EXPENSE_CATEGORIES.find(
    (cat) => cat.toLowerCase() === trimmed.toLowerCase()
  );
  return exact ?? 'Lainnya';
}

export function normalizeDateISO(raw: unknown): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    // Support DD/MM/YYYY or DD-MM-YYYY
    const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
    if (dmy) {
      const day = dmy[1].padStart(2, '0');
      const month = dmy[2].padStart(2, '0');
      const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
      return `${year}-${month}-${day}`;
    }
  }
  return getTodayISO();
}

export function sanitizeReceiptData(rawObj: Record<string, unknown>): ReceiptExtractedData {
  const rawLineItems = Array.isArray(rawObj.lineItems)
    ? rawObj.lineItems
    : Array.isArray(rawObj.items)
    ? rawObj.items
    : [];

  const lineItems: ReceiptLineItem[] = rawLineItems
    .map((entry): ReceiptLineItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const item = entry as Record<string, unknown>;
      const name = String(item.name ?? item.itemName ?? item.description ?? '').trim();
      if (!name) return null;

      const parsedQty = Number(item.qty ?? item.quantity ?? 1);
      const qty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 1;
      const unitPrice = parseMoneyNumber(item.unitPrice ?? item.price);
      const parsedSubtotal = parseMoneyNumber(item.subtotal ?? item.total ?? item.amount);
      const subtotal =
        parsedSubtotal !== null
          ? parsedSubtotal
          : unitPrice !== null
          ? Math.round(unitPrice * qty)
          : 0;

      return {
        name,
        qty,
        unitPrice,
        subtotal,
      };
    })
    .filter((x): x is ReceiptLineItem => x !== null);

  const subtotal = parseMoneyNumber(rawObj.subtotal);
  const serviceCharge = Math.max(0, parseMoneyNumber(rawObj.serviceCharge) ?? 0);
  const tax = Math.max(0, parseMoneyNumber(rawObj.tax) ?? 0);
  const discount = Math.abs(parseMoneyNumber(rawObj.discount) ?? 0);
  const otherFees = parseMoneyNumber(rawObj.otherFees) ?? 0;

  const printedTotal = parseMoneyNumber(rawObj.total);
  const itemsSum = lineItems.reduce((sum, item) => sum + item.subtotal, 0);
  const fallbackTotal = itemsSum + serviceCharge + tax + otherFees - discount;
  // Preserve printed total from receipt; only fall back if total is completely absent
  const total = printedTotal !== null && printedTotal > 0 ? printedTotal : Math.max(0, fallbackTotal);

  const paid = parseMoneyNumber(rawObj.paid);
  const change = parseMoneyNumber(rawObj.change);

  const merchant =
    String(rawObj.merchant ?? rawObj.storeName ?? '').trim() || 'Merchant Tidak Terbaca';
  const customerNameRaw = rawObj.customerName ?? rawObj.customer;
  const customerName =
    typeof customerNameRaw === 'string' && customerNameRaw.trim()
      ? customerNameRaw.trim()
      : null;
  const timeRaw = rawObj.time;
  const time = typeof timeRaw === 'string' && timeRaw.trim() ? timeRaw.trim() : null;
  const receiptNumRaw = rawObj.receiptNumber ?? rawObj.orderNumber;
  const receiptNumber =
    typeof receiptNumRaw === 'string' && receiptNumRaw.trim()
      ? receiptNumRaw.trim()
      : null;

  const rawText = String(rawObj.rawText ?? '').trim();
  const parsedConf = Number(rawObj.confidence);
  const confidence =
    Number.isFinite(parsedConf) && parsedConf > 0 && parsedConf <= 1 ? parsedConf : 0.9;

  return {
    merchant,
    customerName,
    date: normalizeDateISO(rawObj.date),
    time,
    receiptNumber,
    paymentMethod: normalizePaymentMethod(rawObj.paymentMethod),
    category: normalizeExpenseCategory(rawObj.category),
    lineItems,
    subtotal,
    serviceCharge,
    tax,
    discount,
    otherFees,
    total,
    paid,
    change,
    rawText,
    confidence,
  };
}

/**
 * Validates receipt arithmetic without modifying the original printed total.
 */
export function validateReceiptData(receipt: ReceiptExtractedData): ReceiptValidation {
  const itemsSubtotalSum = receipt.lineItems.reduce((sum, item) => sum + item.subtotal, 0);
  const baseSubtotal = receipt.lineItems.length > 0 ? itemsSubtotalSum : (receipt.subtotal ?? 0);
  const computedTotal =
    baseSubtotal + receipt.serviceCharge + receipt.tax + receipt.otherFees - receipt.discount;
  const receiptTotal = receipt.total;
  const difference = receiptTotal - computedTotal;

  const hasItemsToCheck = receipt.lineItems.length > 0 || receipt.subtotal !== null;
  const isMismatch = hasItemsToCheck && receiptTotal > 0 && Math.abs(difference) > 0;

  if (!isMismatch) {
    return {
      itemsSubtotalSum,
      computedTotal,
      receiptTotal,
      difference: 0,
      isMismatch: false,
    };
  }

  const parts: string[] = [`item (${formatRupiah(baseSubtotal)})`];
  if (receipt.serviceCharge > 0) parts.push(`+ biaya layanan (${formatRupiah(receipt.serviceCharge)})`);
  if (receipt.tax > 0) parts.push(`+ pajak/PPN (${formatRupiah(receipt.tax)})`);
  if (receipt.otherFees > 0) parts.push(`+ biaya lain (${formatRupiah(receipt.otherFees)})`);
  if (receipt.otherFees < 0) parts.push(`- pembulatan/potongan (${formatRupiah(Math.abs(receipt.otherFees))})`);
  if (receipt.discount > 0) parts.push(`- diskon (${formatRupiah(receipt.discount)})`);

  const message = `Perhatian: Penjumlahan ${parts.join(' ')} = ${formatRupiah(
    computedTotal
  )}, berbeda ${formatRupiah(Math.abs(difference))} dari total tercetak di struk (${formatRupiah(
    receiptTotal
  )}). Angka asli pada struk tetap dipertahankan — silakan periksa kembali sebelum menyimpan.`;

  return {
    itemsSubtotalSum,
    computedTotal,
    receiptTotal,
    difference,
    isMismatch: true,
    message,
  };
}

export function buildReceiptDrafts(
  receipt: ReceiptExtractedData,
  engine: 'gemini' | 'mock'
): ParsedTransactionDraft[] {
  const itemSummary = receipt.lineItems
    .slice(0, 3)
    .map((item) => (item.qty > 1 ? `${item.name} x${item.qty}` : item.name))
    .join(', ');
  const extraCount = receipt.lineItems.length > 3 ? ` (+${receipt.lineItems.length - 3} item)` : '';

  const description = itemSummary
    ? `${receipt.merchant} — ${itemSummary}${extraCount}`
    : `Belanja di ${receipt.merchant}`;

  const noteParts: string[] = [];
  if (receipt.customerName) noteParts.push(`Pelanggan: ${receipt.customerName}`);
  if (receipt.receiptNumber) noteParts.push(`No: ${receipt.receiptNumber}`);
  if (receipt.lineItems.length > 0) {
    noteParts.push(
      `Item: ${receipt.lineItems
        .map((i) => `${i.name} (${i.qty}x ${formatRupiah(i.subtotal)})`)
        .join('; ')}`
    );
  }
  if (receipt.serviceCharge > 0) noteParts.push(`Layanan: ${formatRupiah(receipt.serviceCharge)}`);
  if (receipt.tax > 0) noteParts.push(`Pajak/PPN: ${formatRupiah(receipt.tax)}`);
  if (receipt.discount > 0) noteParts.push(`Diskon: -${formatRupiah(receipt.discount)}`);
  if (receipt.paid !== null) noteParts.push(`Bayar: ${formatRupiah(receipt.paid)}`);
  if (receipt.change !== null) noteParts.push(`Kembali: ${formatRupiah(receipt.change)}`);
  noteParts.push(engine === 'gemini' ? 'Scan Struk Gemini Vision' : 'Simulasi Struk');

  return [
    {
      type: 'expense',
      amount: receipt.total,
      category: receipt.category,
      paymentMethod: receipt.paymentMethod,
      date: receipt.date,
      description,
      notes: noteParts.join(' | '),
      confidence: receipt.confidence,
    },
  ];
}
