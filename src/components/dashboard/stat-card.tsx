import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { NavIcon } from "@/components/layout/nav-icon";
import type { MetricCard } from "@/types";

const TONE_STYLES: Record<NonNullable<MetricCard["tone"]>, string> = {
  primary: "bg-namo-primary/10 text-namo-primary",
  accent: "bg-namo-accent/10 text-namo-accent",
  warning: "bg-namo-warning/10 text-namo-warning",
  danger: "bg-namo-danger/10 text-namo-danger",
};

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };

export function StatCard({ label, value, delta, trend, icon, tone = "primary" }: MetricCard) {
  const TrendIcon = trend ? TREND_ICON[trend] : null;

  return (
    <div className="rounded-card border border-namo-border bg-namo-card p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-namo-neutral-mid">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-namo-neutral-dark">{value}</p>
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-card", TONE_STYLES[tone])}>
          <NavIcon name={icon} className="h-4.5 w-4.5" />
        </div>
      </div>
      {delta && TrendIcon && (
        <div
          className={cn(
            "mt-2.5 flex items-center gap-1 text-xs font-medium",
            trend === "up" && "text-namo-accent",
            trend === "down" && "text-namo-danger",
            trend === "flat" && "text-namo-neutral-mid",
          )}
        >
          <TrendIcon className="h-3.5 w-3.5" />
          {delta}
        </div>
      )}
    </div>
  );
}
