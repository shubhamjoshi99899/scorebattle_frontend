"use client";

import { useQuery } from "@tanstack/react-query";

import { getPointsTableByYear } from "@/api/modules/pointsTable.api";
import { queryKeys } from "@/utils/queryKeys";

export function usePointsTable(year: number) {
  return useQuery({
    queryKey: queryKeys.pointsTable(year),
    queryFn: () => getPointsTableByYear(year),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
}
