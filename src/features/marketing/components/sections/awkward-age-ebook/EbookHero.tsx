'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { EBOOK_OPTIONS, IMG_BASE, formatInr } from './awkward-age-ebook-data';

interface EbookHeroProps {
  opt: number;
  onSelectOpt: (idx: number) => void;
  ebookPrice: number | null;
  coursePrice: number | null;
  bundlePrice: number | null;
}

export function EbookHero({
  opt,
  onSelectOpt,
  ebookPrice,
  coursePrice,
  bundlePrice,
}: EbookHeroProps) {
  const cur = EBOOK_OPTIONS[opt];
  const curPrice = opt === 1 ? bundlePrice : ebookPrice;
  const bundleSave =
    ebookPrice !== null && coursePrice !== null && bundlePrice !== null
      ? ebookPrice + coursePrice - bundlePrice
      : null;

  return (
    <>
      <section className="relative overflow-hidden bg-[#FFFAF6] py-9">
        {/* Decorative floating shapes */}
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[1%] top-[62%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#A9CFEA" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[50%] top-[20%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
        </svg>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[17%] top-[16%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[91%] top-[19%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[94%] top-[6%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#A9CFEA" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="absolute left-[17%] top-[31%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
        </svg>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[67%] top-[54%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[75%] top-[13%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[2%] top-[53%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#A9CFEA" strokeWidth="2.5" />
        </svg>

        <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
          <nav aria-label="Breadcrumb" className="text-[14px] text-[#6E5B7A]">
            <Link href="/parents">Shop</Link> › <Link href="/all-products">All products</Link> › The Awkward Age eBook
          </nav>

          <div className="flex flex-wrap gap-12 items-center">
            {/* Left Copy & Options */}
            <div className="flex-[1_1_440px] flex flex-col gap-4">
              <span className="self-start bg-[#D8ECF8] text-[#2F6494] rounded-full py-1.5 px-[14px] font-black text-[12px] tracking-[0.1em] inline-flex gap-2 items-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2F6494" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
                </svg>
                INTERACTIVE eBOOK · AGES 10–14
              </span>

              <h1 className="m-0 font-black text-[clamp(32px,4.2cqi,56px)] leading-[1.06]">
                <span className="md:whitespace-nowrap">Not just an eBook.</span>
                <br />
                <span className="text-[#C2456A] md:whitespace-nowrap">
                  A book she can <span className="hand text-[1.15em]">play.</span>
                </span>
              </h1>

              <p className="m-0 text-[19px] text-[#4A3A57]">
                The Awkward Age, made interactive. She reads Gigi’s story, then busts myths, sorts, checks in with her feelings and makes choices, right on the screen.
              </p>

              {/* Radio options */}
              <div role="radiogroup" aria-label="Choose your option" className="flex flex-col gap-2.5">
                {EBOOK_OPTIONS.map((o, i) => {
                  const on = opt === i;
                  const optPrice = i === 1 ? bundlePrice : ebookPrice;
                  const saveLabel = i === 1 && bundleSave !== null && bundleSave > 0 ? `Save ${formatInr(bundleSave)}` : '';
                  return (
                    <button
                      key={o.title}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => onSelectOpt(i)}
                      className={`relative flex gap-[14px] items-center text-left min-h-[74px] py-3 px-4 rounded-[20px] text-[#3D2C4A] transition-colors ${
                        on
                          ? 'border-[2.5px] border-[#C2456A] bg-[#FDEFF0]'
                          : 'border-[1.5px] border-[#E9DDE6] bg-white'
                      }`}
                    >
                      <span
                        className={`flex-none w-[22px] h-[22px] rounded-full grid place-items-center border-2 ${
                          on ? 'border-[#C2456A]' : 'border-[#C9B9C9]'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            on ? 'bg-[#C2456A]' : 'bg-transparent'
                          }`}
                        />
                      </span>
                      <span className="flex-1">
                        <strong className="block text-[17px]">{o.title}</strong>
                        <span className="text-[13px] text-[#5E4B6B]">{o.sub}</span>
                      </span>
                      <span className="text-right">
                        {optPrice !== null && (
                          <strong className="block text-[22px]">{formatInr(optPrice)}</strong>
                        )}
                        {saveLabel && (
                          <span className="text-[12px] font-extrabold text-[#24735A]">{saveLabel}</span>
                        )}
                      </span>
                      {i === 1 && (
                        <span className="absolute -top-[11px] right-[18px] bg-[#C2456A] text-white rounded-full py-[2px] px-2.5 text-[11px] font-black tracking-[0.08em]">
                          BEST VALUE
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2.5 flex-wrap">
                <Link
                  href={`/checkout?product=${opt === 1 ? 'digital-starter-bundle' : 'the-awkward-age-ebook'}`}
                  className="min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] !text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 flex-[1_1_220px]"
                >
                  {curPrice !== null ? `Buy & read now · ${formatInr(curPrice)}` : 'Buy & read now'}
                </Link>
                <a
                  href="#try"
                  className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent !text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center flex-[1_1_160px]"
                >
                  Try an activity
                </a>
              </div>

              <div className="flex flex-wrap gap-x-[18px] gap-y-2 text-[14px] font-bold text-[#5E4B6B]">
                <span className="inline-flex gap-1.5 items-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F6494" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
                  </svg>
                  Opens the minute you pay
                </span>
                <span className="inline-flex gap-1.5 items-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 3h12v18H6zM11 18h2" />
                  </svg>
                  Phone, tablet or laptop
                </span>
                <span className="inline-flex gap-1.5 items-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#24735A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  Her answers stay private
                </span>
              </div>
            </div>

            {/* Right Tablet Visual with Floating Chips */}
            <div className="flex-[1_1_420px] flex justify-center">
              <div className="relative w-full max-w-[460px] h-[520px] flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute w-[420px] h-[420px] rounded-full"
                  style={{
                    background: 'radial-gradient(circle, #E7F2FB 0, #D8ECF8 55%, rgba(216,236,248,0) 72%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute w-[470px] h-[470px] rounded-full border-2 border-dashed border-[#C9DDF0]"
                />
                <div className="relative w-full h-[380px] flex items-center justify-center">
                  {/* Single eBook Tablet */}
                  <div
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out ${
                      opt === 0
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-2 pointer-events-none'
                    }`}
                    aria-hidden={opt !== 0}
                  >
                    <div
                      className="tilt relative w-[250px] h-[340px] flex-none rounded-[16px] bg-[#1E1530] p-[7px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
                      style={{ '--r': '-4deg' } as CSSProperties}
                    >
                      <img
                        src={`${IMG_BASE}/cover-aa.webp`}
                        alt="The Awkward Age eBook on a tablet"
                        className="w-full h-full object-cover rounded-[10px] block"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-[7px] rounded-[10px]"
                        style={{
                          background: 'linear-gradient(125deg, rgba(255,255,255,.18), rgba(255,255,255,0) 40%)',
                        }}
                      />
                    </div>
                  </div>

                  {/* eBook + HerNext Course Combo */}
                  <div
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ease-out ${
                      opt === 1
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-2 pointer-events-none'
                    }`}
                    aria-hidden={opt !== 1}
                  >
                    <img
                      src="/Products/ebook+course.png"
                      alt="The Awkward Age eBook and GirlHood: HerNext course bundle"
                      className="w-[340px] sm:w-[390px] max-w-full h-auto object-contain drop-shadow-[0_18px_32px_rgba(61,44,74,0.24)]"
                    />
                  </div>
                </div>

                <span
                  className="float absolute -left-5 top-10 bg-[#FDEFF0] text-[#A8365A] rounded-[16px] py-2 px-3 font-extrabold text-[13px] shadow-[0_12px_24px_rgba(61,44,74,0.16)] inline-flex gap-2 items-center whitespace-nowrap"
                  style={{ '--r': '-6deg' } as CSSProperties}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#A8365A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 11V6a2 2 0 0 1 4 0v5l4 1a2 2 0 0 1 1.5 2.3L18 19H10l-3-4a1.7 1.7 0 0 1 2.5-2.2L9 11" />
                  </svg>
                  Myth or fact
                </span>

                <span
                  className="float f2 absolute -right-[30px] top-[90px] bg-[#FFF4C7] text-[#8A6410] rounded-[16px] py-2 px-3 font-extrabold text-[13px] shadow-[0_12px_24px_rgba(61,44,74,0.16)] inline-flex gap-2 items-center whitespace-nowrap"
                  style={{ '--r': '5deg' } as CSSProperties}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8A6410" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4" />
                  </svg>
                  Sort it
                </span>

                <span
                  className="float f3 absolute -left-10 bottom-[120px] bg-[#D4EFE4] text-[#24735A] rounded-[16px] py-2 px-3 font-extrabold text-[13px] shadow-[0_12px_24px_rgba(61,44,74,0.16)] inline-flex gap-2 items-center whitespace-nowrap"
                  style={{ '--r': '-4deg' } as CSSProperties}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#24735A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
                  </svg>
                  Mood check-in
                </span>

                <span
                  className="float f2 absolute -right-6 bottom-[60px] bg-[#E3DAF5] text-[#5A4385] rounded-[16px] py-2 px-3 font-extrabold text-[13px] shadow-[0_12px_24px_rgba(61,44,74,0.16)] inline-flex gap-2 items-center whitespace-nowrap"
                  style={{ '--r': '6deg' } as CSSProperties}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6" />
                  </svg>
                  What would you do?
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
