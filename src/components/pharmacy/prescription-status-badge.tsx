import { cn } from "@/lib/utils";
import { PRESCRIPTION_STATUS_LABELS } from "@/lib/constants";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-namo-warning/10 text-namo-warning border-namo-warning/30",
  partially_dispensed: "bg-namo-primary/10 text-namo-primary border-namo-primary/30",
  dispensed: "bg-namo-accent/10 text-namo-accent border-namo-accent/30",
  cancelled: "bg-namo-neutral-mid/10 text-namo-neutral-mid border-namo-neutral-mid/30",
};

export function PrescriptionStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("status-badge border", STATUS_STYLES[status])}>
      {PRESCRIPTION_STATUS_LABELS[status] ?? status}
    </span>
  );
}
