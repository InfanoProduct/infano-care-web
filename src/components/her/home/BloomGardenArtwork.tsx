'use client';

import React from 'react';

interface FlowerProps {
  variant: number;
  isLatest?: boolean;
}

/**
 * 4 distinct illustrated flower styles:
 * 0: Sky Daisy
 * 1: Rose Tulip
 * 2: Warm Marigold / Sunflower
 * 3: Soft Lavender / Lotus
 */
export function BloomFlower({ variant, isLatest }: FlowerProps) {
  const kind = variant % 4;

  return (
    <div className="relative flex flex-col items-center">
      {isLatest && (
        <span
          aria-hidden="true"
          className="bloom-sparkle pointer-events-none absolute -top-2 -right-1 text-[11px] text-amber-400 select-none"
        >
          ✦
        </span>
      )}
      {kind === 0 && (
        <svg
          width="48"
          height="68"
          viewBox="0 0 48 68"
          className="drop-shadow-[0_2px_3px_rgba(36,83,63,0.16)]"
          aria-hidden="true"
        >
          {/* Soft ground shadow */}
          <ellipse cx="24" cy="64" rx="14" ry="3.5" fill="rgba(53,104,77,0.22)" />
          {/* Soil base */}
          <ellipse cx="24" cy="63" rx="11" ry="2.8" fill="#8C6B53" />
          {/* Stem & leaves */}
          <path d="M24 62 Q22 46 24 27" stroke="#3F8562" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M23 49 C14 48, 10 41, 13 37 C19 39, 22 43, 23 49Z" fill="#64B08A" />
          <path d="M24 44 C32 42, 36 36, 33 32 C28 34, 25 38, 24 44Z" fill="#7AC29E" />
          {/* Daisy petals */}
          <g transform="translate(24 20)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                rx="5.2"
                ry="9.5"
                cy="-8"
                fill="#8EBFE0"
                stroke="#6BA4CC"
                strokeWidth="0.6"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r="5.5" fill="#FDE073" />
            <circle cx="-1.5" cy="-1.5" r="2" fill="#FFF3B8" opacity="0.85" />
          </g>
        </svg>
      )}

      {kind === 1 && (
        <svg
          width="48"
          height="68"
          viewBox="0 0 48 68"
          className="drop-shadow-[0_2px_3px_rgba(36,83,63,0.16)]"
          aria-hidden="true"
        >
          <ellipse cx="24" cy="64" rx="14" ry="3.5" fill="rgba(53,104,77,0.22)" />
          <ellipse cx="24" cy="63" rx="11" ry="2.8" fill="#8C6B53" />
          {/* Stem & broad tulip leaves */}
          <path d="M24 62 Q25 46 24 28" stroke="#3F8562" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M24 58 C12 52, 9 39, 13 33 C18 39, 21 48, 24 58Z" fill="#59A37E" />
          <path d="M24 56 C35 50, 38 38, 34 32 C29 38, 26 47, 24 56Z" fill="#78BE9B" />
          {/* Tulip cup */}
          <g transform="translate(24 20)">
            <path d="M-9 -6 C-12 6, -6 12, 0 12 C6 12, 12 6, 9 -6 C6 -1, 3 -9, 0 -11 C-3 -9, -6 -1, -9 -6Z" fill="#F29BB2" />
            <path d="M-9 -6 C-5 2, -2 10, 0 12 C-6 12, -12 6, -9 -6Z" fill="#E37D99" opacity="0.55" />
            <path d="M0 -11 C2 -6, 3 4, 0 12 C-3 4, -2 -6, 0 -11Z" fill="#F8B9CA" opacity="0.85" />
          </g>
        </svg>
      )}

      {kind === 2 && (
        <svg
          width="48"
          height="68"
          viewBox="0 0 48 68"
          className="drop-shadow-[0_2px_3px_rgba(36,83,63,0.16)]"
          aria-hidden="true"
        >
          <ellipse cx="24" cy="64" rx="14" ry="3.5" fill="rgba(53,104,77,0.22)" />
          <ellipse cx="24" cy="63" rx="11" ry="2.8" fill="#8C6B53" />
          {/* Stem & leaves */}
          <path d="M24 62 Q23 47 24 26" stroke="#3F8562" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M23 47 C13 45, 9 37, 13 33 C19 36, 22 41, 23 47Z" fill="#64B08A" />
          {/* Marigold / Sunflower petals */}
          <g transform="translate(24 20)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                rx="4.2"
                ry="10"
                cy="-7.5"
                fill={deg % 90 === 0 ? '#F4B860' : '#F8CF80'}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r="5.8" fill="#A06B46" />
            <circle cx="-1.5" cy="-1.5" r="2" fill="#C9926A" opacity="0.8" />
          </g>
        </svg>
      )}

      {kind === 3 && (
        <svg
          width="48"
          height="68"
          viewBox="0 0 48 68"
          className="drop-shadow-[0_2px_3px_rgba(36,83,63,0.16)]"
          aria-hidden="true"
        >
          <ellipse cx="24" cy="64" rx="14" ry="3.5" fill="rgba(53,104,77,0.22)" />
          <ellipse cx="24" cy="63" rx="11" ry="2.8" fill="#8C6B53" />
          {/* Stem & leaves */}
          <path d="M24 62 Q26 45 24 27" stroke="#3F8562" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M24 51 C15 48, 12 41, 15 37 C20 40, 23 45, 24 51Z" fill="#7AC29E" />
          <path d="M24 45 C32 42, 35 35, 32 31 C27 34, 25 39, 24 45Z" fill="#5CA883" />
          {/* Lotus / Lavender blossom */}
          <g transform="translate(24 21)">
            <ellipse rx="5.5" ry="9" cx="-7" cy="1" fill="#C5B3E6" transform="rotate(-32 -7 1)" />
            <ellipse rx="5.5" ry="9" cx="7" cy="1" fill="#C5B3E6" transform="rotate(32 7 1)" />
            <ellipse rx="5" ry="10.5" cy="-2" fill="#A992D6" />
            <ellipse rx="3.2" ry="7.5" cy="-1" fill="#DDD0F5" opacity="0.8" />
            <circle cx="0" cy="4" r="3" fill="#FFE08A" />
          </g>
        </svg>
      )}
    </div>
  );
}

export function NextBloomSprout() {
  return (
    <div className="relative flex flex-col items-center">
      <span
        aria-hidden="true"
        className="bloom-pulse pointer-events-none absolute -top-1 h-9 w-9 rounded-full bg-[#FFE9A6]/55 blur-[2px]"
      />
      <svg
        width="44"
        height="48"
        viewBox="0 0 44 48"
        className="relative drop-shadow-[0_1px_2px_rgba(36,83,63,0.14)]"
        aria-hidden="true"
      >
        <ellipse cx="22" cy="43" rx="15" ry="3.8" fill="rgba(53,104,77,0.18)" />
        <ellipse cx="22" cy="42" rx="12" ry="3.2" fill="#947158" />
        {/* Stem */}
        <path d="M22 41 Q21 30 22 20" stroke="#45916B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        {/* Two cheerful sprout leaves */}
        <path d="M22 30 C13 28, 8 20, 11 14 C18 17, 21 23, 22 30Z" fill="#6BB892" />
        <path d="M22 26 C31 24, 36 16, 33 10 C26 13, 23 19, 22 26Z" fill="#8CD0AC" />
        {/* Tiny closed bud */}
        <ellipse cx="22" cy="17" rx="3.8" ry="5" fill="#F9C6D2" />
        <path d="M22 12 C23 15, 23 18, 22 21" stroke="#E598AD" strokeWidth="0.9" fill="none" />
      </svg>
    </div>
  );
}

export function SeedMound({ seed }: { seed: number }) {
  const lean = seed % 2 === 0 ? -1 : 1;
  return (
    <svg width="42" height="22" viewBox="0 0 42 22" aria-hidden="true">
      {/* Soft shadow */}
      <ellipse cx="21" cy="17" rx="16" ry="4" fill="rgba(46,98,72,0.16)" />
      {/* Soil mound */}
      <ellipse cx="21" cy="15.5" rx="13.5" ry="4" fill="#9A7C64" opacity="0.72" />
      {/* Tiny highlight & seed dot */}
      <ellipse cx="18" cy="14" rx="5" ry="1.4" fill="#B6987F" opacity="0.55" />
      <circle cx="21" cy="13.5" r="1.4" fill="#6C523E" opacity="0.7" />
      {/* Subtle tiny grass blades */}
      <path
        d={`M${21 + lean * 11} 15 Q${21 + lean * 13} 9 ${21 + lean * 15} 7`}
        stroke="#57A07C"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.75"
      />
      <path
        d={`M${21 - lean * 10} 15 Q${21 - lean * 12} 10 ${21 - lean * 13} 8.5`}
        stroke="#6DB893"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.65"
      />
    </svg>
  );
}
