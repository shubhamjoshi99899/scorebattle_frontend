"use client";

import { useQuery } from "@tanstack/react-query";

import { getLeaderboard } from "@/api/modules/leaderboard.api";
import type { LeaderboardScope } from "@/types/api/leaderboard";
import { queryKeys } from "@/utils/queryKeys";

export function useLeaderboard(scope: LeaderboardScope) {
  return useQuery({
    queryKey: queryKeys.leaderboard(scope),
    queryFn: () => getLeaderboard(scope),
    staleTime: 60_000,
  });
}
