-- Hot Knots — cost of one order of a menu item, built from the price book.
-- Several rows per item are allowed. The app shows the latest computed_at.
--
-- Apply this file to the database BEFORE using Analytics.
-- Opening the pull request or deploying the site does not apply it.
-- Idempotent: safe to re-run.

create table if not exists menu_item_costs (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid references menu_items (id) on delete set null,
  item text not null,
  -- [{ "name": "Dough", "cost": 0.42, "quantity": 1, "unit": "knot" }]
  components jsonb not null default '[]'::jsonb,
  cost_per_order numeric(12, 4) not null,
  price numeric(12, 2) not null,
  -- Percent points. 32.50 means food cost is 32.50% of price.
  food_cost_pct numeric(8, 2) not null,
  label text not null,
  computed_at timestamptz not null default now(),
  constraint menu_item_costs_item_length check (char_length(item) between 1 and 200),
  constraint menu_item_costs_components_array check (jsonb_typeof(components) = 'array'),
  constraint menu_item_costs_cost_nonnegative check (cost_per_order >= 0),
  constraint menu_item_costs_price_nonnegative check (price >= 0),
  constraint menu_item_costs_food_cost_pct_nonnegative check (food_cost_pct >= 0),
  constraint menu_item_costs_label_check check (label in ('CONFIRMED', 'ESTIMATE'))
);

create index if not exists menu_item_costs_menu_item_computed_idx
  on menu_item_costs (menu_item_id, computed_at desc);
create index if not exists menu_item_costs_item_computed_idx
  on menu_item_costs (item, computed_at desc);

alter table menu_item_costs enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'menu_item_costs'
      and policyname = 'authenticated_full_access'
  ) then
    create policy "authenticated_full_access" on menu_item_costs
      for all to authenticated using (true) with check (true);
  end if;
end $$;

revoke all on table public.menu_item_costs from anon, public;
grant select, insert, update, delete on table public.menu_item_costs to authenticated, service_role;

comment on table menu_item_costs is
  'Latest and prior cost of one menu order. components is a JSON array of {name, cost, quantity, unit}.';
comment on column menu_item_costs.food_cost_pct is
  'Percent points, not a ratio. 32.50 means 32.50%.';
comment on column menu_item_costs.label is
  'CONFIRMED when every component price is confirmed. ESTIMATE if any price is still a guess.';
