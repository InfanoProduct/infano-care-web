'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, Loader2, Sparkles, ShoppingBag } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { DaughterShell } from '@/features/daughter/DaughterShell';
import { BookProgressCard } from '@/features/awkward-age/components/BookProgressCard';
import { summarizeBook } from '@/features/awkward-age/summary';

export default function ReadingSpacePage() {
  const router = useRouter();
  const { user, isAuthenticated, activeProfile, learners } = useAuthStore();
  const { data: library, isPending, isError, refetch } = useEbookLibrary();

  const activeLearner =
    (activeProfile?.type === 'DAUGHTER' ? activeProfile.learner : null) || learners?.[0] || library?.learner || null;

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      router.replace('/login');
    }
  }, [isAuthenticated, user?.id, router]);

  const content = (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-[#F1E4E8] bg-gradient-to-br from-[#FDF0F5] via-white to-[#EFE4FB] p-6 shadow-xs">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#674B9B] shadow-2xs">
            <BookOpen size={13} />
            Reading Space
          </span>
          <h1 className="font-['Baloo_2',sans-serif] text-2xl font-bold text-[#3D2C4A] sm:text-3xl">
            {activeLearner ? `${activeLearner.name}’s Bookshelf` : 'Your Reading Space'}
          </h1>
          <p className="text-sm text-[#5F5470]">
            Read along with Gigi, listen to narration, and unlock badges and keepsakes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeProfile?.type === 'PARENT' && (
            <Link
              href="/dashboard/parent"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E5D5E8] bg-white px-4 text-sm font-bold text-[#3D2C4A] transition-colors hover:bg-[#FAF6FB]"
            >
              <ArrowLeft size={16} />
              Parent Space
            </Link>
          )}
          <Link
            href="/dashboard/picker"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E5D5E8] bg-white px-4 text-sm font-bold text-[#674B9B] transition-colors hover:bg-[#FAF6FB]"
          >
            Switch profile
          </Link>
        </div>
      </header>

      {isPending ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-[28px] border border-[#F1E4E8] bg-white p-8">
          <Loader2 className="h-8 w-8 animate-spin text-[#674B9B]" />
          <p className="text-sm font-semibold text-[#5F5470]">Opening your bookshelf…</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-[28px] border border-[#F1E4E8] bg-white p-8 text-center">
          <p className="text-base font-bold text-[#3D2C4A]">We couldn’t load your Reading Space right now.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#674B9B] px-5 text-sm font-bold text-white hover:bg-[#5A4089]"
          >
            Try again
          </button>
        </div>
      ) : !activeLearner && (library?.ebooks?.length ?? 0) > 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-[28px] border border-[#E6D6FA] bg-[#FAF6FE] p-8 text-center">
          <Sparkles className="h-8 w-8 text-[#674B9B]" />
          <div className="space-y-1">
            <h2 className="font-['Baloo_2',sans-serif] text-2xl font-bold text-[#3D2C4A]">
              Create a learner profile to start reading
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#5F5470]">
              Your eBook is unlocked! Set up your daughter’s profile so her reading progress, badges, and keepsakes are saved to her account.
            </p>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex min-h-[48px] items-center rounded-full bg-[#674B9B] px-6 font-bold text-white shadow-sm hover:bg-[#5A4089]"
          >
            Set up learner profile
          </Link>
        </div>
      ) : !library?.ebooks?.length ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-[28px] border border-[#F1E4E8] bg-white p-10 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#FDF0F5] text-[#C2456A]">
            <ShoppingBag size={26} />
          </div>
          <div className="space-y-1">
            <h2 className="font-['Baloo_2',sans-serif] text-2xl font-bold text-[#3D2C4A]">
              Your bookshelf is waiting
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#5F5470]">
              Purchase an interactive Infano eBook to unlock full-screen reading, read-along narration, activities, and badges here.
            </p>
          </div>
          <Link
            href="/all-products"
            className="inline-flex min-h-[48px] items-center rounded-full bg-[#C2456A] px-6 font-bold text-white hover:bg-[#A8365A]"
          >
            Explore eBooks
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {library.ebooks.map((book) => {
            if (book.hasInteractiveReader && book.bookSlug === 'awkward-age') {
              const summary = summarizeBook(book.state, activeLearner?.name);
              return (
                <BookProgressCard
                  key={book.bookSlug}
                  summary={summary}
                  profileHref="/dashboard/badges?tab=ebook"
                />
              );
            }

            return (
              <article
                key={book.bookSlug}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#F1E4E8] bg-white shadow-xs sm:flex-row"
              >
                <div className="relative h-48 w-full shrink-0 bg-[#FDF0F5] sm:h-auto sm:w-44">
                  {book.imageUrl ? (
                    <Image
                      src={book.imageUrl}
                      alt={book.title}
                      fill
                      sizes="(min-width: 640px) 176px, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-[#674B9B]">
                      <BookOpen size={36} />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <span className="inline-block rounded-full bg-[#EFE4FB] px-3 py-1 text-xs font-bold text-[#674B9B]">
                      Unlocked eBook
                    </span>
                    <h2 className="mt-2 text-2xl font-bold text-[#3D2C4A]">{book.title}</h2>
                    {book.subtitle && <p className="mt-1 text-sm text-[#5F5470]">{book.subtitle}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#FAF6FE] px-4 py-2 text-xs font-semibold text-[#674B9B]">
                      Interactive reader coming soon
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  if (activeProfile?.type === 'DAUGHTER') {
    return (
      <DaughterShell gigiTip="Tap any chapter in your Reading Space to listen along and earn badges!">
        {content}
      </DaughterShell>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFAF6] px-4 py-6 text-[#3D2C4A] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">{content}</div>
    </div>
  );
}
