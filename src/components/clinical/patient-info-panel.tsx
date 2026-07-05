import Link from "next/link";
import { UserRound } from "lucide-react";
import { BloodGroupBadge } from "@/components/patients/blood-group-badge";
import { AllergyAlert } from "@/components/patients/allergy-alert";
import { VitalsForm } from "@/components/clinical/vitals-form";
import { VitalsDisplay } from "@/components/clinical/vitals-display";
import { calculateAge, formatDate } from "@/lib/utils";
import type { PatientRow, VitalsRow } from "@/types/database";

type PreviousVisit = {
  id: string;
  visit_date: string;
  chief_complaint: string | null;
  diagnosis: string | null;
  status: string;
};

export function PatientInfoPanel({
  patient,
  visitId,
  latestVitals,
  previousVisits,
  readOnly = false,
}: {
  patient: PatientRow;
  visitId: string;
  latestVitals: VitalsRow | null;
  previousVisits: PreviousVisit[];
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-card border border-namo-border bg-namo-card p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-card bg-namo-surface">
            {patient.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={patient.photo_url}
                alt={`${patient.first_name} ${patient.last_name}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-6 w-6 text-namo-neutral-mid" />
            )}
          </div>
          <div className="min-w-0">
            <Link href={`/patients/${patient.id}`} className="truncate text-sm font-semibold hover:underline">
              {patient.first_name} {patient.last_name}
            </Link>
            <p className="font-mono text-xs text-namo-neutral-mid">{patient.patient_number}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="status-badge border border-namo-border bg-namo-surface text-namo-neutral-mid">
            {calculateAge(patient.date_of_birth)} yrs · {patient.gender}
          </span>
          <BloodGroupBadge bloodGroup={patient.blood_group} />
        </div>
      </div>

      <AllergyAlert allergies={patient.allergies} />

      <div className="rounded-card border border-namo-border bg-namo-card p-4">
        <h3 className="mb-2 text-sm font-semibold text-namo-neutral-dark">Vitals</h3>
        {latestVitals ? (
          <VitalsDisplay vitals={latestVitals} />
        ) : readOnly ? (
          <p className="text-xs text-namo-neutral-mid">No vitals recorded.</p>
        ) : (
          <VitalsForm visitId={visitId} patientId={patient.id} />
        )}
      </div>

      <div className="rounded-card border border-namo-border bg-namo-card p-4">
        <h3 className="mb-2 text-sm font-semibold text-namo-neutral-dark">Previous Visits</h3>
        {previousVisits.length === 0 ? (
          <p className="text-xs text-namo-neutral-mid">No previous visits on record.</p>
        ) : (
          <ul className="space-y-2">
            {previousVisits.map((visit) => (
              <li key={visit.id} className="text-xs">
                <Link href={`/clinical/visits/${visit.id}`} className="block hover:underline">
                  <span className="font-medium text-namo-neutral-dark">{formatDate(visit.visit_date)}</span>
                  <span className="ml-1.5 text-namo-neutral-mid">
                    {visit.diagnosis ?? visit.chief_complaint ?? "No summary"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
