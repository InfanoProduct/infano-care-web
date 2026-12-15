'use client';

import { useState } from 'react';
import { LEVELS, LEVEL_POSITIONS } from './mbb-promo-data';

export function MbbBraveMap() {
  const [lv, setLv] = useState(0);
  const L = LEVELS[lv];
  const [jx, jy] = LEVEL_POSITIONS[lv];

  return (
    <section
      id="map"
      aria-labelledby="map-h"
      className="relative overflow-hidden py-[80px]"
      style={{ background: 'linear-gradient(180deg, #FFF1E6, #FCE6EF)' }}
    >
      <span aria-hidden="true" className="bub left-[3%] h-[30px] w-[30px]" style={{ animationDelay: '-2s' }} />
      <span aria-hidden="true" className="bub left-[88%] h-[40px] w-[40px]" style={{ animationDelay: '-7s' }} />

      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-[28px] px-[24px]">
        <div className="reveal mx-auto flex max-w-[780px] flex-col gap-[8px] text-center">
          <div className="hand text-[30px] text-[#E8574A]">Tara’s Brave Map</div>
          <h2
            id="map-h"
            className="m-0 font-extrabold leading-[1.05]"
            style={{ fontSize: 'clamp(34px, 4.2cqi, 54px)' }}
          >
            Four stories, four brave powers, one family finale
          </h2>
          <p className="m-0 text-[18px] text-[#4A3A57]">
            Each level happens somewhere she knows: a birthday, a school check-up, a big family wedding, guests at home. So the lessons feel like her own life.
          </p>
        </div>

        <div className="overflow-x-auto px-[2px] pt-[8px] pb-[4px]">
          <div role="tablist" aria-label="Levels" className="relative h-[150px] min-w-[900px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 150"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <path
                d="M50 95 C 150 10, 220 10, 290 75 S 430 140, 510 70 S 650 0, 730 70 S 870 140, 950 60"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="26"
                strokeLinecap="round"
              />
              <path
                className="flow"
                d="M50 95 C 150 10, 220 10, 290 75 S 430 140, 510 70 S 650 0, 730 70 S 870 140, 950 60"
                fill="none"
                stroke="#F4A3B4"
                strokeWidth="4"
                strokeDasharray="2 14"
                strokeLinecap="round"
              />
            </svg>

            {LEVELS.map((item, i) => {
              const [x, y] = LEVEL_POSITIONS[i];
              const on = lv === i;
              return (
                <button
                  key={item.n}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setLv(i)}
                  aria-label={`${item.kick}: ${item.title}`}
                  className="stop absolute grid h-[72px] w-[72px] place-items-center rounded-full text-[28px] font-extrabold text-white"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: "'Baloo 2', sans-serif",
                    border: '5px solid #FFFFFF',
                    background: item.c,
                    opacity: on ? 1 : 0.7,
                    boxShadow: on
                      ? `0 0 0 5px ${item.c}, 0 14px 26px rgba(61,44,74,.28)`
                      : '0 8px 18px rgba(61,44,74,.16)',
                  }}
                >
                  {item.n}
                </button>
              );
            })}

            <img
              src="/my-body-my-bubble/promo/mbb-jugnu.webp"
              alt=""
              aria-hidden="true"
              className="hop absolute h-[50px] w-[50px] rounded-full border-[3px] border-white object-cover"
              style={{
                left: `${jx}%`,
                top: `${jy}%`,
                boxShadow: '0 0 0 6px rgba(242,181,68,.35), 0 8px 18px rgba(61,44,74,.25)',
                transform: 'translate(-10%, -130%)',
                transition:
                  'left .5s cubic-bezier(.2,1.2,.4,1), top .5s cubic-bezier(.2,1.2,.4,1)',
              }}
            />
          </div>
        </div>

        <div
          key={L.title}
          className="pop flex flex-wrap items-center gap-[28px] rounded-[36px] bg-white p-[26px]"
          style={{ boxShadow: '0 24px 60px rgba(61,44,74,.12)' }}
        >
          <figure className="relative m-0 min-w-0 flex-[1_1_440px]">
            <img
              src={L.img}
              alt={`A page from ${L.title}`}
              className="tiltin block aspect-[800/656] w-full rounded-[22px] object-cover"
              style={{ boxShadow: '0 16px 34px rgba(61,44,74,.18)' }}
            />
            <figcaption className="absolute bottom-[14px] left-[14px] rounded-full bg-[rgba(61,44,74,.85)] px-[12px] py-[6px] text-[13px] font-extrabold text-white">
              A real page from the book
            </figcaption>
          </figure>

          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-[12px]">
            <span
              className="self-start rounded-full px-[14px] py-[6px] text-[13px] font-black tracking-[.1em]"
              style={{ background: L.bg, color: L.ink }}
            >
              {L.kick}
            </span>
            <h3
              className="m-0 text-[40px] font-extrabold leading-[1.05]"
              style={{ fontFamily: "'Baloo 2', sans-serif", color: L.ink }}
            >
              {L.title}
            </h3>
            <p className="m-0 text-[18px] font-extrabold">{L.lesson}</p>
            <p className="m-0 text-[#4A3A57]">{L.desc}</p>

            <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
              {L.pts.map((pt) => (
                <li key={pt} className="flex items-center gap-[10px]">
                  <span
                    aria-hidden="true"
                    className="grid h-[24px] w-[24px] flex-none place-items-center rounded-full text-[13px] font-black"
                    style={{ background: L.bg, color: L.ink }}
                  >
                    ✓
                  </span>
                  {pt}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-[12px] rounded-[20px] bg-[#2E2A45] px-[16px] py-[12px] text-white">
              <img
                src="/my-body-my-bubble/promo/mbb-jugnu.webp"
                alt=""
                className="h-[40px] w-[40px] rounded-full object-cover"
              />
              <span className="text-[12px] font-black tracking-[.1em] text-[#FFE08A]">
                JUGNU’S GLOW
              </span>
              <span aria-label={`Glow ${lv + 1} of 5`} className="flex gap-[4px]">
                {[0, 1, 2, 3, 4].map((k) => (
                  <span
                    key={k}
                    aria-hidden="true"
                    className={`h-[18px] w-[18px] rounded-full ${k <= lv ? 'glowon' : ''}`}
                    style={{
                      background: k <= lv ? '#FFE08A' : 'rgba(255,255,255,.18)',
                    }}
                  />
                ))}
              </span>
              <span className="text-[14px] font-extrabold">Power: {L.power}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
