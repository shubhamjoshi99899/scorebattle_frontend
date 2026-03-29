import type { TeamInfoDto } from "@/types/api/matches";

export type PointsTableRowDto = {
  seasonYear?: number | null;
  team?: string | null;
  matches?: number | null;
  wins?: number | null;
  losses?: number | null;
  noResult?: number | null;
  points?: number | null;
  nrr?: number | null;
  position?: number | null;
  lastUpdated?: string | null;
  teamMeta?: TeamInfoDto | null;
};
