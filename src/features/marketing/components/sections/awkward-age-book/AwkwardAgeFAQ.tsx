import { BOOK_FAQS } from './awkward-age-data';

export function AwkwardAgeFAQ() {
  return (
    <section className="relative overflow-hidden bg-transparent py-[72px]">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Questions</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Before you order
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 max-w-[860px] mx-auto w-full">
          {BOOK_FAQS.map((faq) => (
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
