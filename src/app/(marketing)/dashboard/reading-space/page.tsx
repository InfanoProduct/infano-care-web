'use client';

import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import { LibraryStatsHeader } from '@/components/her/library/LibraryStatsHeader';
import { LibraryFeaturedCard } from '@/components/her/library/LibraryFeaturedCard';
import { LibraryShelfGrid } from '@/components/her/library/LibraryShelfGrid';
import { LibraryWishesAndTip } from '@/components/her/library/LibraryWishesAndTip';

export default function ReadingSpacePage() {
  return (
    <>
      <ModuleHeader code="LIBRARY" title="Library" />
      <Page>
        <LibraryStatsHeader />
        <LibraryFeaturedCard />
        <LibraryShelfGrid />
        <LibraryWishesAndTip />
      </Page>
    </>
  );
}
