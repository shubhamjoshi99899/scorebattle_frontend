"use client";

import { useMemo } from "react";

import { useAppUiStore } from "@/store/ui/appUi.store";
import type { Scorecard } from "@/types/match";

type ScorecardTabsProps = {
  matchId: string;
  scorecard: Scorecard | null;
};

export function ScorecardTabs({ matchId, scorecard }: ScorecardTabsProps) {
  const selectedTab = useAppUiStore(
    (state) => state.scorecardTabs[matchId] ?? "batting",
  );
  const setScorecardTab = useAppUiStore((state) => state.setScorecardTab);

  const rows = useMemo(() => {
    if (!scorecard) return [];
    return selectedTab === "batting" ? scorecard.batting : scorecard.bowling;
  }, [scorecard, selectedTab]);

  return (
    <div className="card-surface rounded-2xl p-4">
      <div className="flex gap-2">
        {(["batting", "bowling"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setScorecardTab(matchId, tab)}
            className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition duration-200 ${
              selectedTab === tab
                ? "bg-accent text-[#05130a]"
                : "border border-border bg-elevated text-muted"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {rows.length > 0 ? (
          rows.map((row, index) => (
            <div
              key={`${selectedTab}-${row.player ?? "row"}-${index}`}
              className="grid grid-cols-[1.2fr,0.8fr] items-center rounded-2xl bg-white/[0.03] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-text">{row.player ?? "Unknown"}</p>
              </div>
              <div className="text-right text-muted">
                {selectedTab === "batting" ? (
                  <p>
                    {(row as Scorecard["batting"][number]).runs ?? 0} ({(row as Scorecard["batting"][number]).balls ?? 0})
                  </p>
                ) : (
                  <p>
                    {(row as Scorecard["bowling"][number]).wickets ?? 0}/{(row as Scorecard["bowling"][number]).runs ?? 0}
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-2xl bg-white/[0.03] px-4 py-3 text-sm text-muted">
            Scorecard data is not available yet.
          </p>
        )}
      </div>
    </div>
  );
}
