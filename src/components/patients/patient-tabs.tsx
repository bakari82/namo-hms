import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyTabState } from "@/components/patients/empty-tab-state";
import { formatDate } from "@/lib/utils";
import type { PatientRow } from "@/types/database";

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex justify-between border-b border-namo-border py-2 last:border-0">
      <span className="text-namo-neutral-mid">{label}</span>
      <span className="font-medium text-namo-neutral-dark">{value ?? "—"}</span>
    </div>
  );
}

export function PatientTabs({ patient }: { patient: PatientRow }) {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="visits">Visits</TabsTrigger>
        <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
        <TabsTrigger value="lab">Lab Results</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="mt-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-namo-border bg-namo-card p-5">
            <h3 className="mb-2 text-sm font-semibold text-namo-neutral-dark">Demographics</h3>
            <InfoRow label="Date of birth" value={formatDate(patient.date_of_birth)} />
            <InfoRow label="National ID" value={patient.national_id} />
            <InfoRow label="Phone" value={patient.phone} />
          </div>
          <div className="rounded-card border border-namo-border bg-namo-card p-5">
            <h3 className="mb-2 text-sm font-semibold text-namo-neutral-dark">Next of Kin</h3>
            <InfoRow label="Name" value={patient.next_of_kin_name} />
            <InfoRow label="Phone" value={patient.next_of_kin_phone} />
            <InfoRow label="Relationship" value={patient.next_of_kin_relationship} />
          </div>
          <div className="rounded-card border border-namo-border bg-namo-card p-5 md:col-span-2">
            <h3 className="mb-2 text-sm font-semibold text-namo-neutral-dark">Insurance</h3>
            <InfoRow label="NHIF number" value={patient.nhif_number} />
            <InfoRow label="SHA number" value={patient.sha_number} />
          </div>
        </div>
      </TabsContent>

      <TabsContent value="visits" className="mt-4">
        <EmptyTabState label="visits" />
      </TabsContent>
      <TabsContent value="prescriptions" className="mt-4">
        <EmptyTabState label="prescriptions" />
      </TabsContent>
      <TabsContent value="lab" className="mt-4">
        <EmptyTabState label="lab results" />
      </TabsContent>
      <TabsContent value="billing" className="mt-4">
        <EmptyTabState label="invoices" />
      </TabsContent>
      <TabsContent value="documents" className="mt-4">
        <EmptyTabState label="documents" />
      </TabsContent>
    </Tabs>
  );
}
