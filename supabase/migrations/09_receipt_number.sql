-- =====================================================================
-- NAMO HMS — Payment receipt number auto-generation
-- Format: RCPT-YYYY-XXXXXX (mirrors 07_invoice_number.sql)
-- =====================================================================

create sequence if not exists receipt_number_seq;

create or replace function generate_receipt_number()
returns text
language plpgsql
as $$
declare
  next_val bigint;
begin
  next_val := nextval('receipt_number_seq');
  return 'RCPT-' || to_char(now(), 'YYYY') || '-' || lpad(next_val::text, 6, '0');
end;
$$;

create or replace function set_receipt_number()
returns trigger
language plpgsql
as $$
begin
  if new.receipt_number is null or new.receipt_number = '' then
    new.receipt_number := generate_receipt_number();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_payments_number on payments;
create trigger trg_payments_number
  before insert on payments
  for each row execute function set_receipt_number();
