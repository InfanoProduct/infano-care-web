'use client';

import React from 'react';
import Link from 'next/link';

export function ParentsGiftBanner() {
  return (
    <section className="py-[72px]" aria-labelledby="gift-banner-title">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="bg-[#2E2240] text-white rounded-[34px] p-9 flex flex-wrap gap-7 items-center overflow-hidden">
          <div className="flex-[2_1_380px] flex flex-col gap-3">
            <div className="hand text-[30px] text-[#F4A3B4] leading-none">
              For nieces, granddaughters and goddaughters
            </div>
            <h2
              id="gift-banner-title"
              className="m-0 font-black text-[clamp(30px,4vw,44px)] leading-[1.1] text-white"
            >
              A gift that says &ldquo;I&rsquo;m here for every stage&rdquo;
            </h2>
            <p className="m-0 text-[#E7DDEE]">
              Birthday Stage Gifts with a &ldquo;Welcome to 10&rdquo; card, the Sisters Pack, gift
              wrap and an invoice without prices.
            </p>
            <Link
              href="/parents/gifts"
              className="min-h-[56px] px-[26px] rounded-full border-none bg-[#F4A3B4] text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 self-start hover:bg-[#f7b4c3] transition-colors"
            >
              Shop gifts
            </Link>
          </div>

          <div className="flex-[1_1_260px] flex gap-3.5 justify-center">
            <div
              className="book tilt w-[130px] h-[170px] shrink-0 bg-[#F7B4C3] text-[#7A1F3D]"
              style={{ '--r': '-6deg' } as React.CSSProperties}
            >
              <span className="font-['Fraunces',Georgia,serif] font-extrabold text-[16px] leading-[1.05] relative z-[1]">
                Welcome to 10
              </span>
              <span className="text-[11px] font-extrabold tracking-[0.12em] opacity-75">
                GIFT
              </span>
            </div>

            <div
              className="book tilt w-[120px] h-[160px] shrink-0 bg-[#FFE8A3] text-[#6B4A12]"
              style={{ '--r': '5deg' } as React.CSSProperties}
            >
              <span className="font-['Fraunces',Georgia,serif] font-extrabold text-[16px] leading-[1.05] relative z-[1]">
                Happy Birthday
              </span>
              <span className="text-[11px] font-extrabold tracking-[0.12em] opacity-75">
                GIFT
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
