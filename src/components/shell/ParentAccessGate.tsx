'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { OnboardingService } from '@/services/onboarding.service';
import { clearParentGrant, parentAccessRequiredEvent } from '@/lib/parent-access';
import { useAuthStore } from '@/store/auth-store';
import { ParentPinModal } from './ParentPinModal';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export function ParentAccessGate({ children, required }: { children: ReactNode; required: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id);
  const profile = useAuthStore((state) => state.activeProfile);
  const setParentProfile = useAuthStore((state) => state.setParentProfile);
  const [locked, setLocked] = useState(false);
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ['parent-access', userId, required],
    queryFn: ({ signal }) => OnboardingService.getParentAccess(signal),
    enabled: Boolean(userId && required),
    refetchOnMount: 'always',
    retry: false,
    gcTime: 0,
  });

  useEffect(() => {
    if (!required) return;
    const lock = () => {
      clearParentGrant();
      setLocked(true);
      void refetch();
    };
    window.addEventListener(parentAccessRequiredEvent, lock);
    return () => window.removeEventListener(parentAccessRequiredEvent, lock);
  }, [refetch, required]);

  const unlocked = data?.unlocked && !locked;
  useEffect(() => {
    if (required && unlocked && !isFetching) setParentProfile();
  }, [required, unlocked, isFetching, setParentProfile]);

  if (!required || (unlocked && !isError && profile?.type === 'PARENT')) return children;

  if (!isError && data && !unlocked) {
    return (
      <div className="min-h-screen bg-paper">
        <ParentPinModal
          open
          userId={userId}
          onClose={() => router.replace('/dashboard/picker')}
          secondaryActionLabel="Choose a profile"
          onSecondaryAction={() => router.replace('/dashboard/picker')}
          onSuccess={async () => {
            const access = await refetch();
            if (!access.data?.unlocked) {
              throw new Error('Could not unlock Parent Space. Please try again.');
            }
            setLocked(false);
            void queryClient.invalidateQueries({ queryKey: ['family-rewards'] });
            void queryClient.invalidateQueries({ queryKey: ['parent-orders-summary'] });
            void queryClient.invalidateQueries({ queryKey: ['parent-settings'] });
          }}
        />
      </div>
    );
  }

  if (!isError && (!data || unlocked)) {
    return (
      <div className="min-h-screen bg-paper p-6 lg:p-10">
        <div className="mx-auto max-w-[1080px]">
          <SectionSkeleton variant="hero" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen place-items-center bg-paper p-4">
      <div className="w-full max-w-sm rounded-[28px] bg-white p-6 text-center shadow-rose">
        <h1 className="h-display text-2xl">Parent Space</h1>
        <p role="alert" className="mt-3">Could not check Parent Space access.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn" onClick={() => void refetch()}>Try again</button>
          <button type="button" className="btn-ghost" onClick={() => router.replace('/dashboard/picker')}>
            Choose a profile
          </button>
        </div>
      </div>
    </div>
  );
}
