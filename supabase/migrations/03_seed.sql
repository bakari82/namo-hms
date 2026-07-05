-- =====================================================================
-- NAMO HMS — Development Seed Data
-- NOTE: profiles rows require matching auth.users rows to exist first
-- (create via Supabase Auth — dashboard or supabase.auth.admin.createUser).
-- This file seeds everything that does NOT depend on auth.users, plus
-- placeholder INSERTs for profiles/staff that assume the five auth users
-- below have already been created with these exact UUIDs.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Wards & Beds
-- ---------------------------------------------------------------------
insert into wards (id, name, type, capacity, floor) values
  ('a1000000-0000-0000-0000-000000000001', 'Male Ward', 'Male', 12, 'Ground Floor'),
  ('a1000000-0000-0000-0000-000000000002', 'Female Ward', 'Female', 12, 'Ground Floor'),
  ('a1000000-0000-0000-0000-000000000003', 'Paediatric Ward', 'Paediatric', 8, 'First Floor')
on conflict (id) do nothing;

insert into beds (ward_id, bed_number, status)
select 'a1000000-0000-0000-0000-000000000001', 'M-' || lpad(n::text, 2, '0'), 'available'
from generate_series(1, 12) n
on conflict (ward_id, bed_number) do nothing;

insert into beds (ward_id, bed_number, status)
select 'a1000000-0000-0000-0000-000000000002', 'F-' || lpad(n::text, 2, '0'), 'available'
from generate_series(1, 12) n
on conflict (ward_id, bed_number) do nothing;

insert into beds (ward_id, bed_number, status)
select 'a1000000-0000-0000-0000-000000000003', 'P-' || lpad(n::text, 2, '0'), 'available'
from generate_series(1, 8) n
on conflict (ward_id, bed_number) do nothing;

-- ---------------------------------------------------------------------
-- Lab test catalogue (standard Kenyan hospital panel)
-- ---------------------------------------------------------------------
insert into lab_tests (name, category, price, turnaround_hours) values
  ('Full Haemogram (FBC)', 'Haematology', 500, 4),
  ('Malaria Parasite (MRDT)', 'Haematology', 200, 1),
  ('Malaria Parasite (BS)', 'Haematology', 150, 2),
  ('ESR', 'Haematology', 300, 4),
  ('Blood Group & Rhesus', 'Haematology', 300, 2),
  ('Random Blood Sugar (RBS)', 'Biochemistry', 150, 1),
  ('Fasting Blood Sugar (FBS)', 'Biochemistry', 200, 2),
  ('Liver Function Test (LFTs)', 'Biochemistry', 1200, 6),
  ('Renal Function Test (U/E/Cr)', 'Biochemistry', 1200, 6),
  ('Lipid Profile', 'Biochemistry', 1500, 6),
  ('HbA1c', 'Biochemistry', 1800, 24),
  ('Widal Test', 'Microbiology', 500, 4),
  ('HIV Test (Rapid)', 'Microbiology', 0, 1),
  ('Hepatitis B Surface Antigen', 'Microbiology', 500, 4),
  ('VDRL/RPR (Syphilis)', 'Microbiology', 400, 4),
  ('Stool Analysis', 'Microbiology', 300, 6),
  ('Urinalysis', 'Urinalysis', 250, 2),
  ('Urine Culture & Sensitivity', 'Microbiology', 1000, 48),
  ('Pregnancy Test (BHCG)', 'Urinalysis', 200, 1),
  ('Chest X-Ray', 'Radiology', 1500, 24),
  ('Abdominal Ultrasound', 'Radiology', 2500, 24),
  ('Obstetric Ultrasound', 'Radiology', 2500, 24)
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Medicines (Kenyan formulary — representative sample)
-- ---------------------------------------------------------------------
insert into medicines (name, generic_name, category, unit, stock_quantity, reorder_level, buying_price, selling_price, expiry_date, supplier) values
  ('Panadol 500mg', 'Paracetamol', 'Analgesic', 'Tablet', 5000, 500, 1.50, 3.00, '2027-06-30', 'Beta Healthcare'),
  ('Amoxil 500mg', 'Amoxicillin', 'Antibiotic', 'Capsule', 2000, 300, 4.00, 8.00, '2027-03-31', 'Cosmos Ltd'),
  ('Flagyl 400mg', 'Metronidazole', 'Antibiotic', 'Tablet', 1500, 200, 2.00, 5.00, '2027-01-31', 'Cosmos Ltd'),
  ('Coartem 20/120mg', 'Artemether/Lumefantrine', 'Antimalarial', 'Tablet', 800, 150, 15.00, 30.00, '2027-08-31', 'Novartis Kenya'),
  ('Diclofenac 50mg', 'Diclofenac Sodium', 'NSAID', 'Tablet', 1200, 200, 2.50, 5.00, '2026-12-31', 'Beta Healthcare'),
  ('Augmentin 625mg', 'Amoxicillin/Clavulanate', 'Antibiotic', 'Tablet', 600, 100, 25.00, 45.00, '2026-11-30', 'GSK Kenya'),
  ('ORS Sachets', 'Oral Rehydration Salts', 'Rehydration', 'Sachet', 3000, 300, 8.00, 15.00, '2027-05-31', 'Kemsa'),
  ('Ceftriaxone 1g Inj', 'Ceftriaxone', 'Antibiotic', 'Vial', 400, 80, 60.00, 120.00, '2026-10-31', 'Cosmos Ltd'),
  ('Piriton 4mg', 'Chlorpheniramine', 'Antihistamine', 'Tablet', 2500, 300, 1.00, 2.50, '2027-04-30', 'GSK Kenya'),
  ('Losec 20mg', 'Omeprazole', 'PPI', 'Capsule', 900, 150, 5.00, 10.00, '2027-02-28', 'AstraZeneca'),
  ('Metformin 500mg', 'Metformin HCl', 'Antidiabetic', 'Tablet', 1800, 250, 2.00, 4.50, '2027-07-31', 'Beta Healthcare'),
  ('Amlodipine 5mg', 'Amlodipine Besylate', 'Antihypertensive', 'Tablet', 1600, 200, 2.50, 5.50, '2027-06-30', 'Cosmos Ltd'),
  ('Salbutamol Inhaler', 'Salbutamol', 'Bronchodilator', 'Inhaler', 200, 40, 150.00, 280.00, '2026-09-30', 'GSK Kenya'),
  ('IV Normal Saline 500ml', 'Sodium Chloride 0.9%', 'IV Fluid', 'Bag', 1000, 150, 40.00, 70.00, '2027-03-31', 'Kemsa'),
  ('IV Dextrose 5% 500ml', 'Dextrose', 'IV Fluid', 'Bag', 700, 120, 45.00, 75.00, '2027-03-31', 'Kemsa'),
  ('Ferrous Sulphate 200mg', 'Ferrous Sulphate', 'Haematinic', 'Tablet', 2000, 250, 1.00, 2.50, '2027-05-31', 'Beta Healthcare'),
  ('Folic Acid 5mg', 'Folic Acid', 'Vitamin', 'Tablet', 2500, 300, 0.80, 2.00, '2027-08-31', 'Beta Healthcare'),
  ('Vitamin C 100mg', 'Ascorbic Acid', 'Vitamin', 'Tablet', 3000, 300, 0.80, 2.00, '2027-08-31', 'Cosmos Ltd'),
  ('Hydrocortisone Cream', 'Hydrocortisone', 'Topical', 'Tube', 300, 60, 35.00, 65.00, '2026-12-31', 'GSK Kenya'),
  ('Gentamicin Eye Drops', 'Gentamicin', 'Ophthalmic', 'Bottle', 250, 50, 30.00, 55.00, '2026-11-30', 'Cosmos Ltd')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- NOTE on patients/appointments/visits/profiles/staff seed rows:
-- These require either real auth.users rows (for profiles/staff) or are
-- straightforward once profiles exist. Generate them via the app's seed
-- script (scripts/seed.ts) using the Supabase service role, so patient
-- numbers / invoice numbers follow the same generator functions the app
-- uses at runtime rather than being hand-typed here.
-- =====================================================================
