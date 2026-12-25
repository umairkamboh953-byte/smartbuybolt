import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, ShoppingBag, Zap, Share2, Truck, RotateCcw, ShieldCheck, Check, Minus, Plus, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Product, ProductReview } from '../types'
import { formatPKR, effectivePrice, discountPercentage, classNames, formatDate } from '../lib/utils'
import { useCart } from '../stores/CartContext'
import { useWishlist } from '../stores/WishlistContext'
import { useAuth } from '../stores/AuthContext'
import StarRating from '../components/StarRating'
import ProductCard from '../components/ProductCard'
import EmptyState from '../components/EmptyState'
import { PackageSearch } from 'lucide-react'

export default function ProductDetails() {
  const { slug } = useParams()
  const { addItem, openCart } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const { user } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [reviews, setReviews] = useState<ProductReview[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState<string | undefined>()
  const [selectedSize, setSelectedSize] = useState<string | undefined>()
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description')
  const [added, setAdded] = useState(false)
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    setLoading(true)
    setSelectedImage(0)
    setQuantity(1)
    supabase.from('products').select('*').eq('slug', slug).eq('is_active', true).maybeSingle().then(({ data }) => {
      if (data) {
        const p = data as Product
        setProduct(p)
        setSelectedColor(p.colors[0])
        setSelectedSize(p.sizes[0])
        supabase.from('products').select('*').eq('category_id', p.category_id).neq('id', p.id).eq('is_active', true).limit(4).then(({ data: rel }) => {
          setRelated((rel ?? []) as Product[])
        })
        supabase.from('product_reviews').select('*, user_profiles(full_name)').eq('product_id', p.id).eq('is_approved', true).order('created_at', { ascending: false }).then(({ data: rev }) => {
          setReviews((rev ?? []) as ProductReview[])
        })
      } else {
        setProduct(null)
      }
      setLoading(false)
    })
  }, [slug])

  const handleAddToCart = () => {
    if (!product) return
    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || '',
      price: effectivePrice(product.price, product.sale_price),
      quantity,
      max_stock: product.stock,
      ...(selectedColor ? { color: selectedColor } : {}),
      ...(selectedSize ? { size: selectedSize } : {}),
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const handleBuyNow = () => {
    handleAddToCart()
    openCart()
  }

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: product?.name, url: window.location.href }) } catch { /* ignore */ }
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  if (loading) {
    return (
      <div className="container-app py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="skeleton aspect-square rounded-3xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-6 w-1/4" />
            <div className="skeleton h-24 w-full" />
            <div className="skeleton h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container-app py-16">
        <EmptyState icon={PackageSearch} title="Product not found" description="This product may have been removed or is no longer available" action={<Link to="/shop" className="btn-primary">Browse Products</Link>} />
      </div>
    )
  }

  const price = effectivePrice(product.price, product.sale_price)
  const discount = discountPercentage(product.price, product.sale_price || 0)
  const inWishlist = isInWishlist(product.id)

  return (
    <div className="container-app py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-gray-500 overflow-x-auto scrollbar-hide">
        <Link to="/" className="hover:text-brand-600 whitespace-nowrap">Home</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <Link to="/shop" className="hover:text-brand-600 whitespace-nowrap">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <span className="text-gray-900 whitespace-nowrap">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <motion.div
            key={selectedImage}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            className="relative aspect-square overflow-hidden rounded-3xl border border-gray-100 bg-gray-50"
            onMouseEnter={() => setZoom(true)}
            onMouseLeave={() => setZoom(false)}
          >
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className={classNames('h-full w-full object-cover transition-transform duration-500', zoom ? 'scale-150' : 'scale-100')}
            />
            {discount > 0 && <span className="badge absolute left-4 top-4 bg-error-500 text-white text-sm px-3 py-1">-{discount}% OFF</span>}
          </motion.div>
          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto scrollbar-hide pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={classNames('h-20 w-20 overflow-hidden rounded-xl border-2 transition-all', selectedImage === i ? 'border-brand-600' : 'border-gray-200 hover:border-gray-300')}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              {product.is_trending && <span className="badge bg-brand-100 text-brand-700 mb-2">Trending</span>}
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{product.name}</h1>
              <div className="mt-2 flex items-center gap-3">
                <StarRating rating={product.rating} size="md" showCount count={product.review_count} />
              </div>
            </div>
            <button onClick={handleShare} className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50">
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900">{formatPKR(price)}</span>
            {discount > 0 && <span className="text-lg text-gray-400 line-through">{formatPKR(product.price)}</span>}
            {discount > 0 && <span className="badge bg-error-100 text-error-600">Save {formatPKR(product.price - price)}</span>}
          </div>

          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success-600">
                <Check className="h-4 w-4" /> In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-error-600">Out of Stock</span>
            )}
            {product.stock > 0 && product.stock <= product.low_stock_threshold && (
              <span className="ml-2 text-sm font-medium text-warning-600">Low stock - order soon!</span>
            )}
          </div>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-gray-900">Color: <span className="font-normal text-gray-600">{selectedColor}</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={classNames('rounded-full border-2 px-4 py-2 text-sm font-medium transition-all', selectedColor === color ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-700 hover:border-gray-300')}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-900">Size: <span className="font-normal text-gray-600">{selectedSize}</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={classNames('flex h-10 min-w-10 items-center justify-center rounded-xl border-2 px-3 text-sm font-medium transition-all', selectedSize === size ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-700 hover:border-gray-300')}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mt-6">
            <p className="text-sm font-semibold text-gray-900">Quantity</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-gray-200">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"><Minus className="h-4 w-4" /></button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} disabled={quantity >= product.stock} className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-30"><Plus className="h-4 w-4" /></button>
              </div>
              <span className="text-sm text-gray-500">Total: <span className="font-semibold text-gray-900">{formatPKR(price * quantity)}</span></span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={handleAddToCart} disabled={product.stock === 0} className="btn-secondary flex-1">
              {added ? <Check className="h-4 w-4 text-success-600" /> : <ShoppingBag className="h-4 w-4" />}
              {added ? 'Added!' : 'Add to Cart'}
            </button>
            <button onClick={handleBuyNow} disabled={product.stock === 0} className="btn-primary flex-1">
              <Zap className="h-4 w-4" />
              Buy Now
            </button>
            <button onClick={() => toggleWishlist(product)} className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50">
              <Heart className={classNames('h-5 w-5', inWishlist ? 'fill-accent-500 text-accent-500' : '')} />
            </button>
          </div>

          {/* Info badges */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl bg-gray-50 p-3">
              <Truck className="h-5 w-5 text-brand-600 shrink-0" />
              <div><p className="text-xs font-semibold">Free Delivery</p><p className="text-xs text-gray-500">On orders over Rs. 5,000</p></div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-gray-50 p-3">
              <RotateCcw className="h-5 w-5 text-brand-600 shrink-0" />
              <div><p className="text-xs font-semibold">7-Day Returns</p><p className="text-xs text-gray-500">Easy return policy</p></div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-gray-50 p-3">
              <ShieldCheck className="h-5 w-5 text-brand-600 shrink-0" />
              <div><p className="text-xs font-semibold">Secure Payment</p><p className="text-xs text-gray-500">Protected checkout</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <div className="flex gap-1 overflow-x-auto scrollbar-hide border-b border-gray-200">
          {(['description', 'specifications', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={classNames('relative px-4 py-3 text-sm font-semibold capitalize transition-colors', activeTab === tab ? 'text-brand-600' : 'text-gray-600 hover:text-gray-900')}
            >
              {tab === 'reviews' ? `Reviews (${reviews.length})` : tab}
              {activeTab === tab && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-600" />}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="py-6"
          >
            {activeTab === 'description' && (
              <p className="text-sm leading-relaxed text-gray-600 max-w-3xl">{product.description}</p>
            )}
            {activeTab === 'specifications' && (
              <div className="max-w-2xl">
                <dl className="divide-y divide-gray-100">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex py-3">
                      <dt className="w-40 text-sm font-semibold text-gray-900">{key}</dt>
                      <dd className="flex-1 text-sm text-gray-600">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {activeTab === 'reviews' && (
              <ReviewsSection reviews={reviews} productId={product.id} onReviewAdded={() => {
                supabase.from('product_reviews').select('*, user_profiles(full_name)').eq('product_id', product.id).eq('is_approved', true).order('created_at', { ascending: false }).then(({ data }) => setReviews((data ?? []) as ProductReview[]))
              }} isLoggedIn={!!user} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold">Related Products</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      )}
    </div>
  )
}

function ReviewsSection({ reviews, productId, onReviewAdded, isLoggedIn }: {
  reviews: ProductReview[]
  productId: string
  onReviewAdded: () => void
  isLoggedIn: boolean
}) {
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const { error } = await supabase.from('product_reviews').insert({ product_id: productId, rating, title, comment })
    if (!error) {
      setTitle('')
      setComment('')
      setRating(5)
      setShowForm(false)
      onReviewAdded()
    }
    setSubmitting(false)
  }

  return (
    <div className="max-w-3xl">
      {reviews.length === 0 ? (
        <p className="text-sm text-gray-500">No reviews yet. Be the first to review this product!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                    {(r.profiles?.full_name || 'A').charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{r.profiles?.full_name || 'Anonymous'}</p>
                    <p className="text-xs text-gray-500">{formatDate(r.created_at)}</p>
                  </div>
                </div>
                <StarRating rating={r.rating} />
              </div>
              {r.title && <p className="mt-3 text-sm font-semibold">{r.title}</p>}
              {r.comment && <p className="mt-1 text-sm text-gray-600">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}

      {isLoggedIn ? (
        showForm ? (
          <form onSubmit={handleSubmit} className="mt-6 card p-6">
            <h3 className="text-base font-semibold">Write a Review</h3>
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700">Rating</p>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} type="button" onClick={() => setRating(i)} className="text-2xl">
                    <span className={i <= rating ? 'text-accent-400' : 'text-gray-200'}>★</span>
                  </button>
                ))}
              </div>
            </div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Review title" className="input-field mt-4" />
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience..." rows={4} className="input-field mt-3" />
            <div className="mt-4 flex gap-2">
              <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Submitting...' : 'Submit Review'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        ) : (
          <button onClick={() => setShowForm(true)} className="btn-secondary mt-6">Write a Review</button>
        )
      ) : (
        <p className="mt-6 text-sm text-gray-500">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">Sign in</Link> to write a review
        </p>
      )}
    </div>
  )
}
