"use client";

import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { usePointsTable } from "@/hooks/queries/usePointsTable";
import { useFiltersStore } from "@/store/ui/filters.store";

const seasons = [2026, 2025, 2024, 2023];

function teamCode(team?: string | null, shortName?: string | null) {
  const source = shortName ?? team ?? "IPL";
  return source
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

function teamTileStyle(code: string) {
  if (code.includes("KKR")) return "bg-[linear-gradient(180deg,#2c3342,#171b24)] text-white";
  if (code.includes("SRH")) return "bg-[linear-gradient(180deg,#ffae4d,#f97316)] text-[#301300]";
  if (code.includes("RR")) return "bg-[linear-gradient(180deg,#ec9ad1,#d946ef)] text-[#2f0935]";
  if (code.includes("RCB")) return "bg-[linear-gradient(180deg,#ff7e72,#ef4444)] text-[#320606]";
  if (code.includes("CSK")) return "bg-[linear-gradient(180deg,#ffe66d,#facc15)] text-[#3f2d00]";
  if (code.includes("MI")) return "bg-[linear-gradient(180deg,#6aa8ff,#2563eb)] text-[#031936]";
  return "bg-[linear-gradient(180deg,#4b5563,#1f2937)] text-white";
}

export function RankPageView() {
  const seasonYear = useFiltersStore((state) => state.seasonYear);
  const setSeasonYear = useFiltersStore((state) => state.setSeasonYear);
  const [seasonMode, setSeasonMode] = useState<"CURRENT" | "PREVIOUS">("CURRENT");

  const resolvedYear =
    seasonMode === "CURRENT" ? seasons[0] : seasonYear === seasons[0] ? seasons[1] : seasonYear;
  const tableQuery = usePointsTable(resolvedYear);
  const rows = tableQuery.data ?? [];
  const leader = rows[0] ?? null;
  const hotStreak = rows[3] ?? rows[1] ?? leader;
  const dominant = rows.reduce<typeof leader>((best, row) => {
    if (!best) return row;
    return (row.nrr ?? 0) > (best.nrr ?? 0) ? row : best;
  }, leader);

  const previousSeasons = useMemo(() => seasons.slice(1), []);

  return (
    <main className="space-y-6">
      <div className="rounded-[28px] bg-white/[0.03] p-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setSeasonMode("CURRENT");
              setSeasonYear(seasons[0]);
            }}
            className={`rounded-[20px] px-4 py-4 text-base font-semibold transition duration-200 ${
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
            className={`rounded-[20px] px-4 py-4 text-base font-semibold transition duration-200 ${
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
              className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-200 ${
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
          <section className="relative overflow-hidden rounded-[30px] bg-[linear-gradient(180deg,#0f4fa5,#123e7a)] px-6 py-7 shadow-[0_28px_60px_rgba(6,24,52,0.42)]">
            <div className="absolute right-[-30px] top-[-42px] h-44 w-32 rounded-[34px] bg-white/18" />
            <p className="relative text-xs font-black uppercase tracking-[0.34em] text-[#8bb2ef]">
              Current Leader
            </p>
            <div className="relative mt-5 grid grid-cols-[78px_1fr] items-end gap-5">
              <div
                className={`flex h-[78px] w-[78px] items-center justify-center rounded-[22px] text-xl font-black shadow-[0_16px_30px_rgba(0,0,0,0.28)] ${teamTileStyle(teamCode(leader.team, leader.teamMeta?.shortName))}`}
              >
                {teamCode(leader.team, leader.teamMeta?.shortName)}
              </div>
              <div>
                <h1 className="text-[2.2rem] font-black uppercase italic leading-[0.92] tracking-tight text-white">
                  {leader.team ?? leader.teamMeta?.name ?? "League Leader"}
                </h1>
                <p className="mt-3 text-lg font-semibold text-[#b5cbef]">
                  Played: {leader.matches ?? 0} &nbsp; Pts: {leader.points ?? 0}
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[30px] card-surface">
            <div className="grid grid-cols-[52px_1.3fr_40px_40px_40px_72px_54px] border-b border-white/[0.06] px-5 py-5 text-[0.72rem] font-black uppercase tracking-[0.2em] text-muted">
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
                const code = teamCode(row.team, row.teamMeta?.shortName);
                const inTopFour = index < 4;
                const nrr = row.nrr ?? 0;

                return (
                  <article
                    key={`${row.team ?? code}-${index}`}
                    className={`grid grid-cols-[52px_1.3fr_40px_40px_40px_72px_54px] items-center px-5 py-5 text-sm ${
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
                      <span className="text-[1.65rem] font-black tracking-tight">
                        {row.position ?? index + 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-xs font-black text-white">
                        {code}
                      </div>
                      <span className="text-[1.05rem] font-semibold">
                        {row.teamMeta?.shortName ?? code}
                      </span>
                    </div>
                    <span className="text-base font-semibold">{row.matches ?? 0}</span>
                    <span className="text-base font-semibold">{row.wins ?? 0}</span>
                    <span className="text-base font-semibold">{row.losses ?? 0}</span>
                    <span
                      className={`text-base font-bold ${
                        nrr >= 0 ? "text-[#4ade80]" : "text-danger"
                      }`}
                    >
                      {nrr > 0 ? "+" : ""}
                      {nrr.toFixed(3)}
                    </span>
                    <span className="text-right text-[1.9rem] font-black tracking-tight">
                      {row.points ?? 0}
                    </span>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-accent/40 bg-white/[0.03] p-5 shadow-[inset_4px_0_0_0_#00c853]">
            <p className="text-sm font-black uppercase tracking-[0.24em] text-[#d8d8d1]">
              Qualification
            </p>
            <div className="mt-4 flex gap-3 text-base leading-7 text-[#c6c7c9]">
              <span className="mt-2 h-3 w-3 rounded-full bg-accent" />
              <p>Teams 1 to 4 qualify for the Playoffs (Qualifier 1, Eliminator).</p>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-[1.7rem] font-black uppercase tracking-tight text-white">
              Rising Momentum
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <article className="rounded-[28px] border border-[#ff8f86] bg-white/[0.03] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-[#ff8f86]">
                    Hot Streak
                  </p>
                  <span className="text-lg text-[#ff8f86]">↗</span>
                </div>
                <h3 className="mt-6 text-2xl font-black tracking-tight text-white">
                  {hotStreak?.teamMeta?.shortName ?? teamCode(hotStreak?.team)}
                </h3>
                <p className="mt-4 text-base leading-7 text-muted">
                  {(hotStreak?.team ?? "This side")} are pushing toward the top four with a points pace of {hotStreak?.points ?? 0}.
                </p>
              </article>

              <article className="rounded-[28px] border border-[#5f93ff] bg-white/[0.03] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-[#5f93ff]">
                    Dominant
                  </p>
                  <span className="text-lg text-[#5f93ff]">✦</span>
                </div>
                <h3 className="mt-6 text-2xl font-black tracking-tight text-white">
                  {dominant?.teamMeta?.shortName ?? teamCode(dominant?.team)}
                </h3>
                <p className="mt-4 text-base leading-7 text-muted">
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
