'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Sparkles,
  ArrowLeftRight,
  Target,
  Bot,
  FileBarChart2,
  Settings,
  Sun,
  Moon,
  Plus,
  Menu,
  X,
  LogOut,
  Loader2,
  Globe,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { useFinance } from './FinanceProvider';
import { QuickAddModal } from './QuickAddModal';
import { ToastContainer } from './ToastContainer';
import { AuthScreen } from './AuthScreen';
import { SmartFinLogo } from './BrandLogo';
import { getUserInitials } from '@/lib/auth';

const NAV_ITEMS = [
  { href: '/app', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/app/catat-ai', label: 'Catat AI', icon: Sparkles },
  { href: '/app/transaksi', label: 'Transaksi', icon: ArrowLeftRight },
  { href: '/app/anggaran', label: 'Anggaran & Target', icon: Target },
  { href: '/app/asisten', label: 'Asisten AI', icon: Bot },
  { href: '/app/laporan', label: 'Laporan', icon: FileBarChart2 },
  { href: '/app/pengaturan', label: 'Pengaturan', icon: Settings },
];

const MOBILE_NAV = NAV_ITEMS.slice(0, 5);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthReady, logout } = useAuth();
  const { settings, toggleTheme, openQuickAdd, showToast } = useFinance();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAppRoute = pathname === '/app' || pathname.startsWith('/app/');
  const isAppLoginRoute = pathname === '/app/login';

  useEffect(() => {
    if (!isAppRoute || !isAuthReady) return;
    if (!user && !isAppLoginRoute) {
      router.replace('/app/login');
    } else if (user && isAppLoginRoute) {
      router.replace('/app');
    }
  }, [isAppRoute, isAuthReady, user, isAppLoginRoute, router]);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    showToast('Anda telah keluar dari akun', 'info');
    router.replace('/app/login');
  };

  // WEB MODE: Public website at / renders completely separate from App UI
  if (!isAppRoute) {
    return (
      <>
        {children}
        <ToastContainer />
      </>
    );
  }

  // APP MODE: Brief session check before rendering Splash/App
  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#060B18] text-white">
        <SmartFinLogo size={96} variant="hero" animated />
        <div className="flex items-center gap-2 text-xs font-medium text-cyan-200">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
          Memuat Smart Vin AI App...
        </div>
      </div>
    );
  }

  // APP MODE (Unauthenticated): Show Animated Logo Splash Screen -> Login Menu
  // Kept mounted across /app -> /app/login URL sync so splash animation never restarts
  if (!user) {
    return (
      <>
        <AuthScreen key="app-auth-screen" showInitialSplash />
        <ToastContainer />
      </>
    );
  }

  // Authenticated user visiting /app/login -> transition to App Dashboard
  if (isAppLoginRoute) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Membuka Dashboard Aplikasi...
        </p>
      </div>
    );
  }

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname);
  const initials = getUserInitials(user.name);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop App Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl z-30">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-slate-200/80 dark:border-slate-800/80">
          <SmartFinLogo size={38} />
          <div>
            <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white block leading-tight">
              Smart Vin AI
            </span>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
              Mode Aplikasi
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-indigo-600 dark:text-indigo-400' : ''
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-slate-200/70 dark:border-slate-800/70">
            <Link
              href="/"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>Ke Halaman Website</span>
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate text-slate-800 dark:text-slate-100">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors shrink-0"
              aria-label="Ubah tema"
              title={settings.theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-68 max-w-[82vw] h-full bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <SmartFinLogo size={32} />
                  <span className="font-bold text-slate-900 dark:text-white">Smart Vin AI</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4 px-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate text-slate-800 dark:text-slate-100">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400"
                >
                  <Globe className="w-4 h-4" />
                  <span>Ke Halaman Website</span>
                </Link>
              </nav>
            </div>

            <div className="space-y-2">
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                {settings.theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
                <span>{settings.theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Akun</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top App Header */}
        <header className="no-print sticky top-0 z-20 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {currentNav?.label ?? 'Smart Vin AI'}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
                Aplikasi Pencatatan Keuangan Berbasis AI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              aria-label="Ubah tema"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => openQuickAdd('nl')}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-500/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Catat via AI</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg flex items-center justify-around h-16 px-1">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl text-[11px] font-medium ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>

      <QuickAddModal />
      <ToastContainer />
    </div>
  );
}
