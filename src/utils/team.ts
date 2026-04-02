import type { Route } from "next";
import type { TeamInfoDto, TeamMeta } from "@/types/api/matches";

type TeamLike = TeamInfoDto | TeamMeta | { name?: string | null; shortName?: string | null; short?: string | null; slug?: string | null };

export function normalizeTeamName(value?: string | null) {
  return (value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

export function teamCode(team?: TeamLike | null, fallback?: string | null) {
  const short = team && "short" in team ? team.short : undefined;
  const source = team?.shortName ?? short ?? team?.name ?? fallback ?? "IPL";
  return source
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function teamTileStyle(code: string) {
  if (code.includes("KKR")) return "bg-[linear-gradient(180deg,#2c3342,#171b24)] text-white";
  if (code.includes("SRH")) return "bg-[linear-gradient(180deg,#ffae4d,#f97316)] text-[#301300]";
  if (code.includes("RR")) return "bg-[linear-gradient(180deg,#ec9ad1,#d946ef)] text-[#2f0935]";
  if (code.includes("RCB")) return "bg-[linear-gradient(180deg,#ff7e72,#ef4444)] text-[#320606]";
  if (code.includes("CSK")) return "bg-[linear-gradient(180deg,#ffe66d,#facc15)] text-[#3f2d00]";
  if (code.includes("MI")) return "bg-[linear-gradient(180deg,#6aa8ff,#2563eb)] text-[#031936]";
  if (code.includes("DC")) return "bg-[linear-gradient(180deg,#5d7cff,#2547a8)] text-white";
  if (code.includes("GT")) return "bg-[linear-gradient(180deg,#3c4b65,#111827)] text-white";
  if (code.includes("LSG")) return "bg-[linear-gradient(180deg,#b97a5a,#774936)] text-white";
  if (code.includes("PBK")) return "bg-[linear-gradient(180deg,#ff877d,#b91c1c)] text-white";
  return "bg-[linear-gradient(180deg,#4b5563,#1f2937)] text-white";
}

export function teamHref(team?: TeamLike | null, fallback?: string | null) {
  const slug =
    team?.slug ??
    normalizeTeamName(team?.name ?? fallback)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  return (slug ? `/team/${slug}` : "/") as Route;
}

export function resolveTeamBySlug(teams: TeamInfoDto[], slug: string) {
  return (
    teams.find((team) => team.slug === slug) ??
    teams.find((team) => normalizeTeamName(team.name) === normalizeTeamName(slug.replace(/-/g, " "))) ??
    null
  );
}

export function matchesTeam(targetSlug: string, team?: TeamLike | null, fallback?: string | null) {
  const slug = team?.slug ?? normalizeTeamName(team?.name ?? fallback).replace(/[^a-z0-9]+/g, "-");
  return slug === targetSlug;
}
