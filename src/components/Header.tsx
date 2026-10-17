import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown, Shield } from 'lucide-react'
import Logo from './Logo'
import { useCart } from '../stores/CartContext'
import { useAuth } from '../stores/AuthContext'
import { useWishlist } from '../stores/WishlistContext'
import { supabase } from '../lib/supabase'
import type { Category } from '../types'

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/shop' },
  { label: 'Categories', path: '/shop', hasDropdown: true },
  { label: 'Deals', path: '/deals' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [showCategories, setShowCategories] = useState(false)
  const { totalItems, openCart } = useCart()
  const { user, signOut, isAdmin } = useAuth()
  const { wishlistIds } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order')
      .then(({ data }) => {
        if (data) setCategories(data as Category[])
      })
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <>
      {/* Promo Banner */}
      <PromoBanner />

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? 'glass shadow-md' : 'bg-white'
        }`}
      >
        <div className="container-app">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Mobile menu button */}
            <button
              className="lg:hidden -ml-2 p-2 text-gray-700"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* Logo */}
            <Link to="/" className="shrink-0">
              <Logo />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) =>
                link.hasDropdown ? (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => setShowCategories(true)}
                    onMouseLeave={() => setShowCategories(false)}
                  >
                    <button className="nav-link flex items-center gap-1">
                      {link.label}
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <AnimatePresence>
                      {showCategories && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.2 }}
                          className="absolute left-0 top-full pt-3 w-56"
                        >
                          <div className="rounded-2xl border border-gray-100 bg-white p-2 shadow-premium">
                            {categories.map((cat) => (
                              <Link
                                key={cat.id}
                                to={`/shop/${cat.slug}`}
                                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-brand-600"
                              >
                                {cat.image_url && (
                                  <img
                                    src={cat.image_url}
                                    alt={cat.name}
                                    className="h-8 w-8 rounded-lg object-cover"
                                    loading="lazy"
                                  />
                                )}
                                {cat.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    key={link.label}
                    to={link.path}
                    className={`nav-link ${location.pathname === link.path ? 'nav-link-active' : ''}`}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                className="p-2 text-gray-700 hover:text-brand-600 transition-colors"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </button>

              <Link
                to="/wishlist"
                className="relative p-2 text-gray-700 hover:text-brand-600 transition-colors"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
                {wishlistIds.size > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent-500 text-2xs font-bold text-white">
                    {wishlistIds.size}
                  </span>
                )}
              </Link>

              <button
                className="relative p-2 text-gray-700 hover:text-brand-600 transition-colors"
                onClick={openCart}
                aria-label="Cart"
              >
                <ShoppingBag className="h-5 w-5" />
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-2xs font-bold text-white"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </button>

              {user ? (
                <Link
                  to="/account"
                  className="hidden sm:flex p-2 text-gray-700 hover:text-brand-600 transition-colors"
                  aria-label="Account"
                >
                  <User className="h-5 w-5" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  <User className="h-4 w-4" />
                  Login
                </Link>
              )}
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-gray-800 active:scale-95"
              >
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-gray-100"
            >
              <div className="container-app py-4">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products, categories, brands..."
                    autoFocus
                    className="input-field flex-1"
                  />
                  <button type="submit" className="btn-primary">
                    <Search className="h-4 w-4" />
                    Search
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed left-0 top-0 z-50 h-full w-80 max-w-[85vw] overflow-y-auto bg-white shadow-xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-4">
                <Logo />
                <button onClick={() => setMobileOpen(false)} className="p-2">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col p-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    className="rounded-xl px-4 py-3 text-base font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-brand-600"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-2 border-t border-gray-100" />
                <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Categories</p>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop/${cat.slug}`}
                    className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-brand-600"
                  >
                    {cat.image_url && (
                      <img src={cat.image_url} alt={cat.name} className="h-7 w-7 rounded-lg object-cover" loading="lazy" />
                    )}
                    {cat.name}
                  </Link>
                ))}
                <div className="my-2 border-t border-gray-100" />
                {user ? (
                  <>
                    <Link to="/account" className="rounded-xl px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-brand-600">
                      My Account
                    </Link>
                    <Link to="/wishlist" className="rounded-xl px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-brand-600">
                      Wishlist ({wishlistIds.size})
                    </Link>
                    <Link to={isAdmin ? '/admin' : '/admin/login'} className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-medium text-gray-900 hover:bg-gray-50">
                      <Shield className="h-4 w-4" />
                      Admin Panel
                    </Link>
                    <button onClick={() => signOut()} className="rounded-xl px-4 py-3 text-left text-base font-medium text-error-600 hover:bg-error-50">
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link to="/login" className="btn-primary w-full">Login</Link>
                    <Link to="/signup" className="btn-secondary w-full">Create Account</Link>
                  </div>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

function PromoBanner() {
  const [banner, setBanner] = useState<string | null>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    supabase
      .from('store_settings')
      .select('promo_banner, promo_banner_active')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setBanner(data.promo_banner)
          setActive(data.promo_banner_active)
        }
      })
  }, [])

  if (!active || !banner) return null

  return (
    <div className="bg-brand-600 text-white">
      <div className="container-app py-2 text-center">
        <p className="text-xs font-medium sm:text-sm">{banner}</p>
      </div>
    </div>
  )
}
