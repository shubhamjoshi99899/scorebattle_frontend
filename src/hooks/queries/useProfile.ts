"use client";

import { useQuery } from "@tanstack/react-query";

import { getProfile } from "@/api/modules/profile.api";
import { queryKeys } from "@/utils/queryKeys";

export function useProfile(userId: string) {
  return useQuery({
    queryKey: queryKeys.profile(userId),
    queryFn: () => getProfile(userId),
    staleTime: 15 * 60_000,
  });
}
