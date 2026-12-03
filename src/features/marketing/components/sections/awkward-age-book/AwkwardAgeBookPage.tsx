'use client';

import { useState } from 'react';
import { ShopService } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';
import './awkward-age-book.css';
import { SAMPLE_TABS } from './awkward-age-data';
import { AwkwardAgeHero } from './AwkwardAgeHero';
import { AwkwardAgeStandard } from './AwkwardAgeStandard';
import { AwkwardAgeQuote } from './AwkwardAgeQuote';
import { AwkwardAgeInsideBook } from './AwkwardAgeInsideBook';
import { AwkwardAgeAchieve } from './AwkwardAgeAchieve';
import { AwkwardAgeChapters } from './AwkwardAgeChapters';
import { AwkwardAgeSample } from './AwkwardAgeSample';
import { AwkwardAgeTrust } from './AwkwardAgeTrust';
import { AwkwardAgeVoices } from './AwkwardAgeVoices';
import { AwkwardAgePurchaseOptions } from './AwkwardAgePurchaseOptions';
import { AwkwardAgeFAQ } from './AwkwardAgeFAQ';
import { AwkwardAgeFinalCTA } from './AwkwardAgeFinalCTA';
import { AwkwardAgeFieldGuide } from './AwkwardAgeFieldGuide';
import { FloatingCartOfferWidget } from '../all-products/FloatingCartOfferWidget';

export function AwkwardAgeBookPage() {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [ch, setCh] = useState(0);
  const [tab, setTab] = useState(0);
  const [pg, setPg] = useState(0);
  const [vid, setVid] = useState<number | null>(null);
  const [fg, setFg] = useState(false);
  const { addItem, openCart } = useCartStore();

  const handleAddToCart = async () => {
    setAdded(true);
    const slug = fg ? 'print-reader-bundle' : 'the-awkward-age-book';
    try {
      const prod = await ShopService.getProduct(slug);
      if (prod?.id) {
        addItem(prod, qty);
        openCart();
        return;
      }
    } catch {
      // Fallback if API unavailable
    }
    addItem(
      fg
        ? {
            productId: 'combo-print-reader-bundle',
            slug: 'print-reader-bundle',
            title: 'Print Reader Bundle',
            subtitle: 'The Awkward Age Book + The Awkward Age Workbook',
            type: 'COMBO',
            format: 'PHYSICAL',
            price: 799,
            imageUrl: '/all-products-template/img/cover-aa.webp',
            quantity: qty,
          }
        : {
            productId: 'prod-the-awkward-age-book',
            slug: 'the-awkward-age-book',
            title: 'The Awkward Age Book',
            subtitle: "Gigi's 230-page illustrated paperback guide",
            type: 'BOOK',
            format: 'PHYSICAL',
            price: 499,
            imageUrl: '/all-products-template/img/cover-aa.webp',
            quantity: qty,
          },
      qty
    );
    openCart();
  };

  const maxPg = Math.max(0, Math.ceil(SAMPLE_TABS[tab][1] / 2) - 1);

  return (
    <div className="sx bk">
      <AwkwardAgeHero
        qty={qty}
        added={added}
        fg={fg}
        onLess={() => setQty((prev) => Math.max(1, prev - 1))}
        onMore={() => setQty((prev) => Math.min(9, prev + 1))}
        onToggleFg={() => setFg((prev) => !prev)}
        onAdd={handleAddToCart}
      />

      <AwkwardAgeStandard />

      <AwkwardAgeQuote />

      <AwkwardAgeInsideBook />

      <AwkwardAgeAchieve />

      <AwkwardAgeChapters
        ch={ch}
        fg={fg}
        onSelectCh={(idx) => setCh(idx)}
        onPrevCh={() => setCh((prev) => (prev + 8) % 9)}
        onNextCh={() => setCh((prev) => (prev + 1) % 9)}
        onToggleFg={() => setFg((prev) => !prev)}
      />

      <AwkwardAgeSample
        tab={tab}
        pg={pg}
        onSelectTab={(nextTab) => {
          setTab(nextTab);
          setPg(0);
        }}
        onPrevPg={() => setPg((prev) => Math.max(0, prev - 1))}
        onNextPg={() => setPg((prev) => Math.min(maxPg, prev + 1))}
      />

      <AwkwardAgeTrust />

      <AwkwardAgeVoices
        vid={vid}
        onToggleVid={(idx) => setVid((prev) => (prev === idx ? null : idx))}
      />

      <AwkwardAgePurchaseOptions />

      <AwkwardAgeFAQ />

      <AwkwardAgeFinalCTA />

      <AwkwardAgeFieldGuide
        fg={fg}
        qty={qty}
        onToggleFg={() => setFg((prev) => !prev)}
      />

      <FloatingCartOfferWidget
        offer={{
          badgeText: fg ? 'Book + Field Guide' : '50% off · Paperback',
          title: fg ? 'Print Reader Bundle' : 'The Awkward Age Book',
          ctaLabel: `Add · ${fg ? '₹799' : '₹499'}`,
          images: [
            {
              src: '/all-products-template/img/cover-aa.webp',
              alt: 'The Awkward Age Book',
            },
          ],
          onAdd: handleAddToCart,
        }}
      />
    </div>
  );
}
