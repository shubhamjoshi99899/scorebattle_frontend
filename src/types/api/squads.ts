import type { TeamInfoDto } from "@/types/api/matches";

export type SquadPlayerDto = {
  seasonYear?: number | null;
  team?: string | null;
  playerName?: string | null;
  role?: string | null;
  nationality?: string | null;
  teamMeta?: TeamInfoDto | null;
};
