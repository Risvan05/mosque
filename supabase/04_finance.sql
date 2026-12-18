-- Donations Table
create table public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid references public.members(id),
  donor_name text,
  amount numeric not null check (amount > 0),
  donation_date date not null,
  payment_method text,
  purpose text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.donations enable row level security;
create policy "Authenticated users can read donations" on public.donations for select to authenticated using (true);
create policy "Authenticated users can insert donations" on public.donations for insert to authenticated with check (true);
create policy "Authenticated users can update donations" on public.donations for update to authenticated using (true);
create policy "Admins can delete donations" on public.donations for delete to authenticated using (public.is_admin());

-- Expenses Table
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  amount numeric not null check (amount > 0),
  expense_date date not null,
  payment_method text,
  description text not null,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.expenses enable row level security;
create policy "Authenticated users can read expenses" on public.expenses for select to authenticated using (true);
create policy "Authenticated users can insert expenses" on public.expenses for insert to authenticated with check (true);
create policy "Authenticated users can update expenses" on public.expenses for update to authenticated using (true);
create policy "Admins can delete expenses" on public.expenses for delete to authenticated using (public.is_admin());
