import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Eye, ShoppingBag, Check } from 'lucide-react'
import { useState } from 'react'
import type { Product } from '../types'
import { formatPKR, discountPercentage, effectivePrice } from '../lib/utils'
import { useCart } from '../stores/CartContext'
import { useWishlist } from '../stores/WishlistContext'
import StarRating from './StarRating'

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addItem } = useCart()
  const { toggleWishlist, isInWishlist } = useWishlist()
  const [added, setAdded] = useState(false)

  const price = effectivePrice(product.price, product.sale_price)
  const discount = discountPercentage(product.price, product.sale_price || 0)
  const inWishlist = isInWishlist(product.id)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || '',
      price,
      quantity: 1,
      max_stock: product.stock,
      ...(product.colors.length > 0 ? { color: product.colors[0] } : {}),
      ...(product.sizes.length > 0 ? { size: product.sizes[0] } : {}),
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(product)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Link to={`/product/${product.slug}`} className="group block">
        <div className="card overflow-hidden hover:shadow-card-hover">
          <div className="relative aspect-square overflow-hidden bg-gray-50">
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            {/* Badges */}
            <div className="absolute left-3 top-3 flex flex-col gap-1.5">
              {discount > 0 && (
                <span className="badge bg-error-500 text-white">-{discount}%</span>
              )}
              {product.is_trending && (
                <span className="badge bg-brand-600 text-white">Trending</span>
              )}
              {product.stock === 0 && (
                <span className="badge bg-gray-900 text-white">Out of Stock</span>
              )}
            </div>

            {/* Wishlist */}
            <button
              onClick={handleWishlist}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all hover:bg-white"
              aria-label="Add to wishlist"
            >
              <Heart className={`h-4 w-4 ${inWishlist ? 'fill-accent-500 text-accent-500' : 'text-gray-600'}`} />
            </button>

            {/* Hover actions */}
            <div className="absolute bottom-0 left-0 right-0 flex translate-y-0 items-center justify-center gap-2 bg-white/95 p-3 backdrop-blur transition-transform duration-300 lg:translate-y-full lg:group-hover:translate-y-0">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
              >
                {added ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                {added ? 'Added!' : 'Add to Cart'}
              </button>
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600">
                <Eye className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="p-3.5">
            <h3 className="line-clamp-1 text-sm font-semibold text-gray-900 group-hover:text-brand-600 transition-colors">
              {product.name}
            </h3>
            <div className="mt-1">
              <StarRating rating={product.rating} count={product.review_count} showCount />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-base font-bold text-gray-900">{formatPKR(price)}</span>
              {discount > 0 && (
                <span className="text-xs text-gray-400 line-through">{formatPKR(product.price)}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
