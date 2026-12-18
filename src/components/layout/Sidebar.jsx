import { NavLink, Link } from 'react-router-dom'
import {
  LayoutGrid,
  Users,
  CalendarClock,
  Megaphone,
  HandCoins,
  Receipt,
  GraduationCap,
  FileBarChart,
  Bell,
  ExternalLink,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/prayers-events', label: 'Prayers & Events', icon: CalendarClock },
  { to: '/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/donations', label: 'Donations', icon: HandCoins },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/classes', label: 'Islamic Classes', icon: GraduationCap },
  { to: '/reports', label: 'Financial Reports', icon: FileBarChart },
  { to: '/notifications', label: 'Notifications', icon: Bell },
]

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-teal-deep text-limestone md:flex">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <span className="star-mark text-brass text-xl" />
        <div>
          <div className="font-display text-base tracking-tight leading-tight">Masjid Manager</div>
          <div className="text-[10px] text-limestone/40 uppercase tracking-widest mt-0.5">Admin Panel</div>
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

      {/* Switch to User Portal */}
      <div className="border-t border-white/10 px-3 py-4 space-y-2">
        <Link
          to="/portal"
          className="flex items-center gap-2.5 rounded px-3 py-2.5 text-sm text-brass hover:bg-white/5 transition-colors font-medium"
        >
          <ExternalLink size={16} />
          Preview User Portal
        </Link>
        <div className="px-3 text-xs text-limestone/30">Version 1 &middot; Admin</div>
      </div>
    </aside>
  )
}
