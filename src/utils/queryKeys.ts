export const queryKeys = {
  health: ["health"] as const,
  teams: {
    all: ["teams"] as const,
    summary: () => ["teams", "summary"] as const,
    master: (year: number, slug?: string, include?: string) =>
      ["teams", "master", year, slug ?? "all", include ?? "default"] as const,
  },
  matches: {
    all: ["matches"] as const,
    list: (status?: string) => ["matches", status ?? "all"] as const,
    grouped: () => ["matches", "grouped"] as const,
    current: () => ["matches", "current"] as const,
    summary: (matchId: string) => ["matches", matchId, "summary"] as const,
    history: () => ["match-history"] as const,
    historyDetail: (matchId: string) => ["match-history", matchId] as const,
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
  news: {
    feed: (limit = 20) => ["news", "feed", limit] as const,
    featured: (limit = 6) => ["news", "featured", limit] as const,
    highlights: (limit = 10) => ["news", "highlights", limit] as const,
    categories: () => ["news", "categories"] as const,
    category: (category: string, limit = 20) => ["news", "category", category, limit] as const,
  },
} as const;
