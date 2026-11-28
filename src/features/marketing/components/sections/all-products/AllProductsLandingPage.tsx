'use client';

import { useEffect, useMemo, useState } from 'react';
import './all-products.css';
import {
  AgeFilter,
  COMBOS,
  ComboItem,
  FormatKey,
  PRODUCTS,
  ProductItem,
} from './all-products-data';
import { AllProductsHero } from './AllProductsHero';
import { AllProductsCatalog } from './AllProductsCatalog';
import { AllProductsComparison } from './AllProductsComparison';
import { AllProductsUseCases } from './AllProductsUseCases';
import { AllProductsBundleBuilder } from './AllProductsBundleBuilder';
import { AllProductsTrustPillars } from './AllProductsTrustPillars';
import { AllProductsFAQ } from './AllProductsFAQ';
import { ShopService, Product } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';

export function AllProductsLandingPage() {
  const [formatFilter, setFormatFilter] = useState<FormatKey>('all');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [sortMode, setSortMode] = useState<0 | 1>(0);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});
  const [openLookId, setOpenLookId] = useState<string | null>(null);
  const [bundlePicks, setBundlePicks] = useState<Record<string, boolean>>({
    'aa-book': true,
    'aa-wb': true,
    hernext: true,
  });
  const [bundleAdded, setBundleAdded] = useState(false);

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const { items: cartItems, addItem, openCart } = useCartStore();

  useEffect(() => {
    let active = true;
    ShopService.getProducts()
      .then((list) => {
        if (active && Array.isArray(list)) {
          setDbProducts(list);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch live products:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  // Merge live DB products with visual card metadata
  const { liveProducts, liveCombos, dbBySlug } = useMemo(() => {
    const bySlug: Record<string, Product> = {};
    dbProducts.forEach((p) => {
      if (p.slug) bySlug[p.slug] = p;
      bySlug[p.id] = p;
    });

    const mappedProducts: ProductItem[] = PRODUCTS.map((template) => {
      const live = bySlug[template.slug];
      if (!live) return template;
      return {
        ...template,
        id: live.id,
        title: live.title,
        sub: live.subtitle || template.sub,
        price: live.price,
        detail: live.landingPageUrl || `/products/${live.slug || template.slug}`,
      };
    });

    const mappedCombos: ComboItem[] = COMBOS.map((template) => {
      const live = bySlug[template.slug];
      if (!live) return template;
      return {
        ...template,
        id: live.id,
        title: live.title,
        sub: live.subtitle || template.sub,
        price: live.price,
      };
    });

    return { liveProducts: mappedProducts, liveCombos: mappedCombos, dbBySlug: bySlug };
  }, [dbProducts]);

  const addedIds = useMemo(() => {
    const map: Record<string, boolean> = {};
    cartItems.forEach((c) => {
      map[c.productId] = true;
      map[c.slug] = true;
    });
    return map;
  }, [cartItems]);

  const handleAddToCart = (idOrSlug: string) => {
    const live =
      dbBySlug[idOrSlug] ||
      dbProducts.find((p) => p.id === idOrSlug || p.slug === idOrSlug);

    if (live) {
      addItem(live, 1);
      openCart();
      return;
    }

    // Fallback if DB hasn't responded yet
    const fallbackProd = liveProducts.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (fallbackProd) {
      addItem(
        {
          productId: fallbackProd.id,
          slug: fallbackProd.slug,
          title: fallbackProd.title,
          subtitle: fallbackProd.sub,
          type:
            fallbackProd.fmt === 'course'
              ? 'COURSE'
              : fallbackProd.fmt === 'ebook'
                ? 'EBOOK'
                : fallbackProd.kind === 'wb'
                  ? 'WORKBOOK'
                  : 'BOOK',
          format: fallbackProd.fmt === 'print' ? 'PHYSICAL' : 'DIGITAL',
          price: fallbackProd.price,
          imageUrl: fallbackProd.img,
          quantity: 1,
        },
        1
      );
      openCart();
      return;
    }

    const fallbackCombo = liveCombos.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
    if (fallbackCombo) {
      addItem(
        {
          productId: fallbackCombo.id,
          slug: fallbackCombo.slug,
          title: fallbackCombo.title,
          subtitle: fallbackCombo.sub,
          type: 'COMBO',
          format:
            fallbackCombo.slug === 'digital-starter-bundle'
              ? 'DIGITAL'
              : fallbackCombo.slug === 'print-reader-bundle'
                ? 'PHYSICAL'
                : 'HYBRID',
          price: fallbackCombo.price,
          quantity: 1,
        },
        1
      );
      openCart();
    }
  };

  const countForFormat = (f: FormatKey): number => {
    if (f === 'combo') return liveCombos.length;
    const ageOk = (age: string) => ageFilter === 'all' || ageFilter === age;
    const productCount = liveProducts.filter(
      (p) => (f === 'all' || p.fmt === f) && ageOk(p.age)
    ).length;
    const comboCount =
      f === 'all' && (ageFilter === 'all' || ageFilter === '10–14')
        ? liveCombos.length
        : 0;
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
        products={liveProducts}
        combos={liveCombos}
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
        onAddProduct={handleAddToCart}
        onReserveProduct={(id) =>
          setReservedIds((prev) => ({ ...prev, [id]: true }))
        }
        onAddCombo={handleAddToCart}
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
        onAddBundle={() => {
          setBundleAdded(true);
          handleAddToCart('complete-growth-bundle');
        }}
      />

      <AllProductsTrustPillars />

      <AllProductsFAQ />
    </div>
  );
}
