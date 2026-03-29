export const queryKeys = {
  health: ["health"] as const,
  matches: {
    all: ["matches"] as const,
    list: (status?: string) => ["matches", status ?? "all"] as const,
    live: () => ["matches", "live"] as const,
    upcoming: () => ["matches", "upcoming"] as const,
    results: () => ["matches", "results"] as const,
    detail: (matchId: string) => ["match", matchId] as const,
    score: (matchId: string) => ["match", matchId, "score"] as const,
    scorecard: (matchId: string) => ["match", matchId, "scorecard"] as const,
  },
  pointsTable: (year: number) => ["points-table", year] as const,
  playoffs: (year: number) => ["playoffs", year] as const,
  squads: (year: number, teamId?: string) =>
    ["squads", year, teamId ?? "all"] as const,
  rooms: {
    all: ["rooms"] as const,
    detail: (roomId: string) => ["room", roomId] as const,
  },
  leaderboard: (scope: string) => ["leaderboard", scope] as const,
  profile: (userId: string) => ["profile", userId] as const,
} as const;
