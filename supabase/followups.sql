-- Follow-up reminders: run once in the Supabase SQL Editor (after schema.sql and policies.sql).
alter table public.activities
  add column if not exists due_at timestamptz,
  add column if not exists done boolean not null default false;
create index if not exists activities_due_idx on public.activities (owner_id, due_at) where done = false and due_at is not null;
