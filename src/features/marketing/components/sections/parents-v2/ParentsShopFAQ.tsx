'use client';

import React from 'react';
import { PARENT_FAQS } from './parents-data';

export function ParentsShopFAQ() {
  return (
    <section className="bg-white py-[72px]" aria-labelledby="parent-faq-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Good questions</div>
          <h2
            id="parent-faq-title"
            className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
          >
            What parents ask before they order
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 max-w-[860px] mx-auto w-full">
          {PARENT_FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group bg-white border border-[#F1E4E8] rounded-[26px] px-5"
            >
              <summary className="min-h-[60px] flex items-center justify-between gap-3 font-extrabold text-[17px] text-[#3D2C4A] cursor-pointer">
                <span>{faq.q}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 w-[30px] h-[30px] rounded-full bg-[#FDEFF0] grid place-items-center transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="m-0 mb-[18px] text-[#4A3A57]">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
