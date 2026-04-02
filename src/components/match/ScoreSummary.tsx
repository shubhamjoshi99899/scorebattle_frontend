import { Badge } from "@/components/common/Badge";
import type { LiveScore, Match } from "@/types/match";

type ScoreSummaryProps = {
  match?: Match | null;
  score: LiveScore | null;
};

export function ScoreSummary({ match, score }: ScoreSummaryProps) {
  const innings = score?.innings?.length ? score.innings : (match?.innings ?? []);
  const summary = score?.summary ?? match?.scoreSummary ?? "No summary yet";
  const badge = score?.status ?? match?.status ?? "LIVE";

  if (!score && innings.length === 0 && !match?.scoreSummary) {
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
          <p className="mt-1 text-sm text-muted">{summary}</p>
        </div>
        <Badge tone="info">{badge}</Badge>
      </div>

      <div className="mt-4 grid gap-3">
        {innings.map((inning, index) => (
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
