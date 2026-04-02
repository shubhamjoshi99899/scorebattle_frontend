import { httpClient } from "@/api/client/http";
import type { PointsTableRowDto } from "@/types/api/pointsTable";

export async function getPointsTableByYear(year: number) {
  try {
    return await httpClient.get<PointsTableRowDto[]>(
      `/points-table/${year}`,
    );
  } catch {
    try {
      return await httpClient.get<PointsTableRowDto[]>(
        `/ipl/${year}/points-table`,
      );
    } catch {
      return httpClient.get<PointsTableRowDto[]>("/points-table");
    }
  }
}
