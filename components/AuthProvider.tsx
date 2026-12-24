'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUser } from '@/types/finance';
import {
  clearSessionUserId,
  createUserAccountRecord,
  DEMO_EMAIL,
  DEMO_PASSWORD,
  ensureDemoAccount,
  getSavedSessionUserId,
  hashPassword,
  isValidEmail,
  loadStoredAccounts,
  normalizeEmail,
  saveSessionUserId,
  saveStoredAccounts,
  toPublicUser,
} from '@/lib/auth';
import {
  createSeedBudgets,
  createSeedGoals,
  createSeedTransactions,
  DEFAULT_SETTINGS,
} from '@/lib/seedData';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

export interface RegisterParams {
  name: string;
  email: string;
  password: string;
  withDemoData?: boolean;
  rememberMe?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthReady: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<AuthActionResult>;
  register: (params: RegisterParams) => Promise<AuthActionResult>;
  loginAsDemo: () => Promise<AuthActionResult>;
  logout: () => void;
  updateAccountName: (newName: string) => AuthActionResult;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getUserStorageKeys(userId: string) {
  const prefix = `smartfin_u_${userId}`;
  return {
    transactions: `${prefix}_transactions_v1`,
    budgets: `${prefix}_budgets_v1`,
    goals: `${prefix}_goals_v1`,
    settings: `${prefix}_settings_v1`,
    chat: `${prefix}_chat_v1`,
  };
}

function initializeAccountFinanceStorage(
  userId: string,
  name: string,
  withDemoData: boolean
) {
  const keys = getUserStorageKeys(userId);
  localStorage.setItem(
    keys.transactions,
    JSON.stringify(withDemoData ? createSeedTransactions() : [])
  );
  localStorage.setItem(
    keys.budgets,
    JSON.stringify(withDemoData ? createSeedBudgets() : [])
  );
  localStorage.setItem(
    keys.goals,
    JSON.stringify(withDemoData ? createSeedGoals() : [])
  );
  localStorage.setItem(
    keys.settings,
    JSON.stringify({
      ...DEFAULT_SETTINGS,
      profileName: name.trim(),
    })
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const accounts = await ensureDemoAccount();
        const savedUserId = getSavedSessionUserId();
        if (savedUserId) {
          const found = accounts.find((acc) => acc.id === savedUserId);
          if (found && active) {
            setUser(toPublicUser(found));
          } else {
            clearSessionUserId();
          }
        }
      } catch {
        clearSessionUserId();
      } finally {
        if (active) setIsAuthReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (
      email: string,
      password: string,
      rememberMe = true
    ): Promise<AuthActionResult> => {
      const cleanEmail = normalizeEmail(email);
      if (!cleanEmail || !isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Masukkan alamat email yang valid.' };
      }
      if (!password) {
        return { ok: false, error: 'Kata sandi wajib diisi.' };
      }

      const accounts = await ensureDemoAccount();
      const account = accounts.find((acc) => normalizeEmail(acc.email) === cleanEmail);
      if (!account) {
        return {
          ok: false,
          error: 'Email belum terdaftar. Silakan buat akun baru terlebih dahulu.',
        };
      }

      const inputHash = await hashPassword(password, account.salt);
      if (inputHash !== account.passwordHash) {
        return { ok: false, error: 'Kata sandi salah. Silakan periksa kembali.' };
      }

      saveSessionUserId(account.id, rememberMe);
      setUser(toPublicUser(account));
      return { ok: true };
    },
    []
  );

  const register = useCallback(
    async ({
      name,
      email,
      password,
      withDemoData = false,
      rememberMe = true,
    }: RegisterParams): Promise<AuthActionResult> => {
      const cleanName = name.trim();
      const cleanEmail = normalizeEmail(email);

      if (cleanName.length < 2) {
        return { ok: false, error: 'Nama lengkap minimal 2 karakter.' };
      }
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Format email tidak valid.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
      }

      const accounts = await ensureDemoAccount();
      const duplicate = accounts.some((acc) => normalizeEmail(acc.email) === cleanEmail);
      if (duplicate) {
        return {
          ok: false,
          error: 'Email sudah terdaftar. Silakan masuk dengan akun tersebut.',
        };
      }

      const newRecord = await createUserAccountRecord(cleanName, cleanEmail, password);
      saveStoredAccounts([newRecord, ...accounts]);
      initializeAccountFinanceStorage(newRecord.id, cleanName, withDemoData);
      saveSessionUserId(newRecord.id, rememberMe);
      setUser(toPublicUser(newRecord));
      return { ok: true };
    },
    []
  );

  const loginAsDemo = useCallback(async (): Promise<AuthActionResult> => {
    return login(DEMO_EMAIL, DEMO_PASSWORD, true);
  }, [login]);

  const logout = useCallback(() => {
    clearSessionUserId();
    setUser(null);
  }, []);

  const updateAccountName = useCallback(
    (newName: string): AuthActionResult => {
      const trimmed = newName.trim();
      if (!user) return { ok: false, error: 'Belum ada sesi akun aktif.' };
      if (trimmed.length < 2) {
        return { ok: false, error: 'Nama profil minimal 2 karakter.' };
      }

      const accounts = loadStoredAccounts();
      const updated = accounts.map((acc) =>
        acc.id === user.id ? { ...acc, name: trimmed } : acc
      );
      saveStoredAccounts(updated);
      setUser((prev) => (prev ? { ...prev, name: trimmed } : null));
      return { ok: true };
    },
    [user]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<AuthActionResult> => {
      if (!user) return { ok: false, error: 'Belum ada sesi akun aktif.' };
      if (!currentPassword) {
        return { ok: false, error: 'Masukkan kata sandi saat ini.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
      }

      const accounts = loadStoredAccounts();
      const target = accounts.find((acc) => acc.id === user.id);
      if (!target) {
        return { ok: false, error: 'Data akun tidak ditemukan.' };
      }

      const currentHash = await hashPassword(currentPassword, target.salt);
      if (currentHash !== target.passwordHash) {
        return { ok: false, error: 'Kata sandi saat ini tidak sesuai.' };
      }

      const nextHash = await hashPassword(newPassword, target.salt);
      const updated = accounts.map((acc) =>
        acc.id === user.id ? { ...acc, passwordHash: nextHash } : acc
      );
      saveStoredAccounts(updated);
      return { ok: true };
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthReady,
        login,
        register,
        loginAsDemo,
        logout,
        updateAccountName,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
