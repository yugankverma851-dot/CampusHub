-- CampusHub Phase 2B Migration: Lost & Found schema enhancement & RLS policies
-- Safe, non-destructive, idempotent migration.

-- 1. Safely add image_url, item_date, and claimed_at to public.lost_found_items
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'lost_found_items' and column_name = 'image_url'
  ) then
    alter table public.lost_found_items add column image_url text;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'lost_found_items' and column_name = 'item_date'
  ) then
    alter table public.lost_found_items add column item_date date;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'lost_found_items' and column_name = 'claimed_at'
  ) then
    alter table public.lost_found_items add column claimed_at timestamptz;
  end if;
end $$;

-- 2. Indexes for fast retrieval
create index if not exists idx_lost_found_created_at on public.lost_found_items(created_at desc);
create index if not exists idx_lost_found_reported_by on public.lost_found_items(reported_by);
create index if not exists idx_lost_found_claimed_by on public.lost_found_items(claimed_by);

-- 3. Row Level Security Verification
alter table public.lost_found_items enable row level security;

-- 4. Correct and explicit RLS policies for lost_found_items:
-- Anyone can view lost & found items
drop policy if exists "read items" on public.lost_found_items;
drop policy if exists "anyone reads items" on public.lost_found_items;
create policy "anyone reads items" on public.lost_found_items
  for select using (true);

-- Authenticated users can create posts only as themselves
drop policy if exists "post own items" on public.lost_found_items;
drop policy if exists "authenticated create items" on public.lost_found_items;
create policy "authenticated create items" on public.lost_found_items
  for insert with check (auth.uid() = reported_by);

-- Users can update records they own (reporter), or claim unclaimed items, or unclaim items they claimed
drop policy if exists "update own items" on public.lost_found_items;
drop policy if exists "users update or claim items" on public.lost_found_items;
create policy "users update or claim items" on public.lost_found_items
  for update
  using (
    auth.uid() = reported_by
    or auth.uid() = claimed_by
    or (claimed_by is null and auth.role() = 'authenticated')
  )
  with check (
    auth.uid() = reported_by
    or auth.uid() = claimed_by
  );

-- Reporters can delete only their own posts
drop policy if exists "delete own items" on public.lost_found_items;
drop policy if exists "reporters delete own items" on public.lost_found_items;
create policy "reporters delete own items" on public.lost_found_items
  for delete using (auth.uid() = reported_by);
