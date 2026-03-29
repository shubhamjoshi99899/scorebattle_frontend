"use client";

import { useParams } from "next/navigation";

import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { InvitePanel } from "@/components/room/InvitePanel";
import { PredictionGrid } from "@/components/room/PredictionGrid";
import { ResultCard } from "@/components/room/ResultCard";
import { RoomHeader } from "@/components/room/RoomHeader";
import { RoomLeaderboard } from "@/components/room/RoomLeaderboard";
import { useCreatePrediction } from "@/hooks/mutations/useCreatePrediction";
import { useJoinRoom } from "@/hooks/mutations/useJoinRoom";
import { useLiveScore, useMatch } from "@/hooks/queries/useMatches";
import { useProfile } from "@/hooks/queries/useProfile";
import { useRoom } from "@/hooks/queries/useRooms";
import { useScoreSocket } from "@/lib/socket/useScoreSocket";

function RoomPageSkeleton() {
  return (
    <main className="space-y-5">
      <Skeleton className="h-40 rounded-2xl" />
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-36 rounded-2xl" />
      <Skeleton className="h-52 rounded-2xl" />
    </main>
  );
}

export default function RoomDetailPage() {
  const params = useParams<{ roomId: string }>();
  const roomId = params.roomId;
  const roomQuery = useRoom(roomId);
  const profileQuery = useProfile("u-me");
  const joinRoomMutation = useJoinRoom();
  const predictionMutation = useCreatePrediction();

  const matchId = roomQuery.data?.matchId ?? "";
  const matchQuery = useMatch(matchId);
  const scoreQuery = useLiveScore(matchId);

  useScoreSocket(matchId);

  if (roomQuery.isLoading) {
    return <RoomPageSkeleton />;
  }

  if (roomQuery.isError || !roomQuery.data) {
    return (
      <main>
        <EmptyState
          title="Room not found"
          description="This prediction room is unavailable or may have expired."
        />
      </main>
    );
  }

  const room = roomQuery.data;
  const match = matchQuery.data ?? null;
  const score = scoreQuery.data ?? null;
  const profile = profileQuery.data;
  const roomUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/room/${room.id}`
      : `/room/${room.id}`;
  const joined = room.participants.some((participant) => participant.id === profile?.id);
  const matchBannerText =
    score?.summary ??
    `${match?.teamA?.short ?? "A"} vs ${match?.teamB?.short ?? "B"} live updates will appear here.`;
  const participantItems = room.participants.map((participant) => participant.name);

  return (
    <main className="space-y-5">
      <RoomHeader
        room={room}
        credits={profile?.credits ?? 0}
        joined={joined}
        isJoining={joinRoomMutation.isPending}
        onJoin={() => joinRoomMutation.mutate({ roomId: room.id })}
      />

      <section className="card-surface rounded-2xl p-4">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Match banner</p>
        <h2 className="mt-2 text-lg font-semibold text-text">{room.matchLabel}</h2>
        <p className="mt-1 text-sm text-muted">{matchBannerText}</p>
      </section>

      <InvitePanel roomCode={room.code} roomUrl={roomUrl} matchLabel={room.matchLabel} />

      <section className="card-surface rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-text">Participants</h3>
        <div className="mt-4 space-y-2">
          {participantItems.map((participant) => (
            <div
              key={participant}
              className="rounded-2xl bg-white/[0.03] px-4 py-3 text-sm text-text"
            >
              {participant}
            </div>
          ))}
        </div>
      </section>

      <PredictionGrid
        room={room}
        currentUserId={profile?.id ?? "u-me"}
        isSubmitting={predictionMutation.isPending}
        onSubmit={(value) =>
          predictionMutation.mutate({
            roomId: room.id,
            userId: profile?.id ?? "u-me",
            userName: profile?.name ?? "You",
            value,
          })
        }
      />

      <RoomLeaderboard
        entries={room.leaderboard}
        currentUserId={profile?.id ?? "u-me"}
      />

      {room.status === "COMPLETED" ? (
        <ResultCard result={room.result} />
      ) : (
        <EmptyState
          title="Result pending"
          description="The room outcome will appear here once the game is settled."
        />
      )}
    </main>
  );
}
