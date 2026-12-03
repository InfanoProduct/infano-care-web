'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { BOX_ITEMS } from './parents-data';

export function ParentsBoxContents() {
  return (
    <section className="bg-[#FDEFF0] py-[72px]" aria-labelledby="box-contents-title">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-9 items-center">
          <div className="relative h-[420px] rounded-[28px] bg-[#FFF4C7] overflow-hidden flex flex-col items-center justify-center p-6 text-center">
            <svg
              aria-hidden="true"
              width="100%"
              height="100%"
              viewBox="0 0 400 300"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0"
            >
              <circle cx="330" cy="60" r="80" fill="#FFFFFF" opacity="0.4" />
              <circle cx="60" cy="260" r="90" fill="#FFFFFF" opacity="0.35" />
              <path d="M0 230 C 120 190, 240 260, 400 210 V300 H0z" fill="#FFFFFF" opacity="0.45" />
            </svg>

            <svg viewBox="0 0 240 170" className="relative z-[1] w-[240px] h-[170px]" fill="none" aria-hidden="true">
              <path d="M46 76L120 56L194 76V140L120 158L46 140V76Z" fill="#FFFAF6" stroke="#3D2C4A" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M46 76L120 96L194 76" stroke="#3D2C4A" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M120 96V158" stroke="#3D2C4A" strokeWidth="2" />
              <path d="M46 76L26 56L100 38L120 56" fill="#FDEFF0" stroke="#3D2C4A" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M194 76L214 56L140 38L120 56" fill="#FDEFF0" stroke="#3D2C4A" strokeWidth="2.5" strokeLinejoin="round" />
              <rect x="78" y="42" width="42" height="54" rx="6" transform="rotate(-8 78 42)" fill="#C2456A" stroke="#3D2C4A" strokeWidth="2" />
              <rect x="120" y="38" width="44" height="56" rx="6" transform="rotate(6 120 38)" fill="#3D2C4A" />
              <rect x="100" y="64" width="44" height="30" rx="6" fill="#D4EFE4" stroke="#3D2C4A" strokeWidth="2" />
            </svg>

            <span className="relative z-[1] mt-2 font-['Fraunces',Georgia,serif] italic text-[17px] text-[#3D2C4A]">
              Book, workbook, start-here card &amp; stickers inside
            </span>
          </div>

          <div className="flex flex-col gap-3.5">
            <div className="max-w-[760px]">
              <div className="hand text-[28px] text-[#C2456A]">What&rsquo;s in every box</div>
              <h2
                id="box-contents-title"
                className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
              >
                Opened together. Started the same evening.
              </h2>
            </div>

            <ul className="m-0 p-0 list-none flex flex-col gap-3">
              {BOX_ITEMS.map((text) => (
                <li key={text} className="flex gap-3 items-start">
                  <span className="shrink-0 w-[30px] h-[30px] rounded-full bg-[#D4EFE4] grid place-items-center">
                    <Check className="w-4 h-4 text-[#24735A]" strokeWidth={3} />
                  </span>
                  <span className="text-[17px] text-[#3D2C4A]">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
