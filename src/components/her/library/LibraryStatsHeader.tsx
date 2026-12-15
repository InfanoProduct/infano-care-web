'use client';

import { useFamily } from '@/components/shell/family-context';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';

const LIBRARY_KEYS: ProductKey[] = ['ebook', 'book', 'wb', 'bubble'];

export function LibraryStatsHeader() {
  const f = useFamily();
  const { data: ebookLibrary } = useEbookLibrary();
  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook ? summarizeBook(awkwardAgeBook.state, f.kid.name) : null;

  const ownedCount = LIBRARY_KEYS.filter((k) => f.has(k)).length;
  const chaptersDone =
    (bookSummary?.chaptersFinished ?? (f.rewards.metrics['ebook.chapters_completed'] || 0)) +
    (f.rewards.metrics['book.chapters_ticked'] || 0) +
    (f.rewards.metrics['bubble.stories_read'] || 0);

  const petalsEarned = LIBRARY_KEYS.reduce((sum, k) => sum + (f.wallet.byOffering[k] || 0), 0);
  const badgesEarned = f.badges.filter(
    (b) => b.earned && LIBRARY_KEYS.includes(b.badge.offering as ProductKey)
  ).length;

  const stats = [
    { v: String(ownedCount), k: ownedCount === 1 ? 'book' : 'books' },
    { v: String(chaptersDone), k: 'chapters done' },
    { v: String(petalsEarned), k: 'petals earned' },
    { v: String(badgesEarned), k: 'badges' },
  ];

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <span className="text-[15px] font-bold text-muted-plum">
        Your books, your pace. Every chapter grows your garden.
      </span>
      <div className="flex flex-wrap gap-2.5">
        {stats.map((x) => (
          <span
            key={x.k}
            className="flex min-w-[98px] flex-col gap-1 rounded-[16px] border border-line bg-white px-3.5 py-2.5"
          >
            <strong className="font-display text-[22px] leading-none">{x.v}</strong>
            <span className="text-[11px] font-bold text-muted2">{x.k}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
