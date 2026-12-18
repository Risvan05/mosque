import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, X, Megaphone, Calendar, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import { getAnnouncementWhatsAppUrl } from '../lib/whatsappHelper'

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

export default function Announcements() {
  const { role, user } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [announcementShareModal, setAnnouncementShareModal] = useState(null)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    publish_date: '',
    expiry_date: '',
    status: 'Draft'
  })

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  async function fetchAnnouncements() {
    setLoading(true)
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching announcements:', error)
    else setAnnouncements(data || [])
    
    setLoading(false)
  }

  function openModal(item = null) {
    if (item) {
      setEditingItem(item)
      setFormData({
        title: item.title,
        content: item.content,
        publish_date: item.publish_date || '',
        expiry_date: item.expiry_date || '',
        status: item.status
      })
    } else {
      setEditingItem(null)
      const today = new Date().toISOString().split('T')[0]
      setFormData({
        title: '',
        content: '',
        publish_date: today,
        expiry_date: '',
        status: 'Draft'
      })
    }
    setIsModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const isNew = !editingItem

    if (editingItem) {
      const { error } = await supabase.from('announcements').update(formData).eq('id', editingItem.id)
      if (error) { toast.error('Failed to save: ' + error.message); return }
      toast.success('Announcement updated!')
    } else {
      const { error } = await supabase.from('announcements').insert([{ ...formData, created_by: user.id }])
      if (error) { toast.error('Failed to save: ' + error.message); return }
      toast.success('Announcement posted!')
      if (formData.status === 'Published') {
        setAnnouncementShareModal({ ...formData })
      }
    }

    setIsModalOpen(false)
    fetchAnnouncements()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this announcement?')) return
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Announcement deleted successfully!')
      fetchAnnouncements()
    }
  }

  async function toggleStatus(item) {
    const newStatus = item.status === 'Published' ? 'Draft' : 'Published'
    await supabase
      .from('announcements')
      .update({ status: newStatus })
      .eq('id', item.id)
    fetchAnnouncements()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-ink/60 max-w-2xl">
          Create and manage announcements to keep the community informed. Published announcements will appear on the public dashboard.
        </p>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90 shrink-0"
        >
          <Plus size={18} />
          New Announcement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-sm text-ink/50 col-span-full">Loading announcements...</p>
        ) : announcements.length === 0 ? (
          <div className="border hairline bg-white/40 p-12 text-center col-span-full flex flex-col items-center justify-center">
            <Megaphone className="text-brass mb-3" size={32} />
            <p className="text-ink font-medium">No announcements yet</p>
            <p className="text-sm text-ink/60 mt-1">Create your first announcement to get started.</p>
          </div>
        ) : (
          announcements.map((item) => (
            <div key={item.id} className="border hairline bg-white flex flex-col relative overflow-hidden group">
              {/* Status Indicator */}
              <div className={`absolute top-0 left-0 w-1 h-full ${item.status === 'Published' ? 'bg-teal-mid' : 'bg-limestone-dim'}`} />
              
              <div className="p-5 pl-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-teal-deep line-clamp-2 pr-4">{item.title}</h3>
                  <button 
                    onClick={() => toggleStatus(item)}
                    className={`shrink-0 text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-sm border ${
                      item.status === 'Published' 
                        ? 'border-teal-mid/30 bg-teal-soft/50 text-teal-deep' 
                        : 'border-ink/10 bg-limestone text-ink/50'
                    }`}
                  >
                    {item.status}
                  </button>
                </div>
                
                <p className="text-sm text-ink/70 line-clamp-3 mb-4 flex-1">
                  {item.content}
                </p>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t hairline">
                  <div className="text-xs text-ink/50 flex items-center gap-1.5">
                    <Calendar size={13} />
                    {item.publish_date}
                    {item.expiry_date && ` - ${item.expiry_date}`}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={getAnnouncementWhatsAppUrl({
                        title: item.title,
                        content: item.content
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                      title="Share Announcement on WhatsApp"
                    >
                      <WhatsAppIcon size={15} />
                    </a>
                    <button onClick={() => openModal(item)} className="p-1 text-ink/40 hover:text-teal-mid" title="Edit">
                      <Edit2 size={15} />
                    </button>
                    {role === 'admin' && (
                      <button onClick={() => handleDelete(item.id)} className="p-1 text-ink/40 hover:text-rose" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-md border hairline bg-limestone shadow-xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="font-display text-lg">{editingItem ? 'Edit Announcement' : 'New Announcement'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Title</label>
                  <input
                    required
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="e.g. Friday Jummah Time Update"
                  />
                </div>
                
                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Content</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.content}
                    onChange={e => setFormData({...formData, content: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Publish Date</label>
                    <input
                      type="date"
                      value={formData.publish_date}
                      onChange={e => setFormData({...formData, publish_date: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Expiry Date (Optional)</label>
                    <input
                      type="date"
                      value={formData.expiry_date}
                      onChange={e => setFormData({...formData, expiry_date: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  >
                    <option>Draft</option>
                    <option>Published</option>
                  </select>
                </div>

                {/* WhatsApp Community Share note */}
                <div className="flex items-center gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800">
                  <WhatsAppIcon size={16} className="text-[#25D366] shrink-0" />
                  <span>
                    When published, you can broadcast this announcement to your Mosque WhatsApp Community or group with 1-click.
                  </span>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded border hairline px-4 py-2 text-sm font-medium hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-teal-deep px-4 py-2 text-sm font-medium text-limestone hover:bg-teal-mid"
                >
                  {editingItem ? 'Save Changes' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Announcement Share Modal */}
      {announcementShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/50 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-lg border hairline bg-white shadow-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="font-display text-xl text-teal-deep">Announcement Published!</h3>
            <p className="text-xs text-ink/60 mt-1 mb-4">Share it with your community on WhatsApp.</p>

            <div className="bg-limestone border hairline rounded-md p-4 text-left text-xs space-y-2 mb-5">
              <div className="font-semibold text-ink text-sm border-b hairline pb-1.5">{announcementShareModal.title}</div>
              <p className="text-ink/70 whitespace-pre-wrap line-clamp-4">{announcementShareModal.content}</p>
            </div>

            <div className="space-y-2">
              <a
                href={getAnnouncementWhatsAppUrl({
                  title: announcementShareModal.title,
                  content: announcementShareModal.content,
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.success('Opening WhatsApp...')
                  setAnnouncementShareModal(null)
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 px-4 rounded-md font-medium text-sm transition-colors shadow-sm"
              >
                <WhatsAppIcon size={18} />
                <span>Broadcast to WhatsApp Group</span>
              </a>

              <button
                type="button"
                onClick={() => setAnnouncementShareModal(null)}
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
