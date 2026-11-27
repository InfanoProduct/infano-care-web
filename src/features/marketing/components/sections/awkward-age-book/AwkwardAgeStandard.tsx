import { STANDARD_CARDS } from './awkward-age-data';

export function AwkwardAgeStandard() {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[30%] top-[40%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[92%] top-[52%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[19%] top-[13%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FDEFF0" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[2%] top-[53%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[7%] top-[30%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[68%] top-[48%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[22%] top-[15%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FDEFF0" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" className="absolute left-[27%] top-[5%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[34%] top-[26%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">A new standard</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Why every girl deserves this guide
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
          {STANDARD_CARDS.map((card) => (
            <article
              key={card.title}
              className="pcard bg-white border border-[#F1E4E8] rounded-[28px] p-[26px] flex flex-col gap-3 relative overflow-hidden"
            >
              <span
                aria-hidden="true"
                className="absolute -right-10 -top-10 w-[140px] h-[140px] rounded-full opacity-60"
                style={{ background: card.bg }}
              />
              <span
                className="relative w-[60px] h-[60px] rounded-[18px] grid place-items-center"
                style={{ background: card.bg }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={card.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={card.icon} />
                </svg>
              </span>
              <span className="text-[12px] font-black tracking-[0.1em]" style={{ color: card.stroke }}>
                {card.tag}
              </span>
              <h3 className="m-0 text-[26px]">{card.title}</h3>
              <p className="m-0 text-[#4A3A57]">{card.desc}</p>
              <span
                className="mt-auto self-start rounded-full py-[5px] px-3 text-[13px] font-extrabold inline-flex gap-1.5 items-center"
                style={{ background: card.bg, color: card.stroke }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={card.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                </svg>
                {card.pill}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
