-- Notifications Table
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  type text default 'Info',
  is_read boolean default false,
  target_user uuid references auth.users(id),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;
create policy "Users can read relevant notifications" on public.notifications for select to authenticated using (target_user is null or target_user = auth.uid() or public.is_admin());
create policy "Authenticated users can insert notifications" on public.notifications for insert to authenticated with check (true);
create policy "Users can update notifications" on public.notifications for update to authenticated using (true);
create policy "Admins can delete notifications" on public.notifications for delete to authenticated using (public.is_admin());
