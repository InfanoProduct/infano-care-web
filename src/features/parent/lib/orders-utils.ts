import type { ParentOrdersSummaryResponse } from "@/services/parent-space.service";
import {
  formatInvoiceId,
  formatOrderId,
  formatProductId,
  getCurrencySymbol,
} from "@/lib/utils";

export type OrderCategory = "DIGITAL" | "PHYSICAL" | "HYBRID";
export type UnifiedOrderSource = "SHOP" | "COURSE" | "PROGRAM";

export interface RawBundleItem {
  slug?: string;
  title?: string;
  type?: string;
  format?: string;
}

export function formatProductCategoryLabel(type?: string, format?: string): string {
  const t = String(type || "").toUpperCase();
  const f = String(format || "").toUpperCase();
  if (t === "EBOOK" || (t === "BOOK" && f === "DIGITAL")) return "eBook";
  if (t === "BOOK") return "Book (Paperback)";
  if (t === "WORKBOOK") return "Workbook (Paperback)";
  if (t === "COURSE") return "Course";
  if (t === "COMBO") return "Combo Bundle";
  if (f === "DIGITAL") return "eBook";
  if (f === "PHYSICAL") return "Book (Paperback)";
  return "";
}

export interface RawProduct {
  id?: string;
  title?: string;
  slug?: string;
  type?: string;
  format?: string;
  price?: number;
  imageUrl?: string | null;
  courseId?: string | null;
  bundleItems?: RawBundleItem[];
}

export interface RawOrderItem {
  productId?: string;
  bookId?: string;
  title?: string;
  type?: string;
  format?: string;
  imageUrl?: string | null;
  quantity?: number;
  price?: number;
  unitPrice?: number;
  product?: RawProduct | null;
  book?: RawProduct | null;
}

export interface RawShopOrder {
  id: string;
  invoiceId?: string | null;
  createdAt: string;
  totalAmount?: number;
  subtotal?: number;
  discountAmount?: number;
  deliveryCharge?: number;
  shippingCharge?: number;
  codCharge?: number;
  taxableAmount?: number;
  cgstAmount?: number;
  sgstAmount?: number;
  gstAmount?: number;
  gstNumber?: string | null;
  state?: string | null;
  currency?: string;
  country?: string;
  paymentMethod?: string;
  orderNumber?: string | null;
  paymentStatus?: string;
  orderStatus?: string | null;
  paypalOrderId?: string | null;
  awbNumber?: string | null;
  guestName?: string | null;
  guestPhone?: string | null;
  shippingAddress?: string | null;
  city?: string | null;
  pincode?: string | null;
  items?: RawOrderItem[];
  refundRequest?: RawRefund | null;
}

export interface RawCourseEnrollment {
  id: string;
  orderId?: string | null;
  courseId?: string | null;
  createdAt: string;
  pricePaid?: number;
  currency?: string;
  status?: string;
  course?: {
    id?: string;
    title?: string;
    thumbnailUrl?: string | null;
  } | null;
}

export interface RawProgramEnrollment {
  id: string;
  createdAt: string;
  amountPaid?: number;
  status?: string;
  program?: {
    title?: string;
    imageUrl?: string | null;
  } | null;
}

export interface RawRefund {
  orderId?: string;
  referenceCode?: string;
  createdAt?: string;
}

export interface NormalizedOrderItem {
  productId?: string;
  productCode: string;
  title: string;
  type: string;
  format: string;
  imageUrl?: string | null;
  quantity: number;
  unitPrice: number;
  catalogPrice?: number;
  lineTotal: number;
  bundleItems?: RawBundleItem[];
}

export interface UnifiedParentOrder {
  id: string;
  invoiceId: string;
  source: UnifiedOrderSource;
  category: OrderCategory;
  orderCode: string;
  title: string;
  items: NormalizedOrderItem[];
  hasDigital: boolean;
  hasPhysical: boolean;
  hasCourse: boolean;
  hasEbook: boolean;
  amount: number;
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  codCharge: number;
  currencySymbol: string;
  statusLabel: string;
  isPaid: boolean;
  isCodPending: boolean;
  createdAt: Date;
  dateLabel: string;
  paymentLabel: string;
  paymentMethod: string;
  accessText: string;
  orderStatus: string | null;
  awbNumber?: string | null;
  addressText: string;
  shippingAddress?: string;
  city?: string;
  pincode?: string;
  canDownloadInvoice: boolean;
  invoiceType: "BOOK" | "PROGRAM";
  raw: RawShopOrder | RawCourseEnrollment | RawProgramEnrollment;
  refundRequest: RawRefund | null;
}

function isProductPhysical(
  prod: RawProduct | null | undefined,
  fallbackFormat?: string,
  fallbackType?: string
): boolean {
  const fmt = String(prod?.format || fallbackFormat || "").toUpperCase();
  const typ = String(prod?.type || fallbackType || "").toUpperCase();
  if (fmt === "PHYSICAL" || fmt === "HYBRID") return true;
  if (typ === "BOOK" || typ === "WORKBOOK") return true;
  if (typ === "COMBO") {
    if (Array.isArray(prod?.bundleItems) && prod.bundleItems.length > 0) {
      return prod.bundleItems.some(
        (bi) =>
          String(bi?.format || "").toUpperCase() === "PHYSICAL" ||
          String(bi?.type || "").toUpperCase() === "BOOK" ||
          String(bi?.type || "").toUpperCase() === "WORKBOOK"
      );
    }
    return fmt !== "DIGITAL";
  }
  return false;
}

function isProductDigital(
  prod: RawProduct | null | undefined,
  fallbackFormat?: string,
  fallbackType?: string
): boolean {
  const fmt = String(prod?.format || fallbackFormat || "").toUpperCase();
  const typ = String(prod?.type || fallbackType || "").toUpperCase();
  if (fmt === "DIGITAL" || fmt === "HYBRID") return true;
  if (typ === "EBOOK" || typ === "COURSE") return true;
  if (typ === "COMBO") {
    if (Array.isArray(prod?.bundleItems) && prod.bundleItems.length > 0) {
      return prod.bundleItems.some(
        (bi) =>
          String(bi?.format || "").toUpperCase() === "DIGITAL" ||
          String(bi?.type || "").toUpperCase() === "EBOOK" ||
          String(bi?.type || "").toUpperCase() === "COURSE"
      );
    }
  }
  return false;
}

function itemIncludesType(
  prod: RawProduct | null | undefined,
  targetType: "COURSE" | "EBOOK"
): boolean {
  const typ = String(prod?.type || "").toUpperCase();
  const slug = String(prod?.slug || "").toLowerCase();
  if (typ === targetType) return true;
  if (targetType === "COURSE" && slug.includes("hernext")) return true;
  if (targetType === "EBOOK" && slug.includes("ebook")) return true;
  if (typ === "COMBO" && Array.isArray(prod?.bundleItems)) {
    return prod.bundleItems.some(
      (bi) => String(bi?.type || "").toUpperCase() === targetType
    );
  }
  return false;
}

export function formatFallbackInvoiceId(id: string, createdAt?: string | Date, prefix = "INF"): string {
  const d = createdAt ? new Date(createdAt) : new Date();
  const yyyymmdd = Number.isNaN(d.getTime())
    ? new Date().toISOString().slice(0, 10).replace(/-/g, "")
    : d.toISOString().slice(0, 10).replace(/-/g, "");
  return `${prefix}-${yyyymmdd}-${String(id).replace(/-/g, "").slice(-6).toUpperCase()}`;
}

export function normalizeParentOrders(
  summary: ParentOrdersSummaryResponse | null | undefined,
  learnerName = "your daughter"
): UnifiedParentOrder[] {
  if (!summary) return [];

  const orders = (summary.orders || []) as RawShopOrder[];
  const courseEnrollments = (summary.courseEnrollments ||
    summary.lmsEnrollments ||
    []) as RawCourseEnrollment[];
  const programEnrollments = (summary.programEnrollments || []) as RawProgramEnrollment[];

  const mappedShopOrders: UnifiedParentOrder[] = orders.map((o) => {
    const rawItems = Array.isArray(o.items) ? o.items : [];
    const normalizedItems: NormalizedOrderItem[] = rawItems.map((it) => {
      const prod = it.product || it.book;
      const qty = Number(it.quantity ?? 1);
      const unitPrice = Number(it.price ?? it.unitPrice ?? prod?.price ?? 0);
      const rawPid = prod?.id || it.productId || it.bookId || o.id;
      const rawItemType = String(prod?.type || it.type || "BOOK").toUpperCase();
      const itemType =
        String(prod?.format || it.format || "").toUpperCase() === "DIGITAL" &&
        rawItemType === "BOOK"
          ? "EBOOK"
          : rawItemType;
      return {
        productId: rawPid,
        productCode: formatProductId(rawPid, itemType),
        title: prod?.title || it.title || "Infano Product",
        type: itemType,
        format: String(prod?.format || it.format || "").toUpperCase(),
        imageUrl: prod?.imageUrl || it.imageUrl || (itemType === "COURSE" ? "/all-products-template/img/hernext-course.png" : null),
        quantity: qty,
        unitPrice,
        catalogPrice: prod?.price != null ? Number(prod.price) : undefined,
        lineTotal: unitPrice * qty,
        bundleItems: Array.isArray(prod?.bundleItems) ? prod.bundleItems : undefined,
      };
    });

    const hasPhysical =
      Boolean(o.shippingAddress) ||
      rawItems.some((it) => isProductPhysical(it.product || it.book, it.format, it.type));

    const hasDigital = rawItems.some((it) =>
      isProductDigital(it.product || it.book, it.format, it.type)
    );

    const hasCourse = rawItems.some((it) =>
      itemIncludesType(it.product || it.book, "COURSE")
    );
    const hasEbook = rawItems.some((it) =>
      itemIncludesType(it.product || it.book, "EBOOK")
    );

    const category: OrderCategory =
      hasPhysical && hasDigital
        ? "HYBRID"
        : hasPhysical
        ? "PHYSICAL"
        : "DIGITAL";

    const isCodPending =
      o.paymentMethod === "COD" && o.paymentStatus !== "COMPLETED";
    const isPaid = o.paymentStatus === "COMPLETED";

    const accessText = !isPaid && category !== "PHYSICAL"
      ? "Payment pending — unlocks after payment"
      : category === "HYBRID"
      ? `Digital + Delivery · ${learnerName}`
      : category === "PHYSICAL"
      ? "Physical delivery"
      : `Instant digital access · ${learnerName}`;

    const computedSubtotal = normalizedItems.reduce((sum, it) => sum + it.lineTotal, 0);

    return {
      id: o.id,
      invoiceId: formatInvoiceId(o.id, o.createdAt, o.invoiceId),
      source: "SHOP",
      category,
      orderCode: formatOrderId(o.orderNumber || o.id),
      title:
        normalizedItems
          .map((it) => `${it.title}${it.quantity > 1 ? ` (×${it.quantity})` : ""}`)
          .join(", ") || "Infano Order",
      items: normalizedItems,
      hasDigital,
      hasPhysical,
      hasCourse,
      hasEbook,
      amount: Number(o.totalAmount ?? computedSubtotal),
      subtotal: Number(o.subtotal ?? computedSubtotal),
      discountAmount: Number(o.discountAmount ?? 0),
      shippingCharge: Number(o.deliveryCharge ?? o.shippingCharge ?? 0),
      codCharge: Number(o.codCharge ?? 0),
      currencySymbol: getCurrencySymbol(o),
      statusLabel:
        o.paymentStatus === "REFUNDED"
          ? "Refunded"
          : isPaid
          ? "Paid"
          : isCodPending
          ? "Pay on delivery"
          : o.paymentStatus === "FAILED"
          ? "Payment failed"
          : "Payment pending",
      isPaid,
      isCodPending,
      createdAt: new Date(o.createdAt),
      dateLabel: isPaid ? "Paid on" : "Ordered on",
      paymentLabel: isPaid ? "Paid with" : "Payment",
      paymentMethod: o.paypalOrderId
        ? "PayPal"
        : o.paymentMethod === "COD"
        ? "Cash on delivery"
        : "UPI / Card via Razorpay",
      accessText,
      orderStatus: o.orderStatus || null,
      awbNumber: o.awbNumber || null,
      addressText: [o.shippingAddress, o.city, o.pincode].filter(Boolean).join(", "),
      shippingAddress: o.shippingAddress || "",
      city: o.city || "",
      pincode: o.pincode || "",
      canDownloadInvoice: isPaid || isCodPending,
      invoiceType: "BOOK",
      raw: o,
      refundRequest: o.refundRequest || null,
    };
  });

  // Deduplicate CourseEnrollments already represented by a completed ShopOrder
  const standaloneCourseEnrollments = courseEnrollments.filter((e) => {
    const enrollCourseId = e.courseId || e.course?.id;
    const enrollTime = new Date(e.createdAt).getTime();

    const hasMatchingShopOrder = orders.some((o) => {
      if (e.orderId && o.id === e.orderId) return true;
      if (o.paymentStatus !== "COMPLETED") return false;

      const itemsList = Array.isArray(o.items) ? o.items : [];
      const orderIncludesCourse = itemsList.some((it) => {
        const prod = it.product || it.book;
        if (!prod) return false;
        if (enrollCourseId && prod.courseId === enrollCourseId) return true;
        return itemIncludesType(prod, "COURSE");
      });

      if (!orderIncludesCourse) return false;
      const orderTime = new Date(o.createdAt).getTime();
      return Math.abs(orderTime - enrollTime) < 24 * 60 * 60 * 1000;
    });

    return !hasMatchingShopOrder;
  });

  const mappedCourses: UnifiedParentOrder[] = standaloneCourseEnrollments.map((e) => {
    const title = e.course?.title || "Girlhood: HerNext";
    const amount = Number(e.pricePaid || 0);
    const coursePid = e.courseId || e.course?.id || e.id;
    return {
      id: e.id,
      invoiceId: formatInvoiceId(e.id, e.createdAt),
      source: "COURSE",
      category: "DIGITAL",
      orderCode: formatOrderId(e.id),
      title,
      items: [
        {
          productId: coursePid,
          productCode: formatProductId(coursePid, "COURSE"),
          title,
          type: "COURSE",
          format: "DIGITAL",
          imageUrl: e.course?.thumbnailUrl || null,
          quantity: 1,
          unitPrice: amount,
          lineTotal: amount,
        },
      ],
      hasDigital: true,
      hasPhysical: false,
      hasCourse: true,
      hasEbook: false,
      amount,
      subtotal: amount,
      discountAmount: 0,
      shippingCharge: 0,
      codCharge: 0,
      currencySymbol: e.currency === "USD" ? "$" : e.currency === "GBP" ? "£" : "₹",
      statusLabel: e.status === "ACTIVE" ? "Paid" : e.status || "Active",
      isPaid: e.status === "ACTIVE",
      isCodPending: false,
      createdAt: new Date(e.createdAt),
      dateLabel: "Paid on",
      paymentLabel: "Paid with",
      paymentMethod: "Online payment",
      accessText: `Lifetime · ${learnerName}`,
      orderStatus: null,
      awbNumber: null,
      addressText: "",
      canDownloadInvoice: false,
      invoiceType: "BOOK",
      raw: e,
      refundRequest: null,
    };
  });

  const mappedPrograms: UnifiedParentOrder[] = programEnrollments.map((p) => {
    const title = p.program?.title || "Infano Program";
    const amount = Number(p.amountPaid || 0);
    return {
      id: p.id,
      invoiceId: formatInvoiceId(p.id, p.createdAt),
      source: "PROGRAM",
      category: "DIGITAL",
      orderCode: formatOrderId(p.id),
      title,
      items: [
        {
          productId: p.id,
          productCode: formatProductId(p.id, "PROGRAM"),
          title,
          type: "COURSE",
          format: "DIGITAL",
          imageUrl: p.program?.imageUrl || null,
          quantity: 1,
          unitPrice: amount,
          lineTotal: amount,
        },
      ],
      hasDigital: true,
      hasPhysical: false,
      hasCourse: false,
      hasEbook: false,
      amount,
      subtotal: amount,
      discountAmount: 0,
      shippingCharge: 0,
      codCharge: 0,
      currencySymbol: "₹",
      statusLabel: p.status === "ACTIVE" ? "Paid" : p.status || "Active",
      isPaid: p.status === "ACTIVE",
      isCodPending: false,
      createdAt: new Date(p.createdAt),
      dateLabel: "Paid on",
      paymentLabel: "Paid with",
      paymentMethod: "UPI / Card via Razorpay",
      accessText: `Active · ${learnerName}`,
      orderStatus: null,
      awbNumber: null,
      addressText: "",
      canDownloadInvoice: true,
      invoiceType: "PROGRAM",
      raw: p,
      refundRequest: null,
    };
  });

  return [...mappedShopOrders, ...mappedCourses, ...mappedPrograms].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}
