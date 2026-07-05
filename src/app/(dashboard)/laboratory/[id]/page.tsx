import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLabRequestDetail } from "@/lib/actions/laboratory";
import { getSessionUser } from "@/lib/supabase/session";
import { LabPriorityBadge } from "@/components/laboratory/lab-priority-badge";
import { LabStatusBadge } from "@/components/laboratory/lab-status-badge";
import { LabResultForm } from "@/components/laboratory/lab-result-form";
import { calculateAge, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Lab Request — NAMO HMS" };

export default async function LabRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, user] = await Promise.all([getLabRequestDetail(id), getSessionUser()]);

  if (!detail || !detail.patient) notFound();

  const { request, patient, requestedByName, items } = detail;
  const canEnterResults = user && ["super_admin", "lab_technician"].includes(user.role);
  const readOnly = !canEnterResults || !["pending", "in_progress"].includes(request.status);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-namo-neutral-dark">
            {patient.first_name} {patient.last_name}
          </h1>
          <p className="text-sm text-namo-neutral-mid">
            {patient.patient_number} · {calculateAge(patient.date_of_birth)} yrs · {patient.gender} · Requested by
            Dr. {requestedByName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LabPriorityBadge priority={request.priority} />
          <LabStatusBadge status={request.status} />
        </div>
      </div>

      {request.notes && (
        <div className="rounded-card border border-namo-border bg-namo-card p-4 text-sm">
          <p className="mb-1 text-xs font-medium text-namo-neutral-mid">Clinical Notes</p>
          <p className="text-namo-neutral-dark">{request.notes}</p>
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-card border border-namo-border bg-namo-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-namo-neutral-dark">{item.test?.name ?? "Unknown test"}</p>
                <p className="text-xs text-namo-neutral-mid">{item.test?.category}</p>
              </div>
              <LabStatusBadge status={item.status} />
            </div>

            {item.status === "completed" || readOnly ? (
              <dl className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-namo-neutral-mid">Result</dt>
                  <dd className="text-namo-neutral-dark">{item.result ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-namo-neutral-mid">Unit</dt>
                  <dd className="text-namo-neutral-dark">{item.unit ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-namo-neutral-mid">Reference Range</dt>
                  <dd className="text-namo-neutral-dark">{item.reference_range ?? "—"}</dd>
                </div>
              </dl>
            ) : (
              <LabResultForm
                itemId={item.id}
                requestId={request.id}
                initialResult={{ result: item.result, unit: item.unit, reference_range: item.reference_range }}
              />
            )}
          </div>
        ))}
      </div>

      {request.completed_at && (
        <p className="text-xs text-namo-neutral-mid">Completed {formatDateTime(request.completed_at)}</p>
      )}
    </div>
  );
}
