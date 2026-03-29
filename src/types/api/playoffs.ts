import type { TeamInfoDto } from "@/types/api/matches";

export type PlayoffMatchDto = {
  seasonYear?: number | null;
  matchType?: string | null;
  team1?: string | null;
  team2?: string | null;
  winner?: string | null;
  result?: string | null;
  team1Meta?: TeamInfoDto | null;
  team2Meta?: TeamInfoDto | null;
  winnerMeta?: TeamInfoDto | null;
};
