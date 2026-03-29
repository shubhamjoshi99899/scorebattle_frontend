"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { LastEventBanner } from "@/components/match/LastEventBanner";
import { ScoreBoard } from "@/components/match/ScoreBoard";
import { ScorecardTabs } from "@/components/match/ScorecardTabs";
import { ScoreSummary } from "@/components/match/ScoreSummary";
import { RoomCard } from "@/components/room/RoomCard";
import { useLiveScore, useMatch, useScorecard } from "@/hooks/queries/useMatches";
import { useRooms } from "@/hooks/queries/useRooms";
import { useScoreSocket } from "@/lib/socket/useScoreSocket";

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
  const matchId = params.id;
  const matchQuery = useMatch(matchId);
  const liveScoreQuery = useLiveScore(matchId);
  const scorecardQuery = useScorecard(matchId);
  const roomsQuery = useRooms();

  useScoreSocket(matchId);

  if (matchQuery.isLoading) {
    return <MatchDetailSkeleton />;
  }

  if (matchQuery.isError || !matchQuery.data) {
    return (
      <main>
        <EmptyState
          title="Match not found"
          description="We could not load this match right now."
        />
      </main>
    );
  }

  const match = matchQuery.data;
  const liveScore = liveScoreQuery.data ?? null;
  const scorecard = Array.isArray(scorecardQuery.data)
    ? (scorecardQuery.data[0] ?? null)
    : (scorecardQuery.data ?? null);
  const relatedRooms = (roomsQuery.data ?? []).filter((room) => room.matchId === match.matchId);

  return (
    <main className="space-y-5">
      <ScoreBoard match={match} score={liveScore} />
      <LastEventBanner event={liveScore?.lastEvent} />
      <ScoreSummary score={liveScore} />

      {scorecardQuery.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <ScorecardTabs matchId={match.matchId} scorecard={scorecard} />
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
