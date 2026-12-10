'use client';

import { useFamily } from '@/components/shell/family-context';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { Cover, Icon, ICONS } from '@/components/ui/primitives';

export function HerExploreWishes() {
  const f = useFamily();
  const targetBand = f.kid.ageBand === '6–8' ? '6–8' : '10–14';
  const unowned = (Object.keys(PRODUCTS) as ProductKey[]).filter(
    (k) => PRODUCTS[k].ageBand === targetBand && !f.has(k)
  );

  if (!unowned.length) return null;

  return (
    <section className="rounded-[30px] border border-line bg-white p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="h-display text-2xl">Things you could explore</h2>
        <span className="text-[13px] text-muted2">Tap a heart and a grown-up gets your wish</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
        {unowned.map((k) => {
          const p = PRODUCTS[k];
          const wished = f.wishes.includes(k);
          return (
            <div
              key={k}
              className="flex flex-col gap-2 rounded-[22px] p-3"
              style={{ background: p.bg }}
            >
              <div className="relative h-[110px] overflow-hidden rounded-[14px] bg-white">
                <Cover src={p.cover} className="saturate-75" />
                <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-muted2">
                  <Icon d={ICONS.lock} size={14} />
                </span>
              </div>
              <strong className="text-sm leading-tight">{p.name}</strong>
              <span className="text-xs text-muted-plum">{p.sub}</span>
              <button
                type="button"
                aria-pressed={wished}
                onClick={() => {
                  if (!wished) {
                    f.toggleWish(k);
                    f.say('Wish sent! A grown-up will see it in their space.');
                  }
                }}
                className={`mt-auto min-h-[42px] rounded-full text-[13px] font-extrabold transition ${
                  wished ? 'bg-rose text-white' : 'bg-white text-rose-deep'
                }`}
              >
                {wished ? '♥ Wish sent' : '♡ I’d love this'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
