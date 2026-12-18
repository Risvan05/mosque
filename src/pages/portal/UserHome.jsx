import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Megaphone, Moon, HandCoins, GraduationCap, Bell, ChevronRight } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

export default function UserHome() {
  const { profile, user } = useAuth()
  const [events, setEvents] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [prayers, setPrayers] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0]

      const [eventsRes, announcementsRes, prayersRes, notifRes] = await Promise.all([
        supabase.from('events').select('*').gte('event_date', today).order('event_date').limit(3),
        supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(3),
        supabase.from('prayers').select('*').order('prayer_time').limit(6),
        supabase.from('notifications').select('id').eq('is_read', false),
      ])

      setEvents(eventsRes.data || [])
      setAnnouncements(announcementsRes.data || [])
      setPrayers(prayersRes.data || [])
      setUnreadCount(notifRes.data?.length || 0)
    }
    load()
  }, [])

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  const quickLinks = [
    { to: '/portal/prayers', label: 'Prayer Times', icon: Moon, color: 'bg-teal-deep/10 text-teal-deep' },
    { to: '/portal/events', label: 'Events', icon: CalendarClock, color: 'bg-brass/10 text-brass' },
    { to: '/portal/announcements', label: 'Notices', icon: Megaphone, color: 'bg-rose/10 text-rose' },
    { to: '/portal/my-donations', label: 'My Donations', icon: HandCoins, color: 'bg-teal-mid/10 text-teal-mid' },
    { to: '/portal/classes', label: 'Classes', icon: GraduationCap, color: 'bg-teal-deep/10 text-teal-deep' },
    { to: '/portal/notifications', label: `Alerts ${unreadCount > 0 ? `(${unreadCount})` : ''}`, icon: Bell, color: 'bg-brass/10 text-brass' },
  ]

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Welcome */}
      <div className="rounded-lg bg-teal-deep p-6 text-limestone">
        <p className="text-sm text-limestone/60 mb-1">{greeting()},</p>
        <h2 className="font-display text-2xl mb-1">{profile?.full_name || user?.email}</h2>
        <p className="text-sm text-limestone/60">Welcome to your Masjid Member Portal. Assalamu Alaikum.</p>
      </div>

      {/* Quick Links */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-3">Quick Access</h3>
        <div className="grid grid-cols-3 gap-3">
          {quickLinks.map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center justify-center gap-2 rounded-lg border hairline bg-white p-4 text-center text-xs font-medium text-ink hover:border-teal-deep/30 hover:shadow-sm transition-all"
            >
              <div className={`rounded-lg p-2.5 ${color}`}>
                <Icon size={20} />
              </div>
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50">Upcoming Events</h3>
          <Link to="/portal/events" className="text-xs text-teal-deep hover:underline flex items-center gap-1">
            View all <ChevronRight size={12} />
          </Link>
        </div>
        <div className="space-y-2">
          {events.length === 0 ? (
            <p className="text-sm text-ink/50 py-4 text-center border hairline rounded bg-white">No upcoming events.</p>
          ) : events.map(e => (
            <div key={e.id} className="flex items-center gap-4 rounded border hairline bg-white p-4">
              <div className="shrink-0 text-center">
                <div className="text-[10px] font-bold uppercase text-brass">{new Date(e.event_date).toLocaleString('default', { month: 'short' })}</div>
                <div className="text-xl font-bold text-teal-deep leading-none">{new Date(e.event_date).getDate()}</div>
              </div>
              <div>
                <p className="font-medium text-sm text-ink">{e.title}</p>
                <p className="text-xs text-ink/50">{e.event_type} · {e.start_time} {e.location ? `· ${e.location}` : ''}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Latest Announcements */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50">Latest Announcements</h3>
          <Link to="/portal/announcements" className="text-xs text-teal-deep hover:underline flex items-center gap-1">
            View all <ChevronRight size={12} />
          </Link>
        </div>
        <div className="space-y-2">
          {announcements.length === 0 ? (
            <p className="text-sm text-ink/50 py-4 text-center border hairline rounded bg-white">No announcements.</p>
          ) : announcements.map(a => (
            <div key={a.id} className="rounded border hairline bg-white p-4">
              <p className="font-medium text-sm text-ink">{a.title}</p>
              <p className="text-xs text-ink/60 mt-1 line-clamp-2">{a.body}</p>
              <p className="text-[10px] text-ink/40 mt-2">{new Date(a.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Prayers */}
      {prayers.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50">Prayer Times</h3>
            <Link to="/portal/prayers" className="text-xs text-teal-deep hover:underline flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {prayers.map(p => (
              <div key={p.id} className="rounded border hairline bg-white p-3 text-center">
                <p className="text-[11px] font-semibold text-brass uppercase tracking-wide">{p.prayer_name}</p>
                <p className="text-sm font-medium text-teal-deep mt-1">{p.prayer_time}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
