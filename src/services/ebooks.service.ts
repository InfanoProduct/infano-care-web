import { apiClient } from "@/lib/api-client";
import type { BookEvent, BookState } from "@/features/awkward-age/types";

export interface PurchasedEbook {
  bookSlug: string;
  productId: string;
  productSlug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  imageUrl: string | null;
  ageRange: string | null;
  totalPages: number | null;
  hasInteractiveReader: boolean;
  purchasedAt: string | null;
  state: BookState | null;
  badgesEarned: Array<{ badgeId: string; earnedAt: string }>;
}

export interface EbookLibraryResponse {
  learner: {
    id: string;
    name: string;
    age: string;
    avatar: string | null;
  } | null;
  ebooks: PurchasedEbook[];
}

export interface EbookStateResponse {
  hasAccess: boolean;
  learner: {
    id: string;
    name: string;
  };
  state: BookState | null;
}

export const EbooksService = {
  getLibrary(learnerId?: string, parentView = false, signal?: AbortSignal) {
    return apiClient.get<EbookLibraryResponse>(parentView ? '/ebooks/parent-library' : '/ebooks/library', {
      params: { learnerId }, signal,
    });
  },

  getState(bookSlug: string, learnerId: string) {
    return apiClient.get<EbookStateResponse>(
      `/ebooks/${encodeURIComponent(bookSlug)}/state?learnerId=${encodeURIComponent(learnerId)}`
    );
  },

  saveState(bookSlug: string, learnerId: string, state: BookState) {
    return apiClient.put<{ ok: boolean }>(`/ebooks/${encodeURIComponent(bookSlug)}/state`, {
      learnerId,
      state,
    });
  },

  recordEvent(bookSlug: string, learnerId: string, event: BookEvent) {
    return apiClient.post<{ ok: boolean }>(`/ebooks/${encodeURIComponent(bookSlug)}/events`, {
      learnerId,
      type: event.type,
      at: event.at,
      badge: event.badge,
      title: event.title,
      activity: event.activity,
      chapter: event.chapter,
    });
  },
};
