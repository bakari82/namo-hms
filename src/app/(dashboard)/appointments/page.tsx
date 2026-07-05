import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateNav } from "@/components/appointments/date-nav";
import { DoctorFilter } from "@/components/appointments/doctor-filter";
import { AppointmentList } from "@/components/appointments/appointment-list";
import { listAppointmentsForDate, listDoctors } from "@/lib/actions/appointments";

export const metadata: Metadata = { title: "Appointments — NAMO HMS" };

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; doctor?: string }>;
}) {
  const params = await searchParams;
  const date = params.date ?? new Date().toISOString().slice(0, 10);

  const [appointments, doctors] = await Promise.all([
    listAppointmentsForDate(date, params.doctor),
    listDoctors(),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-namo-neutral-dark">Today&apos;s Appointments</h1>
          <p className="text-sm text-namo-neutral-mid">{appointments.length} appointments</p>
        </div>
        <Button render={<Link href="/appointments/new" />}>
          <CalendarPlus className="h-4 w-4" />
          Book Appointment
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateNav date={date} />
        <DoctorFilter doctors={doctors} />
      </div>

      <AppointmentList appointments={appointments} />
    </div>
  );
}
