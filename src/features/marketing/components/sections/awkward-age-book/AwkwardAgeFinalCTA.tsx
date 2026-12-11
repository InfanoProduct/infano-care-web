import Link from 'next/link';
import { IMG_BASE, formatInr } from './awkward-age-data';

interface AwkwardAgeFinalCTAProps {
  bookPrice: number | null;
  bookMrp: number | null;
}

export function AwkwardAgeFinalCTA({ bookPrice, bookMrp }: AwkwardAgeFinalCTAProps) {
  return (
    <section className="relative overflow-hidden bg-transparent py-10">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div
          className="rounded-[36px] p-10 flex flex-wrap gap-[34px] items-center justify-between relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #FFE3B8, #F7B4C3 60%, #CDBDF0)' }}
        >
          <div className="flex-[2_1_380px] flex flex-col gap-[14px]">
            <div className="hand text-[30px] text-[#A8365A]">her story starts here</div>
            <h2 className="m-0 text-[clamp(32px,4.2cqi,52px)] leading-[1.05]">
              Ready to start the journey?
            </h2>
            <p className="m-0 text-[18px]">
              A private, expert-checked companion for the years she’ll remember.
            </p>
            <div className="flex gap-3 flex-wrap items-center">
              <Link
                href="/checkout?product=the-awkward-age-book"
                className="min-h-[56px] px-[26px] rounded-full border-none bg-[#C2456A] !text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2"
              >
                {bookPrice !== null ? `Get my copy · ${formatInr(bookPrice)}` : 'Get my copy'}
              </Link>
              <span className="font-bold">
                {bookMrp !== null && bookPrice !== null && bookMrp > bookPrice && (
                  <>
                    <span className="line-through text-[#6E5B7A]">{formatInr(bookMrp)}</span> ·{' '}
                  </>
                )}
                Launch offer
              </span>
            </div>
          </div>

          <div className="flex-[1_1_220px] flex justify-center">
            <div className="flex-none [perspective:900px] [filter:drop-shadow(0_16px_14px_rgba(61,44,74,0.28))]">
              <div className="relative w-[170px] h-[235px] [transform-style:preserve-3d] [transform:rotateY(-20deg)]">
                <img
                  src={`${IMG_BASE}/cover-aa.webp`}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover rounded-[1px_4px_4px_1px] block"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[1px_4px_4px_1px]"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,.30) 0, rgba(255,255,255,.28) 2.2%, rgba(0,0,0,.12) 4.5%, rgba(0,0,0,0) 9%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.22) 52%, rgba(255,255,255,0) 62%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute top-0 -left-[18px] w-[18px] h-[235px] origin-right [transform:rotateY(-90deg)] flex items-center justify-center overflow-hidden"
                  style={{ background: 'linear-gradient(180deg, #F2A23A, #D9672B 55%, #4B3A8C)' }}
                >
                  <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-extrabold tracking-[0.04em] text-white whitespace-nowrap">
                    The Awkward Age
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
