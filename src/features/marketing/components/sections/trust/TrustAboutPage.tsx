'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import {
  ABOUT_HERO_BUBBLES,
  ABOUT_NUMBERS,
  ABOUT_TIMELINE,
  EXPERTS,
} from './trust-data';
import { TrustStickyNote } from './TrustDecorations';
import './trust.css';

const PROMISES = [
  {
    title: 'Age-first',
    desc: 'Every book, lesson and activity is written for a narrow age window — never too early, never too late.',
    bg: '#FFF8F9',
    border: '#F4A3B4',
  },
  {
    title: 'Expert-checked',
    desc: 'Every health and safety page is reviewed by a gynaecologist, psychologist or nutritionist before it ships.',
    bg: '#F9F6FD',
    border: '#B79CE6',
  },
  {
    title: 'Zero shame',
    desc: 'Plain words, warm illustrations and honest answers. No whispers, no euphemisms, no awkwardness.',
    bg: '#F4FAF7',
    border: '#8ED1A8',
  },
  {
    title: 'Her privacy is real',
    desc: 'Her diary, mood colours and trusted circle stay strictly hers — never shown to parents, never sold.',
    bg: '#FFFBEB',
    border: '#FFD86B',
  },
];

const FOUNDING_PILLARS = [
  {
    initials: 'ET',
    title: 'Education & Editorial',
    role: 'Curriculum, storytelling & age-gating',
    desc: 'Built from hundreds of conversations with girls, mothers, fathers and school counsellors across India.',
    bg: '#FBD3DC',
    ink: '#7A1F3D',
  },
  {
    initials: 'PT',
    title: 'Product & Engineering',
    role: 'HerNext, parent controls & privacy',
    desc: 'Privacy-first architecture where parent consent, OTP sign-in and private reflection spaces stay cleanly separated.',
    bg: '#E3DAF5',
    ink: '#4A3585',
  },
  {
    initials: 'CS',
    title: 'Clinical & Safeguarding',
    role: 'Medical accuracy & child safety',
    desc: 'Guided by our five-member Expert Council and clear escalation protocols under Indian child protection law.',
    bg: '#D4EFE4',
    ink: '#1F6B50',
  },
];

const OFFICES = [
  {
    city: 'Koramangala, Bangalore, Karnataka',
    tag: 'PRODUCT STUDIO',
    company: 'BerryBird Technologies Private Limited',
    desc: 'Product, design, engineering and content studio.',
    bg: '#F9F6FD',
    rot: '1.2deg',
    accent: '#684AA8',
  },
  {
    city: 'Naya Raipur, Chhattisgarh',
    tag: 'REGISTERED OFFICE',
    company: 'BerryBird Technologies Private Limited',
    desc: 'Editorial, school partnerships and operations.',
    bg: '#FFF8F9',
    rot: '-1deg',
    accent: '#C2456A',
  },
];

export function TrustAboutPage() {
  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #FFF3F5 0%, #FFFAF6 100%)' }}
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-45 blur-3xl"
          style={{ background: '#FBD3DC' }}
        />
        <div
          className="pointer-events-none absolute -top-16 right-0 h-80 w-80 rounded-full opacity-40 blur-3xl"
          style={{ background: '#E3DAF5' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full opacity-45 blur-3xl"
          style={{ background: '#FFF4C7' }}
        />

        <div className="relative mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
              about infano
            </span>
            <h1
              className="mt-2 font-bold tracking-tight text-[#2E2240]"
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 'clamp(34px, 4.4vw, 52px)',
                lineHeight: 1.06,
              }}
            >
              Growing up shouldn’t come with a hush.
            </h1>
            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.65] text-[#4E445A]">
              We started Infano so every girl in India can ask the quiet questions out loud — and
              get kind, medically sound answers before the awkwardness begins.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/parents"
                className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] px-6 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(194,69,106,0.28)] transition hover:-translate-y-0.5 hover:bg-[#AA3759]"
              >
                Shop books &amp; kits
              </Link>
              <Link
                href="/experts"
                className="inline-flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white px-6 py-3 text-[14px] font-bold text-[#2E2240] shadow-sm transition hover:-translate-y-0.5 hover:border-[#C2456A]"
              >
                Meet our experts &rarr;
              </Link>
            </div>
          </div>

          <div className="relative min-h-[270px] lg:col-span-5">
            {ABOUT_HERO_BUBBLES.map((bubble) => (
              <div
                key={bubble.text}
                className={`drift ${bubble.cls} absolute rounded-full border border-[#E7E1D7] px-4 py-2 text-[13px] font-semibold text-[#2E2240] shadow-[0_10px_26px_rgba(46,34,64,0.08)]`}
                style={
                  {
                    left: bubble.left,
                    top: bubble.top,
                    background: bubble.bg,
                    '--r': bubble.rot,
                  } as CSSProperties
                }
              >
                {bubble.text}
              </div>
            ))}
            <div className="absolute right-4 bottom-2 rounded-full bg-[#2E2240] px-4 py-2 text-[12px] font-bold tracking-wide text-white shadow-md">
              every one welcome
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[24px] border border-[#E7E1D7] bg-[#FFF8F9] p-8 shadow-[0_14px_34px_rgba(46,34,64,0.08)]">
            <span className="inline-flex items-center rounded-full bg-[#FBD3DC] px-3.5 py-1 text-[12px] font-extrabold tracking-wider text-[#7A1F3D]">
              01
            </span>
            <h2
              className="mt-4 text-[26px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Our mission
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#4E445A]">
              To make growing up feel safe, curious and shame-free for every girl — at home with
              her parents, and in her classroom.
            </p>
          </div>

          <div className="rounded-[24px] border border-[#E7E1D7] bg-[#F9F6FD] p-8 shadow-[0_14px_34px_rgba(46,34,64,0.08)]">
            <span className="inline-flex items-center rounded-full bg-[#E3DAF5] px-3.5 py-1 text-[12px] font-extrabold tracking-wider text-[#4A3585]">
              02
            </span>
            <h2
              className="mt-4 text-[26px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Our vision
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#4E445A]">
              An India where every girl enters puberty informed, supported by adults who know how
              to talk about it, and proud of her body.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story & Timeline */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
              our story
            </span>
            <h2
              className="mt-1 text-[34px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              How it started.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#4E445A]">
              Most girls in India learn about periods, body changes and boundaries either too late,
              through whispered half-truths, or in a single rushed afternoon. Parents want to help,
              but rarely had those conversations themselves.
            </p>
            <p className="mt-3 text-[15px] leading-[1.7] text-[#4E445A]">
              Infano began in classrooms and living rooms — listening first, then building
              illustrated books, school programmes and HerNext with doctors and psychologists.
            </p>
          </div>
          <div className="lg:col-span-5">
            <TrustStickyNote>
              <p className="font-handwriting text-[21px] leading-[1.35] font-semibold text-[#2E2240]">
                “If someone had just handed me a book like this at eleven…”
              </p>
              <p className="mt-2 text-[13px] text-[#6E6478]">
                — what almost every parent tells us after reading Gigi.
              </p>
            </TrustStickyNote>
          </div>
        </div>

        {/* 5-step timeline */}
        <div className="relative mt-12">
          <div className="pointer-events-none absolute top-5 right-8 left-8 hidden border-t-2 border-dashed border-[#D7CFC4] md:block" />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-5">
            {ABOUT_TIMELINE.map((step) => (
              <div
                key={step.year}
                className="relative rounded-[20px] border border-[#E7E1D7] bg-white p-5 shadow-[0_8px_22px_rgba(46,34,64,0.05)]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border-2 border-white shadow-sm"
                    style={{ background: step.dot }}
                  />
                  <span className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A7185] uppercase">
                    {step.year}
                  </span>
                </div>
                <h3
                  className="mt-3 text-[17px] font-bold text-[#2E2240]"
                  style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                >
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-[1.55] text-[#5B5266]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Big Numbers */}
      <section className="mx-auto max-w-[1160px] px-6 py-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {ABOUT_NUMBERS.map((item) => (
            <div
              key={item.label}
              className="rounded-[22px] border border-[#E7E1D7] p-6 text-center shadow-[0_10px_24px_rgba(46,34,64,0.05)]"
              style={{ background: item.bg }}
            >
              <div
                className="text-[34px] font-bold text-[#2E2240] md:text-[40px]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                {item.val}
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.45] font-semibold text-[#4E445A]">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Four Promises */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
          four promises
        </span>
        <h2
          className="mt-1 text-[32px] font-bold text-[#2E2240]"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
        >
          What we never compromise on.
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <div
              key={p.title}
              className="lift2 rounded-[22px] border-2 border-dashed p-6"
              style={{ background: p.bg, borderColor: p.border }}
            >
              <h3
                className="text-[20px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                {p.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.6] text-[#4E445A]">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Founding Team & Expert Council */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
              people behind infano
            </span>
            <h2
              className="mt-1 text-[32px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Built by educators, doctors &amp; parents.
            </h2>
          </div>
          <Link
            href="/experts"
            className="text-[14px] font-bold text-[#C2456A] underline underline-offset-4 hover:text-[#963150]"
          >
            Read full expert profiles &rarr;
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {FOUNDING_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_26px_rgba(46,34,64,0.06)]"
            >
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full text-[15px] font-extrabold"
                  style={{ background: pillar.bg, color: pillar.ink }}
                >
                  {pillar.initials}
                </span>
                <div>
                  <h3
                    className="text-[18px] font-bold text-[#2E2240]"
                    style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                  >
                    {pillar.title}
                  </h3>
                  <p className="text-[12px] font-semibold text-[#7A7185]">{pillar.role}</p>
                </div>
              </div>
              <p className="mt-4 text-[14px] leading-[1.6] text-[#4E445A]">{pillar.desc}</p>
            </div>
          ))}
        </div>

        {/* Expert Council strip */}
        <div className="mt-8 rounded-[24px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_28px_rgba(46,34,64,0.05)] md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A7185] uppercase">
                EXPERT COUNCIL
              </span>
              <h3
                className="mt-1 text-[22px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                Four specialists who review our words
              </h3>
            </div>
            <Link
              href="/experts"
              className="rounded-full border border-[#E7E1D7] bg-[#FBF8F6] px-4 py-2 text-[13px] font-bold text-[#2E2240] transition hover:border-[#C2456A]"
            >
              How a page gets reviewed &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERTS.map((ex) => (
              <div
                key={ex.name}
                className="rounded-[18px] border border-[#EFE9E1] bg-[#FFFAF6] p-4"
              >
                <span
                  className="inline-block h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-[0_6px_16px_rgba(46,34,64,0.10)]"
                  style={{ background: ex.bg }}
                >
                  <img
                    src={ex.imageSrc}
                    alt={ex.name}
                    style={{ objectPosition: ex.objectPosition }}
                    className="h-full w-full object-cover"
                  />
                </span>
                <div className="mt-3 text-[15px] font-bold text-[#2E2240]">{ex.name}</div>
                <div className="text-[12px] font-semibold text-[#C2456A]">{ex.role}</div>
                <div className="mt-1 text-[12px] text-[#6E6478]">{ex.specialty}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two Offices */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
          two offices
        </span>
        <h2
          className="mt-1 text-[32px] font-bold text-[#2E2240]"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
        >
          Where we work from.
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
          {OFFICES.map((office) => (
            <div
              key={office.city}
              className="rounded-[24px] border-2 border-dashed border-[#D8CEC2] p-7 shadow-[0_14px_30px_rgba(46,34,64,0.07)] transition hover:rotate-0"
              style={{ background: office.bg, transform: `rotate(${office.rot})` }}
            >
              <span
                className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-extrabold tracking-[0.12em] uppercase shadow-xs"
                style={{ color: office.accent }}
              >
                {office.tag}
              </span>
              <h3
                className="mt-4 text-[24px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                {office.city}
              </h3>
              <p className="mt-1 text-[13px] font-semibold text-[#5B5266]">{office.company}</p>
              <p className="mt-3 text-[14px] leading-[1.6] text-[#4E445A]">{office.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dark Grow with us CTA */}
      <section className="mx-auto max-w-[1160px] px-6 pt-4 pb-16">
        <div className="rounded-[28px] bg-[#2E2240] p-8 text-white shadow-[0_18px_40px_rgba(46,34,64,0.18)] md:p-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-[580px]">
              <span className="font-handwriting block text-[22px] font-semibold text-[#F4A3B4]">
                grow with us
              </span>
              <h2
                className="mt-1 text-[30px] font-bold md:text-[36px]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                Bringing Infano to your home or school?
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-white/80">
                Explore age-right books for your daughter, partner with us for school workshops, or
                write to our team directly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/parents"
                className="rounded-full bg-[#C2456A] px-6 py-3 text-[14px] font-bold text-white transition hover:bg-[#AA3759]"
              >
                Explore for parents
              </Link>
              <Link
                href="/schools"
                className="rounded-full bg-white/12 px-6 py-3 text-[14px] font-bold text-white transition hover:bg-white/20"
              >
                Partner schools
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-white/25 px-6 py-3 text-[14px] font-bold text-white transition hover:bg-white/10"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
