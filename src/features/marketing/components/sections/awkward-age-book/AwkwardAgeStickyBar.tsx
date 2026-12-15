import Link from 'next/link';
import { IMG_BASE } from './awkward-age-data';

interface AwkwardAgeStickyBarProps {
  fg: boolean;
}

export function AwkwardAgeStickyBar({ fg }: AwkwardAgeStickyBarProps) {
  return (
    <div className="sticky bottom-4 z-[25] flex justify-center pointer-events-none px-4 pb-6">
      <div className="pointer-events-auto bg-white border border-[#F1E4E8] rounded-full py-2 pr-2 pl-2.5 flex gap-[14px] items-center shadow-[0_18px_40px_rgba(61,44,74,0.2)]">
        <div className="relative w-[34px] h-[47px] flex-none rounded-[2px_5px_5px_2px] overflow-hidden shadow-[0_14px_24px_rgba(61,44,74,0.25)]">
          <img
            src={`${IMG_BASE}/cover-aa.webp`}
            alt=""
            className="w-full h-full object-cover block"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,.28) 0, rgba(255,255,255,.25) 3%, rgba(0,0,0,.1) 6%, rgba(0,0,0,0) 11%), linear-gradient(115deg, rgba(255,255,255,0) 42%, rgba(255,255,255,.2) 52%, rgba(255,255,255,0) 62%)',
            }}
          />
        </div>
        <span className="hidden sm:inline font-extrabold">The Awkward Age</span>
        <span className="font-black">
          {fg ? 'Book + Field Guide · ₹799' : '₹499 · 50% off'}
        </span>
        <Link
          href={`/checkout?product=${fg ? 'print-reader-bundle' : 'the-awkward-age-book'}`}
          className="min-h-[46px] px-5 rounded-full bg-[#C2456A] !text-white font-extrabold no-underline inline-flex items-center"
        >
          Buy now
        </Link>
      </div>
    </div>
  );
}
