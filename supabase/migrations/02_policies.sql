-- =====================================================================
-- NAMO HMS — Row Level Security Policies
-- Run after 01_schema.sql
-- =====================================================================
-- Helper: current user's role, read from profiles table
create or replace function auth_role()
returns user_role
language sql
security definer
stable
as $$
  select role from profiles where id = auth.uid();
$$;

create or replace function auth_is_active()
returns boolean
language sql
security definer
stable
as $$
  select coalesce((select is_active from profiles where id = auth.uid()), false);
$$;

-- ---------------------------------------------------------------------
-- profiles: users read their own row; super_admin/admin read & manage all
-- ---------------------------------------------------------------------
drop policy if exists profiles_select_self_or_admin on profiles;
create policy profiles_select_self_or_admin on profiles for select
  using (id = auth.uid() or auth_role() in ('super_admin', 'admin'));

drop policy if exists profiles_update_self_or_admin on profiles;
create policy profiles_update_self_or_admin on profiles for update
  using (id = auth.uid() or auth_role() = 'super_admin');

drop policy if exists profiles_insert_admin on profiles;
create policy profiles_insert_admin on profiles for insert
  with check (auth_role() = 'super_admin');

drop policy if exists profiles_delete_admin on profiles;
create policy profiles_delete_admin on profiles for delete
  using (auth_role() = 'super_admin');

-- ---------------------------------------------------------------------
-- patients: clinical + front-office roles can read/write; lab/pharmacy read-only
-- ---------------------------------------------------------------------
drop policy if exists patients_select on patients;
create policy patients_select on patients for select
  using (auth_is_active() and auth_role() in (
    'super_admin','admin','doctor','nurse','receptionist','lab_technician','pharmacist','billing_officer'
  ));

drop policy if exists patients_write on patients;
create policy patients_write on patients for insert with check (
  auth_is_active() and auth_role() in ('super_admin','receptionist','nurse','doctor')
);

drop policy if exists patients_update on patients;
create policy patients_update on patients for update using (
  auth_is_active() and auth_role() in ('super_admin','receptionist','nurse','doctor')
);

-- ---------------------------------------------------------------------
-- appointments
-- ---------------------------------------------------------------------
drop policy if exists appointments_select on appointments;
create policy appointments_select on appointments for select using (
  auth_is_active() and (
    auth_role() in ('super_admin','admin','receptionist','nurse')
    or (auth_role() = 'doctor' and doctor_id = auth.uid())
  )
);

drop policy if exists appointments_write on appointments;
create policy appointments_write on appointments for insert with check (
  auth_is_active() and auth_role() in ('super_admin','receptionist','doctor')
);

drop policy if exists appointments_update on appointments;
create policy appointments_update on appointments for update using (
  auth_is_active() and (
    auth_role() in ('super_admin','receptionist')
    or (auth_role() = 'doctor' and doctor_id = auth.uid())
  )
);

-- ---------------------------------------------------------------------
-- visits, vitals, clinical_notes, diagnoses: clinical staff only
-- ---------------------------------------------------------------------
drop policy if exists visits_select on visits;
create policy visits_select on visits for select using (
  auth_is_active() and auth_role() in ('super_admin','admin','doctor','nurse','receptionist','billing_officer')
);
drop policy if exists visits_write on visits;
create policy visits_write on visits for insert with check (
  auth_is_active() and auth_role() in ('super_admin','doctor','nurse','receptionist')
);
drop policy if exists visits_update on visits;
create policy visits_update on visits for update using (
  auth_is_active() and auth_role() in ('super_admin','doctor','nurse')
);

drop policy if exists vitals_all on vitals;
create policy vitals_all on vitals for all using (
  auth_is_active() and auth_role() in ('super_admin','doctor','nurse')
) with check (
  auth_is_active() and auth_role() in ('super_admin','doctor','nurse')
);

drop policy if exists clinical_notes_all on clinical_notes;
create policy clinical_notes_all on clinical_notes for all using (
  auth_is_active() and auth_role() in ('super_admin','doctor')
) with check (
  auth_is_active() and auth_role() in ('super_admin','doctor')
);

drop policy if exists diagnoses_all on diagnoses;
create policy diagnoses_all on diagnoses for all using (
  auth_is_active() and auth_role() in ('super_admin','doctor')
) with check (
  auth_is_active() and auth_role() in ('super_admin','doctor')
);

-- ---------------------------------------------------------------------
-- wards & beds: nurses/admin manage, doctors read
-- ---------------------------------------------------------------------
drop policy if exists wards_select on wards;
create policy wards_select on wards for select using (auth_is_active());
drop policy if exists wards_write on wards;
create policy wards_write on wards for all using (
  auth_is_active() and auth_role() in ('super_admin','admin','nurse')
) with check (
  auth_is_active() and auth_role() in ('super_admin','admin','nurse')
);

drop policy if exists beds_select on beds;
create policy beds_select on beds for select using (auth_is_active());
drop policy if exists beds_write on beds;
create policy beds_write on beds for all using (
  auth_is_active() and auth_role() in ('super_admin','admin','nurse')
) with check (
  auth_is_active() and auth_role() in ('super_admin','admin','nurse')
);

-- ---------------------------------------------------------------------
-- pharmacy: medicines, prescriptions, stock
-- ---------------------------------------------------------------------
drop policy if exists medicines_select on medicines;
create policy medicines_select on medicines for select using (auth_is_active());
drop policy if exists medicines_write on medicines;
create policy medicines_write on medicines for all using (
  auth_is_active() and auth_role() in ('super_admin','pharmacist')
) with check (
  auth_is_active() and auth_role() in ('super_admin','pharmacist')
);

drop policy if exists prescriptions_select on prescriptions;
create policy prescriptions_select on prescriptions for select using (
  auth_is_active() and auth_role() in ('super_admin','doctor','pharmacist','nurse')
);
drop policy if exists prescriptions_write on prescriptions;
create policy prescriptions_write on prescriptions for insert with check (
  auth_is_active() and auth_role() in ('super_admin','doctor')
);
drop policy if exists prescriptions_update on prescriptions;
create policy prescriptions_update on prescriptions for update using (
  auth_is_active() and auth_role() in ('super_admin','doctor','pharmacist')
);

drop policy if exists prescription_items_all on prescription_items;
create policy prescription_items_all on prescription_items for all using (
  auth_is_active() and auth_role() in ('super_admin','doctor','pharmacist')
) with check (
  auth_is_active() and auth_role() in ('super_admin','doctor','pharmacist')
);

drop policy if exists stock_movements_all on stock_movements;
create policy stock_movements_all on stock_movements for all using (
  auth_is_active() and auth_role() in ('super_admin','pharmacist')
) with check (
  auth_is_active() and auth_role() in ('super_admin','pharmacist')
);

-- ---------------------------------------------------------------------
-- laboratory
-- ---------------------------------------------------------------------
drop policy if exists lab_tests_select on lab_tests;
create policy lab_tests_select on lab_tests for select using (auth_is_active());
drop policy if exists lab_tests_write on lab_tests;
create policy lab_tests_write on lab_tests for all using (
  auth_is_active() and auth_role() in ('super_admin','lab_technician')
) with check (
  auth_is_active() and auth_role() in ('super_admin','lab_technician')
);

drop policy if exists lab_requests_select on lab_requests;
create policy lab_requests_select on lab_requests for select using (
  auth_is_active() and auth_role() in ('super_admin','doctor','lab_technician','nurse')
);
drop policy if exists lab_requests_write on lab_requests;
create policy lab_requests_write on lab_requests for insert with check (
  auth_is_active() and auth_role() in ('super_admin','doctor')
);
drop policy if exists lab_requests_update on lab_requests;
create policy lab_requests_update on lab_requests for update using (
  auth_is_active() and auth_role() in ('super_admin','lab_technician','doctor')
);

drop policy if exists lab_request_items_all on lab_request_items;
create policy lab_request_items_all on lab_request_items for all using (
  auth_is_active() and auth_role() in ('super_admin','doctor','lab_technician')
) with check (
  auth_is_active() and auth_role() in ('super_admin','doctor','lab_technician')
);

-- ---------------------------------------------------------------------
-- billing
-- ---------------------------------------------------------------------
drop policy if exists invoices_select on invoices;
create policy invoices_select on invoices for select using (
  auth_is_active() and auth_role() in ('super_admin','admin','billing_officer','receptionist','doctor')
);
drop policy if exists invoices_write on invoices;
create policy invoices_write on invoices for all using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
) with check (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
);

drop policy if exists invoice_items_all on invoice_items;
create policy invoice_items_all on invoice_items for all using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
) with check (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
);

drop policy if exists payments_all on payments;
create policy payments_all on payments for all using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
) with check (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
);

-- ---------------------------------------------------------------------
-- staff, audit_logs, notifications, system_settings
-- ---------------------------------------------------------------------
drop policy if exists staff_select on staff;
create policy staff_select on staff for select using (
  auth_is_active() and auth_role() in ('super_admin','admin')
);
drop policy if exists staff_write on staff;
create policy staff_write on staff for all using (
  auth_role() = 'super_admin'
) with check (
  auth_role() = 'super_admin'
);

drop policy if exists audit_logs_select on audit_logs;
create policy audit_logs_select on audit_logs for select using (
  auth_role() in ('super_admin','admin')
);
drop policy if exists audit_logs_insert on audit_logs;
create policy audit_logs_insert on audit_logs for insert with check (auth_is_active());

drop policy if exists notifications_own on notifications;
create policy notifications_own on notifications for all using (
  user_id = auth.uid()
) with check (
  user_id = auth.uid()
);

drop policy if exists system_settings_select on system_settings;
create policy system_settings_select on system_settings for select using (auth_is_active());
drop policy if exists system_settings_write on system_settings;
create policy system_settings_write on system_settings for all using (
  auth_role() = 'super_admin'
) with check (
  auth_role() = 'super_admin'
);
