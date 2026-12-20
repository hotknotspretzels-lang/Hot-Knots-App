-- Hot Knots — structured per-event-day performance results.
--
-- One row is one completed run (a date + event name). Optional links to
-- events / event_days stay nullable so a result can be logged even when the
-- run was never on the calendar. Spot grouping (spot_key / spot_name) is
-- first-class so Park Plaza Lunch stays separate from Park Plaza Evening.
--
-- Apply this file to the database BEFORE using Spots / Past Runs in the app.
-- Opening the pull request or deploying the site does not apply it.
-- Idempotent: safe to re-run.

create table if not exists public.event_results (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events (id) on delete set null,
  event_day_id uuid references public.event_days (id) on delete set null,
  spot_key text not null,
  spot_name text not null,
  event_type text not null,
  event_date date not null,
  event_name text not null,
  scheduled_start time,
  scheduled_end time,
  scheduled_hours numeric(6, 2),
  actual_hours numeric(6, 2),
  orders integer,
  card_orders integer,
  cash_orders integer,
  gross_sales numeric(10, 2),
  net_sales numeric(10, 2),
  discounts numeric(10, 2),
  tax numeric(10, 2),
  tips numeric(10, 2),
  refunds numeric(10, 2),
  square_fees numeric(10, 2),
  booth_fee numeric(10, 2),
  booth_fee_status text,
  booth_fee_note text,
  food_pkg_cost numeric(10, 2),
  food_cost_pct numeric(6, 2),
  food_cost_status text,
  net_profit numeric(10, 2),
  net_profit_per_hour numeric(10, 2),
  sales_per_hour numeric(10, 2),
  avg_ticket numeric(10, 2),
  first_sale time,
  last_sale time,
  active_sales_window_hours numeric(6, 2),
  units_sold jsonb not null default '{}'::jsonb,
  addon_units integer,
  addon_revenue numeric(10, 2),
  best_seller text,
  knots_brought integer,
  knots_wasted integer,
  verdict text,
  verdict_note text,
  flags text[] not null default '{}'::text[],
  source text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint event_results_event_date_event_name_key unique (event_date, event_name)
);

-- Columns for tables created by an earlier partial apply.
alter table public.event_results add column if not exists event_id uuid;
alter table public.event_results add column if not exists event_day_id uuid;
alter table public.event_results add column if not exists spot_key text;
alter table public.event_results add column if not exists spot_name text;
alter table public.event_results add column if not exists event_type text;
alter table public.event_results add column if not exists event_date date;
alter table public.event_results add column if not exists event_name text;
alter table public.event_results add column if not exists scheduled_start time;
alter table public.event_results add column if not exists scheduled_end time;
alter table public.event_results add column if not exists scheduled_hours numeric(6, 2);
alter table public.event_results add column if not exists actual_hours numeric(6, 2);
alter table public.event_results add column if not exists orders integer;
alter table public.event_results add column if not exists card_orders integer;
alter table public.event_results add column if not exists cash_orders integer;
alter table public.event_results add column if not exists gross_sales numeric(10, 2);
alter table public.event_results add column if not exists net_sales numeric(10, 2);
alter table public.event_results add column if not exists discounts numeric(10, 2);
alter table public.event_results add column if not exists tax numeric(10, 2);
alter table public.event_results add column if not exists tips numeric(10, 2);
alter table public.event_results add column if not exists refunds numeric(10, 2);
alter table public.event_results add column if not exists square_fees numeric(10, 2);
alter table public.event_results add column if not exists booth_fee numeric(10, 2);
alter table public.event_results add column if not exists booth_fee_status text;
alter table public.event_results add column if not exists booth_fee_note text;
alter table public.event_results add column if not exists food_pkg_cost numeric(10, 2);
alter table public.event_results add column if not exists food_cost_pct numeric(6, 2);
alter table public.event_results add column if not exists food_cost_status text;
alter table public.event_results add column if not exists net_profit numeric(10, 2);
alter table public.event_results add column if not exists net_profit_per_hour numeric(10, 2);
alter table public.event_results add column if not exists sales_per_hour numeric(10, 2);
alter table public.event_results add column if not exists avg_ticket numeric(10, 2);
alter table public.event_results add column if not exists first_sale time;
alter table public.event_results add column if not exists last_sale time;
alter table public.event_results add column if not exists active_sales_window_hours numeric(6, 2);
alter table public.event_results add column if not exists units_sold jsonb;
alter table public.event_results add column if not exists addon_units integer;
alter table public.event_results add column if not exists addon_revenue numeric(10, 2);
alter table public.event_results add column if not exists best_seller text;
alter table public.event_results add column if not exists knots_brought integer;
alter table public.event_results add column if not exists knots_wasted integer;
alter table public.event_results add column if not exists verdict text;
alter table public.event_results add column if not exists verdict_note text;
alter table public.event_results add column if not exists flags text[];
alter table public.event_results add column if not exists source text;
alter table public.event_results add column if not exists notes text;
alter table public.event_results add column if not exists created_at timestamptz;
alter table public.event_results add column if not exists updated_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_event_id_fkey'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_event_id_fkey
      foreign key (event_id) references public.events (id) on delete set null;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_event_day_id_fkey'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_event_day_id_fkey
      foreign key (event_day_id) references public.event_days (id) on delete set null;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_event_date_event_name_key'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_event_date_event_name_key
      unique (event_date, event_name);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_event_type_check'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_event_type_check
      check (event_type = any (array[
        'corporate'::text, 'festival'::text, 'street_lot'::text,
        'catering'::text, 'private'::text, 'private_catering'::text,
        'farmers_market'::text, 'brewery_bar'::text, 'sporting_event'::text,
        'other'::text
      ]));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_booth_fee_status_check'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_booth_fee_status_check
      check (
        booth_fee_status is null
        or booth_fee_status = any (array['confirmed'::text, 'estimate'::text])
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_food_cost_status_check'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_food_cost_status_check
      check (
        food_cost_status is null
        or food_cost_status = any (array['confirmed'::text, 'estimate'::text])
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'event_results_verdict_check'
      and conrelid = 'public.event_results'::regclass
  ) then
    alter table public.event_results
      add constraint event_results_verdict_check
      check (
        verdict is null
        or verdict = any (array[
          'repeat'::text, 'repeat_with_changes'::text, 'drop'::text
        ])
      );
  end if;
end $$;

create index if not exists event_results_event_date_idx
  on public.event_results (event_date desc);
create index if not exists event_results_spot_key_idx
  on public.event_results (spot_key, event_date);
create index if not exists event_results_event_id_idx
  on public.event_results (event_id);
create index if not exists event_results_event_day_id_idx
  on public.event_results (event_day_id);
create index if not exists event_results_verdict_idx
  on public.event_results (verdict);
create index if not exists event_results_event_type_idx
  on public.event_results (event_type);

create or replace function public.event_results_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists event_results_set_updated_at on public.event_results;
create trigger event_results_set_updated_at
  before update on public.event_results
  for each row execute function public.event_results_set_updated_at();

alter table public.event_results enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'event_results'
      and policyname = 'authenticated_full_access'
  ) then
    create policy "authenticated_full_access" on public.event_results
      for all to authenticated using (true) with check (true);
  end if;
end $$;

-- New public tables are not auto-granted. The ops app signs in as
-- authenticated. anon gets nothing; there is no policy for it either.
revoke all on table public.event_results from anon, public;
grant select, insert, update, delete on public.event_results to authenticated, service_role;

comment on table public.event_results is
  'Per-event-day sales and profit results, grouped by spot for repeat / drop decisions.';
comment on column public.event_results.spot_key is
  'Stable grouping key, e.g. park-plaza-lunch vs park-plaza-evening.';
comment on column public.event_results.spot_name is
  'Display name for the spot, e.g. Park Plaza Lunch.';
comment on column public.event_results.event_id is
  'Optional calendar event. Null when the run was logged before it was booked.';
comment on column public.event_results.event_day_id is
  'Optional calendar day. Null when the run was logged before it was booked.';
comment on column public.event_results.units_sold is
  'Map of menu item name to units sold.';
comment on column public.event_results.verdict is
  'repeat, repeat_with_changes, or drop. Null until Adam sets it.';
comment on column public.event_results.booth_fee_status is
  'confirmed or estimate.';
comment on column public.event_results.food_cost_status is
  'confirmed or estimate.';
