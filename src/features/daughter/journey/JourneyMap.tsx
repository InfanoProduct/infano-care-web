'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useFamily } from '@/providers/family-context';
import type { CourseChapter, CourseLesson, LearnerCourseState } from '@/services/course.service';
import { resolveResumeStepPath } from '@/hooks/use-course';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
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
  const courseBadgesCount = f.badges.filter((b) => b.earned && b.badge.offering === 'course').length;

  return (
    <>
      <ModuleHeader code="J1" title="My journey" />
      <Page>
        <div className="grid items-start gap-8 lg:grid-cols-[402px_minmax(0,1fr)]">
          {/* Vertical winding path map */}
          <div
            className="relative mx-auto overflow-hidden rounded-[32px] border-[6px] border-white shadow-[0_20px_44px_rgba(61,44,74,.14)]"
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

          {/* Right column: Up next + Stats + 4 Worlds */}
          <aside className="flex flex-col gap-4" aria-label="Journey overview">
            {upItem && (
              <section
                className="flex flex-wrap items-center gap-5 rounded-[28px] p-5"
                style={{ background: upItem.chapter.colors?.soft || upStyle.bg }}
              >
                <GigiFace size={84} className="animate-bob border-4" />
                <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
                  <span className="chip self-start bg-white text-peach-ink">
                    UP NEXT · {upItem.chapter.worldName.toUpperCase()}
                  </span>
                  <strong className="font-display text-[26px] leading-tight">
                    {upItem.lesson.code} {upItem.lesson.title}
                  </strong>
                  <span className="text-sm text-muted">
                    Watch{upItem.lesson.activity?.name ? `, then play ${upItem.lesson.activity.name}` : ''}. About{' '}
                    {Math.max(5, Math.round((upItem.lesson.video?.duration_seconds || 300) / 60) + (upItem.lesson.activity?.estMinutes || 5))}{' '}
                    minutes.
                  </span>
                  <Link href={upHref} className="btn mt-1 self-start">
                    Start lesson
                  </Link>
                </div>
              </section>
            )}

            <section className="grid grid-cols-3 gap-2.5 rounded-[24px] border border-line bg-white p-4 text-center">
              {[
                [`${completedSet.size} / ${flat.length}`, 'lessons done'],
                [`${openWorldsCount} of ${orderedChapters.length}`, 'worlds open'],
                [String(courseBadgesCount), 'badges here'],
              ].map(([v, k]) => (
                <div key={k}>
                  <strong className="block font-display text-[26px] leading-none">{v}</strong>
                  <span className="text-xs font-bold text-muted2">{k}</span>
                </div>
              ))}
            </section>

            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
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
