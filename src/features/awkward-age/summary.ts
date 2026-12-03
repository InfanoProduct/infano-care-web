/* Turns a saved BookState into everything a dashboard needs. Pure: safe on the server and the client. */
import { BADGES, BOOK_ROUTE, SECTIONS, STORY_CHAPTERS, TOTAL_ACTIVITIES, TOTAL_PAGES } from './catalog';
import type { BadgeProgress, BookState, BookSummary, Keepsake, SectionProgress } from './types';

/** Link into the book at a given place: "p-57", "profile", "c3", "cycle"… */
export const bookHref = (at?: string | null) => (at ? `${BOOK_ROUTE}?at=${encodeURIComponent(at)}` : BOOK_ROUTE);

/** Only allow the book's own route ids in ?at= (keeps the URL hash clean and safe). */
export function sanitizeAt(at: unknown): string | undefined {
  if (typeof at !== 'string') return undefined;
  return /^(p-\d{1,3}|c\d{1,2}(-acts)?|home|profile|[a-z]{2,10})$/.test(at) ? at : undefined;
}

const fmt = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function summarizeBook(state: BookState | null | undefined, userName?: string | null): BookSummary {
  const s: BookState = state ?? {};
  const read = s.read ?? {};
  const done = s.done ?? {};
  const earned = s.earned ?? {};

  const sections: SectionProgress[] = SECTIONS.map((sec) => {
    let pagesRead = 0;
    for (let p = sec.firstPage; p <= sec.lastPage; p++) if (read[String(p)]) pagesRead++;
    const pages = sec.lastPage - sec.firstPage + 1;
    return {
      n: sec.n,
      kind: sec.kind,
      label: sec.label,
      title: sec.title,
      hero: sec.hero,
      pages,
      pagesRead,
      percent: fmt((pagesRead / pages) * 100),
      activities: sec.activities.length,
      activitiesDone: sec.activities.filter((a) => done[a]).length,
      href: bookHref(`c${sec.n}`),
    };
  });

  const pagesRead = sections.reduce((n, x) => n + x.pagesRead, 0);
  const activitiesDone = Object.keys(done).length;
  const chaptersFinished = sections.filter((x) => x.kind === 'chapter' && x.percent === 100).length;

  const badges: BadgeProgress[] = BADGES.map((b) => ({
    ...b,
    earnedAt: earned[b.id] ?? null,
    href: bookHref(b.kind === 'activity' ? b.id : b.kind === 'book' ? 'profile' : `c${b.section}`),
  }));
  const recentBadges = badges
    .filter((b) => b.earnedAt)
    .sort((a, b) => String(b.earnedAt).localeCompare(String(a.earnedAt)))
    .slice(0, 4);

  const keepsakes: Keepsake[] = [];
  if (Array.isArray(s.moods) && s.moods.length)
    keepsakes.push({ id: 'moods', icon: '🎨', title: 'Mood cards', detail: `${s.moods.length} saved`, href: bookHref('mood') });
  const glow = (s.st_glow?.am?.length ?? 0) + (s.st_glow?.pm?.length ?? 0);
  if (glow) keepsakes.push({ id: 'glow', icon: '🧴', title: 'My glow-up routine', detail: `${glow} steps`, href: bookHref('glowkit') });
  if (done.crown)
    keepsakes.push({
      id: 'crown',
      icon: '👑',
      title: 'My Ovulene crown',
      detail: (s.st_crown?.words ?? []).join(' · ') || 'Designed',
      href: bookHref('crown'),
    });
  const days = Object.keys(s.cycleLog ?? {}).length;
  if (days) keepsakes.push({ id: 'diary', icon: '📅', title: 'My cycle diary', detail: `${days} days logged`, href: bookHref('diary') });
  const people = s.st_circle?.people?.length ?? 0;
  if (people)
    keepsakes.push({ id: 'circle', icon: '🤝', title: 'My trusted circle', detail: `${people} people`, href: bookHref('circle') });
  if (s.st_letter?.sealed && s.st_letter.at) {
    const opens = s.st_letter.at + (s.st_letter.open ?? 30) * 864e5;
    keepsakes.push({
      id: 'letter',
      icon: '💌',
      title: 'Letter to future me',
      detail:
        opens > Date.now()
          ? `Opens ${new Date(opens).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
          : 'Ready to open',
      href: bookHref('letter'),
    });
  }
  if (done.recap)
    keepsakes.push({ id: 'certificate', icon: '📜', title: 'Glow-Up certificate', detail: 'The Big Recap', href: bookHref('recap') });

  const name = userName || s.name || s.st_recap?.name || null;
  return {
    name,
    started: pagesRead > 0 || activitiesDone > 0,
    pagesRead,
    totalPages: TOTAL_PAGES,
    percent: fmt((pagesRead / TOTAL_PAGES) * 100),
    chaptersFinished,
    totalChapters: STORY_CHAPTERS.length,
    activitiesDone,
    totalActivities: TOTAL_ACTIVITIES,
    badgesEarned: badges.filter((b) => b.earnedAt).length,
    totalBadges: badges.length,
    badges,
    recentBadges,
    sections,
    keepsakes,
    continueHref: bookHref(s.lastRead || (pagesRead ? s.last : undefined) || null),
    finished: Boolean(earned.graduate),
  };
}
