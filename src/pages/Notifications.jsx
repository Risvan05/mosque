import { useState, useEffect } from 'react'
import { Bell, Check, Trash2, Info, AlertTriangle, Clock, Plus, X, Send, Phone, Users, User, Share2, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import { getWhatsAppShareUrl } from '../lib/whatsappHelper'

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

export default function Notifications() {
  const { role, user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [notifShareModal, setNotifShareModal] = useState(null)
  const [recipientType, setRecipientType] = useState('all') // 'all' | 'specific'
  const [targetPhone, setTargetPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', type: 'Info' })

  useEffect(() => {
    fetchNotifications()
    fetchMembers()
  }, [])

  async function fetchMembers() {
    const { data } = await supabase
      .from('members')
      .select('id, full_name, phone')
      .not('phone', 'is', null)
      .neq('phone', '')
      .order('full_name')
    if (data) setMembers(data)
  }

  async function fetchNotifications() {
    setLoading(true)
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) console.error('Error fetching notifications:', error.message)
    else setNotifications(data || [])
    setLoading(false)
  }

  async function handleCreate(e) {
    e.preventDefault()
    setSubmitting(true)

    if (recipientType === 'specific' && !targetPhone.trim()) {
      toast.error('Please enter a phone number')
      setSubmitting(false)
      return
    }

    const { error } = await supabase.from('notifications').insert([{
      ...form,
      is_read: false,
      created_by: user?.id,
    }])

    if (error) {
      toast.error('Failed to create: ' + error.message)
      setSubmitting(false)
      return
    }

    toast.success('Notification posted!')
    setNotifShareModal({
      title: form.title,
      message: form.message,
      phone: recipientType === 'specific' ? targetPhone : ''
    })

    setSubmitting(false)
    setIsModalOpen(false)
    setForm({ title: '', message: '', type: 'Info' })
    setTargetPhone('')
    setRecipientType('all')
    fetchNotifications()
  }

  async function markAsRead(id) {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    if (error) toast.error('Failed to update: ' + error.message)
    else fetchNotifications()
  }

  async function markAllAsRead() {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id)
    if (!unreadIds.length) return
    const { error } = await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds)
    if (error) toast.error('Failed to update: ' + error.message)
    else { toast.success('All marked as read'); fetchNotifications() }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this notification?')) return
    const { error } = await supabase.from('notifications').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete: ' + error.message)
    } else {
      toast.success('Notification deleted successfully!')
      fetchNotifications()
    }
  }

  const getIcon = (type) => {
    if (type === 'Alert') return <AlertTriangle size={18} className="text-rose" />
    if (type === 'Reminder') return <Clock size={18} className="text-brass" />
    return <Info size={18} className="text-teal-deep" />
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-sm text-ink/60">Send alerts and messages to all community members.</p>
          <div className="mt-2 text-xs font-medium text-teal-deep bg-teal-soft/50 inline-block px-2 py-1 rounded">
            {unreadCount} Unread Message{unreadCount !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="flex gap-3 shrink-0">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 rounded border hairline px-4 py-2 text-sm font-medium text-ink hover:bg-black/5"
            >
              <Check size={16} /> Mark all read
            </button>
          )}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded bg-brass px-4 py-2 text-sm font-medium text-teal-deep hover:bg-brass/90"
          >
            <Plus size={18} /> New Notification
          </button>
        </div>
      </div>

      <div className="border hairline bg-white rounded shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-ink/50 text-sm">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <Bell size={32} className="text-ink/20 mb-3" />
            <p className="font-medium text-ink">No notifications yet</p>
            <p className="text-sm text-ink/60 mt-1">Create a notification to alert community members.</p>
          </div>
        ) : (
          <div className="divide-y hairline">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`p-5 flex gap-4 transition-colors ${item.is_read ? 'bg-white opacity-70' : 'bg-teal-soft/10'}`}
              >
                <div className="shrink-0 mt-0.5">{getIcon(item.type)}</div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1 gap-4">
                    <h4 className={`font-medium ${item.is_read ? 'text-ink/80' : 'text-ink'}`}>{item.title}</h4>
                    <span className="text-[10px] text-ink/40 whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-ink/70 mb-3 leading-relaxed">{item.message}</p>
                  <div className="flex items-center gap-4">
                    {!item.is_read && (
                      <button onClick={() => markAsRead(item.id)} className="text-xs font-medium text-teal-deep hover:text-teal-mid flex items-center gap-1">
                        <Check size={12} /> Mark as read
                      </button>
                    )}
                    <a
                      href={getWhatsAppShareUrl({ title: item.title, message: item.message })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5"
                      title="Share alert via WhatsApp"
                    >
                      <WhatsAppIcon size={14} /> Share WhatsApp
                    </a>
                    {role === 'admin' && (
                      <button onClick={() => handleDelete(item.id)} className="text-xs font-medium text-rose hover:text-rose/80 flex items-center gap-1">
                        <Trash2 size={12} /> Delete
                      </button>
                    )}
                  </div>
                </div>
                {!item.is_read && (
                  <div className="shrink-0 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-teal-deep" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Notification Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-md border hairline bg-limestone shadow-xl">
            <div className="flex items-center justify-between border-b hairline px-6 py-4">
              <h2 className="font-display text-lg">New Notification</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-ink/50 hover:text-ink"><X size={20} /></button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Title</label>
                <input
                  required type="text" value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  placeholder="e.g. Masjid Closed Tomorrow"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Message</label>
                <textarea
                  required rows={4} value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                  placeholder="Write your message here..."
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Type</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                >
                  <option>Info</option>
                  <option>Alert</option>
                  <option>Reminder</option>
                </select>
              </div>

              {/* Recipient Selection */}
              <div>
                <label className="mb-1.5 block text-xs text-ink/70">Send Notification To</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRecipientType('all')}
                    className={`flex items-center justify-center gap-2 rounded border p-2.5 text-xs font-medium transition-colors ${
                      recipientType === 'all'
                        ? 'border-teal-deep bg-teal-deep text-limestone'
                        : 'border-ink/20 bg-white text-ink hover:bg-black/5'
                    }`}
                  >
                    <Users size={14} />
                    All Users & Members
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecipientType('specific')}
                    className={`flex items-center justify-center gap-2 rounded border p-2.5 text-xs font-medium transition-colors ${
                      recipientType === 'specific'
                        ? 'border-teal-deep bg-teal-deep text-limestone'
                        : 'border-ink/20 bg-white text-ink hover:bg-black/5'
                    }`}
                  >
                    <User size={14} />
                    Specific Phone Number
                  </button>
                </div>
              </div>

              {/* Specific Phone input if selected */}
              {recipientType === 'specific' && (
                <div className="space-y-2 rounded-lg border border-teal-deep/20 bg-teal-soft/10 p-3">
                  <label className="block text-xs font-medium text-teal-deep">Recipient Mobile Number</label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={targetPhone}
                      onChange={e => setTargetPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="flex-1 rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                    />
                    {members.length > 0 && (
                      <select
                        onChange={e => setTargetPhone(e.target.value)}
                        value=""
                        className="rounded border hairline bg-white px-2 py-2 text-xs focus:border-teal-deep focus:outline-none"
                      >
                        <option value="" disabled>Pick a Member...</option>
                        {members.map(m => (
                          <option key={m.id} value={m.phone}>{m.full_name} ({m.phone})</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              )}

              {/* WhatsApp broadcast notice */}
              <div className="flex items-center gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800">
                <WhatsAppIcon size={16} className="text-[#25D366] shrink-0" />
                <span>
                  {recipientType === 'specific' && targetPhone ? (
                    <>Ready to send directly to <strong>+91 {targetPhone}</strong> on WhatsApp.</>
                  ) : (
                    <>Ready to broadcast to your Mosque Community or WhatsApp group.</>
                  )}
                </span>
              </div>

              {/* WhatsApp Quick Share Option */}
              {form.title && form.message && (
                <div className="flex items-center justify-between rounded-lg border border-emerald-600/20 bg-emerald-50 px-4 py-2.5">
                  <div className="text-xs text-emerald-900">
                    <span className="font-semibold">WhatsApp Preview:</span> Direct share with member or community
                  </div>
                  <a
                    href={getWhatsAppShareUrl({
                      title: form.title,
                      message: form.message,
                      phone: recipientType === 'specific' ? targetPhone : ''
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded bg-[#25D366] hover:bg-[#20ba59] px-3 py-1.5 text-xs font-medium text-white transition-colors"
                  >
                    <WhatsAppIcon size={14} />
                    Open WhatsApp
                  </a>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="rounded border hairline px-4 py-2 text-sm font-medium hover:bg-black/5">
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex items-center gap-2 rounded bg-teal-deep px-4 py-2 text-sm font-medium text-limestone hover:bg-teal-mid disabled:opacity-60">
                  <Send size={15} />
                  {submitting ? 'Posting...' : 'Post Notification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Notification Share Modal */}
      {notifShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-teal-deep/50 p-4 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-lg border hairline bg-white shadow-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="font-display text-xl text-teal-deep">Notification Posted!</h3>
            <p className="text-xs text-ink/60 mt-1 mb-4">Send it instantly via WhatsApp.</p>

            <div className="bg-limestone border hairline rounded-md p-4 text-left text-xs space-y-2 mb-5">
              <div className="font-semibold text-ink text-sm border-b hairline pb-1.5">{notifShareModal.title}</div>
              <p className="text-ink/70 whitespace-pre-wrap">{notifShareModal.message}</p>
              {notifShareModal.phone && (
                <div className="text-emerald-700 font-medium pt-1 border-t hairline">
                  Target Member: +91 {notifShareModal.phone}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <a
                href={getWhatsAppShareUrl({
                  title: notifShareModal.title,
                  message: notifShareModal.message,
                  phone: notifShareModal.phone,
                })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  toast.success('Opening WhatsApp...')
                  setNotifShareModal(null)
                }}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 px-4 rounded-md font-medium text-sm transition-colors shadow-sm"
              >
                <WhatsAppIcon size={18} />
                <span>{notifShareModal.phone ? 'Send to Member on WhatsApp' : 'Broadcast to WhatsApp Group'}</span>
              </a>

              <button
                type="button"
                onClick={() => setNotifShareModal(null)}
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

