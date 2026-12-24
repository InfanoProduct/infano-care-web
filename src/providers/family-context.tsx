"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { isParentDashboardPath } from "@/lib/dashboard-routes";
import { useAuthStore } from "@/store/auth-store";
import { ParentSpaceService } from "@/services/parent-space.service";
import { parentOrdersSummaryQueryKey } from "@/hooks/use-parent-space-data";
import {
  rewardsService,
  type ChildWishRecord,
  type RewardsChildProfile,
  type RewardsStateResponse,
  type SerializedRewardsState,
} from "@/services/rewards.service";
import type {
  BadgeProgress,
  ChildRewardsState,
  Entitlement,
  EventResult,
  EventType,
  OfferingKey,
  WalletSummary,
} from "@/lib/rewards";
import { emptyState, walletSummary, badgeProgress } from "@/lib/rewards";
import { CATALOG_TO_SHOP_SLUG, PRODUCTS, type Owned, type ProductKey } from "@/lib/catalog";

export interface Look {
  style: "buns" | "braid" | "curly" | "wavy" | "pony" | "bob" | "pixie" | "hijab";
  skin: number;
  hair: number;
  scarf: number;
  top: number;
  bg: number;
  glasses: boolean;
  band: boolean;
  clip: boolean;
  earrings: boolean;
  bindi: boolean;
  freck: boolean;
}

export const DEFAULT_AVATAR_LOOK: Look = {
  style: "buns",
  skin: 3,
  hair: 0,
  scarf: 0,
  top: 0,
  bg: 0,
  glasses: false,
  band: false,
  clip: true,
  earrings: false,
  bindi: false,
  freck: false,
};

export interface FamilyLearnerSummary {
  id: string;
  name: string;
  age: string;
}

interface FamilyContextValue {
  loading: boolean;
  error: string | null;
  activeChild: RewardsChildProfile | null;
  learners: FamilyLearnerSummary[];
  setActiveChildId: (childId: string) => void;
  state: SerializedRewardsState;
  wallet: WalletSummary;
  badges: BadgeProgress[];
  flowers: number;
  entitlements: Entitlement[];
  wishRecords: ChildWishRecord[];
  lastEventResult: EventResult | null;
  clearLastEventResult: () => void;
  refresh: (childIdOverride?: string) => Promise<void>;
  recordEvent: (
    type: EventType,
    payload?: Record<string, string | number | boolean>,
    id?: string
  ) => Promise<EventResult | null>;
  purchaseShopItem: (itemId: string) => Promise<boolean>;
  toggleBadgeShare: (badgeId: string, shared: boolean) => Promise<void>;
  createWish: (offeringKey: OfferingKey) => Promise<void>;
  updateWishStatus: (offeringKey: OfferingKey, status: "open" | "fulfilled" | "dismissed") => Promise<void>;
  updateAvatar: (look: Record<string, unknown>) => Promise<void>;
  redeemGiftCode: (code: string) => Promise<{
    redeemed: boolean;
    offeringKeys: OfferingKey[];
    recipientNote?: string | null;
  }>;

  // Reference prototype adapter properties
  kid: { id: string; name: string; age: number; ageBand: "6–8" | "8–10" | "10–14" | "15–18"; stage: string };
  owned: Owned;
  has: (k: ProductKey) => boolean;
  rewards: ChildRewardsState;
  look: Look;
  setLook: (look: Look) => void;
  wishes: ProductKey[];
  isSendingWish: (key: ProductKey) => boolean;
  toggleWish: (k: ProductKey) => void;
  dismissWish: (k: ProductKey) => void;
  buyShopItem: (itemId: string) => string | null;
  ship: number;
  ticked: number[];
  toggleTick: (chapter: number) => void;
  toast: string | null;
  say: (msg: string) => void;
  buying: ProductKey | null;
  setBuying: (k: ProductKey | null) => void;
  sheet: { id: string; step: "review" | "paying" | "done" } | null;
  openPurchase: (id: string) => void;
  closePurchase: () => void;
  pay: () => void;
}

const DEFAULT_RAW = emptyState("guest", "10–14");
const DEFAULT_SERIALIZED: SerializedRewardsState = {
  ...DEFAULT_RAW,
  awards: [],
};

const FamilyContext = createContext<FamilyContextValue | null>(null);

export function FamilyProvider({ children }: { children: React.ReactNode }) {
  const { token, user, learners, selectedLearnerId, selectLearner, activeProfile } = useAuthStore();
  const selectedChildId =
    (selectedLearnerId && learners.some((l) => l.id === selectedLearnerId)
      ? selectedLearnerId
      : learners[0]?.id) ?? undefined;
  const parentView = isParentDashboardPath(usePathname());

  useEffect(() => {
    if (selectedChildId && selectedChildId !== selectedLearnerId) {
      selectLearner(selectedChildId);
    }
  }, [selectedChildId, selectedLearnerId, selectLearner]);
  const queryClient = useQueryClient();
  const queryKey = useMemo(
    () => ["family-rewards", user?.id, parentView ? "parent" : "learner", selectedChildId] as const,
    [user?.id, parentView, selectedChildId]
  );
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => rewardsService.getState(selectedChildId, signal, parentView),
    enabled: Boolean(token && selectedChildId && (!parentView || activeProfile?.type === "PARENT")),
    retry: (failureCount, err: any) => err?.status !== 403 && failureCount < 2,
  });
  const dashboardAccessQuery = useQuery({
    queryKey: ["parent-dashboard-access", user?.id] as const,
    queryFn: () => ParentSpaceService.getDashboardAccess(),
    enabled: Boolean(token && parentView && ["PARENT", "GUARDIAN"].includes(user?.role ?? "")),
    staleTime: 60 * 1000,
  });
  const parentOrdersQuery = useQuery({
    queryKey: parentOrdersSummaryQueryKey(user?.id),
    queryFn: () => ParentSpaceService.getOrdersSummary(),
    enabled: Boolean(token && parentView && ["PARENT", "GUARDIAN"].includes(user?.role ?? "")),
    staleTime: 60 * 1000,
  });
  const data = query.data?.child.id === selectedChildId ? query.data : undefined;
  const loading = Boolean((selectedChildId && query.isPending) || (!selectedChildId && parentView && dashboardAccessQuery.isPending));
  const error = query.error?.message ?? null;
  const setData = useCallback(
    (update: (prev: RewardsStateResponse | undefined) => RewardsStateResponse | undefined) => {
      queryClient.setQueryData<RewardsStateResponse>(queryKey, update);
    },
    [queryClient, queryKey]
  );

  const [lastEventResult, setLastEventResult] = useState<EventResult | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [buying, setBuying] = useState<ProductKey | null>(null);
  const [sheet, setSheet] = useState<{ id: string; step: "review" | "paying" | "done" } | null>(null);
  const [localLook, setLocalLook] = useState<Look>(DEFAULT_AVATAR_LOOK);
  const [ticked, setTicked] = useState<number[]>([]);
  const [pendingWishes, setPendingWishes] = useState<Set<string>>(new Set());
  const inFlightWishes = React.useRef(new Set<string>());

  useEffect(() => {
    setLastEventResult(null);
    setToastMsg(null);
    setBuying(null);
    setSheet(null);
    setTicked([]);
  }, [queryKey]);

  useEffect(() => {
    const look = data?.child.avatarLook;
    setLocalLook(look && typeof look.style === "string"
      ? { ...DEFAULT_AVATAR_LOOK, ...(look as Partial<Look>) }
      : DEFAULT_AVATAR_LOOK);
  }, [data?.child.avatarLook, selectedChildId]);

  const say = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey, exact: true });
  }, [queryClient, queryKey]);

  const setActiveChildId = selectLearner;

  const recordEvent = useCallback(
    async (
      type: EventType,
      payload?: Record<string, string | number | boolean>,
      id?: string
    ): Promise<EventResult | null> => {
      if (!token) return null;
      const now = new Date();
      const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const res = await rewardsService.recordEvent({
        childId: data?.child.id ?? selectedChildId,
        id,
        type,
        localDate,
        payload,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              state: res.state,
              wallet: res.wallet,
              badges: res.badges,
              flowers: res.flowers,
            }
          : prev
      );
      if (res.result.accepted && (res.result.petalsAwarded > 0 || res.result.newBadges.length > 0)) {
        setLastEventResult(res.result);
      }
      return res.result;
    },
    [token, data?.child.id, selectedChildId, setData]
  );

  const purchaseShopItem = useCallback(
    async (itemId: string): Promise<boolean> => {
      const res = await rewardsService.purchaseShopItem(itemId, data?.child.id ?? selectedChildId);
      setData((prev) =>
        prev
          ? {
              ...prev,
              state: res.state,
              wallet: res.wallet,
            }
          : prev
      );
      return res.ok;
    },
    [data?.child.id, selectedChildId, setData]
  );

  const buyShopItem = useCallback(
    (itemId: string): string | null => {
      purchaseShopItem(itemId).catch((err) => {
        say(err?.message || "Could not complete purchase");
      });
      return null;
    },
    [purchaseShopItem, say]
  );

  const toggleBadgeShare = useCallback(
    async (badgeId: string, shared: boolean) => {
      await rewardsService.toggleBadgeShare(badgeId, shared, data?.child.id ?? selectedChildId);
      await refresh();
    },
    [data?.child.id, selectedChildId, refresh]
  );

  const createWish = useCallback(
    async (offeringKey: OfferingKey) => {
      if (!selectedChildId) throw new Error("Choose a learner first.");
      const key = `${selectedChildId}:${offeringKey}`;
      if (inFlightWishes.current.has(key)) return;
      inFlightWishes.current.add(key);
      setPendingWishes(new Set(inFlightWishes.current));
      try {
        const wish = await rewardsService.createWish(offeringKey, selectedChildId);
        setData((prev) => prev && ({
          ...prev,
          wishes: [wish, ...prev.wishes.filter((item) => item.offeringKey !== offeringKey)],
        }));
        void queryClient.invalidateQueries({ queryKey: ["family-rewards", user?.id, "parent", selectedChildId] });
        say("Wish sent! A grown-up will see it in their space.");
      } finally {
        inFlightWishes.current.delete(key);
        setPendingWishes(new Set(inFlightWishes.current));
      }
    },
    [selectedChildId, setData, queryClient, user?.id, say]
  );

  const updateWishStatus = useCallback(
    async (offeringKey: OfferingKey, status: "open" | "fulfilled" | "dismissed") => {
      await rewardsService.updateWishStatus(offeringKey, status, data?.child.id ?? selectedChildId);
      await refresh();
    },
    [data?.child.id, selectedChildId, refresh]
  );

  const updateAvatar = useCallback(
    async (look: Record<string, unknown>) => {
      const updated = await rewardsService.updateAvatar(look, data?.child.id ?? selectedChildId);
      setData((prev) =>
        prev
          ? {
              ...prev,
              child: { ...prev.child, avatarLook: updated.avatarLook },
            }
          : prev
      );
    },
    [data?.child.id, selectedChildId]
  );

  const setLook = useCallback(
    (next: Look) => {
      setLocalLook(next);
      updateAvatar(next as unknown as Record<string, unknown>).catch(() => {});
    },
    [updateAvatar]
  );

  const redeemGiftCode = useCallback(
    async (code: string) => {
      const res = await rewardsService.redeemGiftCode(code, data?.child.id ?? selectedChildId);
      await refresh();
      return {
        redeemed: res.redeemed,
        offeringKeys: res.offeringKeys,
        recipientNote: res.recipientNote,
      };
    },
    [data?.child.id, selectedChildId, refresh]
  );

  const toggleTick = useCallback(
    (chapter: number) => {
      setTicked((prev) =>
        prev.includes(chapter) ? prev.filter((c) => c !== chapter) : [...prev, chapter]
      );
      recordEvent("book.chapter_ticked", { chapter }).catch(() => {});
    },
    [recordEvent]
  );

  const value = useMemo<FamilyContextValue>(() => {
    const state = data?.state ?? DEFAULT_SERIALIZED;
    const wallet = data?.wallet ?? walletSummary(DEFAULT_RAW);
    const badges = data?.badges ?? badgeProgress(DEFAULT_RAW);
    const rewards: ChildRewardsState = {
      ...state,
      awards: new Set(state.awards),
    };

    // Build actual paid prices per product slug from completed/active orders
    // so bundle upgrade credit in modals matches the backend Razorpay amount exactly.
    const slugToKey = Object.entries(CATALOG_TO_SHOP_SLUG).reduce<Record<string, ProductKey>>((acc, [key, slug]) => {
      if (key in PRODUCTS) acc[slug] = key as ProductKey;
      return acc;
    }, {});
    const actualPaidByKey: Partial<Record<ProductKey, number>> = {};
    const summaryOrders = parentOrdersQuery.data?.orders || [];
    for (const order of summaryOrders) {
      if (order.orderStatus === "CANCELLED") continue;
      if (order.paymentStatus !== "COMPLETED" && order.paymentMethod !== "COD") continue;
      for (const item of order.items || []) {
        const p = item.product;
        if (!p) continue;
        const paid = Number(item.price || 0);
        if (p.slug && slugToKey[p.slug]) {
          const k = slugToKey[p.slug];
          actualPaidByKey[k] = Math.max(actualPaidByKey[k] ?? 0, paid);
        }
        if (p.type === "COMBO" && Array.isArray(p.bundleItems) && p.bundleItems.length > 0) {
          const perPart = paid / p.bundleItems.length;
          for (const part of p.bundleItems as any[]) {
            const s = String(part?.slug || "").trim();
            if (s && slugToKey[s]) {
              const k = slugToKey[s];
              if (actualPaidByKey[k] === undefined) {
                actualPaidByKey[k] = perPart;
              }
            }
          }
        }
      }
    }

    const owned: Owned = {};
    for (const ent of state.entitlements) {
      if (ent.offering !== "free" && (ent.status === "active" || ent.status === "awaiting_delivery")) {
        const k = ent.offering as ProductKey;
        if (PRODUCTS[k]) owned[k] = actualPaidByKey[k] ?? PRODUCTS[k].price;
      }
    }
    if (dashboardAccessQuery.data) {
      const access = dashboardAccessQuery.data;
      if (access.hasCourse && owned.course === undefined) owned.course = actualPaidByKey.course ?? PRODUCTS.course.price;
      if (access.hasEbook && owned.ebook === undefined) owned.ebook = actualPaidByKey.ebook ?? PRODUCTS.ebook.price;
      if (access.hasBook && owned.book === undefined) owned.book = actualPaidByKey.book ?? PRODUCTS.book.price;
      if (access.hasWorkbook && owned.wb === undefined) owned.wb = actualPaidByKey.wb ?? PRODUCTS.wb.price;
      if (access.hasBubble && owned.bubble === undefined) owned.bubble = actualPaidByKey.bubble ?? PRODUCTS.bubble.price;
    }

    const learner = learners.find((profile) => profile.id === selectedChildId);
    const ageNum = Number.parseInt(data?.child?.age ?? learner?.age ?? '', 10) || 0;
    const ageBand: "6–8" | "8–10" | "10–14" | "15–18" =
      ageNum > 0 && ageNum <= 8
        ? "6–8"
        : ageNum > 8 && ageNum <= 10
        ? "8–10"
        : ageNum > 14
        ? "15–18"
        : "10–14";
    const stageMap: Record<"6–8" | "8–10" | "10–14" | "15–18", string> = {
      "6–8": "Little Me (6–8)",
      "8–10": "Getting Ready (8–10)",
      "10–14": "The Awkward Age (10–14)",
      "15–18": "My Pace (15–18)",
    };
    const kid = {
      id: data?.child?.id ?? learner?.id ?? '',
      name: data?.child?.name ?? learner?.name ?? 'Learner',
      age: ageNum,
      ageBand,
      stage: ageNum ? stageMap[ageBand] : '',
    };

    const openWishKeys = (data?.wishes || [])
      .filter((w) => w.status === "open" && w.offeringKey !== "free")
      .map((w) => w.offeringKey as ProductKey);

    const anyAwaiting = state.entitlements.some((e) => e.status === "awaiting_delivery");

    return {
      loading,
      error,
      activeChild: data?.child ?? null,
      learners,
      setActiveChildId,
      state,
      wallet,
      badges,
      flowers: data?.flowers ?? 0,
      entitlements: state.entitlements,
      wishRecords: data?.wishes ?? [],
      lastEventResult,
      clearLastEventResult: () => setLastEventResult(null),
      refresh,
      recordEvent,
      purchaseShopItem,
      toggleBadgeShare,
      createWish,
      updateWishStatus,
      updateAvatar,
      redeemGiftCode,
      kid,
      owned,
      has: (k: ProductKey) => owned[k] !== undefined,
      rewards,
      look: localLook,
      setLook,
      wishes: openWishKeys,
      isSendingWish: (key) => pendingWishes.has(`${selectedChildId}:${key}`),
      toggleWish: (k: ProductKey) => {
        createWish(k).catch(() => say("Couldn’t send your wish. Tap the heart to try again."));
      },
      dismissWish: (k: ProductKey) => {
        updateWishStatus(k, "dismissed").catch(() => {});
      },
      buyShopItem,
      ship: anyAwaiting ? 2 : 3,
      ticked,
      toggleTick,
      toast: toastMsg,
      say,
      buying,
      setBuying,
      sheet,
      openPurchase: (id: string) => setSheet({ id, step: "review" }),
      closePurchase: () => setSheet(null),
      pay: () => {
        if (!sheet) return;
        setSheet({ ...sheet, step: "paying" });
        setTimeout(() => {
          setSheet((cur) => (cur ? { ...cur, step: "done" } : null));
        }, 700);
      },
    };
  }, [
    loading,
    error,
    dashboardAccessQuery.data,
    parentOrdersQuery.data,
    data,
    learners,
    setActiveChildId,
    lastEventResult,
    refresh,
    recordEvent,
    purchaseShopItem,
    toggleBadgeShare,
    createWish,
    pendingWishes,
    updateWishStatus,
    updateAvatar,
    redeemGiftCode,
    localLook,
    setLook,
    buyShopItem,
    ticked,
    selectedChildId,
    toggleTick,
    toastMsg,
    say,
    buying,
    sheet,
  ]);

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) {
    throw new Error("useFamily must be used inside a FamilyProvider");
  }
  return ctx;
}
