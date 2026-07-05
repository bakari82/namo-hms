-- =====================================================================
-- NAMO HMS — Storage buckets
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('patient-photos', 'patient-photos', true)
on conflict (id) do nothing;

drop policy if exists "patient-photos read" on storage.objects;
create policy "patient-photos read" on storage.objects for select
  using (bucket_id = 'patient-photos');

drop policy if exists "patient-photos write" on storage.objects;
create policy "patient-photos write" on storage.objects for insert
  with check (
    bucket_id = 'patient-photos'
    and auth_is_active()
    and auth_role() in ('super_admin', 'receptionist', 'nurse', 'doctor')
  );

drop policy if exists "patient-photos update" on storage.objects;
create policy "patient-photos update" on storage.objects for update
  using (
    bucket_id = 'patient-photos'
    and auth_is_active()
    and auth_role() in ('super_admin', 'receptionist', 'nurse', 'doctor')
  );
