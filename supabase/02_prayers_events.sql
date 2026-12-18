-- Prayers Table
create table public.prayers (
  id uuid primary key default gen_random_uuid(),
  prayer_name text not null,
  prayer_date date,
  prayer_time time not null,
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.prayers enable row level security;
create policy "Authenticated users can read prayers" on public.prayers for select to authenticated using (true);
create policy "Authenticated users can insert prayers" on public.prayers for insert to authenticated with check (true);
create policy "Authenticated users can update prayers" on public.prayers for update to authenticated using (true);
create policy "Admins can delete prayers" on public.prayers for delete to authenticated using (public.is_admin());

-- Events Table
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_type text not null,
  event_date date not null,
  start_time time not null,
  end_time time,
  location text,
  description text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;
create policy "Authenticated users can read events" on public.events for select to authenticated using (true);
create policy "Authenticated users can insert events" on public.events for insert to authenticated with check (true);
create policy "Authenticated users can update events" on public.events for update to authenticated using (true);
create policy "Admins can delete events" on public.events for delete to authenticated using (public.is_admin());
