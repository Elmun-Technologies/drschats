-- Octobank (OCTO) card payments — Visa, Mastercard, Uzcard, Humo: lib/payments/octo*.ts.
-- Only widens the list of gateways; Payme and Click rows are untouched and the
-- previous release keeps working on this schema.
alter table payments drop constraint if exists payments_provider_check;
alter table payments add constraint payments_provider_check check (provider in ('payme', 'click', 'octo'));

-- The worker's poll of open Octobank payments (state 1) and of the ones still owed a last look.
create index payments_octo_poll_idx on payments (updated_at) where provider = 'octo' and state in (1, -1, 2);
