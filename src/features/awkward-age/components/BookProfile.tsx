/* Full progress page for the reader's dashboard: stats, badges, keepsakes. Server- and client-safe. */
import Link from 'next/link';
import { BOOK_ROUTE, BOOK_TITLE } from '../catalog';
import type { BookSummary } from '../types';
import { BookBadges } from './BookBadges';

export function BookProfile({ summary }: { summary: BookSummary }) {
  const s = summary;
  const stats: [number, string][] = [
    [s.pagesRead, `of ${s.totalPages} pages read`],
    [s.chaptersFinished, `of ${s.totalChapters} chapters finished`],
    [s.activitiesDone, `of ${s.totalActivities} activities done`],
    [s.badgesEarned, `of ${s.totalBadges} badges earned`],
  ];
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 text-[#2a2233]">
      <header className="flex flex-wrap items-center gap-4 rounded-3xl bg-gradient-to-br from-[#fdf0f5] to-[#efe4fb] p-5">
        <div
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#f4a6bd] to-[#c9b3ef] text-3xl font-bold text-white shadow-md"
          aria-hidden="true"
        >
          {(s.name || 'Y').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-[200px] flex-1">
          <p className="text-[13px] font-semibold text-[#0c7f79]">{BOOK_TITLE}</p>
          <h1 className="text-3xl font-bold leading-tight text-[#674b9b]">{s.name ? `${s.name}’s journey` : 'My journey'}</h1>
          <p className="text-sm text-[#5f5470]">
            {s.finished ? 'You finished the whole book. Legend. 🎓' : `${s.percent}% of the book read`}
          </p>
        </div>
        <Link
          href={s.continueHref}
          className="inline-flex min-h-11 items-center rounded-full bg-[#674b9b] px-5 font-bold text-white hover:bg-[#5a4089]"
        >
          {s.started ? 'Continue reading' : 'Start reading'}
        </Link>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {stats.map(([n, label]) => (
          <div key={label} className="rounded-2xl bg-white p-4 shadow-[0_8px_20px_-14px_rgba(58,31,90,0.55)]">
            <dt className="sr-only">{label}</dt>
            <dd className="text-3xl font-bold text-[#674b9b]">{n}</dd>
            <dd className="text-[13px] text-[#5f5470]">{label}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-2 mt-7 text-lg font-bold text-[#674b9b]">My badges</h2>
      <BookBadges badges={s.badges} />

      <h2 className="mb-2 mt-7 text-lg font-bold text-[#674b9b]">My keepsakes</h2>
      {s.keepsakes.length ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-2.5">
          {s.keepsakes.map((k) => (
            <li key={k.id}>
              <Link
                href={k.href}
                className="flex min-h-[76px] h-full flex-col justify-center rounded-2xl bg-white px-4 py-3 shadow-[0_6px_16px_-10px_rgba(58,31,90,0.55)] hover:bg-[#faf7fd]"
              >
                <b className="text-[15px] text-[#674b9b]">
                  {k.icon} {k.title}
                </b>
                <span className="text-[12.5px] text-[#5f5470]">{k.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#5f5470]">
          Things you make in the activities (mood cards, your crown, your diary, your letter) will show up here.
        </p>
      )}

      <p className="mt-6 text-center text-[13px] text-[#5f5470]">
        <Link href={BOOK_ROUTE} className="font-semibold text-[#674b9b] underline-offset-2 hover:underline">
          Open the book
        </Link>
      </p>
    </section>
  );
}

export default BookProfile;
