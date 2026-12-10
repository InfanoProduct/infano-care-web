"use client";

import Link from "next/link";
import { JourneyMap } from "@/features/daughter/journey/JourneyMap";
import { Page } from "@/components/shell/ModuleHeader";
import { SectionSkeleton } from "@/components/common/SectionSkeleton";
import { useActiveLearnerId, useCourseCurriculum, useLearnerCourseState } from "@/hooks/use-course";

export default function JourneyPage() {
  const learnerId = useActiveLearnerId();
  const curriculum = useCourseCurriculum();
  const progress = useLearnerCourseState();
  const chapters = curriculum.data?.course.chapters.filter((chapter) => chapter.lessons.length);

  if (!learnerId) {
    return <Page><p>Choose a profile to open the journey.</p><Link className="btn mt-3" href="/dashboard/picker">Choose a profile</Link></Page>;
  }
  if (curriculum.isError || progress.isError) {
    return <Page><div role="alert">The journey could not load. <button type="button" className="btn" onClick={() => { void curriculum.refetch(); void progress.refetch(); }}>Try again</button></div></Page>;
  }
  if (!chapters || !progress.data) return <Page><SectionSkeleton variant="cards" /></Page>;
  if (chapters.length === 0) return <Page><p>No lessons are available yet.</p></Page>;

  return <JourneyMap key={learnerId} chapters={chapters} learnerState={progress.data} />;
}
