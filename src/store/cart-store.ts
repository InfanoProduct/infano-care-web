import { trackMarketing } from '@/lib/marketing-events';
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Product, ProductFormat, ProductType, BundleItem } from "@/services/shop.service";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  type: ProductType;
  format: ProductFormat;
  price: number;
  priceUS?: number | null;
  priceUK?: number | null;
  shippingIN?: number;
  shippingUS?: number;
  shippingUK?: number;
  codChargeIN?: number;
  mrp?: number | null;
  imageUrl?: string | null;
  quantity: number;
  bundleItems?: BundleItem[];
}

const FALLBACK_BUNDLE_ITEMS: Record<string, BundleItem[]> = {
  "complete-growth-bundle": [
    { slug: "the-awkward-age-book", title: "The Awkward Age Book", type: "BOOK", format: "PHYSICAL" },
    { slug: "the-awkward-age-workbook", title: "The Awkward Age Workbook", type: "WORKBOOK", format: "PHYSICAL" },
    { slug: "girlhood-hernext-foundation", title: "Girlhood: HerNext (Foundation)", type: "COURSE", format: "DIGITAL" },
  ],
  "print-reader-bundle": [
    { slug: "the-awkward-age-book", title: "The Awkward Age Book", type: "BOOK", format: "PHYSICAL" },
    { slug: "the-awkward-age-workbook", title: "The Awkward Age Workbook", type: "WORKBOOK", format: "PHYSICAL" },
  ],
  "digital-starter-bundle": [
    { slug: "the-awkward-age-ebook", title: "The Awkward Age eBook", type: "EBOOK", format: "DIGITAL" },
    { slug: "girlhood-hernext-foundation", title: "Girlhood: HerNext (Foundation)", type: "COURSE", format: "DIGITAL" },
  ],
};

export function getBundleItemsForCartItem(
  item: Pick<CartItem, "slug" | "type" | "bundleItems">
): BundleItem[] {
  if (Array.isArray(item.bundleItems) && item.bundleItems.length > 0) {
    return item.bundleItems;
  }
  if (item.type === "COMBO" && item.slug && FALLBACK_BUNDLE_ITEMS[item.slug]) {
    return FALLBACK_BUNDLE_ITEMS[item.slug];
  }
  return [];
}

export function formatProductBadgeLabel(format?: string | null): string {
  if (format === "HYBRID") return "PRINT + DIGITAL";
  if (format === "DIGITAL") return "DIGITAL";
  return "PRINT";
}

export function isItemPhysical(item: Pick<CartItem, "format" | "type" | "bundleItems">): boolean {
  if (item.format === "PHYSICAL" || item.format === "HYBRID") return true;
  if (item.type === "COMBO" && Array.isArray(item.bundleItems)) {
    return item.bundleItems.some(
      (b) => b.format === "PHYSICAL" || b.format === "HYBRID"
    );
  }
  return false;
}

export function cartRequiresShipping(items: CartItem[]): boolean {
  return items.some(isItemPhysical);
}

export function productToCartItem(product: Product, quantity = 1): CartItem {
  return {
    productId: product.id,
    slug: product.slug || product.id,
    title: product.title,
    subtitle: product.subtitle,
    type: product.type || "BOOK",
    format: product.format || "PHYSICAL",
    price: product.price,
    priceUS: product.priceUS,
    priceUK: product.priceUK,
    shippingIN: product.shippingIN,
    shippingUS: product.shippingUS,
    shippingUK: product.shippingUK,
    codChargeIN: product.codChargeIN,
    mrp: product.mrp,
    imageUrl: product.imageUrl,
    quantity,
    bundleItems: Array.isArray(product.bundleItems) ? product.bundleItems : [],
  };
}

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  addItem: (product: Product | CartItem, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  replaceCartItems: (removeIdsOrSlugs: string[], nextItem: Product | CartItem) => void;
  setSingleItemAndCheckout: (product: Product | CartItem) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,

      addItem: (productOrItem, quantity = 1) => {
        const incoming: CartItem =
          "productId" in productOrItem
            ? { ...productOrItem, quantity: Math.max(1, quantity) }
            : productToCartItem(productOrItem, Math.max(1, quantity));

        const before = get().items;
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === incoming.productId || i.slug === incoming.slug
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === existing.productId
                  ? { ...i, quantity: Math.min(50, i.quantity + incoming.quantity) }
                  : i
              ),
            };
          }
          return { items: [...state.items, incoming] };
        });
        const count = (items: CartItem[]) => items.reduce((total, item) => total + item.quantity, 0);
        if (count(get().items) > count(before)) trackMarketing('add_to_cart');
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId
              ? { ...i, quantity: Math.min(50, Math.max(1, quantity)) }
              : i
          ),
        }));
      },

      replaceCartItems: (removeIdsOrSlugs, nextProductOrItem) => {
        const removeSet = new Set(removeIdsOrSlugs);
        const incoming: CartItem =
          "productId" in nextProductOrItem
            ? { ...nextProductOrItem, quantity: Math.max(1, nextProductOrItem.quantity || 1) }
            : productToCartItem(nextProductOrItem, 1);

        set((state) => {
          const remaining = state.items.filter(
            (i) => !removeSet.has(i.productId) && !removeSet.has(i.slug)
          );
          const already = remaining.find(
            (i) => i.productId === incoming.productId || i.slug === incoming.slug
          );
          if (already) {
            return { items: remaining };
          }
          return { items: [...remaining, incoming] };
        });
      },

      setSingleItemAndCheckout: (productOrItem) => {
        const incoming: CartItem =
          "productId" in productOrItem
            ? { ...productOrItem, quantity: 1 }
            : productToCartItem(productOrItem, 1);

        const existing = get().items.find(
          (i) => i.productId === incoming.productId || i.slug === incoming.slug
        );
        if (!existing) {
          set((state) => ({ items: [...state.items, incoming] }));
        }
      },

      clearCart: () => set({ items: [] }),
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
    }),
    {
      name: "infano-cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
