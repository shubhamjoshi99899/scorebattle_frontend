"use client";

import { useQuery } from "@tanstack/react-query";

import { getSquadsByYear } from "@/api/modules/squads.api";
import { queryKeys } from "@/utils/queryKeys";

export function useSquads(year: number, teamId?: string) {
  return useQuery({
    queryKey: queryKeys.squads(year, teamId),
    queryFn: () => getSquadsByYear(year, teamId),
    staleTime: 30 * 60_000,
  });
}
