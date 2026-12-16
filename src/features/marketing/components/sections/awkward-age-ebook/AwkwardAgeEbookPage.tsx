'use client';

import { useState } from 'react';
import './awkward-age-ebook.css';
import { useShopProducts } from '@/hooks/use-shop-products';
import { MYTH_QUESTIONS, SCENARIOS, SORT_ITEMS } from './awkward-age-ebook-data';
import { EbookHero } from './EbookHero';
import { EbookSteps } from './EbookSteps';
import { EbookInteractiveTry } from './EbookInteractiveTry';
import { EbookWhatsInside } from './EbookWhatsInside';
import { EbookChoosePlan } from './EbookChoosePlan';
import { EbookFAQ } from './EbookFAQ';
import { EbookStickyBar } from './EbookStickyBar';

export function AwkwardAgeEbookPage() {
  const [opt, setOpt] = useState(0);
  const [act, setAct] = useState(0);
  const [mi, setMi] = useState(0);
  const [ma, setMa] = useState<'myth' | 'fact' | null>(null);
  const [kit, setKit] = useState<Record<number, boolean>>({});
  const [sortDone, setSortDone] = useState(false);
  const [mood, setMood] = useState<number | null>(null);
  const [moodNote, setMoodNote] = useState('Today I felt this because…');
  const [si, setSi] = useState(0);
  const [sa, setSa] = useState<number | null>(null);
  const [stars, setStars] = useState(0);
  const { getPrice } = useShopProducts();

  const ebookPrice = getPrice('the-awkward-age-ebook');
  const coursePrice = getPrice('girlhood-hernext-foundation');
  const bundlePrice = getPrice('digital-starter-bundle');

  const handleAnswerMyth = (choice: 'myth' | 'fact') => {
    if (ma !== null) return;
    setMa(choice);
    if (MYTH_QUESTIONS[mi][1] === choice) {
      setStars((prev) => prev + 10);
    }
  };

  const handleCheckSort = () => {
    const rightCount = SORT_ITEMS.filter((x, i) => x[1] === !!kit[i]).length;
    if (!sortDone && rightCount === 6) {
      setStars((prev) => prev + 15);
    }
    setSortDone(true);
  };

  const handleSelectMood = (idx: number) => {
    if (mood === null) {
      setStars((prev) => prev + 5);
    }
    setMood(idx);
  };

  const handleSelectScenarioOpt = (idx: number) => {
    if (sa !== null) return;
    setSa(idx);
    if (SCENARIOS[si][1][idx][2]) {
      setStars((prev) => prev + 10);
    }
  };

  return (
    <div className="sx eb">
      <EbookHero
        opt={opt}
        onSelectOpt={setOpt}
        ebookPrice={ebookPrice}
        coursePrice={coursePrice}
        bundlePrice={bundlePrice}
      />

      <EbookSteps />

      <EbookInteractiveTry
        act={act}
        mi={mi}
        ma={ma}
        kit={kit}
        sortDone={sortDone}
        mood={mood}
        moodNote={moodNote}
        si={si}
        sa={sa}
        stars={stars}
        onSelectAct={setAct}
        onAnswerMyth={handleAnswerMyth}
        onNextMyth={() => {
          setMi((prev) => (prev + 1) % 3);
          setMa(null);
        }}
        onToggleKit={(idx) => {
          setKit((prev) => ({ ...prev, [idx]: !prev[idx] }));
          setSortDone(false);
        }}
        onCheckSort={handleCheckSort}
        onSelectMood={handleSelectMood}
        onChangeMoodNote={setMoodNote}
        onSelectScenarioOpt={handleSelectScenarioOpt}
        onNextScenario={() => {
          setSi((prev) => (prev + 1) % 2);
          setSa(null);
        }}
      />

      <EbookWhatsInside />

      <EbookChoosePlan
        opt={opt}
        onSelectOpt={setOpt}
        ebookPrice={ebookPrice}
        coursePrice={coursePrice}
        bundlePrice={bundlePrice}
      />

      <EbookFAQ />

      <EbookStickyBar
        opt={opt}
        ebookPrice={ebookPrice}
        bundlePrice={bundlePrice}
      />
    </div>
  );
}
