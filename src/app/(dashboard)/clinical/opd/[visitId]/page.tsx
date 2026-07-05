import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVisitWorkspaceData, listLabTests } from "@/lib/actions/clinical";
import { getSessionUser } from "@/lib/supabase/session";
import { PatientInfoPanel } from "@/components/clinical/patient-info-panel";
import { ChiefComplaintField } from "@/components/clinical/chief-complaint-field";
import { SoapNoteForm } from "@/components/clinical/soap-note-form";
import { DiagnosisPicker } from "@/components/clinical/diagnosis-picker";
import { PrescriptionBuilder } from "@/components/clinical/prescription-builder";
import { LabRequestPanel } from "@/components/clinical/lab-request-panel";
import { CompleteVisitButton } from "@/components/clinical/complete-visit-button";
import { PrintSummaryButton } from "@/components/patients/print-summary-button";

export const metadata: Metadata = { title: "Clinical Workspace — NAMO HMS" };

export default async function ClinicalWorkspacePage({
  params,
}: {
  params: Promise<{ visitId: string }>;
}) {
  const { visitId } = await params;
  const [workspace, labTests, user] = await Promise.all([
    getVisitWorkspaceData(visitId),
    listLabTests(),
    getSessionUser(),
  ]);

  if (!workspace || !workspace.patient) notFound();

  const { visit, patient, latestVitals, soapNote, diagnoses, prescriptions, labRequests, previousVisits } =
    workspace;

  const isDoctor = user?.role === "doctor";
  const readOnly = visit.status !== "active";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-namo-neutral-dark">OPD Clinical Workspace</h1>
          <p className="text-sm text-namo-neutral-mid">Visit status: {visit.status}</p>
        </div>
        <div className="flex items-center gap-2">
          <PrintSummaryButton />
          {isDoctor && !readOnly && <CompleteVisitButton visitId={visitId} />}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <PatientInfoPanel
            patient={patient}
            visitId={visitId}
            latestVitals={latestVitals}
            previousVisits={previousVisits}
            readOnly={readOnly}
          />
        </div>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <ChiefComplaintField
              visitId={visitId}
              initialValue={visit.chief_complaint}
              readOnly={readOnly}
            />
          </div>

          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Clinical Note (SOAP)</h2>
            <SoapNoteForm visitId={visitId} initialNote={soapNote} readOnly={readOnly} />
          </div>

          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Diagnosis</h2>
            <DiagnosisPicker visitId={visitId} diagnoses={diagnoses} readOnly={readOnly} />
          </div>

          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Prescription</h2>
            <PrescriptionBuilder
              visitId={visitId}
              patientId={patient.id}
              allergies={patient.allergies}
              existingPrescriptions={prescriptions}
              readOnly={readOnly}
            />
          </div>

          <div className="rounded-card border border-namo-border bg-namo-card p-4">
            <h2 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Laboratory Requests</h2>
            <LabRequestPanel
              visitId={visitId}
              patientId={patient.id}
              tests={labTests}
              existingRequests={labRequests}
              readOnly={readOnly}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
