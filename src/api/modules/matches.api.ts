import { httpClient } from "@/api/client/http";
import type {
  LiveScoreDto,
  MatchDto,
  ScorecardDto,
  TeamInfoDto,
} from "@/types/api/matches";

export function getTeams() {
  return httpClient.get<TeamInfoDto[]>("/ipl/teams");
}

export function getMatches(status?: string) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return httpClient.get<MatchDto[]>(`/matches${query}`);
}

export function getMatch(matchId: string) {
  return httpClient.get<MatchDto>(`/matches/${matchId}`);
}

export function getLiveScore(matchId: string) {
  return httpClient.get<LiveScoreDto>(`/matches/${matchId}/score`);
}

export function getScorecard(matchId: string) {
  return httpClient.get<ScorecardDto | ScorecardDto[]>(
    `/matches/${matchId}/scorecard`,
  );
}
