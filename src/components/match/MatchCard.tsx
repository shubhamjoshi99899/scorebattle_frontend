"use client";

import Link from "next/link";
import { memo } from "react";

import { Badge } from "@/components/common/Badge";
import { useGlobalTeamMeta } from "@/store/team/teamMeta.store";
import type { LiveScore, Match } from "@/types/match";
import { formatCompactTime, formatIndianDateTime, formatInnings } from "@/utils/format";
import { matchDetailHref, normalizeMatchStatus } from "@/utils/match";
import { teamCode, teamHref, teamTileStyle } from "@/utils/team";

type MatchCardProps = {
  match: Match;
  score?: LiveScore | null;
  roomCount?: number;
  recentForm?: {
    teamA: string[];
    teamB: string[];
  };
};

function MatchCardComponent({ match, score, roomCount = 0, recentForm }: MatchCardProps) {
  const status = normalizeMatchStatus(match.status);
  const isCompleted = status === "COMPLETED";
  const isUpcoming = status === "UPCOMING";
  const teamA = useGlobalTeamMeta(match.teamA) ?? match.teamA;
  const teamB = useGlobalTeamMeta(match.teamB) ?? match.teamB;
  const teamAShort = teamA && "short" in teamA ? teamA.short : undefined;
  const teamBShort = teamB && "short" in teamB ? teamB.short : undefined;
  const teamAName = teamA?.name ?? teamA?.shortName ?? match.teamA?.short ?? "Team A";
  const teamBName = teamB?.name ?? teamB?.shortName ?? match.teamB?.short ?? "Team B";
  const innings = score?.innings?.length ? score.innings : (match.innings ?? []);
  const primaryInnings = innings[0] ?? null;
  const secondaryInnings = innings[1] ?? null;
  const teamAForm = recentForm?.teamA ?? [];
  const teamBForm = recentForm?.teamB ?? [];

  return (
    <article className="card-surface rounded-[28px] p-5 transition duration-200 hover:scale-[1.01]">
      <div className="flex items-center justify-between gap-3">
        <Badge tone={isCompleted ? "muted" : isUpcoming ? "info" : "live"}>
          {isCompleted ? "Finished" : isUpcoming ? "Scheduled" : "Live"}
        </Badge>
        <div className="text-right text-xs font-medium text-muted">
          <p>{isUpcoming ? formatIndianDateTime(match.startTime, match.startTimeLabel) : formatCompactTime(match.startTime)}</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className={`grid ${isUpcoming ? "grid-cols-[48px_1fr]" : "grid-cols-[48px_1fr_auto]"} items-center gap-3`}>
          <div
            className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl text-[0.7rem] font-black shadow-[0_10px_20px_rgba(0,0,0,0.18)] ${teamTileStyle(teamCode(teamA, match.teamA?.short))}`}
          >
            {teamA?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={teamA.logoUrl} alt={teamAName} className="h-8 w-8 object-contain" />
            ) : (
              teamCode(teamA, match.teamA?.short)
            )}
          </div>
          <Link
            href={teamHref(teamA, match.teamA?.name)}
            prefetch
            className="text-[1.1rem] font-semibold text-text transition duration-200 hover:text-accent"
          >
            {teamAName}
          </Link>
          {!isUpcoming ? (
            <span className="text-2xl font-bold tracking-tight text-white">
              {primaryInnings
                ? `${primaryInnings.runs ?? 0}/${primaryInnings.wickets ?? 0}`
                : formatInnings(score)}
            </span>
          ) : null}
        </div>
        <div className={`grid ${isUpcoming ? "grid-cols-[48px_1fr]" : "grid-cols-[48px_1fr_auto]"} items-center gap-3`}>
          <div
            className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl text-[0.7rem] font-black shadow-[0_10px_20px_rgba(0,0,0,0.18)] ${teamTileStyle(teamCode(teamB, match.teamB?.short))}`}
          >
            {teamB?.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={teamB.logoUrl} alt={teamBName} className="h-8 w-8 object-contain" />
            ) : (
              teamCode(teamB, match.teamB?.short)
            )}
          </div>
          <Link
            href={teamHref(teamB, match.teamB?.name)}
            prefetch
            className="text-[1.1rem] font-semibold text-text transition duration-200 hover:text-accent"
          >
            {teamBName}
          </Link>
          {!isUpcoming ? (
            <span className="text-2xl font-bold tracking-tight text-white/80">
              {secondaryInnings
                ? `${secondaryInnings.runs ?? 0}/${secondaryInnings.wickets ?? 0}`
                : score?.summary ?? match.scoreSummary ?? "--"}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {isUpcoming ? (
          <div className="rounded-2xl bg-white/[0.05] px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.62rem] font-black uppercase tracking-[0.14em] text-muted">
                  Stadium
                </p>
                <p className="mt-1 text-[0.82rem] font-medium text-text">
                  {match.venue ?? "Venue TBD"}
                </p>
              </div>
              <p className="text-[0.62rem] font-black uppercase tracking-[0.14em] text-muted">
                Recent Form
              </p>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-text">{teamA?.shortName ?? teamAShort ?? teamCode(teamA)}</span>
                <div className="flex gap-1.5">
                  {teamAForm.length > 0 ? teamAForm.map((result, index) => (
                    <span
                      key={`team-a-form-${index}-${result}`}
                      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[0.68rem] font-black ${
                        result === "W"
                          ? "bg-accent/14 text-accent"
                          : result === "L"
                            ? "bg-danger/14 text-danger"
                            : "bg-white/[0.08] text-muted"
                      }`}
                    >
                      {result}
                    </span>
                  )) : <span className="text-[0.78rem] text-muted">No recent form</span>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-text">{teamB?.shortName ?? teamBShort ?? teamCode(teamB)}</span>
                <div className="flex gap-1.5">
                  {teamBForm.length > 0 ? teamBForm.map((result, index) => (
                    <span
                      key={`team-b-form-${index}-${result}`}
                      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[0.68rem] font-black ${
                        result === "W"
                          ? "bg-accent/14 text-accent"
                          : result === "L"
                            ? "bg-danger/14 text-danger"
                            : "bg-white/[0.08] text-muted"
                      }`}
                    >
                      {result}
                    </span>
                  )) : <span className="text-[0.78rem] text-muted">No recent form</span>}
                </div>
              </div>
            </div>
          </div>
        ) : isCompleted && (score?.summary ?? match.scoreSummary) ? (
          <div className="rounded-2xl border border-[#725d2d] bg-[#2b2617] px-4 py-3 text-sm text-[#f3d06a]">
            {score?.summary ?? match.scoreSummary}
          </div>
        ) : (
          <div className="rounded-2xl bg-white/[0.05] px-4 py-3 text-sm text-muted">
            {score?.summary ?? match.scoreSummary ?? match.venue ?? "Match centre"}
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
              href={matchDetailHref(match)}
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
