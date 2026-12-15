'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useEbookReaderState } from '@/hooks/use-ebooks';
import { BookProfile } from '@/features/awkward-age/components/BookProfile';
import { summarizeBook } from '@/features/awkward-age/summary';

export default function ReadingSpaceProgressPage() {
  const params = useParams<{ bookSlug: string }>();
  const router = useRouter();
  const bookSlug = params?.bookSlug || 'awkward-age';

  const { user, isAuthenticated, activeProfile, learners } = useAuthStore();
  const activeLearner =
    (activeProfile?.type === 'DAUGHTER' ? activeProfile.learner : null) || learners?.[0] || null;

  const { data, isPending, isError, refetch } = useEbookReaderState(bookSlug, Boolean(activeLearner?.id));

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      router.replace('/login');
    } else if (!activeLearner) {
      router.replace('/onboarding');
    }
  }, [activeLearner, bookSlug, isAuthenticated, user?.id, router]);

  if (!isAuthenticated || !user?.id || !activeLearner || isPending) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-[#f3edf8]">
        <div className="flex items-center gap-3 text-[#674b9b]">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="font-semibold">Loading reading journey…</span>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-[#f3edf8] px-4">
        <section role="alert" className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#3D2C4A]">Couldn’t load reading progress</h1>
          <p className="mt-2 text-sm text-[#5F5470]">Check your connection and try again.</p>
          <button type="button" onClick={() => void refetch()} className="mt-5 min-h-[44px] rounded-full bg-[#674b9b] px-5 font-bold text-white">
            Try again
          </button>
        </section>
      </main>
    );
  }

  if (!data?.hasAccess) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-[#f3edf8] px-4">
        <section className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#3D2C4A]">This book isn’t unlocked yet</h1>
          <p className="mt-2 text-sm text-[#5F5470]">Reading progress will appear here once this book is unlocked.</p>
          <Link href="/dashboard/reading-space" className="mt-5 inline-flex min-h-[44px] items-center rounded-full border border-[#d6c4ef] px-5 font-bold text-[#4f3680]">
            Back to Reading Space
          </Link>
        </section>
      </main>
    );
  }

  if (bookSlug === 'my-body-my-bubble') {
    const state = (data.state ?? {}) as { stars?: Record<string, unknown>; stickers?: Record<string, unknown> };
    const storiesRead = Object.values(state.stars ?? {}).filter(Boolean).length;
    const stickersEarned = Object.values(state.stickers ?? {}).filter(Boolean).length;
    return (
      <main className="min-h-[100dvh] bg-[#f3edf8] px-4 pb-12 pt-6">
        <div className="mx-auto max-w-5xl">
          <Link href="/dashboard/reading-space" className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-[#674b9b] shadow-sm">
            <ArrowLeft size={16} /> Back to Reading Space
          </Link>
          <section className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-[#674b9b]">My Body, My Bubble</p>
            <h1 className="mt-1 text-3xl font-bold text-[#3D2C4A]">{activeLearner.name}’s reading journey</h1>
            <p className="mt-2 text-sm text-[#5F5470]">Progress saved from stories and activities in the book.</p>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#f8f3fc] p-4"><dt className="text-sm text-[#5F5470]">Stories read</dt><dd className="text-3xl font-bold text-[#674b9b]">{storiesRead}</dd></div>
              <div className="rounded-2xl bg-[#f8f3fc] p-4"><dt className="text-sm text-[#5F5470]">Stickers earned</dt><dd className="text-3xl font-bold text-[#674b9b]">{stickersEarned}</dd></div>
            </dl>
            <Link href="/dashboard/reading-space/my-body-my-bubble" className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#674b9b] px-5 font-bold text-white">Continue reading</Link>
          </section>
        </div>
      </main>
    );
  }

  const summary = summarizeBook(data?.state ?? {}, activeLearner.name);

  return (
    <main className="min-h-[100dvh] bg-[#f3edf8] pb-12">
      <div className="mx-auto max-w-5xl px-4 pt-6">
        <Link
          href="/dashboard/reading-space"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-[#674b9b] shadow-2xs hover:bg-[#faf7fd]"
        >
          <ArrowLeft size={16} />
          Back to Reading Space
        </Link>
      </div>
      <BookProfile summary={summary} />
    </main>
  );
}
