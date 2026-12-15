"use client";

import React from "react";

export function LessonStepSkeleton({ variant = "card" }: { variant?: "hub" | "card" }) {
  if (variant === "hub") {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-6 animate-pulse" aria-hidden="true">
        {/* Hero Card Skeleton */}
        <div className="rounded-[28px] bg-white border border-[#F1E4E8] p-6 sm:p-8 space-y-4">
          <div className="h-4 w-36 rounded-full bg-[#EADFE6]" />
          <div className="h-9 w-64 sm:w-80 rounded-xl bg-[#EADFE6]" />
          <div className="h-4 w-full max-w-md rounded-md bg-[#F1E4E8]" />
          <div className="flex items-center gap-3 pt-2">
            <div className="h-11 w-40 rounded-full bg-[#FDEFF0]" />
            <div className="h-8 w-24 rounded-full bg-[#F1E4E8]" />
          </div>
        </div>

        {/* 4 Step Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-[24px] bg-white border border-[#F1E4E8] p-5 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#FDEFF0] shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 rounded bg-[#EADFE6]" />
                <div className="h-3 w-44 rounded bg-[#F1E4E8]" />
              </div>
              <div className="w-8 h-8 rounded-full bg-[#F1E4E8] shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-pulse" aria-hidden="true">
      <div className="space-y-2">
        <div className="h-3.5 w-36 rounded-full bg-[#EADFE6]" />
        <div className="h-8 w-64 sm:w-80 rounded-xl bg-[#EADFE6]" />
      </div>
      <div className="rounded-[28px] bg-white border border-[#F1E4E8] p-6 sm:p-8 space-y-5">
        <div className="h-48 sm:h-64 w-full rounded-2xl bg-[#FBF8F6] border border-[#F1E4E8]" />
        <div className="space-y-2.5">
          <div className="h-4 w-full rounded bg-[#F1E4E8]" />
          <div className="h-4 w-3/4 rounded bg-[#F1E4E8]" />
        </div>
        <div className="h-12 w-44 rounded-full bg-[#FDEFF0]" />
      </div>
    </div>
  );
}
