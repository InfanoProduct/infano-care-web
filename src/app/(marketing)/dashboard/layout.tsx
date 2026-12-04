'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { LearnerProfile, useAuthStore } from '@/store/auth-store';
import { AuthService } from '@/services/auth.service';
import { apiClient } from '@/lib/api-client';
import { dashboardLearnersQueryKey } from '@/hooks/use-dashboard-data';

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
    refreshToken,
    accessToken,
    setAuth,
    setActiveProfile,
    setLearners,
  } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const refreshedRef = useRef(false);
  const profileFetchedRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    document.body.classList.add('customer-dashboard');
    return () => {
      document.body.classList.remove('customer-dashboard');
    };
  }, []);

  // Sync token refresh on mount
  useEffect(() => {
    if (!isAuthenticated || !refreshToken || refreshedRef.current) return;
    refreshedRef.current = true;

    const doRefresh = async () => {
      try {
        const data: any = await AuthService.refreshToken(refreshToken);
        const latestUser = useAuthStore.getState().user;
        if (latestUser) {
          setAuth(data.accessToken, data.refreshToken, latestUser);
        }
      } catch {
        console.warn('[Dashboard] Token refresh session notice.');
      }
    };

    const refreshTimeout = setTimeout(doRefresh, 14 * 60 * 1000);
    return () => clearTimeout(refreshTimeout);
  }, [isAuthenticated, refreshToken, setAuth]);

  // Fetch full user profile & learners (and refresh on window focus)
  useEffect(() => {
    if (!isAuthenticated || !user || !accessToken) return;

    const isStaffRole =
      user.role === 'ADMIN' || user.role === 'OPS_MANAGER' || user.role === 'EXPERT';

    const fetchUserProfile = async () => {
      try {
        const fullUser = await AuthService.getMe();
        if (fullUser) {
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
          setAuth(accessToken, refreshToken || '', {
            ...user,
            email: fullUser.email,
            profile: fullUser.profile,
            role: fullUser.role,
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
          if (resolvedLearners.length > 0) {
            setLearners(resolvedLearners);
            queryClient.setQueryData(
              dashboardLearnersQueryKey(fullUser.id),
              resolvedLearners
            );
          }
          if (prevState.activeProfile?.type === 'DAUGHTER') {
            const selectedLearnerId = prevState.activeProfile.learner.id;
            const activeLearner =
              resolvedLearners.find((learner) => learner.id === selectedLearnerId) ||
              resolvedLearners[0];
            setActiveProfile(
              activeLearner
                ? { type: 'DAUGHTER', learner: activeLearner }
                : { type: 'PARENT' }
            );
          } else if (prevState.activeProfile) {
            setActiveProfile(prevState.activeProfile);
          } else if (resolvedLearners.length > 0) {
            setActiveProfile({ type: 'DAUGHTER', learner: resolvedLearners[0] });
          }
          if (fullUser.profile?.avatarUrl && fullUser.id) {
            localStorage.setItem(`profileAvatar_${fullUser.id}`, fullUser.profile.avatarUrl);
          }
        }
      } catch (err) {
        console.warn('[Dashboard] Failed to fetch user profile:', err);
      }
    };

    if (!profileFetchedRef.current) {
      profileFetchedRef.current = true;
      fetchUserProfile();
    }

    const handleFocus = () => fetchUserProfile();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [isAuthenticated, accessToken, queryClient]);

  // Auth & Role Guard: Admin/Staff belong in the dedicated Admin Panel
  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated || !user) {
      router.push('/login');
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

  return <div className="min-h-screen bg-[#FFFAF6]">{children}</div>;
}
