import { cn } from "@/lib/utils";
import { LAB_PRIORITY_LABELS } from "@/lib/constants";

const PRIORITY_STYLES: Record<string, string> = {
  routine: "bg-namo-secondary/10 text-namo-secondary border-namo-secondary/30",
  urgent: "bg-namo-warning/10 text-namo-warning border-namo-warning/30",
  stat: "bg-namo-danger/10 text-namo-danger border-namo-danger/30",
};

export function LabPriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={cn("status-badge border", PRIORITY_STYLES[priority])}>
      {LAB_PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}
