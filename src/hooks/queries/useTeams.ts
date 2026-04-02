"use client";

import { useQuery } from "@tanstack/react-query";

import { getTeamMasterBySlug, getTeams } from "@/api/modules/teams.api";
import { queryKeys } from "@/utils/queryKeys";

export function useTeams() {
  return useQuery({
    queryKey: queryKeys.teams.summary(),
    queryFn: getTeams,
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
  });
}

export function useTeamMaster(year: number, teamSlug?: string) {
  const include = "team,pointsTable,squad,counts";

  return useQuery({
    queryKey: queryKeys.teams.master(year, teamSlug, include),
    queryFn: () => getTeamMasterBySlug(year, teamSlug ?? "", include),
    enabled: Boolean(teamSlug),
    staleTime: 10 * 60_000,
    gcTime: 30 * 60_000,
  });
}
