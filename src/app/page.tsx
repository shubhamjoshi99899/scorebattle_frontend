"use client";

import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";

import { getLiveScore } from "@/api/modules/matches.api";
import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { MatchList } from "@/components/match/MatchList";
import { useMatches } from "@/hooks/queries/useMatches";
import { useRooms } from "@/hooks/queries/useRooms";
import type { LiveScore } from "@/types/match";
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
  const matchesQuery = useMatches();
  const roomsQuery = useRooms();

  const liveMatchIds = useMemo(
    () =>
      (matchesQuery.data ?? [])
        .filter((match) => (match.status ?? "").toUpperCase() === "LIVE")
        .map((match) => match.matchId),
    [matchesQuery.data],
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

  if (matchesQuery.isLoading) {
    return <HomePageSkeleton />;
  }

  if (matchesQuery.isError) {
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

  const matches = matchesQuery.data ?? [];

  return (
    <main className="space-y-6">
      {matches.length > 0 ? (
        <MatchList
          matches={matches}
          liveScores={liveScores}
          roomCounts={roomCounts}
          onRefresh={() => void Promise.all([matchesQuery.refetch(), roomsQuery.refetch()])}
          refreshing={matchesQuery.isFetching || roomsQuery.isFetching}
        />
      ) : (
        <EmptyState
          title="No matches available"
          description="The backend returned no fixtures. Try refreshing once match data is ready."
        />
      )}
    </main>
  );
}
