'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter, useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import Script from 'next/script';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import {
  useCartStore,
  cartRequiresShipping,
  isItemPhysical,
  getBundleItemsForCartItem,
  formatProductBadgeLabel,
} from '@/store/cart-store';
import { formatInvoiceId, formatProductId } from '@/lib/utils';
import { CATALOG_TO_SHOP_SLUG } from '@/lib/catalog';
import type { CreateOrderRequest } from '@/services/shop.service';
import { openRazorpayCheckout } from '@/lib/razorpay-checkout';
import { ShopService, Product } from '@/services/shop.service';
import { ParentSpaceService } from '@/services/parent-space.service';
import { readParentGrant } from '@/lib/parent-access';
import { useRegion } from '@/hooks/use-region';
import { parentOrdersSummaryQueryKey } from '@/hooks/use-parent-space-data';
import { dashboardOverviewQueryKey } from '@/hooks/use-dashboard-data';
import {
  ArrowLeft,
  CheckCircle2,
  ShoppingBag,
  Tag,
  Loader2,
  CreditCard,
  Truck,
  AlertCircle,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  Lock,
  ShieldCheck,
  Info,
} from 'lucide-react';

const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

function getEstimatedDeliveryDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function UnifiedCheckoutContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const params = useParams();

  const routeSlug = (params?.slug as string) || '';
  const planParam = searchParams.get('plan') || '';
  const queryProduct =
    searchParams.get('product') ||
    searchParams.get('book') ||
    searchParams.get('slug') ||
    routeSlug ||
    (planParam === 'bundle'
      ? 'complete-growth-bundle'
      : planParam === 'course' || planParam === 'reader'
        ? 'girlhood-hernext-foundation'
        : '');

  const { user } = useAuthStore();
  const {
    items,
    addItem,
    updateQuantity,
    removeItem,
    replaceCartItems,
    clearCart,
    closeCart,
  } = useCartStore();

  const { region, currencySymbol, currencyCode, dialCode, getLocalizedLink } = useRegion();

  const [mounted, setMounted] = useState(false);
  const [initializingProduct, setInitializingProduct] = useState(Boolean(queryProduct));
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{ url: string; userId?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!completedOrder) return;

    // The checkout is already showing the confirmation handoff before the cart empties.
    closeCart();
    clearCart();
    void queryClient.invalidateQueries({ queryKey: parentOrdersSummaryQueryKey(completedOrder.userId) });
    void queryClient.invalidateQueries({ queryKey: dashboardOverviewQueryKey(completedOrder.userId) });
    void queryClient.invalidateQueries({ queryKey: ['ebooks-library'] });
    router.replace(completedOrder.url);
  }, [completedOrder, closeCart, clearCart, queryClient, router]);

  // Buyer Details
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [editingDetails, setEditingDetails] = useState(false);

  // Shipping Address (only required when needsShipping === true)
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeError, setPincodeError] = useState('');

  // Gift Note (enabled when ?gift=true or toggled by customer)
  const isGiftParam = searchParams.get('gift') === 'true';
  const [isGiftOrder, setIsGiftOrder] = useState(isGiftParam);
  const [giftNote, setGiftNote] = useState('');

  useEffect(() => {
    if (isGiftParam) setIsGiftOrder(true);
  }, [isGiftParam]);

  // Payment & Coupons
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'COD'>('ONLINE');
  const [shippingInfoOpen, setShippingInfoOpen] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [upsellStack, setUpsellStack] = useState<{
    targetSlug: string;
    revertSlug: string;
    label: string;
  }[]>([]);

  const deliveryDateString = useMemo(() => getEstimatedDeliveryDate(), []);

  useEffect(() => {
    setMounted(true);
    ShopService.getProducts()
      .then((list) => {
        if (Array.isArray(list)) setCatalogProducts(list);
      })
      .catch(() => {});
  }, []);

  // Pre-fill user profile & latest shipping address when signed in
  useEffect(() => {
    if (!user) return;
    let active = true;

    const stripPhonePrefix = (raw: string) => {
      const cleaned = raw.replace(/[\s\-()]/g, '');
      if (cleaned.startsWith('+91') && cleaned.length === 13) return cleaned.substring(3);
      if (cleaned.startsWith('91') && cleaned.length === 12) return cleaned.substring(2);
      return cleaned;
    };

    const resolvedName = user?.profile?.displayName || user?.username || '';
    if (resolvedName) setFullName((prev) => prev || resolvedName);
    if (user?.email) setEmail((prev) => prev || user.email || '');
    if (user?.phone) setPhone((prev) => prev || stripPhonePrefix(user.phone || ''));

    // Only call parent-protected endpoints when no PIN is set or Parent Space is already unlocked
    const canReadParentData = !user.hasParentPin || Boolean(readParentGrant(user.id));
    if (!canReadParentData) return;

    const isParentAccount = ['PARENT', 'GUARDIAN'].includes(user.role ?? '') && Boolean(user.parentConsent);

    Promise.all([
      ShopService.getUserOrders().catch(() => []),
      isParentAccount ? ParentSpaceService.getSettings().catch(() => null) : Promise.resolve(null),
    ]).then(([orders, settings]) => {
      if (!active) return;

      if (settings) {
        const settingsName = settings.profile?.displayName?.trim();
        if (settingsName) setFullName((prev) => prev || settingsName);
        if (settings.email) setEmail((prev) => prev || settings.email || '');
        const settingsPhone = settings.phone;
        if (settingsPhone) setPhone((prev) => prev || stripPhonePrefix(settingsPhone));
      }

      if (Array.isArray(orders) && orders.length > 0) {
        const latestWithAddress = orders.find(
          (o) => o?.shippingAddress || o?.pincode || o?.city || o?.state
        );
        const latest = latestWithAddress || orders[0];

        if (latest?.guestName) setFullName((prev) => prev || String(latest.guestName).trim());
        if (latest?.guestEmail) setEmail((prev) => prev || String(latest.guestEmail).trim());
        if (latestWithAddress) {
          if (latestWithAddress.pincode) setPincode((prev) => prev || String(latestWithAddress.pincode).trim());
          if (latestWithAddress.shippingAddress) setAddress((prev) => prev || String(latestWithAddress.shippingAddress).trim());
          if (latestWithAddress.city) setCity((prev) => prev || String(latestWithAddress.city).trim());
          if (latestWithAddress.state) setState((prev) => prev || String(latestWithAddress.state).trim());
        }
      }
    });

    return () => {
      active = false;
    };
  }, [user]);

  // If URL includes a product/slug/plan, ensure that live DB product is in the cart
  useEffect(() => {
    if (!queryProduct) {
      setInitializingProduct(false);
      return;
    }
    let active = true;
    async function preload() {
      try {
        const product = await ShopService.getProduct(queryProduct);
        if (active && product?.id) {
          const alreadyInCart = useCartStore
            .getState()
            .items.some((i) => i.productId === product.id || i.slug === product.slug);
          if (!alreadyInCart) {
            addItem(product, 1);
          }
        }
      } catch (err) {
        console.error('Failed to preload product for checkout:', err);
      } finally {
        if (active) setInitializingProduct(false);
      }
    }
    preload();
    return () => {
      active = false;
    };
  }, [queryProduct, addItem]);

  // Auto-merge Book + Workbook added separately into Print Reader Bundle
  useEffect(() => {
    if (!catalogProducts.length || !items.length) return;
    const slugs = new Set(items.map((i) => i.slug));
    if (
      slugs.has('the-awkward-age-book') &&
      slugs.has('the-awkward-age-workbook') &&
      !slugs.has('print-reader-bundle') &&
      !slugs.has('complete-growth-bundle')
    ) {
      const printBundle = catalogProducts.find((p) => p.slug === 'print-reader-bundle');
      if (printBundle) {
        replaceCartItems(['the-awkward-age-book', 'the-awkward-age-workbook'], printBundle);
      }
    }
  }, [items, catalogProducts, replaceCartItems]);

  const needsShipping = useMemo(() => cartRequiresShipping(items), [items]);

  // Smart Combo Upsell Offer based on current cart items
  const comboUpsell = useMemo(() => {
    const slugs = new Set(items.map((i) => i.slug));
    const hasBook = slugs.has('the-awkward-age-book');
    const hasWorkbook = slugs.has('the-awkward-age-workbook');
    const hasEbook = slugs.has('the-awkward-age-ebook');
    const hasHerNext = slugs.has('girlhood-hernext-foundation');
    const hasPrintBundle = slugs.has('print-reader-bundle');
    const hasGrowthBundle = slugs.has('complete-growth-bundle');
    const hasDigitalBundle = slugs.has('digital-starter-bundle');

    const hasCombo = items.some((i) => i.type === 'COMBO');

    const getPrice = (slug: string, fallback: number) =>
      catalogProducts.find((p) => p.slug === slug)?.price ?? fallback;

    const getImage = (slug: string, fallback: string) =>
      catalogProducts.find((p) => p.slug === slug)?.imageUrl || fallback;

    if (hasGrowthBundle || hasDigitalBundle) return null;

    // 0. Print Reader Bundle -> Offer HerNext Course (Upgrade to Complete Growth Bundle ₹1,099)
    if (hasPrintBundle && !hasHerNext) {
      const targetPrice = getPrice('complete-growth-bundle', 1099);
      const printBundlePrice = getPrice('print-reader-bundle', 799);
      const coursePrice = getPrice('girlhood-hernext-foundation', 499);
      return {
        title: 'Add Girlhood: HerNext (Foundation) Course',
        subtitle: 'Upgrade to Complete Growth Bundle · Instant digital course access',
        imageUrl: getImage('girlhood-hernext-foundation', '/all-products-template/img/hernext-screen.webp'),
        format: 'DIGITAL' as const,
        addonPrice: Math.max(0, targetPrice - printBundlePrice),
        regularAddonPrice: coursePrice,
        savings: Math.max(0, printBundlePrice + coursePrice - targetPrice),
        targetSlug: 'complete-growth-bundle',
        revertSlug: 'print-reader-bundle',
        removeSlugs: ['print-reader-bundle'],
        bundleName: 'Complete Growth Bundle',
        bundlePrice: targetPrice,
      };
    }

    if (hasCombo) return null;

    // 1. Book + Workbook (added separately) -> Offer HerNext Course (Complete Growth Bundle ₹1,099)
    if (hasBook && hasWorkbook && !hasHerNext) {
      const targetPrice = getPrice('complete-growth-bundle', 1099);
      const basePrice =
        getPrice('the-awkward-age-book', 499) + getPrice('the-awkward-age-workbook', 349);
      const coursePrice = getPrice('girlhood-hernext-foundation', 499);
      return {
        title: 'Add Girlhood: HerNext (Foundation) Course',
        subtitle: 'Upgrade to Complete Growth Bundle · Instant digital course access',
        imageUrl: getImage('girlhood-hernext-foundation', '/all-products-template/img/hernext-screen.webp'),
        format: 'DIGITAL' as const,
        addonPrice: Math.max(0, targetPrice - basePrice),
        regularAddonPrice: coursePrice,
        savings: basePrice + coursePrice - targetPrice,
        targetSlug: 'complete-growth-bundle',
        revertSlug: 'the-awkward-age-book',
        removeSlugs: ['the-awkward-age-book', 'the-awkward-age-workbook'],
        bundleName: 'Complete Growth Bundle',
        bundlePrice: targetPrice,
      };
    }

    // 2. Only Book -> Offer Workbook (Print Reader Bundle ₹799)
    if (hasBook && !hasHerNext) {
      const targetPrice = getPrice('print-reader-bundle', 799);
      const bookPrice = getPrice('the-awkward-age-book', 499);
      const wbPrice = getPrice('the-awkward-age-workbook', 349);
      return {
        title: 'Add The Awkward Age Workbook',
        subtitle: 'Upgrade to Print Reader Bundle · Hands-on 90-page activity guide',
        imageUrl: getImage('the-awkward-age-workbook', '/all-products-template/img/cover-fg.webp'),
        format: 'PHYSICAL' as const,
        addonPrice: Math.max(0, targetPrice - bookPrice),
        regularAddonPrice: wbPrice,
        savings: bookPrice + wbPrice - targetPrice,
        targetSlug: 'print-reader-bundle',
        revertSlug: 'the-awkward-age-book',
        removeSlugs: ['the-awkward-age-book'],
        bundleName: 'Print Reader Bundle',
        bundlePrice: targetPrice,
      };
    }

    // 3. Only Workbook -> Offer Book (Print Reader Bundle ₹799)
    if (hasWorkbook && !hasHerNext) {
      const targetPrice = getPrice('print-reader-bundle', 799);
      const bookPrice = getPrice('the-awkward-age-book', 499);
      const wbPrice = getPrice('the-awkward-age-workbook', 349);
      return {
        title: 'Add The Awkward Age Book',
        subtitle: 'Upgrade to Print Reader Bundle · 230-page illustrated paperback',
        imageUrl: getImage('the-awkward-age-book', '/all-products-template/img/cover-aa.webp'),
        format: 'PHYSICAL' as const,
        addonPrice: Math.max(0, targetPrice - wbPrice),
        regularAddonPrice: bookPrice,
        savings: bookPrice + wbPrice - targetPrice,
        targetSlug: 'print-reader-bundle',
        revertSlug: 'the-awkward-age-workbook',
        removeSlugs: ['the-awkward-age-workbook'],
        bundleName: 'Print Reader Bundle',
        bundlePrice: targetPrice,
      };
    }

    // 4. Only eBook -> Offer HerNext Course (Digital Starter Bundle ₹699)
    if (hasEbook && !hasHerNext) {
      const targetPrice = getPrice('digital-starter-bundle', 699);
      const ebookPrice = getPrice('the-awkward-age-ebook', 299);
      const coursePrice = getPrice('girlhood-hernext-foundation', 499);
      return {
        title: 'Add Girlhood: HerNext (Foundation) Course',
        subtitle: 'Upgrade to Digital Starter Bundle · Watch, play & learn together',
        imageUrl: getImage('girlhood-hernext-foundation', '/all-products-template/img/hernext-screen.webp'),
        format: 'DIGITAL' as const,
        addonPrice: Math.max(0, targetPrice - ebookPrice),
        regularAddonPrice: coursePrice,
        savings: ebookPrice + coursePrice - targetPrice,
        targetSlug: 'digital-starter-bundle',
        revertSlug: 'the-awkward-age-ebook',
        removeSlugs: ['the-awkward-age-ebook'],
        bundleName: 'Digital Starter Bundle',
        bundlePrice: targetPrice,
      };
    }

    // 5. Only HerNext Course -> Offer eBook (Digital Starter Bundle ₹699)
    if (hasHerNext && !hasEbook && !hasBook && !hasWorkbook) {
      const targetPrice = getPrice('digital-starter-bundle', 699);
      const ebookPrice = getPrice('the-awkward-age-ebook', 299);
      const coursePrice = getPrice('girlhood-hernext-foundation', 499);
      return {
        title: 'Add The Awkward Age eBook',
        subtitle: 'Upgrade to Digital Starter Bundle · Interactive eBook + Course',
        imageUrl: getImage('the-awkward-age-ebook', '/all-products-template/img/cover-aa.webp'),
        format: 'DIGITAL' as const,
        addonPrice: Math.max(0, targetPrice - coursePrice),
        regularAddonPrice: ebookPrice,
        savings: ebookPrice + coursePrice - targetPrice,
        targetSlug: 'digital-starter-bundle',
        revertSlug: 'girlhood-hernext-foundation',
        removeSlugs: ['girlhood-hernext-foundation'],
        bundleName: 'Digital Starter Bundle',
        bundlePrice: targetPrice,
      };
    }

    return null;
  }, [items, catalogProducts]);

  const handleApplyComboUpsell = async () => {
    if (!comboUpsell) return;
    let targetProd = catalogProducts.find((p) => p.slug === comboUpsell.targetSlug);
    if (!targetProd) {
      try {
        targetProd = await ShopService.getProduct(comboUpsell.targetSlug);
      } catch {
        // fallback below
      }
    }
    if (targetProd?.id) {
      setUpsellStack((prev) => [
        ...prev,
        {
          targetSlug: comboUpsell.targetSlug,
          revertSlug: comboUpsell.revertSlug,
          label: comboUpsell.bundleName,
        },
      ]);
      replaceCartItems(comboUpsell.removeSlugs, targetProd);
    }
  };

  const handleRevertLastUpsell = async () => {
    const last = upsellStack[upsellStack.length - 1];
    if (!last) return;
    let revertProd = catalogProducts.find((p) => p.slug === last.revertSlug);
    if (!revertProd) {
      try {
        revertProd = await ShopService.getProduct(last.revertSlug);
      } catch {
        // ignore
      }
    }
    if (revertProd?.id) {
      setUpsellStack((prev) => prev.slice(0, -1));
      replaceCartItems([last.targetSlug], revertProd);
    }
  };

  // Force ONLINE payment if cart becomes digital-only
  useEffect(() => {
    if (!needsShipping && paymentMethod === 'COD') {
      setPaymentMethod('ONLINE');
    }
  }, [needsShipping, paymentMethod]);

  // Pincode auto-lookup for India physical orders
  useEffect(() => {
    if (!needsShipping || region !== 'IN') return;
    const cleanPin = pincode.replace(/\D/g, '');
    if (cleanPin.length !== 6) return;

    const controller = new AbortController();
    setPincodeLoading(true);
    setPincodeError('');

    fetch(`/api/pincode?code=${encodeURIComponent(cleanPin)}&region=IN`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.success || !data.city || !data.state) {
          throw new Error('not-found');
        }
        setCity(data.city);
        const matchedState = INDIAN_STATES.find(
          (s) =>
            s.toLowerCase() === data.state.toLowerCase() ||
            s.toLowerCase().replace(/\s+/g, '') === data.state.toLowerCase().replace(/\s+/g, '')
        );
        setState(matchedState || data.state);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setPincodeError('Could not auto-detect city/state. Please enter manually.');
        }
      })
      .finally(() => setPincodeLoading(false));

    return () => controller.abort();
  }, [pincode, region, needsShipping]);

  const getItemUnitPrice = (item: (typeof items)[number]) => {
    if (region === 'US') {
      return item.priceUS != null ? item.priceUS : Math.round((item.price / 83) * 100) / 100;
    }
    if (region === 'UK') {
      return item.priceUK != null ? item.priceUK : Math.round((item.price / 105) * 100) / 100;
    }
    return item.price;
  };

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + getItemUnitPrice(item) * item.quantity, 0),
    [items, region]
  );

  const shippingCharge = useMemo(() => {
    if (!needsShipping) return 0;
    const firstPhysical = items.find(isItemPhysical);
    if (!firstPhysical) return 0;
    if (region === 'US') return firstPhysical.shippingUS ?? 0;
    if (region === 'UK') return firstPhysical.shippingUK ?? 0;
    if (subtotal >= 699) return 0;
    return firstPhysical.shippingIN ?? 0;
  }, [items, needsShipping, region, subtotal]);

  const codCharge = useMemo(() => {
    if (!needsShipping || region !== 'IN' || paymentMethod !== 'COD') return 0;
    const firstPhysical = items.find(isItemPhysical);
    if (!firstPhysical) return 0;
    return firstPhysical.codChargeIN ?? 40;
  }, [items, needsShipping, region, paymentMethod]);

  const deliveryCharge = shippingCharge + codCharge;

  const totalAmount = Math.max(0, subtotal - discountAmount + deliveryCharge);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    setCouponError(null);
    try {
      const res = await ShopService.validateCoupon(
        couponCode.trim().toUpperCase(),
        items.map((i) => ({
          bookId: i.productId,
          quantity: i.quantity,
          price: getItemUnitPrice(i),
        }))
      );
      setAppliedCoupon(res.coupon);
      setDiscountAmount(res.discountAmount || 0);
    } catch (err: any) {
      setCouponError(err?.response?.data?.message || err?.message || 'Invalid coupon code');
      setAppliedCoupon(null);
      setDiscountAmount(0);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
    setCouponError(null);
    setShowCouponInput(false);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile / WhatsApp number.');
      return;
    }

    if (needsShipping) {
      if (!address.trim() || address.trim().length < 5) {
        setError('Please enter your full shipping address.');
        return;
      }
      if (!city.trim() || !state.trim() || !pincode.trim()) {
        setError('Please fill in your city, state, and PIN/postal code.');
        return;
      }
    }

    setProcessing(true);
    try {
      const fullShippingAddress = needsShipping
        ? [address.trim(), addressLine2.trim(), landmark.trim() ? `Near ${landmark.trim()}` : '']
            .filter(Boolean)
            .join(', ')
        : undefined;

      const formattedPhone =
        region === 'IN' && cleanPhone.length === 10 ? `+91${cleanPhone}` : `${dialCode}${cleanPhone}`;

      const request: CreateOrderRequest = {
        userId: user?.id,
        guestName: fullName.trim(),
        guestEmail: trimmedEmail || undefined,
        guestPhone: formattedPhone,
        ...(needsShipping
          ? {
              shippingAddress: fullShippingAddress,
              city: city.trim(),
              state: state.trim(),
              pincode: pincode.trim(),
            }
          : {}),
        paymentMethod: needsShipping ? paymentMethod : 'ONLINE',
        items: items.map((i) => ({
          productId: i.productId,
          bookId: i.productId,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code || undefined,
        comments: needsShipping && isGiftOrder
          ? {
              isGift: true,
              giftWrap: true,
              giftMessage: giftNote.trim() || null,
            }
          : undefined,
        currency: currencyCode,
        country: region,
      };
      const quote = await ShopService.quoteOrder(request);
      const money = (amount:number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:quote.currency}).format(amount);
      const summary = [
        "Confirm your order and purchase terms",
        "Subtotal " + money(quote.subtotal),
        "Discount " + money(quote.discountAmount),
        "Included tax " + money(quote.gstAmount),
        "Delivery and any COD charge " + money(quote.deliveryCharge),
        "Total " + money(quote.totalAmount),
      ];
      if (!window.confirm(summary.join("\n"))) { setProcessing(false); return; }
      const orderRes = await ShopService.createOrder({...request,quoteId:quote.quoteId,termsVersion:quote.termsVersion});

      const hasEbookInOrder = items.some(
        (i) => i.type === 'EBOOK' || i.slug.includes('ebook') || i.slug.includes('starter-bundle')
      );
      const hasCourseInOrder = items.some(
        (i) => i.type === 'COURSE' || i.slug.includes('hernext') || i.slug.includes('starter-bundle')
      );
      const finalOrderTotal = orderRes.totalAmount ?? totalAmount;

      // Persist full order snapshot so /purchase-success displays exact items & totals
      try {
        const orderSnapshot = {
          orderId: String(orderRes.id),
          invoiceId: formatInvoiceId(orderRes.id, new Date(), orderRes.invoiceId),
          items: items.map((i) => {
            const unitPrice = getItemUnitPrice(i);
            return {
              productId: i.productId,
              productCode: formatProductId(i.productId, i.type),
              slug: i.slug,
              title: i.title,
              type: i.type,
              format: i.format,
              imageUrl: i.imageUrl,
              quantity: i.quantity,
              unitPrice,
              lineTotal: unitPrice * i.quantity,
            };
          }),
          subtotal,
          discountAmount,
          couponCode: appliedCoupon?.code || null,
          shippingCharge,
          codCharge,
          totalAmount: finalOrderTotal,
          currencyCode: orderRes.currency || currencyCode || 'INR',
          needsShipping,
          city: needsShipping ? city.trim() : '',
          state: needsShipping ? state.trim() : '',
          pincode: needsShipping ? pincode.trim() : '',
          phone: formattedPhone,
          paymentMethod: orderRes.paymentMethod || (needsShipping ? paymentMethod : 'ONLINE'),
          isGift: needsShipping && isGiftOrder,
          createdAt: new Date().toISOString(),
        };
        sessionStorage.setItem(
          `infano_last_order_${orderRes.id}`,
          JSON.stringify(orderSnapshot)
        );
        sessionStorage.setItem('infano_last_order_latest', JSON.stringify(orderSnapshot));
      } catch {
        // Ignore storage errors in restricted browsing modes
      }

      const successParams = new URLSearchParams({
        orderId: String(orderRes.id),
        value: String(finalOrderTotal),
        item_name: items.map((i) => i.title).join(', ').slice(0, 120),
        currency: orderRes.currency || currencyCode || 'INR',
        phone: formattedPhone,
      });
      if (orderRes.invoiceId) successParams.set('invoice_id', orderRes.invoiceId);
      if (needsShipping) {
        successParams.set('shipping', String(shippingCharge));
        if (city.trim()) successParams.set('city', city.trim());
        if (pincode.trim()) successParams.set('pincode', pincode.trim());
      } else {
        successParams.set('digital', 'true');
      }
      if (codCharge > 0) successParams.set('cod_fee', String(codCharge));
      if (hasEbookInOrder) successParams.set('ebook', 'true');
      if (items.some((item) => item.slug === CATALOG_TO_SHOP_SLUG.bubble)) {
        successParams.set('bubble_ebook', 'true');
      }
      if (hasCourseInOrder) successParams.set('course', 'true');
      if (needsShipping && isGiftOrder) successParams.set('gift', 'true');
      if (orderRes.paymentMethod === 'COD') successParams.set('cod', 'true');
      const successUrl = getLocalizedLink(`/purchase-success?${successParams.toString()}`);
      const completeCheckout = () => setCompletedOrder({ url: successUrl, userId: user?.id });

      // Cash on Delivery completes immediately
      if (orderRes.paymentMethod === 'COD') {
        completeCheckout();
        return;
      }

      // Online Razorpay payment
      if (orderRes.razorpayOrderId) {
        await openRazorpayCheckout({
          orderRes,
          description: items.map((i) => i.title).join(', '),
          prefill: {
            name: fullName.trim(),
            email: trimmedEmail || undefined,
            contact: formattedPhone,
          },
          onSuccess: completeCheckout,
          onError: (message) => {
            setError(message);
            setProcessing(false);
          },
          onDismiss: () => setProcessing(false),
        });
        return;
      }

      // Fallback redirect
      completeCheckout();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to place order. Please try again.');
      setProcessing(false);
    }
  };

  if (completedOrder || !mounted || initializingProduct) {
    return (
      <div className="min-h-screen bg-[#FFFAF6] flex flex-col items-center justify-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-[#C2456A] mb-3" />
        <p role="status" className="text-xs font-bold uppercase tracking-widest text-[#8A7896]">
          {completedOrder ? 'Opening your order confirmation…' : 'Preparing secure checkout...'}
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[75vh] bg-[#FFFAF6] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[#FDEFF0] flex items-center justify-center mb-4">
          <ShoppingBag className="w-8 h-8 text-[#C2456A]" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#2D1E36] mb-2">Your Cart is Empty</h1>
        <p className="text-sm text-[#6B5B7B] mb-6 max-w-md">
          Add a book, interactive eBook, Girlhood: HerNext course, or bundle to get started.
        </p>
        <Link
          href={getLocalizedLink('/all-products')}
          className="px-6 py-3 rounded-full bg-[#C2456A] text-white font-bold text-sm hover:bg-[#a83658] transition-colors"
        >
          Explore All Products
        </Link>
      </div>
    );
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="min-h-screen bg-[#FFFAF6] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <Link
              href={getLocalizedLink('/all-products')}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#6B5B7B] hover:text-[#C2456A]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Continue Shopping</span>
            </Link>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F7F62]">
              <Lock className="w-3.5 h-3.5" />
              <span>256-bit Secure Checkout</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D1E36] mb-2">
            Complete Your Order
          </h1>
          <p className="text-sm text-[#6B5B7B] mb-8">
            {needsShipping
              ? 'Enter your contact and delivery details below to complete your purchase.'
              : "You'll get instant access right after payment — no shipping needed."}
          </p>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Buyer Details + Conditional Shipping + Payment */}
            <div className="lg:col-span-7 space-y-6">
              {/* Contact Details — collapsed summary when logged in with complete details */}
              {(() => {
                const hasAccountContact = Boolean(
                  user && fullName.trim().length >= 2 && phone.replace(/\D/g, '').length >= 10
                );
                if (hasAccountContact && !editingDetails) {
                  return (
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#EFE5DF] shadow-xs flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF7F1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#24735A]">
                            Signed in
                          </span>
                          <h2 className="text-base font-extrabold text-[#2D1E36]">1. Your Details</h2>
                        </div>
                        <p className="text-sm font-bold text-[#2D1E36] truncate">
                          {fullName} · {dialCode} {phone}
                          {email ? ` · ${email}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingDetails(true)}
                        className="shrink-0 rounded-full border border-[#E2D6DE] px-4 py-2 text-xs font-extrabold text-[#5A4369] hover:bg-[#FFFAF6]"
                      >
                        Edit
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EFE5DF] shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-[#2D1E36]">1. Your Details</h2>
                      {hasAccountContact ? (
                        <button
                          type="button"
                          onClick={() => setEditingDetails(false)}
                          className="text-xs font-extrabold text-[#C2456A] hover:underline"
                        >
                          Done
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-[#8A7896]">
                          Phone required · email optional
                        </span>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Parent / Buyer full name"
                        className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                          Email Address <span className="font-medium normal-case text-[#8A7896]">(optional)</span>
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                          Phone / WhatsApp *
                        </label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#E2D6DE] bg-[#F5EDF2] text-xs font-bold text-[#5A4369]">
                            {dialCode}
                          </span>
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="9876543210"
                            className="w-full px-4 py-3 rounded-r-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Conditional Shipping Address */}
              {needsShipping ? (
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EFE5DF] shadow-xs space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-lg font-extrabold text-[#2D1E36]">2. Shipping Address</h2>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2F7F62] bg-[#EAF7F1] px-3 py-1 rounded-full">
                      <Truck className="w-3.5 h-3.5" />
                      <span>Est. delivery by {deliveryDateString}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                        {region === 'IN' ? 'PIN Code *' : 'Postal / ZIP Code *'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          placeholder={region === 'IN' ? 'e.g. 560001' : 'Postal code'}
                          className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                        />
                        {pincodeLoading && (
                          <Loader2 className="w-4 h-4 animate-spin text-[#C2456A] absolute right-3 top-3.5" />
                        )}
                      </div>
                      {pincodeError && <p className="mt-1 text-xs text-amber-600">{pincodeError}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                      State *
                    </label>
                    {region === 'IN' ? (
                      <select
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                      >
                        <option value="">Select state</option>
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="State / County"
                        className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                      Flat / House / Building &amp; Street *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House/Flat No., Building, Street"
                      className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                        Area / Locality (Optional)
                      </label>
                      <input
                        type="text"
                        value={addressLine2}
                        onChange={(e) => setAddressLine2(e.target.value)}
                        placeholder="Area / Sector"
                        className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369] mb-1.5">
                        Landmark (Optional)
                      </label>
                      <input
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="Near park, school..."
                        className="w-full px-4 py-3 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-sm font-medium focus:outline-none focus:border-[#C2456A]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#EAF7F1] rounded-3xl p-5 border border-[#C6E8D8] flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-[#24735A] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-extrabold text-[#1E5E49]">
                      Instant Digital Delivery
                    </p>
                    <p className="text-xs text-[#2D755D] mt-0.5">
                      Everything in your cart is digital. Your course and eBook access will be
                      unlocked on your phone after payment. Email updates are sent if you provide an address.
                    </p>
                  </div>
                </div>
              )}

              {/* Gift Note (Physical orders only) */}
              {needsShipping && (
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EFE5DF] shadow-xs space-y-3">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <span className="text-base font-extrabold text-[#2D1E36] block">
                        🎁 Sending as a gift?
                      </span>
                      <span className="text-xs text-[#6B5B7B]">
                        Includes gift wrap, a printed card with your message, and an invoice without prices.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isGiftOrder}
                      onChange={(e) => setIsGiftOrder(e.target.checked)}
                      className="h-5 w-5 rounded border-[#D9C6D2] accent-[#C2456A]"
                    />
                  </label>

                  {isGiftOrder && (
                    <div className="pt-2">
                      <label
                        htmlFor="checkout-gift-note"
                        className="block text-xs font-extrabold text-[#3D2C4A] mb-1.5"
                      >
                        Special message for the gift card
                      </label>
                      <textarea
                        id="checkout-gift-note"
                        rows={3}
                        maxLength={300}
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        placeholder="Write a warm note for her (e.g. Happy Birthday! Proud of the girl you're becoming 💜)"
                        className="w-full rounded-2xl border border-[#E6DCE4] bg-[#FFFAF6] px-4 py-3 text-sm text-[#2D1E36] placeholder:text-[#9A8AA3] focus:border-[#C2456A] focus:outline-none"
                      />
                      <div className="mt-1 text-right text-[11px] font-semibold text-[#8A7896]">
                        {giftNote.length}/300
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Method */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EFE5DF] shadow-xs space-y-4">
                <h2 className="text-lg font-extrabold text-[#2D1E36]">
                  {needsShipping ? '3. Payment Method' : '2. Payment Method'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ONLINE')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      paymentMethod === 'ONLINE'
                        ? 'border-[#C2456A] bg-[#FDEFF0]/50'
                        : 'border-[#EFE5DF] bg-white hover:border-[#D9C6D2]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-[#2D1E36] flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#C2456A]" />
                        Pay Online
                      </span>
                      {paymentMethod === 'ONLINE' && (
                        <CheckCircle2 className="w-4 h-4 text-[#C2456A]" />
                      )}
                    </div>
                    <p className="text-xs text-[#6B5B7B] mt-1">
                      UPI, Cards, Netbanking, Wallets
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {/* UPI Badge */}
                      <span
                        title="UPI"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#E6DCE4] shadow-2xs h-6"
                      >
                        <svg width="28" height="14" viewBox="0 0 60 24" aria-label="UPI">
                          <path d="M46 4l6 8-6 8h-3l6-8-6-8h3z" fill="#097939" />
                          <path d="M42 4l6 8-6 8h-3l6-8-6-8h3z" fill="#F37021" />
                          <text x="2" y="17" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14" fill="#3D3D3D">
                            UPI
                          </text>
                        </svg>
                      </span>
                      {/* Visa Badge */}
                      <span
                        title="Visa"
                        className="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-[#E6DCE4] shadow-2xs h-6"
                      >
                        <svg width="28" height="12" viewBox="0 0 48 16" aria-label="Visa">
                          <text x="1" y="13" fontFamily="Arial, sans-serif" fontStyle="italic" fontWeight="900" fontSize="14" fill="#1A1F71">
                            VISA
                          </text>
                        </svg>
                      </span>
                      {/* Mastercard Badge */}
                      <span
                        title="Mastercard"
                        className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-white border border-[#E6DCE4] shadow-2xs h-6"
                      >
                        <svg width="24" height="14" viewBox="0 0 36 22" aria-label="Mastercard">
                          <circle cx="13" cy="11" r="8" fill="#EB001B" />
                          <circle cx="23" cy="11" r="8" fill="#F79E1B" fillOpacity="0.88" />
                        </svg>
                      </span>
                      {/* RuPay Badge */}
                      <span
                        title="RuPay"
                        className="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-[#E6DCE4] shadow-2xs h-6"
                      >
                        <svg width="36" height="13" viewBox="0 0 68 20" aria-label="RuPay">
                          <text x="1" y="15" fontFamily="Arial, sans-serif" fontStyle="italic" fontWeight="900" fontSize="13" fill="#0F4C81">
                            RuPay
                          </text>
                          <path d="M56 3l6 7-6 7h-3l6-7-6-7h3z" fill="#F37021" />
                        </svg>
                      </span>
                    </div>
                  </button>

                  {needsShipping && region === 'IN' && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        paymentMethod === 'COD'
                          ? 'border-[#C2456A] bg-[#FDEFF0]/50'
                          : 'border-[#EFE5DF] bg-white hover:border-[#D9C6D2]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-[#2D1E36] flex items-center gap-2">
                          <Truck className="w-4 h-4 text-[#8A6410]" />
                          Cash on Delivery
                        </span>
                        {paymentMethod === 'COD' && (
                          <CheckCircle2 className="w-4 h-4 text-[#C2456A]" />
                        )}
                      </div>
                      <p className="text-xs text-[#6B5B7B] mt-1">
                        Pay when your package arrives (+₹40 COD fee)
                      </p>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EFE5DF] shadow-sm sticky top-24 space-y-5">
                <h2 className="text-lg font-extrabold text-[#2D1E36]">
                  Order Summary ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </h2>

                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {items.map((item) => {
                    const unitPrice = getItemUnitPrice(item);
                    const includedItems = getBundleItemsForCartItem(item);
                    const isBundle = includedItems.length > 0 || item.type === 'COMBO';
                    const mrpTotal =
                      item.mrp && item.mrp > unitPrice ? item.mrp * item.quantity : 0;
                    const itemSavings =
                      mrpTotal > unitPrice * item.quantity
                        ? mrpTotal - unitPrice * item.quantity
                        : 0;

                    const getSubItemThumb = (slug: string) => {
                      const live = catalogProducts.find((p) => p.slug === slug)?.imageUrl;
                      if (live) return live;
                      if (slug === 'the-awkward-age-workbook')
                        return '/all-products-template/img/cover-fg.webp';
                      if (slug === 'girlhood-hernext-foundation')
                        return '/all-products-template/img/hernext-screen.webp';
                      if (slug === 'my-body-my-bubble-ebook')
                        return '/all-products-template/img/cover-bb.webp';
                      return '/all-products-template/img/cover-aa.webp';
                    };

                    return (
                      <div
                        key={item.productId}
                        className={`rounded-2xl p-3.5 border transition-colors ${
                          isBundle
                            ? 'bg-[#FFFAF6] border-[#EADCE4]'
                            : 'bg-white border-[#F3EAEF]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-14 h-16 rounded-xl bg-[#F8F3F6] overflow-hidden shrink-0 flex items-center justify-center border border-[#EFE5DF]">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ShoppingBag className="w-5 h-5 text-[#C2456A]/50" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                  <span
                                    className={`inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                                      item.format === 'DIGITAL'
                                        ? 'bg-[#E6F4FE] text-[#1E6BA8]'
                                        : item.format === 'HYBRID'
                                          ? 'bg-[#FDEFF0] text-[#A8365A]'
                                          : 'bg-[#FFF4C7] text-[#8A6410]'
                                    }`}
                                  >
                                    {formatProductBadgeLabel(item.format)}
                                  </span>
                                  {isBundle && (
                                    <span className="inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#3D2C4A] text-white">
                                      Bundle · {includedItems.length} items
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm font-extrabold text-[#2D1E36] leading-snug">
                                  {item.title}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.productId)}
                                aria-label={`Remove ${item.title}`}
                                className="text-[#9E8DA8] hover:text-red-500 p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center border border-[#E6DCE4] rounded-full bg-white">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                  className="w-6 h-6 flex items-center justify-center text-[#5A4369]"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-bold">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  className="w-6 h-6 flex items-center justify-center text-[#5A4369]"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <div className="text-right flex items-baseline gap-1.5">
                                {mrpTotal > 0 && (
                                  <span className="text-xs text-[#9E8DA8] line-through">
                                    {currencySymbol}
                                    {mrpTotal.toLocaleString('en-IN')}
                                  </span>
                                )}
                                <span className="text-sm font-black text-[#2D1E36]">
                                  {currencySymbol}
                                  {(unitPrice * item.quantity).toLocaleString('en-IN')}
                                </span>
                                {itemSavings > 0 && (
                                  <span className="text-[10px] font-extrabold text-[#24735A] bg-[#EAF7F1] px-1.5 py-0.5 rounded-full">
                                    Save {currencySymbol}
                                    {itemSavings}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {includedItems.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-dashed border-[#E6DCE4] space-y-1.5">
                            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8A7896]">
                              Included in this bundle
                            </p>
                            <ul className="space-y-1.5">
                              {includedItems.map((bi) => (
                                <li
                                  key={bi.slug}
                                  className="flex items-center justify-between gap-2 rounded-xl bg-white border border-[#EFE5DF] px-2.5 py-1.5"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <img
                                      src={getSubItemThumb(bi.slug)}
                                      alt={bi.title}
                                      className="w-6 h-7 rounded object-cover shrink-0 border border-[#EFE5DF]"
                                    />
                                    <span className="text-xs font-bold text-[#3D2C4A] truncate">
                                      {bi.title}
                                    </span>
                                  </div>
                                  <span
                                    className={`shrink-0 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                                      bi.format === 'DIGITAL'
                                        ? 'bg-[#E6F4FE] text-[#1E6BA8]'
                                        : 'bg-[#FFF4C7] text-[#8A6410]'
                                    }`}
                                  >
                                    {formatProductBadgeLabel(bi.format)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Smart Combo Upsell Checkbox */}
                {(comboUpsell || upsellStack.length > 0) && (
                  <div className="space-y-2 pt-1">
                    {upsellStack.length > 0 && (
                      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#EAF7F1] border border-[#BFE4D3]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#2F7F62] shrink-0" />
                          <span className="text-xs font-extrabold text-[#1E5E49]">
                            {upsellStack[upsellStack.length - 1].label} applied
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRevertLastUpsell}
                          className="text-xs font-extrabold text-[#C2456A] hover:underline cursor-pointer"
                        >
                          Undo
                        </button>
                      </div>
                    )}

                    {comboUpsell && (
                      <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-br from-[#FFF7F9] to-[#FFFAF6] border-2 border-dashed border-[#E89EB0] hover:border-[#C2456A] cursor-pointer transition-all shadow-2xs">
                        <input
                          type="checkbox"
                          checked={false}
                          onChange={handleApplyComboUpsell}
                          className="w-4 h-4 accent-[#C2456A] rounded cursor-pointer shrink-0"
                        />
                        <div className="w-12 h-14 rounded-xl overflow-hidden bg-white border border-[#EFE5DF] shrink-0 shadow-2xs">
                          <img
                            src={comboUpsell.imageUrl}
                            alt={comboUpsell.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                            <span
                              className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                                comboUpsell.format === 'DIGITAL'
                                  ? 'bg-[#E6F4FE] text-[#1E6BA8]'
                                  : 'bg-[#FFF4C7] text-[#8A6410]'
                              }`}
                            >
                              {formatProductBadgeLabel(comboUpsell.format)}
                            </span>
                            {comboUpsell.savings > 0 && (
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-[#EAF7F1] text-[#24735A]">
                                Combo · Save {currencySymbol}
                                {comboUpsell.savings}
                              </span>
                            )}
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs sm:text-sm font-extrabold text-[#2D1E36] leading-snug">
                              {comboUpsell.title}
                            </span>
                            <div className="text-right shrink-0">
                              <span className="text-xs sm:text-sm font-black text-[#C2456A]">
                                +{currencySymbol}
                                {comboUpsell.addonPrice}
                              </span>
                              {comboUpsell.regularAddonPrice > comboUpsell.addonPrice && (
                                <span className="block text-[10px] text-[#8A7896] line-through">
                                  {currencySymbol}
                                  {comboUpsell.regularAddonPrice}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-[11px] font-semibold text-[#5E4B6B] mt-0.5 line-clamp-2">
                            {comboUpsell.subtitle}
                          </p>
                        </div>
                      </label>
                    )}
                  </div>
                )}

                {/* Coupon */}
                <div className="pt-3 border-t border-[#EFE5DF]">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#EAF7F1] border border-[#C6E8D8] text-xs font-bold text-[#24735A]">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        {appliedCoupon.code} applied (−{currencySymbol}
                        {discountAmount})
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="underline text-[#C2456A]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : !showCouponInput ? (
                    <button
                      type="button"
                      onClick={() => setShowCouponInput(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C2456A] hover:underline bg-transparent border-none p-0 cursor-pointer"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Have a promo code?</span>
                    </button>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#5A4369]">
                          Have a Promo Code?
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCouponInput(false);
                            setCouponError(null);
                          }}
                          className="text-[11px] font-bold text-[#8A7896] hover:text-[#3D2C4A] bg-transparent border-none p-0 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          autoFocus
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Enter coupon code"
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E2D6DE] bg-[#FFFAF6] text-xs font-bold uppercase focus:outline-none focus:border-[#C2456A]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={validatingCoupon || !couponCode.trim()}
                          className="px-4 py-2.5 rounded-xl bg-[#3D2C4A] text-white text-xs font-bold disabled:opacity-50"
                        >
                          {validatingCoupon ? '...' : 'Apply'}
                        </button>
                      </div>
                    </>
                  )}
                  {couponError && <p className="mt-1.5 text-xs text-red-600">{couponError}</p>}
                </div>

                {/* Totals */}
                <div className="space-y-2 pt-3 border-t border-[#EFE5DF] text-sm">
                  <div className="flex justify-between text-[#5A4369]">
                    <span>Subtotal</span>
                    <span className="font-bold">
                      {currencySymbol}
                      {subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#2F7F62]">
                      <span>Discount</span>
                      <span className="font-bold">
                        −{currencySymbol}
                        {discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {needsShipping && (
                    <div className="flex justify-between text-[#5A4369]">
                      <span className="inline-flex items-center gap-1.5">
                        <span>Shipping</span>
                        <span className="relative inline-flex items-center group">
                          <button
                            type="button"
                            onClick={() => setShippingInfoOpen((prev) => !prev)}
                            onBlur={() => setShippingInfoOpen(false)}
                            aria-label="Shipping charge information"
                            title="No shipping charges above ₹599 order"
                            className="inline-flex items-center justify-center text-[#8B759A] hover:text-[#2D1E36] focus:outline-none cursor-pointer"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                          <span
                            role="tooltip"
                            className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-20 w-max max-w-[220px] rounded-lg bg-[#2D1E36] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg transition-opacity duration-150 ${
                              shippingInfoOpen
                                ? 'opacity-100 pointer-events-auto'
                                : 'opacity-0 pointer-events-none group-hover:opacity-100'
                            }`}
                          >
                            No shipping charges above ₹599 order
                          </span>
                        </span>
                      </span>
                      <span className="font-bold text-[#2F7F62]">
                        {shippingCharge > 0 ? `${currencySymbol}${shippingCharge}` : 'FREE'}
                      </span>
                    </div>
                  )}
                  {codCharge > 0 && (
                    <div className="flex justify-between text-[#5A4369]">
                      <span>COD Charge</span>
                      <span className="font-bold text-[#5A4369]">
                        {currencySymbol}
                        {codCharge.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-black text-[#2D1E36] pt-2 border-t border-dashed border-[#E2D6DE]">
                    <span>Total</span>
                    <span>
                      {currencySymbol}
                      {totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {region !== "IN" && <p role="status" className="text-sm text-rose-800">Checkout is currently available for India. Please contact support@infano.care for help with an existing international order.</p>}
                <p className="text-xs text-muted">Review our <a href="/legal#terms" target="_blank" rel="noreferrer" className="underline">purchase terms</a>, <a href="/legal#shipping" target="_blank" rel="noreferrer" className="underline">delivery policy</a> and <a href="/legal#refund" target="_blank" rel="noreferrer" className="underline">cancellations and refunds</a> before confirming.</p>
                <button
                  type="submit"
                  disabled={processing || region !== "IN"}
                  className="w-full py-4 px-6 rounded-full bg-[#C2456A] hover:bg-[#a83658] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#C2456A]/25 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>
                      {paymentMethod === 'COD' && needsShipping
                        ? `Place COD Order · ${currencySymbol}${totalAmount.toLocaleString('en-IN')}`
                        : `Pay ${currencySymbol}${totalAmount.toLocaleString('en-IN')} Securely`}
                    </span>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-[#8A7896]">
                  <ShieldCheck className="w-4 h-4 text-[#2F7F62]" />
                  <span>100% encrypted payments · Instant digital confirmation</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFFAF6] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#C2456A]" />
        </div>
      }
    >
      <UnifiedCheckoutContent />
    </Suspense>
  );
}
