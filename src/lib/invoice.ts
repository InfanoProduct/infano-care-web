// Invoice data model. Fields marked CONFIRM need Infano's finance/legal team before use.
export interface InvoiceLine {
  name: string;
  description: string;
  hsnSac: string;
  qty: number;
  rate: number;
  gstRate?: number;
  taxableVal?: number;
  cgstAmt?: number;
  sgstAmt?: number;
}
export interface Invoice {
  number: string; date: string; orderId: string; placeOfSupply: string; paidAt: string; method: string; statusLabel?: string; learner?: string; currency: 'INR';
  seller: { legalName: string; address: string; cin?: string; pan?: string; gstin: string; email: string; phone: string };
  billTo: { name: string; contact: string; address: string; gstin?: string };
  shipTo: { heading: string; name: string; line1: string; line2: string };
  lines: InvoiceLine[];
  bundle?: { name: string; price: number; credit?: number; creditFrom?: string };
  discount?: number;
  shipping: number | null; // null = not applicable
  gstOverride?: { taxable: number; cgst: number; sgst: number };
}

const SELLER = { legalName: 'Berry Bird Technologies Pvt Ltd', address: 'Koramangala, Bengaluru, Karnataka, India', gstin: '29AAFCI8765A1Z2', email: 'connect@infano.care', phone: '+91 9380228388' };
const BILL = { name: 'Customer', contact: '', address: 'India' };
const DIGITAL = { heading: 'DELIVERED TO', name: 'Infano account', line1: 'Digital delivery, available right after payment', line2: '' };
const common = { placeOfSupply: 'Karnataka, India', method: 'Online Payment', learner: undefined, currency: 'INR' as const, seller: SELLER, billTo: BILL };

export const SAMPLE_INVOICES: Record<'full' | 'upgrade' | 'ebook', Invoice> = {
  full: { ...common, number: 'INF-INV-202611-000482', date: '3 Nov 2026', orderId: 'INF-26114821', paidAt: '3 Nov 2026',
    shipTo: { heading: 'SHIP TO', name: 'Customer', line1: 'Bengaluru, Karnataka, India', line2: 'Standard courier · plain packaging' },
    lines: [{ name: 'The Awkward Age book', description: 'Paperback book, 230 pages', hsnSac: 'HSN 4901', qty: 1, rate: 499, gstRate: 0 },
      { name: 'Gigi’s Field Guide', description: 'Paperback activity workbook, 90 pages', hsnSac: 'HSN 4901', qty: 1, rate: 349, gstRate: 0 },
      { name: 'GirlHood: HerNext course', description: 'Online course · 15 video lessons · lifetime access', hsnSac: 'SAC 999293 / 999294', qty: 1, rate: 499, gstRate: 18 }],
    bundle: { name: 'The Awkward Age complete bundle', price: 1099 }, shipping: 0 },
  upgrade: { ...common, number: 'INF-INV-202611-000517', date: '12 Nov 2026', orderId: 'INF-26115007', paidAt: '12 Nov 2026', shipTo: DIGITAL,
    lines: [{ name: 'GirlHood: HerNext course', description: 'Online course · 15 video lessons · lifetime access', hsnSac: 'SAC 999293 / 999294', qty: 1, rate: 499, gstRate: 18 }],
    bundle: { name: 'eBook + HerNext bundle price', price: 699, credit: 299, creditFrom: 'INF-INV-202610-000390' }, shipping: null },
  ebook: { ...common, number: 'INF-INV-202610-000390', date: '28 Oct 2026', orderId: 'INF-26103994', paidAt: '28 Oct 2026', shipTo: DIGITAL,
    lines: [{ name: 'The Awkward Age eBook', description: 'eBook · 9 chapters + 36 activities · lifetime access', hsnSac: 'OIDAR / Service', qty: 1, rate: 299, gstRate: 18 }], shipping: null },
};

export interface InvoiceTotals {
  list: number;
  bundleSaving: number;
  bundlePrice?: number;
  credit: number;
  discount: number;
  shipping: number | null;
  taxable: number;
  cgst: number;
  sgst: number;
  tax: number;
  total: number;
}
export function totals(inv: Invoice): InvoiceTotals {
  const list = inv.lines.reduce((a, l) => a + l.rate * l.qty, 0);
  const credit = inv.bundle?.credit || 0;
  const discount = inv.discount || 0;
  const afterBundle = inv.bundle ? inv.bundle.price : list;
  const bundleSaving = inv.bundle && !credit ? list - inv.bundle.price : 0;
  const total = Math.max(0, afterBundle - credit - discount + (inv.shipping || 0));
  const taxable = inv.gstOverride
    ? inv.gstOverride.taxable
    : inv.lines.reduce((a, l) => a + (l.taxableVal ?? l.rate * l.qty), 0);
  const cgst = inv.gstOverride
    ? inv.gstOverride.cgst
    : Math.round(inv.lines.reduce((a, l) => a + (l.cgstAmt ?? 0), 0) * 100) / 100;
  const sgst = inv.gstOverride
    ? inv.gstOverride.sgst
    : Math.round(inv.lines.reduce((a, l) => a + (l.sgstAmt ?? 0), 0) * 100) / 100;
  const tax = Math.round((cgst + sgst) * 100) / 100;
  return {
    list,
    bundleSaving,
    bundlePrice: credit ? inv.bundle?.price : undefined,
    credit,
    discount,
    shipping: inv.shipping,
    taxable: Math.round(taxable * 100) / 100,
    cgst,
    sgst,
    tax,
    total,
  };
}

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const w2 = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
const w3 = (n: number) => (n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' : '') : '') + (n % 100 ? w2(n % 100) : '');
/** Indian numbering with optional paise support. */
export function rupeesInWords(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  const whole = Math.floor(safe);
  const paise = Math.round((safe - whole) * 100);
  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const th = Math.floor((whole % 100000) / 1000);
  const rest = whole % 1000;
  const parts = [
    crore ? w2(crore) + ' Crore' : '',
    lakh ? w2(lakh) + ' Lakh' : '',
    th ? w2(th) + ' Thousand' : '',
    rest ? w3(rest) : '',
  ].filter(Boolean);
  const rupeesText = 'Indian Rupees ' + (parts.join(' ') || 'Zero');
  return paise > 0 ? `${rupeesText} and ${w2(paise)} Paise only` : `${rupeesText} only`;
}

export function buildInvoiceFromOrder(
  ord: {
    id: string;
    invoiceId: string;
    orderCode: string;
    title: string;
    items: Array<{
      title: string;
      subtitle?: string;
      qty?: number;
      quantity?: number;
      price?: number;
      unitPrice?: number;
      type?: string;
      format?: string;
      bundleItems?: Array<{ slug?: string; title?: string; type?: string; format?: string }>;
    }>;
    amount: number;
    subtotal?: number;
    discountAmount?: number;
    shippingCharge?: number;
    dateLabel?: string;
    paymentLabel?: string;
    paymentMethod?: string;
    createdAt?: Date | string;
    isPaid?: boolean;
    statusLabel?: string;
    accessText: string;
    hasPhysical?: boolean;
    addressText?: string;
    awbNumber?: string | null;
    raw?: {
      deliveryCharge?: number;
      discountAmount?: number;
      taxableAmount?: number;
      cgstAmount?: number;
      sgstAmount?: number;
      gstAmount?: number;
      gstNumber?: string | null;
      state?: string | null;
    };
  },
  customer: { name?: string; contact?: string; address?: string },
  learnerLabel?: string
): Invoice {
  const discount = Number(ord.discountAmount ?? ord.raw?.discountAmount ?? 0);
  const shipping = ord.hasPhysical
    ? Number(ord.shippingCharge ?? ord.raw?.deliveryCharge ?? 0)
    : null;

  const mapLine = (
    name: string,
    description: string,
    qty: number,
    rate: number,
    itemType?: string,
    itemFormat?: string
  ): InvoiceLine => {
    const normalizedType = String(itemType || '').toUpperCase();
    const normalizedFormat = String(itemFormat || '').toUpperCase();
    const isPrintBook =
      normalizedType === 'BOOK' ||
      normalizedType === 'WORKBOOK' ||
      (normalizedFormat === 'PHYSICAL' && (normalizedType === 'COMBO' || normalizedType === '')) ||
      (!normalizedType && Boolean(ord.hasPhysical) && /book|workbook|field guide/i.test(name) && !/ebook|course/i.test(name));
    const isEbook = normalizedType === 'EBOOK' || (!normalizedType && /ebook|e-book|pdf/i.test(name));
    const isHybridCombo = normalizedType === 'COMBO' && normalizedFormat === 'HYBRID';

    const gstRate = isPrintBook ? 0 : 18;
    const hsnSac = isPrintBook
      ? 'HSN 4901'
      : isEbook
        ? 'OIDAR / Service'
        : isHybridCombo
          ? 'HSN 4901 / SAC 999293'
          : 'SAC 999293 / 999294';
    const lineTotal = rate * qty;
    const taxableVal = gstRate > 0 ? Math.round((lineTotal / 1.18) * 100) / 100 : lineTotal;
    const gstAmt = Math.round((lineTotal - taxableVal) * 100) / 100;
    const cgstAmt = Math.round((gstAmt / 2) * 100) / 100;
    const sgstAmt = Math.round((gstAmt - cgstAmt) * 100) / 100;
    return {
      name,
      description,
      hsnSac,
      qty,
      rate,
      gstRate,
      taxableVal,
      cgstAmt,
      sgstAmt,
    };
  };

  const lines: InvoiceLine[] =
    ord.items && ord.items.length > 0
      ? ord.items.map((it) => {
          const categoryForBundleItem = (type?: string, format?: string) => {
            const t = String(type || '').toUpperCase();
            const f = String(format || '').toUpperCase();
            if (t === 'EBOOK' || (t === 'BOOK' && f === 'DIGITAL')) return 'eBook';
            if (t === 'BOOK') return 'Book (Paperback)';
            if (t === 'WORKBOOK') return 'Workbook (Paperback)';
            if (t === 'COURSE') return 'Course';
            return '';
          };
          const included =
            Array.isArray(it.bundleItems) && it.bundleItems.length > 0
              ? `Includes: ${it.bundleItems
                  .map((b) => {
                    const cat = categoryForBundleItem(b.type, b.format);
                    return `${b.title || b.slug || ''}${cat ? ` — ${cat}` : ''}`.trim();
                  })
                  .filter(Boolean)
                  .join(', ')}`
              : '';
          const baseDesc = it.subtitle || ord.accessText || '';
          const fullDesc = [baseDesc, included].filter(Boolean).join(' · ');
          return mapLine(
            it.title || ord.title,
            fullDesc,
            it.qty ?? it.quantity ?? 1,
            Number(it.unitPrice ?? it.price ?? ord.amount) || 0,
            it.type,
            it.format
          );
        })
      : [mapLine(ord.title, ord.accessText, 1, Number(ord.amount) || 0)];

  const rawTaxable = ord.raw?.taxableAmount;
  const rawCgst = ord.raw?.cgstAmount;
  const rawSgst = ord.raw?.sgstAmount;
  const hasServerGst =
    rawTaxable !== undefined &&
    rawCgst !== undefined &&
    rawSgst !== undefined &&
    (Number(rawTaxable) > 0 || Number(rawCgst) > 0 || Number(rawSgst) > 0);

  const formattedDate = ord.createdAt
    ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : ord.dateLabel && !/^paid on$|^ordered on$/i.test(ord.dateLabel)
      ? ord.dateLabel
      : '—';

  const rawMethod =
    ord.paymentMethod ||
    (ord.paymentLabel && !/^paid with$|^payment$/i.test(ord.paymentLabel) ? ord.paymentLabel : '');
  const cleanMethod = rawMethod
    ? rawMethod.replace(/\bvia razorpay\b/gi, '').replace(/\brazorpay\b/gi, 'Online Payment').trim() || 'Online Payment'
    : 'Online Payment';

  return {
    number: ord.invoiceId || ord.orderCode,
    date: formattedDate,
    orderId: ord.orderCode,
    placeOfSupply: ord.raw?.state ? `${ord.raw.state}, India` : 'India',
    paidAt: formattedDate,
    method: cleanMethod,
    statusLabel: ord.isPaid === false ? (ord.statusLabel || 'PENDING') : 'PAID',
    learner: learnerLabel,
    currency: 'INR',
    seller: {
      legalName: 'Berry Bird Technologies Pvt Ltd',
      address: 'Koramangala, Bengaluru, Karnataka, India',
      gstin: '29AAFCI8765A1Z2',
      email: 'connect@infano.care',
      phone: '+91 9380228388',
    },
    billTo: {
      name: customer.name || 'Parent',
      contact: customer.contact || '',
      address: customer.address || ord.addressText || 'India',
      gstin: ord.raw?.gstNumber || undefined,
    },
    shipTo: ord.hasPhysical
      ? {
          heading: 'SHIP TO',
          name: customer.name || 'Parent',
          line1: ord.addressText || customer.address || 'Shipping address on file',
          line2: ord.awbNumber ? `AWB ${ord.awbNumber}` : 'Standard courier · plain packaging',
        }
      : {
          heading: 'DELIVERED TO',
          name: learnerLabel ? `${learnerLabel.split(',')[0]}’s space in Infano` : 'Infano account',
          line1: 'Digital delivery, available right after payment',
          line2: customer.contact || '',
        },
    lines,
    discount: discount > 0 ? discount : undefined,
    shipping,
    gstOverride: hasServerGst
      ? {
          taxable: Number(rawTaxable),
          cgst: Number(rawCgst),
          sgst: Number(rawSgst),
        }
      : undefined,
  };
}
