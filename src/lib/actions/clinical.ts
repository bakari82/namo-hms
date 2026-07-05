"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/supabase/session";
import {
  vitalsSchema,
  soapNoteSchema,
  prescriptionItemSchema,
  labRequestSchema,
} from "@/lib/validators/clinical";
import { OPD_CONSULTATION_FEE } from "@/lib/constants";

export type ClinicalActionState = {
  error?: string;
  success?: string;
};

// ---------------------------------------------------------------------
// Visit lifecycle
// ---------------------------------------------------------------------

export async function startWalkInVisit(patientId: string) {
  const user = await getSessionUser();
  if (!user || !["super_admin", "receptionist", "nurse", "doctor"].includes(user.role)) {
    throw new Error("You do not have permission to start a visit.");
  }

  const supabase = await createClient();
  const { data: visit, error } = await supabase
    .from("visits")
    .insert({
      patient_id: patientId,
      doctor_id: user.role === "doctor" ? user.id : null,
      visit_type: "opd",
      status: "active",
    })
    .select("id")
    .single();

  if (error || !visit) throw new Error(error?.message ?? "Could not start visit");

  revalidatePath("/clinical/opd");
  redirect(`/clinical/opd/${visit.id}`);
}

export async function startVisitFromAppointment(appointmentId: string) {
  const user = await getSessionUser();
  if (!user || !["super_admin", "receptionist", "nurse", "doctor"].includes(user.role)) {
    throw new Error("You do not have permission to start a visit.");
  }

  const supabase = await createClient();
  const { data: appointment } = await supabase
    .from("appointments")
    .select("patient_id, doctor_id")
    .eq("id", appointmentId)
    .single();

  if (!appointment) throw new Error("Appointment not found");

  const { data: visit, error } = await supabase
    .from("visits")
    .insert({
      patient_id: appointment.patient_id,
      doctor_id: appointment.doctor_id,
      visit_type: "opd",
      status: "active",
    })
    .select("id")
    .single();

  if (error || !visit) throw new Error(error?.message ?? "Could not start visit");

  await supabase.from("appointments").update({ status: "in_progress" }).eq("id", appointmentId);

  revalidatePath("/clinical/opd");
  revalidatePath("/appointments");
  redirect(`/clinical/opd/${visit.id}`);
}

export async function listVisitRecords(limit = 50) {
  const supabase = await createClient();
  const { data: visits, error } = await supabase
    .from("visits")
    .select("id, patient_id, doctor_id, visit_date, visit_type, chief_complaint, diagnosis, status")
    .order("visit_date", { ascending: false })
    .limit(limit);

  if (error || !visits || visits.length === 0) return [];

  const patientIds = [...new Set(visits.map((v) => v.patient_id))];
  const doctorIds = [...new Set(visits.map((v) => v.doctor_id).filter((id): id is string => !!id))];

  const [{ data: patients }, { data: doctors }] = await Promise.all([
    supabase.from("patients").select("id, first_name, last_name, patient_number").in("id", patientIds),
    supabase.from("profiles").select("id, full_name").in("id", doctorIds),
  ]);

  const patientMap = new Map((patients ?? []).map((p) => [p.id, p]));
  const doctorMap = new Map((doctors ?? []).map((d) => [d.id, d.full_name]));

  return visits.map((visit) => ({
    ...visit,
    patient: patientMap.get(visit.patient_id) ?? null,
    doctorName: visit.doctor_id ? (doctorMap.get(visit.doctor_id) ?? "Unassigned") : "Unassigned",
  }));
}

export async function listOpdQueue() {
  const supabase = await createClient();
  const { data: visits, error } = await supabase
    .from("visits")
    .select("id, patient_id, doctor_id, visit_date, chief_complaint, status")
    .eq("visit_type", "opd")
    .eq("status", "active")
    .order("visit_date", { ascending: true });

  if (error || !visits || visits.length === 0) return [];

  const patientIds = [...new Set(visits.map((v) => v.patient_id))];
  const { data: patients } = await supabase
    .from("patients")
    .select("id, first_name, last_name, patient_number")
    .in("id", patientIds);
  const { data: vitalsRows } = await supabase
    .from("vitals")
    .select("visit_id")
    .in("visit_id", visits.map((v) => v.id));

  const patientMap = new Map((patients ?? []).map((p) => [p.id, p]));
  const vitalsRecorded = new Set((vitalsRows ?? []).map((v) => v.visit_id));

  return visits.map((visit) => ({
    ...visit,
    patient: patientMap.get(visit.patient_id) ?? null,
    hasVitals: vitalsRecorded.has(visit.id),
  }));
}

export async function updateChiefComplaint(visitId: string, chiefComplaint: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("visits")
    .update({ chief_complaint: chiefComplaint || null })
    .eq("id", visitId);
  if (!error) revalidatePath("/clinical/opd");
  return { error: error?.message };
}

export async function getVisitWorkspaceData(visitId: string) {
  const supabase = await createClient();

  const { data: visit } = await supabase.from("visits").select("*").eq("id", visitId).single();
  if (!visit) return null;

  const [
    { data: patient },
    { data: latestVitals },
    { data: soapNote },
    { data: diagnoses },
    { data: prescriptions },
    { data: labRequests },
    { data: previousVisits },
  ] = await Promise.all([
    supabase.from("patients").select("*").eq("id", visit.patient_id).single(),
    supabase
      .from("vitals")
      .select("*")
      .eq("visit_id", visitId)
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("clinical_notes")
      .select("*")
      .eq("visit_id", visitId)
      .eq("note_type", "soap")
      .maybeSingle(),
    supabase.from("diagnoses").select("*").eq("visit_id", visitId).order("created_at"),
    supabase.from("prescriptions").select("*").eq("visit_id", visitId),
    supabase.from("lab_requests").select("*").eq("visit_id", visitId),
    supabase
      .from("visits")
      .select("id, visit_date, chief_complaint, diagnosis, status")
      .eq("patient_id", visit.patient_id)
      .neq("id", visitId)
      .order("visit_date", { ascending: false })
      .limit(10),
  ]);

  const prescriptionIds = (prescriptions ?? []).map((p) => p.id);
  const { data: prescriptionItems } =
    prescriptionIds.length > 0
      ? await supabase.from("prescription_items").select("*").in("prescription_id", prescriptionIds)
      : { data: [] };
  const medicineIds = [...new Set((prescriptionItems ?? []).map((i) => i.medicine_id))];
  const { data: medicines } =
    medicineIds.length > 0
      ? await supabase.from("medicines").select("id, name, unit").in("id", medicineIds)
      : { data: [] };
  const medicineMap = new Map((medicines ?? []).map((m) => [m.id, m]));

  const enrichedPrescriptions = (prescriptions ?? []).map((prescription) => ({
    ...prescription,
    items: (prescriptionItems ?? [])
      .filter((item) => item.prescription_id === prescription.id)
      .map((item) => ({ ...item, medicine: medicineMap.get(item.medicine_id) ?? null })),
  }));

  const labRequestIds = (labRequests ?? []).map((r) => r.id);
  const { data: labRequestItems } =
    labRequestIds.length > 0
      ? await supabase.from("lab_request_items").select("*").in("lab_request_id", labRequestIds)
      : { data: [] };
  const testIds = [...new Set((labRequestItems ?? []).map((i) => i.test_id))];
  const { data: tests } =
    testIds.length > 0
      ? await supabase.from("lab_tests").select("id, name, category").in("id", testIds)
      : { data: [] };
  const testMap = new Map((tests ?? []).map((t) => [t.id, t]));

  const enrichedLabRequests = (labRequests ?? []).map((request) => ({
    ...request,
    items: (labRequestItems ?? [])
      .filter((item) => item.lab_request_id === request.id)
      .map((item) => ({ ...item, test: testMap.get(item.test_id) ?? null })),
  }));

  return {
    visit,
    patient,
    latestVitals,
    soapNote,
    diagnoses: diagnoses ?? [],
    prescriptions: enrichedPrescriptions,
    labRequests: enrichedLabRequests,
    previousVisits: previousVisits ?? [],
  };
}

// ---------------------------------------------------------------------
// Vitals
// ---------------------------------------------------------------------

export async function recordVitals(
  visitId: string,
  patientId: string,
  _prevState: ClinicalActionState,
  formData: FormData,
): Promise<ClinicalActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Not authenticated." };

  const parsed = vitalsSchema.safeParse({
    temperature: formData.get("temperature") || undefined,
    blood_pressure_systolic: formData.get("blood_pressure_systolic") || undefined,
    blood_pressure_diastolic: formData.get("blood_pressure_diastolic") || undefined,
    pulse_rate: formData.get("pulse_rate") || undefined,
    respiratory_rate: formData.get("respiratory_rate") || undefined,
    oxygen_saturation: formData.get("oxygen_saturation") || undefined,
    weight: formData.get("weight") || undefined,
    height: formData.get("height") || undefined,
    blood_glucose: formData.get("blood_glucose") || undefined,
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid vitals" };
  }

  const data = parsed.data;
  let bmi: number | undefined;
  if (data.weight && data.height) {
    const heightMeters = data.height / 100;
    bmi = Math.round((data.weight / (heightMeters * heightMeters)) * 10) / 10;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("vitals").insert({
    visit_id: visitId,
    patient_id: patientId,
    recorded_by: user.id,
    temperature: data.temperature ?? null,
    blood_pressure_systolic: data.blood_pressure_systolic ?? null,
    blood_pressure_diastolic: data.blood_pressure_diastolic ?? null,
    pulse_rate: data.pulse_rate ?? null,
    respiratory_rate: data.respiratory_rate ?? null,
    oxygen_saturation: data.oxygen_saturation ?? null,
    weight: data.weight ?? null,
    height: data.height ?? null,
    bmi: bmi ?? null,
    blood_glucose: data.blood_glucose ?? null,
    notes: data.notes || null,
  });

  if (error) return { error: error.message };

  revalidatePath(`/clinical/opd/${visitId}`);
  revalidatePath("/clinical/opd");
  return { success: "Vitals recorded." };
}

// ---------------------------------------------------------------------
// SOAP note (autosave — upsert one row per visit)
// ---------------------------------------------------------------------

export async function saveSoapNote(visitId: string, input: unknown): Promise<ClinicalActionState> {
  const user = await getSessionUser();
  if (!user || user.role !== "doctor") return { error: "Only doctors can edit clinical notes." };

  const parsed = soapNoteSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid note content." };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("clinical_notes")
    .select("id")
    .eq("visit_id", visitId)
    .eq("note_type", "soap")
    .maybeSingle();

  const payload = {
    visit_id: visitId,
    doctor_id: user.id,
    note_type: "soap",
    subjective: parsed.data.subjective || null,
    objective: parsed.data.objective || null,
    assessment: parsed.data.assessment || null,
    plan: parsed.data.plan || null,
  };

  const { error } = existing
    ? await supabase.from("clinical_notes").update(payload).eq("id", existing.id)
    : await supabase.from("clinical_notes").insert(payload);

  if (error) return { error: error.message };
  return { success: "Saved" };
}

// ---------------------------------------------------------------------
// Diagnoses
// ---------------------------------------------------------------------

export async function addDiagnosis(
  visitId: string,
  icd10Code: string,
  description: string,
  isPrimary: boolean,
) {
  const supabase = await createClient();
  const { error } = await supabase.from("diagnoses").insert({
    visit_id: visitId,
    icd10_code: icd10Code,
    description,
    diagnosis_type: isPrimary ? "primary" : "secondary",
    is_primary: isPrimary,
  });
  if (!error) revalidatePath(`/clinical/opd/${visitId}`);
  return { error: error?.message };
}

export async function removeDiagnosis(diagnosisId: string, visitId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("diagnoses").delete().eq("id", diagnosisId);
  if (!error) revalidatePath(`/clinical/opd/${visitId}`);
  return { error: error?.message };
}

// ---------------------------------------------------------------------
// Prescriptions
// ---------------------------------------------------------------------

export async function searchMedicines(query: string) {
  if (!query.trim()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("medicines")
    .select("id, name, generic_name, unit, stock_quantity, selling_price")
    .or(`name.ilike.%${query}%,generic_name.ilike.%${query}%`)
    .eq("is_active", true)
    .limit(15);
  if (error) return [];
  return data;
}

export async function createPrescription(
  visitId: string,
  patientId: string,
  items: unknown[],
): Promise<ClinicalActionState> {
  const user = await getSessionUser();
  if (!user || user.role !== "doctor") return { error: "Only doctors can prescribe." };

  if (items.length === 0) return { error: "Add at least one medicine." };

  const parsedItems = items.map((item) => prescriptionItemSchema.safeParse(item));
  if (parsedItems.some((p) => !p.success)) return { error: "One or more items are invalid." };

  const supabase = await createClient();
  const { data: prescription, error } = await supabase
    .from("prescriptions")
    .insert({ visit_id: visitId, patient_id: patientId, prescribed_by: user.id })
    .select("id")
    .single();

  if (error || !prescription) return { error: error?.message ?? "Could not create prescription" };

  const rows = parsedItems.map((p) => ({
    prescription_id: prescription.id,
    medicine_id: p.data!.medicine_id,
    dosage: p.data!.dosage,
    frequency: p.data!.frequency,
    duration: p.data!.duration,
    quantity: p.data!.quantity,
    instructions: p.data!.instructions || null,
  }));

  const { error: itemsError } = await supabase.from("prescription_items").insert(rows);
  if (itemsError) return { error: itemsError.message };

  revalidatePath(`/clinical/opd/${visitId}`);
  return { success: "Prescription saved." };
}

// ---------------------------------------------------------------------
// Lab requests
// ---------------------------------------------------------------------

export async function listLabTests() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lab_tests")
    .select("id, name, category, price")
    .eq("is_active", true)
    .order("category")
    .order("name");
  if (error) return [];
  return data;
}

export async function createLabRequest(
  visitId: string,
  patientId: string,
  input: unknown,
): Promise<ClinicalActionState> {
  const user = await getSessionUser();
  if (!user || user.role !== "doctor") return { error: "Only doctors can order lab tests." };

  const parsed = labRequestSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid lab request." };

  const supabase = await createClient();
  const { data: request, error } = await supabase
    .from("lab_requests")
    .insert({
      visit_id: visitId,
      patient_id: patientId,
      requested_by: user.id,
      priority: parsed.data.priority,
      notes: parsed.data.notes || null,
    })
    .select("id")
    .single();

  if (error || !request) return { error: error?.message ?? "Could not create lab request" };

  const rows = parsed.data.test_ids.map((testId) => ({
    lab_request_id: request.id,
    test_id: testId,
  }));

  const { error: itemsError } = await supabase.from("lab_request_items").insert(rows);
  if (itemsError) return { error: itemsError.message };

  revalidatePath(`/clinical/opd/${visitId}`);
  return { success: "Lab request sent." };
}

// ---------------------------------------------------------------------
// Complete visit — auto-creates the OPD invoice
// ---------------------------------------------------------------------

export async function completeVisit(visitId: string) {
  const user = await getSessionUser();
  if (!user || user.role !== "doctor") throw new Error("Only doctors can complete a visit.");

  const supabase = await createClient();
  const { data: visit } = await supabase
    .from("visits")
    .select("patient_id")
    .eq("id", visitId)
    .single();

  if (!visit) throw new Error("Visit not found");

  await supabase
    .from("visits")
    .update({ status: "completed", discharge_date: new Date().toISOString() })
    .eq("id", visitId);

  const { data: labRequests } = await supabase
    .from("lab_requests")
    .select("id")
    .eq("visit_id", visitId);

  const labRequestIds = (labRequests ?? []).map((r) => r.id);
  const { data: labRequestItems } =
    labRequestIds.length > 0
      ? await supabase.from("lab_request_items").select("test_id").in("lab_request_id", labRequestIds)
      : { data: [] };

  const testIds = [...new Set((labRequestItems ?? []).map((i) => i.test_id))];

  const { data: tests } =
    testIds.length > 0
      ? await supabase.from("lab_tests").select("id, name, price").in("id", testIds)
      : { data: [] };

  const labSubtotal = (tests ?? []).reduce((sum, t) => sum + Number(t.price), 0);
  const subtotal = OPD_CONSULTATION_FEE + labSubtotal;

  const { data: invoice, error: invoiceError } = await supabase
    .from("invoices")
    .insert({
      patient_id: visit.patient_id,
      visit_id: visitId,
      subtotal,
      total: subtotal,
      balance: subtotal,
    })
    .select("id")
    .single();

  if (invoiceError || !invoice) throw new Error(invoiceError?.message ?? "Could not create invoice");

  const invoiceItems = [
    {
      invoice_id: invoice.id,
      item_type: "consultation",
      description: "OPD Consultation",
      quantity: 1,
      unit_price: OPD_CONSULTATION_FEE,
      total: OPD_CONSULTATION_FEE,
    },
    ...(tests ?? []).map((t) => ({
      invoice_id: invoice.id,
      item_type: "lab",
      item_id: t.id,
      description: t.name,
      quantity: 1,
      unit_price: Number(t.price),
      total: Number(t.price),
    })),
  ];

  await supabase.from("invoice_items").insert(invoiceItems);

  revalidatePath("/clinical/opd");
  revalidatePath("/clinical/visits");
  redirect(`/clinical/visits/${visitId}`);
}
