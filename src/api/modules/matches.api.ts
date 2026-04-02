import { normalizeApiError } from "@/api/client/errors";
import { httpClient } from "@/api/client/http";
import type {
  CurrentMatchResponseDto,
  GroupedMatchesDto,
  LiveScoreDto,
  MatchHistoryDto,
  MatchDto,
  MatchSummaryDto,
  ScorecardDto,
  TeamMeta,
} from "@/types/api/matches";
import { groupMatchesByStatus } from "@/utils/group";

function normalizeHistoryTeam(teamName?: string | null, teams?: MatchHistoryDto["teamInfo"]): TeamMeta | null {
  if (!teamName) {
    return null;
  }

  const teamInfo = teams?.find(
    (entry) => (entry.name ?? "").trim().toLowerCase() === teamName.trim().toLowerCase(),
  );

  return {
    name: teamName,
    short: teamInfo?.shortname ?? null,
    shortName: teamInfo?.shortname ?? null,
    logoUrl: teamInfo?.img ?? null,
  };
}

function normalizeHistoryMatch(historyMatch: MatchHistoryDto): MatchDto {
  const teamAName = historyMatch.teams?.[0] ?? historyMatch.teamInfo?.[0]?.name ?? null;
  const teamBName = historyMatch.teams?.[1] ?? historyMatch.teamInfo?.[1]?.name ?? null;
  const innings =
    historyMatch.score?.map((entry) => ({
      battingTeam: entry.inning?.replace(/\s+inning\s+\d+$/i, "") ?? null,
      runs: entry.r ?? null,
      wickets: entry.w ?? null,
      overs: entry.o ?? null,
    })) ?? [];

  return {
    matchId: historyMatch.id,
    seriesId: historyMatch.seriesId ?? null,
    series: "Indian Premier League",
    name: historyMatch.name ?? null,
    matchType: historyMatch.matchType ?? null,
    status: historyMatch.status ?? "COMPLETED",
    startTime: historyMatch.dateTimeGMT ?? historyMatch.date ?? null,
    startTimeLabel: historyMatch.dateTimeIST ?? null,
    venue: historyMatch.venue ?? null,
    lastUpdated: historyMatch.cachedAt ?? historyMatch.publishedAt ?? null,
    teamA: normalizeHistoryTeam(teamAName, historyMatch.teamInfo),
    teamB: normalizeHistoryTeam(teamBName, historyMatch.teamInfo),
    scoreSummary: historyMatch.status ?? null,
    innings,
    tossWinner: historyMatch.tossWinner ?? null,
    tossChoice: historyMatch.tossChoice ?? null,
    matchWinner: historyMatch.matchWinner ?? null,
  };
}

function isHistoryPayload(value: unknown): value is MatchHistoryDto {
  return Boolean(
    value &&
      typeof value === "object" &&
      "id" in value &&
      ("teams" in value || "teamInfo" in value),
  );
}

function normalizeMaybeHistoryMatch(value: MatchDto | MatchHistoryDto | null | undefined) {
  if (!value) {
    return null;
  }

  return isHistoryPayload(value) ? normalizeHistoryMatch(value) : value;
}

function normalizeMatchSummary(summary: MatchSummaryDto): MatchSummaryDto {
  return {
    ...summary,
    match: normalizeMaybeHistoryMatch(summary.match) ?? summary.match,
    history: normalizeMaybeHistoryMatch(summary.history),
  };
}

export function getMatches(status?: string) {
  if (status === "COMPLETED") {
    return getMatchHistory();
  }

  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return httpClient.get<MatchDto[]>(`/matches${query}`);
}

export function getMatchHistory() {
  return httpClient
    .get<MatchHistoryDto[]>("/match-history")
    .then((matches) => matches.map(normalizeHistoryMatch));
}

export function getMatchHistoryDetail(matchId: string) {
  return httpClient
    .get<MatchHistoryDto>(`/match-history/${matchId}`)
    .then(normalizeHistoryMatch);
}

export async function getGroupedMatches() {
  try {
    return await httpClient.get<GroupedMatchesDto>("/matches?view=grouped");
  } catch {
    const [matches, historyMatches] = await Promise.all([
      getMatches(),
      getMatchHistory().catch(() => []),
    ]);
    const grouped = groupMatchesByStatus(matches);

    return {
      live: grouped.LIVE,
      today: [],
      tomorrow: [],
      upcomingByDate: [
        {
          date: null,
          matches: grouped.UPCOMING,
        },
      ],
      completedByDate: [
        {
          date: null,
          matches: historyMatches.length > 0 ? historyMatches : grouped.COMPLETED,
        },
      ],
    } satisfies GroupedMatchesDto;
  }
}

export async function getCurrentMatch() {
  const payload = await httpClient.get<CurrentMatchResponseDto>("/current-match");

  return {
    ...payload,
    summary: payload.summary ? normalizeMatchSummary(payload.summary) : null,
  } satisfies CurrentMatchResponseDto;
}

export async function getMatch(matchId: string) {
  try {
    return await httpClient.get<MatchDto>(`/matches/${matchId}`);
  } catch {
    return getMatchHistoryDetail(matchId);
  }
}

export async function getMatchSummary(matchId: string) {
  const summary = await httpClient.get<MatchSummaryDto>(`/matches/${matchId}/summary`);
  return normalizeMatchSummary(summary);
}

export async function getLiveScore(matchId: string) {
  try {
    return await httpClient.get<LiveScoreDto>(`/matches/${matchId}/score`);
  } catch (error) {
    const normalized = normalizeApiError(error);
    const message = normalized.message.toLowerCase();

    if (normalized.status === 404 || message.includes("not found")) {
      return null;
    }

    throw error;
  }
}

export function getScorecard(matchId: string) {
  return httpClient.get<ScorecardDto | ScorecardDto[]>(
    `/matches/${matchId}/scorecard`,
  );
}
