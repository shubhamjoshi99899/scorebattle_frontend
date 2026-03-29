import type { Match, MatchStatus } from "@/types/match";
import type { Room } from "@/types/room";

export function groupMatchesByStatus(matches: Match[]) {
  const groups: Record<"LIVE" | "UPCOMING" | "COMPLETED", Match[]> = {
    LIVE: [],
    UPCOMING: [],
    COMPLETED: [],
  };

  matches.forEach((match) => {
    const key = (match.status ?? "UPCOMING").toUpperCase() as MatchStatus;
    if (key === "LIVE" || key === "UPCOMING" || key === "COMPLETED") {
      groups[key].push(match);
      return;
    }

    groups.UPCOMING.push(match);
  });

  return groups;
}

export function groupRoomsByMatch(rooms: Room[]) {
  return rooms.reduce<Record<string, Room[]>>((accumulator, room) => {
    accumulator[room.matchLabel] = [...(accumulator[room.matchLabel] ?? []), room];
    return accumulator;
  }, {});
}
