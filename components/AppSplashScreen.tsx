'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SmartVinSplashEmblem } from './SmartVinSplashEmblem';

interface AppSplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export function AppSplashScreen({
  onComplete,
  durationMs = 3550,
}: AppSplashScreenProps) {
  const completedRef = useRef(false);
  const [exiting, setExiting] = useState(false);

  const finishSplash = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    setTimeout(() => {
      onComplete();
    }, 480);
  }, [onComplete]);

  useEffect(() => {
    const timer = setTimeout(() => {
      finishSplash();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, finishSplash]);

  return (
    <div
      className={`sv-video-bg fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden text-white transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Beat 1: Clean Radial Core Light Blooming Behind Monogram */}
      <div
        aria-hidden="true"
        className="sv-core-bloom pointer-events-none absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,540px)] h-[min(92vw,540px)] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(139, 92, 246, 0.09) 38%, rgba(8, 15, 31, 0) 72%)',
        }}
      />

      {/* Minimal Skip Button */}
      <button
        type="button"
        onClick={finishSplash}
        className="sv-skip-fade absolute top-5 right-5 z-20 px-3.5 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.16] text-[11px] font-medium tracking-wide text-slate-300 hover:text-white transition-colors"
      >
        Lewati
      </button>

      {/* Borderless Full-Bleed Redesigned Emblem + Luxury Fintech Typography */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 w-full max-w-sm">
        <div className="sv-rx-float w-[min(60vw,216px)] sm:w-[232px]">
          <SmartVinSplashEmblem />
        </div>

        {/* Beat 4 (2.15s - 3.55s): Crisp Wordmark + Expanding Hairline + Wide Subtitle */}
        <div className="mt-4 flex flex-col items-center text-center">
          <div className="sv-rx-wordmark flex items-center gap-2.5">
            <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[0.16em] text-white uppercase leading-none">
              SMART VIN
            </h1>
            <span className="text-[28px] sm:text-[34px] font-extrabold tracking-[0.14em] uppercase leading-none bg-gradient-to-r from-cyan-300 via-violet-300 to-amber-300 bg-clip-text text-transparent">
              AI
            </span>
          </div>

          <div
            aria-hidden="true"
            className="sv-rx-divider mt-3 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent"
          />

          <p className="sv-rx-tagline mt-2.5 text-[11px] sm:text-xs font-light tracking-[0.36em] text-slate-300/85 uppercase">
            SMART FINANCE AI
          </p>
        </div>
      </div>
    </div>
  );
}
