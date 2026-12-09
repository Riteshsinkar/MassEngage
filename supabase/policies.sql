alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.leads enable row level security;
alter table public.activities enable row level security;

create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own campaigns" on public.campaigns for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own leads" on public.leads for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "own activities" on public.activities for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

revoke all on public.profiles, public.campaigns, public.leads, public.activities from anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.campaigns, public.leads, public.activities to authenticated;
