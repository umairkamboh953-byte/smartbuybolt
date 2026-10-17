import { useEffect, useState, useMemo, useCallback } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { SlidersHorizontal, Grid, List, X, ChevronDown, Search, PackageSearch } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, Category } from '../types'
import { formatPKR, effectivePrice, discountPercentage, classNames } from '../lib/utils'
import ProductCard from '../components/ProductCard'
import { ProductGridSkeleton } from '../components/Skeletons'
import EmptyState from '../components/EmptyState'
import StarRating from '../components/StarRating'

type SortOption = 'relevance' | 'price_low' | 'price_high' | 'rating' | 'newest'

interface ShopFilters {
  selectedCategory: string
  priceMin: number
  priceMax: number
  minRating: number
  inStock: boolean
  onSale: boolean
  search: string
}

export default function Shop() {
  const { category: categorySlug } = useParams()
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') || ''
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sort, setSort] = useState<SortOption>('relevance')
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 12

  const [filters, setFilters] = useState<ShopFilters>({
    selectedCategory: categorySlug || '',
    priceMin: 0,
    priceMax: 200000,
    minRating: 0,
    inStock: false,
    onSale: false,
    search: searchQuery,
  })

  useEffect(() => {
    setFilters((prev) => ({ ...prev, selectedCategory: categorySlug || '', search: searchQuery }))
    setPage(1)
  }, [categorySlug, searchQuery])

  useEffect(() => {
    supabase.from('categories').select('*').eq('is_active', true).order('display_order').then(({ data }) => {
      if (data) setCategories(data as Category[])
    })
  }, [])

  const loadProducts = useCallback(async () => {
    setLoading(true)
    let query = supabase.from('products').select('*').eq('is_active', true)

    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
    }

    const { data } = await query
    let filtered = (data ?? []) as Product[]

    if (filters.selectedCategory) {
      const cat = categories.find((c) => c.slug === filters.selectedCategory)
      if (cat) filtered = filtered.filter((p) => p.category_id === cat.id)
    }
    if (filters.priceMin > 0) filtered = filtered.filter((p) => effectivePrice(p.price, p.sale_price) >= filters.priceMin)
    if (filters.priceMax < 200000) filtered = filtered.filter((p) => effectivePrice(p.price, p.sale_price) <= filters.priceMax)
    if (filters.minRating > 0) filtered = filtered.filter((p) => p.rating >= filters.minRating)
    if (filters.inStock) filtered = filtered.filter((p) => p.stock > 0)
    if (filters.onSale) filtered = filtered.filter((p) => p.sale_price && p.sale_price < p.price)

    switch (sort) {
      case 'price_low': filtered.sort((a, b) => effectivePrice(a.price, a.sale_price) - effectivePrice(b.price, b.sale_price)); break
      case 'price_high': filtered.sort((a, b) => effectivePrice(b.price, b.sale_price) - effectivePrice(a.price, a.sale_price)); break
      case 'rating': filtered.sort((a, b) => b.rating - a.rating); break
      case 'newest': filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()); break
    }

    setProducts(filtered)
    setLoading(false)
  }, [filters, sort, categories])

  useEffect(() => { loadProducts() }, [loadProducts])

  const displayProducts = useMemo(() => products.slice(0, page * pageSize), [products, page])
  const hasMore = products.length > page * pageSize

  const activeCategory = categories.find((c) => c.slug === filters.selectedCategory)

  return (
    <div className="container-app py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-brand-600">Shop</Link>
        {activeCategory && (<><span>/</span><span className="text-gray-900">{activeCategory.name}</span></>)}
      </nav>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            {activeCategory ? activeCategory.name : filters.search ? `Search: "${filters.search}"` : 'All Products'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">{products.length} products found</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(true)}
            className="flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="hidden sm:block rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="relevance">Most Relevant</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest</option>
          </select>
          <div className="hidden sm:flex items-center rounded-full border border-gray-200">
            <button onClick={() => setView('grid')} className={classNames('p-2 rounded-l-full', view === 'grid' ? 'bg-brand-600 text-white' : 'text-gray-600')}>
              <Grid className="h-4 w-4" />
            </button>
            <button onClick={() => setView('list')} className={classNames('p-2 rounded-r-full', view === 'list' ? 'bg-brand-600 text-white' : 'text-gray-600')}>
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-6">
        {/* Sidebar Filters */}
        <aside className="hidden lg:block w-64 shrink-0">
          <FilterPanel filters={filters} setFilters={setFilters} categories={categories} />
        </aside>

        {/* Products */}
        <div className="flex-1">
          {loading ? (
            <ProductGridSkeleton count={12} />
          ) : displayProducts.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No products found"
              description="Try adjusting your filters or search terms"
              action={<Link to="/shop" className="btn-primary">Clear Filters</Link>}
            />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {displayProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="space-y-4">
              {displayProducts.map((p, i) => <ProductListItem key={p.id} product={p} index={i} />)}
            </div>
          )}

          {hasMore && !loading && (
            <div className="mt-8 text-center">
              <button onClick={() => setPage((p) => p + 1)} className="btn-secondary">
                Load More ({products.length - page * pageSize} remaining)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showFilters && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setShowFilters(false)} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            className="fixed left-0 top-0 z-50 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-4 lg:hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setShowFilters(false)}><X className="h-5 w-5" /></button>
            </div>
            <FilterPanel filters={filters} setFilters={setFilters} categories={categories} />
          </motion.div>
        </>
      )}
    </div>
  )
}

function FilterPanel({ filters, setFilters, categories }: {
  filters: ShopFilters
  setFilters: React.Dispatch<React.SetStateAction<ShopFilters>>
  categories: Category[]
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-900">Categories</h3>
        <div className="mt-3 space-y-1.5">
          <button
            onClick={() => setFilters((f) => ({ ...f, selectedCategory: '' }))}
            className={classNames('block w-full text-left rounded-lg px-3 py-2 text-sm transition-colors', !filters.selectedCategory ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50')}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilters((f) => ({ ...f, selectedCategory: cat.slug }))}
              className={classNames('block w-full text-left rounded-lg px-3 py-2 text-sm transition-colors', filters.selectedCategory === cat.slug ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50')}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900">Price Range</h3>
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <input type="number" value={filters.priceMin} onChange={(e) => setFilters((f) => ({ ...f, priceMin: Number(e.target.value) }))} placeholder="Min" className="input-field text-xs" />
            <span className="text-gray-400">-</span>
            <input type="number" value={filters.priceMax} onChange={(e) => setFilters((f) => ({ ...f, priceMax: Number(e.target.value) }))} placeholder="Max" className="input-field text-xs" />
          </div>
          <p className="text-xs text-gray-500">{formatPKR(filters.priceMin)} - {formatPKR(filters.priceMax)}</p>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900">Rating</h3>
        <div className="mt-3 space-y-1.5">
          {[0, 3, 4, 4.5].map((r) => (
            <button key={r} onClick={() => setFilters((f) => ({ ...f, minRating: r }))} className={classNames('flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors', filters.minRating === r ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50')}>
              {r === 0 ? 'All Ratings' : <><StarRating rating={r} /> & up</>}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900">Availability</h3>
        <div className="mt-3 space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={filters.inStock} onChange={(e) => setFilters((f) => ({ ...f, inStock: e.target.checked }))} className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500/20" />
            <span className="text-sm text-gray-600">In Stock Only</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={filters.onSale} onChange={(e) => setFilters((f) => ({ ...f, onSale: e.target.checked }))} className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500/20" />
            <span className="text-sm text-gray-600">On Sale Only</span>
          </label>
        </div>
      </div>
    </div>
  )
}

function ProductListItem({ product, index }: { product: Product; index: number }) {
  const price = effectivePrice(product.price, product.sale_price)
  const discount = discountPercentage(product.price, product.sale_price || 0)

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(index * 0.03, 0.2) }}>
      <Link to={`/product/${product.slug}`} className="group block">
        <div className="card overflow-hidden hover:shadow-card-hover flex gap-4 p-3">
          <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-xl bg-gray-50">
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
            {discount > 0 && <span className="badge absolute left-2 top-2 bg-error-500 text-white">-{discount}%</span>}
          </div>
          <div className="flex flex-1 flex-col">
            <h3 className="text-sm font-semibold text-gray-900 group-hover:text-brand-600 line-clamp-1">{product.name}</h3>
            <div className="mt-1"><StarRating rating={product.rating} count={product.review_count} showCount /></div>
            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{product.description}</p>
            <div className="mt-auto flex items-baseline gap-2">
              <span className="text-lg font-bold text-gray-900">{formatPKR(price)}</span>
              {discount > 0 && <span className="text-xs text-gray-400 line-through">{formatPKR(product.price)}</span>}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
