import { httpClient } from "@/api/client/http";
import type { PlayoffMatchDto } from "@/types/api/playoffs";

export function getPlayoffsByYear(year: number) {
  return httpClient.get<PlayoffMatchDto[]>(`/ipl/${year}/playoffs`);
}
