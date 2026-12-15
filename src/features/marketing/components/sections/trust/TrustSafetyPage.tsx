'use client';

import Link from 'next/link';
import { SAFETY_DATA_TABLE, SAFETY_RULES } from './trust-data';
import './trust.css';

const CONSENT_STEPS = [
  {
    num: '1',
    title: 'Parent signs in',
    desc: 'You sign in with your mobile number and a one-time OTP.',
    bg: '#FFF8F9',
  },
  {
    num: '2',
    title: 'You give consent',
    desc: 'Under India’s DPDP Act, 2023, you confirm you are her parent or guardian.',
    bg: '#F9F6FD',
  },
  {
    num: '3',
    title: 'Set a parent PIN',
    desc: 'Parent controls and purchases stay behind a 4-digit PIN you choose.',
    bg: '#F4FAF7',
  },
  {
    num: '4',
    title: 'Create her space',
    desc: 'Only her first name, age and avatar — never her surname or school.',
    bg: '#FFFBEB',
  },
  {
    num: '5',
    title: 'Delete any time',
    desc: 'Withdraw consent in Settings whenever you wish and her profile is deleted.',
    bg: '#F3F8FC',
  },
];

const YOU_SEE_ITEMS = [
  'Chapters and lessons she has finished',
  'Badges and certificates she earned',
  'Conversation prompts for parents',
  'Orders, receipts and delivery tracking',
];

const STAYS_HERS_ITEMS = [
  'Private writing and cycle tracking are paused',
  'Her worry jar and mood colours',
  'Her trusted circle notes',
  'Reflect answers inside lessons',
];

export function TrustSafetyPage() {
  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #EAF6F0 0%, #FFFAF6 100%)' }}
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="font-handwriting block text-[22px] font-semibold text-[#1F6B50]">
              safety &amp; privacy promise
            </span>
            <h1
              className="mt-2 font-bold tracking-tight text-[#2E2240]"
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 'clamp(34px, 4.4vw, 50px)',
                lineHeight: 1.08,
              }}
            >
              Safe for her to explore. Clear for you to trust.
            </h1>
            <p className="mt-5 max-w-[560px] text-[16px] leading-[1.65] text-[#4E445A]">
              We built Infano so a girl can reflect honestly without feeling watched — and a parent
              stays in control of consent, purchases and her wellbeing.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/legal"
                className="inline-flex items-center gap-2 rounded-full bg-[#1F6B50] px-6 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(31,107,80,0.24)] transition hover:-translate-y-0.5 hover:bg-[#17553F]"
              >
                Read Privacy Policy
              </Link>
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white px-6 py-3 text-[14px] font-bold text-[#2E2240] transition hover:border-[#C2456A]"
              >
                Report a concern &rarr;
              </Link>
            </div>
          </div>

          <div className="relative flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[360px] rounded-[26px] border border-[#CBE6D9] bg-white p-7 shadow-[0_18px_40px_rgba(31,107,80,0.12)]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#D4EFE4] px-3 py-1 text-[11px] font-extrabold tracking-[0.12em] text-[#1F6B50] uppercase">
                  HER SPACE
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF6F0] text-[#1F6B50]">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
              </div>
              <h2
                className="mt-4 text-[22px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                Private by design
              </h2>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#4E445A]">
                Zero ads. Zero tracking for marketing. Parents can see completed lessons and shared badges.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#FFF3F5] px-3 py-1 text-[12px] font-bold text-[#7A1F3D]">
                  No ads
                </span>
                <span className="rounded-full bg-[#F3EEFB] px-3 py-1 text-[12px] font-bold text-[#4A3585]">
                  Parent PIN
                </span>
                <span className="rounded-full bg-[#FFF4C7] px-3 py-1 text-[12px] font-bold text-[#7A5A10]">
                  DPDP 2023
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two spaces, one family */}
      <section className="mx-auto max-w-[1160px] px-6 py-14">
        <div className="text-center">
          <span className="font-handwriting block text-[22px] font-semibold text-[#1F6B50]">
            how privacy works at home
          </span>
          <h2
            className="mt-1 text-[32px] font-bold text-[#2E2240]"
            style={{ fontFamily: 'Fraunces, Georgia, serif' }}
          >
            Two spaces, one family
          </h2>
        </div>

        <div className="relative mt-8 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          <div className="rounded-[26px] border border-[#E7E1D7] bg-white p-8 shadow-[0_12px_30px_rgba(46,34,64,0.06)]">
            <span className="inline-block rounded-full bg-[#D4EFE4] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.14em] text-[#1F6B50] uppercase">
              YOU SEE
            </span>
            <h3
              className="mt-4 text-[24px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Her progress &amp; milestones
            </h3>
            <ul className="mt-5 space-y-3 text-[15px] text-[#4E445A]">
              {YOU_SEE_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4EFE4] text-[12px] font-bold text-[#1F6B50]">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[26px] bg-[#2E2240] p-8 text-white shadow-[0_16px_36px_rgba(46,34,64,0.16)]">
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-[11px] font-extrabold tracking-[0.14em] text-[#FBD3DC] uppercase">
              STAYS HERS
            </span>
            <h3
              className="mt-4 text-[24px] font-bold text-white"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Her private reflection space
            </h3>
            <ul className="mt-5 space-y-3 text-[15px] text-white/85">
              {STAYS_HERS_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[12px] font-bold text-[#FBD3DC]">
                    ✦
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pointer-events-none absolute top-1/2 left-1/2 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-[#FFFAF6] bg-[#C2456A] text-[18px] font-bold text-white shadow-md md:flex">
            &amp;
          </div>
        </div>
      </section>

      {/* Consent comes first */}
      <section className="mx-auto max-w-[1160px] px-6 py-10">
        <span className="font-handwriting block text-[22px] font-semibold text-[#1F6B50]">
          dpdp act, 2023
        </span>
        <h2
          className="mt-1 text-[32px] font-bold text-[#2E2240]"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
        >
          Consent comes first
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CONSENT_STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-[20px] border border-[#E7E1D7] p-5"
              style={{ background: step.bg }}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#2E2240] text-[13px] font-extrabold text-white">
                {step.num}
              </span>
              <h3
                className="mt-3 text-[17px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                {step.title}
              </h3>
              <p className="mt-2 text-[13px] leading-[1.55] text-[#4E445A]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Eight rules we don't bend */}
      <section className="mx-auto max-w-[1160px] px-6 py-12">
        <span className="font-handwriting block text-[22px] font-semibold text-[#1F6B50]">
          our guardrails
        </span>
        <h2
          className="mt-1 text-[32px] font-bold text-[#2E2240]"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
        >
          Eight rules we don’t bend
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SAFETY_RULES.map((rule) => (
            <div
              key={rule.num}
              className="lift2 rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_24px_rgba(46,34,64,0.05)]"
            >
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-extrabold text-white"
                style={{ background: rule.bg }}
              >
                {rule.num}
              </span>
              <h3
                className="mt-3 text-[18px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                {rule.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#5B5266]">{rule.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The Data Table */}
      <section className="mx-auto max-w-[1160px] px-6 py-10">
        <span className="font-handwriting block text-[22px] font-semibold text-[#1F6B50]">
          nothing hidden
        </span>
        <h2
          className="mt-1 text-[32px] font-bold text-[#2E2240]"
          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
        >
          The data table
        </h2>

        <div className="mt-6 overflow-x-auto rounded-[24px] border border-[#E7E1D7] bg-white shadow-[0_10px_26px_rgba(46,34,64,0.05)]">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E7E1D7] bg-[#FBF8F6] text-[12px] font-extrabold tracking-[0.1em] text-[#7A7185] uppercase">
                <th className="px-6 py-4">What we collect</th>
                <th className="px-6 py-4">Why we need it</th>
                <th className="px-6 py-4">When it is deleted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9E1] text-[14px] text-[#4E445A]">
              {SAFETY_DATA_TABLE.map((row) => (
                <tr key={row.what} className="hover:bg-[#FFFAF6]">
                  <td className="px-6 py-4 font-bold text-[#2E2240]">{row.what}</td>
                  <td className="px-6 py-4">{row.why}</td>
                  <td className="px-6 py-4">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* If something worries us + 112 / 1098 */}
      <section className="mx-auto max-w-[1160px] px-6 pt-6 pb-16">
        <div className="rounded-[28px] border border-[#F5C6CE] bg-[#FDEFF0] p-8 md:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-[#C2456A] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.12em] text-white uppercase">
                CHILD SAFEGUARDING
              </span>
              <h2
                className="mt-3 text-[28px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                If something worries us
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-[#4E445A]">
                Privacy never protects harm. If we ever receive a report or signal that a child may
                be in danger of abuse or self-harm, Indian law (including the POCSO Act) requires
                our safeguarding team to escalate and help protect her.
              </p>
              <div className="mt-5">
                <Link
                  href="/report"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] px-6 py-3 text-[14px] font-bold text-white transition hover:bg-[#AA3759]"
                >
                  Report a safety concern &rarr;
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-[20px] border border-[#F5C6CE] bg-white p-5 shadow-xs">
                <div className="text-[11px] font-extrabold tracking-[0.12em] text-[#C2456A] uppercase">
                  EMERGENCY (INDIA)
                </div>
                <div
                  className="mt-1 text-[34px] font-bold text-[#2E2240]"
                  style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                >
                  112
                </div>
                <p className="mt-1 text-[13px] text-[#5B5266]">
                  24x7 national emergency response
                </p>
              </div>

              <div className="rounded-[20px] border border-[#F5C6CE] bg-white p-5 shadow-xs">
                <div className="text-[11px] font-extrabold tracking-[0.12em] text-[#C2456A] uppercase">
                  CHILDLINE INDIA
                </div>
                <div
                  className="mt-1 text-[34px] font-bold text-[#2E2240]"
                  style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                >
                  1098
                </div>
                <p className="mt-1 text-[13px] text-[#5B5266]">
                  Free 24x7 helpline for children in need
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
