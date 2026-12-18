import { useState, useEffect } from 'react'
import { HandCoins, TrendingUp, Copy, Check, QrCode, Building2, Smartphone, ChevronDown, ChevronUp } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { toast } from 'react-hot-toast'

export default function UserDonations() {
  const { user } = useAuth()
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState(null)
  const [copiedField, setCopiedField] = useState(null)
  const [showBank, setShowBank] = useState(false)
  const [showQR, setShowQR] = useState(false)

  useEffect(() => {
    async function load() {
      // Load payment settings
      const { data: ps } = await supabase.from('payment_settings').select('*').limit(1).maybeSingle()
      setSettings(ps)

      if (!user) { setLoading(false); return }

      // Find member record linked to this user
      const { data: memberData } = await supabase
        .from('members')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (memberData) {
        const { data } = await supabase
          .from('donations')
          .select('*')
          .eq('donor_id', memberData.id)
          .order('donation_date', { ascending: false })
        setDonations(data || [])
      }
      setLoading(false)
    }
    load()
  }, [user])

  function copyToClipboard(value, fieldName) {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedField(fieldName)
      toast.success(`${fieldName} copied!`)
      setTimeout(() => setCopiedField(null), 2000)
    })
  }

  const total = donations.reduce((sum, d) => sum + (d.amount || 0), 0)

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

  return (
    <div className="max-w-2xl space-y-6">
      <p className="text-sm text-ink/60">Donate to your masjid securely. May Allah accept your contribution.</p>

      {/* ===== ONLINE DONATION SECTION ===== */}
      <div className="rounded-xl border-2 border-teal-deep/20 bg-white overflow-hidden">
        <div className="bg-teal-deep px-5 py-4">
          <h3 className="font-display text-limestone text-lg">Donate Online</h3>
          <p className="text-xs text-limestone/60 mt-0.5">Pay via UPI or Bank Transfer — instant & secure</p>
        </div>

        <div className="p-5 space-y-4">
          {/* UPI Section */}
          <div>
            <button
              onClick={() => setShowQR(!showQR)}
              className="w-full flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-teal-deep/10 p-2.5">
                  <Smartphone size={18} className="text-teal-deep" />
                </div>
                <div>
                  <p className="font-medium text-sm text-ink">Pay via UPI</p>
                  <p className="text-xs text-ink/50">PhonePe, GPay, Paytm, BHIM & all UPI apps</p>
                </div>
              </div>
              {showQR ? <ChevronUp size={16} className="text-ink/40" /> : <ChevronDown size={16} className="text-ink/40" />}
            </button>

            {showQR && (
              <div className="mt-4 pt-4 border-t hairline">
                <div className="flex flex-col sm:flex-row gap-5 items-center">
                  {/* QR Code */}
                  <div className="shrink-0 rounded-lg border-2 border-teal-deep/10 p-2 bg-white">
                    {settings?.qr_image_url ? (
                      <img src={settings.qr_image_url} alt="UPI QR Code" className="w-36 h-36 object-contain" />
                    ) : (
                      <img src="/upi-qr.jpg" alt="UPI QR Code" className="w-36 h-36 object-contain" />
                    )}
                  </div>

                  {/* UPI Details */}
                  <div className="flex-1 space-y-3 text-center sm:text-left">
                    <div>
                      <p className="text-xs text-ink/50 mb-1">UPI ID</p>
                      <div className="flex items-center gap-2 justify-center sm:justify-start">
                        <p className="font-mono font-bold text-teal-deep text-sm">{settings?.upi_id || 'mosque@upi'}</p>
                        <button
                          onClick={() => copyToClipboard(settings?.upi_id || 'mosque@upi', 'UPI ID')}
                          className="p-1 rounded hover:bg-teal-deep/10 transition-colors"
                        >
                          {copiedField === 'UPI ID' ? <Check size={14} className="text-teal-deep" /> : <Copy size={14} className="text-ink/40" />}
                        </button>
                      </div>
                    </div>
                    {settings?.upi_name && (
                      <p className="text-xs text-ink/50">Name: <span className="text-ink font-medium">{settings.upi_name}</span></p>
                    )}
                    <div className="rounded-lg bg-brass/10 px-3 py-2 text-xs text-ink/70">
                      <p className="font-medium text-ink mb-0.5">📱 How to pay via UPI:</p>
                      <ol className="list-decimal list-inside space-y-0.5">
                        <li>Open any UPI app (GPay, PhonePe, Paytm)</li>
                        <li>Scan the QR code OR enter the UPI ID</li>
                        <li>Enter the donation amount</li>
                        <li>Add your name in the remarks</li>
                        <li>Confirm payment</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t hairline" />

          {/* Bank Transfer Section */}
          <div>
            <button
              onClick={() => setShowBank(!showBank)}
              className="w-full flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-brass/10 p-2.5">
                  <Building2 size={18} className="text-brass" />
                </div>
                <div>
                  <p className="font-medium text-sm text-ink">Bank Transfer / NEFT / RTGS</p>
                  <p className="text-xs text-ink/50">Direct transfer to masjid's bank account</p>
                </div>
              </div>
              {showBank ? <ChevronUp size={16} className="text-ink/40" /> : <ChevronDown size={16} className="text-ink/40" />}
            </button>

            {showBank && (
              <div className="mt-4 pt-4 border-t hairline">
                <div className="rounded-lg bg-limestone border hairline divide-y hairline overflow-hidden">
                  {[
                    { label: 'Account Name', value: settings?.account_name || 'Masjid Trust' },
                    { label: 'Bank Name', value: settings?.bank_name || 'State Bank of India' },
                    { label: 'Account Number', value: settings?.account_number || 'XXXXXXXXXXXX' },
                    { label: 'IFSC Code', value: settings?.ifsc_code || 'SBIN0000000' },
                    { label: 'Branch', value: settings?.branch || 'Main Branch' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="text-[10px] text-ink/50 uppercase tracking-wider mb-0.5">{label}</p>
                        <p className="font-medium text-sm text-ink">{value}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(value, label)}
                        className="p-1.5 rounded hover:bg-black/5 transition-colors"
                      >
                        {copiedField === label ? <Check size={14} className="text-teal-deep" /> : <Copy size={14} className="text-ink/40" />}
                      </button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-ink/40 mt-2 text-center">
                  After transferring, please inform the admin with your transaction ID.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== DONATION HISTORY ===== */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50 mb-3">Your Donation History</h3>

        {donations.length > 0 && (
          <div className="rounded-lg bg-teal-deep p-5 text-limestone flex items-center gap-4 mb-4">
            <TrendingUp size={28} className="text-brass shrink-0" />
            <div>
              <p className="text-xs text-limestone/60 uppercase tracking-widest mb-0.5">Total Donated</p>
              <p className="font-display text-3xl">{formatCurrency(total)}</p>
              <p className="text-xs text-limestone/50 mt-0.5">{donations.length} donation{donations.length !== 1 ? 's' : ''} · JazakAllah Khairan</p>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-ink/50 text-center py-8">Loading your donations...</p>
        ) : donations.length === 0 ? (
          <div className="text-center py-10 border hairline rounded bg-white">
            <HandCoins size={28} className="text-ink/20 mx-auto mb-3" />
            <p className="text-ink font-medium text-sm">No recorded donations yet</p>
            <p className="text-xs text-ink/50 mt-1">
              Once your donation is recorded by the admin, it will appear here.
            </p>
          </div>
        ) : (
          <div className="rounded border hairline bg-white overflow-hidden">
            <div className="divide-y hairline">
              {donations.map((d) => (
                <div key={d.id} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-ink">{d.purpose || 'General Fund'}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-ink/50">
                      <span>{d.donation_date}</span>
                      <span>·</span>
                      <span className="bg-limestone px-1.5 py-0.5 rounded border hairline">{d.payment_method}</span>
                    </div>
                    {d.notes && <p className="text-xs text-ink/40 mt-1 italic">{d.notes}</p>}
                  </div>
                  <p className="font-bold text-teal-deep shrink-0">{formatCurrency(d.amount)}</p>
                </div>
              ))}
            </div>
            <div className="border-t hairline px-5 py-3 bg-limestone/30 flex justify-between items-center">
              <p className="text-xs text-ink/50">Total Contributions</p>
              <p className="font-bold text-sm text-teal-deep">{formatCurrency(total)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
