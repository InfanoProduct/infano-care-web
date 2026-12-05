'use client';

import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { DaughterShell } from '../DaughterShell';
import { useDaughterState } from '../daughter-state';
import {
  resolveResumeStepPath,
  useCourseCurriculum,
  useInvalidateCourse,
  useLearnerCourseState,
} from '@/hooks/use-course';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { hasCourseAccess, hasEbookAccess } from '@/services/parent-space.service';
import { CourseService } from '@/services/course.service';
import { useAuthStore } from '@/store/auth-store';
import { summarizeBook } from '@/features/awkward-age/summary';

import { HomeGreetingHeader } from './HomeGreetingHeader';
import { CourseContinueHero } from './CourseContinueHero';
import { EbookProgressModule } from './EbookProgressModule';
import { BloomGardenModule } from './BloomGardenModule';
import { DailySparksModule } from './DailySparksModule';
import { BadgesSummaryModule, type SummaryBadgeItem } from './BadgesSummaryModule';
import { BonusPreviewBanner } from './BonusPreviewBanner';

export function DaughterHome() {
  const { user } = useAuthStore();
  const { currentLearner, doneCount: localDoneCount } = useDaughterState();
  const { data: curriculum } = useCourseCurriculum();
  const { data: learnerState } = useLearnerCourseState();
  const { data: ebookLibrary } = useEbookLibrary();
  const { data: ordersSummary } = useParentOrdersSummary(user?.id);
  const invalidateCourse = useInvalidateCourse();

  const [mythOpen, setMythOpen] = useState(false);

  const hasCourse = hasCourseAccess(ordersSummary) || learnerState?.isEnrolled === true;
  const hasEbook = hasEbookAccess(ordersSummary);
  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook
    ? summarizeBook(awkwardAgeBook.state, currentLearner?.name)
    : null;

  const completedLessons = learnerState?.completedLessons || [];
  const doneCount = learnerState ? completedLessons.length : localDoneCount;

  const backendChapters = curriculum?.course?.chapters || [];
  const unlockedChapters = new Set(learnerState?.unlockedChapters || ['ch1']);
  const passedCheckins = new Set(learnerState?.passedCheckins || []);
  const pendingCheckinId = learnerState?.pendingCheckinId || null;
  const nextLessonId = learnerState?.nextLessonId || 'l1-1';
  const nextLessonProgress = learnerState?.lessonProgress?.[nextLessonId];
  const nextResume = resolveResumeStepPath(nextLessonId, nextLessonProgress);
  const pendingChapter = pendingCheckinId
    ? backendChapters.find((ch) => ch.checkinId === pendingCheckinId) || null
    : null;

  let nextLesson = {
    id: nextLessonId,
    code: '1.1',
    title: 'The Menstrual Cycle',
    chapterNumber: 1,
    chapterColor: '#D8ECF8',
    chapterInk: '#2F6494',
    durationMins: 15,
  };
  for (const ch of backendChapters) {
    const found = ch.lessons?.find((l) => l.id === nextLessonId);
    if (found) {
      nextLesson = {
        id: found.id,
        code: found.code,
        title: found.title,
        chapterNumber: ch.number,
        chapterColor: ch.colors?.background || '#FFE3CC',
        chapterInk: ch.colors?.ink || '#9A4A16',
        durationMins: Math.round((found.video?.duration_seconds || 900) / 60),
      };
      break;
    }
  }

  const chapterColors = ['#8EBFE0', '#7FC3A3', '#F0AF7E', '#A992D6'];
  const getChapterIndex = (k: number) => (k < 3 ? 0 : k < 7 ? 1 : k < 10 ? 2 : 3);
  const flatLessons = backendChapters.flatMap((ch) => ch.lessons || []);

  const plots = Array.from({ length: 15 }, (_, k) => {
    const lessonTitle = flatLessons[k]?.title ? ` · ${flatLessons[k].title}` : '';
    return {
      flower: k < doneCount,
      sprout: k === doneCount,
      empty: k > doneCount,
      color: chapterColors[getChapterIndex(k)],
      title:
        k < doneCount
          ? `Lesson ${k + 1} done${lessonTitle}`
          : k === doneCount
          ? `Lesson ${k + 1} up next${lessonTitle}`
          : `Lesson ${k + 1}${lessonTitle}`,
    };
  });

  const chapters =
    backendChapters.length > 0
      ? backendChapters.map((ch) => {
          const chDone = ch.lessons.filter((l) => completedLessons.includes(l.id)).length;
          const chTotal = ch.lessons.length;
          const isDone = ch.checkinId ? passedCheckins.has(ch.checkinId) : chDone === chTotal;
          const isOpen = unlockedChapters.has(ch.id);
          const isCurrent = isOpen && !isDone;
          return {
            id: ch.id,
            n: ch.number,
            title: ch.worldName,
            bg: isOpen ? ch.colors.background : '#F6F1F4',
            ink: isOpen ? ch.colors.ink : '#8A7896',
            status: isDone ? 'DONE ✓' : isCurrent ? 'NOW' : 'LOCKED',
            meta: isDone
              ? `${chDone} of ${chTotal} lessons · badge earned`
              : isCurrent
              ? `${chDone} of ${chTotal} lessons`
              : `Opens after Chapter ${ch.number - 1}`,
            isDone,
            isCurrent,
            isOpen,
          };
        })
      : [
          { id: 'ch1', n: 1, title: 'Moon Meadow', bg: '#D8ECF8', ink: '#2F6494', status: 'NOW', meta: '0 of 3 lessons', isDone: false, isCurrent: true, isOpen: true },
          { id: 'ch2', n: 2, title: 'Care Cove', bg: '#F6F1F4', ink: '#8A7896', status: 'LOCKED', meta: 'Opens after Chapter 1', isDone: false, isCurrent: false, isOpen: false },
          { id: 'ch3', n: 3, title: 'Comfort Hills', bg: '#F6F1F4', ink: '#8A7896', status: 'LOCKED', meta: 'Opens after Chapter 2', isDone: false, isCurrent: false, isOpen: false },
          { id: 'ch4', n: 4, title: 'Brave Heart Valley', bg: '#F6F1F4', ink: '#8A7896', status: 'LOCKED', meta: 'Opens after Chapter 3', isDone: false, isCurrent: false, isOpen: false },
        ];

  const mythPool = curriculum?.pools?.app_copy?.myth_of_the_day || [];
  const rawMyth =
    mythPool.length > 0 ? mythPool[new Date().getDate() % mythPool.length] : null;
  const todayMyth = rawMyth
    ? {
        statement: rawMyth.statement,
        truth: rawMyth.explanation || rawMyth.verdict,
      }
    : {
        statement: "You can't wash your hair during your period.",
        truth: 'You totally can! A warm bath or shower actually relaxes cramps and keeps you fresh.',
      };

  const handleFlipMyth = async () => {
    const nextOpen = !mythOpen;
    setMythOpen(nextOpen);
    if (nextOpen && currentLearner.id && currentLearner.id !== 'default') {
      try {
        const res = await CourseService.recordMythAnswered(currentLearner.id);
        if (res.petalsAwarded > 0) {
          invalidateCourse();
          toast.success(`+${res.petalsAwarded} petals for myth busting! 🌸`);
        }
      } catch {
        // non-blocking
      }
    }
  };

  // Build unified badges summary based on ownership
  const earnedCourseBadgeIds = new Set((learnerState?.earnedBadges || []).map((b) => b.badgeId));
  const courseBadges: SummaryBadgeItem[] = (curriculum?.badges || []).slice(0, 8).map((b) => ({
    label: b.name,
    earned: earnedCourseBadgeIds.has(b.id),
    bg: earnedCourseBadgeIds.has(b.id) ? '#D4EFE4' : '#F6F1F4',
    ink: earnedCourseBadgeIds.has(b.id) ? '#24735A' : '#8A7896',
  }));

  const bookBadges: SummaryBadgeItem[] = (bookSummary?.badges || []).slice(0, 8).map((b) => ({
    label: b.title,
    earned: Boolean(b.earnedAt),
    bg: b.earnedAt ? '#F6F0FC' : '#F6F1F4',
    ink: b.earnedAt ? '#674B9B' : '#8A7896',
  }));

  const displayBadges = hasCourse ? courseBadges : bookBadges.length > 0 ? bookBadges : courseBadges;
  const badgesHref = !hasCourse && hasEbook ? '/dashboard/badges?tab=ebook' : '/dashboard/badges';

  const subtitle = hasCourse
    ? `Chapter ${nextLesson.chapterNumber} of 4 · ${doneCount} of 15 lessons completed`
    : bookSummary
    ? `The Awkward Age · ${bookSummary.percent}% read (${bookSummary.pagesRead} of ${bookSummary.totalPages} pages)`
    : undefined;

  return (
    <DaughterShell
      gigiTip={
        !hasCourse && hasEbook
          ? 'Tap Continue reading to jump right back into your story and activities!'
          : undefined
      }
    >
      <style jsx global>{`
        @keyframes hgsway {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        .sway-flower {
          transform-box: fill-box;
          transform-origin: 50% 100%;
          animation: hgsway 4s ease-in-out infinite;
        }
      `}</style>

      <HomeGreetingHeader name={currentLearner.name} subtitle={subtitle} />

      {/* Primary Hero: Course Continue Hero (when enrolled) OR eBook Summary Hero (when eBook-only) */}
      {hasCourse ? (
        <CourseContinueHero
          nextLesson={nextLesson}
          nextResume={nextResume}
          pendingCheckin={
            pendingCheckinId && pendingChapter
              ? {
                  id: pendingCheckinId,
                  chapterNumber: pendingChapter.number,
                  worldName: pendingChapter.worldName,
                }
              : null
          }
        />
      ) : (
        bookSummary && <EbookProgressModule summary={bookSummary} isPrimaryHero />
      )}

      {/* Course Garden + Journey Summary (Course learners only) */}
      {hasCourse && (
        <BloomGardenModule
          doneCount={doneCount}
          currentChapterNumber={nextLesson.chapterNumber}
          plots={plots}
          passedCount={passedCheckins.size}
          chapters={chapters}
        />
      )}

      {/* Secondary eBook Summary (when learner owns BOTH Course and eBook) */}
      {hasCourse && hasEbook && bookSummary && (
        <EbookProgressModule summary={bookSummary} />
      )}

      {/* Bonus Free Preview (for eBook-only learners) */}
      {!hasCourse && hasEbook && <BonusPreviewBanner />}

      {/* Interactive Daily Sparks (Myth Flip, Persistent Mood, Gigi + Journal) */}
      <DailySparksModule
        learnerId={currentLearner.id}
        todayMyth={todayMyth}
        mythOpen={mythOpen}
        onFlipMyth={handleFlipMyth}
      />

      {/* Unified Badges Summary */}
      <BadgesSummaryModule badges={displayBadges} href={badgesHref} />
    </DaughterShell>
  );
}
