import { useState, useEffect } from 'react'
import { Calendar, Clock, ArrowRight, TrendingUp, TrendingDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabaseClient'

function StatCard({ label, value, accent = false }) {
  return (
    <div
      className={[
        'border hairline bg-white/40 p-5',
        accent ? 'border-t-2 border-t-brass' : '',
      ].join(' ')}
    >
      <p className="text-xs uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-2 font-display text-3xl text-teal-deep">{value}</p>
    </div>
  )
}

export default function Dashboard() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({
    members: '—',
    events: '—',
    donations: '—',
    expenses: '—',
    balance: '—',
    classes: '—' // Still a placeholder
  })
  
  const [upcomingItems, setUpcomingItems] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  // Helper to format currency
  const formatCurrency = (amount) => {
    if (isNaN(amount)) return '—'
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true)
      const today = new Date().toISOString().split('T')[0]
      const currentYear = new Date().getFullYear()
      const currentMonth = new Date().getMonth() + 1 // 1-12
      const firstDayOfMonth = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`

      // 1. Total Members
      const { count: membersCount } = await supabase
        .from('members')
        .select('*', { count: 'exact', head: true })

      // 2. Upcoming Events Count
      const { count: eventsCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })
        .gte('event_date', today)

      // 3. Financials (Current Month)
      const { data: donations } = await supabase
        .from('donations')
        .select('amount, donation_date')
        .gte('donation_date', firstDayOfMonth)
        
      const { data: expenses } = await supabase
        .from('expenses')
        .select('amount, expense_date')
        .gte('expense_date', firstDayOfMonth)

      const totalDonations = (donations || []).reduce((acc, curr) => acc + Number(curr.amount), 0)
      const totalExpenses = (expenses || []).reduce((acc, curr) => acc + Number(curr.amount), 0)
      const currentBalance = totalDonations - totalExpenses

      setStats(prev => ({
        ...prev,
        members: membersCount ?? 0,
        events: eventsCount ?? 0,
        donations: formatCurrency(totalDonations),
        expenses: formatCurrency(totalExpenses),
        balance: formatCurrency(currentBalance)
      }))

      // 4. Fetch Upcoming Events (Next 5)
      const { data: upcomingEvents } = await supabase
        .from('events')
        .select('*')
        .gte('event_date', today)
        .order('event_date', { ascending: true })
        .limit(5)

      setUpcomingItems(upcomingEvents || [])

      // 5. Fetch Recent Transactions (Mix of latest 5 donations and expenses)
      const { data: latestDonations } = await supabase
        .from('donations')
        .select('id, amount, donation_date, purpose')
        .order('created_at', { ascending: false })
        .limit(3)
        
      const { data: latestExpenses } = await supabase
        .from('expenses')
        .select('id, amount, expense_date, description')
        .order('created_at', { ascending: false })
        .limit(3)

      const mixed = [
        ...(latestDonations || []).map(d => ({ ...d, type: 'donation', date: d.donation_date, label: d.purpose })),
        ...(latestExpenses || []).map(e => ({ ...e, type: 'expense', date: e.expense_date, label: e.description }))
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5)

      setRecentTransactions(mixed)
      setLoading(false)
    }

    fetchDashboardData()
  }, [])

  return (
    <div>
      <p className="mb-8 text-sm text-ink/60">
        Assalamu alaikum{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}.
        Here's what's happening today.
      </p>

      {/* Row 1 Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-4">
        <StatCard label="Total Members" value={stats.members} accent />
        <StatCard label="Total Donations (Mo)" value={stats.donations} />
        <StatCard label="Total Expenses (Mo)" value={stats.expenses} />
      </div>

      {/* Row 2 Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Current Balance" value={stats.balance} accent />
        <StatCard label="Upcoming Events" value={stats.events} />
        <StatCard label="Active Classes" value={stats.classes} />
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events List */}
        <div className="border hairline bg-white/40 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg text-ink">Upcoming Events</h2>
            <Link to="/prayers-events" className="text-xs font-medium text-teal-deep hover:text-teal-mid flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="space-y-4">
            {loading ? (
              <p className="text-sm text-ink/50 text-center py-4">Loading events...</p>
            ) : upcomingItems.length === 0 ? (
              <p className="text-sm text-ink/50 text-center py-4">No upcoming events scheduled.</p>
            ) : (
              upcomingItems.map(item => (
                <div key={item.id} className="flex items-start justify-between border-b hairline pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-teal-deep">{item.title}</p>
                    <p className="text-xs text-ink/60 mt-0.5">{item.event_type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-ink/80 flex items-center justify-end gap-1.5">
                      <Calendar size={14} className="text-ink/40"/> {item.event_date}
                    </p>
                    <p className="text-xs text-ink/50 flex items-center justify-end gap-1.5 mt-1">
                      <Clock size={13} className="text-ink/40"/> {item.start_time}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="border hairline bg-white/40 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg text-ink">Recent Transactions</h2>
            <div className="flex gap-4">
              <Link to="/donations" className="text-xs font-medium text-teal-deep hover:text-teal-mid">Donations</Link>
              <Link to="/expenses" className="text-xs font-medium text-rose hover:text-rose/80">Expenses</Link>
            </div>
          </div>
          
          <div className="space-y-4">
            {loading ? (
              <p className="text-sm text-ink/50 text-center py-4">Loading transactions...</p>
            ) : recentTransactions.length === 0 ? (
              <p className="text-sm text-ink/50 text-center py-4">No transactions recorded yet.</p>
            ) : (
              recentTransactions.map(tx => (
                <div key={`${tx.type}-${tx.id}`} className="flex justify-between items-center border-b hairline pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    {tx.type === 'donation' ? (
                      <div className="p-1.5 rounded-full bg-teal-soft text-teal-deep"><TrendingUp size={14} /></div>
                    ) : (
                      <div className="p-1.5 rounded-full bg-rose/10 text-rose"><TrendingDown size={14} /></div>
                    )}
                    <div>
                      <p className="text-sm text-ink/80 font-medium capitalize">{tx.type}</p>
                      <p className="text-xs text-ink/50">{tx.label}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${tx.type === 'donation' ? 'text-teal-deep' : 'text-rose'}`}>
                      {tx.type === 'donation' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                    <p className="text-[10px] text-ink/40 mt-0.5">{tx.date}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
