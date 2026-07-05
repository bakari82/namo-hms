import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import type { listOpdQueue } from "@/lib/actions/clinical";

type QueueItem = Awaited<ReturnType<typeof listOpdQueue>>[number];

export function OpdQueueList({ queue }: { queue: QueueItem[] }) {
  if (queue.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-namo-border bg-namo-surface p-10 text-center">
        <p className="text-sm text-namo-neutral-mid">No active OPD visits right now.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
      <ul className="divide-y divide-namo-border">
        {queue.map((visit) => (
          <li key={visit.id}>
            <Link
              href={`/clinical/opd/${visit.id}`}
              className="flex items-center gap-4 px-4 py-3 hover:bg-namo-surface"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-namo-neutral-dark">
                  {visit.patient ? `${visit.patient.first_name} ${visit.patient.last_name}` : "Unknown patient"}
                </p>
                <p className="truncate font-mono text-xs text-namo-neutral-mid">
                  {visit.patient?.patient_number} · {visit.chief_complaint ?? "No chief complaint recorded"}
                </p>
              </div>
              <div
                className="flex items-center gap-1.5 text-xs"
                title={visit.hasVitals ? "Vitals recorded" : "Vitals pending"}
              >
                {visit.hasVitals ? (
                  <CheckCircle2 className="h-4 w-4 text-namo-accent" />
                ) : (
                  <Circle className="h-4 w-4 text-namo-warning" />
                )}
                <span className={visit.hasVitals ? "text-namo-accent" : "text-namo-warning"}>
                  {visit.hasVitals ? "Vitals done" : "Vitals pending"}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
