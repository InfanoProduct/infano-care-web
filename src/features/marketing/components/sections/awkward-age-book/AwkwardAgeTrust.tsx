import { TRUST_CARDS } from './awkward-age-data';

export function AwkwardAgeTrust() {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Why parents trust Infano</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Made with care, checked by experts
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
          {TRUST_CARDS.map((card) => (
            <div
              key={card.title}
              className="lift bg-white border border-[#F1E4E8] rounded-[26px] p-6 flex gap-4 items-start"
            >
              <span
                className="flex-none w-14 h-14 rounded-[18px] grid place-items-center"
                style={{ background: card.bg }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={card.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={card.icon} />
                </svg>
              </span>
              <span>
                <strong className="text-[19px] font-['Fraunces',serif]">{card.title}</strong>
                <br />
                <span className="text-[15px] text-[#4A3A57]">{card.desc}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
