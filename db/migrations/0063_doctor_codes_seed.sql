-- 50 doctor codes for the first printed batch of QR cards (owner, 2027-01-02: "50 ta QR qilib ber").
-- The cards carry only the code (DR-001 … DR-050), the doctor's name is written on by hand, so each row
-- starts as «Doktor DR-0xx» and the owner fills in the real name, clinic and phone in /admin/doctors.
-- Active from the start, so a scan of any printed card is counted and credited. Insert-only: a code an
-- admin already made or edited stays as it is.
insert into doctors (code, full_name, specialty, landing_path, bonus_percent, active, note)
select 'DR-' || lpad(n::text, 3, '0'), 'Doktor DR-' || lpad(n::text, 3, '0'), 'Pediatr', '/brands/picot', 5, true,
  'Kartochka 2027-01-02 bosilgan; doktor ismini va klinikasini kiriting'
from generate_series(1, 50) as n
on conflict (code) do nothing;
