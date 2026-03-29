"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createRoom } from "@/api/modules/predictions.api";
import { queryKeys } from "@/utils/queryKeys";

export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRoom,
    onSuccess: (room) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rooms.all });
      queryClient.setQueryData(queryKeys.rooms.detail(room.id), room);
    },
  });
}
