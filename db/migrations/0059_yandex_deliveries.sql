-- Yandex Delivery inside Tashkent (lib/shipping/yandex). One row per order;
-- a new claim after a cancelled or failed one reuses the row. Its own table,
-- not `shipments`: that one is read by the BTS poll without a provider filter,
-- so the version still running during a deploy would ask BTS about these rows.
create table if not exists yandex_deliveries (
  id bigserial primary key,
  order_number text not null unique references orders(number),
  state text not null default 'waiting'
    check (state in ('waiting', 'hold', 'estimating', 'active', 'in_transit', 'returning', 'delivered', 'returned', 'cancelled', 'failed')),
  -- Yandex's idempotency key: the same id returns the same claim, so a timed-out call is repeated safely.
  request_id text not null,
  claim_id text unique,
  claim_status text,
  claim_version integer not null default 1,
  -- So'm: Yandex's offer (or the final price), and the most the operator agreed to pay for this order.
  price integer,
  max_price integer,
  tracking_url text,
  courier text,
  source_point_id bigint,
  -- Sent by hand: the working hours and the cash rule were the operator's decision.
  manual boolean not null default false,
  send_after timestamptz,
  attempts integer not null default 0,
  last_error text,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists yandex_deliveries_open_idx on yandex_deliveries (state, last_synced_at)
  where state in ('waiting', 'estimating', 'active', 'in_transit', 'returning');
