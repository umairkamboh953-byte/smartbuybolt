import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Truck, ShieldCheck, Headphones, BadgeCheck, Zap, Timer } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, Category, StoreSettings } from '../types'
import { formatPKR, effectivePrice, discountPercentage } from '../lib/utils'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton, CategoryCardSkeleton } from '../components/Skeletons'
import StarRating from '../components/StarRating'
import { useCart } from '../stores/CartContext'
import { generateOrderNumber } from '../lib/utils'

export default function Home() {
  const [loading, setLoading] = useState(true)
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([])
  const [dealProducts, setDealProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [settings, setSettings] = useState<StoreSettings | null>(null)

  useEffect(() => {
    async function loadData() {
      const [productsRes, categoriesRes, settingsRes] = await Promise.all([
        supabase.from('products').select('*').eq('is_active', true),
        supabase.from('categories').select('*').eq('is_active', true).order('display_order'),
        supabase.from('store_settings').select('*').limit(1).maybeSingle(),
      ])

      const products = (productsRes.data ?? []) as Product[]
      setFeaturedProducts(products.filter((p) => p.is_featured).slice(0, 8))
      setTrendingProducts(products.filter((p) => p.is_trending).slice(0, 10))
      setDealProducts(products.filter((p) => p.sale_price && p.sale_price < p.price).slice(0, 4))
      setCategories((categoriesRes.data ?? []) as Category[])
      if (settingsRes.data) setSettings(settingsRes.data as StoreSettings)
      setLoading(false)
    }
    loadData()
  }, [])

  return (
    <div>
      <HeroSection settings={settings} />
      <FeaturedCategories categories={categories} loading={loading} />
      <FeaturedProducts products={featuredProducts} loading={loading} />
      <FlashDeals products={dealProducts} settings={settings} loading={loading} />
      <WhySmartBuy />
      <TrendingProducts products={trendingProducts} loading={loading} />
      <CustomerReviews />
    </div>
  )
}

function HeroSection({ settings }: { settings: StoreSettings | null }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-50/50">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-accent-200/30 blur-3xl"
        />
      </div>

      <div className="container-app relative py-16 sm:py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            {settings?.hero_badge && (
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-4 py-1.5 text-xs font-semibold text-brand-700"
              >
                <Zap className="h-3.5 w-3.5" />
                {settings.hero_badge}
              </motion.span>
            )}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-4 text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl text-balance"
            >
              {settings?.hero_title || 'Shop Smart. Live Better.'}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-4 max-w-lg text-base text-gray-600 sm:text-lg text-balance"
            >
              {settings?.hero_subtitle || 'Discover quality products, great prices, and a smarter way to shop.'}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link to="/shop" className="btn-primary text-base">
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/deals" className="btn-secondary text-base">
                Explore Deals
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative aspect-square overflow-hidden rounded-3xl shadow-premium">
              <img
                src="https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                alt="Featured product"
                className="h-full w-full object-cover"
              />
            </div>
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -bottom-4 -left-4 rounded-2xl bg-white p-4 shadow-card-hover"
            >
              <p className="text-xs text-gray-500">Starting from</p>
              <p className="text-lg font-bold text-brand-600">Rs. 2,499</p>
            </motion.div>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: 1 }}
              className="absolute -top-4 -right-4 rounded-2xl bg-white p-4 shadow-card-hover"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-success-500" />
                <div>
                  <p className="text-xs font-semibold text-gray-900">Secure Shopping</p>
                  <p className="text-xs text-gray-500">100% Protected</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function FeaturedCategories({ categories, loading }: { categories: Category[]; loading: boolean }) {
  if (loading) {
    return (
      <section className="container-app py-10 sm:py-16">
        <h2 className="text-2xl font-bold">Shop by Category</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <CategoryCardSkeleton key={i} />)}
        </div>
      </section>
    )
  }

  return (
    <section className="container-app py-10 sm:py-16">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">Shop by Category</h2>
          <p className="mt-1 text-sm text-gray-500">Find exactly what you need</p>
        </div>
        <Link to="/shop" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(i * 0.05, 0.3) }}
          >
            <Link to={`/shop/${cat.slug}`} className="group block">
              <div className="card overflow-hidden hover:shadow-card-hover">
                <div className="relative aspect-square overflow-hidden bg-gray-50">
                  {cat.image_url && (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <p className="absolute bottom-3 left-3 text-sm font-bold text-white">{cat.name}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function FeaturedProducts({ products, loading }: { products: Product[]; loading: boolean }) {
  return (
    <section className="bg-gray-50 py-10 sm:py-16">
      <div className="container-app">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Featured Products</h2>
            <p className="mt-1 text-sm text-gray-500">Handpicked just for you</p>
          </div>
          <Link to="/shop" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function FlashDeals({ products, settings, loading }: { products: Product[]; settings: StoreSettings | null; loading: boolean }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    const target = settings?.flash_deal_ends_at ? new Date(settings.flash_deal_ends_at).getTime() : Date.now() + 48 * 3600 * 1000
    const timer = setInterval(() => {
      const diff = target - Date.now()
      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 })
        return
      }
      setTimeLeft({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [settings?.flash_deal_ends_at])

  if (!loading && products.length === 0) return null

  return (
    <section className="container-app py-10 sm:py-16">
      <div className="rounded-3xl bg-gradient-to-r from-error-500 to-accent-500 p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-white" />
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Flash Deals</h2>
            </div>
            <p className="mt-1 text-sm text-white/80">Limited time offers - Hurry up!</p>
          </div>
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-white" />
            <div className="flex gap-2">
              {[
                { label: 'Hrs', value: timeLeft.hours },
                { label: 'Min', value: timeLeft.minutes },
                { label: 'Sec', value: timeLeft.seconds },
              ].map((t) => (
                <div key={t.label} className="rounded-xl bg-white/20 px-3 py-2 text-center backdrop-blur">
                  <p className="text-lg font-bold text-white tabular-nums">{String(t.value).padStart(2, '0')}</p>
                  <p className="text-2xs text-white/70">{t.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-6"><ProductGridSkeleton count={4} /></div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p, i) => (
            <FlashDealCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </section>
  )
}

function FlashDealCard({ product, index }: { product: Product; index: number }) {
  const { addItem } = useCart()
  const price = effectivePrice(product.price, product.sale_price)
  const discount = discountPercentage(product.price, product.sale_price || 0)
  const stockPercent = Math.min(100, Math.max(20, (product.stock / 100) * 100))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.1, 0.3) }}
    >
      <Link to={`/product/${product.slug}`} className="group block">
        <div className="card overflow-hidden hover:shadow-card-hover">
          <div className="relative aspect-square overflow-hidden bg-gray-50">
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
            <span className="badge absolute left-3 top-3 bg-error-500 text-white">-{discount}%</span>
          </div>
          <div className="p-3.5">
            <h3 className="line-clamp-1 text-sm font-semibold text-gray-900">{product.name}</h3>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-base font-bold text-error-500">{formatPKR(price)}</span>
              <span className="text-xs text-gray-400 line-through">{formatPKR(product.price)}</span>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Sold: {100 - product.stock}</span>
                <span>{product.stock} left</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-100">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${stockPercent}%` }}
                  viewport={{ once: true }}
                  className="h-full rounded-full bg-gradient-to-r from-error-500 to-accent-500"
                />
              </div>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault()
                addItem({ product_id: product.id, name: product.name, slug: product.slug, image: product.images[0] || '', price, quantity: 1, max_stock: product.stock })
              }}
              disabled={product.stock === 0}
              className="mt-3 w-full rounded-full bg-brand-600 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

function WhySmartBuy() {
  const features = [
    { icon: BadgeCheck, title: 'Quality Products', desc: 'Carefully curated products from trusted brands', color: 'text-brand-600 bg-brand-50' },
    { icon: ShieldCheck, title: 'Secure Shopping', desc: 'Your data and payments are always protected', color: 'text-success-600 bg-success-50' },
    { icon: Truck, title: 'Fast Delivery', desc: 'Quick and reliable delivery across Pakistan', color: 'text-accent-600 bg-accent-50' },
    { icon: Headphones, title: 'Customer Support', desc: 'Friendly support available 7 days a week', color: 'text-warning-600 bg-warning-50' },
  ]

  return (
    <section className="bg-gray-50 py-10 sm:py-16">
      <div className="container-app">
        <div className="text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">Why Smart Buy?</h2>
          <p className="mt-1 text-sm text-gray-500">We make shopping smarter, not harder</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.1, 0.3) }}
              className="card p-6 text-center hover:shadow-card-hover"
            >
              <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${f.color}`}>
                <f.icon className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-gray-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TrendingProducts({ products, loading }: { products: Product[]; loading: boolean }) {
  if (!loading && products.length === 0) return null

  return (
    <section className="container-app py-10 sm:py-16">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">Trending Now</h2>
          <p className="mt-1 text-sm text-gray-500">What everyone is talking about</p>
        </div>
      </div>
      <div className="mt-8 overflow-x-auto scrollbar-hide">
        {loading ? (
          <div className="flex gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-64 shrink-0"><div className="card overflow-hidden"><div className="skeleton aspect-square" /><div className="p-3.5 space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-5 w-1/3" /></div></div></div>
            ))}
          </div>
        ) : (
          <div className="flex gap-4 pb-2">
            {products.map((p, i) => (
              <div key={p.id} className="w-56 shrink-0 sm:w-64">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function CustomerReviews() {
  const reviews = [
    { name: 'Ayesha Khan', rating: 5, comment: 'Amazing quality and super fast delivery! The product was exactly as described. Will definitely shop again.', city: 'Lahore' },
    { name: 'Bilal Ahmed', rating: 5, comment: 'Best online shopping experience in Pakistan. The prices are unbeatable and the customer service is excellent.', city: 'Karachi' },
    { name: 'Fatima Malik', rating: 4, comment: 'Great products and easy checkout process. The Cash on Delivery option makes it so convenient.', city: 'Islamabad' },
    { name: 'Hassan Raza', rating: 5, comment: 'I ordered a laptop and it arrived in perfect condition. The packaging was secure and delivery was on time.', city: 'Rawalpindi' },
  ]

  return (
    <section className="bg-gray-50 py-10 sm:py-16">
      <div className="container-app">
        <div className="text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">What Our Customers Say</h2>
          <p className="mt-1 text-sm text-gray-500">Thousands of happy shoppers across Pakistan</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reviews.map((r, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.1, 0.3) }}
              className="card p-6 hover:shadow-card-hover"
            >
              <StarRating rating={r.rating} size="md" />
              <p className="mt-3 text-sm text-gray-600 line-clamp-4">{r.comment}</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {r.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{r.name}</p>
                  <p className="text-xs text-gray-500">{r.city}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
