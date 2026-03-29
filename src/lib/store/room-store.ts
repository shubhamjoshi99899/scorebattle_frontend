"use client";

import { create } from "zustand";

import type {
  LeaderboardEntry,
  Prediction,
  Room,
  RoomParticipant,
} from "@/types/room";

type RoomState = {
  rooms: Room[];
  currentRoom: Room | null;
  currentUser: RoomParticipant;
  credits: number;
  predictions: Record<string, Prediction>;
  leaderboard: LeaderboardEntry[];
  setRooms: (rooms: Room[]) => void;
  setCurrentRoom: (room: Room | null) => void;
  setCredits: (credits: number) => void;
  lockPrediction: (roomId: string, prediction: Prediction) => void;
  setLeaderboard: (entries: LeaderboardEntry[]) => void;
};

const currentUser: RoomParticipant = {
  id: "u-me",
  name: "You",
  avatarSeed: "you",
  credits: 260,
  joinedAt: new Date().toISOString(),
};

export const useRoomStore = create<RoomState>((set) => ({
  rooms: [],
  currentRoom: null,
  currentUser,
  credits: currentUser.credits ?? 0,
  predictions: {},
  leaderboard: [],
  setRooms: (rooms) => set({ rooms }),
  setCurrentRoom: (room) =>
    set({
      currentRoom: room,
      leaderboard: room?.leaderboard ?? [],
    }),
  setCredits: (credits) => set({ credits }),
  lockPrediction: (roomId, prediction) =>
    set((state) => ({
      predictions: {
        ...state.predictions,
        [roomId]: prediction,
      },
    })),
  setLeaderboard: (entries) => set({ leaderboard: entries }),
}));
