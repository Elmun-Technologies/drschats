-- The operator's one-click «toʻlovni eslatish» for an unpaid online order: how
-- many went out, when the last one did and where (Telegram or SMS). The unpaid
-- release (lib/orders/release.ts) waits a few hours after a reminder.
alter table orders add column if not exists payment_reminders smallint not null default 0;
alter table orders add column if not exists payment_reminded_at timestamptz;
alter table orders add column if not exists payment_reminded_via text
  check (payment_reminded_via is null or payment_reminded_via in ('telegram', 'sms'));
