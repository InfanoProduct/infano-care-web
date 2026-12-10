'use client';

import Link from 'next/link';
import { useFamily } from '@/components/shell/family-context';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { Cover, Medal } from '@/components/ui/primitives';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';

const LIBRARY_KEYS: ProductKey[] = ['ebook', 'book', 'wb', 'bubble'];

export function LibraryShelfGrid() {
  const f = useFamily();
  const { data: ebookLibrary } = useEbookLibrary();
  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook ? summarizeBook(awkwardAgeBook.state, f.kid.name) : null;

  const ownedKeys = LIBRARY_KEYS.filter((k) => f.has(k) || (k === 'ebook' && Boolean(awkwardAgeBook)));

  if (!ownedKeys.length) {
    return (
      <section className="card text-center">
        <h2 className="h-display text-2xl">Your bookshelf is waiting</h2>
        <p className="mt-1 text-sm text-muted">
          Books, eBooks and workbooks added to your space will appear here.
        </p>
      </section>
    );
  }

  return (
    <section id="shelf" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 className="h-display text-2xl">My shelf</h2>
        <span className="text-[13px] font-bold text-muted2">Tap a book to open it</span>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
        {ownedKeys.map((k) => {
          const p = PRODUCTS[k];
          const isPrint = p.kind === 'print';
          const isAwaiting =
            isPrint &&
            f.entitlements.some((e) => e.offering === k && e.status === 'awaiting_delivery');

          const doneCount =
            k === 'ebook'
              ? bookSummary?.chaptersFinished ?? (f.rewards.metrics['ebook.chapters_completed'] || 0)
              : k === 'book'
              ? f.rewards.metrics['book.chapters_ticked'] || 0
              : k === 'wb'
              ? f.rewards.metrics['wb.pages_stamped'] || 0
              : f.rewards.metrics['bubble.stories_read'] || 0;

          const totalCount = k === 'wb' ? 90 : p.units.length;
          const pct = isAwaiting ? 0 : Math.min(100, Math.round((doneCount / totalCount) * 100));
          const bookBadges = f.badges.filter((b) => b.badge.offering === k).slice(0, 4);
          const earnedCount = bookBadges.filter((b) => b.earned).length;
          const petalsForBook = f.wallet.byOffering[k] || 0;

          const href =
            k === 'ebook'
              ? bookSummary?.continueHref ?? '/dashboard/reading-space/awkward-age/chapters'
              : k === 'bubble'
              ? '/dashboard/reading-space/my-body-my-bubble'
              : `/dashboard/reading-space`;

          return (
            <article
              key={k}
              className="flex flex-col overflow-hidden rounded-[28px] border border-line bg-white"
            >
              <Link
                href={href}
                aria-label={`Open ${p.name}`}
                className="flex items-end gap-4 p-[18px] text-left text-ink"
                style={{ background: p.bg }}
              >
                <span className="h-[120px] w-[86px] flex-none -rotate-3 overflow-hidden rounded-[3px_8px_8px_3px] shadow-[0_12px_22px_rgba(61,44,74,.25)]">
                  <Cover src={p.cover} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="chip self-start bg-white" style={{ color: p.ink }}>
                    {isPrint ? 'PRINTED' : 'DIGITAL'}
                  </span>
                  <strong className="font-display text-xl leading-tight">{p.name}</strong>
                  <span className="text-xs font-semibold">{p.sub}</span>
                </span>
              </Link>

              <div className="flex flex-1 flex-col gap-2.5 p-[18px]">
                <div className="flex justify-between text-[13px] font-bold">
                  <span>
                    {isAwaiting ? 'On its way' : `${doneCount} of ${totalCount} ${p.unitLabel}`}
                  </span>
                  <span className="text-muted2">{pct}%</span>
                </div>

                <div className="h-2 rounded-full bg-mist">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: p.ink }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="flex gap-1">
                    {bookBadges.map((b) => (
                      <Medal
                        key={b.badge.id}
                        icon={b.badge.icon}
                        bg={b.badge.bg}
                        ink={b.badge.ink}
                        progress={b.have / b.goal}
                        earned={b.earned}
                        size={34}
                      />
                    ))}
                  </span>
                  <span className="text-right text-xs font-extrabold text-rose-deep">
                    {earnedCount} / {bookBadges.length} badges
                    <span className="block text-muted2">{petalsForBook} petals</span>
                  </span>
                </div>

                {isAwaiting && (
                  <p className="rounded-[14px] bg-butter px-3 py-2.5 text-[13px] font-bold">
                    Your book is on its way! A sneak peek of Chapter 1 is ready.
                  </p>
                )}

                {k === 'book' && !isAwaiting && (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {p.units.map((label, idx) => {
                        const chNum = idx + 1;
                        const ticked = f.ticked.includes(chNum) || idx < doneCount;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => f.toggleTick(chNum)}
                            className={`min-h-[36px] rounded-full px-2.5 text-xs font-extrabold transition ${
                              ticked ? 'bg-ink text-white' : 'bg-mist text-ink hover:bg-rose-blush'
                            }`}
                          >
                            {ticked ? '✓ ' : ''}
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-[11px] font-bold text-muted2">
                      Tick a chapter when you finish it in your book. +20 petals each.
                    </span>
                  </>
                )}

                <Link href={href} className="btn-ghost mt-auto min-h-[46px] text-sm">
                  {isAwaiting ? 'Open sneak peek' : 'Open'}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
