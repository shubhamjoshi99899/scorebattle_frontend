import type { LiveScore, Match, MatchStatus } from "@/types/match";

export function formatMatchStatus(status?: MatchStatus | null) {
  return (status ?? "UNKNOWN").toString().toUpperCase();
}

export function formatTime(value?: string | null) {
  if (!value) return "TBD";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatCompactTime(value?: string | null) {
  if (!value) return "--";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatIndianDateTime(value?: string | null, label?: string | null) {
  if (label?.trim()) {
    return `${label.trim()} IST`;
  }

  if (!value) return "TBD";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatInnings(score?: LiveScore | null) {
  const first = score?.innings?.[0];
  if (!first) return "No live score yet";

  return `${first.runs ?? 0}/${first.wickets ?? 0}`;
}

export function formatOvers(score?: LiveScore | null) {
  const first = score?.innings?.[0];
  if (!first?.overs && first?.overs !== 0) return "No overs";
  return `${first.overs} ov`;
}

export function matchLabel(match?: Match | null) {
  if (!match) return "Match";
  return `${match.teamA?.short ?? match.teamA?.name ?? "Team A"} vs ${match.teamB?.short ?? match.teamB?.name ?? "Team B"}`;
}

export function formatRoomPot(value: number) {
  return `${value} cr`;
}
