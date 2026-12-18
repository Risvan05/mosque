import { useState, useEffect } from 'react'
import { CalendarClock, MapPin, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function UserEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('upcoming') // 'upcoming' or 'past'

  useEffect(() => {
    async function load() {
      const today = new Date().toISOString().split('T')[0]
      let query = supabase.from('events').select('*').order('event_date', { ascending: filter === 'upcoming' })

      if (filter === 'upcoming') {
        query = query.gte('event_date', today)
      } else {
        query = query.lt('event_date', today)
      }

      const { data } = await query
      setEvents(data || [])
      setLoading(false)
    }
    setLoading(true)
    load()
  }, [filter])

  const TYPE_COLORS = {
    'Islamic Lecture': 'bg-teal-deep/10 text-teal-deep',
    'Quran Competition': 'bg-brass/10 text-brass',
    'Committee Meeting': 'bg-ink/10 text-ink',
    'Community Meeting': 'bg-teal-mid/10 text-teal-mid',
    'Eid Program': 'bg-rose/10 text-rose',
    'Other': 'bg-ink/5 text-ink/60',
  }

  return (
    <div className="max-w-2xl space-y-5">
      <p className="text-sm text-ink/60">Stay updated with all upcoming masjid events and programs.</p>

      {/* Filter Tabs */}
      <div className="flex gap-3 border-b hairline">
        {['upcoming', 'past'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`pb-3 text-sm font-medium capitalize transition-colors ${
              filter === f ? 'border-b-2 border-teal-deep text-teal-deep' : 'text-ink/50 hover:text-ink'
            }`}
          >
            {f === 'upcoming' ? 'Upcoming Events' : 'Past Events'}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-ink/50 text-center py-12">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="text-center py-12 border hairline rounded bg-white">
          <CalendarClock size={32} className="text-ink/20 mx-auto mb-3" />
          <p className="text-ink font-medium">No {filter} events</p>
          <p className="text-sm text-ink/50 mt-1">Check back soon for updates from your masjid.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map(e => (
            <div key={e.id} className="rounded-lg border hairline bg-white overflow-hidden flex">
              {/* Date Column */}
              <div className="flex flex-col items-center justify-center bg-teal-deep text-limestone px-4 py-5 shrink-0 min-w-[60px]">
                <span className="text-[10px] font-bold uppercase text-brass">
                  {new Date(e.event_date).toLocaleString('default', { month: 'short' })}
                </span>
                <span className="font-display text-2xl leading-tight">
                  {new Date(e.event_date).getDate()}
                </span>
                <span className="text-[10px] text-limestone/60">
                  {new Date(e.event_date).getFullYear()}
                </span>
              </div>

              {/* Info */}
              <div className="p-4 flex-1">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-medium text-ink leading-tight">{e.title}</h4>
                  <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[e.event_type] || 'bg-ink/5 text-ink/60'}`}>
                    {e.event_type}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/50">
                  <span className="flex items-center gap-1">
                    <Clock size={11} /> {e.start_time}{e.end_time ? ` – ${e.end_time}` : ''}
                  </span>
                  {e.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={11} /> {e.location}
                    </span>
                  )}
                </div>

                {e.description && (
                  <p className="text-xs text-ink/60 mt-2 line-clamp-2">{e.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
