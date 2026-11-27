import { EBOOK_FAQS } from './awkward-age-ebook-data';

export function EbookFAQ() {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Quick questions</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Good to know
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-3">
          {EBOOK_FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group bg-white border border-[#F1E4E8] rounded-[26px] px-5"
            >
              <summary className="min-h-[60px] flex items-center justify-between gap-3 font-extrabold text-[17px] cursor-pointer">
                {faq.q}
                <span
                  aria-hidden="true"
                  className="flex-none w-[30px] h-[30px] rounded-full bg-[#FDEFF0] grid place-items-center transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-0 mb-[18px] text-[#4A3A57]">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
