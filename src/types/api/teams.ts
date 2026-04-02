import type { TeamInfoDto } from "@/types/api/matches";

export type TeamMasterTeamDto = TeamInfoDto & {
  sourceUrl?: string | null;
  titleYears?: number[] | null;
  titleCount?: number | null;
  ownerDetails?: string | null;
  lastUpdated?: string | null;
};

export type TeamMasterPointsRowDto = {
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

export type TeamMasterSquadRowDto = {
  seasonYear?: number | null;
  team?: string | null;
  playerName?: string | null;
  role?: string | null;
  nationality?: string | null;
  lastUpdated?: string | null;
  teamMeta?: TeamInfoDto | null;
};

export type TeamMasterPlayoffRowDto = {
  seasonYear?: number | null;
  matchType?: string | null;
  team1?: string | null;
  team2?: string | null;
  winner?: string | null;
  result?: string | null;
  lastUpdated?: string | null;
  team1Meta?: TeamInfoDto | null;
  team2Meta?: TeamInfoDto | null;
  winnerMeta?: TeamInfoDto | null;
};

export type TeamMasterRowDto = {
  seasonYear?: number | null;
  team?: TeamMasterTeamDto | null;
  pointsTable?: TeamMasterPointsRowDto | null;
  squad?: TeamMasterSquadRowDto[];
  playoffMatches?: TeamMasterPlayoffRowDto[];
  squadCount?: number | null;
  indianPlayersCount?: number | null;
  overseasPlayersCount?: number | null;
};

export type TeamMasterQueryDto = {
  teamSlug?: string;
  include?: string;
  teamName?: string;
  role?: string;
  nationality?: string;
  squadLimit?: number;
};
