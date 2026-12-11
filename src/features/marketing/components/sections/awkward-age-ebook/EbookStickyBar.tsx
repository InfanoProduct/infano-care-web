import Link from 'next/link';
import { EBOOK_OPTIONS, formatInr } from './awkward-age-ebook-data';

interface EbookStickyBarProps {
  opt: number;
  ebookPrice: number | null;
  bundlePrice: number | null;
}

export function EbookStickyBar({ opt, ebookPrice, bundlePrice }: EbookStickyBarProps) {
  const cur = EBOOK_OPTIONS[opt];
  const curPrice = opt === 1 ? bundlePrice : ebookPrice;

  return (
    <div className="sticky bottom-4 z-[25] flex justify-center pointer-events-none px-4 pb-6">
      <div className="pointer-events-auto bg-white border border-[#F1E4E8] rounded-full py-2 pr-2 pl-4 flex gap-[14px] items-center shadow-[0_18px_40px_rgba(61,44,74,0.2)]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2F6494" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
        </svg>
        <span className="hidden sm:inline font-extrabold">{cur.title}</span>
        {curPrice !== null && <span className="font-black">{formatInr(curPrice)}</span>}
        <Link
          href={`/checkout?product=${opt === 1 ? 'digital-starter-bundle' : 'the-awkward-age-ebook'}`}
          className="min-h-[46px] px-5 rounded-full bg-[#C2456A] !text-white font-extrabold no-underline inline-flex items-center"
        >
          Buy &amp; read now
        </Link>
      </div>
    </div>
  );
}
