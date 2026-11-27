import { TRUST_PILLARS } from './all-products-data';

export function AllProductsTrustPillars() {
  return (
    <section className="relative overflow-hidden bg-transparent py-14">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
          {TRUST_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="lift bg-white border border-[#F1E4E8] rounded-[26px] p-[22px] flex flex-col gap-2.5"
            >
              <span
                className="w-[52px] h-[52px] rounded-[16px] grid place-items-center"
                style={{ background: pillar.bg }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3D2C4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={pillar.icon} />
                </svg>
              </span>
              <strong className="text-[18px]">{pillar.title}</strong>
              <span className="text-[15px] text-[#4A3A57]">{pillar.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
