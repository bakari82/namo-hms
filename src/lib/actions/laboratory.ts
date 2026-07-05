"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/supabase/session";
import { labResultSchema } from "@/lib/validators/laboratory";
import type { LabPriority } from "@/types/database";

export type LabActionState = {
  error?: string;
  success?: string;
};

const CAN_ENTER_RESULTS = ["super_admin", "lab_technician"];

async function attachRequestContext<T extends { patient_id: string; requested_by: string }>(
  rows: T[],
): Promise<(T & { patientName: string; patientNumber: string; requestedByName: string })[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();

  const patientIds = [...new Set(rows.map((r) => r.patient_id))];
  const requesterIds = [...new Set(rows.map((r) => r.requested_by))];

  const [{ data: patients }, { data: requesters }] = await Promise.all([
    supabase.from("patients").select("id, first_name, last_name, patient_number").in("id", patientIds),
    supabase.from("profiles").select("id, full_name").in("id", requesterIds),
  ]);

  const patientMap = new Map((patients ?? []).map((p) => [p.id, p]));
  const requesterMap = new Map((requesters ?? []).map((r) => [r.id, r.full_name]));

  return rows.map((row) => {
    const patient = patientMap.get(row.patient_id);
    return {
      ...row,
      patientName: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown patient",
      patientNumber: patient?.patient_number ?? "—",
      requestedByName: requesterMap.get(row.requested_by) ?? "Unknown",
    };
  });
}

export type ListLabRequestsParams = {
  page?: number;
  pageSize?: number;
  priority?: string;
};

export async function listPendingLabRequests({ page = 1, pageSize = 20, priority }: ListLabRequestsParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let request = supabase
    .from("lab_requests")
    .select("id, patient_id, requested_by, status, priority, requested_at", { count: "exact" })
    .in("status", ["pending", "in_progress"]);

  if (priority && priority !== "all") {
    request = request.eq("priority", priority as LabPriority);
  }

  const { data, count, error } = await request
    .order("priority", { ascending: false })
    .order("requested_at", { ascending: true })
    .range(from, to);

  if (error || !data) return { rows: [], count: 0 };

  const requestIds = data.map((r) => r.id);
  const { data: items } = await supabase
    .from("lab_request_items")
    .select("lab_request_id, status")
    .in("lab_request_id", requestIds);

  const itemCounts = new Map<string, { total: number; completed: number }>();
  for (const item of items ?? []) {
    const counts = itemCounts.get(item.lab_request_id) ?? { total: 0, completed: 0 };
    counts.total += 1;
    if (item.status === "completed") counts.completed += 1;
    itemCounts.set(item.lab_request_id, counts);
  }

  const withContext = await attachRequestContext(data);
  const rows = withContext.map((row) => ({
    ...row,
    itemCounts: itemCounts.get(row.id) ?? { total: 0, completed: 0 },
  }));

  return { rows, count: count ?? 0 };
}

export async function getLabRequestDetail(id: string) {
  const supabase = await createClient();
  const { data: request } = await supabase.from("lab_requests").select("*").eq("id", id).single();
  if (!request) return null;

  const [{ data: patient }, { data: requester }, { data: items }] = await Promise.all([
    supabase
      .from("patients")
      .select("id, first_name, last_name, patient_number, date_of_birth, gender")
      .eq("id", request.patient_id)
      .single(),
    supabase.from("profiles").select("id, full_name").eq("id", request.requested_by).single(),
    supabase.from("lab_request_items").select("*").eq("lab_request_id", id).order("created_at"),
  ]);

  const testIds = [...new Set((items ?? []).map((i) => i.test_id))];
  const { data: tests } =
    testIds.length > 0
      ? await supabase.from("lab_tests").select("id, name, category").in("id", testIds)
      : { data: [] };
  const testMap = new Map((tests ?? []).map((t) => [t.id, t]));

  return {
    request,
    patient,
    requestedByName: requester?.full_name ?? "Unknown",
    items: (items ?? []).map((item) => ({ ...item, test: testMap.get(item.test_id) ?? null })),
  };
}

export async function saveLabResult(
  itemId: string,
  requestId: string,
  input: unknown,
): Promise<LabActionState> {
  const user = await getSessionUser();
  if (!user || !CAN_ENTER_RESULTS.includes(user.role)) {
    return { error: "Only lab technicians can enter results." };
  }

  const parsed = labResultSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid result." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("lab_request_items")
    .update({
      result: parsed.data.result,
      unit: parsed.data.unit || null,
      reference_range: parsed.data.reference_range || null,
      notes: parsed.data.notes || null,
      status: "completed",
    })
    .eq("id", itemId);

  if (error) return { error: error.message };

  const { data: items } = await supabase
    .from("lab_request_items")
    .select("status")
    .eq("lab_request_id", requestId);

  const allCompleted = (items ?? []).length > 0 && (items ?? []).every((i) => i.status === "completed");

  await supabase
    .from("lab_requests")
    .update(
      allCompleted
        ? { status: "completed", completed_at: new Date().toISOString() }
        : { status: "in_progress" },
    )
    .eq("id", requestId);

  revalidatePath(`/laboratory/${requestId}`);
  revalidatePath("/laboratory");
  revalidatePath("/laboratory/results");
  revalidatePath("/laboratory/reports");
  return { success: "Result saved." };
}

export type ListLabReportsParams = {
  page?: number;
  pageSize?: number;
  query?: string;
};

export async function listLabReports({ page = 1, pageSize = 20, query }: ListLabReportsParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let request = supabase
    .from("lab_requests")
    .select("id, patient_id, requested_by, status, priority, requested_at, completed_at", {
      count: "exact",
    })
    .eq("status", "completed");

  if (query?.trim()) {
    const term = query.trim();
    const { data: matchingPatients } = await supabase
      .from("patients")
      .select("id")
      .or(`first_name.ilike.%${term}%,last_name.ilike.%${term}%,patient_number.ilike.%${term}%`);
    const matchingIds = (matchingPatients ?? []).map((p) => p.id);
    if (matchingIds.length === 0) return { rows: [], count: 0 };
    request = request.in("patient_id", matchingIds);
  }

  const { data, count, error } = await request
    .order("completed_at", { ascending: false })
    .range(from, to);

  if (error || !data) return { rows: [], count: 0 };

  const rows = await attachRequestContext(data);
  return { rows, count: count ?? 0 };
}

export type ListPendingLabItemsParams = {
  page?: number;
  pageSize?: number;
};

export async function listPendingLabItems({ page = 1, pageSize = 20 }: ListPendingLabItemsParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: items, count, error } = await supabase
    .from("lab_request_items")
    .select("id, lab_request_id, test_id, status", { count: "exact" })
    .in("status", ["pending", "in_progress"])
    .order("created_at", { ascending: true })
    .range(from, to);

  if (error || !items || items.length === 0) return { rows: [], count: 0 };

  const requestIds = [...new Set(items.map((i) => i.lab_request_id))];
  const testIds = [...new Set(items.map((i) => i.test_id))];

  const [{ data: requests }, { data: tests }] = await Promise.all([
    supabase.from("lab_requests").select("id, patient_id, priority, requested_at").in("id", requestIds),
    supabase.from("lab_tests").select("id, name, category").in("id", testIds),
  ]);

  const requestMap = new Map((requests ?? []).map((r) => [r.id, r]));
  const testMap = new Map((tests ?? []).map((t) => [t.id, t]));
  const patientIds = [...new Set((requests ?? []).map((r) => r.patient_id))];
  const { data: patients } = await supabase
    .from("patients")
    .select("id, first_name, last_name, patient_number")
    .in("id", patientIds);
  const patientMap = new Map((patients ?? []).map((p) => [p.id, p]));

  const rows = items.map((item) => {
    const req = requestMap.get(item.lab_request_id);
    const patient = req ? patientMap.get(req.patient_id) : undefined;
    return {
      id: item.id,
      lab_request_id: item.lab_request_id,
      status: item.status,
      test: testMap.get(item.test_id) ?? null,
      priority: req?.priority ?? "routine",
      requested_at: req?.requested_at ?? "",
      patientName: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown patient",
      patientNumber: patient?.patient_number ?? "—",
    };
  });

  return { rows, count: count ?? 0 };
}
