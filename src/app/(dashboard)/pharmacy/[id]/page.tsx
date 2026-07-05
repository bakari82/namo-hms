import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { getPrescriptionDetail } from "@/lib/actions/pharmacy";
import { getSessionUser } from "@/lib/supabase/session";
import { PrescriptionStatusBadge } from "@/components/pharmacy/prescription-status-badge";
import { DispenseButton } from "@/components/pharmacy/dispense-button";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Dispense Prescription — NAMO HMS" };

function conflictsWithAllergy(medicineName: string, allergies: string[] | null): boolean {
  if (!allergies || allergies.length === 0) return false;
  const haystack = medicineName.toLowerCase();
  return allergies.some((allergy) => haystack.includes(allergy.toLowerCase()));
}

export default async function DispensePrescriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, user] = await Promise.all([getPrescriptionDetail(id), getSessionUser()]);

  if (!detail || !detail.patient) notFound();

  const { prescription, patient, doctorName, items } = detail;
  const canDispense = user && ["super_admin", "pharmacist"].includes(user.role);
  const insufficientStock = items.some((item) => !item.medicine || item.medicine.stock_quantity < item.quantity);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-namo-neutral-dark">
            {patient.first_name} {patient.last_name}
          </h1>
          <p className="text-sm text-namo-neutral-mid">
            {patient.patient_number} · Prescribed by Dr. {doctorName} · {formatDateTime(prescription.prescription_date)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PrescriptionStatusBadge status={prescription.status} />
          {canDispense && prescription.status === "pending" && !insufficientStock && (
            <DispenseButton prescriptionId={prescription.id} />
          )}
        </div>
      </div>

      {insufficientStock && prescription.status === "pending" && (
        <div className="flex items-center gap-2 rounded-card border border-namo-danger/30 bg-namo-danger/5 px-4 py-2.5 text-sm text-namo-danger">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          One or more medicines have insufficient stock to dispense this prescription.
        </div>
      )}

      <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-namo-border text-left text-xs text-namo-neutral-mid">
              <th className="px-4 py-2.5 font-medium">Medicine</th>
              <th className="px-4 py-2.5 font-medium">Dosage</th>
              <th className="px-4 py-2.5 font-medium">Frequency</th>
              <th className="px-4 py-2.5 font-medium">Duration</th>
              <th className="px-4 py-2.5 font-medium">Qty</th>
              <th className="px-4 py-2.5 font-medium">Stock</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const hasConflict = item.medicine && conflictsWithAllergy(item.medicine.name, patient.allergies);
              const lowStock = !item.medicine || item.medicine.stock_quantity < item.quantity;
              return (
                <tr key={item.id} className="border-b border-namo-border last:border-0">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-namo-neutral-dark">{item.medicine?.name ?? "Unknown medicine"}</p>
                    {hasConflict && (
                      <p className="flex items-center gap-1 text-xs text-namo-danger">
                        <TriangleAlert className="h-3 w-3" /> Possible allergy conflict
                      </p>
                    )}
                    {item.instructions && <p className="text-xs text-namo-neutral-mid">{item.instructions}</p>}
                  </td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">{item.dosage}</td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">{item.frequency}</td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">{item.duration}</td>
                  <td className="px-4 py-2.5 text-namo-neutral-mid">
                    {item.quantity} {item.medicine?.unit}
                  </td>
                  <td className={lowStock ? "px-4 py-2.5 font-medium text-namo-danger" : "px-4 py-2.5 text-namo-neutral-mid"}>
                    {item.medicine?.stock_quantity ?? "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
