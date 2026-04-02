import type { Route } from "next";

import type { Match } from "@/types/match";

export type NormalizedMatchStatus = "LIVE" | "UPCOMING" | "COMPLETED";

export function normalizeMatchStatus(status?: string | null): NormalizedMatchStatus {
  const value = (status ?? "").toString().trim().toUpperCase();

  if (value === "LIVE") {
    return "LIVE";
  }

  if (
    value === "UPCOMING" ||
    value.includes("SCHEDULED") ||
    value.includes("STARTS") ||
    value.includes("TOSS")
  ) {
    return "UPCOMING";
  }

  if (
    value === "COMPLETED" ||
    value.includes("COMPLETE") ||
    value.includes("ENDED") ||
    value.includes("RESULT") ||
    value.includes("WON") ||
    value.includes("LOSS") ||
    value.includes("TIED") ||
    value.includes("ABANDONED") ||
    value.includes("NO RESULT")
  ) {
    return "COMPLETED";
  }

  return "UPCOMING";
}

export function isCompletedMatch(match?: Pick<Match, "status"> | null) {
  return normalizeMatchStatus(match?.status) === "COMPLETED";
}

export function matchDetailHref(match?: Pick<Match, "matchId" | "status"> | null) {
  if (!match?.matchId) {
    return "/" as Route;
  }

  return (isCompletedMatch(match)
    ? `/result/${match.matchId}`
    : `/match/${match.matchId}`) as Route;
}
