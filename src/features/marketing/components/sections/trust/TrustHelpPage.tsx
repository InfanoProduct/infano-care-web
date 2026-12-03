'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { HELP_CATEGORIES, HELP_FAQS } from './trust-data';
import './trust.css';

const POPULAR_TAGS = ['Order tracking', 'Cash on delivery', 'eBook', 'Diary privacy', 'Refund'];

export function TrustHelpPage() {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [helpfulMap, setHelpfulMap] = useState<Record<string, 'yes' | 'no'>>({});

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: HELP_FAQS.length };
    for (const faq of HELP_FAQS) {
      counts[faq.cat] = (counts[faq.cat] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HELP_FAQS.filter((item) => {
      const catOk = selectedCat === 'all' || item.cat === selectedCat;
      const searchOk =
        !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [selectedCat, search]);

  const getCategoryMeta = (catId: string) =>
    HELP_CATEGORIES.find((c) => c.id === catId) ?? HELP_CATEGORIES[0];

  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Centered Hero */}
      <section
        className="border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #FFF3F5 0%, #FFFAF6 100%)' }}
      >
        <div className="mx-auto max-w-[840px] px-6 py-16 text-center">
          <span className="font-handwriting block text-[22px] font-semibold text-[#B23E60]">
            help centre
          </span>
          <h1
            className="mt-1 font-bold tracking-tight text-[#2E2240]"
            style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontSize: 'clamp(34px, 4.4vw, 50px)',
              lineHeight: 1.08,
            }}
          >
            Quick answers for parents &amp; schools.
          </h1>
          <p className="mx-auto mt-4 max-w-[540px] text-[15.5px] leading-[1.6] text-[#4E445A]">
            Search orders, eBook access, consent, refunds or school workshops.
          </p>

          <div className="mx-auto mt-7 max-w-[560px]">
            <div className="relative">
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setOpenIndex(0);
                }}
                placeholder="Ask a question (e.g. discreet packaging, refund, diary)…"
                className="field w-full rounded-full border border-[#E2D9CE] bg-white py-3.5 pr-5 pl-12 text-[15px] text-[#2E2240] shadow-[0_10px_28px_rgba(46,34,64,0.06)] outline-none placeholder:text-[#8E8499]"
              />
              <svg
                className="pointer-events-none absolute top-1/2 left-4.5 h-4.5 w-4.5 -translate-y-1/2 text-[#C2456A]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[12.5px]">
              <span className="font-semibold text-[#7A7185]">Popular:</span>
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedCat('all');
                    setSearch(tag);
                    setOpenIndex(0);
                  }}
                  className="rounded-full border border-[#E7E1D7] bg-white px-3 py-1 font-semibold text-[#4E445A] transition hover:border-[#C2456A] hover:text-[#C2456A]"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6 Category Filter Cards */}
      <section className="mx-auto max-w-[1160px] px-6 pt-10">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {HELP_CATEGORIES.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCat(cat.id);
                  setOpenIndex(0);
                }}
                className={`rounded-[20px] border p-4 text-left transition ${
                  active
                    ? 'border-[#2E2240] bg-white shadow-[0_12px_28px_rgba(46,34,64,0.09)] ring-2 ring-[#2E2240]/10'
                    : 'border-[#E7E1D7] bg-white/80 hover:border-[#C2456A] hover:bg-white'
                }`}
              >
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                  style={{ background: cat.bg, color: cat.ink }}
                >
                  {categoryCounts[cat.id] ?? 0} answers
                </span>
                <div className="mt-2.5 text-[14px] font-bold text-[#2E2240]">{cat.label}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion + Sidebar */}
      <section className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 px-6 py-12 lg:grid-cols-12">
        <div className="space-y-3.5 lg:col-span-8">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-[24px] border border-[#EAD996] bg-[#FFF4C7] p-8 text-center">
              <h2
                className="text-[22px] font-bold text-[#2E2240]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                Nothing matched “{search}”
              </h2>
              <p className="mt-2 text-[14.5px] text-[#4E445A]">
                Try a shorter keyword or send your question directly to our support team.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCat('all');
                  }}
                  className="rounded-full bg-[#2E2240] px-5 py-2.5 text-[13px] font-bold text-white"
                >
                  Show all answers
                </button>
                <Link
                  href="/contact"
                  className="rounded-full border border-[#2E2240]/20 bg-white px-5 py-2.5 text-[13px] font-bold text-[#2E2240]"
                >
                  Ask us directly &rarr;
                </Link>
              </div>
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const meta = getCategoryMeta(faq.cat);
              const vote = helpfulMap[faq.q];
              return (
                <div
                  key={faq.q}
                  className="rounded-[22px] border border-[#E7E1D7] bg-white shadow-[0_8px_22px_rgba(46,34,64,0.04)]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left"
                  >
                    <div>
                      <span
                        className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                        style={{ background: meta.bg, color: meta.ink }}
                      >
                        {meta.label}
                      </span>
                      <h3
                        className="mt-2 text-[18px] font-bold text-[#2E2240]"
                        style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                      >
                        {faq.q}
                      </h3>
                    </div>
                    <span className="mt-2 text-[22px] font-semibold text-[#7A7185]">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#F1ECE4] px-6 pt-4 pb-5">
                      <p className="text-[14.5px] leading-[1.7] text-[#4E445A]">{faq.a}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-3 text-[12.5px] text-[#7A7185]">
                        <span>Helpful?</span>
                        {vote ? (
                          <span className="font-bold text-[#1F6B50]">
                            {vote === 'yes'
                              ? 'Glad that helped!'
                              : 'Thanks — message us on WhatsApp if you need more help.'}
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setHelpfulMap((p) => ({ ...p, [faq.q]: 'yes' }))}
                              className="rounded-full border border-[#E7E1D7] px-3 py-1 font-bold text-[#2E2240] hover:bg-[#D4EFE4]"
                            >
                              Yes
                            </button>
                            <button
                              type="button"
                              onClick={() => setHelpfulMap((p) => ({ ...p, [faq.q]: 'no' }))}
                              className="rounded-full border border-[#E7E1D7] px-3 py-1 font-bold text-[#2E2240] hover:bg-[#FBD3DC]"
                            >
                              No
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-[24px] bg-[#2E2240] p-7 text-white shadow-[0_16px_34px_rgba(46,34,64,0.16)]">
            <span className="font-handwriting block text-[21px] font-semibold text-[#F4A3B4]">
              still stuck?
            </span>
            <h2
              className="mt-1 text-[24px] font-bold"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Talk to a real person.
            </h2>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-white/80">
              Our parent support team answers WhatsApp messages and emails Monday to Saturday, 9:30
              AM to 6:30 PM IST.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                href="/contact"
                className="rounded-full bg-[#C2456A] px-5 py-2.5 text-center text-[13.5px] font-bold text-white transition hover:bg-[#AA3759]"
              >
                Message our team
              </Link>
              <a
                href="https://wa.me/919243019243"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-white/12 px-5 py-2.5 text-center text-[13.5px] font-bold text-white transition hover:bg-white/20"
              >
                WhatsApp +91 92430 19243
              </a>
            </div>
          </div>

          <div className="rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_24px_rgba(46,34,64,0.05)]">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A7185] uppercase">
              QUICK LINKS
            </div>
            <ul className="mt-4 space-y-2.5 text-[14px] font-bold text-[#2E2240]">
              <li>
                <Link href="/legal" className="hover:text-[#C2456A]">
                  Refund &amp; shipping policies &rarr;
                </Link>
              </li>
              <li>
                <Link href="/safety" className="hover:text-[#C2456A]">
                  Safety &amp; privacy promise &rarr;
                </Link>
              </li>
              <li>
                <Link href="/experts" className="hover:text-[#C2456A]">
                  Meet our Expert Council &rarr;
                </Link>
              </li>
              <li>
                <Link href="/report" className="hover:text-[#C2456A]">
                  Report a concern or grievance &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}
