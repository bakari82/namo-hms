import type { UserRole } from "@/types/database";

export const HOSPITAL_NAME = "NAMO Hospital";
export const HOSPITAL_LOCATION = "Lodwar, Turkana County";
export const APP_NAME = "NAMO HMS";
export const TIMEZONE = "Africa/Nairobi";

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin",
  doctor: "Doctor",
  nurse: "Nurse",
  receptionist: "Receptionist",
  lab_technician: "Lab Technician",
  pharmacist: "Pharmacist",
  billing_officer: "Billing Officer",
  admin: "Admin",
};

export const ROLE_DEFAULT_ROUTE: Record<UserRole, string> = {
  super_admin: "/",
  admin: "/",
  doctor: "/",
  nurse: "/",
  receptionist: "/appointments",
  lab_technician: "/laboratory",
  pharmacist: "/pharmacy",
  billing_officer: "/billing",
};

export const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  scheduled: "Scheduled",
  arrived: "Arrived",
  in_progress: "In Progress",
  completed: "Completed",
  no_show: "No-show",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  unpaid: "Unpaid",
  partial: "Partially Paid",
  paid: "Paid",
  waived: "Waived",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  mpesa: "M-Pesa",
  nhif: "NHIF",
  sha: "SHA",
  bank_transfer: "Bank Transfer",
  insurance_other: "Other Insurance",
};

export const LAB_REQUEST_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const LAB_PRIORITY_LABELS: Record<string, string> = {
  routine: "Routine",
  urgent: "Urgent",
  stat: "STAT",
};

export const PRESCRIPTION_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  dispensed: "Dispensed",
  partially_dispensed: "Partially Dispensed",
  cancelled: "Cancelled",
};

// No service price list module exists yet (Settings/Phase 4) — this is the
// single source of truth for the OPD consultation fee until one does.
export const OPD_CONSULTATION_FEE = 500;
