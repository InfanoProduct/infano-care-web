'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { clearParentGrant, readParentGrant } from '@/lib/parent-access';
import { dashboardPathname, getDashboardRedirect, isParentDashboardPath } from '@/lib/dashboard-routes';
import { OnboardingService } from '@/services/onboarding.service';
import { DashboardShell } from './DashboardShell';
import { ParentAccessGate } from './ParentAccessGate';

const familyPages = new Set(['journey', 'reading-space', 'badges', 'diary', 'journal', 'meet-gigi', 'courses']);

export function DashboardFrame({ children }: { children: ReactNode }) {
  const path = dashboardPathname(usePathname());
  const query = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { activeProfile, learners, selectedLearnerId, setActiveProfile, user } = useAuthStore();
  const parent = isParentDashboardPath(path);
  const wasParent = useRef(parent);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const sections = path.split('/');
  const useShell = parent || (path === '/dashboard' && activeProfile?.type === 'DAUGHTER') ||
    (familyPages.has(sections[2]) && (sections.length === 3 || sections[4] === 'chapters' || ['badges', 'diary', 'journal'].includes(sections[2])));
  const selectedLearner = learners.find((learner) => learner.id === selectedLearnerId);
  const requestedHer = query.get('space') === 'her' && path === '/dashboard';
  const privatePage = sections[2] === 'diary' || sections[2] === 'journal';
  const needsProfile = !parent && (privatePage && activeProfile?.type !== 'DAUGHTER' ||
    (path === '/dashboard' || useShell) && learners.length > 1 && !selectedLearner);
  const redirect = getDashboardRedirect(path, new URLSearchParams(query.toString())) ||
    (requestedHer ? (selectedLearner ? '/dashboard' : '/dashboard/picker') : null) ||
    (needsProfile ? '/dashboard/picker' : null) ||
    (path === '/dashboard' && user && user.role !== 'EXPERT' && user.role !== 'ADMIN' && (activeProfile?.type === 'PARENT' || (user.role !== 'PEER' && !activeProfile && learners.length === 0)) ? '/dashboard/parent' : null);

  useEffect(() => {
    if (requestedHer && selectedLearner) setActiveProfile({ type: 'DAUGHTER', learner: selectedLearner });
    if (redirect) router.replace(redirect);
  }, [redirect, requestedHer, router, selectedLearner, setActiveProfile]);

  useEffect(() => {
    const leavingParent = wasParent.current && !parent;
    wasParent.current = parent;
    if (!leavingParent) return;

    if (selectedLearner && path !== '/dashboard/picker' && path !== '/dashboard') {
      setActiveProfile({ type: 'DAUGHTER', learner: selectedLearner });
    }
    const grant = readParentGrant(user?.id);
    if (grant && !grant.remember) {
      clearParentGrant();
      void OnboardingService.leaveParentSpace(grant.token).catch(() => {});
    }
    queryClient.removeQueries({ queryKey: ['parent-orders-summary'] });
    queryClient.removeQueries({ queryKey: ['parent-settings'] });
  }, [parent, path, queryClient, selectedLearner, setActiveProfile, user?.id]);

  if (redirect) return <div className="min-h-screen bg-paper" />;

  if (!useShell) return children;
  return (
    <ParentAccessGate key={user?.id} required={parent}>
      <DashboardShell collapsed={railCollapsed} setCollapsed={setRailCollapsed}>
        <Fragment key={selectedLearnerId}>{children}</Fragment>
      </DashboardShell>
    </ParentAccessGate>
  );
}
