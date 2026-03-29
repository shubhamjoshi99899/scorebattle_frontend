"use client";

import { useQuery } from "@tanstack/react-query";

import { getRoom, listRooms } from "@/api/modules/predictions.api";
import { queryKeys } from "@/utils/queryKeys";

export function useRooms() {
  return useQuery({
    queryKey: queryKeys.rooms.all,
    queryFn: listRooms,
    staleTime: 20_000,
  });
}

export function useRoom(roomId: string) {
  return useQuery({
    queryKey: queryKeys.rooms.detail(roomId),
    queryFn: () => getRoom(roomId),
    enabled: Boolean(roomId),
    staleTime: 10_000,
  });
}
