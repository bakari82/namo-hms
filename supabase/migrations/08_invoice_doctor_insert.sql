-- =====================================================================
-- NAMO HMS — Allow doctors to create invoices via completeVisit()
-- completeVisit() runs as the signed-in doctor (RLS-scoped client, not a
-- service role), so the original invoices_write / invoice_items_all "for
-- all" policies silently blocked the auto-generated OPD invoice insert.
-- Split into insert (doctor allowed) vs update/delete (billing staff only).
-- =====================================================================

drop policy if exists invoices_write on invoices;
drop policy if exists invoices_insert on invoices;
create policy invoices_insert on invoices for insert with check (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist','doctor')
);

drop policy if exists invoices_update on invoices;
create policy invoices_update on invoices for update using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
);

drop policy if exists invoices_delete on invoices;
create policy invoices_delete on invoices for delete using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer')
);

drop policy if exists invoice_items_all on invoice_items;
drop policy if exists invoice_items_insert on invoice_items;
create policy invoice_items_insert on invoice_items for insert with check (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist','doctor')
);

drop policy if exists invoice_items_update on invoice_items;
create policy invoice_items_update on invoice_items for update using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer','receptionist')
);

drop policy if exists invoice_items_delete on invoice_items;
create policy invoice_items_delete on invoice_items for delete using (
  auth_is_active() and auth_role() in ('super_admin','billing_officer')
);
