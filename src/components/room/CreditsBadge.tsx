type CreditsBadgeProps = {
  credits: number;
};

export function CreditsBadge({ credits }: CreditsBadgeProps) {
  return (
    <div className="rounded-full border border-border bg-elevated px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-warning">
      {credits} credits
    </div>
  );
}
