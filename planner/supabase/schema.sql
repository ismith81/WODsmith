-- WODsmith planner schema.
-- Run the whole file in the Supabase SQL editor (SQL Editor > New query > paste > Run):
-- once for a new project, and again after a change to a function, policy or grant. It is safe to run twice.
-- A change to an existing table needs its own alter statement, because "create table if not exists" skips it.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('head_coach', 'coach')),
  name text not null default ''
);

create table if not exists public.periods (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name <> ''),
  starts_on date not null check (extract(isodow from starts_on) = 1),
  ends_on date not null check (extract(isodow from ends_on) = 7),
  rotation jsonb not null default '[]',
  cycles jsonb not null default '[]',
  created_at timestamptz not null default now(),
  check (ends_on > starts_on),
  exclude using gist (daterange(starts_on, ends_on, '[]') with &&)
);

create table if not exists public.weeks (
  monday date primary key check (extract(isodow from monday) = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.week_versions (
  monday date not null check (extract(isodow from monday) = 1),
  nr integer not null check (nr > 0),
  content jsonb not null,
  published_at timestamptz not null default now(),
  published_by uuid default auth.uid() references auth.users(id),
  primary key (monday, nr)
);

create table if not exists public.setup (
  id boolean primary key default true check (id),
  data jsonb not null default '{}'
);

-- Security definer, so that policies can look up the caller without recursing into the policy on profiles.
create or replace function public.is_head_coach() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'head_coach');
$$;

create or replace function public.has_profile() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where user_id = auth.uid());
$$;

-- Returns the new version number, or null when the content equals the latest version.
create or replace function public.publish_week(p_monday date, p_content jsonb) returns integer
language plpgsql security invoker set search_path = ''
as $$
declare
  latest public.week_versions;
begin
  select * into latest from public.week_versions where monday = p_monday order by nr desc limit 1;
  if latest.content = p_content then
    return null;
  end if;
  insert into public.week_versions (monday, nr, content) values (p_monday, coalesce(latest.nr, 0) + 1, p_content);
  return coalesce(latest.nr, 0) + 1;
end;
$$;

-- The newest version of each week, so a period reads one row per week however many versions pile up.
-- security_invoker applies the row level security of week_versions to the caller.
create or replace view public.latest_week_versions with (security_invoker = true) as
  select distinct on (monday) monday, nr, content, published_at
  from public.week_versions
  order by monday, nr desc;

alter table public.profiles enable row level security;
alter table public.periods enable row level security;
alter table public.weeks enable row level security;
alter table public.week_versions enable row level security;
alter table public.setup enable row level security;

drop policy if exists "Own profile, or all for the head coach" on public.profiles;
create policy "Own profile, or all for the head coach" on public.profiles
  for select to authenticated using (user_id = auth.uid() or public.is_head_coach());

drop policy if exists "Read periods" on public.periods;
create policy "Read periods" on public.periods
  for select to authenticated using (public.has_profile());
drop policy if exists "Head coach manages periods" on public.periods;
create policy "Head coach manages periods" on public.periods
  for all to authenticated using (public.is_head_coach()) with check (public.is_head_coach());

drop policy if exists "Head coach manages the plan" on public.weeks;
create policy "Head coach manages the plan" on public.weeks
  for all to authenticated using (public.is_head_coach()) with check (public.is_head_coach());

drop policy if exists "Read published versions" on public.week_versions;
create policy "Read published versions" on public.week_versions
  for select to authenticated using (public.has_profile());
drop policy if exists "Head coach publishes" on public.week_versions;
create policy "Head coach publishes" on public.week_versions
  for insert to authenticated with check (public.is_head_coach());

drop policy if exists "Read setup" on public.setup;
create policy "Read setup" on public.setup
  for select to authenticated using (public.has_profile());
drop policy if exists "Head coach creates setup" on public.setup;
create policy "Head coach creates setup" on public.setup
  for insert to authenticated with check (public.is_head_coach());
drop policy if exists "Head coach changes setup" on public.setup;
create policy "Head coach changes setup" on public.setup
  for update to authenticated using (public.is_head_coach()) with check (public.is_head_coach());

-- Supabase opens every new table and function to anon and authenticated, so take all rights away first
-- and grant back only what the app uses. week_versions gets no update or delete: published versions are append-only.
revoke all on public.profiles, public.periods, public.weeks, public.week_versions, public.latest_week_versions, public.setup from anon, authenticated;
revoke all on function public.is_head_coach(), public.has_profile(), public.publish_week(date, jsonb) from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.periods to authenticated;
grant select, insert, update, delete on public.weeks to authenticated;
grant select, insert on public.week_versions to authenticated;
grant select on public.latest_week_versions to authenticated;
grant select, insert, update on public.setup to authenticated;
grant execute on function public.is_head_coach(), public.has_profile(), public.publish_week(date, jsonb) to authenticated;
