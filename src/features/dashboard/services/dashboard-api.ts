import { apiClient } from "@/lib/api-client";

export interface RecentOrder {
  id: string;
  orderNumber?: string | null;
  totalAmount: number;
  orderStatus: string;
  paymentMethod?: string;
  paymentStatus?: string;
  createdAt: string;
  guestName?: string | null;
  user?: {
    username: string;
    profile?: {
      displayName: string;
    } | null;
  } | null;
}

export interface OrderSummary {
  total: number;
  placed: number;
  processing: number;
  onHold: number;
  shipped: number;
  outForDelivery: number;
  delivered: number;
  cancelled: number;
  onlineCount: number;
  onlineRevenue: number;
  codCount: number;
  codRevenue: number;
  avgOrderValue: number;
}

export interface PnlSummary {
  grossSubtotal: number;
  storeNetSales: number;
  expertRevenue: number;
  combinedGrossRevenue: number;
  discountsGiven: number;
  gstCollected: number;
  shippingCollected: number;
  cancelledCount: number;
  cancelledValue: number;
  refundRequestsCount: number;
  refundRequestsAmount: number;
  netRevenueBeforeCogs: number;
  netExTaxRevenue: number;
}

export interface UserSummary {
  total: number;
  newInPeriod: number;
  parents: number;
  teens: number;
  learners: number;
  active: number;
}

export interface RecentSupportTicket {
  id: string;
  ticketCode: string;
  subject: string;
  source: string;
  status: string;
  priority: string;
  customerName?: string | null;
  customerEmail?: string | null;
  orderCode?: string | null;
  createdAt: string;
  slaDueAt?: string | null;
}

export interface SupportSummary {
  open: number;
  inProgress: number;
  waitingOnCustomer: number;
  totalActive: number;
  urgent: number;
  refunds: number;
  enquiries: number;
  recentOpenTickets: RecentSupportTicket[];
}

export interface RecentSchool {
  id: string;
  schoolId: string;
  name: string;
  city: string;
  tier: string;
  totalMouValue: number | null;
  status: string;
  createdAt: string;
}

export interface RecentBooking {
  id: string;
  scheduledAt: string;
  status: string;
  amount: number | null;
  user: {
    username: string;
    profile?: {
      displayName: string;
    };
  };
  expert: {
    username: string;
    profile?: {
      displayName: string;
    };
  };
}

export interface RecentProgram {
  id: string;
  title: string;
  tagline: string;
  duration: string;
  price: number;
  enrolledCount: number;
  revenue: number;
  createdAt: string;
}

export interface MonthlyTrend {
  month: string;
  users: number;
  revenue: number;
}

export interface DashboardStats {
  totalMembers: number;
  activeConsultations: number;
  totalJourneys: number;
  totalEpisodes: number;
  totalEnquiries: number;
  books: number;
  blogs: number;
  schools: number;
  orders: number;
  bookRevenue: number;
  expertRevenue: number;
  totalRevenue: number;
  growth: string;
  memberGrowth: string;
  schoolGrowth: string;
  journeyGrowth: string;
  bookGrowth: string;
  orderGrowth: string;
  recentOrders: RecentOrder[];
  recentSchools: RecentSchool[];
  recentBookings: RecentBooking[];
  trends: MonthlyTrend[];
  orderSummary?: OrderSummary;
  pnl?: PnlSummary;
  userSummary?: UserSummary;
  supportSummary?: SupportSummary;
}

export const fetchDashboardStats = async (startDate?: string, endDate?: string): Promise<DashboardStats> => {
  return apiClient.get<DashboardStats>('/admin/stats', {
    params: { startDate, endDate }
  });
};
