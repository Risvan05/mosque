import { useState, useEffect } from 'react'
import { Save, QrCode } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { toast } from 'react-hot-toast'

export default function PaymentSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settingsId, setSettingsId] = useState(null)
  const [form, setForm] = useState({
    upi_id: '',
    upi_name: '',
    bank_name: '',
    account_name: '',
    account_number: '',
    ifsc_code: '',
    branch: '',
    qr_image_url: '',
  })

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('payment_settings').select('*').limit(1).maybeSingle()
      if (data) {
        setSettingsId(data.id)
        setForm({
          upi_id: data.upi_id || '',
          upi_name: data.upi_name || '',
          bank_name: data.bank_name || '',
          account_name: data.account_name || '',
          account_number: data.account_number || '',
          ifsc_code: data.ifsc_code || '',
          branch: data.branch || '',
          qr_image_url: data.qr_image_url || '',
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, updated_at: new Date().toISOString() }

    let error
    if (settingsId) {
      const res = await supabase.from('payment_settings').update(payload).eq('id', settingsId)
      error = res.error
    } else {
      const res = await supabase.from('payment_settings').insert([payload])
      error = res.error
    }

    setSaving(false)
    if (error) {
      toast.error('Failed to save: ' + error.message)
    } else {
      toast.success('Payment settings saved!')
    }
  }

  if (loading) return <p className="text-sm text-ink/50 py-12 text-center">Loading settings...</p>

  return (
    <div className="max-w-2xl space-y-6">
      <p className="text-sm text-ink/60">
        Configure how members can donate online. These details will be shown on the user portal's Donations page.
      </p>

      <form onSubmit={handleSave} className="space-y-6">
        {/* UPI Settings */}
        <div className="rounded-lg border hairline bg-white overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b hairline bg-limestone/30">
            <QrCode size={18} className="text-teal-deep" />
            <h3 className="font-medium text-ink">UPI Details</h3>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs text-ink/70">UPI ID *</label>
              <input
                type="text"
                value={form.upi_id}
                onChange={e => setForm({ ...form, upi_id: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm font-mono focus:border-teal-deep focus:outline-none"
                placeholder="mosque@okaxis"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink/70">UPI Display Name</label>
              <input
                type="text"
                value={form.upi_name}
                onChange={e => setForm({ ...form, upi_name: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                placeholder="Masjid Trust"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs text-ink/70">
                QR Code Image URL
                <span className="ml-2 text-ink/40">(Upload to Google Drive / ImgBB and paste the direct link)</span>
              </label>
              <input
                type="url"
                value={form.qr_image_url}
                onChange={e => setForm({ ...form, qr_image_url: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                placeholder="https://i.ibb.co/your-qr-image.png"
              />
              {form.qr_image_url && (
                <div className="mt-3 inline-block border hairline rounded p-2">
                  <img src={form.qr_image_url} alt="QR Preview" className="w-32 h-32 object-contain" />
                  <p className="text-[10px] text-ink/40 text-center mt-1">Preview</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div className="rounded-lg border hairline bg-white overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b hairline bg-limestone/30">
            <h3 className="font-medium text-ink">Bank Transfer Details</h3>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs text-ink/70">Account Name</label>
              <input
                type="text"
                value={form.account_name}
                onChange={e => setForm({ ...form, account_name: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                placeholder="Masjid Trust Account"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink/70">Bank Name</label>
              <input
                type="text"
                value={form.bank_name}
                onChange={e => setForm({ ...form, bank_name: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                placeholder="State Bank of India"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink/70">Account Number</label>
              <input
                type="text"
                value={form.account_number}
                onChange={e => setForm({ ...form, account_number: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm font-mono focus:border-teal-deep focus:outline-none"
                placeholder="1234567890"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-ink/70">IFSC Code</label>
              <input
                type="text"
                value={form.ifsc_code}
                onChange={e => setForm({ ...form, ifsc_code: e.target.value.toUpperCase() })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm font-mono uppercase focus:border-teal-deep focus:outline-none"
                placeholder="SBIN0001234"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs text-ink/70">Branch</label>
              <input
                type="text"
                value={form.branch}
                onChange={e => setForm({ ...form, branch: e.target.value })}
                className="w-full rounded border hairline bg-white px-3 py-2 text-sm focus:border-teal-deep focus:outline-none"
                placeholder="Main Branch, City Name"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded bg-teal-deep px-5 py-2.5 text-sm font-medium text-limestone hover:bg-teal-mid disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
