import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, AlertCircle } from 'lucide-react'
import { useAuth } from '../stores/AuthContext'
import Logo from '../components/Logo'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await signIn(email, password)
    if (error) {
      setError(error)
      setLoading(false)
    } else {
      navigate('/account')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="card p-8">
          <div className="flex justify-center"><Link to="/"><Logo /></Link></div>
          <h1 className="mt-6 text-center text-2xl font-bold">Welcome Back</h1>
          <p className="mt-1 text-center text-sm text-gray-500">Sign in to your Smart Buy account</p>

          {error && <div className="mt-4 flex items-center gap-2 rounded-xl bg-error-50 p-3 text-sm text-error-600"><AlertCircle className="h-4 w-4" /> {error}</div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field pl-10" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input-field pl-10" placeholder="••••••••" />
              </div>
            </div>
            <div className="flex justify-end"><Link to="/reset-password" className="text-xs font-semibold text-brand-600 hover:underline">Forgot password?</Link></div>
            <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Sign In'}</button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">Don't have an account? <Link to="/signup" className="font-semibold text-brand-600 hover:underline">Sign up</Link></p>
        </div>
      </motion.div>
    </div>
  )
}
