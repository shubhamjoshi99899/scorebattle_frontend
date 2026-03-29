import type { LeaderboardEntry } from "@/types/room";

type RoomLeaderboardProps = {
  entries: LeaderboardEntry[];
  currentUserId: string;
};

export function RoomLeaderboard({
  entries,
  currentUserId,
}: RoomLeaderboardProps) {
  return (
    <div className="card-surface rounded-2xl p-4">
      <h3 className="text-sm font-semibold text-text">Leaderboard</h3>
      <div className="mt-4 space-y-2">
        {entries.map((entry) => {
          const active = entry.userId === currentUserId;
          const top = entry.rank === 1;
          return (
            <div
              key={entry.userId}
              className={`grid grid-cols-[40px,1fr,auto] items-center rounded-2xl px-4 py-3 text-sm ${
                active
                  ? "bg-accent/12 text-text ring-1 ring-inset ring-accent/20"
                  : top
                    ? "bg-warning/10 text-text"
                    : "bg-white/[0.03] text-text"
              }`}
            >
              <span className="text-lg font-bold">{entry.rank}</span>
              <div>
                <p className="font-medium">{entry.name}</p>
                <p className="text-xs text-muted">
                  {entry.streak ? `${entry.streak} streak` : "In play"}
                </p>
              </div>
              <span className="font-semibold">{entry.credits}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
