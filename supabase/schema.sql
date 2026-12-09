create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (btrim(name) <> ''),
  description text,
  type text not null default 'Other' check (type in ('Google Cloud','Email Marketing','Social Media','Website','Other')),
  status text not null default 'Planned' check (status in ('Planned','Active','Paused','Completed')),
  start_date date,
  end_date date check (end_date >= start_date),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id)
);
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  campaign_id uuid,
  first_name text not null check (btrim(first_name) <> ''),
  last_name text not null check (btrim(last_name) <> ''),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text, company text, job_title text, country text, city text, source text, assigned_to text,
  status text not null default 'New' check (status in ('New','Contacted','Qualified','Proposal','Converted','Lost')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id),
  -- a lead can only point at a campaign with the same owner
  foreign key (campaign_id, owner_id) references public.campaigns (id, owner_id) on delete set null (campaign_id)
);
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  lead_id uuid not null,
  type text not null check (type in ('Call','Email','Meeting','Follow-up','Note')),
  description text not null check (btrim(description) <> ''),
  activity_date timestamptz not null default now(),
  created_at timestamptz not null default now(),
  foreign key (lead_id, owner_id) references public.leads (id, owner_id) on delete cascade
);
create index on public.campaigns (owner_id);
create index on public.leads (owner_id, created_at desc);
create index on public.leads (campaign_id);
create index on public.activities (owner_id, activity_date desc);
create index on public.activities (lead_id);

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger touch before update on public.campaigns for each row execute function public.touch_updated_at();
create trigger touch before update on public.leads for each row execute function public.touch_updated_at();

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
