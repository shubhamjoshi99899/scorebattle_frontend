"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { usePointsTable } from "@/hooks/queries/usePointsTable";
import { useTeamMetaStore } from "@/store/team/teamMeta.store";
import type { TeamInfoDto } from "@/types/api/matches";
import { useFiltersStore } from "@/store/ui/filters.store";
import { normalizeTeamName, teamCode, teamHref, teamTileStyle } from "@/utils/team";

const seasons = [2026, 2025, 2024, 2023];

export function RankPageView() {
  const seasonYear = useFiltersStore((state) => state.seasonYear);
  const setSeasonYear = useFiltersStore((state) => state.setSeasonYear);
  const [seasonMode, setSeasonMode] = useState<"CURRENT" | "PREVIOUS">("CURRENT");

  const resolvedYear =
    seasonMode === "CURRENT" ? seasons[0] : seasonYear === seasons[0] ? seasons[1] : seasonYear;
  const tableQuery = usePointsTable(resolvedYear);
  const bySlug = useTeamMetaStore((state) => state.bySlug);
  const byName = useTeamMetaStore((state) => state.byName);
  const rows = tableQuery.data ?? [];
  const leader = rows[0] ?? null;
  const hotStreak = rows[3] ?? rows[1] ?? leader;
  const dominant = rows.reduce<typeof leader>((best, row) => {
    if (!best) return row;
    return (row.nrr ?? 0) > (best.nrr ?? 0) ? row : best;
  }, leader);

  const previousSeasons = useMemo(() => seasons.slice(1), []);
  const resolveTeamMeta = (
    team?: { slug?: string | null; name?: string | null; shortName?: string | null } | null,
    fallback?: string | null,
  ): TeamInfoDto | null => {
    const slug = (team?.slug ?? "").trim().toLowerCase();
    if (slug && bySlug[slug]) {
      return bySlug[slug];
    }

    const nameKey = normalizeTeamName(team?.name ?? team?.shortName ?? fallback);
    if (nameKey && byName[nameKey]) {
      return byName[nameKey];
    }

    return team ?? null;
  };
  const leaderTeam = resolveTeamMeta(leader?.teamMeta, leader?.team);
  const hotStreakTeam = resolveTeamMeta(hotStreak?.teamMeta, hotStreak?.team);
  const dominantTeam = resolveTeamMeta(dominant?.teamMeta, dominant?.team);

  return (
    <main className="space-y-5">
      <section className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 items-center justify-center">
            <span className="absolute left-3 top-1 h-8 w-2 -rotate-45 rounded-full bg-[#2563eb]" />
            <span className="absolute left-7 top-0 h-3 w-3 rounded-full bg-[#5f93ff]" />
            <span className="absolute left-5 top-7 h-2 w-2 rounded-full bg-[#2563eb]" />
          </div>
          <div>
            <h1 className="text-[1.6rem] font-black tracking-tight text-white sm:text-[1.8rem]">
              Points Table
            </h1>
            <p className="text-[0.8rem] text-muted">
              Season {resolvedYear} standings and momentum.
            </p>
          </div>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#406080,#112237)] text-[0.65rem] font-black text-white ring-1 ring-inset ring-white/10">
          IPL
        </div>
      </section>

      <div className="rounded-[28px] bg-white/[0.03] p-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setSeasonMode("CURRENT");
              setSeasonYear(seasons[0]);
            }}
            className={`rounded-[20px] px-4 py-3 text-[0.92rem] font-semibold transition duration-200 ${
              seasonMode === "CURRENT"
                ? "bg-white/[0.08] text-white"
                : "text-muted hover:bg-white/[0.05] hover:text-text"
            }`}
          >
            IPL {seasons[0]}
          </button>
          <button
            type="button"
            onClick={() => {
              setSeasonMode("PREVIOUS");
              if (resolvedYear === seasons[0]) {
                setSeasonYear(seasons[1]);
              }
            }}
            className={`rounded-[20px] px-4 py-3 text-[0.92rem] font-semibold transition duration-200 ${
              seasonMode === "PREVIOUS"
                ? "bg-white/[0.08] text-white"
                : "text-muted hover:bg-white/[0.05] hover:text-text"
            }`}
          >
            Previous Seasons
          </button>
        </div>
      </div>

      {seasonMode === "PREVIOUS" ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {previousSeasons.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => setSeasonYear(year)}
              className={`rounded-full px-4 py-2 text-[0.8rem] font-semibold transition duration-200 ${
                resolvedYear === year
                  ? "bg-[#133f83] text-[#89b7ff]"
                  : "bg-white/[0.05] text-muted"
              }`}
            >
              IPL {year}
            </button>
          ))}
        </div>
      ) : null}

      {tableQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-56 rounded-[30px]" />
          <Skeleton className="h-[420px] rounded-[30px]" />
          <Skeleton className="h-28 rounded-[28px]" />
        </div>
      ) : null}

      {tableQuery.isError ? (
        <EmptyState
          title="Rankings unavailable"
          description="We could not load the standings right now. Try another season in a moment."
        />
      ) : null}

      {!tableQuery.isLoading && !tableQuery.isError && leader ? (
        <>
          <section className="relative overflow-hidden rounded-[30px] bg-[linear-gradient(180deg,#0f4fa5,#123e7a)] px-5 py-6 shadow-[0_28px_60px_rgba(6,24,52,0.42)]">
            <div className="absolute right-[-30px] top-[-42px] h-44 w-32 rounded-[34px] bg-white/18" />
            <p className="relative text-[0.62rem] font-black uppercase tracking-[0.24em] text-[#8bb2ef]">
              Current Leader
            </p>
            <div className="relative mt-4 grid grid-cols-[68px_1fr] items-end gap-4">
              <div
                className={`flex h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-[20px] text-lg font-black shadow-[0_16px_30px_rgba(0,0,0,0.28)] ${teamTileStyle(teamCode(leaderTeam, leader?.team))}`}
              >
                {leaderTeam?.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={leaderTeam.logoUrl} alt={leaderTeam.name ?? leader?.team ?? "Leader"} className="h-10 w-10 object-contain" />
                ) : (
                  teamCode(leaderTeam, leader?.team)
                )}
              </div>
              <div>
                <Link
                  href={teamHref(leaderTeam, leader?.team)}
                  prefetch
                  className="text-[1.8rem] font-black uppercase italic leading-[0.92] tracking-tight text-white transition duration-200 hover:text-[#d7e7ff] sm:text-[2rem]"
                >
                  {leaderTeam?.name ?? leader?.team ?? "League Leader"}
                </Link>
                <p className="mt-2 text-[0.95rem] font-semibold text-[#b5cbef]">
                  Played: {leader.matches ?? 0} &nbsp; Pts: {leader.points ?? 0}
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[30px] card-surface">
            <div className="grid grid-cols-[46px_1.3fr_32px_32px_32px_62px_44px] border-b border-white/[0.06] px-4 py-4 text-[0.62rem] font-black uppercase tracking-[0.14em] text-muted">
              <span>Pos</span>
              <span>Team</span>
              <span>P</span>
              <span>W</span>
              <span>L</span>
              <span>NRR</span>
              <span className="text-right">Pts</span>
            </div>

            <div>
              {rows.map((row, index) => {
                const teamMeta = resolveTeamMeta(row.teamMeta, row.team);
                const code = teamCode(teamMeta, row.team);
                const inTopFour = index < 4;
                const nrr = row.nrr ?? 0;

                return (
                  <article
                    key={`${row.team ?? code}-${index}`}
                    className={`grid grid-cols-[46px_1.3fr_32px_32px_32px_62px_44px] items-center px-4 py-4 text-[0.82rem] ${
                      inTopFour
                        ? "bg-[#0d1a12] text-white"
                        : "border-t border-white/[0.06] text-white/92"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`h-6 w-1 rounded-full ${
                          inTopFour ? "bg-accent" : "bg-white/0"
                        }`}
                      />
                      <span className="text-[1.35rem] font-black tracking-tight">
                        {row.position ?? index + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white/[0.08] text-[0.62rem] font-black text-white">
                        {teamMeta?.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={teamMeta.logoUrl} alt={teamMeta.name ?? row.team ?? code} className="h-4.5 w-4.5 object-contain" />
                        ) : (
                          code
                        )}
                      </div>
                      <Link
                        href={teamHref(teamMeta, row.team)}
                        prefetch
                        className="text-[0.92rem] font-semibold transition duration-200 hover:text-accent"
                      >
                        {teamMeta?.shortName ?? code}
                      </Link>
                    </div>
                    <span className="text-[0.9rem] font-semibold">{row.matches ?? 0}</span>
                    <span className="text-[0.9rem] font-semibold">{row.wins ?? 0}</span>
                    <span className="text-[0.9rem] font-semibold">{row.losses ?? 0}</span>
                    <span
                      className={`text-[0.88rem] font-bold ${
                        nrr >= 0 ? "text-[#4ade80]" : "text-danger"
                      }`}
                    >
                      {nrr > 0 ? "+" : ""}
                      {nrr.toFixed(3)}
                    </span>
                    <span className="text-right text-[1.45rem] font-black tracking-tight">
                      {row.points ?? 0}
                    </span>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-accent/40 bg-white/[0.03] p-4.5 shadow-[inset_4px_0_0_0_#00c853]">
            <p className="text-[0.8rem] font-black uppercase tracking-[0.16em] text-[#d8d8d1]">
              Qualification
            </p>
            <div className="mt-3 flex gap-3 text-[0.92rem] leading-6 text-[#c6c7c9]">
              <span className="mt-2 h-3 w-3 rounded-full bg-accent" />
              <p>Teams 1 to 4 qualify for the Playoffs (Qualifier 1, Eliminator).</p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-[1.35rem] font-black uppercase tracking-tight text-white">
              Rising Momentum
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-[28px] border border-[#ff8f86] bg-white/[0.03] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.14em] text-[#ff8f86]">
                    Hot Streak
                  </p>
                  <span className="text-lg text-[#ff8f86]">↗</span>
                </div>
                <Link
                  href={teamHref(hotStreakTeam, hotStreak?.team)}
                  prefetch
                  className="mt-5 block text-[1.55rem] font-black tracking-tight text-white transition duration-200 hover:text-[#ffb4ae]"
                >
                  {hotStreakTeam?.shortName ?? teamCode(hotStreakTeam, hotStreak?.team)}
                </Link>
                <p className="mt-3 text-[0.92rem] leading-6 text-muted">
                  {(hotStreak?.team ?? "This side")} are pushing toward the top four with a points pace of {hotStreak?.points ?? 0}.
                </p>
              </article>

              <article className="rounded-[28px] border border-[#5f93ff] bg-white/[0.03] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.14em] text-[#5f93ff]">
                    Dominant
                  </p>
                  <span className="text-lg text-[#5f93ff]">✦</span>
                </div>
                <Link
                  href={teamHref(dominantTeam, dominant?.team)}
                  prefetch
                  className="mt-5 block text-[1.55rem] font-black tracking-tight text-white transition duration-200 hover:text-[#adc8ff]"
                >
                  {dominantTeam?.shortName ?? teamCode(dominantTeam, dominant?.team)}
                </Link>
                <p className="mt-3 text-[0.92rem] leading-6 text-muted">
                  Highest net run rate so far: {((dominant?.nrr ?? 0) > 0 ? "+" : "")}
                  {(dominant?.nrr ?? 0).toFixed(3)}.
                </p>
              </article>
            </div>
          </section>
        </>
      ) : null}

      {!tableQuery.isLoading && !tableQuery.isError && !leader ? (
        <EmptyState
          title="No rankings yet"
          description="Standings will appear here once season table data is available."
        />
      ) : null}
    </main>
  );
}
