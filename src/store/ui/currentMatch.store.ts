"use client";

import { create } from "zustand";

import type { AppError } from "@/types/api/common";
import type { CurrentMatchResponseDto, MatchSummaryDto } from "@/types/api/matches";

type CurrentMatchType = CurrentMatchResponseDto["type"];

type CurrentMatchState = {
  currentMatchType: CurrentMatchType;
  currentMatchSummary: MatchSummaryDto | null;
  isCurrentMatchLoading: boolean;
  isCurrentMatchRefreshing: boolean;
  currentMatchError: AppError | null;
  setCurrentMatchState: (payload: {
    type: CurrentMatchType;
    summary: MatchSummaryDto | null;
    isLoading: boolean;
    isRefreshing: boolean;
    error: AppError | null;
  }) => void;
};

export const useCurrentMatchStore = create<CurrentMatchState>((set) => ({
  currentMatchType: "none",
  currentMatchSummary: null,
  isCurrentMatchLoading: false,
  isCurrentMatchRefreshing: false,
  currentMatchError: null,
  setCurrentMatchState: ({ type, summary, isLoading, isRefreshing, error }) =>
    set({
      currentMatchType: type,
      currentMatchSummary: summary,
      isCurrentMatchLoading: isLoading,
      isCurrentMatchRefreshing: isRefreshing,
      currentMatchError: error,
    }),
}));
