'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  Sparkles,
  AlertCircle,
  Loader2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { SmartFinLogo } from './BrandLogo';
import { AppSplashScreen } from './AppSplashScreen';
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/auth';

type AuthMode = 'login' | 'register';

interface AuthScreenProps {
  showInitialSplash?: boolean;
}

export function AuthScreen({ showInitialSplash = true }: AuthScreenProps) {
  const router = useRouter();
  const { login, register, loginAsDemo } = useAuth();

  const [splashVisible, setSplashVisible] = useState(showInitialSplash);
  const [splashKey, setSplashKey] = useState(0);

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [withDemoData, setWithDemoData] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSplashComplete = useCallback(() => {
    setSplashVisible(false);
  }, []);

  const handleReplaySplash = () => {
    setSplashKey((k) => k + 1);
    setSplashVisible(true);
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password, rememberMe);
        if (!res.ok) {
          setError(res.error ?? 'Gagal masuk ke akun.');
          return;
        }
        router.replace('/app');
      } else {
        if (password !== confirmPassword) {
          setError('Konfirmasi kata sandi tidak cocok.');
          return;
        }
        const res = await register({
          name,
          email,
          password,
          withDemoData,
          rememberMe,
        });
        if (!res.ok) {
          setError(res.error ?? 'Gagal mendaftar akun baru.');
          return;
        }
        router.replace('/app');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginAsDemo();
      if (!res.ok) {
        setError(res.error ?? 'Gagal masuk ke akun demo.');
        return;
      }
      router.replace('/app');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {splashVisible && (
        <AppSplashScreen key={splashKey} onComplete={handleSplashComplete} />
      )}

      <div className="sv-video-bg min-h-screen text-slate-100 flex flex-col">
        {/* Top App Bar */}
        <div className="w-full max-w-md mx-auto px-4 pt-5 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-cyan-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ke Halaman Web
          </Link>

          <button
            type="button"
            onClick={handleReplaySplash}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors"
            title="Putar ulang animasi logo aplikasi"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Animasi Logo
          </button>
        </div>

        {/* Centered Mobile/App-Style Login Card */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md rounded-3xl bg-[#0D182C]/85 border border-cyan-400/15 shadow-2xl shadow-black/50 p-6 sm:p-8 space-y-6 backdrop-blur-xl">
            {/* App Logo Header */}
            <div className="flex flex-col items-center text-center">
              <div className="relative flex items-center justify-center mb-3.5">
                <div className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-cyan-400/25 via-violet-500/25 to-amber-300/25 blur-xl" />
                <div className="sv-logo-card-float relative">
                  <SmartFinLogo size={82} animated />
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#080F1F]/90 text-cyan-300 border border-cyan-400/25 text-[11px] font-semibold tracking-wide mb-1.5">
                <Smartphone className="w-3 h-3 text-amber-300" />
                SMART VIN AI • SMART FINANCE
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">
                {mode === 'login' ? 'Masuk ke Aplikasi' : 'Buat Akun Aplikasi'}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                {mode === 'login'
                  ? 'Kelola transaksi & scan struk dari akun pribadi Anda.'
                  : 'Setiap akun punya ruang catatan keuangan tersendiri.'}
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#080F1F]/80 border border-slate-800/80">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-[#162742] text-cyan-300 shadow-sm border border-cyan-400/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LogIn className="w-4 h-4" />
                Masuk
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  mode === 'register'
                    ? 'bg-[#162742] text-cyan-300 shadow-sm border border-cyan-400/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                Daftar Akun
              </button>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/70 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p className="text-xs text-rose-200 leading-relaxed">
                  {error}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      autoComplete="name"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 bg-[#080F1F]/80 text-white placeholder:text-slate-500 text-sm focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 bg-[#080F1F]/80 text-white placeholder:text-slate-500 text-sm focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan kata sandi'
                    }
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={mode === 'register' ? 6 : undefined}
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-700/80 bg-[#080F1F]/80 text-white placeholder:text-slate-500 text-sm focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Konfirmasi Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      autoComplete="new-password"
                      required
                      minLength={6}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 bg-[#080F1F]/80 text-white placeholder:text-slate-500 text-sm focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-0.5">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-600 bg-[#080F1F] text-cyan-500 focus:ring-cyan-400"
                  />
                  Ingat sesi saya di perangkat ini
                </label>

                {mode === 'register' && (
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={withDemoData}
                      onChange={(e) => setWithDemoData(e.target.checked)}
                      className="rounded border-slate-600 bg-[#080F1F] text-cyan-500 focus:ring-cyan-400"
                    />
                    Isi akun baru dengan data contoh (demo)
                  </label>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-violet-600 hover:from-cyan-400 hover:via-indigo-500 hover:to-violet-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses...
                  </>
                ) : mode === 'login' ? (
                  <>
                    Masuk ke Aplikasi
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Daftar & Buka Aplikasi
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <div className="relative flex justify-center text-[11px]">
                <span className="bg-[#0D182C] px-3 text-slate-400">
                  atau coba cepat
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-cyan-400/20 bg-[#080F1F]/70 hover:bg-[#162742] text-slate-200 text-xs sm:text-sm font-semibold transition-colors"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Masuk dengan Akun Demo
            </button>

            <p className="text-center text-[11px] text-slate-400">
              Demo: <span className="font-mono text-cyan-200">{DEMO_EMAIL}</span> /{' '}
              <span className="font-mono text-cyan-200">{DEMO_PASSWORD}</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
