"use client";

import { useEffect } from "react";

import { useTeams } from "@/hooks/queries/useTeams";
import { useTeamMetaStore } from "@/store/team/teamMeta.store";

export function TeamsStoreBootstrap() {
  const teamsQuery = useTeams();
  const hydrateTeams = useTeamMetaStore((state) => state.hydrateTeams);

  useEffect(() => {
    if (!teamsQuery.data?.length) {
      return;
    }

    // Team metadata is intentionally cached in a small client store so logos and
    // canonical slugs stay reusable across match, rank, and team surfaces.
    hydrateTeams(teamsQuery.data);
  }, [hydrateTeams, teamsQuery.data]);

  return null;
}
