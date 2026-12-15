'use client';

import { useState } from 'react';
import { CREW, FAMILY_GROWNUPS } from './mbb-promo-data';

export function MbbCrewSection() {
  const [who, setWho] = useState(0);
  const cur = CREW[who];

  return (
    <section id="crew" aria-labelledby="crew-h" className="relative overflow-hidden pt-[64px] pb-[80px]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-[28px] px-[24px]">
        <div className="reveal mx-auto flex max-w-[760px] flex-col gap-[8px] text-center">
          <span className="inline-flex items-center gap-[8px] self-center rounded-full bg-[#3D2C4A] px-[14px] py-[6px] text-[13px] font-black tracking-[.12em] text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="7" width="20" height="11" rx="5" />
              <path d="M7 11v3M5.5 12.5h3M15 12h.01M18 13h.01" />
            </svg>
            PLAYER SELECT
          </span>
          <h2
            id="crew-h"
            className="m-0 font-extrabold leading-[1.05]"
            style={{ fontSize: 'clamp(34px, 4.2cqi, 54px)' }}
          >
            Meet the crew she’ll want to read with, every night
          </h2>
          <p className="m-0 text-[18px] text-[#4A3A57]">
            Tap a character. Then find the one who’s hiding.
          </p>
        </div>

        <div role="radiogroup" aria-label="Characters" className="flex flex-wrap justify-center gap-[12px]">
          {CREW.map((c, i) => {
            const on = who === i;
            return (
              <button
                key={c.name}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setWho(i)}
                className="chip flex min-h-[92px] items-center gap-[12px] rounded-full p-[6px_24px_6px_6px] text-[19px] font-black"
                style={
                  on
                    ? {
                        border: 'none',
                        background: i === 4 ? '#2E2A45' : c.ink,
                        color: '#FFFFFF',
                        boxShadow: '0 10px 22px rgba(61,44,74,.25)',
                      }
                    : {
                        border: '2px solid #EDE3EE',
                        background: '#FFFFFF',
                        color: '#3D2C4A',
                      }
                }
              >
                <img
                  src={c.face}
                  alt=""
                  className="h-[80px] w-[80px] rounded-full object-cover"
                  style={i === 4 && !on ? { filter: 'brightness(0) opacity(.75)' } : undefined}
                />
                {c.name}
              </button>
            );
          })}
        </div>

        <div
          key={cur.name}
          className="pop relative flex flex-wrap items-center gap-[30px] rounded-[40px] p-[30px]"
          style={{
            background: cur.panel,
            color: cur.text,
            boxShadow: '0 24px 60px rgba(61,44,74,.14)',
          }}
        >
          <div className="relative flex flex-[0_1_320px] justify-center">
            <span
              aria-hidden="true"
              className="halo absolute inset-[-10px] rounded-[40px] opacity-35"
              style={{ border: `3px dashed ${cur.ink}` }}
            />
            <img
              src={cur.img}
              alt={cur.alt}
              className="bob relative h-[330px] w-[300px] rounded-[32px] border-[6px] border-white object-cover"
              style={{ boxShadow: '0 20px 40px rgba(61,44,74,.22)' }}
            />
            <span
              className="absolute left-[14px] top-[14px] rounded-full px-[12px] py-[5px] text-[12px] font-black tracking-[.1em] text-white"
              style={{ background: cur.ink }}
            >
              {cur.badge}
            </span>
          </div>

          <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-[14px]">
            <div className="flex flex-wrap items-baseline gap-[10px]">
              <h3
                className="m-0 text-[54px] font-extrabold leading-none"
                style={{ fontFamily: "'Baloo 2', sans-serif", color: cur.ink }}
              >
                {cur.name}
              </h3>
              <span className="font-extrabold opacity-80">{cur.sub}</span>
            </div>

            <p className="hand m-0 text-[30px] leading-[1.15]">{cur.tagline}</p>

            <div className="grid grid-cols-2 gap-[14px]">
              {cur.stats.map(([label, val]) => (
                <div key={label}>
                  <span className="block text-[12px] font-black tracking-[.1em] opacity-80">{label}</span>
                  <div className="mt-[6px] flex gap-[4px]">
                    {[0, 1, 2, 3, 4].map((k) => (
                      <span
                        key={k}
                        className="barfill h-[10px] flex-1 rounded-full"
                        style={{
                          background:
                            k < val ? cur.ink : who === 4 ? 'rgba(255,255,255,.15)' : '#EDE3EE',
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex flex-col gap-[4px] rounded-[22px] px-[18px] py-[16px]"
              style={{ background: cur.factBg }}
            >
              <span className="text-[12px] font-black tracking-[.1em]" style={{ color: cur.ink }}>
                ✦ FUN FACT
              </span>
              <span className="text-[17px]">{cur.fact}</span>
            </div>

            <div
              className="flex flex-col gap-[4px] rounded-[22px] px-[18px] py-[16px]"
              style={{ background: cur.factBg }}
            >
              <span className="text-[12px] font-black tracking-[.1em]" style={{ color: cur.ink }}>
                WHAT SHE TEACHES YOUR CHILD
              </span>
              <span className="text-[17px]">{cur.teach}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-[14px]">
          <span className="font-black text-[#6E5B7A]">Plus the safe grown-ups:</span>
          {FAMILY_GROWNUPS.map(([name, role, img]) => (
            <span
              key={name}
              className="lift inline-flex items-center gap-[10px] rounded-full border border-[#F1E4E8] bg-white p-[6px_20px_6px_6px]"
            >
              <img src={img} alt="" className="h-[72px] w-[72px] rounded-full object-cover" />
              <span className="flex flex-col leading-[1.2]">
                <strong className="text-[18px]">{name}</strong>
                <span className="text-[14px] text-[#6E5B7A]">{role}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
