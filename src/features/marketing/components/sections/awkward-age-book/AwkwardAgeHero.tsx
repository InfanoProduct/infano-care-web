'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { IMG_BASE, formatInr } from './awkward-age-data';

interface AwkwardAgeHeroProps {
  qty: number;
  added: boolean;
  fg: boolean;
  bookPrice: number | null;
  bookMrp: number | null;
  wbPrice: number | null;
  bundlePrice: number | null;
  onLess: () => void;
  onMore: () => void;
  onToggleFg: () => void;
  onAdd: () => void;
}

export function AwkwardAgeHero({
  qty,
  added,
  fg,
  bookPrice,
  bookMrp,
  wbPrice,
  bundlePrice,
  onLess,
  onMore,
  onToggleFg,
  onAdd,
}: AwkwardAgeHeroProps) {
  const unit = fg ? bundlePrice : bookPrice;
  const bundleSave =
    bookPrice !== null && wbPrice !== null && bundlePrice !== null
      ? bookPrice + wbPrice - bundlePrice
      : null;
  const addonDelta =
    bundlePrice !== null && bookPrice !== null ? bundlePrice - bookPrice : null;
  const buyLabel =
    unit !== null
      ? `${fg ? 'Buy both · ' : 'Buy now · '}${formatInr(unit * qty)}`
      : fg
        ? 'Buy both'
        : 'Buy now';

  return (
    <>
      <section className="relative overflow-hidden bg-[#FFFAF6] py-9">
        {/* Decorative floating shapes */}
        <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[21%] top-[55%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[81%] top-[38%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
        </svg>
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[27%] top-[62%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[23%] top-[66%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#D8ECF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[30%] top-[2%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[47%] top-[76%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
        </svg>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[8%] top-[20%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[29%] top-[90%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#D8ECF8" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="absolute left-[55%] top-[54%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
        </svg>

        <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
          <nav aria-label="Breadcrumb" className="text-[14px] text-[#6E5B7A]">
            <Link href="/parents">Shop</Link> › <Link href="/all-products">All products</Link> › The Awkward Age
          </nav>

          <div className="flex flex-wrap gap-12 items-center">
            {/* Left Arch Hero Visual */}
            <div className="flex-[1_1_440px] flex justify-center w-full overflow-hidden sm:overflow-visible">
              <div className="relative w-full max-w-[480px] h-[430px] sm:h-[600px]">
                <div
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[340px] sm:h-[480px] rounded-[240px_240px_40px_40px] overflow-hidden"
                  style={{ background: 'linear-gradient(170deg, #FFE3B8 0%, #F7C99A 45%, #F4A3B4 100%)' }}
                >
                  <span className="absolute w-[200px] sm:w-[260px] h-[200px] sm:h-[260px] rounded-full border-2 border-dashed border-white/70 left-1/2 top-8 sm:top-10 -ml-[100px] sm:-ml-[130px]" />
                  <span className="absolute w-[90px] sm:w-[120px] h-[90px] sm:h-[120px] rounded-full bg-white/35 -right-5 bottom-[50px] sm:bottom-[60px]" />
                  <span className="absolute w-[64px] sm:w-[80px] h-[64px] sm:h-[80px] rounded-full bg-white/30 left-4 sm:left-5 top-[90px] sm:top-[120px]" />
                </div>

                <img
                  src="/img/awkward-age-printed-hero.png"
                  alt="A smiling schoolgirl holding The Awkward Age book and Gigi's Field Guide"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[390px] sm:h-[560px] w-auto max-w-none block"
                />

                <span
                  className="float f2 absolute left-1 sm:-left-2.5 top-[20px] sm:top-[150px] bg-white rounded-[14px] sm:rounded-[16px] py-2 px-3 sm:py-2.5 sm:px-[14px] shadow-[0_14px_26px_rgba(61,44,74,0.16)] flex gap-2 sm:gap-2.5 items-center z-10"
                  style={{ '--r': '-4deg' } as CSSProperties}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                    <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6" />
                  </svg>
                  <span>
                    <strong className="block text-[16px] sm:text-[20px] leading-none">230</strong>
                    <span className="text-[11px] sm:text-[12px] font-bold text-[#6E5B7A]">illustrated pages</span>
                  </span>
                </span>

                <span
                  className="float f3 absolute right-1 sm:-right-[14px] top-[185px] sm:top-[300px] bg-white rounded-[14px] sm:rounded-[16px] py-2 px-3 sm:py-2.5 sm:px-[14px] shadow-[0_14px_26px_rgba(61,44,74,0.16)] flex gap-2 sm:gap-2.5 items-center z-10"
                  style={{ '--r': '4deg' } as CSSProperties}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9A4A16" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                  </svg>
                  <span>
                    <strong className="block text-[16px] sm:text-[20px] leading-none">9</strong>
                    <span className="text-[11px] sm:text-[12px] font-bold text-[#6E5B7A]">chapters</span>
                  </span>
                </span>

                <span
                  className="float absolute left-2 sm:left-0 bottom-[14px] sm:bottom-[34px] bg-[#D4EFE4] text-[#14523E] rounded-full py-1.5 px-3 sm:py-2 sm:px-[14px] font-extrabold text-[12px] sm:text-[14px] shadow-[0_10px_20px_rgba(61,44,74,0.12)] inline-flex gap-1.5 sm:gap-2 items-center z-10"
                  style={{ '--r': '-2deg' } as CSSProperties}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#14523E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
                  </svg>
                  Doctor &amp; counsellor approved
                </span>

                <span
                  className="hand absolute right-2 sm:right-2.5 top-2 sm:top-10 text-[19px] sm:text-[26px] leading-[1.05] text-[#C2456A] rotate-[8deg] z-10"
                  aria-hidden="true"
                >
                  her new
                  <br />
                  favourite book!
                </span>
              </div>
            </div>

            {/* Right Purchase Column */}
            <div className="flex-[1_1_440px] flex flex-col gap-4">
              <span className="self-start bg-[#FFF4C7] text-[#6B4A12] rounded-full py-1.5 px-[14px] font-extrabold text-[14px] inline-flex gap-2 items-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A6410" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" />
                </svg>
                1,000+ parents have already ordered
              </span>

              <div className="hand text-[28px] text-[#C2456A]">
                India’s first book on adolescent girls
              </div>

              <h1 className="m-0 font-black text-[clamp(36px,4.8cqi,62px)] leading-none md:whitespace-nowrap">
                The Awkward Age
              </h1>

              <p className="m-0 font-['Fraunces',serif] font-bold text-[22px] text-[#5A4385]">
                The story of every adolescent girl
              </p>

              <p className="m-0 text-[16px] leading-[1.55] text-[#4A3A57]">
                Periods, feelings, friends, phones and pressure, told through Gigi’s story. The kind of companion she’ll keep going back to, and the conversations it opens up for you.
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  { icon: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6', label: 'Ages 10–14' },
                  { icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', label: 'English' },
                  { icon: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6', label: 'Paperback' },
                  { icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', label: 'Illustrated' },
                ].map((chip) => (
                  <span
                    key={chip.label}
                    className="bg-white border-[1.5px] border-[#E9DDE6] rounded-full py-1.5 px-3 text-[13px] font-extrabold inline-flex gap-1.5 items-center"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={chip.icon} />
                    </svg>
                    {chip.label}
                  </span>
                ))}
              </div>

              {/* Price & Buy Card */}
              <div className="bg-white border border-[#F1E4E8] rounded-[26px] p-5 flex flex-col gap-[14px] shadow-[0_20px_40px_rgba(61,44,74,0.08)]">
                {!fg ? (
                  <div className="flex items-center gap-[14px] flex-wrap">
                    {bookPrice !== null && (
                      <span className="text-[46px] font-black leading-none">{formatInr(bookPrice)}</span>
                    )}
                    {bookMrp !== null && bookPrice !== null && bookMrp > bookPrice && (
                      <span className="text-[20px] font-bold text-[#9A8AA3] line-through">{formatInr(bookMrp)}</span>
                    )}
                    <span className="stamp bg-[#C2456A] text-white rounded-[12px] py-1.5 px-3 font-black text-[14px]">
                      Launch offer
                    </span>
                  </div>
                ) : (
                  <div className="pop flex flex-col gap-1">
                    <span className="text-[12px] font-black tracking-[0.1em] text-[#5A2350]">
                      BOOK + FIELD GUIDE BUNDLE
                    </span>
                    <div className="flex items-center gap-3 flex-wrap">
                      {bundlePrice !== null && (
                        <span className="text-[46px] font-black leading-none">{formatInr(bundlePrice)}</span>
                      )}
                      {bundleSave !== null && bundleSave > 0 && (
                        <span className="bg-[#D4EFE4] text-[#14523E] rounded-[12px] py-1.5 px-3 font-black text-[14px]">
                          You save {formatInr(bundleSave)}
                        </span>
                      )}
                    </div>
                    {bookPrice !== null && wbPrice !== null && bundlePrice !== null && (
                      <span className="text-[14px] text-[#6E5B7A]">
                        Book {formatInr(bookPrice)} + Field Guide {formatInr(wbPrice)}, together {formatInr(bundlePrice)}
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  role="checkbox"
                  aria-checked={fg}
                  onClick={onToggleFg}
                  className={`w-full flex gap-[14px] items-center text-left min-h-[78px] py-3 px-4 rounded-[20px] text-[#3D2C4A] transition-colors ${
                    fg
                      ? 'border-2 border-[#2F7F62] bg-[#EEF8F1]'
                      : 'border-2 border-dashed border-[#C9B9C9] bg-white'
                  }`}
                >
                  <span
                    className={`flex-none w-[26px] h-[26px] rounded-[8px] grid place-items-center font-black ${
                      fg
                        ? 'bg-[#2F7F62] text-white'
                        : 'border-2 border-[#C9B9C9] text-transparent'
                    }`}
                  >
                    {fg ? '✓' : ''}
                  </span>
                  <div
                    className="tilt relative w-[44px] h-[57px] flex-none rounded-[2px_5px_5px_2px] overflow-hidden shadow-[0_14px_24px_rgba(61,44,74,0.25)]"
                    style={{ '--r': '-4deg' } as CSSProperties}
                  >
                    <img
                      src={`${IMG_BASE}/cover-fg.webp`}
                      alt="Field Guide cover"
                      className="w-full h-full object-cover block"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.25) 3%, rgba(0,0,0,.1) 6%, rgba(0,0,0,0) 11%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.2) 52%, rgba(255,255,255,0) 62%)',
                      }}
                    />
                  </div>
                  <span className="flex-1 min-w-0">
                    <strong className="block text-[16px]">
                      {fg
                        ? bundlePrice !== null
                          ? `Field Guide added · bundle ${formatInr(bundlePrice)}`
                          : 'Field Guide added · bundle'
                        : 'Add Gigi’s Field Guide workbook'}
                    </strong>
                    <span className="text-[13px] text-[#5E4B6B]">
                      {fg
                        ? bundleSave !== null && bundleSave > 0
                          ? `Book + workbook in one box · you save ${formatInr(bundleSave)}`
                          : 'Book + workbook in one box'
                        : '9 missions, 40 stickers, talk coupons, one for every chapter'}
                    </span>
                  </span>
                  {(addonDelta !== null || wbPrice !== null) && (
                    <span className="flex-none text-right">
                      {addonDelta !== null && (
                        <strong className="block text-[18px]">+{formatInr(addonDelta)}</strong>
                      )}
                      {wbPrice !== null && (
                        <span className="text-[12px] text-[#9A8AA3] line-through">{formatInr(wbPrice)}</span>
                      )}
                    </span>
                  )}
                </button>

                <div className="flex gap-2.5 flex-wrap items-center">
                  <div
                    role="group"
                    aria-label="Quantity"
                    className="flex items-center gap-1.5 border-[1.5px] border-[#E9DDE6] rounded-full p-1"
                  >
                    <button
                      type="button"
                      onClick={onLess}
                      aria-label="One fewer"
                      className="w-[44px] h-[44px] rounded-full border-none bg-[#FFFAF6] text-[20px] font-extrabold text-[#3D2C4A]"
                    >
                      −
                    </button>
                    <span className="min-w-[22px] text-center font-black text-[18px]">{qty}</span>
                    <button
                      type="button"
                      onClick={onMore}
                      aria-label="One more"
                      className="w-[44px] h-[44px] rounded-full border-none bg-[#FFFAF6] text-[20px] font-extrabold text-[#3D2C4A]"
                    >
                      +
                    </button>
                  </div>

                  <Link
                    href={`/checkout?product=${fg ? 'print-reader-bundle' : 'the-awkward-age-book'}`}
                    className="min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] !text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 flex-[1_1_180px]"
                  >
                    {buyLabel}
                  </Link>

                  <button
                    type="button"
                    onClick={onAdd}
                    className={`min-h-[56px] px-6 rounded-full border-2 font-extrabold text-[17px] inline-flex items-center justify-center flex-[1_1_150px] bg-transparent transition-colors ${
                      added
                        ? 'border-[#2F7F62] text-[#2F7F62]'
                        : 'border-[#3D2C4A] text-[#3D2C4A]'
                    }`}
                  >
                    {added ? 'Added ✓' : fg ? 'Add both to cart' : 'Add to cart'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-x-[18px] gap-y-2 text-[14px] font-bold text-[#5E4B6B]">
                  <span className="inline-flex gap-1.5 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A6410" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1" />
                    </svg>
                    Ships in 6–7 days
                  </span>
                  <span className="inline-flex gap-1.5 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 5h16v14H4zM8 9h8M8 13h5" />
                    </svg>
                    UPI, cards or COD
                  </span>
                  <span className="inline-flex gap-1.5 items-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F6494" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                    Plain, discreet box
                  </span>
                </div>
              </div>

              <a
                href="#sample"
                className="font-extrabold text-[#A8365A] inline-flex gap-2 items-center self-start"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8365A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                </svg>
                Read a few pages free
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
