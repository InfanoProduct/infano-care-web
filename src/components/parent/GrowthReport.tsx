'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Bar, GigiFace, Medal, SectionTitle } from '@/components/ui/primitives';
import { useParentCourseProgress } from '@/hooks/use-course';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

const SKILLS: [string, Partial<Record<ProductKey, number>>, string][] = [
  ['Body & periods', { course: 45, ebook: 30, book: 25, wb: 10 }, '#E8738A'],
  ['Feelings & mind', { ebook: 60, course: 25, book: 30, wb: 15 }, '#8E73C9'],
  ['Friends & online life', { ebook: 35, book: 20, wb: 10 }, '#2F6494'],
  ['Safety & her voice', { course: 10, bubble: 55, ebook: 10 }, '#2F7F62'],
  ['Self-care & hygiene', { course: 55, ebook: 20, book: 10 }, '#E0A100'],
];

function computeStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  const cursor = new Date();
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    if (set.has(iso)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

/** Parent progress: rings, KPIs, weekly minutes, activity grid, skills, milestones, Gigi's note. Never shows private answers. */
export function GrowthReport({ ebookOnly = false }: { ebookOnly?: boolean }) {
  const f = useFamily();
  const [range, setRange] = useState<'week' | 'month' | 'all'>('week');
  const showCourse = !ebookOnly && f.has('course');
  const course = useParentCourseProgress(showCourse);
  const library = useEbookLibrary();
  const book = library.data?.ebooks.find((item) => item.bookSlug === 'awkward-age');
  const reading = book ? summarizeBook(book.state, f.kid.name) : null;
  const readingChapters = reading?.sections.filter((section) => section.kind === 'chapter') ?? [];
  const courseProgress = showCourse ? course.data?.metrics : undefined;

  const keys = (Object.keys(f.owned) as ProductKey[])
    .filter((k) => (!ebookOnly || k === 'ebook'))
    .slice(0, 4);

  const usable = (k: ProductKey) =>
    f.has(k) && !f.entitlements.some((e) => e.offering === k && e.status === 'awaiting_delivery');

  const pct = (k: ProductKey): number => {
    if (!usable(k)) return 0;
    if (k === 'course' && courseProgress?.totalLessons) {
      return Math.round((courseProgress.completedLessons / courseProgress.totalLessons) * 100);
    }
    if (k === 'ebook' && reading) {
      return reading.percent;
    }
    if (k === 'book') {
      return Math.min(100, Math.round(((f.rewards.metrics['book.chapters_ticked'] || 0) / 9) * 100));
    }
    if (k === 'wb') {
      return Math.min(100, Math.round(((f.rewards.metrics['wb.pages_stamped'] || 0) / 90) * 100));
    }
    if (k === 'bubble') {
      return Math.min(100, Math.round(((f.rewards.metrics['bubble.stories_read'] || 0) / 6) * 100));
    }
    return 0;
  };

  function retry() {
    if (f.error) void f.refresh();
    if (showCourse && course.isError) void course.refetch();
    if (library.isError) void library.refetch();
  }

  if (!f.kid.id) {
    return (
      <section className="card">
        <p>Choose a learner to see her progress.</p>
        <Link className="btn mt-3" href="/dashboard/picker">
          Choose a profile
        </Link>
      </section>
    );
  }

  if (f.loading || library.isPending || (showCourse && course.isPending)) {
    return <SectionSkeleton variant="cards" />;
  }

  const hasError = Boolean(f.error || library.isError || (showCourse && course.isError));
  const badges = f.badges
    .filter((badge) => badge.earned)
    .sort((a, b) => (b.earnedAt ?? '').localeCompare(a.earnedAt ?? ''));

  if (!hasError && !keys.length && !courseProgress && !reading && (ebookOnly || !badges.length)) {
    return (
      <section className="card text-center">
        <SectionTitle>Nothing to report yet</SectionTitle>
        <p className="mt-2 text-muted">
          Progress appears here as soon as {f.kid.name} starts her first book or lesson.
        </p>
      </section>
    );
  }

  if (ebookOnly && reading && book) {
    const chColors = [
      { bg: '#E3DAF5', ink: '#5A4385' },
      { bg: '#FDE2E8', ink: '#A8365A' },
      { bg: '#D8ECF8', ink: '#2F6494' },
      { bg: '#FFE3CC', ink: '#9A4A16' },
      { bg: '#FBD3DC', ink: '#A8365A' },
      { bg: '#FFE8EE', ink: '#C2456A' },
      { bg: '#FFF4C7', ink: '#8A6410' },
      { bg: '#D4EFE4', ink: '#24735A' },
      { bg: '#E7DDF7', ink: '#5A3E9B' },
    ];
    const ebookBadges = badges.filter((b) => b.badge.offering === 'ebook').length;
    const activitiesDone = f.rewards.metrics['ebook.activities_completed'] || 0;

    return (
      <div className="flex max-w-3xl flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="h-display text-2xl">{f.kid.name}’s library</h2>
          <Link href="/dashboard/parent/progress" className="btn-ghost text-sm">
            ← Full growth report
          </Link>
        </div>

        <section className="card flex items-center gap-4">
          <span className="h-[104px] w-[70px] flex-none overflow-hidden rounded-[3px_6px_6px_3px] shadow-soft">
            <img src={PRODUCTS.ebook.cover} alt={book.title} className="h-full w-full object-cover" />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-[17px]">{book.title}</strong>
            <span className="block text-[13px] text-muted2">Interactive eBook · {reading.percent}% read</span>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-2 flex-1 rounded-full bg-mist">
                <div className="h-full rounded-full bg-rose" style={{ width: `${reading.percent}%` }} />
              </div>
              <span className="text-xs font-extrabold">
                {reading.chaptersFinished} of {readingChapters.length}
              </span>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-3 gap-2 text-center">
          {[
            [`${reading.pagesRead}`, 'pages read'],
            [String(activitiesDone), 'activities done'],
            [String(ebookBadges), 'shared badges'],
          ].map(([v, k]) => (
            <div key={k} className="card p-3">
              <strong className="block text-xl">{v}</strong>
              <span className="text-[11px] font-semibold text-muted2">{k}</span>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-[17px] font-extrabold">Chapters</h3>
          <ol className="flex flex-col gap-2">
            {readingChapters.map((chapter, idx) => {
              const c = chColors[idx % chColors.length];
              const done = chapter.pages > 0 && chapter.pagesRead >= chapter.pages;
              const started = chapter.pagesRead > 0;
              return (
                <li
                  key={chapter.n}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2.5"
                >
                  <span
                    className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] font-black"
                    style={{ background: c.bg, color: c.ink }}
                  >
                    {chapter.n}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-bold">
                    {chapter.title}
                    <span className="block text-xs font-semibold text-muted2">
                      {done
                        ? `Read · ${chapter.pagesRead} of ${chapter.pages} pages`
                        : started
                        ? `Reading · ${chapter.pagesRead} of ${chapter.pages} pages`
                        : 'Not started'}
                    </span>
                  </span>
                  {done && <span className="text-xs font-extrabold text-mint-ink">✓</span>}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="rounded-[22px] bg-butter p-4">
          <span className="text-xs font-black uppercase tracking-[.08em] text-butter-gold">
            TALK TONIGHT
          </span>
          <strong className="mt-1 block">Ask about what she’s reading</strong>
          <p className="mt-1 text-sm">
            “What’s one thing in the book that surprised you, or made you think?” Listen more than you talk.
          </p>
        </section>

        <section className="flex items-start gap-2.5 rounded-[22px] bg-mint-light p-4 text-[13px]">
          <span className="font-bold text-mint-ink">🔒</span>
          <span>
            <strong>What stays private:</strong> her reflect notes, mood colours, Trusted Circle and answers. You see chapters, activities finished and shared badges only.
          </span>
        </section>
      </div>
    );
  }

  const overall = keys.length ? Math.round(keys.reduce((a, k) => a + pct(k), 0) / keys.length) : 0;
  const radii = [86, 70, 54, 38];
  const streak = computeStreak(f.state.activeDates);
  const activitiesCount =
    (f.rewards.metrics['ebook.activities_completed'] || 0) +
    (f.rewards.metrics['bubble.activities_completed'] || 0);
  const totalMinutes = courseProgress?.estimatedMinutesLearned ?? f.state.activeDates.length * 10;

  // Build 28-day activity heatmap & 7-day bar chart from real activeDates
  const activeSet = new Set(f.state.activeDates);
  const today = new Date();
  const last28: boolean[] = [];
  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    last28.push(activeSet.has(d.toISOString().slice(0, 10)));
  }

  const weekBars = last28.slice(-7).map((active, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    const dayLabel = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()];
    return { active, dayLabel };
  });

  const mult = range === 'week' ? 1 : range === 'month' ? 4 : 9;
  const displayMinutes = range === 'all' ? totalMinutes : Math.min(totalMinutes, f.state.activeDates.slice(-7 * mult).length * 12);

  return (
    <div className="flex flex-col gap-5">
      {hasError && (
        <div role="alert" className="card">
          Some progress could not load.{' '}
          <button type="button" className="btn-ghost" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      <div role="tablist" className="flex gap-1 self-start rounded-full bg-white p-1 shadow-card">
        {(['week', 'month', 'all'] as const).map((r) => (
          <button
            key={r}
            type="button"
            role="tab"
            aria-selected={r === range}
            onClick={() => setRange(r)}
            className={`min-h-[44px] rounded-full px-4 font-bold ${r === range ? 'bg-ink text-white' : ''}`}
          >
            {r === 'week' ? 'This week' : r === 'month' ? 'This month' : 'All time'}
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="card flex flex-wrap items-center gap-6">
          <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label={`${overall} percent overall`}>
            {(keys.length ? keys : (['course'] as ProductKey[])).map((k, i) => {
              const r = radii[i];
              const C = 2 * Math.PI * r;
              const pVal = keys.length ? pct(k) : 0;
              return (
                <g key={k}>
                  <circle cx="100" cy="100" r={r} fill="none" stroke="#F3E9EE" strokeWidth="12" />
                  <circle
                    cx="100"
                    cy="100"
                    r={r}
                    fill="none"
                    stroke={PRODUCTS[k].ink}
                    strokeWidth="12"
                    strokeLinecap="round"
                    transform="rotate(-90 100 100)"
                    strokeDasharray={`${(pVal / 100) * C} ${C}`}
                  />
                </g>
              );
            })}
            <text x="100" y="108" textAnchor="middle" className="fill-ink font-display text-[30px] font-bold">
              {overall}%
            </text>
          </svg>
          <div className="flex min-w-[200px] flex-1 flex-col gap-2">
            <h2 className="h-display text-2xl">
              {overall >= 50
                ? 'More than halfway, and blooming'
                : overall > 0
                ? 'Steady steps, every week'
                : 'Ready to begin'}
            </h2>
            {keys.map((k) => (
              <span key={k} className="flex items-center gap-2 text-sm">
                <span className="h-3 w-3 rounded" style={{ background: PRODUCTS[k].ink }} />
                {PRODUCTS[k].name}
                <strong className="ml-auto">{pct(k)}%</strong>
              </span>
            ))}
            {reading && (
              <Link href="/dashboard/parent/progress/ebook" className="mt-1 self-start text-xs font-extrabold text-rose-deep hover:underline">
                View chapter breakdown →
              </Link>
            )}
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            [displayMinutes, 'minutes'],
            [streak, 'day streak'],
            [activitiesCount, 'activities'],
            [courseProgress?.completedLessons ?? 0, 'lessons done'],
            [badges.length, 'shared badges'],
            [f.wallet.balance, 'petals'],
          ].map(([v, k]) => (
            <div key={String(k)} className="card p-4">
              <strong className="block font-display text-3xl">{v}</strong>
              <span className="text-xs font-bold text-muted2">{k}</span>
            </div>
          ))}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card flex flex-col gap-3">
          <SectionTitle aside={`${f.state.activeDates.length} active days`}>Activity</SectionTitle>
          <div className="flex h-36 items-end gap-3">
            {weekBars.map((b, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-lg transition-all"
                  style={{
                    height: b.active ? '78%' : '12%',
                    background: b.active ? (i === 6 ? '#C2456A' : '#F4A3B4') : '#F3E9EE',
                  }}
                />
                <span className="text-xs font-bold">{b.dayLabel}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1" aria-label="Last four weeks of activity">
            {last28.map((active, i) => (
              <span
                key={i}
                className="aspect-square rounded"
                style={{ background: active ? '#C2456A' : '#F3E9EE' }}
              />
            ))}
          </div>
        </section>

        <section className="card flex flex-col gap-3">
          <SectionTitle>Skills she’s building</SectionTitle>
          {SKILLS.map(([t, src, c]) => {
            const v = Math.min(
              100,
              (Object.keys(src) as ProductKey[]).reduce((a, k) => a + (usable(k) ? src[k] || 0 : 0), 0)
            );
            const from = (Object.keys(src) as ProductKey[]).filter(usable).map((k) => PRODUCTS[k].short);
            return (
              <div key={t} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm">
                  <strong>{t}</strong>
                  <span className="font-bold" style={{ color: c }}>
                    {v === 0 ? 'Not yet' : v < 25 ? 'Starting' : v < 60 ? 'Growing' : 'Confident'}
                  </span>
                </div>
                <Bar value={Math.max(0.03, v / 100)} color={c} />
                <span className="text-xs text-muted2">
                  {from.length ? 'From ' + from.join(' + ') : 'Unlocks with the right book or lesson'}
                </span>
              </div>
            );
          })}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card flex flex-col gap-3">
          <SectionTitle>Milestones</SectionTitle>
          <ol className="flex flex-col gap-3 border-l-2 border-line2 pl-4">
            {badges.slice(0, 5).map((b) => (
              <li key={b.badge.id} className="flex items-center gap-3">
                <Medal icon={b.badge.icon} bg={b.badge.bg} ink={b.badge.ink} progress={1} earned size={40} />
                <span>
                  <strong className="block text-sm">Badge earned: {b.badge.name}</strong>
                  <span className="text-xs text-muted2">{b.earnedAt?.slice(0, 10)}</span>
                </span>
              </li>
            ))}
            {!badges.length && (
              <li className="text-sm text-muted">Badges appear here when {f.kid.name} shares them.</li>
            )}
            <li className="text-sm font-bold text-rose-deep">
              Next: {f.has('course') ? 'continue her next lesson' : f.has('ebook') ? 'finish the next eBook chapter' : 'her first badge'}
            </li>
          </ol>
        </section>

        <section className="flex gap-4 rounded-[28px] bg-lav-light p-5">
          <GigiFace size={64} />
          <div className="flex flex-col gap-1">
            <span className="eyebrow text-lav-deep">A note from Gigi</span>
            <strong className="text-lg">
              {f.has('course')
                ? 'She’s building confidence step by step'
                : f.has('ebook')
                ? 'She’s exploring at her own pace'
                : 'A warm place to start'}
            </strong>
            <p className="text-muted">
              {f.has('course')
                ? 'A calm, matter-of-fact chat after dinner goes a long way as she moves through her lessons.'
                : 'Ask her what part of the story caught her attention — curiosity is the best conversation starter.'}
            </p>
            <p className="mt-1 text-xs text-muted2">
              You see progress and shared badges. Her diary, journal and reflections stay hers.
            </p>
          </div>
        </section>
      </div>

      {keys.length > 0 && (
        <section className="card">
          <h2 className="mb-3 text-[17px] font-bold">Book by book</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {keys.map((k) => {
              const p = PRODUCTS[k];
              const pPct = pct(k);
              const doneUnits = Math.round((pPct / 100) * p.units.length);
              return (
                <div
                  key={k}
                  className="flex flex-col gap-2 rounded-[20px] p-3.5"
                  style={{ background: p.bg }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong>{p.name}</strong>
                    <span
                      className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold"
                      style={{ color: p.ink }}
                    >
                      {pPct}%
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-muted-plum">In her {p.where}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {p.units.map((u, idx) => {
                      const done = idx < doneUnits;
                      return (
                        <span
                          key={u}
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                          style={{
                            background: done ? p.ink : 'rgba(255,255,255,.75)',
                            color: done ? '#FFFFFF' : p.ink,
                          }}
                        >
                          {done ? '✓ ' : ''}
                          {u}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="grid overflow-hidden rounded-[26px] border border-line md:grid-cols-2">
        <div className="bg-white p-5">
          <span className="text-xs font-extrabold uppercase tracking-[.08em] text-sky-ink">YOU SEE</span>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm">
            <li>Chapters, lessons and activities finished</li>
            <li>Active days, streak and shared badges</li>
            <li>Skill areas she has covered</li>
          </ul>
        </div>
        <div className="bg-ink p-5 text-white">
          <span className="text-xs font-extrabold uppercase tracking-[.08em] text-rose-soft">STAYS HERS</span>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm">
            <li>Diary, period log and journal</li>
            <li>Mood colours and worry jar</li>
            <li>Reflect answers and highlights</li>
            <li>Her trusted circle</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
