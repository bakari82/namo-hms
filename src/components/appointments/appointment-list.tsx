import { AppointmentStatusBadge } from "@/components/appointments/appointment-status-badge";
import { AppointmentStatusActions } from "@/components/appointments/appointment-status-actions";
import { StartVisitButton } from "@/components/appointments/start-visit-button";

type AppointmentListItem = {
  id: string;
  appointment_time: string;
  duration_minutes: number;
  type: string;
  status: string;
  reason: string | null;
  patientName: string;
  doctorName: string;
};

const TYPE_LABELS: Record<string, string> = {
  opd_consultation: "OPD Consultation",
  follow_up: "Follow-up",
  procedure: "Procedure",
  specialist: "Specialist",
};

export function AppointmentList({ appointments }: { appointments: AppointmentListItem[] }) {
  if (appointments.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-namo-border bg-namo-surface p-10 text-center">
        <p className="text-sm text-namo-neutral-mid">No appointments scheduled for this day.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-namo-border bg-namo-card">
      <ul className="divide-y divide-namo-border">
        {appointments.map((appt) => (
          <li key={appt.id} className="flex items-center gap-4 px-4 py-3">
            <div className="w-16 shrink-0 font-mono text-sm text-namo-neutral-mid">
              {appt.appointment_time.slice(0, 5)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-namo-neutral-dark">{appt.patientName}</p>
              <p className="truncate text-xs text-namo-neutral-mid">
                Dr. {appt.doctorName} · {TYPE_LABELS[appt.type] ?? appt.type} · {appt.duration_minutes}min
                {appt.reason ? ` · ${appt.reason}` : ""}
              </p>
            </div>
            <AppointmentStatusBadge status={appt.status} />
            {appt.status === "arrived" && <StartVisitButton appointmentId={appt.id} />}
            <AppointmentStatusActions id={appt.id} status={appt.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
