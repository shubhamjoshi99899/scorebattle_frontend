"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { ScoreBoard } from "@/components/match/ScoreBoard";
import { ScorecardTabs } from "@/components/match/ScorecardTabs";
import { ScoreSummary } from "@/components/match/ScoreSummary";
import { useMatchSummary } from "@/hooks/queries/useMatches";
import { formatTime } from "@/utils/format";

function ResultDetailSkeleton() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-16 rounded-2xl" />
      <Skeleton className="h-52 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-40 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </main>
  );
}

export default function ResultDetailPage() {
  const params = useParams<{ id: string }>();
  const matchId = params.id;
  const summaryQuery = useMatchSummary(matchId);

  if (summaryQuery.isLoading) {
    return <ResultDetailSkeleton />;
  }

  if (summaryQuery.isError || !summaryQuery.data?.match) {
    return (
      <main>
        <EmptyState
          title="Result unavailable"
          description="We could not load this finished match right now."
        />
      </main>
    );
  }

  const match = summaryQuery.data.history ?? summaryQuery.data.match;
  const scorecard = Array.isArray(summaryQuery.data.scorecard)
    ? (summaryQuery.data.scorecard[0] ?? null)
    : (summaryQuery.data.scorecard ?? null);

  return (
    <main className="space-y-5">
      <section className="card-surface rounded-2xl p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="muted">Completed</Badge>
              <Badge tone="danger">Room Closed</Badge>
              {match.matchType ? <Badge tone="info">{match.matchType}</Badge> : null}
            </div>
            <h1 className="mt-3 text-[1.1rem] font-black tracking-tight text-text">
              {match.name ?? "Match Result"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {match.series ?? "Indian Premier League"} • {match.venue ?? "Venue TBD"}
            </p>
          </div>

          <Link
            href="/rooms"
            prefetch
            className="rounded-full bg-white/[0.06] px-3 py-2 text-xs font-semibold text-text transition duration-200 hover:bg-white/[0.1]"
          >
            Back to Rooms
          </Link>
        </div>
      </section>

      <ScoreBoard match={match} score={null} />
      <ScoreSummary match={match} score={null} />

      <section className="space-y-3">
        <SectionHeader
          title="Result Breakdown"
          subtitle="Expanded final state and closed-room context."
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="card-surface rounded-2xl p-4">
            <p className="text-[0.68rem] font-black uppercase tracking-[0.16em] text-muted">
              Match Status
            </p>
            <p className="mt-2 text-lg font-semibold text-text">
              {match.scoreSummary ?? match.status ?? "Completed"}
            </p>
          </div>
          <div className="card-surface rounded-2xl p-4">
            <p className="text-[0.68rem] font-black uppercase tracking-[0.16em] text-muted">
              Winner
            </p>
            <p className="mt-2 text-lg font-semibold text-text">
              {match.matchWinner ?? "Declared in result"}
            </p>
          </div>
          <div className="card-surface rounded-2xl p-4">
            <p className="text-[0.68rem] font-black uppercase tracking-[0.16em] text-muted">
              Start Time
            </p>
            <p className="mt-2 text-sm font-semibold text-text">
              {match.startTimeLabel ?? formatTime(match.startTime)}
            </p>
          </div>
          <div className="card-surface rounded-2xl p-4">
            <p className="text-[0.68rem] font-black uppercase tracking-[0.16em] text-muted">
              Toss
            </p>
            <p className="mt-2 text-sm font-semibold text-text">
              {match.tossWinner
                ? `${match.tossWinner} chose to ${match.tossChoice ?? "play"}`
                : "Toss details unavailable"}
            </p>
          </div>
        </div>
      </section>

      <section className="card-surface rounded-2xl p-4">
        <SectionHeader
          title="Prediction Rooms"
          subtitle="This match is finished, so prediction entry is now closed."
          rightSlot={<Badge tone="danger">Closed</Badge>}
        />
        <div className="mt-4 rounded-2xl bg-white/[0.03] px-4 py-4 text-sm text-muted">
          Results are locked for this match. You can review the final scoreboard and scorecard, but
          new room joins and predictions are disabled.
        </div>
      </section>

      {summaryQuery.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <ScorecardTabs matchId={match.matchId} scorecard={scorecard} />
      )}
    </main>
  );
}
