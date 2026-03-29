import type { Route } from "next";
import Link from "next/link";
import { memo } from "react";

import { Badge } from "@/components/common/Badge";
import type { LiveScore, Match } from "@/types/match";
import { formatCompactTime, formatInnings, formatMatchStatus } from "@/utils/format";

type MatchCardProps = {
  match: Match;
  score?: LiveScore | null;
  roomCount?: number;
};

function MatchCardComponent({ match, score, roomCount = 0 }: MatchCardProps) {
  const status = formatMatchStatus(match.status);
  const isCompleted = status === "COMPLETED";
  const isUpcoming = status === "UPCOMING";
  const teamAName = match.teamA?.name ?? match.teamA?.short ?? "Team A";
  const teamBName = match.teamB?.name ?? match.teamB?.short ?? "Team B";

  return (
    <article className="card-surface rounded-[28px] p-5 transition duration-200 hover:scale-[1.01]">
      <div className="flex items-center justify-between gap-3">
        <Badge tone={isCompleted ? "muted" : isUpcoming ? "info" : "live"}>
          {isCompleted ? "Finished" : isUpcoming ? "Upcoming" : "Live"}
        </Badge>
        <div className="text-right text-xs font-medium text-muted">
          <p>{formatCompactTime(match.startTime)}</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-[48px_1fr_auto] items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7c51b] font-black text-[#151515]">
            {(match.teamA?.short ?? "TA").slice(0, 3)}
          </div>
          <span className="text-[1.1rem] font-semibold text-text">{teamAName}</span>
          <span className="text-2xl font-bold tracking-tight text-white">
            {formatInnings(score)}
          </span>
        </div>
        <div className="grid grid-cols-[48px_1fr_auto] items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#165bb5] font-black text-white">
            {(match.teamB?.short ?? "TB").slice(0, 3)}
          </div>
          <span className="text-[1.1rem] font-semibold text-text">{teamBName}</span>
          <span className="text-2xl font-bold tracking-tight text-white/80">
            {isUpcoming ? "Soon" : score?.summary ?? "--"}
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {isCompleted && score?.summary ? (
          <div className="rounded-2xl border border-[#725d2d] bg-[#2b2617] px-4 py-3 text-sm text-[#f3d06a]">
            {score.summary}
          </div>
        ) : (
          <div className="rounded-2xl bg-white/[0.05] px-4 py-3 text-sm text-muted">
            {score?.summary ?? match.venue ?? "Match centre"}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {roomCount > 0 ? <Badge tone="warning">{roomCount} rooms</Badge> : null}
          </div>
          {roomCount > 0 ? (
            <Link
              href="/rooms"
              prefetch
              className="rounded-full border border-border bg-elevated px-3 py-2 text-xs font-semibold text-text transition duration-200 hover:border-accent/40 hover:text-accent"
            >
              Join Game
            </Link>
          ) : (
            <Link
              href={`/match/${match.matchId}` as Route}
              prefetch
              className="rounded-full bg-white/[0.07] px-3 py-2 text-xs font-semibold text-text transition duration-200 hover:bg-white/[0.1]"
            >
              Open Match
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export const MatchCard = memo(MatchCardComponent);
