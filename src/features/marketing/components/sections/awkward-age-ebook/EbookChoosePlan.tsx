'use client';

import Link from 'next/link';
import { CHOOSE_CARDS, formatInr } from './awkward-age-ebook-data';

interface EbookChoosePlanProps {
  opt: number;
  onSelectOpt: (idx: number) => void;
  ebookPrice: number | null;
  coursePrice: number | null;
  bundlePrice: number | null;
}

export function EbookChoosePlan({
  opt,
  onSelectOpt,
  ebookPrice,
  coursePrice,
  bundlePrice,
}: EbookChoosePlanProps) {
  const separateSum =
    ebookPrice !== null && coursePrice !== null ? ebookPrice + coursePrice : null;
  const bundleSave =
    separateSum !== null && bundlePrice !== null ? separateSum - bundlePrice : null;
  return (
    <section className="relative overflow-hidden bg-transparent py-[72px]">
      {/* Decorative shapes */}
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" className="absolute left-[4%] top-[38%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" className="absolute left-[59%] top-[49%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="absolute left-[58%] top-[78%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#F7B4C3" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="absolute left-[77%] top-[4%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" className="absolute left-[55%] top-[75%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="absolute left-[79%] top-[72%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E3DAF5" />
      </svg>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" className="absolute left-[50%] top-[24%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#F7B4C3" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="absolute left-[13%] top-[17%] opacity-55">
        <path d="M12 4v16M4 12h16" stroke="#E3DAF5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" className="absolute left-[19%] top-[14%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#F7B4C3" strokeWidth="2.5" />
      </svg>

      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Choose her way in</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4cqi,46px)] leading-[1.1] text-[#3D2C4A]">
            Start reading in the next minute
          </h2>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6 max-w-[980px] mx-auto w-full">
          {CHOOSE_CARDS.map((card, i) => {
            const selected = opt === i;
            return (
              <article
                key={card.title}
                className={`pcard relative rounded-[30px] p-7 flex flex-col gap-[14px] ${
                  card.best ? 'border-[3px] border-[#C2456A]' : 'border border-[#F1E4E8]'
                }`}
                style={{ background: card.bg }}
              >
                {card.best && (
                  <span className="absolute -top-[13px] left-6 bg-[#C2456A] text-white rounded-full py-1 px-[14px] text-[12px] font-black tracking-[0.08em]">
                    BEST VALUE
                  </span>
                )}
                <span className="text-[12px] font-black tracking-[0.1em]" style={{ color: card.ink }}>
                  {card.kick}
                </span>
                <h3 className="m-0 text-[28px] leading-[1.1]">{card.title}</h3>
                <ul className="m-0 p-0 list-none flex flex-col gap-2">
                  {card.pts.map((pt) => (
                    <li key={pt} className="flex gap-2.5 items-start">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C2456A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mt-1 shrink-0" aria-hidden="true">
                        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                      </svg>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-baseline gap-2.5 flex-wrap">
                  {(i === 1 ? bundlePrice : ebookPrice) !== null && (
                    <span className="text-[40px] font-black">
                      {formatInr((i === 1 ? bundlePrice : ebookPrice) as number)}
                    </span>
                  )}
                  <span className="text-[14px] font-extrabold text-[#24735A]">
                    {i === 1 && separateSum !== null && bundleSave !== null && bundleSave > 0
                      ? `Separately ${formatInr(separateSum)} · save ${formatInr(bundleSave)}`
                      : card.defaultNote}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectOpt(i)}
                  className={`min-h-[56px] rounded-full font-extrabold text-[17px] transition-colors ${
                    selected
                      ? 'border-none bg-[#C2456A] text-white'
                      : 'border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A]'
                  }`}
                >
                  {selected ? 'Selected ✓ · buy now' : 'Choose this'}
                </button>
              </article>
            );
          })}
        </div>

        <p className="m-0 text-center text-[15px] text-[#4A3A57]">
          Prefer paper?{' '}
          <Link href="/gigi-the-awkward-age-book" className="font-extrabold">
            See the paperback book
          </Link>{' '}
          · ships in 6–7 days.
        </p>
      </div>
    </section>
  );
}
