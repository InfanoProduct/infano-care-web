'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ACTIVITY_SCREENS,
  ACTIVITY_TABS,
  DIAL_LEVELS,
  DOORS,
  DOOR_SITUATIONS,
  HAND_PEOPLE,
  SECRET_SITUATIONS,
} from './mbb-promo-data';

export function MbbPlaySection() {
  const [act, setAct] = useState(0);
  const [di, setDi] = useState(0);
  const [da, setDa] = useState<number | null>(null);
  const [dial, setDial] = useState<number | null>(null);
  const [si, setSi] = useState(0);
  const [sa, setSa] = useState<'surprise' | 'secret' | null>(null);
  const [hand, setHand] = useState<Record<number, boolean>>({});
  const [stars, setStars] = useState(0);
  const [bump, setBump] = useState(0);
  const [burst, setBurst] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const addStar = (n: number) => {
    setStars((s) => s + n);
    setBump((b) => b + 1);
    setBurst(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setBurst(false), 900);
  };

  const dq = DOOR_SITUATIONS[di];
  const dl = dial === null ? null : DIAL_LEVELS[dial];
  const sq = SECRET_SITUATIONS[si];
  const cols = ['#E8574A', '#3A9AD0', '#C9488A', '#F2B544', '#2F9A78'];
  const handNames = HAND_PEOPLE.filter((_, i) => hand[i]).map((h) => h[0]);
  const handMsg =
    handNames.length === 5 ? 'Her Helping Hand is ready!' : `${handNames.length} of 5 grown-ups`;

  return (
    <section
      id="play"
      aria-labelledby="play-h"
      className="relative overflow-hidden bg-[#2E2A45] py-[84px] text-white"
    >
      <span
        aria-hidden="true"
        className="blob absolute left-[-160px] top-[-120px] h-[480px] w-[480px] bg-[#7B4BA8] opacity-55"
      />
      <span
        aria-hidden="true"
        className="blob b2 absolute bottom-[-180px] right-[-200px] h-[520px] w-[520px] bg-[#E8574A] opacity-35"
      />
      <svg aria-hidden="true" className="twinkle absolute left-[40%] top-[8%]" width="18" height="18" viewBox="0 0 24 24">
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#FFE08A" />
      </svg>
      <svg aria-hidden="true" className="twinkle t2 absolute left-[70%] top-[90%]" width="12" height="12" viewBox="0 0 24 24">
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#FFFFFF" />
      </svg>

      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-[44px] px-[24px]">
        <div className="reveal flex min-w-0 flex-[1_1_360px] flex-col gap-[14px]">
          <div className="hand text-[30px] text-[#FFC9A3]">activities</div>
          <h2
            id="play-h"
            className="m-0 font-extrabold leading-[1.05] text-white"
            style={{ fontSize: 'clamp(34px, 4.2cqi, 54px)' }}
          >
            Not just read. <span className="text-[#FF8A7A]">Practised.</span>
          </h2>
          <p className="m-0 text-[18px] text-[#E4DDF0]">
            Safety words only help if they come out when it matters. So she taps, sorts, says and plays them. Try four of them here.
          </p>

          <div role="tablist" aria-label="Activities" className="flex flex-col gap-[10px]">
            {ACTIVITY_TABS.map(([id, title, sub, bg, ink], i) => {
              const on = act === i;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setAct(i)}
                  className="lift flex min-h-[66px] items-center gap-[14px] rounded-[22px] px-[16px] py-[10px] text-left text-white"
                  style={
                    on
                      ? { border: '2px solid #FFFFFF', background: 'rgba(255,255,255,.16)' }
                      : { border: '1.5px solid rgba(255,255,255,.18)', background: 'rgba(255,255,255,.05)' }
                  }
                >
                  <span
                    className="grid h-[44px] w-[44px] flex-none place-items-center rounded-[14px] text-[18px] font-black"
                    style={{ background: bg, color: ink }}
                  >
                    {i + 1}
                  </span>
                  <span>
                    <strong className="block text-[17px]">{title}</strong>
                    <span className="text-[14px] text-[#D8CFE6]">{sub}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="m-0 text-[15px] text-[#D8CFE6]">
            Plus a read-to-me story, the Top-to-Toe Song, Spot the Red Flags, Mouse-Tiger-Elephant, a Bubble Friend maker, stickers and a Family Promise Heart.
          </p>
        </div>

        <div className="flex min-w-0 flex-[1_1_500px] justify-center">
          <div
            className="relative w-full max-w-[540px] rounded-[44px] bg-[#15121F] p-[14px]"
            style={{
              boxShadow: '0 40px 80px rgba(0,0,0,.45), inset 0 0 0 2px rgba(255,255,255,.08)',
            }}
          >
            <div
              className="relative flex min-h-[560px] flex-col gap-[14px] overflow-hidden rounded-[32px] p-[22px] text-[#3D2C4A]"
              style={{ background: ACTIVITY_SCREENS[act] }}
            >
              <div className="flex items-center justify-between gap-[10px]">
                <span className="rounded-full bg-white px-[14px] py-[6px] text-[12px] font-black tracking-[.1em]">
                  {ACTIVITY_TABS[act][5]}
                </span>
                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-[6px] rounded-full bg-white px-[14px] py-[6px] text-[14px] font-black text-[#B8860B] ${
                    bump % 2 ? 'bump' : ''
                  }`}
                >
                  ★ {stars} stars
                </span>
              </div>

              {act === 0 && (
                <div className="flex flex-1 flex-col gap-[14px]">
                  <span className="text-[14px] font-extrabold text-[#6E5B7A]">
                    Door Detective · {di + 1} of 3 · Which door is it?
                  </span>
                  <div
                    key={di}
                    className="pop rounded-[24px] bg-white p-[22px] text-[24px] font-bold leading-[1.2]"
                    style={{
                      fontFamily: "'Baloo 2', sans-serif",
                      boxShadow: '0 12px 28px rgba(61,44,74,.1)',
                    }}
                  >
                    {dq[0]}
                  </div>
                  <div className="grid grid-cols-3 gap-[10px]">
                    {DOORS.map(([label, sub, color], i) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          if (da === null) {
                            setDa(i);
                            if (i === dq[1]) addStar(1);
                          }
                        }}
                        className="door flex min-h-[132px] flex-col items-center justify-end gap-[4px] rounded-[20px_20px_8px_8px] border-0 p-[10px] font-black text-white"
                        style={{
                          background: color,
                          ...(da === null
                            ? {}
                            : i === dq[1]
                            ? { outline: '4px solid #3D2C4A', outlineOffset: '3px' }
                            : { opacity: 0.45 }),
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="mb-auto mt-[52px] h-[10px] w-[10px] self-end rounded-full bg-white/90"
                        />
                        {label}
                        <span className="text-[12px] font-bold">{sub}</span>
                      </button>
                    ))}
                  </div>
                  {da !== null && (
                    <>
                      <div className="pop flex items-start gap-[12px] rounded-[20px] bg-white p-[14px]">
                        <img
                          src="/my-body-my-bubble/promo/mbb-bubbli.webp"
                          alt=""
                          className="h-[44px] w-[44px] flex-none rounded-full object-cover"
                        />
                        <span>
                          <strong>
                            {da === dq[1] ? 'Great door-detecting!' : 'Hmm, try thinking again:'}
                          </strong>{' '}
                          {dq[2]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDi((di + 1) % 3);
                          setDa(null);
                        }}
                        className="min-h-[48px] self-start rounded-full border-2 border-[#3D2C4A] bg-transparent px-[20px] font-extrabold text-[#3D2C4A]"
                      >
                        {di < 2 ? 'Next situation' : 'Play again'}
                      </button>
                    </>
                  )}
                </div>
              )}

              {act === 1 && (
                <div className="flex flex-1 flex-col items-center gap-[14px] text-center">
                  <span className="text-[16px] font-extrabold">
                    Start soft. Not listening? Turn it up. Pick a level and say it out loud.
                  </span>
                  <div className="relative h-[240px] w-[240px]">
                    <svg viewBox="0 0 200 200" width="240" height="240" aria-hidden="true">
                      <circle cx="100" cy="100" r="92" fill="#FFFFFF" />
                      <path d="M30 130 A 75 75 0 0 1 45 50" fill="none" stroke="#4CB782" strokeWidth="14" strokeLinecap="round" />
                      <path d="M62 36 A 75 75 0 0 1 138 36" fill="none" stroke="#F2B544" strokeWidth="14" strokeLinecap="round" />
                      <path d="M155 50 A 75 75 0 0 1 170 130" fill="none" stroke="#E8574A" strokeWidth="14" strokeLinecap="round" />
                      <g
                        className="needle"
                        style={{
                          transform: `rotate(${dl ? dl[2] : -90}deg)`,
                          transformOrigin: '100px 100px',
                        }}
                      >
                        <path d="M100 100 L 100 40" stroke="#3D2C4A" strokeWidth="7" strokeLinecap="round" />
                      </g>
                      <circle cx="100" cy="100" r="12" fill="#3D2C4A" />
                      <text x="100" y="150" textAnchor="middle" fontSize="13" fontWeight="800" fill="#6E5B7A">
                        MY VOICE
                      </text>
                    </svg>
                    {dial === 2 && <span aria-hidden="true" className="ring" />}
                  </div>
                  <div
                    className="pop font-extrabold leading-[1.05]"
                    style={{
                      fontFamily: "'Baloo 2', sans-serif",
                      fontSize: dl ? dl[3] : '26px',
                      color: dl ? dl[4] : '#6E5B7A',
                    }}
                  >
                    “{dl ? dl[1] : 'Turn the dial!'}”
                  </div>
                  <div role="radiogroup" aria-label="Voice level" className="flex flex-wrap justify-center gap-[8px]">
                    {DIAL_LEVELS.map(([label, , , , , color], i) => {
                      const on = dial === i;
                      return (
                        <button
                          key={label}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => {
                            if (dial === null || dial < i) addStar(1);
                            setDial(i);
                          }}
                          className="min-h-[50px] rounded-full px-[18px] font-black"
                          style={
                            on
                              ? { border: 'none', background: color, color: '#FFFFFF' }
                              : { border: `2px solid ${color}`, background: '#FFFFFF', color: '#3D2C4A' }
                          }
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[13px] text-[#4A3A57]">
                    In the eBook the dial listens to how loud she is. Nothing is ever recorded or sent.
                  </span>
                </div>
              )}

              {act === 2 && (
                <div className="flex flex-1 flex-col gap-[14px]">
                  <span className="text-[14px] font-extrabold text-[#6E5B7A]">
                    Secret or surprise? · {si + 1} of 3
                  </span>
                  <div
                    key={si}
                    className="pop rounded-[24px] bg-white p-[22px] text-[24px] font-bold leading-[1.2]"
                    style={{ fontFamily: "'Baloo 2', sans-serif" }}
                  >
                    {sq[0]}
                  </div>
                  <div className="flex gap-[10px]">
                    <button
                      type="button"
                      onClick={() => {
                        if (sa === null) {
                          setSa('surprise');
                          if (sq[1] === 'surprise') addStar(1);
                        }
                      }}
                      className="min-h-[64px] flex-1 rounded-[18px] text-[18px] font-black"
                      style={
                        sa === 'surprise'
                          ? { border: 'none', color: '#FFFFFF', background: '#3FA673' }
                          : { border: '2px solid #EDE3EE', background: '#FFFFFF', color: '#3D2C4A' }
                      }
                    >
                      Surprise
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (sa === null) {
                          setSa('secret');
                          if (sq[1] === 'secret') addStar(1);
                        }
                      }}
                      className="min-h-[64px] flex-1 rounded-[18px] text-[18px] font-black"
                      style={
                        sa === 'secret'
                          ? { border: 'none', color: '#FFFFFF', background: '#E8574A' }
                          : { border: '2px solid #EDE3EE', background: '#FFFFFF', color: '#3D2C4A' }
                      }
                    >
                      Secret
                    </button>
                  </div>
                  {sa !== null && (
                    <>
                      <div className="pop flex items-start gap-[12px] rounded-[20px] bg-white p-[14px]">
                        <img
                          src="/my-body-my-bubble/promo/mbb-gigi.webp"
                          alt=""
                          className="h-[44px] w-[44px] flex-none rounded-full object-cover"
                        />
                        <span>
                          <strong>{sa === sq[1] ? 'Yes!' : 'Not quite.'}</strong> {sq[2]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSi((si + 1) % 3);
                          setSa(null);
                        }}
                        className="min-h-[48px] self-start rounded-full border-2 border-[#3D2C4A] bg-transparent px-[20px] font-extrabold text-[#3D2C4A]"
                      >
                        {si < 2 ? 'Next one' : 'Play again'}
                      </button>
                    </>
                  )}
                  <span className="mt-auto text-[13px] text-[#4A3A57]">
                    The rule: a surprise is something everyone finds out soon. If not, tell a grown-up.
                  </span>
                </div>
              )}

              {act === 3 && (
                <div className="flex flex-1 flex-col items-center gap-[12px] text-center">
                  <span className="text-[16px] font-extrabold">
                    Five grown-ups she can always tell. Tap each finger to add one.
                  </span>
                  <div className="relative h-[280px] w-[280px]">
                    <svg viewBox="0 0 200 200" width="280" height="280" aria-hidden="true">
                      <path
                        d="M60 190 C 50 160 46 130 52 110 L 52 70 Q 52 60 61 60 Q 70 60 70 70 L 70 100 L 72 40 Q 72 30 81 30 Q 90 30 90 40 L 90 96 L 92 26 Q 92 16 101 16 Q 110 16 110 26 L 110 96 L 112 38 Q 112 28 121 28 Q 130 28 130 38 L 130 110 L 146 84 Q 152 74 160 79 Q 167 84 162 94 L 140 150 C 134 170 128 182 124 190 Z"
                        fill="#FFFFFF"
                        stroke="#24735A"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {HAND_PEOPLE.map(([name, x, y], i) => {
                      const picked = !!hand[i];
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            if (!hand[i]) {
                              setHand((prev) => ({ ...prev, [i]: true }));
                              addStar(1);
                            }
                          }}
                          aria-label={picked ? `${name} added` : 'Add a trusted grown-up'}
                          className={`absolute grid h-[46px] w-[46px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white text-[15px] font-black ${
                            picked ? '' : 'fing'
                          }`}
                          style={{
                            left: `${x}%`,
                            top: `${y}%`,
                            boxShadow: '0 6px 14px rgba(61,44,74,.2)',
                            ...(picked
                              ? { background: cols[i], color: '#FFFFFF' }
                              : { background: '#FFFFFF', color: cols[i], borderColor: cols[i] }),
                          }}
                        >
                          {picked ? '✓' : String(i + 1)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex min-h-[36px] flex-wrap justify-center gap-[6px]">
                    {handNames.map((nm) => (
                      <span key={nm} className="pop rounded-full bg-white px-[12px] py-[6px] text-[14px] font-extrabold">
                        {nm}
                      </span>
                    ))}
                  </div>
                  <span className="font-black text-[#24735A]">{handMsg}</span>
                </div>
              )}

              {burst && (
                <span aria-hidden="true" className="burst absolute right-[70px] top-[50px]">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
