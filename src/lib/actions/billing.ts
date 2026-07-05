"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionUser } from "@/lib/supabase/session";
import { paymentSchema } from "@/lib/validators/billing";
import type { PaymentMethod, PaymentStatus } from "@/types/database";

export type BillingActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
};

const CAN_MANAGE_BILLING = ["super_admin", "billing_officer", "receptionist"];

async function attachPatientNames<T extends { patient_id: string }>(
  rows: T[],
): Promise<(T & { patientName: string; patientNumber: string })[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();
  const patientIds = [...new Set(rows.map((r) => r.patient_id))];
  const { data: patients } = await supabase
    .from("patients")
    .select("id, first_name, last_name, patient_number")
    .in("id", patientIds);

  const patientMap = new Map((patients ?? []).map((p) => [p.id, p]));

  return rows.map((row) => {
    const patient = patientMap.get(row.patient_id);
    return {
      ...row,
      patientName: patient ? `${patient.first_name} ${patient.last_name}` : "Unknown patient",
      patientNumber: patient?.patient_number ?? "—",
    };
  });
}

export type ListInvoicesParams = {
  page?: number;
  pageSize?: number;
  query?: string;
  status?: string;
};

export async function listInvoices({ page = 1, pageSize = 20, query, status }: ListInvoicesParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let request = supabase
    .from("invoices")
    .select("id, patient_id, invoice_number, invoice_date, total, paid_amount, balance, payment_status", {
      count: "exact",
    });

  if (query?.trim()) {
    request = request.ilike("invoice_number", `%${query.trim()}%`);
  }

  if (status && status !== "all") {
    request = request.eq("payment_status", status as PaymentStatus);
  }

  const { data, count, error } = await request
    .order("invoice_date", { ascending: false })
    .range(from, to);

  if (error || !data) return { rows: [], count: 0 };
  const rows = await attachPatientNames(data);
  return { rows, count: count ?? 0 };
}

export async function getInvoiceDetail(id: string) {
  const supabase = await createClient();
  const { data: invoice } = await supabase.from("invoices").select("*").eq("id", id).single();
  if (!invoice) return null;

  const [{ data: patient }, { data: items }, { data: payments }] = await Promise.all([
    supabase.from("patients").select("id, first_name, last_name, patient_number, phone").eq("id", invoice.patient_id).single(),
    supabase.from("invoice_items").select("*").eq("invoice_id", id).order("created_at"),
    supabase.from("payments").select("*").eq("invoice_id", id).order("payment_date", { ascending: false }),
  ]);

  return {
    invoice,
    patient,
    items: items ?? [],
    payments: payments ?? [],
  };
}

export async function recordPayment(
  invoiceId: string,
  _prevState: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const user = await getSessionUser();
  if (!user || !CAN_MANAGE_BILLING.includes(user.role)) {
    return { error: "You do not have permission to record payments." };
  }

  const parsed = paymentSchema.safeParse({
    amount: formData.get("amount"),
    payment_method: formData.get("payment_method"),
    mpesa_transaction_id: formData.get("mpesa_transaction_id") ?? "",
    mpesa_phone: formData.get("mpesa_phone") ?? "",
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

  const { data: invoice } = await supabase
    .from("invoices")
    .select("patient_id, balance, total, paid_amount")
    .eq("id", invoiceId)
    .single();

  if (!invoice) return { error: "Invoice not found." };
  if (data.amount > invoice.balance) {
    return { error: `Amount exceeds outstanding balance of ${invoice.balance}.` };
  }

  const { error: paymentError } = await supabase.from("payments").insert({
    invoice_id: invoiceId,
    patient_id: invoice.patient_id,
    amount: data.amount,
    payment_method: data.payment_method as PaymentMethod,
    mpesa_transaction_id: data.mpesa_transaction_id || null,
    mpesa_phone: data.mpesa_phone || null,
    notes: data.notes || null,
    created_by: user.id,
  });

  if (paymentError) return { error: paymentError.message };

  const newPaidAmount = invoice.paid_amount + data.amount;
  const newBalance = invoice.total - newPaidAmount;
  const newStatus: PaymentStatus = newBalance <= 0 ? "paid" : "partial";

  const { error: invoiceError } = await supabase
    .from("invoices")
    .update({
      paid_amount: newPaidAmount,
      balance: Math.max(newBalance, 0),
      payment_status: newStatus,
      payment_method: data.payment_method as PaymentMethod,
    })
    .eq("id", invoiceId);

  if (invoiceError) return { error: invoiceError.message };

  revalidatePath(`/billing/${invoiceId}`);
  revalidatePath("/billing");
  revalidatePath("/billing/payments");
  return { success: "Payment recorded." };
}

export async function waiveInvoice(invoiceId: string) {
  const user = await getSessionUser();
  if (!user || !CAN_MANAGE_BILLING.includes(user.role)) {
    throw new Error("You do not have permission to waive invoices.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("invoices")
    .update({ payment_status: "waived", balance: 0 })
    .eq("id", invoiceId);

  if (error) throw new Error(error.message);
  revalidatePath(`/billing/${invoiceId}`);
  revalidatePath("/billing");
}

export type ListPaymentsParams = {
  page?: number;
  pageSize?: number;
  query?: string;
};

export async function listPayments({ page = 1, pageSize = 20, query }: ListPaymentsParams) {
  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let request = supabase
    .from("payments")
    .select("id, invoice_id, patient_id, payment_date, amount, payment_method, receipt_number", {
      count: "exact",
    });

  if (query?.trim()) {
    request = request.ilike("receipt_number", `%${query.trim()}%`);
  }

  const { data, count, error } = await request
    .order("payment_date", { ascending: false })
    .range(from, to);

  if (error || !data) return { rows: [], count: 0 };

  const invoiceIds = [...new Set(data.map((p) => p.invoice_id))];
  const { data: invoices } = await supabase
    .from("invoices")
    .select("id, invoice_number")
    .in("id", invoiceIds);
  const invoiceMap = new Map((invoices ?? []).map((i) => [i.id, i.invoice_number]));

  const withPatients = await attachPatientNames(data);
  const rows = withPatients.map((row) => ({
    ...row,
    invoiceNumber: invoiceMap.get(row.invoice_id) ?? "—",
  }));

  return { rows, count: count ?? 0 };
}

export type BillingSummary = {
  totalRevenue: number;
  totalOutstanding: number;
  invoiceCount: number;
  byPaymentMethod: { method: string; amount: number }[];
  byDay: { date: string; amount: number }[];
};

export async function getBillingSummary(fromDate: string, toDate: string): Promise<BillingSummary> {
  const supabase = await createClient();

  const [{ data: invoices }, { data: payments }] = await Promise.all([
    supabase
      .from("invoices")
      .select("total, balance")
      .gte("invoice_date", fromDate)
      .lte("invoice_date", toDate),
    supabase
      .from("payments")
      .select("amount, payment_method, payment_date")
      .gte("payment_date", fromDate)
      .lte("payment_date", `${toDate}T23:59:59`),
  ]);

  const totalRevenue = (payments ?? []).reduce((sum, p) => sum + Number(p.amount), 0);
  const totalOutstanding = (invoices ?? []).reduce((sum, i) => sum + Number(i.balance), 0);

  const methodTotals = new Map<string, number>();
  for (const p of payments ?? []) {
    methodTotals.set(p.payment_method, (methodTotals.get(p.payment_method) ?? 0) + Number(p.amount));
  }

  const dayTotals = new Map<string, number>();
  for (const p of payments ?? []) {
    const day = p.payment_date.slice(0, 10);
    dayTotals.set(day, (dayTotals.get(day) ?? 0) + Number(p.amount));
  }

  return {
    totalRevenue,
    totalOutstanding,
    invoiceCount: (invoices ?? []).length,
    byPaymentMethod: [...methodTotals.entries()].map(([method, amount]) => ({ method, amount })),
    byDay: [...dayTotals.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, amount]) => ({ date, amount })),
  };
}
