"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { recordVitals, type ClinicalActionState } from "@/lib/actions/clinical";

const initialState: ClinicalActionState = {};

const FIELDS = [
  { name: "temperature", label: "Temperature (°C)", step: "0.1" },
  { name: "blood_pressure_systolic", label: "BP Systolic (mmHg)" },
  { name: "blood_pressure_diastolic", label: "BP Diastolic (mmHg)" },
  { name: "pulse_rate", label: "Pulse Rate (bpm)" },
  { name: "respiratory_rate", label: "Respiratory Rate (/min)" },
  { name: "oxygen_saturation", label: "SpO₂ (%)" },
  { name: "weight", label: "Weight (kg)", step: "0.1" },
  { name: "height", label: "Height (cm)", step: "0.1" },
  { name: "blood_glucose", label: "Blood Glucose (mmol/L)", step: "0.1" },
];

export function VitalsForm({ visitId, patientId }: { visitId: string; patientId: string }) {
  const action = recordVitals.bind(null, visitId, patientId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <p className="text-sm text-namo-danger">{state.error}</p>}
      {state.success && <p className="text-sm text-namo-accent">{state.success}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FIELDS.map((field) => (
          <div key={field.name} className="space-y-1">
            <Label htmlFor={field.name} className="text-xs">
              {field.label}
            </Label>
            <Input id={field.name} name={field.name} type="number" step={field.step ?? "1"} />
          </div>
        ))}
      </div>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Saving…" : "Save Vitals"}
      </Button>
    </form>
  );
}
