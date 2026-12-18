-- 1. Members Table
create table public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text unique not null,
  full_name text not null,
  gender text,
  date_of_birth date,
  phone text,
  email text,
  address text,
  occupation text,
  family_info text,
  status text default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.members enable row level security;

-- 2. RLS Policies
-- All authenticated staff/admins can read members
create policy "Authenticated users can read members"
  on public.members for select
  to authenticated
  using (true);

-- All authenticated staff/admins can insert members
create policy "Authenticated users can insert members"
  on public.members for insert
  to authenticated
  with check (true);

-- All authenticated staff/admins can update members
create policy "Authenticated users can update members"
  on public.members for update
  to authenticated
  using (true);

-- Only admins can delete members
create policy "Admins can delete members"
  on public.members for delete
  to authenticated
  using (public.is_admin());
