import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'

export default function Members() {
  const { role } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  
  // Form state
  const [formData, setFormData] = useState({
    member_code: '',
    full_name: '',
    phone: '',
    email: '',
    gender: 'Male',
    status: 'Active',
    address: '',
    occupation: ''
  })

  useEffect(() => {
    fetchMembers()
  }, [])

  async function fetchMembers() {
    setLoading(true)
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching members:', error)
    } else {
      setMembers(data || [])
    }
    setLoading(false)
  }

  function openModal(member = null) {
    if (member) {
      setEditingMember(member)
      setFormData({
        member_code: member.member_code,
        full_name: member.full_name,
        phone: member.phone || '',
        email: member.email || '',
        gender: member.gender || 'Male',
        status: member.status || 'Active',
        address: member.address || '',
        occupation: member.occupation || ''
      })
    } else {
      setEditingMember(null)
      // Auto-generate a simple member code for convenience
      const nextId = String(members.length + 1).padStart(4, '0')
      setFormData({
        member_code: `MEM-${nextId}`,
        full_name: '',
        phone: '',
        email: '',
        gender: 'Male',
        status: 'Active',
        address: '',
        occupation: ''
      })
    }
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingMember(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    if (editingMember) {
      const { error } = await supabase
        .from('members')
        .update({
          ...formData,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingMember.id)
        
      if (error) alert('Error updating member: ' + error.message)
    } else {
      const { error } = await supabase
        .from('members')
        .insert([formData])
        
      if (error) alert('Error adding member: ' + error.message)
    }
    
    closeModal()
    fetchMembers()
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this member?')) return
    
    const { error } = await supabase
      .from('members')
      .delete()
      .eq('id', id)
      
    if (error) {
      toast.error('Error deleting member: ' + error.message)
    } else {
      toast.success('Member deleted successfully!')
      fetchMembers()
    }
  }

  const filteredMembers = members.filter(m => 
    m.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.member_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.phone && m.phone.includes(searchQuery))
  )

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={18} />
          <input
            type="text"
            placeholder="Search members by name, code, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded border hairline bg-white px-10 py-2 text-sm focus:border-teal-deep focus:outline-none"
          />
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center justify-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90"
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded border hairline bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b hairline bg-limestone/30 text-ink/70">
            <tr>
              <th className="px-6 py-3 font-medium">Code</th>
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Contact</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y hairline">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-ink/50">Loading members...</td>
              </tr>
            ) : filteredMembers.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-ink/50">No members found.</td>
              </tr>
            ) : (
              filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-limestone/10">
                  <td className="px-6 py-4 font-medium text-teal-deep">{member.member_code}</td>
                  <td className="px-6 py-4">
                    <div className="text-ink font-medium">{member.full_name}</div>
                    <div className="text-xs text-ink/50">{member.gender}</div>
                  </td>
                  <td className="px-6 py-4 text-ink/70">
                    <div>{member.phone || '—'}</div>
                    <div className="text-xs">{member.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      member.status === 'Active' ? 'bg-teal-soft text-teal-deep' : 'bg-limestone-dim text-ink/70'
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openModal(member)}
                      className="inline-flex p-1.5 text-ink/50 hover:text-teal-mid"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </button>
                    {role === 'admin' && (
                      <button
                        onClick={() => handleDelete(member.id)}
                        className="ml-2 inline-flex p-1.5 text-ink/50 hover:text-rose"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-md border hairline bg-limestone shadow-xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="font-display text-lg">{editingMember ? 'Edit Member' : 'Add New Member'}</h2>
              <button onClick={closeModal} className="text-ink/50 hover:text-ink">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Member Code</label>
                  <input
                    required
                    type="text"
                    value={formData.member_code}
                    onChange={e => setFormData({...formData, member_code: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>Deceased</option>
                  </select>
                </div>
                
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs text-ink/70">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.full_name}
                    onChange={e => setFormData({...formData, full_name: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  />
                </div>
                
                <div className="col-span-2 sm:col-span-1">
                  <label className="mb-1.5 block text-xs text-ink/70">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={e => setFormData({...formData, gender: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs text-ink/70">Address</label>
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded border hairline px-4 py-2 text-sm font-medium hover:bg-black/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-teal-deep px-4 py-2 text-sm font-medium text-limestone hover:bg-teal-mid"
                >
                  {editingMember ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
