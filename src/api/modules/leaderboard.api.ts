import type { LeaderboardEntryDto, LeaderboardScope } from "@/types/api/leaderboard";
import { listRooms } from "@/api/modules/predictions.api";

export async function getLeaderboard(
  scope: LeaderboardScope,
): Promise<LeaderboardEntryDto[]> {
  void scope;
  const rooms = await listRooms();
  return rooms[0]?.leaderboard ?? [];
}
