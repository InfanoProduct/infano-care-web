'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { BookSummary } from '@/features/awkward-age/types';

interface EbookProgressModuleProps {
  summary: BookSummary;
  isPrimaryHero?: boolean;
}

export function EbookProgressModule({ summary, isPrimaryHero = false }: EbookProgressModuleProps) {
  return (
    <section
      aria-labelledby="home-ebook-progress-heading"
      className={`rounded-[24px] border p-5 sm:p-6 flex flex-col gap-4 ${
        isPrimaryHero
          ? 'bg-[#F8F4FC] border-[#DFD2F2]'
          : 'bg-white border-[#EDE2E9]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white border border-[#E3D3EE] grid place-items-center shrink-0 text-[#674B9B]">
            <BookOpen size={20} />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#674B9B]">
              {isPrimaryHero ? 'YOUR INTERACTIVE EBOOK' : 'EBOOK PROGRESS SUMMARY'}
            </span>
            <h2
              id="home-ebook-progress-heading"
              className="text-xl sm:text-2xl font-extrabold text-[#3D2C4A] font-['Baloo_2',sans-serif] m-0 mt-0.5"
            >
              The Awkward Age
            </h2>
          </div>
        </div>

        <span className="text-xs sm:text-sm font-extrabold text-[#674B9B] bg-white border border-[#E3D3EE] rounded-full px-3.5 py-1">
          {summary.percent}% complete
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 w-full rounded-full bg-white border border-[#E6DCF5] overflow-hidden">
        <div
          className="h-full rounded-full bg-[#674B9B] transition-all duration-500"
          style={{ width: `${summary.percent}%` }}
        />
      </div>

      {/* Reading Stats */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 m-0">
        <div className="bg-white border border-[#EDE2E9] rounded-2xl p-3">
          <dt className="text-xs font-bold text-[#6E5B7A]">Pages read</dt>
          <dd className="m-0 text-lg font-extrabold text-[#3D2C4A]">
            {summary.pagesRead} / {summary.totalPages}
          </dd>
        </div>
        <div className="bg-white border border-[#EDE2E9] rounded-2xl p-3">
          <dt className="text-xs font-bold text-[#6E5B7A]">Chapters</dt>
          <dd className="m-0 text-lg font-extrabold text-[#3D2C4A]">
            {summary.chaptersFinished} / {summary.totalChapters}
          </dd>
        </div>
        <div className="bg-white border border-[#EDE2E9] rounded-2xl p-3">
          <dt className="text-xs font-bold text-[#6E5B7A]">Activities</dt>
          <dd className="m-0 text-lg font-extrabold text-[#3D2C4A]">
            {summary.activitiesDone} / {summary.totalActivities}
          </dd>
        </div>
        <div className="bg-white border border-[#EDE2E9] rounded-2xl p-3">
          <dt className="text-xs font-bold text-[#6E5B7A]">Book badges</dt>
          <dd className="m-0 text-lg font-extrabold text-[#3D2C4A]">
            {summary.badgesEarned} / {summary.totalBadges}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap gap-2">
          <Link
            href={summary.continueHref}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-full bg-[#674B9B] hover:bg-[#5A4089] text-white font-bold text-xs sm:text-sm transition-colors"
          >
            {summary.started ? 'Continue reading' : 'Start reading'}
            <ArrowRight size={15} />
          </Link>
          <Link
            href="/dashboard/reading-space/awkward-age/progress"
            className="inline-flex items-center min-h-[42px] px-4 rounded-full border border-[#DFD2F2] bg-white hover:bg-[#FAF6FD] text-[#4F3680] font-bold text-xs sm:text-sm transition-colors"
          >
            View full progress
          </Link>
        </div>
        <Link href="/dashboard/reading-space" className="text-xs font-bold text-[#674B9B] hover:underline">
          Open Reading Space →
        </Link>
      </div>
    </section>
  );
}
