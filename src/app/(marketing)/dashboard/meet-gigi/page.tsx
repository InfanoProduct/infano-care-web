'use client';

import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';
import { MeetGigi } from '@/components/her/MeetGigi';

export default function MeetGigiPage() {
  return (
    <>
      <ModuleHeader code="L1" title="Meet Gigi" />
      <Page>
        <MeetGigi />
      </Page>
    </>
  );
}
