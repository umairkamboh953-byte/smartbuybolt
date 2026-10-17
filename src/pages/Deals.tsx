import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Zap, Timer } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, StoreSettings } from '../types'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import { PackageSearch } from 'lucide-react'

export default function Deals() {
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    supabase.from('products').select('*').eq('is_active', true).then(({ data }) => {
      const deals = (data ?? []).filter((p) => p.sale_price && p.sale_price < p.price) as Product[]
      setProducts(deals)
      setLoading(false)
    })
    supabase.from('store_settings').select('*').limit(1).maybeSingle().then(({ data }) => { if (data) setSettings(data as StoreSettings) })
  }, [])

  useEffect(() => {
    const target = settings?.flash_deal_ends_at ? new Date(settings.flash_deal_ends_at).getTime() : Date.now() + 48 * 3600 * 1000
    const timer = setInterval(() => {
      const diff = target - Date.now()
      if (diff <= 0) { setTimeLeft({ hours: 0, minutes: 0, seconds: 0 }); return }
      setTimeLeft({ hours: Math.floor(diff / 3600000), minutes: Math.floor((diff % 3600000) / 60000), seconds: Math.floor((diff % 60000) / 1000) })
    }, 1000)
    return () => clearInterval(timer)
  }, [settings?.flash_deal_ends_at])

  return (
    <div className="container-app py-8">
      <div className="rounded-3xl bg-gradient-to-r from-error-500 to-accent-500 p-8 text-center text-white">
        <Zap className="mx-auto h-10 w-10" />
        <h1 className="mt-2 text-3xl font-bold">Flash Deals</h1>
        <p className="mt-1 text-white/80">Limited time offers — grab them before they're gone!</p>
        <div className="mt-6 flex justify-center gap-2">
          {[
            { label: 'Hours', value: timeLeft.hours },
            { label: 'Minutes', value: timeLeft.minutes },
            { label: 'Seconds', value: timeLeft.seconds },
          ].map((t) => (
            <div key={t.label} className="rounded-xl bg-white/20 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">{String(t.value).padStart(2, '0')}</p>
              <p className="text-2xs text-white/70">{t.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <EmptyState icon={PackageSearch} title="No deals available" description="Check back soon for amazing discounts" action={<Link to="/shop" className="btn-primary">Browse All Products</Link>} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
