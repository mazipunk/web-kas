'use client';

import React, { useEffect, useState } from 'react';
import { SmartFinLogo } from './BrandLogo';

interface AppSplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

const STAR_PARTICLES = [
  { left: '16%', top: '64%', delay: '0.1s', size: 5, color: 'bg-cyan-300' },
  { left: '26%', top: '32%', delay: '0.7s', size: 4, color: 'bg-amber-200' },
  { left: '72%', top: '26%', delay: '0.35s', size: 5, color: 'bg-violet-300' },
  { left: '84%', top: '60%', delay: '1.0s', size: 6, color: 'bg-cyan-200' },
  { left: '38%', top: '76%', delay: '0.55s', size: 4, color: 'bg-amber-300' },
  { left: '64%', top: '72%', delay: '1.25s', size: 5, color: 'bg-sky-300' },
  { left: '52%', top: '22%', delay: '0.85s', size: 3, color: 'bg-white' },
  { left: '20%', top: '46%', delay: '1.5s', size: 3, color: 'bg-purple-300' },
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
    }, durationMs + 420);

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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#13203d_0%,#091022_52%,#050914_100%)] text-white transition-all duration-400 ${
        exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient Cosmic Nebulae Matching Cyan / Violet / Gold Palette */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="sv-nebula-drift absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="sv-nebula-drift-slow absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="sv-nebula-drift absolute bottom-1/5 right-1/4 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl" />

        {/* Subtle Radial Dot Matrix Backdrop */}
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148, 163, 184, 0.45) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Floating Neural Stardust Particles */}
        {STAR_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
            className={`sv-star-float absolute rounded-full ${p.color} shadow-[0_0_12px_currentColor]`}
          />
        ))}
      </div>

      {/* Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-5 right-5 z-20 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-cyan-300/25 text-xs font-semibold text-cyan-100 backdrop-blur-md transition-colors"
      >
        Lewati
      </button>

      {/* Centerpiece Neural Ribbon Composition */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <div
          className="relative flex items-center justify-center w-64 h-64"
          style={{ perspective: '950px' }}
        >
          {/* Expanding Holographic Shockwaves */}
          <div className="sv-shockwave absolute w-36 h-36 rounded-full border border-cyan-400/45" />
          <div className="sv-shockwave-delay absolute w-36 h-36 rounded-full border border-amber-300/35" />

          {/* 3D Tilted Gyroscopic Orbital Ring A (Cyan) */}
          <div className="sv-gyro-a pointer-events-none absolute w-60 h-60 rounded-full border border-cyan-300/40 shadow-[0_0_24px_rgba(34,211,238,0.22)]">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-cyan-300 shadow-[0_0_18px_#22d3ee]" />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-sky-200 shadow-[0_0_12px_#7dd3fc]" />
          </div>

          {/* 3D Tilted Gyroscopic Orbital Ring B (Violet-Gold) */}
          <div className="sv-gyro-b pointer-events-none absolute w-56 h-56 rounded-full border border-dashed border-violet-300/40 shadow-[0_0_22px_rgba(168,85,247,0.2)]">
            <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_18px_#fcd34d]" />
            <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-purple-300 shadow-[0_0_12px_#c084fc]" />
          </div>

          {/* Main 3D Warp-In & Levitating Smart Vin AI Emblem */}
          <div className="sv-splash-logo-enter relative flex items-center justify-center">
            <SmartFinLogo size={164} variant="hero" animated />
          </div>
        </div>

        {/* Wide Geometric Metallic Shimmer Wordmark */}
        <h1
          className="sv-title-reveal mt-1 text-3xl sm:text-4xl font-black uppercase bg-gradient-to-r from-white via-cyan-200 via-50% to-amber-200 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(56,189,248,0.35)]"
        >
          SMART VIN AI
        </h1>

        <div className="sv-subtitle-reveal mt-2 flex flex-col items-center space-y-5">
          <p className="text-[11px] sm:text-xs font-semibold uppercase text-slate-300/90">
            SMART FINANCE AI
          </p>

          {/* Neon Plasma Progress Bar */}
          <div className="w-52 h-1.5 rounded-full bg-white/10 overflow-hidden p-[1px] border border-white/10">
            <div className="sv-progress-fill h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-300 shadow-[0_0_14px_#38bdf8]" />
          </div>

          <span className="text-[11px] tracking-normal text-cyan-200/70 font-medium">
            Menyiapkan ruang keuangan cerdas Anda...
          </span>
        </div>
      </div>
    </div>
  );
}
