'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Icon, SectionTitle } from '@/components/ui/primitives';

const STARTERS: Record<
  'course' | 'book' | 'bubble' | 'none',
  { label: string; bg: string; unlockAfter?: number; qs: string[] }[]
> = {
  course: [
    {
      label: 'Chapter 1',
      bg: '#EAF4FB',
      qs: [
        'What surprised you most about the menstrual cycle?',
        'What questions do you still have? No question is silly.',
        'What would you tell a friend who’s nervous about her first period?',
      ],
    },
    {
      label: 'Chapter 2',
      bg: '#EAF7F1',
      qs: [
        'Which period product would you like to try first, and why?',
        'What would you pack in your school pouch?',
        'If it started at school, who would you go to first?',
      ],
    },
    {
      label: 'Chapter 3',
      bg: '#FFF1E6',
      unlockAfter: 6,
      qs: [
        'What helps your body feel calmer on heavy or tired days?',
        'How do you know when a friend is being kind versus pushy?',
        'What is one boundary you feel proud of keeping?',
      ],
    },
    {
      label: 'Chapter 4',
      bg: '#F4F0FB',
      unlockAfter: 11,
      qs: [
        'What is something new you feel confident handling on your own now?',
        'What topic would you like us to talk more about together?',
        'How can I support you without hovering?',
      ],
    },
  ],
  book: [
    {
      label: 'Feelings',
      bg: '#F4F0FB',
      qs: [
        'What colour is your mood today, and why?',
        'Which feeling is hardest to say out loud?',
        'What helps you calm down when things feel too big?',
      ],
    },
    {
      label: 'Friends',
      bg: '#EAF7F1',
      qs: [
        'Who is a green-light friend for you right now?',
        'What makes a friendship feel yellow?',
        'How would you say no to a friend kindly?',
      ],
    },
    {
      label: 'Cyber Safe',
      bg: '#EAF4FB',
      unlockAfter: 2,
      qs: [
        'What would you do if a stranger or group chat felt weird?',
        'What makes something safe versus unsafe to share online?',
        'Would you tell me right away if something online worried you?',
      ],
    },
    {
      label: 'My body',
      bg: '#FFF1E6',
      unlockAfter: 4,
      qs: [
        'What is one change in growing up you are curious about?',
        'Who do you feel comfortable asking body questions?',
        'What helps you feel confident in your own skin?',
      ],
    },
  ],
  bubble: [
    {
      label: 'My bubble',
      bg: '#FFE3CC',
      qs: [
        'Who are your three trusted grown-ups?',
        'What does “my bubble, my rules” mean to you?',
        'What would you do if a secret felt heavy?',
      ],
    },
    {
      label: 'Body words',
      bg: '#EAF7F1',
      unlockAfter: 2,
      qs: [
        'Which touches feel safe and happy, and which feel confusing?',
        'What are the three steps: No, Go, Tell?',
        'Can you always tell me anything without getting in trouble?',
      ],
    },
  ],
  none: [
    {
      label: 'Starter 1',
      bg: '#F4F0FB',
      qs: [
        'What’s one thing about growing up you’re curious about?',
        'Who do you go to when you have a question you feel shy about?',
        'What would make it easier to talk to me about anything?',
      ],
    },
    {
      label: 'Starter 2',
      bg: '#EAF7F1',
      qs: [
        'What’s the best part of being your age right now?',
        'What’s one thing that worries you a little?',
        'What would you like us to do together this week?',
      ],
    },
    {
      label: 'More',
      bg: '#FFF1E6',
      unlockAfter: 1,
      qs: [
        'What did you enjoy exploring in your garden today?',
        'Is there a topic you want to learn about next?',
        'What made you smile this week?',
      ],
    },
  ],
};

export function ConversationStarters() {
  const f = useFamily();
  const set: keyof typeof STARTERS = f.has('course')
    ? 'course'
    : (['ebook', 'book', 'wb'] as ProductKey[]).some(f.has)
    ? 'book'
    : f.has('bubble')
    ? 'bubble'
    : 'none';
  const cards = STARTERS[set];
  const progressCount =
    set === 'course'
      ? f.rewards.metrics['course.lessons_completed'] || 0
      : set === 'book'
      ? (f.rewards.metrics['ebook.chapters_completed'] || 0) + (f.rewards.metrics['book.chapters_ticked'] || 0)
      : set === 'bubble'
      ? f.rewards.metrics['bubble.stories_read'] || 0
      : f.state.activeDates.length;

  const [i, setI] = useState(0);
  const storageKey = f.kid.id ? `infano_parent_talks_${f.kid.id}` : '';
  const [done, setDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = localStorage.getItem(storageKey);
      setDone(saved ? (JSON.parse(saved) as Record<string, boolean>) : {});
    } catch {
      setDone({});
    }
  }, [storageKey]);

  const toggleDone = (key: string) => {
    setDone((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const c = cards[Math.min(i, cards.length - 1)];
  const unlocked = !c.unlockAfter || progressCount >= c.unlockAfter;
  const key = set + i;
  const talked = !!done[key];

  return (
    <section aria-label="Conversation starters" className="card flex flex-col gap-3">
      <SectionTitle aside="D2">Conversation starters</SectionTitle>
      <div role="tablist" className="flex flex-wrap gap-2">
        {cards.map((x, n) => {
          const isUnlocked = !x.unlockAfter || progressCount >= x.unlockAfter;
          return (
            <button
              key={x.label}
              type="button"
              role="tab"
              aria-selected={n === i}
              onClick={() => setI(n)}
              className={`min-h-[44px] rounded-full px-3.5 text-sm font-semibold ${
                n === i ? 'bg-ink text-cream' : 'border-[1.5px] border-line2 bg-white'
              }`}
            >
              {x.label}
              {isUnlocked ? '' : ' · locked'}
            </button>
          );
        })}
      </div>
      {unlocked ? (
        <div className="flex animate-pop flex-col gap-2.5 rounded-[20px] p-4" style={{ background: c.bg }}>
          <span className="eyebrow">{c.label} · ask her after dinner</span>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-[17px] leading-snug">
            {c.qs.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <button
            type="button"
            aria-pressed={talked}
            onClick={() => toggleDone(key)}
            className={`min-h-[44px] self-start rounded-full px-4 font-bold ${
              talked ? 'bg-mint-deep text-white' : 'border-2 border-ink bg-white'
            }`}
          >
            {talked ? '✓ We talked about it' : 'We talked about it'}
          </button>
        </div>
      ) : (
        <div className="rounded-[20px] bg-mist p-4 text-[15px]">
          {set === 'none'
            ? `More cards unlock as ${f.kid.name} reads or learns with Gigi.`
            : `This card unlocks when ${f.kid.name} reaches ${c.label}.`}
        </div>
      )}
    </section>
  );
}

const GUIDES = [
  {
    title: 'Talking about periods without the awkward',
    meta: 'Before Chapter 1 · 3 min read',
    points: [
      'Start casually — use everyday moments (a pharmacy aisle or TV ad) rather than a big formal talk.',
      'Use clear, matter-of-fact words like period, uterus, and pad so she knows there is nothing shameful.',
      'Reassure her that cycles vary and she can always ask you for supplies or help.',
    ],
  },
  {
    title: 'Friendships, screens and the group chat',
    meta: 'Before Chapter 2 · 3 min read',
    points: [
      'Ask open questions about who makes her feel good after hanging out (green-light vs yellow-light friends).',
      'Agree on simple house rules for phones and group chats together, rather than policing.',
      'Remind her she will never lose her phone for coming to you if something online feels uncomfortable.',
    ],
  },
  {
    title: 'When she says “nothing’s wrong”',
    meta: 'Any time · 2 min read',
    points: [
      'Try side-by-side chats (walking, driving, or folding laundry) instead of face-to-face questioning.',
      'Offer a low-pressure check-in: “You don’t have to talk right now, I’m around whenever you want.”',
      'Respect her private diary and journal — knowing you won’t snoop builds trust.',
    ],
  },
];

export function CompanionGuides() {
  const [activeGuide, setActiveGuide] = useState<(typeof GUIDES)[number] | null>(null);

  return (
    <section className="card flex flex-col gap-2.5">
      <SectionTitle>Parent Companion Guides</SectionTitle>
      <span className="-mt-1 text-sm text-muted">Short guides to read before each chapter.</span>
      {GUIDES.map((g) => (
        <button
          key={g.title}
          type="button"
          onClick={() => setActiveGuide(g)}
          className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl border border-line px-3 text-left transition hover:bg-paper"
        >
          <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-lav text-lav-deep">
            <Icon d="M6 3h9l4 4v14H6zM14 3v5h5" />
          </span>
          <span className="flex-1">
            <strong className="block text-sm">{g.title}</strong>
            <span className="text-xs text-muted2">{g.meta}</span>
          </span>
          <span className="text-sm font-extrabold text-rose-deep">Read</span>
        </button>
      ))}
      <Link href="/dashboard/resources" className="btn-ghost mt-1 self-start text-sm">
        Browse the resource library
      </Link>

      {activeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-label={activeGuide.title}
        >
          <div className="flex w-full max-w-[480px] animate-up flex-col gap-4 rounded-t-[28px] bg-white p-6 sm:rounded-[28px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="eyebrow text-lav-deep">{activeGuide.meta}</span>
                <h3 className="h-display mt-1 text-2xl">{activeGuide.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide"
                className="grid h-10 w-10 flex-none place-items-center rounded-full bg-mist font-black"
              >
                ×
              </button>
            </div>
            <ul className="flex list-disc flex-col gap-2.5 pl-5 text-sm leading-relaxed text-ink">
              {activeGuide.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <button type="button" className="btn self-end" onClick={() => setActiveGuide(null)}>
              Got it
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export function ParentGuidanceRow() {
  const f = useFamily();
  const isLittle = f.kid.ageBand === '6–8';

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      {isLittle ? (
        <section className="flex flex-col gap-2.5 rounded-[26px] bg-peach p-5">
          <h2 className="text-[17px] font-bold">Body-safety words for 6–8</h2>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-[15px]">
            <li>Use real names for body parts</li>
            <li>“My bubble, my rules”</li>
            <li>No secrets that feel heavy</li>
            <li>Name three trusted grown-ups</li>
          </ul>
        </section>
      ) : (
        <section className="flex flex-col gap-2.5 rounded-[26px] bg-mint-light p-5">
          <h2 className="flex items-center gap-2 text-[17px] font-bold">
            <Icon d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10zM9 11h6M12 8v6" size={20} stroke="#24735A" />
            When to see a doctor
          </h2>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-[15px] text-[#1F4A38]">
            <li>No period by age 15</li>
            <li>Bleeding that lasts more than 7 days</li>
            <li>Soaking a pad every 1 to 2 hours</li>
            <li>Pain that stops her daily activities</li>
          </ul>
        </section>
      )}

      <section className="card flex flex-col gap-3">
        <h2 className="text-[17px] font-bold">We’re here for you</h2>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/parent/help"
            className="inline-flex min-h-[46px] items-center rounded-full bg-ink px-4 text-sm font-semibold text-white"
          >
            Help &amp; support
          </Link>
          <a
            href="https://wa.me/919243019243"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[46px] items-center rounded-full border-2 border-ink px-4 text-sm font-semibold text-ink"
          >
            WhatsApp
          </a>
          <Link
            href="/dashboard/parent/shop"
            className="inline-flex min-h-[46px] items-center rounded-full border-2 border-ink bg-white px-4 text-sm font-extrabold text-ink"
          >
            Shop for her age
          </Link>
        </div>
        <div className="rounded-2xl bg-lav-light px-3.5 py-3 text-sm">
          <strong>Parent community, coming soon.</strong> Swap notes with other parents, moderated by our experts.
        </div>
      </section>
    </div>
  );
}
