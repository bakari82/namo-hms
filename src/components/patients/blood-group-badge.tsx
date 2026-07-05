import { Droplet } from "lucide-react";
import { cn } from "@/lib/utils";

export function BloodGroupBadge({ bloodGroup }: { bloodGroup: string | null }) {
  if (!bloodGroup) {
    return (
      <span className="status-badge border border-namo-border bg-namo-surface text-namo-neutral-mid">
        Blood group unknown
      </span>
    );
  }

  return (
    <span
      className={cn(
        "status-badge border border-namo-danger/30 bg-namo-danger/10 text-namo-danger",
      )}
    >
      <Droplet className="h-3 w-3" />
      {bloodGroup}
    </span>
  );
}
