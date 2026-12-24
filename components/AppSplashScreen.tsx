'use client';

import React, { useEffect, useState } from 'react';
import { SmartFinLogo } from './BrandLogo';

interface AppSplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

const PARTICLES = [
  { left: '18%', top: '62%', delay: '0.1s', size: 6, color: 'bg-cyan-300' },
  { left: '28%', top: '34%', delay: '0.6s', size: 4, color: 'bg-indigo-300' },
  { left: '74%', top: '28%', delay: '0.3s', size: 5, color: 'bg-amber-200' },
  { left: '82%', top: '64%', delay: '0.9s', size: 6, color: 'bg-violet-300' },
  { left: '42%', top: '76%', delay: '0.5s', size: 4, color: 'bg-cyan-200' },
  { left: '62%', top: '72%', delay: '1.1s', size: 5, color: 'bg-indigo-200' },
];

export function AppSplashScreen({
  onComplete,
  durationMs = 2900,
}: AppSplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setExiting(true);
    }, durationMs);

    const doneTimer = setTimeout(() => {
      onComplete();
    }, durationMs + 380);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  const handleSkip = () => {
    setExiting(true);
    setTimeout(onComplete, 220);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white transition-all duration-350 ${
        exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Drifting Aurora Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="sf-blob-drift absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full bg-indigo-600/25 blur-3xl" />
        <div className="sf-blob-drift-slow absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="sf-blob-drift absolute bottom-1/5 right-1/4 w-80 h-80 rounded-full bg-violet-600/25 blur-3xl" />

        {/* Rising Ambient Sparkle Particles */}
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
            className={`sf-particle-rise absolute rounded-full ${p.color} shadow-[0_0_12px_currentColor]`}
          />
        ))}
      </div>

      {/* Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-5 right-5 z-20 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-indigo-100 backdrop-blur-sm transition-colors"
      >
        Lewati
      </button>

      {/* Center Kinetic Logo Composition */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div className="relative flex items-center justify-center w-52 h-52">
          {/* Shockwave Ripple Rings */}
          <div className="sf-splash-ring absolute w-32 h-32 rounded-[36px] border-2 border-indigo-400/55" />
          <div className="sf-splash-ring-delay absolute w-32 h-32 rounded-[36px] border-2 border-cyan-400/45" />

          {/* Outer Counter-Rotating Orbital Ring with Glowing Satellites */}
          <div className="sf-orbit-cw absolute w-48 h-48 rounded-full border border-indigo-400/25">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_14px_#67e8f9]" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#fde68a]" />
          </div>

          {/* Inner Dashed Orbital Ring */}
          <div className="sf-orbit-ccw absolute w-38 h-38 rounded-full border border-dashed border-violet-300/35">
            <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-violet-300 shadow-[0_0_12px_#c4b5fd]" />
          </div>

          {/* Main 3D Kinetic Squircle Logo with Sweeping Glass Sheen */}
          <div className="sf-splash-logo-enter relative rounded-[28px] overflow-hidden shadow-[0_18px_55px_rgba(99,102,241,0.55)]">
            <SmartFinLogo size={112} animated />
            <div className="sf-splash-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
          </div>
        </div>

        {/* Kinetic Brand Wordmark */}
        <div className="sf-splash-text mt-4 flex items-center gap-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            Smart Vin
          </h1>
          <span className="px-2.5 py-0.5 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm sm:text-base font-extrabold shadow-lg shadow-cyan-500/30">
            AI
          </span>
        </div>

        <div className="sf-splash-subtext mt-2.5 space-y-5 flex flex-col items-center">
          <p className="text-xs sm:text-sm text-indigo-200/90 font-medium tracking-wide">
            Aplikasi Pencatatan Keuangan Cerdas
          </p>

          {/* Glowing Progress Bar */}
          <div className="w-48 h-1.5 rounded-full bg-white/10 overflow-hidden p-[1px]">
            <div className="sf-splash-progress h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-300 shadow-[0_0_12px_#67e8f9]" />
          </div>
          <span className="text-[11px] text-indigo-300/75">
            Menyiapkan ruang aplikasi Anda...
          </span>
        </div>
      </div>
    </div>
  );
}
