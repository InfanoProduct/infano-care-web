'use client';

import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';

export function BonusPreviewBanner() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[#B7D8EF] bg-[#EEF6FC] p-5">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#2F6494] m-0">
          Bonus free preview
        </p>
        <p className="mt-0.5 mb-0 font-bold text-[#3D2C4A]">
          Try Lesson 1.1 from the HerNext course
        </p>
      </div>
      <Link
        href="/dashboard/courses/lesson/l1-1"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#C2456A] hover:bg-[#A8365A] px-5 text-sm font-bold text-white transition-colors"
      >
        <Play size={15} fill="currentColor" />
        Start Lesson 1.1
      </Link>
    </div>
  );
}
