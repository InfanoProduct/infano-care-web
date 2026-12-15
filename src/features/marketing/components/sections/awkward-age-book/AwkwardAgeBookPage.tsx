'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { ShopService } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';
import { useShopProducts, formatInrLive } from '@/hooks/use-shop-products';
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
  const [fg, setFg] = useState(true);
  const { addItem, openCart } = useCartStore();
  const { getProduct, getPrice, getMrp } = useShopProducts();

  const bookPrice = getPrice('the-awkward-age-book');
  const bookMrp = getMrp('the-awkward-age-book');
  const wbPrice = getPrice('the-awkward-age-workbook');
  const bundlePrice = getPrice('print-reader-bundle');
  const activeUnitPrice = fg ? bundlePrice : bookPrice;

  const handleAddToCart = async () => {
    setAdded(true);
    const slug = fg ? 'print-reader-bundle' : 'the-awkward-age-book';
    const cached = getProduct(slug);
    if (cached?.id) {
      addItem(cached, qty);
      openCart();
      return;
    }
    try {
      const prod = await ShopService.getProduct(slug);
      if (prod?.id) {
        addItem(prod, qty);
        openCart();
        return;
      }
    } catch {
      // handled below
    }
    toast.error('Unable to load product pricing right now. Please try again.');
  };

  const maxPg = Math.max(0, Math.ceil(SAMPLE_TABS[tab][1] / 2) - 1);

  return (
    <div className="sx bk">
      <AwkwardAgeHero
        qty={qty}
        added={added}
        fg={fg}
        bookPrice={bookPrice}
        bookMrp={bookMrp}
        wbPrice={wbPrice}
        bundlePrice={bundlePrice}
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
        bookPrice={bookPrice}
        wbPrice={wbPrice}
        bundlePrice={bundlePrice}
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

      <AwkwardAgePurchaseOptions bookPrice={bookPrice} />

      <AwkwardAgeFAQ />

      <AwkwardAgeFinalCTA bookPrice={bookPrice} bookMrp={bookMrp} />

      <AwkwardAgeFieldGuide
        fg={fg}
        qty={qty}
        bookPrice={bookPrice}
        wbPrice={wbPrice}
        bundlePrice={bundlePrice}
        onToggleFg={() => setFg((prev) => !prev)}
      />

      <FloatingCartOfferWidget
        offer={{
          badgeText: fg ? 'Book + Field Guide' : 'Launch offer · Paperback',
          title: fg ? 'Paperback Reader Bundle' : 'The Awkward Age Book',
          ctaLabel: activeUnitPrice !== null ? `Add · ${formatInrLive(activeUnitPrice)}` : 'Add to cart',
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
