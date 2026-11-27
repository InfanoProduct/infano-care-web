'use client';

import { IMG_BASE, SAMPLE_TABS } from './awkward-age-data';

interface AwkwardAgeSampleProps {
  tab: number;
  pg: number;
  onSelectTab: (tab: number) => void;
  onPrevPg: () => void;
  onNextPg: () => void;
}

export function AwkwardAgeSample({
  tab,
  pg,
  onSelectTab,
  onPrevPg,
  onNextPg,
}: AwkwardAgeSampleProps) {
  const total = SAMPLE_TABS[tab][1];
  const isCoverAA = pg === 0 && tab === 0;
  const isCoverFG = pg === 0 && tab === 1;
  const isPage = pg > 0;
  const label = `${tab === 0 ? 'Gigi: The Awkward Age' : 'Gigi’s Field Guide workbook'} · pages ${
    pg === 0 ? 'cover–1' : `${pg * 2}–${pg * 2 + 1}`
  } of ${total}`;

  return (
    <section className="relative overflow-hidden bg-[#E3DAF5] py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[66%] top-[55%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[46%] top-[39%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[90%] top-[92%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[14%] top-[5%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[49%] top-[55%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[64%] top-[42%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FFE08A" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[17%] top-[72%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[17%] top-[27%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[90%] top-[70%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFE08A" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div id="sample" className="scroll-mt-24" />
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Read a few pages free</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Look inside before you buy
          </h2>
        </div>

        <div className="flex flex-col items-center gap-[18px]">
          <div
            role="tablist"
            aria-label="Sample"
            className="inline-flex gap-1.5 bg-white border border-[#F1E4E8] rounded-full p-1.5"
          >
            {SAMPLE_TABS.map(([tLabel, tPages], idx) => {
              const on = tab === idx;
              return (
                <button
                  key={tLabel}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => onSelectTab(idx)}
                  className={`min-h-[46px] px-5 rounded-full border-none font-extrabold transition-colors ${
                    on ? 'bg-[#3D2C4A] text-white' : 'bg-transparent text-[#3D2C4A]'
                  }`}
                >
                  {tLabel} · {tPages} pages
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-[18px] w-full justify-center">
            <button
              type="button"
              onClick={onPrevPg}
              aria-label="Previous page"
              className="flex-none w-14 h-14 rounded-full border-none bg-white shadow-[0_8px_20px_rgba(61,44,74,0.14)] text-[24px] font-black text-[#3D2C4A]"
            >
              ‹
            </button>

            <div className="pop flex gap-0 shadow-[0_30px_60px_rgba(61,44,74,0.2)] rounded-[8px] overflow-hidden bg-white">
              <div
                className="relative w-[min(30cqi,300px)] aspect-[0.72] grid place-items-center"
                style={{ background: pg === 0 ? '#FFFFFF' : '#FFFDF9' }}
              >
                {isCoverAA && (
                  <img
                    src={`${IMG_BASE}/cover-aa.webp`}
                    alt="The Awkward Age cover"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                {isCoverFG && (
                  <img
                    src={`${IMG_BASE}/cover-fg.webp`}
                    alt="Field Guide cover"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                {isPage && (
                  <span className="text-center p-5 text-[#6E5B7A] font-bold">
                    Sample page {pg * 2}
                    <br />
                    <span className="text-[13px] font-semibold">Real page image to come</span>
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 bottom-0 w-[22px]"
                  style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,.12))' }}
                />
              </div>

              <div className="relative w-[min(30cqi,300px)] aspect-[0.72] bg-[#FFFDF9] grid place-items-center">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[22px]"
                  style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.1), rgba(0,0,0,0))' }}
                />
                <span className="text-center p-5 text-[#6E5B7A] font-bold">
                  Sample page {pg * 2 + 1}
                  <br />
                  <span className="text-[13px] font-semibold">Real page image to come</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onNextPg}
              aria-label="Next page"
              className="flex-none w-14 h-14 rounded-full border-none bg-white shadow-[0_8px_20px_rgba(61,44,74,0.14)] text-[24px] font-black text-[#3D2C4A]"
            >
              ›
            </button>
          </div>

          <span className="font-extrabold text-[#6E5B7A]">{label}</span>
        </div>
      </div>
    </section>
  );
}
