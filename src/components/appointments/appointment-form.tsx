"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PatientPicker } from "@/components/appointments/patient-picker";
import { createAppointment, type AppointmentActionState } from "@/lib/actions/appointments";

const initialState: AppointmentActionState = {};

const APPOINTMENT_TYPES = [
  { value: "opd_consultation", label: "OPD Consultation" },
  { value: "follow_up", label: "Follow-up" },
  { value: "procedure", label: "Procedure" },
  { value: "specialist", label: "Specialist" },
];

const DURATIONS = [15, 30, 45, 60];

export function AppointmentForm({ doctors }: { doctors: { id: string; full_name: string }[] }) {
  const [state, formAction, pending] = useActionState(createAppointment, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <div className="rounded-card border border-namo-danger/30 bg-namo-danger/5 px-4 py-2.5 text-sm text-namo-danger">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <Label>Patient *</Label>
        <PatientPicker error={errors.patient_id} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="doctor_id">Doctor *</Label>
          <Select name="doctor_id" required>
            <SelectTrigger id="doctor_id" className="w-full">
              <SelectValue placeholder="Select doctor" />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((doctor) => (
                <SelectItem key={doctor.id} value={doctor.id}>
                  Dr. {doctor.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.doctor_id && <p className="text-xs text-namo-danger">{errors.doctor_id}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="type">Appointment Type *</Label>
          <Select name="type" defaultValue="opd_consultation" required>
            <SelectTrigger id="type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {APPOINTMENT_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="appointment_date">Date *</Label>
          <Input id="appointment_date" name="appointment_date" type="date" required />
          {errors.appointment_date && (
            <p className="text-xs text-namo-danger">{errors.appointment_date}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="appointment_time">Time *</Label>
          <Input id="appointment_time" name="appointment_time" type="time" required />
          {errors.appointment_time && (
            <p className="text-xs text-namo-danger">{errors.appointment_time}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="duration_minutes">Duration *</Label>
          <Select name="duration_minutes" defaultValue="30" required>
            <SelectTrigger id="duration_minutes" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DURATIONS.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {d} minutes
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reason">Reason for visit</Label>
          <Input id="reason" name="reason" placeholder="e.g. Follow-up on hypertension" />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Booking…" : "Book Appointment"}
        </Button>
      </div>
    </form>
  );
}
