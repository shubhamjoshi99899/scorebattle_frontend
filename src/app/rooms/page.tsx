"use client";

import Link from "next/link";

import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { RoomCard } from "@/components/room/RoomCard";
import { useRooms } from "@/hooks/queries/useRooms";
import { groupRoomsByMatch } from "@/utils/group";

export default function RoomsPage() {
  const roomsQuery = useRooms();
  const grouped = groupRoomsByMatch(roomsQuery.data ?? []);

  return (
    <main className="space-y-5">
      <SectionHeader
        title="Prediction Rooms"
        subtitle="Join an open room or create your own game."
        rightSlot={
          <Link
            href="/create-room"
            prefetch
            className="rounded-full bg-accent px-3 py-2 text-xs font-semibold text-[#05130a]"
          >
            Create Room
          </Link>
        }
      />

      {roomsQuery.isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : null}

      {roomsQuery.isError ? (
        <EmptyState
          title="Rooms unavailable"
          description="Prediction rooms could not be loaded right now."
          ctaHref="/create-room"
          ctaLabel="Create Room"
        />
      ) : null}

      {!roomsQuery.isLoading && !roomsQuery.isError && (roomsQuery.data ?? []).length > 0 ? (
        Object.entries(grouped).map(([matchLabel, matchRooms]) => (
          <section key={matchLabel} className="space-y-3">
            <SectionHeader title={matchLabel} />
            <div className="grid gap-4">
              {matchRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          </section>
        ))
      ) : null}

      {!roomsQuery.isLoading && !roomsQuery.isError && (roomsQuery.data ?? []).length === 0 ? (
        <EmptyState
          title="No rooms available"
          description="Create the first room and invite friends."
          ctaHref="/create-room"
          ctaLabel="Create Room"
        />
      ) : null}
    </main>
  );
}
