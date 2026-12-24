'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, Copy, AlertCircle, Loader2 } from 'lucide-react';
import { isAnalyticsEnabled } from '@/components/common/Analytics';
import { formatInvoiceId, formatOrderId, formatProductId } from '@/lib/utils';
import { CATALOG_TO_SHOP_SLUG } from '@/lib/catalog';
import { useRegion } from '@/hooks/use-region';
import { apiClient } from '@/lib/api-client';
import { ShopService } from '@/services/shop.service';
import { useAuthStore } from '@/store/auth-store';

// Pure React Canvas Confetti effect
function CanvasConfetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const colors = [
      '#FF007F', '#FF1493', '#D946EF', '#A855F7', '#8B5CF6',
      '#6366F1', '#3B82F6', '#0EA5E9', '#00F2FE', '#4FACFE',
      '#10B981', '#22C55E', '#FFB800', '#F97316', '#FF4B4B'
    ];

    const particleCount = 140;
    const particles: Array<{
      x: number;
      y: number;
      size: number;
      color: string;
      speedX: number;
      speedY: number;
      rotation: number;
      rotationSpeed: number;
      wobble: number;
      wobbleSpeed: number;
      shape: 'rect' | 'circle' | 'triangle' | 'line';
    }> = [];

    const shapes: Array<'rect' | 'circle' | 'triangle' | 'line'> = ['rect', 'circle', 'triangle', 'line'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * -height - 40,
        size: Math.random() * 8 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.random() * 2 - 1,
        speedY: Math.random() * 4 + 3,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 8 - 4,
        wobble: Math.random() * 10,
        wobbleSpeed: Math.random() * 0.05 + 0.02,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      let active = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.wobble) * 0.5;
        p.wobble += p.wobbleSpeed;
        p.rotation += p.rotationSpeed;

        if (p.y < height) {
          active = true;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'line') {
          ctx.beginPath();
          ctx.moveTo(-p.size / 2, 0);
          ctx.lineTo(p.size / 2, 0);
          ctx.stroke();
        }

        ctx.restore();

        if (p.y > height + 20) {
          p.y = -40;
          p.x = Math.random() * width;
          p.speedY = Math.random() * 4 + 3;
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const timeoutId = setTimeout(() => {
      cancelAnimationFrame(animationFrameId);
      ctx.clearRect(0, 0, width, height);
    }, 7000);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(timeoutId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 w-full h-full"
    />
  );
}

interface OrderSnapshotItem {
  productId?: string;
  productCode?: string;
  slug?: string;
  title: string;
  type?: string;
  format?: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface OrderSnapshot {
  orderId: string;
  invoiceId?: string | null;
  items: OrderSnapshotItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string | null;
  shippingCharge: number;
  codCharge: number;
  totalAmount: number;
  currencyCode: string;
  needsShipping: boolean;
  city?: string;
  state?: string;
  pincode?: string;
  phone?: string;
  paymentMethod?: string;
  isGift?: boolean;
  createdAt?: string;
}

function getCurrencySymbol(code?: string): string {
  switch ((code || 'INR').toUpperCase()) {
    case 'USD':
      return '$';
    case 'GBP':
      return '£';
    case 'EUR':
      return '€';
    default:
      return '₹';
  }
}

function formatMoney(amount: number, code?: string): string {
  const sym = getCurrencySymbol(code);
  const rounded = Math.round(amount * 100) / 100;
  return `${sym}${rounded.toLocaleString('en-IN')}`;
}

function getEstimatedDeliveryLabel(): string {
  const target = new Date();
  target.setDate(target.getDate() + 6);
  return target.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function formatItemTypeLabel(item: OrderSnapshotItem): string {
  const t = (item.type || '').toUpperCase();
  const f = (item.format || '').toUpperCase();
  if (t === 'EBOOK') return 'Interactive eBook';
  if (t === 'COURSE') return 'Video Course';
  if (t === 'WORKBOOK') return 'Workbook';
  if (t === 'COMBO') return 'Bundle';
  if (f === 'DIGITAL') return 'Digital';
  return 'Book';
}

function PurchaseSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currencyCode } = useRegion();
  const { isAuthenticated, learners } = useAuthStore();

  const [copied, setCopied] = useState(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [boughtCourse, setBoughtCourse] = useState(false);
  const [remindActive, setRemindActive] = useState(false);
  const [isProcessingAddon, setIsProcessingAddon] = useState(false);
  const [addonError, setAddonError] = useState<string | null>(null);
  const [orderSnapshot, setOrderSnapshot] = useState<OrderSnapshot | null>(null);

  // Read search params
  const rawTxId =
    searchParams.get('orderId') ||
    searchParams.get('transaction_id') ||
    searchParams.get('order_id') ||
    '';
  const paramValueRaw = searchParams.get('value');
  const paramValue = paramValueRaw !== null && paramValueRaw !== '' ? parseFloat(paramValueRaw) : NaN;
  const paramItemName = searchParams.get('item_name') || '';
  const paramCourse = searchParams.get('course') === 'true';
  const paramEbook =
    searchParams.get('ebook') === 'true' || paramItemName.toLowerCase().includes('ebook');
  const paramCod =
    searchParams.get('cod') === 'true' || searchParams.get('payment_method') === 'COD';
  const paramGift = searchParams.get('gift') === 'true';
  const paramDigital = searchParams.get('digital') === 'true';
  const paramPhone = searchParams.get('phone') || searchParams.get('recipient_phone') || '';
  const paramCity = searchParams.get('city') || '';
  const paramPincode = searchParams.get('pincode') || '';
  const paramCurrency = searchParams.get('currency') || currencyCode || 'INR';
  const paramShippingRaw = searchParams.get('shipping');
  const paramCodFeeRaw = searchParams.get('cod_fee');
  const paramDeliveryDate = searchParams.get('delivery_date') || '';
  const paramInvoiceId = searchParams.get('invoice_id') || '';

  // Load persisted order snapshot from sessionStorage, or fallback to backend orders if signed in
  useEffect(() => {
    let loaded: OrderSnapshot | null = null;
    try {
      const byId = rawTxId ? sessionStorage.getItem(`infano_last_order_${rawTxId}`) : null;
      const latest = sessionStorage.getItem('infano_last_order_latest');
      const rawJson = byId || latest;
      if (rawJson) {
        const parsed = JSON.parse(rawJson) as OrderSnapshot;
        if (!rawTxId || parsed.orderId === rawTxId) {
          loaded = parsed;
        }
      }
    } catch {
      // ignore parse/storage errors
    }

    if (loaded) {
      setOrderSnapshot(loaded);
      return;
    }

    if (isAuthenticated && rawTxId) {
      ShopService.getReceipt(rawTxId)
        .then((match) => {
          const mappedItems: OrderSnapshotItem[] = Array.isArray(match.items)
            ? match.items.map((it) => {
                const unitPrice = Number(it.price ?? 0);
                const qty = Number(it.quantity ?? 1);
                return {
                  productId: it.productId,
                  slug: it.product?.slug,
                  title: it.product?.title || 'Infano Product',
                  type: it.product?.type,
                  format: it.product?.format,
                  imageUrl: it.product?.imageUrl ?? undefined,
                  quantity: qty,
                  unitPrice,
                  lineTotal: unitPrice * qty,
                };
              })
            : [];
          const hasPhysical = mappedItems.some(
            (i) => (i.format || '').toUpperCase() !== 'DIGITAL' && i.type !== 'EBOOK' && i.type !== 'COURSE'
          );
          const computedSubtotal = mappedItems.reduce((s, i) => s + i.lineTotal, 0);
          setOrderSnapshot({
            orderId: String(match.id),
            invoiceId: match.invoiceId || null,
            items: mappedItems,
            subtotal: Number(match.subtotal ?? computedSubtotal),
            discountAmount: Number(match.discountAmount ?? 0),
            couponCode: match.coupon?.code ?? null,
            shippingCharge: Number(match.deliveryCharge ?? 0),
            codCharge: 0,
            totalAmount: Number(match.totalAmount ?? computedSubtotal),
            currencyCode: match.currency || paramCurrency || 'INR',
            needsShipping: match.hasPhysicalItems || hasPhysical,
            city: '',
            state: '',
            pincode: '',
            phone: '',
            paymentMethod: match.paymentMethod || 'ONLINE',
            isGift: false,
            createdAt: match.createdAt,
          });
        })
        .catch(() => {
          // silently fall back to searchParams
        });
    }
  }, [rawTxId, isAuthenticated, paramCurrency]);

  const formattedOrderId = rawTxId
    ? rawTxId.startsWith('INF-')
      ? rawTxId
      : formatOrderId(rawTxId)
    : orderSnapshot?.orderId
    ? formatOrderId(orderSnapshot.orderId)
    : 'INF-CONFIRMED';
  const invoiceId =
    orderSnapshot?.invoiceId ||
    paramInvoiceId ||
    formatInvoiceId(rawTxId || orderSnapshot?.orderId, orderSnapshot?.createdAt);

  const activeCurrency = orderSnapshot?.currencyCode || paramCurrency || 'INR';
  const isCod =
    orderSnapshot?.paymentMethod === 'COD' || paramCod;
  const isGift = Boolean(orderSnapshot?.isGift || paramGift);
  const hasBubbleEbook =
    searchParams.get('bubble_ebook') === 'true' ||
    /\bmy body,?\s+my bubble\s+e-?book\b/i.test(paramItemName) ||
    Boolean(orderSnapshot?.items.some((item) =>
      item.slug === CATALOG_TO_SHOP_SLUG.bubble ||
      (item.type?.toUpperCase() === 'EBOOK' && /\bmy body,?\s+my bubble\b/i.test(item.title))
    ));
  const hasEbook =
    hasBubbleEbook ||
    paramEbook ||
    Boolean(
      orderSnapshot?.items?.some(
        (i) =>
          (i.type || '').toUpperCase() === 'EBOOK' ||
          (i.slug || '').includes('ebook') ||
          (i.slug || '').includes('starter-bundle')
      )
    );
  const hasCourseFromOrder =
    paramCourse ||
    Boolean(
      orderSnapshot?.items?.some(
        (i) =>
          (i.type || '').toUpperCase() === 'COURSE' ||
          (i.slug || '').includes('hernext') ||
          (i.slug || '').includes('starter-bundle')
      )
    );
  // State: whether course is unlocked (already bought at checkout or purchased on this page)
  const hasCourse = hasCourseFromOrder || boughtCourse;

  const needsShipping =
    orderSnapshot !== null
      ? orderSnapshot.needsShipping
      : !paramDigital && !(hasEbook && !paramItemName.toLowerCase().includes('book'));

  const city = orderSnapshot?.city || paramCity;
  const pincode = orderSnapshot?.pincode || paramPincode;
  const recipientPhone = orderSnapshot?.phone || paramPhone;
  const deliveryDate = paramDeliveryDate || getEstimatedDeliveryLabel();

  const receiptItems: OrderSnapshotItem[] =
    orderSnapshot?.items && orderSnapshot.items.length > 0
      ? orderSnapshot.items
      : [
          {
            title: paramItemName || 'Infano Order',
            quantity: 1,
            unitPrice: Number.isFinite(paramValue) ? paramValue : 0,
            lineTotal: Number.isFinite(paramValue) ? paramValue : 0,
          },
        ];

  const itemSummaryText = receiptItems.map((i) => i.title).join(', ');
  const baseTotal =
    orderSnapshot !== null
      ? orderSnapshot.totalAmount
      : Number.isFinite(paramValue)
      ? paramValue
      : 0;
  const subtotalAmount =
    orderSnapshot !== null
      ? orderSnapshot.subtotal
      : Math.max(
          0,
          baseTotal -
            (paramShippingRaw ? parseFloat(paramShippingRaw) || 0 : 0) -
            (paramCodFeeRaw ? parseFloat(paramCodFeeRaw) || 0 : 0)
        );
  const discountAmount = orderSnapshot?.discountAmount ?? 0;
  const shippingAmount =
    orderSnapshot !== null
      ? orderSnapshot.shippingCharge
      : paramShippingRaw
      ? parseFloat(paramShippingRaw) || 0
      : 0;
  const codFeeAmount =
    orderSnapshot !== null
      ? orderSnapshot.codCharge
      : paramCodFeeRaw
      ? parseFloat(paramCodFeeRaw) || 0
      : 0;
  const addonCoursePrice = boughtCourse ? 299 : 0;
  const finalTotal = baseTotal + addonCoursePrice;

  useEffect(() => {
    setTransactionId(rawTxId || 'INF-' + Math.floor(10000000 + Math.random() * 90000000));
  }, [rawTxId]);

  // Analytics
  useEffect(() => {
    if (isAnalyticsEnabled() && transactionId) {
      const windowObj = window as any;
      windowObj.dataLayer = windowObj.dataLayer || [];
      windowObj.dataLayer.push({
        event: 'purchase',
        value: baseTotal,
        currency: activeCurrency,
        transaction_id: transactionId,
        content_type: 'product',
        ecommerce: {
          transaction_id: transactionId,
          currency: activeCurrency,
          value: baseTotal,
          items: receiptItems.map((it) => ({
            item_name: it.title,
            price: it.unitPrice,
            quantity: it.quantity,
          })),
        },
      });
    }
  }, [transactionId, baseTotal, activeCurrency, itemSummaryText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedOrderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  // 1-Click Razorpay purchase of HerNext for ₹299
  const handleBuyCourseNow = async () => {
    setIsProcessingAddon(true);
    setAddonError(null);

    try {
      const cleanPhone = recipientPhone.replace(/[^\d+]/g, '');
      if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 10) {
        setAddonError('Please enter your mobile number from your order confirmation to unlock the reader price.');
        setIsProcessingAddon(false);
        return;
      }
      const payload = {
        name: 'Parent',
        email: `${cleanPhone.replace(/\D/g, '')}@infano.care`,
        phone: cleanPhone,
        courseId: 'hernext-foundation', // Girlhood: HerNext
        currency: 'INR',
        plan: 'reader',
        isGift: false,
        giftDetails: null,
        shippingAddress: null
      };

      const res: any = await apiClient.post('/course/public/purchase', payload);

      if (res?.razorpay) {
        const rzpKey = res.razorpay.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        if (!rzpKey) {
          setAddonError('Payment gateway is not configured right now. Please try again later.');
          setIsProcessingAddon(false);
          return;
        }
        const options = {
          key: rzpKey,
          amount: Math.round((res.razorpay.amount || 299) * 100),
          currency: res.razorpay.currency || 'INR',
          name: 'Infano Care',
          description: 'Girlhood: HerNext — Reader Add-on',
          image: '/logo/infano-logo-for-light-bg.png',
          order_id: res.razorpay.orderId,
          handler: async function (response: any) {
            try {
              await apiClient.post('/course/public/verify-purchase', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              });
              setBoughtCourse(true);
            } catch (vErr: any) {
              setAddonError(
                `Payment captured (Ref: ${response.razorpay_payment_id || 'pending'}), but verification failed. Please contact support with this reference — do not pay again.`
              );
            } finally {
              setIsProcessingAddon(false);
            }
          },
          prefill: {
            contact: cleanPhone,
          },
          theme: {
            color: '#C2456A',
          },
          modal: {
            ondismiss: function () {
              setIsProcessingAddon(false);
            }
          }
        };

        if (typeof (window as any).Razorpay !== 'undefined') {
          const rzp = new (window as any).Razorpay(options);
          rzp.on('payment.failed', function (errResp: any) {
            setAddonError(errResp?.error?.description || 'Payment was declined. Please try again.');
            setIsProcessingAddon(false);
          });
          rzp.open();
        } else {
          setAddonError('Payment gateway could not load. Please check your connection and try again.');
          setIsProcessingAddon(false);
        }
      } else if (res?.enrollment?.status === 'ACTIVE') {
        setBoughtCourse(true);
        setIsProcessingAddon(false);
      } else {
        setAddonError('Unable to start course checkout. Please try again.');
        setIsProcessingAddon(false);
      }
    } catch (err: any) {
      console.error('Course add-on error:', err);
      setAddonError(err.message || 'Unable to initialize course checkout. Please try again.');
      setIsProcessingAddon(false);
    }
  };

  const hasLearners = (learners?.length ?? 0) > 0;
  const dashboardNextHref = !isAuthenticated
    ? '/login'
    : (hasEbook || hasCourse) && !hasLearners
    ? '/onboarding'
    : hasEbook
    ? '/dashboard/reading-space'
    : '/dashboard';
  const dashboardNextLabel = !isAuthenticated
    ? 'Sign in & go to Dashboard'
    : (hasEbook || hasCourse) && !hasLearners
    ? 'Set up learner profile & open Reading Space'
    : hasEbook
    ? 'Open Reading Space'
    : 'Go to Dashboard';

  // Computed layout contents matching actual order state
  const H = hasCourse
    ? {
        chip: 'ORDER CONFIRMED',
        title: 'You’re all set!',
        line: needsShipping
          ? `${itemSummaryText || 'Your order'} is on its way, and HerNext is ready for her right now.`
          : 'HerNext is unlocked and ready for her right now.',
        iconBg: '#2F7F62',
        chipBg: '#EAF7F1',
        chipInk: '#24735A',
        iconPath: 'M5 13l4 4L19 7'
      }
    : hasEbook && !needsShipping
    ? {
        chip: 'EBOOK UNLOCKED',
        title: 'Your eBook is ready!',
        line: 'Your interactive eBook is unlocked in your account. Set up a learner profile or jump straight into your Reading Space.',
        iconBg: '#674B9B',
        chipBg: '#EFE4FB',
        chipInk: '#4F3680',
        iconPath: 'M5 13l4 4L19 7'
      }
    : isCod
    ? {
        chip: 'ORDER PLACED',
        title: 'Order placed',
        line: `Pay ${formatMoney(finalTotal, activeCurrency)} in cash or UPI when your order arrives. We’ll message you on WhatsApp before delivery.`,
        iconBg: '#C2456A',
        chipBg: '#FDEFF0',
        chipInk: '#A8365A',
        iconPath: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4'
      }
    : isGift
    ? {
        chip: 'GIFT ON ITS WAY',
        title: 'Your gift is on its way',
        line: `Your recipient will get ${itemSummaryText || 'your gift'} by ${deliveryDate}, with your note and no price on the box.`,
        iconBg: '#5A4385',
        chipBg: '#F1ECFA',
        chipInk: '#5A4385',
        iconPath: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z'
      }
    : {
        chip: 'ORDER CONFIRMED',
        title: 'Order confirmed',
        line: needsShipping
          ? `Thank you! ${itemSummaryText || 'Your order'} is on its way. We’ll share tracking on WhatsApp.`
          : `Thank you! ${itemSummaryText || 'Your digital order'} is unlocked and ready in your account.`,
        iconBg: '#2F7F62',
        chipBg: '#EAF7F1',
        chipInk: '#24735A',
        iconPath: 'M5 13l4 4L19 7'
      };

  const O = isCod
    ? {
        kicker: 'FOR BOOK BUYERS',
        title: 'Your ₹299 HerNext price unlocks on delivery',
        line: 'Once your payment is collected, we’ll send you a link to start the course for ₹299.',
        price: '₹299',
        payNow: false,
        codWait: true
      }
    : isGift
    ? {
        kicker: 'A GIFT FOR YOU, TOO',
        title: 'Get HerNext for your own daughter at ₹299',
        line: 'As a book buyer, you get the reader price. She can start today.',
        price: '₹299',
        payNow: true,
        codWait: false
      }
    : {
        kicker: 'WHILE THE BOOK IS ON ITS WAY',
        title: 'Let her start today with Girlhood HerNext',
        line: 'The video course that goes with the book. Reader price for book buyers only.',
        price: '₹299',
        payNow: true,
        codWait: false
      };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500;1,600&display=swap"
        rel="stylesheet"
      />
      <style dangerouslySetInnerHTML={{
        __html: `
        .sc * { box-sizing: border-box; }
        .sc, .sc button, .sc input, .sc textarea, .sc select {
          font-family: 'Noto Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
        }
        .sc button { cursor: pointer; }
        .sc-pop { animation: scpop .35s cubic-bezier(.2, 1.3, .4, 1); }
        @keyframes scpop { 0% { transform: scale(.97); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .sc-pop { animation: none; } }
      `}} />

      <CanvasConfetti />

      <div
        className="sc min-h-screen w-full bg-[#FBF8F6] text-[#3D2C4A]"
        style={{
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          fontSize: '16px',
          lineHeight: 1.5,
        }}
      >
        {/* Main Content Area */}
        <main className="max-w-[1180px] mx-auto px-4 sm:px-5 py-7 sm:py-9 pb-16 flex flex-wrap gap-6 items-start">
          <div className="basis-full">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9DDE6] bg-white px-3.5 py-2 text-xs font-bold text-[#3D2C4A] transition-colors hover:border-[#C2456A] hover:text-[#C2456A]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back
            </button>
          </div>
          
          {/* Left Column: Status Banner & Offer / Unlocked Box */}
          <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-5">
            
            {/* Top Status Header */}
            <div className="flex gap-4 items-start">
              <span
                className="shrink-0 w-14 h-14 rounded-xl grid place-items-center shadow-xs"
                style={{ background: H.iconBg }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={H.iconPath} />
                </svg>
              </span>
              <div>
                <span
                  className="inline-block rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-wider"
                  style={{ background: H.chipBg, color: H.chipInk }}
                >
                  {H.chip}
                </span>
                <h1 className="mt-1.5 mb-1 text-[clamp(28px,4.5vw,40px)] font-extrabold text-[#3D2C4A] leading-[1.1]">
                  {H.title}
                </h1>
                <p className="m-0 text-[17px] text-[#4A3A57] leading-relaxed">
                  {H.line}
                </p>
              </div>
            </div>

            {/* Error notice if add-on payment failed */}
            {addonError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0 text-rose-500" />
                <span>{addonError}</span>
              </div>
            )}

            {/* The HerNext offer does not apply to My Body, My Bubble eBook orders. */}
            {!hasCourse && !hasBubbleEbook && (
              <section
                aria-labelledby="of-h"
                className="sc-pop relative bg-white border-[2.5px] border-[#F4A3B4] rounded-[28px] overflow-hidden shadow-xs"
              >
                {/* Offer Top Banner */}
                <div className="bg-[#FDEFF0] p-4 sm:p-5 flex flex-wrap gap-4 items-center">
                  {/* Phone illustration with play button & garden sprouts */}
                  <svg width="64" height="106" viewBox="0 0 120 200" aria-hidden="true" className="shrink-0">
                    <rect x="6" y="4" width="108" height="192" rx="18" fill="#3D2C4A" />
                    <rect x="12" y="14" width="96" height="172" rx="12" fill="#D4EFE4" />
                    <path d="M12 140 C 40 120, 80 150, 108 130 V186 H12z" fill="#A8D8BE" />
                    <g transform="translate(36 130)">
                      <path d="M0 30V6" stroke="#5FA27F" strokeWidth="3" />
                      <circle cy="2" r="8" fill="#8EBFE0" />
                    </g>
                    <g transform="translate(60 124)">
                      <path d="M0 36V6" stroke="#5FA27F" strokeWidth="3" />
                      <circle cy="2" r="9" fill="#F4A3B4" />
                    </g>
                    <g transform="translate(84 132)">
                      <path d="M0 28V6" stroke="#5FA27F" strokeWidth="3" />
                      <circle cy="2" r="7" fill="#FFE08A" />
                    </g>
                    <rect x="22" y="28" width="76" height="40" rx="10" fill="#FFFFFF" />
                    <rect x="30" y="38" width="40" height="5" rx="2.5" fill="#3D2C4A" opacity=".7" />
                    <rect x="30" y="50" width="56" height="4" rx="2" fill="#3D2C4A" opacity=".3" />
                    <circle cx="60" cy="96" r="16" fill="#FFFFFF" opacity=".9" />
                    <path d="M55 88v16l13-8z" fill="#C2456A" />
                  </svg>

                  <div className="flex-[1_1_240px] min-w-0">
                    <span className="inline-block bg-[#3D2C4A] text-white rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider">
                      {O.kicker}
                    </span>
                    <h2 id="of-h" className="mt-2 mb-1 text-[clamp(22px,3vw,28px)] font-bold text-[#3D2C4A] leading-[1.2]">
                      {O.title}
                    </h2>
                    <p className="m-0 text-sm sm:text-base text-[#4A3A57] leading-relaxed">
                      {O.line}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-3xl sm:text-4xl font-extrabold text-[#3D2C4A] leading-none">
                      {O.price}
                    </div>
                    <s className="text-sm sm:text-base text-[#8A7896]">₹499</s>
                  </div>
                </div>

                {/* Offer Body */}
                <div className="p-4 sm:p-5 flex flex-col gap-3.5">
                  <ul className="m-0 p-0 list-none flex flex-col gap-1.5 text-sm sm:text-[15px] text-[#3D2C4A]">
                    <li className="flex gap-2.5">
                      <span aria-hidden="true" className="shrink-0 text-[#2F7F62] font-extrabold">✓</span>
                      <span>15 expert video lessons in Hinglish, about 15 minutes each</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span aria-hidden="true" className="shrink-0 text-[#2F7F62] font-extrabold">✓</span>
                      <span>Games, quizzes and badges in her own Bloom Garden</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span aria-hidden="true" className="shrink-0 text-[#2F7F62] font-extrabold">✓</span>
                      <span>A private diary and journal, just for her</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span aria-hidden="true" className="shrink-0 text-[#2F7F62] font-extrabold">✓</span>
                      <span>Your parent space: her progress, plus a preview of every lesson</span>
                    </li>
                    <li className="flex gap-2.5">
                      <span aria-hidden="true" className="shrink-0 text-[#2F7F62] font-extrabold">✓</span>
                      <span>7-day refund · lifetime access · starts instantly</span>
                    </li>
                  </ul>

                  {O.payNow && (
                    <div className="flex flex-col gap-1.5 mt-1">
                      <button
                        type="button"
                        onClick={handleBuyCourseNow}
                        disabled={isProcessingAddon}
                        style={{
                          fontFamily: "'Noto Sans', system-ui, sans-serif",
                          minHeight: '54px',
                          borderRadius: '999px',
                          border: 'none',
                          background: '#C2456A',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '17px',
                          lineHeight: 1.2,
                        }}
                        className="w-full hover:bg-[#A8365A] active:bg-[#942C4E] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 px-6 py-3.5 shadow-none"
                      >
                        {isProcessingAddon ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <span>Add HerNext for ₹299</span>
                        )}
                      </button>
                      <span className="text-[13px] text-[#6E5B7A] text-center">
                        One payment on Razorpay. No sign-in needed now.
                      </span>
                    </div>
                  )}

                  {O.codWait && (
                    <div className="flex flex-col gap-2.5 mt-1">
                      <button
                        type="button"
                        onClick={handleBuyCourseNow}
                        style={{
                          fontFamily: "'Noto Sans', system-ui, sans-serif",
                          minHeight: '54px',
                          borderRadius: '999px',
                          border: 'none',
                          background: '#C2456A',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '17px',
                          lineHeight: 1.2,
                        }}
                        className="w-full hover:bg-[#A8365A] active:bg-[#942C4E] active:scale-[0.99] transition-all flex items-center justify-center cursor-pointer shadow-none px-6 py-3.5"
                      >
                        Can’t wait? Start now at ₹299
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemindActive(!remindActive)}
                        style={{
                          fontFamily: "'Noto Sans', system-ui, sans-serif",
                          minHeight: '48px',
                          borderRadius: '999px',
                          fontWeight: 700,
                          fontSize: '15px',
                          lineHeight: 1.2,
                        }}
                        className={`w-full transition-all flex items-center justify-center cursor-pointer px-6 py-3 border ${
                          remindActive
                            ? 'border-[#2F7F62]/40 bg-[#EAF7F1] text-[#24735A]'
                            : 'border-[#E2D6DE] bg-white text-[#3D2C4A] hover:bg-[#FFFAF6]'
                        }`}
                      >
                        {remindActive ? '✓ We’ll remind you on WhatsApp' : 'Remind me on WhatsApp'}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* UNLOCKED SECTION: Rendered when HerNext is unlocked */}
            {hasCourse && (
              <section
                aria-labelledby="un-h"
                className="sc-pop bg-white rounded-xl p-6 flex flex-col gap-5 border border-[#C6E8D8] border-l-4 border-l-[#2F7F62] shadow-[0_8px_24px_rgba(61,44,74,0.05)]"
              >
                <div className="flex gap-3.5 items-center">
                  <img
                    src="/home-template/img/gigi-face.webp"
                    alt="Gigi"
                    className="w-12 h-12 rounded-lg object-cover border border-[#E9DDE6] shrink-0 bg-[#FBD3DC]"
                  />
                  <div>
                    <span className="text-[11px] font-extrabold tracking-wider text-[#24735A] uppercase">
                      HERNEXT IS UNLOCKED
                    </span>
                    <h2 id="un-h" className="mt-0.5 mb-0 text-[22px] sm:text-[24px] font-extrabold text-[#3D2C4A] leading-[1.2]">
                      {needsShipping
                        ? 'She can start today, before the book arrives'
                        : 'She can start her first lesson right now'}
                    </h2>
                  </div>
                </div>

                <ol className="m-0 p-0 list-none flex flex-col gap-3">
                  <li className="flex gap-3 items-start">
                    <span className="shrink-0 w-7 h-7 rounded-md bg-[#2F7F62] text-white grid place-items-center font-extrabold text-xs">
                      1
                    </span>
                    <div>
                      <strong className="text-sm sm:text-[15px] text-[#3D2C4A]">
                        {isAuthenticated
                          ? 'You’re signed in'
                          : recipientPhone
                          ? `Sign in with ${recipientPhone}`
                          : 'Sign in with your phone number'}
                      </strong>
                      <div className="text-[13.5px] text-[#5E4B6B] leading-snug">
                        {isAuthenticated
                          ? 'Your course access is active on your account.'
                          : 'The number you just used. We’ll send an OTP.'}
                      </div>
                    </div>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="shrink-0 w-7 h-7 rounded-md bg-[#EAF7F1] text-[#24735A] border border-[#C6E8D8] grid place-items-center font-extrabold text-xs">
                      2
                    </span>
                    <div>
                      <strong className="text-sm sm:text-[15px] text-[#3D2C4A]">
                        {hasLearners ? 'Learner profile ready' : 'Set up her profile'}
                      </strong>
                      <div className="text-[13.5px] text-[#5E4B6B] leading-snug">
                        {hasLearners
                          ? 'Her lessons, badges, and private diary are ready in her space.'
                          : 'Her name, an avatar and a secret PIN. About 2 minutes.'}
                      </div>
                    </div>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="shrink-0 w-7 h-7 rounded-md bg-[#EAF7F1] text-[#24735A] border border-[#C6E8D8] grid place-items-center font-extrabold text-xs">
                      3
                    </span>
                    <div>
                      <strong className="text-sm sm:text-[15px] text-[#3D2C4A]">Hand her the phone</strong>
                      <div className="text-[13.5px] text-[#5E4B6B] leading-snug">
                        Gigi takes it from there, starting with Lesson 1.1.
                      </div>
                    </div>
                  </li>
                </ol>

                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href={dashboardNextHref}
                    className="w-full min-h-[48px] rounded-lg bg-[#C2456A] hover:bg-[#A8365A] active:scale-[0.99] text-white font-bold text-[15.5px] transition-all flex justify-center items-center text-center no-underline px-6 py-3"
                  >
                    {isAuthenticated
                      ? hasLearners
                        ? 'Open HerNext in Dashboard →'
                        : 'Set up her profile & start →'
                      : 'Sign in & set up →'}
                  </Link>
                  <span className="text-[12.5px] text-[#6E5B7A] text-center">
                    We’ve also sent this link on WhatsApp.
                  </span>
                </div>
              </section>
            )}

            {/* Show the Bubble reading guide even if the order also includes HerNext. */}
            {hasEbook && (!hasCourse || hasBubbleEbook) && (
              <section
                aria-labelledby="eb-h"
                className="sc-pop bg-white rounded-xl p-6 flex flex-col gap-5 border border-[#E3D3EE] border-l-4 border-l-[#674B9B] shadow-[0_8px_24px_rgba(61,44,74,0.05)]"
              >
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-[#674B9B] uppercase">
                    READING SPACE UNLOCKED
                  </span>
                  <h2 id="eb-h" className="mt-0.5 mb-0 text-[22px] sm:text-[24px] font-extrabold text-[#3D2C4A] leading-[1.2]">
                    Ready to read with {hasBubbleEbook ? 'Tara' : 'Gigi'}
                  </h2>
                </div>

                <ol className="m-0 p-0 list-none flex flex-col gap-3">
                  <li className="flex gap-3 items-start">
                    <span className="shrink-0 w-7 h-7 rounded-md bg-[#674B9B] text-white grid place-items-center font-extrabold text-xs">
                      1
                    </span>
                    <div>
                      <strong className="text-sm sm:text-[15px] text-[#3D2C4A]">
                        {isAuthenticated
                          ? 'You’re signed in'
                          : recipientPhone
                          ? `Sign in with ${recipientPhone}`
                          : 'Sign in with your phone number'}
                      </strong>
                      <div className="text-[13.5px] text-[#5E4B6B] leading-snug">
                        {isAuthenticated
                          ? 'Your purchase is linked to your Infano.Care account.'
                          : 'Use your phone number to sign in via OTP.'}
                      </div>
                    </div>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="shrink-0 w-7 h-7 rounded-md bg-[#F6F0FC] text-[#674B9B] border border-[#E3D3EE] grid place-items-center font-extrabold text-xs">
                      2
                    </span>
                    <div>
                      <strong className="text-sm sm:text-[15px] text-[#3D2C4A]">
                        {hasLearners ? 'Learner profile ready' : 'Create her learner profile'}
                      </strong>
                      <div className="text-[13.5px] text-[#5E4B6B] leading-snug">
                        {hasLearners
                          ? 'Her reading progress, badges, and keepsakes are saved to her profile.'
                          : 'Add her name and age so her reading progress and badges are saved.'}
                      </div>
                    </div>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="shrink-0 w-7 h-7 rounded-md bg-[#F6F0FC] text-[#674B9B] border border-[#E3D3EE] grid place-items-center font-extrabold text-xs">
                      3
                    </span>
                    <div>
                      <strong className="text-sm sm:text-[15px] text-[#3D2C4A]">Open her Reading Space</strong>
                      <div className="text-[13.5px] text-[#5E4B6B] leading-snug">
                        {hasBubbleEbook
                          ? 'Read Tara’s story, listen to narration, and play interactive activities.'
                          : 'Read all 232 pages, listen to narration, and play interactive activities.'}
                      </div>
                    </div>
                  </li>
                </ol>

                <div className="pt-1">
                  <Link
                    href={dashboardNextHref}
                    className="w-full min-h-[48px] rounded-lg bg-[#674B9B] hover:bg-[#5A4089] active:scale-[0.99] text-white font-bold text-[15.5px] transition-all flex justify-center items-center text-center no-underline px-6 py-3"
                  >
                    {dashboardNextLabel} →
                  </Link>
                </div>
              </section>
            )}

            {/* Bottom Actions */}
            {((!hasCourse && !hasEbook) || needsShipping) && (
              <div className="flex flex-wrap gap-2.5 mt-1">
                {!hasCourse && !hasEbook && (
                  <Link
                    href={isAuthenticated ? '/dashboard' : '/login'}
                    className="min-h-[46px] rounded-lg bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm flex-[1_1_200px] flex justify-center items-center text-center no-underline transition-colors px-5"
                  >
                    {isAuthenticated ? 'Go to Dashboard' : 'Sign in to Dashboard'}
                  </Link>
                )}
                {needsShipping && (
                  <Link
                    href="/dashboard/orders"
                    className="min-h-[46px] rounded-lg border border-[#3D2C4A] bg-white hover:bg-[#FBF8F6] text-[#3D2C4A] font-bold text-sm flex-[1_1_180px] flex justify-center items-center text-center no-underline transition-colors px-5"
                  >
                    Track my order
                  </Link>
                )}
              </div>
            )}

            {/* Help Note */}
            <div className="text-sm text-[#5E4B6B]">
              Need help with your order? connect@infano.care · WhatsApp +91 9380228388
            </div>

          </div>

          {/* Right Column: Receipt Card */}
          <aside
            aria-labelledby="rc-h"
            className="flex-[1_1_360px] min-w-0 bg-white border border-[#EDE2E9] rounded-xl p-6 flex flex-col gap-4 shadow-[0_8px_24px_rgba(61,44,74,0.05)]"
          >
            {/* Header + Payment Status Pill */}
            <div className="flex items-center justify-between gap-2">
              <h2
                id="rc-h"
                className="m-0 text-[12px] font-extrabold tracking-[0.12em] text-[#6E5B7A] uppercase"
              >
                Receipt
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-wide ${
                  isCod
                    ? 'bg-[#FDEFF0] text-[#A8365A]'
                    : 'bg-[#EAF7F1] text-[#24735A]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isCod ? 'bg-[#C2456A]' : 'bg-[#2F7F62]'
                  }`}
                />
                {isCod ? 'Pay on delivery' : 'Paid'}
              </span>
            </div>

            {/* Order ID & Invoice ID Rows */}
            <div className="rounded-lg bg-[#FBF8F6] border border-[#F1E4E8] px-3.5 py-2.5 text-sm flex flex-col gap-1.5">
              <div className="flex justify-between items-center gap-2">
                <span className="text-[#6E5B7A] font-semibold">Order ID</span>
                <div className="flex items-center gap-1.5">
                  <strong className="font-mono text-[13.5px] font-extrabold text-[#3D2C4A]">
                    {formattedOrderId}
                  </strong>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="p-1 rounded-md text-[#6E5B7A] hover:text-[#3D2C4A] hover:bg-white transition-colors"
                    title="Copy Order ID"
                    aria-label="Copy Order ID"
                  >
                    {copied ? <Check size={14} className="text-[#2F7F62]" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              {invoiceId && (
                <div className="flex justify-between items-center gap-2 pt-1.5 border-t border-[#EFE5DF]">
                  <span className="text-[#6E5B7A] font-semibold text-xs">Invoice ID</span>
                  <span className="font-mono text-xs font-bold text-[#3D2C4A]">{invoiceId}</span>
                </div>
              )}
            </div>

            {/* Purchased Items List */}
            <div className="flex flex-col gap-3 border-t border-[#F1E4E8] pt-3.5">
              {receiptItems.map((item, idx) => (
                <div
                  key={`${item.productId || item.title}-${idx}`}
                  className="flex gap-3 items-start justify-between"
                >
                  <div className="flex gap-3 items-start min-w-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-14 h-14 rounded-lg object-cover border border-[#EDE2E9] shrink-0 bg-[#FBF8F6]"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-[#FDEFF0] border border-[#F1E4E8] grid place-items-center shrink-0">
                        <svg width="38" height="34" viewBox="0 0 120 100" aria-hidden="true">
                          <rect x="6" y="8" width="56" height="80" rx="6" fill="#F4A3B4" />
                          <rect x="6" y="8" width="10" height="80" rx="3" fill="#E8738A" />
                          <circle cx="40" cy="38" r="13" fill="#FFF4C7" />
                          <circle cx="32" cy="28" r="5" fill="#3D2C4A" />
                          <circle cx="48" cy="28" r="5" fill="#3D2C4A" />
                          <circle cx="40" cy="40" r="8" fill="#D9A07E" />
                          <rect x="22" y="62" width="34" height="5" rx="2.5" fill="#FFFFFF" />
                          <rect x="58" y="20" width="52" height="70" rx="6" fill="#D4EFE4" stroke="#FFFFFF" strokeWidth="3" />
                          <circle cx="84" cy="66" r="10" fill="#FFE08A" />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0">
                      <strong className="block text-[15px] font-extrabold text-[#3D2C4A] leading-snug">
                        {item.title}
                      </strong>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="inline-block rounded-md bg-[#F5EFF8] px-2 py-0.5 text-[11px] font-bold text-[#5A4385]">
                          {formatItemTypeLabel(item)}
                        </span>
                        {(item.productCode || item.productId) && (
                          <span className="font-mono text-[11px] font-bold text-[#6E5B7A]">
                            {item.productCode || formatProductId(item.productId, item.type)}
                          </span>
                        )}
                        <span className="text-[12.5px] font-semibold text-[#6E5B7A]">
                          · Qty {item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                  {item.lineTotal > 0 && (
                    <span className="text-[15px] font-extrabold text-[#3D2C4A] shrink-0 pt-0.5">
                      {formatMoney(item.lineTotal, activeCurrency)}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Breakdown List */}
            <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-2 gap-x-4 text-[14.5px] border-t border-dashed border-[#E6D9E2] pt-3.5">
              <dt className="text-[#5E4B6B]">Subtotal</dt>
              <dd className="m-0 text-right font-bold text-[#3D2C4A]">
                {formatMoney(subtotalAmount, activeCurrency)}
              </dd>

              {discountAmount > 0 && (
                <>
                  <dt className="text-[#2F7F62] font-semibold">
                    Discount{orderSnapshot?.couponCode ? ` (${orderSnapshot.couponCode})` : ''}
                  </dt>
                  <dd className="m-0 text-right font-bold text-[#2F7F62]">
                    -{formatMoney(discountAmount, activeCurrency)}
                  </dd>
                </>
              )}

              {boughtCourse && (
                <>
                  <dt className="text-[#5E4B6B]">HerNext course (Add-on)</dt>
                  <dd className="m-0 text-right font-bold text-[#3D2C4A]">
                    {formatMoney(299, activeCurrency)}
                  </dd>
                </>
              )}

              {needsShipping && (
                <>
                  <dt className="text-[#5E4B6B]">Shipping</dt>
                  <dd
                    className={`m-0 text-right font-bold ${
                      shippingAmount === 0 ? 'text-[#2F7F62]' : 'text-[#3D2C4A]'
                    }`}
                  >
                    {shippingAmount === 0 ? 'Free' : formatMoney(shippingAmount, activeCurrency)}
                  </dd>
                </>
              )}

              {codFeeAmount > 0 && (
                <>
                  <dt className="text-[#5E4B6B]">Cash on delivery fee</dt>
                  <dd className="m-0 text-right font-bold text-[#3D2C4A]">
                    {formatMoney(codFeeAmount, activeCurrency)}
                  </dd>
                </>
              )}
            </dl>

            {/* Total Paid / Due Highlight Box */}
            <div className="rounded-lg bg-[#FBF8F6] border border-[#F1E4E8] p-3.5 flex flex-col gap-1">
              <div className="flex justify-between items-baseline">
                <span className="text-[12px] font-extrabold tracking-[0.08em] text-[#6E5B7A] uppercase">
                  {isCod ? 'Pay on delivery' : 'Total paid'}
                </span>
                <strong className="text-[28px] font-black text-[#3D2C4A] leading-none">
                  {formatMoney(finalTotal, activeCurrency)}
                </strong>
              </div>
              <div className="text-[12.5px] font-medium text-[#6E5B7A]">
                {isCod ? 'Cash or UPI on delivery' : 'Paid online · Today'}
              </div>
            </div>

            {/* Delivery / Digital Access Promise Card */}
            <div
              className={`rounded-lg px-3.5 py-3 text-[13.5px] leading-snug flex items-start gap-2.5 ${
                needsShipping
                  ? 'bg-[#EAF7F1]/80 border border-[#C6E8D8] text-[#24533F]'
                  : 'bg-[#F6F0FC] border border-[#E3D3EE] text-[#4F3680]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 shrink-0 w-5 h-5 rounded-full grid place-items-center text-[11px] font-black text-white ${
                  needsShipping ? 'bg-[#2F7F62]' : 'bg-[#674B9B]'
                }`}
              >
                ✓
              </span>
              <div>
                {needsShipping ? (
                  <>
                    <strong>Delivery:</strong> by {deliveryDate}
                    {city || pincode
                      ? ` to ${[city, pincode].filter(Boolean).join(' ')}`
                      : ''}
                    . Updates on WhatsApp.
                  </>
                ) : (
                  <>
                    <strong>Instant access:</strong> Unlocked immediately in your Infano.Care
                    account.
                  </>
                )}
              </div>
            </div>
          </aside>

        </main>
      </div>
    </>
  );
}

export default function PurchaseSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FBF8F6] flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#C2456A]"></div>
        </div>
      }
    >
      <PurchaseSuccessContent />
    </Suspense>
  );
}
