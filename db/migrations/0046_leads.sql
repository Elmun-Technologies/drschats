-- Contact messages, partner applications and expert consultation requests used to exist only as a
-- Telegram message to the operator group, i.e. the customer's name and phone sat in a chat outside
-- our database (privacy policy 7.4: the operator's Telegram carries no personal data). They are now
-- rows here; the Telegram message only says "a new request arrived". Kept 365 days (lib/ops/retention.ts).
-- Expand-only: a new table.
create table if not exists leads (
  id bigserial primary key,
  kind text not null,
  name text not null,
  phone text not null,
  company text,
  region text,
  message text,
  extra jsonb,
  locale text not null default 'uz',
  status text not null default 'new',
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create index if not exists leads_status_created_idx on leads (status, created_at desc);
