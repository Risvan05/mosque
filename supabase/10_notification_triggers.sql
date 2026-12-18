-- ============================================================
-- Auto-Notification Triggers
-- Automatically inserts a row into public.notifications whenever
-- a new Donation, Event, Announcement, or Islamic Class is created.
-- target_user = NULL means the notification is broadcast to ALL users.
-- Run in Supabase SQL Editor AFTER 07_notifications.sql has been run.
-- ============================================================

-- ──────────────────────────────────────────────
-- 1. DONATIONS
-- ──────────────────────────────────────────────
create or replace function public.notify_on_donation()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  donor_label text;
begin
  donor_label := coalesce(nullif(trim(new.donor_name), ''), 'Anonymous');
  insert into public.notifications (title, message, type, is_read, target_user, created_by)
  values (
    'New Donation Received',
    donor_label || ' donated Rs.' || new.amount::text ||
      case when new.purpose is not null and new.purpose <> '' then ' for ' || new.purpose else '' end || '.',
    'Info',
    false,
    null,
    new.created_by
  );
  return new;
end;
$$;

drop trigger if exists on_donation_created on public.donations;
create trigger on_donation_created
  after insert on public.donations
  for each row execute procedure public.notify_on_donation();


-- ──────────────────────────────────────────────
-- 2. EVENTS
-- ──────────────────────────────────────────────
create or replace function public.notify_on_event()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.notifications (title, message, type, is_read, target_user, created_by)
  values (
    'New Event: ' || new.title,
    new.event_type || ' on ' || to_char(new.event_date, 'DD Mon YYYY') ||
      case when new.start_time is not null then ' at ' || to_char(new.start_time, 'HH12:MI AM') else '' end ||
      case when new.location is not null and new.location <> '' then ' @ ' || new.location else '' end || '.',
    'Reminder',
    false,
    null,
    new.created_by
  );
  return new;
end;
$$;

drop trigger if exists on_event_created on public.events;
create trigger on_event_created
  after insert on public.events
  for each row execute procedure public.notify_on_event();


-- ──────────────────────────────────────────────
-- 3. ANNOUNCEMENTS  (only when Published)
-- ──────────────────────────────────────────────
create or replace function public.notify_on_announcement()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- Notify on new Published announcement OR when status changes to Published
  if (TG_OP = 'INSERT' and new.status = 'Published') or
     (TG_OP = 'UPDATE' and new.status = 'Published' and old.status <> 'Published') then
    insert into public.notifications (title, message, type, is_read, target_user, created_by)
    values (
      new.title,
      left(new.content, 200) || case when length(new.content) > 200 then '...' else '' end,
      'Alert',
      false,
      null,
      new.created_by
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_announcement_published on public.announcements;
create trigger on_announcement_published
  after insert or update of status on public.announcements
  for each row execute procedure public.notify_on_announcement();


-- ──────────────────────────────────────────────
-- 4. ISLAMIC CLASSES
-- ──────────────────────────────────────────────
create or replace function public.notify_on_class()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.notifications (title, message, type, is_read, target_user, created_by)
  values (
    'New Class: ' || new.title,
    'A new class by ' || new.instructor || ' is now available. Schedule: ' || new.schedule ||
      case when new.target_audience is not null and new.target_audience <> '' then '. Open to: ' || new.target_audience else '' end || '.',
    'Info',
    false,
    null,
    new.created_by
  );
  return new;
end;
$$;

drop trigger if exists on_class_created on public.classes;
create trigger on_class_created
  after insert on public.classes
  for each row execute procedure public.notify_on_class();
