"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { useMatches } from "@/hooks/queries/useMatches";
import { useTeamMaster } from "@/hooks/queries/useTeams";
import { useGlobalTeamMetaBySlug, useTeamMetaStore } from "@/store/team/teamMeta.store";
import type { MatchDto } from "@/types/api/matches";
import type { TeamMasterSquadRowDto } from "@/types/api/teams";
import { formatCompactTime } from "@/utils/format";
import { matchDetailHref } from "@/utils/match";
import {
  matchesTeam,
  normalizeTeamName,
  teamCode,
  teamHref,
  teamTileStyle,
} from "@/utils/team";

const currentSeasonYear = 2026;

function statLabelFromRole(role?: string | null) {
  const normalized = normalizeTeamName(role);
  if (normalized.includes("bowler")) return "Leading Bowler";
  if (normalized.includes("all")) return "Impact All-Rounder";
  if (normalized.includes("wicket")) return "Gloves Specialist";
  return "Leading Batter";
}

function scorelineForMatch(match: MatchDto, currentSlug: string) {
  const isTeamA = matchesTeam(currentSlug, match.teamA, match.teamA?.name);
  const opponent = isTeamA ? match.teamB : match.teamA;
  return {
    home: isTeamA ? match.teamA : match.teamB,
    opponent,
  };
}

export default function TeamDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "fixtures" | "squad" | "stats">("overview");
  const slug = params.slug;

  const matchesQuery = useMatches();
  const teamMasterQuery = useTeamMaster(currentSeasonYear, slug);
  const globalTeamMeta = useGlobalTeamMetaBySlug(slug);
  const upsertTeam = useTeamMetaStore((state) => state.upsertTeam);
  const teamMaster = teamMasterQuery.data;
  const team = teamMaster?.team ?? globalTeamMeta ?? null;
  const pointsRow = teamMaster?.pointsTable ?? null;

  useEffect(() => {
    if (teamMaster?.team) {
      upsertTeam(teamMaster.team);
    }
  }, [teamMaster?.team, upsertTeam]);

  const teamMatches = useMemo(
    () =>
      (matchesQuery.data ?? [])
        .filter(
          (match) =>
            matchesTeam(slug, match.teamA, match.teamA?.name) ||
            matchesTeam(slug, match.teamB, match.teamB?.name),
        )
        .sort(
          (left, right) =>
            new Date(left.startTime ?? 0).getTime() - new Date(right.startTime ?? 0).getTime(),
        ),
    [matchesQuery.data, slug],
  );

  const upcomingMatches = useMemo(
    () =>
      teamMatches.filter((match) => (match.status ?? "").toUpperCase() !== "COMPLETED").slice(0, 4),
    [teamMatches],
  );

  const recentMatches = useMemo(
    () =>
      [...teamMatches]
        .sort(
          (left, right) =>
            new Date(right.startTime ?? 0).getTime() - new Date(left.startTime ?? 0).getTime(),
        )
        .slice(0, 5),
    [teamMatches],
  );

  const squad = useMemo(() => teamMaster?.squad ?? [], [teamMaster?.squad]);
  const seasonStars = useMemo(() => {
    const batter =
      squad.find((player) => normalizeTeamName(player.role).includes("bat")) ?? squad[0] ?? null;
    const bowler =
      squad.find((player) => normalizeTeamName(player.role).includes("bowl")) ??
      squad[1] ??
      squad[0] ??
      null;
    return { batter, bowler };
  }, [squad]);

  const record = `${pointsRow?.wins ?? 0}-${pointsRow?.losses ?? 0}-${pointsRow?.noResult ?? 0}`;
  const titleYears = team?.titleYears ?? [];
  const squadCount = teamMaster?.squadCount ?? squad.length;
  const indianPlayersCount =
    teamMaster?.indianPlayersCount ??
    squad.filter((player) => normalizeTeamName(player.nationality) === "indian").length;
  const overseasPlayersCount =
    teamMaster?.overseasPlayersCount ??
    squad.filter((player) => normalizeTeamName(player.nationality) === "overseas").length;

  if (teamMasterQuery.isLoading) {
    return (
      <main className="space-y-5">
        <Skeleton className="h-12 rounded-full" />
        <Skeleton className="h-72 rounded-[30px]" />
        <Skeleton className="h-14 rounded-[24px]" />
        <Skeleton className="h-48 rounded-[28px]" />
        <Skeleton className="h-52 rounded-[28px]" />
      </main>
    );
  }

  if (teamMasterQuery.isError || !team) {
    return (
      <main>
        <EmptyState
          title="Team unavailable"
          description="We could not resolve this team profile right now."
        />
      </main>
    );
  }

  return (
    <main className="space-y-5">
      <section className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full bg-white/[0.05] px-4 py-3 text-sm font-semibold text-text"
        >
          ← Back
        </button>
        <p className="flex-1 text-center text-[0.95rem] font-black uppercase tracking-tight text-white sm:text-lg">
          {team.name}
        </p>
        <button
          type="button"
          onClick={async () => {
            const href =
              typeof window !== "undefined"
                ? `${window.location.origin}${teamHref(team)}`
                : teamHref(team);
            if (navigator.share) {
              await navigator.share({ title: team.name ?? "IPL Team", url: href });
              return;
            }

            await navigator.clipboard.writeText(href);
          }}
          className="rounded-full bg-white/[0.05] px-4 py-3 text-sm font-semibold text-text"
        >
          Share
        </button>
      </section>

      <section className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_top,#0d2a56,#07111c)] px-5 py-6 shadow-[0_26px_70px_rgba(2,8,18,0.48)]">
        <div className="absolute inset-x-0 top-0 h-36 bg-[radial-gradient(circle_at_top,#15427f,transparent_60%)] opacity-80" />
        <div className="relative flex flex-col items-center text-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-[22px] text-xl font-black shadow-[0_18px_40px_rgba(0,0,0,0.35)] ${teamTileStyle(teamCode(team))}`}
          >
            {team.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={team.logoUrl} alt={team.name ?? "Team logo"} className="h-14 w-14 object-contain" />
            ) : (
              teamCode(team)
            )}
          </div>

          <h1 className="mt-5 text-[1.9rem] font-black uppercase italic leading-[0.94] tracking-tight text-white sm:text-[2.15rem]">
            {team.name}
          </h1>

          <div className="mt-5 grid w-full grid-cols-3 gap-2.5 rounded-[22px] bg-black/20 px-3 py-3.5 text-center">
            <div>
              <p className="text-[0.6rem] font-black uppercase tracking-[0.2em] text-muted">
                Position
              </p>
              <p className="mt-1.5 text-xl font-black text-white">
                {pointsRow?.position ? `${pointsRow.position}` : "--"}
              </p>
            </div>
            <div>
              <p className="text-[0.6rem] font-black uppercase tracking-[0.2em] text-muted">
                W-L-D
              </p>
              <p className="mt-1.5 text-xl font-black text-white">{record}</p>
            </div>
            <div>
              <p className="text-[0.6rem] font-black uppercase tracking-[0.2em] text-muted">
                NRR
              </p>
              <p className="mt-1.5 text-xl font-black text-[#6da8ff]">
                {((pointsRow?.nrr ?? 0) > 0 ? "+" : "")}
                {(pointsRow?.nrr ?? 0).toFixed(3)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-4 rounded-[22px] bg-white/[0.03] p-1">
        {(["overview", "fixtures", "squad", "stats"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-[16px] px-2 py-2.5 text-[0.62rem] font-black uppercase tracking-[0.12em] transition duration-200 ${
              tab === value ? "bg-[#123d7a] text-[#8bb6ff]" : "text-muted"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      {tab === "overview" ? (
        <div className="space-y-6">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[0.8rem] font-black uppercase tracking-[0.18em] text-white">
                Recent Fixtures
              </h2>
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#6da8ff]">
                Last 5
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {recentMatches.map((match) => {
                const state = (match.status ?? "UPCOMING").toUpperCase();
                const tone =
                  state === "LIVE"
                    ? "bg-accent/20 text-accent"
                    : state === "COMPLETED"
                      ? "bg-white/[0.06] text-white"
                      : "bg-[#123d7a]/30 text-[#8bb6ff]";
                const pairing = scorelineForMatch(match, slug);

                return (
                  <Link
                    key={match.matchId}
                    href={matchDetailHref(match)}
                    prefetch
                    className={`min-w-[68px] rounded-[18px] px-3 py-3 text-center text-[0.82rem] font-black ${tone}`}
                  >
                    <div>{pairing.home?.short ?? teamCode(team)}</div>
                    <div className="mt-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.1em]">
                      {state === "COMPLETED" ? "R" : state === "LIVE" ? "L" : "U"}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-[0.8rem] font-black uppercase tracking-[0.18em] text-white">
              Season Stars
            </h2>
            <div className="grid gap-4">
              {[seasonStars.batter, seasonStars.bowler].filter(Boolean).map((player, index) => (
                <article key={`${player?.playerName}-${index}`} className="card-surface rounded-[28px] p-4">
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xs font-black ${teamTileStyle(teamCode(team))}`}>
                      {teamCode(team)}
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-white">{player?.playerName ?? "Player"}</p>
                      <p className="mt-1 text-[0.72rem] font-black uppercase tracking-[0.14em] text-[#6da8ff]">
                        {statLabelFromRole(player?.role)}
                      </p>
                      <p className="mt-3 text-sm text-muted">
                        {player?.role ?? "Impact player"} • {player?.nationality ?? "Squad"}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-[0.8rem] font-black uppercase tracking-[0.18em] text-white">
              Key Squad
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {squad.slice(0, 4).map((player) => (
                <article key={player.playerName} className="rounded-[24px] bg-white/[0.03] p-3.5 text-center">
                  <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xs font-black ${teamTileStyle(teamCode(team))}`}>
                    {teamCode(team)}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">{player.playerName}</p>
                  <p className="mt-1 text-[0.62rem] font-black uppercase tracking-[0.12em] text-muted">
                    {player.role ?? "Squad"}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[28px] card-surface p-4.5">
            <h2 className="text-[0.8rem] font-black uppercase tracking-[0.18em] text-white">
              Season History
            </h2>
            <div className="mt-4 rounded-[22px] bg-white/[0.03] p-4">
              <p className="text-xl font-black text-white">
                {titleYears.length} IPL {titleYears.length === 1 ? "Title" : "Titles"}
              </p>
              <p className="mt-2 text-[0.82rem] text-muted">
                {titleYears.length > 0 ? titleYears.join(", ") : "Still chasing a first title."}
              </p>
            </div>
          </section>
        </div>
      ) : null}

      {tab === "fixtures" ? (
        <section className="space-y-4">
          {upcomingMatches.length > 0 ? (
            upcomingMatches.map((match) => {
              const pairing = scorelineForMatch(match, slug);
              return (
                <Link
                  key={match.matchId}
                  href={matchDetailHref(match)}
                  prefetch
                  className="card-surface block rounded-[28px] p-4 transition duration-200 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[0.68rem] font-black uppercase tracking-[0.14em] text-muted">
                        {match.status ?? "Fixture"}
                      </p>
                      <p className="mt-1.5 text-lg font-semibold text-white">
                        {pairing.home?.short ?? teamCode(team)} vs {pairing.opponent?.short ?? "OPP"}
                      </p>
                      <p className="mt-1 text-[0.82rem] text-muted">{match.venue ?? "Venue TBD"}</p>
                    </div>
                    <p className="text-right text-[0.78rem] font-semibold text-[#6da8ff]">
                      {formatCompactTime(match.startTime)}
                    </p>
                  </div>
                </Link>
              );
            })
          ) : (
            <EmptyState
              title="No fixtures available"
              description="Upcoming matches for this team will appear here."
            />
          )}
        </section>
      ) : null}

      {tab === "squad" ? (
        <section className="grid gap-3">
          {squad.length > 0 ? (
            squad.map((player: TeamMasterSquadRowDto) => (
              <article key={player.playerName} className="card-surface rounded-[24px] p-4">
                <p className="text-base font-semibold text-white">{player.playerName}</p>
                <p className="mt-1 text-[0.82rem] text-muted">
                  {player.role ?? "Squad"} • {player.nationality ?? "Player"}
                </p>
              </article>
            ))
          ) : (
            <EmptyState
              title="Squad unavailable"
              description="Squad details will show up here once the season roster is available."
            />
          )}
        </section>
      ) : null}

      {tab === "stats" ? (
        <section className="grid gap-4 sm:grid-cols-2">
          <article className="card-surface rounded-[28px] p-4.5">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.14em] text-muted">Points</p>
            <p className="mt-3 text-[2rem] font-black text-white">{pointsRow?.points ?? 0}</p>
          </article>
          <article className="card-surface rounded-[28px] p-4.5">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.14em] text-muted">Titles</p>
            <p className="mt-3 text-[2rem] font-black text-white">{titleYears.length}</p>
          </article>
          <article className="card-surface rounded-[28px] p-4.5">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.14em] text-muted">Net Run Rate</p>
            <p className="mt-3 text-[2rem] font-black text-[#6da8ff]">
              {((pointsRow?.nrr ?? 0) > 0 ? "+" : "")}
              {(pointsRow?.nrr ?? 0).toFixed(3)}
            </p>
          </article>
          <article className="card-surface rounded-[28px] p-4.5">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.14em] text-muted">Squad Size</p>
            <p className="mt-3 text-[2rem] font-black text-white">{squadCount}</p>
          </article>
          <article className="card-surface rounded-[28px] p-4.5">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.14em] text-muted">Indian Core</p>
            <p className="mt-3 text-[2rem] font-black text-white">{indianPlayersCount}</p>
          </article>
          <article className="card-surface rounded-[28px] p-4.5">
            <p className="text-[0.72rem] font-black uppercase tracking-[0.14em] text-muted">Overseas</p>
            <p className="mt-3 text-[2rem] font-black text-white">{overseasPlayersCount}</p>
          </article>
        </section>
      ) : null}
    </main>
  );
}
