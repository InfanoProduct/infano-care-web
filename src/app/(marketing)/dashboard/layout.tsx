'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { LearnerProfile, useAuthStore } from '@/store/auth-store';
import { AuthService } from '@/services/auth.service';
import { apiClient } from '@/lib/api-client';
import { dashboardLearnersQueryKey } from '@/hooks/use-dashboard-data';
import { DashboardFrame } from '@/components/shell/DashboardFrame';
import { FamilyGate } from '@/components/shell/FamilyGate';
import { FamilyProvider } from '@/providers/family-context';

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    isAuthenticated,
    user,
    accessToken,
    setLearners,
  } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const profileFetchedRef = useRef<string | null>(null);

  useEffect(() => {
    setMounted(true);
    document.body.classList.add('customer-dashboard');
    return () => {
      document.body.classList.remove('customer-dashboard');
    };
  }, []);

  // Fetch full user profile & learners (and refresh on window focus)
  useEffect(() => {
    if (!isAuthenticated || !user || !accessToken) return;

    const isStaffRole =
      user.role === 'ADMIN' || user.role === 'OPS_MANAGER' || user.role === 'EXPERT';

    const fetchUserProfile = async () => {
      try {
        const fullUser = await AuthService.getMe();
        if (fullUser && useAuthStore.getState().user?.id === user.id) {
          const prevState = useAuthStore.getState();
          let resolvedLearners: LearnerProfile[] =
            fullUser.learners ?? user.learners ?? prevState.learners ?? [];
          if (resolvedLearners.length === 0 && !isStaffRole && fullUser.role !== 'PEER') {
            try {
              const learnersRes: any = await apiClient.get('/onboarding/learners');
              if (Array.isArray(learnersRes?.learners) && learnersRes.learners.length > 0) {
                resolvedLearners = learnersRes.learners;
              }
            } catch {
              // ignore if user has not created learner profiles yet
            }
          }
          const current = useAuthStore.getState();
          if (current.user?.id !== user.id || !current.accessToken) return;
          current.setAuth(current.accessToken, current.refreshToken ?? '', {
            ...current.user,
            email: fullUser.email,
            profile: fullUser.profile,
            role: fullUser.role,
            hasParentPin: fullUser.hasParentPin ?? current.user.hasParentPin,
            peerApplication: fullUser.peerApplication,
            onboardingStep: fullUser.onboardingStep,
            onboardingCompletedAt: fullUser.onboardingCompletedAt,
            isOnboardingCompleted: fullUser.isOnboardingCompleted,
            ageAtSignup: fullUser.ageAtSignup,
            birthYear: fullUser.birthYear,
            birthMonth: fullUser.birthMonth,
            contentTier: fullUser.contentTier,
            learners: resolvedLearners,
          });
          setLearners(resolvedLearners);
          queryClient.setQueryData(dashboardLearnersQueryKey(user.id), resolvedLearners);
          if (fullUser.profile?.avatarUrl && fullUser.id) {
            localStorage.setItem(`profileAvatar_${fullUser.id}`, fullUser.profile.avatarUrl);
          }
        }
      } catch (err) {
        console.warn('[Dashboard] Failed to fetch user profile');
      }
    };

    if (profileFetchedRef.current !== user.id) {
      profileFetchedRef.current = user.id;
      fetchUserProfile();
    }

    const handleFocus = () => fetchUserProfile();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isAuthenticated, accessToken, queryClient, setLearners]);

  // Auth & Role Guard: Admin/Staff belong in the dedicated Admin Panel
  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated || !user) {
      router.replace('/login?redirect=' + encodeURIComponent(window.location.pathname + window.location.search));
      return;
    }

    if (user.role === 'ADMIN' || user.role === 'OPS_MANAGER') {
      router.replace('/admin/dashboard');
      return;
    }

    if (user.role === 'EXPERT') {
      router.replace('/admin/programs');
      return;
    }
  }, [mounted, isAuthenticated, user, router]);

  if (!mounted) return null;

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFAF7] font-extrabold text-primary animate-pulse">
        Verifying Session...
      </div>
    );
  }

  if (user.role === 'ADMIN' || user.role === 'OPS_MANAGER' || user.role === 'EXPERT') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFAF7] font-extrabold text-primary animate-pulse">
        Redirecting to Admin Panel...
      </div>
    );
  }

  return (

      <Suspense
        fallback={
          <div
            role="status"
            aria-label="Loading"
            className="min-h-screen flex items-center justify-center bg-[#FFFAF7]"
          >
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#C2456A]/25 border-t-[#C2456A]" />
            <span className="sr-only">Opening dashboard…</span>
          </div>
        }
      >
        <FamilyGate><FamilyProvider><DashboardFrame>{children}</DashboardFrame></FamilyProvider></FamilyGate>
      </Suspense>

  );
}
