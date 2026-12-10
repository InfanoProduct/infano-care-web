'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { dashboardPathname } from '@/lib/dashboard-routes';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import {
  BadgeDetail,
  HowPetalsWork,
  Shelves,
  Wallet,
} from '@/components/rewards/Rewards';

function BadgesInner() {
  const path = dashboardPathname(usePathname());
  const detail = /^\/dashboard\/badges\/detail\/([^/]+)$/.exec(path);
  const tab = detail ? 'detail' : path.endsWith('/how-petals-work') ? 'how' : 'shelf';
  const badge = detail ? decodeURIComponent(detail[1]) : undefined;

  const tabs = [
    { href: '/dashboard/badges', label: 'My badges', current: tab === 'shelf' || tab === 'detail' },
    { href: '/dashboard/badges/shop', label: 'Garden shop', current: false },
    { href: '/dashboard/badges/how-petals-work', label: 'How petals work', current: tab === 'how' },
  ];

  return (
    <>
      <ModuleHeader code="B1–B4" title="Badges & garden" tabs={tabs} />
      <Page>
        {tab === 'how' ? (
          <HowPetalsWork />
        ) : tab === 'detail' ? (
          <BadgeDetail id={badge} />
        ) : (
          <>
            <Wallet />
            <Shelves />
          </>
        )}
      </Page>
    </>
  );
}

export default function BadgesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF8F1]" />}>
      <BadgesInner />
    </Suspense>
  );
}
