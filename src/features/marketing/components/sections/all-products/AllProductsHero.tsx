'use client';

import type { CSSProperties } from 'react';
import { useShopProducts, formatInrLive } from '@/hooks/use-shop-products';
import { FormatKey, IMG_BASE } from './all-products-data';

interface AllProductsHeroProps {
  counts: Record<FormatKey, number>;
  onPickFormat: (format: FormatKey) => void;
}

const JUMP_PILLS: { key: FormatKey; label: string; bg: string; color: string }[] = [
  { key: 'print', label: 'Printed', bg: '#FFF4C7', color: '#6B4A12' },
  { key: 'ebook', label: 'eBooks', bg: '#D8ECF8', color: '#1F4F7A' },
  { key: 'course', label: 'Courses', bg: '#F7B4C3', color: '#5E1630' },
  { key: 'combo', label: 'Combos', bg: '#FFFFFF', color: '#3D2C4A' },
];

export function AllProductsHero({ counts, onPickFormat }: AllProductsHeroProps) {
  const { getPrice } = useShopProducts();
  const bookPrice = formatInrLive(getPrice('the-awkward-age-book'));
  const wbPrice = formatInrLive(getPrice('the-awkward-age-workbook'));
  const ebookPrice = formatInrLive(getPrice('the-awkward-age-ebook'));
  const coursePrice = formatInrLive(getPrice('girlhood-hernext-foundation'));
  const bubblePrice = formatInrLive(getPrice('my-body-my-bubble-ebook'));
  return (
    <>
      <div className="bg-[#2E2240] text-white text-[14px] font-bold text-center py-2 px-4 border-b border-white/10">
        Free shipping over ₹999 · Discreet packaging · Cash on delivery · UPI
      </div>

      <section className="relative overflow-hidden bg-[#2E2240] py-14">
        {/* Decorative floating shapes */}
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[30%] top-[77%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#F4A3B4" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[47%] top-[79%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#C2B0EA" />
        </svg>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[80%] top-[76%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[77%] top-[3%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#A9CFEA" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[33%] top-[72%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#F4A3B4" strokeWidth="2.5" />
        </svg>
        <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[24%] top-[62%] opacity-55">
          <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#C2B0EA" />
        </svg>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[50%] top-[83%] opacity-55">
          <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[29%] top-[83%] opacity-55">
          <path d="M12 4v16M4 12h16" stroke="#A9CFEA" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[66%] top-[51%] opacity-55">
          <circle cx="12" cy="12" r="9" fill="none" stroke="#F4A3B4" strokeWidth="2.5" />
        </svg>

        <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
          <div className="flex flex-wrap gap-[44px] items-center text-white">
            {/* Left copy & jump pills */}
            <div className="flex-[1_1_440px] flex flex-col gap-[18px]">
              <div className="hand text-[30px] text-[#F4A3B4]">print · digital · expert courses</div>
              <h1 className="m-0 font-black text-[clamp(44px,6cqi,76px)] leading-[1.02]">
                One shelf.
                <br />
                Every way <span className="text-[#F4A3B4]">she learns.</span>
              </h1>
              <p className="m-0 text-[19px] text-[#E7DDEE] max-w-[520px]">
                A book to hold, an eBook to tap through, a course to play. Pick the format that fits her, or put them together and save.
              </p>
              <div className="flex flex-wrap sm:flex-nowrap gap-2">
                {JUMP_PILLS.map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => {
                      onPickFormat(pill.key);
                      const el = document.getElementById('catalog-shelf');
                      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="min-h-[46px] px-4 rounded-full border-none text-[14px] font-extrabold inline-flex gap-2 items-center whitespace-nowrap shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.98]"
                    style={{ background: pill.bg, color: pill.color }}
                  >
                    {pill.label}
                    <span className="min-w-[22px] h-[22px] rounded-full bg-white/70 grid place-items-center text-[12px]">
                      {counts[pill.key]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right 3D shelf showcase */}
            <div className="flex-[1_1_480px] min-w-0">
              <div className="relative pt-16">
                <div className="flex gap-[18px] items-end justify-center px-2.5">
                  {/* Book 1: The Awkward Age */}
                  <div className="relative">
                    {bookPrice && (
                      <span
                        className="float absolute -top-[44px] left-1/2 -ml-[30px] min-w-[60px] text-center bg-[#FFF4C7] text-[#3D2C4A] rounded-[10px] py-1 px-2.5 font-black text-[14px] whitespace-nowrap shadow-[0_6px_12px_rgba(0,0,0,0.2)]"
                        style={{ '--r': '-6deg' } as CSSProperties}
                      >
                        {bookPrice}
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute -top-[18px] left-1/2 w-[2px] h-[18px] bg-white/50" />
                    <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
                      <div className="relative w-[92px] h-[127px] [transform-style:preserve-3d] [transform:rotateY(20deg)]">
                        <img
                          src={`${IMG_BASE}/cover-aa.webp`}
                          alt=""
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
                          className="absolute top-0 -left-[10px] w-[10px] h-[127px] origin-right [transform:rotateY(-90deg)] flex items-center justify-center overflow-hidden"
                          style={{ background: 'linear-gradient(180deg, #F2A23A, #D9672B 55%, #4B3A8C)' }}
                        >
                          <span className="[writing-mode:vertical-rl] rotate-180 text-[8px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
                            The Awkward Age
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Book 2: Field Guide Workbook */}
                  <div className="relative">
                    {wbPrice && (
                      <span
                        className="float absolute -top-[44px] left-1/2 -ml-[30px] min-w-[60px] text-center bg-[#FFF4C7] text-[#3D2C4A] rounded-[10px] py-1 px-2.5 font-black text-[14px] whitespace-nowrap shadow-[0_6px_12px_rgba(0,0,0,0.2)]"
                        style={{ '--r': '5deg' } as CSSProperties}
                      >
                        {wbPrice}
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute -top-[18px] left-1/2 w-[2px] h-[18px] bg-white/50" />
                    <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
                      <div className="relative w-[92px] h-[118px] [transform-style:preserve-3d] [transform:rotateY(20deg)]">
                        <img
                          src={`${IMG_BASE}/cover-fg.webp`}
                          alt=""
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
                          className="absolute top-0 -left-[6px] w-[6px] h-[118px] origin-right [transform:rotateY(-90deg)] bg-[#5A2350] flex items-center justify-center overflow-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tablet 1: The Awkward Age eBook */}
                  <div className="relative">
                    {ebookPrice && (
                      <span
                        className="float absolute -top-[44px] left-1/2 -ml-[30px] min-w-[60px] text-center bg-[#D8ECF8] text-[#3D2C4A] rounded-[10px] py-1 px-2.5 font-black text-[14px] whitespace-nowrap shadow-[0_6px_12px_rgba(0,0,0,0.2)]"
                        style={{ '--r': '-4deg' } as CSSProperties}
                      >
                        {ebookPrice}
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute -top-[18px] left-1/2 w-[2px] h-[18px] bg-white/50" />
                    <div
                      className="tilt relative w-[96px] h-[128px] flex-none rounded-[16px] bg-[#1E1530] p-[7px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
                      style={{ '--r': '-2deg' } as CSSProperties}
                    >
                      <img
                        src={`${IMG_BASE}/cover-aa.webp`}
                        alt=""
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

                  {/* Phone: HerNext Course */}
                  <div className="relative">
                    {coursePrice && (
                      <span
                        className="float absolute -top-[44px] left-1/2 -ml-[30px] min-w-[60px] text-center bg-[#F7B4C3] text-[#3D2C4A] rounded-[10px] py-1 px-2.5 font-black text-[14px] whitespace-nowrap shadow-[0_6px_12px_rgba(0,0,0,0.2)]"
                        style={{ '--r': '6deg' } as CSSProperties}
                      >
                        {coursePrice}
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute -top-[18px] left-1/2 w-[2px] h-[18px] bg-white/50" />
                    <div
                      className="tilt relative w-[66px] h-[130px] flex-none rounded-[13px] bg-[#1E1530] p-[4px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
                      style={{ '--r': '4deg' } as CSSProperties}
                    >
                      <img
                        src={`${IMG_BASE}/hernext-screen.webp`}
                        alt="A HerNext lesson screen"
                        className="w-full h-full object-cover object-top rounded-[9px] block"
                      />
                    </div>
                  </div>

                  {/* Tablet 2: My Body, My Bubble eBook */}
                  <div className="relative">
                    {bubblePrice && (
                      <span
                        className="float absolute -top-[44px] left-1/2 -ml-[30px] min-w-[60px] text-center bg-[#D8ECF8] text-[#3D2C4A] rounded-[10px] py-1 px-2.5 font-black text-[14px] whitespace-nowrap shadow-[0_6px_12px_rgba(0,0,0,0.2)]"
                        style={{ '--r': '-5deg' } as CSSProperties}
                      >
                        {bubblePrice}
                      </span>
                    )}
                    <span aria-hidden="true" className="absolute -top-[18px] left-1/2 w-[2px] h-[18px] bg-white/50" />
                    <div
                      className="tilt relative w-[148px] h-[122px] flex-none rounded-[16px] bg-[#1E1530] p-[7px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
                      style={{ '--r': '-3deg' } as CSSProperties}
                    >
                      <img
                        src={`${IMG_BASE}/cover-bb.webp`}
                        alt=""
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
                </div>

                {/* Wooden shelf */}
                <div
                  aria-hidden="true"
                  className="h-[18px] -mt-[2px] rounded-[6px] shadow-[0_14px_24px_rgba(0,0,0,0.3)]"
                  style={{ background: 'linear-gradient(#C99A6B, #A77A4F)' }}
                />
              </div>

              <div className="flex justify-center gap-[18px] mt-[18px] text-[13px] font-bold text-[#E7DDEE] flex-wrap">
                <span className="inline-flex gap-1.5 items-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFE08A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1" />
                  </svg>
                  Printed: ships in 6–7 days
                </span>
                <span className="inline-flex gap-1.5 items-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A9CFEA" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
                  </svg>
                  Digital: opens the minute you pay
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
