export type RoomStatus = "OPEN" | "LOCKED" | "LIVE" | "COMPLETED";
export type GameType = "FINAL_SCORE" | "WICKETS" | "LAST_DIGIT";
export type PredictionMode = "RANGE" | "STANDARD";

export type RoomParticipant = {
  id: string;
  name: string;
  avatarSeed?: string | null;
  joinedAt?: string | null;
  credits?: number | null;
};

export type Prediction = {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  value: string;
  lockedAt?: string | null;
};

export type LeaderboardEntry = {
  userId: string;
  name: string;
  rank: number;
  credits: number;
  streak?: number | null;
  isWinner?: boolean | null;
};

export type RoomResult = {
  finalOutcome?: string | null;
  winnerName?: string | null;
  creditsWon?: number | null;
  resolvedPrediction?: string | null;
};

export type Room = {
  id: string;
  code: string;
  matchId: string;
  matchLabel: string;
  gameType: GameType;
  predictionMode: PredictionMode;
  entryCredits: number;
  maxPlayers: number;
  status: RoomStatus;
  potSize: number;
  participants: RoomParticipant[];
  leaderboard: LeaderboardEntry[];
  predictions: Prediction[];
  result?: RoomResult | null;
  createdAt?: string | null;
};
