export type MatchStatus = "LIVE" | "UPCOMING" | "COMPLETED" | string;
export type MatchTeam = import("@/types/api/matches").TeamMeta;
export type Match = import("@/types/api/matches").MatchDto & { id?: string };
export type LiveInnings = import("@/types/api/matches").LiveInningsDto;
export type MatchEvent = import("@/types/api/matches").MatchEventDto;
export type LiveScore = import("@/types/api/matches").LiveScoreDto;
export type BattingRow = import("@/types/api/matches").BattingEntryDto;
export type BowlingRow = import("@/types/api/matches").BowlingEntryDto;
export type Scorecard = import("@/types/api/matches").ScorecardDto;
export type PointsTableRow = import("@/types/api/pointsTable").PointsTableRowDto;

export type ScoreUpdatePayload = {
  matchId?: string | null;
  liveScore?: Partial<LiveScore> | null;
  score?: Partial<LiveScore> | null;
  match?: { matchId?: string | null } | null;
};
