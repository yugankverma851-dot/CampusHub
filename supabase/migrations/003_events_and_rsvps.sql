-- CampusHub Phase 2A Migration: Events and RSVPs schema enhancement & RLS policies
-- Safe, non-destructive, idempotent migration.

-- 1. Safely add end_date, end_time, and image_url to public.events if they do not exist
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'events' and column_name = 'end_date'
  ) then
    alter table public.events add column end_date date;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'events' and column_name = 'end_time'
  ) then
    alter table public.events add column end_time time;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'events' and column_name = 'image_url'
  ) then
    alter table public.events add column image_url text;
  end if;
end $$;

-- 2. Indexes for fast event retrieval and RSVP calculations
create index if not exists idx_events_date on public.events(event_date asc);
create index if not exists idx_event_rsvps_event_id on public.event_rsvps(event_id);
create index if not exists idx_event_rsvps_profile_id on public.event_rsvps(profile_id);

-- 3. Row Level Security Verification
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;

-- 4. Correct and explicit RLS policies for EVENTS:
-- Anyone can view events
drop policy if exists "public reads events" on public.events;
drop policy if exists "anyone reads events" on public.events;
create policy "anyone reads events" on public.events
  for select using (true);

-- Authenticated users can create events with themselves as created_by
drop policy if exists "authenticated create events" on public.events;
create policy "authenticated create events" on public.events
  for insert with check (auth.uid() = created_by);

-- Event creators can update their own events
drop policy if exists "creators update own events" on public.events;
create policy "creators update own events" on public.events
  for update using (auth.uid() = created_by) with check (auth.uid() = created_by);

-- Event creators can delete their own events
drop policy if exists "creators delete own events" on public.events;
create policy "creators delete own events" on public.events
  for delete using (auth.uid() = created_by);

-- 5. Correct and explicit RLS policies for EVENT RSVPS:
-- Anyone can view RSVPs (needed to calculate real attendee counts)
drop policy if exists "users view rsvps" on public.event_rsvps;
drop policy if exists "anyone views rsvps" on public.event_rsvps;
create policy "anyone views rsvps" on public.event_rsvps
  for select using (true);

-- Authenticated users can insert their own RSVP
drop policy if exists "users manage own rsvps" on public.event_rsvps;
drop policy if exists "users create own rsvp" on public.event_rsvps;
create policy "users create own rsvp" on public.event_rsvps
  for insert with check (auth.uid() = profile_id);

-- Users can update their own RSVP
drop policy if exists "users update own rsvp" on public.event_rsvps;
create policy "users update own rsvp" on public.event_rsvps
  for update using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- Users can delete (cancel) their own RSVP
drop policy if exists "users delete own rsvp" on public.event_rsvps;
create policy "users delete own rsvp" on public.event_rsvps
  for delete using (auth.uid() = profile_id);
