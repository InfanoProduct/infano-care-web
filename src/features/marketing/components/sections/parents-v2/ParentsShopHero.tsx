'use client';

import React, { type CSSProperties } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { IMG_BASE } from './parents-data';

export function ParentsShopHero() {
  return (
    <section className="relative overflow-hidden py-14 pb-16" aria-labelledby="parents-hero-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap gap-10 items-center">
        <div className="flex-[1_1_460px] flex flex-col gap-[18px]">
          <div className="hand text-[30px] text-[#C2456A] leading-none">
            for every stage of growing up
          </div>
          <h1
            id="parents-hero-title"
            className="m-0 font-black text-[clamp(44px,6vw,76px)] leading-[1.02] text-[#3D2C4A]"
          >
            She&rsquo;s growing up.
            <br />
            <span className="text-[#C2456A]">You&rsquo;ve got this.</span>
          </h1>
          <p className="m-0 text-[20px] text-[#4A3A57] max-w-[540px] leading-[1.55]">
            Books, workbooks and a course that help you have the talks that matter, at the age they
            matter. Shop by her age, or let us find her stage in two minutes.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/parents/quiz"
              className="min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 hover:bg-[#a8365a] transition-colors"
            >
              Find her stage &middot; 2 min
            </Link>
            <a
              href="#age"
              className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#FDEFF0] transition-colors"
            >
              Shop ages 10&ndash;14
            </a>
          </div>

          <div className="flex flex-wrap gap-x-[18px] gap-y-2 text-[14px] font-bold text-[#5E4B6B]">
            <span className="inline-flex gap-1.5 items-center">
              <Check className="w-4 h-4 text-[#24735A]" strokeWidth={3} />
              Expert-reviewed
            </span>
            <span className="inline-flex gap-1.5 items-center">
              <Check className="w-4 h-4 text-[#24735A]" strokeWidth={3} />
              Discreet delivery
            </span>
            <span className="inline-flex gap-1.5 items-center">
              <Check className="w-4 h-4 text-[#24735A]" strokeWidth={3} />
              Cash on delivery
            </span>
            <span className="inline-flex gap-1.5 items-center">
              <Check className="w-4 h-4 text-[#24735A]" strokeWidth={3} />
              Books and learning resources
            </span>
          </div>
        </div>

        {/* Right visual scene matching ParentsShop.dc.html */}
        <div className="flex-[1_1_420px] relative min-h-[470px]" aria-hidden="true">
          <div className="relative h-[470px] rounded-[28px] bg-[#F9D5D3] overflow-hidden flex items-center justify-center">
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

            <svg viewBox="0 0 260 190" className="relative z-[1] w-[260px] h-[190px]" fill="none">
              <circle cx="104" cy="76" r="22" fill="#3D2C4A" />
              <path d="M70 144C70 118 85 104 104 104C123 104 136 118 136 144" fill="#C2456A" />
              <circle cx="160" cy="88" r="18" fill="#5A4385" />
              <path d="M134 144C134 123 146 112 160 112C174 112 186 123 186 144" fill="#F4A3B4" />
              <path
                d="M102 128L132 120L162 128V150L132 142L102 150V128Z"
                fill="#FFF4C7"
                stroke="#3D2C4A"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Floating Book 1: The Awkward Age */}
          <div
            className="float absolute -left-[18px] -bottom-[14px]"
            style={{ '--r': '-8deg' } as CSSProperties}
          >
            <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
              <div className="relative w-[124px] h-[170px] [transform-style:preserve-3d] [transform:rotateY(20deg)]">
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
                  className="absolute top-0 -left-[12px] w-[12px] h-[170px] origin-right [transform:rotateY(-90deg)] flex items-center justify-center overflow-hidden"
                  style={{ background: 'linear-gradient(180deg, #F2A23A, #D9672B 55%, #4B3A8C)' }}
                >
                  <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
                    The Awkward Age
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Book 2: My Body, My Bubble eBook */}
          <div
            className="float f2 absolute -right-[10px] -top-[16px]"
            style={{ '--r': '6deg' } as CSSProperties}
          >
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
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,.18), rgba(255,255,255,0) 40%)',
                }}
              />
            </div>
          </div>

          <div
            className="float f3 absolute right-[30px] bottom-[26px] bg-white rounded-[18px] px-3.5 py-3 w-[200px] shadow-[0_16px_30px_rgba(61,44,74,0.18)]"
            style={{ '--r': '-3deg' } as React.CSSProperties}
          >
            <div className="hand text-[22px] text-[#C2456A] leading-none">
              &ldquo;We read it together&rdquo;
            </div>
            <div className="text-[13px] mt-1 text-[#3D2C4A]">
              Awkward questions turned into honest chats. &middot; Ananya S., parent
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
