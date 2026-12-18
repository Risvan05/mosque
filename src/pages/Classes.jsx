import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, X, Search, BookOpen, Clock, Users } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Classes() {
  const { role, user } = useAuth()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Search and Filter
  const [searchTerm, setSearchTerm] = useState('')

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    instructor: '',
    schedule: '',
    target_audience: 'Everyone',
    status: 'Active',
    description: ''
  })

  useEffect(() => {
    fetchClasses()
  }, [])

  async function fetchClasses() {
    setLoading(true)
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching classes:', error.message)
    else setClasses(data || [])
    
    setLoading(false)
  }

  function openModal(item = null) {
    if (item) {
      setEditingItem(item)
      setFormData({
        title: item.title,
        instructor: item.instructor,
        schedule: item.schedule,
        target_audience: item.target_audience || 'Everyone',
        status: item.status || 'Active',
        description: item.description || ''
      })
    } else {
      setEditingItem(null)
      setFormData({
        title: '',
        instructor: '',
        schedule: '',
        target_audience: 'Everyone',
        status: 'Active',
        description: ''
      })
    }
    setIsModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    if (editingItem) {
      await supabase.from('classes').update(formData).eq('id', editingItem.id)
    } else {
      await supabase.from('classes').insert([{ ...formData, created_by: user?.id }])
    }
    
    setIsModalOpen(false)
    fetchClasses()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this class? This action cannot be undone.')) return
    const { error } = await supabase.from('classes').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Class deleted successfully!')
      fetchClasses()
    }
  }

  const filteredClasses = classes.filter(c => {
    const searchString = `${c.title} ${c.instructor} ${c.target_audience}`.toLowerCase()
    return searchString.includes(searchTerm.toLowerCase())
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="text-sm text-ink/60 max-w-2xl">
          Manage Islamic classes, Quran programs, and regular educational sessions.
        </p>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90 shrink-0"
        >
          <Plus size={18} />
          Add Class
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={16} />
        <input 
          type="text"
          placeholder="Search by title, instructor, or audience..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-white border hairline rounded focus:outline-none focus:border-teal-deep"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-sm text-ink/50 col-span-full">Loading classes...</p>
        ) : filteredClasses.length === 0 ? (
          <div className="border hairline bg-white/40 p-12 text-center col-span-full flex flex-col items-center justify-center">
            <BookOpen className="text-brass mb-3" size={32} />
            <p className="text-ink font-medium">No classes found</p>
            <p className="text-sm text-ink/60 mt-1">Start by adding your first educational program.</p>
          </div>
        ) : (
          filteredClasses.map((item) => (
            <div key={item.id} className="border hairline bg-white flex flex-col relative overflow-hidden group">
              <div className={`absolute top-0 left-0 w-full h-1 ${item.status === 'Active' ? 'bg-teal-mid' : 'bg-limestone-dim'}`} />
              
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-1 mt-1">
                  <h3 className="font-medium text-teal-deep pr-4">{item.title}</h3>
                  <span className={`shrink-0 text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-sm border ${
                      item.status === 'Active' 
                        ? 'border-teal-mid/30 bg-teal-soft/50 text-teal-deep' 
                        : 'border-ink/10 bg-limestone text-ink/50'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                
                <p className="text-sm text-ink/80 font-medium mb-3">By {item.instructor}</p>
                
                <p className="text-sm text-ink/70 line-clamp-2 mb-4 flex-1">
                  {item.description}
                </p>
                
                <div className="space-y-2 mt-auto pt-4 border-t hairline">
                  <div className="text-xs text-ink/60 flex items-center gap-2">
                    <Clock size={14} className="text-ink/40" />
                    {item.schedule}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-ink/60 flex items-center gap-2">
                      <Users size={14} className="text-ink/40" />
                      {item.target_audience}
                    </div>
                    
                    <div className="flex gap-2">
                      <button onClick={() => openModal(item)} className="p-1 text-ink/40 hover:text-teal-mid">
                        <Edit2 size={15} />
                      </button>
                      {role === 'admin' && (
                        <button onClick={() => handleDelete(item.id)} className="p-1 text-ink/40 hover:text-rose">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-md border hairline bg-limestone shadow-xl my-8">
            <div className="flex items-center justify-between border-b hairline px-6 py-4 bg-white/50">
              <h2 className="font-display text-lg">{editingItem ? 'Edit Class' : 'New Class'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                
                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Class Title *</label>
                  <input
                    required
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="e.g. Tajweed for Beginners"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Instructor *</label>
                  <input
                    required
                    type="text"
                    value={formData.instructor}
                    onChange={e => setFormData({...formData, instructor: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="e.g. Imam Ahmad"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Schedule / Timing *</label>
                  <input
                    required
                    type="text"
                    value={formData.schedule}
                    onChange={e => setFormData({...formData, schedule: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="e.g. Every Sunday after Asr"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Target Audience</label>
                    <select
                      value={formData.target_audience}
                      onChange={e => setFormData({...formData, target_audience: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    >
                      <option>Everyone</option>
                      <option>Kids (Under 12)</option>
                      <option>Youth</option>
                      <option>Adults</option>
                      <option>Men Only</option>
                      <option>Women Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Status</label>
                    <select
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    >
                      <option>Active</option>
                      <option>Paused</option>
                      <option>Completed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Description (Optional)</label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="Brief description of the curriculum..."
                  />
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
                  {editingItem ? 'Save Changes' : 'Add Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
