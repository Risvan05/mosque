# Masjid Manager — Mosque Management System

React + Vite + Tailwind, backed by Supabase (Postgres + Auth + RLS).

## What's in this scaffold

- **Auth**: Supabase email/password login, session handling, `profiles` table
  with `admin` / `staff` roles, protected routes.
- **Dashboard shell**: sidebar, navbar, and a dashboard with placeholder stat
  cards, ready to be wired to real data.
- **Placeholder pages** for every module in the MVP plan (Members, Prayers &
  Events, Announcements, Digital Records, Donations, Expenses, Classes,
  Reports, Notifications) — each will be built out as you share its details.
- **Design**: a distinct palette (deep teal, brass, warm limestone) and an
  eight-point star mark used sparingly, rather than generic dashboard
  defaults. Fraunces for display type, Manrope for UI/body.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/schema.sql`. This creates the `profiles`
   table, roles, and row-level security policies.
3. Create your first admin user: Authentication → Users → Add user, then in
   the SQL editor run:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@yourmosque.org';
   ```
   (A profile row is created automatically for every new auth user.)
4. In Project Settings → API, copy the **Project URL** and **anon public
   key**.

## 2. Run the app locally

```bash
npm install
cp .env.example .env   # then paste in your Supabase URL + anon key
npm run dev
```

Open the printed local URL and sign in with the admin account you created.

## 3. Project structure

```
src/
  components/
    layout/         Sidebar, Navbar, DashboardLayout
    ProtectedRoute.jsx
  context/
    AuthContext.jsx  Session + profile/role state
  lib/
    supabaseClient.js
  pages/
    Login.jsx
    Dashboard.jsx
    PlaceholderPage.jsx   (stand-in for unbuilt modules)
supabase/
  schema.sql          Phase 1–2: profiles, roles, RLS
```

## 4. Next steps

Each module (Members, Donations, Prayers & Events, etc.) will get its own
SQL migration file under `supabase/` plus a real page replacing its
placeholder — following the same phase order: Members → Prayers/Events →
Announcements → Donations/Expenses → Financial Reports → Classes →
Digital Records → Notifications.
