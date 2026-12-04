'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore, LearnerProfile } from '@/store/auth-store';
import { OnboardingService } from '@/services/onboarding.service';
import { CourseService } from '@/services/course.service';
import {
  hasCourseAccess,
  hasEbookAccess,
  hasRecentParentPinVerification,
  PARENT_PIN_VERIFICATION_WINDOW_MS,
} from '@/services/parent-space.service';
import { WelcomeNoPurchaseSpace } from '@/components/course/WelcomeNoPurchaseSpace';
import { ParentSpaceSubHeader } from '@/components/parent/ParentSpaceSubHeader';
import { useParentOrdersSummary, useParentSettings } from '@/hooks/use-parent-space-data';
import { useDashboardLearners } from '@/hooks/use-dashboard-data';
import { normalizeParentOrders } from '@/features/parent/lib/orders-utils';
import { useQuery } from '@tanstack/react-query';
import {
  Lock,
  ArrowRight,
  BookOpen,
  Phone,
  Mail,
  Sparkles,
  ShieldCheck,
  Loader2,
  Package,
  Ticket,
  User,
  UserPlus,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getBookStepIndex(status?: string | null): number {
  switch ((status || '').toUpperCase()) {
    case 'PLACED':
      return 0;
    case 'PROCESSING':
      return 1;
    case 'SHIPPED':
      return 2;
    case 'DELIVERED':
      return 3;
    default:
      return 0;
  }
}

const CHAPTER_CONVERSATION_PROMPTS: Record<number, { bg: string; qs: string[]; kttTitle: string; kttBody: string; kttTip: string }> = {
  1: {
    bg: '#EAF4FB',
    qs: [
      'What surprised you most about how the menstrual cycle works?',
      'What questions do you still have? No question is silly.',
      "What would you tell a friend who's nervous about her first period?",
    ],
    kttTitle: 'Start an open, relaxed chat',
    kttBody: 'As she explores Moon Meadow, let her know she can ask you anything without awkwardness.',
    kttTip: 'Try asking: "What was the most interesting thing you learned today?"',
  },
  2: {
    bg: '#EAF7F1',
    qs: [
      'Which period product would you like to try first, and why?',
      'What would you pack in your school pouch?',
      'If it started at school, who would you go to first?',
    ],
    kttTitle: 'Pack a school care pouch together',
    kttBody: 'Pick a small zip pouch together and decide what feels comfortable to keep inside for school days.',
    kttTip: 'Try asking: "What would make a school day feel easiest for you?"',
  },
  3: {
    bg: '#FFF1E6',
    qs: [
      'What helps your body feel cozy and calm when you have cramps?',
      'How would you tell me or a teacher if you were in pain?',
      'What foods or warm drinks help you feel better on tired days?',
    ],
    kttTitle: 'Make a Comfort Kit list together',
    kttBody: 'Sit together and list 5 things that help when she feels crampy or low. Keep it somewhere handy.',
    kttTip: 'Try asking: "What makes you feel cozy when you’re tired?"',
  },
  4: {
    bg: '#F4F0FB',
    qs: [
      'Who are the trusted adults you can always talk to if something feels off?',
      'What does a healthy boundary with friends look like to you?',
      'Is there anything online or at school that ever made you uncomfortable?',
    ],
    kttTitle: 'Talk about safe spaces & boundaries',
    kttBody: 'Reassure her that she never has to keep secrets that make her uncomfortable, and you are always on her team.',
    kttTip: 'Try asking: "Who are the 3 people you trust most to call anytime?"',
  },
};

function ParentSpaceLoadingState() {
  return (
    <div className="min-h-screen bg-[#FBF8F6] text-[#3D2C4A] font-['Noto_Sans',sans-serif]">
      <header className="bg-white border-b border-[#F1E4E8]">
        <div className="max-w-[1180px] mx-auto px-5 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/parent" className="relative h-12 sm:h-14 w-40 sm:w-48 block shrink-0">
              <Image
                src="/logo/infano-logo-for-light-bg.png"
                alt="Infano"
                fill
                sizes="(max-width: 640px) 160px, 192px"
                className="object-contain object-left"
                priority
              />
            </Link>
            <span className="font-bold text-[18px] sm:text-[20px] border-l border-[#F1E4E8] pl-3">
              Parent space
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4" aria-hidden="true">
            <span className="h-4 w-12 rounded bg-[#F1E4E8] animate-pulse" />
            <span className="h-4 w-16 rounded bg-[#F1E4E8] animate-pulse" />
            <span className="h-9 w-28 rounded-full bg-[#F1E4E8] animate-pulse" />
          </div>
        </div>
      </header>

      <main className="max-w-[1180px] mx-auto px-5 py-6 sm:py-8 flex flex-col gap-6">
        <section className="rounded-[24px] border border-[#EDE2E9] bg-white p-5 sm:p-7" aria-hidden="true">
          <div className="h-4 w-36 rounded bg-[#F1E4E8] animate-pulse" />
          <div className="mt-4 h-8 w-2/3 max-w-lg rounded bg-[#F1E4E8] animate-pulse" />
          <div className="mt-3 h-4 w-full max-w-2xl rounded bg-[#F1E4E8] animate-pulse" />
        </section>

        <div role="status" className="flex items-center justify-center gap-2 text-sm font-semibold text-[#6E5B7A]">
          <Loader2 className="animate-spin text-[#C2456A]" size={18} />
          <span>Preparing your Parent Space…</span>
        </div>
      </main>
    </div>
  );
}

export default function ParentDashboardPage() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    learners,
    setLearners,
    setActiveProfile,
    parentPinVerifiedAt,
    consumeParentPinEntryAuthorization,
    recordParentPinVerification,
  } = useAuthStore();

  const [mounted, setMounted] = useState(false);
  const [activeLearnerIndex, setActiveLearnerIndex] = useState(0);
  const [pinUnlockedForPage, setPinUnlockedForPage] = useState(false);
  const [pinPolicyNow, setPinPolicyNow] = useState(() => Date.now());
  const consumedPinEntryAuthorization = useRef(false);
  const {
    data: ordersSummary = null,
    isPending: ownershipLoading,
    isError: ownershipError,
    refetch: refetchOrdersSummary,
  } = useParentOrdersSummary(user?.id);
  const hasCompletedOnboarding = Boolean(
    user?.isOnboardingCompleted || user?.onboardingCompletedAt
  );
  const {
    data: parentSettings,
    isPending: pinSettingsLoading,
    isError: pinSettingsError,
  } = useParentSettings(hasCompletedOnboarding ? user?.id : undefined);
  const { data: cachedLearners = learners, isSuccess: learnersLoaded } =
    useDashboardLearners(user?.id, learners);

  const hasCourseEnrollment = hasCourseAccess(ordersSummary);
  const hasEbookOrder = hasEbookAccess(ordersSummary);
  const hasAnyDigital = hasCourseEnrollment || hasEbookOrder;
  const pinAskMode = pinSettingsError ? 'always' : parentSettings?.pinAskMode ?? 'always';
  const hasRecentPinVerification = hasRecentParentPinVerification(
    parentPinVerifiedAt,
    pinPolicyNow
  );
  const pinAccessAllowed = pinAskMode === 'every_24h'
    ? hasRecentPinVerification
    : pinUnlockedForPage;
  const pinModalOpen = hasCompletedOnboarding && hasAnyDigital && !pinAccessAllowed;

  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinVerifying, setPinVerifying] = useState(false);

  const [kttDoneMap, setKttDoneMap] = useState<Record<string, boolean>>({});
  const [selectedCardTab, setSelectedCardTab] = useState(0);
  const [talkedCards, setTalkedCards] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    if (!consumedPinEntryAuthorization.current) {
      consumedPinEntryAuthorization.current = true;
      setPinUnlockedForPage(consumeParentPinEntryAuthorization());
    }
    try {
      const savedKtt = localStorage.getItem('infano_parent_ktt_done');
      if (savedKtt) setKttDoneMap(JSON.parse(savedKtt));
      const savedTalked = localStorage.getItem('infano_parent_talked_cards');
      if (savedTalked) setTalkedCards(JSON.parse(savedTalked));
    } catch {
      // ignore storage errors
    }
  }, [consumeParentPinEntryAuthorization]);

  useEffect(() => {
    if (
      !hasCompletedOnboarding ||
      !hasAnyDigital ||
      pinAskMode !== 'every_24h' ||
      parentPinVerifiedAt === null
    ) return;

    const expiresAt = parentPinVerifiedAt + PARENT_PIN_VERIFICATION_WINDOW_MS;
    const timeout = window.setTimeout(
      () => setPinPolicyNow(Date.now()),
      Math.max(0, expiresAt - Date.now()) + 1
    );
    return () => window.clearTimeout(timeout);
  }, [hasCompletedOnboarding, hasAnyDigital, parentPinVerifiedAt, pinAskMode]);

  useEffect(() => {
    if (hasCompletedOnboarding && pinSettingsError) {
      toast.error('We couldn’t load your PIN preference. Your PIN will be required.');
    }
  }, [hasCompletedOnboarding, pinSettingsError]);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated || !user?.id) {
      router.push('/login');
    }
  }, [mounted, isAuthenticated, user?.id, router]);

  useEffect(() => {
    if (learnersLoaded && cachedLearners !== learners) {
      setLearners(cachedLearners);
    }
  }, [cachedLearners, learners, learnersLoaded, setLearners]);

  useEffect(() => {
    if (!pinModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handlePinPress(e.key);
      } else if (e.key === 'Backspace') {
        handlePinDelete();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const verifyPin = async (code: string) => {
    setPinVerifying(true);
    setPinError('');
    try {
      const res = await OnboardingService.verifyParentPin(code);
      if (res.verified) {
        recordParentPinVerification();
        setPinPolicyNow(Date.now());
        setPinUnlockedForPage(true);
        setActiveProfile({ type: 'PARENT' });
        setPin('');
      } else {
        setPinError('Incorrect PIN. Please try again.');
        setPin('');
      }
    } catch (err: any) {
      setPinError(err.message || 'Incorrect PIN. Please try again.');
      setPin('');
    } finally {
      setPinVerifying(false);
    }
  };

  const handlePinPress = (digit: string) => {
    if (pinVerifying || pin.length >= 4) return;
    const nextPin = pin + digit;
    setPin(nextPin);
    setPinError('');
    if (nextPin.length === 4) {
      verifyPin(nextPin);
    }
  };

  const handlePinDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setPinError('');
  };

  const activeLearner: LearnerProfile | null = learners[activeLearnerIndex] || null;
  const hasRealLearner = Boolean(activeLearner && activeLearner.id && activeLearner.id !== 'default');

  const { data: parentOverview, isLoading: overviewLoading } = useQuery({
    queryKey: ['parent-course-overview', activeLearner?.id],
    queryFn: () => CourseService.getParentOverview(activeLearner!.id),
    enabled: Boolean(
      mounted &&
      isAuthenticated &&
      hasRealLearner &&
      hasCourseEnrollment
    ),
  });

  if (!mounted) return null;

  if (ownershipLoading) {
    return <ParentSpaceLoadingState />;
  }

  if (ownershipError && !ordersSummary) {
    return (
      <div className="min-h-screen bg-[#FBF8F6] flex items-center justify-center px-5">
        <div className="max-w-md rounded-2xl border border-[#EDE2E9] bg-white p-7 text-center">
          <h1 className="text-xl font-bold text-[#3D2C4A]">We couldn’t load your dashboard</h1>
          <p className="mt-2 text-sm text-[#6E5B7A]">Please try again in a moment.</p>
          <button
            type="button"
            onClick={() => { void refetchOrdersSummary(); }}
            className="mt-5 min-h-11 rounded-full bg-[#C2456A] px-5 font-bold text-white hover:bg-[#A8365A] cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (hasCompletedOnboarding && hasAnyDigital && pinSettingsLoading) {
    return <ParentSpaceLoadingState />;
  }

  const parentName = user?.profile?.displayName || 'there';
  const unifiedOrders = normalizeParentOrders(ordersSummary, activeLearner?.name || 'your daughter');
  const physicalOrders = unifiedOrders.filter((ord) => ord.hasPhysical);
  const hasPhysicalOrder = physicalOrders.length > 0;
  const bookReaderPriceAvailable = physicalOrders.some((ord) => ord.isPaid || ord.isCodPending);

  // Only show the Welcome/Explore page if the user has NO digital products AND NO physical orders
  if (!hasAnyDigital && !hasPhysicalOrder) {
    return (
      <WelcomeNoPurchaseSpace
        user={user}
        learners={learners}
        ordersSummary={ordersSummary}
        ownsBook={false}
        bookReaderPriceAvailable={false}
      />
    );
  }

  const metrics = parentOverview?.metrics || {
    completedLessons: activeLearner?.flowersCount || 0,
    totalLessons: 15,
    percentComplete: Math.round(((activeLearner?.flowersCount || 0) / 15) * 100),
    estimatedMinutesLearned: 0,
    earnedBadgesCount: 0,
    totalBadgesCount: 18,
  };

  const ringDash = `${((metrics.percentComplete / 100) * 301.6).toFixed(1)} 301.6`;

  const realChapters: Array<{
    id: string;
    n: number;
    title: string;
    bg: string;
    bar: string;
    pct: string;
    lessons: string;
    check: string;
    unlocked: boolean;
  }> = Array.isArray(parentOverview?.chapters)
    ? parentOverview.chapters.map((ch: any) => ({
        id: ch.id,
        n: ch.number,
        title: ch.worldName,
        bg: ch.colors?.soft || '#EAF4FB',
        bar: ch.colors?.accent || '#8EBFE0',
        pct: `${ch.percent}%`,
        lessons: `${ch.completedLessons} of ${ch.totalLessons} lessons`,
        check: ch.checkinPassed
          ? `Check-in ${ch.bestCheckinScore}/10`
          : ch.completedLessons === ch.totalLessons
          ? 'Ready for check-in'
          : ch.completedLessons > 0
          ? 'In progress'
          : ch.number === 1
          ? 'Up next'
          : 'Locked for her',
        unlocked: ch.number === 1 || ch.completedLessons > 0 || ch.checkinPassed,
      }))
    : [];

  // Determine the active chapter number for Kitchen Table Talk
  const activeChapterNum =
    realChapters.find((c) => c.check === 'In progress' || c.check === 'Up next' || c.check === 'Ready for check-in')?.n ||
    1;
  const kttPrompt = CHAPTER_CONVERSATION_PROMPTS[activeChapterNum] || CHAPTER_CONVERSATION_PROMPTS[1];
  const kttKey = `${activeLearner?.id || 'parent'}-ch${activeChapterNum}`;
  const isKttDone = Boolean(kttDoneMap[kttKey]);

  const toggleKttDone = () => {
    const next = { ...kttDoneMap, [kttKey]: !isKttDone };
    setKttDoneMap(next);
    try {
      localStorage.setItem('infano_parent_ktt_done', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const cardData = realChapters.map((ch) => {
    const promptCfg = CHAPTER_CONVERSATION_PROMPTS[ch.n] || CHAPTER_CONVERSATION_PROMPTS[1];
    return {
      n: ch.n,
      label: `Chapter ${ch.n}`,
      bg: promptCfg.bg,
      unlocked: ch.unlocked,
      qs: promptCfg.qs,
    };
  });

  const activeCard = cardData[selectedCardTab] || cardData[0];
  const talkedKey = `${activeLearner?.id || 'parent'}-tab${selectedCardTab}`;
  const isCardTalked = Boolean(talkedCards[talkedKey]);

  const toggleCardTalked = () => {
    const next = { ...talkedCards, [talkedKey]: !isCardTalked };
    setTalkedCards(next);
    try {
      localStorage.setItem('infano_parent_talked_cards', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF8F6] text-[#3D2C4A] font-['Noto_Sans',sans-serif]">
      {/* Unified Parent Space Navbar */}
      <ParentSpaceSubHeader
        showPinBadge={hasCompletedOnboarding && hasAnyDigital}
        showSwitchProfile={hasAnyDigital}
      />

      {/* Main Content */}
      <main className="max-w-[1180px] mx-auto px-5 py-6 sm:py-8 flex flex-col gap-6">
        {/* Top Hero Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#6E5B7A]">
              {getTimeGreeting()}, {parentName}
            </div>
            <h1 className="text-[26px] sm:text-[34px] font-bold leading-tight mt-0.5">
              {hasCourseEnrollment && hasRealLearner
                ? `${activeLearner!.name}'s learning space`
                : hasEbookOrder && hasRealLearner
                ? `${activeLearner!.name}'s reading space`
                : 'Your family hub'}
            </h1>
          </div>

          {hasCourseEnrollment && hasRealLearner && (
            <div className="flex flex-wrap items-center gap-2.5">
              {learners.length > 0 && (
                <div className="relative inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-full bg-white border border-[#E9DDE6] text-sm font-bold">
                  <span className="text-xs font-semibold text-[#6E5B7A]">Viewing</span>
                  <select
                    aria-label="Choose learner"
                    value={activeLearnerIndex}
                    onChange={(e) => setActiveLearnerIndex(Number(e.target.value))}
                    className="bg-transparent text-sm font-bold text-[#3D2C4A] focus:outline-none cursor-pointer pr-1"
                  >
                    {learners.map((l, idx) => (
                      <option key={l.id} value={idx}>
                        {l.name}, {l.age}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveProfile({ type: 'DAUGHTER', learner: activeLearner! });
                  router.push('/dashboard');
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Open her garden
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>

        {/* If user owns a digital product (Course or eBook) but hasn't set up a learner profile yet */}
        {hasAnyDigital && !hasRealLearner && (
          <section className="rounded-[24px] border border-[#DFD2F2] bg-[#F6F0FC] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-white border border-[#E6DCF5] grid place-items-center shrink-0 text-[#674B9B]">
                <UserPlus size={20} />
              </div>
              <div>
                <h2 className="m-0 text-lg font-bold text-[#3D2C4A]">
                  Set up her learning profile to begin
                </h2>
                <p className="m-0 mt-1 text-sm text-[#5E4B6B]">
                  Create your daughter&apos;s private profile so she can access her {hasCourseEnrollment ? 'video course' : 'interactive eBook'} and track her progress.
                </p>
              </div>
            </div>
            <Link
              href="/onboarding"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#674B9B] px-5 text-sm font-bold text-white hover:bg-[#563C85]"
            >
              Set up profile
              <ArrowRight size={16} />
            </Link>
          </section>
        )}

        {/* VIDEO COURSE SECTION — Only shown if user has an active Course Enrollment & Learner */}
        {hasCourseEnrollment && hasRealLearner && (
          <>
            {/* Row 1: Her Progress & Kitchen Table Talk */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Her Progress */}
              <section aria-labelledby="prog-h" className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 id="prog-h" className="text-[17px] font-bold text-[#3D2C4A] m-0">
                    Her course progress
                  </h2>
                  {overviewLoading && (
                    <span className="text-xs font-semibold text-[#6E5B7A] inline-flex items-center gap-1">
                      <Loader2 size={13} className="animate-spin" /> Syncing
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-5">
                  <div className="relative w-[130px] h-[130px] shrink-0">
                    <svg width="130" height="130" viewBox="0 0 120 120" role="img" aria-label={`${metrics.percentComplete} percent complete`}>
                      <circle cx="60" cy="60" r="48" fill="none" stroke="#F3E9EE" strokeWidth="13" />
                      <circle
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke="#E8738A"
                        strokeWidth="13"
                        strokeLinecap="round"
                        strokeDasharray={ringDash}
                        transform="rotate(-90 60 60)"
                      />
                      <text x="60" y="58" textAnchor="middle" fontFamily="inherit" fontSize="27" fontWeight="700" fill="#3D2C4A">
                        {metrics.percentComplete}%
                      </text>
                      <text x="60" y="78" textAnchor="middle" fontFamily="inherit" fontSize="12" fontWeight="800" fill="#6E5B7A">
                        complete
                      </text>
                    </svg>
                  </div>

                  <dl className="flex-1 grid grid-cols-2 gap-3 m-0 min-w-[200px]">
                    <div className="bg-[#FBF8F6] border border-[#F1E4E8] rounded-2xl p-2.5 sm:p-3">
                      <dt className="text-xs font-semibold text-[#6E5B7A]">Lessons</dt>
                      <dd className="m-0 text-xl font-bold text-[#3D2C4A]">
                        {metrics.completedLessons} of {metrics.totalLessons}
                      </dd>
                    </div>
                    <div className="bg-[#FBF8F6] border border-[#F1E4E8] rounded-2xl p-2.5 sm:p-3">
                      <dt className="text-xs font-semibold text-[#6E5B7A]">Video watched</dt>
                      <dd className="m-0 text-xl font-bold text-[#3D2C4A]">{metrics.estimatedMinutesLearned} min</dd>
                    </div>
                    <div className="bg-[#FBF8F6] border border-[#F1E4E8] rounded-2xl p-2.5 sm:p-3">
                      <dt className="text-xs font-semibold text-[#6E5B7A]">Petals</dt>
                      <dd className="m-0 text-xl font-bold text-[#3D2C4A]">
                        {parentOverview?.learner?.petalsCount ?? activeLearner?.petalsCount ?? 0}
                      </dd>
                    </div>
                    <div className="bg-[#FBF8F6] border border-[#F1E4E8] rounded-2xl p-2.5 sm:p-3">
                      <dt className="text-xs font-semibold text-[#6E5B7A]">Badges</dt>
                      <dd className="m-0 text-xl font-bold text-[#3D2C4A]">
                        {metrics.earnedBadgesCount} of {metrics.totalBadgesCount}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex gap-2 items-start text-xs text-[#5E4B6B] border-t border-[#F3E9EE] pt-3">
                  <Lock size={15} className="shrink-0 text-[#8A7896] mt-0.5" />
                  <span>You see her progress, scores and badges. Her journal stays private to her.</span>
                </div>
              </section>

              {/* Dynamic Kitchen Table Talk */}
              <section
                aria-labelledby="ktt-h"
                className="bg-[#FFF4C7] border border-[#F0DC8A] rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-bold tracking-wider text-[#7A5A0C] uppercase">
                    CHAPTER {activeChapterNum} · KITCHEN TABLE TALK
                  </div>
                  <h2 id="ktt-h" className="text-xl sm:text-2xl font-bold text-[#3D2C4A] leading-snug">
                    {kttPrompt.kttTitle}
                  </h2>
                  <p className="text-sm text-[#3D2C4A] leading-relaxed">{kttPrompt.kttBody}</p>
                  <div className="italic text-sm sm:text-[15px] font-semibold text-[#7A3F14]">
                    {kttPrompt.kttTip}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={toggleKttDone}
                    className={`min-h-[44px] px-5 rounded-full font-bold text-sm transition-colors cursor-pointer ${
                      isKttDone
                        ? 'bg-[#2F7F62] text-white'
                        : 'bg-[#3D2C4A] hover:bg-[#2F213A] text-white'
                    }`}
                  >
                    {isKttDone ? '✓ Done together' : 'Mark as done'}
                  </button>
                </div>
              </section>
            </div>

            {/* Row 2: Dynamic Chapter by Chapter */}
            {realChapters.length > 0 && (
              <section aria-labelledby="ch-h" className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                  <h2 id="ch-h" className="text-[17px] font-bold text-[#3D2C4A] m-0">
                    Chapter by chapter
                  </h2>
                  <Link href="/dashboard/parent/preview" className="text-xs font-bold text-[#C2456A] hover:underline">
                    Preview full course →
                  </Link>
                </div>
                <div className="flex flex-col gap-2.5">
                  {realChapters.map((c) => (
                    <div
                      key={c.id}
                      style={{ backgroundColor: c.bg }}
                      className="flex flex-wrap items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-2xl"
                    >
                      <span className="w-9 h-9 rounded-xl bg-white border border-[#EDE2E9] flex items-center justify-center font-bold text-sm text-[#3D2C4A] shrink-0">
                        {c.n}
                      </span>
                      <div className="flex-1 min-w-[180px]">
                        <div className="font-bold text-sm text-[#3D2C4A]">{c.title}</div>
                        <div className="h-2 rounded-full bg-white/80 mt-1.5 overflow-hidden">
                          <div
                            style={{ width: c.pct, backgroundColor: c.bar }}
                            className="h-full rounded-full transition-all duration-500"
                          />
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#3D2C4A] shrink-0">{c.lessons}</span>
                      <span className="text-xs font-bold bg-white border border-[#EDE2E9] text-[#3D2C4A] rounded-full px-2.5 py-1 shrink-0">
                        {c.check}
                      </span>
                      <Link
                        href={`/dashboard/parent/preview?chapter=${c.id}`}
                        className="text-xs font-bold text-[#C2456A] hover:underline cursor-pointer shrink-0"
                      >
                        Preview chapter
                      </Link>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#5E4B6B] mt-3 mb-0">
                  Chapters open for her in order. You can preview all of them anytime.
                </p>
              </section>
            )}

            {/* Row 3: Dynamic Conversation Starters (only when chapters exist) */}
            {cardData.length > 0 && activeCard && (
              <section aria-labelledby="cc-h" className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6 flex flex-col gap-3">
                <h2 id="cc-h" className="text-[17px] font-bold text-[#3D2C4A] m-0">
                  Conversation starters
                </h2>
                <div className="flex flex-wrap gap-2">
                  {cardData.map((tab, idx) => (
                    <button
                      key={tab.n}
                      type="button"
                      onClick={() => setSelectedCardTab(idx)}
                      className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        selectedCardTab === idx
                          ? 'bg-[#3D2C4A] text-white'
                          : 'bg-white border border-[#E9DDE6] text-[#3D2C4A] hover:bg-[#FFFAF6]'
                      }`}
                    >
                      {tab.label} {!tab.unlocked && '· locked'}
                    </button>
                  ))}
                </div>

                {activeCard.unlocked ? (
                  <div style={{ backgroundColor: activeCard.bg }} className="rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
                    <div className="text-[11px] font-bold tracking-wider text-[#3D2C4A] uppercase">
                      {activeCard.label} · ASK HER AFTER DINNER
                    </div>
                    <ol className="m-0 pl-5 space-y-2 text-sm sm:text-[15px] font-medium leading-snug">
                      {activeCard.qs.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ol>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={toggleCardTalked}
                        className={`min-h-[40px] px-4 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          isCardTalked
                            ? 'bg-[#2F7F62] text-white'
                            : 'bg-white border border-[#3D2C4A] text-[#3D2C4A] hover:bg-[#FFFAF6]'
                        }`}
                      >
                        {isCardTalked ? '✓ We talked about it' : 'We talked about it'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl p-5 bg-[#F6F1F4] text-xs sm:text-sm text-[#4A3A57] leading-relaxed">
                    This card unlocks when {activeLearner?.name} starts {activeCard.label}.
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {/* EBOOK SECTION — Shown whenever user owns the eBook */}
        {hasEbookOrder && (
          <section className="bg-[#F6F0FC] border border-[#E6D6FA] rounded-[24px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E6D6FA] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#674B9B]">
                <BookOpen size={12} />
                Interactive eBook
              </span>
              <h2 className="mt-2 mb-0 font-bold text-xl text-[#3D2C4A]">
                The Awkward Age Reading Space
              </h2>
              <p className="mt-1 mb-0 text-sm text-[#5F5470]">
                Open {hasRealLearner ? `${activeLearner!.name}’s` : 'your'} interactive eBook or view reading progress and badges.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/dashboard/reading-space"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#674B9B] px-5 text-sm font-bold text-white hover:bg-[#5A4089]"
              >
                Open Reading Space
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/dashboard/reading-space/awkward-age/progress"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#D6C4EF] bg-white px-4 text-sm font-bold text-[#4F3680] hover:bg-[#FAF7FD]"
              >
                View progress
              </Link>
            </div>
          </section>
        )}

        {/* PHYSICAL ORDERS SECTION — Live order cards from ordersSummary */}
        {hasPhysicalOrder && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {physicalOrders.map((ord) => {
              const stepIdx = getBookStepIndex(ord.orderStatus);
              const steps = ['Ordered', 'Packing', 'Shipped', 'Delivered'];
              return (
                <section
                  key={ord.id}
                  className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#6E5B7A]">
                        {ord.orderCode}
                      </span>
                      <h3 className="font-bold text-base text-[#3D2C4A] m-0 mt-0.5">
                        {ord.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-[#FFF4C7] text-[#7A5A0C] px-2.5 py-1 rounded-full shrink-0">
                      <Package size={12} />
                      {ord.orderStatus || 'PLACED'}
                    </span>
                  </div>

                  <ol className="grid grid-cols-4 gap-1 text-center text-[11px] font-bold my-2 list-none p-0">
                    {steps.map((label, idx) => {
                      const done = idx <= stepIdx;
                      const current = idx === stepIdx;
                      return (
                        <li key={label} className="flex flex-col items-center gap-1.5">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${
                              done && !current
                                ? 'bg-[#2F7F62] text-white'
                                : current
                                ? 'bg-[#FFE3CC] border-2 border-[#F0AF7E] text-[#9A4A16]'
                                : 'bg-[#F6F1F4] text-[#8A7896]'
                            }`}
                          >
                            {done && !current ? '✓' : idx + 1}
                          </span>
                          <span className={done ? 'text-[#3D2C4A]' : 'text-[#8A7896]'}>{label}</span>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F3E9EE]">
                    <Link href={`/dashboard/orders/${ord.id}`} className="text-xs font-bold text-[#C2456A] hover:underline">
                      Order details &amp; tracking →
                    </Link>
                    {ord.awbNumber && (
                      <span className="text-[11px] font-mono text-[#6E5B7A]">AWB: {ord.awbNumber}</span>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Helpful Upsells — Only show what they don't already own */}
        {!hasCourseEnrollment && (
          <section className="rounded-[24px] border border-[#E6DCF5] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#F6F0FC] grid place-items-center shrink-0 text-[#674B9B]">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="m-0 text-lg font-bold text-[#3D2C4A]">
                  Explore Girlhood: HerNext Video Course
                </h2>
                <p className="m-0 mt-1 text-sm text-[#5E4B6B]">
                  4 guided worlds, 15 Hinglish video lessons, interactive check-ins, and a parent progress dashboard.
                </p>
              </div>
            </div>
            <Link
              href="/all-products"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#3D2C4A] px-5 text-sm font-bold text-white hover:bg-[#2F213A]"
            >
              Explore course
              <ArrowRight size={16} />
            </Link>
          </section>
        )}

        {hasCourseEnrollment && !hasPhysicalOrder && !bookReaderPriceAvailable && (
          <section className="flex flex-col gap-4 rounded-[24px] border border-[#F0DC8A] bg-[#FFF4C7] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <BookOpen size={22} className="mt-1 shrink-0 text-[#8A6410]" />
              <div>
                <h2 className="m-0 text-lg font-bold text-[#3D2C4A]">
                  A keepsake to go with her course
                </h2>
                <p className="m-0 mt-1 text-sm text-[#544010]">
                  Explore the Gigi print book and workbook for offline reading together.
                </p>
              </div>
            </div>
            <Link
              href="/checkout?book=the-awkward-age"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#3D2C4A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#2F213A]"
            >
              Get the book
              <ArrowRight size={16} />
            </Link>
          </section>
        )}

        {/* Bottom Row: Medical Guidance & Support */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="bg-[#EAF7F1] border border-[#D4EADF] rounded-[24px] p-5 sm:p-6 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-[#24735A] font-bold text-base">
              <ShieldCheck size={20} />
              <span>When to see a doctor</span>
            </div>
            <ul className="text-xs sm:text-sm text-[#1F4A38] space-y-1.5 pl-4 list-disc m-0">
              <li>No period by age 15</li>
              <li>Bleeding that lasts more than 7 days</li>
              <li>Soaking a pad every 1 to 2 hours</li>
              <li>Pain that stops her from daily activities</li>
            </ul>
            <div className="text-[11px] text-[#2E5A47] italic mt-1">
              Reviewed by our adolescent health panel.
            </div>
          </section>

          <section className="bg-white border border-[#EDE2E9] rounded-[24px] p-5 sm:p-6 flex flex-col justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-[#3D2C4A] m-0">Support &amp; Help</h3>
              <p className="text-xs sm:text-sm text-[#5E4B6B] mt-1 mb-0">
                Questions about an order, digital access, or your daughter&apos;s learning space?
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/help#tickets"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-[#3D2C4A] hover:bg-[#2F213A] text-white text-xs font-bold"
              >
                <Ticket size={14} />
                My Support Tickets
              </Link>
              <a
                href="https://wa.me/919243019243"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full border border-[#24735A] text-[#24735A] text-xs font-bold hover:bg-[#EAF7F1]"
              >
                <Phone size={14} />
                WhatsApp
              </a>
              <a
                href="mailto:connect@infano.care"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full border border-[#E9DDE6] text-[#3D2C4A] text-xs font-bold hover:bg-[#FFFAF6]"
              >
                <Mail size={14} />
                Email
              </a>
            </div>
          </section>
        </div>
      </main>

      {/* PIN Unlock Guard Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D2C4A]/60 backdrop-blur-sm">
          <div className="w-full max-w-[390px] bg-white border border-[#EDE2E9] rounded-[28px] p-6 flex flex-col gap-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-full bg-[#F1ECFA] text-[#5A4385] flex items-center justify-center mx-auto mb-2">
                <Lock size={22} />
              </div>
              <h2 className="text-xl font-bold text-[#3D2C4A]">Parent Space is Locked</h2>
              <p className="text-xs text-[#6E5B7A]">
                Enter your 4-digit PIN below to access parent tools and settings.
              </p>
            </div>

            {pinSettingsError && (
              <p role="alert" className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2 text-center">
                We couldn’t load your PIN preference, so we’re requiring your PIN for this visit.
              </p>
            )}

            {pinError && (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2 text-center font-semibold">
                {pinError}
              </div>
            )}

            <div className="flex justify-center gap-4 py-1">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`w-[16px] h-[16px] rounded-full transition-all ${
                    i < pin.length ? 'bg-[#3D2C4A] scale-110' : 'bg-white border-2 border-[#C9B9C9]'
                  }`}
                />
              ))}
            </div>

            {/* Tap-able 0-9 Keypad for mobile & desktop */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  disabled={pinVerifying}
                  onClick={() => handlePinPress(digit)}
                  className="h-12 rounded-xl border border-[#EDE2E9] bg-[#FFFAF6] hover:bg-[#F6F0FC] text-lg font-bold text-[#3D2C4A] cursor-pointer transition-colors disabled:opacity-50"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                disabled={pinVerifying}
                onClick={() => {
                  setPin('');
                  setPinError('');
                }}
                className="h-12 rounded-xl border border-[#EDE2E9] bg-white hover:bg-[#FFFAF6] text-xs font-bold text-[#6E5B7A] cursor-pointer transition-colors"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={pinVerifying}
                onClick={() => handlePinPress('0')}
                className="h-12 rounded-xl border border-[#EDE2E9] bg-[#FFFAF6] hover:bg-[#F6F0FC] text-lg font-bold text-[#3D2C4A] cursor-pointer transition-colors disabled:opacity-50"
              >
                0
              </button>
              <button
                type="button"
                disabled={pinVerifying}
                onClick={handlePinDelete}
                className="h-12 rounded-xl border border-[#EDE2E9] bg-white hover:bg-[#FFFAF6] text-sm font-bold text-[#3D2C4A] cursor-pointer transition-colors"
              >
                ⌫
              </button>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => router.push('/dashboard/picker')}
                className="text-xs font-bold text-[#6E5B7A] hover:underline cursor-pointer"
              >
                Back to profiles
              </button>
              <button
                type="button"
                onClick={() => toast('To reset your PIN, request an OTP from login.', { icon: '🔑' })}
                className="text-xs font-bold text-[#A8365A] hover:underline cursor-pointer"
              >
                Forgot PIN?
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
