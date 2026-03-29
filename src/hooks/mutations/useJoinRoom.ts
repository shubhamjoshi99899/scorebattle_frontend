"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { joinRoom } from "@/api/modules/predictions.api";
import { queryKeys } from "@/utils/queryKeys";

export function useJoinRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: joinRoom,
    onSuccess: (_room, payload) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.detail(payload.roomId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.all,
      });
    },
  });
}
