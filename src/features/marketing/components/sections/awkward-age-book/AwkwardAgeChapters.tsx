'use client';

import type { CSSProperties } from 'react';
import { CHAPTERS, CHAPTER_PALETTES, IMG_BASE, formatInr } from './awkward-age-data';

const CHAPTER_ART = [
  '/books/awkward-age/art/p13_sA.webp',
  '/books/awkward-age/art/p29_sA.webp',
  '/books/awkward-age/art/p52_sA.webp',
  '/books/awkward-age/art/p70_sA.webp',
  '/books/awkward-age/art/p109_sA.webp',
  '/books/awkward-age/art/p135_sA.webp',
  '/books/awkward-age/art/p159_sA.webp',
  '/books/awkward-age/art/p168_sA.webp',
  '/books/awkward-age/art/p204_sA.webp',
];

interface AwkwardAgeChaptersProps {
  ch: number;
  fg: boolean;
  bookPrice: number | null;
  wbPrice: number | null;
  bundlePrice: number | null;
  onSelectCh: (idx: number) => void;
  onPrevCh: () => void;
  onNextCh: () => void;
  onToggleFg: () => void;
}

export function AwkwardAgeChapters({
  ch,
  fg,
  bookPrice,
  wbPrice,
  bundlePrice,
  onSelectCh,
  onPrevCh,
  onNextCh,
  onToggleFg,
}: AwkwardAgeChaptersProps) {
  const cur = CHAPTERS[ch];
  const bundleSave =
    bookPrice !== null && wbPrice !== null && bundlePrice !== null
      ? bookPrice + wbPrice - bundlePrice
      : null;
  const addonDelta =
    bundlePrice !== null && bookPrice !== null ? bundlePrice - bookPrice : null;
  const [curBg, curInk] = CHAPTER_PALETTES[ch];
  const tasks = [
    `Read chapter ${ch + 1} with Gigi`,
    'Do the mission activity',
    'Stick your badge sticker',
  ];

  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[33%] top-[39%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[83%] top-[31%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FDEFF0" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[28%] top-[84%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFF4C7" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[16%] top-[11%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[95%] top-[39%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[55%] top-[18%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FFF4C7" />
      </svg>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[35%] top-[20%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#E3DAF5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[33%] top-[59%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#FDEFF0" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[17%] top-[34%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFF4C7" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Chapters we’ve covered</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Nine chapters. One brave journey.
          </h2>
          <p className="m-0 text-[18px] text-[#5E4B6B]">
            Tap a chapter to see what she’ll learn.
          </p>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-[26px] items-start">
          {/* Chapter list */}
          <ol role="tablist" aria-label="Chapters" className="list-none m-0 p-0 flex flex-col gap-2">
            {CHAPTERS.map((c, idx) => {
              const [palBg, palInk] = CHAPTER_PALETTES[idx];
              const selected = ch === idx;
              return (
                <li key={c.title}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectCh(idx)}
                    className="w-full flex gap-[14px] items-center text-left min-h-[60px] py-2.5 px-[14px] rounded-[18px] text-[#3D2C4A] transition-colors"
                    style={
                      selected
                        ? { border: `2px solid ${palInk}`, background: palBg }
                        : { border: '1.5px solid #F1E4E8', background: '#FFFFFF' }
                    }
                  >
                    <span
                      className="flex-none w-[38px] h-[38px] rounded-[12px] grid place-items-center font-black"
                      style={{ background: palBg, color: palInk }}
                    >
                      {idx + 1}
                    </span>
                    <span className="flex-1">
                      <strong className="block">{c.title}</strong>
                      <span className="text-[13px] text-[#6E5B7A]">{c.sub}</span>
                    </span>
                    <span aria-hidden="true" className="font-black text-[#C9B9C9]">
                      ›
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Sticky Spread Preview */}
          <div className="sticky top-[100px] flex flex-col gap-4">
            <div
              key={ch}
              className="pop relative grid grid-cols-2 rounded-[10px] overflow-hidden"
              style={{
                boxShadow: `0 30px 60px rgba(61,44,74,.18), 0 0 0 6px ${curBg}`,
              }}
            >
              {/* Left Book Page */}
              <div className="relative bg-[#FFFDF8] pt-[22px] px-[22px] pb-[18px] flex flex-col gap-2.5 min-h-[380px]">
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 bottom-0 w-[26px]"
                  style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,.10))' }}
                />
                <span
                  className="text-[11px] font-black tracking-[0.14em]"
                  style={{ color: curInk }}
                >
                  THE AWKWARD AGE · CHAPTER {ch + 1}
                </span>
                <h3 className="m-0 text-[clamp(22px,2.4cqi,30px)] leading-[1.1]">{cur.title}</h3>
                <div
                  className="relative h-[136px] rounded-[14px] overflow-hidden"
                  style={{ background: curBg }}
                >
                  <img
                    src={CHAPTER_ART[ch] || `${IMG_BASE}/cover-aa.webp`}
                    alt={cur.title}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(90deg, ${curBg}E6 0%, ${curBg}66 42%, transparent 78%)`,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="relative z-10 inline-block pl-[14px] pt-[14px] font-['Fraunces',serif] font-black text-[64px] leading-none text-white drop-shadow-[0_2px_10px_rgba(61,44,74,0.28)]"
                  >
                    {ch + 1}
                  </span>
                </div>
                <p className="m-0 text-[15px] leading-[1.5]">{cur.desc}</p>
                <div aria-hidden="true" className="flex flex-col gap-[7px]">
                  <span className="h-[6px] rounded-[9px] bg-[#EEE6EA] w-full" />
                  <span className="h-[6px] rounded-[9px] bg-[#EEE6EA] w-[92%]" />
                  <span className="h-[6px] rounded-[9px] bg-[#EEE6EA] w-[70%]" />
                </div>
                <span className="mt-auto text-[11px] text-[#9A8AA3]">
                  Page preview · real spread to come
                </span>
              </div>

              {/* Right Field Guide Page */}
              <div
                className="relative bg-[#F3EEF8] pt-[22px] px-[22px] pb-[18px] flex flex-col gap-2.5"
                style={{
                  backgroundImage:
                    'linear-gradient(#E6DDF0 1px, transparent 1px), linear-gradient(90deg, #E6DDF0 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[22px]"
                  style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.09), rgba(0,0,0,0))' }}
                />
                <span className="self-start bg-[#5A2350] text-white rounded-full py-[3px] px-2.5 text-[11px] font-black tracking-[0.1em]">
                  FIELD GUIDE · MISSION {ch + 1}
                </span>
                <strong className="font-['Fraunces',serif] text-[20px] leading-[1.15]">
                  Your {cur.title} mission
                </strong>
                {tasks.map((t) => (
                  <span
                    key={t}
                    className="flex gap-2 items-center bg-white rounded-[10px] py-2 px-2.5 text-[13px] font-bold"
                  >
                    <span className="w-4 h-4 rounded-[5px] border-2 border-[#C2456A] shrink-0" />
                    {t}
                  </span>
                ))}
                <span className="self-start border-2 border-dashed border-[#C2456A] rounded-[12px] py-1.5 px-2.5 text-[12px] font-extrabold text-[#A8365A] -rotate-[3deg]">
                  ✂ Talk coupon
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-[14px] bottom-4 w-10 h-10 rounded-full bg-[#FFE08A] border-[3px] border-white shadow-[0_4px_10px_rgba(0,0,0,0.12)] grid place-items-center text-[10px] font-black text-[#6B4A12]"
                >
                  ★
                </span>
                <span className="mt-auto text-[11px] text-[#9A8AA3]">
                  {fg ? 'In your order ✓' : 'From Gigi’s Field Guide · add it below'}
                </span>
              </div>
            </div>

            {/* Progress dots */}
            <div className="flex gap-1.5" aria-label="Progress through the book">
              {CHAPTERS.map((c, idx) => (
                <span
                  key={c.title}
                  className="flex-1 h-[6px] rounded-[9px]"
                  style={{ background: idx <= ch ? curInk : '#EEE6EA' }}
                />
              ))}
            </div>

            <div className="flex justify-between items-center gap-2.5">
              <span className="font-extrabold text-[#6E5B7A]">Chapter {ch + 1} of 9</span>
              <span className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onPrevCh}
                  aria-label="Previous chapter"
                  className="w-12 h-12 rounded-full border-[1.5px] border-[#E9DDE6] bg-white text-[20px] font-black text-[#3D2C4A]"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={onNextCh}
                  aria-label="Next chapter"
                  className="w-12 h-12 rounded-full border-none bg-[#3D2C4A] text-[20px] font-black text-white"
                >
                  ›
                </button>
              </span>
            </div>

            {/* Field Guide toggle */}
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
          </div>
        </div>
      </div>
    </section>
  );
}
