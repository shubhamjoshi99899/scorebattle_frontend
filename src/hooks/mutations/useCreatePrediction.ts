"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { submitPrediction } from "@/api/modules/predictions.api";
import { queryKeys } from "@/utils/queryKeys";

export function useCreatePrediction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitPrediction,
    onSuccess: (_prediction, payload) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.detail(payload.roomId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.rooms.all,
      });
    },
  });
}
