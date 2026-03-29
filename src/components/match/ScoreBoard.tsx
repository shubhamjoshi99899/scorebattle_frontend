"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

import type { LiveScore, Match } from "@/types/match";
import { formatMatchStatus } from "@/utils/format";

type ScoreBoardProps = {
  match: Match;
  score: LiveScore | null;
};

export function ScoreBoard({ match, score }: ScoreBoardProps) {
  const [flash, setFlash] = useState(false);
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

  const primaryInnings = score?.innings?.[0];

  const scoreText = useMemo(() => {
    if (!primaryInnings) return "--/--";
    return `${primaryInnings.runs ?? 0}/${primaryInnings.wickets ?? 0}`;
  }, [primaryInnings]);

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
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text">
            {match.teamA?.name ?? "Team A"} vs {match.teamB?.name ?? "Team B"}
          </h1>
          <p className="mt-1 text-sm text-muted">{match.venue ?? "Venue TBD"}</p>
        </div>
        <div className="rounded-2xl bg-white/[0.04] px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Status</p>
          <p className="mt-1 text-sm font-semibold text-text">
            {score?.summary ?? match.status ?? "Match"}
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
            {primaryInnings?.overs ?? 0} overs
          </p>
        </div>
      </div>
    </section>
  );
}
