-- =====================================================================
-- NAMO HMS — Supabase PostgreSQL Schema
-- Digital Craft Consultancy (DCC) — NAMO Hospital, Lodwar, Turkana County
-- =====================================================================
-- Conventions:
--   * uuid primary keys (gen_random_uuid())
--   * created_at / updated_at / is_deleted on every table
--   * updated_at maintained via trigger
--   * RLS enabled on every table; policies added per-role in 02_policies.sql
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type user_role as enum (
  'super_admin', 'doctor', 'nurse', 'receptionist',
  'lab_technician', 'pharmacist', 'billing_officer', 'admin'
);

create type appointment_status as enum (
  'scheduled', 'arrived', 'in_progress', 'completed', 'no_show', 'cancelled'
);

create type appointment_type as enum (
  'opd_consultation', 'follow_up', 'procedure', 'specialist'
);

create type visit_type as enum ('opd', 'ipd');
create type visit_status as enum ('active', 'completed', 'discharged', 'cancelled');

create type diagnosis_type as enum ('primary', 'secondary', 'differential');

create type prescription_status as enum ('pending', 'dispensed', 'partially_dispensed', 'cancelled');

create type lab_request_status as enum ('pending', 'in_progress', 'completed', 'cancelled');
create type lab_priority as enum ('routine', 'urgent', 'stat');

create type stock_movement_type as enum ('received', 'dispensed', 'adjusted', 'expired', 'returned');

create type bed_status as enum ('available', 'occupied', 'maintenance', 'reserved');

create type payment_status as enum ('unpaid', 'partial', 'paid', 'waived');
create type payment_method as enum ('cash', 'mpesa', 'nhif', 'sha', 'bank_transfer', 'insurance_other');

create type notification_type as enum ('info', 'success', 'warning', 'critical');

-- ---------------------------------------------------------------------
-- Helper: updated_at trigger
-- ---------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ---------------------------------------------------------------------
-- profiles (extends auth.users)
-- ---------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  employee_id text unique,
  full_name text not null,
  email text not null unique,
  phone text,
  role user_role not null,
  department text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create trigger trg_profiles_updated before update on profiles
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- patients
-- ---------------------------------------------------------------------
create table if not exists patients (
  id uuid primary key default gen_random_uuid(),
  patient_number text not null unique, -- NAMO-YYYY-XXXXX
  first_name text not null,
  last_name text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('male', 'female', 'other')),
  national_id text,
  phone text,
  next_of_kin_name text,
  next_of_kin_phone text,
  next_of_kin_relationship text,
  blood_group text check (blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-', null)),
  allergies text[],
  nhif_number text,
  sha_number text,
  photo_url text,
  registration_date date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_patients_search on patients (last_name, first_name);
create index if not exists idx_patients_phone on patients (phone);
create trigger trg_patients_updated before update on patients
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- appointments
-- ---------------------------------------------------------------------
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id),
  doctor_id uuid not null references profiles(id),
  appointment_date date not null,
  appointment_time time not null,
  duration_minutes int not null default 30,
  type appointment_type not null default 'opd_consultation',
  status appointment_status not null default 'scheduled',
  reason text,
  notes text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_appointments_date on appointments (appointment_date, doctor_id);
create trigger trg_appointments_updated before update on appointments
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- wards & beds (created before visits, since visits reference beds)
-- ---------------------------------------------------------------------
create table if not exists wards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null, -- Male, Female, Paediatric, Maternity, ICU, etc.
  capacity int not null,
  floor text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create trigger trg_wards_updated before update on wards
  for each row execute function set_updated_at();

create table if not exists beds (
  id uuid primary key default gen_random_uuid(),
  ward_id uuid not null references wards(id),
  bed_number text not null,
  status bed_status not null default 'available',
  patient_id uuid references patients(id),
  admitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false,
  unique (ward_id, bed_number)
);
create trigger trg_beds_updated before update on beds
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- visits / encounters
-- ---------------------------------------------------------------------
create table if not exists visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id),
  doctor_id uuid references profiles(id),
  visit_date timestamptz not null default now(),
  visit_type visit_type not null default 'opd',
  chief_complaint text,
  diagnosis text,
  treatment_plan text,
  discharge_date timestamptz,
  ward_id uuid references wards(id),
  bed_id uuid references beds(id),
  status visit_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_visits_patient on visits (patient_id, visit_date desc);
create index if not exists idx_visits_doctor on visits (doctor_id, visit_date desc);
create trigger trg_visits_updated before update on visits
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- vitals
-- ---------------------------------------------------------------------
create table if not exists vitals (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id),
  patient_id uuid not null references patients(id),
  recorded_by uuid references profiles(id),
  recorded_at timestamptz not null default now(),
  temperature numeric(4,1),
  blood_pressure_systolic int,
  blood_pressure_diastolic int,
  pulse_rate int,
  respiratory_rate int,
  oxygen_saturation int,
  weight numeric(5,2),
  height numeric(5,2),
  bmi numeric(4,1),
  blood_glucose numeric(5,1),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_vitals_visit on vitals (visit_id);
create trigger trg_vitals_updated before update on vitals
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- clinical_notes (SOAP)
-- ---------------------------------------------------------------------
create table if not exists clinical_notes (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id),
  doctor_id uuid not null references profiles(id),
  note_type text not null default 'soap',
  subjective text,
  objective text,
  assessment text,
  plan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_clinical_notes_visit on clinical_notes (visit_id);
create trigger trg_clinical_notes_updated before update on clinical_notes
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- diagnoses (ICD-10)
-- ---------------------------------------------------------------------
create table if not exists diagnoses (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id),
  icd10_code text not null,
  description text not null,
  diagnosis_type diagnosis_type not null default 'primary',
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_diagnoses_visit on diagnoses (visit_id);
create trigger trg_diagnoses_updated before update on diagnoses
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- medicines (declared before prescription_items references it)
-- ---------------------------------------------------------------------
create table if not exists medicines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  generic_name text,
  category text,
  unit text not null, -- tablet, ml, vial, etc.
  stock_quantity numeric(10,2) not null default 0,
  reorder_level numeric(10,2) not null default 10,
  buying_price numeric(10,2) not null default 0,
  selling_price numeric(10,2) not null default 0,
  expiry_date date,
  supplier text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_medicines_name on medicines (name);
create trigger trg_medicines_updated before update on medicines
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- prescriptions
-- ---------------------------------------------------------------------
create table if not exists prescriptions (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id),
  patient_id uuid not null references patients(id),
  prescribed_by uuid not null references profiles(id),
  prescription_date timestamptz not null default now(),
  status prescription_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_prescriptions_patient on prescriptions (patient_id);
create trigger trg_prescriptions_updated before update on prescriptions
  for each row execute function set_updated_at();

create table if not exists prescription_items (
  id uuid primary key default gen_random_uuid(),
  prescription_id uuid not null references prescriptions(id) on delete cascade,
  medicine_id uuid not null references medicines(id),
  dosage text not null,
  frequency text not null,
  duration text not null,
  quantity numeric(10,2) not null,
  instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_prescription_items_prescription on prescription_items (prescription_id);
create trigger trg_prescription_items_updated before update on prescription_items
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- laboratory
-- ---------------------------------------------------------------------
create table if not exists lab_tests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null, -- Haematology, Biochemistry, Microbiology, Urinalysis, Radiology
  price numeric(10,2) not null default 0,
  turnaround_hours int not null default 24,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create trigger trg_lab_tests_updated before update on lab_tests
  for each row execute function set_updated_at();

create table if not exists lab_requests (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references visits(id),
  patient_id uuid not null references patients(id),
  requested_by uuid not null references profiles(id),
  status lab_request_status not null default 'pending',
  priority lab_priority not null default 'routine',
  notes text,
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_lab_requests_status on lab_requests (status, priority);
create trigger trg_lab_requests_updated before update on lab_requests
  for each row execute function set_updated_at();

create table if not exists lab_request_items (
  id uuid primary key default gen_random_uuid(),
  lab_request_id uuid not null references lab_requests(id) on delete cascade,
  test_id uuid not null references lab_tests(id),
  status lab_request_status not null default 'pending',
  result text,
  unit text,
  reference_range text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_lab_request_items_request on lab_request_items (lab_request_id);
create trigger trg_lab_request_items_updated before update on lab_request_items
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- pharmacy stock movements
-- ---------------------------------------------------------------------
create table if not exists stock_movements (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null references medicines(id),
  movement_type stock_movement_type not null,
  quantity numeric(10,2) not null,
  reference_id uuid, -- e.g. prescription_id for dispensed movements
  notes text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_stock_movements_medicine on stock_movements (medicine_id, created_at desc);
create trigger trg_stock_movements_updated before update on stock_movements
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- billing
-- ---------------------------------------------------------------------
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id),
  visit_id uuid references visits(id),
  invoice_number text not null unique, -- INV-YYYY-XXXXXX
  invoice_date date not null default current_date,
  due_date date,
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  paid_amount numeric(12,2) not null default 0,
  balance numeric(12,2) not null default 0,
  payment_status payment_status not null default 'unpaid',
  payment_method payment_method,
  nhif_claim boolean not null default false,
  sha_claim boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_invoices_patient on invoices (patient_id);
create index if not exists idx_invoices_status on invoices (payment_status);
create trigger trg_invoices_updated before update on invoices
  for each row execute function set_updated_at();

create table if not exists invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id) on delete cascade,
  item_type text not null, -- consultation, lab, pharmacy, procedure, bed, other
  item_id uuid,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_invoice_items_invoice on invoice_items (invoice_id);
create trigger trg_invoice_items_updated before update on invoice_items
  for each row execute function set_updated_at();

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references invoices(id),
  patient_id uuid not null references patients(id),
  payment_date timestamptz not null default now(),
  amount numeric(12,2) not null,
  payment_method payment_method not null,
  mpesa_transaction_id text,
  mpesa_phone text,
  receipt_number text not null unique,
  notes text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create index if not exists idx_payments_invoice on payments (invoice_id);
create trigger trg_payments_updated before update on payments
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- staff
-- ---------------------------------------------------------------------
create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) unique,
  specialization text,
  license_number text,
  department text,
  employment_type text, -- full_time, part_time, locum
  salary numeric(12,2),
  hire_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_deleted boolean not null default false
);
create trigger trg_staff_updated before update on staff
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- system
-- ---------------------------------------------------------------------
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  action text not null, -- create, update, delete
  resource text not null, -- table name
  resource_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_resource on audit_logs (resource, resource_id);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  title text not null,
  message text not null,
  type notification_type not null default 'info',
  is_read boolean not null default false,
  action_url text,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on notifications (user_id, is_read);

create table if not exists system_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  description text,
  updated_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_system_settings_updated before update on system_settings
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- Enable RLS on all tables (policies defined in 02_policies.sql)
-- ---------------------------------------------------------------------
alter table profiles enable row level security;
alter table patients enable row level security;
alter table appointments enable row level security;
alter table wards enable row level security;
alter table beds enable row level security;
alter table visits enable row level security;
alter table vitals enable row level security;
alter table clinical_notes enable row level security;
alter table diagnoses enable row level security;
alter table medicines enable row level security;
alter table prescriptions enable row level security;
alter table prescription_items enable row level security;
alter table lab_tests enable row level security;
alter table lab_requests enable row level security;
alter table lab_request_items enable row level security;
alter table stock_movements enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table payments enable row level security;
alter table staff enable row level security;
alter table audit_logs enable row level security;
alter table notifications enable row level security;
alter table system_settings enable row level security;
