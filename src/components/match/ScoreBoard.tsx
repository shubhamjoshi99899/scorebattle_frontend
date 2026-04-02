"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";

import { useGlobalTeamMeta } from "@/store/team/teamMeta.store";
import type { LiveScore, Match } from "@/types/match";
import { formatMatchStatus } from "@/utils/format";
import { isCompletedMatch } from "@/utils/match";
import { normalizeTeamName, teamCode, teamHref, teamTileStyle } from "@/utils/team";

type ScoreBoardProps = {
  match: Match;
  score: LiveScore | null;
};

export function ScoreBoard({ match, score }: ScoreBoardProps) {
  const [flash, setFlash] = useState(false);
  const teamA = useGlobalTeamMeta(match.teamA) ?? match.teamA;
  const teamB = useGlobalTeamMeta(match.teamB) ?? match.teamB;
  const timerRef = useRef<number | null>(null);
  const triggerFlash = useEffectEvent(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    setFlash(true);
    timerRef.current = window.setTimeout(() => setFlash(false), 900);
  });

  useEffect(
    () => () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const innings = score?.innings?.length ? score.innings : (match.innings ?? []);
  const winnerName = normalizeTeamName(match.matchWinner);
  const winnerInnings = winnerName
    ? innings.find((inning) => normalizeTeamName(inning.battingTeam) === winnerName)
    : null;
  const activePrimaryInnings = !innings.length
    ? null
    : isCompletedMatch(match)
      ? winnerInnings ?? innings[innings.length - 1] ?? innings[0]
      : innings[0];

  const scoreText = useMemo(() => {
    if (!activePrimaryInnings) return "--/--";
    return `${activePrimaryInnings.runs ?? 0}/${activePrimaryInnings.wickets ?? 0}`;
  }, [activePrimaryInnings]);

  useEffect(() => {
    if (!score) {
      return;
    }

    const frame = window.setTimeout(() => {
      triggerFlash();
    }, 0);

    return () => {
      window.clearTimeout(frame);
    };
  }, [score, score?.updatedAt, scoreText]);

  return (
    <section className="card-elevated rounded-2xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {formatMatchStatus(match.status)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight text-text">
            <span className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl text-xs font-black ${teamTileStyle(teamCode(teamA, match.teamA?.short))}`}>
              {teamA?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teamA.logoUrl} alt={teamA?.name ?? "Team A"} className="h-6 w-6 object-contain" />
              ) : (
                teamCode(teamA, match.teamA?.short)
              )}
            </span>
            <Link href={teamHref(teamA, match.teamA?.name)} prefetch className="transition duration-200 hover:text-accent">
              {teamA?.name ?? match.teamA?.name ?? "Team A"}
            </Link>
            <span className="text-muted">vs</span>
            <span className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl text-xs font-black ${teamTileStyle(teamCode(teamB, match.teamB?.short))}`}>
              {teamB?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teamB.logoUrl} alt={teamB?.name ?? "Team B"} className="h-6 w-6 object-contain" />
              ) : (
                teamCode(teamB, match.teamB?.short)
              )}
            </span>
            <Link href={teamHref(teamB, match.teamB?.name)} prefetch className="transition duration-200 hover:text-accent">
              {teamB?.name ?? match.teamB?.name ?? "Team B"}
            </Link>
          </div>
          <p className="mt-1 text-sm text-muted">{match.venue ?? "Venue TBD"}</p>
        </div>
        <div className="rounded-2xl bg-white/[0.04] px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Status</p>
          <p className="mt-1 text-sm font-semibold text-text">
            {score?.summary ?? match.scoreSummary ?? match.status ?? "Match"}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p
            className={`text-5xl font-bold tracking-tight transition duration-300 sm:text-6xl ${
              flash ? "scale-[1.03] text-accent" : "text-text"
            }`}
          >
            {scoreText}
          </p>
          <p className="mt-2 text-sm text-muted">
            {activePrimaryInnings?.overs ?? 0} overs
          </p>
        </div>
      </div>
    </section>
  );
}
