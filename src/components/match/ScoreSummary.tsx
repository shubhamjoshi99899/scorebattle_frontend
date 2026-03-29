import { Badge } from "@/components/common/Badge";
import type { LiveScore } from "@/types/match";

type ScoreSummaryProps = {
  score: LiveScore | null;
};

export function ScoreSummary({ score }: ScoreSummaryProps) {
  if (!score) {
    return (
      <div className="card-surface rounded-2xl p-4 text-sm text-muted">
        Live score summary will appear here once data is available.
      </div>
    );
  }

  return (
    <div className="card-surface rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-text">Summary</h3>
          <p className="mt-1 text-sm text-muted">{score.summary ?? "No summary yet"}</p>
        </div>
        <Badge tone="info">{score.status ?? "LIVE"}</Badge>
      </div>

      <div className="mt-4 grid gap-3">
        {score.innings.map((inning, index) => (
          <div
            key={`${inning.battingTeam ?? "inning"}-${index}`}
            className="rounded-2xl bg-white/[0.03] px-4 py-3"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              {inning.battingTeam ?? `Innings ${index + 1}`}
            </p>
            <p className="mt-1 text-lg font-semibold text-text">
              {inning.runs ?? 0}/{inning.wickets ?? 0}
            </p>
            <p className="text-sm text-muted">{inning.overs ?? 0} overs</p>
          </div>
        ))}
      </div>
    </div>
  );
}
