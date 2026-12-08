-- Hot Knots — one close-out per calendar month.
-- month is always the first of the month.
--
-- Apply this file to the database BEFORE using Analytics.
-- Opening the pull request or deploying the site does not apply it.
-- Idempotent: safe to re-run.

create table if not exists monthly_summaries (
  id uuid primary key default gen_random_uuid(),
  month date not null,
  revenue numeric(12, 2),
  net numeric(12, 2),
  -- Percent points. 32.50 means food cost is 32.50% of sales.
  food_cost_pct numeric(8, 2),
  -- [{ "event": "Riverfest", "net_profit_per_hour": 82.50, "verdict": "REPEAT" }]
  rankings jsonb not null default '[]'::jsonb,
  -- [{ "item": "Classic knot", "popularity": 120, "margin": 4.50, "quadrant": "Star" }]
  menu_matrix jsonb not null default '[]'::jsonb,
  -- [{ "title": "Raise cinnamon sugar", "detail": "Food cost crossed 35%." }]
  actions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  constraint monthly_summaries_month_key unique (month),
  constraint monthly_summaries_month_start check (extract(day from month) = 1),
  constraint monthly_summaries_food_cost_pct_nonnegative check (
    food_cost_pct is null or food_cost_pct >= 0
  ),
  constraint monthly_summaries_rankings_json check (jsonb_typeof(rankings) in ('array', 'object')),
  constraint monthly_summaries_menu_matrix_json check (
    jsonb_typeof(menu_matrix) in ('array', 'object')
  ),
  constraint monthly_summaries_actions_json check (jsonb_typeof(actions) in ('array', 'object'))
);

create index if not exists monthly_summaries_month_idx on monthly_summaries (month desc);

alter table monthly_summaries enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'monthly_summaries'
      and policyname = 'authenticated_full_access'
  ) then
    create policy "authenticated_full_access" on monthly_summaries
      for all to authenticated using (true) with check (true);
  end if;
end $$;

revoke all on table public.monthly_summaries from anon, public;
grant select, insert, update, delete on table public.monthly_summaries to authenticated, service_role;

comment on table monthly_summaries is
  'Month close-out. rankings, menu_matrix, and actions are JSON the Monthly page renders.';
comment on column monthly_summaries.month is
  'First day of the month, such as 2026-06-01.';
comment on column monthly_summaries.food_cost_pct is
  'Percent points, not a ratio. 32.50 means 32.50%.';
