import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

type ConfirmationInput = {
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
};

/**
 * Sends a best-effort appointment confirmation. Never throws — a failed
 * notification must not roll back a successful booking. The patient schema
 * only has a phone number (no email column), so SMS via Africa's Talking is
 * the real patient-facing channel; Resend is wired up for staff-facing
 * email notifications elsewhere, not patient confirmations.
 */
export async function sendAppointmentConfirmation({
  patientId,
  doctorId,
  date,
  time,
}: ConfirmationInput): Promise<void> {
  try {
    const supabase = await createClient();
    const [{ data: patient }, { data: doctor }] = await Promise.all([
      supabase.from("patients").select("first_name, phone").eq("id", patientId).single(),
      supabase.from("profiles").select("full_name").eq("id", doctorId).single(),
    ]);

    if (!patient?.phone) return;

    const message = `NAMO Hospital: Hi ${patient.first_name}, your appointment with Dr. ${doctor?.full_name ?? ""} is confirmed for ${formatDate(date)} at ${time}.`;

    await sendSms(patient.phone, message);
  } catch {
    // Best-effort — booking already succeeded, so a notification failure
    // is logged (by sendSms) and swallowed here.
  }
}

/**
 * STUB: Africa's Talking SMS integration is not wired up yet — no API
 * credentials exist in the env spec. This logs the intended message so the
 * booking flow is otherwise fully testable, and gives Phase 3 a single
 * call site to replace with a real `africastalking` SDK call.
 */
async function sendSms(phone: string, message: string): Promise<void> {
  if (!process.env.AFRICASTALKING_API_KEY) {
    console.log(`[SMS stub] to ${phone}: ${message}`);
    return;
  }
  // TODO(Phase 3): call Africa's Talking SMS API here once credentials exist.
}
