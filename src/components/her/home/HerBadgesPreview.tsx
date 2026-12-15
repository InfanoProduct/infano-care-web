'use client';

import Link from 'next/link';
import { useFamily } from '@/components/shell/family-context';
import { BADGE_ICONS } from '@/lib/rewards/data';
import { Icon, ICONS } from '@/components/ui/primitives';

export function HerBadgesPreview() {
  const f = useFamily();
  const list = [...f.badges]
    .sort((a, b) => Number(b.earned) - Number(a.earned))
    .slice(0, 8);

  return (
    <section className="rounded-[30px] border border-line bg-white p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="h-display text-2xl">My badges</h2>
        <Link href="/dashboard/badges" className="text-sm font-semibold text-rose-deep hover:underline">
          See all
        </Link>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2.5">
        {list.map((b) => {
          const iconPath = b.earned ? BADGE_ICONS[b.badge.icon] || ICONS.star : ICONS.lock;
          return (
            <Link
              key={b.badge.id}
              href={`/dashboard/badges/detail/${encodeURIComponent(b.badge.id)}`}
              className="flex flex-col items-center gap-1.5 rounded-[18px] px-1.5 py-3 text-center transition hover:-translate-y-0.5"
              style={{
                background: b.earned ? b.badge.bg : '#F6F1F4',
                color: b.earned ? '#3D2C4A' : '#6E5B7A',
              }}
            >
              <Icon d={iconPath} size={30} stroke={b.earned ? b.badge.ink : '#8A7896'} width={1.9} />
              <span className="text-xs font-semibold leading-tight">
                {b.badge.secretUntilEarned && !b.earned ? 'Secret' : b.badge.name}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
