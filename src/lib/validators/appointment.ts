import { z } from "zod";

export const appointmentFormSchema = z.object({
  patient_id: z.string().uuid("Select a patient"),
  doctor_id: z.string().uuid("Select a doctor"),
  appointment_date: z.string().min(1, "Select a date"),
  appointment_time: z.string().min(1, "Select a time"),
  duration_minutes: z.coerce.number().int().refine((v) => [15, 30, 45, 60].includes(v), {
    message: "Select a valid duration",
  }),
  type: z.enum(["opd_consultation", "follow_up", "procedure", "specialist"]),
  reason: z.string().max(500).optional().or(z.literal("")),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export type AppointmentFormInput = z.infer<typeof appointmentFormSchema>;
