import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCreatePrediction } from "@/hooks/mutations/useCreatePrediction";
import { queryKeys } from "@/utils/queryKeys";

const submitPredictionMock = vi.fn();

vi.mock("@/api/modules/predictions.api", () => ({
  submitPrediction: (payload: {
    roomId: string;
    userId: string;
    userName: string;
    value: string;
  }) => submitPredictionMock(payload),
}));

describe("useCreatePrediction", () => {
  it("submits a prediction and invalidates room caches", async () => {
    submitPredictionMock.mockResolvedValueOnce({
      id: "room-a1-u-me",
      roomId: "room-a1",
      userId: "u-me",
      userName: "You",
      value: "7",
      lockedAt: "2026-03-29T00:00:00.000Z",
    });

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    const invalidateQueriesSpy = vi.spyOn(queryClient, "invalidateQueries");

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useCreatePrediction(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        roomId: "room-a1",
        userId: "u-me",
        userName: "You",
        value: "7",
      });
    });

    expect(submitPredictionMock).toHaveBeenCalledWith({
      roomId: "room-a1",
      userId: "u-me",
      userName: "You",
      value: "7",
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.rooms.detail("room-a1"),
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.rooms.all,
    });
  });
});
