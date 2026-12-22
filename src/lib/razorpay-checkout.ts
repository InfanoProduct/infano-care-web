import { ShopService } from '@/services/shop.service';

export interface OpenRazorpayOptions {
  orderRes: {
    razorpayOrderId?: string | null;
    razorpayKeyId?: string | null;
    totalAmount: number;
    currency?: string | null;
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
    if (orderRes.totalAmount === 0 || (orderRes as any).paymentStatus === 'COMPLETED') {
      await onSuccess();
      return;
    }
    onError('Could not initialize payment order. Please try again.');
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
      const verifyPayload = {
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
      };
      try {
        sessionStorage.setItem('infano_pending_verification', JSON.stringify(verifyPayload));
      } catch {
        // ignore storage errors
      }
      try {
        await ShopService.verifyPayment(verifyPayload);
        try { sessionStorage.removeItem('infano_pending_verification'); } catch {}
        await onSuccess();
      } catch {
        // Auto-retry once on transient network drop before surfacing recovery guidance
        try {
          await new Promise((r) => setTimeout(r, 1200));
          await ShopService.verifyPayment(verifyPayload);
          try { sessionStorage.removeItem('infano_pending_verification'); } catch {}
          await onSuccess();
        } catch (verifyErr: any) {
          onError(
            `${verifyErr?.message || 'Payment verification failed.'} Payment Ref: ${verifyPayload.razorpayPaymentId || 'N/A'}. Please contact support with this reference — do not pay again.`
          );
        }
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
