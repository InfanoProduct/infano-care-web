import Link from 'next/link';
import { formatInr } from './awkward-age-data';

interface AwkwardAgePurchaseOptionsProps {
  bookPrice: number | null;
}

export function AwkwardAgePurchaseOptions({ bookPrice }: AwkwardAgePurchaseOptionsProps) {
  return (
    <section className="relative overflow-hidden bg-white py-[72px]">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Get the book</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Three ways to bring Gigi home
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(270px,1fr))] gap-5">
          {/* Individual purchase */}
          <article className="pcard bg-white rounded-[28px] p-[26px] flex flex-col gap-3 border-[3px] border-[#C2456A]">
            <span className="w-14 h-14 rounded-[18px] bg-[#FDEFF0] grid place-items-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#A8365A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM19 19v2H6" />
              </svg>
            </span>
            <span className="text-[12px] font-black tracking-[0.1em] text-[#A8365A]">
              FOR YOUR FAMILY
            </span>
            <h3 className="m-0 text-[24px]">Individual purchase</h3>
            <p className="m-0 text-[#4A3A57]">
              Delivered to your door in English. Ships in 6–7 days, with cash on delivery.
            </p>
            <Link
              href="/checkout?product=the-awkward-age-book"
              className="mt-auto min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] !text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2"
            >
              {bookPrice !== null ? `Order now · ${formatInr(bookPrice)}` : 'Order now'}
            </Link>
          </article>

          {/* School adoption */}
          <article className="pcard bg-white rounded-[28px] p-[26px] flex flex-col gap-3 border border-[#F1E4E8]">
            <span className="w-14 h-14 rounded-[18px] bg-[#FFFAF6] grid place-items-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#A8365A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6" />
              </svg>
            </span>
            <span className="text-[12px] font-black tracking-[0.1em] text-[#A8365A]">
              FOR SCHOOLS
            </span>
            <h3 className="m-0 text-[24px]">School adoption</h3>
            <p className="m-0 text-[#4A3A57]">
              Bulk orders with curriculum guidance, discussion guides and teacher notes.
            </p>
            <Link
              href="/schools"
              className="mt-auto min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent !text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center"
            >
              Contact sales
            </Link>
          </article>

          {/* Gift a copy */}
          <article className="pcard bg-white rounded-[28px] p-[26px] flex flex-col gap-3 border border-[#F1E4E8]">
            <span className="w-14 h-14 rounded-[18px] bg-[#FFFAF6] grid place-items-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#A8365A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
              </svg>
            </span>
            <span className="text-[12px] font-black tracking-[0.1em] text-[#A8365A]">
              FOR SOMEONE SPECIAL
            </span>
            <h3 className="m-0 text-[24px]">Gift a copy</h3>
            <p className="m-0 text-[#4A3A57]">
              Gift wrap, a card with your note and an invoice without prices.
            </p>
            <Link
              href="/checkout?product=the-awkward-age-book&gift=true"
              className="mt-auto min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent !text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center"
            >
              Send as a gift
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
