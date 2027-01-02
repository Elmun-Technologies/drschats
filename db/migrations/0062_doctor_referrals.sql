-- Doctor QR referrals (2026-12-27): each doctor gets a code (DR-001) and a QR to /d/<code>.
-- The scan is counted here, a cookie keeps the code for the site's window (doctors.rules, default 30 days),
-- and an order placed in that window is credited to the doctor (orders.doctor_code). A code typed at
-- checkout wins over the cookie; a phone already credited to a doctor stays with them for the repeat window
-- (default 6 months). Pure rules: src/lib/doctors/rules.ts; store: src/lib/doctors/store.ts; admin: /admin/doctors.
-- No bonus is paid from here: the bonus column only shows rate × delivered revenue for the owner to settle.

create table if not exists doctors (
  code text primary key,
  full_name text not null,
  specialty text,
  clinic text,
  district text,
  phone9 text,
  landing_path text not null default '/brands/picot',
  bonus_percent smallint not null default 5 check (bonus_percent between 0 and 30),
  active boolean not null default true,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists doctor_scans (
  id bigserial primary key,
  doctor_code text not null references doctors (code) on update cascade,
  -- sha256 of ip + user agent + the Tashkent day: one count per device and day, nothing that names a person.
  device_day text not null,
  created_at timestamptz not null default now(),
  unique (doctor_code, device_day)
);
create index if not exists doctor_scans_code_created on doctor_scans (doctor_code, created_at);

alter table orders add column if not exists doctor_code text references doctors (code) on update cascade;
-- qr (cookie from a scan), code (typed at checkout), phone (repeat order within the window).
alter table orders add column if not exists doctor_via text;
create index if not exists orders_doctor_code on orders (doctor_code) where doctor_code is not null;
