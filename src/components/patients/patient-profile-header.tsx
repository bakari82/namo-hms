import { UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BloodGroupBadge } from "@/components/patients/blood-group-badge";
import { AllergyAlert } from "@/components/patients/allergy-alert";
import { calculateAge, formatDate } from "@/lib/utils";
import type { PatientRow } from "@/types/database";

export function PatientProfileHeader({ patient }: { patient: PatientRow }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-4 rounded-card border border-namo-border bg-namo-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-card bg-namo-surface">
            {patient.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={patient.photo_url}
                alt={`${patient.first_name} ${patient.last_name}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-8 w-8 text-namo-neutral-mid" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold text-namo-neutral-dark">
              {patient.first_name} {patient.last_name}
            </h1>
            <p className="font-mono text-xs text-namo-neutral-mid">{patient.patient_number}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge variant="outline">
                {calculateAge(patient.date_of_birth)} yrs · {patient.gender}
              </Badge>
              <BloodGroupBadge bloodGroup={patient.blood_group} />
              {patient.phone && <Badge variant="outline">{patient.phone}</Badge>}
            </div>
          </div>
        </div>
        <div className="text-sm text-namo-neutral-mid sm:text-right">
          <p>Registered {formatDate(patient.registration_date)}</p>
          {patient.nhif_number && <p>NHIF: {patient.nhif_number}</p>}
          {patient.sha_number && <p>SHA: {patient.sha_number}</p>}
        </div>
      </div>

      <AllergyAlert allergies={patient.allergies} />
    </div>
  );
}
