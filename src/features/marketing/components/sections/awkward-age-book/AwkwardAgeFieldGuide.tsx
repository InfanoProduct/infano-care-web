'use client';

import Link from 'next/link';
import { FIELD_GUIDE_FEATURES, IMG_BASE, formatInr } from './awkward-age-data';

interface AwkwardAgeFieldGuideProps {
  fg: boolean;
  qty: number;
  bookPrice: number | null;
  wbPrice: number | null;
  bundlePrice: number | null;
  onToggleFg: () => void;
}

export function AwkwardAgeFieldGuide({
  fg,
  qty,
  bookPrice,
  wbPrice,
  bundlePrice,
  onToggleFg,
}: AwkwardAgeFieldGuideProps) {
  const unit = fg ? bundlePrice : bookPrice;
  const bundleSave =
    bookPrice !== null && wbPrice !== null && bundlePrice !== null
      ? bookPrice + wbPrice - bundlePrice
      : null;
  const buyLabel =
    unit !== null
      ? `${fg ? 'Buy both · ' : 'Buy now · '}${formatInr(unit * qty)}`
      : fg
        ? 'Buy both'
        : 'Buy now';

  return (
    <section className="relative overflow-hidden bg-transparent py-10">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[37%] top-[12%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[75%] top-[41%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
      </svg>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[48%] top-[69%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[16%] top-[26%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[56%] top-[3%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[79%] top-[60%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FFE08A" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[13%] top-[12%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#E3DAF5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[53%] top-[4%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[80%] top-[57%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFE08A" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <div
          className="relative rounded-[24px] sm:rounded-[36px] overflow-hidden bg-[#F3EEF8] p-5 pl-7 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-9 items-center"
          style={{
            backgroundImage:
              'linear-gradient(#E6DDF0 1px, transparent 1px), linear-gradient(90deg, #E6DDF0 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        >
          {/* Binding strip */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-[10px] sm:w-[14px]"
            style={{
              background: 'repeating-linear-gradient(#5A2350 0 10px, #7A3F6E 10px 20px)',
            }}
          />

          {/* Left 3D Field Guide Showcase */}
          <div className="relative flex justify-center items-center min-h-[310px] sm:min-h-[420px]">
            <div
              aria-hidden="true"
              className="absolute w-[250px] h-[250px] sm:w-[340px] sm:h-[340px] rounded-full bg-[#FBD3DC] border-2 border-dashed border-[#F4A3B4]"
            />
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute -right-4 sm:-right-5 top-8 sm:top-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#FFE08A] border-[3px] border-white shadow-[0_4px_8px_rgba(0,0,0,0.15)] rotate-[12deg]"
              />
              <span
                aria-hidden="true"
                className="absolute -right-5 sm:-right-[26px] top-20 sm:top-24 w-7 h-7 sm:w-[34px] sm:h-[34px] rounded-[9px] bg-[#F4A3B4] border-[3px] border-white shadow-[0_4px_8px_rgba(0,0,0,0.15)] -rotate-[14deg]"
              />
              <span
                aria-hidden="true"
                className="absolute -right-3 sm:-right-4 top-[124px] sm:top-[150px] w-6 h-6 sm:w-[30px] sm:h-[30px] rounded-full bg-[#9ED6BE] border-[3px] border-white shadow-[0_4px_8px_rgba(0,0,0,0.15)]"
              />
              <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
                <div className="relative w-[196px] h-[252px] sm:w-[250px] sm:h-[322px] [transform-style:preserve-3d] [transform:rotateY(-20deg)]">
                  <img
                    src={`${IMG_BASE}/cover-fg.webp`}
                    alt="Gigi’s Field Guide workbook cover"
                    className="absolute inset-0 w-full h-full object-cover rounded-[1px_4px_4px_1px] block"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[1px_4px_4px_1px]"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(0,0,0,.30) 0, rgba(255,255,255,.28) 2.2%, rgba(0,0,0,.12) 4.5%, rgba(0,0,0,0) 9%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.22) 52%, rgba(255,255,255,0) 62%)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-0 -left-[12px] w-[12px] h-[252px] sm:h-[322px] origin-right [transform:rotateY(-90deg)] bg-[#5A2350] flex items-center justify-center overflow-hidden"
                  >
                    <span className="[writing-mode:vertical-rl] rotate-180 text-[9px] sm:text-[10px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
                      Gigi’s Field Guide · infano
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <span
              className="stamp absolute right-2 sm:right-[6%] bottom-2 sm:bottom-[8%] w-20 h-20 sm:w-24 sm:h-24 bg-[#FFE08A] grid place-items-center text-center font-black text-[11px] sm:text-[13px] text-[#5A2350] leading-[1.05]"
              style={{
                clipPath:
                  'polygon(50% 0, 61% 12%, 77% 6%, 80% 22%, 96% 27%, 89% 42%, 100% 55%, 86% 63%, 89% 80%, 72% 80%, 64% 95%, 50% 86%, 36% 95%, 28% 80%, 11% 80%, 14% 63%, 0 55%, 11% 42%, 4% 27%, 20% 22%, 23% 6%, 39% 12%)',
              }}
            >
              40
              <br />
              STICKERS
            </span>
          </div>

          {/* Right Field Guide Info & Bundle Box */}
          <div className="relative flex flex-col gap-3.5 sm:gap-4 min-w-0">
            <span className="self-start bg-white rounded-full py-1.5 px-[14px] text-[12px] font-black tracking-[0.1em] text-[#24735A]">
              THE OFFICIAL COMPANION WORKBOOK
            </span>

            <h2 className="m-0 text-[clamp(32px,4cqi,50px)] leading-[1.05] text-[#5A2350]">
              Gigi’s Field Guide
            </h2>

            <p className="m-0 font-['Fraunces',serif] font-bold text-[22px]">
              You read the story.{' '}
              <span
                style={{
                  background: 'linear-gradient(transparent 60%, #FFE08A 60%)',
                }}
              >
                Now live it.
              </span>
            </p>

            {/* Formula pills */}
            <div className="flex flex-wrap gap-2 items-center">
              <span className="bg-white border-2 border-[#5A2350] rounded-[14px] py-1.5 px-3 text-center shadow-[3px_3px_0_#5A2350]">
                <span className="block text-[11px] font-black tracking-[0.1em] text-[#24735A]">
                  THE BOOK
                </span>
                <span className="hand text-[20px]">learn it</span>
              </span>
              <span className="font-black text-[22px] text-[#5A2350]">+</span>
              <span className="bg-[#FFF4C7] border-2 border-[#5A2350] rounded-[14px] py-1.5 px-3 text-center shadow-[3px_3px_0_#5A2350]">
                <span className="block text-[11px] font-black tracking-[0.1em] text-[#8A6410]">
                  WORKBOOK
                </span>
                <span className="hand text-[20px]">practise it</span>
              </span>
              <span className="font-black text-[22px] text-[#5A2350]">=</span>
              <span className="bg-[#FDEFF0] border-2 border-[#5A2350] rounded-[14px] py-1.5 px-3 text-center shadow-[3px_3px_0_#5A2350]">
                <span className="block text-[11px] font-black tracking-[0.1em] text-[#C2456A]">
                  CONFIDENCE
                </span>
                <span className="hand text-[20px]">live it!</span>
              </span>
            </div>

            <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FIELD_GUIDE_FEATURES.map((feat) => (
                <li
                  key={feat.title}
                  className="flex gap-2.5 items-start bg-white/80 rounded-[14px] py-2.5 px-3"
                >
                  <span className="flex-none w-6 h-6 rounded-[7px] bg-[#FDEFF0] grid place-items-center">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#C2456A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4" />
                    </svg>
                  </span>
                  <span>
                    <strong className="block text-[15px]">{feat.title}</strong>
                    <span className="text-[12px] text-[#6E5B7A]">{feat.sub}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="bg-white rounded-[20px] sm:rounded-[24px] p-4 sm:p-[18px] flex flex-col gap-3 shadow-[0_16px_34px_rgba(90,35,80,0.12)]">
              {bookPrice !== null && wbPrice !== null && bundlePrice !== null && (
                <div className="flex flex-wrap gap-1.5 sm:gap-2 items-center font-extrabold text-[13px] sm:text-base">
                  <span className="bg-[#FFFAF6] border-[1.5px] border-[#E9DDE6] rounded-[12px] py-1 px-2.5 sm:py-1.5">
                    Book {formatInr(bookPrice)}
                  </span>
                  <span className="text-[#9A8AA3]">+</span>
                  <span className="bg-[#FFFAF6] border-[1.5px] border-[#E9DDE6] rounded-[12px] py-1 px-2.5 sm:py-1.5">
                    Field Guide {formatInr(wbPrice)}
                  </span>
                  <span className="text-[#9A8AA3]">=</span>
                  <span className="text-[22px] sm:text-[26px] font-black">{formatInr(bundlePrice)}</span>
                  {bundleSave !== null && bundleSave > 0 && (
                    <span className="bg-[#D4EFE4] text-[#14523E] rounded-full py-1 px-2.5 text-[12px] sm:text-[13px] font-black">
                      save {formatInr(bundleSave)}
                    </span>
                  )}
                </div>
              )}

              <div className="flex gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={onToggleFg}
                  className={`min-h-[48px] sm:min-h-[56px] px-5 sm:px-6 rounded-full border-2 bg-transparent font-extrabold text-[15px] sm:text-[17px] inline-flex items-center justify-center flex-[1_1_200px] transition-colors ${
                    fg
                      ? 'border-[#2F7F62] text-[#2F7F62]'
                      : 'border-[#3D2C4A] text-[#3D2C4A]'
                  }`}
                >
                  {fg ? 'Added to your order ✓' : 'Add the Field Guide'}
                </button>
                <Link
                  href={`/checkout?product=${fg ? 'print-reader-bundle' : 'the-awkward-age-book'}`}
                  className="min-h-[48px] sm:min-h-[56px] px-5 sm:px-[26px] rounded-full border-none bg-[#C2456A] !text-white font-extrabold text-[15px] sm:text-[17px] no-underline inline-flex items-center justify-center gap-2 flex-[1_1_200px]"
                >
                  {buyLabel}
                </Link>
              </div>

              <span className="text-[13px] text-[#6E5B7A]">
                Both ship together in one box in 6–7 days. Ages 10–14.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
