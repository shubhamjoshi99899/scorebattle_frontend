import { beforeEach, describe, expect, it } from "vitest";

import { useFiltersStore } from "@/store/ui/filters.store";

describe("filters.store", () => {
  beforeEach(() => {
    useFiltersStore.setState({
      matchFilter: "LIVE",
      seasonYear: 2026,
      teamFilter: null,
    });
  });

  it("updates filter values predictably", () => {
    useFiltersStore.getState().setMatchFilter("COMPLETED");
    useFiltersStore.getState().setSeasonYear(2024);
    useFiltersStore.getState().setTeamFilter("mi");

    expect(useFiltersStore.getState()).toMatchObject({
      matchFilter: "COMPLETED",
      seasonYear: 2024,
      teamFilter: "mi",
    });
  });
});
