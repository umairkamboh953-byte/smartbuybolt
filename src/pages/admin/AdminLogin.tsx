import { useState } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, Mail, AlertCircle, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../stores/AuthContext'
import Logo from '../../components/Logo'

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}

export default function AdminLogin() {
  const { user, isAdmin, signIn, signInWithGoogle, signOut } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // If Google redirected back with an auth code in the URL, the Supabase client
  // is exchanging it for a session right now. Show a loading state instead of
  // rendering the form so the user doesn't think nothing happened.
  const [exchangingCode, setExchangingCode] = useState(
    typeof window !== 'undefined' && Boolean(window.location.hash?.includes('access_token') || window.location.search?.includes('code='))
  )

  if (user && isAdmin) return <Navigate to="/admin" replace />

  // User signed in (possibly via Google) but is NOT an admin
  if (user && !isAdmin && !exchangingCode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="rounded-2xl bg-white p-8 shadow-2xl">
            <div className="flex justify-center"><Link to="/"><Logo /></Link></div>
            <div className="mt-6 flex items-center justify-center gap-2">
              <ShieldCheck className="h-5 w-5 text-error-500" />
              <h1 className="text-xl font-bold">Access Denied</h1>
            </div>
            <p className="mt-2 text-center text-sm text-gray-500">
              You signed in with <span className="font-medium text-gray-700">{user.email}</span> but this account does not have admin access.
            </p>
            <div className="mt-6 space-y-3">
              <button
                onClick={async () => { await signOut(); navigate('/admin/login') }}
                className="btn-primary w-full"
              >
                Sign Out & Try Again
              </button>
              <Link to="/" className="block text-center text-sm text-gray-500 hover:text-gray-700">
                Back to Store
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await signIn(email, password)
    if (error) { setError(error); setLoading(false) }
    else {
      // Check admin after sign in - the auth context will update
      setTimeout(() => navigate('/admin'), 500)
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setGoogleLoading(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setError(error)
      setGoogleLoading(false)
    }
  }

  // While Supabase exchanges the OAuth code/hash into a session, show a loading screen.
  // This runs right after Google redirects back to /admin/login with the auth tokens.
  if (exchangingCode && (!user || !isAdmin)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="rounded-2xl bg-white p-8 shadow-2xl text-center">
            <div className="flex justify-center"><Link to="/"><Logo /></Link></div>
            <div className="mt-6 flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-brand-600" />
              <h1 className="text-lg font-bold text-gray-800">Completing Google sign-in...</h1>
              <p className="text-sm text-gray-500">Please wait while we verify your account.</p>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  if (user && exchangingCode) setExchangingCode(false)

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900 px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <div className="flex justify-center"><Link to="/"><Logo /></Link></div>
          <div className="mt-6 flex items-center justify-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-600" />
            <h1 className="text-xl font-bold">Admin Portal</h1>
          </div>
          <p className="mt-1 text-center text-sm text-gray-500">Authorized personnel only</p>

          {error && <div className="mt-4 flex items-center gap-2 rounded-xl bg-error-50 p-3 text-sm text-error-600"><AlertCircle className="h-4 w-4" /> {error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Admin Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field pl-10" placeholder="admin@smartbuy.pk" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input-field pl-10" placeholder="••••••••" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Sign In to Admin'}</button>
          </form>

          <div className="relative mt-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center"><span className="bg-white px-2 text-xs text-gray-500">or</span></div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="mt-4 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <GoogleIcon className="h-5 w-5" />
            {googleLoading ? 'Redirecting...' : 'Continue with Google'}
          </button>

          <p className="mt-6 text-center text-xs text-gray-400">Smart Buy Admin Dashboard</p>
        </div>
      </motion.div>
    </div>
  )
}
