-- Islamic Classes Table
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  instructor text not null,
  schedule text not null,
  target_audience text,
  status text default 'Active',
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.classes enable row level security;
create policy "Authenticated users can read classes" on public.classes for select to authenticated using (true);
create policy "Authenticated users can insert classes" on public.classes for insert to authenticated with check (true);
create policy "Authenticated users can update classes" on public.classes for update to authenticated using (true);
create policy "Admins can delete classes" on public.classes for delete to authenticated using (public.is_admin());
