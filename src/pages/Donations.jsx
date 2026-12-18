import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, X, Search, DollarSign, Copy, Check, CheckCircle2, Printer } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import { getDonationWhatsAppUrl } from '../lib/whatsappHelper'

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

export default function Donations() {
  const { role, user } = useAuth()
  const [donations, setDonations] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Search and Filter
  const [searchTerm, setSearchTerm] = useState('')

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [receiptModal, setReceiptModal] = useState(null)
  const [copied, setCopied] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    donor_id: '',
    donor_name: '',
    amount: '',
    donation_date: '',
    payment_method: 'Cash',
    purpose: 'General Fund',
    notes: ''
  })

  useEffect(() => {
    fetchDonations()
    fetchMembers()
  }, [])

  async function fetchDonations() {
    setLoading(true)
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .order('donation_date', { ascending: false })
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching donations:', error.message, error.details, error.hint)
    } else {
      setDonations(data || [])
    }
    
    setLoading(false)
  }

  async function fetchMembers() {
    const { data, error } = await supabase
      .from('members')
      .select('id, full_name, phone')
      .order('full_name', { ascending: true })
    if (!error) setMembers(data || [])
  }

  function openModal(item = null) {
    if (item) {
      setEditingItem(item)
      setFormData({
        donor_id: item.donor_id || '',
        donor_name: item.donor_name || '',
        amount: item.amount,
        donation_date: item.donation_date,
        payment_method: item.payment_method || 'Cash',
        purpose: item.purpose || 'General Fund',
        notes: item.notes || ''
      })
    } else {
      setEditingItem(null)
      const today = new Date().toISOString().split('T')[0]
      setFormData({
        donor_id: '',
        donor_name: '',
        amount: '',
        donation_date: today,
        payment_method: 'Cash',
        purpose: 'General Fund',
        notes: ''
      })
    }
    setIsModalOpen(true)
  }

  function handleCopyReceipt(receipt) {
    const formattedAmount = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(receipt?.amount || 0)

    const text = `🕌 *MASJID DONATION RECEIPT*
────────────────────
*Donor:* ${receipt?.donorName || 'Generous Donor'}
*Amount:* ${formattedAmount}
*Purpose:* ${receipt?.purpose || 'General Fund'}
*Date:* ${receipt?.date || ''}
*Payment Method:* ${receipt?.paymentMethod || 'Cash'}
────────────────────
JazakAllah Khair for your generous contribution. May Allah (SWT) accept your sadaqah and grant barakah in your wealth and family. 🤲

— Masjid Administration`

    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Receipt text copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    const payload = {
      ...formData,
      donor_id: formData.donor_id || null, // null if anonymous or manual name
      amount: parseFloat(formData.amount)
    }

    if (editingItem) {
      await supabase.from('donations').update(payload).eq('id', editingItem.id)
      toast.success('Donation updated successfully!')
    } else {
      await supabase.from('donations').insert([{ ...payload, created_by: user.id }])
      toast.success('Donation received!')

      const donor = formData.donor_id ? members.find(m => m.id === formData.donor_id) : null
      const donorName = donor?.full_name || formData.donor_name || 'Anonymous'
      const phone = donor?.phone || ''

      // Prepare receipt for WhatsApp modal
      setReceiptModal({
        donorName,
        phone,
        amount: parseFloat(formData.amount),
        purpose: formData.purpose,
        date: formData.donation_date,
        paymentMethod: formData.payment_method,
      })

    }
    
    setIsModalOpen(false)
    fetchDonations()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this donation record? This action cannot be undone.')) return
    const { error } = await supabase.from('donations').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Donation deleted successfully!')
      fetchDonations()
    }
  }

  const filteredDonations = donations.filter(d => {
    const member = members.find(m => m.id === d.donor_id)
    const searchString = `${member?.full_name || ''} ${d.donor_name} ${d.purpose} ${d.payment_method}`.toLowerCase()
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
          Record and track incoming donations. Link donations to existing members or enter a name manually.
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
            className="flex items-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90"
          >
            <Plus size={18} />
            Record Donation
          </button>
        </div>
      </div>

      <div className="border hairline bg-white/40">
        <div className="border-b hairline p-4 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={16} />
            <input 
              type="text"
              placeholder="Search by donor, purpose..."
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
                <th className="px-6 py-4 font-medium">Donor</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Purpose</th>
                <th className="px-6 py-4 font-medium">Method</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-ink/50">Loading donations...</td>
                </tr>
              ) : filteredDonations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-ink/50">No donations found.</td>
                </tr>
              ) : (
                filteredDonations.map((d) => {
                  const member = members.find(m => m.id === d.donor_id)
                  return (
                    <tr key={d.id} className="hover:bg-white/60 transition-colors">
                      <td className="px-6 py-4">{d.donation_date}</td>
                      <td className="px-6 py-4 font-medium text-teal-deep">
                        {d.donor_id ? (member?.full_name || 'Member') : (d.donor_name || 'Anonymous')}
                      </td>
                      <td className="px-6 py-4 font-medium">{formatCurrency(d.amount)}</td>
                      <td className="px-6 py-4 text-ink/70">{d.purpose}</td>
                      <td className="px-6 py-4 text-ink/70">
                        <span className="bg-limestone px-2 py-0.5 rounded text-xs border hairline">
                          {d.payment_method}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={getDonationWhatsAppUrl({
                              donorName: d.donor_id ? member?.full_name : d.donor_name,
                              amount: d.amount,
                              purpose: d.purpose,
                              date: d.donation_date,
                              paymentMethod: d.payment_method,
                              phone: member?.phone || ''
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                            title={member?.phone ? `Send receipt to ${member.full_name} (${member.phone}) on WhatsApp` : 'Share receipt on WhatsApp'}
                          >
                            <WhatsAppIcon size={16} />
                          </a>
                          <button onClick={() => openModal(d)} className="p-1 text-ink/40 hover:text-teal-mid" title="Edit">
                            <Edit2 size={16} />
                          </button>
                          {role === 'admin' && (
                            <button onClick={() => handleDelete(d.id)} className="p-1 text-ink/40 hover:text-rose" title="Delete">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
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
              <h2 className="font-display text-lg">{editingItem ? 'Edit Donation' : 'Record Donation'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                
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
                      value={formData.donation_date}
                      onChange={e => setFormData({...formData, donation_date: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink">Donor Information</label>
                  <p className="text-[11px] text-ink/50 mb-2">Select a registered member, or enter a name manually.</p>
                  
                  <select
                    value={formData.donor_id}
                    onChange={e => setFormData({...formData, donor_id: e.target.value, donor_name: ''})}
                    className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none mb-3"
                  >
                    <option value="">-- Manual Entry / Anonymous --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.full_name} {m.phone ? `(${m.phone})` : ''}</option>
                    ))}
                  </select>

                  {!formData.donor_id && (
                    <input
                      type="text"
                      value={formData.donor_name}
                      onChange={e => setFormData({...formData, donor_name: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                      placeholder="Donor Name (Optional)"
                    />
                  )}

                  {/* WhatsApp Receipt Banner */}
                  {!editingItem && (
                    <div className="mt-2.5 flex items-center gap-2 rounded bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                      <WhatsAppIcon size={16} className="text-[#25D366] shrink-0" />
                      <span>
                        {formData.donor_id && members.find(m => m.id === formData.donor_id)?.phone ? (
                          <>A pre-filled <strong>WhatsApp Receipt</strong> will be ready to send to <strong>{members.find(m => m.id === formData.donor_id)?.full_name}</strong> ({members.find(m => m.id === formData.donor_id)?.phone})</>
                        ) : (
                          <>A free, formatted <strong>WhatsApp Receipt</strong> will be generated upon saving.</>
                        )}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-ink/70">Purpose</label>
                    <select
                      value={formData.purpose}
                      onChange={e => setFormData({...formData, purpose: e.target.value})}
                      className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    >
                      <option>General Fund</option>
                      <option>Zakat</option>
                      <option>Sadaqah</option>
                      <option>Building Fund</option>
                      <option>Event Sponsorship</option>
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
                      <option>Cash</option>
                      <option>Bank Transfer</option>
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
                    placeholder="Transaction ID, specific requests, etc."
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
                  {editingItem ? 'Save Changes' : 'Record Donation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Receipt Dialog */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/50 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-lg border hairline bg-white shadow-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="font-display text-xl text-teal-deep">Donation Recorded!</h3>
            <p className="text-xs text-ink/60 mt-1 mb-4">A digital receipt has been generated.</p>

            {/* Receipt Card */}
            <div className="bg-limestone border hairline rounded-md p-4 text-left text-xs space-y-2 mb-5">
              <div className="flex justify-between border-b hairline pb-2">
                <span className="text-ink/60">Donor</span>
                <span className="font-semibold text-ink">{receiptModal.donorName}</span>
              </div>
              <div className="flex justify-between border-b hairline pb-2">
                <span className="text-ink/60">Amount</span>
                <span className="font-bold text-teal-deep text-sm">{formatCurrency(receiptModal.amount)}</span>
              </div>
              <div className="flex justify-between border-b hairline pb-2">
                <span className="text-ink/60">Purpose</span>
                <span className="font-medium text-ink">{receiptModal.purpose}</span>
              </div>
              <div className="flex justify-between border-b hairline pb-2">
                <span className="text-ink/60">Payment Method</span>
                <span className="font-medium text-ink">{receiptModal.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/60">Date</span>
                <span className="text-ink">{receiptModal.date}</span>
              </div>
              {receiptModal.phone && (
                <div className="flex justify-between pt-1 border-t hairline text-emerald-700 font-medium">
                  <span>WhatsApp Number</span>
                  <span>+91 {receiptModal.phone}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <a
                href={getDonationWhatsAppUrl({
                  donorName: receiptModal.donorName,
                  amount: receiptModal.amount,
                  purpose: receiptModal.purpose,
                  date: receiptModal.date,
                  paymentMethod: receiptModal.paymentMethod,
                  phone: receiptModal.phone
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.success('Opening WhatsApp...')
                  setReceiptModal(null)
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 px-4 rounded-md font-medium text-sm transition-colors shadow-sm"
              >
                <WhatsAppIcon size={18} />
                <span>Share Receipt on WhatsApp</span>
              </a>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyReceipt(receiptModal)}
                  className="flex-1 flex items-center justify-center gap-1.5 border hairline py-2 px-3 rounded-md text-xs font-medium hover:bg-black/5 text-ink/80 transition-colors"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copied ? 'Copied!' : 'Copy Receipt'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptModal(null)}
                  className="flex-1 border hairline py-2 px-3 rounded-md text-xs font-medium hover:bg-black/5 text-ink/70 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
