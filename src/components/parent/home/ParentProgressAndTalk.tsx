'use client';

import { useEffect, useState } from 'react';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Icon, ICONS } from '@/components/ui/primitives';
import { useParentCourseProgress } from '@/hooks/use-course';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';

export function ParentProgressAndTalk() {
  const f = useFamily();
  const shelf = Object.keys(f.owned) as ProductKey[];
  const { data: course } = useParentCourseProgress(f.has('course'));
  const { data: ebookLibrary } = useEbookLibrary();
  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook ? summarizeBook(awkwardAgeBook.state, f.kid.name) : null;

  const storageKey = f.kid.id ? `infano_ktt_done_${f.kid.id}` : '';
  const [kttDone, setKttDone] = useState(false);

  useEffect(() => {
    if (!storageKey) return;
    try {
      setKttDone(localStorage.getItem(storageKey) === '1');
    } catch {
      setKttDone(false);
    }
  }, [storageKey]);

  if (!shelf.length) return null;

  const toggleKtt = () => {
    setKttDone((prev) => {
      const next = !prev;
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, next ? '1' : '0');
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const pctFor = (k: ProductKey): number => {
    const waiting = f.entitlements.some((e) => e.offering === k && e.status === 'awaiting_delivery');
    if (waiting) return 0;
    if (k === 'course' && course?.metrics.totalLessons) {
      return Math.round((course.metrics.completedLessons / course.metrics.totalLessons) * 100);
    }
    if (k === 'ebook' && bookSummary) return bookSummary.percent;
    if (k === 'book') return Math.min(100, Math.round(((f.rewards.metrics['book.chapters_ticked'] || 0) / 9) * 100));
    if (k === 'wb') return Math.min(100, Math.round(((f.rewards.metrics['wb.pages_stamped'] || 0) / 90) * 100));
    if (k === 'bubble') return Math.min(100, Math.round(((f.rewards.metrics['bubble.stories_read'] || 0) / 6) * 100));
    return 0;
  };

  const overallPct = Math.round(shelf.reduce((sum, k) => sum + pctFor(k), 0) / shelf.length);
  const dash = `${((overallPct / 100) * 301.6).toFixed(1)} 301.6`;

  const hasDigital = shelf.some((k) => PRODUCTS[k].kind === 'digital');
  const awaitingPrintOnly =
    !hasDigital &&
    shelf.every((k) => f.entitlements.some((e) => e.offering === k && e.status === 'awaiting_delivery'));

  const lastActive = f.state.activeDates.length
    ? f.state.activeDates[f.state.activeDates.length - 1]
    : '–';

  const pstats = [
    f.has('course') && course?.metrics
      ? { k: 'Lessons', v: `${course.metrics.completedLessons} of ${course.metrics.totalLessons}` }
      : bookSummary
      ? { k: 'Chapters', v: `${bookSummary.chaptersFinished} of 9` }
      : { k: 'On shelf', v: String(shelf.length) },
    { k: 'Active days', v: String(f.state.activeDates.length) },
    { k: 'Last active', v: lastActive },
    { k: 'Badges', v: `${Object.keys(f.rewards.earnedBadges).length} shared` },
  ];

  const ktt = f.has('course')
    ? {
        title: 'Make a Comfort Kit list together',
        line: 'List five things that help when she feels crampy or low, and keep them somewhere easy to reach.',
        ask: 'What makes you feel cozy when you’re tired?',
      }
    : f.has('ebook') || f.has('book')
    ? {
        title: 'Traffic-light your friendships',
        line: 'Draw three circles together: green, yellow and red friendships. Let her lead the conversation.',
        ask: 'What does a good friend do when you say no?',
      }
    : {
        title: 'Name three trusted grown-ups',
        line: 'Make a hand drawing with a trusted grown-up on each finger she can always talk to.',
        ask: 'Who would you tell if something felt wrong?',
      };

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      {/* Her progress ring */}
      <section className="card flex flex-col gap-4">
        <h2 className="text-[17px] font-bold">Her progress</h2>
        <div className="flex flex-wrap items-center gap-5">
          <svg width="132" height="132" viewBox="0 0 120 120" role="img" aria-label={`${overallPct} percent complete`}>
            <circle cx="60" cy="60" r="48" fill="none" stroke="#F3E9EE" strokeWidth="14" />
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#E8738A"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={dash}
              transform="rotate(-90 60 60)"
            />
            <text x="60" y="58" textAnchor="middle" fontSize="28" fontWeight="700" fill="#3D2C4A">
              {overallPct}%
            </text>
            <text x="60" y="78" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6E5B7A">
              complete
            </text>
          </svg>
          <dl className="grid flex-1 grid-cols-2 gap-2.5 min-w-[180px]">
            {pstats.map((d) => (
              <div key={d.k} className="rounded-2xl bg-paper px-3 py-2.5">
                <dt className="text-xs font-semibold text-muted2">{d.k}</dt>
                <dd className="text-lg font-bold">{d.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex items-start gap-2 border-t border-line pt-3 text-[13px] text-muted-plum">
          <Icon d={ICONS.lock} size={16} className="mt-0.5 flex-none" />
          <span>You see her progress and shared badges. Her diary, journal and reflect answers stay private to her.</span>
        </div>
      </section>

      {/* Kitchen Table Talk OR While the book travels */}
      {awaitingPrintOnly ? (
        <section className="flex flex-col gap-2.5 rounded-[26px] bg-butter p-5">
          <div className="text-xs font-bold uppercase tracking-[.1em] text-[#7A5A0C]">WHILE THE BOOK TRAVELS</div>
          <h2 className="text-[21px] font-bold">Read Chapter 1 together the night it lands</h2>
          <p className="text-[15px]">
            Gigi’s first chapter is about naming feelings. Ask her: “What colour is your mood today?”
          </p>
        </section>
      ) : (
        <section className="relative flex flex-col gap-3 overflow-hidden rounded-[26px] bg-butter p-5">
          <svg
            aria-hidden="true"
            width="140"
            height="140"
            viewBox="0 0 24 24"
            fill="#F7E7A4"
            className="pointer-events-none absolute -right-6 -top-6"
          >
            <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
          </svg>
          <div className="relative text-xs font-bold uppercase tracking-[.1em] text-[#7A5A0C]">
            THIS WEEK’S KITCHEN TABLE TALK · ABOUT 10 MIN
          </div>
          <h2 className="relative text-[22px] font-bold leading-snug">{ktt.title}</h2>
          <p className="relative text-[15px]">{ktt.line}</p>
          <div className="relative text-base font-semibold italic text-[#7A3F14]">Try asking: “{ktt.ask}”</div>
          <button
            type="button"
            onClick={toggleKtt}
            className={`relative mt-auto min-h-[48px] self-start rounded-full px-5 text-sm font-bold text-white transition ${
              kttDone ? 'bg-mint-deep' : 'bg-ink'
            }`}
          >
            {kttDone ? '✓ Done together' : 'Mark as done'}
          </button>
        </section>
      )}
    </div>
  );
}
