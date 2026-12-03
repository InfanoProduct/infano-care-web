/* Badge grid: earned badges in colour with the date, locked ones greyed with how to earn them. */
import Link from 'next/link';
import type { BadgeProgress } from '../types';

const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function BookBadges({ badges, linkable = true }: { badges: BadgeProgress[]; linkable?: boolean }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">
      {badges.map((b) => {
        const got = !!b.earnedAt;
        const body = (
          <>
            <span className={`text-3xl ${got ? '' : 'opacity-50 grayscale'}`} aria-hidden="true">
              {got ? b.icon : '🔒'}
            </span>
            <b className={`text-[13.5px] leading-tight ${got ? 'text-[#4f3680]' : 'text-[#6c6178]'}`}>{b.title}</b>
            <small className={`text-[11.5px] leading-snug ${got ? 'font-semibold text-[#0c7f79]' : 'text-[#6c6178]'}`}>
              {got ? `Earned ${date(b.earnedAt as string)}` : b.how}
            </small>
          </>
        );
        const cls = `flex min-h-[132px] h-full flex-col items-center gap-1 rounded-2xl p-3 text-center ${
          got
            ? 'border border-[#f0c6dc] bg-white shadow-[0_10px_22px_-14px_rgba(161,32,110,0.6)]'
            : 'border border-dashed border-[#d6c4ef] bg-[#faf7fd]'
        }`;
        return (
          <li key={b.id}>
            {linkable ? (
              <Link href={b.href} className={`${cls} hover:-translate-y-0.5 transition-transform`} title={b.how}>
                {body}
              </Link>
            ) : (
              <div className={cls} title={b.how}>
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default BookBadges;
