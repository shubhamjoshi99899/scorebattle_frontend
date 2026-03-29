"use client";

import { create } from "zustand";

type MatchFilter = "LIVE" | "UPCOMING" | "COMPLETED";

type FiltersState = {
  matchFilter: MatchFilter;
  seasonYear: number;
  teamFilter: string | null;
  setMatchFilter: (filter: MatchFilter) => void;
  setSeasonYear: (year: number) => void;
  setTeamFilter: (team: string | null) => void;
};

export const useFiltersStore = create<FiltersState>((set) => ({
  matchFilter: "LIVE",
  seasonYear: 2026,
  teamFilter: null,
  setMatchFilter: (matchFilter) => set({ matchFilter }),
  setSeasonYear: (seasonYear) => set({ seasonYear }),
  setTeamFilter: (teamFilter) => set({ teamFilter }),
}));
