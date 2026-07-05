import { cn } from "@/lib/utils";
import { APPOINTMENT_STATUS_LABELS } from "@/lib/constants";

const STATUS_STYLES: Record<string, string> = {
  scheduled: "bg-namo-secondary/10 text-namo-secondary border-namo-secondary/30",
  arrived: "bg-namo-warning/10 text-namo-warning border-namo-warning/30",
  in_progress: "bg-namo-primary/10 text-namo-primary border-namo-primary/30",
  completed: "bg-namo-accent/10 text-namo-accent border-namo-accent/30",
  no_show: "bg-namo-danger/10 text-namo-danger border-namo-danger/30",
  cancelled: "bg-namo-neutral-mid/10 text-namo-neutral-mid border-namo-neutral-mid/30",
};

export function AppointmentStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("status-badge border", STATUS_STYLES[status])}>
      {APPOINTMENT_STATUS_LABELS[status] ?? status}
    </span>
  );
}
