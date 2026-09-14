-- CampusHub Phase 5 Migration: Roles & Facilities Admin Workflow
-- Safe, idempotent, non-destructive migration.

-- 1. Ensure required extensions
create extension if not exists "pgcrypto";

-- 2. Safe enum expansion for issue_status
-- Ensures 'Acknowledged' and 'New' exist in public.issue_status
alter type public.issue_status add value if not exists 'Acknowledged';
alter type public.issue_status add value if not exists 'New';

-- 3. Safely add assigned_to column to public.issues
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' and table_name = 'issues' and column_name = 'assigned_to'
  ) then
    alter table public.issues add column assigned_to uuid references public.profiles(id);
  end if;
end $$;

create index if not exists idx_issues_assigned_to on public.issues(assigned_to);

-- 4. Role validation check constraint on public.profiles
alter table public.profiles drop constraint if exists check_profile_role;
alter table public.profiles add constraint check_profile_role check (role in ('student', 'staff', 'admin'));

-- 5. Security Correction 1: Enforce role = 'student' on user signup
-- Normal signups cannot create staff/admin profiles by passing raw_user_meta_data.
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
    'student', -- FORCED: normal client registration cannot assign staff/admin role
    coalesce(new.raw_user_meta_data->>'program', 'Campus Member')
  )
  on conflict (id) do update
  set
    full_name = coalesce(excluded.full_name, profiles.full_name),
    avatar_url = case
      when excluded.avatar_url is not null and excluded.avatar_url <> '' then excluded.avatar_url
      else profiles.avatar_url
    end;
    -- Note: 'role' is intentionally omitted from ON CONFLICT update so existing roles are preserved.

  return new;
end;
$$;

-- Safely recreate trigger on auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Role Checking Helper Functions (Security Definer)
-- Fast, cached (stable), avoiding RLS recursion.
create or replace function public.is_staff_or_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('staff', 'admin')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.get_current_user_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()),
    'student'
  );
$$;

-- 7. Security Corrections 2 & 6: Prevent Role Self-Escalation
-- Students may update normal fields (full_name, avatar_url, program)
-- but cannot change their own role. Only existing admins may modify roles.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not public.is_admin() then
      raise exception 'Access denied: Only administrators can modify user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- 8. Secure Admin Role Assignment RPC
-- Only an existing admin can assign a new role to any user.
create or replace function public.assign_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Access denied: Only administrators can assign roles.';
  end if;
  if new_role not in ('student', 'staff', 'admin') then
    raise exception 'Invalid role: must be student, staff, or admin.';
  end if;
  update public.profiles
  set role = new_role
  where id = target_user_id;
end;
$$;

revoke all on function public.assign_user_role(uuid, text) from public;
grant execute on function public.assign_user_role(uuid, text) to authenticated;

-- 9. Automated Student Notification on Issue Update
-- Generates in-app notification when staff posts an official issue update.
create or replace function public.notify_student_on_issue_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  issue_rec record;
begin
  select title, category, reported_by into issue_rec
  from public.issues where id = new.issue_id;

  if issue_rec.reported_by is not null then
    insert into public.notifications (user_id, type, title, message)
    values (
      issue_rec.reported_by,
      'issue',
      'Issue Update: ' || coalesce(issue_rec.title, issue_rec.category || ' Report'),
      'Status: ' || new.status::text || case when new.message is not null and new.message <> '' then ' — ' || new.message when new.note is not null and new.note <> '' then ' — ' || new.note else '' end
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_notify_on_issue_update on public.issue_updates;
create trigger trg_notify_on_issue_update
  after insert on public.issue_updates
  for each row execute function public.notify_student_on_issue_update();

-- 10. Robust Row Level Security Policies for Issues & Issue Updates

-- Ensure RLS is active
alter table public.issues enable row level security;
alter table public.issue_updates enable row level security;

-- ISSUES: SELECT
-- Students view only their own reported issues.
-- Staff and Admins view all campus issues to manage facilities.
drop policy if exists "read issues" on public.issues;
drop policy if exists "anyone reads issues" on public.issues;
drop policy if exists "users read own issues" on public.issues;
drop policy if exists "issues access control select" on public.issues;
create policy "issues access control select" on public.issues
  for select using (
    auth.uid() = reported_by or public.is_staff_or_admin()
  );

-- ISSUES: INSERT
-- Authenticated students and staff create issues for themselves.
drop policy if exists "submit own issues" on public.issues;
drop policy if exists "authenticated create issues" on public.issues;
drop policy if exists "students create own issues" on public.issues;
create policy "students create own issues" on public.issues
  for insert with check (
    auth.uid() = reported_by
  );

-- ISSUES: UPDATE
-- Only staff and admins can update issues (status, priority, assigned_to).
-- Students have NO update permissions on issues.
drop policy if exists "update own issues" on public.issues;
drop policy if exists "students update own issues" on public.issues;
drop policy if exists "staff update issues" on public.issues;
create policy "staff update issues" on public.issues
  for update using (
    public.is_staff_or_admin()
  ) with check (
    public.is_staff_or_admin()
  );

-- ISSUE UPDATES: SELECT
-- Students view timeline updates for issues they reported.
-- Staff and Admins view timeline updates for all managed issues.
drop policy if exists "read issue updates" on public.issue_updates;
drop policy if exists "users read own issue updates" on public.issue_updates;
drop policy if exists "issue updates access control select" on public.issue_updates;
create policy "issue updates access control select" on public.issue_updates
  for select using (
    exists (
      select 1 from public.issues
      where issues.id = issue_updates.issue_id
        and issues.reported_by = auth.uid()
    )
    or public.is_staff_or_admin()
  );

-- ISSUE UPDATES: INSERT (Security Corrections 3 & 4)
-- Must be staff or admin.
-- Must authenticate as the creator (auth.uid() = created_by).
-- Must reference an existing issue.
-- Students CANNOT insert issue updates.
drop policy if exists "insert issue updates" on public.issue_updates;
drop policy if exists "users insert own issue updates" on public.issue_updates;
drop policy if exists "staff insert issue updates" on public.issue_updates;
create policy "staff insert issue updates" on public.issue_updates
  for insert with check (
    public.is_staff_or_admin()
    and auth.uid() = created_by
    and (user_id is null or user_id = auth.uid())
    and exists (
      select 1 from public.issues
      where issues.id = issue_updates.issue_id
    )
  );

-- Ensure no delete or arbitrary update on issue timeline history
drop policy if exists "update own issue updates" on public.issue_updates;
drop policy if exists "delete own issue updates" on public.issue_updates;
