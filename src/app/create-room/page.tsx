"use client";

import type { Route } from "next";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AuthRequiredCard } from "@/components/auth/AuthRequiredCard";
import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useCreateRoom } from "@/hooks/mutations/useCreateRoom";
import { useMatches } from "@/hooks/queries/useMatches";
import { type Match } from "@/types/match";
import { type GameType, type PredictionMode } from "@/types/room";

const mockMatches: Match[] = [
  { id: "ipl-001", matchId: "ipl-001", teamA: { short: "MI", name: "Mumbai Indians" }, teamB: { short: "CSK", name: "Chennai Super Kings" }, status: "LIVE" },
  { id: "ipl-002", matchId: "ipl-002", teamA: { short: "RCB", name: "Royal Challengers Bengaluru" }, teamB: { short: "KKR", name: "Kolkata Knight Riders" }, status: "LIVE" },
  { id: "ipl-003", matchId: "ipl-003", teamA: { short: "GT", name: "Gujarat Titans" }, teamB: { short: "SRH", name: "Sunrisers Hyderabad" }, status: "UPCOMING" },
];

export default function CreateRoomPage() {
  const router = useRouter();
  const session = useAuthSession();
  const matchesQuery = useMatches();
  const createRoomMutation = useCreateRoom();
  const [matchId, setMatchId] = useState("ipl-001");
  const [gameType, setGameType] = useState<GameType>("FINAL_SCORE");
  const [entryCredits, setEntryCredits] = useState(25);
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [predictionMode, setPredictionMode] = useState<PredictionMode>("RANGE");
  const serverMatches = matchesQuery.data ?? [];
  const matches = serverMatches.length > 0 ? serverMatches : mockMatches;
  const resolvedMatchId =
    matches.find((match) => match.matchId === matchId)?.matchId ?? matches[0]?.matchId ?? "";

  const selectedMatch = useMemo(
    () => matches.find((match) => match.matchId === resolvedMatchId) ?? matches[0],
    [matches, resolvedMatchId],
  );

  if (matchesQuery.isLoading && serverMatches.length === 0) {
    return (
      <main className="space-y-5">
        <SectionHeader
          title="Create Room"
          subtitle="Quick setup, minimal friction, ready for live play."
        />
        <Skeleton className="h-[420px] rounded-2xl" />
      </main>
    );
  }

  if (!selectedMatch) {
    return (
      <main>
        <EmptyState
          title="No matches available"
          description="Create room is waiting for match fixtures to be available."
        />
      </main>
    );
  }

  if (!session) {
    return (
      <main>
        <AuthRequiredCard
          title="Create rooms with your account"
          description="Sign in with Google to host prediction rooms and invite your friends."
          nextPath="/create-room"
        />
      </main>
    );
  }

  if (!session.user.setupComplete) {
    return (
      <main>
        <AuthRequiredCard
          title="Finish setup to create rooms"
          description="Pick your squad and complete your profile before hosting a room."
          nextPath="/auth/setup?next=/create-room"
        />
      </main>
    );
  }

  return (
    <main className="space-y-5">
      <SectionHeader
        title="Create Room"
        subtitle="Quick setup, minimal friction, ready for live play."
      />

      <div className="card-elevated rounded-2xl p-5">
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="mb-2 block text-muted">Match</span>
            <select
              value={resolvedMatchId}
              onChange={(event) => setMatchId(event.target.value)}
              className="w-full rounded-2xl border border-border bg-elevated px-4 py-3 text-text outline-none"
            >
              {matches.map((match) => (
                <option key={match.matchId} value={match.matchId}>
                  {match.teamA?.short} vs {match.teamB?.short}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-2 block text-muted">Game type</span>
            <select
              value={gameType}
              onChange={(event) => setGameType(event.target.value as GameType)}
              className="w-full rounded-2xl border border-border bg-elevated px-4 py-3 text-text outline-none"
            >
              <option value="FINAL_SCORE">Final Score</option>
              <option value="WICKETS">Wickets</option>
              <option value="LAST_DIGIT">Last Digit</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm">
              <span className="mb-2 block text-muted">Entry credits</span>
              <input
                value={entryCredits}
                min={10}
                step={5}
                type="number"
                onChange={(event) => setEntryCredits(Number(event.target.value))}
                className="w-full rounded-2xl border border-border bg-elevated px-4 py-3 text-text outline-none"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-2 block text-muted">Max players</span>
              <input
                value={maxPlayers}
                min={2}
                max={20}
                type="number"
                onChange={(event) => setMaxPlayers(Number(event.target.value))}
                className="w-full rounded-2xl border border-border bg-elevated px-4 py-3 text-text outline-none"
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-2 block text-muted">Prediction mode</span>
            <select
              value={predictionMode}
              onChange={(event) => setPredictionMode(event.target.value as PredictionMode)}
              className="w-full rounded-2xl border border-border bg-elevated px-4 py-3 text-text outline-none"
            >
              <option value="RANGE">Range</option>
              <option value="STANDARD">Standard</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            createRoomMutation.mutate(
              {
                matchId: resolvedMatchId,
                matchLabel: `${selectedMatch.teamA?.short} vs ${selectedMatch.teamB?.short}`,
                gameType,
                entryCredits,
                maxPlayers,
                predictionMode,
              },
              {
                onSuccess: (room) => {
                  router.push(`/room/${room.id}` as Route);
                },
              },
            );
          }}
          className="mt-6 w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-[#05130a]"
        >
          {createRoomMutation.isPending ? "Creating..." : "Create room"}
        </button>
      </div>
    </main>
  );
}
