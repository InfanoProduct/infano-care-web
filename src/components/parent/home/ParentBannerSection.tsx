'use client';

import Link from 'next/link';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { useCatalogProducts } from '@/hooks/use-shop-products';
import { useFamily } from '@/components/shell/family-context';
import { Cover, Flower, Icon, ICONS } from '@/components/ui/primitives';
import { KidAvatar } from '@/components/her/Avatar';
import { useAuthStore } from '@/store/auth-store';

function timeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function ParentGreeting() {
  const f = useFamily();
  const user = useAuthStore((s) => s.user);
  const parentName = user?.profile?.displayName || user?.username || '';
  const shelf = Object.keys(f.owned) as ProductKey[];
  const awaitingOnly =
    shelf.length > 0 &&
    shelf.every((k) => f.entitlements.some((e) => e.offering === k && e.status === 'awaiting_delivery'));

  const headline = !shelf.length && f.state.activeDates.length === 0
    ? parentName
      ? `Welcome to the family, ${parentName}`
      : `${f.kid.name}’s space is ready to begin`
    : awaitingOnly
    ? `Something special is on its way for ${f.kid.name}`
    : `${f.kid.name} is blooming beautifully`;

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-semibold text-muted">
          {timeGreeting()}
          {parentName ? `, ${parentName}` : ''}
        </p>
        <h1 className="text-[30px] font-extrabold leading-tight lg:text-[38px]">{headline}</h1>
      </div>
      {/* Parent -> her space: no PIN */}
      {f.learners.length > 0 && (
        <Link
          href="/dashboard?space=her"
          onClick={() => f.say(`Opening ${f.kid.name}’s garden…`)}
          className="inline-flex min-h-[52px] items-center gap-3 rounded-full bg-gradient-to-br from-rose to-rose-coral py-1.5 pl-1.5 pr-5 font-extrabold text-white shadow-rose"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white">
            <Flower size={24} />
          </span>
          Open {f.kid.name}’s garden
          <Icon d={ICONS.chevR} size={16} width={2.6} />
        </Link>
      )}
    </div>
  );
}

export function FamilyBanner() {
  const f = useFamily();
  const { getCatalogProduct } = useCatalogProducts();
  const w = f.wallet;
  const badges = Object.keys(f.rewards.earnedBadges).length;
  const shelf = Object.keys(f.owned) as ProductKey[];
  const awaitingOnly =
    shelf.length > 0 &&
    shelf.every((k) => f.entitlements.some((e) => e.offering === k && e.status === 'awaiting_delivery'));

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekCutoff = weekAgo.toISOString().slice(0, 10);
  const daysThisWeek = f.state.activeDates.filter((d) => d >= weekCutoff).length;

  const statusKicker = !shelf.length
    ? 'ACCOUNT READY'
    : f.kid.stage
    ? `STAGE · ${f.kid.stage.toUpperCase()}`
    : 'IN HER SPACE';

  const statusHeading = !shelf.length
    ? `${f.kid.name}’s shelf is waiting`
    : awaitingOnly
    ? 'Her book is on its way'
    : f.has('course') && f.has('ebook')
    ? 'Reading + learning, side by side'
    : f.has('course')
    ? 'Exploring 4 worlds with HerNext'
    : f.has('bubble')
    ? 'Learning her body-safety words'
    : 'Reading with Gigi';

  const bannerLine = !shelf.length
    ? 'Pick her first book or course below. Her diary, mood check-ins and Lesson 1.1 preview are already free.'
    : 'Everything she owns lives in her space. You see progress here, never her private notes.';

  const stages = [
    ['6–8', 'Little Me'],
    ['8–10', 'Getting Ready'],
    ['10–14', 'Awkward Age'],
    ['15–18', 'My Pace'],
  ];

  const fanItems = shelf.slice(0, 4);

  return (
    <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-rose-pink via-lav-light to-mint-light p-5 lg:p-7">
      <span aria-hidden className="absolute -right-16 -top-20 h-64 w-64 animate-wob bg-white/40" />
      <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center">
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-center gap-3">
            <KidAvatar size={60} />
            <div>
              <span className="chip bg-ink text-white">{statusKicker}</span>
              <h2 className="mt-1 text-2xl font-extrabold">{statusHeading}</h2>
            </div>
          </div>
          <p className="max-w-lg text-muted">{bannerLine}</p>
          <ol className="flex flex-wrap gap-3" aria-label="Growth stages">
            {stages.map(([a, n]) => (
              <li key={a} className="flex flex-col items-center gap-1 text-center text-xs font-bold">
                <span
                  className={`grid h-12 w-12 place-items-center whitespace-nowrap rounded-full text-[11px] font-extrabold ${
                    a === f.kid.ageBand ? 'bg-rose text-white ring-4 ring-white shadow-rose' : 'bg-white/80'
                  }`}
                >
                  {a}
                </span>
                {n}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex w-full flex-col gap-3 xl:max-w-[440px]">
          {fanItems.length > 0 ? (
            <div className="flex h-[136px] items-end justify-center">
              {fanItems.map((k, idx) => {
                const mid = (fanItems.length - 1) / 2;
                const rot = `${(idx - mid) * 8}deg`;
                const dy = `${Math.abs(idx - mid) * 8}px`;
                return (
                  <span
                    key={k}
                    className="-mx-3.5 h-[124px] w-[88px] overflow-hidden rounded-[4px_10px_10px_4px] border-[3px] border-white shadow-[0_14px_26px_rgba(61,44,74,.22)]"
                    style={{ background: PRODUCTS[k].bg, transform: `rotate(${rot}) translateY(${dy})` }}
                  >
                    <Cover src={getCatalogProduct(k)?.imageUrl || PRODUCTS[k].cover} />
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="flex h-[136px] items-end justify-center gap-2.5">
              {[
                { label: 'Her first book', h: '112px' },
                { label: 'A course', h: '130px' },
                { label: 'A workbook', h: '104px' },
              ].map((g) => (
                <span
                  key={g.label}
                  className="grid w-[78px] place-items-center rounded-[6px_12px_12px_6px] border-2 border-dashed border-lav-mid bg-white/60 p-1.5 text-center text-[11px] font-extrabold text-lav-deep"
                  style={{ height: g.h }}
                >
                  {g.label}
                </span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              [String(w.balance), 'petals'],
              [String(badges), 'shared badges'],
              [`${daysThisWeek}d`, 'this week'],
              [String(shelf.length), 'on her shelf'],
            ].map(([v, k]) => (
              <div key={k} className="rounded-2xl bg-white/80 p-3 text-center">
                <strong className="block text-2xl">{v}</strong>
                <span className="text-xs font-bold text-muted2">{k}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
