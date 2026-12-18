import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, X, Search, FileText, Download, Folder } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function DigitalRecords() {
  const { role, user } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'General',
    file_url: '',
    description: ''
  })

  useEffect(() => {
    fetchRecords()
  }, [])

  async function fetchRecords() {
    setLoading(true)
    const { data, error } = await supabase
      .from('records')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching records:', error.message)
    else setRecords(data || [])
    
    setLoading(false)
  }

  function openModal(item = null) {
    if (item) {
      setEditingItem(item)
      setFormData({
        title: item.title,
        category: item.category,
        file_url: item.file_url,
        description: item.description || ''
      })
    } else {
      setEditingItem(null)
      setFormData({
        title: '',
        category: 'General',
        file_url: '',
        description: ''
      })
    }
    setIsModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    let error;
    if (editingItem) {
      const res = await supabase.from('records').update(formData).eq('id', editingItem.id)
      error = res.error
    } else {
      const res = await supabase.from('records').insert([{ ...formData, created_by: user?.id }])
      error = res.error
    }
    
    if (error) {
      console.error('Error saving record:', error.message)
      alert('Failed to save record: ' + error.message)
      return
    }
    
    setIsModalOpen(false)
    fetchRecords()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this record? This action cannot be undone.')) return
    const { error } = await supabase.from('records').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Record deleted successfully!')
      fetchRecords()
    }
  }

  const filteredRecords = records.filter(r => {
    const searchString = `${r.title} ${r.category} ${r.description}`.toLowerCase()
    return searchString.includes(searchTerm.toLowerCase())
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="text-sm text-ink/60 max-w-2xl">
          Manage digital documents, meeting minutes, policies, and other important files.
        </p>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90 shrink-0"
        >
          <Plus size={18} />
          Add Record
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={16} />
        <input 
          type="text"
          placeholder="Search documents..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-white border hairline rounded focus:outline-none focus:border-teal-deep"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-sm text-ink/50 col-span-full">Loading records...</p>
        ) : filteredRecords.length === 0 ? (
          <div className="border hairline bg-white/40 p-12 text-center col-span-full flex flex-col items-center justify-center">
            <Folder className="text-brass mb-3" size={32} />
            <p className="text-ink font-medium">No records found</p>
            <p className="text-sm text-ink/60 mt-1">Start by adding your first digital record.</p>
          </div>
        ) : (
          filteredRecords.map((item) => (
            <div key={item.id} className="border hairline bg-white flex flex-col relative overflow-hidden group">
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-teal-deep flex items-center gap-2">
                    <FileText size={18} className="text-brass" />
                    {item.title}
                  </h3>
                  <span className="shrink-0 text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-sm border border-teal-mid/30 bg-teal-soft/50 text-teal-deep">
                    {item.category}
                  </span>
                </div>
                
                <p className="text-sm text-ink/70 line-clamp-3 mb-4 flex-1">
                  {item.description || 'No description provided.'}
                </p>
                
                <div className="space-y-2 mt-auto pt-4 border-t hairline flex items-center justify-between">
                  <a
                    href={item.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-teal-deep hover:text-teal-mid flex items-center gap-1.5"
                  >
                    <Download size={14} />
                    View / Download File
                  </a>
                  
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
          ))
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-md border hairline bg-limestone shadow-xl my-8">
            <div className="flex items-center justify-between border-b hairline px-6 py-4 bg-white/50">
              <h2 className="font-display text-lg">{editingItem ? 'Edit Record' : 'New Record'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Document Title *</label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  placeholder="e.g. Committee Meeting Minutes"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Category *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                >
                  <option>General</option>
                  <option>Meeting Minutes</option>
                  <option>Legal & Compliance</option>
                  <option>Policies</option>
                  <option>Financial</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-ink/70">File URL (Google Drive, Dropbox, etc.) *</label>
                <input
                  required
                  type="url"
                  value={formData.file_url}
                  onChange={e => setFormData({...formData, file_url: e.target.value})}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Description (Optional)</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  placeholder="Brief context about this document..."
                />
              </div>

              <div className="mt-8 flex justify-end gap-3 pt-2">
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
                  {editingItem ? 'Save Changes' : 'Add Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
