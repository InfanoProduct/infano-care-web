'use client';

import { HerHeader } from './home/HerHeader';
import { HerContinueHero } from './home/HerContinueHero';
import { HerGardenAndCert } from './home/HerGardenAndCert';
import { HerTodaySparks } from './home/HerTodaySparks';
import { HerExploreWishes } from './home/HerExploreWishes';
import { HerBadgesPreview } from './home/HerBadgesPreview';

export function HerHome() {
  return (
    <div className="flex flex-col gap-5">
      <HerHeader />
      <HerContinueHero />
      <HerGardenAndCert />
      <HerTodaySparks />
      <HerExploreWishes />
      <HerBadgesPreview />
    </div>
  );
}
