import { Link } from 'react-router-dom'
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, Send } from 'lucide-react'
import { useState, useEffect } from 'react'
import Logo from './Logo'
import { supabase } from '../lib/supabase'
import type { StoreSettings } from '../types'

export default function Footer() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    supabase
      .from('store_settings')
      .select('*')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSettings(data as StoreSettings)
      })
  }, [])

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setEmail('')
      setTimeout(() => setSubscribed(false), 3000)
    }
  }

  return (
    <footer className="mt-20 bg-gray-900 text-gray-300">
      {/* Newsletter */}
      <div className="border-b border-gray-800">
        <div className="container-app py-12">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-white">Stay in the loop</h2>
            <p className="mt-2 text-sm text-gray-400">
              Subscribe to get the latest products, exclusive deals, and updates.
            </p>
            <form onSubmit={handleSubscribe} className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="input-field max-w-md bg-gray-800 text-white border-gray-700 placeholder-gray-500"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                {subscribed ? 'Subscribed!' : 'Subscribe'}
                <Send className="h-4 w-4" />
              </button>
            </form>
            {subscribed && (
              <p className="mt-3 text-sm text-success-400">Thanks for subscribing! Check your inbox for a confirmation.</p>
            )}
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-app py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-4 text-sm text-gray-400">
              Pakistan's smart shopping destination. Quality products, great prices, and a smarter way to shop.
            </p>
            <div className="mt-6 flex gap-3">
              {settings?.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-800 text-gray-400 transition-colors hover:bg-brand-600 hover:text-white">
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings?.instagram_url && (
                <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-800 text-gray-400 transition-colors hover:bg-brand-600 hover:text-white">
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {settings?.twitter_url && (
                <a href={settings.twitter_url} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-800 text-gray-400 transition-colors hover:bg-brand-600 hover:text-white">
                  <Twitter className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Shop</h3>
            <ul className="mt-4 space-y-2.5">
              <li><Link to="/shop" className="text-sm text-gray-400 hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/shop/electronics" className="text-sm text-gray-400 hover:text-white transition-colors">Electronics</Link></li>
              <li><Link to="/shop/fashion" className="text-sm text-gray-400 hover:text-white transition-colors">Fashion</Link></li>
              <li><Link to="/shop/home-living" className="text-sm text-gray-400 hover:text-white transition-colors">Home & Living</Link></li>
              <li><Link to="/deals" className="text-sm text-gray-400 hover:text-white transition-colors">Deals</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Customer Support</h3>
            <ul className="mt-4 space-y-2.5">
              <li><Link to="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/track-order" className="text-sm text-gray-400 hover:text-white transition-colors">Track Order</Link></li>
              <li><Link to="/shipping-policy" className="text-sm text-gray-400 hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link to="/return-policy" className="text-sm text-gray-400 hover:text-white transition-colors">Return Policy</Link></li>
              <li><Link to="/faq" className="text-sm text-gray-400 hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">About</h3>
            <ul className="mt-4 space-y-2.5">
              <li><Link to="/about" className="text-sm text-gray-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/privacy-policy" className="text-sm text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-sm text-gray-400 hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link to="/admin/login" className="text-sm text-gray-400 hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Contact</h3>
            <ul className="mt-4 space-y-3">
              {settings?.contact_email && (
                <li className="flex items-center gap-2 text-sm text-gray-400">
                  <Mail className="h-4 w-4 shrink-0" />
                  {settings.contact_email}
                </li>
              )}
              {settings?.contact_phone && (
                <li className="flex items-center gap-2 text-sm text-gray-400">
                  <Phone className="h-4 w-4 shrink-0" />
                  {settings.contact_phone}
                </li>
              )}
              {settings?.contact_address && (
                <li className="flex items-start gap-2 text-sm text-gray-400">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                  {settings.contact_address}
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="container-app py-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-gray-500">© {new Date().getFullYear()} Smart Buy. All rights reserved.</p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              <span className="text-xs text-gray-500">Cash on Delivery</span>
              <span className="text-xs text-gray-500">EasyPaisa</span>
              <span className="text-xs text-gray-500">JazzCash</span>
              <span className="text-xs text-gray-500">Bank Transfer</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
