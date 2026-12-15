'use client';

import { Page } from '@/components/shell/ModuleHeader';
import { HerHome } from '@/components/her/HerHome';
import { useFamily } from '@/providers/family-context';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';
import Link from 'next/link';

export function HerBloomGarden() {
  const family = useFamily();
  return (
    <Page>
      {family.loading ? <SectionSkeleton variant="hero" /> : family.error ? (
        <div role="alert">Her garden couldn’t load. <button type="button" className="btn" onClick={() => void family.refresh()}>Try again</button></div>
      ) : family.activeChild ? <HerHome /> : (
        <div className="card"><p>Choose a learner to open her garden.</p><Link className="btn mt-3" href="/dashboard/picker">Choose a profile</Link></div>
      )}
    </Page>
  );
}
