import type { Metadata } from "next";
import { PatientForm } from "@/components/patients/patient-form";

export const metadata: Metadata = { title: "Register Patient — NAMO HMS" };

export default function RegisterPatientPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Register Patient</h1>
        <p className="text-sm text-namo-neutral-mid">
          A patient number is assigned automatically once the record is saved.
        </p>
      </div>
      <PatientForm />
    </div>
  );
}
