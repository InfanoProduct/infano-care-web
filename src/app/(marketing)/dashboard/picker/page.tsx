'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore, LearnerProfile } from '@/store/auth-store';
import { OnboardingService } from '@/services/onboarding.service';
import { ParentSpaceService } from '@/services/parent-space.service';
import { AuthService } from '@/services/auth.service';
import { useDashboardLearners } from '@/hooks/use-dashboard-data';
import { Lock, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ProfilePickerSkeleton } from '@/components/common/DashboardSkeletons';
import { ParentPinModal } from '@/components/shell/ParentPinModal';

export default function ProfilePickerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    user,
    isAuthenticated,
    learners: storedLearners,
    setLearners,
    setActiveProfile,
    clearAuth
  } = useAuthStore();

  const {
    data: learners = storedLearners,
    isPending: loading,
    isSuccess: learnersLoaded,
  } = useDashboardLearners(user?.id, storedLearners);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinAccessChecking, setPinAccessChecking] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      router.push('/login');
    }
  }, [isAuthenticated, user?.id, router]);

  useEffect(() => {
    if (learnersLoaded && learners !== storedLearners) {
      setLearners(learners);
    }
  }, [learners, learnersLoaded, setLearners, storedLearners]);

  useEffect(() => {
    if (!learnersLoaded || learners.length > 0 || !user?.id) return;

    const redirectWithoutLearners = async () => {
      try {
        const access = await ParentSpaceService.getDashboardAccess();
        router.replace(
          access.hasCourse || access.hasEbook ? '/onboarding' : '/dashboard'
        );
      } catch {
        toast.error('We couldn’t verify course access. Please continue from your dashboard.');
        router.replace('/dashboard');
      }
    };

    void redirectWithoutLearners();
  }, [learners.length, learnersLoaded, queryClient, router, user?.id]);

  const handleEnterParentSpace = async () => {
    if (pinAccessChecking) return;
    setPinAccessChecking(true);

    try {
      const access = await OnboardingService.getParentAccess();
      if (access.unlocked) {
        router.push('/dashboard/parent');
        return;
      }
    } catch {
      toast.error('We couldn’t check your PIN preference. Your PIN is required.');
    } finally {
      setPinAccessChecking(false);
    }

    setPinOpen(true);
  };

  const handleSelectLearner = (learner: LearnerProfile) => {
    try {
      sessionStorage.removeItem('infano_parent_pin_session');
    } catch {
      // ignore
    }
    setActiveProfile({ type: 'DAUGHTER', learner });
    router.push('/dashboard');
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem('infano_parent_pin_session');
    } catch {
      // ignore
    }
    void AuthService.logout().catch(() => {});
    clearAuth();
    router.push('/login');
  };

  if (loading) {
    return <ProfilePickerSkeleton />;
  }

  const phoneDisplay = user?.phone
    ? user.phone.replace(/(\+91\d{2})\d{4}(\d{3})/, '$1XXXX$2')
    : user?.email || '+91 98XXX XX123';

  return (
    <div className="min-h-screen bg-[#FFFAF6] text-[#3D2C4A] font-['Noto_Sans',sans-serif] flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 relative overflow-hidden">
      {/* Background soft ambient circles on desktop */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#F9D5D3]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#E3DAF5]/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-[420px] sm:max-w-[640px] md:max-w-[840px] lg:max-w-[960px] flex flex-col items-center gap-8 py-6 z-10">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#F1E4E8] text-xs font-bold text-[#A8365A] shadow-2xs">
            <Sparkles size={14} />
            <span>Infano Learning Space</span>
          </div>
          <h1 className="font-extrabold text-[32px] sm:text-[38px] md:text-[44px] leading-tight text-[#3D2C4A] tracking-tight">
            Who's learning today?
          </h1>
          <p className="text-sm sm:text-base text-[#6E5B7A] max-w-md mx-auto">
            Choose a learner profile to grow her garden, or enter your PIN-protected Parent Space.
          </p>
        </div>

        {/* Profile Grid - Responsive Desktop 2 or 3 Columns */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 md:gap-6">
          {/* Daughter Cards */}
          {learners.map((learner) => (
            <button
              key={learner.id}
              type="button"
              onClick={() => handleSelectLearner(learner)}
              className="bg-white border-2 border-[#F1E4E8] hover:border-[#C2456A] rounded-[32px] p-6 sm:p-7 flex flex-col items-center justify-between gap-3 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 cursor-pointer group text-center min-h-[240px] md:min-h-[260px]"
            >
              <div className="relative">
                <svg
                  width="100"
                  height="100"
                  viewBox="0 0 80 80"
                  aria-hidden="true"
                  className="group-hover:scale-108 transition-transform duration-300"
                >
                  <circle cx="40" cy="40" r="40" fill="#F9D5D3" />
                  <circle cx="40" cy="36" r="22" fill="#3D2C4A" />
                  <circle cx="21" cy="20" r="8" fill="#3D2C4A" />
                  <circle cx="59" cy="20" r="8" fill="#3D2C4A" />
                  <circle cx="40" cy="42" r="16" fill="#D9A07E" />
                  <circle cx="34" cy="42" r="2" fill="#3D2C4A" />
                  <circle cx="46" cy="42" r="2" fill="#3D2C4A" />
                  <path d="M35 49 Q40 53 45 49" stroke="#3D2C4A" strokeWidth="2" fill="none" strokeLinecap="round" />
                  <path d="M20 80 C 22 66, 30 60, 40 60 C 50 60, 58 66, 60 80z" fill="#FFFFFF" opacity=".85" />
                </svg>
              </div>

              <div>
                <span className="font-extrabold text-xl sm:text-2xl text-[#3D2C4A] block truncate max-w-[180px]">
                  {learner.name}
                </span>
                <span className="text-xs font-semibold text-[#6E5B7A] block mt-0.5">
                  Age {learner.age}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#24735A] bg-[#EAF7F1] border border-[#24735A]/15 rounded-full px-3 py-1 shadow-2xs">
                🌸 {learner.flowersCount || 0} flowers
              </span>
            </button>
          ))}

          {/* Parent Space Card */}
          <button
            type="button"
            onClick={() => void handleEnterParentSpace()}
            disabled={pinAccessChecking}
            className="bg-white border-2 border-[#F1E4E8] hover:border-[#5A4385] rounded-[32px] p-6 sm:p-7 flex flex-col items-center justify-between gap-3 transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 cursor-pointer group text-center min-h-[240px] md:min-h-[260px]"
          >
            <div className="relative w-[100px] h-[100px] rounded-full bg-[#E3DAF5] flex items-center justify-center group-hover:scale-108 transition-transform duration-300">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#5A4385" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              <span className="absolute right-0 bottom-0 w-8 h-8 rounded-full bg-[#3D2C4A] flex items-center justify-center shadow-md">
                <Lock size={15} className="text-white" />
              </span>
            </div>

            <div>
              <span className="font-extrabold text-xl sm:text-2xl text-[#3D2C4A] block">
                Parent space
              </span>
              <span className="text-xs font-semibold text-[#6E5B7A] block mt-0.5">
                Dashboard & Settings
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5A4385] bg-[#F1ECFA] border border-[#5A4385]/15 rounded-full px-3 py-1 shadow-2xs">
              <Lock size={12} />
              PIN protected
            </span>
          </button>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-[#6E5B7A] pt-4 border-t border-[#F1E4E8]/60 w-full max-w-md">
          Logged in as <strong className="text-[#3D2C4A]">{phoneDisplay}</strong> ·{' '}
          <button
            type="button"
            onClick={handleLogout}
            className="text-[#A8365A] font-bold hover:underline cursor-pointer"
          >
            Not you? Log out
          </button>
        </div>
      </div>

      <ParentPinModal
        open={pinOpen}
        userId={user?.id}
        onClose={() => setPinOpen(false)}
        onSuccess={() => router.push('/dashboard/parent')}
      />
    </div>
  );
}
