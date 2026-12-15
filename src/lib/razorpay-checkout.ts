import { trackPaidOrder } from './marketing-events';
import { ShopService } from '@/services/shop.service';

export interface OpenRazorpayOptions {
  orderRes: {
    razorpayOrderId?: string | null;
    razorpayKeyId?: string | null;
    totalAmount: number;
    currency?: string | null;
    paymentMethod?: string;
  };
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  onSuccess: () => void | Promise<void>;
  onError: (message: string) => void;
  onDismiss?: () => void;
}

export async function ensureRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if ((window as any).Razorpay) return true;

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean((window as any).Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean((window as any).Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openRazorpayCheckout({
  orderRes,
  description,
  prefill,
  onSuccess,
  onError,
  onDismiss,
}: OpenRazorpayOptions): Promise<void> {
  if (!orderRes.razorpayOrderId) {
    if (orderRes.paymentMethod === "COD") await onSuccess();
    else onError("Online payment is unavailable for this order.");
    return;
  }

  const loaded = await ensureRazorpayScript();
  const RazorpaySDK = (window as any).Razorpay;
  if (!loaded || !RazorpaySDK) {
    onError('Payment gateway is still loading. Please try again in a moment.');
    return;
  }

  const rzp = new RazorpaySDK({
    key: orderRes.razorpayKeyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount: Math.round(orderRes.totalAmount * 100),
    currency: orderRes.currency || 'INR',
    name: 'Infano Care',
    description: description.slice(0, 120),
    order_id: orderRes.razorpayOrderId,
    prefill,
    theme: { color: '#C2456A' },
    handler: async (response: any) => {
      try {
        const confirmation = {
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        };
        let verified = await ShopService.verifyPayment(confirmation);
        for (let attempt=0; verified?.paymentStatus === "PENDING" && attempt<4; attempt++) {
          await new Promise(resolve=>setTimeout(resolve,2000));
          verified = await ShopService.verifyPayment(confirmation);
        }
        if (verified?.paymentStatus !== "COMPLETED" || verified.razorpayOrderId !== orderRes.razorpayOrderId) {
          onError("Payment confirmation is pending. Check your orders before attempting another payment.");
          return;
        }
        if (verified?.razorpayOrderId === orderRes.razorpayOrderId) {
          void trackPaidOrder({
            paymentStatus: verified.paymentStatus, razorpayOrderId: verified.razorpayOrderId,
            amount: verified.totalAmount, currency: verified.currency,
          });
        }
        await onSuccess();
      } catch {
        onError('We could not confirm payment yet. Check your orders or contact support before paying again.');
      }
    },
    modal: {
      ondismiss: () => onDismiss?.(),
    },
  });

  rzp.on('payment.failed', (resp: any) => {
    onError(resp?.error?.description || 'Payment failed. Please try again.');
  });

  rzp.open();
}
