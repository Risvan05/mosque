import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, X, Search, DollarSign, Printer } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Expenses() {
  const { role, user } = useAuth()
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Search and Filter
  const [searchTerm, setSearchTerm] = useState('')

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  // Form State
  const [formData, setFormData] = useState({
    category: 'Utilities',
    amount: '',
    expense_date: '',
    payment_method: 'Bank Transfer',
    description: '',
    notes: ''
  })

  useEffect(() => {
    fetchExpenses()
  }, [])

  async function fetchExpenses() {
    setLoading(true)
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false })
    
    if (error) console.error('Error fetching expenses:', error)
    else setExpenses(data || [])
    
    setLoading(false)
  }

  function openModal(item = null) {
    if (item) {
      setEditingItem(item)
      setFormData({
        category: item.category,
        amount: item.amount,
        expense_date: item.expense_date,
        payment_method: item.payment_method || 'Bank Transfer',
        description: item.description,
        notes: item.notes || ''
      })
    } else {
      setEditingItem(null)
      const today = new Date().toISOString().split('T')[0]
      setFormData({
        category: 'Utilities',
        amount: '',
        expense_date: today,
        payment_method: 'Bank Transfer',
        description: '',
        notes: ''
      })
    }
    setIsModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    const payload = {
      ...formData,
      amount: parseFloat(formData.amount)
    }

    if (editingItem) {
      await supabase.from('expenses').update(payload).eq('id', editingItem.id)
    } else {
      await supabase.from('expenses').insert([{ ...payload, created_by: user.id }])
    }
    
    setIsModalOpen(false)
    fetchExpenses()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this expense record? This action cannot be undone.')) return
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Expense deleted successfully!')
      fetchExpenses()
    }
  }

  const filteredExpenses = expenses.filter(e => {
    const searchString = `${e.category} ${e.description} ${e.payment_method}`.toLowerCase()
    return searchString.includes(searchTerm.toLowerCase())
  })

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="text-sm text-ink/60 max-w-2xl">
          Track outgoing expenses, bills, maintenance, and salaries.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/reports"
            className="flex items-center gap-2 rounded border hairline bg-white px-3.5 py-2 text-sm font-medium text-teal-deep hover:bg-limestone transition-colors shadow-xs"
            title="Print Financial Statement / Audit PDF"
          >
            <Printer size={16} />
            <span>Print Statement</span>
          </Link>
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 rounded bg-rose px-4 py-2 text-sm font-medium text-white hover:bg-rose/90"
          >
            <Plus size={18} />
            Record Expense
          </button>
        </div>
      </div>

      <div className="border hairline bg-white/40">
        <div className="border-b hairline p-4 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={16} />
            <input 
              type="text"
              placeholder="Search by category, description..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-white border hairline rounded focus:outline-none focus:border-teal-deep"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-limestone-dim/30 text-ink/60">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Method</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-ink/50">Loading expenses...</td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-ink/50">No expenses found.</td>
                </tr>
              ) : (
                filteredExpenses.map((e) => (
                  <tr key={e.id} className="hover:bg-white/60 transition-colors">
                    <td className="px-6 py-4">{e.expense_date}</td>
                    <td className="px-6 py-4 font-medium text-ink">{e.description}</td>
                    <td className="px-6 py-4 text-ink/70">{e.category}</td>
                    <td className="px-6 py-4 font-medium text-rose">{formatCurrency(e.amount)}</td>
                    <td className="px-6 py-4 text-ink/70">
                      <span className="bg-limestone px-2 py-0.5 rounded text-xs border hairline">
                        {e.payment_method}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openModal(e)} className="p-1 text-ink/40 hover:text-teal-mid">
                          <Edit2 size={16} />
                        </button>
                        {role === 'admin' && (
                          <button onClick={() => handleDelete(e.id)} className="p-1 text-ink/40 hover:text-rose">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-md border hairline bg-limestone shadow-xl my-8">
            <div className="flex items-center justify-between border-b hairline px-6 py-4 bg-white/50">
              <h2 className="font-display text-lg">{editingItem ? 'Edit Expense' : 'Record Expense'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                
                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Description *</label>
                  <input
                    required
                    type="text"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="e.g. Monthly Electricity Bill"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Amount (₹) *</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={14} />
                      <input
                        required
                        type="number"
                        min="1"
                        step="any"
                        value={formData.amount}
                        onChange={e => setFormData({...formData, amount: e.target.value})}
                        className="w-full pl-8 pr-3 py-2 rounded border hairline bg-white text-sm focus:border-teal-deep focus:outline-none"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Date *</label>
                    <input
                      required
                      type="date"
                      value={formData.expense_date}
                      onChange={e => setFormData({...formData, expense_date: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Category</label>
                    <select
                      value={formData.category}
                      onChange={e => setFormData({...formData, category: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    >
                      <option>Utilities</option>
                      <option>Maintenance & Repairs</option>
                      <option>Salaries</option>
                      <option>Events</option>
                      <option>Supplies</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Payment Method</label>
                    <select
                      value={formData.payment_method}
                      onChange={e => setFormData({...formData, payment_method: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    >
                      <option>Bank Transfer</option>
                      <option>Cash</option>
                      <option>Card</option>
                      <option>Cheque</option>
                      <option>UPI</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-ink/70">Notes (Optional)</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    placeholder="Invoice numbers, payee details, etc."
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
                  className="rounded bg-rose px-4 py-2 text-sm font-medium text-white hover:bg-rose/90"
                >
                  {editingItem ? 'Save Changes' : 'Record Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
