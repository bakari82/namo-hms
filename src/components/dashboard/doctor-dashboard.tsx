import { Badge } from "@/components/ui/badge";
import { doctorDashboard } from "@/lib/mock/dashboard";
import { APPOINTMENT_STATUS_LABELS } from "@/lib/constants";

export function DoctorDashboard() {
  const { todaysAppointments, admittedPatients, pendingLabResults } = doctorDashboard;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-card border border-namo-border bg-namo-card p-4 lg:col-span-2">
        <h3 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Today&apos;s Appointments</h3>
        <ul className="divide-y divide-namo-border">
          {todaysAppointments.map((appt) => (
            <li key={appt.id} className="flex items-center justify-between py-2.5 text-sm">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-namo-neutral-mid">{appt.time}</span>
                <div>
                  <p className="font-medium text-namo-neutral-dark">{appt.patient}</p>
                  <p className="text-xs text-namo-neutral-mid">{appt.type}</p>
                </div>
              </div>
              <Badge variant="outline">{APPOINTMENT_STATUS_LABELS[appt.status]}</Badge>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <div className="rounded-card border border-namo-border bg-namo-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-namo-neutral-dark">My Admitted Patients</h3>
          <ul className="space-y-2.5">
            {admittedPatients.map((p) => (
              <li key={p.id} className="text-sm">
                <p className="font-medium text-namo-neutral-dark">{p.name}</p>
                <p className="text-xs text-namo-neutral-mid">
                  {p.ward} · Bed {p.bed} · Day {p.daysAdmitted}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-card border border-namo-border bg-namo-card p-4">
          <h3 className="mb-3 text-sm font-semibold text-namo-neutral-dark">Pending Lab Results</h3>
          <ul className="space-y-2.5">
            {pendingLabResults.map((r) => (
              <li key={r.id} className="text-sm">
                <p className="font-medium text-namo-neutral-dark">{r.patient}</p>
                <p className="text-xs text-namo-neutral-mid">{r.test}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
