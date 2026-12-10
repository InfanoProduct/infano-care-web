"use client";

import React, { useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCourseCurriculum } from "@/hooks/use-course";
import { useAuthStore } from "@/store/auth-store";
import { useFamily } from "@/providers/family-context";
import { ModuleHeader, Page } from "@/components/shell/ModuleHeader";
import { GigiFace } from "@/components/ui/primitives";
import { SectionSkeleton } from "@/components/common/SectionSkeleton";
import { Play, Shield } from "lucide-react";

const CHAPTER_PARENT_NOTES: Record<string, { note: string; starter: string }> = {
  ch1: {
    note: "Covers the cycle, puberty changes and what a normal flow looks like. Lovely to watch together before her first period.",
    starter: "Ask: “What surprised you most about the cycle?” If you’re comfortable, share your own first-period story.",
  },
  ch2: {
    note: "Everyday care, choosing products (pads, cups, tampons, cloth pads, period underwear) and handling periods at school.",
    starter: "Pack her school pouch together this weekend, and show her where you keep spare pads at home.",
  },
  ch3: {
    note: "Cramps and comfort, signs that need a doctor (PCOS, endometriosis, very heavy or missing periods) and everyday infection care.",
    starter: "Tell her: “If pain ever stops you from doing things, tell me. We’ll see a doctor together.”",
  },
  ch4: {
    note: "Bullying, safe and unsafe touch, the POCSO Act, friendships and feelings, in calm, age-right language. We suggest you watch this chapter first.",
    starter: "Agree on a family code word she can text or say if she ever feels unsafe and wants you to come and get her.",
  },
};

function ParentPreviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { learners, selectedLearnerId } = useAuthStore();
  const family = useFamily();
  const { data: curriculum, isLoading, isError, refetch } = useCourseCurriculum();

  const chapters = curriculum?.course?.chapters || [];
  const selectedChapterId = searchParams.get("chapter");
  const previewLessonId = curriculum?.course?.chapters.flatMap((chapter) => chapter.lessons)
    .find((lesson) => lesson.freePreview)?.id;

  useEffect(() => {
    if (searchParams.get('view') === 'watch' && previewLessonId) {
      router.replace(`/dashboard/parent/preview/${encodeURIComponent(previewLessonId)}`);
    }
  }, [searchParams, previewLessonId, router]);

  const learnerName =
    (family.kid.name && family.kid.name !== "Learner" ? family.kid.name : null) ||
    learners.find((learner) => learner.id === selectedLearnerId)?.name ||
    "your daughter";
  const totalSeconds = chapters.reduce(
    (sum, ch) => sum + ch.lessons.reduce((ls, l) => ls + (l.video?.duration_seconds ?? 0), 0),
    0
  );
  const totalHours = Math.floor(totalSeconds / 3600);
  const totalRemMins = Math.round((totalSeconds % 3600) / 60);
  const totalTimeLabel = totalSeconds ? `${totalHours}h ${totalRemMins}m` : "Unavailable";

  const activeChapter = chapters.find((c) => c.id === selectedChapterId) || chapters[0];
  const chapterMeta = activeChapter ? CHAPTER_PARENT_NOTES[activeChapter.id] : null;
  const chapterBadge = curriculum?.badges?.find((b) => b.id === activeChapter?.badgeId);
  const chapterMins = activeChapter
    ? Math.round(
        activeChapter.lessons.reduce((s, l) => s + (l.video?.duration_seconds ?? 0), 0) / 60
      )
    : 45;

  const previewHref = previewLessonId
    ? `/dashboard/parent/preview/${encodeURIComponent(previewLessonId)}`
    : "/dashboard/parent/preview";

  const tabs = [
    { href: "/dashboard/parent/preview", label: "PV1 · Course preview", current: true },
    { href: previewHref, label: "PV2 · Lesson preview", current: false },
  ];

  return (
    <>
      <ModuleHeader code="PV1 · PV2" title="Course preview" tabs={tabs} />
      <Page>
        {previewLessonId && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-plum px-5 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <GigiFace size={38} className="border-2" />
              <span className="text-sm font-bold sm:text-base">
                Lesson 1.1 is free to watch. The other 14 unlock with the course.
              </span>
            </div>
            <Link
              href={previewHref}
              className="inline-flex min-h-[42px] items-center rounded-full bg-white px-5 text-sm font-extrabold text-plum transition hover:bg-rose-blush"
            >
              Watch the free preview
            </Link>
          </div>
        )}

        {isError ? (
          <div role="alert" className="card">The course preview could not load. <button type="button" className="btn" onClick={() => void refetch()}>Try again</button></div>
        ) : isLoading ? (
          <SectionSkeleton variant="hero" />
        ) : !activeChapter ? (
          <p className="card">There are no lessons available to preview yet.</p>
        ) : (
          <div className="flex flex-col gap-5 rounded-[28px] border border-line bg-paper p-5 font-noto sm:p-6">
            {/* Intro Hero */}
            <section className="flex flex-wrap items-center gap-5 rounded-[26px] border border-[#F1E4E8] bg-white p-5 sm:p-6">
              <div className="min-w-[260px] flex-1">
                <h2 className="m-0 font-noto text-2xl font-bold leading-tight text-[#3D2C4A] sm:text-[32px]">
                  See everything {learnerName} will see
                </h2>
                <p className="mb-0 mt-2 text-sm text-[#4A3A57] sm:text-base">
                  Watch any video and open any activity, in any order. Nothing you open here changes her progress, petals or badges.
                </p>
              </div>
              <div className="grid w-full shrink-0 grid-cols-3 gap-2 text-center sm:w-[300px]">
                <div className="rounded-[16px] bg-[#FBF8F6] px-2 py-2.5">
                  <div className="text-2xl font-bold text-[#3D2C4A]">
                    {chapters.reduce((count, chapter) => count + chapter.lessons.length, 0)}
                  </div>
                  <div className="text-xs font-semibold text-[#6E5B7A]">lessons</div>
                </div>
                <div className="rounded-[16px] bg-[#FBF8F6] px-2 py-2.5">
                  <div className="text-2xl font-bold text-[#3D2C4A]">{totalTimeLabel}</div>
                  <div className="text-xs font-semibold text-[#6E5B7A]">of video</div>
                </div>
                <div className="rounded-[16px] bg-[#FBF8F6] px-2 py-2.5">
                  <div className="text-2xl font-bold text-[#3D2C4A]">
                    {chapters.filter((chapter) => chapter.badgeId).length}
                  </div>
                  <div className="text-xs font-semibold text-[#6E5B7A]">badges</div>
                </div>
              </div>
            </section>

            {/* Chapter Tabs */}
            <nav aria-label="Chapters" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {chapters.map((ch) => {
                const selected = ch.id === activeChapter.id;
                const chPalettes = [
                  { bg: '#D8ECF8', ink: '#2F6494' },
                  { bg: '#D4EFE4', ink: '#24735A' },
                  { bg: '#FFE3CC', ink: '#9A4A16' },
                  { bg: '#E3DAF5', ink: '#5A4385' },
                ];
                const pal = chPalettes[(ch.number - 1) % chPalettes.length];
                const bg = pal.bg;
                const ink = pal.ink;
                return (
                  <Link
                    key={ch.id}
                    aria-current={selected ? 'page' : undefined}
                    href={'/dashboard/parent/preview?chapter=' + encodeURIComponent(ch.id)}
                    scroll={false}
                    style={
                      selected
                        ? { backgroundColor: bg, borderColor: ink }
                        : { backgroundColor: '#FFFFFF', borderColor: '#F1E4E8' }
                    }
                    className="min-h-[64px] rounded-[20px] border-2 px-4 py-3 text-left font-bold text-[#3D2C4A] transition-all"
                  >
                    <span
                      style={{ color: ink }}
                      className="block text-xs font-extrabold uppercase tracking-wider"
                    >
                      CHAPTER {ch.number}
                    </span>
                    <span className="text-sm sm:text-base">{ch.worldName}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Chapter Details + Lessons */}
            <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
              {/* Left: Chapter Info */}
              <div className="flex flex-col gap-3">
                <div
                  style={{
                    backgroundColor: ['#D8ECF8', '#D4EFE4', '#FFE3CC', '#E3DAF5'][(activeChapter.number - 1) % 4],
                  }}
                  className="rounded-[24px] p-5"
                >
                  <div
                    style={{
                      color: ['#2F6494', '#24735A', '#9A4A16', '#5A4385'][(activeChapter.number - 1) % 4],
                    }}
                    className="text-[13px] font-bold uppercase tracking-[.08em]"
                  >
                    CHAPTER {activeChapter.number} · {activeChapter.lessons.length} LESSONS · ABOUT {chapterMins} MIN
                  </div>
                  <h3 className="mb-1.5 mt-1 font-noto text-[26px] font-bold leading-tight text-[#3D2C4A]">
                    {activeChapter.worldName}: {activeChapter.theme}
                  </h3>
                  <p className="m-0 text-base text-[#3D2C4A]">
                    {chapterMeta?.note}
                  </p>
                  <div className="mt-2.5 text-sm font-semibold text-[#3D2C4A]">
                    Expert: {(activeChapter.expert?.name || '').replace(' [placeholder]', '')} ({activeChapter.expert?.role}) · Badge: {chapterBadge?.name}
                  </div>
                </div>

                {activeChapter.calmMode && (
                  <div className="flex items-start gap-3 rounded-[20px] border-2 border-[#A992D6] bg-white p-4">
                    <Shield size={24} className="mt-0.5 shrink-0 text-[#5A4385]" />
                    <div className="text-[15px] text-[#4A3A57]">
                      <strong className="block text-[#3D2C4A]">
                        Watch this chapter before she reaches it
                      </strong>
                      It&apos;s about {chapterMins} minutes. Knowing what she&apos;s learned makes it easier for her to come to you.
                    </div>
                  </div>
                )}

                {chapterMeta?.starter && (
                  <div className="rounded-[20px] bg-[#FFF4C7] p-4">
                    <strong className="mb-0.5 block text-[13px] font-bold uppercase tracking-[.06em] text-[#7A5A0C]">
                      TALK ABOUT IT
                    </strong>
                    <span className="text-[15px] text-[#3D2C4A]">{chapterMeta.starter}</span>
                  </div>
                )}
              </div>

              {/* Right: Lessons List */}
              <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
                {activeChapter.lessons.map((l) => {
                  const badgeBg = ['#D8ECF8', '#D4EFE4', '#FFE3CC', '#E3DAF5'][(activeChapter.number - 1) % 4];
                  const badgeInk = ['#2F6494', '#24735A', '#9A4A16', '#5A4385'][(activeChapter.number - 1) % 4];
                  return (
                    <li
                      key={l.id}
                      className="flex flex-col gap-2 rounded-[22px] border border-[#F1E4E8] bg-white p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          style={{ backgroundColor: badgeBg, color: badgeInk }}
                          className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[14px] text-sm font-bold"
                        >
                          {l.code}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4 className="m-0 font-noto text-[17px] font-bold text-[#3D2C4A]">
                            {l.title}
                          </h4>
                          <div className="text-sm text-[#5E4B6B]">
                            {[l.video?.duration_label, l.activity?.name ? `Play: ${l.activity.name}` : null].filter(Boolean).join(' · ')}
                          </div>
                        </div>
                      </div>

                      <p className="m-0 text-sm text-[#4A3A57]">
                        {(l.topics || []).map((tp) => tp.title).join(' · ')}
                      </p>

                      {(l.freePreview || family.has('course')) && (
                        <Link
                          href={`/dashboard/parent/preview/${encodeURIComponent(l.id)}`}
                          className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border-2 border-[#3D2C4A] px-4 text-sm font-bold text-[#3D2C4A] transition-colors hover:bg-[#3D2C4A] hover:text-white"
                        >
                          <Play size={14} fill="currentColor" />
                          <span>{l.freePreview ? 'Watch free preview' : 'Preview lesson'}</span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>

            <p className="m-0 text-center text-sm text-[#6E5B7A]">
              Her journal, diary and Worry Jar are never part of the preview. Those stay private to her.
            </p>
          </div>
        )}
      </Page>
    </>
  );
}

export default function ParentPreviewPage() {
  return (
    <Suspense
      fallback={
        <Page>
          <SectionSkeleton variant="hero" />
        </Page>
      }
    >
      <ParentPreviewContent />
    </Suspense>
  );
}

