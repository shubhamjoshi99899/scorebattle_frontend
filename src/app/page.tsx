"use client";

import { useEffect, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";

import { normalizeApiError } from "@/api/client/errors";
import { getLiveScore } from "@/api/modules/matches.api";
import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { MatchList } from "@/components/match/MatchList";
import { useCurrentMatch, useGroupedMatches } from "@/hooks/queries/useMatches";
import { useCurrentMatchStore } from "@/store/ui/currentMatch.store";
import { useRooms } from "@/hooks/queries/useRooms";
import type { LiveScore } from "@/types/match";
import { normalizeMatchStatus } from "@/utils/match";
import { queryKeys } from "@/utils/queryKeys";

function HomePageSkeleton() {
  return (
    <main className="space-y-6">
      <div className="flex gap-3">
        <Skeleton className="h-14 w-28 rounded-full" />
        <Skeleton className="h-14 w-36 rounded-full" />
        <Skeleton className="h-14 w-28 rounded-full" />
      </div>
      <Skeleton className="h-[430px] rounded-[34px]" />
      <div className="space-y-4">
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="h-44 rounded-[28px]" />
        <Skeleton className="h-44 rounded-[28px]" />
      </div>
    </main>
  );
}

export default function HomePage() {
  const currentMatchQuery = useCurrentMatch();
  const matchesQuery = useGroupedMatches();
  const roomsQuery = useRooms();
  const setCurrentMatchState = useCurrentMatchStore((state) => state.setCurrentMatchState);

  useEffect(() => {
    setCurrentMatchState({
      type: currentMatchQuery.data?.type ?? "none",
      summary: currentMatchQuery.data?.summary ?? null,
      isLoading: currentMatchQuery.isLoading,
      isRefreshing: currentMatchQuery.isFetching && !currentMatchQuery.isLoading,
      error: currentMatchQuery.error ? normalizeApiError(currentMatchQuery.error) : null,
    });
  }, [
    currentMatchQuery.data,
    currentMatchQuery.error,
    currentMatchQuery.isFetching,
    currentMatchQuery.isLoading,
    setCurrentMatchState,
  ]);

  const liveMatchIds = useMemo(
    () =>
      (matchesQuery.data?.live ?? [])
        .filter((match) => normalizeMatchStatus(match.status) === "LIVE")
        .map((match) => match.matchId),
    [matchesQuery.data?.live],
  );

  const liveScoreQueries = useQueries({
    queries: liveMatchIds.map((matchId) => ({
      queryKey: queryKeys.matches.score(matchId),
      queryFn: () => getLiveScore(matchId),
      staleTime: 5_000,
      retry: 1,
    })),
  });

  const liveScores = useMemo<Record<string, LiveScore | null>>(
    () =>
      liveMatchIds.reduce<Record<string, LiveScore | null>>((accumulator, matchId, index) => {
        accumulator[matchId] = liveScoreQueries[index]?.data ?? null;
        return accumulator;
      }, {}),
    [liveMatchIds, liveScoreQueries],
  );

  const roomCounts = useMemo(
    () =>
      (roomsQuery.data ?? []).reduce<Record<string, number>>((accumulator, room) => {
        accumulator[room.matchId] = (accumulator[room.matchId] ?? 0) + 1;
        return accumulator;
      }, {}),
    [roomsQuery.data],
  );

  if (matchesQuery.isLoading && currentMatchQuery.isLoading) {
    return <HomePageSkeleton />;
  }

  if (matchesQuery.isError && currentMatchQuery.isError) {
    return (
      <main>
        <EmptyState
          title="Could not load matches"
          description="The match feed is unavailable right now. Try again in a moment."
          ctaLabel="Retry"
          ctaHref="/"
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      {currentMatchQuery.data?.type !== "none" || matchesQuery.data ? (
        <MatchList
          currentMatchType={currentMatchQuery.data?.type ?? "none"}
          currentMatchSummary={currentMatchQuery.data?.summary ?? null}
          groupedMatches={matchesQuery.data ?? null}
          liveScores={liveScores}
          roomCounts={roomCounts}
          onRefresh={() =>
            void Promise.all([
              matchesQuery.refetch(),
              currentMatchQuery.refetch(),
              roomsQuery.refetch(),
            ])
          }
          refreshing={
            currentMatchQuery.isFetching ||
            matchesQuery.isFetching ||
            roomsQuery.isFetching
          }
          isCurrentMatchRefreshing={currentMatchQuery.isFetching && !currentMatchQuery.isLoading}
        />
      ) : (
        <EmptyState
          title="No current match"
          description="There is no live or upcoming featured match right now."
        />
      )}
    </main>
  );
}
