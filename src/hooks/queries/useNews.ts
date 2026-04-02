"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getFeaturedNews,
  getHighlightsFeed,
  getNewsByCategory,
  getNewsCategories,
  getNewsFeed,
} from "@/api/modules/news.api";
import { queryKeys } from "@/utils/queryKeys";

export function useNewsFeed(limit = 20) {
  return useQuery({
    queryKey: queryKeys.news.feed(limit),
    queryFn: () => getNewsFeed(limit),
    staleTime: 5 * 60_000,
    gcTime: 20 * 60_000,
  });
}

export function useFeaturedNews(limit = 6) {
  return useQuery({
    queryKey: queryKeys.news.featured(limit),
    queryFn: () => getFeaturedNews(limit),
    staleTime: 5 * 60_000,
    gcTime: 20 * 60_000,
  });
}

export function useHighlightsFeed(limit = 10) {
  return useQuery({
    queryKey: queryKeys.news.highlights(limit),
    queryFn: () => getHighlightsFeed(limit),
    staleTime: 5 * 60_000,
    gcTime: 20 * 60_000,
  });
}

export function useNewsCategories() {
  return useQuery({
    queryKey: queryKeys.news.categories(),
    queryFn: getNewsCategories,
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
  });
}

export function useNewsByCategory(category: string, limit = 20, enabled = true) {
  return useQuery({
    queryKey: queryKeys.news.category(category, limit),
    queryFn: () => getNewsByCategory(category, limit),
    enabled: enabled && Boolean(category),
    staleTime: 5 * 60_000,
    gcTime: 20 * 60_000,
  });
}
