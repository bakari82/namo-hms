import { nurseDashboard } from "@/lib/mock/dashboard";

export function NurseDashboard() {
  const { vitalsDue, medicationDue } = nurseDashboard;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-card border border-namo-border bg-namo-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Vitals Due</h3>
        <ul className="space-y-2.5">
          {vitalsDue.map((v) => (
            <li key={v.id} className="flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-namo-neutral-dark">{v.patient}</p>
                <p className="text-xs text-namo-neutral-mid">
                  {v.ward} · Bed {v.bed}
                </p>
              </div>
              <span className="text-xs text-namo-warning">Last: {v.lastRecorded}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-card border border-namo-border bg-namo-card p-4">
        <h3 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Medication Due</h3>
        <ul className="space-y-2.5">
          {medicationDue.map((m) => (
            <li key={m.id} className="flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-namo-neutral-dark">{m.patient}</p>
                <p className="text-xs text-namo-neutral-mid">{m.medicine}</p>
              </div>
              <span className="font-mono text-xs text-namo-neutral-mid">{m.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
