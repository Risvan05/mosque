import { useState, useEffect } from 'react'
import { GraduationCap, Clock, MapPin, User } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

export default function UserClasses() {
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('classes')
        .select('*')
        .order('created_at', { ascending: false })
      setClasses(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const STATUS_STYLES = {
    Active: 'bg-teal-deep/10 text-teal-deep',
    Upcoming: 'bg-brass/10 text-brass',
    Completed: 'bg-ink/10 text-ink/50',
    Cancelled: 'bg-rose/10 text-rose',
  }

  const LEVEL_LABELS = {
    Beginner: '🟢 Beginner',
    Intermediate: '🟡 Intermediate',
    Advanced: '🔴 Advanced',
    'All Levels': '⚪ All Levels',
  }

  return (
    <div className="max-w-2xl space-y-5">
      <p className="text-sm text-ink/60">Browse Islamic education classes and programs at the masjid.</p>

      {loading ? (
        <p className="text-sm text-ink/50 text-center py-12">Loading classes...</p>
      ) : classes.length === 0 ? (
        <div className="text-center py-12 border hairline rounded bg-white">
          <GraduationCap size={32} className="text-ink/20 mx-auto mb-3" />
          <p className="text-ink font-medium">No classes scheduled</p>
          <p className="text-sm text-ink/50 mt-1">Islamic education programs will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {classes.map(c => (
            <div key={c.id} className="rounded-lg border hairline bg-white overflow-hidden">
              <div className="px-5 py-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h4 className="font-medium text-ink leading-tight">{c.name}</h4>
                    {c.subject && <p className="text-xs text-teal-deep mt-0.5 font-medium">{c.subject}</p>}
                  </div>
                  <span className={`shrink-0 text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[c.status] || 'bg-ink/5 text-ink/50'}`}>
                    {c.status}
                  </span>
                </div>

                {c.description && (
                  <p className="text-sm text-ink/60 mb-3 line-clamp-3">{c.description}</p>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink/50">
                  {c.teacher && (
                    <span className="flex items-center gap-1">
                      <User size={11} /> {c.teacher}
                    </span>
                  )}
                  {c.schedule && (
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {c.schedule}
                    </span>
                  )}
                  {c.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={11} /> {c.location}
                    </span>
                  )}
                  {c.level && (
                    <span>{LEVEL_LABELS[c.level] || c.level}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
