"use client";

import { Button } from "@/components/ui/button";
import { PatientPicker } from "@/components/appointments/patient-picker";
import { startWalkInVisit } from "@/lib/actions/clinical";

export function StartVisitForm() {
  return (
    <form
      action={async (formData) => {
        const patientId = formData.get("patient_id");
        if (typeof patientId === "string" && patientId) {
          await startWalkInVisit(patientId);
        }
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-start"
    >
      <div className="flex-1">
        <PatientPicker />
      </div>
      <Button type="submit">Start OPD Visit</Button>
    </form>
  );
}
