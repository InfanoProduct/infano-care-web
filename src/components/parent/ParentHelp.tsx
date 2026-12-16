'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

const TOPICS = [
  { id: 'all', label: 'All topics' },
  { id: 'login', label: 'Login & OTP' },
  { id: 'pay', label: 'Payments & refunds' },
  { id: 'book', label: 'Gigi book delivery' },
  { id: 'course', label: 'Using the course' },
  { id: 'safe', label: 'Safety & privacy' },
] as const;

const PARENT_FAQ = [
  {
    topic: 'pay',
    q: 'How do I pay the difference for a bundle?',
    a: 'Open Shop or a wish card. If you already own part of a bundle, what you paid is credited automatically and you pay only the rest.',
  },
  {
    topic: 'book',
    q: 'When does the paperback book arrive?',
    a: 'Within 6–7 days in plain packaging. Track it under Track the book.',
  },
  {
    topic: 'safe',
    q: 'Can I see what she writes in her diary?',
    a: 'No. Her diary, journal and reflections are private. You see progress and the badges she chooses to share.',
  },
  {
    topic: 'pay',
    q: 'How do refunds work?',
    a: 'Open your order invoice under Orders & billing or write to us with your order number.',
  },
  {
    topic: 'login',
    q: 'I’m not getting the OTP',
    a: 'Wait 30 seconds and tap Resend, or check that the mobile number matches the one you signed up with. Message us on WhatsApp if you still need help.',
  },
  {
    topic: 'course',
    q: 'How does the Parent PIN work?',
    a: 'Opening her garden from Parent space needs no PIN. Coming back to Parent space asks for your 4-digit Parent PIN.',
  },
];

export function ParentHelp() {
  const user = useAuthStore((s) => s.user);
  const parentName = user?.profile?.displayName || user?.username || '';
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<string>('all');

  const filtered = PARENT_FAQ.filter((item) => {
    const matchTopic = topic === 'all' || item.topic === topic;
    const q = query.trim().toLowerCase();
    const matchQuery = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    return matchTopic && matchQuery;
  });

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <section className="relative overflow-hidden rounded-[28px] bg-lav p-6 sm:p-8">
        <div className="relative flex flex-col gap-4">
          <h2 className="h-display text-[28px] sm:text-[36px]">
            {parentName ? `Hi ${parentName}, how can we help?` : 'How can we help?'}
          </h2>
          <label className="relative block max-w-xl">
            <span className="sr-only">Search help</span>
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try 'OTP', 'refund' or 'diary'"
              className="min-h-[52px] w-full rounded-full bg-white pl-12 pr-5 text-base font-medium text-ink shadow-card focus:outline-none"
            />
          </label>
          <div role="tablist" aria-label="Topics" className="flex flex-wrap gap-2">
            {TOPICS.map((t) => {
              const active = topic === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTopic(t.id)}
                  className={`min-h-[40px] rounded-full px-4 text-sm font-semibold transition ${
                    active ? 'bg-ink text-white' : 'bg-white/85 text-ink hover:bg-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(240px,1fr)]">
        <section aria-labelledby="faq-h" className="flex flex-col gap-3">
          <h3 id="faq-h" className="text-lg font-bold">
            {filtered.length ? 'Common questions' : 'No matching questions'}
          </h3>
          {filtered.map((item) => (
            <details key={item.q} className="card group">
              <summary className="min-h-[44px] cursor-pointer list-none font-bold">{item.q}</summary>
              <p className="mt-2 text-sm text-muted">{item.a}</p>
            </details>
          ))}
        </section>

        <aside className="card flex flex-col gap-3">
          <strong className="text-base">Still need a hand?</strong>
          <p className="text-sm text-muted">
            Our parent support team replies quickly on WhatsApp or via support tickets.
          </p>
          <a href="https://wa.me/919380228388" target="_blank" rel="noreferrer" className="btn">
            WhatsApp us
          </a>
          <Link href="/dashboard/help" className="btn-ghost">
            View Support Tickets
          </Link>
        </aside>
      </div>
    </div>
  );
}
