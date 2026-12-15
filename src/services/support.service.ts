import { apiClient } from "@/lib/api-client";

export type SupportSource =
  | "DIGITAL_PRODUCT"
  | "PHYSICAL_PRODUCT"
  | "REFUND"
  | "CONTACT_FORM"
  | "LANDING_ENQUIRY"
  | "PARENT_CONCERN";

export type SupportProductCategory = "DIGITAL" | "PHYSICAL" | "GENERAL";
export type SupportPriority = "LOW" | "NORMAL" | "HIGH" | "URGENT";
export type SupportStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_ON_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderType: "CUSTOMER" | "ADMIN" | "SYSTEM";
  senderId?: string | null;
  senderName?: string | null;
  body: string;
  attachments?: any;
  isInternalNote: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  source: SupportSource;
  productCategory: SupportProductCategory;
  category: string;
  subject: string;
  description: string;
  status: SupportStatus;
  priority: SupportPriority;
  userId?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  orderId?: string | null;
  orderCode?: string | null;
  invoiceId?: string | null;
  productId?: string | null;
  productCode?: string | null;
  productTitle?: string | null;
  enquiryId?: string | null;
  refundRequestId?: string | null;
  issueReportId?: string | null;
  parentConcernId?: string | null;
  assignedToId?: string | null;
  assignedToName?: string | null;
  tags: string[];
  metadata?: Record<string, any> | null;
  requestType?: string;
  acknowledgeDueAt?: string | null;
  acknowledgedAt?: string | null;
  resolutionDueAt?: string | null;
  outerDueAt?: string | null;
  history?: Array<{id:string;status:string;actorId?:string;assignedToId?:string;createdAt:string}>;
  slaDueAt?: string | null;
  firstResponseAt?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: SupportMessage[];
}

export interface CreateSupportTicketPayload {
  source?: SupportSource;
  productCategory?: SupportProductCategory;
  category?: string;
  subject: string;
  description: string;
  priority?: SupportPriority;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  orderId?: string;
  orderCode?: string;
  invoiceId?: string;
  productId?: string;
  productCode?: string;
  productTitle?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export const SupportService = {
  async createTicket(payload: CreateSupportTicketPayload) {
    const res = await apiClient.post<{ticket:{id:string;ticketCode:string;status:SupportStatus;statusKey:string}}>("/support/tickets",payload);
    return res.ticket;
  },

  async lookupPublicTicket(ticketCode:string,statusKey:string) {
    const res = await apiClient.post<{ticket:{ticketCode:string;status:SupportStatus;acknowledgedAt:string|null;resolvedAt:string|null}}>("/support/tickets/lookup",
      {ticketCode:ticketCode.trim(),statusKey:statusKey.trim()});
    return res.ticket;
  },

  async listMyTickets(): Promise<SupportTicket[]> {
    const res = await apiClient.get<{ tickets: SupportTicket[] }>("/support/my/tickets");
    return res.tickets || [];
  },

  async getMyTicket(idOrCode: string): Promise<SupportTicket> {
    const res = await apiClient.get<{ ticket: SupportTicket }>(`/support/my/tickets/${idOrCode}`);
    return res.ticket;
  },

  async replyToMyTicket(idOrCode: string, body: string): Promise<SupportMessage> {
    const res = await apiClient.post<{ message: SupportMessage }>(
      `/support/my/tickets/${idOrCode}/reply`,
      { body }
    );
    return res.message;
  },

  async adminListTickets(filters: {
    queue?: "safeguarding";
    source?: string;
    productCategory?: string;
    status?: string;
    priority?: string;
    search?: string;
  } = {}) {
    const params = new URLSearchParams();
    if (filters.queue) params.set("queue",filters.queue);
    if (filters.source && filters.source !== "ALL") params.set("source", filters.source);
    if (filters.productCategory && filters.productCategory !== "ALL")
      params.set("productCategory", filters.productCategory);
    if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
    if (filters.priority && filters.priority !== "ALL") params.set("priority", filters.priority);
    if (filters.search?.trim()) params.set("search", filters.search.trim());
    return apiClient.get<{
      tickets: SupportTicket[];
      total: number;
      counts: {
        open: number;
        urgent: number;
        digital: number;
        physical: number;
        enquiries: number;
        refunds: number;
      };
    }>(`/support/admin/tickets?${params.toString()}`);
  },

  async adminGetTicketDetail(id: string) {
    return apiClient.get<{
      ticket: SupportTicket;
      context: {
        order?: any;
        enquiry?: any;
        refundRequest?: any;
        issueReport?: any;
      };
    }>(`/support/admin/tickets/${id}`);
  },

  async adminAddMessage(id: string, body: string, isInternalNote = false) {
    const res = await apiClient.post<{ message: SupportMessage }>(
      `/support/admin/tickets/${id}/messages`,
      { body, isInternalNote }
    );
    return res.message;
  },

  async adminUpdateTicket(
    id: string,
    patch: {
      status?: SupportStatus;
      priority?: SupportPriority;
      assignedToId?: string | null;
      assignedToName?: string | null;
      acknowledge?: true;
      tags?: string[];
    }
  ) {
    const res = await apiClient.patch<{ ticket: SupportTicket }>(
      `/support/admin/tickets/${id}`,
      patch
    );
    return res.ticket;
  },

  async adminRunAction(
    id: string,
    action: "SYNC_DIGITAL_ACCESS" | "APPROVE_REFUND"
  ) {
    return apiClient.post<{ ticket: SupportTicket; summary: string }>(
      `/support/admin/tickets/${id}/action`,
      { action }
    );
  },

  async adminAutoClose() {
    return apiClient.post<{ closedCount: number }>("/support/admin/auto-close", {});
  },
};
