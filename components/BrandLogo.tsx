'use client';

import React from 'react';
import Image from 'next/image';

interface SmartFinLogoProps {
  size?: number;
  animated?: boolean;
  variant?: 'badge' | 'hero';
  className?: string;
}

export function SmartFinLogo({
  size = 44,
  animated = false,
  variant = 'badge',
  className = '',
}: SmartFinLogoProps) {
  if (variant === 'hero') {
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      >
        {/* Breathing Multi-Tone Neon Aura */}
        <div
          className={`pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-cyan-400/40 via-violet-500/35 to-amber-300/35 ${
            animated ? 'sv-aura-breathe' : 'blur-2xl opacity-60'
          }`}
        />

        {/* Seamless Radial-Feathered Smart Vin AI V-Ribbon Emblem */}
        <div className="relative w-full h-full rounded-full overflow-hidden sv-emblem-mask">
          <Image
            src="/logo-smartvin.png"
            alt="Logo Smart Vin AI"
            width={size}
            height={size}
            priority
            unoptimized
            draggable={false}
            className="w-full h-full object-cover scale-105 brightness-110 contrast-110"
          />
          {animated && (
            <div className="sv-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cyan-100/40 to-transparent" />
          )}
        </div>
      </div>
    );
  }

  const borderRadius = Math.max(8, Math.round(size * 0.24));
  const ringPadding = size >= 60 ? 2 : 1.5;

  return (
    <div
      style={{ width: size, height: size, borderRadius }}
      className={`group relative inline-flex items-center justify-center shrink-0 select-none overflow-hidden transition-transform duration-300 hover:scale-105 ${className}`}
    >
      {/* Animated Conic Neon Prism Border (Cyan -> Violet -> Amber-Gold) */}
      <div
        className={`pointer-events-none absolute -inset-[55%] ${
          animated
            ? 'sv-conic-spin opacity-95'
            : 'opacity-75 group-hover:opacity-100 sv-conic-spin-slow'
        }`}
        style={{
          background:
            'conic-gradient(from 0deg, #22d3ee, #6366f1, #a855f7, #fbbf24, #38bdf8, #22d3ee)',
        }}
      />

      {/* Inner Deep Navy Frame with Actual Smart Vin AI V-Ribbon Image */}
      <div
        style={{
          inset: ringPadding,
          borderRadius: Math.max(6, borderRadius - 1.5),
        }}
        className="absolute bg-[#0B1325] overflow-hidden flex items-center justify-center"
      >
        <Image
          src="/logo-smartvin.png"
          alt="Logo Smart Vin AI"
          width={size}
          height={size}
          priority
          unoptimized
          draggable={false}
          className="w-full h-full object-cover scale-[1.04] transition-transform duration-500 group-hover:scale-110"
        />

        {/* Diagonal Holographic Sheen */}
        {animated && (
          <div className="sv-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        )}
      </div>

      {/* Subtle Orbiting Spark Accent for Larger Animated Badges */}
      {animated && size >= 56 && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <ellipse
            cx="50"
            cy="50"
            rx="44"
            ry="20"
            transform="rotate(-24 50 50)"
            fill="none"
            stroke="url(#sv-mini-orbit)"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <defs>
            <linearGradient id="sv-mini-orbit" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38F9FF" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <circle r="2.6" fill="#67E8F9">
            <animateMotion
              dur="3.4s"
              repeatCount="indefinite"
              path="M 10 66 A 44 20 -24 1 1 90 34 A 44 20 -24 1 1 10 66"
            />
          </circle>
          <circle r="2.2" fill="#FDE68A">
            <animateMotion
              dur="3.4s"
              begin="1.7s"
              repeatCount="indefinite"
              path="M 10 66 A 44 20 -24 1 1 90 34 A 44 20 -24 1 1 10 66"
            />
          </circle>
        </svg>
      )}
    </div>
  );
}
