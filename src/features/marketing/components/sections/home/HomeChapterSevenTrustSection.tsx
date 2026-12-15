import Link from 'next/link';
import { EXPERTS_LIST } from './home-data';

const SAFETY_PILLARS = [
  {
    title: 'Her diary stays hers',
    desc: 'Parents see progress, never her private notes.',
    bg: '#D4EFE4',
    stroke: '#1F6B50',
    path: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  },
  {
    title: 'Consent first',
    desc: 'A parent verifies and agrees before her profile exists.',
    bg: '#FBD3DC',
    stroke: '#A8365A',
    path: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
  },
  {
    title: 'No ads to children',
    desc: 'Her space has no ads, prices or offers. Ever.',
    bg: '#FFF4C7',
    stroke: '#7A5A10',
    path: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  },
  {
    title: 'Tested with girls',
    desc: 'Every activity is tried by real girls first.',
    bg: '#E3DAF5',
    stroke: '#4A3585',
    path: 'M8 8a3 3 0 1 0 0 .1M16 8a3 3 0 1 0 0 .1M3 20c0-4 2-6 5-6s5 2 5 6M11 20c0-4 2-6 5-6s5 2 5 6',
  },
];

export function HomeChapterSevenTrustSection() {
  return (
    <section className="relative overflow-hidden py-24 bg-transparent">
      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6">
        <div className="hm-rv relative bg-white rounded-[40px] p-6 sm:p-11 shadow-[0_28px_60px_rgba(61,44,74,0.08)] flex flex-col gap-[30px] overflow-hidden">
          <span
            aria-hidden="true"
            className="hm-wob pointer-events-none absolute left-[80%] -top-[80px] w-[300px] h-[300px] bg-[#D4EFE4] opacity-50"
          />

          {/* Top Seal & Heading */}
          <div className="relative grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 md:gap-[30px] items-center">
            <span className="relative inline-grid place-items-center w-[132px] h-[132px] shrink-0">
              <svg
                className="hm-seal absolute inset-0"
                width="132"
                height="132"
                viewBox="0 0 132 132"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="trust-seal-path"
                    d="M66 66m-50 0a50 50 0 1 1 100 0a50 50 0 1 1-100 0"
                  />
                </defs>
                <circle cx="66" cy="66" r="64" fill="#2F7F62" />
                <text
                  fontSize="11.5"
                  fontWeight="800"
                  letterSpacing="3"
                  fill="#FFFFFF"
                  fontFamily="var(--font-noto-sans), Noto Sans, sans-serif"
                >
                  <textPath href="#trust-seal-path">
                    EXPERT REVIEWED · SAFE BY DESIGN ·{' '}
                  </textPath>
                </text>
              </svg>
              <span className="relative w-[76px] h-[76px] rounded-full bg-white grid place-items-center text-center font-fraunces font-black text-[15px] leading-[1.05] text-[#2F7F62]">
                Every
                <br />
                page
              </span>
            </span>

            <div>
              <span className="font-hand text-[30px] text-[#C2456A]">
                Chapter seven: why parents trust us
              </span>
              <h2 className="m-0 font-black text-[34px] sm:text-[44px] leading-[1.05] text-[#3D2C4A]">
                Checked by experts. Built for safety. Private where it matters.
              </h2>
            </div>
          </div>

          {/* 4 Experts Row */}
          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-[18px]">
            {EXPERTS_LIST.map((expert) => (
              <div
                key={expert.name}
                className="hm-lift2 group flex flex-col items-center text-center gap-3.5 px-4 pt-6 pb-5 rounded-[28px]"
                style={{
                  background: 'linear-gradient(180deg, #FDEFF0 0, #FBF8F6 55%)',
                }}
              >
                <span
                  style={{ background: expert.bg }}
                  className="shrink-0 relative block w-[120px] h-[120px] sm:w-[150px] sm:h-[150px] rounded-full overflow-hidden border-[6px] border-white shadow-[0_16px_34px_rgba(61,44,74,0.18)] transition-transform duration-300 group-hover:scale-[1.04]"
                >
                  <img
                    src={expert.imageSrc}
                    alt={expert.name}
                    loading="lazy"
                    style={{ objectPosition: expert.objectPosition }}
                    className="w-full h-full object-cover"
                  />
                </span>
                <span>
                  <strong className="block font-fraunces text-[18px] leading-[1.2] text-[#3D2C4A]">
                    {expert.name}
                  </strong>
                  <span className="text-[13px] text-[#5E4B6B]">{expert.role}</span>
                </span>
              </div>
            ))}
          </div>

          {/* 4 Safety Promise Cards */}
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {SAFETY_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                style={{ background: pillar.bg }}
                className="flex gap-3 items-start rounded-[22px] p-4"
              >
                <span className="shrink-0">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={pillar.stroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={pillar.path} />
                  </svg>
                </span>
                <span>
                  <strong className="block text-[#3D2C4A]">{pillar.title}</strong>
                  <span className="text-[14px] text-[#3D2C4A]/90">{pillar.desc}</span>
                </span>
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="relative flex flex-wrap gap-3">
            <Link
              href="/experts"
              className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#3D2C4A]/5 transition-colors"
            >
              Meet our experts
            </Link>
            <Link
              href="/safety"
              className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#3D2C4A]/5 transition-colors"
            >
              Read our safety promise
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
