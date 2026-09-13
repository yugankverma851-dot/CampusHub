-- CampusHub Phase 1 Migration: Authentication, Profiles Trigger, and Least-Privilege RLS
-- Safe, idempotent, non-destructive migration.

-- 1. Ensure required extensions
create extension if not exists "pgcrypto";

-- 2. Safely add 'program' column to public.profiles if missing
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'program'
  ) then
    alter table public.profiles add column program text default 'Campus Member';
  end if;
end $$;

-- 3. Automatic Profile Creation Function & Trigger
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  raw_name text;
begin
  raw_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    split_part(coalesce(new.email, 'student'), '@', 1)
  );

  insert into public.profiles (id, full_name, avatar_url, role, program)
  values (
    new.id,
    raw_name,
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    coalesce(new.raw_user_meta_data->>'program', 'Campus Member')
  )
  on conflict (id) do update
  set
    full_name = coalesce(excluded.full_name, profiles.full_name),
    avatar_url = case
      when excluded.avatar_url is not null and excluded.avatar_url <> '' then excluded.avatar_url
      else profiles.avatar_url
    end;

  return new;
end;
$$;

-- Safely recreate trigger on auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Ensure Row Level Security is active on all tables
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.lost_found_items enable row level security;
alter table public.issues enable row level security;
alter table public.issue_updates enable row level security;
alter table public.notifications enable row level security;

-- 5. Correct and Complete RLS Policies

-- PROFILES:
drop policy if exists "public reads profiles" on public.profiles;
drop policy if exists "users read profiles" on public.profiles;
create policy "users read profiles" on public.profiles
  for select using (true);

drop policy if exists "users insert own profile" on public.profiles;
create policy "users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- EVENTS:
drop policy if exists "public reads events" on public.events;
create policy "public reads events" on public.events
  for select using (true);

drop policy if exists "authenticated create events" on public.events;
create policy "authenticated create events" on public.events
  for insert with check (auth.uid() = created_by);

drop policy if exists "creators update own events" on public.events;
create policy "creators update own events" on public.events
  for update using (auth.uid() = created_by) with check (auth.uid() = created_by);

drop policy if exists "creators delete own events" on public.events;
create policy "creators delete own events" on public.events
  for delete using (auth.uid() = created_by);

-- EVENT RSVPS:
drop policy if exists "users manage own rsvps" on public.event_rsvps;
drop policy if exists "users view rsvps" on public.event_rsvps;
create policy "users view rsvps" on public.event_rsvps
  for select using (true);

create policy "users manage own rsvps" on public.event_rsvps
  for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- LOST & FOUND ITEMS:
drop policy if exists "read items" on public.lost_found_items;
create policy "read items" on public.lost_found_items
  for select using (true);

drop policy if exists "post own items" on public.lost_found_items;
create policy "post own items" on public.lost_found_items
  for insert with check (auth.uid() = reported_by);

drop policy if exists "update own items" on public.lost_found_items;
create policy "update own items" on public.lost_found_items
  for update using (auth.uid() = reported_by or auth.uid() = claimed_by)
  with check (auth.uid() = reported_by or auth.uid() = claimed_by);

drop policy if exists "delete own items" on public.lost_found_items;
create policy "delete own items" on public.lost_found_items
  for delete using (auth.uid() = reported_by);

-- ISSUES:
drop policy if exists "read issues" on public.issues;
create policy "read issues" on public.issues
  for select using (true);

drop policy if exists "submit own issues" on public.issues;
create policy "submit own issues" on public.issues
  for insert with check (auth.uid() = reported_by);

drop policy if exists "update own issues" on public.issues;
create policy "update own issues" on public.issues
  for update using (auth.uid() = reported_by) with check (auth.uid() = reported_by);

-- ISSUE UPDATES:
drop policy if exists "read issue updates" on public.issue_updates;
create policy "read issue updates" on public.issue_updates
  for select using (true);

drop policy if exists "insert issue updates" on public.issue_updates;
create policy "insert issue updates" on public.issue_updates
  for insert with check (auth.uid() = created_by);

-- NOTIFICATIONS:
drop policy if exists "read own notifications" on public.notifications;
create policy "read own notifications" on public.notifications
  for select using (auth.uid() = profile_id);

drop policy if exists "update own notifications" on public.notifications;
create policy "update own notifications" on public.notifications
  for update using (auth.uid() = profile_id) with check (auth.uid() = profile_id);
