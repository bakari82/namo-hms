import type { Metadata } from "next";
import Link from "next/link";
import { WeekNav } from "@/components/appointments/week-nav";
import { DoctorFilter } from "@/components/appointments/doctor-filter";
import { AppointmentStatusBadge } from "@/components/appointments/appointment-status-badge";
import { listAppointmentsForWeek, listDoctors } from "@/lib/actions/appointments";
import { formatDate, getWeekRange } from "@/lib/utils";

export const metadata: Metadata = { title: "Appointment Calendar — NAMO HMS" };

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function AppointmentCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string; doctor?: string }>;
}) {
  const params = await searchParams;
  const anchor = params.week ?? new Date().toISOString().slice(0, 10);
  const { start, end } = getWeekRange(anchor);

  const [appointments, doctors] = await Promise.all([
    listAppointmentsForWeek(start, end, params.doctor),
    listDoctors(),
  ]);

  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Appointment Calendar</h1>
        <p className="text-sm text-namo-neutral-mid">Week view across all doctors</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <WeekNav weekStart={start} weekEnd={end} />
        <DoctorFilter doctors={doctors} />
      </div>

      <div className="grid gap-3 lg:grid-cols-7">
        {days.map((day) => {
          const dayAppointments = appointments.filter((a) => a.appointment_date === day);
          return (
            <div
              key={day}
              className="rounded-card border border-namo-border bg-namo-card p-3 lg:min-h-[240px]"
            >
              <Link
                href={`/appointments?date=${day}`}
                className="mb-2 block text-xs font-semibold text-namo-neutral-mid hover:text-namo-primary"
              >
                <span className={day === today ? "text-namo-primary" : undefined}>
                  {formatDate(day, { weekday: "short", day: "2-digit", month: "short" })}
                </span>
              </Link>
              <div className="space-y-1.5">
                {dayAppointments.length === 0 && (
                  <p className="text-xs text-namo-neutral-mid">No appointments</p>
                )}
                {dayAppointments.map((appt) => (
                  <div key={appt.id} className="rounded-input border border-namo-border p-2 text-xs">
                    <p className="font-mono text-namo-neutral-mid">{appt.appointment_time.slice(0, 5)}</p>
                    <p className="truncate font-medium text-namo-neutral-dark">{appt.patientName}</p>
                    <p className="truncate text-namo-neutral-mid">Dr. {appt.doctorName}</p>
                    <div className="mt-1">
                      <AppointmentStatusBadge status={appt.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
