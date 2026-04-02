"use client";

import Link from "next/link";
import { useMemo } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { LoadingDots } from "@/components/common/LoadingDots";
import { useGlobalTeamMeta } from "@/store/team/teamMeta.store";
import { useFiltersStore } from "@/store/ui/filters.store";
import type { LiveScore, Match } from "@/types/match";
import type { GroupedMatchesDto, MatchSummaryDto } from "@/types/api/matches";
import { isCompletedMatch } from "@/utils/match";
import { normalizeTeamName } from "@/utils/team";
import { teamCode, teamHref } from "@/utils/team";
import { MatchCard } from "./MatchCard";

type MatchListProps = {
  currentMatchSummary: MatchSummaryDto | null;
  currentMatchType: "live" | "upcoming" | "none";
  groupedMatches: GroupedMatchesDto | null;
  liveScores: Record<string, LiveScore | null>;
  roomCounts: Record<string, number>;
  onRefresh: () => void;
  refreshing: boolean;
  isCurrentMatchRefreshing?: boolean;
};

const filters = [
  { key: "LIVE" as const, label: "LIVE" },
  { key: "UPCOMING" as const, label: "UPCOMING" },
  { key: "COMPLETED" as const, label: "RESULTS" },
];

function getMatchListKey(match: Match, index: number) {
  return [
    match.matchId ?? "match",
    match.startTime ?? "time",
    match.teamA?.name ?? match.teamA?.short ?? "team-a",
    match.teamB?.name ?? match.teamB?.short ?? "team-b",
    index,
  ].join(":");
}

function recentFormForTeam(matches: Match[], teamName?: string | null) {
  const normalizedTeamName = normalizeTeamName(teamName);
  if (!normalizedTeamName) {
    return [];
  }

  return matches
    .filter((match) => isCompletedMatch(match))
    .filter((match) => {
      const teamA = normalizeTeamName(match.teamA?.name ?? match.teamA?.short);
      const teamB = normalizeTeamName(match.teamB?.name ?? match.teamB?.short);
      return teamA === normalizedTeamName || teamB === normalizedTeamName;
    })
    .slice(0, 5)
    .map((match) => {
      const winner = normalizeTeamName(match.matchWinner);
      if (!winner) {
        const result = normalizeTeamName(match.scoreSummary ?? match.status);
        if (result.includes("tied") || result.includes("no result") || result.includes("abandoned")) {
          return "NR";
        }
        return "NR";
      }

      return winner === normalizedTeamName ? "W" : "L";
    });
}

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
  currentMatchSummary,
  currentMatchType,
  groupedMatches,
  liveScores,
  roomCounts,
  onRefresh,
  refreshing,
  isCurrentMatchRefreshing = false,
}: MatchListProps) {
  const selectedFilter = useFiltersStore((state) => state.matchFilter);
  const setSelectedFilter = useFiltersStore((state) => state.setMatchFilter);

  const allMatches = useMemo(
    () => [
      ...(groupedMatches?.live ?? []),
      ...(groupedMatches?.today ?? []),
      ...(groupedMatches?.tomorrow ?? []),
      ...(groupedMatches?.upcomingByDate?.flatMap((bucket) => bucket.matches ?? []) ?? []),
      ...(groupedMatches?.completedByDate?.flatMap((bucket) => bucket.matches ?? []) ?? []),
    ],
    [groupedMatches],
  );
  const heroMatch = currentMatchSummary?.match ?? null;
  const heroScore = currentMatchSummary?.liveScore ?? (heroMatch ? liveScores[heroMatch.matchId] ?? null : null);
  const heroMetrics = getHeroMetrics(heroScore);
  const heroTeamA = useGlobalTeamMeta(heroMatch?.teamA) ?? heroMatch?.teamA ?? null;
  const heroTeamB = useGlobalTeamMeta(heroMatch?.teamB) ?? heroMatch?.teamB ?? null;
  const recentFormByMatchId = useMemo(
    () =>
      allMatches.reduce<Record<string, { teamA: string[]; teamB: string[] }>>((accumulator, match) => {
        accumulator[match.matchId] = {
          teamA: recentFormForTeam(allMatches, match.teamA?.name ?? match.teamA?.short),
          teamB: recentFormForTeam(allMatches, match.teamB?.name ?? match.teamB?.short),
        };
        return accumulator;
      }, {}),
    [allMatches],
  );
  const liveMatches = groupedMatches?.live ?? [];
  const todayMatches = groupedMatches?.today ?? [];
  const tomorrowMatches = groupedMatches?.tomorrow ?? [];
  const upcomingByDate = groupedMatches?.upcomingByDate ?? [];
  const completedByDate = groupedMatches?.completedByDate ?? [];
  const secondaryLiveMatches = heroMatch
    ? liveMatches.filter((match) => match.matchId !== heroMatch.matchId)
    : liveMatches;
  const hasUpcomingContent =
    todayMatches.length > 0 ||
    tomorrowMatches.length > 0 ||
    upcomingByDate.some((bucket) => (bucket.matches?.length ?? 0) > 0);
  const hasCompletedContent = completedByDate.some((bucket) => (bucket.matches?.length ?? 0) > 0);
  const totalVisible =
    selectedFilter === "LIVE"
      ? (currentMatchType === "live" && heroMatch ? 1 : 0) + secondaryLiveMatches.length
      : selectedFilter === "UPCOMING"
        ? (currentMatchType === "upcoming" && heroMatch ? 1 : 0) + (hasUpcomingContent ? 1 : 0)
        : hasCompletedContent
          ? 1
          : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        {filters.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => setSelectedFilter(filter.key)}
            className={`min-w-[94px] rounded-full px-4 py-3 text-[0.82rem] font-semibold transition duration-200 ${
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
          className="ml-auto rounded-full bg-white/[0.05] px-3.5 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted"
        >
          {refreshing ? <LoadingDots /> : "Sync"}
        </button>
      </div>

      {((selectedFilter === "LIVE" && currentMatchType === "live") ||
        (selectedFilter === "UPCOMING" && currentMatchType === "upcoming")) &&
      heroMatch ? (
        <section className="card-elevated overflow-hidden rounded-[34px] p-0">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div className="flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.22em] text-[#ff7b6e]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff7b6e]" />
              {currentMatchType === "live" ? "Live In Play" : "Next Up"}
            </div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">
              {isCurrentMatchRefreshing || currentMatchSummary?.isStale
                ? "Updating..."
                : `IPL 2026 • ${heroMatch.venue ?? "Venue TBD"}`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5 px-5 py-6">
            <div className="space-y-2.5">
              <div className={`flex h-20 w-20 items-center justify-center rounded-[20px] text-[2.2rem] font-black tracking-tight shadow-[0_18px_36px_rgba(0,0,0,0.25)] ${teamTileStyle(teamCode(heroTeamA, heroMatch.teamA?.short))}`}>
                {heroTeamA?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={heroTeamA.logoUrl} alt={heroTeamA.name ?? "Team A"} className="h-14 w-14 object-contain" />
                ) : (
                  teamCode(heroTeamA, heroMatch.teamA?.short)
                )}
              </div>
              {currentMatchType === "live" ? (
                <div className="inline-flex rounded-full bg-black/25 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white">
                  Batting
                </div>
              ) : null}
              <Link
                href={teamHref(heroTeamA, heroMatch.teamA?.name)}
                prefetch
                className="block text-[1.7rem] font-semibold tracking-tight text-white transition duration-200 hover:text-accent sm:text-[1.9rem]"
              >
                {heroTeamA?.name ?? heroMatch.teamA?.name ?? "Team A"}
              </Link>
              {currentMatchType === "live" ? (
                <>
                  <p className="text-[2.55rem] font-black tracking-tight text-[#7ca4ff] sm:text-[2.8rem]">
                    {heroScore?.innings?.[0]
                      ? `${heroScore.innings[0].runs ?? 0}/${heroScore.innings[0].wickets ?? 0}`
                      : "--/--"}
                  </p>
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] text-muted">
                    {heroScore?.innings?.[0]?.overs ?? 0} overs
                  </p>
                </>
              ) : (
                <p className="text-[0.82rem] uppercase tracking-[0.12em] text-muted">
                  {heroMatch.startTimeLabel ?? heroMatch.startTime ?? "Scheduled"}
                </p>
              )}
            </div>

            <div className="space-y-2.5 text-right">
              <div className={`ml-auto flex h-20 w-20 items-center justify-center rounded-[20px] text-[2.2rem] font-black tracking-tight shadow-[0_18px_36px_rgba(0,0,0,0.25)] ${teamTileStyle(teamCode(heroTeamB, heroMatch.teamB?.short))}`}>
                {heroTeamB?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={heroTeamB.logoUrl} alt={heroTeamB.name ?? "Team B"} className="h-14 w-14 object-contain" />
                ) : (
                  teamCode(heroTeamB, heroMatch.teamB?.short)
                )}
              </div>
              <Link
                href={teamHref(heroTeamB, heroMatch.teamB?.name)}
                prefetch
                className="block text-[1.7rem] font-semibold tracking-tight text-white transition duration-200 hover:text-accent sm:text-[1.9rem]"
              >
                {heroTeamB?.name ?? heroMatch.teamB?.name ?? "Team B"}
              </Link>
              {currentMatchType === "live" ? (
                <>
                  <p className="text-[2.35rem] font-black leading-[0.92] tracking-tight text-white/78 sm:text-[2.65rem]">
                    YET TO
                    <br />
                    BAT
                  </p>
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] text-muted">
                    {currentMatchSummary?.isStale
                      ? "Score delayed"
                      : `CRR: ${heroScore?.innings?.[0]?.overs ? ((heroScore.innings[0].runs ?? 0) / Math.max(heroScore.innings[0].overs ?? 1, 1)).toFixed(2) : "0.00"}`}
                  </p>
                </>
              ) : (
                <p className="text-[2.2rem] font-black leading-[0.92] tracking-tight text-white/78 sm:text-[2.45rem]">
                  SCHEDULED
                </p>
              )}
            </div>
          </div>

          {currentMatchType === "live" ? (
            <>
              <div className="px-5 pb-5">
                <div className="flex items-center justify-between text-[0.68rem] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#7ca4ff]">
                    {teamCode(heroTeamA, heroMatch.teamA?.short)} {heroMetrics.leftPct}%
                  </span>
                  <span className="text-muted">Win Probability</span>
                  <span className="text-[#ff7b6e]">
                    {teamCode(heroTeamB, heroMatch.teamB?.short)} {heroMetrics.rightPct}%
                  </span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full bg-[linear-gradient(90deg,#7ca4ff_0%,#7ca4ff_var(--left),#e94942_var(--left),#ff4238_100%)]"
                    style={{ ["--left" as string]: `${heroMetrics.leftPct}%` }}
                  />
                </div>
              </div>

              <div className="bg-white/[0.04] px-5 py-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted">
                      Current batters
                    </p>
                    <p className="mt-1 text-[0.85rem] font-medium text-white">
                      {heroScore?.summary ?? "Pressure building in the power surge overs"}
                    </p>
                  </div>
                  <div className="text-lg text-[#7ca4ff]">↗</div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white/[0.04] px-5 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted">
                    Fixture
                  </p>
                  <p className="mt-1 text-[0.85rem] font-medium text-white">
                    {heroMatch.venue ?? "Venue TBD"}
                  </p>
                </div>
                <div className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-[#7ca4ff]">
                  Upcoming
                </div>
              </div>
            </div>
          )}
        </section>
      ) : null}

      {totalVisible === 0 ? (
        <EmptyState
          title="No matches right now"
          description="Try refreshing or switch filters to see more fixtures."
        />
      ) : null}

      {selectedFilter === "LIVE" && secondaryLiveMatches.length > 0 ? (
        <section className="space-y-4">
          <div className="px-2 text-[0.68rem] font-black uppercase tracking-[0.24em] text-[#d5d1c9]">
            More Live Matches
          </div>
          <div className="grid gap-4">
            {secondaryLiveMatches.map((match, index) => (
              <MatchCard
                key={getMatchListKey(match, index)}
                match={match}
                score={liveScores[match.matchId] ?? null}
                roomCount={roomCounts[match.matchId] ?? 0}
                recentForm={recentFormByMatchId[match.matchId]}
              />
            ))}
          </div>
        </section>
      ) : null}

      {selectedFilter === "UPCOMING" && hasUpcomingContent ? (
        <section className="space-y-4">
          {todayMatches.length > 0 ? (
            <div className="space-y-4">
              <div className="px-2 text-[0.68rem] font-black uppercase tracking-[0.24em] text-[#d5d1c9]">
                Today
              </div>
              <div className="grid gap-4">
                {todayMatches.map((match, index) => (
                  <MatchCard
                    key={getMatchListKey(match, index)}
                    match={match}
                    score={liveScores[match.matchId] ?? null}
                    roomCount={roomCounts[match.matchId] ?? 0}
                    recentForm={recentFormByMatchId[match.matchId]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {tomorrowMatches.length > 0 ? (
            <div className="space-y-4">
              <div className="px-2 text-[0.68rem] font-black uppercase tracking-[0.24em] text-[#d5d1c9]">
                Tomorrow
              </div>
              <div className="grid gap-4">
                {tomorrowMatches.map((match, index) => (
                  <MatchCard
                    key={getMatchListKey(match, index)}
                    match={match}
                    score={liveScores[match.matchId] ?? null}
                    roomCount={roomCounts[match.matchId] ?? 0}
                    recentForm={recentFormByMatchId[match.matchId]}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {upcomingByDate.map((bucket) =>
            (bucket.matches?.length ?? 0) > 0 ? (
              <div key={bucket.date ?? "future"} className="space-y-4">
                <div className="px-2 text-[0.68rem] font-black uppercase tracking-[0.24em] text-[#d5d1c9]">
                  {bucket.date ?? "Upcoming"}
                </div>
                <div className="grid gap-4">
                  {bucket.matches.map((match, index) => (
                    <MatchCard
                      key={getMatchListKey(match, index)}
                      match={match}
                      score={liveScores[match.matchId] ?? null}
                      roomCount={roomCounts[match.matchId] ?? 0}
                      recentForm={recentFormByMatchId[match.matchId]}
                    />
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </section>
      ) : null}

      {selectedFilter === "COMPLETED" && hasCompletedContent ? (
        <section className="space-y-4">
          {completedByDate.map((bucket) =>
            (bucket.matches?.length ?? 0) > 0 ? (
              <div key={bucket.date ?? "results"} className="space-y-4">
                <div className="px-2 text-[0.68rem] font-black uppercase tracking-[0.24em] text-[#d5d1c9]">
                  {bucket.date ?? "Results"}
                </div>
                <div className="grid gap-4">
                  {bucket.matches.map((match, index) => (
                    <MatchCard
                      key={getMatchListKey(match, index)}
                      match={match}
                      score={liveScores[match.matchId] ?? null}
                      roomCount={roomCounts[match.matchId] ?? 0}
                      recentForm={recentFormByMatchId[match.matchId]}
                    />
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </section>
      ) : null}

      <section className="card-surface rounded-[30px] p-5">
        <p className="text-lg font-black uppercase tracking-[0.06em] text-[#ff8f86]">
          Expert Pulse
        </p>
        <p className="mt-3 text-[0.92rem] italic leading-7 text-[#ebe9e4]">
          “The live score pressure is telling the story. If the current batting pair
          stays through the next spell, this game still has a late swing written all
          over it.”
        </p>
        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#596579,#212b38)] text-xs font-bold text-white">
            RS
          </div>
          <div>
            <p className="text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-white">
              Ravi S. • Senior Analyst
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
