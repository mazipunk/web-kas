'use client';

import React, { useId } from 'react';

interface SmartVinSplashEmblemProps {
  className?: string;
}

const SPARKLE_DUST = [
  { cx: 18, cy: 62, r: 1.8, color: '#5CF6FF', delay: '1.85s' },
  { cx: 142, cy: 48, r: 2.0, color: '#FEF08A', delay: '1.95s' },
  { cx: 24, cy: 124, r: 1.5, color: '#C084FC', delay: '2.05s' },
  { cx: 132, cy: 118, r: 1.7, color: '#38BDF8', delay: '2.15s' },
  { cx: 64, cy: 26, r: 1.4, color: '#E0F9FF', delay: '2.00s' },
  { cx: 102, cy: 24, r: 1.5, color: '#FDE68A', delay: '2.10s' },
];

export function SmartVinSplashEmblem({ className = '' }: SmartVinSplashEmblemProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `sv-sp-${name}-${uid}`;

  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto overflow-visible select-none ${className}`}
      role="img"
      aria-label="Logo Animasi Smart Vin AI"
    >
      <defs>
        {/* Sculpted Left Wing: Electric Cyan -> Azure -> Indigo */}
        <linearGradient id={id('left-wing')} x1="26" y1="36" x2="86" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67F8FF" />
          <stop offset="46%" stopColor="#25A8FF" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>

        <linearGradient id={id('left-edge')} x1="28" y1="36" x2="78" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.14" />
        </linearGradient>

        {/* Sculpted Right Growth Wing: Indigo -> Violet -> Champagne Gold */}
        <linearGradient id={id('right-wing')} x1="72" y1="132" x2="136" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="35%" stopColor="#9333EA" />
          <stop offset="72%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>

        <linearGradient id={id('right-edge')} x1="80" y1="124" x2="134" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" stopOpacity="0.18" />
          <stop offset="65%" stopColor="#FDE68A" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.98" />
        </linearGradient>

        {/* Sweeping Neural Orbit Arc */}
        <linearGradient id={id('orbit-arc')} x1="24" y1="100" x2="138" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38F9FF" stopOpacity="0.18" />
          <stop offset="32%" stopColor="#38F9FF" stopOpacity="0.98" />
          <stop offset="68%" stopColor="#C084FC" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#FDE047" stopOpacity="1" />
        </linearGradient>

        {/* Crown AI Diamond Star */}
        <linearGradient id={id('star-grad')} x1="80" y1="28" x2="80" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#38F9FF" />
        </linearGradient>

        {/* Platinum Sheen Sweep Across Completed Emblem */}
        <linearGradient id={id('platinum-sheen')} x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Clip Paths for Progressive Architectural Wing Reveal */}
        <clipPath id={id('left-wing-shape')}>
          <path d="M 28 38 C 36 36, 48 38, 54 48 L 86 112 C 89 118, 86 127, 79 130 C 72 133, 64 129, 60 122 L 26 52 C 23 45, 24 39, 28 38 Z" />
        </clipPath>

        <clipPath id={id('right-wing-shape')}>
          <path d="M 73 128 C 67 124, 66 116, 70 109 L 111 38 C 116 30, 127 28, 135 32 C 138 34, 138 39, 135 45 L 90 123 C 86 130, 78 132, 73 128 Z" />
        </clipPath>

        <clipPath id={id('full-v-shape')}>
          <path d="M 28 38 C 36 36, 48 38, 54 48 L 86 112 C 89 118, 86 127, 79 130 C 72 133, 64 129, 60 122 L 26 52 C 23 45, 24 39, 28 38 Z M 73 128 C 67 124, 66 116, 70 109 L 111 38 C 116 30, 127 28, 135 32 C 138 34, 138 39, 135 45 L 90 123 C 86 130, 78 132, 73 128 Z" />
        </clipPath>

        {/* Soft Luminous Bloom Filters */}
        <filter id={id('aura-glow')} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id={id('crisp-glow')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ================================================================
          BEAT 1 (0.0s - 0.55s): Soft Multi-Tone Neon Ambient Glow
         ================================================================ */}
      <g className="sv-rx-aura" filter={`url(#${id('aura-glow')})`}>
        <ellipse cx="56" cy="84" rx="34" ry="38" fill="#22D3EE" fillOpacity="0.16" />
        <ellipse cx="106" cy="76" rx="36" ry="38" fill="#A855F7" fillOpacity="0.16" />
        <ellipse cx="116" cy="54" rx="26" ry="24" fill="#F59E0B" fillOpacity="0.14" />
      </g>

      {/* Subtle Back Orbit Arc Drawing Behind V */}
      <path
        d="M 30 78 C 52 56, 108 54, 134 76"
        pathLength={100}
        stroke="#38BDF8"
        strokeOpacity="0.28"
        strokeWidth="2.1"
        strokeLinecap="round"
        className="sv-rx-back-orbit"
      />

      {/* ================================================================
          BEAT 2a (0.32s - 0.98s): Left Sculpted Cyan Wing Progressive Draw
         ================================================================ */}
      <g clipPath={`url(#${id('left-wing-shape')})`}>
        <path
          d="M 36 34 L 78 134"
          pathLength={100}
          stroke={`url(#${id('left-wing')})`}
          strokeWidth="44"
          strokeLinecap="butt"
          className="sv-rx-left-wing"
        />
      </g>
      {/* Left Wing Specular Bevel Highlight */}
      <path
        d="M 30 41 L 64 114 C 67 121, 72 125, 77 126"
        pathLength={100}
        stroke={`url(#${id('left-edge')})`}
        strokeWidth="2.5"
        strokeLinecap="round"
        className="sv-rx-left-edge"
      />

      {/* ================================================================
          BEAT 2b (0.76s - 1.46s): 3D Fold + Right Violet-Gold Growth Wing
         ================================================================ */}
      <path
        d="M 70 116 L 86 96 L 94 114 L 78 131 Z"
        fill="#050A17"
        fillOpacity="0.56"
        className="sv-rx-fold-fade"
      />
      <g clipPath={`url(#${id('right-wing-shape')})`}>
        <path
          d="M 74 134 L 132 26"
          pathLength={100}
          stroke={`url(#${id('right-wing')})`}
          strokeWidth="46"
          strokeLinecap="butt"
          className="sv-rx-right-wing"
        />
      </g>
      {/* Right Wing Specular Golden Rim */}
      <path
        d="M 80 124 L 128 39 C 130 35, 132 33, 134 33"
        pathLength={100}
        stroke={`url(#${id('right-edge')})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        className="sv-rx-right-edge"
      />

      {/* Platinum Light Gleam Sweeping Diagonally Across Finished V */}
      <g clipPath={`url(#${id('full-v-shape')})`}>
        <rect
          x="-120"
          y="-40"
          width="180"
          height="240"
          fill={`url(#${id('platinum-sheen')})`}
          className="sv-rx-sheen-bar"
        />
      </g>

      {/* ================================================================
          BEAT 3 (1.36s - 2.25s): Sweeping Neural Orbit, Comet & Crown Spark
         ================================================================ */}
      {/* Sweeping Cyan-Violet-Gold Front Neural Orbit */}
      <path
        id={id('front-orbit')}
        d="M 24 96 C 46 115, 102 108, 136 68"
        pathLength={100}
        stroke={`url(#${id('orbit-arc')})`}
        strokeWidth="3.7"
        strokeLinecap="round"
        filter={`url(#${id('crisp-glow')})`}
        className="sv-rx-front-orbit"
      />

      {/* Luminous Energy Comet Racing Along the Orbit Path */}
      <circle r="4.2" fill="#FFFFFF" filter={`url(#${id('crisp-glow')})`} opacity="0">
        <animateMotion
          dur="0.72s"
          begin="1.38s"
          fill="freeze"
          calcMode="spline"
          keySplines="0.22 1 0.36 1"
          keyTimes="0;1"
        >
          <mpath href={`#${id('front-orbit')}`} />
        </animateMotion>
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.1;0.82;1"
          dur="0.78s"
          begin="1.38s"
          fill="freeze"
        />
      </circle>

      {/* Orbit Endpoint Nodes */}
      <g className="sv-rx-node" style={{ animationDelay: '1.62s', transformOrigin: '32px 101px' }}>
        <circle cx="32" cy="101" r="6" fill="#38F9FF" fillOpacity="0.26" filter={`url(#${id('crisp-glow')})`} />
        <circle cx="32" cy="101" r="3.2" fill="#5CF6FF" />
        <circle cx="32" cy="101" r="1.4" fill="#FFFFFF" />
      </g>

      <g className="sv-rx-node" style={{ animationDelay: '1.94s', transformOrigin: '136px 68px' }}>
        <circle cx="136" cy="68" r="8.5" fill="#FBBF24" fillOpacity="0.32" filter={`url(#${id('crisp-glow')})`} />
        <circle cx="136" cy="68" r="4.3" fill="#FEF08A" />
        <circle cx="136" cy="68" r="2.0" fill="#FFFFFF" />
      </g>

      {/* AI 4-Point Diamond Crown Spark Igniting Inside V Valley */}
      <g className="sv-rx-crown" style={{ transformOrigin: '80px 46px' }}>
        <circle cx="80" cy="46" r="14" fill="#FEF08A" fillOpacity="0.22" filter={`url(#${id('aura-glow')})`} />
        <path
          d="M 80 30 L 84.1 41.9 L 96 46 L 84.1 50.1 L 80 62 L 75.9 50.1 L 64 46 L 75.9 41.9 Z"
          fill={`url(#${id('star-grad')})`}
          filter={`url(#${id('crisp-glow')})`}
        />
        <circle cx="80" cy="46" r="2.6" fill="#FFFFFF" />
      </g>

      {/* Fine Ambient Micro Dust */}
      {SPARKLE_DUST.map((d, idx) => (
        <circle
          key={idx}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill={d.color}
          style={{
            animationDelay: d.delay,
            transformOrigin: `${d.cx}px ${d.cy}px`,
          }}
          className="sv-rx-dust"
        />
      ))}
    </svg>
  );
}
