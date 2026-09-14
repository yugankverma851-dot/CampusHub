-- CampusHub Phase 4 Migration: Supabase Storage Configuration & RLS
-- Safe, non-destructive, idempotent migration.

-- 1. Safely create or update the campushub-media bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campushub-media',
  'campushub-media',
  true,
  5242880, -- 5MB limit
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- 2. Ensure Row Level Security is enabled on storage.objects (enabled by default in Supabase)
-- alter table storage.objects enable row level security;

-- 3. Storage RLS Policies for campushub-media

-- Allow public read access to uploaded media assets
drop policy if exists "anyone can view campushub-media" on storage.objects;
drop policy if exists "public read campushub-media" on storage.objects;
create policy "anyone can view campushub-media" on storage.objects
  for select using (bucket_id = 'campushub-media');

-- Allow authenticated users to upload files only to their own designated folder
-- Required path format: {folder}/{authenticated_user_id}/{filename}
-- Where folder must be one of: 'events', 'lost-found', 'issues'
drop policy if exists "authenticated users upload own media" on storage.objects;
create policy "authenticated users upload own media" on storage.objects
  for insert with check (
    bucket_id = 'campushub-media'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) in ('events', 'lost-found', 'issues')
    and split_part(name, '/', 2) = auth.uid()::text
  );

-- Allow authenticated users to update only their own files
drop policy if exists "users update own media" on storage.objects;
create policy "users update own media" on storage.objects
  for update using (
    bucket_id = 'campushub-media'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) in ('events', 'lost-found', 'issues')
    and split_part(name, '/', 2) = auth.uid()::text
  ) with check (
    bucket_id = 'campushub-media'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) in ('events', 'lost-found', 'issues')
    and split_part(name, '/', 2) = auth.uid()::text
  );

-- Allow authenticated users to delete only their own files
drop policy if exists "users delete own media" on storage.objects;
create policy "users delete own media" on storage.objects
  for delete using (
    bucket_id = 'campushub-media'
    and auth.role() = 'authenticated'
    and split_part(name, '/', 1) in ('events', 'lost-found', 'issues')
    and split_part(name, '/', 2) = auth.uid()::text
  );
