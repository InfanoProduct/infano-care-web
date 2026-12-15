'use client';

import React, { Suspense } from 'react';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import { GardenShop } from '@/components/rewards/Rewards';

export default function GardenShopPage() {
  const tabs = [
    { href: '/dashboard/badges', label: 'My badges', current: false },
    { href: '/dashboard/badges?tab=shop', label: 'Garden shop', current: true },
    { href: '/dashboard/badges?tab=how', label: 'How petals work', current: false },
  ];

  return (
    <>
      <ModuleHeader code="B3" title="Garden shop" tabs={tabs} />
      <Page>
        <Suspense fallback={null}>
          <GardenShop />
        </Suspense>
      </Page>
    </>
  );
}
