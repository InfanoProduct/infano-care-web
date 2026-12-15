import { IMG_BASE } from './awkward-age-data';

export function AwkwardAgeQuote() {
  return (
    <section className="relative overflow-hidden bg-[#FDEFF0] py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[29%] top-[49%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[16%] top-[26%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
      </svg>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[10%] top-[19%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[64%] top-[28%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="absolute left-[82%] top-[5%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[62%] top-[60%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#F7B4C3" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[63%] top-[75%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[51%] top-[13%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[29%] top-[4%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-9 items-center">
          <div className="relative h-[380px] rounded-[32px] overflow-hidden shadow-[0_24px_50px_rgba(61,44,74,0.16)]">
            <img
              src={`${IMG_BASE}/aa-reading.webp`}
              alt="A girl reading The Awkward Age in a window seat"
              className="w-full h-full object-cover object-[58%_45%] block"
            />
          </div>

          <figure className="m-0 flex flex-col gap-[18px] relative">
            <span aria-hidden="true" className="font-['Fraunces',serif] text-[140px] leading-[0.6] text-[#F4A3B4]">
              “
            </span>
            <blockquote className="m-0 font-['Fraunces',serif] font-bold text-[clamp(28px,3.4cqi,42px)] leading-[1.2]">
              Reading this with my daughter turned awkward questions into honest chats.
            </blockquote>
            <p className="m-0 text-[17px] text-[#4A3A57]">
              The illustrations made her laugh, and the prompts gave us words we didn’t have.
            </p>
            <figcaption className="flex gap-3 items-center">
              <span className="w-12 h-12 rounded-full bg-[#E3DAF5] grid place-items-center font-black text-[#5A4385]">
                AS
              </span>
              <span>
                <strong>Ananya S.</strong>
                <br />
                <span className="text-[14px] text-[#6E5B7A]">Parent · ★★★★★</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
