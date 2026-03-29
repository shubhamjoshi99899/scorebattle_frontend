import { httpClient } from "@/api/client/http";
import type { SquadPlayerDto } from "@/types/api/squads";

export async function getSquadsByYear(year: number, teamId?: string) {
  const squads = await httpClient.get<SquadPlayerDto[]>(`/ipl/${year}/squads`);

  if (!teamId) {
    return squads;
  }

  return squads.filter(
    (player) =>
      player.teamMeta?.slug === teamId ||
      player.teamMeta?.shortName === teamId ||
      player.team === teamId,
  );
}
