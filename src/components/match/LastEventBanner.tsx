import { Badge } from "@/components/common/Badge";
import type { MatchEvent } from "@/types/match";

type LastEventBannerProps = {
  event?: MatchEvent | null;
};

export function LastEventBanner({ event }: LastEventBannerProps) {
  const type = (event?.type ?? "").toUpperCase();
  const tone =
    type === "WICKET"
      ? "danger"
      : type === "SIX"
        ? "warning"
        : type === "FOUR"
          ? "info"
          : "muted";

  const label =
    type === "WICKET"
      ? "WICKET!"
      : type === "SIX"
        ? "SIX"
        : type === "FOUR"
          ? "FOUR"
          : "Latest Event";

  return (
    <div className="card-surface rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3">
        <Badge tone={tone}>{label}</Badge>
        <p className="text-xs text-muted">{event?.player ?? "Waiting for play"}</p>
      </div>
    </div>
  );
}
