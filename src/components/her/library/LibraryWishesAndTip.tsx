'use client';

import { useFamily } from '@/components/shell/family-context';
import { PRODUCTS, type ProductKey } from '@/lib/catalog';
import { Cover, GigiTip } from '@/components/ui/primitives';

const LIBRARY_KEYS: ProductKey[] = ['ebook', 'book', 'wb', 'bubble'];

export function LibraryWishesAndTip() {
  const f = useFamily();
  const targetBand = f.kid.ageBand === '6–8' ? '6–8' : '10–14';
  const unowned = LIBRARY_KEYS.filter(
    (k) => PRODUCTS[k].ageBand === targetBand && !f.has(k)
  );

  return (
    <div className="flex flex-col gap-4">
      {unowned.length > 0 && (
        <section className="flex flex-col gap-3 rounded-[28px] border-2 border-dashed border-line2 bg-paper p-5">
          <h2 className="h-display text-[21px]">Books I’d love one day</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3">
            {unowned.map((k) => {
              const p = PRODUCTS[k];
              const wished = f.wishes.includes(k);
              return (
                <div key={k} className="flex items-center gap-3 rounded-[20px] bg-white p-3">
                  <span className="h-[72px] w-[52px] flex-none overflow-hidden rounded-[3px_6px_6px_3px] opacity-85">
                    <Cover src={p.cover} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block text-sm">{p.name}</strong>
                    <span className="block text-xs text-muted2">{p.sub}</span>
                  </span>
                  <button
                    type="button"
                    aria-pressed={wished}
                    onClick={() => {
                      if (!wished) {
                        f.toggleWish(k);
                        f.say('Wish sent! A grown-up will see it in their space.');
                      }
                    }}
                    className={`min-h-[44px] flex-none rounded-full px-3 text-xs font-extrabold transition ${
                      wished ? 'bg-rose text-white' : 'bg-rose-blush text-rose-deep'
                    }`}
                  >
                    {wished ? '♥ Wish sent' : '♡ I’d love this'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <GigiTip>
        Every chapter and activity you finish in your books adds petals and new flowers to your Bloom Garden.
      </GigiTip>
    </div>
  );
}
