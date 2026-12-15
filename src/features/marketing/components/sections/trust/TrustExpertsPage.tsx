'use client';

import Link from 'next/link';
import { EXPERTS } from './trust-data';
import { TrustSeal } from './TrustDecorations';
import './trust.css';

const WORKFLOW_STEPS = [
  {
    letter: 'Q',
    title: 'Real questions',
    desc: 'We start with what girls and parents actually ask in workshops and messages.',
    bg: '#FBD3DC',
    ink: '#7A1F3D',
  },
  {
    letter: 'W',
    title: 'Written warm',
    desc: 'Our writers draft in plain, shame-free language tailored to a narrow age band.',
    bg: '#E3DAF5',
    ink: '#4A3585',
  },
  {
    letter: 'E',
    title: 'Expert check',
    desc: 'A specialist from our Expert Council verifies medical accuracy and emotional tone.',
    bg: '#D4EFE4',
    ink: '#1F6B50',
  },
  {
    letter: 'T',
    title: 'Tested with families',
    desc: 'We read drafts with parents and educators to catch anything confusing or preachy.',
    bg: '#FFF4C7',
    ink: '#7A5A10',
  },
  {
    letter: 'R',
    title: 'Reviewed yearly',
    desc: 'Every published guide carries a review line and is revisited every year.',
    bg: '#D8ECF8',
    ink: '#1F4F7A',
  },
];

const ORBIT_POSITIONS = [
  { left: '4%', top: '8%' },
  { right: '6%', top: '12%' },
  { left: '0%', bottom: '18%' },
  { right: '4%', bottom: '12%' },
];

export function TrustExpertsPage() {
  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #FFF3F5 0%, #FFFAF6 100%)' }}
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
              our expert council
            </span>
            <h1
              className="mt-2 font-bold tracking-tight text-[#2E2240]"
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 'clamp(34px, 4.4vw, 50px)',
                lineHeight: 1.08,
              }}
            >
              Checked by doctors, psychologists and coaches who talk to girls every day.
            </h1>
            <p className="mt-5 max-w-[560px] text-[16px] leading-[1.65] text-[#4E445A]">
              Growing up is too important for guesswork. Every health, body, emotion and safety
              topic inside Infano is reviewed by a specialist before it reaches your home.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#council"
                className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] px-6 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(194,69,106,0.28)] transition hover:-translate-y-0.5 hover:bg-[#AA3759]"
              >
                Meet the 4 specialists
              </a>
              <Link
                href="/safety"
                className="inline-flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white px-6 py-3 text-[14px] font-bold text-[#2E2240] transition hover:border-[#C2456A]"
              >
                Read our safety promise &rarr;
              </Link>
            </div>
          </div>

          <div className="relative flex min-h-[270px] items-center justify-center lg:col-span-5">
            <TrustSeal
              id="experts-hero-seal"
              text="EXPERT REVIEWED · INFANO · EXPERT REVIEWED · "
              centerTop="INFANO"
              centerBottom="COUNCIL"
              fill="#C2456A"
              textColor="#FFFFFF"
            />
            {EXPERTS.map((expert, idx) => {
              const pos = ORBIT_POSITIONS[idx] ?? {};
              return (
                <div
                  key={expert.name}
                  className="drift absolute flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white px-3 py-1.5 shadow-[0_8px_22px_rgba(46,34,64,0.09)]"
                  style={pos}
                >
                  <span
                    className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white"
                    style={{ background: expert.bg }}
                  >
                    <img
                      src={expert.imageSrc}
                      alt={expert.name}
                      style={{ objectPosition: expert.objectPosition }}
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="flex flex-col text-left">
                    <span className="text-[12px] font-bold leading-tight text-[#2E2240]">{expert.name}</span>
                    <span className="mt-0.5 text-[10px] font-semibold leading-tight text-[#6E6478]">
                      {expert.specialty}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Auto-scrolling Expert Council Carousel */}
      <section id="council" className="py-14 overflow-hidden">
        <div className="mx-auto max-w-[1160px] px-6">
          <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
            who reviews our work
          </span>
          <h2
            className="mt-1 text-[32px] font-bold text-[#2E2240]"
            style={{ fontFamily: 'Fraunces, Georgia, serif' }}
          >
            The Infano Expert Council
          </h2>
        </div>

        <style>{`
          @keyframes infano-experts-scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .experts-marquee-track {
            display: flex;
            width: max-content;
            gap: 24px;
            animation: infano-experts-scroll 34s linear infinite;
          }
          .experts-marquee:hover .experts-marquee-track {
            animation-play-state: paused;
          }
        `}</style>

        <div className="experts-marquee relative mt-8 overflow-hidden py-3">
          <div className="experts-marquee-track px-6">
            {[...EXPERTS, ...EXPERTS].map((ex, idx) => (
              <article
                key={`${ex.name}-${idx}`}
                className="lift2 flex w-[340px] sm:w-[370px] shrink-0 flex-col justify-between rounded-[26px] border border-[#E7E1D7] bg-white p-7 shadow-[0_12px_30px_rgba(46,34,64,0.06)]"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <span
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-white shadow-[0_8px_20px_rgba(46,34,64,0.12)]"
                      style={{ background: ex.bg }}
                    >
                      <img
                        src={ex.imageSrc}
                        alt={ex.name}
                        style={{ objectPosition: ex.objectPosition }}
                        className="h-full w-full object-cover"
                      />
                    </span>
                    <div className="min-w-0">
                      <h3
                        className="text-[21px] font-bold text-[#2E2240] leading-tight"
                        style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                      >
                        {ex.name}
                      </h3>
                      <p className="mt-0.5 text-[13px] font-bold text-[#C2456A]">{ex.role}</p>
                      <p className="text-[12px] font-medium text-[#6E6478]">{ex.specialty}</p>
                    </div>
                  </div>

                  <p className="mt-5 text-[14px] leading-[1.6] text-[#4A3A57] italic">
                    &ldquo;{ex.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-5 rounded-[16px] border border-[#EFE9E1] bg-[#FBF8F6] p-4">
                  <span className="block text-[11px] font-extrabold tracking-[0.12em] text-[#7A7185] uppercase">
                    Reviews:
                  </span>
                  <p className="mt-1 text-[14px] font-semibold text-[#2E2240]">{ex.reviews}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How a page gets made: Q W E T R */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
          our editorial process
        </span>
        <h2
          className="mt-1 text-[32px] font-bold text-[#2E2240]"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
        >
          How a page gets made
        </h2>

        <div className="relative mt-8">
          <div className="pointer-events-none absolute top-7 right-10 left-10 hidden border-t-2 border-dashed border-[#D7CFC4] lg:block" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.letter}
                className="relative rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_24px_rgba(46,34,64,0.05)]"
              >
                <span
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[16px] font-extrabold shadow-xs"
                  style={{ background: step.bg, color: step.ink }}
                >
                  {step.letter}
                </span>
                <h3
                  className="mt-4 text-[18px] font-bold text-[#2E2240]"
                  style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                >
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#5B5266]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Reviewed by line card */}
      <section className="mx-auto max-w-[1160px] px-6 py-10">
        <div className="flex flex-col items-center justify-between gap-8 rounded-[28px] border border-[#E7E1D7] bg-white p-8 shadow-[0_14px_34px_rgba(46,34,64,0.07)] md:flex-row md:p-10">
          <div className="max-w-[660px]">
            <span className="inline-flex items-center rounded-full bg-[#D4EFE4] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.12em] text-[#1F6B50] uppercase">
              TRANSPARENCY
            </span>
            <h2
              className="mt-3 text-[28px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              The “Reviewed by” line
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#4E445A]">
              Whenever a book chapter or HerNext lesson covers puberty, periods, nutrition or mental
              health, we credit the specialist who checked it — and mark when it was last reviewed.
              If medical guidance changes, we update our pages too.
            </p>
            <p className="mt-3 text-[13px] text-[#6E6478]">
              Note: Infano provides health and life-skills education, not medical diagnosis or
              treatment.
            </p>
          </div>
          <div className="shrink-0">
            <TrustSeal
              id="experts-green-seal"
              text="REVIEWED BY EXPERTS · INFANO · REVIEWED BY EXPERTS · "
              centerTop="MEDICALLY"
              centerBottom="CHECKED"
              fill="#2F7F62"
              textColor="#FFFFFF"
            />
          </div>
        </div>
      </section>

      {/* Dark CTA */}
      <section className="mx-auto max-w-[1160px] px-6 pt-4 pb-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[#2E2240] p-8 text-white shadow-[0_18px_40px_rgba(46,34,64,0.18)] md:flex-row md:items-center md:p-12">
          <div className="max-w-[580px]">
            <span className="font-handwriting block text-[22px] font-semibold text-[#D4EFE4]">
              join our council
            </span>
            <h2
              className="mt-1 text-[30px] font-bold"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Are you an expert?
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-white/80">
              If you are a paediatrician, gynaecologist, adolescent psychologist or school
              counsellor and want to help shape age-first education in India, write to us.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 rounded-full bg-[#C2456A] px-7 py-3.5 text-[14px] font-bold text-white transition hover:bg-[#AA3759]"
          >
            Write to our team &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
