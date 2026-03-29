"use client";

import { create } from "zustand";

type RoomUiState = {
  predictionDrawerOpen: boolean;
  selectedRoomId: string | null;
  credits: number;
  setPredictionDrawerOpen: (value: boolean) => void;
  setSelectedRoomId: (roomId: string | null) => void;
  setCredits: (credits: number) => void;
};

export const useRoomUiStore = create<RoomUiState>((set) => ({
  predictionDrawerOpen: false,
  selectedRoomId: null,
  credits: 260,
  setPredictionDrawerOpen: (predictionDrawerOpen) =>
    set({ predictionDrawerOpen }),
  setSelectedRoomId: (selectedRoomId) => set({ selectedRoomId }),
  setCredits: (credits) => set({ credits }),
}));
