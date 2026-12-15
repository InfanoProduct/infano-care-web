'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, Check, Heart, Lock } from 'lucide-react';

interface ChapterSummary {
  id: string;
  n: number;
  title: string;
  bg: string;
  ink: string;
  status: string;
  meta: string;
  isDone: boolean;
  isCurrent: boolean;
  isOpen: boolean;
}

interface PlotItem {
  flower: boolean;
  sprout: boolean;
  empty: boolean;
  color: string;
  title: string;
}

interface BloomGardenModuleProps {
  doneCount: number;
  currentChapterNumber: number;
  plots: PlotItem[];
  passedCount: number;
  chapters: ChapterSummary[];
}

export function BloomGardenModule({
  doneCount,
  currentChapterNumber,
  plots,
  passedCount,
  chapters,
}: BloomGardenModuleProps) {
  const [hoveredPlot, setHoveredPlot] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-5">
      {/* Garden & Certificate Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive Garden Plots (8 cols) */}
        <section
          aria-labelledby="garden-h"
          className="lg:col-span-7 xl:col-span-8 bg-[#D4EFE4] border border-[#BFE4D3] rounded-[24px] p-5 pb-0 overflow-hidden flex flex-col"
        >
          <div className="flex justify-between items-baseline gap-2 flex-wrap">
            <h2 id="garden-h" className="font-bold text-xl sm:text-2xl text-[#3D2C4A] font-['Baloo_2',sans-serif] m-0">
              My Bloom Garden
            </h2>
            <span className="font-bold text-xs sm:text-sm text-[#24533F]">
              {hoveredPlot || `${doneCount} of 15 flowers · Chapter ${currentChapterNumber} is next`}
            </span>
          </div>

          <div className="mt-3 relative">
            <svg viewBox="0 0 600 185" className="w-full block" role="img" aria-label={`Garden with ${doneCount} flowers`}>
              <path d="M0 135 Q160 118 320 132 T600 128 L600 185 L0 185Z" fill="#B9E1CF" />
              <path d="M0 155 Q180 142 360 154 T600 148 L600 185 L0 185Z" fill="#9ED3BC" />

              {plots.map((p, k) => {
                const x = 30 + k * 38;
                const y = 148 + (k % 2) * 14;
                if (p.flower) {
                  return (
                    <g
                      key={k}
                      transform={`translate(${x} ${y})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPlot(p.title)}
                      onMouseLeave={() => setHoveredPlot(null)}
                      onClick={() => setHoveredPlot(p.title)}
                    >
                      <title>{p.title}</title>
                      <path d="M0 0 Q-3-18 0-34" stroke="#4D9E7B" strokeWidth="3" fill="none" />
                      <ellipse cx="-6" cy="-14" rx="6" ry="3" fill="#6BB895" transform="rotate(-25 -6 -14)" />
                      <g transform="translate(0 -38)" className="sway-flower">
                        <ellipse rx="5" ry="9" cy="-7" fill={p.color} />
                        <ellipse rx="5" ry="9" cy="-7" fill={p.color} transform="rotate(72)" />
                        <ellipse rx="5" ry="9" cy="-7" fill={p.color} transform="rotate(144)" />
                        <ellipse rx="5" ry="9" cy="-7" fill={p.color} transform="rotate(216)" />
                        <ellipse rx="5" ry="9" cy="-7" fill={p.color} transform="rotate(288)" />
                        <circle r="4" fill="#FFE08A" />
                      </g>
                    </g>
                  );
                }
                if (p.sprout) {
                  return (
                    <g
                      key={k}
                      transform={`translate(${x} ${y})`}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPlot(p.title)}
                      onMouseLeave={() => setHoveredPlot(null)}
                      onClick={() => setHoveredPlot(p.title)}
                    >
                      <title>{p.title}</title>
                      <path d="M0 0 V-16" stroke="#4D9E7B" strokeWidth="2.5" />
                      <ellipse cx="-6" cy="-16" rx="6" ry="3.5" fill="#7FC3A3" transform="rotate(-25 -6 -16)" />
                      <ellipse cx="6" cy="-14" rx="6" ry="3.5" fill="#7FC3A3" transform="rotate(25 6 -14)" />
                    </g>
                  );
                }
                return (
                  <ellipse
                    key={k}
                    cx={x}
                    cy={y + 2}
                    rx="7"
                    ry="3"
                    fill="#8AC4AC"
                    opacity=".6"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPlot(p.title)}
                    onMouseLeave={() => setHoveredPlot(null)}
                  >
                    <title>{p.title}</title>
                  </ellipse>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Certificate Seals (4 cols) */}
        <section
          aria-labelledby="cert-h"
          className="lg:col-span-5 xl:col-span-4 bg-white border border-[#EDE2E9] rounded-[24px] p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 id="cert-h" className="text-base font-bold text-[#3D2C4A] font-['Baloo_2',sans-serif] m-0">
              Certificate of Confidence
            </h2>
            <Award size={20} className="text-[#C2456A]" />
          </div>
          <div className="bg-[#FFFAF6] border border-dashed border-[#E9DDE6] rounded-2xl p-4 flex flex-col items-center gap-2.5 text-center my-1">
            <span className="text-[11px] font-bold tracking-wider text-[#6E5B7A] uppercase">
              EARN ALL 4 SEALS
            </span>
            <div className="flex gap-2.5 justify-center">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                    i < passedCount
                      ? 'bg-[#2F7F62] text-white'
                      : 'bg-white border-2 border-dashed border-[#D9C3CF] text-[#8A7896]'
                  }`}
                >
                  {i < passedCount ? '✓' : i + 1}
                </span>
              ))}
            </div>
          </div>
          <div className="text-xs font-bold text-[#3D2C4A]">{passedCount} of 4 check-ins done</div>
          <div className="text-xs text-[#5E4B6B]">Each chapter check-in fills one seal.</div>
        </section>
      </div>

      {/* Journey Worlds Summary */}
      <section aria-labelledby="journey-h" className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2 mb-3">
          <h2 id="journey-h" className="text-xl sm:text-2xl font-bold text-[#3D2C4A] font-['Baloo_2',sans-serif] m-0">
            My journey
          </h2>
          <Link href="/dashboard/journey" className="text-xs font-bold text-[#C2456A] hover:underline">
            Open full map →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {chapters.map((ch) => (
            <Link
              key={ch.n}
              href={ch.isOpen ? `/dashboard/courses/chapter/${ch.id}` : '#'}
              onClick={(e) => {
                if (!ch.isOpen) e.preventDefault();
              }}
              style={{ backgroundColor: ch.bg }}
              className={`rounded-2xl p-4 flex flex-col gap-2 transition-transform ${
                ch.isCurrent ? 'ring-2 ring-[#9A4A16]' : ''
              } ${ch.isOpen ? 'hover:scale-[1.01] cursor-pointer' : 'opacity-80 cursor-not-allowed'}`}
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-full bg-white border border-[#EDE2E9] flex items-center justify-center">
                  {ch.isDone ? (
                    <Check size={18} className="text-[#24735A]" />
                  ) : ch.isCurrent ? (
                    <Heart size={18} className="text-[#9A4A16]" />
                  ) : (
                    <Lock size={16} className="text-[#8A7896]" />
                  )}
                </span>
                <span className="text-[11px] font-extrabold text-[#4A3A57]">{ch.status}</span>
              </div>
              <div className="text-[10px] font-bold text-[#4A3A57] uppercase tracking-wider">
                CHAPTER {ch.n}
              </div>
              <div className="font-bold text-base font-['Baloo_2',sans-serif] text-[#3D2C4A] leading-tight">
                {ch.title}
              </div>
              <div className="text-xs font-semibold text-[#4A3A57] mt-auto pt-1">{ch.meta}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
