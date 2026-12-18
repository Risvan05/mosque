import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { signIn, session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (session) {
    navigate(location.state?.from?.pathname || '/', { replace: true })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const { error } = await signIn(email, password)
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate(location.state?.from?.pathname || '/', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-teal-deep px-6">
      {/* subtle repeating geometric motif, decorative + low-contrast */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='84' height='84' viewBox='0 0 84 84'%3E%3Cg fill='none' stroke='%23F6F2E9' stroke-width='1'%3E%3Cpath d='M42 4 L51 33 L80 42 L51 51 L42 80 L33 51 L4 42 L33 33 Z'/%3E%3C/g%3E%3C/svg%3E\")",
          backgroundSize: '84px 84px',
        }}
      />

      <div className="relative w-full max-w-sm">
        <div className="mb-10 text-center">
          <span className="star-mark mb-4 inline-block text-3xl text-brass" />
          <h1 className="font-display text-3xl font-medium text-limestone">
            Masjid Manager
          </h1>
          <p className="mt-2 text-sm text-limestone/60">
            Sign in to manage your mosque's activities
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-md border border-white/10 bg-limestone/[0.03] p-8 backdrop-blur-sm"
        >
          <div className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs text-limestone/70">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border border-white/15 bg-transparent px-3 py-2.5 text-sm text-limestone placeholder:text-limestone/30 focus:border-brass focus:outline-none"
                placeholder="admin@yourmosque.org"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs text-limestone/70">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border border-white/15 bg-transparent px-3 py-2.5 text-sm text-limestone placeholder:text-limestone/30 focus:border-brass focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded border border-rose/30 bg-rose/10 px-3 py-2 text-xs text-rose">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded bg-brass py-2.5 text-sm font-medium text-teal-deep transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-limestone/40">
          Accounts are created by an administrator.
        </p>
      </div>
    </div>
  )
}
