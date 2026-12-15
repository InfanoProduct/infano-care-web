'use client';

import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

type Summary = {
  isLinked: boolean;
  activeJourney: { name: string; percentComplete: number } | null;
};

export function DashboardSummary() {
  const { user, activeProfile } = useAuthStore();
  const eligible = (user?.role === 'PARENT' || user?.role === 'GUARDIAN') && activeProfile?.type !== 'DAUGHTER';
  const { data } = useQuery({
    queryKey: ['parent-learning-summary', user?.id],
    queryFn: () => apiClient.get<Summary>('/parent/dashboard-summary'),
    enabled: eligible,
    gcTime: 0,
  });
  if (!eligible || !data?.isLinked) return null;
  const journey = data.activeJourney;
  return (
    <section className="rounded-3xl border border-purple-200 bg-[#FAF5FF] p-5 text-slate-800">
      <h2 className="flex items-center gap-2 text-sm font-bold text-purple-800">
        <BookOpen size={18} aria-hidden="true" /> Learning progress
      </h2>
      {journey ? (
        <div className="mt-3">
          <p className="font-semibold">{journey.name} · {journey.percentComplete}% complete</p>
          <progress className="mt-2 w-full accent-purple-600" aria-label="Chapter completion"
            max={100} value={journey.percentComplete} />
        </div>
      ) : <p className="mt-2 text-sm">Completed lessons will appear here.</p>}
    </section>
  );
}
