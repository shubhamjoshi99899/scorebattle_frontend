import type { RoomResult } from "@/types/room";

export function ResultCard({ result }: { result?: RoomResult | null }) {
  if (!result) return null;

  return (
    <div className="card-elevated rounded-2xl p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-warning">
        Result
      </p>
      <h3 className="mt-2 text-xl font-semibold text-text">
        {result.finalOutcome ?? "Result pending"}
      </h3>
      <div className="mt-4 grid gap-3">
        <div className="rounded-2xl bg-white/[0.03] px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Winner</p>
          <p className="mt-1 font-semibold text-text">{result.winnerName ?? "--"}</p>
        </div>
        <div className="rounded-2xl bg-white/[0.03] px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Credits Won</p>
          <p className="mt-1 font-semibold text-text">{result.creditsWon ?? 0}</p>
        </div>
      </div>
    </div>
  );
}
