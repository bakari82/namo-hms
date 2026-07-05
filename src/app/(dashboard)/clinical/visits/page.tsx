import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { listVisitRecords } from "@/lib/actions/clinical";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Visit Records — NAMO HMS" };

export default async function VisitRecordsPage() {
  const visits = await listVisitRecords();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Visit Records</h1>
        <p className="text-sm text-namo-neutral-mid">{visits.length} most recent visits</p>
      </div>

      {visits.length === 0 ? (
        <div className="rounded-card border border-dashed border-namo-border bg-namo-surface p-10 text-center">
          <p className="text-sm text-namo-neutral-mid">No visits recorded yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
          <ul className="divide-y divide-namo-border">
            {visits.map((visit) => (
              <li key={visit.id}>
                <Link
                  href={`/clinical/opd/${visit.id}`}
                  className="flex items-center gap-4 px-4 py-3 hover:bg-namo-surface"
                >
                  <div className="w-36 shrink-0 text-xs text-namo-neutral-mid">
                    {formatDateTime(visit.visit_date)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-namo-neutral-dark">
                      {visit.patient ? `${visit.patient.first_name} ${visit.patient.last_name}` : "Unknown patient"}
                    </p>
                    <p className="truncate text-xs text-namo-neutral-mid">
                      Dr. {visit.doctorName} · {visit.diagnosis ?? visit.chief_complaint ?? "No summary"}
                    </p>
                  </div>
                  <Badge variant="outline">{visit.visit_type.toUpperCase()}</Badge>
                  <Badge variant={visit.status === "completed" ? "default" : "outline"}>{visit.status}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
