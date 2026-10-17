import { Navigate, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Package, ShoppingCart, Users, FolderTree, Ticket, Settings, CreditCard, LogOut, Menu, X, ExternalLink } from 'lucide-react'
import { useAuth } from '../../stores/AuthContext'
import Logo from '../../components/Logo'
import { classNames } from '../../lib/utils'

const menuItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { label: 'Coupons', path: '/admin/coupons', icon: Ticket },
  { label: 'Store Settings', path: '/admin/settings', icon: Settings },
  { label: 'Payment Settings', path: '/admin/payment-settings', icon: CreditCard },
]

export default function AdminLayout() {
  const { user, isAdmin, signOut, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-600" /></div>
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace />

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-full w-64 bg-gray-900 text-white lg:block">
        <div className="flex h-16 items-center border-b border-gray-800 px-6">
          <Link to="/admin"><Logo /></Link>
        </div>
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const active = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
            return (
              <Link key={item.path} to={item.path} className={classNames('flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors', active ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white')}>
                <item.icon className="h-4 w-4" /> {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-gray-800 p-4 space-y-2">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white">
            <ExternalLink className="h-4 w-4" /> View Store
          </Link>
          <button onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-error-400 hover:bg-error-500/10">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden">
        <div className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4">
          <Link to="/admin"><Logo /></Link>
          <button onClick={() => setSidebarOpen(true)} className="p-2"><Menu className="h-5 w-5" /></button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} className="fixed left-0 top-0 z-50 h-full w-64 bg-gray-900 text-white lg:hidden">
              <div className="flex h-16 items-center justify-between border-b border-gray-800 px-6">
                <Logo />
                <button onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></button>
              </div>
              <nav className="p-4 space-y-1" onClick={() => setSidebarOpen(false)}>
                {menuItems.map((item) => {
                  const active = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
                  return (
                    <Link key={item.path} to={item.path} className={classNames('flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors', active ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white')}>
                      <item.icon className="h-4 w-4" /> {item.label}
                    </Link>
                  )
                })}
                <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white"><ExternalLink className="h-4 w-4" /> View Store</Link>
                <button onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-error-400 hover:bg-error-500/10"><LogOut className="h-4 w-4" /> Sign Out</button>
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="min-h-screen p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
