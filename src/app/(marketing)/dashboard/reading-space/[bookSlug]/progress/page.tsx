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

  const { data, isPending } = useEbookReaderState(bookSlug, Boolean(activeLearner?.id));

  useEffect(() => {
    if (bookSlug === 'my-body-my-bubble') {
      router.replace('/dashboard/reading-space/my-body-my-bubble');
      return;
    }
    if (!isAuthenticated || !user?.id) {
      router.replace('/login');
    }
  }, [bookSlug, isAuthenticated, user?.id, router]);

  if (bookSlug === 'my-body-my-bubble') return null;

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
