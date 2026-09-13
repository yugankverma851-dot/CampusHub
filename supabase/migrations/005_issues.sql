-- CampusHub Phase 2C Migration: Real Issue Reporting & Secure RLS
-- Safe, non-destructive, idempotent migration.

-- 1. Safely add title, updated_at, and image_url to public.issues if missing
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'issues' and column_name = 'title'
  ) then
    alter table public.issues add column title text;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'issues' and column_name = 'updated_at'
  ) then
    alter table public.issues add column updated_at timestamptz default now();
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'issues' and column_name = 'image_url'
  ) then
    alter table public.issues add column image_url text;
  end if;
end $$;

-- 2. Safely add message and user_id to public.issue_updates if missing
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'issue_updates' and column_name = 'message'
  ) then
    alter table public.issue_updates add column message text;
  end if;

  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'issue_updates' and column_name = 'user_id'
  ) then
    alter table public.issue_updates add column user_id uuid references public.profiles(id);
  end if;
end $$;

-- 3. Indexes for performance and query optimization
create index if not exists idx_issues_reported_by on public.issues(reported_by);
create index if not exists idx_issues_created_at on public.issues(created_at desc);
create index if not exists idx_issues_status on public.issues(status);
create index if not exists idx_issue_updates_issue_id on public.issue_updates(issue_id);
create index if not exists idx_issue_updates_created_at on public.issue_updates(created_at asc);

-- 4. Row Level Security Verification
alter table public.issues enable row level security;
alter table public.issue_updates enable row level security;

-- 5. Tighten RLS policies on public.issues (Private to reporter, no public leak, no arbitrary student status changes)
drop policy if exists "read issues" on public.issues;
drop policy if exists "anyone reads issues" on public.issues;
drop policy if exists "users read own issues" on public.issues;
create policy "users read own issues" on public.issues
  for select using (auth.uid() = reported_by);

drop policy if exists "submit own issues" on public.issues;
drop policy if exists "authenticated create issues" on public.issues;
create policy "authenticated create issues" on public.issues
  for insert with check (auth.uid() = reported_by);

-- Ensure students cannot arbitrarily change issue status
drop policy if exists "update own issues" on public.issues;
drop policy if exists "students update own issues" on public.issues;

-- 6. RLS policies on public.issue_updates
drop policy if exists "read issue updates" on public.issue_updates;
drop policy if exists "users read own issue updates" on public.issue_updates;
create policy "users read own issue updates" on public.issue_updates
  for select using (
    exists (
      select 1 from public.issues
      where issues.id = issue_updates.issue_id
        and issues.reported_by = auth.uid()
    )
  );

-- Ensure students cannot insert, update, or delete timeline/update records
drop policy if exists "insert issue updates" on public.issue_updates;
drop policy if exists "users insert own issue updates" on public.issue_updates;
drop policy if exists "update own issue updates" on public.issue_updates;
drop policy if exists "delete own issue updates" on public.issue_updates;
