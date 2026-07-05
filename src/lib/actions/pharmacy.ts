"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/supabase/session";
import { stockReceiveSchema, medicineFormSchema } from "@/lib/validators/pharmacy";

export type PharmacyActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
};

const CAN_MANAGE_PHARMACY = ["super_admin", "pharmacist"];

async function attachPatientAndDoctor<T extends { patient_id: string; prescribed_by: string }>(
  rows: T[],
): Promise<(T & { patientName: string; patientNumber: string; doctorName: string })[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();

  const patientIds = [...new Set(rows.map((r) => r.patient_id))];
  const doctorIds = [...new Set(rows.map((r) => r.prescribed_by))];

  const [{ data: patients }, { data: doctors }] = await Promise.all([
    supabase.from("patients").select("id, first_name, last_name, patient_number").in("id", patientIds),
    supabase.from("profiles").select("id, full_name").in("id", doctorIds),
  ]);

  const patientMap = new Map((patients ?? []).map((p) => [p.id, p]));
  const doctorMap = new Map((doctors ?? []).map((d) => [d.id, d.full_name]));

  return rows.map((row) => {
    const patient = patientMap.get(row.patient_id);
    return {
      ...row,
      patientName: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown patient",
      patientNumber: patient?.patient_number ?? "—",
      doctorName: doctorMap.get(row.prescribed_by) ?? "Unknown",
    };
  });
}

export type ListPrescriptionQueueParams = {
  page?: number;
  pageSize?: number;
};

export async function listPrescriptionQueue({ page = 1, pageSize = 20 }: ListPrescriptionQueueParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count, error } = await supabase
    .from("prescriptions")
    .select("id, patient_id, prescribed_by, prescription_date, status", { count: "exact" })
    .eq("status", "pending")
    .order("prescription_date", { ascending: true })
    .range(from, to);

  if (error || !data) return { rows: [], count: 0 };
  const rows = await attachPatientAndDoctor(data);
  return { rows, count: count ?? 0 };
}

export async function getPrescriptionDetail(id: string) {
  const supabase = await createClient();
  const { data: prescription } = await supabase.from("prescriptions").select("*").eq("id", id).single();
  if (!prescription) return null;

  const [{ data: patient }, { data: doctor }, { data: items }] = await Promise.all([
    supabase
      .from("patients")
      .select("id, first_name, last_name, patient_number, allergies")
      .eq("id", prescription.patient_id)
      .single(),
    supabase.from("profiles").select("id, full_name").eq("id", prescription.prescribed_by).single(),
    supabase.from("prescription_items").select("*").eq("prescription_id", id).order("created_at"),
  ]);

  const medicineIds = [...new Set((items ?? []).map((i) => i.medicine_id))];
  const { data: medicines } =
    medicineIds.length > 0
      ? await supabase.from("medicines").select("id, name, unit, stock_quantity").in("id", medicineIds)
      : { data: [] };
  const medicineMap = new Map((medicines ?? []).map((m) => [m.id, m]));

  return {
    prescription,
    patient,
    doctorName: doctor?.full_name ?? "Unknown",
    items: (items ?? []).map((item) => ({ ...item, medicine: medicineMap.get(item.medicine_id) ?? null })),
  };
}

export async function dispensePrescription(prescriptionId: string): Promise<PharmacyActionState> {
  const user = await getSessionUser();
  if (!user || !CAN_MANAGE_PHARMACY.includes(user.role)) {
    return { error: "Only pharmacists can dispense prescriptions." };
  }

  const supabase = await createClient();
  const { data: items } = await supabase
    .from("prescription_items")
    .select("id, medicine_id, quantity")
    .eq("prescription_id", prescriptionId);

  if (!items || items.length === 0) return { error: "This prescription has no items." };

  const medicineIds = [...new Set(items.map((i) => i.medicine_id))];
  const { data: medicines } = await supabase
    .from("medicines")
    .select("id, name, stock_quantity")
    .in("id", medicineIds);
  const medicineMap = new Map((medicines ?? []).map((m) => [m.id, m]));

  for (const item of items) {
    const medicine = medicineMap.get(item.medicine_id);
    if (!medicine || medicine.stock_quantity < item.quantity) {
      return { error: `Insufficient stock for ${medicine?.name ?? "one of the medicines"}.` };
    }
  }

  for (const item of items) {
    const medicine = medicineMap.get(item.medicine_id)!;
    const { error: stockError } = await supabase
      .from("medicines")
      .update({ stock_quantity: medicine.stock_quantity - item.quantity })
      .eq("id", item.medicine_id);
    if (stockError) return { error: stockError.message };

    await supabase.from("stock_movements").insert({
      medicine_id: item.medicine_id,
      movement_type: "dispensed",
      quantity: item.quantity,
      reference_id: prescriptionId,
      created_by: user.id,
    });
  }

  const { error: prescriptionError } = await supabase
    .from("prescriptions")
    .update({ status: "dispensed" })
    .eq("id", prescriptionId);

  if (prescriptionError) return { error: prescriptionError.message };

  revalidatePath("/pharmacy");
  revalidatePath(`/pharmacy/${prescriptionId}`);
  revalidatePath("/pharmacy/inventory");
  revalidatePath("/pharmacy/stock-movements");
  return { success: "Prescription dispensed." };
}

export type ListMedicinesParams = {
  page?: number;
  pageSize?: number;
  query?: string;
};

export async function listMedicines({ page = 1, pageSize = 20, query }: ListMedicinesParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let request = supabase
    .from("medicines")
    .select("id, name, generic_name, category, unit, stock_quantity, reorder_level, selling_price", {
      count: "exact",
    })
    .eq("is_active", true);

  if (query?.trim()) {
    const term = query.trim();
    request = request.or(`name.ilike.%${term}%,generic_name.ilike.%${term}%`);
  }

  const { data, count, error } = await request.order("name").range(from, to);
  if (error || !data) return { rows: [], count: 0 };

  return { rows: data, count: count ?? 0 };
}

export async function createMedicine(
  _prevState: PharmacyActionState,
  formData: FormData,
): Promise<PharmacyActionState> {
  const user = await getSessionUser();
  if (!user || !CAN_MANAGE_PHARMACY.includes(user.role)) {
    return { error: "You do not have permission to add medicines." };
  }

  const parsed = medicineFormSchema.safeParse({
    name: formData.get("name"),
    generic_name: formData.get("generic_name") ?? "",
    category: formData.get("category") ?? "",
    unit: formData.get("unit"),
    stock_quantity: formData.get("stock_quantity") || 0,
    reorder_level: formData.get("reorder_level") || 0,
    buying_price: formData.get("buying_price") || 0,
    selling_price: formData.get("selling_price") || 0,
    expiry_date: formData.get("expiry_date") ?? "",
    supplier: formData.get("supplier") ?? "",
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
  const { error } = await supabase.from("medicines").insert({
    name: data.name,
    generic_name: data.generic_name || null,
    category: data.category || null,
    unit: data.unit,
    stock_quantity: data.stock_quantity,
    reorder_level: data.reorder_level,
    buying_price: data.buying_price,
    selling_price: data.selling_price,
    expiry_date: data.expiry_date || null,
    supplier: data.supplier || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/pharmacy/inventory");
  return { success: "Medicine added." };
}

export async function receiveStock(
  medicineId: string,
  _prevState: PharmacyActionState,
  formData: FormData,
): Promise<PharmacyActionState> {
  const user = await getSessionUser();
  if (!user || !CAN_MANAGE_PHARMACY.includes(user.role)) {
    return { error: "You do not have permission to receive stock." };
  }

  const parsed = stockReceiveSchema.safeParse({
    quantity: formData.get("quantity"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid quantity." };
  }

  const supabase = await createClient();
  const { data: medicine } = await supabase
    .from("medicines")
    .select("stock_quantity")
    .eq("id", medicineId)
    .single();

  if (!medicine) return { error: "Medicine not found." };

  const { error: updateError } = await supabase
    .from("medicines")
    .update({ stock_quantity: medicine.stock_quantity + parsed.data.quantity })
    .eq("id", medicineId);

  if (updateError) return { error: updateError.message };

  const { error: movementError } = await supabase.from("stock_movements").insert({
    medicine_id: medicineId,
    movement_type: "received",
    quantity: parsed.data.quantity,
    notes: parsed.data.notes || null,
    created_by: user.id,
  });

  if (movementError) return { error: movementError.message };

  revalidatePath("/pharmacy/inventory");
  revalidatePath("/pharmacy/stock-movements");
  return { success: "Stock received." };
}

export type ListStockMovementsParams = {
  page?: number;
  pageSize?: number;
};

export async function listStockMovements({ page = 1, pageSize = 30 }: ListStockMovementsParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count, error } = await supabase
    .from("stock_movements")
    .select("id, medicine_id, movement_type, quantity, notes, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error || !data) return { rows: [], count: 0 };

  const medicineIds = [...new Set(data.map((m) => m.medicine_id))];
  const { data: medicines } = await supabase
    .from("medicines")
    .select("id, name, unit")
    .in("id", medicineIds);
  const medicineMap = new Map((medicines ?? []).map((m) => [m.id, m]));

  const rows = data.map((movement) => ({
    ...movement,
    medicineName: medicineMap.get(movement.medicine_id)?.name ?? "Unknown medicine",
    unit: medicineMap.get(movement.medicine_id)?.unit ?? "",
  }));

  return { rows, count: count ?? 0 };
}
