import type { Metadata } from "next";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { listDoctors } from "@/lib/actions/appointments";

export const metadata: Metadata = { title: "Book Appointment — NAMO HMS" };

export default async function NewAppointmentPage() {
  const doctors = await listDoctors();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-namo-neutral-dark">Book Appointment</h1>
        <p className="text-sm text-namo-neutral-mid">
          Double-bookings for the same doctor and time slot are rejected automatically.
        </p>
      </div>
      <AppointmentForm doctors={doctors} />
    </div>
  );
}
