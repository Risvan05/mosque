import { useState, useEffect } from 'react'
import { Clock, Moon } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function UserPrayers() {
  const [prayers, setPrayers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('prayers')
        .select('*')
        .order('prayer_time', { ascending: true })
      setPrayers(data || [])
      setLoading(false)
    }
    load()
  }, [])

  // Define default prayer order for display
  const ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Jummah', 'Taraweeh', 'Eid', 'Other']

  const sorted = [...prayers].sort((a, b) => {
    const ai = ORDER.indexOf(a.prayer_name)
    const bi = ORDER.indexOf(b.prayer_name)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })

  // Determine next prayer
  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const toMins = (t) => {
    const [h, m] = (t || '00:00').split(':').map(Number)
    return h * 60 + m
  }

  const nextPrayer = prayers.reduce((found, p) => {
    const mins = toMins(p.prayer_time)
    if (mins > nowMinutes) {
      if (!found || mins < toMins(found.prayer_time)) return p
    }
    return found
  }, null)

  return (
    <div className="max-w-2xl space-y-6">
      <p className="text-sm text-ink/60">Daily prayer times at your masjid. Times are set by the administration.</p>

      {/* Next Prayer Banner */}
      {nextPrayer && (
        <div className="rounded-lg bg-teal-deep p-5 text-limestone flex items-center gap-5">
          <Moon size={32} className="text-brass shrink-0" />
          <div>
            <p className="text-xs text-limestone/60 uppercase tracking-widest mb-1">Next Prayer</p>
            <p className="font-display text-2xl">{nextPrayer.prayer_name}</p>
            <p className="text-sm text-limestone/70 mt-0.5">{nextPrayer.prayer_time}</p>
          </div>
        </div>
      )}

      {/* All Prayers */}
      {loading ? (
        <p className="text-sm text-ink/50 text-center py-12">Loading prayer times...</p>
      ) : prayers.length === 0 ? (
        <div className="text-center py-12 border hairline rounded bg-white">
          <Moon size={32} className="text-ink/20 mx-auto mb-3" />
          <p className="text-ink font-medium">No prayer times set yet</p>
          <p className="text-sm text-ink/50 mt-1">Prayer times will appear here once the admin sets them.</p>
        </div>
      ) : (
        <div className="rounded border hairline bg-white overflow-hidden">
          <div className="divide-y hairline">
            {sorted.map((p) => {
              const isNext = nextPrayer?.id === p.id
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-5 py-4 ${isNext ? 'bg-teal-deep/5 border-l-2 border-teal-deep' : ''}`}
                >
                  <div>
                    <p className={`font-medium text-sm ${isNext ? 'text-teal-deep' : 'text-ink'}`}>
                      {p.prayer_name}
                      {isNext && <span className="ml-2 text-[10px] bg-teal-deep text-limestone px-1.5 py-0.5 rounded">Next</span>}
                    </p>
                    {p.description && <p className="text-xs text-ink/50 mt-0.5">{p.description}</p>}
                    {p.prayer_date && <p className="text-xs text-ink/40">{p.prayer_date}</p>}
                  </div>
                  <div className="flex items-center gap-1.5 text-teal-deep font-medium">
                    <Clock size={14} className="text-ink/30" />
                    <span className="text-sm">{p.prayer_time}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <p className="text-xs text-ink/40 text-center">Prayer times may change. Please check regularly.</p>
    </div>
  )
}
