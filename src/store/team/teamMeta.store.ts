"use client";

import { create } from "zustand";

import type { TeamMeta } from "@/types/api/matches";
import type { TeamInfoDto } from "@/types/api/matches";

function normalizeKey(value?: string | null) {
  return (value ?? "").trim().toLowerCase();
}

type TeamMetaState = {
  bySlug: Record<string, TeamInfoDto>;
  byName: Record<string, TeamInfoDto>;
  hydrateTeams: (teams: TeamInfoDto[]) => void;
  upsertTeam: (team: TeamInfoDto) => void;
};

function toMaps(teams: TeamInfoDto[]) {
  return teams.reduce<Pick<TeamMetaState, "bySlug" | "byName">>(
    (accumulator, team) => {
      const slug = normalizeKey(team.slug);
      const name = normalizeKey(team.name);
      const shortName = normalizeKey(team.shortName);

      if (slug) {
        accumulator.bySlug[slug] = team;
      }

      if (name) {
        accumulator.byName[name] = team;
      }

      if (shortName) {
        accumulator.byName[shortName] = team;
      }

      return accumulator;
    },
    { bySlug: {}, byName: {} },
  );
}

export const useTeamMetaStore = create<TeamMetaState>((set) => ({
  bySlug: {},
  byName: {},
  hydrateTeams: (teams) =>
    set(() => {
      const next = toMaps(teams);
      return next;
    }),
  upsertTeam: (team) =>
    set((state) => {
      const nextBySlug = { ...state.bySlug };
      const nextByName = { ...state.byName };
      const slug = normalizeKey(team.slug);
      const name = normalizeKey(team.name);
      const shortName = normalizeKey(team.shortName);

      if (slug) {
        nextBySlug[slug] = team;
      }

      if (name) {
        nextByName[name] = team;
      }

      if (shortName) {
        nextByName[shortName] = team;
      }

      return {
        bySlug: nextBySlug,
        byName: nextByName,
      };
    }),
}));

export function useGlobalTeamMeta(team?: TeamMeta | TeamInfoDto | null) {
  const slug = normalizeKey(team?.slug);
  const short = team && "short" in team ? team.short : undefined;
  const name = normalizeKey(team?.name ?? team?.shortName ?? short);

  return useTeamMetaStore((state) => {
    if (slug && state.bySlug[slug]) {
      return state.bySlug[slug];
    }

    if (name && state.byName[name]) {
      return state.byName[name];
    }

    return null;
  });
}

export function useGlobalTeamMetaBySlug(slug?: string | null) {
  const normalized = normalizeKey(slug);
  return useTeamMetaStore((state) => (normalized ? state.bySlug[normalized] ?? null : null));
}
