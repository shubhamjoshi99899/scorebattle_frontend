export type LeaderboardScope = "global" | "weekly" | "friends";

export type LeaderboardEntryDto = {
  userId: string;
  name: string;
  rank: number;
  credits: number;
  streak?: number | null;
  isWinner?: boolean | null;
};
