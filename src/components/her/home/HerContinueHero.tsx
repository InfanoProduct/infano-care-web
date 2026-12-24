'use client';

import Link from 'next/link';
import { useFamily } from '@/components/shell/family-context';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { Cover, GigiFace } from '@/components/ui/primitives';
import {
  resolveResumeStepPath,
  useCourseCurriculum,
  useLearnerCourseState,
} from '@/hooks/use-course';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';

interface ActionCard {
  key: ProductKey | 'gigi';
  kicker: string;
  title: string;
  sub: string;
  mins: string;
  href: string;
  cta: string;
  bg: string;
  ink: string;
  steps: string[];
  cover?: string;
  isGigi?: boolean;
}

export function HerContinueHero() {
  const f = useFamily();
  const { data: curriculum } = useCourseCurriculum();
  const { data: learnerState } = useLearnerCourseState();
  const { data: ebookLibrary } = useEbookLibrary();

  const nextLessonId = learnerState?.nextLessonId;
  const nextChapter = curriculum?.course.chapters.find((chapter) =>
    chapter.lessons.some((lesson) => lesson.id === nextLessonId)
  );
  const nextLesson = nextChapter?.lessons.find((lesson) => lesson.id === nextLessonId);
  const nextCheckin = learnerState?.pendingCheckinId;

  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook ? summarizeBook(awkwardAgeBook.state, f.kid.name) : null;
  const otherBook = ebookLibrary?.ebooks.find((book) => book.bookSlug !== 'awkward-age');

  const cards: ActionCard[] = [];

  if (f.has('course') || learnerState?.isEnrolled) {
    if (nextCheckin) {
      cards.push({
        key: 'course',
        kicker: 'HERNEXT · CHECK-IN',
        title: 'Your next chapter check-in',
        sub: 'Quick check-in · earn a world badge',
        mins: '5 min check-in',
        href: `/dashboard/courses/checkin/${encodeURIComponent(nextCheckin)}`,
        cta: 'Open check-in',
        bg: '#FFE3CC',
        ink: '#A8365A',
        steps: ['Review', 'Check-in', 'Badge'],
        cover: PRODUCTS.course.cover,
      });
    } else if (
      nextLesson &&
      learnerState?.unlockedLessons.includes(nextLesson.id) &&
      !learnerState?.completedLessons.includes(nextLesson.id)
    ) {
      cards.push({
        key: 'course',
        kicker: `HERNEXT · ${(nextChapter?.worldName ?? 'UP NEXT').toUpperCase()}`,
        title: `${nextLesson.code} ${nextLesson.title}`,
        sub: `${Math.max(4, Math.round((nextLesson.video?.duration_seconds || 300) / 60))} min video + activity`,
        mins: `${Math.max(4, Math.round((nextLesson.video?.duration_seconds || 300) / 60))} min video`,
        href: resolveResumeStepPath(nextLesson.id, learnerState.lessonProgress[nextLesson.id]).href,
        cta: 'Continue',
        bg: '#FFE3CC',
        ink: '#A8365A',
        steps: ['Watch', 'Play', 'Discover', 'Reflect'],
        cover: PRODUCTS.course.cover,
      });
    } else if (learnerState?.certificateUnlocked) {
      cards.push({
        key: 'course',
        kicker: 'HERNEXT · CERTIFICATE EARNED',
        title: 'Certificate of Confidence',
        sub: 'Download & share your official PDF certificate',
        mins: 'Unlocked',
        href: '/dashboard/courses/certificate',
        cta: 'View certificate',
        bg: '#E1F5EB',
        ink: '#1F6B4B',
        steps: ['Verified', 'PDF ready'],
        cover: PRODUCTS.course.cover,
      });
    } else if (learnerState?.bloomChallengeUnlocked && !learnerState.certificateUnlocked) {
      cards.push({
        key: 'course',
        kicker: 'HERNEXT · FINAL CHALLENGE',
        title: 'The Bloom Challenge',
        sub: 'Unlock your Certificate of Confidence',
        mins: '8 min challenge',
        href: '/dashboard/courses/checkin/bloom-challenge',
        cta: 'Open challenge',
        bg: '#FFE3CC',
        ink: '#A8365A',
        steps: ['Challenge', 'Certificate'],
        cover: PRODUCTS.course.cover,
      });
    } else {
      cards.push({
        key: 'course',
        kicker: 'MY JOURNEY · HERNEXT',
        title: 'GirlHood: HerNext',
        sub: '15 lessons across 4 worlds',
        mins: '4 worlds',
        href: '/dashboard/journey',
        cta: 'Open journey',
        bg: '#FFE3CC',
        ink: '#A8365A',
        steps: ['Watch', 'Play', 'Discover', 'Reflect'],
        cover: PRODUCTS.course.cover,
      });
    }
  }

  if (awkwardAgeBook || f.has('ebook')) {
    cards.push({
      key: 'ebook',
      kicker: 'KEEP READING',
      title: bookSummary?.started
        ? `The Awkward Age · ${bookSummary.percent}% read`
        : 'The Awkward Age eBook',
      sub: '9 chapters · 36 interactive activities',
      mins: '14 min read',
      href: bookSummary?.continueHref ?? '/dashboard/reading-space/awkward-age/chapters',
      cta: 'Continue reading',
      bg: '#D8ECF8',
      ink: '#1F4F7A',
      steps: ['Read', 'Play', 'Reflect', 'Badge'],
      cover: PRODUCTS.ebook.cover,
    });
  }

  if (f.has('bubble') || otherBook) {
    cards.push({
      key: 'bubble',
      kicker: 'MY SHELF · STORY',
      title: otherBook?.title ?? PRODUCTS.bubble.name,
      sub: 'Body-safety stories & activities',
      mins: '10 min story',
      href: '/dashboard/reading-space/my-body-my-bubble',
      cta: 'Read with Gigi',
      bg: '#FFE3CC',
      ink: '#9A4A16',
      steps: ['Read', 'Play', 'Badge'],
      cover: PRODUCTS.bubble.cover,
    });
  }

  if (f.has('book') || f.has('wb')) {
    const awaiting = f.entitlements.some(
      (e) => (e.offering === 'book' || e.offering === 'wb') && e.status === 'awaiting_delivery'
    );
    const key: ProductKey = f.has('book') ? 'book' : 'wb';
    cards.push({
      key,
      kicker: awaiting ? 'ON ITS WAY' : 'PAPERBACK EDITION',
      title: PRODUCTS[key].name,
      sub: awaiting ? 'Parcel arriving soon · sneak peek ready' : 'Tick chapters as you read',
      mins: awaiting ? 'Arriving soon' : 'In your space',
      href: '/dashboard/reading-space',
      cta: awaiting ? 'Open sneak peek' : 'Open bookshelf',
      bg: PRODUCTS[key].bg,
      ink: PRODUCTS[key].ink,
      steps: ['Read', 'Tick chapter', 'Earn petals'],
      cover: PRODUCTS[key].cover,
    });
  }

  const next: ActionCard = cards[0] ?? {
    key: 'gigi',
    kicker: 'HELLO!',
    title: 'Meet Gigi and plant your first seed',
    sub: 'Choose your look and start your garden',
    mins: 'Free · 3 min',
    href: '/dashboard/meet-gigi',
    cta: 'Let’s go',
    bg: '#D8ECF8',
    ink: '#2F6494',
    steps: ['Say hello', 'Pick look', 'Plant seed'],
    isGigi: true,
  };

  const more = cards.slice(1, 3);

  return (
    <div className="flex flex-col gap-3">
      <section
        aria-label="Continue"
        className="relative flex flex-wrap items-center gap-5 overflow-hidden rounded-[30px] p-5 sm:p-6"
        style={{ background: next.bg }}
      >
        <span aria-hidden className="absolute -right-12 -top-16 h-52 w-52 animate-wob bg-white/35" />

        <div className="relative grid aspect-[16/10] w-full max-w-[220px] flex-none place-items-center overflow-hidden rounded-[22px] bg-white">
          {next.isGigi ? (
            <GigiFace size={110} className="animate-bob border-4" />
          ) : (
            <span className="h-[116px] w-[86px] -rotate-3 animate-bob overflow-hidden rounded-[4px_10px_10px_4px] shadow-[0_12px_22px_rgba(61,44,74,.25)]">
              <Cover src={next.cover || PRODUCTS.ebook.cover} />
            </span>
          )}
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">
            {next.mins}
          </span>
        </div>

        <div className="relative flex min-w-[220px] flex-1 flex-col gap-2">
          <span className="text-[13px] font-bold uppercase tracking-[.08em]" style={{ color: next.ink }}>
            {next.kicker}
          </span>
          <h2 className="h-display text-[24px] leading-tight sm:text-[30px]">{next.title}</h2>
          <div className="flex flex-wrap gap-1.5">
            {next.steps.map((step) => (
              <span key={step} className="rounded-full bg-white/75 px-2.5 py-1 text-[13px] font-semibold">
                {step}
              </span>
            ))}
          </div>
          <Link href={next.href} className="dash-btn mt-1.5 self-start bg-rose text-white">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
            {next.cta}
          </Link>
        </div>
      </section>

      {more.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {more.map((c) => (
            <Link
              key={c.key}
              href={c.href}
              className="flex items-center gap-3 rounded-[22px] p-3 transition hover:-translate-y-0.5"
              style={{ background: c.bg }}
            >
              <span className="h-16 w-12 flex-none overflow-hidden rounded-md shadow-soft">
                <Cover src={c.cover || PRODUCTS.ebook.cover} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-black uppercase tracking-[.06em]" style={{ color: c.ink }}>
                  {c.kicker}
                </span>
                <strong className="block truncate font-display text-[17px]">{c.title}</strong>
                <span className="block truncate text-xs text-muted">{c.sub}</span>
              </span>
              <span className="text-[22px] font-black" style={{ color: c.ink }}>
                ›
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
