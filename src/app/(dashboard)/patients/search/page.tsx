import type { Metadata } from "next";
import { PatientSearchResults } from "@/components/patients/patient-search-results";

export const metadata: Metadata = { title: "Search Patients — NAMO HMS" };

export default function PatientSearchPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Search Patients</h1>
        <p className="text-sm text-namo-neutral-mid">
          Find a patient instantly to open their record.
        </p>
      </div>
      <PatientSearchResults />
    </div>
  );
}
