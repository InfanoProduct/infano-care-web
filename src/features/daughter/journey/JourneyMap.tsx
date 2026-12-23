'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFamily } from '@/providers/family-context';
import type { CourseChapter, CourseLesson, LearnerCourseState } from '@/services/course.service';
import { resolveResumeStepPath } from '@/hooks/use-course';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import { Award, CheckCircle2, Compass } from 'lucide-react';
import { Flower, GigiFace, Icon, ICONS } from '@/components/ui/primitives';

const W = 390;
const BAND = 410;
const XS = [195, 300, 195, 90];

const WORLD_FALLBACKS = [
  { bg: '#F1ECFA', color: '#8E73C9', ink: '#5A4385', band: '#EDE6F8' },
  { bg: '#FFF1E6', color: '#E88A4B', ink: '#9A4A16', band: '#FFEBDD' },
  { bg: '#EAF7F1', color: '#5FA27F', ink: '#1F6B50', band: '#E3F4EC' },
  { bg: '#EAF4FB', color: '#5A9BD4', ink: '#1F4F7A', band: '#E3F0FA' },
];

interface FlatLesson {
  lesson: CourseLesson;
  chapter: CourseChapter;
  chapterIdx: number;
  globalIdx: number;
}

export function JourneyMap({
  chapters,
  learnerState,
}: {
  chapters: CourseChapter[];
  learnerState: LearnerCourseState;
}) {
  const f = useFamily();
  const [sel, setSel] = useState<number | null>(null);
  const [taps, setTaps] = useState(0);

  if (!f.has('course') && !learnerState.isEnrolled) {
    return (
      <>
        <ModuleHeader code="J1" title="My journey" />
        <Page>
          <section className="card">Your journey opens when the HerNext course is in your space.</section>
        </Page>
      </>
    );
  }

  const orderedChapters = [...chapters].sort((a, b) => a.sortOrder - b.sortOrder);
  const flat: FlatLesson[] = [];
  orderedChapters.forEach((chapter, chapterIdx) => {
    const sortedLessons = [...chapter.lessons].sort((a, b) => a.sortOrder - b.sortOrder);
    sortedLessons.forEach((lesson) => {
      flat.push({ lesson, chapter, chapterIdx, globalIdx: flat.length });
    });
  });

  const H = Math.max(BAND, orderedChapters.length * BAND);
  const completedSet = new Set(learnerState.completedLessons);
  const unlockedSet = new Set(learnerState.unlockedLessons);

  const isDone = (l: CourseLesson) => completedSet.has(l.id);
  const isUnlocked = (l: CourseLesson) => unlockedSet.has(l.id) || completedSet.has(l.id);

  // Current / next lesson index
  const nextIdx = Math.max(
    0,
    flat.findIndex((item) => item.lesson.id === learnerState.nextLessonId)
  );
  const fallbackCurIdx = flat.findIndex((item) => !isDone(item.lesson) && isUnlocked(item.lesson));
  const currentIdx =
    learnerState.nextLessonId && flat[nextIdx]
      ? nextIdx
      : fallbackCurIdx >= 0
      ? fallbackCurIdx
      : Math.max(0, flat.length - 1);

  // Compute coordinates on the vertical winding map (bottom = chapter 0, top = last chapter)
  const pts = flat.map((item) => {
    const chLessons = orderedChapters[item.chapterIdx].lessons;
    const idxInCh = chLessons.findIndex((l) => l.id === item.lesson.id);
    const n = Math.max(2, chLessons.length);
    return {
      x: XS[item.globalIdx % 4],
      y: Math.round(H - item.chapterIdx * BAND - 80 - idxInCh * (290 / (n - 1))),
    };
  });

  let pathD = pts.length ? `M ${pts[0].x} ${pts[0].y}` : '';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const my = Math.round((a.y + b.y) / 2);
    pathD += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }

  // Desktop horizontal landscape winding map coordinates (left = chapter 0, right = last chapter)
  const LW_BAND = 280;
  const LW = Math.max(LW_BAND, orderedChapters.length * LW_BAND);
  const LH = 250;
  const L_YS = [132, 76, 132, 186];

  const lpts = flat.map((item) => {
    const chLessons = orderedChapters[item.chapterIdx].lessons;
    const idxInCh = chLessons.findIndex((l) => l.id === item.lesson.id);
    const n = Math.max(2, chLessons.length);
    return {
      x: Math.round(item.chapterIdx * LW_BAND + 44 + idxInCh * ((LW_BAND - 88) / (n - 1))),
      y: L_YS[item.globalIdx % 4],
    };
  });

  let lPathD = lpts.length ? `M ${lpts[0].x} ${lpts[0].y}` : '';
  for (let i = 1; i < lpts.length; i++) {
    const a = lpts[i - 1];
    const b = lpts[i];
    const mx = Math.round((a.x + b.x) / 2);
    lPathD += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
  }
  const lcp = lpts[Math.min(currentIdx, Math.max(0, lpts.length - 1))] ?? { x: 44, y: 132 };

  const cp = pts[Math.min(currentIdx, Math.max(0, pts.length - 1))] ?? { x: 195, y: H - 100 };
  const upItem = flat[currentIdx] ?? flat[0];
  const upStyle = WORLD_FALLBACKS[upItem?.chapterIdx % WORLD_FALLBACKS.length] ?? WORLD_FALLBACKS[0];
  const upHref = upItem
    ? resolveResumeStepPath(upItem.lesson.id, learnerState.lessonProgress[upItem.lesson.id]).href
    : '/dashboard/courses';

  const selectedItem = sel !== null ? flat[sel] : null;
  const selectedDone = selectedItem ? isDone(selectedItem.lesson) : false;
  const selectedUnlocked = selectedItem ? isUnlocked(selectedItem.lesson) : false;
  const selectedHref = selectedItem
    ? resolveResumeStepPath(selectedItem.lesson.id, learnerState.lessonProgress[selectedItem.lesson.id]).href
    : '#';

  const openWorldsCount = orderedChapters.filter((ch) => ch.lessons.some((l) => isUnlocked(l))).length;
  const courseBadgesCount = Math.max(
    f.badges.filter((b) => b.earned && b.badge.offering === 'course').length,
    (learnerState as any).earnedBadges?.length ?? 0,
    learnerState.passedCheckins?.length ?? 0
  );
  const progressPct = flat.length > 0 ? Math.round((completedSet.size / flat.length) * 100) : 0;

  return (
    <>
      <ModuleHeader code="J1" title="My journey" />
      <Page className="max-w-7xl">
        <div className="flex flex-col gap-5">
          {/* Top Summary Row: Up next / Completed state + Stats */}
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)]">
            {(() => {
              const allLessonsDone = flat.length > 0 && completedSet.size >= flat.length;
              if (allLessonsDone && learnerState.certificateUnlocked) {
                return (
                  <section className="flex flex-wrap items-center gap-4 rounded-[24px] border border-[#CBE8DA] bg-[#EFFBF4] p-4">
                    <GigiFace size={64} className="animate-bob border-[3px] border-white" />
                    <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                      <span className="chip self-start bg-white text-[11px] text-[#1F6B4B]">
                        JOURNEY COMPLETE · CERTIFICATE READY
                      </span>
                      <strong className="font-display text-xl leading-tight text-[#1F4A39] sm:text-2xl">
                        You finished HerNext!
                      </strong>
                      <span className="text-xs text-[#3B735C] sm:text-sm">
                        All {flat.length} lessons completed. Download and share your Certificate of Confidence.
                      </span>
                      <Link
                        href="/dashboard/courses/certificate"
                        className="btn mt-1 min-h-[40px] self-start bg-[#1F6B4B] px-5 text-xs hover:bg-[#17553B]"
                      >
                        View my certificate
                      </Link>
                    </div>
                  </section>
                );
              }
              if (allLessonsDone && learnerState.bloomChallengeUnlocked) {
                return (
                  <section className="flex flex-wrap items-center gap-4 rounded-[24px] border border-[#F3E3A1] bg-[#FFF4C7] p-4">
                    <GigiFace size={64} className="animate-bob border-[3px] border-white" />
                    <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                      <span className="chip self-start bg-white text-[11px] text-[#7A5A0C]">
                        FINAL STEP · BLOOM CHALLENGE
                      </span>
                      <strong className="font-display text-xl leading-tight text-[#3D2C4A] sm:text-2xl">
                        One last challenge to go!
                      </strong>
                      <span className="text-xs text-[#5E4B6B] sm:text-sm">
                        All {flat.length} lessons are done. Pass the Bloom Challenge to unlock your certificate.
                      </span>
                      <Link
                        href="/dashboard/courses/checkin/bloom-challenge"
                        className="btn mt-1 min-h-[40px] self-start px-5 text-xs"
                      >
                        Start Bloom Challenge
                      </Link>
                    </div>
                  </section>
                );
              }
              if (allLessonsDone) {
                const pendingHref = learnerState.pendingCheckinId
                  ? `/dashboard/courses/checkin/${learnerState.pendingCheckinId}`
                  : '/dashboard/courses';
                return (
                  <section className="flex flex-wrap items-center gap-4 rounded-[24px] bg-[#F1ECFA] p-4">
                    <GigiFace size={64} className="animate-bob border-[3px] border-white" />
                    <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                      <span className="chip self-start bg-white text-[11px] text-[#5A4385]">
                        ALL LESSONS DONE
                      </span>
                      <strong className="font-display text-xl leading-tight text-[#3D2C4A] sm:text-2xl">
                        Finish your chapter check-ins
                      </strong>
                      <span className="text-xs text-[#5E4B6B] sm:text-sm">
                        You completed every lesson! Pass the remaining check-ins to unlock your certificate.
                      </span>
                      <Link href={pendingHref} className="btn mt-1 min-h-[40px] self-start px-5 text-xs">
                        {learnerState.pendingCheckinId ? 'Take check-in' : 'Go to courses'}
                      </Link>
                    </div>
                  </section>
                );
              }
              return upItem ? (
                <section
                  className="flex flex-wrap items-center gap-4 rounded-[24px] p-4"
                  style={{ background: upItem.chapter.colors?.soft || upStyle.bg }}
                >
                  <GigiFace size={64} className="animate-bob border-[3px]" />
                  <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                    <span className="chip self-start bg-white text-[11px] text-peach-ink">
                      UP NEXT · {upItem.chapter.worldName.toUpperCase()}
                    </span>
                    <strong className="font-display text-xl leading-tight sm:text-2xl">
                      {upItem.lesson.code} {upItem.lesson.title}
                    </strong>
                    <span className="text-xs text-muted sm:text-sm">
                      Watch{upItem.lesson.activity?.name ? `, then play ${upItem.lesson.activity.name}` : ''}. About{' '}
                      {Math.max(5, Math.round((upItem.lesson.video?.duration_seconds || 300) / 60) + (upItem.lesson.activity?.estMinutes || 5))}{' '}
                      min.
                    </span>
                    <Link href={upHref} className="btn mt-1 min-h-[40px] self-start px-5 text-xs">
                      Start lesson
                    </Link>
                  </div>
                </section>
              ) : null;
            })()}

            <section className="flex flex-col justify-between gap-3.5 rounded-[24px] border border-line bg-white p-4 shadow-[0_8px_24px_rgba(61,44,74,.05)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted2">
                    Your progress
                  </span>
                  <span className="rounded-full bg-[#EAF7F1] px-2.5 py-0.5 text-xs font-extrabold text-[#1F6B50]">
                    {progressPct}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3ECF0]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9A83CF] via-[#72B59A] to-[#C2456A] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#EEF8F3] px-2 py-2.5 text-center">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#1F6B50] shadow-2xs">
                    <CheckCircle2 size={15} />
                  </span>
                  <strong className="font-display text-xl leading-none text-[#1F4A39]">
                    {completedSet.size}/{flat.length}
                  </strong>
                  <span className="text-[10px] font-bold text-[#3B735C]">lessons</span>
                </div>

                <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#F2ECFC] px-2 py-2.5 text-center">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#5A4385] shadow-2xs">
                    <Compass size={15} />
                  </span>
                  <strong className="font-display text-xl leading-none text-[#3D2C5E]">
                    {openWorldsCount}/{orderedChapters.length}
                  </strong>
                  <span className="text-[10px] font-bold text-[#6E5699]">worlds</span>
                </div>

                <div className="flex flex-col items-center gap-1 rounded-2xl bg-[#FFF6DC] px-2 py-2.5 text-center">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#9A6E0A] shadow-2xs">
                    <Award size={15} />
                  </span>
                  <strong className="font-display text-xl leading-none text-[#6B4B05]">
                    {courseBadgesCount}
                  </strong>
                  <span className="text-[10px] font-bold text-[#8A6410]">badges</span>
                </div>
              </div>
            </section>
          </div>

          {/* Desktop: Storybook Horizontal Landscape Winding Path Map */}
          <div className="relative hidden overflow-hidden rounded-[30px] border-[5px] border-white bg-[#FBF8F6] shadow-[0_18px_42px_rgba(61,44,74,.11)] lg:block">
            <div className="relative w-full" style={{ aspectRatio: `${LW} / ${LH}` }}>
              <svg
                viewBox={`0 0 ${LW} ${LH}`}
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
                className="absolute inset-0 h-full w-full"
              >
                <defs>
                  {/* Continuous blended sky gradient across all 4 worlds (no harsh vertical stripes) */}
                  <linearGradient id="journey-sky" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ECE4FA" />
                    <stop offset="22%" stopColor="#F2E8F8" />
                    <stop offset="30%" stopColor="#FFF0E4" />
                    <stop offset="48%" stopColor="#FDECE1" />
                    <stop offset="56%" stopColor="#E4F5ED" />
                    <stop offset="72%" stopColor="#E2F2EC" />
                    <stop offset="80%" stopColor="#E2EEFA" />
                    <stop offset="100%" stopColor="#EAE4FB" />
                  </linearGradient>
                  <linearGradient id="journey-road-done" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9A83CF" />
                    <stop offset="35%" stopColor="#72B59A" />
                    <stop offset="68%" stopColor="#E8A16E" />
                    <stop offset="100%" stopColor="#9E82D6" />
                  </linearGradient>
                  <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF7CF" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#FFF7CF" stopOpacity="0" />
                  </radialGradient>
                  <filter id="road-shadow" x="-5%" y="-15%" width="110%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#6E5B7A" floodOpacity="0.12" />
                  </filter>
                </defs>

                {/* Sky backdrop */}
                <rect x="0" y="0" width={LW} height={LH} fill="url(#journey-sky)" />

                {/* Subtle soft vertical world dividers */}
                {orderedChapters.slice(1).map((ch, idx) => (
                  <line
                    key={`div-${ch.id}`}
                    x1={(idx + 1) * LW_BAND}
                    y1="14"
                    x2={(idx + 1) * LW_BAND}
                    y2={LH - 14}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeDasharray="4 6"
                    opacity="0.55"
                  />
                ))}

                {/* World 1 — Moon Meadow scenery */}
                <circle cx={LW_BAND * 0.78} cy="54" r="36" fill="url(#moon-glow)" />
                <path d={`M ${LW_BAND * 0.78} 38 a17 17 0 1 0 14 25 14 14 0 1 1-14-25z`} fill="#FFE88A" />
                <circle cx="48" cy="64" r="2.5" fill="#FFFFFF" opacity="0.9" />
                <circle cx="116" cy="48" r="2" fill="#FFF4C7" opacity="0.95" />
                <circle cx="192" cy="70" r="2.2" fill="#FFFFFF" opacity="0.85" />
                <path
                  d={`M0 218 C 70 192, 160 202, 240 214 S 310 228, ${LW_BAND} 214 V ${LH} H 0 z`}
                  fill="#DFD3F3"
                  opacity="0.65"
                />

                {/* World 2 — Care Cove soft clouds & waves */}
                <g opacity="0.72">
                  <ellipse cx={LW_BAND + 188} cy="48" rx="22" ry="9" fill="#FFFFFF" />
                  <ellipse cx={LW_BAND + 174} cy="44" rx="12" ry="9" fill="#FFFFFF" />
                  <ellipse cx={LW_BAND + 198} cy="45" rx="11" ry="8" fill="#FFFFFF" />
                </g>
                <path
                  d={`M ${LW_BAND - 20} 210 Q ${LW_BAND + 40} 194, ${LW_BAND + 100} 208 T ${LW_BAND + 220} 206 T ${LW_BAND * 2 + 20} 210 V ${LH} H ${LW_BAND - 20} z`}
                  fill="#CBE9DC"
                  opacity="0.65"
                />
                <path
                  d={`M ${LW_BAND + 14} 224 q24-7 48 0 t48 0 t48 0 t48 0 t48 0`}
                  stroke="#9FD2BC"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.8"
                />

                {/* World 3 — Comfort Hills layered rolling hills */}
                <path
                  d={`M ${LW_BAND * 2 - 20} 226 C ${LW_BAND * 2 + 55} 182, ${LW_BAND * 2 + 130} 198, ${LW_BAND * 2 + 210} 178 S ${LW_BAND * 3 - 20} 196, ${LW_BAND * 3 + 10} 208 V ${LH} H ${LW_BAND * 2 - 20} z`}
                  fill="#FAD9C0"
                  opacity="0.75"
                />
                <path
                  d={`M ${LW_BAND * 2} 234 C ${LW_BAND * 2 + 75} 206, ${LW_BAND * 2 + 165} 218, ${LW_BAND * 3} 206 V ${LH} H ${LW_BAND * 2} z`}
                  fill="#F6C8A5"
                  opacity="0.55"
                />
                {/* Little meadow blooms */}
                <circle cx={LW_BAND * 2 + 64} cy="212" r="3" fill="#FFF4C7" />
                <circle cx={LW_BAND * 2 + 142} cy="204" r="2.8" fill="#F9B8C6" />
                <circle cx={LW_BAND * 2 + 216} cy="200" r="3" fill="#FFFFFF" />

                {/* World 4 — Brave Heart Valley soft peaks & sparkle */}
                <path
                  d={`M ${LW_BAND * 3 - 10} 220 C ${LW_BAND * 3 + 50} 176, ${LW_BAND * 3 + 120} 200, ${LW_BAND * 3 + 185} 174 S ${LW - 30} 196, ${LW} 206 V ${LH} H ${LW_BAND * 3 - 10} z`}
                  fill="#D6DDF7"
                  opacity="0.7"
                />
                <g opacity="0.8">
                  <ellipse cx={LW - 88} cy="48" rx="20" ry="8" fill="#FFFFFF" />
                  <ellipse cx={LW - 74} cy="44" rx="11" ry="8" fill="#FFFFFF" />
                </g>
                {/* Tiny celebration sparkles */}
                <path d={`M ${LW - 42} 72 l2.5 5 5 2.5 -5 2.5 -2.5 5 -2.5 -5 -5 -2.5 5 -2.5 z`} fill="#FFD86B" />
                <path d={`M ${LW_BAND * 3 + 140} 58 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2 z`} fill="#FFFFFF" />

                {/* Soft glowing winding path */}
                {lPathD && (
                  <g filter="url(#road-shadow)">
                    <path d={lPathD} stroke="#FFFFFF" strokeWidth="22" fill="none" strokeLinecap="round" opacity="0.95" />
                    <path
                      d={lPathD}
                      stroke={completedSet.size > 0 ? "url(#journey-road-done)" : "#E2D4C3"}
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="3 10"
                      strokeLinecap="round"
                      opacity={completedSet.size > 0 ? 0.55 : 0.9}
                    />
                  </g>
                )}
              </svg>

              {/* World header chips with progress pill */}
              {orderedChapters.map((ch, i) => {
                const st = WORLD_FALLBACKS[i % WORLD_FALLBACKS.length];
                const chLessons = flat.filter((item) => item.chapterIdx === i);
                const chDone = chLessons.filter((item) => isDone(item.lesson)).length;
                const allDone = chLessons.length > 0 && chDone === chLessons.length;
                return (
                  <div
                    key={ch.id}
                    className="absolute top-3 flex items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-2.5 py-1 shadow-[0_4px_12px_rgba(61,44,74,.08)] backdrop-blur-[2px]"
                    style={{
                      left: `${((i * LW_BAND + 12) / LW) * 100}%`,
                      color: ch.colors?.ink || st.ink,
                    }}
                  >
                    <span className="font-display text-[13px] font-bold leading-none">
                      {ch.number} · {ch.worldName}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${
                        allDone ? 'bg-[#EAF7F1] text-[#1F6B50]' : 'bg-[#F6F1F4] text-[#6E5B7A]'
                      }`}
                    >
                      {allDone ? `${chDone}/${chLessons.length} ✓` : `${chDone}/${chLessons.length}`}
                    </span>
                  </div>
                );
              })}

              {/* Scaled-down interactive lesson nodes + mini code labels + hover tooltips */}
              {flat.map((item, i) => {
                const done = isDone(item.lesson);
                const isCur = i === currentIdx && !done;
                const unlocked = isUnlocked(item.lesson);
                const lk = !unlocked;
                const st = WORLD_FALLBACKS[item.chapterIdx % WORLD_FALLBACKS.length];
                const accent = item.chapter.colors?.accent || st.color;

                return (
                  <div
                    key={item.lesson.id}
                    className="group absolute -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${(lpts[i].x / LW) * 100}%`,
                      top: `${(lpts[i].y / LH) * 100}%`,
                    }}
                  >
                    {/* Hover tooltip */}
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-[#2E2240] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 shadow-lg transition-all duration-150 group-hover:-translate-y-0.5 group-hover:opacity-100">
                      {item.lesson.code} · {item.lesson.title}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSel(i)}
                      aria-label={`Lesson ${item.lesson.code}: ${item.lesson.title}${
                        done ? ', done' : isCur ? ', up next' : lk ? ', locked' : ''
                      }`}
                      className={`relative grid h-11 w-11 place-items-center rounded-full shadow-[0_6px_14px_rgba(61,44,74,.14)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-110 cursor-pointer ${
                        isCur ? 'ring-4 ring-[#F0AF7E]/45 animate-pulse' : ''
                      }`}
                      style={{
                        ...(done
                          ? { background: '#fff', border: `2.5px solid ${accent}` }
                          : isCur
                          ? { background: '#FFF4C7', border: '3px solid #F0AF7E' }
                          : lk
                          ? { background: '#F6F1F4', border: '2px dashed #C9B9C9' }
                          : { background: '#fff', border: `2.5px dashed ${accent}` }),
                      }}
                    >
                      {done ? (
                        <Flower size={24} colors={[accent]} />
                      ) : lk ? (
                        <Icon d={ICONS.lock} size={14} stroke="#8A7896" />
                      ) : (
                        <span className="font-display text-xs font-bold">{item.lesson.code}</span>
                      )}
                    </button>

                    {/* Tiny lesson code caption under node */}
                    <span
                      className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 rounded-full bg-white/85 px-1.5 py-[1px] text-[9px] font-extrabold tracking-tight text-[#4A3A57] shadow-2xs"
                    >
                      {item.lesson.code}
                    </span>
                  </div>
                );
              })}

              {/* Gigi marker + playful tap speech bubble */}
              <div
                className="absolute z-10 -translate-x-1/2"
                style={{
                  left: `${(Math.min(Math.max(lcp.x, 46), LW - 56) / LW) * 100}%`,
                  top: `${((lcp.y > 120 ? lcp.y - 72 : lcp.y + 34) / LH) * 100}%`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setTaps((t) => t + 1)}
                  aria-label="Gigi"
                  className="animate-bob cursor-pointer transition-transform hover:scale-105"
                >
                  <GigiFace size={44} className="border-[2.5px] border-white shadow-md" />
                </button>
                {taps > 0 && (
                  <span className="pointer-events-none absolute -top-6 right-0 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#3D2C4A] shadow-sm">
                    {["You're here!", 'Hee hee!', 'Keep going!', "Let's learn!"][taps % 4]}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Mobile: Vertical winding path map (unchanged) */}
          <div
            className="relative mx-auto overflow-hidden rounded-[32px] border-[6px] border-white shadow-[0_20px_44px_rgba(61,44,74,.14)] lg:hidden"
            style={{ width: W + 12, maxWidth: '100%' }}
          >
            <div className="relative" style={{ width: W, height: H }}>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0">
                {orderedChapters.map((ch, idx) => {
                  const band = WORLD_FALLBACKS[idx % WORLD_FALLBACKS.length].band;
                  const yTop = H - (idx + 1) * BAND;
                  return <rect key={ch.id} x="0" y={yTop} width={W} height={BAND} fill={band} />;
                })}
                <path
                  d={`M0 ${H - 880} C 80 ${H - 940}, 160 ${H - 900}, 220 ${H - 920} S 340 ${H - 950}, 390 ${H - 920} V${H - 820} H0z`}
                  fill="#FFDCC4"
                />
                <path
                  d={`M0 ${H - 560} q30-14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0`}
                  stroke="#B9E1CF"
                  strokeWidth="5"
                  fill="none"
                />
                <path d={`M330 ${H - 350}a30 30 0 1 0 24 44 24 24 0 1 1-24-44z`} fill="#FFF4C7" />
                {pathD && (
                  <>
                    <path d={pathD} stroke="#FFFFFF" strokeWidth="22" fill="none" strokeLinecap="round" opacity=".9" />
                    <path
                      d={pathD}
                      stroke="#E9DCC9"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="2 12"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </svg>

              {orderedChapters.map((ch, i) => {
                const st = WORLD_FALLBACKS[i % WORLD_FALLBACKS.length];
                return (
                  <span
                    key={ch.id}
                    className="absolute left-3.5 rounded-full bg-white/75 px-3 py-0.5 font-display text-xl font-bold"
                    style={{ top: H - i * BAND - 60, color: ch.colors?.ink || st.ink }}
                  >
                    {ch.number} · {ch.worldName}
                  </span>
                );
              })}

              {flat.map((item, i) => {
                const done = isDone(item.lesson);
                const isCur = i === currentIdx && !done;
                const unlocked = isUnlocked(item.lesson);
                const lk = !unlocked;
                const st = WORLD_FALLBACKS[item.chapterIdx % WORLD_FALLBACKS.length];
                const accent = item.chapter.colors?.accent || st.color;

                return (
                  <button
                    key={item.lesson.id}
                    type="button"
                    onClick={() => setSel(i)}
                    aria-label={`Lesson ${item.lesson.code}: ${item.lesson.title}${
                      done ? ', done' : isCur ? ', up next' : lk ? ', locked' : ''
                    }`}
                    className={`absolute grid h-[58px] w-[58px] place-items-center rounded-full ${
                      isCur ? 'animate-pulse' : ''
                    }`}
                    style={{
                      left: pts[i].x - 29,
                      top: pts[i].y - 29,
                      ...(done
                        ? { background: '#fff', border: `3px solid ${accent}` }
                        : isCur
                        ? { background: '#FFF4C7', border: '4px solid #F0AF7E' }
                        : lk
                        ? { background: '#F6F1F4', border: '2px dashed #C9B9C9' }
                        : { background: '#fff', border: `3px dashed ${accent}` }),
                    }}
                  >
                    {done ? (
                      <Flower size={34} colors={[accent]} />
                    ) : lk ? (
                      <Icon d={ICONS.lock} size={18} stroke="#8A7896" />
                    ) : (
                      <span className="font-display text-[17px] font-bold">{item.lesson.code}</span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setTaps((t) => t + 1)}
                aria-label="Gigi"
                className="absolute animate-bob"
                style={{ left: Math.min(cp.x + 34, W - 70), top: cp.y - 58 }}
              >
                <GigiFace size={58} className="border-[3px]" />
              </button>
              <span
                className="absolute rounded-[14px] bg-white px-2.5 py-1.5 text-[13px] font-bold shadow-card"
                style={{ left: Math.min(cp.x + 90, 275), top: cp.y - 74 }}
              >
                {["You're here!", 'Hee hee!', 'That tickles!', 'Keep going!', "Let's learn!"][taps % 5]}
              </span>
            </div>
          </div>

          {/* Overview: 4 Worlds side-by-side */}
          <aside className="flex flex-col gap-4" aria-label="Journey overview">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {orderedChapters.map((ch, cIdx) => {
                const st = WORLD_FALLBACKS[cIdx % WORLD_FALLBACKS.length];
                const bg = ch.colors?.soft || st.bg;
                const ink = ch.colors?.ink || st.ink;
                const accent = ch.colors?.accent || st.color;
                const chLessons = flat.filter((item) => item.chapterIdx === cIdx);
                const doneCount = chLessons.filter((item) => isDone(item.lesson)).length;
                const worldOpen = chLessons.some((item) => isUnlocked(item.lesson));

                return (
                  <section key={ch.id} className="overflow-hidden rounded-[24px] border border-line bg-white">
                    <div className="flex items-center justify-between px-4 py-3" style={{ background: bg }}>
                      <strong className="font-display text-[19px]">
                        {ch.number} · {ch.worldName}
                      </strong>
                      <span className="text-xs font-extrabold" style={{ color: ink }}>
                        {!worldOpen ? 'Locked for now' : `${doneCount} of ${chLessons.length} done`}
                      </span>
                    </div>
                    <ul className="flex flex-col px-2.5 pb-2.5 pt-1.5">
                      {chLessons.map((item) => {
                        const l = item.lesson;
                        const done = isDone(l);
                        const isCur = item.globalIdx === currentIdx && !done;
                        const unlocked = isUnlocked(l);
                        return (
                          <li key={l.id}>
                            <button
                              type="button"
                              onClick={() => setSel(item.globalIdx)}
                              className="flex min-h-[48px] w-full items-center gap-2.5 rounded-[14px] p-1.5 text-left hover:bg-paper"
                            >
                              <span
                                className="grid h-9 w-9 flex-none place-items-center rounded-full font-display text-[13px] font-extrabold"
                                style={
                                  done
                                    ? { background: accent, color: '#fff' }
                                    : isCur
                                    ? { background: '#FFF4C7', border: '3px solid #F0AF7E' }
                                    : { background: '#F6F1F4', color: '#8A7896' }
                                }
                              >
                                {l.code}
                              </span>
                              <span className="min-w-0 flex-1">
                                <strong className="block text-sm leading-tight">{l.title}</strong>
                                <span className="text-xs text-muted2">{l.activity?.name || l.tagline}</span>
                              </span>
                              <span
                                className={`chip ${
                                  done
                                    ? 'bg-mint text-mint-ink'
                                    : isCur
                                    ? 'bg-rose-blush text-rose-deep'
                                    : 'bg-mist text-muted2'
                                }`}
                              >
                                {done ? 'Done' : isCur ? 'Up next' : unlocked ? 'Open' : 'Locked'}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          </aside>

          {/* Lesson quick-view drawer */}
          {selectedItem && (
            <div
              className="fixed inset-0 z-40 flex items-end justify-center bg-ink/30 lg:items-start lg:justify-end lg:bg-transparent lg:p-8"
              role="dialog"
              aria-label={selectedItem.lesson.title}
            >
              <div className="flex w-full max-w-[420px] animate-up flex-col gap-3 rounded-t-[28px] bg-white p-5 shadow-deep lg:mt-24 lg:rounded-[28px]">
                <div className="flex items-center justify-between">
                  <span
                    className="chip"
                    style={{
                      background:
                        selectedItem.chapter.colors?.soft ||
                        WORLD_FALLBACKS[selectedItem.chapterIdx % WORLD_FALLBACKS.length].bg,
                    }}
                  >
                    {selectedItem.chapter.worldName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSel(null)}
                    aria-label="Close"
                    className="grid h-11 w-11 place-items-center rounded-full bg-mist font-black"
                  >
                    ×
                  </button>
                </div>
                <strong className="font-display text-2xl">
                  {selectedItem.lesson.code} {selectedItem.lesson.title}
                </strong>
                <span className="text-muted">
                  Watch → Play{selectedItem.lesson.activity?.name ? ` “${selectedItem.lesson.activity.name}”` : ''} → Discover → Reflect
                </span>
                {selectedUnlocked ? (
                  <Link href={selectedHref} className="btn" onClick={() => setSel(null)}>
                    {selectedDone ? 'Watch again' : 'Start lesson'}
                  </Link>
                ) : (
                  <span className="rounded-2xl bg-mist p-3 text-sm font-bold text-muted">
                    Finish the lessons before this one to open it.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </Page>
    </>
  );
}
