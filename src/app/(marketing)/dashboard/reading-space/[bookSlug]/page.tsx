'use client';

import React, { Suspense, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Lock, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useEbookReaderState } from '@/hooks/use-ebooks';
import { EbooksService } from '@/services/ebooks.service';
import { useFamily } from '@/components/shell/family-context';
import { AwkwardAgeReader } from '@/features/awkward-age/components/AwkwardAgeReader';
import MyBodyMyBubble from '@/features/my-body-my-bubble';
import { sanitizeAt } from '@/features/awkward-age/summary';

function ReaderContent() {
  const params = useParams<{ bookSlug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookSlug = params?.bookSlug || 'awkward-age';
  const at = sanitizeAt(searchParams.get('at') ?? undefined);

  const { user, isAuthenticated, activeProfile, learners } = useAuthStore();
  const activeLearner =
    (activeProfile?.type === 'DAUGHTER' ? activeProfile.learner : null) || learners?.[0] || null;

  const { data, isPending, isError, refetch } = useEbookReaderState(bookSlug, Boolean(activeLearner?.id));
  const { recordEvent } = useFamily();
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingBubbleStateRef = useRef<{ learnerId: string; state: Record<string, unknown> } | null>(null);
  const syncedStoriesRef = useRef<Set<number>>(new Set());
  const syncedActivitiesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (pendingBubbleStateRef.current) {
        const { learnerId, state } = pendingBubbleStateRef.current;
        pendingBubbleStateRef.current = null;
        void EbooksService.saveState('my-body-my-bubble', learnerId, state as any).catch(() => {});
      }
    };
  }, []);

  const handleBubbleStateChange = useCallback(
    (nextState: Record<string, unknown>) => {
      if (!activeLearner?.id) return;
      pendingBubbleStateRef.current = { learnerId: activeLearner.id, state: nextState };
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        pendingBubbleStateRef.current = null;
        void EbooksService.saveState('my-body-my-bubble', activeLearner.id, nextState as any).catch(() => {});
      }, 1000);

      const stars = (nextState.stars as Record<string, unknown> | undefined) ?? {};
      for (const [lvl, earned] of Object.entries(stars)) {
        const storyNum = Number(lvl);
        if (earned && Number.isFinite(storyNum) && !syncedStoriesRef.current.has(storyNum)) {
          syncedStoriesRef.current.add(storyNum);
          void recordEvent('bubble.story_read', { story: storyNum }, `bubble-story-${storyNum}`).catch(() => {});
        }
      }

      const stickers = (nextState.stickers as Record<string, unknown> | undefined) ?? {};
      for (const [id, earned] of Object.entries(stickers)) {
        if (earned && !syncedActivitiesRef.current.has(id)) {
          syncedActivitiesRef.current.add(id);
          void recordEvent('bubble.activity_completed', { activityId: id }, `bubble-act-${id}`).catch(() => {});
        }
      }
    },
    [activeLearner?.id, recordEvent]
  );

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      router.replace('/login');
    }
  }, [isAuthenticated, user?.id, router]);

  useEffect(() => {
    if (isAuthenticated && user?.id && !activeLearner) {
      router.replace('/onboarding');
    }
  }, [isAuthenticated, user?.id, activeLearner, router]);

  if (!isAuthenticated || !user?.id || !activeLearner || isPending) {
    return (
      <div className="fixed inset-0 z-[60] grid place-items-center bg-[#f3edf8]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#674b9b]" />
          <p className="font-semibold text-[#674b9b]">Opening your Reading Space…</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#f3edf8] px-4">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#3D2C4A]">Couldn’t open your book right now</h1>
          <p className="mt-2 text-sm text-[#5F5470]">Please check your connection and try again.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#674b9b] px-5 text-sm font-bold text-white"
            >
              Retry
            </button>
            <Link
              href="/dashboard/reading-space"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#d6c4ef] px-5 text-sm font-bold text-[#4f3680]"
            >
              <ArrowLeft size={16} />
              Reading Space
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!data?.hasAccess) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#f3edf8] px-4">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FDF0F5] text-[#C2456A]">
            <Lock size={22} />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#3D2C4A]">This eBook isn’t unlocked yet</h1>
          <p className="mt-2 text-sm text-[#5F5470]">
            {bookSlug === 'my-body-my-bubble'
              ? 'Purchase My Body, My Bubble eBook to read all 61 interactive pages with voices, games, and stickers.'
              : 'Purchase The Awkward Age eBook to read all 232 pages, listen to narration, and unlock activities.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/all-products"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#C2456A] px-6 text-sm font-bold text-white hover:bg-[#A8365A]"
            >
              Get the eBook
            </Link>
            <Link
              href="/dashboard/reading-space"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#d6c4ef] px-5 text-sm font-bold text-[#4f3680]"
            >
              <ArrowLeft size={16} />
              Back
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (bookSlug === 'my-body-my-bubble') {
    return (
      <MyBodyMyBubble
        assetBase="/my-body-my-bubble/"
        storageKey={`mbmb-${activeLearner.id}`}
        exitHref="/dashboard/reading-space"
        initialState={(data.state as Record<string, unknown>) ?? undefined}
        onStateChange={handleBubbleStateChange}
      />
    );
  }

  return (
    <AwkwardAgeReader
      user={{ id: activeLearner.id, name: activeLearner.name }}
      learnerId={activeLearner.id}
      bookSlug={bookSlug}
      initialState={data.state ?? {}}
      at={at}
      exitHref="/dashboard/reading-space"
      exitLabel="Back to Reading Space"
    />
  );
}

export default function ReadingSpaceBookPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-[60] bg-[#f3edf8]" aria-busy="true" />}>
      <ReaderContent />
    </Suspense>
  );
}
