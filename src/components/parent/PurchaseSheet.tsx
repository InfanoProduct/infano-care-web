'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { BUNDLES, CATALOG_TO_SHOP_SLUG, PRODUCTS, inr, offers, type ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Cover, Icon, ICONS } from '@/components/ui/primitives';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import { ShopService } from '@/services/shop.service';
import { openRazorpayCheckout } from '@/lib/razorpay-checkout';
import { parentOrdersSummaryQueryKey } from '@/hooks/use-parent-space-data';
import { dashboardOverviewQueryKey } from '@/hooks/use-dashboard-data';
import { useCatalogProducts } from '@/hooks/use-shop-products';

/** In-account purchase: instant Razorpay for digital items, /checkout for physical items. */
export function PurchaseSheet() {
  const f = useFamily();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const { addItem, openCart } = useCartStore();
  const [busyAction, setBusyAction] = useState<'cart' | 'checkout' | null>(null);
  const { getCatalogProduct, prices } = useCatalogProducts();
  const s = f.sheet;
  if (!s) return null;
  const product = PRODUCTS[s.id as ProductKey];
  const bundle = BUNDLES.find((b) => b.id === s.id);
  const offer = bundle ? offers(f.owned, f.kid.ageBand, prices).find((o) => o.id === bundle.id) : null;
  const items: ProductKey[] = product ? [product.key] : bundle?.items || [];
  const missing = items.filter((k) => !f.has(k));
  const price = prices[s.id] ?? (product ? product.price : bundle?.price || 0);
  const credit = offer?.credit || 0;
  const payNow = product ? price : offer?.pay ?? price;
  const print = missing.some((k) => PRODUCTS[k].kind === 'print');
  const shopSlug = CATALOG_TO_SHOP_SLUG[s.id] || s.id;
  const canInstantDigitalCheckout = Boolean(!print && user?.id);

  const ensureInCart = async () => {
    const dbProduct = await ShopService.getProduct(shopSlug);
    if (dbProduct?.id) {
      addItem(dbProduct, 1);
      return dbProduct;
    }
    return null;
  };

  const handleAddToCart = async () => {
    if (busyAction) return;
    setBusyAction('cart');
    try {
      const added = await ensureInCart();
      if (!added) {
        toast.error('Could not find this product in shop.');
        return;
      }
      toast.success('Added to cart');
      f.closePurchase();
      openCart();
    } catch {
      toast.error('Could not add item to cart. Please try again.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleInstantDigitalPay = async () => {
    if (busyAction || !user?.id) return;
    setBusyAction('checkout');
    try {
      const dbProduct = await ShopService.getProduct(shopSlug);
      if (!dbProduct?.id) {
        toast.error('Could not load product details. Opening checkout instead.');
        f.closePurchase();
        router.push(`/checkout?product=${encodeURIComponent(shopSlug)}`);
        return;
      }

      const displayName = user.profile?.displayName || user.username || 'Parent';
      const orderRes = await ShopService.createOrder({
        userId: user.id,
        guestName: displayName,
        guestEmail: user.email || undefined,
        guestPhone: user.phone || undefined,
        paymentMethod: 'ONLINE',
        items: [{ productId: dbProduct.id, bookId: dbProduct.id, quantity: 1 }],
        currency: 'INR',
        country: 'IN',
      });

      await openRazorpayCheckout({
        orderRes,
        description: dbProduct.title,
        prefill: {
          name: displayName,
          email: user.email || undefined,
          contact: user.phone || undefined,
        },
        onSuccess: async () => {
          try {
            queryClient.invalidateQueries({ queryKey: parentOrdersSummaryQueryKey(user.id) });
            queryClient.invalidateQueries({ queryKey: dashboardOverviewQueryKey(user.id) });
            queryClient.invalidateQueries({ queryKey: ['ebooks-library'] });
            await f.refresh();
            f.pay();
          } finally {
            setBusyAction(null);
          }
        },
        onError: (message) => {
          toast.error(message);
          setBusyAction(null);
        },
        onDismiss: () => setBusyAction(null),
      });
    } catch (err: any) {
      toast.error(err?.message || 'Unable to start payment. Please try again.');
      setBusyAction(null);
    }
  };

  const handleProceedToCheckout = async () => {
    if (canInstantDigitalCheckout) {
      await handleInstantDigitalPay();
      return;
    }
    if (busyAction) return;
    setBusyAction('checkout');
    try {
      await ensureInCart().catch(() => null);
      f.closePurchase();
      router.push(`/checkout?product=${encodeURIComponent(shopSlug)}`);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" role="dialog" aria-label="Complete purchase">
      <div className="w-full max-w-[480px] animate-up rounded-t-[28px] bg-white p-6 sm:rounded-[28px]">
        {s.step === 'done' ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-mint text-mint-ink"><Icon d={ICONS.check} size={30} width={3} /></span>
            <h2 className="h-display text-2xl">{print ? 'Order placed!' : `It’s in ${f.kid.name}’s space now`}</h2>
            <p className="text-muted">{print ? 'Paperback books ship in 6–7 days. Track them under Orders & billing.' : 'She’ll see it the next time she opens her garden.'}</p>
            <div className="flex gap-2">
              <button type="button" className="btn-ghost" onClick={f.closePurchase}>Close</button>
              {!print && <Link href={missing.includes('course') ? '/dashboard/journey' : '/dashboard/reading-space'} className="btn" onClick={f.closePurchase}>Open her space</Link>}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="h-display text-2xl">{getCatalogProduct(s.id)?.title || product?.name || bundle?.name}</h2>
              <button type="button" onClick={f.closePurchase} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-full bg-mist font-black">×</button>
            </div>
            <ul className="flex flex-col gap-2">
              {items.map((k) => (
                <li key={k} className="flex items-center gap-3 rounded-2xl border border-line p-2">
                  <span className="h-14 w-10 overflow-hidden rounded"><Cover src={getCatalogProduct(k)?.imageUrl || PRODUCTS[k].cover} /></span>
                  <span className="flex-1"><strong className="block text-sm">{getCatalogProduct(k)?.title || PRODUCTS[k].name}</strong><span className="text-xs text-muted2">{getCatalogProduct(k)?.subtitle || PRODUCTS[k].sub}</span></span>
                  {f.has(k) && <span className="chip bg-mint text-mint-ink">Owned</span>}
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-1 rounded-2xl bg-paper p-4 text-sm">
              <div className="flex justify-between"><dt>Price</dt><dd className="font-bold">{inr(price)}</dd></div>
              {credit > 0 && <div className="flex justify-between text-mint-deep"><dt>Already paid</dt><dd className="font-bold">− {inr(credit)}</dd></div>}
              {print && <div className="flex justify-between"><dt>Shipping</dt><dd className="font-bold">Free</dd></div>}
              <div className="mt-1 flex justify-between border-t border-line2 pt-2 text-base"><dt className="font-extrabold">You pay</dt><dd className="font-extrabold">{inr(payNow)}</dd></div>
            </dl>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleProceedToCheckout}
                className="btn min-h-[48px] w-full whitespace-nowrap disabled:opacity-60"
              >
                {busyAction === 'checkout'
                  ? canInstantDigitalCheckout
                    ? 'Starting payment…'
                    : 'Opening…'
                  : canInstantDigitalCheckout
                  ? `Pay ${inr(payNow)} now`
                  : `Proceed to Checkout · ${inr(payNow)}`}
              </button>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleAddToCart}
                className="btn-ghost min-h-[48px] w-full whitespace-nowrap disabled:opacity-60"
              >
                {busyAction === 'cart' ? 'Adding…' : 'Add to cart'}
              </button>
            </div>
            <p className="text-center text-xs text-muted2">UPI, cards and netbanking. Prices inclusive of applicable GST.</p>
          </div>
        )}
      </div>
    </div>
  );
}
