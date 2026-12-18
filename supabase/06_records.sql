-- Digital Records Table
create table public.records (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  file_url text not null,
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.records enable row level security;
create policy "Authenticated users can read records" on public.records for select to authenticated using (true);
create policy "Authenticated users can insert records" on public.records for insert to authenticated with check (true);
create policy "Authenticated users can update records" on public.records for update to authenticated using (true);
create policy "Admins can delete records" on public.records for delete to authenticated using (public.is_admin());
