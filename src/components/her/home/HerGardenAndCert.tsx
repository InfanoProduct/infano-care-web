'use client';

import { useFamily } from '@/components/shell/family-context';

const FLOWER_COLORS = ['#8EBFE0', '#7FC3A3', '#F0AF7E', '#A992D6'];

export function HerGardenAndCert() {
  const f = useFamily();
  const hasAnyOwned = Object.keys(f.owned).length > 0;
  const flowers = Math.min(15, Math.max(0, f.flowers));

  const sealsTotal = f.has('course') ? 4 : f.has('bubble') ? 6 : hasAnyOwned ? 9 : 3;
  const lessonsDone = f.rewards.metrics['course.lessons_completed'] || 0;
  const ebookDone = f.rewards.metrics['ebook.chapters_completed'] || 0;
  const bubbleDone = f.rewards.metrics['bubble.stories_read'] || 0;
  const bookDone = f.rewards.metrics['book.chapters_ticked'] || 0;
  const starterDone = Math.min(
    3,
    (f.state.activeDates.length > 0 ? 1 : 0) +
      (Object.keys(f.rewards.earnedBadges).length > 0 ? 1 : 0) +
      (lessonsDone > 0 ? 1 : 0)
  );

  const sealsDone = f.has('course')
    ? Math.min(4, Math.floor(lessonsDone / 4) + (lessonsDone > 0 ? 1 : 0))
    : f.has('bubble')
    ? Math.min(6, bubbleDone)
    : hasAnyOwned
    ? Math.min(9, ebookDone + bookDone)
    : starterDone;

  const certKicker = f.has('course')
    ? 'CERTIFICATE OF CONFIDENCE'
    : hasAnyOwned
    ? 'GLOW-UP CERTIFICATE'
    : 'STARTER CERTIFICATE';

  return (
    <div className="flex flex-wrap gap-5">
      {/* My Bloom Garden */}
      <section
        aria-label="My Bloom Garden"
        className="flex min-w-0 flex-[999_1_380px] flex-col overflow-hidden rounded-[30px] bg-mint px-5 pt-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="h-display text-2xl">My Bloom Garden</h2>
          <span className="text-sm font-semibold text-[#24533F]">
            {flowers === 0
              ? 'Your first sprout! Flowers grow as you learn'
              : `${flowers} of 15 flowers · keep going`}
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-5 gap-x-1.5 gap-y-1 rounded-t-[26px] bg-[#A8D8BE] px-2.5 pb-2.5 pt-3.5">
          {Array.from({ length: 15 }, (_, k) => {
            const isFlower = k < flowers;
            const isSprout = flowers === 0 && k === 0;
            const petalColor = FLOWER_COLORS[Math.floor(k / 4) % 4];
            return (
              <div
                key={k}
                className="flex h-[70px] items-end justify-center"
                title={isFlower ? 'Bloomed' : 'Grows as you learn'}
              >
                {isFlower ? (
                  <svg width="44" height="66" viewBox="0 0 40 60" aria-hidden="true">
                    <path d="M20 58 V 26" stroke="#4E9572" strokeWidth="3" />
                    <path d="M20 44 C 12 42, 8 36, 10 32 C 16 34, 19 38, 20 44z" fill="#6FB592" />
                    <g transform="translate(20 18)">
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <ellipse key={deg} rx="5" ry="9" cy="-7" fill={petalColor} transform={`rotate(${deg})`} />
                      ))}
                      <circle r="4.5" fill="#FFE08A" />
                    </g>
                  </svg>
                ) : isSprout ? (
                  <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true">
                    <path d="M17 38 V 18" stroke="#4E9572" strokeWidth="3" />
                    <path d="M17 26 C 9 24, 5 16, 8 10 C 14 14, 16 20, 17 26z" fill="#6FB592" />
                    <path d="M17 22 C 25 20, 29 12, 26 6 C 20 10, 18 16, 17 22z" fill="#8FC7A8" />
                    <ellipse cx="17" cy="38" rx="12" ry="3" fill="#7A5A44" />
                  </svg>
                ) : (
                  <svg width="40" height="14" viewBox="0 0 40 14" aria-hidden="true">
                    <ellipse cx="20" cy="9" rx="17" ry="5" fill="#8FC7A8" />
                  </svg>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* My Certificate */}
      <section
        aria-label="My certificate"
        className="flex min-w-0 flex-[1_1_240px] flex-col gap-3 rounded-[30px] border border-line bg-white p-5"
      >
        <h2 className="text-[17px] font-bold">{hasAnyOwned ? 'My certificate' : 'My first certificate'}</h2>
        <div className="rounded-[14px] border-[6px] border-double border-[#F4C3CC] p-3.5 text-center">
          <div className="text-[10px] font-bold tracking-[.14em] text-rose-deep">{certKicker}</div>
          <div className="font-display text-[28px] font-bold leading-tight">{f.kid.name}</div>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
            {Array.from({ length: sealsTotal }, (_, i) => {
              const filled = i < sealsDone;
              return (
                <span
                  key={i}
                  className={`grid h-[26px] w-[26px] place-items-center rounded-full text-xs font-bold ${
                    filled ? 'bg-mint-deep text-white' : 'bg-mist text-muted2'
                  }`}
                >
                  {filled ? '✓' : i + 1}
                </span>
              );
            })}
          </div>
        </div>
        <div className="text-[15px] font-semibold">
          {sealsDone} of {sealsTotal} {hasAnyOwned ? 'seals filled' : 'starter seals'}
        </div>
        <div className="text-[13px] text-muted-plum">
          {hasAnyOwned
            ? 'Each chapter or world you finish fills one seal.'
            : 'Mood check-in, diary and your first seed fill these.'}
        </div>
      </section>
    </div>
  );
}
