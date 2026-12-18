-- Announcements Table
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  publish_date date,
  expiry_date date,
  status text default 'Draft',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;
create policy "Authenticated users can read announcements" on public.announcements for select to authenticated using (true);
create policy "Authenticated users can insert announcements" on public.announcements for insert to authenticated with check (true);
create policy "Authenticated users can update announcements" on public.announcements for update to authenticated using (true);
create policy "Admins can delete announcements" on public.announcements for delete to authenticated using (public.is_admin());
