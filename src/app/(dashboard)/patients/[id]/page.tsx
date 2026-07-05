import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPatientById } from "@/lib/actions/patients";
import { PatientProfileHeader } from "@/components/patients/patient-profile-header";
import { PatientTabs } from "@/components/patients/patient-tabs";
import { PrintSummaryButton } from "@/components/patients/print-summary-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const patient = await getPatientById(id);
  return { title: patient ? `${patient.first_name} ${patient.last_name} — NAMO HMS` : "Patient — NAMO HMS" };
}

export default async function PatientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patient = await getPatientById(id);

  if (!patient) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="sr-only">Patient profile</h1>
        <div />
        <PrintSummaryButton />
      </div>
      <PatientProfileHeader patient={patient} />
      <PatientTabs patient={patient} />
    </div>
  );
}
