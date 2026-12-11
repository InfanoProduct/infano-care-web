'use client';

import Link from 'next/link';
import { useRegion } from '@/hooks/use-region';
import { FAQS, PEEK_PAGES, WHY_CARDS } from './mbb-promo-data';

interface MbbParentsAndBuyProps {
  price: number | null;
  mrp: number | null;
  busy: boolean;
  onBuy: () => void;
}

export function MbbParentsAndBuy({ price, mrp, busy, onBuy }: MbbParentsAndBuyProps) {
  const { getLocalizedLink } = useRegion();
  const marqueePages = PEEK_PAGES.concat(PEEK_PAGES);

  return (
    <>
      <section id="parents" aria-labelledby="par-h" className="relative overflow-hidden pt-[84px] pb-[70px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-[30px] px-[24px]">
          <div className="reveal relative flex flex-wrap items-stretch overflow-hidden rounded-[40px] bg-[#FCE6EF]">
            <div className="flex min-w-0 flex-[1_1_420px] flex-col justify-center gap-[14px] p-[40px]">
              <div className="hand text-[30px] text-[#E8574A]">for parents</div>
              <h2
                id="par-h"
                className="m-0 font-extrabold leading-[1.05]"
                style={{ fontSize: 'clamp(34px, 4.2cqi, 54px)' }}
              >
                The talk you’ve been putting off, made gentle
              </h2>
              <p
                className="m-0 text-[26px] font-bold text-[#5A4385]"
                style={{ fontFamily: "'Baloo 2', sans-serif" }}
              >
                “A child who is heard grows up brave.”
              </p>
            </div>
            <div className="relative min-h-[320px] min-w-0 flex-[1_1_420px]">
              <img
                src="/my-body-my-bubble/promo/mbb-familynight.webp"
                alt="Tara’s whole family on Family Bubble Night: Dadi with pakoras, Papa, Mumma, Kabir and Tara holding her Bubble Map"
                className="absolute inset-0 block h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(270px,1fr))] gap-[16px]">
            {WHY_CARDS.map(([title, desc, icon, bg, ink]) => (
              <article
                key={title}
                className="reveal lift flex flex-col gap-[8px] rounded-[28px] border border-[#F1E4E8] bg-white p-[24px]"
              >
                <span
                  className="grid h-[52px] w-[52px] place-items-center rounded-[16px]"
                  style={{ background: bg }}
                  aria-hidden="true"
                >
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={ink}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={icon} />
                  </svg>
                </span>
                <h3 className="m-0 text-[21px]">{title}</h3>
                <p className="m-0 text-[#4A3A57]">{desc}</p>
              </article>
            ))}
          </div>

          <div className="flex flex-col gap-[12px]">
            <span className="text-center text-[13px] font-black tracking-[.1em] text-[#6E5B7A]">
              PEEK INSIDE · REAL PAGES
            </span>
            <div className="marquee overflow-hidden rounded-[24px]">
              <div className="track flex w-max gap-[14px]">
                {marqueePages.map(([src, alt], i) => (
                  <img
                    key={`${src}-${i}`}
                    src={src}
                    alt={alt}
                    className="block h-[246px] w-[300px] rounded-[18px] object-cover"
                    style={{ boxShadow: '0 10px 22px rgba(61,44,74,.12)' }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="buy"
        aria-labelledby="buy-h"
        className="relative overflow-hidden py-[80px]"
        style={{ background: 'linear-gradient(160deg, #FFE9D6, #E6DDFA)' }}
      >
        <span aria-hidden="true" className="bub left-[10%] h-[40px] w-[40px]" style={{ animationDelay: '-3s' }} />
        <span aria-hidden="true" className="bub left-[84%] h-[28px] w-[28px]" style={{ animationDelay: '-8s' }} />

        <div className="relative mx-auto max-w-[1080px] px-[24px]">
          <div
            className="flex flex-wrap items-center gap-[36px] rounded-[44px] bg-white p-[36px]"
            style={{ boxShadow: '0 30px 70px rgba(61,44,74,.16)' }}
          >
            <div className="relative flex min-w-0 flex-[1_1_340px] justify-center">
              <div
                className="float aspect-[900/738] w-full max-w-[400px] rounded-[26px] bg-white p-[8px]"
                style={
                  {
                    '--r': '-4deg',
                    boxShadow: '0 28px 50px rgba(61,44,74,.3)',
                  } as React.CSSProperties
                }
              >
                <img
                  src="/my-body-my-bubble/promo/assets/ea67e7362e48b1404a7df317e1149139.webp"
                  alt="My Body, My Bubble book cover: Tara jumping inside a big rainbow bubble with Bubbli and Jugnu"
                  className="block h-full w-full rounded-[20px] object-cover"
                />
              </div>
              <img
                src="/my-body-my-bubble/promo/mbb-bubbli.webp"
                alt=""
                aria-hidden="true"
                className="bob absolute bottom-[-22px] right-[-14px] h-[84px] w-[84px] rounded-full border-4 border-white object-cover"
                style={{ boxShadow: '0 12px 24px rgba(61,44,74,.2)' }}
              />
              <img
                src="/my-body-my-bubble/promo/mbb-jugnu.webp"
                alt=""
                aria-hidden="true"
                className="bob b2 absolute left-[-14px] top-[-22px] h-[70px] w-[70px] rounded-full border-4 border-white object-cover"
                style={{ boxShadow: '0 0 0 8px rgba(242,181,68,.3)' }}
              />
            </div>

            <div className="flex min-w-0 flex-[2_1_400px] flex-col gap-[14px]">
              <div className="hand text-[30px] text-[#E8574A]">start her Brave Map today</div>
              <h2
                id="buy-h"
                className="m-0 font-extrabold leading-[1.05]"
                style={{ fontSize: 'clamp(32px, 3.8cqi, 48px)' }}
              >
                Everything in one eBook
              </h2>
              <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
                {[
                  '61 illustrated pages: 4 levels and a family finale',
                  '20+ games and activities, stickers and a Bubble Friend maker',
                  'Read-to-me narration in 22 character voices',
                  'Parent guide and talk-about-it questions',
                  'Works on phone, tablet and laptop',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-[10px]">
                    <span
                      aria-hidden="true"
                      className="mt-[2px] grid h-[24px] w-[24px] flex-none place-items-center rounded-full bg-[#D4EFE4] text-[13px] font-black text-[#14523E]"
                    >
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-[14px]">
                {price !== null && (
                  <span
                    className="text-[56px] font-extrabold leading-none text-[#E8574A]"
                    style={{ fontFamily: "'Baloo 2', sans-serif" }}
                  >
                    ₹{price}
                  </span>
                )}
                <span className="flex flex-col leading-[1.25]">
                  {mrp !== null && (
                    <span className="font-bold text-[#6E5B7A] line-through">₹{mrp}</span>
                  )}
                  <span className="stamp rounded-full bg-[#FFE08A] px-[10px] py-[2px] text-[13px] font-black text-[#5A2350]">
                    Launch offer
                  </span>
                </span>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={onBuy}
                className="shine relative flex min-h-[60px] items-center justify-center overflow-hidden rounded-full border-0 bg-[#E8574A] text-[18px] font-black text-white disabled:opacity-70"
                style={{ boxShadow: '0 8px 0 #B83A30' }}
              >
                {busy ? 'Opening checkout…' : price !== null ? `Get the eBook · ₹${price}` : 'Get the eBook'}
              </button>

              <span className="text-[14px] text-[#6E5B7A]">
                Instant browser access · 7-day refund guarantee ·{' '}
                <Link href={getLocalizedLink('/all-products')} className="font-bold text-[#A8365A]">
                  Browse all books &amp; courses
                </Link>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-h" className="pt-[72px] pb-[40px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-[26px] px-[24px]">
          <div className="text-center">
            <div className="hand text-[30px] text-[#E8574A]">questions parents ask</div>
            <h2
              id="faq-h"
              className="mt-[2px] mb-0 font-extrabold leading-[1.1]"
              style={{ fontSize: 'clamp(30px, 4cqi, 46px)' }}
            >
              Good to know
            </h2>
          </div>

          <div className="mx-auto flex w-full max-w-[860px] flex-col gap-[10px]">
            {FAQS.map((f) => (
              <details
                key={f.q}
                open={f.defaultOpen}
                className="rounded-[24px] border border-[#F1E4E8] bg-white px-[20px]"
              >
                <summary className="flex min-h-[60px] cursor-pointer items-center justify-between gap-[12px] text-[17px] font-extrabold">
                  {f.q}
                  <span
                    aria-hidden="true"
                    className="pm grid h-[30px] w-[30px] flex-none place-items-center rounded-full bg-[#FCE6EF]"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-0 mb-[18px] text-[#4A3A57]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
