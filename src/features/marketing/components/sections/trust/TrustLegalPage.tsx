'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LEGAL_POLICIES, type LegalPolicyItem } from './trust-data';
import { phaseFivePolicies,policyRevision } from './phase5-policies';
import { TrustStickyNote } from './TrustDecorations';
import './trust.css';

const policies = [...LEGAL_POLICIES,...phaseFivePolicies];
const VALID_POLICY_IDS = new Set(policies.map(policy=>policy.id));

export function TrustLegalPage() {
  const [activeId, setActiveId] = useState<LegalPolicyItem['id']>('terms');
  const [search, setSearch] = useState('');
  const [openClauses, setOpenClauses] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [feedback, setFeedback] = useState<'yes' | 'no' | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '') as LegalPolicyItem['id'];
      if (VALID_POLICY_IDS.has(hash)) {
        setActiveId(hash);
        setOpenClauses({ 0: true, 1: true });
        setFeedback(null);
      }
    };
    const timer = window.setTimeout(syncFromHash, 0);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  const activePolicy = useMemo(
    () => policies.find((p) => p.id === activeId) ?? LEGAL_POLICIES[0],
    [activeId],
  );

  const filteredClauses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activePolicy.cl
      .map((clause, index) => ({ title: clause[0], body: clause[1], index }))
      .filter(
        (item) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.body.toLowerCase().includes(q),
      );
  }, [activePolicy, search]);

  const handleSelectPolicy = (id: LegalPolicyItem['id']) => {
    window.history.replaceState(null,"","#"+id);
    setSearch("");
    setActiveId(id);
    setOpenClauses({ 0: true, 1: true });
    setFeedback(null);
  };

  const toggleClause = (idx: number) => {
    setOpenClauses((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const expandAll = () => {
    const next: Record<number, boolean> = {};
    activePolicy.cl.forEach((_, idx) => {
      next[idx] = true;
    });
    setOpenClauses(next);
  };

  const collapseAll = () => {
    setOpenClauses({});
  };

  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Hero */}
      <section
        className="border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #F3EEFB 0%, #FFFAF6 100%)' }}
      >
        <div className="mx-auto max-w-[1160px] px-6 py-14 lg:py-16">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-[620px]">
              <span className="font-handwriting block text-[22px] font-semibold text-[#684AA8]">
                legal &amp; policies
              </span>
              <h1
                className="mt-1 font-bold tracking-tight text-[#2E2240]"
                style={{
                  fontFamily: 'Fraunces, Georgia, serif',
                  fontSize: 'clamp(32px, 4.2vw, 48px)',
                  lineHeight: 1.08,
                }}
              >
                Written for parents, not just lawyers.
              </h1>
              <p className="mt-4 text-[15.5px] leading-[1.65] text-[#4E445A]">
                Every Infano policy starts with a plain-words summary — followed by the exact terms
                published by BerryBird Technologies Private Limited.
              </p>
            </div>

            <div className="w-full max-w-[360px]">
              <label className="sr-only" htmlFor="legal-search">
                Search inside this policy
              </label>
              <div className="relative">
                <input
                  id="legal-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search clauses (e.g. refund, consent, 112)…"
                  className="field w-full rounded-full border border-[#D9D0E3] bg-white py-3 pr-4 pl-11 text-[14px] text-[#2E2240] shadow-xs outline-none placeholder:text-[#8E8499]"
                />
                <svg
                  className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#684AA8]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </div>
            </div>
          </div>

          {/* 5 Policy Cards */}
          <div className="mt-9 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {policies.map((pol) => {
              const isSelected = pol.id === activePolicy.id;
              return (
                <button
                  key={pol.id}
                  type="button"
                  onClick={() => handleSelectPolicy(pol.id)}
                  className={`flex flex-col items-start rounded-[20px] border p-4 text-left transition ${
                    isSelected
                      ? 'border-[#2E2240] bg-white shadow-[0_12px_28px_rgba(46,34,64,0.1)] ring-2 ring-[#2E2240]/10'
                      : 'border-[#E7E1D7] bg-white/80 hover:border-[#C2456A] hover:bg-white'
                  }`}
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ background: pol.bg, color: pol.ink }}
                  >
                    <svg
                      className="h-4.5 w-4.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={pol.icon} />
                    </svg>
                  </span>
                  <span className="mt-3 text-[15px] font-bold text-[#2E2240]">{pol.short}</span>
                  <span className="mt-0.5 text-[12px] text-[#6E6478]">
                    {pol.cl.length} clauses
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky TOC */}
      <section lang={activeId.endsWith("-hi")?"hi":"en"} className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 px-6 py-12 lg:grid-cols-12">
        {/* Sticky Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_26px_rgba(46,34,64,0.05)] lg:sticky lg:top-24">
            <span className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A7185] uppercase">
              ON THIS PAGE
            </span>
            <h3
              className="mt-1 text-[19px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              {activePolicy.t}
            </h3>
            <p className="mt-2 text-xs text-[#5B5266]">Revision {policyRevision}</p>
            <ul className="mt-4 space-y-1.5">
              {activePolicy.cl.map((clause, idx) => (
                <li key={clause[0]}>
                  <a
                    href={`#clause-${idx}`}
                    onClick={() => setOpenClauses((prev) => ({ ...prev, [idx]: true }))}
                    className="flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[#4E445A] transition hover:bg-[#F8F4F0] hover:text-[#2E2240]"
                  >
                    <span className="text-[11px] font-bold text-[#9A8FA6]">{idx + 1}.</span>
                    <span>{clause[0]}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-[18px] bg-[#2E2240] p-5 text-white">
              <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#E3DAF5] uppercase">
                QUESTIONS?
              </div>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-white/85">
                Unsure about a clause, refund, or your child’s data rights?
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/contact"
                  className="rounded-full bg-[#C2456A] px-4 py-2 text-[12px] font-bold text-white transition hover:bg-[#AA3759]"
                >
                  Contact us
                </Link>
                <Link
                  href="/report"
                  className="rounded-full bg-white/12 px-4 py-2 text-[12px] font-bold text-white transition hover:bg-white/20"
                >
                  Grievance Officer
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Policy Body */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E1D7] pb-6">
            <div>
              <span
                className="inline-block rounded-full px-3.5 py-1 text-[11px] font-extrabold tracking-[0.12em] uppercase"
                style={{ background: activePolicy.bg, color: activePolicy.ink }}
              >
                {activePolicy.short}
              </span>
              <h2
                className="mt-2 text-[30px] font-bold text-[#2E2240] md:text-[34px]"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                {activePolicy.t}
              </h2>
              <p className="mt-1 text-[13px] text-[#7A7185]">
                BerryBird Technologies Private Limited · Applies across infano.care &amp; HerNext
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={expandAll}
                className="rounded-full border border-[#E7E1D7] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#2E2240] transition hover:border-[#C2456A]"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="rounded-full border border-[#E7E1D7] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#2E2240] transition hover:border-[#C2456A]"
              >
                Collapse all
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full border border-[#E7E1D7] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#2E2240] transition hover:border-[#C2456A]"
              >
                Print
              </button>
            </div>
          </div>

          {/* In plain words sticky note */}
          <div className="mt-6">
            <TrustStickyNote>
              <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A5A10] uppercase">
                IN PLAIN WORDS
              </div>
              <ul className="mt-2.5 space-y-2 text-[14.5px] leading-[1.55] font-medium text-[#2E2240]">
                {activePolicy.plain.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="mt-0.5 font-bold text-[#C2456A]">&bull;</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </TrustStickyNote>
          </div>

          {/* Clauses */}
          <div className="mt-7 space-y-3.5">
            {filteredClauses.length === 0 ? (
              <div className="rounded-[20px] border border-[#E7E1D7] bg-white p-8 text-center">
                <p className="text-[15px] font-semibold text-[#4E445A]">
                  No clauses matched “{search}” in {activePolicy.t}.
                </p>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="mt-3 rounded-full bg-[#2E2240] px-4 py-2 text-[12px] font-bold text-white"
                >
                  Clear search
                </button>
              </div>
            ) : (
              filteredClauses.map(({ title, body, index }) => {
                const isOpen = !!openClauses[index];
                return (
                  <div
                    key={title}
                    id={`clause-${index}`}
                    className="rounded-[20px] border border-[#E7E1D7] bg-white shadow-[0_6px_18px_rgba(46,34,64,0.04)]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleClause(index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold"
                          style={{ background: activePolicy.bg, color: activePolicy.ink }}
                        >
                          {index + 1}
                        </span>
                        <span
                          className="text-[17px] font-bold text-[#2E2240]"
                          style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                        >
                          {title}
                        </span>
                      </div>
                      <span className="text-[20px] font-semibold text-[#7A7185]">
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#F1ECE4] px-6 pt-3.5 pb-5 text-[14.5px] leading-[1.7] text-[#4E445A]">
                        {body}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Feedback bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#E7E1D7] bg-white px-6 py-4">
            <span className="text-[14px] font-semibold text-[#2E2240]">
              Was this policy clear?
            </span>
            {feedback ? (
              <span className="text-[13px] font-bold text-[#1F6B50]">
                {feedback === 'yes'
                  ? 'Thank you for letting us know!'
                  : 'Thanks — write to connect@infano.care and we’ll clarify any part.'}
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFeedback('yes')}
                  className="rounded-full border border-[#E7E1D7] bg-[#FBF8F6] px-4 py-1.5 text-[13px] font-bold text-[#2E2240] transition hover:border-[#1F6B50] hover:bg-[#D4EFE4]"
                >
                  Yes, clear
                </button>
                <button
                  type="button"
                  onClick={() => setFeedback('no')}
                  className="rounded-full border border-[#E7E1D7] bg-[#FBF8F6] px-4 py-1.5 text-[13px] font-bold text-[#2E2240] transition hover:border-[#C2456A] hover:bg-[#FBD3DC]"
                >
                  Needs clarity
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
