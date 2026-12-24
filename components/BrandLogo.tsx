'use client';

import React, { useId } from 'react';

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
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `sv-${name}-${uid}`;

  const isHero = variant === 'hero';
  const borderRadius = Math.max(9, Math.round(size * 0.24));

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: isHero ? undefined : borderRadius,
      }}
      className={`group relative inline-flex items-center justify-center shrink-0 select-none ${
        isHero
          ? ''
          : 'overflow-hidden transition-transform duration-300 hover:scale-105 shadow-lg shadow-cyan-950/40'
      } ${className}`}
    >
      {/* Animated Prism Rim Border for Badge Mode */}
      {!isHero && (
        <>
          <div
            className={`pointer-events-none absolute -inset-[55%] ${
              animated
                ? 'sv-conic-spin opacity-90'
                : 'opacity-65 group-hover:opacity-100 sv-conic-spin-slow'
            }`}
            style={{
              background:
                'conic-gradient(from 0deg, #38f9ff, #4f46e5, #a855f7, #fbbf24, #38bdf8, #38f9ff)',
            }}
          />
          <div
            style={{
              inset: size >= 60 ? 1.8 : 1.3,
              borderRadius: Math.max(7, borderRadius - 1.5),
            }}
            className="absolute bg-[radial-gradient(circle_at_50%_38%,#172a4a_0%,#0c1629_58%,#060c18_100%)]"
          />
        </>
      )}

      {/* Redesigned Master Vector Monogram — Sculpted 3D Ribbon V + Neural Orbit + AI Crown Spark */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 w-full h-full overflow-visible ${
          isHero ? '' : 'p-[4%]'
        }`}
        aria-label="Logo Smart Vin AI"
      >
        <defs>
          <linearGradient id={id('left-wing')} x1="26" y1="36" x2="86" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5CF6FF" />
            <stop offset="48%" stopColor="#25A8FF" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>

          <linearGradient id={id('left-edge')} x1="28" y1="36" x2="78" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6FDFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.12" />
          </linearGradient>

          <linearGradient id={id('right-wing')} x1="72" y1="132" x2="136" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="36%" stopColor="#9333EA" />
            <stop offset="72%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>

          <linearGradient id={id('right-edge')} x1="80" y1="124" x2="134" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.18" />
            <stop offset="65%" stopColor="#FDE68A" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id={id('orbit-arc')} x1="24" y1="100" x2="138" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38F9FF" stopOpacity="0.18" />
            <stop offset="34%" stopColor="#38F9FF" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#C084FC" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FDE047" stopOpacity="0.98" />
          </linearGradient>

          <linearGradient id={id('star-grad')} x1="80" y1="30" x2="80" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#38F9FF" />
          </linearGradient>

          <filter id={id('glow')} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle Back Orbit Echo */}
        <path
          d="M 32 78 C 52 58, 108 56, 132 76"
          stroke="#38BDF8"
          strokeOpacity="0.26"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Left Sculpted 3D Ribbon Wing */}
        <path
          d="M 28 38 C 36 36, 48 38, 54 48 L 86 112 C 89 118, 86 127, 79 130 C 72 133, 64 129, 60 122 L 26 52 C 23 45, 24 39, 28 38 Z"
          fill={`url(#${id('left-wing')})`}
        />
        <path
          d="M 30 41 L 64 114 C 67 121, 72 125, 77 126"
          stroke={`url(#${id('left-edge')})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* 3D Overlap Fold Shadow at Vertex */}
        <path
          d="M 70 116 L 86 96 L 94 114 L 78 131 Z"
          fill="#050A17"
          fillOpacity="0.54"
        />

        {/* Right Sculpted Ascending Growth Wing */}
        <path
          d="M 73 128 C 67 124, 66 116, 70 109 L 111 38 C 116 30, 127 28, 135 32 C 138 34, 138 39, 135 45 L 90 123 C 86 130, 78 132, 73 128 Z"
          fill={`url(#${id('right-wing')})`}
        />
        <path
          d="M 80 124 L 128 39 C 130 35, 132 33, 134 33"
          stroke={`url(#${id('right-edge')})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Sweeping Front Neural Orbit Swoosh */}
        <path
          id={id('orbit-path')}
          d="M 25 96 C 46 114, 102 108, 136 68"
          stroke={`url(#${id('orbit-arc')})`}
          strokeWidth="3.6"
          strokeLinecap="round"
          filter={animated ? `url(#${id('glow')})` : undefined}
        />

        {/* Live Comet Pulse Traveling Along Neural Orbit */}
        {animated && (
          <circle r="3.4" fill="#FFFFFF" filter={`url(#${id('glow')})`}>
            <animateMotion dur="2.6s" repeatCount="indefinite" rotate="auto">
              <mpath href={`#${id('orbit-path')}`} />
            </animateMotion>
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;0.14;0.84;1"
              dur="2.6s"
              repeatCount="indefinite"
            />
          </circle>
        )}

        {/* Orbit Satellite Nodes */}
        <circle cx="33" cy="101" r="3.2" fill="#5CF6FF" />
        <circle
          cx="136"
          cy="68"
          r="4.2"
          fill="#FEF08A"
          filter={animated ? `url(#${id('glow')})` : undefined}
        />
        <circle cx="136" cy="68" r="1.8" fill="#FFFFFF" />

        {/* AI 4-Point Crown Diamond Spark */}
        <g
          className={animated ? 'sv-crown-twinkle' : undefined}
          style={{ transformOrigin: '80px 46px' }}
        >
          <path
            d="M 80 31 L 83.8 42.2 L 95 46 L 83.8 49.8 L 80 61 L 76.2 49.8 L 65 46 L 76.2 42.2 Z"
            fill={`url(#${id('star-grad')})`}
            filter={animated ? `url(#${id('glow')})` : undefined}
          />
          <circle cx="80" cy="46" r="2.2" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Subtle Platinum Glass Sheen Sweep on Animated Badge */}
      {!isHero && animated && (
        <div className="sv-sheen pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      )}
    </div>
  );
}
