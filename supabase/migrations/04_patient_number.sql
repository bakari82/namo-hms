-- =====================================================================
-- NAMO HMS — Patient number auto-generation
-- Format: NAMO-YYYY-XXXXX (global monotonic sequence, current year prefix)
-- =====================================================================

create sequence if not exists patient_number_seq;

create or replace function generate_patient_number()
returns text
language plpgsql
as $$
declare
  next_val bigint;
begin
  next_val := nextval('patient_number_seq');
  return 'NAMO-' || to_char(now(), 'YYYY') || '-' || lpad(next_val::text, 5, '0');
end;
$$;

create or replace function set_patient_number()
returns trigger
language plpgsql
as $$
begin
  if new.patient_number is null or new.patient_number = '' then
    new.patient_number := generate_patient_number();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_patients_number on patients;
create trigger trg_patients_number
  before insert on patients
  for each row execute function set_patient_number();
