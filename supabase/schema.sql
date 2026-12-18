-- ============================================================
-- Mosque Management System — Foundation schema (Phase 1 & 2)
-- Run this in the Supabase SQL editor.
-- More module tables (members, donations, etc.) will be added
-- as separate migration files as each module is built.
-- ============================================================

-- 1. Roles -----------------------------------------------------
create type public.user_role as enum ('admin', 'staff');

-- 2. Profiles ----------------------------------------------------
-- One row per Supabase Auth user. id matches auth.users.id.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Any authenticated user can read all profiles (needed for e.g. "created by" lookups).
create policy "Authenticated users can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- A user can update only their own profile, and only admins can create/delete
-- profiles directly (normally done via the trigger below on signup).
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

create policy "Admins can manage all profiles"
  on public.profiles for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- 3. Auto-create a profile row whenever a new auth user is created -----
-- Pass full_name and role via the signUp() "options.data" object, e.g.
--   supabase.auth.signUp({ email, password, options: { data: { full_name, role } } })
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'staff')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Helper: a small function views/policies can reuse to check for admin.
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;
