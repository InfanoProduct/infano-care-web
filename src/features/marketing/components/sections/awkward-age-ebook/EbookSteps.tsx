import { EBOOK_STEPS } from './awkward-age-ebook-data';

export function EbookSteps() {
  return (
    <section className="relative overflow-hidden bg-transparent py-[18px]">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-0 bg-white border border-[#F1E4E8] rounded-[30px] overflow-hidden">
          {EBOOK_STEPS.map((item, idx) => (
            <div
              key={item.step}
              className={`p-6 flex gap-[14px] items-start ${
                idx > 0 ? 'border-t md:border-t-0 md:border-l-[1.5px] border-dashed border-[#EADFE6]' : ''
              }`}
            >
              <span
                className="flex-none w-[52px] h-[52px] rounded-[16px] grid place-items-center"
                style={{ background: item.bg }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={item.stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={item.icon} />
                </svg>
              </span>
              <span>
                <span className="text-[12px] font-black tracking-[0.1em]" style={{ color: item.stroke }}>
                  {item.step}
                </span>
                <strong className="block text-[20px] font-['Fraunces',serif]">{item.title}</strong>
                <span className="text-[14px] text-[#4A3A57]">{item.desc}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
