'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  Sparkles,
  ShieldCheck,
  PieChart,
  Bot,
  FileBarChart2,
  Smartphone,
  Globe,
  CheckCircle2,
  Sun,
  Moon,
  TrendingUp,
  Receipt,
} from 'lucide-react';
import { SmartFinLogo } from './BrandLogo';
import { useAuth } from './AuthProvider';
import { useFinance } from './FinanceProvider';

const FEATURES = [
  {
    icon: Camera,
    title: 'Scan Struk Gemini Vision',
    description:
      'Unggah atau foto struk belanja asli. AI membaca seluruh item, qty, pajak/PPN, biaya layanan, hingga validasi total secara otomatis.',
    accent: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400',
  },
  {
    icon: Sparkles,
    title: 'Catat Bahasa Alami',
    description:
      'Cukup ketik seperti chat biasa ("kopi 25rb qris dan makan siang 35rb tunai"), sistem langsung memilah nominal, metode, dan kategori.',
    accent: 'bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400',
  },
  {
    icon: ShieldCheck,
    title: 'Akun Pribadi Terpisah',
    description:
      'Setiap pengguna memiliki akun tersendiri dengan kata sandi terenkripsi serta data transaksi, anggaran, dan target yang terisolasi.',
    accent: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400',
  },
  {
    icon: PieChart,
    title: 'Anggaran & Target Tabungan',
    description:
      'Pantau batas pengeluaran tiap kategori secara real-time lengkap dengan progres target dana darurat, gadget, hingga liburan.',
    accent: 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400',
  },
  {
    icon: Bot,
    title: 'Asisten AI Keuangan',
    description:
      'Tanyakan kondisi skor kesehatan finansial Anda atau minta strategi hemat 20% bulan depan langsung berdasarkan data transaksi nyata.',
    accent: 'bg-cyan-50 dark:bg-cyan-950/70 text-cyan-600 dark:text-cyan-400',
  },
  {
    icon: FileBarChart2,
    title: 'Laporan & Ekspor Siap Cetak',
    description:
      'Analisis arus kas 6 bulan terakhir, distribusi pengeluaran, dan laporan keuangan yang rapi serta mudah diekspor kapan saja.',
    accent: 'bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Buka Aplikasi & Masuk',
    desc: 'Klik "Buka Aplikasi" untuk masuk ke tampilan aplikasi dengan animasi logo pembuka, lalu login atau daftar akun pribadi Anda.',
  },
  {
    num: '02',
    title: 'Foto Struk atau Ketik Transaksi',
    desc: 'Unggah struk belanja via kamera/galeri atau ketik pengeluaran harian dengan bahasa santai sehari-hari.',
  },
  {
    num: '03',
    title: 'Pantau Grafik & Insight AI',
    desc: 'Dashboard, anggaran bulanan, skor kesehatan keuangan, dan saran hemat langsung terbarui otomatis.',
  },
];

export function WebLandingPage() {
  const { user } = useAuth();
  const { settings, toggleTheme } = useFinance();

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500/20">
      {/* Website Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <SmartFinLogo size={40} animated />
            <div>
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white block leading-tight">
                Smart Vin AI
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Website Resmi
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#fitur" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Cara Kerja
            </a>
            <a href="#web-vs-app" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Web & Aplikasi
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              aria-label="Ubah tema"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {!user && (
              <Link
                href="/app/login"
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                Masuk
              </Link>
            )}

            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-500/25 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              <span>{user ? 'Buka Dashboard' : 'Buka Aplikasi'}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-indigo-500/12 dark:bg-indigo-500/15 blur-3xl" />
          <div className="absolute top-32 right-0 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/70 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Didukung Gemini Vision untuk Scan Struk Belanja Asli
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Catat Keuangan Pribadi Lebih Cepat dengan{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
                Smart Vin AI
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Lupakan pencatatan manual yang rumit. Foto struk thermal Anda atau ketik pengeluaran harian dalam Bahasa Indonesia — Smart Vin AI merapikan catatan, anggaran, dan analisis finansial di akun pribadi Anda.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/app"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all"
              >
                <Smartphone className="w-4 h-4" />
                <span>{user ? 'Lanjut ke Aplikasi' : 'Buka Aplikasi Smart Vin'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/app/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors"
              >
                Masuk / Daftar Akun
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Tampilan Web & Aplikasi Terpisah
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Multi-Akun Terisolasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Validasi Hitungan Struk Otomatis
              </span>
            </div>
          </div>

          {/* Right App Preview Mockup */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[330px] rounded-[2.4rem] p-3 bg-slate-900 dark:bg-slate-800 shadow-2xl shadow-indigo-500/20 border border-slate-700/80">
              <div className="w-24 h-5 bg-slate-950 rounded-full mx-auto mb-2.5" />

              <div className="rounded-[1.85rem] bg-slate-50 dark:bg-slate-950 p-4 space-y-3.5 overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SmartFinLogo size={34} animated />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        Smart Vin AI App
                      </p>
                      <p className="text-[10px] text-slate-500">Mode Aplikasi</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    AI Aktif
                  </span>
                </div>

                {/* Balance Card inside Mockup */}
                <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-600 p-4 text-white space-y-2 shadow-md">
                  <p className="text-[11px] text-indigo-100">Total Saldo Bulan Ini</p>
                  <p className="text-2xl font-extrabold tracking-tight">Rp12.845.000</p>
                  <div className="flex items-center justify-between text-[11px] pt-1 text-indigo-100">
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
                      Rasio Tabungan 34%
                    </span>
                    <span className="font-semibold text-white">Skor 88/100</span>
                  </div>
                </div>

                {/* Scan Struk Preview Card */}
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      <Receipt className="w-3.5 h-3.5" />
                      Scan Struk Gemini Vision
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Cocok ✓</span>
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between">
                      <span>1x Jus Apel</span>
                      <span className="font-medium">Rp12.000</span>
                    </div>
                    <div className="flex justify-between">
                      <span>1x Jus Mangga</span>
                      <span className="font-medium">Rp12.200</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>PPN 10%</span>
                      <span>Rp2.420</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span>Total Struk</span>
                      <span>Rp26.620</span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/app"
                  className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                >
                  Coba Tampilan Aplikasi
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="fitur" className="py-16 sm:py-20 bg-slate-50/80 dark:bg-slate-900/40 border-y border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Fitur Unggulan
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Semua Alat Pengelola Kas Pribadi dalam Satu Aplikasi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Dirancang agar pencatatan harian terasa ringan, akurat, dan memberi wawasan nyata.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs hover:shadow-md hover:border-indigo-300/70 dark:hover:border-indigo-700/70 transition-all space-y-3"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${feat.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="cara-kerja" className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Cara Kerja
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Mulai dalam 3 Langkah Sederhana
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3"
              >
                <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400">
                  LANGKAH {step.num}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Web vs App Comparison Banner */}
      <section id="web-vs-app" className="pb-16 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white p-7 sm:p-12 shadow-2xl overflow-hidden relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15">
                  <Globe className="w-3.5 h-3.5 text-cyan-300" />
                  Halaman Web (/)
                </span>
                <span className="text-indigo-300">terpisah dari</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/40">
                  <Smartphone className="w-3.5 h-3.5 text-amber-200" />
                  Tampilan Aplikasi (/app)
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Siap Mengelola Keuangan dari Akun Pribadi Anda?
              </h2>
              <p className="text-sm text-indigo-100/85 leading-relaxed">
                Masuk ke tampilan aplikasi Smart Vin AI untuk melihat animasi logo pembuka, login atau daftar akun pribadi, dan mulai scan struk pertama Anda.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
              <Link
                href="/app"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-bold shadow-lg transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                Buka Aplikasi Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <SmartFinLogo size={28} />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Smart Vin AI
            </span>
            <span>— Pencatatan Keuangan Berbasis AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/app" className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium">
              Buka Aplikasi
            </Link>
            <Link href="/app/login" className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium">
              Login Akun
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
