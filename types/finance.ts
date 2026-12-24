export type TransactionType = 'income' | 'expense';

export type PaymentMethod =
  | 'QRIS'
  | 'Tunai'
  | 'Transfer Bank'
  | 'E-Wallet'
  | 'Kartu Debit'
  | 'Kartu Kredit';

export type TransactionSource = 'manual' | 'ai-text' | 'ai-ocr';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  description: string;
  notes?: string;
  source?: TransactionSource;
  createdAt: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  month: string; // YYYY-MM
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  monthlyContribution: number;
  color: string;
}

export interface CustomCategory {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface StoredUserAccount extends AuthUser {
  passwordHash: string;
  salt: string;
}

export interface UserSettings {
  profileName: string;
  theme: 'light' | 'dark';
  geminiApiKey: string;
  customCategories: CustomCategory[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  engine?: 'gemini' | 'mock';
}

export interface ParsedTransactionDraft {
  type: TransactionType;
  amount: number;
  category: string;
  paymentMethod: PaymentMethod;
  date: string;
  description: string;
  notes?: string;
  confidence: number;
}

export interface ReceiptLineItem {
  name: string;
  qty: number;
  unitPrice: number | null;
  subtotal: number;
}

export interface ReceiptValidation {
  itemsSubtotalSum: number;
  computedTotal: number;
  receiptTotal: number;
  difference: number;
  isMismatch: boolean;
  message?: string;
}

export interface ReceiptExtractedData {
  merchant: string;
  customerName?: string | null;
  date: string; // YYYY-MM-DD
  time?: string | null;
  receiptNumber?: string | null;
  paymentMethod: PaymentMethod;
  category: string;
  lineItems: ReceiptLineItem[];
  subtotal: number | null;
  serviceCharge: number;
  tax: number;
  discount: number;
  otherFees: number;
  total: number;
  paid: number | null;
  change: number | null;
  rawText: string;
  confidence: number;
}

export interface AIReceiptResult {
  merchant: string;
  rawText: string;
  items: ParsedTransactionDraft[];
  receipt?: ReceiptExtractedData;
  validation?: ReceiptValidation;
  engine: 'gemini' | 'mock';
}

export interface HealthScoreResult {
  score: number;
  label: string;
  color: 'emerald' | 'amber' | 'rose';
  insights: string[];
}
