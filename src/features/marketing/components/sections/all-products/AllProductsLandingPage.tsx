'use client';

import { useState } from 'react';
import './all-products.css';
import {
  AgeFilter,
  COMBOS,
  FormatKey,
  PRODUCTS,
} from './all-products-data';
import { AllProductsHero } from './AllProductsHero';
import { AllProductsCatalog } from './AllProductsCatalog';
import { AllProductsComparison } from './AllProductsComparison';
import { AllProductsUseCases } from './AllProductsUseCases';
import { AllProductsBundleBuilder } from './AllProductsBundleBuilder';
import { AllProductsTrustPillars } from './AllProductsTrustPillars';
import { AllProductsFAQ } from './AllProductsFAQ';

export function AllProductsLandingPage() {
  const [formatFilter, setFormatFilter] = useState<FormatKey>('all');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [sortMode, setSortMode] = useState<0 | 1>(0);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});
  const [openLookId, setOpenLookId] = useState<string | null>(null);
  const [bundlePicks, setBundlePicks] = useState<Record<string, boolean>>({
    'aa-book': true,
    'aa-wb': true,
    hernext: true,
  });
  const [bundleAdded, setBundleAdded] = useState(false);

  const countForFormat = (f: FormatKey): number => {
    if (f === 'combo') return COMBOS.length;
    const ageOk = (age: string) => ageFilter === 'all' || ageFilter === age;
    const productCount = PRODUCTS.filter(
      (p) => (f === 'all' || p.fmt === f) && ageOk(p.age)
    ).length;
    const comboCount =
      f === 'all' && (ageFilter === 'all' || ageFilter === '10–14') ? COMBOS.length : 0;
    return productCount + comboCount;
  };

  const counts: Record<FormatKey, number> = {
    all: countForFormat('all'),
    print: countForFormat('print'),
    ebook: countForFormat('ebook'),
    course: countForFormat('course'),
    combo: countForFormat('combo'),
  };

  return (
    <div className="sx pa2">
      <AllProductsHero
        counts={counts}
        onPickFormat={(f) => setFormatFilter(f)}
      />

      <AllProductsCatalog
        formatFilter={formatFilter}
        ageFilter={ageFilter}
        sortMode={sortMode}
        counts={counts}
        addedIds={addedIds}
        savedIds={savedIds}
        reservedIds={reservedIds}
        openLookId={openLookId}
        onSelectFormat={(f) => setFormatFilter(f)}
        onSelectAge={(a) => setAgeFilter(a)}
        onToggleSort={() => setSortMode((prev) => (prev === 1 ? 0 : 1))}
        onToggleSave={(id) =>
          setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }))
        }
        onToggleLook={(id) =>
          setOpenLookId((prev) => (prev === id ? null : id))
        }
        onAddProduct={(id) =>
          setAddedIds((prev) => ({ ...prev, [id]: true }))
        }
        onReserveProduct={(id) =>
          setReservedIds((prev) => ({ ...prev, [id]: true }))
        }
        onAddCombo={(id) =>
          setAddedIds((prev) => ({ ...prev, [id]: true }))
        }
      />

      <AllProductsComparison />

      <AllProductsUseCases />

      <AllProductsBundleBuilder
        bundlePicks={bundlePicks}
        bundleAdded={bundleAdded}
        onTogglePick={(id) => {
          setBundleAdded(false);
          setBundlePicks((prev) => ({ ...prev, [id]: !prev[id] }));
        }}
        onAddBundle={() => setBundleAdded(true)}
      />

      <AllProductsTrustPillars />

      <AllProductsFAQ />
    </div>
  );
}
