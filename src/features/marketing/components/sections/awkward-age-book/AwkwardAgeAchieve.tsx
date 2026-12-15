import { ACHIEVE_CARDS } from './awkward-age-data';

export function AwkwardAgeAchieve() {
  return (
    <section className="relative overflow-hidden bg-transparent py-[72px]">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">What she’ll gain</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            What you’ll achieve with this book
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[18px]">
          {ACHIEVE_CARDS.map((card) => (
            <div
              key={card.num}
              className="lift rounded-[26px] p-6 flex flex-col gap-2.5 relative"
              style={{ background: card.bg }}
            >
              <span className="absolute right-[18px] top-[14px] font-['Fraunces',serif] font-black text-[44px] text-white/90">
                {card.num}
              </span>
              <span className="w-[54px] h-[54px] rounded-[16px] bg-white grid place-items-center">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={card.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={card.icon} />
                </svg>
              </span>
              <strong className="text-[20px] font-['Fraunces',serif]">{card.title}</strong>
              <span className="text-[15px] text-[#4A3A57]">{card.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
