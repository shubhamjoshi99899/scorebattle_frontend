"use client";

import { useQuery } from "@tanstack/react-query";

import { getPlayoffsByYear } from "@/api/modules/playoffs.api";
import { queryKeys } from "@/utils/queryKeys";

export function usePlayoffs(year: number) {
  return useQuery({
    queryKey: queryKeys.playoffs(year),
    queryFn: () => getPlayoffsByYear(year),
    staleTime: 30 * 60_000,
  });
}
