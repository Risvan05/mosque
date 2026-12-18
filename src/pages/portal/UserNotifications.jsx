import { useState, useEffect } from 'react'
import { Bell, Check, Info, AlertTriangle, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

export default function UserNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  async function fetchNotifications() {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .or(`target_user.is.null,target_user.eq.${user?.id}`)
      .order('created_at', { ascending: false })
    setNotifications(data || [])
    setLoading(false)
  }

  async function markAsRead(id) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    fetchNotifications()
  }

  async function markAllAsRead() {
    const ids = notifications.filter(n => !n.is_read).map(n => n.id)
    if (!ids.length) return
    await supabase.from('notifications').update({ is_read: true }).in('id', ids)
    fetchNotifications()
  }

  const getIcon = (type) => {
    if (type === 'Alert') return <AlertTriangle size={18} className="text-rose" />
    if (type === 'Reminder') return <Clock size={18} className="text-brass" />
    return <Info size={18} className="text-teal-deep" />
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink/60">Alerts and messages from the masjid administration.</p>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1.5 text-xs font-medium text-teal-deep hover:text-teal-mid"
          >
            <Check size={13} />
            Mark all read
          </button>
        )}
      </div>

      {unreadCount > 0 && (
        <div className="rounded bg-teal-deep/5 border border-teal-deep/20 px-4 py-2.5 text-xs text-teal-deep font-medium">
          You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}.
        </div>
      )}

      {loading ? (
        <p className="text-sm text-ink/50 text-center py-12">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12 border hairline rounded bg-white">
          <Bell size={32} className="text-ink/20 mx-auto mb-3" />
          <p className="text-ink font-medium">You're all caught up!</p>
          <p className="text-sm text-ink/50 mt-1">No notifications at this time.</p>
        </div>
      ) : (
        <div className="rounded border hairline bg-white overflow-hidden divide-y hairline">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`p-4 flex gap-3 transition-colors ${n.is_read ? 'opacity-60' : 'bg-teal-deep/5'}`}
            >
              <div className="shrink-0 mt-0.5">{getIcon(n.type)}</div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <p className={`text-sm font-medium ${n.is_read ? 'text-ink/70' : 'text-ink'}`}>{n.title}</p>
                  <span className="text-[10px] text-ink/40 whitespace-nowrap">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-ink/60 leading-relaxed">{n.message}</p>
                {!n.is_read && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="mt-2 text-xs font-medium text-teal-deep flex items-center gap-1 hover:text-teal-mid"
                  >
                    <Check size={11} /> Mark as read
                  </button>
                )}
              </div>
              {!n.is_read && (
                <div className="shrink-0 pt-1.5">
                  <div className="w-2 h-2 rounded-full bg-teal-deep" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
