'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { EXPERTS_LIST } from './home-data';

type ViewMode = 'her' | 'you';

const PETALS = [
  { left: '6%', delay: '0s', bg: '#F4A3B4' },
  { left: '17%', delay: '1.1s', bg: '#C2B0EA' },
  { left: '28%', delay: '2.2s', bg: '#FFD86B' },
  { left: '39%', delay: '3.3s', bg: '#8ED1A8' },
  { left: '50%', delay: '4.4s', bg: '#F4A3B4' },
  { left: '61%', delay: '5.5s', bg: '#C2B0EA' },
  { left: '72%', delay: '6.6s', bg: '#FFD86B' },
  { left: '83%', delay: '7.7s', bg: '#8ED1A8' },
  { left: '94%', delay: '8.8s', bg: '#F4A3B4' },
];

export function HomeHeroSection() {
  const [view, setView] = useState<ViewMode>('her');
  const [autoCycle, setAutoCycle] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!autoCycle) return;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setFading(true);
      fadeTimer = setTimeout(() => {
        setView((prev) => (prev === 'her' ? 'you' : 'her'));
        setFading(false);
      }, 520);
    }, 5000);

    return () => {
      clearInterval(interval);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [autoCycle]);

  const isHer = view === 'her';

  const handleSelectView = (next: ViewMode) => {
    setAutoCycle(false);
    setFading(false);
    setView(next);
  };

  return (
    <section
      className="relative overflow-hidden pt-12 pb-8 sm:pt-14"
      style={{
        background: 'linear-gradient(180deg, #FFF3F5 0%, #F6EEFB 55%, #FFFAF6 100%)',
      }}
    >
      {/* Falling Petals */}
      {PETALS.map((petal, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="hm-petal pointer-events-none"
          style={{
            left: petal.left,
            top: '-20px',
            animationDelay: petal.delay,
            background: petal.bg,
          }}
        />
      ))}

      {/* Decorative Floating Shapes */}
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="pointer-events-none absolute left-[21%] top-[55%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#C2456A" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" className="pointer-events-none absolute left-[81%] top-[38%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#8E73C9" />
      </svg>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" className="pointer-events-none absolute left-[27%] top-[62%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#2F7F62" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" className="pointer-events-none absolute left-[8%] top-[20%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#2F7F62" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" className="pointer-events-none absolute left-[47%] top-[76%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#8E73C9" />
      </svg>

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 flex flex-col gap-9">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-8 items-center">
          {/* Left Copy Column */}
          <div className="relative flex flex-col gap-5">
            {/* Perspective Toggle */}
            <div
              role="tablist"
              aria-label="Show the story for"
              className="self-start inline-flex bg-white border-[1.5px] border-[#F1E4E8] rounded-full p-[5px] shadow-[0_10px_24px_rgba(61,44,74,0.08)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isHer}
                onClick={() => handleSelectView('her')}
                className={`min-h-[46px] px-5 rounded-full border-none font-extrabold text-[16px] transition-colors duration-300 cursor-pointer ${
                  isHer ? 'bg-[#C2456A] text-white' : 'bg-transparent text-[#3D2C4A]'
                }`}
              >
                For her
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isHer}
                onClick={() => handleSelectView('you')}
                className={`min-h-[46px] px-5 rounded-full border-none font-extrabold text-[16px] transition-colors duration-300 cursor-pointer ${
                  !isHer ? 'bg-[#3D2C4A] text-white' : 'bg-transparent text-[#3D2C4A]'
                }`}
              >
                For you
              </button>
            </div>

            <span
              className={`font-hand text-[28px] sm:text-[32px] text-[#C2456A] transition-all duration-500 ${
                fading ? 'opacity-0 translate-y-2.5' : 'opacity-100 translate-y-0'
              }`}
            >
              {isHer
                ? 'hey you, growing up is a lot'
                : 'for the parent who wants to get it right'}
            </span>

            <h1
              className={`m-0 -mt-2.5 font-black tracking-[-0.02em] text-[#3D2C4A] transition-all duration-500 delay-75 ${
                isHer
                  ? 'text-[44px] sm:text-[62px] xl:text-[74px] leading-[0.98]'
                  : 'text-[34px] sm:text-[46px] xl:text-[54px] leading-[1.04]'
              } ${
                fading ? 'opacity-0 translate-y-2.5' : 'opacity-100 translate-y-0'
              }`}
            >
              {isHer ? 'Growing up is weird.' : 'The talks you want to have.'}
              <br />
              <span
                className="relative whitespace-nowrap"
                style={{ color: isHer ? '#C2456A' : '#5A3E9B' }}
              >
                {isHer ? 'You’re not.' : 'The words she needs.'}
                <svg
                  aria-hidden="true"
                  width="100%"
                  height="18"
                  viewBox="0 0 300 18"
                  preserveAspectRatio="none"
                  className="absolute left-0 -bottom-2.5"
                >
                  <path
                    d="M4 12 C 80 2, 160 18, 296 6"
                    fill="none"
                    stroke="#F4A3B4"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p
              className={`mt-1.5 mb-0 text-[#5E4B6B] max-w-[540px] transition-all duration-500 delay-100 ${
                isHer ? 'text-[19px] sm:text-[21px]' : 'text-[17px] sm:text-[18px]'
              } ${
                fading ? 'opacity-0 translate-y-2.5' : 'opacity-100 translate-y-0'
              }`}
            >
              {isHer
                ? 'Periods, feelings, friends, phones and the big questions. Gigi and Infano answer all of it, with games, badges and a diary that’s only yours.'
                : 'Expert-reviewed books, an interactive course and school programmes that help your daughter grow up confident, and help you say the right thing at the right time.'}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap gap-3">
              <Link
                href={isHer ? '/course/girlhood-hernext' : '/parents/quiz'}
                className="min-h-[56px] px-[26px] rounded-full bg-[#C2456A] text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 hover:bg-[#a8365a] transition-colors shadow-[0_10px_24px_rgba(194,69,106,0.28)]"
              >
                {isHer ? 'Start your journey' : 'Find her stage'}
              </Link>
              <Link
                href={isHer ? '/gigi-the-awkward-age-book' : '/all-products'}
                className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#3D2C4A]/5 transition-colors"
              >
                {isHer ? 'Meet Gigi' : 'Shop books & course'}
              </Link>
            </div>

            {/* Expert Council Avatar Row */}
            <div className="flex gap-3.5 items-center mt-1.5">
              <div className="flex">
                {EXPERTS_LIST.map((expert, idx) => (
                  <span
                    key={expert.name}
                    style={{ background: expert.bg }}
                    className={`shrink-0 relative block w-11 h-11 rounded-full overflow-hidden border-[3px] border-white ${
                      idx === 0 ? 'ml-0' : '-ml-3'
                    }`}
                  >
                    <img
                      src={expert.imageSrc}
                      alt={expert.name}
                      style={{ objectPosition: expert.objectPosition }}
                      className="w-full h-full object-cover"
                    />
                  </span>
                ))}
              </div>
              <span className="text-[14px] font-bold text-[#5E4B6B] leading-snug">
                Every page reviewed by our
                <br />
                expert council
              </span>
            </div>
          </div>

          {/* Right Art Column */}
          <div className="relative h-[420px] sm:h-[540px] lg:h-[600px]">
            <div
              aria-hidden="true"
              className="hm-wob absolute left-[8%] top-[6%] w-[320px] h-[320px] sm:w-[470px] sm:h-[470px]"
              style={{
                background: 'linear-gradient(150deg, #FBD3DC, #E3DAF5 60%, #D4EFE4)',
              }}
            />
            <svg
              className="hm-spin-slow pointer-events-none absolute left-[2%] top-0 w-[340px] h-[340px] sm:w-[560px] sm:h-[560px]"
              aria-hidden="true"
              viewBox="0 0 560 560"
            >
              <circle
                cx="280"
                cy="280"
                r="262"
                fill="none"
                stroke="#C2B0EA"
                strokeWidth="2"
                strokeDasharray="4 14"
              />
            </svg>

            {/* "For her" Visual */}
            <div
              className={`absolute inset-0 transition-all duration-[1100ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                isHer
                  ? 'opacity-100 translate-y-0 scale-100 blur-none'
                  : 'opacity-0 translate-y-[18px] scale-[0.97] blur-[6px] pointer-events-none'
              }`}
            >
              <img
                src="/home-template/img/aa-hero-girl.webp"
                alt="A smiling girl in school uniform holding The Awkward Age book"
                className="absolute left-[16%] sm:left-[22%] bottom-0 h-[92%] sm:h-[96%] object-contain"
                style={{ filter: 'drop-shadow(0 24px 30px rgba(61,44,74,0.22))' }}
              />
              <div
                className="hm-drift absolute left-0 top-[12%] bg-white rounded-[22px_22px_22px_6px] px-4 py-3 shadow-[0_14px_28px_rgba(61,44,74,0.14)] font-extrabold text-[15px]"
                style={{ '--r': '-6deg' } as React.CSSProperties}
              >
                Is this normal?
              </div>
              <div
                className="hm-drift hm-drift-2 absolute -right-1 sm:-right-[3%] top-[1%] bg-[#FFF4C7] rounded-[22px_22px_6px_22px] px-4 py-3 shadow-[0_14px_28px_rgba(61,44,74,0.14)] font-extrabold text-[14px] sm:text-[15px] max-w-[200px] sm:max-w-[220px]"
                style={{ '--r': '5deg' } as React.CSSProperties}
              >
                <span className="font-hand text-[20px] text-[#A8365A]">Gigi:</span> Totally normal,
                bestie. Let me explain…
              </div>
              <div
                className="hm-drift hm-drift-3 absolute right-[4%] sm:right-[6%] bottom-[14%] bg-white rounded-[20px] px-3.5 py-2.5 shadow-[0_14px_28px_rgba(61,44,74,0.14)] flex gap-2.5 items-center"
                style={{ '--r': '-3deg' } as React.CSSProperties}
              >
                <span className="w-10 h-10 rounded-full bg-[#FDEFF0] grid place-items-center shrink-0">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C2456A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                  </svg>
                </span>
                <span className="font-extrabold text-[14px] leading-tight">
                  Badge unlocked
                  <br />
                  <span className="font-semibold text-[#6E5B7A]">Calm Mind</span>
                </span>
              </div>
              <div
                className="hm-drift absolute left-[4%] bottom-[10%] bg-[#2E2240] text-white rounded-[18px] px-3.5 py-2.5 font-extrabold text-[14px] shadow-[0_14px_28px_rgba(61,44,74,0.2)]"
                style={{ '--r': '4deg' } as React.CSSProperties}
              >
                My diary · just for me
              </div>
            </div>

            {/* "For you" Visual */}
            <div
              className={`absolute inset-0 transition-all duration-[1100ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                !isHer
                  ? 'opacity-100 translate-y-0 scale-100 blur-none'
                  : 'opacity-0 translate-y-[18px] scale-[0.97] blur-[6px] pointer-events-none'
              }`}
            >
              <div className="absolute left-[10%] sm:left-[14%] top-[10%] w-[78%] sm:w-[74%] h-[72%] rounded-[40px] overflow-hidden shadow-[0_30px_60px_rgba(61,44,74,0.25)] -rotate-2 border-8 border-white">
                <img
                  src="/home-template/img/prd-04.webp"
                  alt="A mother and daughter smiling together over a tablet"
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                className="hm-drift absolute left-0 top-[6%] bg-white rounded-[20px] px-4 py-3 shadow-[0_14px_28px_rgba(61,44,74,0.14)] max-w-[235px] sm:max-w-[250px]"
                style={{ '--r': '-4deg' } as React.CSSProperties}
              >
                <span className="text-[12px] font-black tracking-[0.08em] text-[#A8365A]">
                  TALK TONIGHT
                </span>
                <p className="mt-0.5 mb-0 font-bold text-[14px] leading-snug">
                  She finished “Heart to Heart”. Ask her what feels green in her friendships.
                </p>
              </div>
              <div
                className="hm-drift hm-drift-2 hidden sm:block absolute right-0 top-[46%] bg-[#D4EFE4] rounded-[20px] px-4 py-3 shadow-[0_14px_28px_rgba(61,44,74,0.14)] font-extrabold text-[14px] leading-snug"
                style={{ '--r': '4deg' } as React.CSSProperties}
              >
                Expert-reviewed by a
                <br />
                menstrual health specialist
                <br />
                &amp; a counselling psychologist
              </div>
              <div
                className="hm-drift hm-drift-3 absolute left-[6%] sm:left-[8%] bottom-[4%] bg-white rounded-[20px] px-4 py-3 shadow-[0_14px_28px_rgba(61,44,74,0.14)] flex gap-3 items-center"
                style={{ '--r': '-2deg' } as React.CSSProperties}
              >
                <span className="font-fraunces font-black text-[30px] text-[#C2456A] leading-none">
                  4/9
                </span>
                <span className="text-[13px] font-bold leading-snug">
                  chapters read this week
                  <br />
                  <span className="text-[#6E5B7A] font-semibold">her notes stay private</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
