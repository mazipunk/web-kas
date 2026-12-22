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

export interface AIReceiptResult {
  merchant: string;
  rawText: string;
  items: ParsedTransactionDraft[];
  engine: 'gemini' | 'mock';
}

export interface HealthScoreResult {
  score: number;
  label: string;
  color: 'emerald' | 'amber' | 'rose';
  insights: string[];
}
