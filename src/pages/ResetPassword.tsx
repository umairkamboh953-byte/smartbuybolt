import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../stores/AuthContext'
import Logo from '../components/Logo'

export default function ResetPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await resetPassword(email)
    if (error) { setError(error); setLoading(false) }
    else { setSent(true); setLoading(false) }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="card p-8">
          <div className="flex justify-center"><Link to="/"><Logo /></Link></div>
          <h1 className="mt-6 text-center text-2xl font-bold">Reset Password</h1>
          {sent ? (
            <div className="mt-6 flex flex-col items-center gap-3 text-center">
              <CheckCircle2 className="h-12 w-12 text-success-500" />
              <p className="text-sm text-gray-600">Password reset instructions have been sent to your email.</p>
              <Link to="/login" className="btn-primary mt-2">Back to Login</Link>
            </div>
          ) : (
            <>
              <p className="mt-1 text-center text-sm text-gray-500">Enter your email and we'll send you reset instructions</p>
              {error && <div className="mt-4 flex items-center gap-2 rounded-xl bg-error-50 p-3 text-sm text-error-600"><AlertCircle className="h-4 w-4" /> {error}</div>}
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field pl-10" placeholder="you@example.com" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Sending...' : 'Send Reset Link'}</button>
              </form>
              <p className="mt-6 text-center text-sm text-gray-500"><Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to login</Link></p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
