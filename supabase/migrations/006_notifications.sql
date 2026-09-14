-- CampusHub Phase 3 Migration: Real-time Notifications & Live Data Updates
-- Safe, non-destructive, idempotent migration.

-- 1. Safely create or extend public.notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  type text default 'info',
  title text not null,
  message text,
  body text,
  read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Safely add missing columns if the table already existed from earlier migrations
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'notifications' and column_name = 'user_id'
  ) then
    alter table public.notifications add column user_id uuid references public.profiles(id) on delete cascade;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'notifications' and column_name = 'type'
  ) then
    alter table public.notifications add column type text default 'info';
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'notifications' and column_name = 'message'
  ) then
    alter table public.notifications add column message text;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'notifications' and column_name = 'read'
  ) then
    alter table public.notifications add column read boolean not null default false;
  end if;
end $$;

-- 2. Backfill existing legacy columns if present
update public.notifications
set user_id = profile_id
where user_id is null and profile_id is not null;

update public.notifications
set message = body
where message is null and body is not null;

update public.notifications
set read = (read_at is not null)
where read is false and read_at is not null;

-- 3. Indexes for performance and query optimization
create index if not exists idx_notifications_user_id on public.notifications(user_id);
create index if not exists idx_notifications_created_at on public.notifications(created_at desc);
create index if not exists idx_notifications_user_read on public.notifications(user_id, read);

-- 4. Enable Row Level Security
alter table public.notifications enable row level security;

-- 5. Strict RLS Policies
-- Drop previous policies to avoid conflicting or permissive definitions
drop policy if exists "read own notifications" on public.notifications;
drop policy if exists "users read own notifications" on public.notifications;
create policy "users read own notifications" on public.notifications
  for select using (
    auth.uid() = user_id or (user_id is null and auth.uid() = profile_id)
  );

drop policy if exists "update own notifications" on public.notifications;
drop policy if exists "users update own notifications" on public.notifications;
create policy "users update own notifications" on public.notifications
  for update using (
    auth.uid() = user_id or (user_id is null and auth.uid() = profile_id)
  )
  with check (
    auth.uid() = user_id or (user_id is null and auth.uid() = profile_id)
  );

-- Ensure students CANNOT insert or delete notifications
drop policy if exists "insert notifications" on public.notifications;
drop policy if exists "users insert own notifications" on public.notifications;
drop policy if exists "delete own notifications" on public.notifications;
drop policy if exists "users delete own notifications" on public.notifications;

-- 6. Supabase Realtime Publication Setup
-- Enable realtime publication for notifications and issues
do $$
begin
  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'issues'
  ) then
    alter publication supabase_realtime add table public.issues;
  end if;
exception
  when undefined_object then null;
end $$;

-- Enable replica identity full so realtime updates broadcast complete row data
alter table public.notifications replica identity full;
alter table public.issues replica identity full;
