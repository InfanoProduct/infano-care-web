'use client';

import { useEffect } from 'react';
import { useRegion } from '@/hooks/use-region';
import { isAnalyticsEnabled } from '@/components/common/Analytics';
import { AwkwardAgeBookPage } from '@/features/marketing/components/sections/awkward-age-book/AwkwardAgeBookPage';

export function TheBookClient() {
  const { currencyCode, bookPrice } = useRegion();

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      const windowObj = window as unknown as { dataLayer?: unknown[] };
      windowObj.dataLayer = windowObj.dataLayer || [];
      if (isAnalyticsEnabled()) {
        windowObj.dataLayer.push({ ecommerce: null });
        windowObj.dataLayer.push({
          event: 'view_item',
          ecommerce: {
            currency: currencyCode,
            value: bookPrice,
            items: [
              {
                item_id: 'gigi-the-awkward-age',
                item_name: 'Gigi — The Awkward Age',
                price: bookPrice,
                item_category: 'Book',
                quantity: 1,
              },
            ],
          },
        });
      }
    }
  }, [currencyCode, bookPrice]);

  return <AwkwardAgeBookPage />;
}
