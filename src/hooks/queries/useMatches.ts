"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getLiveScore,
  getMatch,
  getMatches,
  getScorecard,
} from "@/api/modules/matches.api";
import { queryKeys } from "@/utils/queryKeys";

export function useMatches(status?: string) {
  return useQuery({
    queryKey: queryKeys.matches.list(status),
    queryFn: () => getMatches(status),
    staleTime: status === "LIVE" ? 10_000 : 60_000,
  });
}

export function useMatch(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.detail(matchId),
    queryFn: () => getMatch(matchId),
    enabled: Boolean(matchId),
    staleTime: 60_000,
  });
}

export function useLiveScore(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.score(matchId),
    queryFn: () => getLiveScore(matchId),
    enabled: Boolean(matchId),
    staleTime: 5_000,
    retry: 1,
  });
}

export function useScorecard(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.scorecard(matchId),
    queryFn: () => getScorecard(matchId),
    enabled: Boolean(matchId),
    staleTime: 30_000,
  });
}
