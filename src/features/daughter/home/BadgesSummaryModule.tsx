'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Lock } from 'lucide-react';

export interface SummaryBadgeItem {
  label: string;
  earned: boolean;
  bg: string;
  ink: string;
}

interface BadgesSummaryModuleProps {
  badges: SummaryBadgeItem[];
  href?: string;
}

export function BadgesSummaryModule({ badges, href = '/dashboard/badges' }: BadgesSummaryModuleProps) {
  if (!badges.length) return null;

  return (
    <section
      id="badges-h"
      aria-labelledby="badges-heading"
      className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6"
    >
      <div className="flex justify-between items-baseline mb-3">
        <h2 id="badges-heading" className="text-xl sm:text-2xl font-extrabold text-[#3D2C4A] font-['Baloo_2',sans-serif] m-0">
          My badges
        </h2>
        <Link href={href} className="text-xs font-bold text-[#C2456A] hover:underline">
          View all badges →
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5">
        {badges.map((b, idx) => (
          <Link
            key={idx}
            href={href}
            style={{ backgroundColor: b.bg }}
            className="rounded-2xl p-3 text-center flex flex-col items-center gap-1.5 border border-[#EDE2E9]/70 transition-transform hover:scale-[1.02]"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center">
              {b.earned ? (
                <Award size={20} style={{ color: b.ink }} />
              ) : (
                <Lock size={17} className="text-[#8A7896]" />
              )}
            </div>
            <span className="text-[11px] font-extrabold text-[#3D2C4A] leading-tight">
              {b.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
