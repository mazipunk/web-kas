import { AuthUser, StoredUserAccount } from '@/types/finance';

const ACCOUNTS_KEY = 'smartfin_accounts_v1';
const SESSION_LOCAL_KEY = 'smartfin_session_v1';
const SESSION_TEMP_KEY = 'smartfin_session_temp_v1';

export const DEMO_ACCOUNT_ID = 'user-demo-smartfin';
export const DEMO_EMAIL = 'demo@smartvin.id';
export const DEMO_PASSWORD = 'demo1234';
export const DEMO_NAME = 'Andi Pratama';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Hashes password with salt using Web Crypto SHA-256 (with safe fallback
 * when running on non-secure HTTP LAN origins where crypto.subtle is absent).
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Deterministic fallback hash for non-HTTPS local LAN testing
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb-${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function toPublicUser(account: StoredUserAccount): AuthUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    createdAt: account.createdAt,
  };
}

export function loadStoredAccounts(): StoredUserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredAccounts(accounts: StoredUserAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

/**
 * Ensures the built-in demo account exists so users can try the app immediately.
 */
export async function ensureDemoAccount(): Promise<StoredUserAccount[]> {
  const accounts = loadStoredAccounts();
  const demoIdx = accounts.findIndex(
    (acc) => acc.id === DEMO_ACCOUNT_ID || normalizeEmail(acc.email) === DEMO_EMAIL
  );
  if (demoIdx >= 0) {
    if (normalizeEmail(accounts[demoIdx].email) !== DEMO_EMAIL) {
      const migrated = accounts.map((acc, i) =>
        i === demoIdx ? { ...acc, email: DEMO_EMAIL } : acc
      );
      saveStoredAccounts(migrated);
      return migrated;
    }
    return accounts;
  }

  const salt = 'smartfin-demo-salt-v1';
  const passwordHash = await hashPassword(DEMO_PASSWORD, salt);
  const demoAccount: StoredUserAccount = {
    id: DEMO_ACCOUNT_ID,
    name: DEMO_NAME,
    email: DEMO_EMAIL,
    createdAt: new Date().toISOString(),
    salt,
    passwordHash,
  };
  const updated = [demoAccount, ...accounts];
  saveStoredAccounts(updated);
  return updated;
}

export function getSavedSessionUserId(): string | null {
  try {
    return (
      localStorage.getItem(SESSION_LOCAL_KEY) ||
      sessionStorage.getItem(SESSION_TEMP_KEY) ||
      null
    );
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string, rememberMe: boolean): void {
  if (rememberMe) {
    localStorage.setItem(SESSION_LOCAL_KEY, userId);
    sessionStorage.removeItem(SESSION_TEMP_KEY);
  } else {
    sessionStorage.setItem(SESSION_TEMP_KEY, userId);
    localStorage.removeItem(SESSION_LOCAL_KEY);
  }
}

export function clearSessionUserId(): void {
  localStorage.removeItem(SESSION_LOCAL_KEY);
  sessionStorage.removeItem(SESSION_TEMP_KEY);
}

export async function createUserAccountRecord(
  name: string,
  email: string,
  password: string
): Promise<StoredUserAccount> {
  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  return {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim(),
    email: normalizeEmail(email),
    createdAt: new Date().toISOString(),
    salt,
    passwordHash,
  };
}

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
