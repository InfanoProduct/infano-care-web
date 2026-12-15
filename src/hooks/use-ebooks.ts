"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { EbooksService } from "@/services/ebooks.service";
import { useAuthStore } from "@/store/auth-store";
import { useActiveLearnerId } from "./use-course";
import { usePathname } from 'next/navigation';
import { isParentDashboardPath } from '@/lib/dashboard-routes';

export const ebookLibraryQueryKey = (userId?: string | null, learnerId?: string | null) =>
  ["ebooks-library", userId ?? "anon", learnerId ?? "none"] as const;

export const ebookStateQueryKey = (bookSlug: string, learnerId?: string | null) =>
  ["ebook-state", bookSlug, learnerId ?? "none"] as const;

export function useEbookLibrary(enabled = true) {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const learnerId = useActiveLearnerId();
  const parentView = isParentDashboardPath(usePathname());

  return useQuery({
    queryKey: parentView ? [...ebookLibraryQueryKey(userId, learnerId), 'parent'] : ebookLibraryQueryKey(userId, learnerId),
    queryFn: ({ signal }) => EbooksService.getLibrary(learnerId ?? undefined, parentView, signal),
    enabled: Boolean(enabled && isAuthenticated && userId && (!parentView || learnerId)),
    staleTime: 30_000,
  });
}

export function useEbookReaderState(bookSlug: string, enabled = true) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const learnerId = useActiveLearnerId();

  return useQuery({
    queryKey: ebookStateQueryKey(bookSlug, learnerId),
    queryFn: () => EbooksService.getState(bookSlug, learnerId!),
    enabled: Boolean(enabled && isAuthenticated && bookSlug && learnerId),
    staleTime: 0,
  });
}

export function useInvalidateEbooks() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["ebooks-library"] });
    void queryClient.invalidateQueries({ queryKey: ["ebook-state"] });
  };
}
