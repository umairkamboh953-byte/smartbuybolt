import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center px-4">
      <p className="text-8xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page Not Found</h1>
      <p className="mt-2 text-sm text-gray-500">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-primary mt-6"><Home className="h-4 w-4" /> Back to Home</Link>
    </div>
  )
}
