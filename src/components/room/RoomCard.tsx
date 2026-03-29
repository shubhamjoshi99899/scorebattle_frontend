import type { Route } from "next";
import Link from "next/link";

import { Badge } from "@/components/common/Badge";
import type { Room } from "@/types/room";
import { formatRoomPot } from "@/utils/format";
import { formatGameType } from "@/utils/prediction";

export function RoomCard({ room }: { room: Room }) {
  const tone =
    room.status === "LIVE"
      ? "live"
      : room.status === "COMPLETED"
        ? "info"
        : room.status === "LOCKED"
          ? "warning"
          : "muted";

  return (
    <Link href={`/room/${room.id}` as Route} className="card-surface block rounded-2xl p-4 transition duration-200 hover:scale-[1.01]" prefetch>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text">{room.matchLabel}</p>
          <p className="mt-1 text-xs text-muted">{formatGameType(room.gameType)}</p>
        </div>
        <Badge tone={tone}>{room.status}</Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-white/[0.03] px-3 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Entry</p>
          <p className="mt-1 font-semibold text-text">{room.entryCredits} credits</p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] px-3 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Pot</p>
          <p className="mt-1 font-semibold text-text">{formatRoomPot(room.potSize)}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>
          {room.participants.length}/{room.maxPlayers} players
        </span>
        <span>Open room</span>
      </div>
    </Link>
  );
}
