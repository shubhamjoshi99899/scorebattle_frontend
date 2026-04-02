import { Badge } from "@/components/common/Badge";
import type { Room } from "@/types/room";
import { formatGameType } from "@/utils/prediction";
import { CreditsBadge } from "./CreditsBadge";

type RoomHeaderProps = {
  room: Room;
  credits: number;
  joined: boolean;
  isJoining?: boolean;
  joinLabel?: string;
  onJoin: () => void;
};

export function RoomHeader({
  room,
  credits,
  joined,
  isJoining = false,
  joinLabel,
  onJoin,
}: RoomHeaderProps) {
  return (
    <div className="card-elevated rounded-2xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Room {room.code}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text">
            {room.matchLabel}
          </h1>
          <p className="mt-1 text-sm text-muted">{formatGameType(room.gameType)}</p>
        </div>
        <CreditsBadge credits={credits} />
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Badge tone={room.status === "LIVE" ? "live" : "muted"}>
          {room.status}
        </Badge>
        <Badge tone="warning">{room.entryCredits} credits</Badge>
      </div>

      {!joined ? (
        <button
          type="button"
          onClick={onJoin}
          className="mt-4 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-[#05130a]"
        >
          {isJoining ? "Joining..." : joinLabel ?? "Join Room"}
        </button>
      ) : null}
    </div>
  );
}
