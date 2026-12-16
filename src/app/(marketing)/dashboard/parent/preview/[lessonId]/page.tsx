"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useParentLessonPreview } from "@/hooks/use-course";
import { getApiErrorStatus } from "@/lib/api-client";
import { HlsCourseVideoPlayer } from "@/components/course/HlsCourseVideoPlayer";
import { getImageUrl } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useFamily } from "@/components/shell/family-context";
import { useShopProducts, formatInrLive } from "@/hooks/use-shop-products";
import { Flower } from "@/components/ui/primitives";
import { ArrowLeft, Eye, Lock, Loader2, RotateCcw } from "lucide-react";

const FREE_PREVIEW_LIMIT_SEC = 240; // 4 minutes

const CHAPTER_STARTERS: Record<string, string> = {
  ch1: "Ask: “What surprised you most about the cycle?” If you’re comfortable, share your own first-period story.",
  ch2: "Pack her school pouch together this weekend, and show her where you keep spare pads at home.",
  ch3: "Tell her: “If pain ever stops you from doing things, tell me. We’ll see a doctor together.”",
  ch4: "Agree on a family code word she can text or say if she ever feels unsafe and wants you to come and get her.",
};

function ParentPreviewVideo({
  src,
  poster,
  duration,
  hasCourse,
  learnerName,
  coursePriceLabel,
  onUnlockCourse,
}: {
  src: string;
  poster?: string;
  duration: number;
  hasCourse: boolean;
  learnerName: string;
  coursePriceLabel: string;
  onUnlockCourse: () => void;
}) {
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [previewEnded, setPreviewEnded] = useState(false);

  const handleTimeUpdate = (nextTime: number) => {
    if (!hasCourse && nextTime >= FREE_PREVIEW_LIMIT_SEC) {
      setTime(FREE_PREVIEW_LIMIT_SEC);
      setPlaying(false);
      setPreviewEnded(true);
      return;
    }
    setTime(nextTime);
  };

  const handleSeek = (nextTime: number) => {
    if (!hasCourse && nextTime >= FREE_PREVIEW_LIMIT_SEC) {
      setTime(FREE_PREVIEW_LIMIT_SEC);
      setPlaying(false);
      setPreviewEnded(true);
      return;
    }
    setPreviewEnded(false);
    setTime(nextTime);
  };

  const handleReplay = () => {
    setPreviewEnded(false);
    setTime(0);
    setPlaying(true);
  };

  return (
    <div className="relative w-full">
      <HlsCourseVideoPlayer
        src={getImageUrl(src)}
        poster={poster ? getImageUrl(poster) : undefined}
        totalDurationSec={duration}
        borderless
        speed={speed}
        onSpeedChange={setSpeed}
        isPlaying={playing && !previewEnded}
        onPlayingChange={(next) => {
          if (previewEnded && next) return;
          setPlaying(next);
        }}
        currentTime={time}
        onTimeUpdate={handleTimeUpdate}
        onUserSeek={handleSeek}
      />

      {!hasCourse && !previewEnded && (
        <span className="pointer-events-none absolute right-2.5 top-2.5 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-[#FFE08A] backdrop-blur-xs">
          4:00 free preview
        </span>
      )}

      {!hasCourse && previewEnded && (
        <div
          role="dialog"
          aria-label="Unlock course to continue watching"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#23182D]/95 p-5 text-center text-white backdrop-blur-xs"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFE08A]">
            <Lock size={12} />
            4-minute free preview ended
          </span>
          <h3 className="m-0 text-lg sm:text-xl font-bold leading-snug">
            Unlock GirlHood: HerNext to keep watching
          </h3>
          <p className="m-0 max-w-sm text-xs sm:text-sm text-white/80">
            Get all 15 expert-led lessons, interactive activities, and parent guides for {learnerName}.
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onUnlockCourse}
              className="inline-flex min-h-[42px] items-center rounded-full bg-[#C2456A] hover:bg-[#A8365A] px-5 text-xs sm:text-sm font-extrabold text-white shadow-md transition"
            >
              {coursePriceLabel ? `Unlock the course · ${coursePriceLabel}` : "Unlock the course"}
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 px-4 text-xs font-bold text-white transition"
            >
              <RotateCcw size={13} />
              Replay preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ParentLessonPreviewPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { learners, selectedLearnerId } = useAuthStore();
  const family = useFamily();
  const { getPrice } = useShopProducts();
  const coursePriceLabel = formatInrLive(getPrice("girlhood-hernext-foundation"));
  const preview = useParentLessonPreview(lessonId);
  const { data } = preview;

  const learnerName = learners.find((learner) => learner.id === selectedLearnerId)?.name || "your daughter";
  const hasCourse = family.has("course");

  if (preview.isPending) {
    return (
      <div className="min-h-screen bg-[#FBF8F6] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#C2456A]" />
      </div>
    );
  }

  if (!data) {
    const status = getApiErrorStatus(preview.error);
    return (
      <section className="card m-5" role="alert">
        <h1 className="h-display text-2xl">Lesson preview</h1>
        <p>{status === 403 ? "This lesson opens with HerNext course access." : status === 404 ? "This lesson could not be found." : "The preview could not load."}</p>
        <div className="mt-4 flex gap-2">
          <Link className="btn-ghost" href="/dashboard/parent/preview">Back to course</Link>
          {status !== 403 && status !== 404 && <button className="btn" type="button" onClick={() => void preview.refetch()}>Try again</button>}
        </div>
      </section>
    );
  }

  const { lesson, prevLesson, nextLesson } = data;
  const chapter = lesson.chapter;
  const bg = chapter?.colors?.background || "#D8ECF8";
  const ink = chapter?.colors?.ink || "#2F6494";
  const totalSec = lesson.video?.duration_seconds ?? 0;
  const expert = lesson.video?.expert ?? chapter?.expert;
  const verifiedExpert = expert && !/\[placeholder\]|\[sample\]/i.test(expert.name) ? expert : null;

  return (
    <div className="min-h-screen bg-[#FBF8F6] text-[#3D2C4A] font-['Noto_Sans',sans-serif] text-[16px] leading-[1.5]">
      <header className="bg-white border-b border-[#F1E4E8]">
        <div className="max-w-[1180px] mx-auto px-5 py-3 flex items-center gap-3">
          <Link
            href={chapter ? "/dashboard/parent/preview?chapter=" + encodeURIComponent(chapter.id) : "/dashboard/parent/preview"}
            aria-label="Back to course preview"
            className="w-11 h-11 rounded-full border border-[#F1E4E8] hover:border-[#3D2C4A] grid place-items-center text-[#3D2C4A] shrink-0"
          >
            <ArrowLeft size={20} />
          </Link>
          <Flower size={28} />
          <span className="font-bold text-[19px] text-[#3D2C4A]">Lesson preview</span>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-5 pt-4 pb-8 flex flex-col gap-3">
        {/* Preview Status Banner */}
        <div role="status" className="bg-[#F1ECFA] rounded-[14px] px-3.5 py-2 text-[13px] font-semibold text-[#3D2C4A] flex items-center gap-2">
          <Eye size={16} className="text-[#5A4385] shrink-0" />
          <span>Preview mode: nothing here changes {learnerName}&apos;s progress, petals or badges.</span>
        </div>

        {/* Title */}
        <div>
          <div style={{ color: ink, fontWeight: 800 }} className="text-[12px] tracking-[.08em] uppercase">
            CHAPTER {chapter?.number} · {chapter?.worldName} · LESSON {lesson.code}
          </div>
          <h1
            style={{ fontWeight: 800 }}
            className="m-0 mt-0.5 font-['Noto_Sans',sans-serif] text-[clamp(24px,3.2vw,30px)] leading-[1.15] text-[#3D2C4A]"
          >
            {lesson.title}
          </h1>
          <div style={{ fontWeight: 600 }} className="text-[14px] text-[#5E4B6B]">{lesson.tagline}</div>
        </div>

        {/* Single-Viewport Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Video Player + Talk Starter */}
          <section className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative w-full overflow-hidden rounded-[20px] bg-[#23182D]">
              {lesson.video?.url ? (
                <ParentPreviewVideo
                  key={lesson.id}
                  src={lesson.video.url}
                  poster={lesson.video.poster_image || "/img/lesson-1-1.webp"}
                  duration={totalSec}
                  hasCourse={hasCourse}
                  learnerName={learnerName}
                  coursePriceLabel={coursePriceLabel}
                  onUnlockCourse={() => family.openPurchase("course")}
                />
              ) : (
                <div className="grid aspect-video w-full place-items-center">
                  <p className="p-4 text-center text-white">Video preview is unavailable for this lesson.</p>
                </div>
              )}
            </div>

            {verifiedExpert && (
              <p style={{ fontWeight: 600 }} className="m-0 text-xs text-[#5E4B6B]">
                {verifiedExpert.name} · {verifiedExpert.role} · Hinglish with English captions
              </p>
            )}

            {chapter?.id && CHAPTER_STARTERS[chapter.id] && (
              <div className="bg-[#FFF4C7] rounded-[16px] px-4 py-3">
                <strong style={{ fontWeight: 800 }} className="block text-[11px] tracking-wider text-[#7A5A0C] uppercase mb-0.5">
                  TALK ABOUT IT
                </strong>
                <span style={{ fontWeight: 600 }} className="text-xs sm:text-sm text-[#3D2C4A]">{CHAPTER_STARTERS[chapter.id]}</span>
              </div>
            )}
          </section>

          {/* Right: Compact Her 4 Steps + CTA */}
          <section className="lg:col-span-5 flex flex-col gap-2.5">
            <h2 style={{ fontWeight: 800 }} className="m-0 text-lg text-[#3D2C4A]">What she&apos;ll do in this lesson</h2>

            <div className="bg-white border border-[#F1E4E8] rounded-[16px] px-4 py-3">
              <div style={{ fontWeight: 700 }} className="text-sm text-[#3D2C4A]">
                <span className="text-[#2F6494]">1 · Watch</span> — {lesson.pauseAndThink?.length ?? 0} Pause &amp; think moments
              </div>
              <p className="mt-0.5 mb-0 text-xs text-[#5E4B6B]">
                {(lesson.topics || []).slice(0, 3).map((tp) => tp.title).join(" · ")}
              </p>
            </div>

            <div className="bg-white border border-[#F1E4E8] rounded-[16px] px-4 py-3">
              <div style={{ fontWeight: 700 }} className="text-sm text-[#3D2C4A]">
                <span className="text-[#24735A]">2 · Play</span> — {lesson.activity?.name}{lesson.activity?.estMinutes ? ` (${lesson.activity.estMinutes} min)` : ""}
              </div>
              <p className="mt-0.5 mb-0 text-xs text-[#5E4B6B] line-clamp-2">{lesson.activity?.instructions}</p>
            </div>

            <div className="bg-white border border-[#F1E4E8] rounded-[16px] px-4 py-3">
              <div style={{ fontWeight: 700 }} className="text-sm text-[#3D2C4A]">
                <span className="text-[#8A6410]">3 · Discover</span> — {lesson.discoverCards?.length || 3} quick science &amp; myth cards
              </div>
            </div>

            <div className="bg-white border border-[#F1E4E8] rounded-[16px] px-4 py-3">
              <div style={{ fontWeight: 700 }} className="text-sm text-[#3D2C4A]">
                <span className="text-[#5A4385]">4 · Reflect</span> — Private journal + {lesson.reflect?.quick_check?.length || 3} quick questions
              </div>
              <p className="mt-1 mb-0 text-xs text-[#6E5B7A] flex items-center gap-1.5">
                <Lock size={12} />
                Her answers stay private. You won&apos;t see what she writes.
              </p>
            </div>

            {lesson.calmMode && (
              <div style={{ fontWeight: 600 }} className="bg-white border-2 border-[#A992D6] rounded-[16px] px-3.5 py-2.5 text-xs text-[#3D2C4A]">
                Child Helpline 1098 &amp; 112 support included.
              </div>
            )}

            <nav aria-label="Lessons" className="flex flex-wrap gap-2.5 justify-between items-center pt-1">
              {hasCourse && prevLesson ? (
                <Link
                  href={`/dashboard/parent/preview/${prevLesson.id}`}
                  style={{ fontWeight: 700 }}
                  className="min-h-[44px] px-4 rounded-full border-2 border-[#3D2C4A] bg-white text-[#3D2C4A] text-xs inline-flex items-center"
                >
                  ← {prevLesson.code}
                </Link>
              ) : (
                <Link
                  href="/dashboard/parent/preview"
                  style={{ fontWeight: 700 }}
                  className="min-h-[44px] px-4 rounded-full border-2 border-[#3D2C4A] bg-white text-[#3D2C4A] text-xs inline-flex items-center"
                >
                  ← Course preview
                </Link>
              )}

              {!hasCourse ? (
                <button
                  type="button"
                  onClick={() => family.openPurchase("course")}
                  style={{ fontWeight: 800 }}
                  className="min-h-[44px] px-5 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white text-sm inline-flex items-center shadow-rose transition"
                >
                  {coursePriceLabel ? `Unlock full course · ${coursePriceLabel}` : "Unlock full course"}
                </button>
              ) : nextLesson ? (
                <Link
                  href={`/dashboard/parent/preview/${nextLesson.id}`}
                  style={{ fontWeight: 700 }}
                  className="min-h-[44px] px-4 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white text-xs inline-flex items-center"
                >
                  {nextLesson.code} {nextLesson.title} →
                </Link>
              ) : (
                <Link
                  href="/dashboard/parent/preview"
                  style={{ fontWeight: 700 }}
                  className="min-h-[44px] px-4 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white text-xs inline-flex items-center"
                >
                  Back to course
                </Link>
              )}
            </nav>
          </section>
        </div>
      </main>
    </div>
  );
}

