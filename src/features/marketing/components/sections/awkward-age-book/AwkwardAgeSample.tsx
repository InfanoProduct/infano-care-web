'use client';

import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/features/awkward-age/reader/sound';
import { SAMPLE_TABS } from './awkward-age-data';

const BOOK_SAMPLE_SPREADS: Array<[string, string]> = [
  ['/book/Page-1.png', '/book/Page-2.png'],
  ['/book/page-3.png', '/book/Page-4.png'],
  ['/book/Page-5.png', '/book/Page-6.png'],
  ['/book/Page-7.png', '/book/last_page.png'],
];

const WORKBOOK_SAMPLE_SPREADS: Array<[string, string]> = [
  [
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952570/infano-assets/1-Gigi-Field-Guide-21x27-00-Front-Cover_qpkhza.png',
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952570/infano-assets/2-Gigi-Field-Guide-21x27-Page-002-How-to-use_kpp2kp.png',
  ],
  [
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952569/infano-assets/3-Gigi-Field-Guide-21x27-Page-009-Calm-Quest_zk9dvx.png',
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952571/infano-assets/4-Gigi-Field-Guide-21x27-Page-011-Myth-or-Fact_eklea8.png',
  ],
  [
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952568/infano-assets/5-Gigi-Field-Guide-21x27-Page-018-My-Bubble-Map_jywlc4.png',
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952567/infano-assets/6-Gigi-Field-Guide-21x27-Page-020-Heart-to-Heart-Crossword_z9yapq.png',
  ],
  [
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952567/infano-assets/6-Gigi-Field-Guide-21x27-Page-020-Heart-to-Heart-Crossword_z9yapq.png',
    'https://res.cloudinary.com/dhg6sjxug/image/upload/v1792952570/infano-assets/8-Gigi-Field-Guide-21x27-Page-106-Sticker-Sheet_fzmcro.png',
  ],
];

interface AwkwardAgeSampleProps {
  tab: number;
  pg: number;
  onSelectTab: (tab: number) => void;
  onPrevPg: () => void;
  onNextPg: () => void;
}

export function AwkwardAgeSample({
  tab,
  pg,
  onSelectTab,
  onPrevPg,
  onNextPg,
}: AwkwardAgeSampleProps) {
  const spreads = tab === 0 ? BOOK_SAMPLE_SPREADS : WORKBOOK_SAMPLE_SPREADS;
  const safePg = Math.max(0, Math.min(pg, spreads.length - 1));
  const total = SAMPLE_TABS[tab][1];

  const [flip, setFlip] = useState<{
    dir: 1 | -1;
    frontSrc: string;
    backSrc: string;
    underLeftSrc: string;
    underRightSrc: string;
    turned: boolean;
  } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const triggerFlip = (dir: 1 | -1) => {
    if (flip) return;
    const targetPg = safePg + dir;
    if (targetPg < 0 || targetPg >= spreads.length) return;

    const [curL, curR] = spreads[safePg];
    const [nxtL, nxtR] = spreads[targetPg];

    soundEngine.unlock();
    soundEngine.page();

    setFlip({
      dir,
      frontSrc: dir === 1 ? curR : nxtR,
      backSrc: dir === 1 ? nxtL : curL,
      underLeftSrc: dir === 1 ? curL : nxtL,
      underRightSrc: dir === 1 ? nxtR : curR,
      turned: false,
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlip((prev) => (prev ? { ...prev, turned: true } : null));
      });
    });

    timerRef.current = setTimeout(() => {
      if (dir === 1) onNextPg();
      else onPrevPg();
      setFlip(null);
    }, 520);
  };

  const [curLeft, curRight] = spreads[safePg];
  const leftSrc = flip ? flip.underLeftSrc : curLeft;
  const rightSrc = flip ? flip.underRightSrc : curRight;

  const label = `${tab === 0 ? 'Gigi: The Awkward Age' : 'Gigi’s Field Guide workbook'} · pages ${
    safePg * 2 + 1
  }–${safePg * 2 + 2} of ${total}`;

  return (
    <section className="relative overflow-hidden bg-[#E3DAF5] py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[66%] top-[55%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[46%] top-[39%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[90%] top-[92%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[14%] top-[5%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <div id="sample" className="scroll-mt-24" />
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Read a few pages free</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Look inside before you buy
          </h2>
        </div>

        <div className="flex flex-col items-center gap-[18px]">
          <div
            role="tablist"
            aria-label="Sample"
            className="inline-flex gap-1.5 bg-white border border-[#F1E4E8] rounded-full p-1.5 shadow-xs"
          >
            {SAMPLE_TABS.map(([tLabel, tPages], idx) => {
              const on = tab === idx;
              return (
                <button
                  key={tLabel}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => {
                    if (!flip) onSelectTab(idx);
                  }}
                  className={`min-h-[46px] px-5 rounded-full border-none font-extrabold transition-colors cursor-pointer ${
                    on ? 'bg-[#3D2C4A] text-white' : 'bg-transparent text-[#3D2C4A]'
                  }`}
                >
                  {tLabel} · {tPages} pages
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 sm:gap-[18px] w-full justify-center">
            <button
              type="button"
              disabled={safePg === 0 || Boolean(flip)}
              onClick={() => triggerFlip(-1)}
              aria-label="Previous page"
              className="flex-none w-11 h-11 sm:w-14 sm:h-14 rounded-full border-none bg-white shadow-[0_8px_20px_rgba(61,44,74,0.14)] text-[24px] font-black text-[#3D2C4A] disabled:opacity-35 cursor-pointer transition-transform hover:scale-105"
            >
              ‹
            </button>

            {/* 3D Tactile Book Shell */}
            <div
              className="relative p-[6px] sm:p-[10px] rounded-[14px] bg-gradient-to-b from-[#4E395E] to-[#362544] shadow-[0_32px_64px_-14px_rgba(45,28,60,0.45)]"
              style={{ perspective: '2200px' }}
            >
              {/* Stacked Paper Edges */}
              <div
                className="relative flex rounded-[8px] bg-[#F7F1E5] shadow-[inset_0_0_0_1px_rgba(61,44,74,0.08)]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Left Paper Stack */}
                <span
                  aria-hidden="true"
                  className="hidden sm:block w-[7px] bg-[repeating-linear-gradient(90deg,#EFE7D6_0_1px,#FDFBF6_1px_2px)] rounded-l-[6px] border-r border-[#E2D6C1]"
                />

                {/* Book Spread Stage */}
                <div
                  className="relative flex"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Left Page */}
                  <button
                    type="button"
                    disabled={safePg === 0 || Boolean(flip)}
                    onClick={() => triggerFlip(-1)}
                    aria-label="Turn to previous spread"
                    className="group relative w-[40vw] max-w-[330px] aspect-[0.72] bg-[#FFFDF9] overflow-hidden border-0 p-0 text-left cursor-pointer disabled:cursor-default"
                  >
                    <img
                      src={leftSrc}
                      alt={`${tab === 0 ? 'Book' : 'Workbook'} sample left page`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 right-0 w-[26px] pointer-events-none"
                      style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.16))' }}
                    />
                  </button>

                  {/* Right Page */}
                  <button
                    type="button"
                    disabled={safePg >= spreads.length - 1 || Boolean(flip)}
                    onClick={() => triggerFlip(1)}
                    aria-label="Turn to next spread"
                    className="group relative w-[40vw] max-w-[330px] aspect-[0.72] bg-[#FFFDF9] overflow-hidden border-0 p-0 text-left cursor-pointer disabled:cursor-default"
                  >
                    <img
                      src={rightSrc}
                      alt={`${tab === 0 ? 'Book' : 'Workbook'} sample right page`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[26px] pointer-events-none"
                      style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.14), rgba(0,0,0,0))' }}
                    />
                    {/* Page curl hint on hover */}
                    {safePg < spreads.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 w-0 h-0 group-hover:w-8 group-hover:h-8 transition-all duration-200 pointer-events-none"
                        style={{
                          background: 'linear-gradient(315deg, #EFE8F4 0 50%, #D9CDE6 50%, #FFF 100%)',
                          boxShadow: '-3px -3px 8px rgba(0,0,0,0.18)',
                          borderTopLeftRadius: '4px',
                        }}
                      />
                    )}
                  </button>

                  {/* Center Spine Crease */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-black/15 z-10"
                  />

                  {/* Animated 3D Turning Leaf */}
                  {flip && (
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-1/2 z-20"
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        transition: 'transform 520ms cubic-bezier(0.645, 0.045, 0.355, 1)',
                        transform:
                          flip.dir === 1
                            ? flip.turned
                              ? 'rotateY(-180deg)'
                              : 'rotateY(0deg)'
                            : flip.turned
                            ? 'rotateY(0deg)'
                            : 'rotateY(-180deg)',
                      }}
                    >
                      {/* Front of leaf */}
                      <div
                        className="absolute inset-0 overflow-hidden bg-[#FFFDF9]"
                        style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                      >
                        <img src={flip.frontSrc} alt="" className="w-full h-full object-cover" />
                        <span
                          className="absolute inset-y-0 left-0 w-[26px]"
                          style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.14), rgba(0,0,0,0))' }}
                        />
                      </div>

                      {/* Back of leaf */}
                      <div
                        className="absolute inset-0 overflow-hidden bg-[#FFFDF9]"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                      >
                        <img src={flip.backSrc} alt="" className="w-full h-full object-cover" />
                        <span
                          className="absolute inset-y-0 right-0 w-[26px]"
                          style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.16))' }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Paper Stack */}
                <span
                  aria-hidden="true"
                  className="hidden sm:block w-[7px] bg-[repeating-linear-gradient(90deg,#FDFBF6_0_1px,#EFE7D6_1px_2px)] rounded-r-[6px] border-l border-[#E2D6C1]"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={safePg >= spreads.length - 1 || Boolean(flip)}
              onClick={() => triggerFlip(1)}
              aria-label="Next page"
              className="flex-none w-11 h-11 sm:w-14 sm:h-14 rounded-full border-none bg-white shadow-[0_8px_20px_rgba(61,44,74,0.14)] text-[24px] font-black text-[#3D2C4A] disabled:opacity-35 cursor-pointer transition-transform hover:scale-105"
            >
              ›
            </button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="font-extrabold text-[#6E5B7A]">{label}</span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {spreads.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i === safePg ? 'w-6 bg-[#3D2C4A]' : 'w-2 bg-[#3D2C4A]/25'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#6E5B7A]/80">
              Tip: tap either page or use the arrows to flip
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
