import { COMPARISON_ROWS } from './all-products-data';

export function AllProductsComparison() {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      {/* Decorative floating shapes */}
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="absolute left-[57%] top-[73%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#E3DAF5" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className="absolute left-[57%] top-[67%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#FDEFF0" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[23%] top-[67%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#D4EFE4" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[80%] top-[80%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="absolute left-[12%] top-[59%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#FDEFF0" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[18%] top-[13%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#D4EFE4" />
      </svg>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" className="absolute left-[76%] top-[52%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#E3DAF5" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[83%] top-[80%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#FDEFF0" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[79%] top-[3%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#D4EFE4" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Same Gigi, three ways</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Not sure which format? Here’s the difference.
          </h2>
          <p className="m-0 text-[18px] text-[#5E4B6B]">
            All three are written for girls 10 to 14 and reviewed by our experts. Many families start with paperback and add the course.
          </p>
        </div>

        <div className="bg-white border border-[#F1E4E8] rounded-[26px] overflow-x-auto p-1.5">
          <table className="w-full border-collapse text-[15px] min-w-[760px]">
            <thead>
              <tr>
                <th scope="col" className="p-4" />
                <th scope="col" className="py-[18px] px-[14px] text-left min-w-[200px]">
                  <span className="inline-block rounded-full py-[3px] px-[11px] text-[11px] font-black tracking-[0.1em] bg-[#FFF4C7] text-[#8A6410]">
                    PAPERBACK
                  </span>
                  <div className="font-['Fraunces',serif] text-[21px] mt-1.5">Book + workbook</div>
                </th>
                <th scope="col" className="py-[18px] px-[14px] text-left min-w-[200px]">
                  <span className="inline-block rounded-full py-[3px] px-[11px] text-[11px] font-black tracking-[0.1em] bg-[#D8ECF8] text-[#2F6494]">
                    eBOOK
                  </span>
                  <div className="font-['Fraunces',serif] text-[21px] mt-1.5">eBook</div>
                </th>
                <th scope="col" className="py-[18px] px-[14px] text-left min-w-[200px] bg-[#FFF7F8] rounded-t-[20px]">
                  <span className="inline-block rounded-full py-[3px] px-[11px] text-[11px] font-black tracking-[0.1em] bg-[#FDEFF0] text-[#A8365A]">
                    COURSE
                  </span>
                  <div className="font-['Fraunces',serif] text-[21px] mt-1.5">HerNext course</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="p-[14px] border-t border-[#F1E4E8] text-left font-extrabold">
                    <span className="inline-flex gap-2.5 items-center">
                      <span className="w-8 h-8 rounded-[10px] bg-[#FFFAF6] grid place-items-center shrink-0">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={row.icon} />
                        </svg>
                      </span>
                      {row.label}
                    </span>
                  </th>
                  <td className="p-[14px] border-t border-[#F1E4E8]">{row.print}</td>
                  <td className="p-[14px] border-t border-[#F1E4E8]">{row.ebook}</td>
                  <td className="p-[14px] border-t border-[#F1E4E8] bg-[#FFF7F8]">{row.course}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
