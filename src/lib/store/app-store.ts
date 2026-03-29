"use client";

import { create } from "zustand";

import type { LiveScore, Match } from "@/types/match";

type MatchFilter = "ALL" | "LIVE" | "UPCOMING" | "COMPLETED";
type ScorecardTab = "batting" | "bowling";

type AppState = {
  matches: Match[];
  liveScores: Record<string, LiveScore>;
  loading: {
    matches: boolean;
  };
  selectedFilter: MatchFilter;
  scorecardTabs: Record<string, ScorecardTab>;
  setMatches: (matches: Match[]) => void;
  setMatchesLoading: (value: boolean) => void;
  setLiveScore: (matchId: string, score: LiveScore) => void;
  setSelectedFilter: (value: MatchFilter) => void;
  setScorecardTab: (matchId: string, tab: ScorecardTab) => void;
};

export const useAppStore = create<AppState>((set) => ({
  matches: [],
  liveScores: {},
  loading: { matches: false },
  selectedFilter: "LIVE",
  scorecardTabs: {},
  setMatches: (matches) => set({ matches }),
  setMatchesLoading: (value) =>
    set((state) => ({ loading: { ...state.loading, matches: value } })),
  setLiveScore: (matchId, score) =>
    set((state) => {
      const current = state.liveScores[matchId];
      if (JSON.stringify(current) === JSON.stringify(score)) {
        return state;
      }

      return {
        liveScores: {
          ...state.liveScores,
          [matchId]: score,
        },
      };
    }),
  setSelectedFilter: (value) => set({ selectedFilter: value }),
  setScorecardTab: (matchId, tab) =>
    set((state) => ({
      scorecardTabs: {
        ...state.scorecardTabs,
        [matchId]: tab,
      },
    })),
}));
