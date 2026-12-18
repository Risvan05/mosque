-- Masjid payment settings (UPI ID, bank details, QR image URL)
-- This is a single-row settings table
create table public.payment_settings (
  id uuid primary key default gen_random_uuid(),
  upi_id text,
  upi_name text,
  bank_name text,
  account_name text,
  account_number text,
  ifsc_code text,
  branch text,
  qr_image_url text,
  updated_at timestamptz default now()
);

alter table public.payment_settings enable row level security;
create policy "Anyone authenticated can read payment settings" on public.payment_settings for select to authenticated using (true);
create policy "Admins can manage payment settings" on public.payment_settings for all to authenticated using (public.is_admin());

-- Insert a default empty row
insert into public.payment_settings (upi_id, upi_name, bank_name, account_name, account_number, ifsc_code, branch)
values ('mosque@upi', 'Masjid Trust', 'State Bank of India', 'Masjid Trust Account', 'XXXXXXXXXXXX', 'SBIN0000000', 'Main Branch')
on conflict do nothing;
