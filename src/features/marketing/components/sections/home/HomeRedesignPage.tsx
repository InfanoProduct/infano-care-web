import './home-redesign.css';
import { HomeHeroSection } from './HomeHeroSection';
import { HomeMarqueeSection } from './HomeMarqueeSection';
import { HomeChapterOneSection } from './HomeChapterOneSection';
import { HomeChapterTwoStagesSection } from './HomeChapterTwoStagesSection';
import { HomeChapterThreeBentoSection } from './HomeChapterThreeBentoSection';
import { HomeChapterFourGigiSection } from './HomeChapterFourGigiSection';
import { HomeChapterFiveTwoSidesSection } from './HomeChapterFiveTwoSidesSection';
import { HomeChapterSixSchoolsSection } from './HomeChapterSixSchoolsSection';
import { HomeChapterSevenTrustSection } from './HomeChapterSevenTrustSection';
import { HomeChapterEightVoicesSection } from './HomeChapterEightVoicesSection';
import { HomeChapterNineCommunitySection } from './HomeChapterNineCommunitySection';
import { HomeSpotlightSection } from './HomeSpotlightSection';
import { HomeFinalCtaSection } from './HomeFinalCtaSection';

export function HomeRedesignPage() {
  return (
    <div className="infano-home">
      <HomeHeroSection />
      <HomeMarqueeSection />
      <HomeChapterOneSection />
      <HomeChapterTwoStagesSection />
      <HomeChapterThreeBentoSection />
      <HomeChapterFourGigiSection />
      <HomeChapterFiveTwoSidesSection />
      <HomeChapterSixSchoolsSection />
      <HomeChapterSevenTrustSection />
      <HomeChapterEightVoicesSection />
      <HomeChapterNineCommunitySection />
      <HomeSpotlightSection />
      <HomeFinalCtaSection />
    </div>
  );
}
