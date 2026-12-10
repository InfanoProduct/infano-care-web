'use client';

import { useState } from 'react';
import { PRODUCTS, bestPriceFor, inr, offers, type ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Cover } from '@/components/ui/primitives';

type ShopTab = 'all' | 'bundles' | 'single';

export function Shop() {
  const f = useFamily();
  const [tab, setTab] = useState<ShopTab>('all');
  const targetBand = f.kid.ageBand === '6–8' ? '6–8' : '10–14';
  const allKeys = Object.keys(PRODUCTS) as ProductKey[];
  const keys = [
    ...allKeys.filter((k) => PRODUCTS[k].ageBand === targetBand),
    ...allKeys.filter((k) => PRODUCTS[k].ageBand !== targetBand),
  ];
  const bundles = offers(f.owned, f.kid.ageBand);

  const showBundles = tab === 'all' || tab === 'bundles';
  const showSingles = tab === 'all' || tab === 'single';

  return (
    <div className="flex flex-col gap-5">
      <div>
        <span className="font-display text-2xl font-bold text-rose">Shop inside your account</span>
        <h2 className="h-display text-[26px]">
          For {f.kid.name}{f.kid.age ? `, ${f.kid.age}` : ''}
        </h2>
        <p className="text-[13px] text-muted-plum">
          Anything you already own counts toward bundles.
        </p>
      </div>

      <div role="tablist" className="flex flex-wrap gap-1.5">
        {(
          [
            ['all', 'All'],
            ['bundles', 'Bundles'],
            ['single', 'Books & course'],
          ] as const
        ).map(([id, label]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`min-h-[40px] rounded-full px-3.5 text-[13px] font-extrabold transition ${
                active ? 'bg-ink text-white' : 'border border-line bg-white text-ink hover:bg-mist'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {showBundles &&
          bundles.map((o) => {
            const leadKey = o.items[0];
            const pLead = PRODUCTS[leadKey];
            const hasWas = o.pay < o.price + o.save;
            return (
              <article
                key={o.id}
                className="flex flex-col overflow-hidden rounded-[22px] border border-line bg-white"
              >
                <div className="flex flex-1 items-start gap-3 p-3.5">
                  <span
                    className="h-[86px] w-[64px] flex-none overflow-hidden rounded-lg shadow-[0_8px_14px_rgba(61,44,74,.15)]"
                    style={{ background: pLead.bg }}
                  >
                    <Cover src={pLead.cover} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-black"
                      style={{ background: '#FFF4C7', color: '#7A5A10' }}
                    >
                      {o.tag}
                    </span>
                    <strong className="mt-1 block font-display text-lg leading-tight">{o.name}</strong>
                    <span className="block text-[12.5px] text-muted-plum">
                      {o.items.map((k) => PRODUCTS[k].short).join(' + ')}
                    </span>
                    {o.credit > 0 && (
                      <span className="mt-1.5 block text-xs font-bold text-mint-ink">
                        {inr(o.credit)} already paid · credited automatically
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2.5 border-t border-line bg-paper px-3.5 py-2.5">
                  <span>
                    {hasWas && (
                      <s className="mr-1.5 text-[13px] text-[#9A8AA3]">{inr(o.price + o.save)}</s>
                    )}
                    <strong className="font-display text-[22px]">{inr(o.pay)}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn min-h-[44px] px-5 text-sm"
                    onClick={() => f.openPurchase(o.id)}
                  >
                    {o.credit > 0 ? 'Upgrade' : 'Get it'}
                  </button>
                </div>
              </article>
            );
          })}

        {showSingles &&
          keys.map((k) => {
            const p = PRODUCTS[k];
            const best = bestPriceFor(k, f.owned, f.kid.ageBand);
            const owned = f.has(k);
            return (
              <article
                key={k}
                className="flex flex-col overflow-hidden rounded-[22px] border border-line bg-white"
              >
                <div className="flex flex-1 items-start gap-3 p-3.5">
                  <span
                    className="h-[86px] w-[64px] flex-none overflow-hidden rounded-lg shadow-[0_8px_14px_rgba(61,44,74,.15)]"
                    style={{ background: p.bg }}
                  >
                    <Cover src={p.cover} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-black"
                        style={{ background: p.bg, color: p.ink }}
                      >
                        {p.kind === 'print' ? 'PRINTED' : 'DIGITAL'}
                      </span>
                      {k === 'bubble' && (
                        <span className="inline-block rounded-full bg-rose px-2.5 py-0.5 text-[11px] font-black text-white">
                          NEW
                        </span>
                      )}
                    </div>
                    <strong className="mt-1 block font-display text-lg leading-tight">{p.name}</strong>
                    <span className="block text-[12.5px] text-muted-plum">{p.sub}</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2.5 border-t border-line bg-paper px-3.5 py-2.5">
                  {owned ? (
                    <span className="text-sm font-extrabold text-mint-ink">
                      ✓ In her space · {p.where}
                    </span>
                  ) : (
                    <>
                      <span>
                        {best.pay < p.price && (
                          <s className="mr-1.5 text-[13px] text-[#9A8AA3]">{inr(p.price)}</s>
                        )}
                        <strong className="font-display text-[22px]">{inr(best.pay)}</strong>
                      </span>
                      <button
                        type="button"
                        className="btn min-h-[44px] px-5 text-sm"
                        onClick={() => f.openPurchase(best.viaBundle?.id || k)}
                      >
                        Get it
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
      </div>

      <p className="text-center text-xs text-muted2">
        Prices are final, in ₹. Free delivery over ₹999. Digital: 7-day refund. Print: return unopened within 7 days.
      </p>
    </div>
  );
}
