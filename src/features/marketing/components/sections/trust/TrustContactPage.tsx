'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useState } from 'react';
import { SupportService } from '@/services/support.service';
import { TrustStickyNote } from './TrustDecorations';
import './trust.css';

type ContactTab = 'parent' | 'school' | 'partner';

const TAB_CONFIG: Record<
  ContactTab,
  {
    label: string;
    prefix: string;
    enquiryType: string;
    topics: string[];
    placeholder: string;
  }
> = {
  parent: {
    label: 'I’m a parent',
    prefix: 'INF-PAR',
    enquiryType: 'parent_contact',
    topics: ['Order or delivery', 'eBook or HerNext access', 'Refunds', 'Age recommendation', 'Something else'],
    placeholder: 'Tell us what you need help with (include your order ID if you have one)…',
  },
  school: {
    label: 'I’m from a school',
    prefix: 'INF-SCH',
    enquiryType: 'school_contact',
    topics: ['Book a 45-min consultation', 'Grades 6–12 workshops', 'Teacher & parent sessions', 'Proposal & pricing'],
    placeholder: 'Share your school name, city and approximate student count…',
  },
  partner: {
    label: 'Partner or media',
    prefix: 'INF-PTR',
    enquiryType: 'partner_contact',
    topics: ['Expert Council', 'Press & media', 'Corporate / CSR', 'Other collaboration'],
    placeholder: 'Tell us a little about what you have in mind…',
  },
};

const CALL_TIMES = ['Morning (10 AM – 1 PM)', 'Afternoon (2 PM – 5 PM)', 'Evening (5 PM – 6:30 PM)', 'Email or WhatsApp only'];

function getIstStatus(): { isOpen: boolean; label: string } {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(now);
    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const mins = hour * 60 + minute;
    const isWeekdayOrSat = weekday !== 'Sun';
    const isOpen = isWeekdayOrSat && mins >= 9 * 60 + 30 && mins <= 18 * 60 + 30;
    return {
      isOpen,
      label: isOpen ? 'Online now · IST Mon–Sat 9:30 AM – 6:30 PM' : 'After hours · Replies next working morning (IST)',
    };
  } catch {
    return { isOpen: true, label: 'IST Mon–Sat 9:30 AM – 6:30 PM' };
  }
}

export function TrustContactPage() {
  const [tab, setTab] = useState<ContactTab>('parent');
  const [topic, setTopic] = useState<string>(TAB_CONFIG.parent.topics[0]);
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [callTime, setCallTime] = useState(CALL_TIMES[0]);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [statusKey,setStatusKey] = useState<string | null>(null);
  const [lookupCode,setLookupCode] = useState("");
  const [lookupKey,setLookupKey] = useState("");
  const [lookupStatus,setLookupStatus] = useState("");
  const [checking,setChecking] = useState(false);
  const [istStatus, setIstStatus] = useState<{ isOpen: boolean; label: string }>({
    isOpen: true,
    label: 'IST Mon–Sat 9:30 AM – 6:30 PM',
  });

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setIstStatus(getIstStatus());
    }, 0);
    const interval = window.setInterval(() => {
      setIstStatus(getIstStatus());
    }, 60_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  const currentTab = TAB_CONFIG[tab];

  const handleTabChange = (nextTab: ContactTab) => {
    setTab(nextTab);
    setTopic(TAB_CONFIG[nextTab].topics[0]);
    setError(null);
    setReferenceId(null);
    setStatusKey(null);
    setConsent(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || (!phone.trim() && !email.trim()) || !message.trim()) {
      setError('Please enter your name, a phone number or email, and your message.');
      return;
    }
    if (!consent) {
      setError('Please confirm we can reply to you using these contact details.');
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await SupportService.createTicket({
        source:"CONTACT_FORM",category:currentTab.enquiryType.toUpperCase(),subject:topic,
        customerName:name.trim(),customerEmail:email.trim() || undefined,customerPhone:phone.trim() || undefined,
        description:[tab==="school" && schoolName.trim() ? "School "+schoolName.trim() : "",
          "Preferred contact "+callTime,message.trim()].filter(Boolean).join("\n"),
      });
      setReferenceId(ticket.ticketCode);
      setStatusKey(ticket.statusKey);
      setConsent(false);
      setMessage('');
    } catch {
      setError('Could not send right now. Please WhatsApp +91 9380228388 or email connect@infano.care.');
    } finally {
      setSubmitting(false);
    }
  };

  async function checkTicket(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecking(true);
    setLookupStatus("");
    try {
      const ticket = await SupportService.lookupPublicTicket(lookupCode,lookupKey);
      setLookupStatus(ticket.status.replaceAll("_"," ").toLowerCase() +
        (ticket.acknowledgedAt ? " ? Acknowledged by support" : ""));
      setLookupKey("");
    } catch { setLookupStatus("Could not verify this ticket and tracking key."); }
    finally {setChecking(false);}
  }

  return (
    <div className="tr bg-[#FFFAF6] text-[#2E2240]">
      {/* Hero */}
      <section
        className="border-b border-[#E7E1D7]"
        style={{ background: 'linear-gradient(180deg, #F3EEFB 0%, #FFFAF6 100%)' }}
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 px-6 pt-14 pb-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8CEEB] bg-white px-3.5 py-1.5 text-[12px] font-bold text-[#4A3585] shadow-xs">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  istStatus.isOpen ? 'bg-[#2F7F62]' : 'bg-[#E0A100]'
                }`}
              />
              {istStatus.label}
            </span>
            <h1
              className="mt-4 font-bold tracking-tight text-[#2E2240]"
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontSize: 'clamp(34px, 4.4vw, 50px)',
                lineHeight: 1.08,
              }}
            >
              We’re real people, and we’re glad you wrote.
            </h1>
            <p className="mt-4 max-w-[540px] text-[15.5px] leading-[1.65] text-[#4E445A]">
              Whether you are a parent looking for an order update, a school principal exploring
              workshops, or an expert wanting to collaborate — write to us here.
            </p>
          </div>

          <div className="relative flex min-h-[190px] flex-col items-end justify-center gap-3 lg:col-span-5">
            <div className="drift rounded-[20px] border border-[#E7E1D7] bg-white px-5 py-3.5 text-[13.5px] font-semibold text-[#2E2240] shadow-[0_12px_28px_rgba(46,34,64,0.08)]">
              “Hi! Can I check if The Awkward Age fits a 10-year-old?”
            </div>
            <div className="drift d2 rounded-[20px] bg-[#2E2240] px-5 py-3.5 text-[13.5px] font-semibold text-white shadow-[0_12px_28px_rgba(46,34,64,0.14)]">
              “Yes! It’s written especially for ages 10 to 14.”
            </div>
          </div>
        </div>
      </section>

      {/* 4 Overlapping Channel Cards */}
      <section className="mx-auto -mt-10 max-w-[1160px] px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="https://wa.me/919380228388"
            target="_blank"
            rel="noreferrer"
            className="lift2 rounded-[22px] border border-[#E7E1D7] bg-white p-5 shadow-[0_12px_28px_rgba(46,34,64,0.07)]"
          >
            <span className="inline-block rounded-full bg-[#D4EFE4] px-3 py-0.5 text-[11px] font-extrabold text-[#1F6B50]">
              FASTEST
            </span>
            <h2 className="mt-2.5 text-[17px] font-bold text-[#2E2240]">WhatsApp us</h2>
            <p className="mt-1 text-[13px] text-[#5B5266]">+91 9380228388</p>
          </a>

          <a
            href="mailto:connect@infano.care"
            className="lift2 rounded-[22px] border border-[#E7E1D7] bg-white p-5 shadow-[0_12px_28px_rgba(46,34,64,0.07)]"
          >
            <span className="inline-block rounded-full bg-[#E3DAF5] px-3 py-0.5 text-[11px] font-extrabold text-[#4A3585]">
              EMAIL
            </span>
            <h2 className="mt-2.5 text-[17px] font-bold text-[#2E2240]">Email our team</h2>
            <p className="mt-1 text-[13px] text-[#5B5266]">connect@infano.care</p>
          </a>

          <Link
            href="/help"
            className="lift2 rounded-[22px] border border-[#E7E1D7] bg-white p-5 shadow-[0_12px_28px_rgba(46,34,64,0.07)]"
          >
            <span className="inline-block rounded-full bg-[#FFF4C7] px-3 py-0.5 text-[11px] font-extrabold text-[#7A5A10]">
              SELF-SERVE
            </span>
            <h2 className="mt-2.5 text-[17px] font-bold text-[#2E2240]">Help centre</h2>
            <p className="mt-1 text-[13px] text-[#5B5266]">16 instant answers &rarr;</p>
          </Link>

          <Link
            href="/report"
            className="lift2 rounded-[22px] border border-[#E7E1D7] bg-white p-5 shadow-[0_12px_28px_rgba(46,34,64,0.07)]"
          >
            <span className="inline-block rounded-full bg-[#FBD3DC] px-3 py-0.5 text-[11px] font-extrabold text-[#7A1F3D]">
              GRIEVANCE
            </span>
            <h2 className="mt-2.5 text-[17px] font-bold text-[#2E2240]">Report a concern</h2>
            <p className="mt-1 text-[13px] text-[#5B5266]">Safety, data or order issue &rarr;</p>
          </Link>
        </div>
      </section>

      {/* Main 3-tab Form + Sidebar */}
      <section className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 px-6 py-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="rounded-[28px] border border-[#E7E1D7] bg-white p-6 shadow-[0_14px_34px_rgba(46,34,64,0.06)] md:p-9">
            {/* 3 tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[#EFE9E1] pb-5">
              {(Object.keys(TAB_CONFIG) as ContactTab[]).map((key) => {
                const active = tab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleTabChange(key)}
                    className={`rounded-full px-5 py-2.5 text-[13.5px] font-bold transition ${
                      active
                        ? 'bg-[#2E2240] text-white shadow-sm'
                        : 'border border-[#E7E1D7] bg-[#FFFAF6] text-[#4E445A] hover:border-[#C2456A]'
                    }`}
                  >
                    {TAB_CONFIG[key].label}
                  </button>
                );
              })}
            </div>

            {statusKey && <p className="my-3 break-all text-sm">Save your private tracking key <code>{statusKey}</code> with your ticket reference.</p>}
            {referenceId ? (
              <div className="mt-6 rounded-[22px] border border-[#BFE2D2] bg-[#EAF6F0] p-7">
                <span className="inline-block rounded-full bg-[#1F6B50] px-3 py-1 text-[11px] font-extrabold tracking-[0.12em] text-white uppercase">
                  MESSAGE RECEIVED
                </span>
                <h2
                  className="mt-3 text-[26px] font-bold text-[#2E2240]"
                  style={{ fontFamily: 'Fraunces, Georgia, serif' }}
                >
                  Thank you — we have your message.
                </h2>
                <p className="mt-2 text-[14.5px] text-[#4E445A]">
                  Your reference number is{' '}
                  <strong className="font-extrabold text-[#2E2240]">{referenceId}</strong>. Use it with your private key to track this request.
                </p>
                <button
                  type="button"
                  onClick={() => { setReferenceId(null); setStatusKey(null); }}
                  className="mt-5 rounded-full bg-[#2E2240] px-5 py-2.5 text-[13px] font-bold text-white"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                {/* Topic pills */}
                <div>
                  <label className="block text-[12px] font-extrabold tracking-[0.1em] text-[#7A7185] uppercase">
                    What is this about?
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {currentTab.topics.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        className={`rounded-full border px-4 py-1.5 text-[13px] font-semibold transition ${
                          topic === item
                            ? 'border-[#C2456A] bg-[#FFF3F5] text-[#7A1F3D]'
                            : 'border-[#E7E1D7] bg-white text-[#4E445A] hover:border-[#C2456A]'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="c-name">
                      Your name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    />
                  </div>

                  {tab === 'school' ? (
                    <div>
                      <label
                        className="block text-[13px] font-bold text-[#2E2240]"
                        htmlFor="c-school"
                      >
                        School name
                      </label>
                      <input
                        id="c-school"
                        type="text"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="School & city"
                        className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        className="block text-[13px] font-bold text-[#2E2240]"
                        htmlFor="c-phone"
                      >
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98..."
                        className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="c-email">
                      Email {tab === 'school' ? '*' : '(optional)'}
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="c-time">
                      Best time to reach you
                    </label>
                    <select
                      id="c-time"
                      value={callTime}
                      onChange={(e) => setCallTime(e.target.value)}
                      className="field mt-1.5 w-full rounded-[14px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                    >
                      {CALL_TIMES.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-[#2E2240]" htmlFor="c-msg">
                    Your message *
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={currentTab.placeholder}
                    className="field mt-1.5 w-full rounded-[16px] border border-[#E0D8CE] bg-[#FFFAF6] px-4 py-3 text-[14px] outline-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-[13px] text-[#4E445A]">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#C2456A]"
                  />
                  <span>
                    Yes, use these details only to reply to my enquiry, in line with Infano’s{' '}
                    <Link href="/legal" className="font-bold text-[#C2456A] underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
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
                  {submitting ? 'Sending…' : 'Send message →'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div id="track-ticket" className="rounded-[24px] border border-[#E7E1D7] bg-white p-5">
            <h2 className="text-lg font-bold">Track your request</h2>
            <p className="my-2 text-sm">Use the ticket reference and private tracking key from your submission. Contact support for older tickets.</p>
            <form onSubmit={checkTicket} className="space-y-3 text-sm">
              <label className="block">Ticket reference<input required maxLength={64} className="block w-full rounded border p-2" value={lookupCode} onChange={event=>setLookupCode(event.target.value)} /></label>
              <label className="block">Private tracking key<input required type="password" maxLength={32} autoComplete="off" className="block w-full rounded border p-2" value={lookupKey} onChange={event=>setLookupKey(event.target.value)} /></label>
              <button className="rounded-full bg-[#2E2240] px-4 py-2 text-white" disabled={checking}>{checking?"Checking":"Check status"}</button>
              <p role="status" className="capitalize">{lookupStatus}</p>
            </form>
          </div>
          <div className="rounded-[24px] bg-[#2E2240] p-7 text-white shadow-[0_16px_34px_rgba(46,34,64,0.16)]">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#E3DAF5] uppercase">
              SUPPORT HOURS
            </div>
            <h2
              className="mt-2 text-[23px] font-bold"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Mon – Sat, 9:30 AM – 6:30 PM IST
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.6] text-white/80">
              Use your request reference when following up.
            </p>
          </div>

          <TrustStickyNote>
            <p className="font-handwriting text-[20px] leading-[1.35] font-semibold text-[#2E2240]">
              Not sure which book fits her age?
            </p>
            <p className="mt-2 text-[13px] text-[#4E445A]">
              Take our 2-minute{' '}
              <Link href="/parents/quiz" className="font-bold text-[#C2456A] underline">
                Find her stage quiz
              </Link>{' '}
              or drop us her age on WhatsApp.
            </p>
          </TrustStickyNote>

          <div className="rounded-[22px] border border-[#E7E1D7] bg-white p-6 shadow-[0_10px_24px_rgba(46,34,64,0.05)]">
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A7185] uppercase">
              COMPANY
            </div>
            <h3 className="mt-1.5 text-[16px] font-bold text-[#2E2240]">
              BerryBird Technologies Private Limited
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-[#5B5266]">
              <span className="block">Sarjapur, Bangalore, Karnataka</span>
              <span className="block">Naya Raipur, Chhattisgarh</span>
            </p>
            <p className="mt-2 text-[13.5px] font-semibold text-[#C2456A]">connect@infano.care</p>
          </div>
        </aside>
      </section>

      {/* Before you write strip */}
      <section className="mx-auto max-w-[1160px] px-6 pb-16">
        <div className="flex flex-col items-start justify-between gap-4 rounded-[24px] border border-[#EAD996] bg-[#FFF4C7] p-7 md:flex-row md:items-center">
          <div>
            <span className="text-[11px] font-extrabold tracking-[0.14em] text-[#7A5A10] uppercase">
              BEFORE YOU WRITE
            </span>
            <h2
              className="mt-1 text-[22px] font-bold text-[#2E2240]"
              style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            >
              Looking for delivery tracking, refunds or eBook access?
            </h2>
          </div>
          <Link
            href="/help"
            className="shrink-0 rounded-full bg-[#2E2240] px-6 py-3 text-[13.5px] font-bold text-white transition hover:bg-[#43335B]"
          >
            Browse Help centre &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
