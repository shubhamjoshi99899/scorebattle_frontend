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
  name?: string | null;
  matchType?: string | null;
  status?: string | null;
  startTime?: string | null;
  startTimeLabel?: string | null;
  venue?: string | null;
  lastUpdated?: string | null;
  teamA?: TeamMeta | null;
  teamB?: TeamMeta | null;
  scoreSummary?: string | null;
  innings?: LiveInningsDto[];
  tossWinner?: string | null;
  tossChoice?: string | null;
  matchWinner?: string | null;
};

export type MatchGroupBucketDto = {
  date?: string | null;
  matches: MatchDto[];
};

export type GroupedMatchesDto = {
  live?: MatchDto[];
  today?: MatchDto[];
  tomorrow?: MatchDto[];
  upcomingByDate?: MatchGroupBucketDto[];
  completedByDate?: MatchGroupBucketDto[];
};

export type MatchSummaryDto = {
  match: MatchDto;
  liveScore: LiveScoreDto | null;
  scorecard: ScorecardDto | ScorecardDto[] | null;
  history: MatchDto | null;
  isLive: boolean;
  isCompleted: boolean;
  isStale: boolean;
  lastUpdated: string | null;
};

export type CurrentMatchResponseDto = {
  type: "live" | "upcoming" | "none";
  summary: MatchSummaryDto | null;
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

export type MatchHistoryTeamInfoDto = {
  name?: string | null;
  shortname?: string | null;
  img?: string | null;
};

export type MatchHistoryScoreDto = {
  r?: number | null;
  w?: number | null;
  o?: number | null;
  inning?: string | null;
};

export type MatchHistoryDto = {
  id: string;
  name?: string | null;
  matchType?: string | null;
  status?: string | null;
  venue?: string | null;
  date?: string | null;
  dateTimeGMT?: string | null;
  dateTimeIST?: string | null;
  teams?: string[];
  teamInfo?: MatchHistoryTeamInfoDto[];
  score?: MatchHistoryScoreDto[];
  tossWinner?: string | null;
  tossChoice?: string | null;
  matchWinner?: string | null;
  seriesId?: string | null;
  cachedAt?: string | null;
  publishedAt?: string | null;
};
