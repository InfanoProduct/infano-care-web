'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Product } from '@/services/shop.service';
import { ReserveProductModal, type ReserveProductTarget } from '@/components/shop/ReserveProductModal';
import { STAGES, formatInr } from './parents-data';

interface ParentsAgeSelectorProps {
  backendProducts: Product[];
  addedIds: Record<string, boolean>;
  reservedIds: Record<string, boolean>;
  onAddProduct: (product: Product) => void;
  onReserveItem?: (id: string, title: string, phone: string) => Promise<void> | void;
  onOpenCart: () => void;
}

export function ParentsAgeSelector({
  backendProducts,
  addedIds,
  reservedIds,
  onAddProduct,
  onOpenCart,
}: ParentsAgeSelectorProps) {
  const searchParams = useSearchParams();
  const stageParam = searchParams.get('stage');
  const [selectedIdx, setSelectedIdx] = useState(() => {
    if (stageParam) {
      const idx = STAGES.findIndex((s) => String(s.n) === stageParam);
      if (idx >= 0) return idx;
    }
    return 2; // Default: Stage 3 (The Awkward Age 10-14)
  });

  useEffect(() => {
    if (!stageParam) return;
    const idx = STAGES.findIndex((s) => String(s.n) === stageParam);
    if (idx >= 0) {
      setSelectedIdx(idx);
    }
  }, [stageParam]);
  const [reserveTarget, setReserveTarget] = useState<ReserveProductTarget | null>(null);
  const [localReserved, setLocalReserved] = useState<Record<string, boolean>>({});

  const cur = STAGES[selectedIdx] ?? STAGES[STAGES.length - 1];

  const productBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of backendProducts) {
      if (p.slug) map.set(p.slug, p);
    }
    return map;
  }, [backendProducts]);

  return (
    <section id="age" className="bg-white py-[72px]" aria-labelledby="age-selector-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Shop by her age</div>
          <h2
            id="age-selector-title"
            className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
          >
            Tap her age. See what helps right now.
          </h2>
          <p className="m-0 text-[18px] text-[#5E4B6B]">
            Everything is written for one age band, and we never stretch a book beyond it.
          </p>
        </div>

        <div className="flex flex-col gap-[18px]">
          {/* Proportional Stage Tabs with 6-14 Age Ruler */}
          <div
            role="tablist"
            aria-label="Her age"
            className="relative flex flex-wrap md:flex-nowrap gap-2 pt-[34px]"
          >
            <div
              aria-hidden="true"
              className="hidden md:flex absolute left-0 right-0 top-0 h-[26px] justify-between text-[13px] font-extrabold text-[#6E5B7A]"
            >
              <span>6</span>
              <span>8</span>
              <span>10</span>
              <span>12</span>
              <span>14</span>
            </div>

            {STAGES.map((st, idx) => {
              const sel = selectedIdx === idx;
              return (
                <button
                  key={st.n}
                  type="button"
                  role="tab"
                  aria-selected={sel}
                  onClick={() => {
                    setSelectedIdx(idx);
                  }}
                  className="min-w-[140px] md:min-w-0 min-h-[92px] rounded-[20px] py-2.5 px-3.5 text-left transition-all"
                  style={{
                    flex: `${st.flex} 1 0`,
                    color: st.ink,
                    background: st.bg,
                    border: sel ? '3px solid #3D2C4A' : '3px solid transparent',
                    boxShadow: sel ? '0 10px 22px rgba(61,44,74,.16)' : 'none',
                  }}
                >
                  <span className="block text-[12px] font-black tracking-[0.08em]">
                    AGES {st.ages}
                  </span>
                  <span className="block font-['Fraunces',Georgia,serif] font-extrabold text-[clamp(16px,1.8vw,22px)] leading-[1.1]">
                    {st.name}
                  </span>
                  <span className="block text-[12px] font-extrabold mt-1">{st.status}</span>
                </button>
              );
            })}
          </div>

          {/* Stage Details Card */}
          <div
            key={cur.n}
            role="tabpanel"
            className="pop rounded-[30px] p-7 grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-[26px] items-center"
            style={{ background: cur.bg }}
          >
            <div className="flex flex-col gap-3">
              <span
                className="text-[13px] font-black tracking-[0.1em]"
                style={{ color: cur.ink }}
              >
                STAGE {cur.n} &middot; AGES {cur.ages}
              </span>
              <h3 className="m-0 text-[clamp(26px,3vw,36px)] leading-[1.1] font-black text-[#3D2C4A]">
                {cur.tag}
              </h3>
              <div className="flex flex-wrap gap-2">
                {cur.qs.map((q) => (
                  <span
                    key={q}
                    className="bg-white rounded-[18px_18px_18px_4px] py-2 px-3.5 font-bold text-[15px] text-[#3D2C4A]"
                  >
                    &ldquo;{q}&rdquo;
                  </span>
                ))}
              </div>
              <Link
                href={cur.href}
                className="min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 self-start hover:bg-[#a8365a] transition-colors"
              >
                Explore {cur.name}
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              {cur.items.map((item) => {
                if (item.kind === 'reserve') {
                  const isReserved = Boolean(reservedIds[item.id] || localReserved[item.id]);
                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-[18px] py-3 px-3.5 flex gap-3.5 items-center"
                    >
                      <div
                        className="book w-[46px] h-[60px] shrink-0"
                        style={{ background: item.bg, padding: '6px' }}
                      />
                      <div className="flex-1 min-w-0">
                        <strong className="block text-[15px] leading-[1.25] text-[#3D2C4A]">
                          {item.title}
                        </strong>
                        <span className="text-[13px] text-[#6E5B7A]">{item.meta}</span>
                      </div>
                      {isReserved ? (
                        <span className="rounded-full bg-[#D4EFE4] px-3 py-1 text-[12px] font-extrabold text-[#14523E] whitespace-nowrap">
                          Reserved ✓
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setReserveTarget({
                              id: item.id,
                              title: item.title,
                              subtitle: item.meta,
                            })
                          }
                          className="rounded-full border-[1.5px] border-[#3D2C4A] bg-white px-3.5 py-1.5 text-[13px] font-extrabold text-[#3D2C4A] hover:bg-[#FDEFF0] transition-colors whitespace-nowrap"
                        >
                          Reserve
                        </button>
                      )}
                    </div>
                  );
                }

                const dbProduct = productBySlug.get(item.slug);
                if (!dbProduct) {
                  return (
                    <div
                      key={item.slug}
                      className="bg-white/80 rounded-[18px] py-3 px-3.5 flex gap-3.5 items-center animate-pulse"
                    >
                      <div className="w-[46px] h-[60px] rounded-[8px] bg-[#E9DDE6] shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-3/4 rounded bg-[#E9DDE6]" />
                        <div className="h-3 w-1/2 rounded bg-[#F1E4E8]" />
                      </div>
                      <div className="h-5 w-12 rounded bg-[#E9DDE6]" />
                    </div>
                  );
                }

                const isAdded = Boolean(addedIds[dbProduct.id] || addedIds[item.slug]);
                const detailHref = dbProduct.landingPageUrl || `/products/${item.slug}`;
                const comboCoverImages =
                  dbProduct.type === 'COMBO' && dbProduct.bundleItems?.length
                    ? dbProduct.bundleItems
                        .map((b) => productBySlug.get(b.slug)?.imageUrl)
                        .filter((url): url is string => Boolean(url))
                    : [];

                return (
                  <div
                    key={dbProduct.id}
                    className="bg-white rounded-[18px] py-3 px-3.5 flex gap-3.5 items-center"
                  >
                    <Link
                      href={detailHref}
                      className="w-[56px] h-[60px] rounded-[8px] overflow-hidden bg-[#F6F1F4] shrink-0 flex items-center justify-center relative"
                    >
                      {comboCoverImages.length >= 2 ? (
                        <div className="flex items-end justify-center w-full h-full p-1">
                          {comboCoverImages.slice(0, 3).map((src, idx) => (
                            <img
                              key={src}
                              src={src}
                              alt={dbProduct.title}
                              className="w-[26px] h-[44px] object-cover object-top rounded-[3px] shadow-sm border border-white"
                              style={{
                                marginLeft: idx === 0 ? 0 : '-10px',
                                transform: `rotate(${idx === 0 ? -6 : idx === 1 ? 4 : 8}deg)`,
                              }}
                            />
                          ))}
                        </div>
                      ) : dbProduct.imageUrl ? (
                        <img
                          src={dbProduct.imageUrl}
                          alt={dbProduct.title}
                          className="w-full h-full object-cover object-top block"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#E3DAF5]" />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={detailHref}
                        className="block text-[15px] font-bold leading-[1.25] text-[#3D2C4A] no-underline hover:text-[#C2456A]"
                      >
                        {dbProduct.title}
                      </Link>
                      {dbProduct.subtitle && (
                        <span className="block text-[13px] text-[#6E5B7A] truncate">
                          {dbProduct.subtitle}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-black whitespace-nowrap text-[#3D2C4A]">
                        {formatInr(dbProduct.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => (isAdded ? onOpenCart() : onAddProduct(dbProduct))}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold text-white transition-colors ${
                          isAdded
                            ? 'bg-[#2F7F62]'
                            : 'bg-[#C2456A] hover:bg-[#a8365a]'
                        }`}
                      >
                        {isAdded ? 'In cart' : 'Add'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <ReserveProductModal
        target={reserveTarget}
        onClose={() => setReserveTarget(null)}
        onReserved={(id) => setLocalReserved((prev) => ({ ...prev, [id]: true }))}
      />
    </section>
  );
}
