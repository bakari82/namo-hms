"use client";

import { useEffect, useState, useTransition } from "react";
import { Search, TriangleAlert, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { searchMedicines, createPrescription } from "@/lib/actions/clinical";

type Medicine = Awaited<ReturnType<typeof searchMedicines>>[number];

type DraftItem = {
  medicine: Medicine;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: string;
  instructions: string;
};

type ExistingPrescription = {
  id: string;
  prescription_date: string;
  status: string;
  items: { id: string; dosage: string; frequency: string; duration: string; medicine: { name: string } | null }[];
};

function conflictsWithAllergy(medicine: Medicine, allergies: string[] | null): boolean {
  if (!allergies || allergies.length === 0) return false;
  const haystack = `${medicine.name} ${medicine.generic_name ?? ""}`.toLowerCase();
  return allergies.some((allergy) => haystack.includes(allergy.toLowerCase()));
}

export function PrescriptionBuilder({
  visitId,
  patientId,
  allergies,
  existingPrescriptions,
  readOnly = false,
}: {
  visitId: string;
  patientId: string;
  allergies: string[] | null;
  existingPrescriptions: ExistingPrescription[];
  readOnly?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Medicine[]>([]);
  const [draft, setDraft] = useState<DraftItem[]>([]);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const term = query.trim();
    if (!term) return;

    const handle = setTimeout(async () => setResults(await searchMedicines(term)), 300);
    return () => clearTimeout(handle);
  }, [query]);

  const visibleResults = query.trim() ? results : [];

  function addMedicine(medicine: Medicine) {
    setDraft((prev) => [
      ...prev,
      { medicine, dosage: "", frequency: "", duration: "", quantity: "1", instructions: "" },
    ]);
    setQuery("");
    setResults([]);
  }

  function updateItem(index: number, field: keyof DraftItem, value: string) {
    setDraft((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function removeItem(index: number) {
    setDraft((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit() {
    const items = draft.map((item) => ({
      medicine_id: item.medicine.id,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      quantity: Number(item.quantity),
      instructions: item.instructions,
    }));

    startTransition(async () => {
      const result = await createPrescription(visitId, patientId, items);
      setMessage(result.error ?? result.success ?? null);
      if (!result.error) setDraft([]);
    });
  }

  return (
    <div className="space-y-4">
      {existingPrescriptions.map((prescription) => (
        <div key={prescription.id} className="rounded-input border border-namo-border bg-namo-surface p-3">
          <p className="mb-1.5 text-xs font-medium text-namo-neutral-mid">
            Prescribed this visit · {prescription.status}
          </p>
          <ul className="space-y-1 text-sm">
            {prescription.items.map((item) => (
              <li key={item.id}>
                {item.medicine?.name ?? "Unknown medicine"} — {item.dosage}, {item.frequency}, {item.duration}
              </li>
            ))}
          </ul>
        </div>
      ))}

      {readOnly && existingPrescriptions.length === 0 && (
        <p className="text-sm text-namo-neutral-mid">No prescriptions recorded.</p>
      )}

      {!readOnly && (
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-namo-neutral-mid" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search medicine to add…"
          className="pl-8"
        />
      </div>
      )}

      {visibleResults.length > 0 && (
        <ul className="overflow-hidden rounded-input border border-namo-border bg-namo-card">
          {visibleResults.map((medicine) => (
            <li key={medicine.id}>
              <button
                type="button"
                onClick={() => addMedicine(medicine)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-namo-surface"
              >
                <span>
                  {medicine.name}
                  {medicine.generic_name ? ` (${medicine.generic_name})` : ""}
                </span>
                <span className="text-xs text-namo-neutral-mid">Stock: {medicine.stock_quantity}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {draft.map((item, index) => {
        const hasConflict = conflictsWithAllergy(item.medicine, allergies);
        return (
          <div
            key={`${item.medicine.id}-${index}`}
            className="space-y-2 rounded-card border border-namo-border bg-namo-card p-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-namo-neutral-dark">{item.medicine.name}</p>
              <button type="button" onClick={() => removeItem(index)} className="text-namo-neutral-mid hover:text-namo-danger">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {hasConflict && (
              <div className="flex items-center gap-1.5 rounded-input border border-namo-danger/30 bg-namo-danger/5 px-2.5 py-1.5 text-xs text-namo-danger">
                <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
                Possible conflict with a known allergy
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Input
                placeholder="Dosage"
                value={item.dosage}
                onChange={(e) => updateItem(index, "dosage", e.target.value)}
              />
              <Input
                placeholder="Frequency"
                value={item.frequency}
                onChange={(e) => updateItem(index, "frequency", e.target.value)}
              />
              <Input
                placeholder="Duration"
                value={item.duration}
                onChange={(e) => updateItem(index, "duration", e.target.value)}
              />
              <Input
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateItem(index, "quantity", e.target.value)}
              />
            </div>
            <Input
              placeholder="Instructions (optional)"
              value={item.instructions}
              onChange={(e) => updateItem(index, "instructions", e.target.value)}
            />
          </div>
        );
      })}

      {draft.length > 0 && (
        <Button size="sm" onClick={handleSubmit} disabled={isPending}>
          {isPending ? "Saving…" : "Save Prescription"}
        </Button>
      )}
      {message && <p className="text-xs text-namo-neutral-mid">{message}</p>}
    </div>
  );
}
