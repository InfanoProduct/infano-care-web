import { apiClient } from "@/lib/api-client";
import type { LearnerProfile } from "@/store/auth-store";

export interface ParentOrdersSummaryResponse {
  orders: any[];
  courseEnrollments: any[];
  lmsEnrollments?: any[];
  programEnrollments: any[];
  refunds: any[];
  learners: Array<{ id: string; name: string; age: string }>;
}

interface ParentCourseProduct {
  type?: string | null;
  slug?: string | null;
  bundleItems?: Array<Pick<ParentCourseProduct, "type" | "slug"> | null> | null;
}

interface ParentCourseOrderItem {
  type?: string | null;
  product?: ParentCourseProduct | null;
  book?: ParentCourseProduct | null;
}

interface ParentCourseOrder {
  isActive?: boolean;
  orderStatus?: string | null;
  paymentStatus?: string | null;
  items?: ParentCourseOrderItem[] | null;
}

export function hasActiveCourseEnrollment(
  summary: ParentOrdersSummaryResponse | null | undefined
): boolean {
  return Boolean(summary?.courseEnrollments?.some((enrollment) => enrollment?.status === "ACTIVE"));
}

function orderContainsCourse(order: ParentCourseOrder): boolean {
  return Array.isArray(order.items) && order.items.some((item) => {
    const product = item?.product || item?.book;
    const type = String(product?.type || item?.type || "").toUpperCase();
    const slug = String(product?.slug || "").toLowerCase();
    if (type === "COURSE" || slug.includes("hernext")) return true;
    return type === "COMBO" && Array.isArray(product?.bundleItems) &&
      product.bundleItems.some((bundleItem) =>
        String(bundleItem?.type || "").toUpperCase() === "COURSE" ||
        String(bundleItem?.slug || "").toLowerCase().includes("hernext")
      );
  });
}

export function hasCourseOrderAccess(
  summary: ParentOrdersSummaryResponse | null | undefined
): boolean {
  return Boolean(summary?.orders?.some((order: ParentCourseOrder) =>
    order &&
    order.isActive !== false &&
    order.orderStatus !== "CANCELLED" &&
    order.paymentStatus === "COMPLETED" &&
    orderContainsCourse(order)
  ));
}

export function hasCourseAccess(
  summary: ParentOrdersSummaryResponse | null | undefined
): boolean {
  return hasActiveCourseEnrollment(summary) || hasCourseOrderAccess(summary);
}

export function hasEbookAccess(
  summary: ParentOrdersSummaryResponse | null | undefined
): boolean {
  if (!summary?.orders?.length) return false;
  return summary.orders.some((order: any) => {
    if (!order || order.isActive === false || order.orderStatus === "CANCELLED") return false;
    if (order.paymentStatus !== "COMPLETED") return false;
    return Array.isArray(order.items) && order.items.some((item: any) => {
      const prod = item?.product;
      if (!prod) return false;
      if (prod.type === "EBOOK") return true;
      if (prod.type === "COMBO" && Array.isArray(prod.bundleItems)) {
        return prod.bundleItems.some((bi: any) => bi?.type === "EBOOK");
      }
      return false;
    });
  });
}

export interface ParentSettingsResponse {
  id: string;
  phone?: string | null;
  email?: string | null;
  parentEmail?: string | null;
  parentConsent: boolean;
  coppaConsentAt?: string | null;
  createdAt: string;
  pinAskMode: "always" | "every_24h";
  whatsappWeeklySummary: boolean;
  whatsappLessonNudge: boolean;
  whatsappNudgeTime?: string | null;
  notifyOrderUpdates: boolean;
  marketingOptIn: boolean;
  improveCourseOptIn: boolean;
  communityWaitlist: boolean;
  profile?: { displayName?: string | null } | null;
  learners: Array<{
    id: string;
    name: string;
    age: string;
    periodStatus?: string | null;
    completedLessons: string[];
    createdAt: string;
  }>;
}

export const ParentSpaceService = {
  getDashboardAccess() {
    return apiClient.get<{
      hasCourse: boolean;
      hasEbook: boolean;
      hasDigital: boolean;
      hasBook: boolean;
      hasWorkbook?: boolean;
      hasBubble?: boolean;
      hasRefund: boolean;
    }>("/parent/dashboard-access");
  },

  getOrdersSummary(): Promise<ParentOrdersSummaryResponse> {
    return apiClient.get("/parent/orders-summary");
  },

  requestRefund(
    orderId: string,
    payload: { reason: string; feedback?: string; dataOption: "keep" | "delete" }
  ) {
    return apiClient.post(`/parent/orders/${orderId}/refund`, payload);
  },

  reportOrderIssue(
    orderId: string,
    payload: { issueType: string; notes?: string }
  ) {
    return apiClient.post(`/parent/orders/${orderId}/report`, payload);
  },

  updateOrderAddress(
    orderId: string,
    payload: { shippingAddress: string; city: string; pincode: string; phone?: string }
  ) {
    return apiClient.patch(`/parent/orders/${orderId}/address`, payload);
  },

  getSettings(): Promise<ParentSettingsResponse> {
    return apiClient.get("/parent/settings");
  },

  updateSettings(payload: Partial<{
    displayName: string;
    email: string;
    whatsappWeeklySummary: boolean;
    whatsappLessonNudge: boolean;
    notifyOrderUpdates: boolean;
    marketingOptIn: boolean;
    improveCourseOptIn: boolean;
    pinAskMode: "always" | "every_24h";
    communityWaitlist: boolean;
  }>): Promise<ParentSettingsResponse> {
    return apiClient.patch("/parent/settings", payload);
  },

  changePin(currentPin: string, newPin: string) {
    return apiClient.post("/parent/settings/change-pin", { currentPin, newPin });
  },

  updateLearner(learnerId: string, payload: { name?: string; age?: string }) {
    return apiClient.patch(`/parent/learners/${learnerId}`, payload);
  },

  clearLearnerHealthAnswers(learnerId: string) {
    return apiClient.delete(`/parent/learners/${learnerId}/health-answers`);
  },

  deleteLearner(learnerId: string) {
    return apiClient.delete<{ success: boolean; learners: LearnerProfile[] }>(`/parent/learners/${learnerId}`);
  },

  submitConcern(payload: { message: string; learnerId?: string }) {
    return apiClient.post("/parent/support/concern", payload);
  },
};

