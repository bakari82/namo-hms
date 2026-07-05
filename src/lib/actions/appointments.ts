"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/supabase/session";
import { appointmentFormSchema } from "@/lib/validators/appointment";
import { sendAppointmentConfirmation } from "@/lib/notifications/appointment-confirmation";
import type { AppointmentStatus } from "@/types/database";

export type AppointmentActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

const EXCLUSION_VIOLATION = "23P01";

export async function listDoctors() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, department")
    .eq("role", "doctor")
    .eq("is_active", true)
    .order("full_name");

  if (error) return [];
  return data;
}

async function attachNames<T extends { patient_id: string; doctor_id: string }>(
  rows: T[],
): Promise<(T & { patientName: string; doctorName: string })[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();

  const patientIds = [...new Set(rows.map((r) => r.patient_id))];
  const doctorIds = [...new Set(rows.map((r) => r.doctor_id))];

  const [{ data: patients }, { data: doctors }] = await Promise.all([
    supabase.from("patients").select("id, first_name, last_name").in("id", patientIds),
    supabase.from("profiles").select("id, full_name").in("id", doctorIds),
  ]);

  const patientMap = new Map((patients ?? []).map((p) => [p.id, `${p.first_name} ${p.last_name}`]));
  const doctorMap = new Map((doctors ?? []).map((d) => [d.id, d.full_name]));

  return rows.map((row) => ({
    ...row,
    patientName: patientMap.get(row.patient_id) ?? "Unknown patient",
    doctorName: doctorMap.get(row.doctor_id) ?? "Unknown doctor",
  }));
}

export async function listAppointmentsForDate(date: string, doctorId?: string) {
  const supabase = await createClient();
  let request = supabase
    .from("appointments")
    .select(
      "id, patient_id, doctor_id, appointment_date, appointment_time, duration_minutes, type, status, reason",
    )
    .eq("appointment_date", date)
    .order("appointment_time", { ascending: true });

  if (doctorId) request = request.eq("doctor_id", doctorId);

  const { data, error } = await request;
  if (error) return [];
  return attachNames(data);
}

export async function listAppointmentsForWeek(startDate: string, endDate: string, doctorId?: string) {
  const supabase = await createClient();
  let request = supabase
    .from("appointments")
    .select(
      "id, patient_id, doctor_id, appointment_date, appointment_time, duration_minutes, type, status",
    )
    .gte("appointment_date", startDate)
    .lte("appointment_date", endDate)
    .order("appointment_time", { ascending: true });

  if (doctorId) request = request.eq("doctor_id", doctorId);

  const { data, error } = await request;
  if (error) return [];
  return attachNames(data);
}

export async function createAppointment(
  _prevState: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const user = await getSessionUser();
  if (!user || !["super_admin", "receptionist", "doctor"].includes(user.role)) {
    return { error: "You do not have permission to book appointments." };
  }

  const parsed = appointmentFormSchema.safeParse({
    patient_id: formData.get("patient_id"),
    doctor_id: formData.get("doctor_id"),
    appointment_date: formData.get("appointment_date"),
    appointment_time: formData.get("appointment_time"),
    duration_minutes: formData.get("duration_minutes"),
    type: formData.get("type"),
    reason: formData.get("reason") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  const data = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase.from("appointments").insert({
    patient_id: data.patient_id,
    doctor_id: data.doctor_id,
    appointment_date: data.appointment_date,
    appointment_time: data.appointment_time,
    duration_minutes: data.duration_minutes,
    type: data.type,
    reason: data.reason || null,
    notes: data.notes || null,
    created_by: user.id,
  });

  if (error) {
    if (error.code === EXCLUSION_VIOLATION) {
      return { error: "This doctor already has an appointment that overlaps this time slot." };
    }
    return { error: `Could not book appointment: ${error.message}` };
  }

  await sendAppointmentConfirmation({
    patientId: data.patient_id,
    doctorId: data.doctor_id,
    date: data.appointment_date,
    time: data.appointment_time,
  });

  revalidatePath("/appointments");
  redirect(`/appointments?date=${data.appointment_date}`);
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const supabase = await createClient();
  const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
  if (!error) revalidatePath("/appointments");
  return { error: error?.message };
}

export async function cancelAppointment(id: string, reason: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("appointments")
    .update({ status: "cancelled", notes: reason })
    .eq("id", id);
  if (!error) revalidatePath("/appointments");
  return { error: error?.message };
}
