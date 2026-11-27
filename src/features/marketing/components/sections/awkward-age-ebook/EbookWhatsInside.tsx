import type { CSSProperties } from 'react';
import { IMG_BASE, WHATS_INSIDE_STATS } from './awkward-age-ebook-data';

export function EbookWhatsInside() {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[48%] top-[44%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[21%] top-[51%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#D8ECF8" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[70%] top-[37%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FDEFF0" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[93%] top-[75%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#D8ECF8" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[31%] top-[86%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[56%] top-[21%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#D8ECF8" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[92%] top-[42%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FDEFF0" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[32%] top-[85%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#D8ECF8" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[15%] top-[77%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-8 items-center">
          <div className="flex flex-col gap-[14px]">
            <div className="max-w-[760px]">
              <div className="hand text-[28px] text-[#C2456A]">What’s inside</div>
              <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
                Everything she needs, on any screen
              </h2>
              <p className="m-0 text-[18px] text-[#5E4B6B]">
                Read online in her own Infano space. Sign in with your phone number and an OTP.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {WHATS_INSIDE_STATS.map((stat) => (
                <div
                  key={stat.title}
                  className="bg-white border border-[#F1E4E8] rounded-[20px] p-4 flex flex-col gap-1.5"
                >
                  <span
                    className="w-10 h-10 rounded-[12px] grid place-items-center"
                    style={{ background: stat.bg }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stat.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={stat.icon} />
                    </svg>
                  </span>
                  <strong className="text-[20px] font-['Fraunces',serif]">{stat.title}</strong>
                  <span className="text-[13px] text-[#6E5B7A]">{stat.sub}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex justify-center items-center min-h-[360px]">
            <div aria-hidden="true" className="absolute w-[320px] h-[320px] rounded-full bg-[#FDEFF0]" />
            <div className="relative">
              <div
                className="tilt relative w-[110px] h-[220px] flex-none rounded-[22px] bg-[#1E1530] p-1.5 shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
                style={{ '--r': '-6deg' } as CSSProperties}
              >
                <img
                  src={`${IMG_BASE}/hernext-screen.webp`}
                  alt="A HerNext lesson screen"
                  className="w-full h-full object-cover object-top rounded-[15px] block"
                />
              </div>
            </div>
            <div className="relative -ml-[30px] mt-20">
              <div
                className="tilt relative w-[170px] h-[230px] flex-none rounded-[16px] bg-[#1E1530] p-[7px] shadow-[0_16px_30px_rgba(61,44,74,0.28)]"
                style={{ '--r': '5deg' } as CSSProperties}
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
          </div>
        </div>
      </div>
    </section>
  );
}
