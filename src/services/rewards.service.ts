import { apiClient } from "@/lib/api-client";
import type {
  BadgeProgress,
  ChildRewardsState,
  Entitlement,
  EventResult,
  EventType,
  OfferingKey,
  WalletSummary,
} from "@/lib/rewards";

export interface RewardsChildProfile {
  id: string;
  name: string;
  age: string;
  ageBand: ChildRewardsState["ageBand"];
  avatar?: string | null;
  avatarLook?: Record<string, unknown> | null;
}

export interface ChildWishRecord {
  childId: string;
  offeringKey: OfferingKey;
  status: "open" | "fulfilled" | "dismissed";
  createdAt: string;
  updatedAt: string;
}

export interface SerializedRewardsState extends Omit<ChildRewardsState, "awards"> {
  awards: string[];
}

export interface RewardsStateResponse {
  child: RewardsChildProfile;
  state: SerializedRewardsState;
  wallet: WalletSummary;
  badges: BadgeProgress[];
  flowers: number;
  wishes: ChildWishRecord[];
}

export interface RecordEventResponse {
  result: EventResult;
  wallet: WalletSummary;
  badges: BadgeProgress[];
  flowers: number;
  state: SerializedRewardsState;
}

export interface FamilyCatalogItem {
  id: string;
  type: "offering" | "bundle";
  offeringKey: OfferingKey | null;
  title: string;
  subtitle: string;
  ageBand: string;
  mrpInr: number;
  priceInr: number;
  requiresDelivery: boolean;
  includes: OfferingKey[];
  owned: boolean;
  partiallyOwned: boolean;
  missingOfferings: OfferingKey[];
  payTheDifferenceInr: number;
}

export interface FamilyCatalogResponse {
  childId: string;
  ownedOfferings: OfferingKey[];
  items: FamilyCatalogItem[];
}

export interface GrowthReportResponse {
  child: {
    id: string;
    name: string;
    age: string;
    ageBand: string;
  };
  wallet: WalletSummary;
  flowers: number;
  entitlements: Entitlement[];
  sharedBadges: BadgeProgress[];
  metrics: Record<string, number>;
  wishes: ChildWishRecord[];
}

export const rewardsService = {
  getCatalog: () => apiClient.get("/rewards/catalog"),

  getState: (childId?: string, signal?: AbortSignal, parentView = false) =>
    apiClient.get<RewardsStateResponse>(parentView ? "/rewards/parent-state" : "/rewards/state", {
      params: childId ? { childId } : undefined,
      signal,
    }),

  recordEvent: (payload: {
    childId?: string;
    id?: string;
    type: EventType;
    occurredAt?: string;
    localDate?: string;
    payload?: Record<string, string | number | boolean>;
  }) => apiClient.post<RecordEventResponse>("/rewards/events", payload),

  purchaseShopItem: (itemId: string, childId?: string) =>
    apiClient.post<{
      ok: boolean;
      itemId: string;
      wallet: WalletSummary;
      inventory: string[];
      state: SerializedRewardsState;
    }>("/rewards/shop/purchase", { itemId, childId }),

  toggleBadgeShare: (badgeId: string, shared: boolean, childId?: string) =>
    apiClient.post<{ badgeId: string; sharedWithParent: boolean }>(
      `/rewards/badges/${badgeId}/share`,
      { shared, childId }
    ),

  getWishes: (childId?: string) =>
    apiClient.get<{ childId: string; wishes: ChildWishRecord[] }>("/rewards/wishes", {
      params: childId ? { childId } : undefined,
    }),

  createWish: (offeringKey: OfferingKey, childId?: string) =>
    apiClient.post<ChildWishRecord>("/rewards/wishes", { offeringKey, childId }),

  updateWishStatus: (
    offeringKey: OfferingKey,
    status: "open" | "fulfilled" | "dismissed",
    childId?: string
  ) =>
    apiClient.patch<ChildWishRecord>(`/rewards/wishes/${offeringKey}`, { status, childId }),

  updateAvatar: (look: Record<string, unknown>, childId?: string) =>
    apiClient.patch<{ id: string; name: string; avatarLook: Record<string, unknown> }>(
      "/rewards/avatar",
      { look, childId }
    ),

  redeemGiftCode: (code: string, childId?: string) =>
    apiClient.post<{
      redeemed: boolean;
      code: string;
      childId: string;
      offeringKeys: OfferingKey[];
      recipientNote?: string | null;
    }>("/rewards/gift-codes/redeem", { code, childId }),

  getFamilyCatalog: (childId?: string) =>
    apiClient.get<FamilyCatalogResponse>("/rewards/family-catalog", {
      params: childId ? { childId } : undefined,
    }),

  getGrowthReport: (childId?: string) =>
    apiClient.get<GrowthReportResponse>("/rewards/growth-report", {
      params: childId ? { childId } : undefined,
    }),
};
