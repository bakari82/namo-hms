// Hand-written to match supabase/migrations/01_schema.sql.
// Once the project is linked to a live Supabase instance, regenerate with:
//   npx supabase gen types typescript --linked > src/types/database.ts
// and re-apply any hand additions below.
//
// NOTE: Row/Insert/Update shapes must be `type` aliases, not `interface`s.
// Supabase's GenericTable constrains Row to `Record<string, unknown>`, and
// TypeScript's structural check for that only passes for object type
// aliases — interfaces never satisfy an index-signature constraint, even
// when structurally identical, which silently collapses every `.from()`
// call's inferred type to `never`.

export type UserRole =
  | "super_admin"
  | "doctor"
  | "nurse"
  | "receptionist"
  | "lab_technician"
  | "pharmacist"
  | "billing_officer"
  | "admin";

export type AppointmentStatus =
  | "scheduled"
  | "arrived"
  | "in_progress"
  | "completed"
  | "no_show"
  | "cancelled";

export type AppointmentType = "opd_consultation" | "follow_up" | "procedure" | "specialist";
export type VisitType = "opd" | "ipd";
export type VisitStatus = "active" | "completed" | "discharged" | "cancelled";
export type DiagnosisType = "primary" | "secondary" | "differential";
export type PrescriptionStatus = "pending" | "dispensed" | "partially_dispensed" | "cancelled";
export type LabRequestStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type LabPriority = "routine" | "urgent" | "stat";
export type StockMovementType = "received" | "dispensed" | "adjusted" | "expired" | "returned";
export type BedStatus = "available" | "occupied" | "maintenance" | "reserved";
export type PaymentStatus = "unpaid" | "partial" | "paid" | "waived";
export type PaymentMethod = "cash" | "mpesa" | "nhif" | "sha" | "bank_transfer" | "insurance_other";
export type NotificationType = "info" | "success" | "warning" | "critical";

type Timestamped = {
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
};

export type ProfileRow = Timestamped & {
  id: string;
  employee_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  department: string | null;
  avatar_url: string | null;
  is_active: boolean;
};

export type PatientRow = Timestamped & {
  id: string;
  patient_number: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: "male" | "female" | "other";
  national_id: string | null;
  phone: string | null;
  next_of_kin_name: string | null;
  next_of_kin_phone: string | null;
  next_of_kin_relationship: string | null;
  blood_group: string | null;
  allergies: string[] | null;
  nhif_number: string | null;
  sha_number: string | null;
  photo_url: string | null;
  registration_date: string;
  is_active: boolean;
};

export type AppointmentRow = Timestamped & {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  created_by: string | null;
};

export type WardRow = Timestamped & {
  id: string;
  name: string;
  type: string;
  capacity: number;
  floor: string | null;
  is_active: boolean;
};

export type BedRow = Timestamped & {
  id: string;
  ward_id: string;
  bed_number: string;
  status: BedStatus;
  patient_id: string | null;
  admitted_at: string | null;
};

export type VisitRow = Timestamped & {
  id: string;
  patient_id: string;
  doctor_id: string | null;
  visit_date: string;
  visit_type: VisitType;
  chief_complaint: string | null;
  diagnosis: string | null;
  treatment_plan: string | null;
  discharge_date: string | null;
  ward_id: string | null;
  bed_id: string | null;
  status: VisitStatus;
};

export type VitalsRow = Timestamped & {
  id: string;
  visit_id: string;
  patient_id: string;
  recorded_by: string | null;
  recorded_at: string;
  temperature: number | null;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  pulse_rate: number | null;
  respiratory_rate: number | null;
  oxygen_saturation: number | null;
  weight: number | null;
  height: number | null;
  bmi: number | null;
  blood_glucose: number | null;
  notes: string | null;
};

export type ClinicalNoteRow = Timestamped & {
  id: string;
  visit_id: string;
  doctor_id: string;
  note_type: string;
  subjective: string | null;
  objective: string | null;
  assessment: string | null;
  plan: string | null;
};

export type DiagnosisRow = Timestamped & {
  id: string;
  visit_id: string;
  icd10_code: string;
  description: string;
  diagnosis_type: DiagnosisType;
  is_primary: boolean;
};

export type MedicineRow = Timestamped & {
  id: string;
  name: string;
  generic_name: string | null;
  category: string | null;
  unit: string;
  stock_quantity: number;
  reorder_level: number;
  buying_price: number;
  selling_price: number;
  expiry_date: string | null;
  supplier: string | null;
  is_active: boolean;
};

export type PrescriptionRow = Timestamped & {
  id: string;
  visit_id: string;
  patient_id: string;
  prescribed_by: string;
  prescription_date: string;
  status: PrescriptionStatus;
  notes: string | null;
};

export type PrescriptionItemRow = Timestamped & {
  id: string;
  prescription_id: string;
  medicine_id: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  instructions: string | null;
};

export type LabTestRow = Timestamped & {
  id: string;
  name: string;
  category: string;
  price: number;
  turnaround_hours: number;
  is_active: boolean;
};

export type LabRequestRow = Timestamped & {
  id: string;
  visit_id: string;
  patient_id: string;
  requested_by: string;
  status: LabRequestStatus;
  priority: LabPriority;
  notes: string | null;
  requested_at: string;
  completed_at: string | null;
};

export type LabRequestItemRow = Timestamped & {
  id: string;
  lab_request_id: string;
  test_id: string;
  status: LabRequestStatus;
  result: string | null;
  unit: string | null;
  reference_range: string | null;
  notes: string | null;
};

export type StockMovementRow = Timestamped & {
  id: string;
  medicine_id: string;
  movement_type: StockMovementType;
  quantity: number;
  reference_id: string | null;
  notes: string | null;
  created_by: string | null;
};

export type InvoiceRow = Timestamped & {
  id: string;
  patient_id: string;
  visit_id: string | null;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paid_amount: number;
  balance: number;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  nhif_claim: boolean;
  sha_claim: boolean;
  notes: string | null;
};

export type InvoiceItemRow = Timestamped & {
  id: string;
  invoice_id: string;
  item_type: string;
  item_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total: number;
};

export type PaymentRow = Timestamped & {
  id: string;
  invoice_id: string;
  patient_id: string;
  payment_date: string;
  amount: number;
  payment_method: PaymentMethod;
  mpesa_transaction_id: string | null;
  mpesa_phone: string | null;
  receipt_number: string;
  notes: string | null;
  created_by: string | null;
};

export type StaffRow = Timestamped & {
  id: string;
  profile_id: string;
  specialization: string | null;
  license_number: string | null;
  department: string | null;
  employment_type: string | null;
  salary: number | null;
  hire_date: string | null;
};

export type AuditLogRow = {
  id: string;
  user_id: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
};

export type SystemSettingRow = {
  id: string;
  key: string;
  value: unknown;
  description: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

type TableDef<Row> = {
  Row: Row;
  Insert: Partial<Row> & Record<string, unknown>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<ProfileRow>;
      patients: TableDef<PatientRow>;
      appointments: TableDef<AppointmentRow>;
      wards: TableDef<WardRow>;
      beds: TableDef<BedRow>;
      visits: TableDef<VisitRow>;
      vitals: TableDef<VitalsRow>;
      clinical_notes: TableDef<ClinicalNoteRow>;
      diagnoses: TableDef<DiagnosisRow>;
      medicines: TableDef<MedicineRow>;
      prescriptions: TableDef<PrescriptionRow>;
      prescription_items: TableDef<PrescriptionItemRow>;
      lab_tests: TableDef<LabTestRow>;
      lab_requests: TableDef<LabRequestRow>;
      lab_request_items: TableDef<LabRequestItemRow>;
      stock_movements: TableDef<StockMovementRow>;
      invoices: TableDef<InvoiceRow>;
      invoice_items: TableDef<InvoiceItemRow>;
      payments: TableDef<PaymentRow>;
      staff: TableDef<StaffRow>;
      audit_logs: TableDef<AuditLogRow>;
      notifications: TableDef<NotificationRow>;
      system_settings: TableDef<SystemSettingRow>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
