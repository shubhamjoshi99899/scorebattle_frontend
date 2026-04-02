"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { LastEventBanner } from "@/components/match/LastEventBanner";
import { ScoreBoard } from "@/components/match/ScoreBoard";
import { ScorecardTabs } from "@/components/match/ScorecardTabs";
import { ScoreSummary } from "@/components/match/ScoreSummary";
import { RoomCard } from "@/components/room/RoomCard";
import { useMatchSummary } from "@/hooks/queries/useMatches";
import { useRooms } from "@/hooks/queries/useRooms";
import { useScoreSocket } from "@/lib/socket/useScoreSocket";
import { isCompletedMatch, matchDetailHref } from "@/utils/match";

function MatchDetailSkeleton() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-52 rounded-2xl" />
      <Skeleton className="h-16 rounded-2xl" />
      <Skeleton className="h-40 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </main>
  );
}

export default function MatchDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const matchId = params.id;
  const summaryQuery = useMatchSummary(matchId);
  const roomsQuery = useRooms();
  const match = summaryQuery.data?.match;

  useScoreSocket(summaryQuery.data?.isLive ? matchId : "");
  useEffect(() => {
    if (match && isCompletedMatch(match)) {
      router.replace(matchDetailHref(match));
    }
  }, [match, router]);

  if (summaryQuery.isLoading) {
    return <MatchDetailSkeleton />;
  }

  if (summaryQuery.isError || !summaryQuery.data || !summaryQuery.data.match) {
    return (
      <main>
        <EmptyState
          title="Match not found"
          description="We could not load this match right now."
        />
      </main>
    );
  }

  if (isCompletedMatch(match)) {
    return <MatchDetailSkeleton />;
  }

  const resolvedMatch = summaryQuery.data.match;
  const liveScore = summaryQuery.data.liveScore ?? null;
  const scorecard = Array.isArray(summaryQuery.data.scorecard)
    ? (summaryQuery.data.scorecard[0] ?? null)
    : (summaryQuery.data.scorecard ?? null);
  const relatedRooms = (roomsQuery.data ?? []).filter((room) => room.matchId === resolvedMatch.matchId);

  return (
    <main className="space-y-5">
      <ScoreBoard match={resolvedMatch} score={liveScore} />
      {summaryQuery.data.isStale ? (
        <div className="rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
          Score delayed. Refreshing latest data in the background.
        </div>
      ) : null}
      <LastEventBanner event={liveScore?.lastEvent} />
      <ScoreSummary match={resolvedMatch} score={liveScore} />

      {summaryQuery.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <ScorecardTabs matchId={resolvedMatch.matchId} scorecard={scorecard} />
      )}

      <section className="space-y-3">
        <SectionHeader
          title="Prediction rooms"
          subtitle="Join a room while the game is still live."
          rightSlot={
            <Link
              href="/create-room"
              prefetch
              className="rounded-full bg-accent px-3 py-2 text-xs font-semibold text-[#05130a]"
            >
              Create Room
            </Link>
          }
        />
        {roomsQuery.isLoading ? (
          <div className="grid gap-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <Skeleton key={index} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : relatedRooms.length > 0 ? (
          <div className="grid gap-4">
            {relatedRooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No rooms for this match yet"
            description="Create a new room and invite friends to lock predictions live."
            ctaHref="/create-room"
            ctaLabel="Create Room"
          />
        )}
      </section>
    </main>
  );
}
