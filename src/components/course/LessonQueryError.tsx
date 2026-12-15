"use client";

import Link from "next/link";
import { LessonLockedCard } from "@/components/course/LessonLockedCard";
import { getApiErrorStatus } from "@/lib/api-client";

interface LessonQueryErrorProps {
  error: unknown;
  onRetry: () => void;
}

export function LessonQueryError({ error, onRetry }: LessonQueryErrorProps) {
  const status = getApiErrorStatus(error);
  if (status === 403) return <LessonLockedCard />;

  const notFound = status === 404;
  return (
    <div
      role="alert"
      className="max-w-xl mx-auto my-8 bg-white border border-[#E9DDE6] rounded-[28px] p-7 sm:p-9 text-center shadow-sm flex flex-col items-center gap-4"
    >
      <h2 className="m-0 font-['Baloo_2',sans-serif] text-2xl sm:text-3xl font-bold text-[#3D2C4A] leading-tight">
        {notFound ? "Lesson not found" : "Unable to load this lesson"}
      </h2>
      <p className="m-0 text-sm sm:text-base text-[#5E4B6B] leading-relaxed">
        {notFound
          ? "This lesson link is no longer available. Return to your journey and choose a lesson."
          : "Something went wrong while loading this lesson. Please try again."}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm shadow-sm transition-colors"
        >
          Try again
        </button>
        <Link
          href="/dashboard/journey"
          className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-full bg-[#EAF4FB] hover:bg-[#D8ECF8] text-[#2F6494] font-bold text-sm transition-colors"
        >
          Back to Journey
        </Link>
      </div>
    </div>
  );
}
