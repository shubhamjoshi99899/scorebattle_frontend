"use client";

import { useMemo } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { LoadingDots } from "@/components/common/LoadingDots";
import { useFiltersStore } from "@/store/ui/filters.store";
import type { LiveScore, Match } from "@/types/match";
import { groupMatchesByStatus } from "@/utils/group";
import { MatchCard } from "./MatchCard";

type MatchListProps = {
  matches: Match[];
  liveScores: Record<string, LiveScore | null>;
  roomCounts: Record<string, number>;
  onRefresh: () => void;
  refreshing: boolean;
};

const filters = [
  { key: "LIVE" as const, label: "LIVE" },
  { key: "UPCOMING" as const, label: "UPCOMING" },
  { key: "COMPLETED" as const, label: "RESULTS" },
];

function teamTileStyle(teamShort?: string | null) {
  const key = (teamShort ?? "").toUpperCase();
  if (key.includes("MI")) return "bg-[linear-gradient(180deg,#5d97ff,#3a6fe0)] text-[#06265d]";
  if (key.includes("RCB")) return "bg-[linear-gradient(180deg,#ff5c54,#ff7a65)] text-[#5a0906]";
  if (key.includes("CSK")) return "bg-[linear-gradient(180deg,#ffd84d,#ffbe0b)] text-[#3e2f02]";
  if (key.includes("KKR")) return "bg-[linear-gradient(180deg,#ff98aa,#ff7d97)] text-[#4b0a17]";
  return "bg-[linear-gradient(180deg,#7d8a98,#627081)] text-[#111922]";
}

function getHeroMetrics(score?: LiveScore | null) {
  const first = score?.innings?.[0];
  const second = score?.innings?.[1];
  const left = first?.runs ?? 0;
  const right = second?.runs ?? Math.max(220 - left, 0);
  const total = Math.max(left + right, 1);
  const leftPct = Math.max(18, Math.min(82, Math.round((left / total) * 100)));

  return {
    leftPct,
    rightPct: 100 - leftPct,
  };
}

export function MatchList({
  matches,
  liveScores,
  roomCounts,
  onRefresh,
  refreshing,
}: MatchListProps) {
  const selectedFilter = useFiltersStore((state) => state.matchFilter);
  const setSelectedFilter = useFiltersStore((state) => state.setMatchFilter);

  const grouped = useMemo(() => groupMatchesByStatus(matches), [matches]);
  const heroMatch = grouped.LIVE[0] ?? matches[0] ?? null;
  const heroScore = heroMatch ? liveScores[heroMatch.matchId] ?? null : null;
  const heroMetrics = getHeroMetrics(heroScore);

  const visibleGroups =
    {
      LIVE: selectedFilter === "LIVE" ? grouped.LIVE : [],
      UPCOMING: selectedFilter === "UPCOMING" ? grouped.UPCOMING : [],
      COMPLETED: selectedFilter === "COMPLETED" ? grouped.COMPLETED : [],
    };

  const totalVisible = Object.values(visibleGroups).flat().length;

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-3">
        {filters.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => setSelectedFilter(filter.key)}
            className={`min-w-[102px] rounded-full px-5 py-4 text-sm font-semibold transition duration-200 ${
              selectedFilter === filter.key
                ? "bg-[#ff7b6e] text-[#170807] shadow-[0_14px_30px_rgba(255,123,110,0.26)]"
                : "bg-white/[0.08] text-[#a9a7a4] hover:bg-white/[0.12] hover:text-white"
            }`}
          >
            {filter.label}
          </button>
        ))}
        <button
          type="button"
          onClick={onRefresh}
          className="ml-auto rounded-full bg-white/[0.05] px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted"
        >
          {refreshing ? <LoadingDots /> : "Sync"}
        </button>
      </div>

      {selectedFilter === "LIVE" && heroMatch ? (
        <section className="card-elevated overflow-hidden rounded-[34px] p-0">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-5">
            <div className="flex items-center gap-2 text-[0.83rem] font-bold uppercase tracking-[0.28em] text-[#ff7b6e]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff7b6e]" />
              Live In Play
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              IPL 2024 • {heroMatch.venue ?? "Wankhede"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 px-6 py-7">
            <div className="space-y-3">
              <div className={`flex h-24 w-24 items-center justify-center rounded-[24px] text-[3rem] font-black tracking-tight shadow-[0_18px_36px_rgba(0,0,0,0.25)] ${teamTileStyle(heroMatch.teamA?.short)}`}>
                {(heroMatch.teamA?.short ?? "TA").slice(0, 3)}
              </div>
              <div className="inline-flex rounded-full bg-black/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white">
                Batting
              </div>
              <p className="text-3xl font-semibold tracking-tight text-white">
                {heroMatch.teamA?.name ?? "Team A"}
              </p>
              <p className="text-5xl font-black tracking-tight text-[#7ca4ff]">
                {heroScore?.innings?.[0]
                  ? `${heroScore.innings[0].runs ?? 0}/${heroScore.innings[0].wickets ?? 0}`
                  : "--/--"}
              </p>
              <p className="text-sm uppercase tracking-[0.18em] text-muted">
                {heroScore?.innings?.[0]?.overs ?? 0} overs
              </p>
            </div>

            <div className="space-y-3 text-right">
              <div className={`ml-auto flex h-24 w-24 items-center justify-center rounded-[24px] text-[3rem] font-black tracking-tight shadow-[0_18px_36px_rgba(0,0,0,0.25)] ${teamTileStyle(heroMatch.teamB?.short)}`}>
                {(heroMatch.teamB?.short ?? "TB").slice(0, 3)}
              </div>
              <p className="text-3xl font-semibold tracking-tight text-white">
                {heroMatch.teamB?.name ?? "Team B"}
              </p>
              <p className="text-[3.2rem] font-black leading-[0.92] tracking-tight text-white/78">
                YET TO
                <br />
                BAT
              </p>
              <p className="text-sm uppercase tracking-[0.18em] text-muted">
                CRR: {heroScore?.innings?.[0]?.overs ? ((heroScore.innings[0].runs ?? 0) / Math.max(heroScore.innings[0].overs ?? 1, 1)).toFixed(2) : "0.00"}
              </p>
            </div>
          </div>

          <div className="px-6 pb-6">
            <div className="flex items-center justify-between text-[0.82rem] font-bold uppercase tracking-[0.22em]">
              <span className="text-[#7ca4ff]">
                {heroMatch.teamA?.short ?? "A"} {heroMetrics.leftPct}%
              </span>
              <span className="text-muted">Win Probability</span>
              <span className="text-[#ff7b6e]">
                {heroMatch.teamB?.short ?? "B"} {heroMetrics.rightPct}%
              </span>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full bg-[linear-gradient(90deg,#7ca4ff_0%,#7ca4ff_var(--left),#e94942_var(--left),#ff4238_100%)]"
                style={{ ["--left" as string]: `${heroMetrics.leftPct}%` }}
              />
            </div>
          </div>

          <div className="bg-white/[0.04] px-6 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.72rem] font-bold uppercase tracking-[0.18em] text-muted">
                  Current batters
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  {heroScore?.summary ?? "Pressure building in the power surge overs"}
                </p>
              </div>
              <div className="text-lg text-[#7ca4ff]">↗</div>
            </div>
          </div>
        </section>
      ) : null}

      {totalVisible === 0 ? (
        <EmptyState
          title="No matches right now"
          description="Try refreshing or switch filters to see more fixtures."
        />
      ) : null}

      {selectedFilter === "LIVE" && visibleGroups.LIVE.slice(1).length > 0 ? (
        <section className="space-y-4">
          <div className="px-2 text-[0.78rem] font-black uppercase tracking-[0.32em] text-[#d5d1c9]">
            Recent & Upcoming
          </div>
          <div className="grid gap-4">
            {visibleGroups.LIVE.slice(1).map((match) => (
              <MatchCard
                key={match.matchId}
                match={match}
                score={liveScores[match.matchId] ?? null}
                roomCount={roomCounts[match.matchId] ?? 0}
              />
            ))}
          </div>
        </section>
      ) : null}

      {selectedFilter === "UPCOMING" && visibleGroups.UPCOMING.length > 0 ? (
        <section className="space-y-4">
          <div className="px-2 text-[0.78rem] font-black uppercase tracking-[0.32em] text-[#d5d1c9]">
            Recent & Upcoming
          </div>
          <div className="grid gap-4">
            {visibleGroups.UPCOMING.map((match) => (
              <MatchCard
                key={match.matchId}
                match={match}
                score={liveScores[match.matchId] ?? null}
                roomCount={roomCounts[match.matchId] ?? 0}
              />
            ))}
          </div>
        </section>
      ) : null}

      {selectedFilter === "COMPLETED" && visibleGroups.COMPLETED.length > 0 ? (
        <section className="space-y-4">
          <div className="px-2 text-[0.78rem] font-black uppercase tracking-[0.32em] text-[#d5d1c9]">
            Recent & Upcoming
          </div>
          <div className="grid gap-4">
            {visibleGroups.COMPLETED.map((match) => (
              <MatchCard
                key={match.matchId}
                match={match}
                score={liveScores[match.matchId] ?? null}
                roomCount={roomCounts[match.matchId] ?? 0}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="card-surface rounded-[30px] p-6">
        <p className="text-xl font-black uppercase tracking-[0.08em] text-[#ff8f86]">
          Expert Pulse
        </p>
        <p className="mt-4 text-[1.05rem] italic leading-9 text-[#ebe9e4]">
          “The live score pressure is telling the story. If the current batting pair
          stays through the next spell, this game still has a late swing written all
          over it.”
        </p>
        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#596579,#212b38)] text-sm font-bold text-white">
            RS
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-white">
              Ravi S. • Senior Analyst
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
