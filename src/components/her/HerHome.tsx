'use client';

import { useFamily } from '@/components/shell/family-context';
import { HerHeader } from './home/HerHeader';
import { HerContinueHero } from './home/HerContinueHero';
import { HerGardenAndCert } from './home/HerGardenAndCert';
import { HerTodaySparks } from './home/HerTodaySparks';
import { HerExploreWishes } from './home/HerExploreWishes';
import { HerBadgesPreview } from './home/HerBadgesPreview';

export function HerHome() {
  const { kid } = useFamily();
  return (
    <div className="flex flex-col gap-5">
      <HerHeader />
      <HerContinueHero />
      <HerGardenAndCert />
      <HerTodaySparks key={kid.id} />
      <HerExploreWishes />
      <HerBadgesPreview />
    </div>
  );
}
