-- =====================================================================
-- NAMO HMS — Prevent double-booking a doctor at the database level
-- A stored generated range column + GiST exclusion constraint makes this
-- race-safe (an application-level pre-check alone is not, under
-- concurrent requests).
-- =====================================================================

create extension if not exists btree_gist;

alter table appointments
  add column if not exists time_range int4range
  generated always as (
    int4range(
      (extract(hour from appointment_time)::int * 60 + extract(minute from appointment_time)::int),
      (extract(hour from appointment_time)::int * 60 + extract(minute from appointment_time)::int)
        + duration_minutes
    )
  ) stored;

alter table appointments drop constraint if exists no_double_booking;
alter table appointments
  add constraint no_double_booking
  exclude using gist (
    doctor_id with =,
    appointment_date with =,
    time_range with &&
  ) where (status not in ('cancelled', 'no_show'));
