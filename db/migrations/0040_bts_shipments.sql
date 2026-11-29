-- BTS Express shipments (lib/shipping/bts). One shipment per order: created
-- automatically when the operator confirms the order (or the online payment
-- arrives), its status follows BTS through the webhook and a poll, and the
-- order status follows the shipment (shipped → delivered).
create table if not exists shipments (
  id bigserial primary key,
  order_number text not null unique references orders(number),
  provider text not null default 'bts' check (provider in ('bts')),
  state text not null default 'pending'
    check (state in ('pending', 'created', 'in_transit', 'delivered', 'cancelled', 'expired', 'failed')),
  provider_order_id bigint,
  barcode text,
  status_code integer,
  status_name text,
  tracking_url text,
  label_url text,
  cost integer,
  city_code text,
  city_guessed boolean not null default false,
  cod_amount integer not null default 0,
  attempts integer not null default 0,
  last_error text,
  request jsonb,
  response jsonb,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists shipments_provider_order_idx on shipments (provider, provider_order_id) where provider_order_id is not null;
create index if not exists shipments_active_idx on shipments (state, last_synced_at) where state in ('pending', 'created', 'in_transit', 'failed');

-- BTS cities/districts (GET /v1/directory/cities), refreshed from the admin or on first use.
create table if not exists bts_cities (
  code text primary key,
  region_code text not null,
  name text not null,
  office_exists boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists bts_cities_region_idx on bts_cities (region_code);
