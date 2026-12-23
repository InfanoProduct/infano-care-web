'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Award, Flower2, Sparkles } from 'lucide-react';
import { useFamily } from '@/components/shell/family-context';
import { useLearnerCourseState } from '@/hooks/use-course';
import { BloomFlower, NextBloomSprout, SeedMound } from './BloomGardenArtwork';

const TOTAL_PLOTS = 15;
const MILESTONES = [5, 10, 15];
const FLOWER_NAMES = ['Sky Daisy', 'Rose Tulip', 'Marigold', 'Lavender'];

export function HerGardenAndCert() {
  const f = useFamily();
  const [activePlot, setActivePlot] = useState<number | null>(null);
  const { data: learnerState } = useLearnerCourseState(f.has('course') ? f.kid.id : undefined);
  const hasAnyOwned = Object.keys(f.owned).length > 0;
  const realCourseLessons = learnerState?.completedLessons?.length ?? 0;
  const flowers = Math.min(TOTAL_PLOTS, Math.max(0, f.flowers, realCourseLessons));
  const progressPct = Math.round((flowers / TOTAL_PLOTS) * 100);
  const nextMilestone = MILESTONES.find((m) => m > flowers) ?? TOTAL_PLOTS;
  const toNextMilestone = Math.max(0, nextMilestone - flowers);

  const sealsTotal = f.has('course') ? 4 : f.has('bubble') ? 6 : hasAnyOwned ? 9 : 3;
  const lessonsDone = Math.max(f.rewards.metrics['course.lessons_completed'] || 0, realCourseLessons);
  const ebookDone = f.rewards.metrics['ebook.chapters_completed'] || 0;
  const bubbleDone = f.rewards.metrics['bubble.stories_read'] || 0;
  const bookDone = f.rewards.metrics['book.chapters_ticked'] || 0;
  const starterDone = Math.min(
    3,
    (f.state.activeDates.length > 0 ? 1 : 0) +
      (Object.keys(f.rewards.earnedBadges).length > 0 ? 1 : 0) +
      (lessonsDone > 0 ? 1 : 0)
  );

  const courseCheckinsPassed = f.has('course')
    ? ['checkin-ch1', 'checkin-ch2', 'checkin-ch3', 'checkin-ch4'].filter((id) =>
        learnerState?.passedCheckins?.includes(id)
      ).length
    : 0;
  const certUnlocked = Boolean(f.has('course') && learnerState?.certificateUnlocked);

  const sealsDone = f.has('course')
    ? courseCheckinsPassed
    : f.has('bubble')
    ? Math.min(6, bubbleDone)
    : hasAnyOwned
    ? Math.min(9, ebookDone + bookDone)
    : starterDone;

  const certKicker = f.has('course')
    ? 'CERTIFICATE OF CONFIDENCE'
    : hasAnyOwned
    ? 'GLOW-UP CERTIFICATE'
    : 'STARTER CERTIFICATE';

  return (
    <div className="flex flex-wrap gap-5">
      {/* My Bloom Garden */}
      <section
        aria-label="My Bloom Garden"
        className="flex min-w-0 flex-[999_1_380px] flex-col gap-3.5 overflow-hidden rounded-[30px] border border-[#CBE8DA] bg-gradient-to-b from-[#EFFBF4] to-[#E1F5EB] p-4 sm:p-5 shadow-[0_6px_24px_rgba(36,83,63,0.06)]"
      >
        <style>{`
          @keyframes bloomSway {
            0%, 100% { transform: rotate(-2deg); }
            50% { transform: rotate(2deg); }
          }
          @keyframes bloomSparkle {
            0%, 100% { opacity: 0.45; transform: scale(0.85); }
            50% { opacity: 1; transform: scale(1.2); }
          }
          @keyframes bloomPulse {
            0%, 100% { opacity: 0.35; transform: scale(0.92); }
            50% { opacity: 0.7; transform: scale(1.1); }
          }
          @keyframes cloudDrift {
            0%, 100% { transform: translateX(0px); }
            50% { transform: translateX(10px); }
          }
          @media (prefers-reduced-motion: no-preference) {
            .bloom-sway {
              transform-origin: bottom center;
              animation: bloomSway 4.2s ease-in-out infinite;
            }
            .bloom-sparkle {
              animation: bloomSparkle 2.4s ease-in-out infinite;
            }
            .bloom-pulse {
              animation: bloomPulse 2.8s ease-in-out infinite;
            }
            .bloom-cloud {
              animation: cloudDrift 10s ease-in-out infinite;
            }
          }
        `}</style>

        {/* Header & Progress Bar */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-white/90 text-[#2E7A58] shadow-2xs ring-1 ring-[#CBE8DA]">
                <Flower2 size={19} />
              </span>
              <div>
                <h2 className="h-display text-xl sm:text-2xl leading-tight text-[#1E3B2E]">
                  My Bloom Garden
                </h2>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-[#24533F] ring-1 ring-[#C6E6D7] shadow-2xs">
              <Sparkles size={13} className="text-amber-500" />
              {flowers} / {TOTAL_PLOTS} flowers
            </span>
          </div>

          {/* Slim Milestone Progress Bar */}
          <div className="relative pt-1">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/75 ring-1 ring-[#C9E8D9]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#58B088] via-[#459D77] to-[#2E825E] transition-all duration-500"
                style={{ width: `${Math.max(flowers > 0 ? 6 : 0, progressPct)}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-bold text-[#4B7A64]">
              <span>Start</span>
              {MILESTONES.map((m) => (
                <span
                  key={m}
                  className={flowers >= m ? 'text-[#1F6B4B]' : 'opacity-70'}
                >
                  {flowers >= m ? `✓ ${m}` : m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Illustrated Layered Garden Scene */}
        <div
          className="relative overflow-hidden rounded-[22px] ring-1 ring-[#B7DEC9] shadow-inner"
          style={{
            background:
              'linear-gradient(180deg, #F6FBEF 0%, #E7F7EE 28%, #CDEBD8 52%, #B4E0C5 78%, #9DD2B4 100%)',
          }}
          onMouseLeave={() => setActivePlot(null)}
        >
          {/* Sunlit glow & drifting clouds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 right-8 h-24 w-24 rounded-full bg-[#FFF2BA]/70 blur-xl"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 600 90"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full opacity-75"
          >
            <g className="bloom-cloud">
              <ellipse cx="92" cy="24" rx="26" ry="9" fill="white" />
              <ellipse cx="110" cy="19" rx="18" ry="10" fill="white" />
              <ellipse cx="78" cy="22" rx="14" ry="7" fill="white" />
            </g>
            <g className="bloom-cloud" style={{ animationDelay: '-4s' }}>
              <ellipse cx="458" cy="30" rx="22" ry="8" fill="white" opacity="0.85" />
              <ellipse cx="474" cy="25" rx="15" ry="9" fill="white" opacity="0.85" />
            </g>
          </svg>

          {/* 3 Layered Meadow Hill Rows */}
          {[0, 1, 2].map((row) => {
            const rowBg =
              row === 0
                ? 'from-transparent via-[#BFE5CE]/55 to-[#ADD9BF]/70'
                : row === 1
                ? 'from-[#B3DFC5]/50 via-[#A3D5B7]/65 to-[#93CBA9]/75'
                : 'from-[#9FD2B4]/55 via-[#8CC6A3]/75 to-[#7CBA95]/85';

            return (
              <div
                key={row}
                className={`relative grid grid-cols-5 gap-x-1 px-2 sm:px-4 pt-3 pb-2.5 bg-gradient-to-b ${rowBg} ${
                  row === 0 ? 'mt-3' : 'border-t border-white/25'
                }`}
              >
                {Array.from({ length: 5 }, (_, col) => {
                  const k = row * 5 + col;
                  const isFlower = k < flowers;
                  const isLatest = k === flowers - 1;
                  const isNext = k === flowers && flowers < TOTAL_PLOTS;
                  const flowerName = FLOWER_NAMES[k % 4];
                  const tooltipText = isFlower
                    ? `${flowerName} · #${k + 1} bloomed!`
                    : isNext
                    ? 'Next bloom · Finish a lesson!'
                    : `Plot #${k + 1} · Grows as you learn`;
                  const showTooltip = activePlot === k;

                  return (
                    <button
                      key={k}
                      type="button"
                      onMouseEnter={() => setActivePlot(k)}
                      onFocus={() => setActivePlot(k)}
                      onBlur={() => setActivePlot(null)}
                      onClick={() => setActivePlot(showTooltip ? null : k)}
                      aria-label={tooltipText}
                      className="group relative flex h-[74px] sm:h-[80px] flex-col items-center justify-end focus:outline-none cursor-pointer"
                    >
                      {showTooltip && (
                        <span className="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1E3B2E] px-2.5 py-1 text-[10px] font-bold text-white shadow-md">
                          {tooltipText}
                        </span>
                      )}

                      <div
                        className={`transition-transform duration-200 group-hover:-translate-y-1 ${
                          isFlower ? 'bloom-sway' : ''
                        }`}
                        style={
                          isFlower
                            ? { animationDelay: `${(k % 5) * 0.55}s` }
                            : undefined
                        }
                      >
                        {isFlower ? (
                          <BloomFlower variant={k} isLatest={isLatest} />
                        ) : isNext ? (
                          <NextBloomSprout />
                        ) : (
                          <SeedMound seed={k} />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Encouraging Footer Cue */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-semibold text-[#2E5E48]">
          <span>
            {flowers >= TOTAL_PLOTS
              ? 'Your garden is in full bloom! Every flower represents your growth.'
              : flowers === 0
              ? 'Your first sprout is ready — complete a lesson to see your first flower bloom!'
              : `${toNextMilestone} more ${toNextMilestone === 1 ? 'flower' : 'flowers'} to reach your ${nextMilestone}-flower milestone.`}
          </span>
          <span className="text-[11px] font-bold text-[#4B7A64]">
            Tap any plot to inspect
          </span>
        </div>
      </section>

      {/* My Certificate */}
      <section
        aria-label="My certificate"
        className="flex min-w-0 flex-[1_1_240px] flex-col gap-3 rounded-[30px] border border-line bg-white p-5"
      >
        <h2 className="text-[17px] font-bold">{hasAnyOwned ? 'My certificate' : 'My first certificate'}</h2>
        <div className="rounded-[14px] border-[6px] border-double border-[#F4C3CC] p-3.5 text-center">
          <div className="text-[10px] font-bold tracking-[.14em] text-rose-deep">{certKicker}</div>
          <div className="font-display text-[28px] font-bold leading-tight">{f.kid.name}</div>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
            {Array.from({ length: sealsTotal }, (_, i) => {
              const filled = i < sealsDone;
              return (
                <span
                  key={i}
                  className={`grid h-[26px] w-[26px] place-items-center rounded-full text-xs font-bold ${
                    filled ? 'bg-mint-deep text-white' : 'bg-mist text-muted2'
                  }`}
                >
                  {filled ? '✓' : i + 1}
                </span>
              );
            })}
          </div>
        </div>
        <div className="text-[15px] font-semibold">
          {sealsDone} of {sealsTotal} {hasAnyOwned ? 'seals filled' : 'starter seals'}
        </div>
        <div className="text-[13px] text-muted-plum">
          {certUnlocked
            ? 'You passed The Bloom Challenge! Your PDF certificate is ready.'
            : hasAnyOwned
            ? 'Each chapter check-in you pass fills one seal.'
            : 'Mood check-in, diary and your first seed fill these.'}
        </div>
        {f.has('course') && (
          <Link
            href="/dashboard/courses/certificate"
            className={`mt-auto inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold transition-colors ${
              certUnlocked
                ? 'bg-[#C2456A] text-white hover:bg-[#A8365A]'
                : 'bg-[#FFF5F7] text-[#C2456A] border border-[#F1D5DC] hover:bg-[#FFEBEF]'
            }`}
          >
            <Award size={14} />
            <span>{certUnlocked ? 'View & Download Certificate' : 'View Certificate Progress'}</span>
          </Link>
        )}
      </section>
    </div>
  );
}
