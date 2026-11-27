'use client';

import { READER_VIDEOS } from './awkward-age-data';

interface AwkwardAgeVoicesProps {
  vid: number | null;
  onToggleVid: (idx: number) => void;
}

export function AwkwardAgeVoices({ vid, onToggleVid }: AwkwardAgeVoicesProps) {
  return (
    <section className="relative overflow-hidden bg-[#FDEFF0] py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[86%] top-[7%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[15%] top-[67%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[50%] top-[46%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[37%] top-[76%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[76%] top-[35%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[33%] top-[54%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[34%] top-[15%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[39%] top-[4%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[9%] top-[27%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Reader voices</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Hear it from girls and parents
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {READER_VIDEOS.map(([who, what, bg], idx) => {
            const playing = vid === idx;
            return (
              <figure
                key={what}
                className="pcard m-0 bg-white border border-[#F1E4E8] rounded-[26px] pt-2.5 px-2.5 pb-4 flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => onToggleVid(idx)}
                  aria-label={`Play video: ${what}`}
                  className="relative aspect-[9/12] border-none rounded-[20px] overflow-hidden grid place-items-center p-0"
                  style={{ background: `linear-gradient(160deg, ${bg}, #3D2C4A)` }}
                >
                  {!playing ? (
                    <span className="w-[74px] h-[74px] rounded-full bg-white/95 grid place-items-center shadow-[0_10px_24px_rgba(0,0,0,0.25)]">
                      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5v14l11-7z" fill="#C2456A" />
                      </svg>
                    </span>
                  ) : (
                    <span className="pop text-white font-extrabold p-5 text-center">
                      Video plays here
                      <br />
                      <span className="text-[13px] font-semibold opacity-80">
                        Send the video file or link
                      </span>
                    </span>
                  )}
                  <span className="absolute left-3 bottom-3 bg-black/45 text-white rounded-full py-[3px] px-2.5 text-[12px] font-extrabold">
                    0:45
                  </span>
                </button>
                <figcaption className="px-1.5">
                  <strong>{who}</strong>
                  <br />
                  <span className="text-[14px] text-[#6E5B7A]">{what}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
