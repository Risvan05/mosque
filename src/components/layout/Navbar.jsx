import { Link } from 'react-router-dom'
import { LogOut, ExternalLink } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Navbar({ title }) {
  const { profile, user, signOut, role } = useAuth()

  return (
    <header className="flex items-center justify-between border-b hairline bg-limestone px-6 py-4 md:px-10">
      <h1 className="font-display text-xl text-ink">{title}</h1>

      <div className="flex items-center gap-4">
        <Link
          to="/portal"
          className="flex items-center gap-1.5 rounded border hairline bg-white px-3 py-1.5 text-xs font-medium text-teal-deep shadow-sm transition-colors hover:bg-teal-deep hover:text-limestone"
          title="Switch to Member Portal view"
        >
          <ExternalLink size={14} strokeWidth={1.75} />
          <span>Member Portal</span>
        </Link>

        <div className="text-right">
          <p className="text-sm font-medium text-ink">
            {profile?.full_name || user?.email}
          </p>
          <p className="text-xs capitalize text-ink/50">{role || profile?.role || 'Admin'}</p>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-1.5 rounded border hairline px-3 py-1.5 text-sm text-ink/70 transition-colors hover:border-teal-deep hover:text-teal-deep"
        >
          <LogOut size={15} strokeWidth={1.75} />
          Sign out
        </button>
      </div>
    </header>
  )
}
