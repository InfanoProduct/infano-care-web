'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Check, Heart, Play } from 'lucide-react';

interface CourseContinueHeroProps {
  nextLesson: {
    id: string;
    code: string;
    title: string;
    chapterNumber: number;
    chapterColor: string;
    chapterInk: string;
    durationMins: number;
  };
  nextResume: {
    href: string;
    label: string;
    hasStarted: boolean;
  };
  pendingCheckin?: {
    id: string;
    chapterNumber: number;
    worldName: string;
  } | null;
}

const STEPS = ['Watch', 'Play', 'Discover', 'Reflect'];

function getActiveStepIndex(label: string, hasStarted: boolean): number {
  if (!hasStarted) return 0;
  const lower = label.toLowerCase();
  if (lower.includes('reflect') || lower.includes('journal')) return 3;
  if (lower.includes('discover') || lower.includes('fact')) return 2;
  if (lower.includes('play') || lower.includes('game') || lower.includes('activity')) return 1;
  return 0;
}

export function CourseContinueHero({
  nextLesson,
  nextResume,
  pendingCheckin,
}: CourseContinueHeroProps) {
  const activeStepIdx = getActiveStepIndex(nextResume.label, nextResume.hasStarted);

  return (
    <section
      aria-label="Continue learning"
      style={{ backgroundColor: nextLesson.chapterColor }}
      className="rounded-[24px] border border-[#EDE2E9] p-5 sm:p-6 flex flex-wrap gap-5 items-center relative overflow-hidden"
    >
      {/* Lesson Visual Tile */}
      <div className="w-full sm:w-[220px] aspect-16/10 rounded-2xl bg-white border border-[#EDE2E9] flex items-center justify-center relative shrink-0">
        <Heart size={58} style={{ color: nextLesson.chapterInk }} className="stroke-[1.5]" />
        <span className="absolute left-2.5 bottom-2.5 bg-[#3D2C4A] text-white rounded-full px-2.5 py-0.5 text-xs font-semibold">
          {nextLesson.durationMins} min video + 4 steps
        </span>
      </div>

      {/* Meta & Stepper */}
      <div className="flex-1 min-w-[240px] flex flex-col gap-2.5">
        <span style={{ color: nextLesson.chapterInk }} className="text-xs font-extrabold tracking-wider uppercase">
          {pendingCheckin
            ? `CHECK-IN READY · CHAPTER ${pendingCheckin.chapterNumber}`
            : `UP NEXT · CHAPTER ${nextLesson.chapterNumber} · LESSON ${nextLesson.code}`}
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#3D2C4A] font-['Baloo_2',sans-serif] leading-tight m-0">
          {pendingCheckin ? `${pendingCheckin.worldName} Check-in` : nextLesson.title}
        </h2>

        {/* Interactive 4-Step Progress Pills */}
        {!pendingCheckin && (
          <div className="flex flex-wrap gap-1.5 py-0.5">
            {STEPS.map((step, idx) => {
              const completed = nextResume.hasStarted && idx < activeStepIdx;
              const current = idx === activeStepIdx;
              return (
                <span
                  key={step}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                    completed
                      ? 'bg-[#EAF7F1] border-[#BFE4D3] text-[#24735A]'
                      : current
                      ? 'bg-white border-[#3D2C4A] text-[#3D2C4A]'
                      : 'bg-white/75 border-transparent text-[#6E5B7A]'
                  }`}
                >
                  {completed && <Check size={11} strokeWidth={3} />}
                  {step}
                </span>
              );
            })}
          </div>
        )}

        <div className="pt-1 flex flex-wrap gap-2.5">
          {pendingCheckin ? (
            <Link
              href={`/dashboard/courses/checkin/${pendingCheckin.id}`}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm transition-colors"
            >
              <Award size={16} />
              Take Chapter {pendingCheckin.chapterNumber} Check-in
            </Link>
          ) : (
            <Link
              href={nextResume.href}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm transition-colors"
            >
              <Play size={15} fill="currentColor" />
              {nextResume.hasStarted ? nextResume.label : 'Start lesson'}
            </Link>
          )}
          <Link
            href="/dashboard/courses"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-white border border-[#EDE2E9] hover:border-[#3D2C4A] text-[#3D2C4A] font-bold text-sm transition-colors"
          >
            All worlds
          </Link>
        </div>
      </div>
    </section>
  );
}
