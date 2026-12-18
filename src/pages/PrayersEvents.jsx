import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, X, Calendar as CalendarIcon, Clock, CheckCircle2, Copy, Check } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import { getEventWhatsAppUrl } from '../lib/whatsappHelper'

function WhatsAppIcon({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.888 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

export default function PrayersEvents() {
  const { role, user } = useAuth()
  const [activeTab, setActiveTab] = useState('prayers') // 'prayers' or 'events'
  
  // Data States
  const [prayers, setPrayers] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modal States
  const [isPrayerModalOpen, setIsPrayerModalOpen] = useState(false)
  const [isEventModalOpen, setIsEventModalOpen] = useState(false)
  const [eventShareModal, setEventShareModal] = useState(null)
  const [editingItem, setEditingItem] = useState(null)

  // Forms
  const [prayerForm, setPrayerForm] = useState({ prayer_name: '', prayer_time: '', description: '', prayer_date: '' })
  const [eventForm, setEventForm] = useState({ title: '', event_type: '', event_date: '', start_time: '', end_time: '', location: '', description: '' })

  useEffect(() => {
    fetchData()
  }, [activeTab])

  async function fetchData() {
    setLoading(true)
    if (activeTab === 'prayers') {
      const { data } = await supabase.from('prayers').select('*').order('prayer_time', { ascending: true })
      setPrayers(data || [])
    } else {
      const { data } = await supabase.from('events').select('*').order('event_date', { ascending: true })
      setEvents(data || [])
    }
    setLoading(false)
  }

  // --- PRAYERS ---
  function openPrayerModal(prayer = null) {
    if (prayer) {
      setEditingItem(prayer)
      setPrayerForm({
        prayer_name: prayer.prayer_name,
        prayer_time: prayer.prayer_time,
        prayer_date: prayer.prayer_date || '',
        description: prayer.description || ''
      })
    } else {
      setEditingItem(null)
      setPrayerForm({ prayer_name: 'Fajr', prayer_time: '', description: '', prayer_date: '' })
    }
    setIsPrayerModalOpen(true)
  }

  async function handlePrayerSubmit(e) {
    e.preventDefault()
    if (editingItem) {
      await supabase.from('prayers').update(prayerForm).eq('id', editingItem.id)
      toast.success('Prayer updated successfully!')
    } else {
      await supabase.from('prayers').insert([{ ...prayerForm, created_by: user.id }])
      toast.success('Prayer added successfully!')
    }
    setIsPrayerModalOpen(false)
    fetchData()
  }

  async function deletePrayer(id) {
    if (!window.confirm('Delete this prayer?')) return
    const { error } = await supabase.from('prayers').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Prayer deleted successfully!')
      fetchData()
    }
  }

  // --- EVENTS ---
  function openEventModal(event = null) {
    if (event) {
      setEditingItem(event)
      setEventForm({
        title: event.title,
        event_type: event.event_type,
        event_date: event.event_date,
        start_time: event.start_time,
        end_time: event.end_time || '',
        location: event.location || '',
        description: event.description || ''
      })
    } else {
      setEditingItem(null)
      setEventForm({ title: '', event_type: 'Islamic Lecture', event_date: '', start_time: '', end_time: '', location: '', description: '' })
    }
    setIsEventModalOpen(true)
  }

  async function handleEventSubmit(e) {
    e.preventDefault()
    if (editingItem) {
      await supabase.from('events').update(eventForm).eq('id', editingItem.id)
      toast.success('Event updated successfully!')
    } else {
      await supabase.from('events').insert([{ ...eventForm, created_by: user.id }])
      toast.success('Event created!')
      setEventShareModal({ ...eventForm })
    }
    setIsEventModalOpen(false)
    fetchData()
  }

  async function deleteEvent(id) {
    if (!window.confirm('Delete this event?')) return
    const { error } = await supabase.from('events').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Event deleted successfully!')
      fetchData()
    }
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-4 border-b hairline">
        <button
          onClick={() => setActiveTab('prayers')}
          className={`pb-3 text-sm font-medium transition-colors ${
            activeTab === 'prayers' ? 'border-b-2 border-teal-deep text-teal-deep' : 'text-ink/60 hover:text-ink'
          }`}
        >
          Prayers
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`pb-3 text-sm font-medium transition-colors ${
            activeTab === 'events' ? 'border-b-2 border-teal-deep text-teal-deep' : 'text-ink/60 hover:text-ink'
          }`}
        >
          Events
        </button>
      </div>

      {/* Header Actions */}
      <div className="flex justify-end">
        <button
          onClick={() => activeTab === 'prayers' ? openPrayerModal() : openEventModal()}
          className="flex items-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90"
        >
          <Plus size={18} />
          {activeTab === 'prayers' ? 'Add Prayer' : 'Add Event'}
        </button>
      </div>

      {/* Content Area */}
      <div className="overflow-x-auto rounded border hairline bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b hairline bg-limestone/30 text-ink/70">
            <tr>
              {activeTab === 'prayers' ? (
                <>
                  <th className="px-6 py-3 font-medium">Prayer</th>
                  <th className="px-6 py-3 font-medium">Time</th>
                  <th className="px-6 py-3 font-medium">Date / Notes</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </>
              ) : (
                <>
                  <th className="px-6 py-3 font-medium">Event</th>
                  <th className="px-6 py-3 font-medium">Date & Time</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y hairline">
            {loading ? (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center text-ink/50">Loading...</td>
              </tr>
            ) : activeTab === 'prayers' ? (
              prayers.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-ink/50">No prayers scheduled.</td></tr>
              ) : (
                prayers.map(p => (
                  <tr key={p.id} className="hover:bg-limestone/10">
                    <td className="px-6 py-4 font-medium text-teal-deep">{p.prayer_name}</td>
                    <td className="px-6 py-4 flex items-center gap-1.5"><Clock size={14} className="text-ink/40"/> {p.prayer_time}</td>
                    <td className="px-6 py-4 text-ink/70">
                      {p.prayer_date && <div className="text-xs font-medium mb-1">{p.prayer_date}</div>}
                      <div className="text-xs">{p.description || '—'}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openPrayerModal(p)} className="p-1.5 text-ink/50 hover:text-teal-mid"><Edit2 size={16} /></button>
                      {role === 'admin' && (
                        <button onClick={() => deletePrayer(p.id)} className="ml-2 p-1.5 text-ink/50 hover:text-rose"><Trash2 size={16} /></button>
                      )}
                    </td>
                  </tr>
                ))
              )
            ) : (
              events.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-ink/50">No events scheduled.</td></tr>
              ) : (
                events.map(e => (
                  <tr key={e.id} className="hover:bg-limestone/10">
                    <td className="px-6 py-4">
                      <div className="font-medium text-teal-deep">{e.title}</div>
                      <div className="text-xs text-ink/50">{e.event_type}</div>
                    </td>
                    <td className="px-6 py-4 text-ink/70">
                      <div className="flex items-center gap-1.5 mb-1"><CalendarIcon size={14}/> {e.event_date}</div>
                      <div className="text-xs">{e.start_time} {e.end_time ? `- ${e.end_time}` : ''}</div>
                    </td>
                    <td className="px-6 py-4 text-ink/70">{e.location || '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={getEventWhatsAppUrl({
                            title: e.title,
                            eventType: e.event_type,
                            eventDate: e.event_date,
                            startTime: e.start_time,
                            endTime: e.end_time,
                            location: e.location,
                            description: e.description,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                          title="Share Event on WhatsApp"
                        >
                          <WhatsAppIcon size={16} />
                        </a>
                        <button onClick={() => openEventModal(e)} className="p-1.5 text-ink/50 hover:text-teal-mid" title="Edit">
                          <Edit2 size={16} />
                        </button>
                        {role === 'admin' && (
                          <button onClick={() => deleteEvent(e.id)} className="p-1.5 text-ink/50 hover:text-rose" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )
            )}
          </tbody>
        </table>
      </div>

      {/* Prayer Modal */}
      {isPrayerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-md border hairline bg-limestone shadow-xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="font-display text-lg">{editingItem ? 'Edit Prayer' : 'Add Prayer'}</h2>
              <button onClick={() => setIsPrayerModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handlePrayerSubmit} className="p-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Prayer Name</label>
                <select required value={prayerForm.prayer_name} onChange={e => setPrayerForm({...prayerForm, prayer_name: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none">
                  <option>Fajr</option>
                  <option>Dhuhr</option>
                  <option>Asr</option>
                  <option>Maghrib</option>
                  <option>Isha</option>
                  <option>Jummah</option>
                  <option>Taraweeh</option>
                  <option>Eid</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Time</label>
                <input required type="time" value={prayerForm.prayer_time} onChange={e => setPrayerForm({...prayerForm, prayer_time: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Specific Date (Optional)</label>
                <input type="date" value={prayerForm.prayer_date} onChange={e => setPrayerForm({...prayerForm, prayer_date: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Notes</label>
                <textarea rows={2} value={prayerForm.description} onChange={e => setPrayerForm({...prayerForm, description: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
              </div>
              <div className="mt-8 flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsPrayerModalOpen(false)} className="rounded border hairline px-4 py-2 text-sm font-medium hover:bg-black/5">Cancel</button>
                <button type="submit" className="rounded bg-teal-deep px-4 py-2 text-sm font-medium text-limestone hover:bg-teal-mid">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {isEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-md border hairline bg-limestone shadow-xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="font-display text-lg">{editingItem ? 'Edit Event' : 'Add Event'}</h2>
              <button onClick={() => setIsEventModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            <form onSubmit={handleEventSubmit} className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs text-ink/70">Event Title</label>
                  <input required type="text" value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Type</label>
                  <select required value={eventForm.event_type} onChange={e => setEventForm({...eventForm, event_type: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none">
                    <option>Islamic Lecture</option>
                    <option>Quran Competition</option>
                    <option>Committee Meeting</option>
                    <option>Community Meeting</option>
                    <option>Eid Program</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Date</label>
                  <input required type="date" value={eventForm.event_date} onChange={e => setEventForm({...eventForm, event_date: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Start Time</label>
                  <input required type="time" value={eventForm.start_time} onChange={e => setEventForm({...eventForm, start_time: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">End Time</label>
                  <input type="time" value={eventForm.end_time} onChange={e => setEventForm({...eventForm, end_time: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs text-ink/70">Location</label>
                  <input type="text" value={eventForm.location} onChange={e => setEventForm({...eventForm, location: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" placeholder="e.g. Main Hall" />
                </div>
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs text-ink/70">Description</label>
                  <textarea rows={2} value={eventForm.description} onChange={e => setEventForm({...eventForm, description: e.target.value})} className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none" />
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3">
                <button type="button" onClick={() => setIsEventModalOpen(false)} className="rounded border hairline px-4 py-2 text-sm font-medium hover:bg-black/5">Cancel</button>
                <button type="submit" className="rounded bg-teal-deep px-4 py-2 text-sm font-medium text-limestone hover:bg-teal-mid">Save Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Event Share Modal */}
      {eventShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/50 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-lg border hairline bg-white shadow-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="font-display text-xl text-teal-deep">Event Scheduled!</h3>
            <p className="text-xs text-ink/60 mt-1 mb-4">Share an invitation with your community on WhatsApp.</p>

            <div className="bg-limestone border hairline rounded-md p-4 text-left text-xs space-y-2 mb-5">
              <div className="flex justify-between border-b hairline pb-1.5">
                <span className="text-ink/60">Title</span>
                <span className="font-semibold text-ink">{eventShareModal.title}</span>
              </div>
              {eventShareModal.event_type && (
                <div className="flex justify-between border-b hairline pb-1.5">
                  <span className="text-ink/60">Type</span>
                  <span className="font-medium text-ink">{eventShareModal.event_type}</span>
                </div>
              )}
              {eventShareModal.event_date && (
                <div className="flex justify-between border-b hairline pb-1.5">
                  <span className="text-ink/60">Date</span>
                  <span className="text-ink">{eventShareModal.event_date}</span>
                </div>
              )}
              {eventShareModal.start_time && (
                <div className="flex justify-between border-b hairline pb-1.5">
                  <span className="text-ink/60">Time</span>
                  <span className="text-ink">{eventShareModal.start_time} {eventShareModal.end_time ? `- ${eventShareModal.end_time}` : ''}</span>
                </div>
              )}
              {eventShareModal.location && (
                <div className="flex justify-between">
                  <span className="text-ink/60">Location</span>
                  <span className="text-ink">{eventShareModal.location}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <a
                href={getEventWhatsAppUrl({
                  title: eventShareModal.title,
                  eventType: eventShareModal.event_type,
                  eventDate: eventShareModal.event_date,
                  startTime: eventShareModal.start_time,
                  endTime: eventShareModal.end_time,
                  location: eventShareModal.location,
                  description: eventShareModal.description,
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.success('Opening WhatsApp...')
                  setEventShareModal(null)
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 px-4 rounded-md font-medium text-sm transition-colors shadow-sm"
              >
                <WhatsAppIcon size={18} />
                <span>Share Invitation on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setEventShareModal(null)}
                className="w-full border hairline py-2 px-3 rounded-md text-xs font-medium hover:bg-black/5 text-ink/70 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
