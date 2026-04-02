import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useMatches } from "@/hooks/queries/useMatches";

const getMatchesMock = vi.fn();

vi.mock("@/api/modules/matches.api", () => ({
  getCurrentMatch: vi.fn(),
  getGroupedMatches: vi.fn(),
  getMatches: (status?: string) => getMatchesMock(status),
  getMatch: vi.fn(),
  getMatchSummary: vi.fn(),
  getMatchHistory: vi.fn(),
  getMatchHistoryDetail: vi.fn(),
  getLiveScore: vi.fn(),
  getScorecard: vi.fn(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe("useMatches", () => {
  it("loads matches with the provided status filter", async () => {
    getMatchesMock.mockResolvedValueOnce([
      {
        matchId: "ipl-001",
        status: "LIVE",
        teamA: { short: "MI" },
        teamB: { short: "CSK" },
      },
    ]);

    const { result } = renderHook(() => useMatches("LIVE"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(getMatchesMock).toHaveBeenCalledWith("LIVE");
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0]?.matchId).toBe("ipl-001");
  });
});
