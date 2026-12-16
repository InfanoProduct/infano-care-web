'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShopService, type Product } from '@/services/shop.service';
import { CATALOG_TO_SHOP_SLUG } from '@/lib/catalog';

export const SHOP_PRODUCTS_QUERY_KEY = ['shop-products'] as const;

export function useShopProducts() {
  const query = useQuery<Product[]>({
    queryKey: SHOP_PRODUCTS_QUERY_KEY,
    queryFn: async () => {
      const res = await ShopService.getProducts();
      return Array.isArray(res) ? res : [];
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });

  const products = query.data ?? [];

  const bySlug = useMemo(() => {
    const map: Record<string, Product> = {};
    for (const p of products) {
      if (p.slug) map[p.slug] = p;
    }
    return map;
  }, [products]);

  const SLUG_ALIASES: Record<string, string> = {
    'girlhood-hernext': 'girlhood-hernext-foundation',
  };

  const getProduct = (slug: string): Product | null =>
    bySlug[slug] ?? (SLUG_ALIASES[slug] ? bySlug[SLUG_ALIASES[slug]] : undefined) ?? null;
  const getPrice = (slug: string): number | null => {
    const p = getProduct(slug);
    return typeof p?.price === 'number' && Number.isFinite(p.price) ? p.price : null;
  };
  const getMrp = (slug: string): number | null => {
    const p = getProduct(slug);
    return typeof p?.mrp === 'number' && Number.isFinite(p.mrp) ? p.mrp : null;
  };

  return {
    products,
    bySlug,
    getProduct,
    getPrice,
    getMrp,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export function formatInrLive(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function useCatalogProducts() {
  const { bySlug, isLoading, isError } = useShopProducts();
  const getCatalogProduct = (key: string) => bySlug[CATALOG_TO_SHOP_SLUG[key]] ?? null;
  const prices: Partial<Record<string, number>> = {};
  for (const key of Object.keys(CATALOG_TO_SHOP_SLUG)) {
    const price = getCatalogProduct(key)?.price;
    if (typeof price === 'number' && Number.isFinite(price)) prices[key] = price;
  }
  return { getCatalogProduct, prices, isLoading, isError };
}
