// Only coarse page classes go to vendors. Never forward a URL, form, profile or cart.
export type Choices = { analytics: boolean; ads: boolean };
export const preferenceKey = 'infano.optional.v1';
export const lifetime = 180 * 86400000;
export function parseChoices(raw: string | null, now = Date.now()) {
  try {
    const p = JSON.parse(raw || 'null');
    if (p?.version === 1 && typeof p.analytics === 'boolean' && typeof p.ads === 'boolean'
      && Number.isSafeInteger(p.at) && p.at <= now && now - p.at < lifetime) {
      return { analytics: p.analytics, ads: p.ads, at: p.at };
    }
  } catch { /* Corrupt preference is not consent. */ }
  return null;
}

export function marketingPage(path: string) {
  const p = path.replace(/^\/(?:en-us|en-uk|en-fr|fr)(?=\/|$)/i, '').replace(/\/$/, '');
  if (p === '') return 'home';
  if (p === '/parents' || p === '/program-enrollment') return 'parents';
  if (p === '/all-products') return 'catalog';
  if (p === '/programs/booking-success' || p === '/purchase-success') return 'confirmation';
  if (/^\/checkout(?:\/[\w-]+)?$/.test(p)) return 'checkout';
  if (/^\/(?:products|programs)\/[\w-]+$/.test(p) ||
      p === '/gigi-the-awkward-age-book' || p === '/gigi-the-awkward-age-ebook') return 'product';
  return null;
}

export function parentAudience(role?: string, profile?: string) {
  return profile !== 'DAUGHTER' && (!role || role === 'PARENT' || role === 'GUARDIAN');
}

type EventName = 'page_view' | 'view_item' | 'add_to_cart' | 'begin_checkout' | 'generate_lead' | 'sign_up';
type Page = NonNullable<ReturnType<typeof marketingPage>>;
type Event = { event: EventName; page: Page } | {
  event: 'purchase'; page: Page; ecommerce: { currency: string; value: number; transaction_id: string };
};

let active: { send: (event: Event) => void; allowed: () => boolean } | null = null;
export function connectMarketing(send: (event: Event) => void, allowed: () => boolean) {
  const connection = { send, allowed };
  active = connection;
  return () => { if (active === connection) active = null; };
}

function currentPage() {
  return typeof window !== 'undefined' && active?.allowed() ? marketingPage(window.location.pathname) : null;
}

export function trackMarketing(event: EventName) {
  const page = currentPage();
  if (!page) return;
  try { active?.send({ event, page }); }
  catch { /* A blocked vendor must not interrupt shopping. */ }
}

// Called only after the API confirms payment. Never use success URL parameters.
export async function trackPaidOrder(order: {
  paymentStatus?: string; razorpayOrderId?: string | null; amount?: number; currency?: string;
}) {
  const connection = active;
  const page = currentPage();
  const { paymentStatus, razorpayOrderId, amount, currency } = order;
  if (!connection || !page || paymentStatus !== 'COMPLETED' ||
    !razorpayOrderId || !/^order_[A-Za-z0-9]+$/.test(razorpayOrderId) ||
    typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 ||
    !currency || !['INR', 'USD', 'GBP', 'EUR'].includes(currency)) return;

  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('infano:purchase:' + razorpayOrderId));
    const id = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    const key = 'infano.conversion.' + id;
    const emit = () => {
      if (active !== connection || !currentPage() || localStorage.getItem(key)) return;
      localStorage.setItem(key, String(Date.now()));
      connection.send({ event: 'purchase', page, ecommerce: { currency, value: amount, transaction_id: id } });
    };
    if (navigator.locks) await navigator.locks.request(key, emit);
    else emit();
  } catch { /* Measurement must never block an order or retry with a raw ID. */ }
}

export function clearConversionMarkers(all = false) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith('infano.conversion.') &&
        (all || Number(localStorage.getItem(key)) < Date.now() - lifetime)) localStorage.removeItem(key);
    }
  } catch { /* Optional storage unavailable. */ }
}
