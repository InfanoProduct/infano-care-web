'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useShopProducts, formatInrLive } from '@/hooks/use-shop-products';
import { JOURNEY_STAGES } from './home-data';

export function HomeChapterTwoStagesSection() {
  const [activeIndex, setActiveIndex] = useState(2); // Default: The Awkward Age (10–14)
  const { getPrice } = useShopProducts();
  const stage = JOURNEY_STAGES[activeIndex] ?? JOURNEY_STAGES[2];

  return (
    <section className="relative overflow-hidden py-24 bg-transparent">
      {/* Decorative SVG accents */}
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="pointer-events-none absolute left-[1%] top-[62%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#C2456A" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="pointer-events-none absolute left-[91%] top-[19%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#C2456A" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="pointer-events-none absolute left-[17%] top-[31%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#2F7F62" />
      </svg>

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 flex flex-col gap-9">
        <div className="hm-rv max-w-[760px] mx-auto text-center">
          <div className="font-hand text-[28px] text-[#C2456A]">Chapter two: her journey</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
            One brand for every stage of growing up.
          </h2>
          <p className="m-0 text-[18px] text-[#5E4B6B]">
            Tap an age. See what she wonders, what you wonder, and how Infano helps.
          </p>
        </div>

        {/* Dashed Wave Timeline Selector */}
        <div className="hm-rv relative">
          <svg
            className="hidden md:block pointer-events-none absolute left-0 top-2.5"
            aria-hidden="true"
            width="100%"
            height="120"
            viewBox="0 0 1000 120"
            preserveAspectRatio="none"
          >
            <path
              className="hm-dash"
              d="M167 70 C 180 0, 300 120, 500 60 S 820 0, 833 70"
              fill="none"
              stroke="#E9DDE6"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative grid grid-cols-3 gap-3">
            {JOURNEY_STAGES.map((item, i) => {
              const isSelected = i === activeIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-pressed={isSelected}
                  style={{ '--mt': item.mtDesktop } as React.CSSProperties}
                  className="flex flex-col items-center gap-2 border-none bg-transparent p-0 min-h-[140px] md:min-h-[150px] text-[#3D2C4A] cursor-pointer md:mt-[var(--mt)]"
                >
                  <span
                    style={{
                      width: isSelected ? '110px' : '84px',
                      height: isSelected ? '110px' : '84px',
                      background: item.bg,
                      color: item.ink,
                      boxShadow: isSelected
                        ? `0 0 0 6px ${item.deep}, 0 18px 36px rgba(61,44,74,0.2)`
                        : '0 10px 22px rgba(61,44,74,0.1)',
                    }}
                    className="rounded-full border-[5px] border-white grid place-items-center font-fraunces font-black text-[22px] transition-all duration-300 ease-[cubic-bezier(0.2,1.3,0.4,1)]"
                  >
                    {item.ages}
                  </span>
                  <strong className="text-[16px] sm:text-[17px]">{item.name}</strong>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Card */}
        <div
          key={stage.key}
          style={{ background: stage.bg }}
          className="hm-fade grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] rounded-[36px] overflow-hidden shadow-[0_28px_60px_rgba(61,44,74,0.12)]"
        >
          <div className="relative min-h-[300px] sm:min-h-[420px]">
            <img
              src={stage.imageSrc}
              alt={stage.imageAlt}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <span
              style={{ color: stage.ink }}
              className="absolute left-[18px] top-[18px] bg-white rounded-full px-3.5 py-1.5 font-black text-[13px] tracking-[0.08em]"
            >
              AGES {stage.ages}
            </span>
          </div>

          <div className="p-6 sm:p-[34px] flex flex-col gap-3.5">
            <h3 className="m-0 text-[34px] sm:text-[40px] leading-[1.05] text-[#3D2C4A]">
              {stage.name}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-white rounded-[20px_20px_20px_6px] px-3.5 py-3">
                <span className="text-[11px] font-black tracking-[0.1em] text-[#A8365A]">
                  SHE WONDERS
                </span>
                <p className="mt-0.5 mb-0 font-extrabold text-[#3D2C4A]">
                  “{stage.herQuestion}”
                </p>
              </div>
              <div className="bg-[#2E2240] text-white rounded-[20px_20px_6px_20px] px-3.5 py-3">
                <span className="text-[11px] font-black tracking-[0.1em] text-[#F4A3B4]">
                  YOU WONDER
                </span>
                <p className="mt-0.5 mb-0 font-extrabold">“{stage.youQuestion}”</p>
              </div>
            </div>

            <p className="m-0 text-[17px] text-[#3D2C4A]">
              <span className="font-hand text-[24px]" style={{ color: stage.ink }}>
                Infano answers:
              </span>{' '}
              {stage.answer}
            </p>

            <div className="flex flex-col gap-2">
              {stage.products.map((prod) => {
                const livePrice = 'slug' in prod && prod.slug ? getPrice(prod.slug) : null;
                const priceLabel = formatInrLive(livePrice);
                return (
                  <Link
                    key={prod.title}
                    href={prod.href}
                    className="hm-lift2 flex justify-between items-center gap-2.5 bg-white/85 rounded-[16px] px-4 py-3 no-underline text-[#3D2C4A] min-h-[52px]"
                  >
                    <span>
                      <strong className="block">{prod.title}</strong>
                      <span className="text-[13px] text-[#5E4B6B]">
                        {priceLabel ? `${priceLabel} · ${prod.subtitle}` : prod.subtitle}
                      </span>
                    </span>
                    <span className="font-black text-lg" style={{ color: stage.ink }}>
                      →
                    </span>
                  </Link>
                );
              })}
            </div>

            <div className="flex gap-2.5 mt-1 items-center">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) => (prev + JOURNEY_STAGES.length - 1) % JOURNEY_STAGES.length
                  )
                }
                aria-label="Previous stage"
                className="w-12 h-12 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[20px] font-black text-[#3D2C4A] cursor-pointer hover:bg-[#3D2C4A]/5 transition-colors"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % JOURNEY_STAGES.length)}
                aria-label="Next stage"
                className="w-12 h-12 rounded-full border-none bg-[#3D2C4A] text-white text-[20px] font-black cursor-pointer hover:bg-[#231832] transition-colors"
              >
                ›
              </button>
              <span className="text-[14px] font-bold text-[#5E4B6B]">
                Stage {activeIndex + 1} of {JOURNEY_STAGES.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
