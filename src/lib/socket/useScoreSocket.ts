"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { getSocketClient } from "@/lib/socket/client";
import type { LiveScore, ScoreUpdatePayload } from "@/types/match";
import { queryKeys } from "@/utils/queryKeys";

function normalizePayload(payload: ScoreUpdatePayload): LiveScore | null {
  const matchId =
    payload.matchId ?? payload.liveScore?.matchId ?? payload.score?.matchId ?? payload.match?.matchId;

  const source = payload.liveScore ?? payload.score;

  if (!matchId) return null;

  return {
    matchId,
    innings: Array.isArray(source?.innings) ? source.innings : [],
    summary: source?.summary ?? null,
    status: source?.status ?? null,
    lastEvent: source?.lastEvent ?? null,
    updatedAt: source?.updatedAt ?? null,
  };
}

export function useScoreSocket(
  matchId: string,
  onUpdate?: (score: LiveScore) => void,
) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!matchId) {
      return;
    }

    const socket = getSocketClient();
    if (!socket) return;

    const handleScoreUpdate = (payload: ScoreUpdatePayload) => {
      const normalized = normalizePayload(payload);
      if (!normalized || normalized.matchId !== matchId) {
        return;
      }

      queryClient.setQueryData<LiveScore | null>(
        queryKeys.matches.score(matchId),
        (previous) => ({
          matchId,
          innings:
            normalized.innings.length > 0
              ? normalized.innings
              : previous?.innings ?? [],
          summary: normalized.summary ?? previous?.summary ?? null,
          status: normalized.status ?? previous?.status ?? null,
          lastEvent: normalized.lastEvent ?? previous?.lastEvent ?? null,
          updatedAt: normalized.updatedAt ?? new Date().toISOString(),
        }),
      );
      queryClient.setQueryData(
        queryKeys.matches.summary(matchId),
        (previous:
          | {
              match: unknown;
              liveScore: LiveScore | null;
              scorecard: unknown;
              history: unknown;
              isLive: boolean;
              isCompleted: boolean;
              isStale: boolean;
              lastUpdated: string | null;
            }
          | undefined) =>
          previous
            ? {
                ...previous,
                liveScore: {
                  matchId,
                  innings:
                    normalized.innings.length > 0
                      ? normalized.innings
                      : previous.liveScore?.innings ?? [],
                  summary: normalized.summary ?? previous.liveScore?.summary ?? null,
                  status: normalized.status ?? previous.liveScore?.status ?? null,
                  lastEvent: normalized.lastEvent ?? previous.liveScore?.lastEvent ?? null,
                  updatedAt: normalized.updatedAt ?? new Date().toISOString(),
                },
                isLive: true,
                isStale: false,
                lastUpdated: normalized.updatedAt ?? new Date().toISOString(),
              }
            : previous,
      );
      onUpdate?.(normalized);
    };

    socket.on("score_update", handleScoreUpdate);

    return () => {
      socket.off("score_update", handleScoreUpdate);
    };
  }, [matchId, onUpdate, queryClient]);
}
