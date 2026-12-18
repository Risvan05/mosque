import { useState, useEffect, useMemo } from 'react'
import {
  FileBarChart,
  TrendingUp,
  TrendingDown,
  HandCoins,
  Receipt,
  Printer,
  Calendar,
  Filter,
  CheckCircle2,
  FileText,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

export default function FinancialReports() {
  const [loading, setLoading] = useState(true)
  const [donations, setDonations] = useState([])
  const [expenses, setExpenses] = useState([])
  const [members, setMembers] = useState([])

  // Filter States
  const [period, setPeriod] = useState('this_month') // 'this_month' | 'last_month' | 'this_year' | 'all' | 'custom'
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [statementType, setStatementType] = useState('summary') // 'summary' | 'detailed'

  // Format currency
  const formatCurrency = (amount) => {
    if (isNaN(amount) || amount === null || amount === undefined) return '₹0'
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)
  }

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    const [donationsRes, expensesRes, membersRes] = await Promise.all([
      supabase.from('donations').select('*').order('donation_date', { ascending: false }),
      supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
      supabase.from('members').select('id, full_name')
    ])

    if (donationsRes.data) setDonations(donationsRes.data)
    if (expensesRes.data) setExpenses(expensesRes.data)
    if (membersRes.data) setMembers(membersRes.data)
    setLoading(false)
  }

  // Calculate start and end date based on selected period
  const dateRange = useMemo(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() // 0-indexed

    if (period === 'this_month') {
      const start = new Date(year, month, 1).toISOString().split('T')[0]
      const end = new Date(year, month + 1, 0).toISOString().split('T')[0]
      return { start, end, label: `This Month (${now.toLocaleString('default', { month: 'long', year: 'numeric' })})` }
    }

    if (period === 'last_month') {
      const start = new Date(year, month - 1, 1).toISOString().split('T')[0]
      const end = new Date(year, month, 0).toISOString().split('T')[0]
      const lastMonthDate = new Date(year, month - 1, 1)
      return { start, end, label: `Last Month (${lastMonthDate.toLocaleString('default', { month: 'long', year: 'numeric' })})` }
    }

    if (period === 'this_year') {
      const start = `${year}-01-01`
      const end = `${year}-12-31`
      return { start, end, label: `Year ${year}` }
    }

    if (period === 'custom' && (customStart || customEnd)) {
      return {
        start: customStart || '2000-01-01',
        end: customEnd || '2099-12-31',
        label: `${customStart || 'Beginning'} to ${customEnd || 'Present'}`
      }
    }

    return { start: '2000-01-01', end: '2099-12-31', label: 'All Time' }
  }, [period, customStart, customEnd])

  // Filtered collections & disbursements
  const filteredDonations = useMemo(() => {
    return donations.filter(d => {
      const date = d.donation_date
      if (!date) return true
      return date >= dateRange.start && date <= dateRange.end
    })
  }, [donations, dateRange])

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      const date = e.expense_date
      if (!date) return true
      return date >= dateRange.start && date <= dateRange.end
    })
  }, [expenses, dateRange])

  // Aggregated totals
  const totalIncome = useMemo(() => {
    return filteredDonations.reduce((acc, curr) => acc + Number(curr.amount || 0), 0)
  }, [filteredDonations])

  const totalExpenses = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0)
  }, [filteredExpenses])

  const netBalance = totalIncome - totalExpenses

  // Income by Purpose
  const incomeByPurpose = useMemo(() => {
    const map = {}
    filteredDonations.forEach(d => {
      const purpose = d.purpose || 'General Fund'
      map[purpose] = (map[purpose] || 0) + Number(d.amount || 0)
    })
    return Object.entries(map)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: totalIncome > 0 ? Math.round((amount / totalIncome) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [filteredDonations, totalIncome])

  // Expenses by Category
  const expenseByCategory = useMemo(() => {
    const map = {}
    filteredExpenses.forEach(e => {
      const cat = e.category || 'Other'
      map[cat] = (map[cat] || 0) + Number(e.amount || 0)
    })
    return Object.entries(map)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [filteredExpenses, totalExpenses])

  // Unified Transaction Ledger for Detailed View
  const transactionLedger = useMemo(() => {
    const items = [
      ...filteredDonations.map(d => {
        const member = members.find(m => m.id === d.donor_id)
        return {
          id: d.id,
          date: d.donation_date,
          type: 'income',
          description: d.donor_id ? `Donation: ${member?.full_name || 'Member'}` : `Donation: ${d.donor_name || 'Anonymous'}`,
          category: d.purpose || 'General Fund',
          paymentMethod: d.payment_method || 'Cash',
          inflow: Number(d.amount || 0),
          outflow: 0
        }
      }),
      ...filteredExpenses.map(e => ({
        id: e.id,
        date: e.expense_date,
        type: 'expense',
        description: e.description || e.category || 'Expense',
        category: e.category || 'Operations',
        paymentMethod: e.payment_method || 'Cash',
        inflow: 0,
        outflow: Number(e.amount || 0)
      }))
    ]

    return items.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0))
  }, [filteredDonations, filteredExpenses, members])

  const statementRefId = useMemo(() => {
    return `FS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  }, [])

  return (
    <div className="space-y-6">
      {/* Interactive Controls & Filters (HIDDEN ON PRINT / PDF) */}
      <div className="no-print space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-display font-semibold text-teal-deep">Financial Statement & Audit</h1>
            <p className="text-xs text-ink/60 mt-0.5">
              Review income, expenses, net reserves, and export an official statement as PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-md bg-[#0E3B36] hover:bg-[#15544c] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors"
              title="Print or Save as PDF"
            >
              <Printer size={16} />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="rounded-lg border hairline bg-white p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Period Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-ink/60 mr-1 flex items-center gap-1">
                <Calendar size={13} /> Period:
              </span>
              {[
                { id: 'this_month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'this_year', label: 'This Year' },
                { id: 'all', label: 'All Time' },
                { id: 'custom', label: 'Custom Range' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setPeriod(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                    period === tab.id
                      ? 'bg-teal-deep text-white shadow-xs'
                      : 'bg-limestone/60 text-ink/70 hover:bg-limestone'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Statement Detail Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-ink/60 mr-1 flex items-center gap-1">
                <Layers size={13} /> Format:
              </span>
              <button
                onClick={() => setStatementType('summary')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  statementType === 'summary'
                    ? 'bg-brass text-teal-deep font-semibold shadow-xs'
                    : 'bg-limestone/60 text-ink/70 hover:bg-limestone'
                }`}
              >
                Summary Statement
              </button>
              <button
                onClick={() => setStatementType('detailed')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  statementType === 'detailed'
                    ? 'bg-brass text-teal-deep font-semibold shadow-xs'
                    : 'bg-limestone/60 text-ink/70 hover:bg-limestone'
                }`}
              >
                Detailed Ledger (All Records)
              </button>
            </div>
          </div>

          {/* Custom Date Pickers */}
          {period === 'custom' && (
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t hairline">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-ink/60">From:</span>
                <input
                  type="date"
                  value={customStart}
                  onChange={e => setCustomStart(e.target.value)}
                  className="rounded border hairline bg-white px-2.5 py-1 text-xs focus:border-teal-deep focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-ink/60">To:</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={e => setCustomEnd(e.target.value)}
                  className="rounded border hairline bg-white px-2.5 py-1 text-xs focus:border-teal-deep focus:outline-none"
                />
              </div>
              <span className="text-[11px] text-ink/50 italic">
                Filtering from {customStart || 'earliest'} to {customEnd || 'latest'}
              </span>
            </div>
          )}
        </div>

        {/* Tip Box */}
        <div className="flex items-center justify-between rounded bg-emerald-50/70 border border-emerald-200/60 px-4 py-2.5 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
            <span>
              <strong>Tip for PDF Download:</strong> Click <strong>Print / Save as PDF</strong>, then in your browser's print destination dropdown, select <strong>"Save as PDF"</strong>.
            </span>
          </div>
          <span className="text-[11px] text-emerald-800 font-medium">A4 Formatted</span>
        </div>
      </div>

      {/* ============================================================
          OFFICIAL PRINT / PDF FINANCIAL STATEMENT PAPER
          ============================================================ */}
      <div className="bg-white border hairline rounded-lg shadow-md p-6 sm:p-10 max-w-4xl mx-auto print-clean">
        
        {/* Top Islamic Emblem & Mosque Header */}
        <div className="text-center pb-6 border-b-2 border-teal-deep">
          <div className="text-xs tracking-widest text-ink/50 font-serif mb-1 font-arabic">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="star-mark text-brass text-lg" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-teal-deep uppercase">
              Masjid Management System
            </h2>
            <span className="star-mark text-brass text-lg" />
          </div>
          <p className="text-xs tracking-wider uppercase text-ink/60 font-medium">
            Official Statement of Financial Accounts & Audit
          </p>
        </div>

        {/* Statement Metadata & Reference Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b hairline text-xs">
          <div>
            <span className="text-ink/40 uppercase block text-[10px]">Statement Period</span>
            <span className="font-semibold text-ink">{dateRange.label}</span>
          </div>
          <div>
            <span className="text-ink/40 uppercase block text-[10px]">Date of Report</span>
            <span className="font-medium text-ink">
              {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>
          <div>
            <span className="text-ink/40 uppercase block text-[10px]">Reference No.</span>
            <span className="font-mono text-ink/80 text-[11px]">{statementRefId}</span>
          </div>
          <div>
            <span className="text-ink/40 uppercase block text-[10px]">Audit Status</span>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <ShieldCheck size={13} /> Verified
            </span>
          </div>
        </div>

        {/* Financial Highlights Summary Boxes */}
        <div className="grid grid-cols-3 gap-4 my-6">
          <div className="rounded border hairline bg-emerald-50/50 p-4 text-center">
            <span className="text-[11px] uppercase tracking-wider text-emerald-800 font-medium block">
              Total Collections (Inflow)
            </span>
            <span className="text-2xl font-display font-bold text-emerald-700 block mt-1">
              {formatCurrency(totalIncome)}
            </span>
            <span className="text-[10px] text-emerald-600/80 mt-0.5 block">
              {filteredDonations.length} donation(s) recorded
            </span>
          </div>

          <div className="rounded border hairline bg-rose/5 p-4 text-center">
            <span className="text-[11px] uppercase tracking-wider text-rose font-medium block">
              Total Expenses (Outflow)
            </span>
            <span className="text-2xl font-display font-bold text-rose block mt-1">
              {formatCurrency(totalExpenses)}
            </span>
            <span className="text-[10px] text-rose/80 mt-0.5 block">
              {filteredExpenses.length} expense item(s)
            </span>
          </div>

          <div className="rounded border hairline bg-teal-soft/40 p-4 text-center">
            <span className="text-[11px] uppercase tracking-wider text-teal-deep font-medium block">
              Net Surplus / Reserves
            </span>
            <span className={`text-2xl font-display font-bold block mt-1 ${netBalance >= 0 ? 'text-teal-deep' : 'text-rose'}`}>
              {formatCurrency(netBalance)}
            </span>
            <span className="text-[10px] text-teal-deep/70 mt-0.5 block">
              {netBalance >= 0 ? 'Positive Operating Surplus' : 'Deficit for this period'}
            </span>
          </div>
        </div>

        {/* Section 1: Income by Purpose & Expense by Category Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6 page-break-inside-avoid">
          {/* Income Breakdown */}
          <div className="border hairline rounded p-4">
            <h3 className="font-display font-semibold text-sm text-teal-deep border-b hairline pb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <HandCoins size={16} className="text-emerald-700" /> Collections by Purpose
              </span>
              <span className="text-xs font-mono font-medium text-emerald-700">{formatCurrency(totalIncome)}</span>
            </h3>
            {incomeByPurpose.length === 0 ? (
              <p className="text-xs text-ink/40 py-4 text-center">No donations in this period.</p>
            ) : (
              <table className="w-full text-xs mt-2 divide-y hairline">
                <thead>
                  <tr className="text-ink/40 text-[10px] uppercase text-left">
                    <th className="py-1.5 font-medium">Purpose</th>
                    <th className="py-1.5 font-medium text-right">Share</th>
                    <th className="py-1.5 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {incomeByPurpose.map(item => (
                    <tr key={item.name}>
                      <td className="py-1.5 text-ink/80 font-medium">{item.name}</td>
                      <td className="py-1.5 text-right text-ink/50">{item.percentage}%</td>
                      <td className="py-1.5 text-right font-medium text-teal-deep">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Expenses Breakdown */}
          <div className="border hairline rounded p-4">
            <h3 className="font-display font-semibold text-sm text-teal-deep border-b hairline pb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Receipt size={16} className="text-rose" /> Expenses by Category
              </span>
              <span className="text-xs font-mono font-medium text-rose">{formatCurrency(totalExpenses)}</span>
            </h3>
            {expenseByCategory.length === 0 ? (
              <p className="text-xs text-ink/40 py-4 text-center">No expenses in this period.</p>
            ) : (
              <table className="w-full text-xs mt-2 divide-y hairline">
                <thead>
                  <tr className="text-ink/40 text-[10px] uppercase text-left">
                    <th className="py-1.5 font-medium">Category</th>
                    <th className="py-1.5 font-medium text-right">Share</th>
                    <th className="py-1.5 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y hairline">
                  {expenseByCategory.map(item => (
                    <tr key={item.name}>
                      <td className="py-1.5 text-ink/80 font-medium">{item.name}</td>
                      <td className="py-1.5 text-right text-ink/50">{item.percentage}%</td>
                      <td className="py-1.5 text-right font-medium text-rose">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Section 2: Detailed Transaction Ledger (Shown when detailed format is selected) */}
        {statementType === 'detailed' && (
          <div className="my-6 border hairline rounded p-4 page-break-inside-avoid">
            <h3 className="font-display font-semibold text-sm text-teal-deep border-b hairline pb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <FileText size={16} /> Detailed Transactions Ledger
              </span>
              <span className="text-xs text-ink/50">{transactionLedger.length} Total Records</span>
            </h3>

            {transactionLedger.length === 0 ? (
              <p className="text-xs text-ink/40 py-6 text-center">No transactions in this period.</p>
            ) : (
              <div className="overflow-x-auto mt-2">
                <table className="w-full text-xs text-left divide-y hairline">
                  <thead>
                    <tr className="text-ink/40 text-[10px] uppercase">
                      <th className="py-2 px-1 font-medium">Date</th>
                      <th className="py-2 px-1 font-medium">Description</th>
                      <th className="py-2 px-1 font-medium">Category / Purpose</th>
                      <th className="py-2 px-1 font-medium">Method</th>
                      <th className="py-2 px-1 font-medium text-right">Inflow (+)</th>
                      <th className="py-2 px-1 font-medium text-right">Outflow (-)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y hairline">
                    {transactionLedger.map((tx, idx) => (
                      <tr key={tx.id || idx} className="hover:bg-limestone/30">
                        <td className="py-2 px-1 text-ink/70 whitespace-nowrap">{tx.date}</td>
                        <td className="py-2 px-1 font-medium text-ink max-w-[200px] truncate">{tx.description}</td>
                        <td className="py-2 px-1 text-ink/70">{tx.category}</td>
                        <td className="py-2 px-1 text-ink/50">{tx.paymentMethod}</td>
                        <td className="py-2 px-1 text-right font-medium text-emerald-700">
                          {tx.inflow > 0 ? formatCurrency(tx.inflow) : '—'}
                        </td>
                        <td className="py-2 px-1 text-right font-medium text-rose">
                          {tx.outflow > 0 ? formatCurrency(tx.outflow) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-teal-deep font-semibold text-ink">
                      <td colSpan={4} className="py-2 px-1 text-right uppercase text-[10px] tracking-wider">
                        Period Totals:
                      </td>
                      <td className="py-2 px-1 text-right text-emerald-700">
                        {formatCurrency(totalIncome)}
                      </td>
                      <td className="py-2 px-1 text-right text-rose">
                        {formatCurrency(totalExpenses)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Statement Declaration */}
        <div className="my-6 p-3.5 bg-limestone/40 rounded border hairline text-[11px] text-ink/70 leading-relaxed page-break-inside-avoid">
          <strong>Official Certification:</strong> We hereby certify that the collections and expenditures stated
          above have been faithfully extracted from the official digital records of the Masjid. All contributions
          received for designated purposes (such as Zakat, Sadaqah, and Building Fund) are maintained in accordance with
          Islamic principles and trust fiduciary standards.
        </div>

        {/* Signatures & Verification Block */}
        <div className="pt-8 pb-4 border-t-2 border-teal-deep page-break-inside-avoid">
          <div className="grid grid-cols-3 gap-6 text-center text-xs">
            <div>
              <div className="h-14 border-b hairline flex items-end justify-center pb-1">
                <span className="font-serif italic text-ink/30 text-xs">[Digital Signature]</span>
              </div>
              <p className="font-semibold text-ink mt-2">Prepared By</p>
              <p className="text-[10px] text-ink/50">Administrator / Accountant</p>
            </div>

            <div>
              <div className="h-14 border-b hairline flex items-end justify-center pb-1">
                <span className="font-serif italic text-ink/30 text-xs">[Digital Signature]</span>
              </div>
              <p className="font-semibold text-ink mt-2">Verified & Audited By</p>
              <p className="text-[10px] text-ink/50">Honorary Treasurer</p>
            </div>

            <div>
              <div className="h-14 border-b hairline flex items-end justify-center pb-1">
                <span className="font-serif italic text-ink/30 text-xs">[Official Seal]</span>
              </div>
              <p className="font-semibold text-ink mt-2">Approved By</p>
              <p className="text-[10px] text-ink/50">President / Mutawalli</p>
            </div>
          </div>

          {/* Quranic Verse Footer */}
          <div className="text-center text-[10px] text-ink/40 mt-8 pt-4 border-t hairline">
            <em>"The example of those who spend their wealth in the way of Allah is like a seed of grain which grows seven spikes; in each spike is a hundred grains."</em>
            <span className="block mt-0.5 font-medium">— Surah Al-Baqarah (2:261)</span>
          </div>
        </div>

      </div>
    </div>
  )
}
