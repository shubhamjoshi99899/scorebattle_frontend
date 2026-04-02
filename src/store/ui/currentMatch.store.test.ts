import { beforeEach, describe, expect, it } from "vitest";

import { useCurrentMatchStore } from "@/store/ui/currentMatch.store";

describe("currentMatch.store", () => {
  beforeEach(() => {
    useCurrentMatchStore.setState({
      currentMatchType: "none",
      currentMatchSummary: null,
      isCurrentMatchLoading: false,
      isCurrentMatchRefreshing: false,
      currentMatchError: null,
    });
  });

  it("stores the latest current match payload predictably", () => {
    useCurrentMatchStore.getState().setCurrentMatchState({
      type: "live",
      summary: {
        match: {
          matchId: "ipl-101",
          status: "LIVE",
        },
        liveScore: null,
        scorecard: null,
        history: null,
        isLive: true,
        isCompleted: false,
        isStale: false,
        lastUpdated: "2026-04-02T10:00:00.000Z",
      },
      isLoading: false,
      isRefreshing: true,
      error: null,
    });

    expect(useCurrentMatchStore.getState()).toMatchObject({
      currentMatchType: "live",
      isCurrentMatchLoading: false,
      isCurrentMatchRefreshing: true,
      currentMatchSummary: {
        match: {
          matchId: "ipl-101",
        },
        isLive: true,
      },
    });
  });
});
