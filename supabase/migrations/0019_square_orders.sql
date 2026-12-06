-- Hot Knots — read-only landing tables for Square orders, line items, and payments.
-- A future sync may GET or search Square and insert here. It must not create,
-- update, pay, or refund anything in Square, and it must stay on the server.
-- This file does not call Square.
--
-- Apply this file to the database BEFORE using Analytics.
-- Opening the pull request or deploying the site does not apply it.
-- Idempotent: safe to re-run.

create table if not exists square_orders (
  id uuid primary key default gen_random_uuid(),
  square_order_id text not null,
  event_id uuid references events (id) on delete set null,
  location_id text,
  state text not null,
  currency text not null default 'USD',
  total numeric(12, 2) not null default 0,
  tax numeric(12, 2) not null default 0,
  discount numeric(12, 2) not null default 0,
  tip numeric(12, 2) not null default 0,
  service_charge numeric(12, 2) not null default 0,
  net numeric(12, 2) not null default 0,
  -- When Square created the order. A sync should set this, not the insert time.
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  closed_at timestamptz,
  synced_at timestamptz not null default now(),
  constraint square_orders_square_order_id_key unique (square_order_id),
  constraint square_orders_square_order_id_length check (char_length(square_order_id) between 1 and 128),
  constraint square_orders_state_length check (char_length(state) between 1 and 40),
  constraint square_orders_currency_length check (char_length(currency) = 3),
  constraint square_orders_location_id_length check (
    location_id is null or char_length(location_id) between 1 and 128
  ),
  constraint square_orders_total_nonnegative check (total >= 0),
  constraint square_orders_tax_nonnegative check (tax >= 0),
  constraint square_orders_discount_nonnegative check (discount >= 0),
  constraint square_orders_tip_nonnegative check (tip >= 0),
  constraint square_orders_service_charge_nonnegative check (service_charge >= 0),
  constraint square_orders_net_nonnegative check (net >= 0)
);

create index if not exists square_orders_event_id_idx on square_orders (event_id);
create index if not exists square_orders_created_at_idx on square_orders (created_at desc);

create table if not exists square_order_line_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references square_orders (id) on delete cascade,
  square_uid text,
  menu_item_id uuid references menu_items (id) on delete set null,
  catalog_object_id text,
  name text not null,
  variation_name text,
  quantity numeric(12, 3) not null default 1,
  base_price numeric(12, 2) not null default 0,
  gross numeric(12, 2) not null default 0,
  discount_amount numeric(12, 2) not null default 0,
  tax numeric(12, 2) not null default 0,
  -- [{ "name": "Cinnamon sugar", "amount": 0.50, "catalog_object_id": "ABC" }]
  modifiers jsonb not null default '[]'::jsonb,
  -- [{ "name": "Staff", "amount": 1.00, "catalog_object_id": null }]
  discounts jsonb not null default '[]'::jsonb,
  note text,
  constraint square_order_line_items_square_uid_length check (
    square_uid is null or char_length(square_uid) between 1 and 128
  ),
  constraint square_order_line_items_name_length check (char_length(name) between 1 and 200),
  constraint square_order_line_items_variation_length check (
    variation_name is null or char_length(variation_name) between 1 and 200
  ),
  constraint square_order_line_items_catalog_length check (
    catalog_object_id is null or char_length(catalog_object_id) between 1 and 128
  ),
  constraint square_order_line_items_quantity_nonnegative check (quantity >= 0),
  constraint square_order_line_items_base_price_nonnegative check (base_price >= 0),
  constraint square_order_line_items_gross_nonnegative check (gross >= 0),
  constraint square_order_line_items_discount_nonnegative check (discount_amount >= 0),
  constraint square_order_line_items_tax_nonnegative check (tax >= 0),
  constraint square_order_line_items_modifiers_array check (jsonb_typeof(modifiers) = 'array'),
  constraint square_order_line_items_discounts_array check (jsonb_typeof(discounts) = 'array'),
  constraint square_order_line_items_note_length check (
    note is null or char_length(note) between 1 and 500
  )
);

create unique index if not exists square_order_line_items_order_uid_uidx
  on square_order_line_items (order_id, square_uid)
  where square_uid is not null;

create index if not exists square_order_line_items_order_id_idx
  on square_order_line_items (order_id);
create index if not exists square_order_line_items_menu_item_id_idx
  on square_order_line_items (menu_item_id);

create table if not exists square_payments (
  id uuid primary key default gen_random_uuid(),
  square_payment_id text not null,
  order_id uuid references square_orders (id) on delete set null,
  square_order_id text,
  status text not null,
  amount numeric(12, 2) not null,
  tip numeric(12, 2) not null default 0,
  processing_fee numeric(12, 2) not null default 0,
  refunds numeric(12, 2) not null default 0,
  currency text not null default 'USD',
  source_type text,
  created_at timestamptz not null default now(),
  synced_at timestamptz not null default now(),
  constraint square_payments_square_payment_id_key unique (square_payment_id),
  constraint square_payments_square_payment_id_length check (
    char_length(square_payment_id) between 1 and 128
  ),
  constraint square_payments_square_order_id_length check (
    square_order_id is null or char_length(square_order_id) between 1 and 128
  ),
  constraint square_payments_status_length check (char_length(status) between 1 and 40),
  constraint square_payments_currency_length check (char_length(currency) = 3),
  constraint square_payments_source_type_length check (
    source_type is null or char_length(source_type) between 1 and 40
  ),
  constraint square_payments_amount_nonnegative check (amount >= 0),
  constraint square_payments_tip_nonnegative check (tip >= 0),
  constraint square_payments_processing_fee_nonnegative check (processing_fee >= 0),
  constraint square_payments_refunds_nonnegative check (refunds >= 0)
);

create index if not exists square_payments_order_id_idx on square_payments (order_id);
create index if not exists square_payments_created_at_idx on square_payments (created_at desc);

do $$
declare
  t text;
begin
  foreach t in array array['square_orders', 'square_order_line_items', 'square_payments']
  loop
    execute format('alter table public.%I enable row level security', t);
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public'
        and tablename = t
        and policyname = 'authenticated_full_access'
    ) then
      execute format(
        'create policy "authenticated_full_access" on public.%I for all to authenticated using (true) with check (true)',
        t
      );
    end if;
    execute format('revoke all on table public.%I from anon, public', t);
    execute format(
      'grant select, insert, update, delete on table public.%I to authenticated, service_role',
      t
    );
  end loop;
end $$;

comment on table square_orders is
  'Square orders copied in by a read-only server sync. Never written back to Square.';
comment on column square_order_line_items.modifiers is
  'JSON array of {name, amount, catalog_object_id}. Amount is dollars.';
comment on column square_order_line_items.discounts is
  'JSON array of {name, amount, catalog_object_id}. Amount is dollars.';
comment on column square_payments.amount is
  'Payment amount in dollars, before tip.';
comment on column square_payments.processing_fee is
  'Square processing fee in dollars.';
comment on column square_payments.refunds is
  'Dollars refunded against this payment.';
