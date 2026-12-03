'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ShopService, type Product } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';
import {
  ReserveProductModal,
  type ReserveProductTarget,
} from '@/components/shop/ReserveProductModal';
import {
  FALLBACK_STAGE_PRODUCTS,
  IMG_BASE,
  QUIZ_QUESTIONS,
  STAGES,
  formatInr,
} from './parents-data';
import './parents.css';

interface QuizAnswers {
  age?: string;
  mind?: string[];
  period?: string;
  who?: string;
}

interface ParentsQuizPageProps {
  initialProducts?: Product[];
}

export function ParentsQuizPage({ initialProducts }: ParentsQuizPageProps = {}) {
  const { items: cartItems, addItem, openCart } = useCartStore();
  const [backendProducts, setBackendProducts] = useState<Product[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : FALLBACK_STAGE_PRODUCTS
  );
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [reserveTarget, setReserveTarget] = useState<ReserveProductTarget | null>(null);
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      ShopService.seedProductsCache(initialProducts);
    }
    let active = true;
    ShopService.getProducts()
      .then((res) => {
        if (active && Array.isArray(res) && res.length > 0) {
          setBackendProducts(res);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialProducts]);

  const backendBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of backendProducts) {
      if (p.slug) map.set(p.slug, p);
    }
    return map;
  }, [backendProducts]);

  const addedIds = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const c of cartItems) {
      map[c.productId] = true;
      map[c.slug] = true;
    }
    return map;
  }, [cartItems]);

  const q = QUIZ_QUESTIONS[Math.min(step, 3)];
  const val = answers[q.k];
  const isOptSelected = (opt: string) =>
    q.multi ? (answers.mind ?? []).includes(opt) : val === opt;
  const canProceed = q.multi ? (answers.mind ?? []).length > 0 : Boolean(val);

  const pickOpt = (opt: string) => {
    if (q.multi) {
      setAnswers((prev) => {
        const cur = prev.mind ?? [];
        return {
          ...prev,
          mind: cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt],
        };
      });
    } else {
      setAnswers((prev) => ({ ...prev, [q.k]: opt }));
    }
  };

  const resultData = useMemo(() => {
    const age = parseInt(answers.age || '11', 10);
    const mind = answers.mind ?? [];
    const gift = answers.who === 'A gift';
    const stg = (age <= 7 ? 1 : age <= 9 ? 2 : 3) as 1 | 2 | 3;
    const stage = STAGES.find((s) => s.n === stg) ?? STAGES[2];

    let why = '';
    let pickTitle = 'Products for her age';
    let cta = `Explore ${stage.name}`;
    let href = stage.href;

    if (stg === 1) {
      why = `At ${age}, the most useful talk is about her body belonging to her: safe touch, secrets and who to tell.`;
    } else if (stg === 2) {
      why = `At ${age}, bodies start to change. Reserve the Getting Ready titles free and pay only when they ship.`;
      pickTitle = 'Reserve free, pay when it ships';
    } else {
      const deep =
        answers.period === 'Yes' ||
        mind.includes('Moods and feelings') ||
        mind.includes('First period');
      why = `At ${age}, periods, feelings and friendships all change at once. ${
        deep
          ? 'Gigi answers what she’s too shy to ask, and HerNext lets her start today.'
          : 'Gigi answers what she’s too shy to ask, in a book she’ll actually read.'
      }`;
      cta = 'Shop The Awkward Age';
      href = '/gigi-the-awkward-age-book';
    }

    return {
      stage,
      age,
      why,
      pickTitle,
      cta,
      href,
      isGift: gift && (stg === 1 || stg === 3),
    };
  }, [answers]);

  return (
    <div className="ps-wrap min-h-screen bg-[#FFFAF6] text-[#3D2C4A]">
      <section className="pt-12 pb-[72px]">
        <div className="max-w-[1100px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-9 items-start">
          {/* Left Sticky Column */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-[100px]">
            <div className="hand text-[30px] text-[#C2456A] leading-none">
              two minutes, four taps
            </div>
            <h1 className="m-0 font-black text-[clamp(38px,5vw,60px)] leading-[1.05] text-[#3D2C4A]">
              Find her stage
            </h1>
            <p className="m-0 text-[18px] text-[#4A3A57] leading-[1.6]">
              Tell us a little about her. We&rsquo;ll show you what helps at her age, and what to
              wait for. We don&rsquo;t store any of this.
            </p>

            {/* Three Tilted Real Product Covers */}
            <div className="flex gap-3.5 items-end pt-2">
              <div
                className="tilt relative w-[124px] h-[102px] shrink-0 rounded-[12px] overflow-hidden bg-[#1E1530] p-[4px] shadow-[0_14px_28px_rgba(61,44,74,0.20)]"
                style={{ '--r': '-6deg' } as React.CSSProperties}
              >
                <img
                  src={`${IMG_BASE}/cover-bb.webp`}
                  alt="My Body, My Bubble"
                  className="w-full h-full object-cover rounded-[8px] block"
                />
              </div>

              <div
                className="tilt relative w-[108px] h-[148px] shrink-0 rounded-[4px_8px_8px_4px] overflow-hidden bg-[#1E1530] shadow-[0_14px_28px_rgba(61,44,74,0.22)]"
                style={{ '--r': '2deg' } as React.CSSProperties}
              >
                <img
                  src={`${IMG_BASE}/cover-aa.webp`}
                  alt="The Awkward Age Book"
                  className="w-full h-full object-cover object-top block"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.25) 3%, rgba(0,0,0,.1) 6%, rgba(0,0,0,0) 11%)',
                  }}
                />
              </div>

              <div
                className="tilt relative w-[104px] h-[134px] shrink-0 rounded-[4px_8px_8px_4px] overflow-hidden bg-[#1E1530] shadow-[0_14px_28px_rgba(61,44,74,0.20)]"
                style={{ '--r': '7deg' } as React.CSSProperties}
              >
                <img
                  src={`${IMG_BASE}/cover-fg.webp`}
                  alt="Gigi Field Guide Workbook"
                  className="w-full h-full object-cover object-top block"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.25) 3%, rgba(0,0,0,.1) 6%, rgba(0,0,0,0) 11%)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Quiz Card */}
          <div className="bg-white border border-[#F1E4E8] rounded-[26px] p-7 shadow-[0_24px_50px_rgba(61,44,74,0.10)] flex flex-col gap-[18px]">
            {/* 4-segment Progress Bar */}
            <div className="flex gap-1.5" aria-label="Progress">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="flex-1 h-2 rounded-full transition-colors"
                  style={{
                    background:
                      step > i || step >= 4
                        ? '#C2456A'
                        : step === i
                          ? '#F4A3B4'
                          : '#F6F1F4',
                  }}
                />
              ))}
            </div>

            {step < 4 ? (
              <div key={step} className="pop flex flex-col gap-4">
                <span className="text-[13px] font-black tracking-[0.1em] text-[#A8365A]">
                  QUESTION {step + 1} OF 4
                </span>
                <h2 className="m-0 text-[clamp(24px,2.8vw,32px)] leading-[1.15] font-black text-[#3D2C4A]">
                  {q.text}
                </h2>

                <div className="flex flex-wrap gap-2.5">
                  {q.opts.map((opt) => {
                    const selected = isOptSelected(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => pickOpt(opt)}
                        className={`min-h-[56px] min-w-[64px] px-[18px] rounded-[18px] font-extrabold text-[16px] transition-colors ${
                          selected
                            ? 'bg-[#3D2C4A] text-white border-none'
                            : 'border-[1.5px] border-[#E9DDE6] bg-white text-[#3D2C4A] hover:border-[#C2456A]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <span className="text-[14px] text-[#6E5B7A]">{q.help}</span>

                <div className="flex gap-2.5 justify-between">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className={`min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] inline-flex items-center justify-center ${
                      step > 0 ? 'visible' : 'invisible'
                    }`}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!canProceed}
                    onClick={() => canProceed && setStep((s) => s + 1)}
                    className={`min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] text-white font-extrabold text-[17px] inline-flex items-center justify-center gap-2 transition-opacity ${
                      canProceed ? 'opacity-100' : 'opacity-45 cursor-not-allowed'
                    }`}
                  >
                    {step === 3 ? 'See her stage' : 'Next'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="pop flex flex-col gap-4">
                <div
                  className="rounded-[24px] p-[22px] flex flex-col gap-2"
                  style={{ background: resultData.stage.bg }}
                >
                  <span
                    className="text-[13px] font-black tracking-[0.1em]"
                    style={{ color: resultData.stage.ink }}
                  >
                    HER STAGE &middot; AGES {resultData.stage.ages}
                  </span>
                  <h2 className="m-0 text-[clamp(30px,3.6vw,42px)] leading-[1.05] font-black text-[#3D2C4A]">
                    {resultData.stage.name}
                  </h2>
                  <p className="m-0 text-[16px] text-[#3D2C4A]">{resultData.why}</p>
                </div>

                <strong className="text-[18px] text-[#3D2C4A]">{resultData.pickTitle}</strong>

                <div className="flex flex-col gap-2.5">
                  {resultData.stage.items.map((item) => {
                    if (item.kind === 'reserve') {
                      const isReserved = Boolean(reservedIds[item.id]);
                      return (
                        <div
                          key={item.id}
                          className="border-[1.5px] border-[#E9DDE6] bg-white rounded-[18px] py-3 px-3.5 flex gap-3.5 items-center"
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

                    const dbProduct = backendBySlug.get(item.slug);
                    if (!dbProduct) {
                      return (
                        <div
                          key={item.slug}
                          className="border-[1.5px] border-[#E9DDE6] bg-white/80 rounded-[18px] py-3 px-3.5 flex gap-3.5 items-center animate-pulse"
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
                            .map((b) => backendBySlug.get(b.slug)?.imageUrl)
                            .filter((url): url is string => Boolean(url))
                        : [];

                    return (
                      <div
                        key={dbProduct.id}
                        className="border-[1.5px] border-[#E9DDE6] bg-white rounded-[18px] py-3 px-3.5 flex gap-3.5 items-center"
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
                            onClick={() => {
                              if (isAdded) {
                                openCart();
                              } else {
                                addItem(dbProduct, 1);
                                openCart();
                              }
                            }}
                            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold text-white transition-colors ${
                              isAdded ? 'bg-[#2F7F62]' : 'bg-[#C2456A] hover:bg-[#a8365a]'
                            }`}
                          >
                            {isAdded ? 'In cart' : 'Add'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {resultData.isGift && (
                  <div className="bg-[#FFF4C7] rounded-[16px] px-3.5 py-3 text-[15px] text-[#3D2C4A]">
                    Buying a gift? Add gift wrap and a &ldquo;Welcome to {resultData.age}&rdquo;
                    card, and we&rsquo;ll leave prices off the invoice.
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href={resultData.href}
                    className="min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 flex-1"
                  >
                    {resultData.cta}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(0);
                      setAnswers({});
                    }}
                    className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] inline-flex items-center justify-center"
                  >
                    Start again
                  </button>
                </div>

                <span className="text-[13px] text-[#6E5B7A]">
                  Every girl is different. If it turns out to be the wrong stage, swap it within 15
                  days.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      <ReserveProductModal
        target={reserveTarget}
        onClose={() => setReserveTarget(null)}
        onReserved={(id) => setReservedIds((prev) => ({ ...prev, [id]: true }))}
      />
    </div>
  );
}
