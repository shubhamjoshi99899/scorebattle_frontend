import type {
  GameType,
  LeaderboardEntry,
  Prediction,
  PredictionMode,
  Room,
  RoomParticipant,
  RoomStatus,
} from "@/types/room";

type CreateRoomPayload = {
  matchId: string;
  matchLabel: string;
  gameType: GameType;
  entryCredits: number;
  maxPlayers: number;
  predictionMode: PredictionMode;
};

type SubmitPredictionPayload = {
  userId: string;
  userName: string;
  value: string;
};

const now = () => new Date().toISOString();

const mockUsers: RoomParticipant[] = [
  { id: "u-me", name: "You", avatarSeed: "you", credits: 260, joinedAt: now() },
  { id: "u-1", name: "Aarav", avatarSeed: "aarav", credits: 210, joinedAt: now() },
  { id: "u-2", name: "Maya", avatarSeed: "maya", credits: 188, joinedAt: now() },
  { id: "u-3", name: "Rohan", avatarSeed: "rohan", credits: 175, joinedAt: now() },
  { id: "u-4", name: "Ishita", avatarSeed: "ishita", credits: 164, joinedAt: now() },
  { id: "u-5", name: "Kabir", avatarSeed: "kabir", credits: 152, joinedAt: now() },
  { id: "u-6", name: "Neha", avatarSeed: "neha", credits: 145, joinedAt: now() },
  { id: "u-7", name: "Dev", avatarSeed: "dev", credits: 134, joinedAt: now() },
  { id: "u-8", name: "Anika", avatarSeed: "anika", credits: 121, joinedAt: now() },
];

function leaderboardFromParticipants(
  participants: RoomParticipant[],
  winnerId?: string,
): LeaderboardEntry[] {
  return [...participants]
    .sort((a, b) => (b.credits ?? 0) - (a.credits ?? 0))
    .map((participant, index) => ({
      userId: participant.id,
      name: participant.name,
      rank: index + 1,
      credits: participant.credits ?? 0,
      streak: index === 0 ? 4 : Math.max(0, 3 - index),
      isWinner: participant.id === winnerId,
    }));
}

function createRoomFixture(
  id: string,
  status: RoomStatus,
  matchId: string,
  matchLabel: string,
  gameType: GameType,
  entryCredits: number,
  maxPlayers: number,
  participantIds: string[],
  predictionMode: PredictionMode,
  result?: Room["result"],
): Room {
  const participants = mockUsers.filter((user) => participantIds.includes(user.id));
  const potSize = entryCredits * participants.length;

  const predictions: Prediction[] = participants.slice(0, Math.max(1, participants.length - 1)).map((participant, index) => ({
    id: `${id}-prediction-${participant.id}`,
    roomId: id,
    userId: participant.id,
    userName: participant.name,
    value:
      gameType === "LAST_DIGIT"
        ? String(index % 10)
        : gameType === "WICKETS"
          ? String((index % 6) + 2)
          : ["150-169", "170-189", "190-209"][index % 3],
    lockedAt: status === "OPEN" ? null : now(),
  }));

  return {
    id,
    code: id.replace("room-", "").toUpperCase(),
    matchId,
    matchLabel,
    gameType,
    predictionMode,
    entryCredits,
    maxPlayers,
    status,
    potSize,
    participants,
    leaderboard: leaderboardFromParticipants(participants, result?.winnerName ? participants[0]?.id : undefined),
    predictions,
    result: result ?? null,
    createdAt: now(),
  };
}

// TODO: Replace this file with real room APIs when the backend is available.
let mockRooms: Room[] = [
  createRoomFixture("room-a1", "OPEN", "ipl-001", "MI vs CSK", "LAST_DIGIT", 20, 10, ["u-me", "u-1", "u-2"], "STANDARD"),
  createRoomFixture("room-a2", "LIVE", "ipl-001", "MI vs CSK", "FINAL_SCORE", 50, 8, ["u-me", "u-3", "u-4", "u-5"], "RANGE"),
  createRoomFixture("room-b1", "LOCKED", "ipl-002", "RCB vs KKR", "WICKETS", 30, 6, ["u-1", "u-2", "u-6", "u-7"], "STANDARD"),
  createRoomFixture("room-c1", "OPEN", "ipl-003", "GT vs SRH", "FINAL_SCORE", 25, 12, ["u-me", "u-8"], "RANGE"),
  createRoomFixture("room-d1", "COMPLETED", "ipl-004", "RR vs DC", "LAST_DIGIT", 15, 10, ["u-me", "u-2", "u-3", "u-4"], "STANDARD", {
    finalOutcome: "Last digit 7",
    winnerName: "You",
    creditsWon: 60,
    resolvedPrediction: "7",
  }),
  createRoomFixture("room-e1", "LIVE", "ipl-005", "PBKS vs LSG", "WICKETS", 40, 8, ["u-5", "u-6", "u-7", "u-8"], "STANDARD"),
];

export async function listRooms(): Promise<Room[]> {
  return [...mockRooms];
}

export async function getRoom(roomId: string): Promise<Room | null> {
  return mockRooms.find((room) => room.id === roomId) ?? null;
}

export async function createRoom(payload: CreateRoomPayload): Promise<Room> {
  const room = createRoomFixture(
    `room-${Math.random().toString(36).slice(2, 7)}`,
    "OPEN",
    payload.matchId,
    payload.matchLabel,
    payload.gameType,
    payload.entryCredits,
    payload.maxPlayers,
    ["u-me"],
    payload.predictionMode,
  );

  mockRooms = [room, ...mockRooms];
  return room;
}

export async function joinRoom(roomId: string): Promise<Room | null> {
  mockRooms = mockRooms.map((room) => {
    if (room.id !== roomId || room.participants.some((p) => p.id === "u-me")) {
      return room;
    }

    const nextParticipants = [...room.participants, mockUsers[0]];
    return {
      ...room,
      participants: nextParticipants,
      potSize: room.entryCredits * nextParticipants.length,
      leaderboard: leaderboardFromParticipants(nextParticipants),
    };
  });

  return getRoom(roomId);
}

export async function submitPrediction(
  roomId: string,
  payload: SubmitPredictionPayload,
): Promise<Prediction | null> {
  const prediction: Prediction = {
    id: `${roomId}-${payload.userId}`,
    roomId,
    userId: payload.userId,
    userName: payload.userName,
    value: payload.value,
    lockedAt: now(),
  };

  mockRooms = mockRooms.map((room) => {
    if (room.id !== roomId) return room;

    const nextPredictions = room.predictions
      .filter((entry) => entry.userId !== payload.userId)
      .concat(prediction);

    return {
      ...room,
      predictions: nextPredictions,
    };
  });

  return prediction;
}
