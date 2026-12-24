'use client';

import React, { useId } from 'react';

interface SmartVinSplashEmblemProps {
  className?: string;
}

const NODES = [
  { cx: 61, cy: 168, r: 3.3, color: '#67E8F9', halo: '#22D3EE', delay: '2.10s' },
  { cx: 129, cy: 123, r: 3.0, color: '#FDE68A', halo: '#F59E0B', delay: '2.18s' },
  { cx: 132, cy: 175, r: 3.7, color: '#FEF08A', halo: '#FBBF24', delay: '2.26s' },
  { cx: 163, cy: 141, r: 4.5, color: '#A5F3FC', halo: '#38BDF8', delay: '2.34s' },
  { cx: 205, cy: 82, r: 3.9, color: '#FEF08A', halo: '#F59E0B', delay: '2.42s' },
  { cx: 229, cy: 148, r: 4.3, color: '#FEF08A', halo: '#FBBF24', delay: '2.50s' },
  { cx: 287, cy: 118, r: 3.8, color: '#67E8F9', halo: '#22D3EE', delay: '2.58s' },
];

const MICRO_SPECKS = [
  { cx: 34, cy: 160, r: 1.5, color: '#67E8F9', delay: '2.20s' },
  { cx: 48, cy: 128, r: 1.3, color: '#FDE68A', delay: '2.35s' },
  { cx: 103, cy: 218, r: 2.3, color: '#94A3B8', delay: '2.28s' },
  { cx: 196, cy: 152, r: 2.4, color: '#67E8F9', delay: '2.40s' },
  { cx: 198, cy: 186, r: 2.4, color: '#FDE68A', delay: '2.48s' },
  { cx: 227, cy: 22, r: 2.3, color: '#64748B', delay: '2.30s' },
  { cx: 286, cy: 86, r: 1.5, color: '#FDE68A', delay: '2.52s' },
  { cx: 263, cy: 188, r: 1.4, color: '#38BDF8', delay: '2.56s' },
];

export function SmartVinSplashEmblem({ className = '' }: SmartVinSplashEmblemProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `sv-${name}-${uid}`;

  return (
    <svg
      viewBox="0 0 320 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto overflow-visible select-none ${className}`}
      role="img"
      aria-label="Logo animasi Smart Vin AI"
    >
      <defs>
        {/* Stage 1: Left V Ribbon (Electric Cyan -> Royal Blue -> Sky Cyan) */}
        <linearGradient id={id('left-ribbon')} x1="48" y1="68" x2="156" y2="236" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67F5FF" />
          <stop offset="32%" stopColor="#38BDF8" />
          <stop offset="70%" stopColor="#5B6CF9" />
          <stop offset="100%" stopColor="#38D9FF" />
        </linearGradient>

        {/* Left inner beveled shadow fold */}
        <linearGradient id={id('left-fold')} x1="88" y1="74" x2="164" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#314E9A" />
          <stop offset="55%" stopColor="#5B44B8" />
          <stop offset="100%" stopColor="#3B3A8A" stopOpacity="0.65" />
        </linearGradient>

        {/* Stage 2a: Right Ascending Arm & Top Arch (Cyan -> Violet -> Warm Gold -> Sky Violet) */}
        <linearGradient id={id('right-arch')} x1="146" y1="238" x2="262" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38D9FF" />
          <stop offset="28%" stopColor="#7C3AED" />
          <stop offset="58%" stopColor="#F5B942" />
          <stop offset="82%" stopColor="#5EC4F7" />
          <stop offset="100%" stopColor="#B87BFF" />
        </linearGradient>

        {/* Stage 2b: Front Sweeping Infinity Loop (Violet -> Electric Cyan -> Violet -> Warm Gold) */}
        <linearGradient id={id('front-loop')} x1="242" y1="46" x2="46" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="26%" stopColor="#60A5FA" />
          <stop offset="48%" stopColor="#38E8FF" />
          <stop offset="76%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>

        {/* Back Return Curve of Lower Loop (Warm Gold -> Deep Cyan-Indigo) */}
        <linearGradient id={id('back-loop')} x1="48" y1="202" x2="132" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="38%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.72" />
        </linearGradient>

        {/* Glossy Highlight Vein Gradient */}
        <linearGradient id={id('ridge-glow')} x1="56" y1="74" x2="256" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F9FF" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#C4B5FD" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0.92" />
        </linearGradient>

        {/* Thin Curved Orbital Thread Gradient */}
        <linearGradient id={id('orbit-main')} x1="102" y1="128" x2="288" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.75" />
          <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#67F5FF" stopOpacity="0.95" />
        </linearGradient>

        {/* Energy Pulse Shimmer Gradient */}
        <linearGradient id={id('energy-beam')} x1="50" y1="70" x2="270" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#67F5FF" />
          <stop offset="100%" stopColor="#FEF08A" />
        </linearGradient>

        {/* Soft Neon Glow Filter */}
        <filter id={id('soft-glow')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Crisp Intense Node Glow */}
        <filter id={id('node-glow')} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle Ambient Glow Layers Behind Ribbon (No Box / No Circle Edge) */}
      <g className="sv-ambient-bloom" opacity="0.55" filter={`url(#${id('soft-glow')})`}>
        <ellipse cx="114" cy="144" rx="54" ry="52" fill="#22D3EE" fillOpacity="0.12" />
        <ellipse cx="212" cy="116" rx="58" ry="54" fill="#A855F7" fillOpacity="0.14" />
        <ellipse cx="188" cy="166" rx="46" ry="38" fill="#F59E0B" fillOpacity="0.10" />
      </g>

      {/* ================================================================
          STAGE 2b (Under-layer): Back return curve of infinity ribbon
         ================================================================ */}
      <path
        d="M 52 199 C 29 178, 44 134, 88 112 C 110 101, 134 106, 154 126"
        pathLength={100}
        stroke={`url(#${id('back-loop')})`}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="sv-path-back-loop"
      />

      {/* Inner beveled crease behind left V leg */}
      <path
        d="M 86 73 C 102 74, 128 102, 160 132"
        pathLength={100}
        stroke={`url(#${id('left-fold')})`}
        strokeWidth="15"
        strokeLinecap="round"
        className="sv-path-left-fold"
      />

      {/* ================================================================
          STAGE 1 (0% - 25%): Left Upper-to-Bottom V Ribbon Sweep
         ================================================================ */}
      {/* Base glow aura under left leg */}
      <path
        d="M 52 74 C 66 74, 78 76, 86 92 L 138 206 C 145 222, 152 232, 164 233"
        pathLength={100}
        stroke="#38BDF8"
        strokeOpacity="0.32"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${id('soft-glow')})`}
        className="sv-path-stage-1"
      />
      {/* Sculpted primary left leg */}
      <path
        d="M 52 74 C 66 74, 78 76, 86 92 L 138 206 C 145 222, 152 232, 164 233"
        pathLength={100}
        stroke={`url(#${id('left-ribbon')})`}
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="sv-path-stage-1"
      />
      {/* Crisp bevel edge on left leg */}
      <path
        d="M 54 74 C 67 75, 76 80, 84 96 L 135 207 C 142 222, 150 230, 162 232"
        pathLength={100}
        stroke="#B8F8FF"
        strokeOpacity="0.72"
        strokeWidth="3"
        strokeLinecap="round"
        className="sv-path-stage-1"
      />

      {/* ================================================================
          STAGE 2a (25% - 45%): Bottom Vertex -> Right Ascending Arm & Arch
         ================================================================ */}
      {/* Soft glow under right ascending arm */}
      <path
        d="M 164 233 C 178 234, 190 218, 204 192 L 254 98 C 266 74, 260 50, 240 48 C 224 46, 206 60, 190 84"
        pathLength={100}
        stroke="#C084FC"
        strokeOpacity="0.28"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${id('soft-glow')})`}
        className="sv-path-stage-2a"
      />
      {/* Primary right ascending ribbon + arch */}
      <path
        d="M 164 233 C 178 234, 190 218, 204 192 L 254 98 C 266 74, 260 50, 240 48 C 224 46, 206 60, 190 84"
        pathLength={100}
        stroke={`url(#${id('right-arch')})`}
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="sv-path-stage-2a"
      />
      {/* Warm golden inner rim on right ascending arm */}
      <path
        d="M 176 226 C 188 216, 198 200, 208 182 L 252 100 C 262 80, 260 58, 244 52"
        pathLength={100}
        stroke="#FEF08A"
        strokeOpacity="0.65"
        strokeWidth="2.6"
        strokeLinecap="round"
        className="sv-path-stage-2a"
      />

      {/* ================================================================
          STAGE 2b (40% - 58%): Intertwined Front Ribbon Sweep Completing Knot
         ================================================================ */}
      {/* Shadow separation stroke so front ribbon cleanly overlaps left V leg */}
      <path
        d="M 190 84 C 172 112, 152 150, 128 178 C 102 206, 68 214, 52 199"
        pathLength={100}
        stroke="#080F20"
        strokeOpacity="0.65"
        strokeWidth="28"
        strokeLinecap="round"
        className="sv-path-stage-2b"
      />
      {/* Primary front crossing ribbon */}
      <path
        d="M 190 84 C 172 112, 152 150, 128 178 C 102 206, 68 214, 52 199"
        pathLength={100}
        stroke={`url(#${id('front-loop')})`}
        strokeWidth="21"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="sv-path-stage-2b"
      />
      {/* Glossy neural filament vein along the front ribbon */}
      <path
        d="M 244 52 C 222 48, 206 64, 190 88 C 171 116, 152 151, 128 178 C 104 204, 70 212, 54 198"
        pathLength={100}
        stroke={`url(#${id('ridge-glow')})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        className="sv-path-ridge"
      />

      {/* ================================================================
          STAGE 3a (55% - 70%): Thin Curved Orbital Threads
         ================================================================ */}
      {/* Upper top-right orbital arc */}
      <path
        d="M 164 72 C 180 48, 202 32, 227 22"
        pathLength={100}
        stroke="#94A3B8"
        strokeOpacity="0.58"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="sv-path-orbit-1"
      />
      {/* Main sweeping neural orbit thread crossing the V to right tip */}
      <path
        d="M 102 127 C 138 112, 168 152, 220 152 C 254 152, 274 137, 287 118"
        pathLength={100}
        stroke={`url(#${id('orbit-main')})`}
        strokeWidth="2.1"
        strokeLinecap="round"
        filter={`url(#${id('node-glow')})`}
        className="sv-path-orbit-2"
      />
      {/* Secondary subtle inner orbit echo */}
      <path
        d="M 156 154 C 194 176, 240 166, 268 136"
        pathLength={100}
        stroke="#38BDF8"
        strokeOpacity="0.5"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="sv-path-orbit-3"
      />
      {/* Lower-left delicate orbital tail */}
      <path
        d="M 44 222 C 66 230, 86 227, 103 218"
        pathLength={100}
        stroke="#94A3B8"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="sv-path-orbit-3"
      />
      {/* Lower-right accent stroke */}
      <path
        d="M 218 220 L 240 176"
        pathLength={100}
        stroke="#94A3B8"
        strokeOpacity="0.45"
        strokeWidth="1.35"
        strokeLinecap="round"
        className="sv-path-orbit-3"
      />

      {/* ================================================================
          STAGE 3b (62% - 82%): Luminous Energy Shimmer Pulse Along Ribbon
         ================================================================ */}
      <path
        d="M 56 76 L 138 206 C 148 226, 174 236, 198 200 L 254 98 C 266 72, 256 46, 232 50 C 206 54, 172 132, 128 178 C 98 208, 66 212, 52 198"
        pathLength={100}
        stroke={`url(#${id('energy-beam')})`}
        strokeWidth="3.4"
        strokeLinecap="round"
        filter={`url(#${id('node-glow')})`}
        className="sv-energy-shimmer"
      />

      {/* ================================================================
          STAGE 3c (58% - 75%): Sequential Glowing Light Nodes
         ================================================================ */}
      {NODES.map((node, idx) => (
        <g
          key={idx}
          style={{
            animationDelay: node.delay,
            transformOrigin: `${node.cx}px ${node.cy}px`,
          }}
          className="sv-node-ignite"
        >
          <circle
            cx={node.cx}
            cy={node.cy}
            r={node.r * 2.5}
            fill={node.halo}
            fillOpacity="0.28"
            filter={`url(#${id('node-glow')})`}
          />
          <circle
            cx={node.cx}
            cy={node.cy}
            r={node.r}
            fill={node.color}
            filter={`url(#${id('node-glow')})`}
          />
          <circle cx={node.cx} cy={node.cy} r={node.r * 0.45} fill="#FFFFFF" />
        </g>
      ))}

      {/* Subtle Floating Micro Dust Specks */}
      {MICRO_SPECKS.map((speck, idx) => (
        <circle
          key={idx}
          cx={speck.cx}
          cy={speck.cy}
          r={speck.r}
          fill={speck.color}
          style={{
            animationDelay: speck.delay,
            transformOrigin: `${speck.cx}px ${speck.cy}px`,
          }}
          className="sv-speck-ignite"
        />
      ))}
    </svg>
  );
}
