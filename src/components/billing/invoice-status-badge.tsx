import { cn } from "@/lib/utils";
import { PAYMENT_STATUS_LABELS } from "@/lib/constants";

const STATUS_STYLES: Record<string, string> = {
  unpaid: "bg-namo-danger/10 text-namo-danger border-namo-danger/30",
  partial: "bg-namo-warning/10 text-namo-warning border-namo-warning/30",
  paid: "bg-namo-accent/10 text-namo-accent border-namo-accent/30",
  waived: "bg-namo-neutral-mid/10 text-namo-neutral-mid border-namo-neutral-mid/30",
};

export function InvoiceStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("status-badge border", STATUS_STYLES[status])}>
      {PAYMENT_STATUS_LABELS[status] ?? status}
    </span>
  );
}
