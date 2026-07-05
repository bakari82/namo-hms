-- =====================================================================
-- NAMO HMS — Invoice number auto-generation
-- Format: INV-YYYY-XXXXXX
-- =====================================================================

create sequence if not exists invoice_number_seq;

create or replace function generate_invoice_number()
returns text
language plpgsql
as $$
declare
  next_val bigint;
begin
  next_val := nextval('invoice_number_seq');
  return 'INV-' || to_char(now(), 'YYYY') || '-' || lpad(next_val::text, 6, '0');
end;
$$;

create or replace function set_invoice_number()
returns trigger
language plpgsql
as $$
begin
  if new.invoice_number is null or new.invoice_number = '' then
    new.invoice_number := generate_invoice_number();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_invoices_number on invoices;
create trigger trg_invoices_number
  before insert on invoices
  for each row execute function set_invoice_number();
