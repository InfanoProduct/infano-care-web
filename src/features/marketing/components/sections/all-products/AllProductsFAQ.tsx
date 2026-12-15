import { ALL_PRODUCTS_FAQS } from './all-products-data';

export function AllProductsFAQ() {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      {/* Decorative floating shapes */}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" className="absolute left-[7%] top-[13%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[46%] top-[23%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[32%] top-[79%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FDEFF0" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[77%] top-[6%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[55%] top-[83%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[92%] top-[67%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[69%] top-[58%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FDEFF0" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[34%] top-[6%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="absolute left-[46%] top-[61%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Good questions</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Before you pick a format
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 max-w-[860px] mx-auto w-full">
          {ALL_PRODUCTS_FAQS.map((faq) => (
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
