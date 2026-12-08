-- Hot Knots — due date, priority, and notes on to-do items.
--
-- These columns already exist in production. This file records them so a
-- fresh database matches. Every column is nullable and has no default, so
-- existing rows stay as they are and a title-only to-do is still valid.
-- Notes already stored on some rows are left untouched.
--
-- Apply this file before using the updated To-Do form on a database that
-- does not already have the columns. Opening the pull request or deploying
-- the site does not apply it.
-- Idempotent: safe to re-run.

alter table public.todo_items add column if not exists due_date date;
alter table public.todo_items add column if not exists priority text;
alter table public.todo_items add column if not exists notes text;

comment on column public.todo_items.due_date is
  'Calendar date this to-do is due. No time component. Null means no due date.';
comment on column public.todo_items.priority is
  'high, medium, or low. Null means unset.';
comment on column public.todo_items.notes is
  'Free-form note. Null means no note.';

-- Null passes this check. Postgres has no ADD CONSTRAINT IF NOT EXISTS.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'todo_items_priority_check'
      and conrelid = 'public.todo_items'::regclass
  ) then
    alter table public.todo_items
      add constraint todo_items_priority_check
      check (priority = any (array['high'::text, 'medium'::text, 'low'::text]));
  end if;
end $$;
