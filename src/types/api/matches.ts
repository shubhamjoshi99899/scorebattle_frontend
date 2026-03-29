export type TeamMeta = {
  id?: string | null;
  name?: string | null;
  short?: string | null;
  shortName?: string | null;
  slug?: string | null;
  logoUrl?: string | null;
};

export type MatchDto = {
  matchId: string;
  series?: string | null;
  seriesId?: string | null;
  status?: string | null;
  startTime?: string | null;
  venue?: string | null;
  lastUpdated?: string | null;
  teamA?: TeamMeta | null;
  teamB?: TeamMeta | null;
};

export type LiveInningsDto = {
  battingTeam?: string | null;
  runs?: number | null;
  wickets?: number | null;
  overs?: number | null;
};

export type MatchEventDto = {
  type?: string | null;
  player?: string | null;
};

export type LiveScoreDto = {
  matchId: string;
  innings: LiveInningsDto[];
  summary?: string | null;
  status?: string | null;
  lastEvent?: MatchEventDto | null;
  updatedAt?: string | null;
};

export type BattingEntryDto = {
  player?: string | null;
  runs?: number | null;
  balls?: number | null;
  fours?: number | null;
  sixes?: number | null;
};

export type BowlingEntryDto = {
  player?: string | null;
  overs?: number | null;
  runs?: number | null;
  wickets?: number | null;
};

export type ScorecardDto = {
  matchId: string;
  batting: BattingEntryDto[];
  bowling: BowlingEntryDto[];
  updatedAt?: string | null;
};

export type TeamInfoDto = {
  slug?: string | null;
  name?: string | null;
  shortName?: string | null;
  logoUrl?: string | null;
  sourceUrl?: string | null;
  titleYears?: number[] | null;
};
