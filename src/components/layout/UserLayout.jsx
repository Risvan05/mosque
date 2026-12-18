import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import {
  LayoutGrid,
  CalendarClock,
  Megaphone,
  HandCoins,
  GraduationCap,
  Bell,
  LogOut,
  Moon,
  ShieldCheck,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/portal', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/portal/prayers', label: 'Prayers', icon: Moon },
  { to: '/portal/events', label: 'Events', icon: CalendarClock },
  { to: '/portal/announcements', label: 'Notices', icon: Megaphone },
  { to: '/portal/my-donations', label: 'Donations', icon: HandCoins },
  { to: '/portal/classes', label: 'Classes', icon: GraduationCap },
  { to: '/portal/notifications', label: 'Alerts', icon: Bell },
]

export default function UserLayout({ title, children }) {
  const { profile, user, signOut, role } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-limestone md:flex-row">
      {/* Sidebar — Desktop */}
      <aside className="hidden w-64 shrink-0 flex-col bg-teal-deep text-limestone md:flex">
        <div className="flex items-center gap-2.5 px-6 py-6 border-b border-white/10">
          <span className="star-mark text-brass text-xl" />
          <div>
            <div className="font-display text-base tracking-tight leading-tight">Masjid Manager</div>
            <div className="text-[10px] text-limestone/50 uppercase tracking-widest mt-0.5">Member Portal</div>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-0.5 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-white/10 text-white font-medium'
                    : 'text-limestone/70 hover:bg-white/5 hover:text-limestone',
                ].join(' ')
              }
            >
              <Icon size={17} strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-4 py-4">
          <div className="mb-3 px-2">
            <p className="text-sm font-medium text-limestone truncate">{profile?.full_name || user?.email}</p>
            <p className="text-xs text-limestone/50 capitalize">{role || profile?.role || 'Admin'}</p>
          </div>
          <Link
            to="/dashboard"
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-brass hover:bg-white/5 transition-colors font-medium mb-1"
          >
            <ShieldCheck size={15} />
            Switch to Admin Panel
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-limestone/60 hover:bg-white/5 hover:text-limestone transition-colors"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="flex items-center justify-between border-b hairline bg-white px-5 py-4 md:px-8">
          <div className="flex items-center gap-3 md:hidden">
            <span className="star-mark text-brass text-lg" />
            <span className="font-display text-base text-teal-deep">Member Portal</span>
          </div>
          <h1 className="hidden font-display text-xl text-ink md:block">{title}</h1>
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 rounded border border-teal-deep bg-teal-deep px-3 py-1.5 text-xs font-medium text-limestone shadow-sm transition-colors hover:bg-teal-mid"
              title="Switch to Admin Panel"
            >
              <ShieldCheck size={14} />
              <span>Admin Panel</span>
            </Link>
            <div className="hidden text-right md:block">
              <p className="text-sm font-medium text-ink">{profile?.full_name || user?.email}</p>
              <p className="text-xs text-ink/50 capitalize">{role || profile?.role || 'Admin'}</p>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 rounded border hairline px-3 py-1.5 text-sm text-ink/70 transition-colors hover:border-teal-deep hover:text-teal-deep"
            >
              <LogOut size={15} strokeWidth={1.75} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        {/* Page Title — mobile */}
        <div className="border-b hairline bg-limestone px-5 py-3 md:hidden">
          <h1 className="font-display text-lg text-ink">{title}</h1>
        </div>

        <main className="flex-1 px-5 py-6 pb-24 md:px-10 md:py-8 md:pb-8">{children}</main>
      </div>

      {/* Bottom Navigation — Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t hairline bg-white md:hidden">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex flex-1 flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-teal-deep' : 'text-ink/40',
              ].join(' ')
            }
          >
            <Icon size={20} strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
