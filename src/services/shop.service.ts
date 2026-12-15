import { apiClient } from "@/lib/api-client";

export interface Coupon {
  id: string;
  code: string;
  type: 'PERCENTAGE' | 'FLAT';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  expiryDate?: string | null;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ProductType = 'COURSE' | 'EBOOK' | 'BOOK' | 'WORKBOOK' | 'COMBO';
export type ProductFormat = 'DIGITAL' | 'PHYSICAL' | 'HYBRID';

export interface BundleItem {
  slug: string;
  title: string;
  type: ProductType;
  format: ProductFormat;
}

export interface Product {
  id: string;
  slug?: string | null;
  title: string;
  subtitle?: string | null;
  description: string;
  type?: ProductType;
  format?: ProductFormat;
  author?: string | null;
  ageRange?: string | null;
  totalPages?: number | null;
  price: number;           // India price (INR)
  mrp?: number | null;
  priceUS?: number | null; // USA price (USD)
  priceUK?: number | null; // UK price (GBP)
  shippingIN?: number;     // India shipping (INR)
  shippingUS?: number;     // USA shipping (USD)
  shippingUK?: number;     // UK shipping (GBP)
  codChargeIN?: number;    // India COD Surcharge (INR)
  imageUrl?: string;
  stock: number;
  isActive: boolean;
  courseId?: string | null;
  landingPageUrl?: string | null;
  highlights?: string[];
  bundleItems?: BundleItem[];
  couponId?: string | null;
  coupon?: Coupon | null;
  createdAt?: string;
  updatedAt?: string;
}

export type Book = Product;

export interface OrderItem {
  productId?: string;
  bookId?: string;
  quantity: number;
}

export interface CreateOrderRequest {
  quoteId?: string;
  termsVersion?: string;
  userId?: string;
  guestEmail?: string;
  guestName?: string;
  guestPhone?: string;
  shippingAddress?: string;
  city?: string;
  state?: string;
  pincode?: string;
  paymentMethod: 'ONLINE' | 'COD';
  items: OrderItem[];
  comments?: string | Record<string, unknown>;
  currency?: string;
  country?: string;
  couponCode?: string;
  gstNumber?: string;
}

export interface OrderResponse {
  id: string;
  invoiceId?: string | null;
  totalAmount: number;
  currency?: string;
  razorpayOrderId?: string;
  paymentMethod: string;
  stripeSessionUrl?: string;
  razorpayKeyId?: string;
  // PayPal (US/UK orders)
  paypalOrderId?: string | null;
  paypalClientId?: string;
}

let cachedProducts: Product[] | null = null;
let cachedProductsExpiry = 0;
let productsInFlight: Promise<Product[]> | null = null;
const PRODUCTS_CACHE_TTL_MS = 60_000;

export const ShopService = {
  seedProductsCache(products: Product[]) {
    if (Array.isArray(products) && products.length > 0) {
      cachedProducts = products;
      cachedProductsExpiry = Date.now() + PRODUCTS_CACHE_TTL_MS;
    }
  },

  async getProducts(): Promise<Product[]> {
    if (cachedProducts && Date.now() < cachedProductsExpiry) {
      return cachedProducts;
    }
    if (productsInFlight) {
      return productsInFlight;
    }

    productsInFlight = apiClient
      .get<Product[]>('/shop/products')
      .then((res) => {
        const list = Array.isArray(res) ? res : [];
        if (list.length > 0) {
          cachedProducts = list;
          cachedProductsExpiry = Date.now() + PRODUCTS_CACHE_TTL_MS;
        }
        return list;
      })
      .finally(() => {
        productsInFlight = null;
      });

    return productsInFlight;
  },

  async getProductsServer(): Promise<Product[]> {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4005/api';
    try {
      const res = await fetch(`${baseUrl}/shop/products`, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(2500),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  async getProduct(idOrSlug: string): Promise<Product> {
    return apiClient.get<Product>(`/shop/products/${idOrSlug}`);
  },

  async getBooks(): Promise<Product[]> {
    return apiClient.get<Product[]>('/shop/products');
  },

  async getBook(idOrSlug: string): Promise<Product> {
    return apiClient.get<Product>(`/shop/products/${idOrSlug}`);
  },

  async validateCoupon(code: string, items: { bookId: string; quantity: number; price: number }[]): Promise<{ coupon: any, discountAmount: number }> {
    return apiClient.post('/shop/coupons/validate', { code, items });
  },

  async quoteOrder(data: CreateOrderRequest) {
    return apiClient.post<{quoteId:string;termsVersion:string;totalAmount:number;subtotal:number;deliveryCharge:number;gstAmount:number;discountAmount:number;currency:string}>("/shop/orders",{...data,quoteOnly:true});
  },

  async createOrder(data: CreateOrderRequest): Promise<OrderResponse> {
    return apiClient.post<OrderResponse>('/shop/orders', data);
  },

  async verifyPayment(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }): Promise<any> {
    return apiClient.post('/shop/orders/verify', data);
  },

  /**
   * Process Direct Credit/Debit Card payment via backend PayPal REST API v2
   */
  async payWithCardDirect(data: {
    userId?: string;
    guestEmail: string;
    guestName: string;
    guestPhone?: string;
    shippingAddress: string;
    city: string;
    state: string;
    pincode: string;
    items: { bookId: string; quantity: number }[];
    country: string;
    currency?: string;
    card: {
      number: string;
      expiry: string;
      cvv: string;
      name?: string;
    };
  }): Promise<any> {
    return apiClient.post('/shop/orders/pay-card', data);
  },

  /**
   * Captures an approved PayPal order.
   * Called by the frontend after paypal.Buttons() onApprove fires.
   */
  async capturePaypalOrder(data: { paypalOrderId: string }): Promise<any> {
    return apiClient.post('/shop/orders/paypal-capture', data);
  },

  async getReceipt(orderId: string) {
    return apiClient.get<{
      id: string;
      invoiceId: string | null;
      totalAmount: number;
      subtotal: number;
      deliveryCharge: number;
      currency: string;
      paymentMethod: string;
      hasPhysicalItems: boolean;
      createdAt: string;
      discountAmount: number;
      coupon: { code: string } | null;
      items: Array<{
        productId: string;
        price: number;
        quantity: number;
        product: { slug: string; title: string; type: string; format: string; imageUrl: string | null } | null;
      }>;
    }>(`/shop/orders/${encodeURIComponent(orderId)}/receipt`);
  },

  async getUserOrders(): Promise<any[]> {
    return apiClient.get<any[]>('/shop/orders/me');
  },

  async getRecentPurchases(): Promise<{ name: string; bookTitle: string; createdAt: string }[]> {
    return apiClient.get('/shop/recent-purchases');
  },

  // Admin Methods
  async adminGetProducts(): Promise<Product[]> {
    return apiClient.get<Product[]>('/admin/products');
  },

  async adminGetProduct(id: string): Promise<Product> {
    return apiClient.get<Product>(`/admin/products/${id}`);
  },

  async adminCreateProduct(data: Partial<Product>): Promise<Product> {
    return apiClient.post<Product>('/admin/products', data);
  },

  async adminUpdateProduct(id: string, data: Partial<Product>): Promise<Product> {
    return apiClient.patch<Product>(`/admin/products/${id}`, data);
  },

  async adminDeleteProduct(id: string): Promise<void> {
    return apiClient.delete(`/admin/products/${id}`);
  },

  async adminGetBooks(): Promise<Book[]> {
    return apiClient.get<Book[]>('/admin/products'); 
  },

  async adminGetBook(id: string): Promise<Book> {
    return apiClient.get<Book>(`/admin/products/${id}`);
  },

  async adminCreateBook(data: Partial<Book>): Promise<Book> {
    return apiClient.post<Book>('/admin/products', data);
  },

  async adminUpdateBook(id: string, data: Partial<Book>): Promise<Book> {
    return apiClient.patch<Book>(`/admin/products/${id}`, data);
  },

  async adminDeleteBook(id: string): Promise<void> {
    return apiClient.delete(`/admin/products/${id}`);
  },

  // ─── Admin Coupon Methods ─────────────────────────────────────
  async adminListCoupons(): Promise<any[]> {
    return apiClient.get<any[]>('/shop/admin/coupons');
  },

  async adminCreateCoupon(data: {
    code: string;
    type: 'PERCENTAGE' | 'FLAT';
    value: number;
    minOrderAmount?: number;
    maxDiscount?: number | null;
    expiryDate?: string | null;
    usageLimit?: number;
    isActive?: boolean;
  }): Promise<any> {
    return apiClient.post('/shop/admin/coupons', data);
  },

  async adminUpdateCoupon(id: string, data: Partial<{
    code: string;
    type: 'PERCENTAGE' | 'FLAT';
    value: number;
    minOrderAmount: number;
    maxDiscount: number | null;
    expiryDate: string | null;
    usageLimit: number;
    isActive: boolean;
  }>): Promise<any> {
    return apiClient.patch(`/shop/admin/coupons/${id}`, data);
  },

  async adminDeleteCoupon(id: string): Promise<void> {
    return apiClient.delete(`/shop/admin/coupons/${id}`);
  },
};


export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getBookSlug(book?: { id?: string; title?: string; slug?: string | null } | null): string {
  if (!book) return '';
  if (book.slug && typeof book.slug === 'string' && book.slug.trim()) {
    return book.slug.trim();
  }
  if (book.title) {
    return slugify(book.title);
  }
  return book.id || '';
}
