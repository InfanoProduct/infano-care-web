/* Compact portrait card for the reader's dashboard: cover, title, % progress, Continue button. */
import Image from 'next/image';
import Link from 'next/link';
import { BOOK_COVER, BOOK_ROUTE, BOOK_TITLE } from '../catalog';
import type { BookSummary } from '../types';

export function BookProgressCard({
  summary,
  profileHref = '/dashboard/badges?tab=ebook',
  chaptersHref,
}: {
  summary: BookSummary | null;
  profileHref?: string;
  chaptersHref?: string;
}) {
  const s = summary;
  const started = Boolean(s?.started);
  void profileHref;

  return (
    <article className="flex w-full max-w-[260px] flex-col overflow-hidden rounded-3xl border border-[#E6D6FA] bg-gradient-to-b from-[#fdf0f5] to-[#efe4fb] shadow-[0_14px_30px_-18px_rgba(58,31,90,0.45)]">
      <div className="relative aspect-[10/11] w-full shrink-0 overflow-hidden bg-[#f3edf8]">
        <Image
          src={BOOK_COVER}
          alt={`${BOOK_TITLE} cover`}
          fill
          sizes="(min-width: 640px) 260px, 100vw"
          className="object-cover object-top"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div>
          <p className="text-[11px] font-semibold text-[#0c7f79]">
            {s?.finished ? 'Finished 🎓' : started ? 'Continue reading' : 'New for you'}
          </p>
          <h3 className="text-lg font-bold leading-tight text-[#674b9b]">{BOOK_TITLE}</h3>
        </div>

        {started && s && (
          <div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-[#e6def0]"
              role="progressbar"
              aria-valuenow={s.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Book progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#674b9b] to-[#e41e66]"
                style={{ width: `${s.percent}%` }}
              />
            </div>
            <p className="mt-1 text-xs font-semibold text-[#5f5470]">{s.percent}% read</p>
          </div>
        )}

        <Link
          href={s?.continueHref ?? BOOK_ROUTE}
          className="mt-auto inline-flex min-h-10 w-full items-center justify-center rounded-full bg-[#674b9b] px-4 text-sm font-bold text-white transition-colors hover:bg-[#5a4089] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b5cc8]"
        >
          {s?.finished ? 'Read again' : started ? 'Continue reading' : 'Start reading'}
        </Link>
        {chaptersHref && <Link href={chaptersHref} className="btn-ghost text-center">View chapters</Link>}
      </div>
    </article>
  );
}

export default BookProgressCard;
