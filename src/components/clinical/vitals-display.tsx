import type { VitalsRow } from "@/types/database";
import { formatDateTime } from "@/lib/utils";

const ITEMS: { key: keyof VitalsRow; label: string; unit: string }[] = [
  { key: "temperature", label: "Temp", unit: "°C" },
  { key: "pulse_rate", label: "Pulse", unit: "bpm" },
  { key: "respiratory_rate", label: "RR", unit: "/min" },
  { key: "oxygen_saturation", label: "SpO₂", unit: "%" },
  { key: "bmi", label: "BMI", unit: "" },
  { key: "blood_glucose", label: "Glucose", unit: "mmol/L" },
];

export function VitalsDisplay({ vitals }: { vitals: VitalsRow }) {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-input bg-namo-surface px-2.5 py-1.5">
          <span className="text-namo-neutral-mid">BP </span>
          <span className="font-medium text-namo-neutral-dark">
            {vitals.blood_pressure_systolic ?? "—"}/{vitals.blood_pressure_diastolic ?? "—"}
          </span>
        </div>
        {ITEMS.map(({ key, label, unit }) => {
          const value = vitals[key];
          if (value === null || value === undefined) return null;
          return (
            <div key={key} className="rounded-input bg-namo-surface px-2.5 py-1.5">
              <span className="text-namo-neutral-mid">{label} </span>
              <span className="font-medium text-namo-neutral-dark">
                {String(value)} {unit}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-namo-neutral-mid">Recorded {formatDateTime(vitals.recorded_at)}</p>
    </div>
  );
}
