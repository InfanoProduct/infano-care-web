'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import './mbb-promo.css';
import { MbbHero } from './MbbHero';
import { MbbCrewSection } from './MbbCrewSection';
import { MbbBraveMap } from './MbbBraveMap';
import { MbbPlaySection } from './MbbPlaySection';
import { MbbParentsAndBuy } from './MbbParentsAndBuy';
import { FloatingCartOfferWidget } from '@/features/marketing/components/sections/all-products/FloatingCartOfferWidget';
import { ShopService, type Product } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';
import { useRegion } from '@/hooks/use-region';

const PRODUCT_SLUG = 'my-body-my-bubble-ebook';
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Fraunces:opsz,wght@9..144,800;9..144,900&family=Noto+Sans:wght@400;500;600;700;800;900&family=Caveat:wght@600;700&display=swap';

export function MbbPromoPage() {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const { getLocalizedLink } = useRegion();
  const [product, setProduct] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!document.querySelector('link[data-mbb-promo-fonts]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = FONTS_HREF;
      link.dataset.mbbPromoFonts = '';
      document.head.appendChild(link);
    }

    let active = true;
    ShopService.getProduct(PRODUCT_SLUG)
      .then((res) => {
        if (active && res?.id) setProduct(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const price = typeof product?.price === 'number' ? product.price : null;
  const mrp = typeof product?.mrp === 'number' ? product.mrp : null;

  const handleBuy = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const target = product ?? (await ShopService.getProduct(PRODUCT_SLUG).catch(() => null));
      if (target?.id) {
        addItem(target, 1);
      }
      router.push(getLocalizedLink(`/checkout?product=${PRODUCT_SLUG}`));
    } finally {
      setBusy(false);
    }
  };

  const handleAddToCart = async () => {
    const target = product ?? (await ShopService.getProduct(PRODUCT_SLUG).catch(() => null));
    if (target?.id) {
      addItem(target, 1);
      openCart();
    } else {
      router.push(getLocalizedLink(`/checkout?product=${PRODUCT_SLUG}`));
    }
  };

  return (
    <div
      className="mb relative min-h-full w-full overflow-x-hidden bg-[#FFFAF6] text-[#3D2C4A]"
      style={{
        containerType: 'inline-size',
        fontFamily: "'Noto Sans', system-ui, sans-serif",
        fontSize: '17px',
        lineHeight: 1.6,
      }}
    >
      <MbbHero price={price} mrp={mrp} busy={busy} onBuy={handleBuy} />
      <MbbCrewSection />
      <MbbBraveMap />
      <MbbPlaySection />
      <MbbParentsAndBuy price={price} mrp={mrp} busy={busy} onBuy={handleBuy} />
      <FloatingCartOfferWidget
        offer={{
          badgeText: price !== null ? `Launch offer · ₹${price}` : 'Launch offer',
          title: 'My Body, My Bubble eBook',
          ctaLabel: price !== null ? `Add · ₹${price}` : 'Add to cart',
          images: [{ src: '/my-body-my-bubble/promo/assets/ea67e7362e48b1404a7df317e1149139.webp', alt: 'My Body, My Bubble eBook' }],
          onAdd: handleAddToCart,
        }}
      />
    </div>
  );
}
