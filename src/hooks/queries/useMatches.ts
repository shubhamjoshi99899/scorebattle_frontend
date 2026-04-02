"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getCurrentMatch,
  getMatchHistory,
  getMatchHistoryDetail,
  getGroupedMatches,
  getLiveScore,
  getMatch,
  getMatchSummary,
  getMatches,
  getScorecard,
} from "@/api/modules/matches.api";
import { getTeams } from "@/api/modules/teams.api";
import { queryKeys } from "@/utils/queryKeys";

export function useMatches(status?: string) {
  return useQuery({
    queryKey: queryKeys.matches.list(status),
    queryFn: () => getMatches(status),
    staleTime: status === "LIVE" ? 10_000 : 60_000,
  });
}

export function useGroupedMatches() {
  return useQuery({
    queryKey: queryKeys.matches.grouped(),
    queryFn: getGroupedMatches,
    staleTime: 15_000,
  });
}

export function useCurrentMatch() {
  return useQuery({
    queryKey: queryKeys.matches.current(),
    queryFn: getCurrentMatch,
    staleTime: 10_000,
    refetchInterval: (query) => {
      const payload = query.state.data;
      if (!payload) {
        return false;
      }

      return payload.type === "live" ? 60_000 : payload.type === "upcoming" ? 300_000 : false;
    },
    retry: false,
  });
}

export function useMatchSummary(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.summary(matchId),
    queryFn: () => getMatchSummary(matchId),
    enabled: Boolean(matchId),
    staleTime: 15_000,
    refetchInterval: (query) => {
      const payload = query.state.data;
      return payload?.isLive && !payload?.isCompleted ? 60_000 : false;
    },
    retry: false,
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

export function useMatchHistory() {
  return useQuery({
    queryKey: queryKeys.matches.history(),
    queryFn: getMatchHistory,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
}

export function useMatchHistoryDetail(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.historyDetail(matchId),
    queryFn: () => getMatchHistoryDetail(matchId),
    enabled: Boolean(matchId),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
}

export function useLiveScore(matchId: string) {
  return useQuery({
    queryKey: queryKeys.matches.score(matchId),
    queryFn: () => getLiveScore(matchId),
    enabled: Boolean(matchId),
    staleTime: 5_000,
    retry: false,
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

export function useTeams() {
  return useQuery({
    queryKey: queryKeys.teams.summary(),
    queryFn: getTeams,
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
  });
}
