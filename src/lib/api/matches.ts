import { fetchJson } from "@/lib/api/client";
import type {
  LiveScore,
  Match,
  PointsTableRow,
  Scorecard,
} from "@/types/match";

type RawMatch = {
  matchId?: string | null;
  series?: string | null;
  status?: string | null;
  startTime?: string | Date | null;
  venue?: string | null;
  lastUpdated?: string | Date | null;
  teamA?: Match["teamA"];
  teamB?: Match["teamB"];
};

function toIsoString(value?: string | Date | null) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
}

function normalizeMatch(raw: RawMatch): Match {
  const matchId = raw.matchId ?? "unknown";

  return {
    id: matchId,
    matchId,
    series: raw.series ?? null,
    status: raw.status ?? null,
    startTime: toIsoString(raw.startTime),
    venue: raw.venue ?? null,
    lastUpdated: toIsoString(raw.lastUpdated),
    teamA: raw.teamA ?? null,
    teamB: raw.teamB ?? null,
  };
}

function normalizeLiveScore(raw: Partial<LiveScore> | null): LiveScore | null {
  if (!raw?.matchId) return null;
  return {
    matchId: raw.matchId,
    innings: Array.isArray(raw.innings) ? raw.innings : [],
    summary: raw.summary ?? null,
    status: raw.status ?? null,
    lastEvent: raw.lastEvent ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

export async function getMatches(status?: string): Promise<Match[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const data = await fetchJson<RawMatch[]>(`/matches${query}`, {
    next: { revalidate: 20 },
  }).catch(() => []);

  return Array.isArray(data) ? data.map(normalizeMatch) : [];
}

export async function getMatch(id: string): Promise<Match | null> {
  const data = await fetchJson<RawMatch>(`/matches/${id}`, {
    cache: "no-store",
  }).catch(() => null);

  return data ? normalizeMatch(data) : null;
}

export async function getLiveScore(id: string): Promise<LiveScore | null> {
  const data = await fetchJson<LiveScore>(`/matches/${id}/score`, {
    cache: "no-store",
  }).catch(() => null);

  return normalizeLiveScore(data);
}

export async function getScorecard(id: string): Promise<Scorecard | null> {
  const data = await fetchJson<Scorecard | Scorecard[]>(
    `/matches/${id}/scorecard`,
    {
      cache: "no-store",
    },
  ).catch(() => null);

  if (!data) return null;
  if (Array.isArray(data)) return data[0] ?? null;
  return data;
}

export async function getPointsTable(): Promise<PointsTableRow[]> {
  const data = await fetchJson<PointsTableRow[]>(`/points-table`, {
    next: { revalidate: 60 },
  }).catch(() => []);

  return Array.isArray(data) ? data : [];
}
