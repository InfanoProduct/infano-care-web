'use client';

import { useFamily } from '@/components/shell/family-context';
import { KidAvatar } from '@/components/her/Avatar';
import { Petal } from '@/components/ui/primitives';

function timeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export function HerHeader() {
  const f = useFamily();
  const activeSet = new Set(f.state.activeDates);

  // Last 7 days dots (6 days ago .. today)
  const today = new Date();
  const weekDots = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    return activeSet.has(d.toISOString().slice(0, 10));
  });

  const activeThisWeek = weekDots.filter(Boolean).length;
  const streakLabel = activeThisWeek > 0 ? `${activeThisWeek} ${activeThisWeek === 1 ? 'day' : 'days'} this week` : 'Day 1!';

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="font-display text-[22px] font-semibold leading-none text-rose-deep">
          {timeGreeting()}
        </div>
        <h1 className="h-display mt-0.5 text-[30px] sm:text-[36px] lg:text-[40px]">{f.kid.name}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-bold sm:inline-flex">
          <Petal size={18} />
          {f.wallet.balance} petals
        </span>

        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold">
          <span className="inline-flex gap-1" aria-hidden="true">
            {weekDots.map((on, idx) => (
              <span
                key={idx}
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: on || (activeThisWeek === 0 && idx === 6) ? '#E8738A' : '#EADDE4' }}
              />
            ))}
          </span>
          {streakLabel}
        </span>

        <span className="block h-12 w-12 overflow-hidden rounded-full">
          <KidAvatar size={48} />
        </span>
      </div>
    </header>
  );
}
