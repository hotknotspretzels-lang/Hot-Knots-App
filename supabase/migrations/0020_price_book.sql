-- Hot Knots — supplier price book and the alerts raised when a price moves.
-- label is CONFIRMED when the price was checked against a supplier or invoice,
-- and ESTIMATE until then.
--
-- Apply this file to the database BEFORE using Analytics.
-- Opening the pull request or deploying the site does not apply it.
-- Idempotent: safe to re-run.

create table if not exists price_book (
  id uuid primary key default gen_random_uuid(),
  supplier text,
  item_number text,
  item_name text not null,
  category text not null,
  pack_size numeric(12, 3) not null,
  pack_unit text not null,
  pack_price numeric(12, 2) not null,
  unit_cost numeric(14, 6) not null,
  unit text not null,
  price_date date not null,
  source text,
  label text not null,
  created_at timestamptz not null default now(),
  constraint price_book_supplier_length check (
    supplier is null or char_length(supplier) between 1 and 160
  ),
  constraint price_book_item_number_length check (
    item_number is null or char_length(item_number) between 1 and 80
  ),
  constraint price_book_item_name_length check (char_length(item_name) between 1 and 200),
  constraint price_book_category_check check (
    category in ('ingredient', 'topping', 'dip', 'packaging')
  ),
  constraint price_book_pack_size_positive check (pack_size > 0),
  constraint price_book_pack_unit_length check (char_length(pack_unit) between 1 and 40),
  constraint price_book_pack_price_nonnegative check (pack_price >= 0),
  constraint price_book_unit_cost_nonnegative check (unit_cost >= 0),
  constraint price_book_unit_length check (char_length(unit) between 1 and 40),
  constraint price_book_source_length check (
    source is null or char_length(source) between 1 and 200
  ),
  constraint price_book_label_check check (label in ('CONFIRMED', 'ESTIMATE'))
);

create unique index if not exists price_book_supplier_item_date_uidx
  on price_book (supplier, item_number, price_date)
  where supplier is not null and item_number is not null;

create index if not exists price_book_price_date_item_name_idx
  on price_book (price_date desc, item_name);
create index if not exists price_book_category_item_name_idx
  on price_book (category, item_name);

create table if not exists price_alerts (
  id uuid primary key default gen_random_uuid(),
  price_book_id uuid references price_book (id) on delete set null,
  item text not null,
  old_price numeric(14, 6),
  new_price numeric(14, 6),
  pct_change numeric(8, 2),
  cost_per_knot_impact numeric(14, 6),
  detected_at timestamptz not null default now(),
  constraint price_alerts_item_length check (char_length(item) between 1 and 200),
  constraint price_alerts_old_price_nonnegative check (old_price is null or old_price >= 0),
  constraint price_alerts_new_price_nonnegative check (new_price is null or new_price >= 0)
);

create index if not exists price_alerts_price_book_id_idx on price_alerts (price_book_id);
create index if not exists price_alerts_detected_at_idx on price_alerts (detected_at desc);

do $$
declare
  t text;
begin
  foreach t in array array['price_book', 'price_alerts']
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

comment on table price_book is
  'Supplier pack prices. unit_cost is dollars per unit. Keep a new row when the price changes.';
comment on column price_book.label is
  'CONFIRMED was checked against a supplier or invoice. ESTIMATE has not been.';
comment on column price_alerts.pct_change is
  'Percent points. 12.50 means the price rose 12.50%. Negative means it fell.';
comment on column price_alerts.cost_per_knot_impact is
  'Dollars added to (or removed from) the cost of one knot by this price change.';
