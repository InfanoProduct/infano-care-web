import { USE_CASES } from './all-products-data';

export function AllProductsUseCases() {
  return (
    <section className="relative overflow-hidden bg-transparent py-[72px]">
      {/* Decorative floating shapes */}
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[79%] top-[34%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[88%] top-[85%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="absolute left-[3%] top-[61%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#FFF4C7" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[83%] top-[8%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#F7B4C3" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[14%] top-[49%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[31%] top-[50%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FFF4C7" />
      </svg>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" className="absolute left-[73%] top-[33%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#F7B4C3" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[93%] top-[29%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[35%] top-[25%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FFF4C7" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">How families use them</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Every girl learns differently
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-[18px]">
          {USE_CASES.map((item) => (
            <figure
              key={item.title}
              className="lift m-0 flex flex-col gap-3 bg-white rounded-[28px] p-[10px_10px_18px] border border-[#F1E4E8]"
            >
              <div
                className="relative h-[230px] rounded-[22px] overflow-hidden"
                style={{ background: item.bg }}
              >
                <img
                  src={item.img}
                  alt={item.alt}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover block"
                  style={{ objectPosition: item.objPos }}
                />
              </div>
              <figcaption className="px-1.5 flex gap-2.5 items-start">
                <span
                  className="flex-none w-9 h-9 rounded-[11px] grid place-items-center"
                  style={{ background: item.bg }}
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#3D2C4A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={item.icon} />
                  </svg>
                </span>
                <span className="min-w-0">
                  <strong className="block text-[15px] leading-snug font-['Fraunces',serif] whitespace-nowrap">{item.title}</strong>
                  <span className="block text-[14px] text-[#4A3A57] mt-0.5">{item.desc}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
