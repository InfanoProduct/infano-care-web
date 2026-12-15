'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { SupportService } from '@/services/support.service';
import { REPORT_TYPES } from './trust-data';
import { TrustStickyNote } from './TrustDecorations';
import './trust.css';

type ReportTypeId = (typeof REPORT_TYPES)[number]['id'];

const HANDLING_STEPS = [
  { num: '1', title: 'Logged & referenced', desc: 'You get a reference number immediately.' },
  { num: '2', title: 'Reviewed by a lead', desc: 'The support team reviews requests. Child safety concerns go to the restricted queue.' },
  { num: '3', title: 'Action & update', desc: 'We record acknowledgements and updates on the request.' },
  { num: '4', title: 'Closed with you', desc: 'We confirm the resolution or how to escalate further.' },
];

export function TrustReportPage() {
  const [selectedType, setSelectedType] = useState<ReportTypeId>('safety');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [orderOrAccountId, setOrderOrAccountId] = useState('');
  const [dateOfIssue, setDateOfIssue] = useState('');
  const [whatHappened, setWhatHappened] = useState('');
  const [onBehalfOfChild, setOnBehalfOfChild] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<{ticketCode:string;statusKey:string} | null>(null);

  const activeType = REPORT_TYPES.find((r) => r.id === selectedType) ?? REPORT_TYPES[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!contact.trim() || !whatHappened.trim()) {
      setError('Please tell us how to reach you and describe what happened.');
      return;
    }

    setSubmitting(true);
    try {
      const isEmail = contact.includes('@');
      const receipt = await SupportService.createTicket({
        category:"GRIEVANCE_"+selectedType.toUpperCase(),
        subject:activeType.title,
        customerName:name.trim() || undefined,
        customerEmail:isEmail ? contact.trim() : undefined,
        customerPhone:!isEmail ? contact.trim() : undefined,
        orderCode:selectedType==="order" ? orderOrAccountId.trim() || undefined : undefined,
        description:[dateOfIssue ? "Date "+dateOfIssue : "",
          onBehalfOfChild ? "Reported on behalf of a child" : "", whatHappened.trim()].filter(Boolean).join("\n"),
      });
      setReport(receipt);
      setWhatHappened('');
    } catch {
      setError('Could not submit right now. Please email connect@infano.care with a request for a safe way to follow up.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Hero + Emergency 112 / 1098 Card */}
      <section
        className="border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #F3EEFB 0%, #FFFAF6 100%)' }}
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-8 px-6 py-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-handwriting block text-[22px] font-semibold text-[#C2456A]">
              report a concern &amp; grievance
            </span>
            <h1
              className="mt-1 font-bold tracking-tight text-[#2E2240]"
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 'clamp(32px, 4.2vw, 48px)',
                lineHeight: 1.08,
              }}
            >
              Tell us if something isn’t right.
            </h1>
            <p className="mt-4 max-w-[560px] text-[15.5px] leading-[1.65] text-[#4E445A]">
              Whether it is a child safety worry, a mistake in our content, a data privacy request
              under India’s DPDP Act, or an unresolved order — every report goes to a real person.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-[#C2456A] p-6 text-white shadow-[0_16px_34px_rgba(194,69,106,0.28)]">
              <div className="text-[11px] font-extrabold tracking-[0.14em] text-white/85 uppercase">
                URGENT HELP
              </div>
              <h2
                className="mt-1 text-[22px] font-bold"
                style={{ fontFamily: 'Fraunces, Georgia, serif' }}
              >
                Is a child in danger right now?
              </h2>
              <p className="mt-1.5 text-[13.5px] text-white/90">
                Please do not wait for an email reply. Call India’s 24x7 helplines immediately:
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-[16px] bg-white/15 px-4 py-3">
                  <a className="text-[22px] font-extrabold underline" href="tel:112">112</a>
                  <div className="text-[12px] text-white/90">Emergency</div>
                </div>
                <div className="rounded-[16px] bg-white/15 px-4 py-3">
                  <a className="text-[22px] font-extrabold underline" href="tel:1098">1098</a>
                  <div className="text-[12px] text-white/90">Child Helpline India</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Report Form + Sidebar */}
      <section className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 px-6 py-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* 4 Report Type Selector Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {REPORT_TYPES.map((item) => {
              const selected = selectedType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedType(item.id);
                    setReport(null);
                  }}
                  className={`rounded-[20px] border p-5 text-left transition ${
                    selected
                      ? 'border-[#2E2240] bg-white shadow-[0_12px_26px_rgba(46,34,64,0.09)] ring-2 ring-[#2E2240]/10'
                      : 'border-[#E7E1D7] bg-white/85 hover:border-[#C2456A]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ background: item.color }}
                    />
                    <span className="text-[16px] font-bold text-[#2E2240]">{item.title}</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-[1.5] text-[#5B5266]">{item.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Report routing */}
          <div
            className="mt-5 flex items-center justify-between gap-4 rounded-[18px] border border-[#E7E1D7] bg-white px-5 py-3.5"
            style={{ borderLeftWidth: '5px', borderLeftColor: activeType.color }}
          >
            <div>
              <span className="text-[11px] font-extrabold tracking-[0.12em] text-[#7A7185] uppercase">
                RESPONSE COMMITMENT
              </span>
              <div className="text-[14.5px] font-bold text-[#2E2240]">{activeType.sla}</div>
            </div>
          </div>

          {/* Form or Confirmation */}
          <div className="mt-6 rounded-[26px] border border-[#E7E1D7] bg-white p-6 shadow-[0_14px_34px_rgba(46,34,64,0.06)] md:p-8">
            {report ? (
              <div className="space-y-6">
                <div className="rounded-[20px] border border-[#BFE2D2] bg-[#EAF6F0] p-6">
                  <span className="inline-block rounded-full bg-[#1F6B50] px-3 py-1 text-[11px] font-extrabold tracking-[0.12em] text-white uppercase">
                    REPORT RECEIVED
                  </span>
                  <h2
                    className="mt-3 text-[24px] font-bold text-[#2E2240]"
                    style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                  >
                    Reference: {report.ticketCode}
                  </h2>
                  <p className="mt-2 text-[14px] text-[#4E445A]">
                    Save your private tracking key to check status. <code className="block break-all">{report.statusKey}</code>
                    <Link className="underline" href="/contact#track-ticket">Track your report</Link>
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  {HANDLING_STEPS.map((st) => (
                    <div
                      key={st.num}
                      className="rounded-[16px] border border-[#EFE9E1] bg-[#FFFAF6] p-4"
                    >
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2E2240] text-[11px] font-bold text-white">
                        {st.num}
                      </span>
                      <div className="mt-2 text-[13.5px] font-bold text-[#2E2240]">{st.title}</div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setReport(null)}
                  className="rounded-full bg-[#2E2240] px-5 py-2.5 text-[13px] font-bold text-white"
                >
                  Submit another report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="r-name">
                      Your name (optional)
                    </label>
                    <input
                      id="r-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label
                      className="block text-[13px] font-bold text-[#2E2240]"
                      htmlFor="r-contact"
                    >
                      Phone or email so we can reply *
                    </label>
                    <input
                      id="r-contact"
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="Email or +91 phone"
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="r-id">
                      Order ID or account phone (if relevant)
                    </label>
                    <input
                      id="r-id"
                      type="text"
                      value={orderOrAccountId}
                      onChange={(e) => setOrderOrAccountId(e.target.value)}
                      placeholder="e.g. ORD-1024"
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="r-date">
                      When did this happen?
                    </label>
                    <input
                      id="r-date"
                      type="date"
                      value={dateOfIssue}
                      onChange={(e) => setDateOfIssue(e.target.value)}
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="r-what">
                    What happened? *
                  </label>
                  <textarea
                    id="r-what"
                    rows={5}
                    value={whatHappened}
                    onChange={(e) => setWhatHappened(e.target.value)}
                    placeholder="Share as much detail as you feel comfortable sharing…"
                    className="field mt-1.5 w-full rounded-[16px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-[13.5px] text-[#4E445A]">
                  <input
                    type="checkbox"
                    checked={onBehalfOfChild}
                    onChange={(e) => setOnBehalfOfChild(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#C2456A]"
                  />
                  <span>I am submitting this on behalf of a child (under 18).</span>
                </label>

                {error && (
                  <p className="rounded-[14px] bg-[#FDEFF0] px-4 py-3 text-[13px] font-semibold text-[#C2456A]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C2456A] px-7 py-3.5 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(194,69,106,0.28)] transition hover:bg-[#AA3759] disabled:opacity-60"
                >
                  {submitting ? 'Submitting…' : 'Submit report →'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-[24px] border-2 border-dashed border-[#D8CEC2] bg-white p-6">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#C2456A] uppercase">
              GRIEVANCE CONTACT
            </div>
            <h2
              className="mt-1.5 text-[21px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              BerryBird Technologies Private Limited
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#4E445A]">
              Email: <strong>connect@infano.care</strong>
              <br />
              Phone: <strong>+91 9380228388</strong>
              <br />
              Use the report form to receive a tracking reference.
            </p>
          </div>

          <div className="rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_24px_rgba(46,34,64,0.05)]">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A7185] uppercase">
              HOW WE HANDLE IT
            </div>
            <div className="mt-4 space-y-3.5">
              {HANDLING_STEPS.map((st) => (
                <div key={st.num} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2E2240] text-[11px] font-bold text-white">
                    {st.num}
                  </span>
                  <div>
                    <div className="text-[14px] font-bold text-[#2E2240]">{st.title}</div>
                    <p className="text-[12.5px] text-[#5B5266]">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <TrustStickyNote>
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A5A10] uppercase">
              PRIVACY REQUESTS
            </div>
            <p className="mt-2 text-[13px]">For help with a privacy request, contact us with your reference and ask how to escalate your case.</p>
            <Link
              href="/legal"
              className="mt-2 inline-block text-[12.5px] font-bold text-[#C2456A] underline"
            >
              Read Privacy Policy &rarr;
            </Link>
          </TrustStickyNote>
        </aside>
      </section>
    </div>
  );
}
