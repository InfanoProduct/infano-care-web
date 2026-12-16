'use client';

import Link from 'next/link';
import { useFamily } from '@/components/shell/family-context';
import { Icon, ICONS } from '@/components/ui/primitives';
import { useAuthStore } from '@/store/auth-store';

export function PriorityProfileSetupCard() {
  const f = useFamily();
  const { isAuthenticated, user, learners } = useAuthStore();
  const hasLearnerProfile = learners.length > 0 || f.learners.length > 0;
  const hasOwnedProducts = Object.keys(f.owned).length > 0;

  if (!isAuthenticated || !user || hasLearnerProfile) {
    return null;
  }

  return (
    <section
      aria-label="Set up daughter profile"
      className="flex flex-col justify-between gap-4 rounded-[28px] border-2 border-rose/25 bg-gradient-to-br from-rose-pink/70 via-white to-lav-light/60 p-5 shadow-soft sm:flex-row sm:items-center lg:p-6"
    >
      <div className="flex flex-col gap-1.5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-rose px-3 py-1 text-[11px] font-extrabold uppercase tracking-[.08em] text-white">
          {hasOwnedProducts ? 'Purchase ready · 2 min setup' : 'Priority · 2 min setup'}
        </span>
        <h2 className="text-xl font-extrabold text-ink lg:text-[22px]">
          {hasOwnedProducts ? 'Set up your daughter’s profile to unlock her access' : 'Set up your daughter’s profile'}
        </h2>
        <p className="max-w-xl text-sm text-muted-plum">
          {hasOwnedProducts
            ? 'Your purchase is confirmed. Add her name, age stage, and your Parent PIN to open her learning space.'
            : 'Add her name, age stage, and your Parent PIN so her garden, free Lesson 1.1 preview, and progress tracking are personalized for her.'}
        </p>
      </div>
      <div className="flex flex-none flex-wrap items-center gap-2.5">
        <Link
          href="/onboarding"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-br from-rose to-rose-coral px-5 text-sm font-extrabold text-white shadow-rose transition-transform hover:-translate-y-0.5"
        >
          Start setup
          <Icon d={ICONS.chevR} size={15} width={2.6} />
        </Link>
      </div>
    </section>
  );
}

export function ParentSetupAndFree() {
  const f = useFamily();
  const user = useAuthStore((s) => s.user);
  if (Object.keys(f.owned).length > 0) return null;

  const hasProfile = Boolean(f.kid.id && f.kid.name !== 'Learner');
  const isOnboarded = hasProfile && Boolean(user?.isOnboardingCompleted || user?.onboardingCompletedAt);
  const hasSeedOrActivity = f.state.activeDates.length > 0 || f.badges.some((b) => b.earned);
  const hasMoodCheckin = (f.rewards.metrics['diary.checkins'] || 0) > 0;

  const steps = [
    {
      label: hasProfile ? `Add ${f.kid.name}’s name & age` : 'Set up her name, age & Parent PIN',
      done: hasProfile,
      href: !isOnboarded ? '/onboarding' : '/dashboard/parent/settings',
      cta: !isOnboarded ? 'Set up' : 'Edit',
      requiresProfile: false,
    },
    {
      label: 'Plant her first seed with Gigi',
      done: hasSeedOrActivity,
      href: '/dashboard/meet-gigi',
      cta: 'Open',
      requiresProfile: true,
    },
    {
      label: 'Try a free mood check-in',
      done: hasMoodCheckin,
      href: '/dashboard?space=her',
      cta: 'Open garden',
      requiresProfile: true,
    },
    {
      label: 'Pick her first book or course',
      done: false,
      href: '/dashboard/parent/shop',
      cta: 'Browse shop',
      requiresProfile: false,
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const pct = Math.round((doneCount / steps.length) * 100);

  const freebies = [
    { t: 'Mood check-in', d: 'Daily feelings & energy' },
    { t: 'Private diary', d: 'Just for her, always' },
    { t: 'Lesson 1.1 preview', d: 'Watch together free' },
    { t: 'Bloom Garden', d: 'Grows with every step' },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="card flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[17px] font-bold">Let’s get you started</h2>
          <span className="text-[13px] font-extrabold text-mint-ink">{doneCount}/4 done</span>
        </div>
        <div className="h-2 rounded-full bg-mist">
          <div className="h-full rounded-full bg-mint-deep transition-all" style={{ width: `${pct}%` }} />
        </div>
        <ol className="flex flex-col gap-2">
          {steps.map((s, idx) => (
            <li key={s.label} className="flex items-center gap-2.5 text-sm font-bold">
              <span
                className={`grid h-7 w-7 flex-none place-items-center rounded-full text-xs font-black ${
                  s.done ? 'bg-mint-deep text-white' : 'bg-mist text-muted2'
                }`}
              >
                {s.done ? '✓' : idx + 1}
              </span>
              <span className="flex-1">{s.label}</span>
              {!s.done && (!s.requiresProfile || f.learners.length > 0) && (
                <Link
                  href={s.href}
                  className="inline-flex min-h-[38px] items-center rounded-full bg-rose px-3.5 text-xs font-bold text-white"
                >
                  {s.cta}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2.5 rounded-[26px] bg-mint-light p-5">
        <div className="text-xs font-bold uppercase tracking-[.1em] text-[#24735A]">
          FREE FOR {f.kid.name.toUpperCase()} TODAY
        </div>
        <div className="grid grid-cols-2 gap-2">
          {freebies.map((item) => (
            <div key={item.t} className="flex flex-col gap-0.5 rounded-[18px] bg-white p-3">
              <strong className="text-sm leading-snug">{item.t}</strong>
              <span className="text-xs text-muted-plum">{item.d}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-start gap-2 text-[13px] text-[#1F4A38]">
          <Icon d={ICONS.lock} size={16} className="mt-0.5 flex-none" />
          <span>Her diary, journal and mood check-ins work without buying anything, and stay private.</span>
        </div>
      </section>
    </div>
  );
}
