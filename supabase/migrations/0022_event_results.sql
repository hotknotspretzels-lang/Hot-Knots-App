-- Hot Knots — one result row per event day: money, knots, and a verdict.
-- day_date lines up with event_days.day_date when that schedule row exists.
-- Ranked in the app by net_profit_per_hour.
--
-- Apply this file to the database BEFORE using Analytics.
-- Opening the pull request or deploying the site does not apply it.
-- Idempotent: safe to re-run.

create table if not exists event_results (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events (id) on delete cascade,
  day_date date not null,
  hours_on_site numeric(6, 2),
  gross numeric(12, 2),
  net numeric(12, 2),
  orders integer,
  avg_ticket numeric(12, 2),
  sales_per_hour numeric(12, 2),
  tips numeric(12, 2),
  discounts numeric(12, 2),
  refunds numeric(12, 2),
  square_fees numeric(12, 2),
  booth_fee numeric(12, 2),
  food_cost numeric(12, 2),
  -- Percent points. 32.50 means food cost is 32.50% of sales.
  food_cost_pct numeric(8, 2),
  net_profit numeric(12, 2),
  net_profit_per_hour numeric(12, 2),
  -- [{ "item": "Classic knot", "units": 120, "revenue": 720.00 }]
  units_json jsonb not null default '[]'::jsonb,
  knots_brought integer,
  knots_sold integer,
  verdict text,
  verdict_note text,
  -- { "gross": "CONFIRMED", "food_cost": "ESTIMATE" }
  labels jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint event_results_event_day_key unique (event_id, day_date),
  constraint event_results_hours_nonnegative check (hours_on_site is null or hours_on_site >= 0),
  constraint event_results_gross_nonnegative check (gross is null or gross >= 0),
  constraint event_results_orders_nonnegative check (orders is null or orders >= 0),
  constraint event_results_tips_nonnegative check (tips is null or tips >= 0),
  constraint event_results_discounts_nonnegative check (discounts is null or discounts >= 0),
  constraint event_results_refunds_nonnegative check (refunds is null or refunds >= 0),
  constraint event_results_square_fees_nonnegative check (square_fees is null or square_fees >= 0),
  constraint event_results_booth_fee_nonnegative check (booth_fee is null or booth_fee >= 0),
  constraint event_results_food_cost_nonnegative check (food_cost is null or food_cost >= 0),
  constraint event_results_food_cost_pct_nonnegative check (
    food_cost_pct is null or food_cost_pct >= 0
  ),
  constraint event_results_knots_brought_nonnegative check (
    knots_brought is null or knots_brought >= 0
  ),
  constraint event_results_knots_sold_nonnegative check (knots_sold is null or knots_sold >= 0),
  constraint event_results_verdict_check check (
    verdict is null or verdict in ('REPEAT', 'REPEAT WITH CHANGES', 'DROP')
  ),
  constraint event_results_verdict_note_length check (
    verdict_note is null or char_length(verdict_note) between 1 and 2000
  ),
  constraint event_results_units_json_array check (jsonb_typeof(units_json) = 'array'),
  constraint event_results_labels_object check (jsonb_typeof(labels) = 'object')
);

create index if not exists event_results_net_profit_per_hour_idx
  on event_results (net_profit_per_hour desc nulls last, day_date desc);

alter table event_results enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'event_results'
      and policyname = 'authenticated_full_access'
  ) then
    create policy "authenticated_full_access" on event_results
      for all to authenticated using (true) with check (true);
  end if;
end $$;

revoke all on table public.event_results from anon, public;
grant select, insert, update, delete on table public.event_results to authenticated, service_role;

comment on table event_results is
  'One write-up per event day. net_profit_per_hour is the ranking used on Analytics.';
comment on column event_results.verdict is
  'REPEAT, REPEAT WITH CHANGES, or DROP.';
comment on column event_results.units_json is
  'JSON array of {item, units, revenue}. revenue is optional dollars.';
comment on column event_results.labels is
  'JSON object of field name to CONFIRMED or ESTIMATE.';
comment on column event_results.food_cost_pct is
  'Percent points, not a ratio. 32.50 means 32.50%.';
