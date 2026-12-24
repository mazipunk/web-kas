'use client';

import React, { useId } from 'react';

interface SmartFinLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export function SmartFinLogo({
  size = 44,
  animated = false,
  className = '',
}: SmartFinLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `sf-bg-${uid}`;
  const glossId = `sf-gloss-${uid}`;
  const accentId = `sf-accent-${uid}`;
  const glowId = `sf-glow-${uid}`;
  const trendPathId = `sf-trend-${uid}`;

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-md"
        aria-label="Logo Smart Vin AI"
      >
        <defs>
          <linearGradient id={bgId} x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5">
              {animated && (
                <animate
                  attributeName="stop-color"
                  values="#4F46E5;#6366F1;#7C3AED;#4F46E5"
                  dur="4s"
                  repeatCount="indefinite"
                />
              )}
            </stop>
            <stop offset="52%" stopColor="#7C3AED">
              {animated && (
                <animate
                  attributeName="stop-color"
                  values="#7C3AED;#2563EB;#0891B2;#7C3AED"
                  dur="4s"
                  repeatCount="indefinite"
                />
              )}
            </stop>
            <stop offset="100%" stopColor="#06B6D4">
              {animated && (
                <animate
                  attributeName="stop-color"
                  values="#06B6D4;#8B5CF6;#22D3EE;#06B6D4"
                  dur="4s"
                  repeatCount="indefinite"
                />
              )}
            </stop>
          </linearGradient>

          <linearGradient id={glossId} x1="20" y1="6" x2="88" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={accentId} x1="34" y1="82" x2="90" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>

          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Squircle Container */}
        <rect x="6" y="6" width="108" height="108" rx="28" fill={`url(#${bgId})`} />
        <rect
          x="6.75"
          y="6.75"
          width="106.5"
          height="106.5"
          rx="27.25"
          stroke="#FFFFFF"
          strokeOpacity="0.26"
          strokeWidth="1.5"
        />
        <path
          d="M34 8H86C100.359 8 112 19.6406 112 34V52C86 64 42 68 8 54V34C8 19.6406 19.6406 8 34 8Z"
          fill={`url(#${glossId})`}
        />

        {/* Stylized Wallet Body */}
        <rect
          x="26"
          y="39"
          width="64"
          height="48"
          rx="14"
          fill="#FFFFFF"
          fillOpacity="0.15"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          className={animated ? 'sf-wallet-pop' : undefined}
        />

        {/* Wallet Clasp */}
        <g className={animated ? 'sf-clasp-slide' : undefined}>
          <path
            d="M74 58H93C95.7614 58 98 60.2386 98 63V69C98 71.7614 95.7614 74 93 74H74C70.6863 74 68 71.3137 68 68V64C68 60.6863 70.6863 58 74 58Z"
            fill="#FFFFFF"
          />
          <circle cx="77" cy="66" r="3" fill="#4F46E5" />
        </g>

        {/* Ascending Growth Trend Line */}
        <path
          id={trendPathId}
          d="M35 73L47 61L56 67L72 49"
          stroke={`url(#${accentId})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={animated ? `url(#${glowId})` : undefined}
          className={animated ? 'sf-logo-draw' : undefined}
        />

        {/* Glowing Energy Orb Traveling Along the Finance Line */}
        {animated && (
          <circle r="3.6" fill="#FEF08A" filter={`url(#${glowId})`}>
            <animateMotion dur="1.7s" begin="0.5s" repeatCount="indefinite" rotate="auto">
              <mpath href={`#${trendPathId}`} />
            </animateMotion>
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;0.12;0.85;1"
              dur="1.7s"
              begin="0.5s"
              repeatCount="indefinite"
            />
          </circle>
        )}

        {/* AI 4-Point Sparkle Star (Spinning & Pulsing when animated) */}
        <path
          d="M88 22L91.1 30.9L100 34L91.1 37.1L88 46L84.9 37.1L76 34L84.9 30.9L88 22Z"
          fill="#FEF08A"
          filter={animated ? `url(#${glowId})` : undefined}
          className={animated ? 'sf-logo-sparkle' : undefined}
        />
        <circle
          cx="72"
          cy="27"
          r="2.6"
          fill="#A5F3FC"
          className={animated ? 'sf-logo-sparkle-delay' : undefined}
        />
      </svg>
    </div>
  );
}
