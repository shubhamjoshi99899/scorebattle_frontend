import type { LeaderboardEntryDto } from "@/types/api/leaderboard";
import type { ProfileDto } from "@/types/api/profile";
import { readAuthSession } from "@/lib/auth/session";
import type { Prediction, Room, RoomParticipant } from "@/types/room";

type CreateRoomPayload = {
  matchId: string;
  matchLabel: string;
  gameType: Room["gameType"];
  entryCredits: number;
  maxPlayers: number;
  predictionMode: Room["predictionMode"];
};

type JoinRoomPayload = {
  roomId: string;
};

type SubmitPredictionPayload = {
  roomId: string;
  userId: string;
  userName: string;
  value: string;
};

const now = () => new Date().toISOString();

const hostUser: ProfileDto = {
  id: "u-host",
  name: "Ravi S.",
  avatarSeed: "ravi",
  credits: 260,
};

let mockUsers: RoomParticipant[] = [
  { id: hostUser.id, name: hostUser.name, avatarSeed: hostUser.avatarSeed, credits: hostUser.credits, joinedAt: now() },
  { id: "u-1", name: "Aarav", avatarSeed: "aarav", credits: 210, joinedAt: now() },
  { id: "u-2", name: "Maya", avatarSeed: "maya", credits: 188, joinedAt: now() },
  { id: "u-3", name: "Rohan", avatarSeed: "rohan", credits: 175, joinedAt: now() },
  { id: "u-4", name: "Ishita", avatarSeed: "ishita", credits: 164, joinedAt: now() },
  { id: "u-5", name: "Kabir", avatarSeed: "kabir", credits: 152, joinedAt: now() },
  { id: "u-6", name: "Neha", avatarSeed: "neha", credits: 145, joinedAt: now() },
  { id: "u-7", name: "Dev", avatarSeed: "dev", credits: 134, joinedAt: now() },
  { id: "u-8", name: "Anika", avatarSeed: "anika", credits: 121, joinedAt: now() },
];

function requireCurrentProfile() {
  const user = readAuthSession()?.user ?? null;

  if (!user) {
    throw new Error("Authentication required");
  }

  return user;
}

function ensureRoomParticipant(profile: ProfileDto) {
  const existing = mockUsers.find((user) => user.id === profile.id);
  if (existing) {
    return existing;
  }

  const participant: RoomParticipant = {
    id: profile.id,
    name: profile.name,
    avatarSeed: profile.avatarSeed,
    credits: profile.credits,
    joinedAt: now(),
  };

  mockUsers = [participant, ...mockUsers];
  return participant;
}

function buildLeaderboard(
  participants: RoomParticipant[],
  winnerId?: string,
): LeaderboardEntryDto[] {
  return [...participants]
    .sort((left, right) => (right.credits ?? 0) - (left.credits ?? 0))
    .map((participant, index) => ({
      userId: participant.id,
      name: participant.name,
      rank: index + 1,
      credits: participant.credits ?? 0,
      streak: index === 0 ? 4 : Math.max(0, 3 - index),
      isWinner: participant.id === winnerId,
    }));
}

function createFixture(
  room: Omit<
    Room,
    "leaderboard" | "predictions" | "code" | "potSize" | "participants"
  > & {
    participantIds: string[];
  },
): Room {
  const participants = mockUsers.filter((user) => room.participantIds.includes(user.id));
  const predictions: Prediction[] = participants
    .slice(0, Math.max(1, participants.length - 1))
    .map((participant, index) => ({
      id: `${room.id}-${participant.id}`,
      roomId: room.id,
      userId: participant.id,
      userName: participant.name,
      value:
        room.gameType === "LAST_DIGIT"
          ? String(index % 10)
          : room.gameType === "WICKETS"
            ? String((index % 6) + 2)
            : ["150-169", "170-189", "190-209"][index % 3],
      lockedAt: room.status === "OPEN" ? null : now(),
    }));

  return {
    ...room,
    code: room.id.replace("room-", "").toUpperCase(),
    participants,
    potSize: room.entryCredits * participants.length,
    leaderboard: buildLeaderboard(
      participants,
      room.result?.winnerName ? participants[0]?.id : undefined,
    ),
    predictions,
  };
}

// TODO: Replace this in-memory data with real room endpoints once available.
let rooms: Room[] = [
  createFixture({ id: "room-a1", matchId: "ipl-001", matchLabel: "MI vs CSK", gameType: "LAST_DIGIT", predictionMode: "STANDARD", entryCredits: 20, maxPlayers: 10, status: "OPEN", result: null, createdAt: now(), participantIds: ["u-host", "u-1", "u-2"] }),
  createFixture({ id: "room-a2", matchId: "ipl-001", matchLabel: "MI vs CSK", gameType: "FINAL_SCORE", predictionMode: "RANGE", entryCredits: 50, maxPlayers: 8, status: "LIVE", result: null, createdAt: now(), participantIds: ["u-host", "u-3", "u-4", "u-5"] }),
  createFixture({ id: "room-b1", matchId: "ipl-002", matchLabel: "RCB vs KKR", gameType: "WICKETS", predictionMode: "STANDARD", entryCredits: 30, maxPlayers: 6, status: "LOCKED", result: null, createdAt: now(), participantIds: ["u-1", "u-2", "u-6", "u-7"] }),
  createFixture({ id: "room-c1", matchId: "ipl-003", matchLabel: "GT vs SRH", gameType: "FINAL_SCORE", predictionMode: "RANGE", entryCredits: 25, maxPlayers: 12, status: "OPEN", result: null, createdAt: now(), participantIds: ["u-host", "u-8"] }),
  createFixture({ id: "room-d1", matchId: "ipl-004", matchLabel: "RR vs DC", gameType: "LAST_DIGIT", predictionMode: "STANDARD", entryCredits: 15, maxPlayers: 10, status: "COMPLETED", createdAt: now(), participantIds: ["u-host", "u-2", "u-3", "u-4"], result: { finalOutcome: "Last digit 7", winnerName: "Ravi S.", creditsWon: 60, resolvedPrediction: "7" } }),
  createFixture({ id: "room-e1", matchId: "ipl-005", matchLabel: "PBKS vs LSG", gameType: "WICKETS", predictionMode: "STANDARD", entryCredits: 40, maxPlayers: 8, status: "LIVE", result: null, createdAt: now(), participantIds: ["u-5", "u-6", "u-7", "u-8"] }),
];

export async function listRooms() {
  return [...rooms];
}

export async function getRoom(roomId: string) {
  return rooms.find((room) => room.id === roomId) ?? null;
}

export async function createRoom(payload: CreateRoomPayload) {
  const currentUser = requireCurrentProfile();
  ensureRoomParticipant(currentUser);

  const room = createFixture({
    id: `room-${Math.random().toString(36).slice(2, 7)}`,
    matchId: payload.matchId,
    matchLabel: payload.matchLabel,
    gameType: payload.gameType,
    predictionMode: payload.predictionMode,
    entryCredits: payload.entryCredits,
    maxPlayers: payload.maxPlayers,
    status: "OPEN",
    result: null,
    createdAt: now(),
    participantIds: [currentUser.id],
  });

  rooms = [room, ...rooms];
  return room;
}

export async function joinRoom(payload: JoinRoomPayload) {
  const currentUser = requireCurrentProfile();
  const participant = ensureRoomParticipant(currentUser);

  rooms = rooms.map((room) => {
    if (
      room.id !== payload.roomId ||
      room.participants.some((participant) => participant.id === currentUser.id)
    ) {
      return room;
    }

    const nextParticipants = [...room.participants, participant];
    return {
      ...room,
      participants: nextParticipants,
      potSize: room.entryCredits * nextParticipants.length,
      leaderboard: buildLeaderboard(nextParticipants),
    };
  });

  return getRoom(payload.roomId);
}

export async function submitPrediction(payload: SubmitPredictionPayload) {
  const prediction: Prediction = {
    id: `${payload.roomId}-${payload.userId}`,
    roomId: payload.roomId,
    userId: payload.userId,
    userName: payload.userName,
    value: payload.value,
    lockedAt: now(),
  };

  rooms = rooms.map((room) =>
    room.id === payload.roomId
      ? {
          ...room,
          predictions: room.predictions
            .filter((entry) => entry.userId !== payload.userId)
            .concat(prediction),
        }
      : room,
  );

  return prediction;
}

export function getCurrentProfile() {
  return readAuthSession()?.user ?? null;
}
