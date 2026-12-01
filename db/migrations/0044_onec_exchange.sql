-- 1C «Обмен с сайтом» (CommerceML 2.08, lib/onec). 1C calls the site from the office; nothing
-- here reaches out. Expand-only: three new tables and two nullable order columns.

-- Every item 1C has sent, and which site product it is (one to one; null — not mapped yet).
create table if not exists onec_items (
  onec_id     text primary key check (length(onec_id) between 1 and 200),
  name        text not null default '',
  article     text not null default '',
  barcode     text not null default '',
  unit        text not null default '',
  product_id  text references products (id) on delete set null,
  quantity    numeric,
  price       integer,
  deleted     boolean not null default false,
  seen_at     timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index if not exists onec_items_product_idx on onec_items (product_id) where product_id is not null;

-- Files 1C uploads during one exchange (import.xml, offers.xml…), kept until the next init.
-- In the database, not on disk: the container's disk does not outlive a deploy.
create table if not exists onec_files (
  session     text not null,
  filename    text not null,
  content     bytea not null default ''::bytea,
  created_at  timestamptz not null default now(),
  primary key (session, filename)
);

-- What each exchange step did, for /admin/onec.
create table if not exists onec_exchange_log (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  type        text not null,
  mode        text not null,
  filename    text,
  ok          boolean not null,
  message     text,
  stats       jsonb
);
create index if not exists onec_exchange_log_at_idx on onec_exchange_log (at desc);

-- sale/query hands the order to 1C (onec_sent_at); sale/success confirms it (onec_exported_at).
alter table orders add column if not exists onec_sent_at timestamptz;
alter table orders add column if not exists onec_exported_at timestamptz;
create index if not exists orders_onec_pending_idx on orders (created_at) where onec_exported_at is null;
