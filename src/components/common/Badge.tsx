type BadgeProps = {
  children: React.ReactNode;
  tone?: "live" | "muted" | "info" | "warning" | "danger";
};

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  live: "bg-accent/12 text-accent ring-1 ring-inset ring-accent/20",
  muted: "bg-white/[0.05] text-muted ring-1 ring-inset ring-white/[0.08]",
  info: "bg-info/12 text-info ring-1 ring-inset ring-info/20",
  warning: "bg-warning/12 text-warning ring-1 ring-inset ring-warning/20",
  danger: "bg-danger/12 text-danger ring-1 ring-inset ring-danger/20",
};

export function Badge({ children, tone = "muted" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
