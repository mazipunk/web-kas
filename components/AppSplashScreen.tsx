'use client';

import React, { useEffect, useState } from 'react';
import { SmartVinSplashEmblem } from './SmartVinSplashEmblem';

interface AppSplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export function AppSplashScreen({
  onComplete,
  durationMs = 3650,
}: AppSplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setExiting(true);
    }, durationMs);

    const doneTimer = setTimeout(() => {
      onComplete();
    }, durationMs + 480);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(onComplete, 280);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#131F3D_0%,#0B1224_48%,#060A15_100%)] text-white transition-opacity duration-500 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Stage 1 (0% - 25%): Soft Central Radial Glow Blending Seamlessly Into Navy Canvas */}
      <div
        aria-hidden="true"
        className="sv-core-bloom pointer-events-none absolute top-[41%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,520px)] h-[min(92vw,520px)] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(139, 92, 246, 0.09) 38%, rgba(6, 10, 21, 0) 72%)',
        }}
      />

      {/* Minimal Unobtrusive Skip Button */}
      <button
        type="button"
        onClick={handleSkip}
        className="sv-skip-fade absolute top-5 right-5 z-20 px-3.5 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.15] text-[11px] font-medium tracking-wide text-slate-300 hover:text-white transition-colors"
      >
        Lewati
      </button>

      {/* Full-Bleed Borderless Centerpiece: Progressive SVG Emblem + Brand Wordmark */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 w-full max-w-sm">
        <div className="sv-emblem-settle w-[min(74vw,272px)] sm:w-[290px]">
          <SmartVinSplashEmblem />
        </div>

        {/* Stage 4 (75% - 100%): Crisp Modern Wordmark + Wide-Tracked Subtitle */}
        <div className="mt-3 flex flex-col items-center text-center">
          <h1 className="sv-wordmark-in text-[26px] sm:text-[32px] font-extrabold tracking-[0.14em] text-white uppercase leading-none">
            SMART VIN AI
          </h1>
          <p className="sv-tagline-in mt-2.5 text-[11px] sm:text-xs font-light tracking-[0.34em] text-slate-300/85 uppercase">
            SMART FINANCE AI
          </p>
        </div>
      </div>
    </div>
  );
}
