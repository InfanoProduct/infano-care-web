'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ShopService, type Product } from '@/services/shop.service';
import { useCartStore } from '@/store/cart-store';
import { apiClient } from '@/lib/api-client';
import { FloatingCartOfferWidget } from '../all-products/FloatingCartOfferWidget';
import {
  FALLBACK_STAGE_PRODUCTS,
  IMG_BASE,
  PARENT_CATALOG,
  type ParentCatalogItem,
} from './parents-data';
import { ParentsShopHero } from './ParentsShopHero';
import { ParentsAgeSelector } from './ParentsAgeSelector';
import { ParentsMostLoved } from './ParentsMostLoved';
import { ParentsBoxContents } from './ParentsBoxContents';
import { ParentsTrustPromises } from './ParentsTrustPromises';
import { ParentsReviews } from './ParentsReviews';
import { ParentsShopFAQ } from './ParentsShopFAQ';
import './parents.css';

function toFallbackCartItem(item: ParentCatalogItem) {
  return {
    productId: `parent-${item.id}`,
    slug: item.backendSlug ?? item.id,
    title: item.title,
    subtitle: item.sub,
    type: (item.digital ? 'EBOOK' : 'COMBO') as 'EBOOK' | 'COMBO',
    format: (item.digital ? 'DIGITAL' : 'PHYSICAL') as 'DIGITAL' | 'PHYSICAL',
    price: item.price,
    imageUrl: item.covers?.[0]?.img,
    quantity: 1,
  };
}

interface ParentsLandingPageProps {
  initialProducts?: Product[];
}

export function ParentsLandingPage({ initialProducts }: ParentsLandingPageProps = {}) {
  const { items: cartItems, addItem, openCart } = useCartStore();
  const [backendProducts, setBackendProducts] = useState<Product[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : []
  );
  const [reservedIds, setReservedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      ShopService.seedProductsCache(initialProducts);
    }
    let active = true;
    ShopService.getProducts()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res) && res.length > 0) {
          setBackendProducts(res);
        }
      })
      .catch(() => {
        // Keep initialProducts / FALLBACK_STAGE_PRODUCTS if offline
      });
    return () => {
      active = false;
    };
  }, [initialProducts]);

  const backendBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of backendProducts) {
      if (p.slug) map.set(p.slug, p);
    }
    return map;
  }, [backendProducts]);

  const addedIds = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const c of cartItems) {
      map[c.productId] = true;
      map[c.slug] = true;
    }
    for (const [key, val] of Object.entries(PARENT_CATALOG)) {
      if (val.backendSlug && map[val.backendSlug]) {
        map[key] = true;
      }
      if (map[`parent-${key}`]) {
        map[key] = true;
      }
    }
    return map;
  }, [cartItems]);

  const getCatalogItem = useCallback(
    (id: string): ParentCatalogItem => {
      const base = PARENT_CATALOG[id] ?? PARENT_CATALOG['gigi-set'];
      if (!base.backendSlug) return base;
      const live = backendBySlug.get(base.backendSlug);
      if (!live) return base;

      return {
        ...base,
        title: live.title || base.title,
        sub: live.subtitle || base.sub,
        price: Number.isFinite(live.price) && live.price > 0 ? live.price : base.price,
        sep: live.mrp && Number.isFinite(live.mrp) ? live.mrp : base.sep,
      };
    },
    [backendBySlug]
  );

  const handleAdd = useCallback(
    (item: ParentCatalogItem) => {
      const live = item.backendSlug ? backendBySlug.get(item.backendSlug) : undefined;
      addItem(live ?? toFallbackCartItem(item), 1);
      openCart();
    },
    [addItem, backendBySlug, openCart]
  );

  const handleReserve = useCallback(async (item: ParentCatalogItem, phone: string) => {
    try {
      await apiClient.post('/enquiry/submit', {
        type: 'parent_preorder',
        phone: `+91${phone}`,
        details: `Pre-order reservation for ${item.title} (${item.id})`,
      });
    } catch {
      // Keep optimistic confirmation even if backend enquiry endpoint is temporarily unavailable
    }
    setReservedIds((prev) => ({ ...prev, [item.id]: true }));
  }, []);

  const handleAddProduct = useCallback(
    (product: Product) => {
      addItem(product, 1);
      openCart();
    },
    [addItem, openCart]
  );

  const handleReserveById = useCallback(async (id: string, title: string, phone: string) => {
    try {
      await apiClient.post('/enquiry/submit', {
        type: 'parent_preorder',
        phone: `+91${phone}`,
        details: `Pre-order reservation for ${title} (${id})`,
      });
    } catch {
      // Keep optimistic confirmation even if backend enquiry endpoint is temporarily unavailable
    }
    setReservedIds((prev) => ({ ...prev, [id]: true }));
  }, []);

  const widgetOffer = useMemo(() => {
    const bundle = getCatalogItem('gigi-set');
    return {
      badgeText: 'MOST LOVED BUNDLE',
      title: `Starter Set · ₹${bundle.price}`,
      ctaLabel: 'Add Set',
      images: [
        { src: `${IMG_BASE}/cover-aa.webp`, alt: 'Gigi & Her Changing Body' },
        { src: `${IMG_BASE}/cover-fg.webp`, alt: 'Gigi Field Guide' },
      ],
      onAdd: () => handleAdd(bundle),
    };
  }, [getCatalogItem, handleAdd]);

  return (
    <div className="ps-wrap bg-[#FFFBF8] text-[#2E2240] antialiased">
      <main>
        <ParentsShopHero />
        <Suspense fallback={null}>
          <ParentsAgeSelector
            backendProducts={backendProducts}
            addedIds={addedIds}
            reservedIds={reservedIds}
            onAddProduct={handleAddProduct}
            onReserveItem={handleReserveById}
            onOpenCart={openCart}
          />
        </Suspense>
        <ParentsMostLoved
          addedIds={addedIds}
          reservedIds={reservedIds}
          onAdd={handleAdd}
          onReserve={handleReserve}
          onOpenCart={openCart}
          getCatalogItem={getCatalogItem}
        />
        <ParentsBoxContents />
        <ParentsTrustPromises />
        <ParentsReviews />
        <ParentsShopFAQ />
      </main>

      <FloatingCartOfferWidget offer={widgetOffer} />
    </div>
  );
}
