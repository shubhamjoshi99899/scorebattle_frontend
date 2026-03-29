"use client";

import { create } from "zustand";

type ScorecardTab = "batting" | "bowling";

type AppUiState = {
  scorecardTabs: Record<string, ScorecardTab>;
  setScorecardTab: (matchId: string, tab: ScorecardTab) => void;
};

export const useAppUiStore = create<AppUiState>((set) => ({
  scorecardTabs: {},
  setScorecardTab: (matchId, tab) =>
    set((state) => ({
      scorecardTabs: {
        ...state.scorecardTabs,
        [matchId]: tab,
      },
    })),
}));
