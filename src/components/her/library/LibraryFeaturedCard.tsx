'use client';

import Link from 'next/link';
import { useFamily } from '@/components/shell/family-context';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { Cover } from '@/components/ui/primitives';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';

export function LibraryFeaturedCard() {
  const f = useFamily();
  const { data: ebookLibrary } = useEbookLibrary();
  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook ? summarizeBook(awkwardAgeBook.state, f.kid.name) : null;
  const otherBook = ebookLibrary?.ebooks.find((b) => b.bookSlug !== 'awkward-age');

  const key: ProductKey | null =
    awkwardAgeBook || f.has('ebook')
      ? 'ebook'
      : f.has('bubble') || otherBook
      ? 'bubble'
      : f.has('book')
      ? 'book'
      : f.has('wb')
      ? 'wb'
      : null;

  if (!key) return null;

  const p = PRODUCTS[key];
  const isEbook = key === 'ebook';
  const doneCount = isEbook
    ? bookSummary?.chaptersFinished ?? (f.rewards.metrics['ebook.chapters_completed'] || 0)
    : key === 'bubble'
    ? f.rewards.metrics['bubble.stories_read'] || 0
    : key === 'book'
    ? f.rewards.metrics['book.chapters_ticked'] || 0
    : Math.min(5, Math.floor((f.rewards.metrics['wb.pages_stamped'] || 0) / 18));

  const pct = isEbook && bookSummary ? bookSummary.percent : Math.round((doneCount / p.units.length) * 100);
  const href =
    isEbook
      ? bookSummary?.continueHref ?? '/dashboard/reading-space/awkward-age/chapters'
      : key === 'bubble'
      ? '/dashboard/reading-space/my-body-my-bubble'
      : otherBook
      ? `/dashboard/reading-space/${encodeURIComponent(otherBook.bookSlug)}/chapters`
      : '#shelf';

  return (
    <section
      className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-[32px] p-6"
      style={{ background: p.bg }}
    >
      <span aria-hidden className="absolute -right-14 -top-16 h-60 w-60 animate-wob bg-white/40" />
      <Link
        href={href}
        aria-label={`Open ${p.name}`}
        className="relative h-[210px] w-[150px] flex-none -rotate-3 animate-bob overflow-hidden rounded-[4px_12px_12px_4px] bg-white shadow-[0_22px_40px_rgba(61,44,74,.3)]"
      >
        <Cover src={p.cover} />
      </Link>

      <div className="relative flex min-w-[260px] flex-1 flex-col gap-2.5">
        <span
          className="chip self-start bg-white"
          style={{ color: p.ink }}
        >
          NOW READING
        </span>
        <h2 className="h-display text-[30px] leading-tight">{p.name}</h2>
        <span className="text-[15px] text-[#4A3A57]">{p.sub}</span>

        <div className="flex flex-wrap gap-1.5">
          {p.units.map((u, idx) => {
            const done = idx < doneCount;
            const cur = idx === doneCount;
            return (
              <span
                key={u}
                className="inline-flex min-h-[30px] items-center rounded-full px-2.5 text-xs font-extrabold"
                style={{
                  background: done ? p.ink : cur ? '#FFFFFF' : 'rgba(255,255,255,.55)',
                  color: done ? '#FFFFFF' : p.ink,
                }}
              >
                {done ? '✓ ' : ''}
                {u}
              </span>
            );
          })}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-3">
          <Link href={href} className="dash-btn bg-rose text-white">
            {isEbook && bookSummary?.started ? 'Continue reading' : 'Open book'}
          </Link>
          <span className="font-extrabold" style={{ color: p.ink }}>
            {pct}% done
          </span>
        </div>
      </div>
    </section>
  );
}
