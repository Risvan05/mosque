import { useState, useEffect } from 'react'
import { Megaphone } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function UserAnnouncements() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
      setItems(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const PRIORITY_STYLES = {
    High: 'bg-rose/10 text-rose border-rose/20',
    Normal: 'bg-teal-deep/5 text-teal-deep border-teal-deep/10',
    Low: 'bg-ink/5 text-ink/50 border-transparent',
  }

  return (
    <div className="max-w-2xl space-y-5">
      <p className="text-sm text-ink/60">Important notices and updates from your masjid administration.</p>

      {loading ? (
        <p className="text-sm text-ink/50 text-center py-12">Loading announcements...</p>
      ) : items.length === 0 ? (
        <div className="text-center py-12 border hairline rounded bg-white">
          <Megaphone size={32} className="text-ink/20 mx-auto mb-3" />
          <p className="text-ink font-medium">No announcements yet</p>
          <p className="text-sm text-ink/50 mt-1">Notices from the masjid admin will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(a => (
            <div key={a.id} className={`rounded-lg border bg-white overflow-hidden ${PRIORITY_STYLES[a.priority] || 'border-hairline'}`}>
              <div className="px-5 py-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h4 className="font-medium text-ink">{a.title}</h4>
                  {a.priority && a.priority !== 'Normal' && (
                    <span className={`shrink-0 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${PRIORITY_STYLES[a.priority]}`}>
                      {a.priority}
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink/70 leading-relaxed">{a.body}</p>
                <p className="text-[10px] text-ink/40 mt-3">
                  Posted {new Date(a.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
