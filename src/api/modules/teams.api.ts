import { httpClient } from "@/api/client/http";
import type { TeamInfoDto } from "@/types/api/matches";
import type { TeamMasterQueryDto, TeamMasterRowDto } from "@/types/api/teams";

function buildTeamMasterQuery(query: TeamMasterQueryDto) {
  const params = new URLSearchParams();

  if (query.teamSlug) params.set("teamSlug", query.teamSlug);
  if (query.teamName) params.set("teamName", query.teamName);
  if (query.include) params.set("include", query.include);
  if (query.role) params.set("role", query.role);
  if (query.nationality) params.set("nationality", query.nationality);
  if (query.squadLimit) params.set("squadLimit", String(query.squadLimit));

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

export function getTeams() {
  return httpClient.get<TeamInfoDto[]>("/ipl/teams");
}

export function getTeamMaster(year: number, query: TeamMasterQueryDto = {}) {
  return httpClient.get<TeamMasterRowDto[]>(
    `/ipl/${year}/teams/master${buildTeamMasterQuery(query)}`,
  );
}

export async function getTeamMasterBySlug(
  year: number,
  teamSlug: string,
  include = "team,pointsTable,squad,counts",
) {
  const rows = await getTeamMaster(year, { teamSlug, include });
  return rows[0] ?? null;
}
